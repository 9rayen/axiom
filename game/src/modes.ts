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
  const [hazard,order,answer] = [
    ['S','gravity is strong','spikes are harmless'],
    ['B','I jump lower','crystal is passable'],
    ['R','gravity is strong','lava is harmless'],
    ['F','I jump lower','fire is harmless'],
    ['W','gravity is strong','water is harmless'],
    ['H','I jump lower','gates are passable'],
    ['T','gravity is strong','wood is passable'],
    ['F','I jump lower','fire is harmless']
  ][i];
  rect(g,7,1,8,12,hazard);
  const pair=w>=4;
  if (pair) rect(g,15,1,16,12,w===7?'R':'B');
  if (w===8) rect(g,19,1,19,12,'R');
  g[12][2]='P'; g[12][21]='G';
  const keys=[answer];
  if(pair)keys.push(w===7?'lava is harmless':'crystal is passable');
  if(w===8)keys.push('lava is harmless');
  return {world:w,index:13,id:'boss-'+w,name:bosses[i],map:g.map(r=>r.join('')),
    text:'Break the seals before the room resets. Your laws survive.',
    slots:keys.length,solutions:[keys],hints:keys,
    decrees:[decreeAt(0,order),decreeAt(4,'gravity is strong')]};
}

// A continuous floor and full-height seals leave a walkable route with the listed laws.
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
  const reverse=pick(2);g[12][reverse?21:2]='P';g[12][reverse?2:21]='G';
  return {id:'daily-'+date,name:'Daily Axiom',index:0,world:1+pick(8),map:g.map(r=>r.join('')),
    slots:count,solutions:[keys],hints:[],text:'Cross the seals in '+count+' slots. Beat your best time.'};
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
