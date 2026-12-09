import { world, rect, set, pillar, voidGap, decreeAt as d } from './build';

// World 8, The Last Axiom: one or two laws, everything you have learned.
export const W8 = world(8, [
  {
    name: 'Last Light', slots: 1, text: 'One law. A ledge nine tiles up. Spikes on the ceiling.',
    hints: ['The ceiling rules out flipping.', 'A single body law is enough, if you control it.', '"I jump twice as high", then release jump before the spikes.'],
    solutions: [['I jump twice as high']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 10, 4, 13, 4, '#'); set(g, 11, 3, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Glass Cage', slots: 1, text: 'The ring is in a crystal cage on a crystal floor over nothing. A crate waits inside.',
    hints: ['Crystal is the cage and the floor at once.', 'Do not open the cage. Get inside it.', '"I swap places with the crate when I jump".'],
    solutions: [['I swap places with the crate when I jump']],
    build: g => { rect(g, 12, 12, 22, 12, 'B'); voidGap(g, 12, 22, 13); rect(g, 14, 7, 21, 7, 'B'); rect(g, 14, 8, 14, 11, 'B'); rect(g, 21, 8, 21, 11, 'B'); set(g, 16, 11, 'C'); set(g, 19, 11, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Monochrome', slots: 1, text: 'A pool, a crystal wall, a curtain of water. One law.',
    hints: ['They share a colour.', 'Remove everything of that colour.', '"anything blue disappears".'],
    solutions: [['anything blue disappears']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 11, 9, 12, 'W'); rect(g, 13, 1, 13, 10, 'B'); rect(g, 17, 1, 17, 10, 'W'); set(g, 2, 10, 'P'); set(g, 21, 10, 'G'); }
  },
  {
    name: 'Furnace', slots: 2, text: 'A wooden bridge over lava joins a wooden wall. A flame waits by the wall.',
    hints: ['Burning the wall burns the bridge you stand on.', 'Make the fall survivable first.', '"lava is harmless", then "fire burns wood".'],
    solutions: [['lava is harmless', 'fire burns wood'], ['lava is harmless', 'I can walk through wood']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 12, 15, 12, 'R'); rect(g, 4, 11, 16, 11, 'T'); rect(g, 16, 1, 16, 10, 'T'); set(g, 17, 6, 'F'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Rising Doubt', slots: 2, flood: { delay: 0.5, rate: 2.5, stop: 7 }, text: 'A crystal wall, and lava rising behind it. Two laws.',
    hints: ['Ride the lava over the wall.', 'It must be solid and it must not burn.', '"lava is solid" and "lava is harmless".'],
    solutions: [['lava is solid', 'lava is harmless']],
    build: g => { rect(g, 14, 7, 14, 12, 'B'); rect(g, 1, 1, 22, 5, '#'); pillar(g, 18, 22, 7); set(g, 20, 6, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Heavy Heart', slots: 1, decrees: [d(0, 'gravity is strong')], text: 'The Judge has made you heavy from the start. Steps of three, spikes above.',
    hints: ['Replace his gravity with yours.', '"gravity is weak".', 'One law.'],
    solutions: [['gravity is weak'], ['I jump twice as high']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); pillar(g, 7, 9, 10); pillar(g, 12, 14, 7); pillar(g, 17, 22, 4); set(g, 20, 3, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Inversion', slots: 1, text: 'Plate and ring on the ceiling, a gate between them, the crate on the floor.',
    hints: ['One law can move you and the crate together.', 'Turn the whole world over.', '"the world is upside down".'],
    solutions: [['the world is upside down']],
    build: g => { rect(g, 1, 12, 22, 12, 'S'); rect(g, 1, 12, 7, 12, '.'); set(g, 5, 1, 'K'); set(g, 5, 12, 'C'); rect(g, 15, 1, 15, 11, 'H'); set(g, 20, 1, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Cold Front', slots: 2, text: 'A lake of lava over nothing, a lake of water above it, and a falling curtain of lava before the ring.',
    hints: ['Turning all the lava to stone also turns the curtain into a wall.', 'Water only cools the lava near it. The curtain is too far away.', '"water cools lava", then make the curtain safe.'],
    solutions: [['water cools lava', 'lava is harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 11, 15, 12, 'R'); voidGap(g, 4, 15, 13); rect(g, 4, 6, 15, 7, 'W'); rect(g, 4, 8, 15, 8, '#'); rect(g, 20, 2, 20, 10, 'R'); set(g, 2, 10, 'P'); set(g, 22, 10, 'G'); }
  },
  {
    name: 'Counterfeit', slots: 1, text: 'The floor is crystal over nothing. A stone wall, then a crystal wall. A crate waits beyond both.',
    hints: ['Passing through crystal drops you through the floor.', 'You do not have to pass through either wall.', '"I swap places with the crate when I jump".'],
    solutions: [['I swap places with the crate when I jump']],
    build: g => { rect(g, 1, 12, 22, 12, 'B'); voidGap(g, 1, 22, 13); rect(g, 9, 1, 9, 11, '#'); rect(g, 15, 1, 15, 11, 'B'); set(g, 18, 11, 'C'); set(g, 21, 11, 'G'); set(g, 2, 11, 'P'); }
  },
  {
    name: 'Overruled', slots: 1, decrees: [d(0, 'gravity is strong'), d(0, 'I jump lower')], text: 'The Judge makes you heavy and weak at once. Steps two tiles high. One law.',
    hints: ['One law has to undo both of his.', 'Lighter gravity makes a short jump go higher.', '"gravity is weak". Or "I jump higher".'],
    solutions: [['gravity is weak'], ['I jump higher']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); pillar(g, 7, 9, 11); pillar(g, 12, 14, 9); pillar(g, 17, 22, 7); set(g, 20, 6, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Bedrock', slots: 2, text: 'Everything here is stone. The ring is sealed inside it.',
    hints: ['Removing stone removes the floor too.', 'The ceiling is crystal. Stand on it.', '"the world is upside down", then "walls are passable".'],
    solutions: [['the world is upside down', 'walls are passable']],
    build: g => { rect(g, 1, 1, 22, 4, 'B'); rect(g, 14, 5, 22, 12, '#'); rect(g, 17, 8, 19, 10, '.'); set(g, 18, 10, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'The Last Axiom', slots: 3, flood: { delay: 1, rate: 1.6, stop: 2 }, decrees: [d(2, 'gravity is strong')], text: 'Rising lava, a heavy Judge, fire, and a ring above it all. Write the last three laws.',
    hints: ['The lava is your way up, if it cannot hurt you and can hold you.', '"lava is solid", "lava is harmless".', 'The third law is for the fire.'],
    solutions: [['lava is solid', 'lava is harmless', 'fire is harmless'], ['lava is solid', 'lava is harmless', 'fire disappears']],
    build: g => { rect(g, 12, 1, 12, 8, 'F'); rect(g, 15, 3, 20, 3, '#'); set(g, 18, 2, 'G'); set(g, 2, 12, 'P'); }
  }
]);
