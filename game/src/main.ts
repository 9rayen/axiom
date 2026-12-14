import '@fontsource/pixelify-sans/latin-400.css';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/pixelify-sans/latin-700.css';
import { Sim, Snapshot, Level, Rule, ruleKey, ruleCode, ruleCost, decree, DT, Color } from './engine/core';
import {cover,region,backdrop} from './scenery';
import { tr, language } from './language';
import { online, onlineStep, outcome, finish, disconnect, duel } from './arcade';
import { style } from './pixel';
import { arena, bosses, dailyLevel, eventFor, earned, finalWords, story, trial, encode } from './modes';
import { workshop, button, block, draft, prove } from './workshop';
import { ALL_LEVELS, WORLDS } from './levels';
import { renderWorld, present, background, newFX, stepFX, burst, iconURL, BW, BH, PX } from './pixel';
import { subjects, verbs, build, nearOptions, PAINTS, subjectAt, Subject, Verb } from './picker';
import { compileLaw, ERRORS } from './compiler';
import { save, persist, worldUnlocked, worldOpenByPurchase, levelUnlocked, totalStars, title, today, solvedIn, NEED_TO_OPEN, resetProgress } from './state';
import { haptic, share, purchase, restorePurchases, speech, config, on } from './bridge';
import { sfx, unlockAudio, startMusic, stopMusic, setLayers, applyMusicSetting } from './audio';

const $ = (id: string) => document.getElementById(id)!;
const el = (tag: string, cls?: string, text?: string) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const stars = (n: number, of = 3) => { const s = el('span', 'stars'); for (let i = 0; i < of; i++) s.append(el('i', 'star' + (i < n ? ' f' : ''))); return s; };
const ROMAN = ['I', 'II', 'III'];
const isTouch = matchMedia('(hover:none)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch');
document.body.classList.toggle('big', save.settings.bigControls);
const dpr = () => Math.min(devicePixelRatio || 1, 2);

/* ================= background scene (menus) ================= */
const bgc = $('bg') as HTMLCanvasElement, bgx = bgc.getContext('2d')!;
let bgWorld=1,bgRaf=0;
function bgSize(){bgc.width=Math.round(innerWidth*dpr());bgc.height=Math.round(innerHeight*dpr())}
function bgFrame(){
  const W = bgc.width, H = bgc.height, s = Math.max(W / BW, H / BH);
  bgx.imageSmoothingEnabled = false;
  if(current==='title'){
    bgx.clearRect(0,0,W,H);
  }else{
    if(!backdrop(bgx,bgWorld,(W-BW*s)/2,(H-BH*s)/2,BW*s,BH*s))bgx.drawImage(background(bgWorld),0,0,W,H);
    bgx.fillStyle='#060a1ec4';bgx.fillRect(0,0,W,H);
  }

}
function startBg() { cancelAnimationFrame(bgRaf); bgSize(); bgRaf = requestAnimationFrame(bgFrame); }

/* ================= navigation ================= */
let current = '', winTimer=0, introTimer=0, attemptDeaths=0, castUntil=0, revision=0, dayKey='', peak=0;
let expires=0,dailyEvent='';let flipped=false;let compiled:Awaited<ReturnType<typeof compileLaw>>|undefined, reviewed='';
function show(name: string) {
  if(name!=='game'&&(current==='extra'||current==='game'))disconnect();
  style.still=save.settings.reduced; style.suit=save.suit===5&&!save.prism?0:save.suit;
  if(name!=='game') { clearTimeout(winTimer);clearTimeout(introTimer); }
  if(name!=='extra') $('extra').replaceChildren();
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
  current = name;
  document.body.classList.toggle('still',save.settings.reduced);
  if (name === 'game') { cancelAnimationFrame(bgRaf); bgc.style.display = 'none'; }
  else { stopLoop(); stopMusic(); bgc.style.display = 'block'; startBg(); }
  if (name === 'title') renderTitle();
  if (name === 'worlds') { bgWorld = 1; renderWorlds(); }
  if (name === 'codex') renderCodex();
  if (name === 'settings') renderSettings();
}
document.querySelectorAll<HTMLElement>('[data-back]').forEach(b => b.onclick = () => { sfx('click'); show(b.dataset.back!); });
document.addEventListener('pointerdown', () => unlockAudio(), { passive: true });
addEventListener('resize', () => { if (current === 'game') layout(); else startBg(); });

/* ================= title ================= */
function renderTitle() {
  const done = Object.keys(save.best).length;
  $('s-title').style.setProperty('--cover','url('+cover+')');
  language();$('tPlay').textContent = tr(done ? 'Continue' : 'Play');
  $('tMeta').textContent = done ? `${title()} · ${totalStars()} stars · ${done}/${ALL_LEVELS.length} levels` : `${ALL_LEVELS.length} levels · ${WORLDS.length} worlds`;
}
$('tPlay').onclick = () => { sfx('click'); if (!Object.keys(save.best).length) startLevel(ALL_LEVELS[0]); else show('worlds'); };
$('tDaily').onclick = () => { sfx('click'); startDaily(); };
$('tCodex').onclick = () => { sfx('click'); show('codex'); };
$('tSettings').onclick = () => { sfx('click'); show('settings'); };

