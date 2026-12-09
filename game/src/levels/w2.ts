import { world, rect, set, voidGap } from './build';

// World 2, Matter: solid and passable, crystal, water, and the timing of a law.
export const W2 = world(2, [
  {
    name: 'Blue Door', text: 'A crystal wall seals the ring. The bridge you must cross is made of the same crystal.',
    hints: ['A law takes effect the moment you enact it, wherever you stand.', 'Cross the bridge first, then write the law.', '"I can walk through anything blue".'],
    solutions: [['I can walk through anything blue'], ['crystals disappear']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 6, 11, 10, 11, 'B'); voidGap(g, 6, 10, 12); rect(g, 16, 1, 16, 10, 'B'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Glass Floor', text: 'The ring is right below you. A floor of crystal is in the way.',
    hints: ['Floors are only solid because a law says so.', '"crystal is passable".', 'Or remove it: "crystals disappear".'],
    solutions: [['crystal is passable'], ['crystals disappear'], ['I can walk through crystal']],
    build: g => { rect(g, 1, 6, 22, 6, 'B'); set(g, 3, 5, 'P'); set(g, 12, 12, 'G'); }
  },
  {
    name: 'Ghost Wall', text: 'A stone wall from floor to ceiling. Notice what the floor is made of.',
    hints: ['The floor is crystal, not stone.', '"I can walk through walls".', 'Stone walls can also simply disappear.'],
    solutions: [['I can walk through walls'], ['walls disappear']],
    build: g => { rect(g, 1, 13, 22, 13, 'B'); rect(g, 12, 1, 12, 12, '#'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Still Water', text: 'Twelve tiles of deep water, and you cannot swim.',
    hints: ['Water is a material like any other.', '"I can walk on water".', 'Cold works too: "water freezes".'],
    solutions: [['I can walk on water'], ['water freezes'], ['anything blue is solid']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 6, 11, 17, 12, 'W'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Blue Everything', text: 'Blue water, then a blue wall. One law will not handle both.',
    hints: ['You need two laws: one for the water, one for the wall.', '"I can walk on water", then "crystals disappear".', 'Freeze the water first, then pass through anything blue.'],
    solutions: [['I can walk on water', 'crystals disappear'], ['water freezes', 'I can walk through anything blue']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 5, 11, 11, 12, 'W'); rect(g, 16, 1, 16, 10, 'B'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Deep End', text: 'The ring rests at the bottom of a pool.',
    hints: ['Water only drowns you because a law says so.', '"water is harmless".', 'Or drain it: "water disappears".'],
    solutions: [['water is harmless'], ['water disappears'], ['I can breathe underwater']],
    build: g => { rect(g, 1, 8, 22, 12, '#'); rect(g, 9, 8, 14, 12, 'W'); set(g, 11, 12, 'G'); set(g, 2, 7, 'P'); }
  },
  {
    name: 'Under Glass', text: 'The ring hangs from the ceiling. A crystal sheet hangs between you and it.',
    hints: ['You need to fall up, and through.', '"gravity reverses when I jump" plus "crystal is passable".', 'Two laws, either order.'],
    solutions: [['gravity reverses when I jump', 'crystal is passable'], ['the world is upside down', 'crystals disappear']],
    build: g => { rect(g, 1, 7, 22, 7, 'B'); set(g, 12, 1, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Waterfall', text: 'A column of water from ceiling to floor. Freezing it would only build a wall.',
    hints: ['You need to go through the water, not over it.', '"water is harmless".', 'Or make it vanish.'],
    solutions: [['water is harmless'], ['water disappears'], ['I can breathe underwater']],
    build: g => { rect(g, 11, 1, 12, 12, 'W'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Lake Ceiling', text: 'A lake hangs upside down along the ceiling. The ring is inside it.',
    hints: ['Getting up there is one law. Surviving the water is another.', '"gravity reverses when I jump" and "water is harmless".', 'Draining the lake works as well.'],
    solutions: [['gravity reverses when I jump', 'water is harmless'], ['the world is upside down', 'water is harmless'], ['gravity reverses when I jump', 'water disappears']],
    build: g => { rect(g, 1, 1, 22, 3, 'W'); set(g, 12, 1, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Stand on Glass', text: 'A stone wall, a crystal bridge, and nothing under either. Where you stand when you write matters.',
    hints: ['Walking through walls also means falling through stone floors.', 'Stand on the crystal bridge first.', 'Then: "I can walk through walls".'],
    solutions: [['I can walk through walls'], ['walls disappear']],
    build: g => { rect(g, 1, 12, 6, 12, '#'); rect(g, 7, 12, 22, 12, 'B'); voidGap(g, 7, 22, 13); rect(g, 14, 1, 14, 11, '#'); set(g, 2, 11, 'P'); set(g, 20, 11, 'G'); }
  },
  {
    name: 'Three Deep', text: 'A pool three tiles deep, then a curtain of water. Freezing everything traps you.',
    hints: ['Ice would make a floor and a wall at once.', 'Make the water safe, then climb out of the pool.', '"water is harmless" plus "I jump higher".'],
    solutions: [['water is harmless', 'I jump higher'], ['water is harmless', 'I can double jump'], ['water disappears', 'I jump higher']],
    build: g => { rect(g, 1, 9, 22, 12, '#'); rect(g, 5, 9, 12, 11, 'W'); rect(g, 16, 1, 17, 8, 'W'); set(g, 2, 8, 'P'); set(g, 20, 8, 'G'); }
  },
  {
    name: 'Matter Exam', text: 'Water, a tall crystal wall, then stone. The whole floor is crystal.',
    hints: ['Three obstacles, three laws.', 'The crystal wall has a gap at the top.', 'Stone walls are safe to pass here, because the floor is crystal.'],
    solutions: [['water freezes', 'I jump twice as high', 'I can walk through walls'], ['I can walk on water', 'I jump twice as high', 'walls disappear']],
    build: g => { rect(g, 1, 11, 22, 12, 'B'); rect(g, 4, 11, 9, 12, 'W'); rect(g, 13, 4, 13, 10, 'B'); rect(g, 18, 1, 18, 10, '#'); set(g, 2, 10, 'P'); set(g, 21, 10, 'G'); }
  }
]);
