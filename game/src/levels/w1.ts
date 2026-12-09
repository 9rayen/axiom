import { world, rect, set, pillar, voidGap } from './build';

// World 1, Foundations: gravity and body laws. Free to play.
export const W1 = world(1, [
  {
    name: 'First Law', text: 'A wall three tiles high. Your legs give you two. Change the rules, not your legs.',
    hints: ['Your body follows laws. You can write new ones.', 'Try: "I jump higher".', 'Or: "I can double jump".'],
    solutions: [['I jump higher'], ['I can double jump'], ['gravity is weak']],
    build: g => { pillar(g, 12, 12, 10); set(g, 2, 12, 'P'); set(g, 20, 12, 'G'); }
  },
  {
    name: 'Upside', text: 'The ring sits on a ledge nine tiles up. Nothing down here can reach it.',
    hints: ['What if falling took you up?', 'Try: "gravity reverses when I jump".', 'Walk along the ceiling, then jump again above the ledge.'],
    solutions: [['gravity reverses when I jump'], ['gravity is weak', 'I can double jump']],
    build: g => { rect(g, 15, 4, 19, 4, '#'); set(g, 17, 3, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Steps', text: 'Two steps, each four tiles tall. Stairs were never built for you.',
    hints: ['Each step needs a little more than one jump.', '"I can double jump" turns one jump into two.', 'A higher jump works too.'],
    solutions: [['I can double jump'], ['I jump higher'], ['gravity reverses when I jump']],
    build: g => { pillar(g, 7, 10, 9); rect(g, 14, 5, 17, 5, '#'); set(g, 15, 4, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Spike Field', text: 'Eight tiles of spikes. A normal jump clears four.',
    hints: ['Spikes only hurt because a law says so.', 'Try: "spikes are harmless".', 'Or stay in the air longer: "gravity is weak".'],
    solutions: [['spikes are harmless'], ['gravity is weak'], ['gravity reverses when I jump']],
    build: g => { rect(g, 8, 12, 15, 12, 'S'); set(g, 2, 12, 'P'); set(g, 21, 12, 'G'); }
  },
  {
    name: 'Chasm', text: 'No floor for eleven tiles. Below it, nothing at all.',
    hints: ['The ceiling has no gap.', '"gravity reverses when I jump" lets you walk upside down.', 'Floating across works too: "gravity is weak".'],
    solutions: [['gravity reverses when I jump'], ['gravity is weak']],
    build: g => { rect(g, 1, 12, 5, 12, '#'); rect(g, 17, 12, 22, 12, '#'); voidGap(g, 6, 16, 12); set(g, 2, 11, 'P'); set(g, 21, 11, 'G'); }
  },
  {
    name: 'The Well', text: 'The ring waits at the top of a narrow well. The walls are too smooth to climb.',
    hints: ['You need about eight tiles of height.', '"I jump twice as high", then hold the jump.', 'Or fall upward: "the world is upside down".'],
    solutions: [['I jump twice as high'], ['the world is upside down'], ['gravity reverses when I jump']],
    build: g => { rect(g, 9, 2, 9, 10, '#'); rect(g, 13, 2, 13, 10, '#'); set(g, 11, 3, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Low Tunnel', text: 'A tunnel two tiles high and a gap five tiles wide. There is no room to jump high.',
    hints: ['Height will not help here. Distance will.', 'Try: "I move faster".', 'A second jump in mid-air also works.'],
    solutions: [['I move faster'], ['I can double jump'], ['gravity reverses when I jump']],
    build: g => { rect(g, 1, 1, 22, 9, '#'); voidGap(g, 9, 13, 13); set(g, 2, 12, 'P'); set(g, 21, 12, 'G'); }
  },
  {
    name: 'Spiked Sky', text: 'The ceiling is spikes now. Walking upside down will not save you this time.',
    hints: ['Height is the only way up.', '"I jump higher" reaches the ledge.', 'Low gravity works too.'],
    solutions: [['I jump higher'], ['gravity is weak']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 15, 8, 20, 8, '#'); set(g, 18, 7, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'Ceiling Walk', text: 'The floor is spikes from wall to wall. The ring hangs from the ceiling.',
    hints: ['The ceiling is the only safe path.', 'Try: "the world is upside down".', 'Or flip only when you jump.'],
    solutions: [['the world is upside down'], ['gravity reverses when I jump']],
    build: g => { rect(g, 4, 12, 22, 12, 'S'); set(g, 12, 1, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'The Climb', text: 'Climb twice, each time four tiles. The ceiling bites.',
    hints: ['Two climbs, one law.', '"I jump higher" covers both.', 'Low gravity carries you further.'],
    solutions: [['I jump higher'], ['gravity is weak']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 6, 11, 6, '#'); pillar(g, 15, 22, 9); set(g, 4, 5, 'G'); set(g, 2, 12, 'P'); }
  },
  {
    name: 'No Way Over', text: 'A gap below, spikes above. You must cross seven tiles of nothing.',
    hints: ['Flipping gravity puts you into the spikes.', 'Stay in the air longer: "gravity is weak".', 'Or run faster: "I move faster".'],
    solutions: [['gravity is weak'], ['I move faster']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 1, 12, 22, 12, '#'); voidGap(g, 9, 15, 12); set(g, 2, 11, 'P'); set(g, 21, 11, 'G'); }
  },
  {
    name: 'Graduation', text: 'High and far, over spikes, under spikes. One law will not be enough.',
    hints: ['You need height and distance.', '"I jump twice as high" plus "I move faster".', 'Or low gravity with a double jump.'],
    solutions: [['I jump twice as high', 'I move faster'], ['gravity is weak', 'I can double jump']],
    build: g => { rect(g, 1, 1, 22, 1, 'S'); rect(g, 17, 5, 22, 5, '#'); rect(g, 8, 12, 22, 12, 'S'); set(g, 21, 4, 'G'); set(g, 2, 12, 'P'); }
  }
]);
