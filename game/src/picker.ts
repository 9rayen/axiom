// The two-tap law builder: pick WHAT, then DOES WHAT. Every choice becomes a real rule and a plain sentence.
import { Sim, Kind, Color, Rule, Target, validate, BASE, KINDS } from './engine/core';

export interface Subject { id: string; label: string; icon: string; kind: 'me' | 'world' | 'target'; target?: Target }
export interface Verb { id: string; label: string; needs?: 'near' | 'color' }
export interface Built { rule: Rule; text: string }

const NOUN: Partial<Record<Kind, string>> = { drone: 'drones', stone: 'walls', crystal: 'crystal', lava: 'lava', water: 'water', fire: 'fire', spikes: 'spikes', ice: 'ice', wood: 'wood', gate: 'gates', crate: 'crates' };
const LABEL: Partial<Record<Kind, string>> = { drone: 'Drones', stone: 'Stone', crystal: 'Crystal', lava: 'Lava', water: 'Water', fire: 'Fire', spikes: 'Spikes', ice: 'Ice', wood: 'Wood', gate: 'Gates', crate: 'Crates' };
const PLURAL = new Set(['walls', 'spikes', 'gates', 'crates', 'drones']);
const noun = (t: Target) => t === 'all' ? 'everything' : (KINDS as string[]).includes(t) ? NOUN[t as Kind]! : 'anything ' + t;
const is = (t: Target) => PLURAL.has(noun(t)) ? 'are' : 'is';

/** materials and colours that actually appear in this level (after the player's own transforms too) */
export function present(sim: Sim): { kinds: Kind[]; colors: Color[] } {
  const kinds = new Set<Kind>();
  for (const row of sim.grid) for (const k of row) if (k && k !== 'goal' && k !== 'plate') kinds.add(k);
  if (sim.crates.some(c => c.alive)) kinds.add('crate');
  if (sim.drones.length) kinds.add('drone');
  if (sim.level.flood) kinds.add('lava');
  for (const d of sim.level.decrees || []) if (d.rule.type === 'transform' && d.rule.to !== 'air') kinds.add(d.rule.to);   // what the Judge will create
  const order: Kind[] = ['stone', 'crystal', 'water', 'lava', 'fire', 'spikes', 'ice', 'wood', 'crate', 'drone', 'gate'];
  const ks = order.filter(k => kinds.has(k));
  const colors = [...new Set(ks.map(k => sim.props[k].color))];
  return { kinds: ks, colors };
}

export function subjects(sim: Sim): Subject[] {
  const { kinds, colors } = present(sim);
  const list: Subject[] = [
    { id: 'me', label: 'Me', icon: 'me', kind: 'me' },
    { id: 'world', label: 'World', icon: 'world', kind: 'world' },
    ...kinds.map(k => ({ id: k, label: LABEL[k]!, icon: k, kind: 'target' as const, target: k as Target })),
    ...colors.map(c => ({ id: 'color:' + c, label: 'All ' + c, icon: 'color:' + c, kind: 'target' as const, target: c as Target })),
    { id: 'all', label: 'Everything (2 slots)', icon: 'all', kind: 'target', target: 'all' }
  ];
  return list;
}

export function verbs(s: Subject, sim: Sim): Verb[] {
  if (s.kind === 'me') {
    const v: Verb[] = [
      { id: 'jump', label: 'Jump higher' }, { id: 'jump2', label: 'Jump twice as high' },
      { id: 'dj', label: 'Double jump' },
      { id: 'fast', label: 'Run faster' }, { id: 'flipjump', label: 'Flip gravity when I jump' }
    ];
    if (sim.crateStarts.length) v.push({ id: 'swap', label: 'Swap with a crate when I jump' });
    return v;
  }
  if (s.kind === 'world') return [
    { id: 'gweak', label: 'Weak gravity' }, { id: 'gstrong', label: 'Heavy gravity' },
    { id: 'upside', label: 'Upside down' }, { id: 'gnormal', label: 'Normal gravity' },
    { id: 'tslow', label: 'Slow time' }, { id: 'tstop', label: 'Stop time' }, { id: 'tfast', label: 'Fast time' },
    { id: 'mirror', label: 'Mirror the controls' }
  ];
  const t = s.target!, isCrate = t === 'crate' || t === 'drone', isKind = (KINDS as string[]).includes(t);
  const v: Verb[] = [
    { id: 'solid', label: 'Walk on it' }, { id: 'passable', label: 'Walk through it' },
    { id: 'harmless', label: 'Make it safe' }, { id: 'deadly', label: 'Make it deadly' }, { id: 'bouncy', label: 'Make it bouncy' }
  ];
  if (t === 'crate') v.push({ id: 'float', label: 'Make it float' });
  if (!isCrate && t !== 'all') {
    v.push({ id: 'vanish', label: 'Make it disappear', needs: isKind ? 'near' : undefined });
    if (t !== 'ice') v.push({ id: 'freeze', label: 'Freeze it', needs: isKind ? 'near' : undefined });
    if (t !== 'stone') v.push({ id: 'stone', label: 'Turn it to stone', needs: isKind ? 'near' : undefined });
    if (t !== 'water') v.push({ id: 'water', label: 'Turn it to water' });
  }
  v.push({ id: 'paint', label: 'Paint it', needs: 'color' });
  return v;
}

