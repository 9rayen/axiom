import { Level, Rule, ruleCost } from './engine/core';
import { room, rect, decreeAt } from './levels/build';

export const bosses = ['The Guardian','Crystal Giant','The Inferno','The Architect','The Timekeeper','The Machine','The Judge','The Universe'];
export const story = [
  'You woke up outside the record. The Judge has ordered you to stay put.',
  'A message shines inside the crystal. Someone rewrote this prison before you.',
  'The message ends at a furnace. Burn through the first seal.',
  'Two constellations align. A single law cannot unlock the observatory.',
  'The tower counts down to the next reset. The Judge remembers every attempt.',
  'The factory made a thousand copies of you. One left the gates open.',
  'The Judge calls you to the stand. Your laws outrank his.',
  'The archive is collapsing. Write a world where the next prisoner walks free.'
];
export const finalWords = [
  'The Guardian kneels. A crystal key falls from its hand.',
  'The giant cracks open. Inside, a spark still burns.',
  'The furnace goes dark. Stars appear through the ceiling.',
  'The Architect folds the sky into a clock.',
  'The hands stop. You hear machinery beneath the floor.',
  'A thousand footsteps follow you into court.',
  'The Judge removes his mask. He has your face.',
  'Your final law stands. Every prisoner can now rewrite their own fate.'
];
export const budget = (rules:Rule[]) => rules.reduce((n,r)=>n+ruleCost(r),0);
export function trial(l:Level) {
  // Only ban the shortcut where another authored solution is available.
  return l.world===1 && [1,2,3,4,6,7].includes(l.index)
    ? 'Keep gravity upright' : 'Finish without a death';
}
export function earned(l:Level, flipped:boolean, deaths:number) {
  return trial(l).startsWith('Keep') ? !flipped : !deaths;
}

// Optional duels are separate from the original maps and save keys.
export function arena(w:number):Level {
  const g=room(), i=w-1;
  const scenes=[
    {text:'Climb the broken stair. The Guardian will weaken your jump.',keys:['I jump twice as high'],orders:[[1,'I jump lower']]},
    {text:'The Giant has buried the ring inside glass. Find a path through.',keys:['crystal is passable'],orders:[[1,'crystal is solid']]},
    {text:'The sea is rising. Let it carry you to the ring.',keys:['lava is harmless','lava is solid'],orders:[[2,'lava is deadly']]},
    {text:'The floor is a trap. Trace the arch along the ceiling.',keys:['the world is upside down','crystal is passable'],orders:[[1,'crystal is solid']]},
    {text:'Beat the rising tide. Slow its clock and jump the broken track.',keys:['time is slow'],orders:[[1,'time is fast']]},
    {text:'A crate is already inside the vault. Trade places with it.',keys:['I swap places with the crate when I jump'],orders:[[2,'gravity is strong']]},
    {text:'The Judge condemns the floor and lowers your jump. Overrule both.',keys:['stone is harmless','I jump twice as high'],orders:[[.8,'stone is deadly'],[1.4,'I jump lower']]},
    {text:'Ride the final tide through the crown of flame.',keys:['lava is harmless','lava is solid','fire is harmless'],orders:[[1,'lava is deadly'],[3,'fire is deadly'],[4,'gravity is strong']]}
  ];
  const {text,keys,orders}=scenes[i];
  let flood:Level['flood'];
  const wall=(x:number,y:number,to:number,ch='#')=>rect(g,x,y,to,12,ch);
  g[12][2]='P';
  switch(w){
    case 1:
      wall(8,9,13);wall(14,5,22);g[4][20]='G';break;
    case 2:
      wall(6,1,8,'B');wall(12,11,22);rect(g,15,1,17,10,'B');
      rect(g,18,6,22,7,'B');rect(g,20,1,22,10,'B');g[10][21]='G';break;
    case 3:
      flood={delay:1,rate:1.45,stop:4};
      rect(g,8,7,10,12,'#');rect(g,14,6,16,12,'#');g[3][20]='G';break;
    case 4:
      wall(6,7,21,'S');wall(10,1,12,'B');rect(g,16,3,22,4,'#');g[1][21]='G';break;
    case 5:
      flood={delay:1.05,rate:3.4,stop:2};
      wall(8,12,10);wall(16,12,22);g[11][21]='G';break;
    case 6:
      wall(7,1,9);rect(g,10,7,22,8,'#');g[12][12]='C';g[12][20]='G';
      break;
    case 7:
      wall(7,9,11);wall(15,8,22);g[7][20]='G';break;
    case 8:
      flood={delay:.8,rate:1.6,stop:3};
      rect(g,8,1,9,8,'F');rect(g,16,1,17,3,'F');wall(16,4,22);g[2][20]='G';break;
    default: throw Error('Unknown arena');
  }
  const decrees=orders.map(([at,law])=>decreeAt(Number(at),String(law)));
  return {world:w,index:13,id:'boss-'+w,name:bosses[i],map:g.map(r=>r.join('')),
    text,slots:keys.length,solutions:[keys],hints:[text,...keys],flood,decrees};
}

