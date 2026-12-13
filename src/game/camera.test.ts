import { describe, expect, test } from 'vitest';
import { centerOn, chooseViewport, follow } from './camera.ts';

describe('chooseViewport', () => {
  test('shows the whole cave on every desktop size, as before', () => {
    for (const [w, h, cell] of [[640, 368, 16], [800, 460, 20], [960, 552, 24], [1120, 644, 28], [1280, 736, 32]])
      expect(chooseViewport(w, h)).toEqual({ cell, cols: 40, rows: 22 });
  });

  test('zooms in on a phone held upright', () => {
    const v = chooseViewport(374, 460);
    expect(v.cell).toBeGreaterThanOrEqual(18);
    expect(v.cols).toBeGreaterThanOrEqual(20);
    expect(v.cols).toBeLessThan(40);
    expect((v.rows + 1) * v.cell).toBeLessThanOrEqual(460);
  });

  test('zooms in on a phone held sideways', () => {
    const v = chooseViewport(486, 300);
    expect(v.cell).toBeGreaterThanOrEqual(22);
    expect(v.cols * v.cell).toBeLessThanOrEqual(486);
    expect(v.rows).toBeGreaterThanOrEqual(11);
  });

  test('never shows more than the cave', () => {
    expect(chooseViewport(300, 2000)).toMatchObject({ rows: 22 });
  });
});

describe('centerOn', () => {
  test('centers the target, but not past the cave edges', () => {
    expect(centerOn(20, 10, 40)).toBe(15);
    expect(centerOn(2, 10, 40)).toBe(0);
    expect(centerOn(39, 10, 40)).toBe(30);
    expect(centerOn(5, 40, 40)).toBe(0);
  });
});

describe('follow', () => {
  test('does not scroll while the target is away from the edges', () => {
    expect(follow(10, 15, 20, 40)).toBe(10);
  });

  test('scrolls one cell at a time as the target nears an edge', () => {
    expect(follow(10, 26, 20, 40)).toBe(11); // 4 cells from the right edge
    expect(follow(10, 13, 20, 40)).toBe(9); // 3 cells from the left edge
  });

  test('stops at the edges of the cave', () => {
    expect(follow(0, 1, 20, 40)).toBe(0);
    expect(follow(20, 39, 20, 40)).toBe(20);
  });

  test('catches up in one step after a jump', () => {
    expect(follow(0, 35, 20, 40)).toBe(20);
  });
});
