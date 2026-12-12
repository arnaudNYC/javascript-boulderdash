// Canvas renderer for the game.

import {
  DIR,
  OBJECT,
  ROCKFORD_SPRITES,
  SPACE_FLASH_SPRITE,
  isVertical,
  type Sprite,
} from './constants.ts';
import type { Cell, Game } from './game.ts';
import type { Input } from './input.ts';

const VISIBLE = { w: 40, h: 23 }; // 40x22 cave cells + 1 row for the score at the top
const SPRITE_SIZE = 32;

export class Renderer {
  readonly fps = 30;
  readonly step = 1 / this.fps;

  private readonly ctx: CanvasRenderingContext2D;
  private readonly spriteCtx: CanvasRenderingContext2D;
  private frame = 0;
  private dx = 0;
  private dy = 0;
  private invalid = { score: true, cave: true };
  private readonly unsubscribe: (() => void)[];
  private readonly canvas: HTMLCanvasElement;
  private readonly sprites: HTMLImageElement;
  private readonly game: Game;
  private readonly input: Input;

  constructor(canvas: HTMLCanvasElement, sprites: HTMLImageElement, game: Game, input: Input) {
    this.canvas = canvas;
    this.sprites = sprites;
    this.game = game;
    this.input = input;
    this.ctx = this.context(canvas);
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = sprites.width;
    spriteCanvas.height = sprites.height;
    this.spriteCtx = this.context(spriteCanvas, { willReadFrequently: true });
    this.spriteCtx.drawImage(sprites, 0, 0);

    const invalidateScore = () => (this.invalid.score = true);
    this.unsubscribe = [
      game.subscribe('level', (cave) => {
        this.colors(cave.color1, cave.color2);
        this.invalid.cave = true;
        this.invalid.score = true;
      }),
      game.subscribe('score', invalidateScore),
      game.subscribe('timer', invalidateScore),
      game.subscribe('diamond', invalidateScore),
      game.subscribe('flash', () => (this.invalid.cave = true)),
      game.subscribe('cell', (cell) => (cell.invalid = true)),
    ];
    this.resize();
  }

  dispose(): void {
    this.unsubscribe.forEach((fn) => fn());
  }

  private context(canvas: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings): CanvasRenderingContext2D {
    const ctx = canvas.getContext('2d', options);
    if (!ctx) throw new Error('2d canvas is not supported');
    return ctx;
  }

  /** Match the canvas's drawing size to its size on the page, which the CSS sets per screen size. */
  resize(): void {
    this.canvas.width = this.canvas.clientWidth;
    this.canvas.height = this.canvas.clientHeight;
    this.dx = this.canvas.width / VISIBLE.w;
    this.dy = this.canvas.height / VISIBLE.h;
    this.invalid.score = true;
    this.invalid.cave = true;
  }

  update(): void {
    this.frame++;
    this.score();
    this.game.eachCell((cell) => this.cell(cell));
    this.invalid.cave = false;
  }

  private score(): void {
    if (!this.invalid.score) return;
    const { diamonds, timer, score } = this.game;
    this.ctx.fillStyle = 'black';
    this.ctx.fillRect(0, 0, this.canvas.width, this.dy);
    this.number(3, diamonds.needed, 2, true);
    this.letter(5, '$');
    this.number(6, diamonds.collected >= diamonds.needed ? diamonds.extra : diamonds.value, 2);
    this.number(12, diamonds.collected, 2, true);
    this.number(25, timer, 3);
    this.number(31, score, 6);
    this.invalid.score = false;
  }

  private number(x: number, n: number, width: number, yellow = false): void {
    const word = ('000000' + n.toString()).slice(-width);
    for (let i = 0; i < word.length; ++i) this.letter(x + i, word[i], yellow);
  }

  private letter(x: number, c: string, yellow = false): void {
    this.ctx.drawImage(
      this.spriteCtx.canvas,
      (yellow ? 9 : 8) * SPRITE_SIZE, (c.charCodeAt(0) - 32) * 16, SPRITE_SIZE, 16,
      x * this.dx, 0, this.dx, this.dy - 4,
    );
  }

  private cell(cell: Cell): void {
    const object = cell.object;
    let sprite = object.sprite;
    const animated = (sprite.f ?? 0) > 1;
    if (!(this.invalid.cave || cell.invalid || animated || object === OBJECT.ROCKFORD)) return;

    if (object === OBJECT.ROCKFORD) {
      this.sprite(this.rockfordSprite(), cell);
      return;
    }
    if (object === OBJECT.SPACE && this.game.flash > this.game.frame) sprite = SPACE_FLASH_SPRITE;
    else if (object === OBJECT.MAGICWALL && !this.game.magic.active) sprite = OBJECT.BRICKWALL.sprite;
    this.sprite(sprite, cell);
    cell.invalid = false;
  }

  private sprite(sprite: Sprite, cell: Cell): void {
    const f = sprite.f ? Math.floor(((sprite.fps ?? 0) / this.fps) * this.frame) % sprite.f : 0;
    this.ctx.drawImage(
      this.spriteCtx.canvas,
      (sprite.x + f) * SPRITE_SIZE, sprite.y * SPRITE_SIZE, SPRITE_SIZE, SPRITE_SIZE,
      cell.p.x * this.dx, (1 + cell.p.y) * this.dy, this.dx, this.dy,
    );
  }

  private rockfordSprite(): Sprite {
    const { dir, lastXDir } = this.input;
    const { blink, tap } = this.game.idle;
    if (dir === DIR.LEFT || (isVertical(dir) && lastXDir === DIR.LEFT)) return ROCKFORD_SPRITES.left;
    if (dir === DIR.RIGHT || (isVertical(dir) && lastXDir === DIR.RIGHT)) return ROCKFORD_SPRITES.right;
    if (blink && tap) return ROCKFORD_SPRITES.blinktap;
    if (blink) return ROCKFORD_SPRITES.blink;
    if (tap) return ROCKFORD_SPRITES.tap;
    return ROCKFORD_SPRITES.still;
  }

  /** Recolor the sprite sheet with the cave's two colors. */
  private colors(color1: number, color2: number): void {
    const { width, height } = this.sprites;
    this.spriteCtx.clearRect(0, 0, width, height);
    this.spriteCtx.drawImage(this.sprites, 0, 0);
    const pixels = this.spriteCtx.getImageData(0, 0, width, height);
    const data = pixels.data;
    for (let n = 0; n < data.length; n += 4) {
      const color = (data[n] << 16) + (data[n + 1] << 8) + data[n + 2];
      const replacement = color === 0x3f3f3f ? color2 : color === 0xa52a00 ? color1 : null; // steel wall / dirt
      if (replacement !== null) {
        data[n] = (replacement >> 16) & 0xff;
        data[n + 1] = (replacement >> 8) & 0xff;
        data[n + 2] = replacement & 0xff;
      }
    }
    this.spriteCtx.putImageData(pixels, 0, 0);
  }
}
