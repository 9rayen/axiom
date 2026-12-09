// Law compiler: offline parser first, then a shared cache, then Groq through the Supabase function.
import { Rule, validate, decree } from './engine/core';
import { parseLocal } from './engine/parser';
import { config } from './bridge';

export type Compiled = { rule: Rule; decree: string; src: 'offline' | 'ai' | 'cache' } | { error: string; why?: string };
const cache = new Map<string, { rule: Rule; decree: string }>();
try { const c = JSON.parse(localStorage.getItem('axiom-law-cache') || '{}'); for (const k of Object.keys(c)) cache.set(k, c[k]); } catch { /* none */ }
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9À-ɏ؀-ۿ ]/g, ' ').replace(/\s+/g, ' ').trim();
function remember(k: string, v: { rule: Rule; decree: string }) {
  cache.set(k, v);
  try { const o: any = {}; let n = 0; for (const [a, b] of [...cache.entries()].reverse()) { if (n++ > 400) break; o[a] = b; } localStorage.setItem('axiom-law-cache', JSON.stringify(o)); } catch { /* full */ }
}

export async function compileLaw(text: string): Promise<Compiled> {
  const t = text.trim();
  if (t.length < 3) return { error: 'empty' };
  if (t.length > 140) return { error: 'long' };
  const loc = parseLocal(t);
  if (loc && 'rule' in loc) return { rule: loc.rule, decree: decree(loc.rule), src: 'offline' };
  if (loc && 'error' in loc) return { error: loc.error };
  const k = norm(t);
  const hit = cache.get(k); if (hit) { const r = validate(hit.rule); if (r) return { rule: r, decree: hit.decree || decree(r), src: 'cache' }; }
  if (!config.compileUrl) return { error: /\b(and|also|then)\b/i.test(t) ? 'one_effect' : 'unknown' };
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000);
    const res = await fetch(config.compileUrl, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', ...(config.anonKey ? { Authorization: 'Bearer ' + config.anonKey, apikey: config.anonKey } : {}) },
      body: JSON.stringify({ text: t })
    });
    clearTimeout(to);
    if (res.status === 429) return { error: 'busy' };
    if (!res.ok) return { error: 'unknown' };
    const v = await res.json();
    if (v && v.rule) {
      const r = validate(v.rule);
      if (r) { const d = typeof v.decree === 'string' && v.decree.length < 90 ? v.decree : decree(r); remember(k, { rule: r, decree: d }); return { rule: r, decree: d, src: 'ai' }; }
    }
    if (v && v.error) return { error: String(v.error), why: typeof v.why === 'string' ? v.why.slice(0, 140) : '' };
    return { error: 'unknown' };
  } catch {
    return { error: 'offline' };
  }
}

export const ERRORS: Record<string, string> = {
  empty: 'Write a law first.',
  long: 'Laws must be short. One sentence, one effect.',
  one_effect: 'One law, one effect. Split it into separate laws.',
  cheat: 'The universe does not accept laws that simply declare victory.',
  busy: 'The compiler is busy. Try again in a moment.',
  offline: 'You are offline, and the offline parser could not read that. Try a simpler phrasing.',
  unknown: 'The universe could not read that law.'
};
