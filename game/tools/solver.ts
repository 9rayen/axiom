// Best-first search over input sequences, using the real engine.
// Proves a level can be beaten with a given set of laws, or that it can't be beaten without any.
import { Sim, Level, Rule, Snapshot, Input, COLS, ROWS } from '../src/engine/core';

export interface SolveResult { ok: boolean; exhausted: boolean; expansions: number; plan?: string[] }
const ACTS: { a: string; inp: Input }[] = [];
for (const d of [-1, 0, 1]) for (const j of [false, true]) ACTS.push({ a: (d < 0 ? 'L' : d > 0 ? 'R' : '.') + (j ? 'J' : '-'), inp: { left: d < 0, right: d > 0, jump: j } });

class Heap<T> {
  a: { k: number; v: T }[] = [];
  push(k: number, v: T) { const a = this.a; a.push({ k, v }); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p].k <= a[i].k) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop(): T | undefined {
    const a = this.a; if (!a.length) return; const top = a[0].v, last = a.pop()!;
    if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l].k < a[m].k) m = l; if (r < a.length && a[r].k < a[m].k) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } }
    return top;
  }
  get size() { return this.a.length; }
}

export function solve(level: Level, rules: Rule[], opts: { live?: boolean; max?: number; macro?: number; w?: number } = {}): SolveResult {
  const max = opts.max ?? 150000, macro = opts.macro ?? 6, live = !!opts.live;
  const sim = new Sim(level);
  sim.laws = live ? [] : rules.slice(); sim.reset();
  const goals: number[][] = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (sim.base[y][x] === 'goal') goals.push([x + 0.5, y + 0.5]);
  const timed = !!(level.flood || (level.decrees && level.decrees.length) || sim.droneStarts.length);
  const key = (s: Snapshot) => {
    let k = s.nLaws + '|' + Math.round(s.p.x * 5) + '|' + Math.round(s.p.y * 5) + '|' + Math.round(s.p.vx / 2) + '|' + Math.round(s.p.vy / 2.5) + '|' + s.p.gdir + '|' + s.p.air + '|' + (s.prevJump ? 1 : 0);
    for (const c of s.crates) k += '|' + (c.alive ? Math.round(c.x * 4) + ',' + Math.round(c.y * 4) : 'x');
    if (timed) k += '|' + Math.floor(s.t * 2);
    return k;
  };
  const dist = (s: Snapshot) => { let d = 1e9; for (const [gx, gy] of goals) d = Math.min(d, Math.hypot(gx - (s.p.x + 0.35), gy - (s.p.y + 0.45))); return d; };
  type Node = { s: Snapshot; depth: number; parent: Node | null; act: string };
  const root: Node = { s: sim.snapshot(), depth: 0, parent: null, act: '' };
  const seen = new Set<string>([key(root.s)]);
  const heap = new Heap<Node>(); heap.push(dist(root.s), root);
  let exp = 0;
  const allRules = rules.slice();
  while (heap.size && exp < max) {
    const n = heap.pop()!; exp++;
    const acts: { a: string; inp: Input | null }[] = ACTS.slice();
    if (live && n.s.nLaws < allRules.length) acts.push({ a: 'ENACT', inp: null });
    for (const { a, inp } of acts) {
      sim.restore(n.s, live ? allRules : rules);
      if (!inp) { sim.setLaws(allRules.slice(0, n.s.nLaws + 1)); }
      else for (let i = 0; i < macro && sim.status === 'play'; i++) sim.step(inp);
      sim.events.length = 0;
      if (sim.status === 'dead') continue;
      const s = sim.snapshot();
      if (sim.status === 'won') {
        const plan: string[] = [a]; let q: Node | null = n; while (q && q.parent) { plan.push(q.act); q = q.parent; }
        return { ok: true, exhausted: false, expansions: exp, plan: plan.reverse() };
      }
      const k = key(s); if (seen.has(k)) continue; seen.add(k);
      const child: Node = { s, depth: n.depth + 1, parent: n, act: a };
      heap.push(dist(s) + child.depth * (opts.w ?? 0.12), child);
    }
  }
  return { ok: false, exhausted: heap.size === 0, expansions: exp };
}