/* ================= worlds and levels ================= */
function renderWorlds() {
  $('wStars').textContent = totalStars() + ' stars';
  const g = $('wGrid'); g.innerHTML = '';
  for (const w of WORLDS) {
    const open = worldUnlocked(w.n), paid = worldOpenByPurchase(w.n);
    const c = el('button', 'card px');
    const img=el('div','postcard');region(img,w.n);
    c.append(img, el('span', 'tab', 'WORLD ' + w.n));
    const bd = el('div', 'bd'); bd.append(el('b', '', w.name), el('div', 'idea', w.idea));
    const solved = solvedIn(w.n), bar = el('div', 'bar'), fill = el('i'); fill.style.width = (solved / 12 * 100) + '%'; bar.append(fill);
    const meta = el('div', 'row'); meta.style.justifyContent = 'space-between'; meta.append(el('span', 'mut', `${solved}/12`), stars(Math.min(3, Math.floor(w.levels.reduce((a, l) => a + (save.best[l.id] || 0), 0) / 12)), 3));
    bd.append(bar, meta); c.append(bd);
    if(!paid||!open)c.classList.add('muted-card');
    if (!paid) c.append(el('div', 'lk', 'Full Constitution'));
    else if (!open) c.append(el('div', 'lk', `Solve ${NEED_TO_OPEN} in World ${w.n - 1}`));
    c.onclick = () => {
      sfx('click');
      if (!paid) { show('unlock'); return; }
      if (!open) { toastMsg(`Solve ${NEED_TO_OPEN} levels of World ${w.n - 1} first.`); return; }
      renderLevels(w.n); show('levels');
    };
    g.append(c);
  }
}
function renderLevels(n: number) {
  const w = WORLDS[n - 1]; bgWorld = n;
  $('lName').textContent = `World ${n}: ${w.name}`; $('lIdea').textContent = w.place + ' · ' + w.idea;
  const chapter=$('chapter');chapter.replaceChildren();
  block(chapter,story[n-1]);
  const challenge=button(chapter,(save.medals['boss-'+n]?'◆ ':'')+bosses[n-1],()=>startLevel(arena(n)),'gold');
  if(solvedIn(n)<8){challenge.disabled=true;challenge.textContent+=' · '+solvedIn(n)+'/8'}
  const g = $('lGrid'); g.innerHTML = '';
  for (const l of w.levels) {
    const open = levelUnlocked(l.id), s = save.best[l.id] || 0;
    const c = el('button', 'b lv' + (s ? ' done' : '') + (open ? '' : ' locked'));
    c.append(el('span', 'n', String(l.index)), el('span', 'nm', open ? (save.medals[l.id]?'◆ ':'')+l.name : 'locked'), stars(s));
    if(save.times[l.id])c.append(el('span','personal',(save.times[l.id]/1000).toFixed(2)+' s'));
    c.onclick = () => { sfx('click'); if (open) startLevel(l); else toastMsg('Solve an earlier level first.'); };
    g.append(c);
  }
}

/* ================= game ================= */
const cv = $('cv') as HTMLCanvasElement, ctx = cv.getContext('2d')!;
let sim!: Sim, lvl!: Level, fx = newFX(), laws: { text: string; rule: Rule; decree: string; src: string }[] = [];
let paused = false, raf = 0, last = 0, acc = 0, clock = 0, deadTimer = 0, playMs = 0, daily = false, busy = false, lastPush = 0, picking = false;
const keys = { L: false, R: false, J: false };

function layout() {
  const vw = innerWidth, vh = innerHeight, pb = save.settings.bigControls ? 82 : 64;
  const flip=save.settings.leftHanded;
  document.body.classList.toggle('southpaw',flip);document.body.classList.toggle('highpad',save.settings.highPad);
  const safe=getComputedStyle(document.documentElement);
  const padL = (isTouch ? flip?pb+16:pb*2+28 : 10)+(parseFloat(safe.getPropertyValue('--sl'))||0);
  const padR = (isTouch ? flip?pb*2+28:pb+16 : 10)+(parseFloat(safe.getPropertyValue('--sr'))||0);
  const availW = Math.max(120,vw - padL - padR), availH = vh - 12, d = dpr();
  const scale=Math.min(availW/BW,(availH-54)/BH);
  const w=Math.floor(BW*scale),h=Math.floor(BH*scale),wDev=Math.round(w*d),hDev=Math.round(h*d),st=$('stage');
  st.style.width = w + 'px'; st.style.height = h + 'px'; st.style.left = (padL + availW / 2) + 'px';
  cv.width = wDev; cv.height = hDev; st.style.top = 'calc(50% + 23px)';
}

