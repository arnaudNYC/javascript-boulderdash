// Which part of the cave is visible, and how it scrolls to follow Rockford.

export interface Viewport {
  /** Size of one square cell, in canvas pixels. */
  cell: number;
  /** Number of cave columns and rows visible (the score row is extra). */
  cols: number;
  rows: number;
}

export interface ViewportOptions {
  caveCols?: number;
  caveRows?: number;
  /** Show the whole cave when its cells would be at least this big (the smallest desktop size is 16). */
  minFullCell?: number;
  /** Otherwise zoom in to show about this many columns and rows. */
  targetCols?: number;
  targetRows?: number;
}

/** Pick a cell size and visible area for a canvas of the given size (in pixels). */
export function chooseViewport(width: number, height: number, options: ViewportOptions = {}): Viewport {
  const { caveCols = 40, caveRows = 22, minFullCell = 16, targetCols = 20, targetRows = 12 } = options;
  const full = Math.floor(Math.min(width / caveCols, height / (caveRows + 1)));
  if (full >= minFullCell) return { cell: full, cols: caveCols, rows: caveRows };
  const cell = Math.max(1, full, Math.floor(Math.min(width / targetCols, height / (targetRows + 1))));
  return {
    cell,
    cols: Math.max(1, Math.min(caveCols, Math.floor(width / cell))),
    rows: Math.max(1, Math.min(caveRows, Math.floor(height / cell) - 1)),
  };
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** The scroll offset that centers a target, kept within the cave. */
export function centerOn(target: number, visible: number, total: number): number {
  return clamp(target - Math.floor(visible / 2), 0, Math.max(0, total - visible));
}

/**
 * Scroll only when the target gets within `margin` cells of the visible edge, as on the C64,
 * and never past the edge of the cave.
 */
export function follow(offset: number, target: number, visible: number, total: number): number {
  const margin = Math.min(4, Math.floor((visible - 1) / 2));
  let next = offset;
  if (target < offset + margin) next = target - margin;
  else if (target > offset + visible - 1 - margin) next = target - (visible - 1 - margin);
  return clamp(next, 0, Math.max(0, total - visible));
}
