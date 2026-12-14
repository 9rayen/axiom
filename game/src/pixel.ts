// Pixel-art renderer. The world is drawn at 16 px per tile into a 384x224 buffer, then scaled up without smoothing.
import { Sim, Kind, Color, COLS, ROWS, BASE } from './engine/core';

export const PX = 16, BW = COLS * PX, BH = ROWS * PX;

/* ---------- palette ---------- */
type Pal = { k: string; d: string; m: string; l: string; h: string };
export const PAL: Record<Color, Pal> = {
  gray: { k: '#22262f', d: '#3a4152', m: '#5d6779', l: '#8790a3', h: '#b4bccb' },
  blue: { k: '#121f4d', d: '#23439a', m: '#3b6fe0', l: '#79a7ff', h: '#c9dcff' },
  red: { k: '#4a0d06', d: '#a4260f', m: '#e8471f', l: '#ff9a3c', h: '#ffd36b' },
  orange: { k: '#5a1b04', d: '#c2410c', m: '#ff8a1f', l: '#ffd23f', h: '#fff3b0' },
  silver: { k: '#2c313b', d: '#7d8798', m: '#c7cfdb', l: '#e8edf3', h: '#ffffff' },
  white: { k: '#2d5866', d: '#7cc4dc', m: '#bfeaf7', l: '#e2f7fd', h: '#ffffff' },
  gold: { k: '#5c3a05', d: '#c98a12', m: '#ffcc33', l: '#ffe58a', h: '#fff8d6' },
  green: { k: '#0e3317', d: '#23803a', m: '#3fb85a', l: '#8fe08e', h: '#d4f7c9' },
  purple: { k: '#1f1236', d: '#4b2c7a', m: '#8e5bd8', l: '#b994ff', h: '#e6d9ff' },
  brown: { k: '#2e170a', d: '#6e3f1f', m: '#a8693a', l: '#c98a52', h: '#e8b77f' }
};
const BG: { top: string; bot: string; far: string; near: string }[] = [
  { top: '#1d2433', bot: '#121722', far: '#2a3245', near: '#232a3a' },   // lab
  { top: '#141c33', bot: '#0b1020', far: '#1f2b52', near: '#18213f' },   // caves
  { top: '#3a1612', bot: '#160807', far: '#521d14', near: '#2c0f0b' },   // volcano
  { top: '#14183a', bot: '#0a0c1e', far: '#232a5c', near: '#1a1f45' },   // observatory
  { top: '#2b2233', bot: '#15111b', far: '#3d3148', near: '#2a2233' },   // clock tower
  { top: '#262a22', bot: '#121410', far: '#363b30', near: '#262a21' },   // factory
  { top: '#2e1a1d', bot: '#150b0d', far: '#432529', near: '#2b171a' },   // courtroom
  { top: '#08070d', bot: '#020204', far: '#141222', near: '#0d0c18' }    // void
];

