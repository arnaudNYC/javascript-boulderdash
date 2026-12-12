import { describe, expect, test } from 'vitest';
import { CAVES } from './caves.ts';
import { OBJECT } from './constants.ts';

const count = (map: number[][], code: number) => map.flat().filter((c) => c === code).length;

describe('CAVES', () => {
  test('decodes all 20 Boulder Dash I caves', () => {
    expect(CAVES).toHaveLength(20);
    expect(CAVES.map((c) => c.index)).toEqual([...Array(20).keys()]);
    expect(CAVES[0].name).toBe('Intro');
    expect(CAVES[19].name).toBe('Interval 4');
  });

  // Some caves put their exit in the outer wall, so the border is steel or the exit.
  const BORDER = [OBJECT.STEELWALL.code, OBJECT.PREOUTBOX.code];

  test.each(CAVES.map((c) => [c.name, c] as const))('%s is a 40x22 cave with a closed border', (_, cave) => {
    expect(cave.map).toHaveLength(40);
    cave.map.forEach((column) => expect(column).toHaveLength(22));
    for (let x = 0; x < 40; x++) {
      expect(BORDER).toContain(cave.map[x][0]);
      expect(BORDER).toContain(cave.map[x][21]);
    }
    for (let y = 0; y < 22; y++) {
      expect(BORDER).toContain(cave.map[0][y]);
      expect(BORDER).toContain(cave.map[39][y]);
    }
  });

  test.each(CAVES.map((c) => [c.name, c] as const))('%s has one entrance and one exit', (_, cave) => {
    expect(count(cave.map, OBJECT.PREROCKFORD1.code)).toBe(1);
    expect(count(cave.map, OBJECT.PREOUTBOX.code)).toBe(1);
  });

  test('the first cave matches known values', () => {
    const intro = CAVES[0];
    expect(intro).toMatchObject({ diamondsNeeded: 12, caveTime: 150, initialDiamondValue: 10, extraDiamondValue: 15 });
    expect(intro.map[3][2]).toBe(OBJECT.PREROCKFORD1.code);
  });
});
