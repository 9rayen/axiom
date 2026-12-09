import { world, rect, set, voidGap } from './build';

// World 4, Combination: bouncing, colours, "everything", and laws that only work in pairs.
export const W4 = world(4, [
  {
    name: 'Bounce House', text: 'A wall seven tiles high. The floor could help, if it wanted to.',
    hints: ['A bouncy floor throws you back up.', '"the floor is bouncy". Hold jump each time you land to bounce higher.', 'Brute force: "I jump twice as high".'],
    solutions: [['the floor is bouncy'], ['I jump twice as high']],
    build: g => { rect(g, 12, 6, 12, 12, '#'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Spectrum', slots: 1, text: 'A crystal wall and a curtain of water. One law. Look at their colour.',
    hints: ['Both obstacles are blue.', 'A law can target a colour.', '"anything blue disappears".'],
    solutions: [['anything blue disappears']],
    build: g => { rect(g, 8, 1, 8, 12, 'B'); rect(g, 15, 1, 15, 12, 'W'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Everything', slots: 2, text: 'Lava, fire and spikes. Two slots. Three dangers.',
    hints: ['Three dangers, two slots. Something must cover all three.', 'A law about everything takes two slots.', '"everything is harmless".'],
    solutions: [['everything is harmless']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 11, 9, 12, 'R'); rect(g, 13, 1, 13, 10, 'F'); rect(g, 15, 10, 20, 10, 'S'); set(g, 2, 10, 'P'); set(g, 22, 10, 'G'); }
  },
  {
    name: 'Painter', slots: 2, text: 'Water, crystal and fire. Two laws for three problems.',
    hints: ['Three problems, two laws. Two of them already share a colour.', 'Paint the fire to match: "fire is blue".', 'Then: "anything blue disappears".'],
    solutions: [['fire is blue', 'anything blue disappears']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 11, 8, 12, 'W'); rect(g, 12, 1, 12, 10, 'B'); rect(g, 17, 1, 17, 10, 'F'); set(g, 2, 10, 'P'); set(g, 21, 10, 'G'); }
  },
  {
    name: 'Water Spring', text: 'The ring is high on a ledge. Below it, a pool.',
    hints: ['Water can be more than a hazard.', '"water is bouncy". Hold jump as you land to go higher.', 'The right half of the ceiling is safe.'],
    solutions: [['water is bouncy'], ['I jump twice as high'], ['gravity reverses when I jump']],
    build: g => { rect(g, 1, 1, 12, 1, 'S'); rect(g, 17, 5, 21, 5, '#'); set(g, 19, 4, 'G'); rect(g, 1, 11, 22, 12, '#'); rect(g, 10, 11, 16, 12, 'W'); set(g, 2, 10, 'P'); }
  },
  {
    name: 'The Shaft', text: 'The ring is high and far. The ceiling is spikes. The floor is lava.',
    hints: ['Two laws that are useless alone can be perfect together.', '"gravity reverses when I jump" plus "spikes are harmless".', 'Or wade with "lava is harmless" and jump with "I jump twice as high".'],
    solutions: [['gravity reverses when I jump', 'spikes are harmless'], ['lava is harmless', 'I jump twice as high']],
    build: g => { rect(g, 1, 12, 22, 12, '#'); rect(g, 4, 12, 15, 12, 'R'); rect(g, 1, 1, 22, 1, 'S'); rect(g, 3, 4, 6, 4, '#'); set(g, 4, 3, 'G'); set(g, 19, 11, 'P'); }
  },
  {
    name: 'Sky Lava', text: 'A lake of lava on the ceiling, and the ring inside it.',
    hints: ['Turning the lava to stone would bury the ring.', 'Fall upward, and make the lava safe.', '"gravity reverses when I jump" plus "lava is harmless".'],
    solutions: [['gravity reverses when I jump', 'lava is harmless'], ['the world is upside down', 'lava disappears']],
    build: g => { rect(g, 1, 1, 22, 3, 'R'); set(g, 12, 2, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Wet Fire', text: 'A pool of water right next to a wall of fire.',
    hints: ['Water can put out fire that is near it.', '"water extinguishes fire".', 'Then cross the pool: "I can walk on water".'],
    solutions: [['water extinguishes fire', 'I can walk on water'], ['fire is harmless', 'water freezes'], ['fire freezes water', 'fire is harmless']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 10, 11, 13, 12, 'W'); rect(g, 14, 1, 14, 10, 'F'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Molten Spring', text: 'The ring floats high above a lake of lava.',
    hints: ['You need a floor that throws you upward.', 'Lava can bounce, but it still burns.', '"lava is bouncy" plus "lava is harmless".'],
    solutions: [['lava is bouncy', 'lava is harmless'], ['lava turns into stone', 'the floor is bouncy']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 5, 11, 21, 12, 'R'); rect(g, 16, 5, 18, 5, '#'); set(g, 17, 4, 'G'); set(g, 2, 10, 'P'); }
  },
  {
    name: 'Prism', slots: 3, text: 'Crystal, water, fire, lava. Four problems, three slots.',
    hints: ['Crystal and water are already the same colour.', 'Paint the other two to match, then remove one colour.', '"lava is blue", "fire is blue", "anything blue disappears". Or one law for everything, plus the crystal.'],
    solutions: [['lava is blue', 'fire is blue', 'anything blue disappears'], ['everything is harmless', 'crystal is passable']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 7, 1, 7, 10, 'B'); rect(g, 11, 1, 11, 10, 'W'); rect(g, 15, 1, 15, 10, 'F'); rect(g, 17, 11, 20, 12, 'R'); set(g, 2, 10, 'P'); set(g, 21, 10, 'G'); }
  },
  {
    name: 'Bed of Nails', text: 'Spikes above, spikes below, and nothing under the lower spikes.',
    hints: ['Harmless spikes are still not a floor.', 'Make them safe and solid, or turn them into something else.', '"spikes turn into stone".'],
    solutions: [['spikes are solid', 'spikes are harmless'], ['spikes turn into stone']],
    build: g => { rect(g, 1, 1, 22, 6, '#'); rect(g, 4, 7, 19, 7, 'S'); rect(g, 4, 12, 19, 12, 'S'); voidGap(g, 4, 19, 13); set(g, 2, 12, 'P'); set(g, 21, 12, 'G'); }
  },
  {
    name: 'Observatory', text: 'A lava lake, a wall of fire, and the ring on a high ledge behind it.',
    hints: ['Three laws: the lava, the fire, the height.', '"lava turns into stone", "fire is harmless", "I jump twice as high".', 'Removing the fire works as well as taming it.'],
    solutions: [['lava turns into stone', 'fire is harmless', 'I jump twice as high'], ['lava turns into stone', 'fire disappears', 'I jump twice as high']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 11, 15, 12, 'R'); rect(g, 17, 1, 17, 10, 'F'); rect(g, 18, 5, 22, 5, '#'); set(g, 20, 4, 'G'); set(g, 2, 10, 'P'); }
  }
]);
