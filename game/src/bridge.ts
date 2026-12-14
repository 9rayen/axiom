// Talks to the native shell (Expo) when running inside the app; falls back to the browser otherwise.

export interface Config {
  prices?:Record<string,string>; onlineUrl?:string; compileUrl: string; anonKey: string; platform: 'ios' | 'android' | 'web'; version: string;
  priceLabel: string; devUnlock: boolean;
}
declare global {
  interface Window {
    ReactNativeWebView?: { postMessage(s: string): void };
    AXIOM_BOOT?: { save?: string; config?: Partial<Config> };
    __axiomNative?: (msg: any) => void;
    webkitSpeechRecognition?: any; SpeechRecognition?: any;
  }
}

const boot = window.AXIOM_BOOT || {};
export const config: Config = {
  compileUrl: '', anonKey: '', platform: 'web', version: '2.0.0', priceLabel: '$3.99', devUnlock: false,
  ...(boot.config || {})
};
export const native = !!window.ReactNativeWebView;
const pending = new Map<number, (v: any) => void>();
const listeners = new Map<string, ((m: any) => void)[]>();
let seq = 0;

window.__axiomNative = (msg: any) => {
  if (msg && typeof msg.id === 'number' && pending.has(msg.id)) { pending.get(msg.id)!(msg); pending.delete(msg.id); return; }
  if (msg && msg.type) (listeners.get(msg.type) || []).forEach(f => f(msg));
};
export function on(type: string, f: (m: any) => void) { listeners.set(type, [...(listeners.get(type) || []), f]); }
export function send(type: string, data: any = {}) { if (native) window.ReactNativeWebView!.postMessage(JSON.stringify({ type, ...data })); }
export function request<T = any>(type: string, data: any = {}, timeout = 60000): Promise<T> {
  if (!native) return Promise.resolve({ ok: false, error: 'web' } as any);
  return new Promise(res => {
    const id = ++seq; pending.set(id, res);
    send(type, { id, ...data });
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); res({ ok: false, error: 'timeout' } as any); } }, timeout);
  });
}

/* storage */
export function loadRaw(): string | null {
  if (boot.save) return boot.save;
  try { return localStorage.getItem('axiom-save'); } catch { return null; }
}
export function saveRaw(s: string) {
  if (native) send('save', { data: s });
  try { localStorage.setItem('axiom-save', s); } catch { /* private mode */ }
}

/* haptics */
export function haptic(kind: 'light' | 'medium' | 'heavy' | 'success' | 'error') {
  if (native) send('haptic', { kind });
  else if (navigator.vibrate) { try { navigator.vibrate(kind === 'heavy' || kind === 'error' ? 30 : 10); } catch { /* ignore */ } }
}

/* sharing */
export async function share(text: string): Promise<boolean> {
  if (native) { const r = await request('share', { text }); return !!r.ok; }
  try { if ((navigator as any).share) { await (navigator as any).share({ text }); return true; } } catch { /* cancelled */ }
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

/* purchases */
export async function purchase(product='axiom_full_constitution'): Promise<{ ok: boolean; full?: boolean; prism?:boolean; error?: string }> {
  if (native) return request('purchase', { product }, 180000);
  return { ok: false, error: 'web' };
}
export async function restorePurchases(): Promise<{ ok: boolean; full?: boolean; prism?:boolean; error?: string }> {
  if (native) return request('restore', {}, 60000);
  return { ok: false, error: 'web' };
}

/* speech: native recognizer in the app, Web Speech API in a browser */
export interface Speech { start(onText: (t: string, final: boolean) => void, onEnd: () => void): void; stop(): void; available: boolean }
export const speech: Speech = (() => {
  if (native) {
    let cb: ((t: string, f: boolean) => void) | null = null, end: (() => void) | null = null;
    on('speech', m => { if (m.event === 'result' && cb) cb(m.text || '', !!m.final); if (m.event === 'end' && end) end(); });
    return { available: true, start(a, b) { cb = a; end = b; send('speech', { action: 'start' }); }, stop() { send('speech', { action: 'stop' }); } };
  }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return { available: false, start() { /* none */ }, stop() { /* none */ } };
  let rec: any = null;
  return {
    available: true,
    start(onText, onEnd) {
      rec = new R(); rec.interimResults = true; rec.lang = navigator.language || 'en-US';
      rec.onresult = (e: any) => { let t = ''; for (const r of e.results) t += r[0].transcript; onText(t, e.results[e.results.length - 1].isFinal); };
      rec.onend = onEnd; rec.onerror = onEnd; try { rec.start(); } catch { onEnd(); }
    },
    stop() { try { rec && rec.stop(); } catch { /* ignore */ } }
  };
})();
