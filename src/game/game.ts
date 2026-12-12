// Game logic, independent of rendering.

import { CAVES, type Cave } from './caves.ts';
import {
  BUTTERFLIES,
  CARDINAL_DIRS,
  ALL_DIRS,
  DIR,
  EXPLODETODIAMOND,
  EXPLODETOSPACE,
  FIREFLIES,
  OBJECT,
  PREROCKFORDS,
  isButterfly,
  isFirefly,
  isHorizontal,
  neighbour,
  objectByCode,
  rotateLeft,
  rotateRight,
  type Dir,
  type GameObject,
  type Point,
} from './constants.ts';
import type { Input } from './input.ts';

export interface Cell {
  readonly p: Point;
  /** The game frame in which this cell last changed: a cell is updated at most once per frame. */
  frame: number;
  object: GameObject;
  /** Set when the cell must be redrawn. */
  invalid: boolean;
}

export interface Diamonds {
  collected: number;
  needed: number;
  value: number;
  extra: number;
}

interface GameEvents {
  level: [cave: Cave];
  cell: [cell: Cell];
  score: [score: number];
  timer: [timer: number];
  diamond: [diamonds: Diamonds];
  flash: [];
}

type Listener<K extends keyof GameEvents> = (...args: GameEvents[K]) => void;

/** The subset of the Storage API the game uses to remember the current level. */
export interface LevelStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface GameOptions {
  input: Input;
  caves?: readonly Cave[];
  storage?: LevelStorage;
  /** Returns a number in [0, 1). Defaults to Math.random. */
  random?: () => number;
}

const LEVEL_KEY = 'boulderdash.level';

export class Game {
  readonly fps = 10; // game frames per second
  readonly step = 1 / this.fps; // seconds per game frame
  readonly birth = 2 * this.fps; // frame in which rockford is born

  score = 0;
  index = 0;
  cave!: Cave;
  width = 0;
  height = 0;
  cells: Cell[][] = [];
  frame = 0;
  timer = 0;
  idle = { blink: false, tap: false };
  flash = 0; // frame until which the cave flashes white once enough diamonds are collected
  won = false;
  foundRockford = 0;
  diamonds: Diamonds = { collected: 0, needed: 0, value: 0, extra: 0 };
  amoeba = { max: 0, slow: 0, size: 0, enclosed: true, dead: null as GameObject | null };
  magic = { active: false, time: 0 };

  private readonly input: Input;
  private readonly caves: readonly Cave[];
  private readonly storage: LevelStorage | undefined;
  private readonly random: () => number;
  private listeners: { [K in keyof GameEvents]?: Listener<K>[] } = {};

  constructor(options: GameOptions) {
    this.input = options.input;
    this.caves = options.caves ?? CAVES;
    this.storage = options.storage;
    this.random = options.random ?? Math.random;
  }

  get caveCount(): number {
    return this.caves.length;
  }

  //---------------------------------------------------------------------------
  // level lifecycle
  //---------------------------------------------------------------------------

  reset(n?: number): void {
    const requested = n ?? Number(this.storage?.getItem(LEVEL_KEY) ?? 0);
    const index = Math.min(this.caves.length - 1, Math.max(0, Number.isFinite(requested) ? requested : 0));
    this.storage?.setItem(LEVEL_KEY, String(index));

    this.index = index;
    this.cave = this.caves[index];
    this.width = this.cave.width;
    this.height = this.cave.height;
    this.frame = 0;
    this.foundRockford = 0;
    this.timer = this.cave.caveTime;
    this.idle = { blink: false, tap: false };
    this.flash = 0;
    this.won = false;
    this.diamonds = {
      collected: 0,
      needed: this.cave.diamondsNeeded,
      value: this.cave.initialDiamondValue,
      extra: this.cave.extraDiamondValue,
    };
    this.amoeba = {
      max: this.cave.amoebaMaxSize,
      slow: this.cave.amoebaSlowGrowthTime / this.step,
      size: 0,
      enclosed: true,
      dead: null,
    };
    this.magic = { active: false, time: this.cave.magicWallMillingTime / this.step };
    this.cells = [];
    for (let x = 0; x < this.width; ++x) {
      this.cells[x] = [];
      for (let y = 0; y < this.height; ++y)
        this.cells[x][y] = { p: { x, y }, frame: 0, object: objectByCode(this.cave.map[x][y]), invalid: true };
    }
    this.publish('level', this.cave);
  }