// Sample at 10 Hz, including the text and ordering of laws in force at that tick.
type Past={frame:Snapshot; rules:typeof laws};
const historyFrames:Past[]=[];
const highlights:Past[]=[];
let cinema:Sim|null=null, movieStart=0;
const timeline=$('timeline') as HTMLProgressElement;
function capture(){
  if(duel()||sim.tick%6!==0)return;
  highlights.push({frame:sim.snapshot(),rules:laws.slice()});
  if(highlights.length>200)highlights.shift();
}
function exitReplay(){
  cinema=null;$('cinema').hidden=true;$('result').hidden=false;
  $('s-game').classList.remove('watching');
}
$('endReplay').onclick=exitReplay;
$('replay').onclick=()=>{
  if(!highlights.length||duel())return;
  cinema=new Sim(lvl);movieStart=performance.now();
  $('result').hidden=true;$('cinema').hidden=false;$('s-game').classList.add('watching');
  $('banner').classList.remove('on');$('toast').classList.remove('on');
};
function screenReplay(now:number){
  if(!cinema)return;
  const i=Math.max(0,Math.floor((now-movieStart)/62.5));
  if(i>=highlights.length+9){exitReplay();return}
  const {frame:past,rules}=highlights[Math.min(i,highlights.length-1)];
  cinema.restore(past,rules.map(l=>l.rule));
  present(ctx,renderWorld(cinema,newFX(),past.t,lvl.world),0,true);
  $('caption').textContent='REPLAY  •  '+(rules.map(l=>l.text).join(' + ')||'No laws');
  timeline.value=Math.min(1,(i+1)/highlights.length);
}
let cooldown=0;
function canRewind(){return !daily&&!duel()&&lvl.index!==13}
function clearHistory(){
  historyFrames.length=0;cooldown=0;
  $('rewind').hidden=!canRewind();
  ($('rewind') as HTMLButtonElement).disabled=true;
}
function rememberFrame(){
  if(!canRewind()||sim.tick%12!==0||sim.status!=='play')return;
  historyFrames.push({frame:sim.snapshot(),rules:laws.slice()});
  if(historyFrames.length>21)historyFrames.shift();
  ($('rewind') as HTMLButtonElement).disabled=historyFrames.length<4||playMs<cooldown;
}
function rewind(){
  if(current!=='game'||!canRewind()||paused||sim.status==='won'||historyFrames.length<4||playMs<cooldown)return;
  const past=historyFrames[0];
  while(highlights.length&&highlights[highlights.length-1].frame.tick>=past.frame.tick)highlights.pop();
  laws=past.rules;
  sim.restore(past.frame,laws.map(l=>l.rule));sim.events.length=0;
  clearHistory();cooldown=playMs+650;revision++;acc=0;deadTimer=0;castUntil=0;
  keys.L=keys.R=keys.J=false;last=performance.now();
  fx=newFX();fx.rx=sim.p.x+.35;fx.ry=sim.p.y+.45;fx.ripple=1;
  $('banner').classList.remove('on');$('toast').classList.remove('on');
  setLayers(laws.length);sfx('rewind');if(save.settings.haptics)haptic('light');hud();
}
$('rewind').onclick=rewind;
function startLevel(l: Level, isDaily = false) {
  clearTimeout(winTimer);clearTimeout(introTimer);revision++;castUntil=0;
  expires=0;dailyEvent=isDaily?eventFor(l.id.slice(6)):'';attemptDeaths=peak=0;flipped=false;dayKey=isDaily?l.id.slice(6):'';
  keys.L=keys.R=keys.J=false;selS=null;selV=null;writing=false;
  ($('lawIn') as HTMLInputElement).value='';$('toast').classList.remove('on');
  lvl = l; daily = isDaily; sim = new Sim(l); laws = []; fx = newFX(); playMs = 0; paused = false; busy = false; picking = false;
  ['builder', 'pause', 'result'].forEach(id => ($(id).hidden = true)); $('pick').hidden = true;
  cinema=null;$('cinema').hidden=true;$('s-game').classList.remove('watching');
  highlights.length=0;clearHistory();region($('s-game'),l.world);
  $('match').replaceChildren();$('match').hidden=true;show('game'); layout(); hud();
  banner(isDaily ? 'DAILY AXIOM' : `${l.id} ${l.name.toUpperCase()}`, l.text, 3.2);
  startMusic(l.world); setLayers(0);
  introTimer=window.setTimeout(()=>{
    if(paused||sim.status!=='play'||laws.length)return;
    if(l.id==='1-1'&&!save.onboarded)return;
    else if(l.index>0&&l.index<=12)toastMsg('◆ '+trial(l));
  },3300);
  startLoop();
}
function startLoop() { cancelAnimationFrame(raf); last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); }
function stopLoop() { cancelAnimationFrame(raf); }
function frame(now: number) {
  if(cinema){screenReplay(now);raf=requestAnimationFrame(frame);return}
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; clock += dt;
  if (!paused) {
    acc += dt*(now<castUntil?.22:1);
    if(sim.status==='play')playMs+=dt*1000;
    while (acc >= DT) {
      acc -= DT;
      if (sim.status === 'play') { if(!sim.tick)highlights.length=0;capture();rememberFrame(); if(duel())onlineStep(sim,keys);else sim.step({ left: keys.L, right: keys.R, jump: keys.J }); handleEvents();
        if(sim.status==='play'&&((lvl.index===13&&sim.rt>=14)||(dailyEvent==='Sprint'&&sim.rt>=8))){sim.die('reset');handleEvents()}
        if(expires&&playMs>=expires&&sim.status==='play'){
          expires=0;laws=[];sim.setLaws([]);handleEvents();hud();setLayers(0);toastMsg('Laws expired.');
        } }
      if (sim.status === 'dead') { deadTimer -= DT; if (deadTimer <= 0) { sim.reset(); clearHistory();hud(); } }
      if (sim.status === 'won') break;
    }
    stepFX(fx, dt);
  }
  if(daily&&(expires||dailyEvent==='Sprint')){
    $('match').hidden=false;$('match').textContent=dailyEvent+' · '+Math.max(0,expires?(expires-playMs)/1000:8-sim.rt).toFixed(1)+'s'
  }else if(daily)$('match').hidden=true;
  if(lvl.index===13){$('match').hidden=false;$('match').textContent='Reset in '+Math.max(0,14-sim.rt).toFixed(1)+'s'}
  present(ctx, renderWorld(sim, fx, clock, lvl.world), fx.shake, save.settings.reduced);
  const coach=$('guide');
  let tip='';
  if(!paused&&sim.status==='play'&&lvl.id==='1-1'&&!save.onboarded&&playMs>3000&&!$('banner').classList.contains('on')){
    tip=laws.length?(isTouch?'Move right and tap ↑ to jump':'Move with → and jump with Space'):
      (isTouch?'Tap the explorer to change how you jump':'Click the explorer or press / to write a law');
  }
  if(sim.status==='dead'&&canRewind()&&historyFrames.length>3)tip=isTouch?'Tap ↶ to rewind':'Press Q to rewind';
  coach.hidden=!tip;if(coach.textContent!==tip)coach.textContent=tip;
  decreeBar(); $('grav').textContent = sim.p.gdir < 0 ? 'GRAVITY: UP' : sim.phys.flip !== 'none' ? 'GRAVITY: DOWN' : '';
  raf = requestAnimationFrame(frame);
}
const DEATH: Record<string, string> = {
  lava: 'Melted. Lava still does what lava does.', water: 'You cannot swim. Yet.', fire: 'Burned.', spikes: 'Spiked.',
  void: 'You fell out of the universe.', stone: 'The stone itself turned on you.', crystal: 'Your own law turned on you.',
  ice: 'Your own law turned on you.', wood: 'Your own law turned on you.', crate: 'Flattened by a crate.',
  crush: 'Crushed against the ceiling.', drone: 'Caught by a drone.', goal: 'You made the ring lethal. Bold.', gate: 'The gate disagreed.'
};
function handleEvents() {
  const p = sim.p;
  for (const e of sim.events) {
    switch (e) {
      case 'jump': sfx('jump'); break;
      case 'land': if(!save.settings.reduced)burst(fx,p.x+.35,p.y+p.h,'#a1b3c9',4);sfx('land'); break;
      case 'bounce': sfx('bounce'); if (save.settings.haptics) haptic('light'); break;
      case 'flip': sfx('flip'); burst(fx, p.x + p.w / 2, p.y + p.h / 2, '#9fe7ff', 12); break;
      case 'swap': sfx('swap'); burst(fx, p.x + p.w / 2, p.y + p.h / 2, '#c98a52', 14); break;
      case 'push': if (clock - lastPush > 0.15) { sfx('push'); lastPush = clock; } break;
      case 'gate_open': case 'gate_close': sfx(e); break;
      case 'decree': { const d = (lvl.decrees || [])[sim.dec - 1]; sfx('decree'); fx.shake = 0.5; banner('THE JUDGE DECREES', d ? '"' + d.text + '"' : '', 2.4, true); if (save.settings.haptics) haptic('heavy'); break; }
      case 'die': if(!save.settings.reduced)burst(fx,p.x+.35,p.y+.4,sim.cause==='water'?'#83fbff':sim.cause==='lava'?'#ffb443':'#dee6ff',18);attemptDeaths++; deadTimer = canRewind()?1.25:.75; save.stats.deaths++; sfx('die'); fx.shake = 0.6; burst(fx, p.x + p.w / 2, p.y + p.h / 2, '#ff6b4a', 28); if (save.settings.haptics) haptic('error'); toastMsg(attemptDeaths%5===0?'Judge: Shall I lower the ceiling too?':sim.cause==='reset'?'Time reset. Your laws remain.':DEATH[sim.cause] || 'Try again.'); break;
      case 'win': win(); break;
    }
  }
  sim.events.length = 0;
}
const slots = () => lvl.slots ?? 3;
const used = () => laws.reduce((a, l) => a + ruleCost(l.rule), 0);
function hud() {
  $('hudName').textContent = daily ? dailyEvent.toUpperCase() : lvl.index===13?'BOSS  /  '+lvl.name:lvl.id==='lab'||duel()?lvl.name:`${lvl.id} ${lvl.name}`;
  $('btnLaw').classList.toggle('nudge',lvl.id==='1-1'&&!save.onboarded&&!laws.length);
  const hs = $('slotsHud'); hs.innerHTML = '';
  for (let i = 0; i < slots(); i++) hs.append(el('i', i < used() ? 'f' : '', ROMAN[i]));
}
function decreeBar() {
  const b = $('decree'), d = (lvl.decrees || [])[sim.dec];
  if (!d || sim.status !== 'play') { b.hidden = true; return; }
  const left = d.at - sim.rt;
  if (dailyEvent==='Mystery'){b.hidden=false;b.textContent='Mystery law in '+Math.max(0,left).toFixed(1)+'s';return}
  if (left > 3.5) { b.hidden = true; return; }
  b.hidden = false; b.textContent = `The Judge decrees in ${Math.max(0, left).toFixed(1)}s: "${d.text}"`;
}
let bannerT: any = 0;
function banner(title: string, sub: string, secs = 1.8, judge = false) {
  const b = $('banner'); (b.firstElementChild as HTMLElement).textContent = title; (b.lastElementChild as HTMLElement).textContent = sub;
  b.classList.toggle('judge', judge); b.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), secs * 1000);
}

