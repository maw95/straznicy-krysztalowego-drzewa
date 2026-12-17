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

/** Lands with a layout of their own (scripts/assets/town_art.py, LAND_SLOTS): the boxes overlap a little, the layers keep to their own building. */
const LAND_SLOTS: Partial<Record<FactionId, Partial<Record<TownSlot, readonly number[]>>>> = {
  herds: { magic: [180, 79, 430, 369], unique1: [564, 129, 788, 351], council: [859, 83, 1189, 407], unique3: [1341, 196, 1568, 418], unique2: [1691, 259, 1915, 456],
    tavern: [708, 327, 890, 504], hospital: [370, 328, 613, 562], spark: [1771, 432, 1957, 620], forge: [1167, 316, 1413, 561], 'dwelling-6': [1466, 384, 1728, 639],
    'dwelling-4': [110, 559, 299, 793], 'dwelling-2': [417, 576, 607, 765], treasury: [658, 505, 939, 772], barracks: [964, 413, 1331, 769], 'dwelling-3': [1323, 595, 1543, 793],
    'dwelling-5': [47, 374, 280, 600], market: [1630, 538, 1892, 792] },
};

/** Lands whose level-2 wall is taller than the slot: the y its picture starts at. Only the slot itself takes clicks. */
const TALL_WALLS: Partial<Record<FactionId, number>> = { herds: 560 };

/** How the wall's picture overflows its slot upwards, without covering the buildings behind it from the pointer. */
export const tallWallStyle = (land: FactionId, level: number) => {
  const top = TALL_WALLS[land];
  const [, y0, , y1] = SLOTS.walls;
  return top !== undefined && level >= 2 ? ({ position: 'absolute', left: 0, bottom: 0, height: `${((y1 - top) / (y1 - y0)) * 100}%`, pointerEvents: 'none' } as const) : undefined;
};

/** Where a slot lies on the stage, in percent. */
export const slotStyle = (slot: TownSlot, land?: FactionId) => {
  const [x0, y0, x1, y1] = (land && LAND_SLOTS[land]?.[slot]) || SLOTS[slot];
  // the forge stands over the barracks' upper right corner: the barracks give that corner up, so a click there reaches the forge
  const clipPath = land === 'herds' && slot === 'barracks' ? 'polygon(0 0, 66% 0, 66% 24%, 100% 24%, 100% 100%, 0 100%)' : undefined;
  return { clipPath, left: `${x0 / 20.48}%`, top: `${y0 / 9.6}%`, width: `${(x1 - x0) / 20.48}%`, height: `${(y1 - y0) / 9.6}%`, zIndex: y1 };
};

/** The slot of a faction's own building: its three stand in the same three places in every town. */
export const uniqueSlot = (owner: FactionId, building: string): TownSlot => `unique${FACTION_BUILDINGS[owner].indexOf(building as never) + 1}` as TownSlot;
