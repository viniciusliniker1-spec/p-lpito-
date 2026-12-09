// CONTRATO (dono: agente app-core). IndexedDB via idb.
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { z } from "zod";
import type { ExegesisResponse, SermonRequest, SermonResponse, StudyRequest, StudyResponse, ThemeProposal } from "../../shared/contracts";

export interface SavedSermon {
  id: string; kind: "sermon"; createdAt: number; updatedAt: number; favorite: boolean;
  request: SermonRequest; exegesis: ExegesisResponse; sermon: SermonResponse;
  preacherNotes: string; // anotações livres do pregador, editáveis depois
}
export interface SavedStudy {
  id: string; kind: "study"; createdAt: number; updatedAt: number; favorite: boolean;
  request: StudyRequest; study: StudyResponse; preacherNotes: string;
}
export interface SavedThemeSet {
  id: string; kind: "themes"; createdAt: number; updatedAt: number; favorite: boolean;
  input: string; proposals: ThemeProposal[]; preacherNotes: string;
}
export type LibraryItem = SavedSermon | SavedStudy | SavedThemeSet;
type NewItem<T extends LibraryItem> = Omit<T, "id" | "createdAt" | "updatedAt" | "favorite" | "preacherNotes">;

interface PulpitoDB extends DBSchema {
  items: { key: string; value: LibraryItem; indexes: { createdAt: number } };
}

const DB_NAME = "pulpito";
let dbPromise: Promise<IDBPDatabase<PulpitoDB>> | null = null;

function db(): Promise<IDBPDatabase<PulpitoDB>> {
  dbPromise ??= openDB<PulpitoDB>(DB_NAME, 1, {
    upgrade(database) {
      const store = database.createObjectStore("items", { keyPath: "id" });
      store.createIndex("createdAt", "createdAt");
    }
  });
  return dbPromise;
}

export async function saveItem<T extends LibraryItem>(item: NewItem<T>): Promise<T> {
  const now = Date.now();
  const full = { ...item, id: crypto.randomUUID(), createdAt: now, updatedAt: now, favorite: false, preacherNotes: "" } as unknown as T;
  await (await db()).put("items", full);
  return full;
}

export async function updateItem(id: string, patch: Partial<Pick<LibraryItem, "favorite" | "preacherNotes">>): Promise<void> {
  const database = await db();
  const tx = database.transaction("items", "readwrite");
  const current = await tx.store.get(id);
  if (current) {
    const next: LibraryItem = { ...current, updatedAt: Date.now() };
    if (patch.favorite !== undefined) next.favorite = patch.favorite;
    if (patch.preacherNotes !== undefined) next.preacherNotes = patch.preacherNotes;
    await tx.store.put(next);
  }
  await tx.done;
}

export async function getItem(id: string): Promise<LibraryItem | undefined> {
  return (await db()).get("items", id);
}

/** Mais recentes primeiro. */
export async function listItems(): Promise<LibraryItem[]> {
  const all = await (await db()).getAllFromIndex("items", "createdAt");
  return all.reverse();
}

export async function deleteItem(id: string): Promise<void> {
  await (await db()).delete("items", id);
}

/* ───────────────────────── Backup ───────────────────────── */

const BackupItem = z.looseObject({
  id: z.string().min(1),
  kind: z.enum(["sermon", "study", "themes"]),
  createdAt: z.number(),
  updatedAt: z.number(),
  favorite: z.boolean(),
  preacherNotes: z.string()
});

const Backup = z.object({
  app: z.literal("pulpito"),
  version: z.literal(1),
  exportedAt: z.string(),
  items: z.array(BackupItem)
});

export async function exportBackup(): Promise<Blob> {
  const items = await listItems();
  const envelope = { app: "pulpito", version: 1, exportedAt: new Date().toISOString(), items };
  return new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
}

/** Importa um backup (mescla por id; o item importado substitui o existente). Devolve quantos itens entraram. */
export async function importBackup(file: File): Promise<number> {
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new Error("Arquivo inválido: não é um backup do Púlpito.");
  }
  const parsed = Backup.safeParse(json);
  if (!parsed.success) throw new Error("Arquivo inválido: não é um backup do Púlpito.");
  const database = await db();
  const tx = database.transaction("items", "readwrite");
  for (const item of parsed.data.items) await tx.store.put(item as unknown as LibraryItem);
  await tx.done;
  return parsed.data.items.length;
}

/** Apenas para testes: descarta a conexão em cache. */
export async function __resetForTests(): Promise<void> {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}