/* ================= laws ================= */
function enactRule(text: string, rule: Rule, dec: string, src: string): boolean {
  if(dailyEvent==='Material only'&&!('target' in rule||'from' in rule)){msg('Only material laws are allowed today.',true);return false}
  if(((lvl.id==='lab'&&draft.ban)||dailyEvent==='No flips')&&rule.type==='gravity_flip'){msg('This design locks gravity flips.',true);return false}
  if (used() + ruleCost(rule) > slots()) { msg(ruleCost(rule) > 1 ? 'Laws about everything take two slots. There is not enough room.' : `All ${slots()} slot${slots() > 1 ? 's are' : ' is'} full. Repeal a law first.`, true); sfx('error'); return false; }
  if (laws.some(l => ruleKey(l.rule) === ruleKey(rule))) { msg('That law is already in force.', true); return false; }
  laws.push({ text, rule, decree: dec, src }); save.stats.laws++; persist();
  if(rule.type==='gravity_flip'&&rule.trigger!=='none')flipped=true;
  peak=Math.max(peak,used());if(dailyEvent==='Fading laws'&&!expires)expires=playMs+5000;
  if(!save.settings.reduced){castUntil=performance.now()+460;burst(fx,sim.p.x+.35,sim.p.y+.45,'#74fff1',28)}
  const oldGrid=sim.grid;
  sim.setLaws(laws.map(l => l.rule)); handleEvents();
  if(!save.settings.reduced){
    let count=0;
    sim.grid.forEach((row,y)=>row.forEach((k,x)=>{
      if(oldGrid[y][x]!==k&&count++<22)burst(fx,x+.5,y+.5,'#93fcfa',4);
    }));
  }
  fx.ripple = 1; fx.rx = sim.p.x + 0.35; fx.ry = sim.p.y + 0.45;
  banner('LAW ' + ROMAN[laws.length - 1] + ' ENACTED', dec, 2);
  sfx('enact'); if (save.settings.haptics) haptic('medium'); setLayers(laws.length);
  hud(); closeBuilder(); return true;
}
function repeal(i: number) {
  const l = laws.splice(i, 1)[0]; sim.setLaws(laws.map(x => x.rule)); handleEvents();
  sfx('repeal'); setLayers(laws.length);renderBuilder(); msg('Repealed: "' + l.text + '"'); hud(); renderSlots();
}
function msg(t: string, err = false) { const s = $('msg'); s.textContent = t; s.classList.toggle('err', err); }

