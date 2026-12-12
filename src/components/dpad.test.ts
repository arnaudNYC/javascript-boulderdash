import { describe, expect, test } from 'vitest';
import { DIR } from '../game/constants.ts';
import { dpadDirection } from './dpad.ts';

describe('dpadDirection', () => {
  test('points along the dominant axis', () => {
    expect(dpadDirection(40, 5, 50)).toBe(DIR.RIGHT);
    expect(dpadDirection(-40, 10, 50)).toBe(DIR.LEFT);
    expect(dpadDirection(5, -40, 50)).toBe(DIR.UP);
    expect(dpadDirection(-10, 40, 50)).toBe(DIR.DOWN);
  });

  test('ignores touches near the center', () => {
    expect(dpadDirection(3, 4, 50)).toBeNull();
    expect(dpadDirection(0, 0, 50)).toBeNull();
  });

  test('still works outside the pad, e.g. after sliding off it', () => {
    expect(dpadDirection(200, 20, 50)).toBe(DIR.RIGHT);
  });
});