/* ---------- tiny drawing helpers ---------- */
type C2 = CanvasRenderingContext2D;
const r = (c: C2, col: string, x: number, y: number, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const hash = (x: number, y: number, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function canvas(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; return [c, x] as const; }

/* ---------- static tile textures, cached by kind + colour + variant ---------- */
const cache = new Map<string, HTMLCanvasElement>();
function tex(kind: Kind, color: Color, v: number, edgeTop: boolean): HTMLCanvasElement {
  const key = kind + color + v + (edgeTop ? 't' : '');
  let c = cache.get(key); if (c) return c;
  const [cv, x] = canvas(PX, PX); const p = PAL[color];
  switch (kind) {
    case 'stone': {
      r(x, p.d, 0, 0, 16, 16);
      const off = v % 2 ? 4 : 0;
      for (const [by, bh] of [[0, 8], [8, 8]] as const) {
        const shift = (by ? 8 : 0) + off;
        for (let bx = -16; bx < 16; bx += 8) {
          const x0 = bx + shift; r(x, p.m, x0 + 1, by + 1, 6, bh - 2); r(x, p.l, x0 + 1, by + 1, 6, 1); r(x, p.k, x0 + 1, by + bh - 1, 7, 1);
        }
      }
      for (let i = 0; i < 4; i++) { const px = Math.floor(hash(v, i) * 14) + 1, py = Math.floor(hash(i, v, 3) * 14) + 1; r(x, p.d, px, py); }
      if (edgeTop) { r(x, p.h, 0, 0, 16, 1); r(x, p.l, 0, 1, 16, 1); }
      break;
    }
    case 'crystal':
      r(x, p.k, 0, 0, 16, 16); r(x, p.d, 1, 1, 14, 14);
      for (let i = 0; i < 14; i++) r(x, p.m, 1 + i, 1, 14 - i, 1 + 0), r(x, p.m, 1 + i, 1 + i, 14 - i, 1);
      r(x, p.l, 2, 2, 5, 1); r(x, p.l, 2, 3, 1, 4); r(x, p.h, 3, 3); r(x, p.h, 11 - v % 3, 9 + v % 4);
      break;
    case 'ice':
      r(x, p.d, 0, 0, 16, 16); r(x, p.m, 1, 1, 14, 14);
      for (let i = 0; i < 6; i++) r(x, p.l, 3 + i, 12 - i * 2 + (v % 2), 1, 2);
      r(x, p.h, 10, 3); r(x, p.h, 11, 4); r(x, p.l, 12, 5);
      break;
    case 'wood':
      r(x, p.d, 0, 0, 16, 16);
      for (let row = 0; row < 4; row++) { r(x, p.m, 0, row * 4, 16, 3); r(x, p.l, 0, row * 4, 16, 1); const s = Math.floor(hash(v, row) * 12) + 2; r(x, p.d, s, row * 4 + 1, 1, 2); }
      r(x, p.k, 2 + v % 3, 1); r(x, p.k, 12 - v % 2, 9);
      break;
    case 'crate':
      r(x, p.k, 1, 1, 14, 14); r(x, p.m, 2, 2, 12, 12); r(x, p.l, 2, 2, 12, 1);
      r(x, p.d, 2, 6, 12, 1); r(x, p.d, 2, 10, 12, 1);
      for (let i = 0; i < 10; i++) { r(x, p.d, 3 + i, 3 + i); r(x, p.d, 12 - i, 3 + i); }
      r(x, p.h, 3, 3); r(x, p.h, 12, 3); r(x, p.h, 3, 12); r(x, p.h, 12, 12);
      break;
    case 'spikes': {
      const up = v === 0;
      for (let i = 0; i < 4; i++) for (let row = 0; row < 7; row++) {
        const w = Math.max(1, 4 - Math.floor(row / 2)), y = up ? 15 - row * 2 : row * 2, x0 = i * 4 + (4 - w) / 2;
        r(x, row < 2 ? p.d : p.m, Math.floor(x0), y, w, 2); if (w > 1) r(x, p.h, Math.floor(x0), y, 1, 2);
      }
      break;
    }
    case 'plate': break;
    default: break;
  }
  cache.set(key, cv); return cv;
}

/* ---------- the player sprite ---------- */
const PLAYER = [ // 12 x 15, legend: w white, s shade, v visor, b boot, o outline
  '...oooooo...',
  '..owwwwwwo..',
  '.owwwwwwwwo.',
  '.owwwvvvvvo.',
  '.owwwvvvvvo.',
  '.owwwwwwwwo.',
  '..owwwwwwo..',
  '.oswwwwwwso.',
  'oswwwwwwwwso',
  'oswwwwwwwwso',
  '.oswwwwwwso.',
  '..owwwwwwo..',
  '..owso.owso.',
  '..obbo.obbo.',
  '..oooo.oooo.'
];
const RUN2 = ['..owwwwwwo..', '.owso..owso.', '.obbo...obbo', '.oooo...oooo'];
const PCOL: Record<string, string> = { o: '#1a1424', w: '#f4f1ea', s: '#c3c8d4', v: '#ff6b4a', b: '#59607a' };
export const style = { suit:0, still:false };
const inks=['#ff805f','#62f6ea','#ffcc55','#db90ff','#89f782','#ff9ae5'];
const glow=['#74caff','#74ffed','#ff824a','#c3a3ff','#ffc761','#89f782','#ff5b78','#f6cbff'];
// Pixel orbits are drawn in game coordinates, independent of device scale.
function orbit(c:C2,x:number,y:number,radius:number,t:number,color:string) {
  c.save();c.translate(x,y);
  const light=c.createRadialGradient(0,0,radius*.7,0,0,radius*2.2);
  light.addColorStop(0,color+'66');light.addColorStop(1,color+'00');
  c.fillStyle=light;c.fillRect(-radius*3,-radius*3,radius*6,radius*6);
  for(let k=-radius;k<=radius;k++){
    const h=Math.floor(Math.sqrt(radius*radius-k*k));
    r(c,k<0?'#473b87':'#372f72',-h,k,2*h,1);
    r(c,k<-radius*.55?'#fdad89':k<-radius*.2?'#d97696':'#8154a2',-h,k,Math.floor(h*(1.22-k/radius*.72)),1);
    if((k+radius)%7===0)r(c,'#351d554a',-h,k,2*h,2);
  }
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180,xx=Math.sin(a)*radius*1.78,yy=Math.cos(a)*radius*.36-xx*.34;
    if(Math.cos(a)>0||xx*xx+yy*yy>radius*radius)r(c,i%6?'#f2b08c':'#ffdfac',Math.round(xx),Math.round(yy),2,2);
  }
  r(c,'#fff2d6',Math.round(Math.sin(t*.5)*radius*1.9),Math.round(Math.cos(t*.5)*radius*1.2),3,3);
  c.restore();
}
function atmosphere(c:C2,sim:Sim,t:number,w:number) {
  c.save();
  const color=glow[w-1], p=sim.p;
  const x=(p.x+.35)*PX, y=(p.y+.45)*PX;
  const light=c.createRadialGradient(x,y,0,x,y,90);
  light.addColorStop(0,color+'42');light.addColorStop(1,color+'00');
  c.fillStyle=light;c.fillRect(0,0,BW,BH);
  for(let i=0;i<52;i++){
    const depth=1+i%3;
    const dx=Math.floor((i*97+BW-p.x*depth*.8+Math.sin(i+t)*4)%BW);
    const dy=Math.floor(((i*47+t*(w===3?-1:p.gdir)*depth*5)%BH+BH)%BH);
    c.globalAlpha=.31+.24*Math.sin(t*2+i);
    r(c,color,dx,dy,depth===3?2:1,1);
  }
  c.globalAlpha=1;
  if(w===4||w===8)orbit(c,sim.level.id==='demo'?181:275,sim.level.id==='demo'?115:72,sim.level.id==='demo'?34:22,t,color);
  if(w===1||w===6)for(let i=0;i<6;i++){
    const x=29+i*62;const n=Math.floor((t*23+i*41)%114);
    r(c,color+'33',x,26,1,114);r(c,color+'95',x,26+n,1,6);
    r(c,color+'44',x-5,26,11,2);
  }
  if(w===5)for(let i=0;i<5;i++){
    const a=t*(i%2?-1:1)+i;c.strokeStyle='#d3b26d99';c.beginPath();c.moveTo(50+i*90,70+i%2*40);
    c.lineTo(50+i*90+Math.sin(a)*21,70+i%2*40+Math.cos(a)*21);c.stroke();
  }
  if(w===2||w===3)for(let i=0;i<7;i++){
    const x=18+i*55,y=35+(i*59)%120;c.fillStyle=color+'24';
    c.fillRect(x,y,3,160);r(c,color+'88',x,y+Math.floor((t*40+i*16)%105),2,8);
  }
  if(w===7)for(let i=0;i<4;i++)r(c,'#e43e4f44',68+i*78,40+Math.floor(Math.sin(t*2+i)*4),10,72);
  if(sim.level.index===13){
    c.translate(192,48+Math.round(3*Math.sin(t*2)));
    const pulse=10+Math.sin(3*t)*3;
    c.strokeStyle=color;c.globalAlpha=.55;
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);
      c.strokeRect(-2,21,4,pulse+w);
    }
    c.globalAlpha=1;c.rotate(t*.22);
    c.strokeRect(-19,-19,38,38);c.rotate(-t*.22);
    r(c,'#090c20',-16,-10,32,20);r(c,color,-13,-6,26,12);
    r(c,'#11152e',Math.round((x-192)/30)-3,-6,6,12);
    r(c,'white',-4,-4,3,3);
  }
  c.restore();
}
function drawPlayer(c: C2, px: number, py: number, face: number, flip: boolean, frame: 'idle' | 'run' | 'air', t: number) {
  const rows = frame === 'run' && Math.floor(t * 10) % 2 ? [...PLAYER.slice(0, 11), ...RUN2] : PLAYER;
  const bob = frame === 'idle' && Math.floor(t * 2) % 2 ? 1 : 0;
  for (let y = 0; y < rows.length; y++) for (let x = 0; x < 12; x++) {
    const ch = rows[y][x]; if (ch === '.') continue;
    const sx = face > 0 ? x : 11 - x, sy = flip ? rows.length - 1 - y : y;
    if (frame === 'air' && y >= 12 && !flip) continue;
    const paint=ch==='v'?(t%4.1<.12&&y===3?PCOL.w:inks[style.suit]):ch==='w'&&style.suit&&y>6?inks[style.suit]:PCOL[ch];
    r(c, paint, px + sx, py + sy + (y < 7 ? bob : 0));
  }
  if (frame === 'air') { const fy = flip ? 0 : 12; r(c, PCOL.o, px + 2, py + fy, 8, 1); r(c, PCOL.b, px + 3, py + fy + (flip ? 1 : 0), 6, 1); }
}