/* ================= the law builder ================= */
let selS: Subject | null = null, selV: Verb | null = null, selNear = '', selColor: Color | null = null, writing = false;
function openBuilder(subjectId?: string) {
  if(sim.status!=='play'||current!=='game'||!$('pause').hidden||!$('result').hidden)return;
  revision++;writing=false;compiled=undefined;reviewed='';$('enact').textContent=tr('Enact');$('banner').classList.remove('on');$('toast').classList.remove('on');
  paused = true; keys.L = keys.R = keys.J = false; picking = false; $('pick').hidden = true;
  $('billNo').textContent = `Law ${ROMAN[Math.min(laws.length, 2)]} of ${slots()}`;
  if (subjectId) { selS = subjects(sim).find(s => s.id === subjectId) || null; selV = null; selNear = ''; selColor = null; }
  msg(used() >= slots() ? 'All slots are full. Repeal a law to make room.' : '');
  renderBuilder(); $('builder').hidden = false;
}
function closeBuilder() { revision++;picking=false;$('pick').hidden=true; $('builder').hidden = true; ($('lawIn') as HTMLInputElement).blur(); paused = false; last = performance.now(); if (micOn) stopMic(); }
function chip(label: string, icon: string | null, sel: boolean, onClick: () => void, cls = '') {
  const b = el('button', 'chip' + (sel ? ' sel' : '') + (cls ? ' ' + cls : ''));
  if (icon) { const i = new Image(); i.src = iconURL(icon); i.alt = ''; b.append(i); }
  b.append(el('span', '', tr(label))); b.onclick = () => { sfx('click'); onClick(); }; return b;
}
function renderBuilder() {
  const what = $('cWhat');
  $('billNo').textContent=used()+' / '+slots();
  $('billT').insertBefore($('toggleWrite'),$('bClose'));$('billT').insertBefore($('bHint'),$('bClose'));
  for(const id of ['cWhat','cDoes','cMore','lDoes','lMore'])$(id).style.display=writing?'none':'';
  (what.previousElementSibling as HTMLElement).hidden=writing; what.innerHTML = '';
  what.append(chip('Point at it', null, false, () => { $('builder').hidden = true; picking = true; $('pick').hidden = false; }, 'pt'));
  for (const s of subjects(sim)) what.append(chip(s.label, s.icon, selS?.id === s.id, () => { selS = s; selV = null; selNear = ''; selColor = null; renderBuilder(); }));
  const does = $('cDoes'); does.innerHTML = '';
  $('lDoes').hidden = !selS; does.hidden = !selS;
  if (selS) for (const v of verbs(selS, sim)) does.append(chip(v.label, null, selV?.id === v.id, () => { selV = v; selNear = ''; selColor = null; renderBuilder(); }));
  const more = $('cMore'), lm = $('lMore'); more.innerHTML = '';
  const need = selS && selV?.needs;
  more.hidden = !need; lm.hidden = !need;
  if (selS && selV?.needs === 'near') { lm.textContent = 'WHERE'; for (const o of nearOptions(selS, sim)) more.append(chip(o.label, o.id || null, selNear === o.id, () => { selNear = o.id; renderBuilder(); })); }
  if (selS && selV?.needs === 'color') { lm.textContent = 'WHICH COLOUR'; for (const c of PAINTS) more.append(chip(c, 'color:' + c, selColor === c, () => { selColor = c; renderBuilder(); })); }
  const built = !writing && selS && selV ? build(selS, selV, { near: selNear, color: selColor || undefined }) : null;
  const preview=$('preview') as HTMLCanvasElement;
  preview.hidden=!built;
  if(built){
    const c=preview.getContext('2d')!,target=selS?.target;
    c.fillStyle='#101c33';c.fillRect(0,0,144,84);
    sim.grid.forEach((row,y)=>row.forEach((k,x)=>{
      if(!k)return;
      c.fillStyle=k==='goal'?'#ffc84d':target==='all'||target===k||target===sim.props[k].color||selS?.kind==='world'?'#64f1cd':'#4a5873';
      c.fillRect(x*6,y*6,5,5);
    }));
    for(const [kind,objects] of [['crate',sim.crates],['drone',sim.drones]] as const)
      for(const o of objects){c.fillStyle=target===kind||target==='all'?'#64f1cd':'#c38556';c.fillRect(o.x*6,o.y*6,5,5)}
    c.fillStyle=selS?.kind==='me'?'#64f1cd':'#fff';c.fillRect(sim.p.x*6,sim.p.y*6,5,6);
  }
  const sent = $('sent'), dec = $('dec');
  if (built) { sent.textContent = built.text.charAt(0).toUpperCase() + built.text.slice(1) + '.'; sent.classList.remove('empty'); dec.textContent = decree(built.rule)+' · '+ruleCost(built.rule)+(ruleCost(built.rule)===1?' slot':' slots'); }
  else { sent.textContent = selS ? (selV?.needs === 'color' ? 'Pick a colour.' : 'Now pick what it does.') : 'Pick something, then pick what it does.'; sent.classList.add('empty'); dec.textContent = ''; }
  $('enact').textContent=tr(writing?'Preview':'Enact');
  if(writing)sent.textContent='Write or speak one law.';
  ($('enact') as HTMLButtonElement).disabled = writing ? !($('lawIn') as HTMLInputElement).value.trim() || used()>=slots() : !built||used()+ruleCost(built.rule)>slots();
  $('write').hidden = !writing;
  $('sent').parentElement!.parentElement!.before($('write')); $('toggleWrite').textContent = tr(writing ? 'Use the picker' : 'Write my own');
  if (!speech.available) $('mic').hidden = true;
  renderSlots(); renderHints($('bHints')); ($('bHint') as HTMLButtonElement).hidden = daily || (save.hints[lvl.id] || 0) >= lvl.hints.length;
}
function renderSlots() {
  const sl = $('slots'); sl.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const l = laws[i], d = el('div', 'slip' + (l ? '' : ' empty') + (i >= slots() ? ' x' : ''));
    d.append(el('div', 'no', 'LAW ' + ROMAN[i]));
    if (l) { d.append(el('div', 't', l.text), el('code', '', ruleCode(l.rule))); const r = el('button', 'rep', 'REPEAL'); r.onclick = () => repeal(i); d.append(r); }
    else d.append(el('div', '', i >= slots() ? 'Not in this level' : 'Empty'));
    sl.append(d);
  }
}
function renderHints(box: HTMLElement) {
  box.innerHTML = ''; const n = save.hints[lvl.id] || 0;
  lvl.hints.slice(0, n).forEach((h, i) => box.append(el('div', 'hintbox', `Hint ${i + 1}: ${h}`)));
}
function moreHint() { save.hints[lvl.id] = Math.min(lvl.hints.length, (save.hints[lvl.id] || 0) + 1); persist(); renderBuilder(); renderHints($('pHints')); ($('pHint') as HTMLButtonElement).hidden = (save.hints[lvl.id] || 0) >= lvl.hints.length; }
$('btnLaw').onclick = () => { sfx('click'); openBuilder(); };
$('bClose').onclick = () => closeBuilder();
$('bHint').onclick = () => moreHint();
$('toggleWrite').onclick = () => { writing = !writing; renderBuilder(); if (writing) setTimeout(() => ($('lawIn') as HTMLInputElement).focus(), 50); };
($('lawIn') as HTMLInputElement).addEventListener('input', () => {compiled=undefined;reviewed='';$('enact').textContent=tr('Preview');$('sent').textContent='Write or speak one law.';$('dec').textContent=''; ($('enact') as HTMLButtonElement).disabled = !($('lawIn') as HTMLInputElement).value.trim() || used() >= slots(); });
($('lawIn') as HTMLInputElement).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('enact').click(); } });
$('enact').onclick = async () => {
  const typed = ($('lawIn') as HTMLInputElement).value.trim();
  if (writing && typed) {
    if (busy) return;
    if(compiled&&'rule' in compiled&&reviewed===typed){
      if(enactRule(typed,compiled.rule,compiled.decree,compiled.src))($('lawIn') as HTMLInputElement).value='';
      return;
    }
    busy = true; msg('Reading your law...');
    const ticket=revision;
    let res; try { res = await compileLaw(typed); } finally { busy = false; }
    if(ticket!==revision||!writing||typed!==($('lawIn') as HTMLInputElement).value.trim())return;
    if (!('rule' in res)) { msg((res.why ? res.why + ' ' : '') + (ERRORS[res.error] || ERRORS.unknown) + ' Try the picker.', true); sfx('error'); return; }
    compiled=res;reviewed=typed;msg('');
    $('sent').textContent=res.decree;$('dec').textContent=ruleCost(res.rule)+' of '+(slots()-used())+' available slots';
    $('enact').textContent=tr('Enact');
    return;
  }
  if (!selS || !selV) return;
  const b = build(selS, selV, { near: selNear, color: selColor || undefined }); if (!b) return;
  if (enactRule(b.text, b.rule, decree(b.rule), 'picker')) { selS = null; selV = null; selNear = ''; selColor = null; }
};
// point at something in the world to choose it
cv.addEventListener('pointerdown', e => {
  if(!picking&&(paused||sim.status!=='play'))return;e.preventDefault();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * BW / PX, y = (e.clientY - r.top) / r.height * BH / PX;
  const id = subjectAt(sim, x, y);if(!id&&!picking)return;sfx('click'); openBuilder(id || 'world');
});

