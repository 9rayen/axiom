// Difficulty audit: which single laws (that a player can build with the picker) already solve each level?
import { Sim, ruleKey, ruleCode, COLORS, Rule } from '../src/engine/core';
import { subjects, verbs, build, nearOptions } from '../src/picker';
import { ALL_LEVELS } from '../src/levels';
import { solve } from './solver';
import { writeFileSync } from 'node:fs';
const [from, to] = (process.argv[2] || '1-8').split('-').map(Number);
const out: any[] = [];
for (const lv of ALL_LEVELS.filter(l => l.world >= from && l.world <= to)) {
  const sim = new Sim(lv), pool = new Map<string, { rule: Rule; text: string }>();
  for (const s of subjects(sim)) for (const v of verbs(s, sim)) {
    if (v.needs === 'color' || ['deadly', 'tfast', 'gstrong', 'gnormal', 'mirror', 'jump'].includes(v.id)) continue;   // never helpful on their own
    if (s.id.startsWith('color:')) continue;
    const b = build(s, v, {}); if (b) pool.set(ruleKey(b.rule), b);
  }
  const t0 = Date.now(), winners: string[] = [];
  for (const { rule, text } of pool.values()) {
    let r = solve(lv, [rule], { macro: 12, max: 3500 }); if (!r.ok && (lv.flood || lv.decrees || sim.droneStarts.length)) r = solve(lv, [rule], { macro: 12, max: 3500, live: true });
    if (r.ok) winners.push(text);
  }
  const line = { id: lv.id, name: lv.name, slots: lv.slots, intended: Math.min(...lv.solutions.map(s => s.length)), probes: pool.size, singles: winners.length, winners, ms: Date.now() - t0 };
  console.log(`${lv.id.padEnd(5)} ${lv.name.padEnd(20)} slots ${lv.slots} min ${line.intended} | ${winners.length}/${pool.size} single laws win: ${winners.slice(0, 8).join('; ')}`);
  out.push(line);
}
writeFileSync(`tools/audit-${from}-${to}.json`, JSON.stringify(out, null, 1));
