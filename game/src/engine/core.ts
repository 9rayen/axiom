// AXIOM core: materials, rules, levels and the deterministic simulation.
// No DOM access here: the game, the solver and the tests all share this file.

export const COLS = 24, ROWS = 14, DT = 1 / 120;

export type Kind = 'stone' | 'crystal' | 'lava' | 'water' | 'fire' | 'spikes' | 'ice' | 'goal' | 'wood' | 'gate' | 'plate' | 'crate' | 'drone';
export const KINDS: Kind[] = ['stone', 'crystal', 'lava', 'water', 'fire', 'spikes', 'ice', 'goal', 'wood', 'gate', 'plate', 'crate', 'drone'];
export type Color = 'gray' | 'blue' | 'red' | 'orange' | 'silver' | 'white' | 'gold' | 'green' | 'purple' | 'brown';
export const COLORS: Color[] = ['gray', 'blue', 'red', 'orange', 'silver', 'white', 'gold', 'green', 'purple', 'brown'];
export const COLOR_HEX: Record<Color, string> = {
  gray: '#6f7b88', blue: '#3d7bff', red: '#ff4a1c', orange: '#ff9a2e', silver: '#c9d1da',
  white: '#dff6ff', gold: '#ffc533', green: '#37d07a', purple: '#a46bff', brown: '#a8743f'
};

export interface Props { solid: boolean; deadly: boolean; touch: boolean; bouncy: boolean; color: Color }
export const BASE: Record<Kind, Props> = {
  stone: { solid: true, deadly: false, touch: false, bouncy: false, color: 'gray' },
  crystal: { solid: true, deadly: false, touch: false, bouncy: false, color: 'blue' },
  lava: { solid: false, deadly: true, touch: true, bouncy: false, color: 'red' },
  water: { solid: false, deadly: true, touch: false, bouncy: false, color: 'blue' },
  fire: { solid: false, deadly: true, touch: true, bouncy: false, color: 'orange' },
  spikes: { solid: false, deadly: true, touch: true, bouncy: false, color: 'silver' },
  ice: { solid: true, deadly: false, touch: false, bouncy: false, color: 'white' },
  goal: { solid: false, deadly: false, touch: false, bouncy: false, color: 'gold' },
  wood: { solid: true, deadly: false, touch: false, bouncy: false, color: 'brown' },
  gate: { solid: true, deadly: false, touch: false, bouncy: false, color: 'purple' },
  plate: { solid: false, deadly: false, touch: false, bouncy: false, color: 'purple' },
  crate: { solid: true, deadly: false, touch: false, bouncy: false, color: 'brown' },
  drone: { solid: false, deadly: true, touch: true, bouncy: false, color: 'green' }
};
export const KIND_NAME: Record<Kind, string> = {
  stone: 'stone', crystal: 'crystal', lava: 'lava', water: 'water', fire: 'fire', spikes: 'spikes', ice: 'ice',
  goal: 'the ring', wood: 'wood', gate: 'gates', plate: 'plates', crate: 'crates', drone: 'drones'
};
export const CHAR: Record<string, Kind> = { '#': 'stone', B: 'crystal', R: 'lava', W: 'water', F: 'fire', S: 'spikes', I: 'ice', G: 'goal', T: 'wood', H: 'gate', K: 'plate' };

export type Target = Kind | Color | 'all';
export type Rule =
  | { type: 'gravity_flip'; trigger: 'jump' | 'always' | 'none' }
  | { type: 'gravity_scale'; value: number }
  | { type: 'jump_scale'; value: number }
  | { type: 'speed_scale'; value: number }
  | { type: 'time_scale'; value: number }
  | { type: 'multi_jump'; count: number }
  | { type: 'passable' | 'solid' | 'harmless' | 'deadly' | 'bouncy' | 'antigravity'; target: Target }
  | { type: 'transform'; from: Target; to: Kind | 'air'; near: Kind | null }
  | { type: 'recolor'; target: Target; color: Color }
  | { type: 'reverse_controls' }
  | { type: 'swap' };
export type RuleType = Rule['type'];

export interface Decree { at: number; rule: Rule; text: string }
export interface Level {
  id: string; world: number; index: number; name: string; text: string; map: string[];
  slots?: number; flood?: { delay: number; rate: number; stop?: number }; decrees?: Decree[];
  hints: string[]; solutions: string[][];
}