  prev(): void {
    if (this.index > 0) this.reset(this.index - 1);
  }

  next(): void {
    if (this.index < this.caves.length - 1) this.reset(this.index + 1);
  }

  //---------------------------------------------------------------------------
  // cell access
  //---------------------------------------------------------------------------

  cell(p: Point, dir?: Dir): Cell {
    const q = neighbour(p, dir);
    return this.cells[q.x][q.y];
  }

  get(p: Point, dir?: Dir): GameObject {
    return this.cell(p, dir).object;
  }

  set(p: Point, o: GameObject, dir?: Dir): void {
    const cell = this.cell(p, dir);
    cell.object = o;
    cell.frame = this.frame;
    this.publish('cell', cell);
  }

  clear(p: Point, dir?: Dir): void {
    this.set(p, OBJECT.SPACE, dir);
  }

  move(p: Point, dir: Dir, o: GameObject): void {
    this.clear(p);
    this.set(p, o, dir);
  }

  private is(o: GameObject, p: Point, dir?: Dir): boolean {
    return this.get(p, dir) === o;
  }

  isempty = (p: Point, dir?: Dir) => this.is(OBJECT.SPACE, p, dir);
  isdirt = (p: Point, dir?: Dir) => this.is(OBJECT.DIRT, p, dir);
  isboulder = (p: Point, dir?: Dir) => this.is(OBJECT.BOULDER, p, dir);
  isrockford = (p: Point, dir?: Dir) => this.is(OBJECT.ROCKFORD, p, dir);
  isdiamond = (p: Point, dir?: Dir) => this.is(OBJECT.DIAMOND, p, dir);
  isamoeba = (p: Point, dir?: Dir) => this.is(OBJECT.AMOEBA, p, dir);
  ismagic = (p: Point, dir?: Dir) => this.is(OBJECT.MAGICWALL, p, dir);
  isoutbox = (p: Point, dir?: Dir) => this.is(OBJECT.OUTBOX, p, dir);
  isfallingdiamond = (p: Point, dir?: Dir) => this.is(OBJECT.DIAMONDFALLING, p, dir);
  isfirefly = (p: Point, dir?: Dir) => isFirefly(this.get(p, dir));
  isbutterfly = (p: Point, dir?: Dir) => isButterfly(this.get(p, dir));
  isexplodable = (p: Point, dir?: Dir) => this.get(p, dir).explodable;
  isconsumable = (p: Point, dir?: Dir) => this.get(p, dir).consumable;
  isrounded = (p: Point, dir?: Dir) => this.get(p, dir).rounded;

  private anyNeighbour(p: Point, test: (p: Point, dir?: Dir) => boolean): boolean {
    return CARDINAL_DIRS.some((dir) => test(p, dir));
  }

  eachCell(fn: (cell: Cell) => void): void {
    for (let y = 0; y < this.height; y++)
      for (let x = 0; x < this.width; x++)
        fn(this.cells[x][y]);
  }

  //---------------------------------------------------------------------------
  // frame update
  //---------------------------------------------------------------------------

  update(): void {
    this.beginFrame();
    this.eachCell((cell) => {
      if (cell.frame < this.frame) this.updateCell(cell);
    });
    this.endFrame();
  }