/* ---------- backgrounds ---------- */
const bgCache = new Map<number, HTMLCanvasElement>();
export function background(world: number): HTMLCanvasElement {
  let c = bgCache.get(world); if (c) return c;
  const [cv, x] = canvas(BW, BH); const b = BG[(world - 1) % 8];
  // dithered vertical gradient
  for (let y = 0; y < BH; y++) for (let xx = 0; xx < BW; xx += 2) {
    const t = y / BH, d = ((xx >> 1) + y) % 2 ? 0.08 : -0.08;
    r(x, t + d > 0.5 ? b.bot : b.top, xx + (y % 2), y, 2, 1);
  }
  const far = (f: (i: number) => void, n: number) => { for (let i = 0; i < n; i++) f(i); };
  switch (world) {
    case 1: far(i => { const px = i * 48 + 8; r(x, b.far, px, 20, 24, 120); r(x, b.near, px + 2, 22, 20, 30); r(x, b.near, px + 2, 58, 20, 30); r(x, '#3b4a63', px + 4, 26, 3, 2); }, 8); r(x, b.far, 0, 150, BW, 4); break;
    case 2: far(i => { const px = Math.floor(hash(i, 2) * BW), h = 20 + Math.floor(hash(i, 3) * 50); for (let k = 0; k < h; k++) r(x, b.far, px - Math.floor((h - k) / 6), k, 1 + Math.floor((h - k) / 3), 1); }, 26);
      far(i => r(x, '#4a6fd6', Math.floor(hash(i, 9) * BW), 30 + Math.floor(hash(i, 8) * 150)), 40); break;
    case 3: for (let k = 0; k < 110; k++) { r(x, b.far, 60 - k, 114 + k, 2 * k + 40, 1); r(x, b.far, 260 - k / 2, 150 + k, k + 60, 1); }
      r(x, '#ff6a2a', 96, 112, 8, 3); far(i => r(x, '#ff9a3c', 80 + Math.floor(hash(i, 1) * 50), 60 + Math.floor(hash(i, 4) * 50)), 18); break;
    case 4: far(i => r(x, hash(i, 5) > 0.8 ? '#ffffff' : '#7d88c9', Math.floor(hash(i, 6) * BW), Math.floor(hash(i, 7) * 160)), 90);
      for (let k = 0; k < 40; k++) r(x, b.far, 280 - Math.floor(Math.sqrt(1600 - k * k)), 150 - k, Math.floor(Math.sqrt(1600 - k * k)) * 2, 1); break;
    case 5: far(i => { const cx = 50 + i * 90, cy = 70 + (i % 2) * 40, rr = 26; for (let a = 0; a < 6.28; a += 0.04) r(x, b.far, cx + Math.round(Math.cos(a) * rr), cy + Math.round(Math.sin(a) * rr), 3, 3); for (let k = 0; k < 8; k++) { const a = k * 0.785; r(x, b.far, cx + Math.round(Math.cos(a) * (rr + 5)) - 2, cy + Math.round(Math.sin(a) * (rr + 5)) - 2, 5, 5); } }, 5); break;
    case 6: far(i => { const px = 20 + i * 70; r(x, b.far, px, 40 + (i % 3) * 20, 16, 200); r(x, b.near, px - 4, 40 + (i % 3) * 20, 24, 6); }, 6); r(x, b.far, 0, 60, BW, 6); r(x, b.far, 0, 100, BW, 4); break;
    case 7: far(i => { const px = 16 + i * 60; r(x, b.far, px, 30, 22, 190); r(x, b.near, px - 4, 26, 30, 6); r(x, b.near, px - 4, 190, 30, 6); for (let k = 0; k < 4; k++) r(x, b.near, px + 3 + k * 5, 36, 2, 150); }, 7); break;
    case 8: far(i => { const v = hash(i, 11); r(x, v > 0.9 ? '#ffffff' : v > 0.6 ? '#6b6890' : '#34314f', Math.floor(hash(i, 12) * BW), Math.floor(hash(i, 13) * BH)); }, 160); break;
  }
  bgCache.set(world, cv); return cv;
}

