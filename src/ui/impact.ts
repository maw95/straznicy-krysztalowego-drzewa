// "Impact" notes: the sprite layer says when an attack animation reaches its blow, so the screen can show the damage then
// (see useImpactHold and useEndHold). A tiny event bus; ids are battle unit ids.

type Listener = (unitId: string) => void;
const listeners = new Set<Listener>();

export function emitImpact(unitId: string) {
  for (const l of [...listeners]) l(unitId);
}

export function onImpact(l: Listener): () => void {
  listeners.add(l);
  return () => void listeners.delete(l);
}

/** The arena's answer to a clip that has reached its blow: how long (ms) something still flies to the target, 0 for a blow at close quarters. */
type Shooter = (unitId: string) => number;
let shooter: Shooter | null = null;
export function onRelease(s: Shooter): () => void {
  shooter = s;
  return () => void (shooter === s && (shooter = null));
}

/** The attack clip of the unit has reached its blow: the impact comes now, or when the shot lands. */
export function emitRelease(unitId: string) {
  const ms = shooter?.(unitId) ?? 0;
  if (ms > 0) window.setTimeout(() => emitImpact(unitId), ms);
  else emitImpact(unitId);
}

/** Longest wait for an impact note before the damage is shown anyway (a sprite that never loaded, a hidden tab). */
export const IMPACT_TIMEOUT_MS = 6000;