/* voice */
let micOn = false;
function stopMic() { micOn = false; $('mic').classList.remove('on'); speech.stop(); }
$('mic').onclick = () => {
  compiled=undefined;$('enact').textContent=tr('Preview');if (micOn) { stopMic(); return; }
  micOn = true; $('mic').classList.add('on'); msg('Listening...');
  const inp = $('lawIn') as HTMLInputElement;
  speech.start((t, final) => { inp.value = t; ($('enact') as HTMLButtonElement).disabled = !t.trim(); if (final) { stopMic(); msg('Heard: "' + t + '". Press Preview.'); } }, () => { if (micOn) stopMic(); });
};

/* ================= pause ================= */
function openPause() {
  if(sim.status==='won')return;
  picking=false;$('pick').hidden=true;
  paused = true; keys.L = keys.R = keys.J = false;
  $('pTitle').textContent = daily ? 'Daily Axiom' : `${lvl.id} ${lvl.name}`; $('pText').textContent = lvl.text+(lvl.index>0&&lvl.index<=12?' ◆ '+trial(lvl):'');
  renderHints($('pHints')); ($('pHint') as HTMLButtonElement).hidden = daily || (save.hints[lvl.id] || 0) >= lvl.hints.length;
  $('pause').hidden = false;
}
const resume = () => { $('pause').hidden = true; paused = false; last = performance.now(); };
$('btnPause').onclick = () => { sfx('click'); openPause(); };
$('pResume').onclick = resume;
$('pHint').onclick = () => moreHint();
$('pRestart').onclick = () => { sim.reset(); clearHistory();hud(); resume(); };
$('pClear').onclick = () => { expires=0;laws = []; sim.setLaws([], false); sim.reset();clearHistory();setLayers(0); hud(); resume(); };
$('pQuit').onclick = () => { $('pause').hidden = true; if(duel())club();else if(lvl.id==='lab')openLab();else if(daily)show('title');else{renderLevels(lvl.world);show('levels')} };
document.addEventListener('visibilitychange', () => { if (document.hidden && current === 'game' && $('result').hidden && $('builder').hidden) openPause(); });

/* ================= win ================= */
const minLaws = (l: Level) => Math.min(...l.solutions.map(s => s.length));
const localDay = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function win() {
  sfx('win'); if (save.settings.haptics) haptic('success');
  burst(fx, sim.p.x + 0.35, sim.p.y + 0.45, '#ffcc33', 40);
  const n=laws.length, m=minLaws(lvl), c=Math.max(peak,used());
  const lab=lvl.id==='lab', boss=lvl.index===13;
  const timeAtWin=playMs;
  const prevTime=save.times[lvl.id];
  if(!duel()&&!lab&&!daily&&(!prevTime||timeAtWin<prevTime))save.times[lvl.id]=Math.round(timeAtWin);
  if(!duel())highlights.push({frame:sim.snapshot(),rules:laws.slice()});
  const medal=earned(lvl,flipped,attemptDeaths);
  const st=1+Number(c<=m)+Number(medal);
  const sig = laws.map(l => ruleKey(l.rule)).sort().join('|');
  for (const l of laws) { const k = ruleCode(l.rule); if (!save.codex[k]) save.codex[k] = { code: k, decree: l.decree, first: l.text, at: new Date().toISOString() }; }
  save.stats.solves++; save.onboarded = true;
  let fresh = false; const words = laws.reduce((a, l) => a + l.text.split(/\s+/).length, 0);
  if (daily) {
    const d = dayKey, prev = save.daily.results[d];
    if (!prev || c < prev.laws || (c===prev.laws&&playMs<prev.ms)) save.daily.results[d] = { laws: c, words, ms: Math.round(playMs) };
    if (save.daily.last < d) { const y = new Date(d+'T12:00:00'); y.setDate(y.getDate() - 1); save.daily.streak = save.daily.last === localDay(y) ? save.daily.streak + 1 : 1; save.daily.last = d; }
  } else if(duel()){void finish().catch(()=>toastMsg('Result not sent. Check connection.'))}
  else if(lab){prove()}
  else if(boss){save.medals[lvl.id]=true}
  else {
    if(medal)save.medals[lvl.id]=true;
    save.best[lvl.id] = Math.max(save.best[lvl.id] || 0, st);
    const list = save.sols[lvl.id] || (save.sols[lvl.id] = []); fresh = !list.includes(sig); if (fresh) list.push(sig);
  }
  persist(true);
  winTimer=window.setTimeout(() => {
    paused = true;
    const rs = $('rStars'); rs.innerHTML = ''; if (!daily&&!lab&&!boss) rs.append(stars(st));
    $('rTitle').textContent = `Solved with ${n === 1 ? 'one law' : n + ' laws'}`;
    const found = (save.sols[lvl.id] || []).length;
    if(daily)$('rText').textContent=dailyEvent+' · '+(timeAtWin/1000).toFixed(1)+'s · streak '+save.daily.streak;
    if(duel()){$('rTitle').textContent='Course complete';$('rText').textContent=outcome()}
    else if(lab){$('rTitle').textContent='Design solved';$('rText').textContent='Your level code is ready to share.'}
    else if(boss){$('rTitle').textContent=bosses[lvl.world-1]+' defeated';$('rText').textContent=finalWords[lvl.world-1]}
    else if(!daily)$('rText').textContent=(fresh?'New solution! ':'')+found+' discovered · '+(c<=m?'★ ':'☆ ')+m+' slot target · '+(medal?'◆ ':'◇ ')+trial(lvl);
    $('timeScore').textContent=duel()?'':(timeAtWin/1000).toFixed(2)+' s'+
      (!daily&&!lab&&prevTime?(timeAtWin<prevTime?'  ◆  New best':'  •  Best '+(prevTime/1000).toFixed(2)+' s'):'');
    $('replay').hidden=duel()||highlights.length<4;
    $('rAgain').hidden=duel();$('rShare').hidden=duel();
    $('rMenu').textContent=tr(duel()?'Arcade':lab?'Edit':daily?'Home':'Levels');
    const ol = $('rLaws'); ol.innerHTML = ''; laws.forEach(l => ol.append(el('li', '', l.text)));
    ($('rNext') as HTMLButtonElement).hidden = duel() || lab || boss || daily || !ALL_LEVELS[ALL_LEVELS.indexOf(lvl) + 1];
    $('result').hidden = false;
  }, 650);
}
$('rNext').onclick = () => {
  const n = ALL_LEVELS[ALL_LEVELS.indexOf(lvl) + 1]; if (!n) return;
  if (!worldOpenByPurchase(n.world)) { show('unlock'); return; }
  if (!levelUnlocked(n.id)) { if (worldUnlocked(n.world)) { renderLevels(n.world); show('levels'); } else show('worlds'); return; }
  startLevel(n);
};
$('rAgain').onclick = () => startLevel(lvl,daily);
$('rMenu').onclick = () => { $('result').hidden = true; if(duel())club();else if(lvl.id==='lab')openLab();else if(daily)show('title');else{renderLevels(lvl.world);show('levels')} };
$('rShare').onclick = async () => {
  const t = lvl.id==='lab'?encode(draft):daily ? `AXIOM Daily ${dayKey}: solved with ${laws.length} law${laws.length === 1 ? '' : 's'} in ${(playMs / 1000).toFixed(1)}s. Can you do it with fewer?`
    : `AXIOM ${lvl.id} "${lvl.name}" solved with ${laws.length} law${laws.length === 1 ? '' : 's'}:\n${laws.map((l, i) => ROMAN[i] + '. ' + l.text).join('\n')}`;
  toastMsg((await share(t)) ? 'Shared.' : 'Could not share.');
};

