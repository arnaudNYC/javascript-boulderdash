// Directions, game objects and their sprites.

export const DIR = {
  UP: 0,
  UPRIGHT: 1,
  RIGHT: 2,
  DOWNRIGHT: 3,
  DOWN: 4,
  DOWNLEFT: 5,
  LEFT: 6,
  UPLEFT: 7,
} as const;

export type Dir = (typeof DIR)[keyof typeof DIR];

export const DIRX: readonly number[] = [0, 1, 1, 1, 0, -1, -1, -1];
export const DIRY: readonly number[] = [-1, -1, 0, 1, 1, 1, 0, -1];

export const ALL_DIRS: readonly Dir[] = [0, 1, 2, 3, 4, 5, 6, 7];
export const CARDINAL_DIRS: readonly Dir[] = [DIR.UP, DIR.DOWN, DIR.LEFT, DIR.RIGHT];

export const rotateLeft = (dir: Dir): Dir => ((dir + 6) % 8) as Dir;
export const rotateRight = (dir: Dir): Dir => ((dir + 2) % 8) as Dir;
export const isHorizontal = (dir: Dir | null): boolean => dir === DIR.LEFT || dir === DIR.RIGHT;
export const isVertical = (dir: Dir | null): boolean => dir === DIR.UP || dir === DIR.DOWN;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The point next to p in the given direction (or p itself when no direction is given). */
export function neighbour(p: Point, dir?: Dir): Point {
  return dir === undefined ? p : { x: p.x + DIRX[dir], y: p.y + DIRY[dir] };
}

/** A sprite's position in sprites.png, in 32px cells, with an optional animation of f frames. */
export interface Sprite {
  readonly x: number;
  readonly y: number;
  readonly f?: number;
  readonly fps?: number;
}

export interface GameObject {
  readonly name: string;
  readonly code: number;
  readonly rounded: boolean;
  readonly explodable: boolean;
  readonly consumable: boolean;
  readonly sprite: Sprite;
}

type Flags = 'rounded' | 'explodable' | 'consumable';

function defineObjects<K extends string>(
  defs: Record<K, { code: number; sprite: Sprite; flags?: Flags[] }>,
): Record<K, GameObject> {
  const result = {} as Record<K, GameObject>;
  for (const name of Object.keys(defs) as K[]) {
    const { code, sprite, flags = [] } = defs[name];
    result[name] = {
      name,
      code,
      sprite,
      rounded: flags.includes('rounded'),
      explodable: flags.includes('explodable'),
      consumable: flags.includes('consumable'),
    };
  }
  return result;
}

const animated = (x: number, y: number, f: number, fps: number): Sprite => ({ x, y, f, fps });

// prettier-ignore
export const OBJECT = defineObjects({
  SPACE:             { code: 0x00, sprite: { x: 0, y: 6 },            flags: ['consumable'] },
  DIRT:              { code: 0x01, sprite: { x: 1, y: 7 },            flags: ['consumable'] },
  BRICKWALL:         { code: 0x02, sprite: { x: 3, y: 6 },            flags: ['rounded', 'consumable'] },
  MAGICWALL:         { code: 0x03, sprite: animated(4, 6, 4, 20),     flags: ['consumable'] },
  PREOUTBOX:         { code: 0x04, sprite: { x: 1, y: 6 } },
  OUTBOX:            { code: 0x05, sprite: animated(1, 6, 2, 4) },
  STEELWALL:         { code: 0x07, sprite: { x: 1, y: 6 } },
  FIREFLY1:          { code: 0x08, sprite: animated(0, 9, 8, 20),     flags: ['explodable', 'consumable'] },
  FIREFLY2:          { code: 0x09, sprite: animated(0, 9, 8, 20),     flags: ['explodable', 'consumable'] },
  FIREFLY3:          { code: 0x0A, sprite: animated(0, 9, 8, 20),     flags: ['explodable', 'consumable'] },
  FIREFLY4:          { code: 0x0B, sprite: animated(0, 9, 8, 20),     flags: ['explodable', 'consumable'] },
  BOULDER:           { code: 0x10, sprite: { x: 0, y: 7 },            flags: ['rounded', 'consumable'] },
  BOULDERFALLING:    { code: 0x12, sprite: { x: 0, y: 7 },            flags: ['consumable'] },
  DIAMOND:           { code: 0x14, sprite: animated(0, 10, 8, 20),    flags: ['rounded', 'consumable'] },
  DIAMONDFALLING:    { code: 0x16, sprite: animated(0, 10, 8, 20),    flags: ['consumable'] },
  EXPLODETOSPACE0:   { code: 0x1B, sprite: { x: 3, y: 7 } },
  EXPLODETOSPACE1:   { code: 0x1C, sprite: { x: 4, y: 7 } },
  EXPLODETOSPACE2:   { code: 0x1D, sprite: { x: 5, y: 7 } },
  EXPLODETOSPACE3:   { code: 0x1E, sprite: { x: 4, y: 7 } },
  EXPLODETOSPACE4:   { code: 0x1F, sprite: { x: 3, y: 7 } },
  EXPLODETODIAMOND0: { code: 0x20, sprite: { x: 3, y: 7 } },
  EXPLODETODIAMOND1: { code: 0x21, sprite: { x: 4, y: 7 } },
  EXPLODETODIAMOND2: { code: 0x22, sprite: { x: 5, y: 7 } },
  EXPLODETODIAMOND3: { code: 0x23, sprite: { x: 4, y: 7 } },
  EXPLODETODIAMOND4: { code: 0x24, sprite: { x: 3, y: 7 } },
  PREROCKFORD1:      { code: 0x25, sprite: animated(1, 6, 2, 4) },
  PREROCKFORD2:      { code: 0x26, sprite: { x: 1, y: 0 } },
  PREROCKFORD3:      { code: 0x27, sprite: { x: 2, y: 0 } },
  PREROCKFORD4:      { code: 0x28, sprite: { x: 3, y: 0 } },
  BUTTERFLY1:        { code: 0x30, sprite: animated(0, 11, 8, 20),    flags: ['explodable', 'consumable'] },
  BUTTERFLY2:        { code: 0x31, sprite: animated(0, 11, 8, 20),    flags: ['explodable', 'consumable'] },
  BUTTERFLY3:        { code: 0x32, sprite: animated(0, 11, 8, 20),    flags: ['explodable', 'consumable'] },
  BUTTERFLY4:        { code: 0x33, sprite: animated(0, 11, 8, 20),    flags: ['explodable', 'consumable'] },
  ROCKFORD:          { code: 0x38, sprite: { x: 0, y: 0 },            flags: ['explodable', 'consumable'] },
  AMOEBA:            { code: 0x3A, sprite: animated(0, 8, 8, 20),     flags: ['consumable'] },
});

