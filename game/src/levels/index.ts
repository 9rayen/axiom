import { W1 } from './w1';
import { W2 } from './w2';
import { W3 } from './w3';
import { W4 } from './w4';
import { W5 } from './w5';
import { W6 } from './w6';
import { W7 } from './w7';
import { W8 } from './w8';
import type { Level } from '../engine/core';

export const WORLDS = [
  { n: 1, name: 'Foundations', place: 'Stone lab', idea: 'Gravity and body laws', levels: W1 },
  { n: 2, name: 'Matter', place: 'Crystal caves', idea: 'Solid, passable and timing', levels: W2 },
  { n: 3, name: 'Elements', place: 'Volcano', idea: 'Harm, fire, ice and transforms', levels: W3 },
  { n: 4, name: 'Combination', place: 'Observatory', idea: 'Bounce, colour and pairs of laws', levels: W4 },
  { n: 5, name: 'Timing', place: 'Clock tower', idea: 'Rising lava and the speed of time', levels: W5 },
  { n: 6, name: 'Relations', place: 'Factory', idea: 'Crates, plates, gates and swaps', levels: W6 },
  { n: 7, name: 'Opposition', place: 'Courtroom', idea: 'The Judge writes laws against you', levels: W7 },
  { n: 8, name: 'The Last Axiom', place: 'The void', idea: 'One law, total mastery', levels: W8 },
];
export const ALL_LEVELS: Level[] = WORLDS.flatMap(w => w.levels);
