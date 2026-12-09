// Offline law parser: turns common English phrasings into one Rule, instantly.
import { COLORS, KINDS, Kind, Rule, validate } from './core';

export type ParseResult = { rule: Rule } | { error: 'cheat' | 'one_effect' } | null;

const WORDS: [RegExp, string][] = [
  [/\b(crates?|box|boxes|cubes?|blocks? of wood)\b/, 'crate'],
  [/\b(drones?|bots?|robots?|guards?|sentr(y|ies)|sentinels?)\b/, 'drone'],
  [/\b(walls?|stones?|rocks?|floors?|ground|ceilings?|bricks?)\b/, 'stone'],
  [/\b(crystals?|gems?|glass)\b/, 'crystal'], [/\b(lava|magma)\b/, 'lava'],
  [/\b(water|sea|lake|moat|pool|ocean|river)\b/, 'water'], [/\b(fire|flames?|blaze|fires)\b/, 'fire'],
  [/\b(spikes?|thorns?|needles?)\b/, 'spikes'], [/\bice\b/, 'ice'], [/\b(goal|ring)\b/, 'goal'],
  [/\b(wood|wooden|planks?|logs?|timber|trees?)\b/, 'wood'], [/\b(gates?|doors?|bars)\b/, 'gate'],
  [/\b(plates?|buttons?|switch(es)?|pads?)\b/, 'plate'],
  [/\bgr[ae]y\b/, 'gray'], [/\bblue\b/, 'blue'], [/\bred\b/, 'red'], [/\borange\b/, 'orange'], [/\bsilver\b/, 'silver'],
  [/\bwhite\b/, 'white'], [/\bgold(en)?\b/, 'gold'], [/\bgreen\b/, 'green'], [/\bpurple\b/, 'purple'], [/\bbrown\b/, 'brown'],
  [/\b(everything|anything|all|every thing|the world)\b/, 'all']
];
const isKind = (k: string): k is Kind => (KINDS as string[]).includes(k);
const isColor = (k: string) => (COLORS as string[]).includes(k);

function hitsOf(s: string) {
  const h: { k: string; i: number }[] = [];
  for (const [re, k] of WORDS) { const g = new RegExp(re.source, 'g'); let m; while ((m = g.exec(s))) h.push({ k, i: m.index }); }
  return h.sort((a, b) => a.i - b.i);
}

