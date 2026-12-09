import { world, rect, set, pillar, voidGap, decreeAt as d } from './build';

// World 7, Opposition: the Judge enacts laws against you on his own clock. Time laws cannot delay him.
// Your laws are written after his, so they win. Spiked ceilings close the easy escapes.
export const W7 = world(7, [
  {
    name: 'Contempt', slots: 2, decrees: [d(1.6, 'stone is deadly')], text: 'In under two seconds the Judge declares the floor lethal. The ring is three and a half seconds away.',
    hints: ['You cannot outrun him and you cannot slow his clock.', 'Your laws always overrule his. Answer in advance.', '"stone is harmless". Or change what the floor is made of.'],
    solutions: [['stone is harmless'], ['walls freeze']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); set(g, 1, 12, 'P'); set(g, 22, 12, 'G'); }
  },
  {
    name: 'Heavy Sentence', slots: 2, decrees: [d(0.2, 'gravity is strong')], text: 'The Judge makes you heavy. A three-tile step becomes a wall.',
    hints: ['Your gravity replaces his.', '"gravity is weak".', 'Or out-jump him: "I jump higher".'],
    solutions: [['gravity is weak'], ['I jump higher']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); pillar(g, 10, 22, 10); set(g, 20, 9, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Withdrawn Bridge', slots: 2, decrees: [d(1, 'crystals disappear')], text: 'A crystal bridge over lava. The Judge removes it in one second.',
    hints: ['You cannot stop a transform once it happens. You can change what lies under it.', '"lava is harmless".', 'Or turn the lava to stone first.'],
    solutions: [['lava is harmless'], ['lava turns into stone']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); rect(g, 3, 11, 20, 11, 'B'); rect(g, 3, 12, 20, 12, 'R'); set(g, 1, 10, 'P'); set(g, 22, 10, 'G'); }
  },
  {
    name: 'Gravity Court', slots: 1, decrees: [d(1, 'the world is upside down')], text: 'The Judge will turn the world over. The ceiling is spikes. One law.',
    hints: ['His flip is permanent. Yours can replace it.', '"gravity is normal" overrules him.', 'A flip that only happens when you jump also replaces his.'],
    solutions: [['gravity is normal'], ['gravity reverses when I jump']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); set(g, 1, 12, 'P'); set(g, 22, 12, 'G'); }
  },
  {
    name: 'Objection', slots: 1, decrees: [d(0, 'water is solid'), d(1, 'water is passable')], text: 'The Judge lets you walk on the lake, then changes his mind after one second.',
    hints: ['Make the bridge yours, so he cannot take it back.', '"I can walk on water".', 'Ice is not water.'],
    solutions: [['I can walk on water'], ['water freezes']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); rect(g, 3, 11, 20, 12, 'W'); set(g, 1, 10, 'P'); set(g, 22, 10, 'G'); }
  },
  {
    name: 'Ferryman', slots: 1, decrees: [d(0, 'drones are solid'), d(0, 'drones are harmless'), d(2.5, 'drones are passable')], text: 'The Judge lends you his drone to cross the chasm. Halfway across, he takes it back.',
    hints: ['The ride is his. Make it yours.', 'He will make the drone passable. Your law can keep it solid.', '"drones are solid".'],
    solutions: [['drones are solid'], ['drones are bouncy']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 2, 12, '#'); rect(g, 21, 11, 22, 12, '#'); voidGap(g, 3, 20, 11); set(g, 3, 10, '#'); set(g, 20, 10, '#'); set(g, 4, 10, 'Y'); set(g, 1, 10, 'P'); set(g, 22, 10, 'G'); }
  },
  {
    name: 'Sentence of Fire', slots: 2, decrees: [d(1, 'wood turns into fire')], text: 'A wooden bridge over lava. The Judge will set it alight.',
    hints: ['Burning wood is fire, and fire is neither safe nor solid.', 'Make fire solid and harmless, or turn it into something else.', '"fire turns into stone".'],
    solutions: [['fire turns into stone'], ['fire is solid', 'fire is harmless'], ['lava is harmless', 'fire is harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); rect(g, 3, 11, 20, 11, 'T'); rect(g, 3, 12, 20, 12, 'R'); set(g, 1, 10, 'P'); set(g, 22, 10, 'G'); }
  },
  {
    name: 'Judge\'s Gate', slots: 1, decrees: [d(1.2, 'crates float')], text: 'A crate holds the gate open. The Judge will lift it away.',
    hints: ['When the crate leaves the plate, the gate shuts.', 'Make the gate yours.', '"gates are open".'],
    solutions: [['gates are open']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); set(g, 3, 12, 'K'); set(g, 3, 11, 'C'); rect(g, 18, 2, 18, 12, 'H'); set(g, 1, 12, 'P'); set(g, 21, 12, 'G'); }
  },
  {
    name: 'Appeal', slots: 1, decrees: [d(1, 'everything is passable')], text: 'The Judge declares that nothing is solid. That includes the floor.',
    hints: ['You only need one thing to stay solid.', '"the floor is solid".', 'His law covers everything; yours only needs to cover stone.'],
    solutions: [['the floor is solid']],
    build: g => { set(g, 1, 12, 'P'); set(g, 22, 12, 'G'); }
  },
  {
    name: 'Kangaroo Court', slots: 1, decrees: [d(0.5, 'the floor is bouncy')], text: 'A low tunnel lined with spikes. The Judge makes the floor bounce.',
    hints: ['You will not stop bouncing. Make the bounce safe.', '"spikes are harmless".', 'Or make the spikes something else.'],
    solutions: [['spikes are harmless'], ['spikes turn into stone']],
    build: g => { rect(g, 1, 1, 22, 9, '#'); rect(g, 1, 10, 22, 10, 'S'); set(g, 1, 12, 'P'); set(g, 22, 12, 'G'); }
  },
  {
    name: 'Cross-Examination', slots: 2, decrees: [d(0.8, 'gravity is strong'), d(2.5, 'stone is deadly')], text: 'Two decrees: heavy first, then a lethal floor. The ring is up a flight of steps.',
    hints: ['Answer both decrees.', 'One law for his gravity, one for his floor.', '"gravity is weak" and "stone is harmless".'],
    solutions: [['gravity is weak', 'stone is harmless'], ['I jump higher', 'stone is harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); pillar(g, 8, 10, 11); pillar(g, 13, 15, 9); pillar(g, 18, 22, 7); set(g, 20, 6, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Supreme Court', slots: 3, decrees: [d(0.6, 'the world is upside down'), d(1.2, 'crystals disappear')], text: 'Spikes above, a crystal bridge over lava, a high ledge. Two decrees, fast.',
    hints: ['Three laws: his gravity, his bridge, your height.', '"gravity is normal", "lava is harmless", "I jump higher".', 'All three must be in force before he speaks.'],
    solutions: [['gravity is normal', 'lava is harmless', 'I jump higher']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); rect(g, 5, 11, 12, 11, 'B'); rect(g, 5, 12, 12, 12, 'R'); pillar(g, 16, 22, 7); set(g, 20, 6, 'G'); set(g, 2, 10, 'P'); }
  }
]);
