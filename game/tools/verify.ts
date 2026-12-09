// Verifies every level: impossible with no laws, and beatable with each listed solution.
import { Level, Rule, ruleCost } from '../src/engine/core';
import { parseLocal } from '../src/engine/parser';
import { solve } from './solver';
import { ALL_LEVELS } from '../src/levels';
import { writeFileSync } from 'node:fs';

const only = process.argv[2];
let fails = 0; const report: any[] = [];
function checkMap(lv: Level) {
  const errs: string[] = [];
  if (lv.map.length !== 14) errs.push('rows ' + lv.map.length);
  lv.map.forEach((r, i) => { if (r.length !== 24) errs.push('row ' + i + ' len ' + r.length); });
  const flat = lv.map.join('');
  if ((flat.match(/P/g) || []).length !== 1) errs.push('player count');
  if (!flat.includes('G')) errs.push('no goal');
  return errs;
}
for (const lv of ALL_LEVELS) {
  if (only && !only.split(',').some(o => lv.id.startsWith(o))) continue;
  const errs = checkMap(lv);
  const t0 = Date.now();
  const timed = !!(lv.flood || lv.decrees?.length);
  const none = solve(lv, [], { max: timed ? 120000 : 50000 });
  if (none.ok) errs.push('SOLVABLE WITH NO LAWS');
  const sols: any[] = [];
  for (const s of lv.solutions) {
    const rules: Rule[] = [];
    for (const x of s) { const r = parseLocal(x); if (!r || !('rule' in r)) { errs.push('parse fail: ' + x); } else rules.push(r.rule); }
    if (rules.length !== s.length) continue;
    if (rules.reduce((a, r) => a + ruleCost(r), 0) > (lv.slots ?? 3)) errs.push('too many slots used: ' + s.join(' + '));
    let r: any = { ok: false, expansions: 0 }, mode = '';
    for (const [live, macro, w] of [[false, 10, 0.12], [false, 6, 0.12], [true, 10, 0.12], [true, 6, 0.12], [false, 10, 0.6], [true, 10, 0.6]] as [boolean, number, number][]) {
      r = solve(lv, rules, { live, macro, w, max: timed ? 120000 : 60000 }); mode = (live ? 'live' : 'static') + macro;
      if (r.ok) break;
    }
    if (!r.ok) errs.push('UNSOLVED: ' + s.join(' + '));
    sols.push({ s: s.join(' + '), ok: r.ok, mode, exp: r.expansions });
  }
  const line = `${lv.id.padEnd(5)} ${lv.name.padEnd(22)} none:${none.ok ? 'SOLVED' : none.exhausted ? 'proven' : 'cap'} ${sols.map(x => (x.ok ? 'ok' : 'XX') + '(' + x.mode[0] + ')').join(' ')} ${Date.now() - t0}ms ${errs.length ? ' !! ' + errs.join('; ') : ''}`;
  console.log(line);
  if (errs.length) fails++;
  report.push({ id: lv.id, name: lv.name, none: none.ok ? 'solved' : none.exhausted ? 'proven' : 'cap', sols, errs });
}
writeFileSync(`tools/verify-report${only ? '-' + only.replace(/[^0-9]/g, '') : ''}.json`, JSON.stringify(report, null, 1));
console.log(fails ? `\n${fails} level(s) need work` : '\nAll levels verified.');
process.exit(fails ? 1 : 0);
