import assert from 'node:assert/strict';
import { arena, dailyLevel, decode, encode, validateDraft, earned } from '../src/modes';
import { Sim } from '../src/engine/core';
import { parseLocal } from '../src/engine/parser';
import { subjects, verbs, build } from '../src/picker';
import { ALL_LEVELS } from '../src/levels';

for(let n=0;n<374;n++){
  const date=new Date(Date.UTC(2026,0,n+1)).toISOString().slice(0,10);
  const level=n<8?arena(n+1):dailyLevel(date);
  if(n>=8) assert.deepEqual(level,dailyLevel(date));
  const d={world:level.world,slots:level.slots!,map:level.map,ban:false};
  assert.deepEqual(decode(encode(d)),d);
  assert(!validateDraft({...d,map:d.map.map(r=>r.replace('P','.'))}));
  const sim=new Sim(level);
  const choices=subjects(sim).flatMap(s=>verbs(s,sim).map(v=>build(s,v,{})?.rule));
  const rules=level.solutions[0].map(text=>{
    const r=parseLocal(text);
    if(!r||!('rule' in r))throw Error(text);
    assert(choices.some(c=>JSON.stringify(c)===JSON.stringify(r.rule)),text);
    return r.rule;
  });
  sim.setLaws(rules,false);sim.reset();
  const left=sim.p.x>12;
  while(sim.status==='play'&&sim.tick<1200)sim.step({left,right:!left,jump:false});
  if(n>=8)assert(sim.rt<5);
  assert.equal(sim.status,'won',level.id+' '+level.solutions[0]);
}
assert(!earned(ALL_LEVELS[0],true,0));
assert(earned(ALL_LEVELS[0],false,1));
assert.throws(()=>decode('AX2-130-'+'.'.repeat(336)));
console.log('8 arenas and 366 daily rooms passed');