/* ================= daily ================= */
function startDaily() {startLevel(dailyLevel(today()),true)}

/* ================= input ================= */
const KM: Record<string, 'L' | 'R' | 'J'> = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'J', w: 'J', W: 'J', ' ': 'J' };
addEventListener('keydown', e => {
  if(cinema){if(e.key==='Escape'||e.key==='Enter')exitReplay();return}
  if (current !== 'game'||sim.status==='won') return;
  if (document.activeElement === $('lawIn')) { if (e.key === 'Escape') closeBuilder(); return; }
  if (!$('result').hidden) return;
  if (e.key === 'Escape') { if (!$('builder').hidden) closeBuilder(); else if ($('pause').hidden) openPause(); else resume(); return; }
  if (!$('builder').hidden || !$('pause').hidden) return;
  if(e.key.toLowerCase()==='q'&&!e.repeat){rewind();return}
  if (e.key === '/' || e.key === 'l' || e.key === 'L' || e.key === 'Enter') { e.preventDefault(); openBuilder(); return; }
  if ((e.key === 'r' || e.key === 'R') && !e.repeat) { sim.reset(); clearHistory();return; }
  const k = KM[e.key]; if (k) { e.preventDefault(); keys[k] = true; }
});
addEventListener('keyup', e => { const k = KM[e.key]; if (k) keys[k] = false; });
document.querySelectorAll<HTMLButtonElement>('.pad .b').forEach(b => {
  const k = b.dataset.k as 'L' | 'R' | 'J';
  const onp = (e: Event) => { e.preventDefault(); keys[k] = true; b.classList.add('on'); };
  const off = () => { keys[k] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', onp); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
});

/* ================= codex, settings, unlock ================= */
function renderCodex() {
  const list = $('cList'); list.innerHTML = '';
  const items = Object.values(save.codex).sort((a, b) => a.code.localeCompare(b.code));
  $('cCount').textContent = items.length + ' RULES';
  if (!items.length) list.append(el('div', 'item px mut', 'Empty. Solve a level and the laws you used are recorded here.'));
  for (const c of items) { const d = el('div', 'item px'); d.append(el('code', '', c.code), el('div', '', c.first), el('div', 'mut', c.decree)); list.append(d); }
}
function renderSettings() {
  const l = $('setList'); l.innerHTML = '';
  const languages=block(l,'','div','set px');
  block(languages,'Language','span');
  for(const [id,label] of [['en','English'],['fr','Français'],['ar','العربية']]){
    button(languages,label,()=>{save.settings.language=id;persist(true);language();renderSettings()},id===save.settings.language?'go':'');
  }
  const tog = (label: string, key: keyof typeof save.settings, after?: () => void) => {
    const r = el('div', 'set px'); r.append(el('span', '', tr(label)));
    const t = el('button', 'tog'); t.setAttribute('role', 'switch'); t.setAttribute('aria-checked', String(save.settings[key])); t.setAttribute('aria-label', label);
    t.onclick = () => { (save.settings as any)[key] = !save.settings[key]; t.setAttribute('aria-checked', String(save.settings[key])); persist(); after && after(); sfx('click'); };
    r.append(t); l.append(r);
  };
  tog('Sound effects', 'sfx'); tog('Music', 'music', applyMusicSetting); tog('Haptics', 'haptics');
  tog('Left-handed controls','leftHanded');tog('Raise controls','highPad');
  tog('Local error counts','diagnostics');
  tog('Reduce motion', 'reduced'); tog('Large touch controls', 'bigControls', () => document.body.classList.toggle('big', save.settings.bigControls));
  const act = (label: string, btn: string, f: () => void) => { const r = el('div', 'set px'); r.append(el('span', '', tr(label))); const b = el('button', 'b', tr(btn)); b.onclick = f; r.append(b); l.append(r); };
  act('Local gameplay report','View',()=>{
    const root=extra('Local report');
    const box=block(root,'','div','sheet');
    block(box,save.stats.solves+' solves · '+save.stats.laws+' laws · '+save.stats.deaths+' deaths');
    block(box,'Counts stay on this device. No typed laws or account data are recorded in diagnostics.');
    for(const [name,count] of Object.entries(save.errors))block(box,name+' · '+count);
  });
  act('Purchases', 'Restore', async () => { const r = await restorePurchases(); if (r.ok && (r.full||r.prism)) { grant(r); toastMsg('Purchases restored.'); } else toastMsg(r.error === 'web' ? 'Purchases work in the app.' : 'No purchase found.'); });
  let armed = false;
  act('Erase all progress', 'Erase', () => { if (!armed) { armed = true; toastMsg('Tap Erase again to confirm.'); setTimeout(() => armed = false, 4000); return; } resetProgress(); toastMsg('Progress erased.'); armed = false; });
  $('setVer').textContent = `AXIOM ${config.version} · ${config.platform} · ${ALL_LEVELS.length} levels`;
}
function grant(r:{full?:boolean;prism?:boolean}){
  save.full=!!r.full;save.prism=!!r.prism;persist(true);
}
($('uBuy') as HTMLButtonElement).textContent = 'Unlock ' + config.priceLabel;
$('uBuy').onclick = async () => {
  $('uMsg').textContent = 'Opening the store...';
  if (config.devUnlock) { save.full = true; persist(true); $('uMsg').textContent = 'Unlocked (test build).'; setTimeout(() => show('worlds'), 700); return; }
  const r = await purchase();
  if (r.ok && r.full) { grant(r); $('uMsg').textContent = 'Thank you. Every world is open.'; sfx('win'); setTimeout(() => show('worlds'), 900); }
  else if (r.error === 'web') $('uMsg').textContent = 'Purchases are available in the app.';
  else if (r.error === 'dev') { save.full = true; persist(true); $('uMsg').textContent = 'Unlocked (test build).'; setTimeout(() => show('worlds'), 700); }
  else $('uMsg').textContent = r.error === 'cancelled' ? 'Purchase cancelled.' : 'The purchase did not go through. You were not charged.';
};
$('uRestore').onclick = async () => { const r = await restorePurchases(); if (r.ok && (r.full||r.prism)) { grant(r); $('uMsg').textContent = 'Restored.'; } else $('uMsg').textContent = r.error === 'web' ? 'Purchases are available in the app.' : 'No previous purchase found.'; };
on('entitlement', m => { if (m.full) { save.full = true; persist(true); } });
on('back', () => {
  if(cinema){exitReplay();return}
  if (current === 'game') {
    if(picking){openBuilder();return}
    if (!$('builder').hidden) closeBuilder(); else if (!$('result').hidden) $('rMenu').click(); else if (!$('pause').hidden) resume(); else openPause();
  } else if (current === 'levels' || current === 'unlock') show('worlds'); else if (current !== 'title') show('title');
});

/* ================= toast ================= */
let toastT: any = 0;
function toastMsg(t: string, ms = 2200) {
  if (current !== 'game') { const g = el('div', 'px'); g.textContent = t; g.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#262039;padding:10px 16px;z-index:50;max-width:80%;text-align:center'; document.body.append(g); setTimeout(() => g.remove(), ms); return; }
  const box = $('toast'); box.textContent = t; box.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => box.classList.remove('on'), ms);
}

function extra(title:string){
  show('extra');$('extraTitle').textContent=tr(title);$('extra').replaceChildren();$('s-extra').scrollTop=0;
  return $('extra');
}
function openLab(){workshop(extra('Workshop'),startLevel,code=>club(code))}
$('exitExtra').onclick=()=>show('title');
$('tLab').onclick=openLab;
$('tClub').onclick=()=>club();
function club(code?:string){
  const root=extra('Arcade');
  const panel=block(root,'','div','sheet');
  const solves=Object.keys(save.best).length;
  const alts=Object.values(save.sols).reduce((n,a)=>n+Math.max(0,a.length-1),0);
  const wins=Object.keys(save.medals).filter(k=>k.startsWith('boss-')).length;
  block(panel,title()+' · '+totalStars()+' stars','h3');
  block(panel,solves+' rooms · '+alts+' alternate solutions · '+wins+'/8 bosses · '+save.daily.streak+' day streak');
  const suits=block(panel,'','div','row');
  const choices:[string,boolean,string][]=[
    ['Ember',true,''],['Tide',solves>=5,'5 rooms'],['Solar',alts>=3,'3 alternatives'],
    ['Nova',wins>=1,'1 boss'],['Mint',Object.keys(save.daily.results).length>=3,'3 dailies'],['Prism',save.prism,'premium']
  ];
  choices.forEach(([name,ok,req],i)=>{
    button(suits,ok?name:name+' · '+req,()=>{save.suit=i;persist(true);club(code)},save.suit===i?'chosen':'').disabled=!ok;
  });
  const row=block(panel,'','div','row');
  button(row,'Daily challenge',startDaily,'go');
  button(row,'Build a level',openLab);
  button(row,'Worlds',()=>show('worlds'));
  for(const [sku,label] of [['axiom_prism','Prism suit'],['axiom_supporter','Supporter · all worlds + Prism']]){
    const price=config.prices?.[sku];
    if(price&&!save.prism&&(sku!=='axiom_supporter'||!save.full)){
      const buy=button(row,label+' · '+price,async()=>{
        buy.disabled=true;const r=await purchase(sku);buy.disabled=false;
        if(r.ok&&r.prism){grant(r);if(buy.isConnected)club(code)}
        else if(r.error!=='cancelled')toastMsg('Unable to confirm purchase. Try Restore in Settings.');
      });
    }
  }
  if(code)block(panel,'Your proof is saved. Share the level code from Workshop.');
  online(root,code,startLevel,openLab,()=>club(code));
}

function recordError(kind:string){
  if(!save.settings.diagnostics)return;
  const key=(current==='game'?lvl?.id:current)+' '+kind;
  save.errors[key]=(save.errors[key]||0)+1;persist();
}
window.addEventListener('error',()=>recordError('error'));
window.addEventListener('unhandledrejection',()=>recordError('rejection'));
/* ================= boot ================= */
(window as any).__axiom = { ALL_LEVELS, startLevel: (id: string) => startLevel(ALL_LEVELS.find(l => l.id === id)!), get sim() { return sim; }, get laws() { return laws; }, save, show, openBuilder };
show('title');