  private updateCell(cell: Cell): void {
    const p = cell.p;
    switch (cell.object) {
      case OBJECT.PREROCKFORD1: return this.updatePreRockford(p, 1);
      case OBJECT.PREROCKFORD2: return this.updatePreRockford(p, 2);
      case OBJECT.PREROCKFORD3: return this.updatePreRockford(p, 3);
      case OBJECT.PREROCKFORD4: return this.updatePreRockford(p, 4);
      case OBJECT.ROCKFORD: return this.updateRockford(p, this.input.dir);
      case OBJECT.BOULDER: return this.updateBoulder(p);
      case OBJECT.BOULDERFALLING: return this.updateBoulderFalling(p);
      case OBJECT.DIAMOND: return this.updateDiamond(p);
      case OBJECT.DIAMONDFALLING: return this.updateDiamondFalling(p);
      case OBJECT.FIREFLY1: return this.updateFirefly(p, DIR.LEFT);
      case OBJECT.FIREFLY2: return this.updateFirefly(p, DIR.UP);
      case OBJECT.FIREFLY3: return this.updateFirefly(p, DIR.RIGHT);
      case OBJECT.FIREFLY4: return this.updateFirefly(p, DIR.DOWN);
      case OBJECT.BUTTERFLY1: return this.updateButterfly(p, DIR.LEFT);
      case OBJECT.BUTTERFLY2: return this.updateButterfly(p, DIR.UP);
      case OBJECT.BUTTERFLY3: return this.updateButterfly(p, DIR.RIGHT);
      case OBJECT.BUTTERFLY4: return this.updateButterfly(p, DIR.DOWN);
      case OBJECT.EXPLODETOSPACE0: return this.set(p, EXPLODETOSPACE[1]);
      case OBJECT.EXPLODETOSPACE1: return this.set(p, EXPLODETOSPACE[2]);
      case OBJECT.EXPLODETOSPACE2: return this.set(p, EXPLODETOSPACE[3]);
      case OBJECT.EXPLODETOSPACE3: return this.set(p, EXPLODETOSPACE[4]);
      case OBJECT.EXPLODETOSPACE4: return this.set(p, EXPLODETOSPACE[5]);
      case OBJECT.EXPLODETODIAMOND0: return this.set(p, EXPLODETODIAMOND[1]);
      case OBJECT.EXPLODETODIAMOND1: return this.set(p, EXPLODETODIAMOND[2]);
      case OBJECT.EXPLODETODIAMOND2: return this.set(p, EXPLODETODIAMOND[3]);
      case OBJECT.EXPLODETODIAMOND3: return this.set(p, EXPLODETODIAMOND[4]);
      case OBJECT.EXPLODETODIAMOND4: return this.set(p, EXPLODETODIAMOND[5]);
      case OBJECT.AMOEBA: return this.updateAmoeba(p);
      case OBJECT.PREOUTBOX: return this.updatePreOutbox(p);
    }
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(min + this.random() * (max - min));
  }

  private beginFrame(): void {
    this.frame++;
    this.amoeba.size = 0;
    this.amoeba.enclosed = true;
    this.idle =
      this.input.dir !== null
        ? { blink: false, tap: false }
        : {
            blink: this.randomInt(1, 4) === 1 ? !this.idle.blink : this.idle.blink,
            tap: this.randomInt(1, 16) === 1 ? !this.idle.tap : this.idle.tap,
          };
  }

  private endFrame(): void {
    if (!this.amoeba.dead) {
      if (this.amoeba.enclosed) this.amoeba.dead = OBJECT.DIAMOND;
      else if (this.amoeba.size > this.amoeba.max) this.amoeba.dead = OBJECT.BOULDER;
      else if (this.amoeba.slow > 0) this.amoeba.slow--;
    }
    this.magic.active = this.magic.active && --this.magic.time > 0;
    this.flashWhenEnoughDiamondsCollected();
    if (this.won) this.runOutTimer();
    else if (this.frame - this.foundRockford > 4 * this.fps) this.loseLevel();
    else this.autoDecreaseTimer();
  }

  //---------------------------------------------------------------------------
  // scoring and timer
  //---------------------------------------------------------------------------

  private decreaseTimer(n = 1): boolean {
    this.timer = Math.max(0, this.timer - n);
    this.publish('timer', this.timer);
    return this.timer === 0;
  }

  private autoDecreaseTimer(): void {
    if (this.frame > this.birth && this.frame % this.fps === 0) this.decreaseTimer(1);
  }

