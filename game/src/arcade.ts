import { config, share } from './bridge';
import { save, persist, today } from './state';
import { button, block, loadDraft } from './workshop';
import { dailyLevel, decode } from './modes';
import { Level, Sim } from './engine/core';
import { ALL_LEVELS } from './levels';

type Room={id:string;mode:'race'|'coop';mine:boolean;closed:boolean;wait:number|null;
  a:string|null;b:string|null;incoming:string;outgoing:string;age:number|null;since:number|null};
let token='',room:Room|undefined,timer=0,epoch=0,started=false,received=0;
const base=config.onlineUrl?.replace(/\/$/,'');
async function api(path:string,data:object){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
  try{
    const res=await fetch(base+path,{method:'POST',headers:{apikey:config.anonKey,
      ...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},
      body:JSON.stringify(data),signal:controller.signal});
    if(!res.ok){
      if(res.status===401)token='';
      throw Error('Connection failed. Check your session or try again.');
    }
    return await res.json();
  }finally{clearTimeout(timeout)}
}
const rpc=(op:string,arg:object={})=>api('/rest/v1/rpc/axiom_arcade',{op,arg});
export function disconnect(){
  clearTimeout(timer);epoch++;
  if(room&&!room.closed)void rpc('leave',{id:room.id}).catch(()=>{});
  room=undefined;started=false;
}
export function duel(){return !!room&&started}
export function outcome(){
  if(!room)return 'Offline';
  const {a,b,mine,mode,closed}=room;
  if(mode==='coop'&&a&&b)return 'Team victory!';
  if(mode==='race'&&(a||b)){
    const firstA=!!a&&(!b||a<=b);
    return firstA===mine?'You won the race!':'Rival finished first';
  }
  if(closed)return 'Room closed';
  if(mode==='coop'&&(a||b))return (mine?a:b)?'Waiting for partner':'Partner finished';
  return mode==='race'?'Law Wars':'Team relay';
}
export async function finish(){
  const id=room?.id;
  if(!id)return;
  const r=await rpc('finish',{id});
  if(room?.id===id){room=r;received=performance.now()}
}
function age(s:number|null){return s===null?Infinity:s+(performance.now()-received)/1000}
export function onlineStep(sim:Sim,keys:{L:boolean;R:boolean;J:boolean}){
  const p=sim.phys;
  const active=room&&age(room.age)<4&&!(room.outgoing==='shield'&&age(room.since)<5)?room.incoming:'';
  if(active==='heavy'||active==='slow'||active==='mirror'||active==='boost'){
    sim.phys={...p,g:active==='heavy'?p.g*1.7:p.g,rev:active==='mirror'?!p.rev:p.rev,
      speed:active==='boost'?p.speed*1.5:active==='slow'?p.speed*.55:p.speed};
  }
  sim.step({left:keys.L,right:keys.R,jump:keys.J});
  if(sim.phys!==p&&active&&sim.events.indexOf('decree')<0)sim.phys=p;
}
function mountMatch(){
  const hud=document.getElementById('match')!;
  hud.hidden=false;hud.replaceChildren();
  const status=block(hud,'','span');
  const spells=room?.mode==='coop'?['boost']:['heavy','mirror','slow','shield'];
  for(const spell of spells)button(hud,spell,async()=>{
    if(!room||age(room.since)<10)return;
    try{await rpc('cast',{id:room.id,spell})}catch{status.textContent='Retry'}
  });
  return ()=>{
    if(!room)return;
    const cd=Math.max(0,Math.ceil(10-age(room.since)));
    status.textContent=outcome()+(age(room.age)<4?' · '+room.incoming:'')+(cd?' · '+cd+'s ':' ');
    hud.querySelectorAll('button').forEach(b=>b.disabled=!!cd||room!.closed);
    const result=document.getElementById('rText');
    if(result)result.textContent=outcome();
  };
}
export function online(root:HTMLElement,code:string|undefined,play:(l:Level)=>void,editor:()=>void,refresh:()=>void){
  const box=block(root,'','div','sheet');
  block(box,'Online Arcade','h3');
  if(!base||!config.anonKey){
    block(box,'Offline edition · use Workshop codes to exchange levels. Online rooms need a configured Arcade server.');return;
  }
  const note=block(box,'Sign in by email for cloud progress, shared maps and two-player rooms. Scores use an alias. Published maps are public. Session ends when you close the game.');
  const row=block(box,'','div','row'),output=block(box,'','div');
  function action(name:string,fn:()=>Promise<void>,parent=row){
    const b=button(parent,name,async()=>{
      b.disabled=true;
      try{await fn()}catch(e){note.textContent=e instanceof Error?e.message:'Connection lost.'}
      finally{b.disabled=false}
    });return b;
  }
  const field=(label:string)=>{
    const input=document.createElement('input');input.placeholder=label;input.setAttribute('aria-label',label);row.append(input);return input;
  };
  if(!token){
    const email=field('Email address');email.type='email';
    action('Send code',async()=>{await api('/auth/v1/otp',{email:email.value.trim(),create_user:true});note.textContent='Enter the code sent to your email.'});
    const pin=field('Email code');pin.inputMode='numeric';
    action('Sign in',async()=>{
      const data=await api('/auth/v1/verify',{email:email.value.trim(),token:pin.value.trim(),type:'email'});
      if(data.access_token&&root.contains(box)){token=data.access_token;refresh()}
    });return;
  }
  note.textContent='Cloud sync merges stars and medals. Publishing shares a map only. Race results are casual and self-reported.';
  action('Merge cloud progress',async()=>{
    const data=await rpc('load');
    for(const l of ALL_LEVELS){
      const n=data?.best?.[l.id];
      if([1,2,3].includes(n))save.best[l.id]=Math.max(save.best[l.id]||0,n);
      for(const key of [l.id,'boss-'+l.world])if(data?.medals?.[key]===true)save.medals[key]=true;
    }
    persist(true);
    await rpc('save',{progress:{best:save.best,medals:save.medals}});
    note.textContent='Stars and medals synced.';
  });
  if(code&&save.proofs.includes(code))action('Publish solved map',async()=>{
    await rpc('publish',{code});note.textContent='Submitted to the community.';
  });
  action('Community maps',async()=>{
    const maps=await rpc('maps');output.replaceChildren();
    for(const m of maps){
      try{const d=decode(m.code);const line=block(output,'','div','row');
        button(line,'World '+d.world+' · '+d.slots+' slots · '+m.id.slice(0,6),()=>{loadDraft(m.code);editor()});
        if(m.mine)action('Unpublish',async()=>{await rpc('remove',{id:m.id});line.remove()},line);
      }catch{continue}
    }
    if(!output.children.length)block(output,'No levels yet.');
  });
  const score=save.daily.results[today()];
  if(score)action('Post daily score',async()=>{
    await rpc('score',{date:today(),slots:score.laws,ms:score.ms});note.textContent='Score submitted.';
  });
  action('Seven-day rankings',async()=>{
    const board=await rpc('board',{date:today()});output.replaceChildren();
    if(!board.length)block(output,'No entries yet.');
    for(const x of board)block(output,(x.mine?'You':'Player '+x.tag)+' · '+x.days+' days · '+x.slots+' slots · '+(x.ms/1000).toFixed(1)+'s');
  });
  const pid=field('Private room code');
  async function connect(op:string,mode='race'){
    disconnect();const ticket=epoch;
    const first=await rpc(op,{id:pid.value.trim(),mode});
    if(ticket!==epoch||!root.contains(box))return;
    room=first;row.replaceChildren();output.replaceChildren();
    pid.value=first.id;pid.readOnly=true;row.append(pid);
    if(op==='host')button(row,'Invite',()=>void share(first.id));
    button(row,'Cancel',()=>{disconnect();refresh()});
    let update=()=>{},failures=0;
    async function poll(){
      if(ticket!==epoch||!room)return;
      try{
        const result:Room=await rpc('poll',{id:first.id});
        if(ticket!==epoch||!room)return;
        room=result;received=performance.now();failures=0;
        note.textContent=result.closed?'Room closed':result.wait===null?'Waiting for another player…':'Starting in '+Math.ceil(result.wait)+'s';
        if(!result.closed&&!started&&result.wait!==null&&result.wait<=0){
          started=true;
          const level=dailyLevel(first.id);
          play({...level,id:'match',name:result.mode==='coop'?'Team relay':'Law Wars',text:result.mode==='coop'?'Both players must finish. Boost your partner.':'Finish first. Cast once every 10 seconds.'});
          update=mountMatch();
        }
        update();
        if(result.closed||result.a&&result.b)return;
      }catch{
        if(ticket!==epoch)return;
        note.textContent='Reconnecting…';
        if(++failures>=4){if(room)room.closed=true;update();note.textContent='Room unavailable.';return}
      }
      timer=window.setTimeout(poll,850);
    }
    void poll();
  }
  action('Host race',()=>connect('host'));action('Host co-op',()=>connect('host','coop'));
  action('Join',()=>connect('join'));action('Matchmake',()=>connect('queue'));
  action('Sign out',async()=>{token='';refresh()});
}