/* ---------------- rule validation ---------------- */
const TARGETS = new Set<string>([...KINDS, ...COLORS, 'all']);
const lc = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase() : v);
const TRANSFORMABLE = (k: unknown): k is Kind => typeof k === 'string' && (KINDS as string[]).includes(k) && k !== 'goal' && k !== 'crate' && k !== 'plate' && k !== 'drone';
export function validate(r: any): Rule | null {
  if (!r || typeof r !== 'object') return null;
  const t = lc(r.type) as string;
  const num = (v: unknown, a: number, b: number, d: number) => { const n = Number(v); return isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
  const tg = lc(r.target) as string;
  switch (t) {
    case 'gravity_flip': { const tr = lc(r.trigger); return { type: t, trigger: tr === 'always' ? 'always' : tr === 'none' ? 'none' : 'jump' }; }
    case 'gravity_scale': return { type: t, value: num(r.value, 0.3, 2.5, 0.5) };
    case 'jump_scale': return { type: t, value: num(r.value, 0.5, 2, 1.6) };
    case 'speed_scale': return { type: t, value: num(r.value, 0.4, 2, 1.6) };
    case 'time_scale': return { type: t, value: num(r.value, 0.1, 3, 0.3) };
    case 'multi_jump': return { type: t, count: 2 };
    case 'passable': case 'solid': case 'harmless': case 'deadly': case 'bouncy': case 'antigravity':
      return TARGETS.has(tg) ? { type: t, target: tg as Target } : null;
    case 'transform': {
      const f = lc(r.from), toRaw = lc(r.to), near = lc(r.near);
      const to = toRaw === 'air' || toRaw === 'nothing' ? 'air' : TRANSFORMABLE(toRaw) ? toRaw : null;
      const fromOK = TRANSFORMABLE(f) || (typeof f === 'string' && (COLORS as string[]).includes(f)) || f === 'all';
      if (!fromOK || !to || to === f) return null;
      return { type: t, from: f as Target, to: to as Kind | 'air', near: typeof near === 'string' && (KINDS as string[]).includes(near) && near !== 'goal' ? near as Kind : null };
    }
    case 'recolor': { const c = lc(r.color) as Color; return TARGETS.has(tg) && COLORS.includes(c) ? { type: t, target: tg as Target, color: c } : null; }
    case 'reverse_controls': return { type: t };
    case 'swap': return { type: t };
  }
  return null;
}
/** "everything" laws are powerful: they take two slots */
export const ruleCost = (r: Rule) => ((r as any).target === 'all' || (r.type === 'transform' && r.from === 'all')) ? 2 : 1;
export const ruleKey = (r: Rule) => JSON.stringify(r, Object.keys(r).sort());

const nm = (t: Target) => t === 'all' ? 'everything' : (KIND_NAME as any)[t] || t;
export function ruleCode(r: Rule): string {
  switch (r.type) {
    case 'gravity_flip': return r.trigger === 'jump' ? 'on jump: gravity.flip()' : r.trigger === 'none' ? 'gravity.dir = down' : 'gravity.dir = up';
    case 'gravity_scale': return 'gravity *= ' + r.value;
    case 'jump_scale': return 'jump *= ' + r.value;
    case 'speed_scale': return 'speed *= ' + r.value;
    case 'time_scale': return 'time *= ' + r.value;
    case 'multi_jump': return 'air_jumps = ' + (r.count - 1);
    case 'passable': return r.target + '.solid = false';
    case 'solid': return r.target + '.solid = true';
    case 'harmless': return r.target + '.deadly = false';
    case 'deadly': return r.target + '.deadly = true';
    case 'bouncy': return r.target + '.bouncy = true';
    case 'antigravity': return r.target + '.gravity = up';
    case 'transform': return r.from + ' -> ' + r.to + (r.near ? '  near ' + r.near : '');
    case 'recolor': return r.target + '.color = ' + r.color;
    case 'reverse_controls': return 'controls.reverse()';
    case 'swap': return 'on jump: swap(me, crate)';
  }
}
export function decree(r: Rule): string {
  switch (r.type) {
    case 'gravity_flip': return r.trigger === 'jump' ? 'Gravity shall invert at every jump.' : r.trigger === 'none' ? 'Down shall remain down.' : 'Down shall henceforth be up.';
    case 'gravity_scale': return r.value < 1 ? 'Gravity shall weaken.' : 'Gravity shall grow heavier.';
    case 'jump_scale': return r.value > 1 ? 'The traveller shall leap higher.' : 'The traveller shall leap lower.';
    case 'speed_scale': return r.value > 1 ? 'The traveller shall move swiftly.' : 'The traveller shall move slowly.';
    case 'time_scale': return r.value < 1 ? 'Time itself shall slow.' : 'Time itself shall hurry.';
    case 'multi_jump': return 'The air itself shall bear a jump.';
    case 'passable': return 'All ' + nm(r.target) + ' shall be as air.';
    case 'solid': return 'All ' + nm(r.target) + ' shall bear weight.';
    case 'harmless': return 'All ' + nm(r.target) + ' shall do no harm.';
    case 'deadly': return 'All ' + nm(r.target) + ' shall be lethal.';
    case 'bouncy': return 'All ' + nm(r.target) + ' shall rebound.';
    case 'antigravity': return 'All ' + nm(r.target) + ' shall fall upward.';
    case 'transform': return (r.near ? 'Where ' + nm(r.near) + ' is near, ' : '') + (r.from === 'all' ? 'everything' : (COLORS as string[]).includes(r.from) ? 'all things ' + r.from : nm(r.from)) + ' shall become ' + (r.to === 'air' ? 'nothing' : nm(r.to)) + '.';
    case 'recolor': return 'All ' + nm(r.target) + ' shall be ' + r.color + '.';
    case 'reverse_controls': return 'Left shall be right.';
    case 'swap': return 'At every jump, the traveller and the crate shall trade places.';
  }
}

/* ---------------- simulation ---------------- */
export interface Phys { flip: 'none' | 'jump' | 'always'; g: number; jump: number; speed: number; time: number; jumps: number; rev: boolean; swap: boolean }
export interface Player { x: number; y: number; w: number; h: number; vx: number; vy: number; gdir: number; ground: boolean; air: number; face: number; cut: boolean }
export interface Crate { x: number; y: number; vy: number; alive: boolean }
export interface Drone { x: number; y: number; d: number; vert: boolean }
export interface Input { left: boolean; right: boolean; jump: boolean }
export type Status = 'play' | 'dead' | 'won';
export interface Snapshot { p: Player; crates: Crate[]; drones: Drone[]; t: number; rt: number; tick: number; dec: number; floodY: number; prevJump: boolean; status: Status; nLaws: number }

const PW = 0.7, PH = 0.9, RUN = 6, JUMP = 14, GRAV = 40, MAXV = 24, DH = 0.6, DRONE_SPEED = 3.2;

export class Sim {
  level: Level; base: (Kind | null)[][]; grid: (Kind | null)[][] = [];
  start = { x: 2, y: 2 }; crateStarts: { x: number; y: number }[] = []; droneStarts: Drone[] = []; drones: Drone[] = [];
  laws: Rule[] = []; props!: Record<Kind, Props>; phys!: Phys;
  p: Player = { x: 0, y: 0, w: PW, h: PH, vx: 0, vy: 0, gdir: 1, ground: false, air: 0, face: 1, cut: false };
  crates: Crate[] = []; t = 0; rt = 0; tick = 0; dec = 0; floodY = 99; prevJump = false; gatesOpen = false;
  status: Status = 'play'; cause = ''; events: string[] = [];

  constructor(level: Level) {
    this.level = level;
    this.base = level.map.map((row, y) => [...row].map((c, x) => {
      if (c === 'P') this.start = { x, y };
      if (c === 'C') this.crateStarts.push({ x, y });
      if (c === 'Y' || c === 'V') this.droneStarts.push({ x, y, d: 1, vert: c === 'V' });
      return CHAR[c] || null;
    }));
    this.reset();
  }
  allRules(): Rule[] { return [...(this.level.decrees || []).slice(0, this.dec).map(d => d.rule), ...this.laws]; }

  compile() {
    const props = {} as Record<Kind, Props>;
    for (const k of KINDS) props[k] = { ...BASE[k] };
    const phys: Phys = { flip: 'none', g: 1, jump: 1, speed: 1, time: 1, jumps: 1, rev: false, swap: false };
    const rules = this.allRules();
    const match = (k: Kind, t: Target) => t === 'all' || t === k || t === props[k].color;
    for (const r of rules) if (r.type === 'recolor') for (const k of KINDS) if (match(k, r.target)) props[k].color = r.color;
    const anti: Kind[] = [];
    for (const r of rules) {
      const each = (f: (o: Props, k: Kind) => void) => { for (const k of KINDS) if (match(k, (r as any).target)) f(props[k], k); };
      switch (r.type) {
        case 'passable': each(o => { o.solid = false; o.bouncy = false; }); break;
        case 'solid': each(o => { o.solid = true; }); break;
        case 'harmless': each(o => { o.deadly = false; }); break;
        case 'deadly': each(o => { o.deadly = true; o.touch = true; }); break;
        case 'bouncy': each(o => { o.solid = true; o.bouncy = true; }); break;
        case 'antigravity': each((_, k) => anti.push(k)); break;
        case 'gravity_flip': phys.flip = r.trigger; break;
        case 'gravity_scale': phys.g = r.value; break;
        case 'jump_scale': phys.jump = r.value; break;
        case 'speed_scale': phys.speed = r.value; break;
        case 'time_scale': phys.time = r.value; break;
        case 'multi_jump': phys.jumps = r.count; break;
        case 'reverse_controls': phys.rev = true; break;
        case 'swap': phys.swap = true; break;
      }
    }
    this.props = props; this.phys = phys; this.crateUp = anti.includes('crate');
  }
  crateUp = false;

  buildGrid() {
    this.grid = this.base.map(r => r.slice());
    for (const r of this.allRules()) if (r.type === 'transform') this.transform(r);
  }
  private transform(r: Extract<Rule, { type: 'transform' }>) {
    const g = this.grid, seen = new Set<number>();
    const fromK = (k: Kind | null) => !!k && k !== 'goal' && k !== 'plate' && k !== 'crate' && k !== 'drone' && k !== r.to && (r.from === 'all' || r.from === k || r.from === this.props[k].color);
    const nearOK = (cells: number[][]) => {
      if (!r.near) return true;
      for (const [x, y] of cells) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const yy = y + dy, xx = x + dx;
        if (yy >= 0 && yy < ROWS && xx >= 0 && xx < COLS && g[yy][xx] === r.near) return true;
      }
      if (r.near === 'crate') for (const c of this.crates) for (const [x, y] of cells) if (c.alive && Math.abs(c.x - x) <= 4 && Math.abs(c.y - y) <= 4) return true;
      return false;
    };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!fromK(g[y][x]) || seen.has(y * COLS + x)) continue;
      const comp: number[][] = [], q = [[x, y]]; seen.add(y * COLS + x);
      while (q.length) {
        const [cx, cy] = q.pop()!; comp.push([cx, cy]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && fromK(g[ny][nx]) && !seen.has(ny * COLS + nx)) { seen.add(ny * COLS + nx); q.push([nx, ny]); }
        }
      }
      if (nearOK(comp)) for (const [cx, cy] of comp) g[cy][cx] = r.to === 'air' ? null : r.to;
    }
  }

  reset() {
    this.dec = 0; this.t = 0; this.rt = 0; this.tick = 0; this.floodY = 99; this.status = 'play'; this.cause = ''; this.prevJump = false;
    this.crates = this.crateStarts.map(c => ({ x: c.x, y: c.y, vy: 0, alive: true }));
    this.drones = this.droneStarts.map(d => ({ ...d }));
    this.compile(); this.buildGrid();
    const p = this.p;
    p.x = this.start.x + (1 - PW) / 2; p.y = this.start.y + (1 - PH) - 0.001; p.vx = p.vy = 0;
    p.gdir = this.phys.flip === 'always' ? -1 : 1; p.ground = false; p.air = 0; p.face = 1;
    this.updateGates();
  }
  setLaws(rules: Rule[], live = true) {
    this.laws = rules.slice(); this.compile(); this.buildGrid();
    if (!live) return;
    const p = this.p;
    if (this.phys.flip === 'always') p.gdir = -1; else if (this.phys.flip === 'none') p.gdir = 1;
    for (let n = 0; n < 4 && this.overlapSolid(); n++) p.y -= p.gdir;
    if (this.overlapSolid()) this.die('crush');
  }

  /* --- queries --- */
  kindAt(x: number, y: number): Kind | null {
    if (y < 0 || y >= ROWS || x < 0 || x >= COLS) return null;
    const k = this.grid[y][x];
    if ((k === null) && y + 0.5 >= this.floodY) return 'lava';
    return k;
  }
  tileSolid(x: number, y: number): boolean {
    if (x < 0 || x >= COLS) return true;
    const k = this.kindAt(x, y);
    if (!k) return false;
    if (k === 'gate' && this.gatesOpen) return false;
    return this.props[k].solid;
  }
  private overlapSolid() {
    const p = this.p;
    for (let ty = Math.floor(p.y); ty <= Math.floor(p.y + p.h - 0.001); ty++)
      for (let tx = Math.floor(p.x); tx <= Math.floor(p.x + p.w - 0.001); tx++) if (this.tileSolid(tx, ty)) return true;
    return false;
  }
  private overlapNonFlood() {
    const p = this.p;
    for (let ty = Math.floor(p.y); ty <= Math.floor(p.y + p.h - 0.001); ty++)
      for (let tx = Math.floor(p.x); tx <= Math.floor(p.x + p.w - 0.001); tx++) {
        if (ty < 0 || tx < 0 || tx >= COLS) return true;
        const k = ty < ROWS ? this.grid[ty][tx] : null;
        if (k && this.props[k].solid && !(k === 'gate' && this.gatesOpen)) return true;
      }
    return false;
  }
  private playerHitsTileAt(x: number, y: number) {
    for (let ty = Math.floor(y); ty <= Math.floor(y + PH - 0.001); ty++)
      for (let tx = Math.floor(x); tx <= Math.floor(x + PW - 0.001); tx++) if (this.tileSolid(tx, ty)) return true;
    return false;
  }
  private crateHitsTile(x: number, y: number) {
    for (let ty = Math.floor(y + 0.001); ty <= Math.floor(y + 0.999); ty++)
      for (let tx = Math.floor(x + 0.001); tx <= Math.floor(x + 0.999); tx++) if (this.tileSolid(tx, ty)) return true;
    return false;
  }
  private boxHit(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number, e = 0) {
    return ax < bx + bw - e && ax + aw > bx + e && ay < by + bh - e && ay + ah > by + e;
  }
  private updateGates() {
    let pressed = false;
    for (let y = 0; y < ROWS && !pressed; y++) for (let x = 0; x < COLS && !pressed; x++) {
      if (this.grid[y][x] !== 'plate') continue;
      if (this.boxHit(this.p.x, this.p.y, this.p.w, this.p.h, x, y + 0.4, 1, 0.6)) pressed = true;
      for (const c of this.crates) if (c.alive && this.boxHit(c.x, c.y, 1, 1, x, y + 0.4, 1, 0.6, 0.02)) pressed = true;
    }
    if (pressed !== this.gatesOpen) { this.gatesOpen = pressed; this.events.push(pressed ? 'gate_open' : 'gate_close'); }
  }

  die(cause: string) { if (this.status !== 'play') return; this.status = 'dead'; this.cause = cause; this.events.push('die'); }

  /* --- one fixed tick --- */
  step(inp: Input) {
    if (this.status !== 'play') return;
    const p = this.p, ph = this.phys;
    this.tick++; this.t += DT * ph.time; this.rt += DT;   // the Judge keeps real time: time laws cannot delay him
    const decs = this.level.decrees || [];
    while (this.dec < decs.length && this.rt >= decs[this.dec].at) { this.dec++; this.setLaws(this.laws); this.events.push('decree'); if (this.status !== 'play') return; }
    const fl = this.level.flood;
    if (fl && this.t >= fl.delay) {
      this.floodY = Math.max(fl.stop ?? 1, ROWS - (this.t - fl.delay) * fl.rate);
      if (this.props.lava.solid) { // a solid sea lifts whatever stands in it; a ceiling above it crushes
        for (let n = 0; n < 30 && this.overlapSolid(); n++) {
          if (this.overlapNonFlood()) { this.die('crush'); return; }
          p.y -= 0.05; if (p.vy > 0) p.vy = 0; p.ground = true;
        }
        if (this.overlapNonFlood()) { this.die('crush'); return; }
        for (const c of this.crates) for (let n = 0; n < 30 && c.alive && this.crateHitsTile(c.x, c.y); n++) c.y -= 0.05;
      }
    }

    this.stepDrones();
    let dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0); if (ph.rev) dir = -dir; if (dir) p.face = dir;
    p.vx += (dir * RUN * ph.speed - p.vx) * Math.min(1, DT * 16);
    const jumpEdge = inp.jump && !this.prevJump; this.prevJump = inp.jump;
    if (jumpEdge) {
      if (ph.swap && this.crates.some(c => c.alive)) this.swap();
      else if (ph.flip === 'jump' && p.ground) { p.gdir *= -1; p.ground = false; p.vy = p.gdir * 2; this.events.push('flip'); }
      else if (p.ground || p.air > 0) { if (!p.ground) p.air--; p.vy = -p.gdir * JUMP * ph.jump; p.ground = false; p.cut = true; this.events.push('jump'); }
    }
    if (!inp.jump && p.cut && p.vy * p.gdir < 0) p.vy *= Math.pow(0.02, DT * 3);
    if (p.vy * p.gdir >= 0) p.cut = false;
    p.vy += GRAV * ph.g * p.gdir * DT; if (p.vy * p.gdir > MAXV) p.vy = MAXV * p.gdir; if (p.vy * p.gdir < -34) p.vy = -34 * p.gdir;

    // horizontal
    const px0 = p.x; p.x += p.vx * DT;
    const y0 = Math.floor(p.y + 0.001), y1 = Math.floor(p.y + p.h - 0.001);
    if (p.vx > 0) { const tx = Math.floor(p.x + p.w); for (let ty = y0; ty <= y1; ty++) if (this.tileSolid(tx, ty)) { p.x = tx - p.w - 1e-4; p.vx = 0; break; } }
    else if (p.vx < 0) { const tx = Math.floor(p.x); for (let ty = y0; ty <= y1; ty++) if (this.tileSolid(tx, ty)) { p.x = tx + 1 + 1e-4; p.vx = 0; break; } }
    if (this.props.crate.solid) for (const c of this.crates) {
      if (!c.alive || !(p.y < c.y + 1 - 0.02 && p.y + p.h > c.y + 0.02)) continue;
      if (p.x + p.w > c.x && p.x < c.x + 1) {
        if (px0 + p.w <= c.x + 0.05) { // pushing right
          const dx = p.x + p.w - c.x;
          if (this.crateCanMove(c, dx)) { c.x += dx; this.events.push('push'); } else { p.x = c.x - p.w - 1e-4; p.vx = 0; }
        } else if (px0 >= c.x + 1 - 0.05) {
          const dx = p.x - (c.x + 1);
          if (this.crateCanMove(c, dx)) { c.x += dx; this.events.push('push'); } else { p.x = c.x + 1 + 1e-4; p.vx = 0; }
        }
      }
    }

    if (this.props.drone.solid) for (const d of this.drones) {
      if (!(p.y < d.y + DH - 0.02 && p.y + p.h > d.y + 0.02)) continue;
      if (p.x + p.w > d.x && p.x < d.x + 1) { if (p.x + p.w / 2 < d.x + 0.5) p.x = d.x - p.w - 1e-4; else p.x = d.x + 1 + 1e-4; p.vx = 0; }
    }
    // vertical
    const py0 = p.y; p.y += p.vy * DT; const wasGround = p.ground; p.ground = false;
    const x0 = Math.floor(p.x + 0.001), x1 = Math.floor(p.x + p.w - 0.001);
    let bounced = false;
    const landOn = (bouncy: boolean, down: boolean) => {
      if ((down && p.gdir > 0) || (!down && p.gdir < 0)) {
        if (bouncy) { const v = Math.abs(p.vy); p.vy = -p.gdir * (inp.jump ? Math.min(24, Math.max(v * 0.95 + 4, 17)) : Math.max(v * 0.75, 12)); bounced = true; p.cut = false; }
        else { p.vy = 0; p.ground = true; }
      } else p.vy = bouncy ? -p.vy : 0;
    };
    if (p.vy > 0) {
      const ty = Math.floor(p.y + p.h);
      for (let tx = x0; tx <= x1; tx++) if (this.tileSolid(tx, ty)) { p.y = ty - p.h - 1e-4; landOn(this.bouncyAt(x0, x1, ty), true); break; }
    } else if (p.vy < 0) {
      const ty = Math.floor(p.y);
      for (let tx = x0; tx <= x1; tx++) if (this.tileSolid(tx, ty)) { p.y = ty + 1 + 1e-4; landOn(this.bouncyAt(x0, x1, ty), false); break; }
    }
    if (this.props.crate.solid) for (const c of this.crates) {
      if (!c.alive || !(p.x < c.x + 1 - 0.02 && p.x + p.w > c.x + 0.02)) continue;
      if (p.vy >= 0 && py0 + p.h <= c.y + 0.05 && p.y + p.h > c.y) { p.y = c.y - p.h - 1e-4; landOn(this.props.crate.bouncy, true); }
      else if (p.vy <= 0 && py0 >= c.y + 1 - 0.05 && p.y < c.y + 1) { p.y = c.y + 1 + 1e-4; landOn(this.props.crate.bouncy, false); }
    }
    if (this.props.drone.solid) for (const d of this.drones) {
      if (!(p.x < d.x + 1 - 0.02 && p.x + p.w > d.x + 0.02)) continue;
      if (p.vy >= 0 && py0 + p.h <= d.y + 0.12 && p.y + p.h > d.y) { p.y = d.y - p.h - 1e-4; landOn(this.props.drone.bouncy, true); }
      else if (p.vy <= 0 && py0 >= d.y + DH - 0.12 && p.y < d.y + DH) { p.y = d.y + DH + 1e-4; landOn(this.props.drone.bouncy, false); }
    }
    if (bounced) this.events.push('bounce');
    if (p.ground && !wasGround) this.events.push('land');
    if (p.ground) p.air = ph.jumps - 1;

    this.stepCrates();
    this.updateGates();

    // goal, hazards, void
    const o = 0.05;
    const ix0 = Math.floor(p.x - o), ix1 = Math.floor(p.x + p.w + o), iy0 = Math.floor(p.y - o), iy1 = Math.floor(p.y + p.h + o);
    for (let ty = iy0; ty <= iy1; ty++) for (let tx = ix0; tx <= ix1; tx++) if (this.kindAt(tx, ty) === 'goal') { this.status = 'won'; this.events.push('win'); return; }
    for (let ty = iy0; ty <= iy1; ty++) for (let tx = ix0; tx <= ix1; tx++) {
      const k = this.kindAt(tx, ty); if (!k || !this.props[k].deadly) continue;
      if (k === 'gate' && this.gatesOpen) continue;
      const inside = tx + 1 > p.x + 0.08 && tx < p.x + p.w - 0.08 && ty + 1 > p.y + 0.08 && ty < p.y + p.h - 0.08;
      if (inside || this.props[k].touch) { this.die(k); return; }
    }
    if (this.props.drone.deadly) for (const d of this.drones) if (this.boxHit(p.x - o, p.y - o, p.w + 2 * o, p.h + 2 * o, d.x + 0.05, d.y - 0.02, 0.9, DH + 0.02)) { this.die('drone'); return; }
    if (this.props.crate.deadly) for (const c of this.crates) if (c.alive && this.boxHit(p.x - o, p.y - o, p.w + 2 * o, p.h + 2 * o, c.x, c.y, 1, 1)) { this.die('crate'); return; }
    if (p.y > ROWS + 1 || p.y < -2) this.die('void');
  }
  private stepDrones() {
    const p = this.p, sp = DRONE_SPEED * this.phys.time * DT;
    for (const d of this.drones) {
      const riding = this.props.drone.solid && Math.abs(p.y + p.h - d.y) < 0.08 && p.x < d.x + 1 - 0.02 && p.x + p.w > d.x + 0.02;
      const nx = d.vert ? d.x : d.x + d.d * sp, ny = d.vert ? d.y + d.d * sp : d.y;
      let hit = false;
      for (let ty = Math.floor(ny + 0.001); ty <= Math.floor(ny + DH - 0.001); ty++)
        for (let tx = Math.floor(nx + 0.001); tx <= Math.floor(nx + 0.999); tx++) if (this.tileSolid(tx, ty) || ty < 0 || ty >= ROWS) hit = true;
      if (hit) { d.d = -d.d; continue; }
      const dx = nx - d.x, dy = ny - d.y; d.x = nx; d.y = ny;
      if (riding && !this.playerHitsTileAt(p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; }
    }
  }
  private bouncyAt(x0: number, x1: number, ty: number) {
    for (let tx = x0; tx <= x1; tx++) { const k = this.kindAt(tx, ty); if (k && this.props[k].bouncy) return true; }
    return false;
  }
  private crateCanMove(c: Crate, dx: number) {
    if (this.crateHitsTile(c.x + dx, c.y)) return false;
    for (const o of this.crates) if (o !== c && o.alive && this.boxHit(c.x + dx, c.y, 1, 1, o.x, o.y, 1, 1, 0.02)) return false;
    return true;
  }
  private stepCrates() {
    const p = this.p, dirG = (this.crateUp ? -1 : 1) * (this.phys.flip === 'always' ? -1 : 1);
    for (const c of this.crates) {
      if (!c.alive) continue;
      c.vy += GRAV * this.phys.g * dirG * DT; c.vy = Math.max(-MAXV, Math.min(MAXV, c.vy));
      const ny = c.y + c.vy * DT;
      const riding = this.props.crate.solid && ny < c.y && Math.abs(p.y + p.h - c.y) < 0.08 && p.x < c.x + 1 - 0.02 && p.x + p.w > c.x + 0.02;
      const blockedAt = (y: number) => {
        if (this.crateHitsTile(c.x, y)) return true;
        for (const o of this.crates) if (o !== c && o.alive && this.boxHit(c.x, y, 1, 1, o.x, o.y, 1, 1, 0.02)) return true;
        if (riding) return this.playerHitsTileAt(p.x, y - p.h - 1e-4);
        return this.props.crate.solid && this.boxHit(c.x, y, 1, 1, p.x, p.y, p.w, p.h, 0.02) && !this.boxHit(c.x, c.y, 1, 1, p.x, p.y, p.w, p.h, 0.02);
      };
      const cy0 = c.y;
      if (!blockedAt(ny)) c.y = ny;
      else {
        const s = Math.sign(ny - c.y); let y = c.y;
        while (Math.abs(ny - y) > 0.02 && !blockedAt(y + s * 0.02)) y += s * 0.02;
        const r = Math.round(y); if (Math.abs(y - r) < 0.03 && !blockedAt(r)) y = r;
        c.y = y; c.vy = 0;
      }
      if (riding && c.y < cy0) { p.y = c.y - p.h - 1e-4; if (p.vy > 0) p.vy = 0; p.ground = true; }
      if (c.y > ROWS + 2 || c.y < -3) c.alive = false;
    }
  }
  private swap() {
    const p = this.p; let best: Crate | null = null, bd = 1e9;
    for (const c of this.crates) if (c.alive) { const d = Math.hypot(c.x + 0.5 - (p.x + p.w / 2), c.y + 0.5 - (p.y + p.h / 2)); if (d < bd) { bd = d; best = c; } }
    if (!best) return;
    const px = p.x, py = p.y;
    p.x = best.x + (1 - p.w) / 2; p.y = best.y + (1 - p.h) - 0.001; p.vy = 0; p.vx = 0;
    best.x = px - (1 - p.w) / 2; best.y = py - (1 - p.h) + 0.001; best.vy = 0;
    if (this.crateHitsTile(best.x, best.y)) { best.x = Math.round(best.x); best.y = Math.round(best.y); }
    this.events.push('swap');
  }

  snapshot(): Snapshot {
    return { p: { ...this.p }, crates: this.crates.map(c => ({ ...c })), drones: this.drones.map(d => ({ ...d })), t: this.t, rt: this.rt, tick: this.tick, dec: this.dec, floodY: this.floodY, prevJump: this.prevJump, status: this.status, nLaws: this.laws.length };
  }
  restore(s: Snapshot, allLaws: Rule[]) {
    this.dec = s.dec; this.crates = s.crates.map(c => ({ ...c })); this.drones = s.drones.map(d => ({ ...d }));
    this.laws = allLaws.slice(0, s.nLaws); this.compile(); this.buildGrid();
    Object.assign(this.p, s.p); this.t = s.t; this.rt = s.rt; this.tick = s.tick; this.floodY = s.floodY; this.prevJump = s.prevJump; this.status = s.status; this.updateGates();
  }
}
