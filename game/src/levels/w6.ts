import { world, rect, set, pillar, voidGap } from './build';

// World 6, Relations: crates, pressure plates and gates. Laws about things, not only about you.
export const W6 = world(6, [
  {
    name: 'Ceiling Switch', text: 'The gate opens when the plate is pressed. The plate is on the ceiling.',
    hints: ['Something has to touch that plate.', 'Crates fall down. Unless a law says otherwise.', '"crates float".'],
    solutions: [['crates float'], ['gates are open']],
    build: g => { set(g, 5, 1, 'K'); set(g, 5, 12, 'C'); rect(g, 16, 1, 16, 12, 'H'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Swap Box', text: 'The ring and a crate are sealed in a stone box. The box sits on the floor of the world.',
    hints: ['Removing the stone removes the floor.', 'The crate is already inside.', '"I swap places with the crate when I jump".'],
    solutions: [['I swap places with the crate when I jump']],
    build: g => { rect(g, 14, 7, 21, 12, '#'); rect(g, 15, 8, 20, 12, '.'); set(g, 16, 12, 'C'); set(g, 20, 12, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Crate Spring', text: 'A wall seven tiles high, and a single crate.',
    hints: ['The crate could be more than a step.', '"crates are bouncy". Hold jump as you land.', 'Or brute force: "I jump twice as high".'],
    solutions: [['crates are bouncy'], ['I jump twice as high']],
    build: g => { rect(g, 14, 6, 14, 12, '#'); set(g, 13, 12, 'C'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Far Shore', text: 'The only crate stands on a pillar across a chasm of nothing.',
    hints: ['There is no lava to change and no floor to make.', 'You do not have to cross. You can trade places.', '"I swap places with the crate when I jump".'],
    solutions: [['I swap places with the crate when I jump']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 12, 3, 12, '#'); voidGap(g, 4, 22, 12); pillar(g, 18, 21, 9); rect(g, 18, 13, 21, 13, '.'); set(g, 18, 8, 'C'); set(g, 21, 8, 'G'); set(g, 2, 11, 'P'); }
  },
  {
    name: 'Gatekeeper', slots: 2, text: 'A spike strip, a plate, a gate. The crate is on your side.',
    hints: ['The gate stays open only while something heavy sits on the plate.', 'Make the spikes safe, then push the crate onto the plate.', '"spikes are harmless".'],
    solutions: [['spikes are harmless'], ['gates are open', 'spikes are harmless']],
    build: g => { set(g, 4, 12, 'C'); rect(g, 7, 12, 11, 12, 'S'); set(g, 13, 12, 'K'); rect(g, 16, 1, 16, 12, 'H'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Lift', text: 'A ledge ten tiles up, spikes on the ceiling except one gap, and a single crate.',
    hints: ['A floating crate carries whatever stands on it.', 'Stand on the crate first, then write the law. The safe gap is above it.', '"crates float".'],
    solutions: [['crates float']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 10, 1, 12, 1, '#'); rect(g, 13, 3, 22, 3, '#'); set(g, 20, 2, 'G'); set(g, 11, 12, 'C'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'High Shelf', text: 'A crate rests on a shelf ten tiles up, under a ceiling of spikes.',
    hints: ['You cannot reach the crate. You can trade places with it.', '"I swap places with the crate when I jump".', 'Then walk to the ring.'],
    solutions: [['I swap places with the crate when I jump']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 14, 3, 22, 3, '#'); set(g, 15, 2, 'C'); set(g, 21, 2, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Heavy Ceiling', text: 'Plate on the ceiling, ring on the ceiling, gate in between.',
    hints: ['One law can send you and the crate up together.', '"the world is upside down".', 'Two laws also work: float the crate, flip yourself.'],
    solutions: [['the world is upside down'], ['crates float', 'gravity reverses when I jump']],
    build: g => { set(g, 6, 1, 'K'); set(g, 6, 12, 'C'); rect(g, 16, 1, 16, 12, 'H'); set(g, 20, 1, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Jammed', text: 'A low tunnel blocked by a stack of crates that will not budge.',
    hints: ['Pushing one crate pushes it into the next.', 'What if crates were not solid?', '"I can walk through crates".'],
    solutions: [['I can walk through crates'], ['crates are passable']],
    build: g => { rect(g, 1, 1, 22, 10, '#'); for (let x = 10; x <= 12; x++) { set(g, x, 11, 'C'); set(g, x, 12, 'C'); } set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Trapdoor', slots: 2, text: 'A crate already holds the plate down. Every gate is open, including the trapdoor over a wide pit of lava.',
    hints: ['Moving the crate closes the far gate again.', 'Leave the crate where it is. Deal with the lava instead.', '"lava is harmless", or turn it to stone.'],
    solutions: [['lava is harmless'], ['lava turns into stone']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); set(g, 4, 11, 'K'); set(g, 4, 10, 'C'); rect(g, 6, 11, 16, 12, 'R'); rect(g, 6, 11, 16, 11, 'H'); rect(g, 19, 2, 19, 10, 'H'); set(g, 1, 10, 'P'); set(g, 21, 10, 'G'); }
  },
  {
    name: 'Swap Ladder', text: 'Two crates on two shelves, each higher than the last.',
    hints: ['A swap trades places with the nearest crate.', 'Swap once to reach the first shelf, then again.', '"I swap places with the crate when I jump".'],
    solutions: [['I swap places with the crate when I jump']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 7, 8, 10, 8, '#'); set(g, 8, 7, 'C'); rect(g, 14, 4, 22, 4, '#'); set(g, 15, 3, 'C'); set(g, 21, 3, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Assembly Line', text: 'A ceiling plate, a gate, lava behind it, and the ring beyond.',
    hints: ['Open the gate, cross the lava, keep it simple.', '"crates float", then "lava is harmless".', 'Or skip the plate entirely: open the gates by law.'],
    solutions: [['crates float', 'lava is harmless'], ['gates are open', 'lava turns into stone']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); set(g, 4, 1, 'K'); set(g, 4, 10, 'C'); rect(g, 9, 1, 9, 10, 'H'); rect(g, 11, 11, 18, 12, 'R'); set(g, 2, 10, 'P'); set(g, 21, 10, 'G'); }
  }
]);
