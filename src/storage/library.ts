// CONTRATO (dono: agente app-core). IndexedDB via idb.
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

export async function saveItem<T extends LibraryItem>(_item: NewItem<T>): Promise<T> { throw new Error("não implementado"); }
export async function updateItem(_id: string, _patch: Partial<Pick<LibraryItem, "favorite" | "preacherNotes">>): Promise<void> { throw new Error("não implementado"); }
export async function getItem(_id: string): Promise<LibraryItem | undefined> { throw new Error("não implementado"); }
export async function listItems(): Promise<LibraryItem[]> { throw new Error("não implementado"); } // mais recentes primeiro
export async function deleteItem(_id: string): Promise<void> { throw new Error("não implementado"); }
