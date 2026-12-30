// What flies from a shooter to its target. In the digital game the shot leaves when the attack clip lets go (SpriteLayer) and the blow
// (damage, the hit, the death) waits until it lands: ArenaBoard puts the flight between the clip's blow and the impact note (impact.ts).

import { scaledMs } from './animSpeed';

/** Magic in the colours of the factions: a bolt of light (public/assets/efekty/pocisk_magia_<kind>.webp) that bursts on the target (rozblysk_<kind>.webp). */
export const MAGIC_SHOTS = ['przymierze', 'horda', 'umarli', 'klany', 'mroz', 'stada', 'kompania', 'piaski', 'roj', 'przyplywy', 'burza', 'wrzatek'] as const;
export type MagicShot = (typeof MAGIC_SHOTS)[number];
/** Things that fly: `ball` a cannonball, `pellet` the small ball of a gun, `hail` a ball of ice, `orb` the plain golden ball of a shooter nobody has listed here. */
export type ShotKind = MagicShot | 'arrow' | 'ghostArrow' | 'lightArrow' | 'bolt' | 'stone' | 'shard' | 'ball' | 'pellet' | 'boulder' | 'hail' | 'icicle' | 'harpoon' | 'flask' | 'ink' | 'orb';

/** Who shoots what. */
const SHOOTERS: Partial<Record<ShotKind, string>> = {
  arrow: 'centaur dryadArcher dawnHuntress steppeArcher skeletonArcher ermineHuntress foxCaptain squirrelArcher duneArcher camelPrince caravanArcher',
  ghostArrow: 'spectralArcher',
  lightArrow: 'fireflyArcher',
  bolt: 'hordeCrossbow passWarden mountainCrossbow brassSpider otterSmuggler',
  stone: 'goblinSlinger',
  shard: 'shardling',
  ball: 'dwarfCannon',
  pellet: 'toadGunner',
  boulder: 'cyclops',
  hail: 'elderGiant oldHailer',
  icicle: 'frostImp courtPage',
  harpoon: 'tritonHarpoon harpooneer',
  flask: 'polecatPoisoner hareHerbalist',
  ink: 'inkOctopus',
  przymierze: 'elfDruid nymph dawnSage',
  horda: 'goblinShaman hordeShadow salamander',
  umarli: 'lanternWraith bellKeeper willOWisp lich vampire strzyga penitentMonk',
  klany: 'runeMatron skarbnik forgePriest',
  mroz: 'marzanna blizzardWitch frostSprite auroraSpirit frostWitch',
  stada: 'satyrHornlord satyrPiper planetnik',
  kompania: 'ravenSeer',
  piaski: 'djinnVizier mirageDancer desertAstrologer',
  roj: 'elderMycelium firefly dustMoth mycoMother mushroomSeer',
  przyplywy: 'sirenSinger seaWitch sefiran pearlPriestess kraken',
  burza: 'stormKing',
  wrzatek: 'bombardier',
};
const KIND: Record<string, ShotKind> = Object.fromEntries(Object.entries(SHOOTERS).flatMap(([kind, ids]) => ids.split(' ').map((id) => [id, kind as ShotKind])));
export const isMagic = (kind: ShotKind): kind is MagicShot => (MAGIC_SHOTS as readonly string[]).includes(kind);
/** What is seen where the shot lands (a class of `.shot-burst`); null: only the hit itself. */
export const burstOf = (kind: ShotKind): string | null => (isMagic(kind) ? kind : kind === 'ball' ? 'wybuch' : kind === 'flask' ? 'opary' : null);
/** The pictures (public/assets/efekty) these shooters need, to be fetched before the first shot. */
export const shotPictures = (defIds: string[]): string[] => [...new Set(defIds.map(shotKind).flatMap((k) => [...(isMagic(k) ? [`pocisk_magia_${k}`] : []), ...(burstOf(k) ? [`rozblysk_${burstOf(k)}`] : [])]))];
export const shotKind = (defId: string): ShotKind => KIND[defId] ?? 'orb';

/**
 * Where a shot leaves the shooter: the frame of the attack clip that lets it go, and the bow, hand, staff or barrel in that frame (board pixels from the feet:
 * forward, up). No frame: a clip with a timing of its own (anim.json) says itself when the blow is. Read off the clips with scripts/browser/strzelcy.ts;
 * a new attack clip needs new numbers. The Alliance's three casters shoot from the chest, as the author accepted them.
 */
