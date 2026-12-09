import { useEffect, useState } from "react";
import { getItem, type LibraryItem } from "../storage/library";

export type ItemState<T extends LibraryItem> = { status: "loading" } | { status: "missing" } | { status: "ready"; item: T };

export function useItem<T extends LibraryItem>(id: string | undefined, kind: T["kind"]): [ItemState<T>, (patch: Partial<T>) => void] {
  const [state, setState] = useState<ItemState<T>>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    setState({ status: "loading" });
    if (!id) {
      setState({ status: "missing" });
      return;
    }
    getItem(id)
      .then((it) => {
        if (!alive) return;
        setState(it && it.kind === kind ? { status: "ready", item: it as T } : { status: "missing" });
      })
      .catch(() => alive && setState({ status: "missing" }));
    return () => {
      alive = false;
    };
  }, [id, kind]);
  const patch = (p: Partial<T>) => setState((s) => (s.status === "ready" ? { status: "ready", item: { ...s.item, ...p } } : s));
  return [state, patch];
}
