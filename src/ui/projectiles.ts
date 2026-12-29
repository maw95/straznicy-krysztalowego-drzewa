// What flies from a shooter to its target. In the digital game the shot leaves when the attack clip lets go (SpriteLayer) and the blow
// (damage, the hit, the death) waits until it lands: ArenaBoard puts the flight between the clip's blow and the impact note (impact.ts).

import { scaledMs } from './animSpeed';

/** `arrow` a painted arrow in a low arc, `leaf` the green magic of the Alliance, `water` a ball of sea water, `boulder` the Cyclops' rock, `orb` the plain golden ball (the rest, for now). */
export type ShotKind = 'arrow' | 'leaf' | 'water' | 'boulder' | 'orb';

const KIND: Record<string, ShotKind> = {
  centaur: 'arrow', dryadArcher: 'arrow', dawnHuntress: 'arrow', steppeArcher: 'arrow', skeletonArcher: 'arrow', ermineHuntress: 'arrow', foxCaptain: 'arrow',
  squirrelArcher: 'arrow', duneArcher: 'arrow', camelPrince: 'arrow', caravanArcher: 'arrow',
  elfDruid: 'leaf', nymph: 'leaf', dawnSage: 'leaf',
  sirenSinger: 'water', seaWitch: 'water',
  cyclops: 'boulder',
};
export const shotKind = (defId: string): ShotKind => KIND[defId] ?? 'orb';

/**
 * The archers' bows: the frame of the attack clip in which the arrow leaves the string, and where the hand holds the bow then
 * (board pixels from the feet: forward, up). Read off the clips; a new attack clip needs new numbers.
 */
const BOW: Record<string, { frame: number; at: [forward: number, up: number] }> = {
  centaur: { frame: 17, at: [61, 116] }, dryadArcher: { frame: 26, at: [27, 80] }, dawnHuntress: { frame: 21, at: [20, 82] }, steppeArcher: { frame: 9, at: [34, 110] },
  skeletonArcher: { frame: 15, at: [25, 84] }, ermineHuntress: { frame: 20, at: [31, 90] }, foxCaptain: { frame: 35, at: [33, 88] }, squirrelArcher: { frame: 22, at: [33, 69] },
  duneArcher: { frame: 16, at: [29, 83] }, camelPrince: { frame: 15, at: [22, 113] }, caravanArcher: { frame: 17, at: [21, 86] },
};
/** The frame of the attack clip that lets the shot go, when it is known. */
export const releaseFrame = (defId: string): number | undefined => BOW[defId]?.frame;
/** Where the shot starts, for a shooter whose feet are at `feet` and whose target is at `targetX`; null: from the chest. */
export function muzzle(defId: string, feet: { x: number; y: number }, targetX: number): { x: number; y: number } | null {
  const bow = BOW[defId];
  return bow ? { x: feet.x + (targetX < feet.x ? -1 : 1) * bow.at[0], y: feet.y - bow.at[1] } : null;
}

/** Flight time (normal speed) over `dist` pixels of the board: a far shot flies longer, but not as long as the way would ask. */
const PACE: Record<ShotKind, [base: number, perPx: number]> = { arrow: [150, 0.55], leaf: [220, 0.7], water: [250, 0.7], boulder: [380, 0.6], orb: [250, 0.6] };
export const flightMs = (kind: ShotKind, dist: number): number => Math.round(PACE[kind][0] + PACE[kind][1] * dist);

/** Shooters whose shot has been shown before the blow landed: the blow itself then draws no second one. */
const flown = new Map<string, number>();
export const markFlown = (unitId: string): void => void flown.set(unitId, performance.now());
export function takeFlown(unitId: string): boolean {
  const at = flown.get(unitId);
  flown.delete(unitId);
  return at !== undefined && performance.now() - at < scaledMs(1000) + 1000;
}