  private runOutTimer(): void {
    const amount = Math.min(3, this.timer);
    this.increaseScore(amount);
    if (this.decreaseTimer(amount)) this.next();
  }

  private collectDiamond(): void {
    this.diamonds.collected++;
    this.increaseScore(
      this.diamonds.collected > this.diamonds.needed ? this.diamonds.extra : this.diamonds.value,
    );
    this.publish('diamond', this.diamonds);
  }

  private increaseScore(n: number): void {
    this.score += n;
    this.publish('score', this.score);
  }

  private flashWhenEnoughDiamondsCollected(): void {
    if (!this.flash && this.diamonds.collected >= this.diamonds.needed)
      this.flash = this.frame + Math.round(this.fps / 5); // flash for 1/5th of a second
    if (this.frame <= this.flash) this.publish('flash');
  }

  private loseLevel(): void {
    this.reset(this.index);
  }

  private winLevel(): void {
    this.won = true;
  }

  //---------------------------------------------------------------------------
  // object behaviour
  //---------------------------------------------------------------------------

  private updatePreRockford(p: Point, n: number): void {
    // As in the original, the birth animation advances two stages at a time (1 -> 3 -> rockford).
    if (this.frame >= this.birth) this.set(p, PREROCKFORDS[Math.min(n + 1, PREROCKFORDS.length - 1)]);
  }

  private updatePreOutbox(p: Point): void {
    if (this.diamonds.collected >= this.diamonds.needed) this.set(p, OBJECT.OUTBOX);
  }

  private updateRockford(p: Point, dir: Dir | null): void {
    this.foundRockford = this.frame;
    if (this.won) {
      // rockford has found the outbox: don't let him move
    } else if (this.timer === 0) {
      this.explode(p);
    } else if (dir === null) {
      // standing still
    } else if (this.input.grab) {
      if (this.isdirt(p, dir)) {
        this.clear(p, dir);
      } else if (this.isdiamond(p, dir) || this.isfallingdiamond(p, dir)) {
        this.clear(p, dir);
        this.collectDiamond();
      } else if (isHorizontal(dir) && this.isboulder(p, dir)) {
        this.push(p, dir);
      }
    } else if (this.isempty(p, dir) || this.isdirt(p, dir)) {
      this.move(p, dir, OBJECT.ROCKFORD);
    } else if (this.isdiamond(p, dir)) {
      this.move(p, dir, OBJECT.ROCKFORD);
      this.collectDiamond();
    } else if (isHorizontal(dir) && this.isboulder(p, dir)) {
      this.push(p, dir);
    } else if (this.isoutbox(p, dir)) {
      this.move(p, dir, OBJECT.ROCKFORD);
      this.winLevel();
    }
  }

  /** Shared logic for boulders and diamonds, at rest or falling. */
  private updateFallingObject(p: Point, resting: GameObject, falling: GameObject, magicTo: GameObject, isFalling: boolean): void {
    if (this.isempty(p, DIR.DOWN)) {
      if (isFalling) this.move(p, DIR.DOWN, falling);
      else this.set(p, falling);
    } else if (isFalling && this.isexplodable(p, DIR.DOWN)) {
      this.explode(p, DIR.DOWN);
    } else if (isFalling && this.ismagic(p, DIR.DOWN)) {
      this.domagic(p, magicTo);
    } else if (this.isrounded(p, DIR.DOWN) && this.isempty(p, DIR.LEFT) && this.isempty(p, DIR.DOWNLEFT)) {
      this.move(p, DIR.LEFT, falling);
    } else if (this.isrounded(p, DIR.DOWN) && this.isempty(p, DIR.RIGHT) && this.isempty(p, DIR.DOWNRIGHT)) {
      this.move(p, DIR.RIGHT, falling);
    } else if (isFalling) {
      this.set(p, resting);
    }
  }

  private updateBoulder(p: Point): void {
    this.updateFallingObject(p, OBJECT.BOULDER, OBJECT.BOULDERFALLING, OBJECT.DIAMOND, false);
  }

