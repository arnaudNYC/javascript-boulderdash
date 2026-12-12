// Wires the game, renderer and keyboard together and runs the main loop.

import { DIR, type Dir } from './constants.ts';
import { Game, type LevelStorage } from './game.ts';
import { Input } from './input.ts';
import { Renderer } from './renderer.ts';

export interface LevelInfo {
  index: number;
  count: number;
  name: string;
  description: string;
}

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  sprites: HTMLImageElement;
  storage?: LevelStorage;
  onLevel?: (info: LevelInfo) => void;
  onFps?: (fps: number) => void;
}

export interface Engine {
  readonly game: Game;
  prev(): void;
  next(): void;
  restart(): void;
  /** Start moving Rockford in a direction, as if its arrow key were pressed. */
  press(dir: Dir): void;
  /** Stop moving in a direction, as if its arrow key were released. */
  release(dir: Dir): void;
  /** Hold or release grab (dig or collect without moving), as with the space bar. */
  setGrab(on: boolean): void;
  dispose(): void;
}

const DIRECTION_KEYS: Record<string, Dir> = {
  ArrowUp: DIR.UP,
  ArrowDown: DIR.DOWN,
  ArrowLeft: DIR.LEFT,
  ArrowRight: DIR.RIGHT,
};

export function createEngine({ canvas, sprites, storage, onLevel, onFps }: EngineOptions): Engine {
  const input = new Input();
  const game = new Game({ input, storage });
  const renderer = new Renderer(canvas, sprites, game, input);

  const unsubscribeLevel = game.subscribe('level', (cave) =>
    onLevel?.({ index: cave.index, count: game.caveCount, name: cave.name, description: cave.description }),
  );
  game.reset();

  const keydown = (ev: KeyboardEvent) => {
    const dir = DIRECTION_KEYS[ev.key];
    if (dir !== undefined) input.start(dir);
    else if (ev.key === ' ') input.grab = true;
    else if (ev.key === 'Escape') game.reset(game.index);
    else if (ev.key === 'PageUp') game.prev();
    else if (ev.key === 'PageDown') game.next();
    else return;
    ev.preventDefault(); // stop arrow keys and space from scrolling the page
  };

  const keyup = (ev: KeyboardEvent) => {
    const dir = DIRECTION_KEYS[ev.key];
    if (dir !== undefined) input.stop(dir);
    else if (ev.key === ' ') input.grab = false;
  };

  const blur = () => input.reset(); // don't keep running after the window loses focus mid key press
  // Watch the canvas itself, not the window: its size also changes when the page layout does.
  const resizeObserver = new ResizeObserver(() => renderer.resize());
  resizeObserver.observe(canvas);

  document.addEventListener('keydown', keydown);
  document.addEventListener('keyup', keyup);
  window.addEventListener('blur', blur);

  let last = performance.now();
  let gdt = 0;
  let rdt = 0;
  let fpsFrames = 0;
  let fpsSince = last;
  let raf = 0;

  const frame = (now: number) => {
    // cap the delta: requestAnimationFrame pauses in background tabs
    const dt = Math.min(1, Math.max(0, now - last) / 1000);
    last = now;
    gdt += dt;
    while (gdt > game.step) {
      gdt -= game.step;
      game.update();
    }
    rdt += dt;
    if (rdt > renderer.step) {
      rdt -= renderer.step;
      renderer.update();
    }
    fpsFrames++;
    if (now - fpsSince >= 1000) {
      onFps?.(Math.round((fpsFrames * 1000) / (now - fpsSince)));
      fpsFrames = 0;
      fpsSince = now;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    game,
    prev: () => game.prev(),
    next: () => game.next(),
    restart: () => game.reset(game.index),
    press: (dir) => input.start(dir),
    release: (dir) => input.stop(dir),
    setGrab: (on) => {
      input.grab = on;
    },
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', keydown);
      document.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
      resizeObserver.disconnect();
      unsubscribeLevel();
      renderer.dispose();
    },
  };
}
