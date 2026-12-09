// Every verified solution must be buildable with the two-tap picker (no typing).
import { Sim, ruleKey, COLORS } from '../src/engine/core';
import { parseLocal } from '../src/engine/parser';
import { subjects, verbs, build, nearOptions } from '../src/picker';
import { ALL_LEVELS } from '../src/levels';
let bad = 0, total = 0;
for (const lv of ALL_LEVELS) {
  for (const sol of lv.solutions) { const rules = sol.map(t => (parseLocal(t) as any).rule);
  for (let i = 0; i < rules.length; i++) {
  const sim = new Sim(lv); sim.setLaws(rules.slice(0, i), false);   // laws already enacted can create new materials
  const all = new Set<string>();
  for (const s of subjects(sim)) for (const v of verbs(s, sim)) {
    const opts: any[] = v.needs === 'near' ? nearOptions(s, sim).map(o => ({ near: o.id })) : v.needs === 'color' ? COLORS.map(c => ({ color: c })) : [{}];
    for (const o of opts) { const b = build(s, v, o); if (b) all.add(ruleKey(b.rule)); }
  }
    total++; const t = sol[i];
    if (!all.has(ruleKey(rules[i]))) { bad++; console.log(lv.id, 'not buildable:', t, JSON.stringify(rules[i])); }
  } }
}
console.log(`${total - bad}/${total} solution laws buildable with the picker`);
