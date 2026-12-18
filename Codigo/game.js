import {scene,box,glow,mat,render} from './world.js';
import {fighter} from './fighters.js';
import {Match,controls,roster} from './match.js';
import {shots} from './effects.js';

const $=s=>document.querySelector(s),colors=[0x45ffef,0xff7130];
const keyLabels=[['A','D','W','S','F','G','H','R'],['←','→','↑','↓','J','K','L','I']];
const game=new Match(event);
const icons=[
  'M15 2H31L21 13H29L6 34L13 20H4Z',
  'M19 1Q22 9 29 15Q36 29 21 34Q27 27 19 19Q19 26 15 28L13 23Q10 29 15 34Q-1 29 6 12L10 18Q18 10 19 1',
  'M17 2L23 2L19 10Q33 7 35 20Q36 35 18 33Q0 35 1 20Q2 9 16 10ZM8 21H15L12 15ZM21 21H28L24 15ZM8 24Q18 36 28 24Q18 29 8 24',
  'M3 2L14 10H22L33 2L31 25L18 34L5 25ZM7 16L10 22L16 23L15 20ZM29 16L21 20L20 23L26 22Z',
  'M1 1L12 13L18 10L24 13L35 1L32 17L27 21L25 31L18 35L11 31L9 21L4 17ZM10 16L12 21L16 22L15 19ZM26 16L21 19L20 22L24 21Z'
];
const hex=n=>'#'+n.toString(16).padStart(6,'0');
roster.forEach((spec,id)=>{
  $('#roster').insertAdjacentHTML('beforeend',`<div class="tile" style="--hue:${hex(spec.color)}">
    <svg viewBox="0 0 36 36"><path fill-rule="evenodd" d="${icons[id]}"/></svg>
    <span class="display">${spec.name}</span>${[0,1].map(i=>`<button style="--c:var(--${i?'b':'a'})" aria-label="J${i+1}: ${spec.name}">J${i+1}</button>`).join('')}</div>`);
  $('#roster').lastElementChild.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>choose(i,id));
});
const views=[0,1].map(i=>{
  const side=i?'two':'one';
  const tag=`<div class="tag">J${i+1}</div>`;
  $('#picker').insertAdjacentHTML('beforeend',`<div class="choice ${i?'right':'left'}">
    <div class="who"><button aria-label="Anterior J${i+1}">‹</button>${tag}<strong class="display"></strong><button aria-label="Siguiente J${i+1}">›</button></div>
    <div class="signature display"><small></small><span></span></div></div>`);
  const choice=$('#picker').lastElementChild;
  choice.querySelectorAll('button').forEach((btn,n)=>btn.onclick=()=>choose(i,game.ids[i]+(n?1:-1)));
  $('#hud').insertAdjacentHTML('beforeend',`<div class="team ${side}">
    <div class="name">${tag}<div class="display"></div><div class="dots"><i></i><i></i></div></div>
    <div class="life"><div class="rail"><div class="damage"></div><div class="hp"></div></div></div>
    <div class="sub"><div class="meter"><i></i></div><b>ENERGÍA</b><span></span></div><div class="status"></div></div>`);
  const key=n=>`<kbd id="${controls[i][n]}">${keyLabels[i][n]}</kbd>`;
  $('footer').insertAdjacentHTML('beforeend',`${i?'<div class="divider"></div>':''}<div class="keys ${side}">${tag}
    <span>${key(0)}${key(1)}Mover</span>${['Salto','Bajo','Puño','Patada','Pulso','Def.'].map((x,j)=>`<span>${key(j+2)}${x}</span>`).join('')}</div>`);
  const team=$('.team.'+side);
  return {choice,team,models:[],status:team.querySelector('.status'),energy:team.querySelector('.sub b'),hp:team.querySelector('.hp'),damage:team.querySelector('.damage'),meter:team.querySelector('.meter i'),amount:team.querySelector('.sub span'),dots:team.querySelectorAll('.dots i'),combo:$(i?'#rightCombo':'#leftCombo')};
});
function updateRoster(){
  for(const p of game.ps){
    const i=p.i,v=views[i],spec=roster[p.id];
    v.models[p.id]??=fighter(p.id);
    v.models.forEach((model,n)=>model.show(p.id===n));
    v.choice.querySelector('strong').textContent=v.team.querySelector('.display').textContent=spec.name;
    v.choice.querySelector('small').textContent=spec.style.toUpperCase()+'  /  DEFINITIVA';
    v.choice.querySelector('span').textContent=spec.ultimate.toUpperCase();
    p.x=-p.face*2.42;p.preview=true;
    v.notice='';v.until=0;
  }
  document.querySelectorAll('.tile').forEach((tile,n)=>{
    tile.classList.toggle('chosen',game.ids.includes(n));
    tile.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(game.ids[i]===n)));
  });
}
function choose(i,id){
  if(game.mode!=='ready')return;
  document.activeElement.blur();soundOn();
  game.ids[i]=(id+roster.length)%roster.length;
  game.select();updateRoster();
  tone(260+game.ids[i]*50,550,.105,.066,'triangle');
}
updateRoster();
let ac,muted=false;
function soundOn(){
  if(!window.AudioContext||muted)return;
  ac??=new AudioContext();
  if(ac.state==='suspended')ac.resume();
}
function tone(hz,to,len,amp=.08,shape='sine',delay=0){
  if(!ac||muted)return;
  const t=ac.currentTime+delay,osc=ac.createOscillator(),g=ac.createGain();
  osc.type=shape;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  osc.connect(g).connect(ac.destination);osc.start(t);osc.stop(t+len);
}
function noise(len,amp,hz){
  if(!ac||muted)return;
  const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*amp*(1-i/data.length)**3;
  const n=ac.createBufferSource(),filter=ac.createBiquadFilter();n.buffer=buf;filter.frequency.value=hz;
  n.connect(filter).connect(ac.destination);n.start();
}
const sparkPool=Array.from({length:70},()=>{
  const o=box(scene,mat(0xffdd93,false),0,0,0,1,1,1);o.visible=false;return o;
});
const burst=glow(scene,0xffce79,0,0,0,2.6,2.6,0);
let shake=0,flashLeft=0,clock=0,paused=false,superTime=0,returnToFight=false;
function impact(x,y,color){
  burst.position.set(x,y,.73);burst.material.color.set(color);burst.material.opacity=1.5;
  let count=0;
  for(const o of sparkPool){
    if(o.visible)continue;
    const ang=Math.random()*Math.PI*2,s=2+Math.random()*6;
    o.position.set(x,y,.6);o.rotation.z=ang;
    o.material=mat(count%2?color:0xfffde3,false);
    o.visible=true;o.userData={life:.14+Math.random()*.16,vx:Math.cos(ang)*s,vy:Math.sin(ang)*s};
    if(++count>=22)break;
  }
}
function flash(text,seconds){
  $('#flash').textContent=text;$('#flash').style.opacity=1;flashLeft=seconds;
}
function overlay(label,title,next){
  $('#overlay').hidden=false;$('#label').textContent=label;$('#title').textContent=title;
  $('#next').textContent=next;
}
function notice(p,msg){
  views[p.i].notice=msg;views[p.i].until=clock+.52;
}
function event(kind,p,move,face){
  switch(kind){
    case 'round':
      if(document.hidden||!document.hasFocus())setPaused(true);
      flash('¡LUCHAD!',.69);
      tone(494,494,.34,.1,'triangle');tone(740,740,.54,.11,'triangle',.12);break;
    case 'attack':
      if(p.act.kind==='ultra'){
        const spec=roster[p.id];superTime=.81;$('#super').hidden=false;
        $('#super small').textContent=`J${p.i+1}  /  ${spec.name}`;
        $('#super span').textContent=spec.ultimate.toUpperCase();
        $('#super span').style.color=hex(spec.color);
        tone(63,560,.53,.17,'triangle');tone(145,1200,.48,.1);
      }else if(p.act.kind==='pulse')tone(134,862,.36,.09,'triangle');
      else noise(.18,.29,1050);break;
    case 'jump':tone(105,300,.18,.035);break;
    case 'empty':notice(p,'NECESITAS '+move+' %');tone(104,80,.11,.06,'triangle');break;
    case 'fire':
      if(p.act.kind==='ultra'){shake=.18;tone(200,26,.72,.32);noise(.58,.37,1720)}
      tone(804,85,.4,.12,'triangle');noise(.38,.17,2500);break;
    case 'clash':impact(p.x,p.y,0xffdf7a);noise(.25,.32,3800);tone(270,30,.36,.23);break;
    case 'block':case 'hit':{
      const block=kind==='block';
      shake=block?.046:move.kind==='punch'?.108:move.kind==='ultra'?.34:.21;
      const low=move.level==='low';
      notice(p,block?'BLOQUEO':low?'GOLPE BAJO':move.level==='high'?'GOLPE ALTO':move.kind==='ultra'?'¡DEFINITIVA!':'PULSO');
      impact(p.x-face*(block?.65:.23),p.y+(low?.52:move.kind==='punch'?1.86:1.58),block?colors[p.i]:0xffbc45);
      tone(block?620:173,block?125:34,.26,block?.11:.29,block?'triangle':'sine');noise(.21,block?.23:.57,block?5600:2450);break;
    }
    case 'finish':{
      $('#super').hidden=true;
      const final=game.mode==='over',text=p?`GANA J${p.i+1} · ${roster[p.id].name}`:'EMPATE';
      const result=game.time<=0?'TIEMPO':'K.O.';
      if(final){
        $('#flash').style.opacity=0;
        overlay(`FIN DEL DUELO  ·  ${game.ps[0].wins}  —  ${game.ps[1].wins}`,text,'INTRO  ↵   REVANCHA');
      }else flash(p?`${result}  /  ${text}`:text,1.97);
      [293,370,440,587].forEach((v,i)=>tone(v,v,.55,.13,'triangle',i*.105));break;
    }
  }
}
function setPaused(value){
  if(game.mode!=='fight')return;
  paused=value;game.held.clear();game.ps.forEach(p=>p.buffer=null);
  $('#bars').style.display=paused?'none':'block';$('#resume').style.display=paused?'block':'none';
  if(paused)overlay('PULSO  /  DUELO LOCAL','PAUSA','INTRO  ↵   SEGUIR');
  else $('#overlay').hidden=true;
}
function start(){
  soundOn();
  if(paused){setPaused(false);return}
  if(game.mode==='ready'||game.mode==='over'){
    $('#overlay').hidden=true;$('#ui').classList.remove('picking');game.reset(true);event('round');
  }
}
function selection(){
  if(!paused&&game.mode!=='over')return;
  if(paused)setPaused(false);
  $('#overlay').hidden=true;$('#super').hidden=true;$('#ui').classList.add('picking');
  shake=0;burst.material.opacity=0;for(const o of sparkPool)o.visible=false;
  game.select();updateRoster();
}
function guide(){
  if($('#manual').hidden){
    returnToFight=game.mode==='fight'&&!paused;
    if(returnToFight)setPaused(true);
    $('#manual').hidden=false;
  }else{
    $('#manual').hidden=true;
    if(returnToFight)setPaused(false);
  }
}
function audio(){
  muted=!muted;$('#waves').style.display=muted?'none':'block';$('#muted').style.display=muted?'block':'none';
  if(!muted){soundOn();tone(442,662,.15)}
}
for(const [id,fn] of Object.entries({start,next:start,audio,help:guide,done:guide,pickHelp:guide,switch:selection,pause:()=>setPaused(!paused),
  full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{flash('PULSA F11',1.3)}}})){
  $('#'+id).onclick=e=>{e.currentTarget.blur();fn()};
}
const codes=new Set(controls.flat());
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const code=e.code;
  if(!codes.has(code)&&!['Enter','NumpadEnter','KeyM','KeyP','KeyV','KeyC','Escape'].includes(code))return;
  if(e.target instanceof HTMLButtonElement&&code==='Enter')return;
  e.preventDefault();if(e.repeat)return;
  if(code==='KeyC'){guide();return}
  if(!$('#manual').hidden){if(['Escape','Enter','NumpadEnter'].includes(code))guide();return}
  if(code==='KeyV'){selection();return}
  if(code==='KeyM'){audio();return}
  if(code==='KeyP'||code==='Escape'){setPaused(!paused);return}
  if(code==='Enter'||code==='NumpadEnter'){start();return}
  if(game.mode==='ready'){
    controls.forEach((keys,i)=>{
      const n=keys.indexOf(code);if(n===0||n===1)choose(i,game.ids[i]+(n?1:-1));
    });
    return;
  }
  if(!paused)game.press(code);
});
window.addEventListener('keyup',e=>game.held.delete(e.code));
window.addEventListener('blur',()=>setPaused(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPaused(true)});
function text(o,v){if(o.textContent!==v)o.textContent=v}
function frame(dt){
  if(!paused&&$('#manual').hidden){
    for(let remain=dt;remain>0;remain-=1/120)game.step(Math.min(1/120,remain));
    if(game.freeze<=0)clock+=dt;
    shake=Math.max(0,shake-dt*1.27);
    burst.material.opacity=Math.max(0,burst.material.opacity-dt*8.5);
    for(const o of sparkPool)if(o.visible){
      const v=o.userData;v.life-=dt;v.vy-=dt*9;
      o.position.x+=dt*v.vx;o.position.y+=dt*v.vy;
      o.visible=v.life>0;o.scale.set(Math.max(0,v.life)*1.4,.027,.027);
    }
    if((flashLeft-=dt)<=0)$('#flash').style.opacity=0;
    if((superTime-=dt)<=0)$('#super').hidden=true;
  }
  for(const p of game.ps){
    const v=views[p.i];v.models[p.id].pose(p,clock);
    v.hp.style.transform=`scaleX(${p.hp/100})`;v.damage.style.transform=`scaleX(${(p.hp+p.blue)/100})`;
    v.meter.style.transform=`scaleX(${p.energy/100})`;
    v.team.classList.toggle('charged',p.energy>=100);
    text(v.energy,p.energy>=100?'DEFINITIVA':'ENERGÍA');
    text(v.amount,p.energy>=100?`[ ${keyLabels[p.i][7]} ]`:`${Math.floor(p.energy)}%`);
    text(v.status,p.lock>0?`ESPERA · ${(Math.ceil(p.lock*10)/10).toFixed(1)} s`:v.until>clock?v.notice:p.guard?(p.low?'GUARDIA BAJA':'GUARDIA ALTA'):p.healing?'+ VIDA':p.low?'BAJO':'');
    text(v.combo,p.combo>=2?`${p.combo} GOLPES`:'');
    v.dots.forEach((d,i)=>d.classList.toggle('won',i<p.wins));
  }
  for(const code of codes)$('#'+code).classList.toggle('on',game.held.has(code));
  shots(game,clock);
  text($('#round'),'RONDA '+game.round);text($('#time'),String(Math.ceil(game.time)).padStart(2,'0'));
  $('#time').style.color=game.time<10?'#ff805a':'';
  render(paused?0:dt,...game.ps,paused?0:shake);
}
let last=performance.now();
function loop(now){
  frame(Math.min(.1,Math.max(0,(now-last)/1000)));last=now;requestAnimationFrame(loop);
}
loop(last);
