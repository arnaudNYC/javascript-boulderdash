import { DIR, type Dir } from './constants.ts';

/** Tracks which direction keys are held, so Rockford keeps moving while a key is down. */
export class Input {
  dir: Dir | null = null;
  lastXDir: Dir | null = null;
  grab = false;
  private held = { up: false, down: false, left: false, right: false };

  start(dir: Dir): void {
    this.setHeld(dir, true);
    this.dir = dir;
    if (dir === DIR.LEFT || dir === DIR.RIGHT) this.lastXDir = dir;
  }

  stop(dir: Dir): void {
    this.setHeld(dir, false);
    if (this.dir === dir) this.dir = this.where();
  }

  reset(): void {
    this.dir = null;
    this.grab = false;
    this.held = { up: false, down: false, left: false, right: false };
  }

  private setHeld(dir: Dir, on: boolean): void {
    if (dir === DIR.UP) this.held.up = on;
    else if (dir === DIR.DOWN) this.held.down = on;
    else if (dir === DIR.LEFT) this.held.left = on;
    else if (dir === DIR.RIGHT) this.held.right = on;
  }

  private where(): Dir | null {
    if (this.held.up) return DIR.UP;
    if (this.held.down) return DIR.DOWN;
    if (this.held.left) return DIR.LEFT;
    if (this.held.right) return DIR.RIGHT;
    return null;
  }
}
