import { describe, expect, test } from 'vitest';
import type { Cave } from './caves.ts';
import { DIR, OBJECT, type GameObject } from './constants.ts';
import { Game, type LevelStorage } from './game.ts';
import { Input } from './input.ts';

const LEGEND: Record<string, GameObject> = {
  '#': OBJECT.STEELWALL,
  '.': OBJECT.DIRT,
  ' ': OBJECT.SPACE,
  w: OBJECT.BRICKWALL,
  o: OBJECT.BOULDER,
  O: OBJECT.BOULDERFALLING,
  d: OBJECT.DIAMOND,
  R: OBJECT.ROCKFORD,
  f: OBJECT.FIREFLY1,
  b: OBJECT.BUTTERFLY1,
  X: OBJECT.PREOUTBOX,
};

/** Build a cave from rows of characters (see LEGEND). */
function makeCave(rows: string[], overrides: Partial<Cave> = {}): Cave {
  const width = rows[0].length;
  const height = rows.length;
  const map: number[][] = [];
  for (let x = 0; x < width; x++) map[x] = rows.map((row) => LEGEND[row[x]].code);
  return {
    index: 0, name: 'test', description: 'test cave', width, height,
    magicWallMillingTime: 20, amoebaSlowGrowthTime: 20, initialDiamondValue: 10, extraDiamondValue: 15,
    randomSeed: 0, diamondsNeeded: 1, caveTime: 100, color1: 0, color2: 0,
    randomObjects: [], randomObjectProb: [], amoebaMaxSize: 200, map,
    ...overrides,
  };
}

function setup(caves: Cave[], storage?: LevelStorage) {
  const input = new Input();
  const game = new Game({ input, caves, storage, random: () => 0 });
  game.reset(storage ? undefined : 0);
  return { game, input };
}

/** Render the game's cells back into characters, for readable assertions. */
function snapshot(game: Game): string[] {
  const chars = new Map(Object.entries(LEGEND).map(([c, o]) => [o, c]));
  const rows: string[] = [];
  for (let y = 0; y < game.height; y++) {
    let row = '';
    for (let x = 0; x < game.width; x++) row += chars.get(game.cells[x][y].object) ?? '?';
    rows.push(row);
  }
  return rows;
}

const run = (game: Game, frames: number) => {
  for (let i = 0; i < frames; i++) game.update();
};

describe('Game', () => {
  test('a boulder falls one cell per frame and comes to rest on dirt', () => {
    const { game } = setup([makeCave(['#####', '# o #', '#   #', '#   #', '#...#', '#####'])]);
    run(game, 1);
    expect(game.get({ x: 2, y: 1 })).toBe(OBJECT.BOULDERFALLING);
    run(game, 2);
    expect(game.get({ x: 2, y: 3 })).toBe(OBJECT.BOULDERFALLING);
    run(game, 1);
    expect(snapshot(game)).toEqual(['#####', '#   #', '#   #', '# o #', '#...#', '#####']);
  });

  test('a boulder rolls off another boulder into free space', () => {
    const { game } = setup([makeCave(['#####', '# o #', '# o #', '#####'])]);
    run(game, 1);
    expect(game.get({ x: 1, y: 1 })).toBe(OBJECT.BOULDERFALLING);
  });

  test('rockford digs through dirt and collects diamonds for points', () => {
    const { game, input } = setup([makeCave(['######', '#R.d #', '######'])]);
    input.start(DIR.RIGHT);
    run(game, 2);
    expect(snapshot(game)[1]).toBe('#  R #');
    expect(game.diamonds.collected).toBe(1);
    expect(game.score).toBe(10);
  });

  test('rockford pushes a boulder sideways', () => {
    const { game, input } = setup([makeCave(['######', '#Ro  #', '######'])]);
    input.start(DIR.RIGHT);
    run(game, 1);
    expect(snapshot(game)[1]).toBe('# Ro #');
  });

  test('a boulder dropped on a firefly explodes the area into space', () => {
    const { game } = setup([makeCave(['#######', '#..O..#', '#..f..#', '#.....#', '#######'])]);
    run(game, 1);
    expect(game.get({ x: 3, y: 2 })).toBe(OBJECT.EXPLODETOSPACE0);
    run(game, 5);
    expect(snapshot(game)).toEqual(['#######', '#.   .#', '#.   .#', '#.   .#', '#######']);
  });

  test('a boulder dropped on a butterfly turns the area into diamonds', () => {
    const { game } = setup([makeCave(['#######', '#..O..#', '#..b..#', '#.....#', '#######'])]);
    run(game, 6);
    expect(snapshot(game)).toEqual(['#######', '#.ddd.#', '#.ddd.#', '#.ddd.#', '#######']);
  });

  test('steel walls survive explosions', () => {
    const { game } = setup([makeCave(['#####', '#.O.#', '#.f.#', '#####'])]);
    run(game, 6);
    expect(snapshot(game)[3]).toBe('#####');
  });

  test('the exit opens once enough diamonds are collected, and entering it wins the level', () => {
    const caves = [makeCave(['######', '#RdX #', '######'], { caveTime: 7 }), makeCave(['####', '#R #', '####'])];
    const { game, input } = setup(caves);
    input.start(DIR.RIGHT);
    run(game, 1);
    expect(game.get({ x: 3, y: 1 })).toBe(OBJECT.OUTBOX);
    run(game, 1);
    expect(game.won).toBe(true);
    // the remaining time is converted to points, 3 seconds per frame, then the next cave starts
    run(game, 2);
    expect(game.score).toBe(10 + 7);
    expect(game.index).toBe(1);
  });

  test('rockford explodes when time runs out', () => {
    const { game } = setup([makeCave(['#####', '#.R.#', '#####'], { caveTime: 1 })]);
    // the clock starts after rockford's birth (2s), runs out a second later, and he explodes on the next frame
    run(game, game.fps * 3 + 1);
    expect(game.timer).toBe(0);
    expect(game.get({ x: 2, y: 1 })).not.toBe(OBJECT.ROCKFORD);
  });

  test('the current level is remembered in storage', () => {
    const store = new Map<string, string>();
    const storage: LevelStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v) };
    const caves = [makeCave(['###', '#R#', '###']), makeCave(['###', '#R#', '###'], { index: 1 })];
    const first = setup(caves, storage).game;
    first.next();
    expect(setup(caves, storage).game.index).toBe(1);
  });

  test('prev and next stay within the available caves', () => {
    const { game } = setup([makeCave(['###', '#R#', '###']), makeCave(['###', '#R#', '###'])]);
    game.prev();
    expect(game.index).toBe(0);
    game.next();
    game.next();
    expect(game.index).toBe(1);
  });
});

describe('Input', () => {
  test('releasing a key falls back to another held direction', () => {
    const input = new Input();
    input.start(DIR.LEFT);
    input.start(DIR.UP);
    expect(input.dir).toBe(DIR.UP);
    input.stop(DIR.UP);
    expect(input.dir).toBe(DIR.LEFT);
    expect(input.lastXDir).toBe(DIR.LEFT);
    input.stop(DIR.LEFT);
    expect(input.dir).toBeNull();
  });
});