  private updateBoulderFalling(p: Point): void {
    this.updateFallingObject(p, OBJECT.BOULDER, OBJECT.BOULDERFALLING, OBJECT.DIAMOND, true);
  }

  private updateDiamond(p: Point): void {
    this.updateFallingObject(p, OBJECT.DIAMOND, OBJECT.DIAMONDFALLING, OBJECT.BOULDER, false);
  }

  private updateDiamondFalling(p: Point): void {
    this.updateFallingObject(p, OBJECT.DIAMOND, OBJECT.DIAMONDFALLING, OBJECT.BOULDER, true);
  }

  /** Fireflies follow walls turning left; butterflies turn right. Both explode next to rockford or amoeba. */
  private updateEnemy(p: Point, dir: Dir, kinds: Partial<Record<Dir, GameObject>>, turn: (d: Dir) => Dir, unturn: (d: Dir) => Dir): void {
    const newdir = turn(dir);
    if (this.anyNeighbour(p, this.isrockford) || this.anyNeighbour(p, this.isamoeba)) this.explode(p);
    else if (this.isempty(p, newdir)) this.move(p, newdir, kinds[newdir]!);
    else if (this.isempty(p, dir)) this.move(p, dir, kinds[dir]!);
    else this.set(p, kinds[unturn(dir)]!);
  }

  private updateFirefly(p: Point, dir: Dir): void {
    this.updateEnemy(p, dir, FIREFLIES, rotateLeft, rotateRight);
  }

  private updateButterfly(p: Point, dir: Dir): void {
    this.updateEnemy(p, dir, BUTTERFLIES, rotateRight, rotateLeft);
  }

  private updateAmoeba(p: Point): void {
    if (this.amoeba.dead) {
      this.set(p, this.amoeba.dead);
      return;
    }
    this.amoeba.size++;
    if (this.anyNeighbour(p, this.isempty) || this.anyNeighbour(p, this.isdirt)) this.amoeba.enclosed = false;
    if (this.frame >= this.birth) {
      const grow = this.amoeba.slow ? this.randomInt(1, 128) < 4 : this.randomInt(1, 4) === 1;
      const dir = CARDINAL_DIRS[Math.round(this.random() * (CARDINAL_DIRS.length - 1))];
      if (grow && (this.isdirt(p, dir) || this.isempty(p, dir))) this.set(p, OBJECT.AMOEBA, dir);
    }
  }

  private explode(p: Point, dir?: Dir): void {
    const p2 = neighbour(p, dir);
    const explosion = this.isbutterfly(p2) ? OBJECT.EXPLODETODIAMOND0 : OBJECT.EXPLODETOSPACE0;
    this.set(p2, explosion);
    for (const d of ALL_DIRS) {
      if (this.isexplodable(p2, d)) this.explode(p2, d);
      else if (this.isconsumable(p2, d)) this.set(p2, explosion, d);
    }
  }

  private push(p: Point, dir: Dir): void {
    const p2 = neighbour(p, dir);
    if (this.isempty(p2, dir) && this.randomInt(1, 8) === 1) {
      this.move(p2, dir, OBJECT.BOULDER);
      if (!this.input.grab) this.move(p, dir, OBJECT.ROCKFORD);
    }
  }

  private domagic(p: Point, to: GameObject): void {
    if (this.magic.time > 0) {
      this.magic.active = true;
      this.clear(p);
      const p2 = { x: p.x, y: p.y + 2 };
      if (this.isempty(p2)) this.set(p2, to);
    }
  }

  //---------------------------------------------------------------------------
  // events
  //---------------------------------------------------------------------------

  subscribe<K extends keyof GameEvents>(event: K, listener: Listener<K>): () => void {
    const list = (this.listeners[event] ??= []) as Listener<K>[];
    list.push(listener);
    return () => {
      const i = list.indexOf(listener);
      if (i >= 0) list.splice(i, 1);
    };
  }

  private publish<K extends keyof GameEvents>(event: K, ...args: GameEvents[K]): void {
    const list = this.listeners[event] as Listener<K>[] | undefined;
    list?.forEach((listener) => listener(...args));
  }
}
