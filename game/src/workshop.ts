import {tr} from './language';
import { Level, Sim } from './engine/core';
import { background, renderWorld, newFX, BW, BH } from './pixel';
import { custom, decode, Draft, encode, validateDraft } from './modes';
import { save, persist } from './state';
import { room } from './levels/build';
import { WORLDS } from './levels';
import { share } from './bridge';

export function button(parent:HTMLElement,label:string,action:()=>void,cls='') {
  const b=document.createElement('button');b.className='b '+cls;b.textContent=tr(label);b.onclick=action;parent.append(b);return b;
}
export function block(parent:HTMLElement,text='',tag='p',cls=''){
  const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node;
}
function blank():Draft{
  const g=room();g[12][2]='P';g[12][21]='G';
  return {world:1,slots:3,ban:false,map:g.map(row=>row.join(''))};
}
export let draft=blank();
export function loadDraft(code:string){draft=decode(code)}
export function rememberDraft(){
  const code=encode(draft);
  save.drafts=[code,...save.drafts.filter(s=>s!==code)].slice(0,32);persist(true);
}
export function prove(){
  rememberDraft();const code=encode(draft);
  save.proofs=[code,...save.proofs.filter(s=>s!==code)].slice(0,32);persist(true);
}
const tiles:Record<string,string>={'.':'Erase','#':'Stone',P:'Player',G:'Ring',R:'Lava',W:'Water',F:'Fire',S:'Spikes',I:'Ice',T:'Wood',B:'Crystal',C:'Crate',K:'Plate',H:'Gate',Y:'Drone ↔',V:'Drone ↕'};
export function workshop(root:HTMLElement,run:(l:Level)=>void,publish:(code:string)=>void){
  const grid=block(root,'','div','editor'),left=block(grid,'','div');
  const canvas=document.createElement('canvas');canvas.width=BW;canvas.height=BH;canvas.id='board';left.append(canvas);
  const ctx=canvas.getContext('2d')!,tools=block(grid,'','div');tools.id='tools';
  const info=block(left,'Drag to paint. Play to test. Reach the ring to share.');
  let pen='#',drawing=false;
  const undo:Draft[]=[];
  const checkpoint=()=>{undo.push({...draft,map:draft.map.slice()});if(undo.length>40)undo.shift()};
  const top=block(tools,'','div','row');
  const theme=button(top,'',()=>{checkpoint();draft.world=draft.world%8+1;draw()});
  const slots=button(top,'',()=>{checkpoint();draft.slots=draft.slots%3+1;draw()});
  const ban=button(top,'',()=>{checkpoint();draft.ban=!draft.ban;draw()});
  const palette=block(tools,'','div','row');
  for(const [id,label] of Object.entries(tiles)){
    const b=button(palette,label,()=>{pen=id;draw()});b.dataset.id=id;
  }
  function draw(){
    theme.textContent=WORLDS[draft.world-1].name;
    slots.textContent=draft.slots+' slots';ban.textContent=draft.ban?'Flips locked':'Flips allowed';
    palette.querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',b.dataset.id===pen));
    ctx.drawImage(background(draft.world),0,0);
    const sim=new Sim(custom(draft));
    ctx.drawImage(renderWorld(sim,newFX(),.4,draft.world),0,0);
    ctx.fillStyle='#a1d5ff38';
    for(let x=16;x<BW;x+=16)ctx.fillRect(x,0,1,BH);
    for(let y=16;y<BH;y+=16)ctx.fillRect(0,y,BW,1);
    const ok=save.proofs.includes(encode(draft));
    send.disabled=post.disabled=!ok;
    info.textContent=ok?'Solved · ready to share':'Drag to paint. Reach the ring to unlock sharing.';
  }
  function paint(e:PointerEvent){
    if(!drawing)return;
    const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*24/r.width),y=Math.floor((e.clientY-r.top)*14/r.height);
    if(x<1||x>22||y<1||y>12||'PG'.includes(draft.map[y][x]))return;
    const map=draft.map.map(row=>'PG'.includes(pen)?row.replace(pen,'.'):row);
    map[y]=map[y].slice(0,x)+pen+map[y].slice(x+1);
    if(!validateDraft({...draft,map})){info.textContent='Maximum 24 moving objects.';return}
    draft.map=map;draw();
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);checkpoint();drawing=true;paint(e)};
  canvas.onpointermove=paint;canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drawing=false};
  const actions=block(left,'','div','row actions');left.prepend(actions);
  button(actions,'Test',()=>{rememberDraft();run(custom(draft))},'go');
  button(actions,'Undo',()=>{draft=undo.pop()||draft;draw()});
  button(actions,'New',()=>{checkpoint();draft=blank();draw()});
  button(actions,'Save',()=>{rememberDraft();list();info.textContent='Saved on this device.'});
  const send=button(actions,'Share',async()=>{const code=encode(draft);input.value=code;if(!(await share(code))){input.focus();input.select()}});
  const post=button(actions,'Publish',()=>publish(encode(draft)));
  const input=document.createElement('textarea');input.placeholder='Paste an AX2 level code';input.maxLength=360;input.rows=2;tools.append(input);
  button(tools,'Import code',()=>{try{checkpoint();loadDraft(input.value);draw()}catch{info.textContent='Invalid AX2 code. Check that the whole code was copied.'}});
  block(tools,'Recent designs · last 32','h3');const saved=block(tools,'','div','row');
  function list(){saved.replaceChildren();save.drafts.forEach((code,i)=>{
    button(saved,'#'+(i+1)+' '+WORLDS[decode(code).world-1].name,()=>{checkpoint();loadDraft(code);draw()});
  })}
  list();draw();
}
