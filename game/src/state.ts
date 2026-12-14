// Player progress, settings and the Codex. Saved through the native bridge (or localStorage on the web).
import { loadRaw, saveRaw } from './bridge';
import { ALL_LEVELS, WORLDS } from './levels';

export interface Save {
  v: 1;
  best: Record<string, number>;            // level id -> stars
  sols: Record<string, string[]>;          // level id -> rule-set signatures found
  hints: Record<string, number>;           // level id -> hints revealed
  codex: Record<string, { code: string; decree: string; first: string; at: string }>;
  settings: { sfx: boolean; music: boolean; haptics: boolean; reduced: boolean; bigControls: boolean; leftHanded:boolean; highPad:boolean; diagnostics:boolean; language:string };
  full: boolean;                           // bought the Full Constitution
  daily: { last: string; streak: number; results: Record<string, { laws: number; words: number; ms: number }> };
  stats: { laws: number; deaths: number; solves: number };
  medals: Record<string,boolean>;
  drafts: string[];
  proofs: string[];
  times:Record<string,number>;
  suit: number; prism:boolean; errors:Record<string,number>;
  onboarded: boolean;
}
const fresh = (): Save => ({
  v: 1, times:{},medals: {}, drafts: [], proofs: [], suit: 0, prism:false, errors:{}, best: {}, sols: {}, hints: {}, codex: {},
  settings: { sfx: true, music: true, haptics: true, reduced: false, bigControls: false, leftHanded:false, highPad:false, diagnostics:false, language:"en" },
  full: false, daily: { last: '', streak: 0, results: {} }, stats: { laws: 0, deaths: 0, solves: 0 }, onboarded: false
});

export const save: Save = (() => {
  try { const raw = loadRaw(); if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) return { ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings }, daily: { ...fresh().daily, ...s.daily }, stats: { ...fresh().stats, ...s.stats } }; } } catch { /* corrupt save: start over */ }
  return fresh();
})();
let timer: any = null;
export function persist(now = false) {
  clearTimeout(timer);
  const run = () => saveRaw(JSON.stringify(save));
  if (now) run(); else timer = setTimeout(run, 250);
}
export function resetProgress() { const f = fresh(); const {full,prism,drafts,proofs} = save; Object.assign(save, f, { full,prism,drafts,proofs, onboarded: true }); persist(true); }

export const FREE_WORLDS = 2;
export const worldOpenByPurchase = (n: number) => n <= FREE_WORLDS || save.full;
export const solvedIn = (n: number) => WORLDS[n - 1].levels.filter(l => save.best[l.id]).length;
export const NEED_TO_OPEN = 8;
/** a world opens when 8 levels of the previous world are solved (and it is paid for, past World 1) */
export function worldUnlocked(n: number) { return n === 1 || solvedIn(n - 1) >= NEED_TO_OPEN; }
export function levelUnlocked(id: string) {
  const lv = ALL_LEVELS.find(l => l.id === id)!; if (!worldUnlocked(lv.world)) return false;
  if (lv.index <= 3) return true;           // first three of each world are always open
  const prev = WORLDS[lv.world - 1].levels[lv.index - 2];
  return !!save.best[prev.id] || !!save.best[WORLDS[lv.world - 1].levels[lv.index - 3].id];
}
export const totalStars = () => Object.values(save.best).reduce((a, b) => a + b, 0);
export function nextLevelId(): string {
  for (const l of ALL_LEVELS) if (!save.best[l.id] && levelUnlocked(l.id) && worldOpenByPurchase(l.world)) return l.id;
  return ALL_LEVELS[0].id;
}
export function title(): string {
  const s = totalStars(), c = Object.keys(save.codex).length;
  const medals=Object.keys(save.medals);
  if (s>=288&&medals.length>=104) return 'Axiom';
  if (medals.filter(id=>id.startsWith('boss-')).length===8) return 'High Judge';
  if (Object.keys(save.best).length===96) return 'Reality Breaker';
  if (s >= 160) return 'Architect';
  if (s >= 90) return 'Judge';
  if (Object.values(save.sols).reduce((n,v)=>n+Math.max(0,v.length-1),0)>=30)return 'Scientist';
  if (s >= 30||c>=20) return 'Legislator';
  if (Object.keys(save.best).length>=5)return 'Apprentice';
  return 'Citizen';
}
export function today(): string { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