export function nearOptions(s: Subject, sim: Sim): { id: string; label: string }[] {
  const { kinds } = present(sim);
  return [{ id: '', label: 'Everywhere' }, ...kinds.filter(k => k !== s.target && k !== 'crate' && k !== 'drone' && k !== 'gate').map(k => ({ id: k, label: 'Only near ' + NOUN[k] }))];
}
export const PAINTS: Color[] = ['gray', 'blue', 'red', 'orange', 'white', 'brown', 'purple', 'green'];

export function build(s: Subject, v: Verb, opt: { near?: string; color?: Color } = {}): Built | null {
  let rule: any, text = '';
  if (s.kind === 'me') {
    const M: Record<string, [any, string]> = {
      jump: [{ type: 'jump_scale', value: 1.6 }, 'I jump higher'], jump2: [{ type: 'jump_scale', value: 2 }, 'I jump twice as high'],
      dj: [{ type: 'multi_jump', count: 2 }, 'I can double jump'], tj: [{ type: 'multi_jump', count: 3 }, 'I can triple jump'],
      fast: [{ type: 'speed_scale', value: 1.7 }, 'I move faster'], flipjump: [{ type: 'gravity_flip', trigger: 'jump' }, 'gravity reverses when I jump'],
      swap: [{ type: 'swap' }, 'I swap places with the crate when I jump']
    };
    [rule, text] = M[v.id] || [];
  } else if (s.kind === 'world') {
    const W: Record<string, [any, string]> = {
      gweak: [{ type: 'gravity_scale', value: 0.35 }, 'gravity is weak'], gnone: [{ type: 'gravity_scale', value: 0.1 }, 'there is no gravity'],
      gstrong: [{ type: 'gravity_scale', value: 1.8 }, 'gravity is strong'], upside: [{ type: 'gravity_flip', trigger: 'always' }, 'the world is upside down'],
      gnormal: [{ type: 'gravity_flip', trigger: 'none' }, 'gravity is normal'], tslow: [{ type: 'time_scale', value: 0.35 }, 'time is slow'],
      tstop: [{ type: 'time_scale', value: 0.15 }, 'time stops'], tfast: [{ type: 'time_scale', value: 2 }, 'time is fast'],
      mirror: [{ type: 'reverse_controls' }, 'controls are reversed']
    };
    [rule, text] = W[v.id] || [];
  } else {
    const t = s.target!, n = noun(t), be = is(t), near = opt.near || null;
    const nearTxt = near ? NOUN[near as Kind] : '';
    switch (v.id) {
      case 'solid': rule = { type: 'solid', target: t }; text = t === 'all' ? 'everything is solid' : `I can walk on ${n}`; break;
      case 'passable': rule = { type: 'passable', target: t }; text = t === 'all' ? 'everything is passable' : `I can walk through ${n}`; break;
      case 'harmless': rule = { type: 'harmless', target: t }; text = `${n} ${be} harmless`; break;
      case 'deadly': rule = { type: 'deadly', target: t }; text = `${n} ${be} deadly`; break;
      case 'bouncy': rule = { type: 'bouncy', target: t }; text = `${n} ${be} bouncy`; break;
      case 'float': rule = { type: 'antigravity', target: t }; text = `${n} float`; break;
      case 'vanish': rule = { type: 'transform', from: t, to: 'air', near }; text = near ? `${nearTxt} burns away ${n}` : `${n} ${PLURAL.has(n) ? 'disappear' : 'disappears'}`; break;
      case 'freeze': rule = { type: 'transform', from: t, to: 'ice', near }; text = near ? `${nearTxt} freezes ${n}` : `${n} ${PLURAL.has(n) ? 'freeze' : 'freezes'}`; break;
      case 'stone': rule = { type: 'transform', from: t, to: 'stone', near }; text = near ? `${nearTxt} turns ${n} to stone` : `${n} ${PLURAL.has(n) ? 'turn' : 'turns'} into stone`; break;
      case 'water': rule = { type: 'transform', from: t, to: 'water', near: null }; text = `${n} ${PLURAL.has(n) ? 'turn' : 'turns'} into water`; break;
      case 'paint': if (!opt.color) return null; rule = { type: 'recolor', target: t, color: opt.color }; text = `${n} ${be} ${opt.color}`; break;
    }
  }
  const ok = validate(rule); if (!ok) return null;
  return { rule: ok, text };
}

/** which subject a tapped tile belongs to */
export function subjectAt(sim: Sim, x: number, y: number): string | null {
  for (const d of sim.drones) if (x >= d.x && x < d.x + 1 && y >= d.y - 0.2 && y < d.y + 0.8) return 'drone';
  for (const c of sim.crates) if (c.alive && x >= c.x && x < c.x + 1 && y >= c.y && y < c.y + 1) return 'crate';
  const p = sim.p; if (x >= p.x - 0.3 && x <= p.x + p.w + 0.3 && y >= p.y - 0.3 && y <= p.y + p.h + 0.3) return 'me';
  const k = sim.kindAt(Math.floor(x), Math.floor(y));
  if (!k || k === 'goal' || k === 'plate') return 'world';
  return BASE[k] ? k : null;
}
