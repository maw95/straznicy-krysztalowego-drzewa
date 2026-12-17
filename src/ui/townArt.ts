// Painted settlement screens: per land one empty town (osady/town/<land>/base.jpg) and one transparent layer per building, cut to its slot
// out of a repaint of the whole town (scripts/assets/town_art.py, which holds the same slots).

import { FACTION_BUILDINGS } from '../engine/kingdom';
import type { FactionId } from '../engine/data';

/** x0, y0, x1, y1 in pixels of the 2048x960 town picture. The slots do not overlap. */
const SLOTS = {
  magic: [50, 40, 360, 375], unique1: [370, 110, 690, 375], council: [700, 40, 1200, 375],
  unique2: [1210, 130, 1500, 375], unique3: [1510, 150, 1765, 375], spark: [1775, 120, 2030, 375],
  'dwelling-5': [50, 378, 380, 572], hospital: [390, 378, 720, 572], tavern: [730, 378, 990, 572],
  forge: [1440, 378, 1735, 572], 'dwelling-6': [1745, 378, 2040, 572],
  'dwelling-4': [30, 575, 330, 778], 'dwelling-2': [340, 575, 640, 778], treasury: [650, 575, 950, 778],
  barracks: [960, 440, 1430, 778], 'dwelling-3': [1440, 575, 1710, 778], market: [1720, 575, 2030, 778],
  walls: [0, 780, 2048, 960],
} as const;

export type TownSlot = keyof typeof SLOTS;

/** Lands whose level-2 wall is taller than the slot: the y its picture starts at. Only the slot itself takes clicks. */
const TALL_WALLS: Partial<Record<FactionId, number>> = { herds: 560 };

/** How the wall's picture overflows its slot upwards, without covering the buildings behind it from the pointer. */
export const tallWallStyle = (land: FactionId, level: number) => {
  const top = TALL_WALLS[land];
  const [, y0, , y1] = SLOTS.walls;
  return top !== undefined && level >= 2 ? ({ position: 'absolute', left: 0, bottom: 0, height: `${((y1 - top) / (y1 - y0)) * 100}%`, pointerEvents: 'none' } as const) : undefined;
};

/** Where a slot lies on the stage, in percent. */
export const slotStyle = (slot: TownSlot) => {
  const [x0, y0, x1, y1] = SLOTS[slot];
  return { left: `${x0 / 20.48}%`, top: `${y0 / 9.6}%`, width: `${(x1 - x0) / 20.48}%`, height: `${(y1 - y0) / 9.6}%`, zIndex: y1 };
};

/** The slot of a faction's own building: its three stand in the same three places in every town. */
export const uniqueSlot = (owner: FactionId, building: string): TownSlot => `unique${FACTION_BUILDINGS[owner].indexOf(building as never) + 1}` as TownSlot;
