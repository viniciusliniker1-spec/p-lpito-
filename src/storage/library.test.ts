import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { __resetForTests, deleteItem, exportBackup, getItem, importBackup, listItems, saveItem, updateItem, type SavedThemeSet } from "./library";

beforeEach(async () => {
  for (const item of await listItems()) await deleteItem(item.id);
});

const themes = (input: string) => ({ kind: "themes" as const, input, proposals: [] });

describe("library", () => {
  it("salva, lê, lista (mais recentes primeiro), atualiza e exclui", async () => {
    const a = await saveItem<SavedThemeSet>(themes("a"));
    await new Promise((r) => setTimeout(r, 3));
    const b = await saveItem<SavedThemeSet>(themes("b"));
    expect(a.id).not.toBe(b.id);
    expect(a.favorite).toBe(false);
    expect((await listItems()).map((i) => i.id)).toEqual([b.id, a.id]);

    await updateItem(a.id, { favorite: true, preacherNotes: "nota" });
    const got = await getItem(a.id);
    expect(got?.favorite).toBe(true);
    expect(got?.preacherNotes).toBe("nota");

    await deleteItem(a.id);
    expect(await getItem(a.id)).toBeUndefined();
  });

  it("exporta e importa backup", async () => {
    const a = await saveItem<SavedThemeSet>(themes("x"));
    const blob = await exportBackup();
    const text = await blob.text();
    expect(JSON.parse(text)).toMatchObject({ app: "pulpito", version: 1 });
    await deleteItem(a.id);
    const file = new File([text], "backup.json", { type: "application/json" });
    expect(await importBackup(file)).toBe(1);
    expect((await getItem(a.id))?.kind).toBe("themes");
  });

  it("rejeita backup inválido", async () => {
    await expect(importBackup(new File(["{}"], "x.json"))).rejects.toThrow(/inválido/);
    await expect(importBackup(new File(["nope"], "x.json"))).rejects.toThrow(/inválido/);
    await __resetForTests();
  });
});