export function parseLocal(raw: string): ParseResult {
  let s = ' ' + raw.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ') + ' ';
  s = s.replace(/ wooden (crate|box)/g, ' $1');
  const has = (re: RegExp) => re.test(s);
  const R = (r: any): ParseResult => { const v = validate(r); return v ? { rule: v } : null; };
  if (has(/\b(i win|win the level|skip (the |this )?level|finish the level|i reach the (goal|ring)|teleport to the (goal|ring)|(goal|ring) (comes|moves) to me|move the (goal|ring))\b/)) return { error: 'cheat' };
  if (has(/ (and|also|plus|then|but) /)) return null;
  const h = hitsOf(s), kinds = h.filter(x => isKind(x.k)), cols = h.filter(x => isColor(x.k)), all = h.find(x => x.k === 'all');
  const tgt = (kinds[0] && kinds[0].k) || (cols[0] && cols[0].k) || (all && 'all') || null;

  if (has(/\btime\b/)) {
    if (has(/stop|freez|frozen|still|standstill|halt/)) return R({ type: 'time_scale', value: 0.15 });
    if (has(/slow|crawl|lazy|half/)) return R({ type: 'time_scale', value: 0.35 });
    if (has(/fast|speed|hurr|double/)) return R({ type: 'time_scale', value: 2 });
  }
  if (has(/gravity (is |stays |points |pulls )?(normal|down|downward|restored|back to normal)|down is down|right side up|the world is upright/)) return R({ type: 'gravity_flip', trigger: 'none' });
  if (has(/gravity|upside down|fall up|fall upward/) && !has(/crate|box/)) {
    if (has(/revers|flip|invert|upside|backward|opposite|switch|fall up/)) return R({ type: 'gravity_flip', trigger: has(/jump|leap|hop/) ? 'jump' : 'always' });
    if (has(/\bno gravity|zero|\boff\b|disappear|gone|vanish/)) return R({ type: 'gravity_scale', value: 0.1 });
    if (has(/weak|low|moon|half|light|less|float/)) return R({ type: 'gravity_scale', value: has(/half/) ? 0.5 : 0.35 });
    if (has(/strong|heavy|double|more|crush/)) return R({ type: 'gravity_scale', value: 1.8 });
  }
  if (has(/swap|switch places|trade places|change places|exchange places/)) return R({ type: 'swap' });
  if (has(/triple jump|jump (three|3) times/)) return R({ type: 'multi_jump', count: 3 });
  if (has(/double jump|jump twice\b(?! as)|jump in (the )?(mid ?)?air|mid ?air|jump again|jump on (the )?air/)) return R({ type: 'multi_jump', count: 2 });
  if (has(/jump|leap/) && !kinds.length) {
    if (has(/higher|high|further|farther|more|super|twice as|double|moon/)) return R({ type: 'jump_scale', value: has(/twice|double|much|super|very|way|moon/) ? 2 : 1.6 });
    if (has(/lower|less|weak|small/)) return R({ type: 'jump_scale', value: 0.6 });
  }
  if (has(/revers|backward|opposite|mirror/) && has(/control|left|right|move|direction/)) return R({ type: 'reverse_controls' });
  if (has(/\bleft is right\b|\bright is left\b/)) return R({ type: 'reverse_controls' });
  if (!tgt && has(/\b(faster|quick|quickly|speed up|sprint|run fast|fast)\b/)) return R({ type: 'speed_scale', value: 1.7 });
  if (!tgt && has(/\b(slower|slow|slowly)\b/)) return R({ type: 'speed_scale', value: 0.6 });
  if (has(/fireproof|immune to fire/)) return R({ type: 'harmless', target: 'fire' });
  if (has(/breathe underwater|i can swim|waterproof/)) return R({ type: 'harmless', target: 'water' });

  // transforms with two materials come first ("fire burns wood", "fire freezes water")
  const vb = s.match(/(freez|melt|cool|harden|petrif|evaporat|extinguish|put out|puts out|douse|quench|burn|turns? into|turn to|turns to|becomes?|become|transform|disappear|vanish|is gone|are gone|dissolve|destroy|break|shatter)/);
  const tf = (): ParseResult => {
    if (vb && !kinds.length && tgt && /disappear|vanish|gone|dissolve/.test(vb[1])) return R({ type: 'transform', from: tgt, to: 'air' });
    if (!vb || !kinds.length) return null;
    const v = vb[1], vi = vb.index!, pre = kinds.filter(x => x.i < vi), post = kinds.filter(x => x.i > vi);
    const near = pre.length && post.length ? pre[0].k : null;
    if (/freez/.test(v)) return pre.length && post.length ? R({ type: 'transform', from: post[0].k, to: 'ice', near }) : R({ type: 'transform', from: kinds[0].k, to: 'ice' });
    if (/melt/.test(v)) { const f = (post[0] || pre[0]).k; return R({ type: 'transform', from: f, to: f === 'ice' ? 'water' : f === 'stone' ? 'lava' : 'water', near }); }
    if (/cool|harden|petrif/.test(v)) return R({ type: 'transform', from: (post[0] || pre[0]).k, to: 'stone', near });
    if (/evaporat|extinguish|put|douse|quench|burn|destroy|break|shatter/.test(v)) return R({ type: 'transform', from: (post[0] || pre[0]).k, to: 'air', near });
    if (/disappear|vanish|gone|dissolve/.test(v)) return R({ type: 'transform', from: kinds[0].k, to: 'air' });
    const air = / (into|to|becomes?|become) (air|nothing|smoke|gas|steam|dust|ash) /.test(s);
    if (pre.length && (post.length || air)) return R({ type: 'transform', from: pre[0].k, to: air ? 'air' : post[0].k });
    return null;
  };
  if (kinds.length >= 2 || (vb && !kinds.length && tgt && /disappear|vanish|gone|dissolve/.test(vb[1])) || (vb && /freez|melt|cool|harden|petrif|evaporat|disappear|vanish|gone|dissolve|turn|become|transform|shatter/.test(vb[1]))) {
    const r = tf(); if (r) return r;
  }

  if (tgt) {
    if (tgt === 'crate' && has(/float|fly|rise|levitat|fall up|hover|weightless/)) return R({ type: 'antigravity', target: 'crate' });
    if (has(/(walk|pass|go|move|run|phase|swim|slip|float|glide|fall) (right )?through|intangible|passable|permeable|not solid|isn't solid|aren't solid|ghost|is air|are air|like air|hologram|no longer solid|is fake|are fake|\bopen\b|\bopens\b|\bopened\b/)) return R({ type: 'passable', target: tgt });
    if (has(/(walk|stand|run|land|step) on|is solid|are solid|becomes? solid|turns? solid|is hard|are hard|is a floor|hold me|holds me|is firm|are firm|\bclosed\b/)) return R({ type: 'solid', target: tgt });
    if (has(/(doesn't|does not|don't|do not|can't|cannot|won't|will not|never|no longer) (hurt|harm|kill|burn|damage)|harmless|\bsafe\b|immune|is cold|are cold|friendly|tickles?|is warm|are warm/)) return R({ type: 'harmless', target: tgt });
    if (has(/bounc|trampoline|springy|rubber|jelly/)) return R({ type: 'bouncy', target: tgt });
    if (has(/deadly|kills?|\bhurts?\b|dangerous|lethal|poison|\bburns?\b/)) return R({ type: 'deadly', target: tgt });
    const cm = s.match(/ (is|are|turns?|becomes?|become|glows?|painted) (grey|gray|blue|red|orange|silver|white|golden|gold|green|purple|brown) /);
    if (cm) {
      const before = h.filter(x => x.i < cm.index!);
      const t2 = before.find(x => isKind(x.k)) || before.find(x => isColor(x.k)) || before.find(x => x.k === 'all');
      const c = cm[2].replace('grey', 'gray').replace('golden', 'gold');
      if (t2) return R({ type: 'recolor', target: t2.k, color: c });
    }
  }
  const r = tf(); if (r) return r;
  return null;
}
