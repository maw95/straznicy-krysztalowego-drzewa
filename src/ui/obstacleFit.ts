// How each obstacle picture of the digital arena is laid over the hexes it blocks: size, turn and shift, fitted to the painted (opaque) part of
// the picture, so that it covers its own cells and hardly touches the neighbours. Standing things on a slant are mostly sheared, not turned: their
// upright edges stay upright (the walls are turned a little too, to fill their cells). A new picture needs its entry here (tests/obstacleFit.test.ts).

/** Sizes in arena pixels (a hex is 62 wide and 71.6 high), measured before the turn. */
export interface ObstacleFit {
  w: number;
  h: number;
  /** Shift of the picture's middle from the middle of its cells. */
  dx?: number;
  dy?: number;
  /** Turn in degrees, clockwise. */
  rotate?: number;
  /** Drop of the picture per pixel to the right (its upright lines stay upright). */
  shear?: number;
  /** The picture is flipped left to right first. */
  mirror?: boolean;
}

export type ObstacleShape = 'one' | 'row' | 'slant';

export const OBSTACLE_FIT: Record<ObstacleShape, Record<string, ObstacleFit>> = {
  // One cell.
  one: {
    boulders: { w: 66, h: 62, dy: -3 },
    ruin: { w: 66, h: 64.8, dy: -3 },
    pine: { w: 74, h: 76.1, dy: 3 },
    brambles: { w: 74, h: 61.9, dy: -3 },
    statue: { w: 34, h: 76.3, dx: 1, dy: -3 },
    spires: { w: 66, h: 76.4, dy: -3 },
    deadtree: { w: 66, h: 70.5, dx: 1, dy: -3 },
    crystals: { w: 62, h: 73.3, dy: -2 },
    totem: { w: 26, h: 77.3, dy: -2 },
    menhir: { w: 30, h: 80.5, dy: -3 },
    cairn: { w: 42, h: 75.7, dy: -3 },
    grasstuft: { w: 70, h: 65.5, dx: 1, dy: -2 },
    thornbush: { w: 74, h: 67.3, dy: -2 },
    stonelantern: { w: 34, h: 73.3, dy: -3 },
    bellpost: { w: 38, h: 76, dy: -3 },
    cagelantern: { w: 26, h: 71.5 },
    crookedbirch: { w: 46, h: 72.3, dy: -3 },
    angelstatue: { w: 34, h: 71.9 },
    ancestor: { w: 38, h: 73.3, dy: -3 },
    orecart: { w: 62, h: 70.3 },
    anvil: { w: 70, h: 68.7, dy: -3 },
    brazier: { w: 38, h: 73.3, dy: -3 },
    icespikes: { w: 54, h: 73.3, dy: -3 },
    snowspruce: { w: 42, h: 79.7, dy: -3 },
    frozenstatue: { w: 38, h: 80.4, dy: -3 },
    driftridge: { w: 70, h: 64, dx: -2, rotate: -15 },
    barrelstack: { w: 66, h: 66, dy: -2 },
    stakefence: { w: 66, h: 64.8, dy: -3 },
    millstones: { w: 70, h: 58.8, dy: -3 },
    woodpile: { w: 70, h: 60.9 },
    campfire: { w: 58, h: 70.9, dy: -3 },
    palm: { w: 46, h: 66.6 },
    obelisk: { w: 42, h: 75.7, dy: -3 },
    pharaohhead: { w: 70, h: 70, dy: -3 },
    dune: { w: 70, h: 66, dx: 1, rotate: 15 },
    claywater: { w: 66, h: 70.5 },
    toadstool: { w: 34, h: 70.6 },
    anthill: { w: 66, h: 73.3, dy: -3 },
    sporepods: { w: 66, h: 70.5, dy: -3 },
    capridge: { w: 70, h: 59.6, dx: 2, rotate: 20 },
    beetleshell: { w: 74, h: 63.2, dy: -3 },
    netrack: { w: 70, h: 72, dy: -3 },
    seastack: { w: 38, h: 70.8, dy: -3 },
    driftwood: { w: 70, h: 72.1, dy: -3 },
    tidepool: { w: 70, h: 60.5, dy: 1 },
    kelpheap: { w: 70, h: 63.7, dy: -3 },
    wall: { w: 66, h: 43.2 },
    clanwall: { w: 70, h: 69.4 },
  },
  // Two cells side by side in a row.
  row: {
    log: { w: 132, h: 81.6, dy: -2 },
    ridge: { w: 140, h: 63, dy: -2 },
    bones: { w: 132, h: 71.8, dy: -3 },
    siegecart: { w: 140, h: 64.9, dy: -3 },
    rockledge: { w: 132, h: 61.2, dy: 1 },
    boulderfield: { w: 124, h: 74.4, dy: -3 },
    lanternwall: { w: 132, h: 74.5, dy: -3 },
    fallengraves: { w: 132, h: 77.4 },
    rockwall: { w: 120, h: 80.2 },
    scree: { w: 116, h: 74.7, dy: -3 },
    icewall: { w: 128, h: 80.3, dx: 1, dy: -3, rotate: 8 },
    felledoak: { w: 128, h: 59.3, dy: -3 },
    columnrow: { w: 128, h: 75.1, dy: 2, rotate: 10 },
    rootwall: { w: 132, h: 77.3, dx: 2, dy: -3, rotate: 8 },
    reefledge: { w: 140, h: 64.9, dy: -3 },
  },
  // Two cells on a slant, from the upper left one to the lower right one.
  slant: {
    wall: { w: 116, h: 82, rotate: 42, shear: 0.3, mirror: true },
    barricade: { w: 102, h: 105, rotate: 42, shear: 0.6, mirror: true },
    hieroglyphwall: { w: 114, h: 88, rotate: 40, shear: 0.3, mirror: true },
    stonecircle: { w: 104, h: 84, dx: 1, dy: -6, shear: 0.9 },
    barrowmound: { w: 100, h: 88.6, dy: -2, shear: 0.8, mirror: true },
    granite: { w: 100, h: 97.3, dy: -8, shear: 0.8, mirror: true },
    campwagon: { w: 100, h: 72, dy: 1, shear: 0.7 },
    wreck: { w: 96, h: 90.1, dy: 6, shear: 0.5 },
    frozenlogs: { w: 124, h: 85.7, dx: 4, dy: 5, rotate: 40, shear: 0.3, mirror: true },
    mushtrunk: { w: 112, h: 88.6, dx: 6, dy: -5, rotate: 30, shear: 0.3 },
  },
};

type Point = { x: number; y: number };

/** The style of an obstacle's picture over its cells (given by their centres). A pair slanting the other way is the mirror image of the slant above. */
export function obstacleStyle(art: string, centres: Point[]): { left: number; top: number; width: number; height: number; transform: string } {
  const [a, b = a] = centres;
  const shape: ObstacleShape = centres.length < 2 ? 'one' : Math.abs(a.y - b.y) < 1 ? 'row' : 'slant';
  const f = OBSTACLE_FIT[shape][art] ?? { w: shape === 'row' ? 124 : 62, h: 62 };
  const flip = shape === 'slant' && b.x > a.x !== b.y > a.y;
  const transform = [
    flip && 'scaleX(-1)',
    `translate(${f.dx ?? 0}px, ${f.dy ?? 0}px)`,
    f.shear && `matrix(1, ${f.shear}, 0, 1, 0, 0)`,
    f.rotate && `rotate(${f.rotate}deg)`,
    f.mirror && 'scaleX(-1)',
  ].filter(Boolean).join(' ');
  return { left: (a.x + b.x) / 2 - f.w / 2, top: (a.y + b.y) / 2 - f.h / 2, width: f.w, height: f.h, transform };
}