/* ---------- effects ---------- */
export interface Particle { x: number; y: number; vx: number; vy: number; l: number; c: string }
export interface FX { parts: Particle[]; shake: number; ripple: number; rx: number; ry: number }
export const newFX = (): FX => ({ parts: [], shake: 0, ripple: 0, rx: 0, ry: 0 });
export function burst(fx: FX, x: number, y: number, c: string, n: number) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 2 + Math.random() * 6; fx.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, l: 0.5 + Math.random() * 0.5, c }); }
}
export function stepFX(fx: FX, dt: number) {
  for (const q of fx.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 16 * dt; q.l -= dt; }
  fx.parts = fx.parts.filter(q => q.l > 0);
  fx.shake = Math.max(0, fx.shake - dt * 3); fx.ripple = Math.max(0, fx.ripple - dt * 1.4);
}

/* ---------- the world ---------- */
const [buf, bx] = canvas(BW, BH);
export function renderWorld(sim: Sim, fx: FX, t: number, world: number, hideDead = true): HTMLCanvasElement {
  if(style.still)t=0;
  bx.drawImage(background(world), 0, 0);
  atmosphere(bx,sim,t,world);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const k = sim.grid[y][x]; if (k) tile(bx, sim, k, x, y, t); }
  if (sim.floodY < ROWS) flood(bx, sim, t);
  for (const c of sim.crates) if (c.alive) crate(bx, sim, Math.round(c.x * PX), Math.round(c.y * PX));
  for (const d of sim.drones) drone(bx, sim, Math.round(d.x * PX), Math.round(d.y * PX), t, d.d);
  if (!(hideDead && sim.status === 'dead')) {
    const p = sim.p, moving = Math.abs(p.vx) > 0.5;
    if(moving&&!style.still){
      for(let i=1;i<=5;i++){
        bx.globalAlpha=.65-i*.1;
        r(bx,inks[style.suit],Math.floor((p.x+.35)*PX-i*3*p.face),Math.floor(p.y*PX+7+Math.sin(i+t*15)*2),3,2);
      }
      bx.globalAlpha=1;
    }
    if(p.ground)r(bx,'#0006',Math.round(p.x*PX)-2,Math.round((p.y+(p.gdir>0?p.h:0))*PX)-1,15,2);
    // A clipped reflection follows the player at the surface.
    const below=sim.grid[Math.floor(p.y+p.h+.1)]?.[Math.floor(p.x+.35)];
    if(below==='water'||below==='ice'||below==='lava'){
      bx.save();bx.globalAlpha=.3;bx.translate(0,Math.round((p.y+p.h)*PX)*2);bx.scale(1,-1);
      drawPlayer(bx,Math.round(p.x*PX),Math.round(p.y*PX),p.face,false,'idle',t);bx.restore();
    }
    const danger=[-1,1].some(dx=>{const k=sim.grid[Math.floor(p.y+.45)]?.[Math.floor(p.x+.35)+dx];return k&&sim.props[k].deadly});
    if(danger&&!style.still){r(bx,'#ffd850',Math.floor(p.x*PX)+6,Math.floor(p.y*PX)-9,2,4);r(bx,'#ffd850',Math.floor(p.x*PX)+6,Math.floor(p.y*PX)-4,2,2)}
    drawPlayer(bx, Math.round(p.x * PX + (p.w * PX - 12) / 2), Math.round(p.y * PX + p.h * PX - 15), p.face, p.gdir < 0, !p.ground ? 'air' : moving ? 'run' : 'idle', t);
  }
  for (const q of fx.parts) { bx.globalAlpha = Math.max(0, Math.min(1, q.l * 2)); r(bx, q.c, Math.round(q.x * PX), Math.round(q.y * PX), 2, 2); }
  bx.globalAlpha = 1;
  if (fx.ripple > 0 && !style.still) {
    bx.fillStyle='rgba(5,10,30,'+fx.ripple*.38+')';bx.fillRect(0,0,BW,BH);
    bx.save();bx.globalCompositeOperation='lighter';
    const wave=Math.max(0,1-fx.ripple)*420;
    bx.strokeStyle=inks[style.suit];bx.globalAlpha=.36*fx.ripple;bx.lineWidth=11;
    bx.beginPath();bx.arc(fx.rx*PX,fx.ry*PX,wave,0,Math.PI*2);bx.stroke();bx.restore(); // a ring of light expands from where the law was enacted
    const rad = (1 - fx.ripple) * 420; bx.globalAlpha = fx.ripple * 0.7;
    for (let a = 0; a < 6.28; a += 0.02) r(bx, '#ff6b4a', Math.round(fx.rx * PX + Math.cos(a) * rad), Math.round(fx.ry * PX + Math.sin(a) * rad), 2, 2);
    bx.globalAlpha = 1;
  }
  return buf;
}

