// A deep copy of a game state, about five times faster than structuredClone (a game state is a tree of plain objects, arrays and plain values).
// It keeps what structuredClone keeps for such data: keys holding `undefined`, and objects shared inside the state stay shared in the copy
// (`state.rules` is `state.setup.rules`). Anything else (a Map, a class instance) would lose its kind: the state never holds one.

export function copyState<T>(root: T): T {
  const made = new Map<object, unknown>();
  const copy = (v: unknown): unknown => {
    if (v === null || typeof v !== 'object') return v;
    const old = made.get(v);
    if (old !== undefined) return old;
    if (Array.isArray(v)) {
      const out: unknown[] = new Array(v.length);
      made.set(v, out);
      for (let i = 0; i < v.length; i++) out[i] = copy(v[i]);
      return out;
    }
    const out: Record<string, unknown> = {};
    made.set(v, out);
    for (const k in v) out[k] = copy((v as Record<string, unknown>)[k]);
    return out;
  };
  return copy(root) as T;
}
