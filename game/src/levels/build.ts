import { COLS, ROWS, Level, Decree } from '../engine/core';

export type G = string[][];
export const room = (): G => Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => (y === 0 || y === ROWS - 1 || x === 0 || x === COLS - 1 ? '#' : '.')));
export const rect = (g: G, x0: number, y0: number, x1: number, y1: number, ch: string) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
export const set = (g: G, x: number, y: number, ch: string) => { g[y][x] = ch; };
/** solid block from row y0 down to the floor (row 12) */
export const pillar = (g: G, x0: number, x1: number, y0: number, ch = '#') => rect(g, x0, y0, x1, 12, ch);
/** open the bottom border so falling there leaves the world */
export const voidGap = (g: G, x0: number, x1: number, top = 12) => rect(g, x0, top, x1, 13, '.');

export interface Spec {
  name: string; text: string; hints: string[]; solutions: string[][];
  slots?: number; flood?: Level['flood']; decrees?: Decree[];
  build: (g: G) => void;
}
export function world(n: number, specs: Spec[]): Level[] {
  return specs.map((s, i) => {
    const g = room(); s.build(g);
    return {
      id: n + '-' + (i + 1), world: n, index: i + 1, name: s.name, text: s.text, map: g.map(r => r.join('')),
      slots: s.slots ?? 3, flood: s.flood, decrees: s.decrees, hints: s.hints, solutions: s.solutions
    };
  });
}

import { parseLocal } from '../engine/parser';
/** a decree from the Judge, written as a sentence and compiled by the same parser players use */
export function decreeAt(at: number, sentence: string): Decree {
  const r = parseLocal(sentence);
  if (!r || !('rule' in r)) throw new Error('decree does not parse: ' + sentence);
  return { at, rule: r.rule, text: sentence };
}
