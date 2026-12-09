import { world, rect, set, pillar, voidGap } from './build';

// World 5, Timing: the lava sea rises. Slow time, outrun it, or ride it.
export const W5 = world(5, [
  {
    name: 'Rising Tide', flood: { delay: 0.2, rate: 9, stop: 1 }, text: 'The tower floods with lava. The stairs are too slow.',
    hints: ['You are not too slow. The lava is too fast.', '"time is slow".', 'Or survive it: "lava is harmless".'],
    solutions: [['time is slow'], ['lava is harmless']],
    build: g => { pillar(g, 5, 7, 11); pillar(g, 8, 10, 9); pillar(g, 11, 13, 7); pillar(g, 14, 16, 5); pillar(g, 17, 19, 3); set(g, 18, 2, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Elevator', flood: { delay: 0.5, rate: 3, stop: 4 }, text: 'The ring is far above. The lava will rise most of the way.',
    hints: ['The lava is coming up anyway. Ride it.', 'Make it something you can stand on, and something that does not burn.', '"lava is solid" and "lava is harmless".'],
    solutions: [['lava is solid', 'lava is harmless'], ['lava is bouncy', 'lava is harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 10, 3, 12, 3, '#'); set(g, 11, 2, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Ferry', text: 'Sixteen tiles of nothing. A drone patrols across it, deadly to touch.',
    hints: ['The drone already makes the trip you need.', 'A ride needs two things: something to stand on, something that does not kill you.', '"drones are solid" and "drones are harmless".'],
    solutions: [['drones are solid', 'drones are harmless'], ['drones are bouncy', 'drones are harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 11, 2, 12, '#'); rect(g, 21, 11, 22, 12, '#'); voidGap(g, 3, 20, 11); set(g, 3, 10, '#'); set(g, 20, 10, '#'); set(g, 4, 10, 'Y'); set(g, 1, 10, 'P'); set(g, 22, 10, 'G'); }
  },
  {
    name: 'High Water', flood: { delay: 1, rate: 2.5, stop: 2 }, text: 'The lava will fill this room to the ceiling. The ring is up there.',
    hints: ['The only dry place will be the ceiling.', '"gravity reverses when I jump".', 'Or ride the lava up.'],
    solutions: [['gravity reverses when I jump'], ['lava is solid', 'lava is harmless']],
    build: g => { set(g, 21, 1, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Undertow', flood: { delay: 0, rate: 2.5 }, text: 'The ring is at the bottom. The bottom is filling first.',
    hints: ['You will not get down in time.', '"time stops".', 'Or let it burn nothing: "lava is harmless".'],
    solutions: [['lava is harmless'], ['time stops']],
    build: g => { rect(g, 1, 4, 8, 4, '#'); rect(g, 6, 8, 16, 8, '#'); set(g, 21, 12, 'G'); set(g, 2, 3, 'P'); }
  },
  {
    name: 'Tide Pool', flood: { delay: 0.5, rate: 3 }, text: 'A pool to cross and a flood behind you.',
    hints: ['Two problems: the water and the time.', '"I can walk on water" plus "time is slow".', 'Freeze the pool, then make the lava safe.'],
    solutions: [['I can walk on water', 'time is slow'], ['water freezes', 'lava is harmless']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 6, 11, 16, 12, 'W'); set(g, 2, 10, 'P'); set(g, 21, 10, 'G'); }
  },
  {
    name: 'Clock Tower', flood: { delay: 0.2, rate: 6, stop: 1 }, text: 'A zigzag climb to the top of the tower, faster than you can manage.',
    hints: ['Slow the clock.', '"time stops".', 'Or let it burn nothing: "lava is harmless".'],
    solutions: [['time stops'], ['lava is harmless']],
    build: g => { rect(g, 6, 11, 11, 11, '#'); rect(g, 13, 9, 18, 9, '#'); rect(g, 6, 7, 11, 7, '#'); rect(g, 13, 5, 18, 5, '#'); set(g, 16, 4, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Lift Shaft', text: 'The ring is eleven tiles up. A drone rises and falls in the shaft beside it.',
    hints: ['Something in this room already goes up.', 'Stand on the drone, safely.', '"drones are solid" and "drones are harmless".'],
    solutions: [['drones are solid', 'drones are harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 10, 1, 12, 1, '#'); set(g, 11, 2, '#'); rect(g, 12, 3, 16, 3, '#'); set(g, 15, 2, 'G'); set(g, 11, 12, 'V'); rect(g, 10, 4, 10, 9, '#'); set(g, 8, 12, 'P'); }
  },
  {
    name: 'Surf', flood: { delay: 0.5, rate: 3, stop: 4 }, text: 'A high shelf in the corner. Spikes on the ceiling.',
    hints: ['The rising lava can carry you.', 'Make it solid and safe, then jump to the shelf.', 'Do not ride it too high.'],
    solutions: [['lava is solid', 'lava is harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 3, 4, 3, '#'); set(g, 2, 2, 'G'); set(g, 20, 12, 'P'); }
  },
  {
    name: 'Patrol Tunnel', flood: { delay: 0.3, rate: 4 }, text: 'A tunnel one tile high, a drone that never stops, and lava coming.',
    hints: ['You cannot jump over anything in here.', 'One law for the drone, one for the lava.', '"drones are harmless", then "time stops" or "lava is harmless".'],
    solutions: [['drones are harmless', 'time stops'], ['drones are harmless', 'lava is harmless']],
    build: g => { rect(g, 1, 1, 22, 11, '#'); set(g, 12, 12, 'Y'); set(g, 1, 12, 'P'); set(g, 22, 12, 'G'); }
  },
  {
    name: 'Pressure', flood: { delay: 0.3, rate: 4, stop: 5 }, text: 'Stepping stones five tiles apart over nothing, spikes above, and lava climbing out of the void.',
    hints: ['Two problems: the gaps are too wide, and the lava is too fast.', 'One law for distance, one for time.', '"I can double jump" and "time is slow". Or ride the lava.'],
    solutions: [['I can double jump', 'time is slow'], ['lava is solid', 'lava is harmless']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 12, 3, 12, '#'); voidGap(g, 4, 19, 12); rect(g, 8, 10, 9, 10, '#'); rect(g, 14, 8, 15, 8, '#'); rect(g, 20, 6, 22, 6, '#'); set(g, 21, 5, 'G'); set(g, 2, 11, 'P'); }
  },
  {
    name: 'Midnight', flood: { delay: 0.5, rate: 2.5, stop: 8 }, text: 'A pool, a wall of fire, a high ring, and the lava coming up behind.',
    hints: ['Three laws: the pool, the fire, the clock.', '"water freezes", "fire is harmless", "time stops".', 'Or ride the lava with two laws and tame the fire with a third.'],
    solutions: [['water freezes', 'fire is harmless', 'time stops'], ['lava is solid', 'lava is harmless', 'fire disappears']],
    build: g => { rect(g, 1, 11, 22, 12, '#'); rect(g, 5, 11, 9, 12, 'W'); rect(g, 13, 1, 13, 10, 'F'); pillar(g, 17, 22, 9); set(g, 20, 8, 'G'); set(g, 2, 10, 'P'); }
  }
]);
