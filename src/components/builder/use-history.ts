import { useCallback, useRef, useState } from "react";

/** Undo/redo state. Calls sharing a `coalesce` key within 700ms merge into one step (e.g. typing). */
export function useHistory<T>(initial: T) {
  const [h, setH] = useState({ past: [] as T[], present: initial, future: [] as T[] });
  const last = useRef<{ key: string; at: number } | null>(null);
  const set = useCallback((next: T | ((p: T) => T), coalesce?: string) => {
    setH((cur) => {
      const value = typeof next === "function" ? (next as (p: T) => T)(cur.present) : next;
      if (value === cur.present) return cur;
      const now = Date.now();
      const merge = coalesce && last.current?.key === coalesce && now - last.current.at < 700;
      last.current = coalesce ? { key: coalesce, at: now } : null;
      return { past: merge ? cur.past : [...cur.past, cur.present].slice(-100), present: value, future: [] };
    });
  }, []);
  const undo = useCallback(() => setH((c) => c.past.length ? { past: c.past.slice(0, -1), present: c.past[c.past.length - 1]!, future: [c.present, ...c.future] } : c), []);
  const redo = useCallback(() => setH((c) => c.future.length ? { past: [...c.past, c.present], present: c.future[0]!, future: c.future.slice(1) } : c), []);
  return { state: h.present, set, undo, redo, canUndo: h.past.length > 0, canRedo: h.future.length > 0, steps: h.past.length };
}