const MUZZLE: Record<string, { frame?: number; at: [forward: number, up: number] }> = {
  centaur: { frame: 17, at: [61, 116] }, dryadArcher: { frame: 26, at: [27, 80] }, dawnHuntress: { frame: 21, at: [20, 82] }, steppeArcher: { frame: 9, at: [34, 110] },
  skeletonArcher: { frame: 15, at: [25, 84] }, ermineHuntress: { frame: 20, at: [31, 90] }, foxCaptain: { frame: 35, at: [33, 88] }, squirrelArcher: { frame: 22, at: [33, 69] },
  duneArcher: { frame: 16, at: [29, 83] }, camelPrince: { frame: 15, at: [22, 113] }, caravanArcher: { frame: 17, at: [21, 86] },
  shardling: { frame: 12, at: [52, 52] }, stormKing: { frame: 18, at: [50, 62] }, kraken: { frame: 15, at: [85, 122] }, goblinShaman: { at: [89, 59] },
  salamander: { frame: 18, at: [71, 35] }, goblinSlinger: { at: [81, 41] }, hordeCrossbow: { frame: 16, at: [35, 60] }, hordeShadow: { at: [56, 74] },
  satyrHornlord: { frame: 16, at: [20, 106] }, satyrPiper: { frame: 10, at: [20, 86] }, planetnik: { at: [75, 100] }, lanternWraith: { frame: 10, at: [60, 84] },
  bellKeeper: { frame: 10, at: [31, 90] }, willOWisp: { frame: 12, at: [5, 20] }, lich: { frame: 14, at: [45, 69] }, vampire: { frame: 11, at: [70, 78] },
  strzyga: { at: [59, 72] }, spectralArcher: { at: [40, 84] }, penitentMonk: { frame: 13, at: [40, 77] }, runeMatron: { frame: 11, at: [35, 75] },
  passWarden: { frame: 16, at: [50, 98] }, brassSpider: { at: [26, 78] }, skarbnik: { frame: 14, at: [37, 86] }, dwarfCannon: { frame: 3, at: [55, 67] },
  mountainCrossbow: { frame: 16, at: [41, 66] }, forgePriest: { frame: 16, at: [-15, 110] }, marzanna: { frame: 13, at: [55, 87] }, oldHailer: { at: [77, 86] },
  frostImp: { at: [62, 35] }, courtPage: { frame: 14, at: [61, 70] }, blizzardWitch: { frame: 12, at: [50, 87] }, frostSprite: { frame: 13, at: [42, 52] },
  elderGiant: { at: [53, 136] }, auroraSpirit: { frame: 21, at: [40, 81] }, frostWitch: { frame: 12, at: [35, 82] }, ravenSeer: { at: [50, 82] },
  otterSmuggler: { at: [37, 86] }, polecatPoisoner: { at: [67, 64] }, toadGunner: { frame: 5, at: [60, 67] }, hareHerbalist: { at: [42, 101] },
  djinnVizier: { frame: 8, at: [40, 84] }, mirageDancer: { at: [60, 80] }, desertAstrologer: { frame: 14, at: [48, 69] }, elderMycelium: { at: [32, 86] },
  firefly: { at: [22, 26] }, dustMoth: { at: [40, 20] }, bombardier: { frame: 9, at: [27, 40] }, mycoMother: { frame: 13, at: [35, 56] },
  fireflyArcher: { frame: 13, at: [30, 72] }, mushroomSeer: { at: [50, 77] }, sirenSinger: { frame: 12, at: [34, 75] }, tritonHarpoon: { frame: 18, at: [67, 75] },
  inkOctopus: { frame: 12, at: [32, 20] }, pearlPriestess: { frame: 14, at: [52, 90] }, seaWitch: { at: [80, 55] }, harpooneer: { frame: 15, at: [52, 78] },
  sefiran: { frame: 10, at: [46, 29] }, cyclops: { at: [75, 105] },
};
/** The frame of the attack clip that lets the shot go, when it is known. */
export const releaseFrame = (defId: string): number | undefined => MUZZLE[defId]?.frame;
/** Where the shot starts, for a shooter whose feet are at `feet` and whose target is at `targetX`; null: from the chest. */
export function muzzle(defId: string, feet: { x: number; y: number }, targetX: number): { x: number; y: number } | null {
  const from = MUZZLE[defId]?.at;
  return from ? { x: feet.x + (targetX < feet.x ? -1 : 1) * from[0], y: feet.y - from[1] } : null;
}

/** Flight time (normal speed) over `dist` pixels of the board: a far shot flies longer, but not as long as the way would ask. */
const MAGIC_PACE: [base: number, perPx: number] = [220, 0.7];
const PACE: Partial<Record<ShotKind, [base: number, perPx: number]>> = {
  arrow: [150, 0.55], ghostArrow: [150, 0.55], lightArrow: [150, 0.55], bolt: [130, 0.45], ball: [180, 0.5], pellet: [90, 0.3], stone: [220, 0.6], shard: [180, 0.55], icicle: [170, 0.55],
  harpoon: [200, 0.6], flask: [350, 0.7], boulder: [380, 0.6], hail: [350, 0.6], ink: [250, 0.6], orb: [250, 0.6],
};
export const flightMs = (kind: ShotKind, dist: number): number => {
  const [base, perPx] = PACE[kind] ?? MAGIC_PACE;
  return Math.round(base + perPx * dist);
};

/** The siege's own shooters: the top of a tower over the middle of its cell, and the cup of the catapult beside the first cell of the last row (ArenaBoard, SiegeArt). */
export const towerTop = (cell: { x: number; y: number }) => ({ x: cell.x, y: cell.y - 62 });
export const catapultCup = (firstCell: { x: number; y: number }) => ({ x: firstCell.x - 107, y: firstCell.y - 21 });

/** Shooters whose shot has been shown before the blow landed: the blow itself then draws no second one. */
const flown = new Map<string, number>();
export const markFlown = (unitId: string): void => void flown.set(unitId, performance.now());
export function takeFlown(unitId: string): boolean {
  const at = flown.get(unitId);
  flown.delete(unitId);
  return at !== undefined && performance.now() - at < scaledMs(1000) + 1000;
}