export const events=['Sprint','No flips','Fading laws','Judge','Mystery','Material only','Free choice'];
export function eventFor(date:string){
  return /^\d{4}-\d\d-\d\d$/.test(date)?events[new Date(date+'T12:00:00Z').getUTCDay()]:'Free choice';
}
// Seals, roof, stairs and orientation share the same date seed.
export function dailyLevel(date:string):Level {
  let seed=17;
  for(const c of date)seed=(Math.imul(31,seed)+c.charCodeAt(0))>>>0;
  const pick=(n:number)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  const g=room(), options=[['R','lava is harmless'],['W','water is harmless'],['S','spikes are harmless'],['F','fire is harmless'],['B','crystal is passable'],['T','wood is passable']];
  const count=1+pick(3), keys:string[]=[];
  for(let j=0;j<count;j++){
    const [tile,law]=options.splice(pick(options.length),1)[0];
    const x=5+j*5+pick(3);
    rect(g,x,1,x+pick(2),12,tile); keys.push(law);
  }
  for(let x=3;x<21;x++)if(g[1][x]==='.')rect(g,x,1,x,1+pick(6),'#');
  // A changing staircase after the seals requires a jump on every route.
  // Keep the supporting tiles independent of the generated material laws.
  const step=17+pick(3), height=1+pick(2);
  rect(g,step,13-height,22,12,'#');
  g[12][2]='P';g[12-height][21]='G';
  if(pick(2))for(const row of g)row.reverse();
  const event=eventFor(date);
  const decree=event==='Judge'?'gravity is weak':event==='Mystery'?['I jump higher','gravity is weak','I can double jump'][pick(3)]:null;
  return {id:'daily-'+date,name:'Daily Axiom',index:0,world:1+pick(8),map:g.map(r=>r.join('')),
    slots:count,solutions:[keys],hints:[],decrees:decree?[decreeAt(1.5,decree)]:[],
    text:event+' · '+count+' slots. '+(event==='Fading laws'?'All laws expire together after five seconds.':event==='Sprint'?'Beat the eight-second reset.':'Cross the seals.')};
}

export type Draft={world:number;slots:number;map:string[];ban:boolean};
export function validateDraft(d:Draft):boolean {
  if(!d||typeof d.ban!=='boolean'||!Number.isInteger(d.world)||d.world<1||d.world>8||
    ![1,2,3].includes(d.slots)||!Array.isArray(d.map)||d.map.length!==14)return false;
  if(!d.map.every((r,y)=>typeof r==='string' && r.length===24 && /^#[.#BRWFSIGTHKCPYV]+#$/.test(r)
    && (y!==0&&y!==13||r==='#'.repeat(24))))return false;
  const flat=d.map.join('');
  return ['P','G'].every(c=>flat.split(c).length===2) && (flat.match(/[CYV]/g)||[]).length<=24;
}
export function encode(d:Draft){return 'AX2-'+d.world+d.slots+Number(d.ban)+'-'+d.map.join('')}
export function decode(raw:string):Draft {
  const s=raw.trim();
  if(!/^AX2-[1-8][1-3][01]-.{336}$/.test(s))throw Error('Invalid AX2 code');
  const d={world:+s[4],slots:+s[5],ban:s[6]==='1',map:s.slice(8).match(/.{24}/g)!};
  if(!validateDraft(d))throw Error('Check the border, spawn, ring and object limit.');
  return d;
}
export function custom(d:Draft):Level {
  if(!validateDraft(d))throw Error('Add a player and ring. Limit moving objects to 24.');
  return {...d,id:'lab',map:d.map.slice(),index:0,name:'Workshop',text:d.ban?'Gravity flips disabled.':'Tap a tile to rewrite it.',solutions:[[]],hints:[]};
}
