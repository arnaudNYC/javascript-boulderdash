import { DIR, type Dir } from '../game/constants.ts';

/**
 * The direction a touch points to on a D-pad, from its offset to the pad's center.
 * Touches within the dead zone (a fraction of the pad's radius) point nowhere.
 */
export function dpadDirection(dx: number, dy: number, radius: number, deadZone = 0.2): Dir | null {
  if (Math.hypot(dx, dy) < radius * deadZone) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? DIR.RIGHT : DIR.LEFT;
  return dy > 0 ? DIR.DOWN : DIR.UP;
}
