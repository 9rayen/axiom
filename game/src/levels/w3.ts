import { world, rect, set } from './build';

// World 3, Elements: lava, fire, ice and wood, and laws that change one material into another.
export const W3 = world(3, [
  {
    name: 'Lava Lake', text: 'Fifteen tiles of lava. The ceiling looks like a shortcut, until you see what hangs from it.',
    hints: ['Lava is only dangerous because a law says so.', '"lava is harmless" lets you wade. "lava turns into stone" removes it.', 'Solid lava is still lava: standing on it still burns.'],
    solutions: [['lava is harmless'], ['lava turns into stone'], ['gravity reverses when I jump', 'spikes are harmless']],
    build: g => { rect(g, 8, 1, 14, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 11, 18, 12, 'R'); set(g, 2, 10, 'P'); set(g, 21, 10, 'G'); }
  },
  {
    name: 'Fire Wall', text: 'Fire from floor to ceiling. There is no way around it.',
    hints: ['Fire is a material. Materials follow laws.', '"fire is harmless".', 'Or simply: "I am fireproof".'],
    solutions: [['fire is harmless'], ['fire disappears'], ['I am fireproof']],
    build: g => { rect(g, 12, 1, 12, 12, 'F'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Fire & Ice', text: 'A moat you cannot swim, then fire from floor to ceiling.',
    hints: ['Laws can act on other matter, not only on you.', '"fire freezes water" turns the moat to ice.', 'Then deal with the fire: "fire doesn\'t hurt me".'],
    solutions: [['fire freezes water', "fire doesn't hurt me"], ['I can walk on water', 'fire disappears']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 6, 11, 12, 12, 'W'); rect(g, 15, 1, 15, 10, 'F'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Burnt Offering', text: 'A wooden wall, a flame above it, and a wooden floor over lava under your feet.',
    hints: ['Removing all wood removes your floor too.', 'Fire can burn the wood that is near it.', '"fire burns wood".'],
    solutions: [['fire burns wood'], ['I can walk through wood', 'lava is harmless']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 1, 11, 8, 11, 'T'); rect(g, 1, 12, 8, 12, 'R'); rect(g, 14, 2, 14, 10, 'T'); set(g, 14, 1, 'F'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Frozen Vault', text: 'The ring is sealed inside a block of ice. Melting it would flood the vault.',
    hints: ['Melted ice is water, and water drowns you.', 'Remove the ice, or pass through it.', '"ice disappears" or "ice is passable".'],
    solutions: [['ice disappears'], ['ice is passable'], ['I can walk through ice']],
    build: g => { rect(g, 15, 8, 19, 12, 'I'); rect(g, 16, 9, 18, 11, '.'); set(g, 17, 11, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Firewalk', text: 'Twelve tiles of burning floor, spikes overhead. No jump is long enough.',
    hints: ['Either cross it or change what it is.', '"fire is harmless".', 'Fire can also become something else: "fire turns into stone".'],
    solutions: [['fire is harmless'], ['fire disappears'], ['fire turns into stone']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 6, 12, 17, 12, 'F'); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Burning Bridge', text: 'A wooden bridge over lava leads to a wooden wall. They are one piece of wood.',
    hints: ['Burning the wall also burns the bridge.', 'Cross the bridge first. Then write the law.', '"fire burns wood", once you stand on stone.'],
    solutions: [['fire burns wood'], ['I can walk through wood']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 6, 12, 12, 12, 'R'); rect(g, 6, 11, 16, 11, 'T'); rect(g, 16, 1, 16, 10, 'T'); set(g, 17, 4, 'F'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Hot and Cold', text: 'Lava below, a curtain of water ahead. Freezing the water only builds a wall.',
    hints: ['Water can cool lava that is near it.', '"water cools lava", then make the curtain safe.', '"lava is harmless" plus "water is harmless" also works.'],
    solutions: [['water cools lava', 'water is harmless'], ['lava is harmless', 'water is harmless'], ['lava turns into stone', 'water disappears']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 5, 11, 11, 12, 'R'); rect(g, 14, 1, 15, 10, 'W'); set(g, 2, 10, 'P'); set(g, 20, 10, 'G'); }
  },
  {
    name: 'Ash Garden', text: 'Wooden stepping stones over lava. A wooden wall at the end, a flame beside it.',
    hints: ['Fire only burns the wood that is near it.', 'The stepping stones are far from the flame.', '"fire burns wood".'],
    solutions: [['fire burns wood'], ['lava is harmless', 'wood disappears']],
    build: g => { rect(g, 1, 11, 22, 12, 'R'); rect(g, 1, 11, 2, 12, '#'); rect(g, 17, 11, 22, 12, '#'); rect(g, 6, 10, 8, 10, 'T'); rect(g, 12, 10, 14, 10, 'T'); rect(g, 19, 1, 19, 10, 'T'); set(g, 21, 1, 'F'); set(g, 1, 10, 'P'); set(g, 21, 10, 'G'); }
  },
  {
    name: 'Fire Pit', text: 'The ring lies at the bottom of a pit of lava. Turning the lava to stone would bury it.',
    hints: ['Stone would seal the ring in.', 'Make the lava safe, or make it vanish.', '"lava is harmless".'],
    solutions: [['lava is harmless'], ['lava disappears'], ['lava turns into water', 'water is harmless']],
    build: g => { rect(g, 1, 7, 22, 12, '#'); rect(g, 9, 7, 14, 12, 'R'); set(g, 11, 12, 'G'); set(g, 2, 6, 'P'); }
  },
  {
    name: 'Frozen Stairs', text: 'A staircase of water hangs between a floor of spikes and a ceiling of spikes.',
    hints: ['Make the water something you can stand on.', '"water freezes".', 'Or: "I can walk on water".'],
    solutions: [['water freezes'], ['I can walk on water']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 4, 12, 22, 12, 'S'); rect(g, 5, 11, 7, 11, 'W'); rect(g, 9, 9, 11, 9, 'W'); rect(g, 13, 7, 15, 7, 'W'); rect(g, 17, 5, 19, 5, 'W'); set(g, 18, 4, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Volcano', text: 'Lava, a wall of fire, and the ring locked in ice. Spikes above it all.',
    hints: ['Three obstacles, three laws.', 'Lava to stone, fire made harmless, ice removed.', 'Make the ice passable to step inside the vault.'],
    solutions: [['lava turns into stone', 'fire is harmless', 'ice disappears'], ['lava is harmless', 'fire disappears', 'ice is passable']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 22, 12, '#'); rect(g, 4, 11, 10, 12, 'R'); rect(g, 13, 2, 13, 10, 'F'); rect(g, 17, 6, 21, 10, 'I'); rect(g, 18, 7, 20, 9, '.'); set(g, 19, 9, 'G'); set(g, 2, 10, 'P'); }
  }
]);