function ghostMask(c: C2, x0: number, y0: number) { // checkerboard knock-out for "passable" tiles
  c.save(); c.globalCompositeOperation = 'destination-out';
  for (let y = 0; y < PX; y++) for (let x = (y % 2); x < PX; x += 2) c.fillRect(x0 + x, y0 + y, 1, 1);
  c.restore();
}
function tile(c: C2, sim: Sim, k: Kind, x: number, y: number, t: number) {
  const P = sim.props[k], col = P.color, p = PAL[col], px = x * PX, py = y * PX;
  const above = sim.kindAt(x, y - 1), below = sim.kindAt(x, y + 1);
  const ghost = (BASE[k].solid && !P.solid) || (k === 'gate' && sim.gatesOpen);
  const tamed = BASE[k].deadly && !P.deadly;
  const v = Math.floor(hash(x, y) * 4);
  switch (k) {
    case 'stone': case 'crystal': case 'ice': case 'wood':
      c.drawImage(tex(k, col, v, !above || !sim.props[above].solid), px, py); break;
    case 'spikes': c.drawImage(tex(k, col, (below && BASE[below].solid) || !(above && BASE[above].solid) ? 0 : 1, false), px, py); break;
    case 'lava': case 'water': {
      const top = above !== k, wv = (i: number) => Math.round(Math.sin(t * (k === 'lava' ? 3 : 2) + (x * 16 + i) * 0.35) * 1.2);
      for (let i = 0; i < PX; i++) {
        const h0 = top ? 3 + wv(i) : 0;
        if (k === 'water') { c.globalAlpha = 0.85; r(c, p.d, px + i, py + h0, 1, PX - h0); r(c, p.m, px + i, py + h0, 1, Math.min(6, PX - h0)); c.globalAlpha = 1; if (top) r(c, p.h, px + i, py + h0, 1, 1); }
        else { r(c, p.d, px + i, py + h0, 1, PX - h0); r(c, p.m, px + i, py + h0, 1, 7); if (top) { r(c, p.l, px + i, py + h0, 1, 2); r(c, p.h, px + i, py + h0, 1, 1); } }
      }
      if (k === 'lava' && P.deadly) { const bxp = Math.floor((t * 5 + x * 7) % 14) + 1, byp = 15 - Math.floor((t * 9 + x * 3) % 10); r(c, p.h, px + bxp, py + byp, 2, 2); }
      if (P.solid) { r(c, p.k, px + 2, py + 9, 5, 1); r(c, p.k, px + 7, py + 10, 4, 1); r(c, p.k, px + 11, py + 8, 3, 1); }
      break;
    }
    case 'fire': {
      r(c, 'rgba(255,120,30,.10)', px, py, PX, PX);
      for (let i = 0; i < 8; i++) {
        const h = 6 + Math.floor((Math.sin(t * 12 + x * 3 + i * 1.7 + y) + 1) * 4);
        r(c, p.d, px + i * 2, py + PX - h, 2, h); r(c, p.m, px + i * 2, py + PX - h + 2, 2, h - 2); r(c, p.l, px + i * 2, py + PX - Math.max(2, h - 5), 2, Math.max(2, h - 5) - 1);
      }
      break;
    }
    case 'gate': {
      const open = sim.gatesOpen;
      r(c, 'rgba(10,6,20,.35)', px, py, PX, PX);
      for (let i = 0; i < 4; i++) { const h = open ? 3 : PX; r(c, p.k, px + 1 + i * 4, py, 3, h); r(c, p.m, px + 1 + i * 4, py, 2, h); r(c, p.l, px + 1 + i * 4, py, 1, h); }
      r(c, p.d, px, py, PX, 2);
      break;
    }
    case 'plate': { const h = sim.gatesOpen ? 1 : 3; r(c, p.k, px + 1, py + PX - h - 1, 14, h + 1); r(c, p.m, px + 2, py + PX - h - 1, 12, h); r(c, p.h, px + 2, py + PX - h - 1, 12, 1); break; }
    case 'goal': {
      const w = Math.max(1, Math.round(Math.abs(Math.cos(t * 1.8)) * 5)), cx = px + 8, cy = py + 8;
      c.globalAlpha = 0.25 + 0.15 * Math.sin(t * 4); r(c, p.l, cx - w - 3, cy - 9, w * 2 + 6, 18); c.globalAlpha = 1;
      for (let a = 0; a < 6.28; a += 0.12) { const xx = Math.round(cx + Math.cos(a) * w), yy = Math.round(cy + Math.sin(a) * 7); r(c, Math.cos(a) * Math.sin(t * 1.8) > 0 ? p.l : p.d, xx, yy, 2, 2); }
      r(c, p.h, cx + Math.round(Math.cos(t * 3) * w), cy - 7, 1, 1);
      break;
    }
  }
  if (ghost && k !== 'gate') ghostMask(c, px, py);
  if (tamed) { c.globalAlpha = 0.35; for (let i = 0; i < PX; i += 2) r(c, '#9fe7ff', px + ((i + y) % 4), py + i, 1, 1); c.globalAlpha = 1; }
  if (P.bouncy && k !== 'crate') for (let i = 0; i < PX; i += 2) r(c, '#ffffff', px + i, py + (i % 4 ? 0 : 1), 1, 1);
}
function crate(c: C2, sim: Sim, px: number, py: number) {
  const P = sim.props.crate;
  c.drawImage(tex('crate', P.color, 0, false), px, py);
  if (!P.solid) ghostMask(c, px, py);
  if (P.bouncy) for (let i = 1; i < 15; i += 2) r(c, '#ffffff', px + i, py - 1 + (i % 4 === 1 ? 0 : 1));
  if (P.deadly) { c.globalAlpha = 0.4; r(c, '#ff3b2f', px + 1, py + 1, 14, 14); c.globalAlpha = 1; }
}
export function drone(c: C2, sim: Sim | null, px: number, py: number, t: number, dir = 1) {
  const P = sim ? sim.props.drone : { ...BASE.drone }, p = PAL[P.color];
  const blink = Math.floor(t * 8) % 2;
  r(c, p.k, px + 2, py + 3, 12, 7); r(c, p.m, px + 3, py + 3, 10, 6); r(c, p.l, px + 3, py + 3, 10, 1);
  r(c, '#1a1424', px + (dir > 0 ? 8 : 4), py + 5, 4, 3); r(c, P.deadly ? '#ff3b2f' : '#9fe7ff', px + (dir > 0 ? 9 : 5), py + 6, 2, 1);
  r(c, p.d, px + 7, py, 2, 3); r(c, '#c7cfdb', px + (blink ? 3 : 5), py, blink ? 10 : 6, 1);
  if (P.solid) { r(c, p.h, px, py + 9, 16, 1); r(c, p.d, px, py + 10, 16, 1); }
  if (P.bouncy) for (let i = 0; i < 16; i += 2) r(c, '#ffffff', px + i, py + 1 + (i % 4 ? 0 : 1), 1, 1);
  if (BASE.drone.deadly && !P.deadly) { c.globalAlpha = 0.35; for (let i = 3; i < 10; i += 2) r(c, '#9fe7ff', px + 2, py + i, 12, 1); c.globalAlpha = 1; }
}
function flood(c: C2, sim: Sim, t: number) {
  const P = sim.props.lava, p = PAL[P.color], top = sim.floodY * PX;
  c.globalAlpha = !P.deadly && !P.solid ? 0.6 : 0.92;
  for (let x = 0; x < BW; x++) {
    const h = Math.round(top + Math.sin(t * 3 + x * 0.2) * 1.5);
    r(c, p.d, x, h, 1, BH - h); r(c, p.m, x, h, 1, 6); r(c, p.l, x, h, 1, 2); r(c, p.h, x, h, 1, 1);
  }
  c.globalAlpha = 1;
  for (let y = Math.max(0, Math.floor(sim.floodY)); y < ROWS; y++) for (let x = 0; x < COLS; x++) { const k = sim.grid[y][x]; if (k && k !== 'lava') tile(c, sim, k, x, y, t); }
}

