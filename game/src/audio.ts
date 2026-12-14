// Synthesised sound: no audio files. Each law in force adds a voice to the music.
import { save } from './state';

let ac: AudioContext | null = null, master: GainNode | null = null, musicBus: GainNode | null = null;
const voices: { o: OscillatorNode; g: GainNode }[] = [];
let musicOn = false, root = 110, arpTimer: any = null, layers = 0;

export function unlockAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return;
  ac = new C();
  const lp = ac!.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.connect(ac!.destination);   // takes the edge off every sound
  master = ac!.createGain(); master.gain.value = 0.45; master.connect(lp);
  musicBus = ac!.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
}
function env(freq: number, dur: number, type: OscillatorType, vol: number, slide = 0, delay = 0) {
  if (!ac || !master || !save.settings.sfx) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur: number, vol: number, lp = 1200) {
  if (!ac || !master || !save.settings.sfx) return;
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = 'lowpass'; f.frequency.value = lp; g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start();
}
export function sfx(name: string) {
  switch (name) {
    case 'rewind': env(1100,.38,'sine',.10,.2); env(730,.26,'triangle',.05,.25);break;
    case 'jump': env(392, 0.12, 'triangle', 0.05, 1.5); break;
    case 'land': noise(0.05, 0.06, 400); break;
    case 'bounce': env(220, 0.25, 'sine', 0.12, 3); break;
    case 'flip': env(660, 0.22, 'sine', 0.05, 0.5); break;
    case 'swap': env(900, 0.12, 'triangle', 0.08, 0.4); env(300, 0.12, 'triangle', 0.08, 2.5, 0.06); break;
    case 'push': noise(0.04, 0.03, 300); break;
    case 'die': noise(0.25, 0.18, 600); env(220, 0.35, 'triangle', 0.08, 0.4); break;
    case 'win': [523, 659, 784, 1047].forEach((f, i) => env(f, 0.35, 'triangle', 0.09, 1, i * 0.09)); break;
    case 'enact': noise(0.1, 0.2, 200); env(98, 0.45, 'sine', 0.18, 0.7); [392, 494, 587].forEach((f, i) => env(f, 0.9, 'triangle', 0.04, 1, 0.05 + i * 0.02)); break;
    case 'repeal': env(440, 0.25, 'triangle', 0.06, 0.5); break;
    case 'decree': env(110, 1.0, 'sine', 0.2, 0.92); env(165, 0.9, 'sine', 0.06, 0.95); break;
    case 'gate_open': env(660, 0.15, 'triangle', 0.06, 1.3); break;
    case 'gate_close': env(440, 0.15, 'triangle', 0.06, 0.7); break;
    case 'error': env(196, 0.18, 'triangle', 0.05, 0.85); break;
    case 'click': env(880, 0.04, 'triangle', 0.04); break;
  }
}
const SCALES = [[0, 3, 7, 10], [0, 2, 7, 9], [0, 3, 5, 7], [0, 4, 7, 11], [0, 2, 5, 7], [0, 3, 7, 8], [0, 1, 5, 7], [0, 5, 7, 10]];
export function startMusic(world: number) {
  if (!ac || !musicBus) return;
  stopMusic(); musicOn = true; root = [220, 196, 174.6, 246.9, 185, 207.7, 146.8, 130.8][(world - 1) % 8];
  musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.linearRampToValueAtTime(save.settings.music ? 0.35 : 0, ac.currentTime + 1.5);
  const sc = SCALES[(world - 1) % 8]; let i = 0;
  // a slow, soft music-box melody: no held tones, so nothing hums or beats against itself
  arpTimer = setInterval(() => {
    if (!ac || !musicBus || !save.settings.music) return;
    i++;
    if (i % 4 === 3 && layers < 2) return;                       // rests until laws add layers
    const n = sc[(i * 3) % sc.length] + 12 * (Math.floor(i / 8) % 2);
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = root * Math.pow(2, n / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 + layers * 0.008, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 1.2);
    if (layers >= 1 && i % 8 === 0) { const b = ac.createOscillator(), bg = ac.createGain(); b.type = 'sine'; b.frequency.value = root / 2; bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(0.06, t + 0.05); bg.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); b.connect(bg); bg.connect(musicBus); b.start(t); b.stop(t + 1.7); }
  }, 520);
}
export function setLayers(n: number) { layers = n; }
export function stopMusic() {
  musicOn = false; clearInterval(arpTimer);
  for (const v of voices.splice(0)) { try { v.o.stop(); } catch { /* stopped */ } }
}
export function applyMusicSetting() { if (ac && musicBus) musicBus.gain.linearRampToValueAtTime(save.settings.music && musicOn ? 0.35 : 0, ac.currentTime + 0.3); }
