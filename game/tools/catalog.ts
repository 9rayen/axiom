import { WORLDS } from '../src/levels';
import { writeFileSync } from 'node:fs';
let md = '# AXIOM level list\n\nEvery level below is checked by `npm run solve`: it cannot be beaten without laws, and it can be beaten with each listed solution.\n\n';
for (const w of WORLDS) {
  md += `## World ${w.n}: ${w.name}\n\n${w.place}. ${w.idea}.\n\n| Level | Name | Slots | Special | Verified solutions |\n| --- | --- | --- | --- | --- |\n`;
  for (const l of w.levels) {
    const sp = [l.flood ? 'rising lava' : '', l.decrees?.length ? 'Judge: ' + l.decrees.map(d => `"${d.text}" at ${d.at}s`).join(', ') : ''].filter(Boolean).join('; ');
    md += `| ${l.id} | ${l.name} | ${l.slots} | ${sp} | ${l.solutions.map(s => s.map(x => '"' + x + '"').join(' + ')).join('<br>')} |\n`;
  }
  md += '\n';
}
writeFileSync('../LEVELS.md', md); console.log('written');