/* ---------- presentation onto a real canvas ---------- */
export function present(ctx: C2, src: HTMLCanvasElement, shake: number, reduced: boolean) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;
  const sx = !reduced && shake ? Math.round((Math.random() - 0.5) * shake * 10) : 0, sy = !reduced && shake ? Math.round((Math.random() - 0.5) * shake * 10) : 0;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(src, sx, sy, W, H);
}

/* ---------- icons for the law builder ---------- */
const iconCache = new Map<string, string>();
export function iconURL(what: string, t = 0): string {
  const key = what; const hit = iconCache.get(key); if (hit) return hit;
  const [cv, x] = canvas(16, 16);
  const fake: any = { props: { lava: { color: 'red', deadly: true, solid: false }, water: { color: 'blue', deadly: true, solid: false }, fire: { color: 'orange' }, goal: { color: 'gold' }, gate: { color: 'purple' }, plate: { color: 'purple' } }, gatesOpen: false, kindAt: () => null };
  if (what === 'me') drawPlayer(x, 2, 1, 1, false, 'idle', 0);
  else if (what === 'drone') drone(x, null, 0, 3, 0);
  else if (what === 'world') { for (let a = 0; a < 6.28; a += 0.2) r(x, '#79a7ff', 8 + Math.round(Math.cos(a) * 6), 8 + Math.round(Math.sin(a) * 6), 2, 2); r(x, '#3fb85a', 5, 5, 4, 3); r(x, '#3fb85a', 9, 9, 3, 3); }
  else if (what === 'all') { r(x, PAL.gray.m, 0, 8, 8, 8); r(x, PAL.blue.m, 8, 8, 8, 8); r(x, PAL.red.m, 0, 0, 8, 8); r(x, PAL.orange.m, 8, 0, 8, 8); }
  else if (what.startsWith('color:')) { const c = what.slice(6) as Color; r(x, PAL[c].k, 1, 1, 14, 14); r(x, PAL[c].m, 2, 2, 12, 12); r(x, PAL[c].l, 2, 2, 12, 2); }
  else {
    const k = what as Kind;
    if (k === 'stone' || k === 'crystal' || k === 'ice' || k === 'wood' || k === 'crate') x.drawImage(tex(k, BASE[k].color, 1, true), 0, 0);
    else if (k === 'spikes') x.drawImage(tex('spikes', 'silver', 0, false), 0, 0);
    else { fake.props[k] = { ...BASE[k] }; tile(x, fake, k, 0, 0, t); }
  }
  const u = cv.toDataURL(); iconCache.set(key, u); return u;
}