/** The sprite used for empty space while the cave flashes white. */
export const SPACE_FLASH_SPRITE: Sprite = { x: 4, y: 0 };

export const ROCKFORD_SPRITES = {
  still: OBJECT.ROCKFORD.sprite,
  left: animated(0, 4, 8, 20),
  right: animated(0, 5, 8, 20),
  blink: animated(0, 1, 8, 20),
  tap: animated(0, 2, 8, 20),
  blinktap: animated(0, 3, 8, 20),
} as const;

const BY_CODE = new Map<number, GameObject>(Object.values(OBJECT).map((o) => [o.code, o]));

export function objectByCode(code: number): GameObject {
  const object = BY_CODE.get(code);
  if (!object) throw new Error(`unknown object code 0x${code.toString(16)}`);
  return object;
}

export const FIREFLIES: Partial<Record<Dir, GameObject>> = {
  [DIR.LEFT]: OBJECT.FIREFLY1,
  [DIR.UP]: OBJECT.FIREFLY2,
  [DIR.RIGHT]: OBJECT.FIREFLY3,
  [DIR.DOWN]: OBJECT.FIREFLY4,
};

export const BUTTERFLIES: Partial<Record<Dir, GameObject>> = {
  [DIR.LEFT]: OBJECT.BUTTERFLY1,
  [DIR.UP]: OBJECT.BUTTERFLY2,
  [DIR.RIGHT]: OBJECT.BUTTERFLY3,
  [DIR.DOWN]: OBJECT.BUTTERFLY4,
};

export const PREROCKFORDS: readonly GameObject[] = [
  OBJECT.PREROCKFORD1,
  OBJECT.PREROCKFORD2,
  OBJECT.PREROCKFORD3,
  OBJECT.PREROCKFORD4,
  OBJECT.ROCKFORD,
];

export const EXPLODETOSPACE: readonly GameObject[] = [
  OBJECT.EXPLODETOSPACE0,
  OBJECT.EXPLODETOSPACE1,
  OBJECT.EXPLODETOSPACE2,
  OBJECT.EXPLODETOSPACE3,
  OBJECT.EXPLODETOSPACE4,
  OBJECT.SPACE,
];

export const EXPLODETODIAMOND: readonly GameObject[] = [
  OBJECT.EXPLODETODIAMOND0,
  OBJECT.EXPLODETODIAMOND1,
  OBJECT.EXPLODETODIAMOND2,
  OBJECT.EXPLODETODIAMOND3,
  OBJECT.EXPLODETODIAMOND4,
  OBJECT.DIAMOND,
];

export const isFirefly = (o: GameObject): boolean =>
  OBJECT.FIREFLY1.code <= o.code && o.code <= OBJECT.FIREFLY4.code;

export const isButterfly = (o: GameObject): boolean =>
  OBJECT.BUTTERFLY1.code <= o.code && o.code <= OBJECT.BUTTERFLY4.code;
