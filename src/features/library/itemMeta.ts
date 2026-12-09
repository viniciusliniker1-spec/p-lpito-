import type { LibraryItem } from "../../storage/library";

export function itemTitle(item: LibraryItem): string {
  if (item.kind === "sermon") return item.sermon.title || item.request.passage;
  if (item.kind === "study") return item.study.reference || item.request.reference;
  return item.input.trim() ? `Temas: ${item.input.trim()}` : "Propostas de temas";
}

export function itemSubtitle(item: LibraryItem): string {
  if (item.kind === "sermon") return item.sermon.reference || item.request.passage;
  if (item.kind === "study") return item.study.summary;
  const n = item.proposals.length;
  return `${n} ${n === 1 ? "proposta" : "propostas"}`;
}

export function itemKindLabel(item: LibraryItem): string {
  return item.kind === "sermon" ? "Pregação" : item.kind === "study" ? "Estudo" : "Temas";
}

export function itemPath(item: LibraryItem): string | null {
  if (item.kind === "sermon") return `/pregacao/${item.id}`;
  if (item.kind === "study") return `/estudo/${item.id}`;
  return null;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
}
