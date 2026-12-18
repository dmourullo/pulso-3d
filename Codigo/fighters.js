import * as T from 'three';
import {scene,group,box,ball,tube,mat,mesh,batch,glow,shadow,vec} from './world.js';
import {plush} from './pumpkin.js';
import {roster} from './match.js';

const dark=0x14182b,carbon=0x282e46,edge=0x545a74,white=0xdee5f3;
const up=vec(0,1,0);
const lerp=T.MathUtils.lerp;
function link(part,a,b){
  const dir=b.clone().sub(a);
  part.position.copy(a);part.scale.y=dir.length();
  part.quaternion.setFromUnitVectors(up,dir.normalize());
}
function bend(a,b,length,pole){
  const n=b.clone().sub(a), d=n.length();n.normalize();
  const off=Math.sqrt(Math.max(.0005,length*length-d*d*.25));
  return a.clone().lerp(b,.5).addScaledVector(pole.addScaledVector(n,-pole.dot(n)).normalize(),off);
}
export function fighter(id){
  const heavy=id===1||id===4,nix=id===3,atlas=id===4;
  const color=[0x07bdbd,0xf34120,0xff6514,0x8b45ca,0x277453][id],trim=roster[id].color;
  const led=mat(id===1?0xffbf49:trim,false),eye=mat(heavy?0xfff2ad:0xd1ffff,false);
  const root=group(scene),body=group(root),torso=group(body),head=group(body),belt=group(body),shade=shadow();
  const size=atlas?1.19:heavy?1.09:nix?.91:1;
  const ribbons=[],limbs=[];
  const pumpkin=id===2?plush(body,head):null;
  function armor(){
  tube(torso,dark,0,.30,0,.31,.225,.65,8);
  for(let i=0;i<3;i++){
    const y=.12+i*.126;
    box(torso,i===0?carbon:dark,0,y,.16,.40+i*.04,.116,.16,.045).rotation.x=-.2;
    box(torso,edge,0,y+.036,.238,.26,.015,.026);
  }
  tube(torso,carbon,0,.57,0,.45*size,.27,.44,8).scale.z=.72;
  box(torso,color,0,.668,0,.83*size,.32,.56,.125);
  for(const s of [-1,1]){
    box(torso,heavy?color:white,s*.208,.62,.228,.414,.266,.194,.06).rotation.z=s*.32;
    box(torso,carbon,s*.202,.48,.244,.384,.085,.092,.024).rotation.z=s*.34;
    box(torso,led,s*.17,.5,.3,.265,.038,.018).rotation.z=s*.35;
  }
  box(torso,dark,0,.631,.332,.14,.14,.035,.02).rotation.z=Math.PI/4;
  box(torso,led,0,.631,.353,.077,.077,.014).rotation.z=Math.PI/4;
  tube(torso,dark,0,.85,0,.166,.184,.29);
  tube(torso,heavy?carbon:color,0,.81,0,.277,.316,.136,10).scale.z=.89;
  tube(torso,led,0,.856,0,.274,.275,.024).scale.z=.88;
  box(belt,carbon,0,-.045,0,.61,.32,.45,.1);
  box(belt,dark,0,.05,0,.64,.135,.5,.05);
  box(belt,trim,0,.059,.25,.195,.113,.045,.02);
  for(const s of [-1,1]){
    box(belt,color,s*.3,-.06,0,.128,.27,.416,.045).rotation.z=s*.24;
    box(belt,led,s*.32,0,.203,.072,.032,.024);
  }
  box(head,carbon,0,0,0,.505,.504,.48,.125);
  box(head,heavy?color:white,0,.096,-.025,.545,.394,.515,.114);
  box(head,dark,0,.017,.156,.523,.241,.296,.077);
  box(head,0x090c1e,0,.01,.24,.44,.145,.157,.04);
  box(head,heavy?carbon:white,0,-.152,.18,.366,.155,.22,.057);
  box(head,heavy?dark:color,0,-.137,.28,.128,.142,.053,.026);
  for(const s of [-1,1]){
    box(head,led,s*.118,.03,.323,.205,.058,.019,.008).rotation.z=s*.18;
    box(head,eye,s*.113,.027,.335,.163,.023,.012).rotation.z=s*.18;
    box(head,color,s*.143,.153,.23,.294,.137,.105,.03).rotation.z=s*.19;
    tube(head,dark,s*.268,-.011,-.044,.133,.133,.08).rotation.z=Math.PI/2;
    tube(head,color,s*.314,-.011,-.044,.101,.101,.038,8).rotation.z=Math.PI/2;
    tube(head,led,s*.336,-.011,-.044,.062,.062,.012,8).rotation.z=Math.PI/2;
    if(nix){
      tube(head,color,s*.18,.298,-.07,0,.149,.325,4).rotation.z=-s*.34;
      tube(head,led,s*.19,.314,.016,0,.078,.208,4).rotation.z=-s*.34;
      for(let k=0;k<2;k++)box(head,led,s*.223,-.061-k*.048,.26,.133,.018,.021).rotation.z=s*.21;
    }else if(atlas){
      tube(head,0xf3b749,s*.352,.151,.01,.081,.113,.245,8).rotation.z=-s*.93;
      tube(head,0xffe29a,s*.447,.318,.01,.004,.085,.258,8).rotation.z=-s*.18;
      box(head,0xe5a52e,s*.139,.151,.3,.288,.092,.103,.024).rotation.z=s*.28;
    }else if(!heavy){
      box(head,color,s*.242,.22,-.124,.079,.147,.431,.033).rotation.x=.51;
      box(head,led,s*.284,.24,-.154,.017,.042,.273).rotation.x=.51;
    }else{
      box(head,carbon,s*.155,-.15,.275,.044,.091,.04).rotation.z=-s*.32;
    }
  }
  if(atlas){
    tube(head,0xe9a337,0,-.179,.327,.056,.056,.085,8).rotation.x=Math.PI/2;
    for(const s of [-1,1])box(torso,0xe3a12e,s*.283,.622,.305,.435,.202,.091,.045).rotation.z=s*.28;
  }else if(heavy){
    for(let i=0;i<4;i++)box(head,i===0?trim:dark,0,.31-i*.009,.153-i*.124,.123,.17,.112,.021).rotation.x=-.24;
  }else box(head,color,0,.252,0,.091,.1,.46,.03);
  for(const p of [torso,belt,head])batch(p);
  glow(head,trim,0,.02,.37,.61,.29,.51);
  if(!heavy)for(let i=0;i<2;i++){
    const g=group(body);
    box(g,nix?(i?0xff78f1:0x932bc4):(i?0xffbd32:0xff6d28),-.47,0,0,.98,.122-i*.045,.048,.018);
    box(g,white,-.85,0,0,.044,.122-i*.045,.05);
    ribbons.push(g);
  }
  for(const s of [-1,1]){
    const thigh=group(body),shin=group(body),foot=group(body),knee=group(body);
    const shoulder=group(body),upper=group(body),lower=group(body),hand=group(body);
    tube(thigh,dark,0,.5,0,.152,.187,.99);
    tube(thigh,carbon,0,.46,0,.196,.228,.65,8);
    box(thigh,heavy?color:white,.077,.51,-s*.091,.289,.49,.238,.069);
    tube(thigh,dark,0,.78,0,.2,.207,.118,8);
    tube(thigh,trim,0,.695,0,.205,.205,.058,8);
    ball(knee,dark,0,0,0,.173);
    box(knee,heavy?trim:color,.111,.008,0,.202,.28,.29,.066).rotation.z=.22;
    tube(shin,dark,0,.5,0,.12,.148,1);
    tube(shin,color,0,.48,0,.148,.213,.624,8);
    box(shin,heavy?carbon:white,.104,.458,0,.145,.535,.266,.06).rotation.z=.076;
    box(shin,led,.02,.483,-s*.17,.075,.38,.028,.012);
    tube(shin,carbon,0,.83,0,.167,.174,.118,10);
    tube(shin,trim,0,.89,0,.161,.162,.055,10);
    box(foot,dark,.086,-.11,0,.565,.134,.35,.052);
    box(foot,color,.061,-.018,0,.495,.231,.341,.089);
    box(foot,heavy?carbon:white,.237,-.041,0,.261,.154,.349,.057);
    box(foot,led,.068,-.085,0,.506,.035,.354,.016);
    ball(shoulder,dark,0,0,0,.233*size);
    box(shoulder,color,0,.035,0,.425*size,.387*size,.448*size,.129);
    box(shoulder,heavy?trim:white,0,.119,0,.442*size,.22*size,.449*size,.092);
    if(heavy)box(shoulder,color,0,.191,0,.484,.137,.506,.054);
    if(atlas){
      box(shoulder,0xefaf37,0,.123,0,.556,.209,.578,.065);
      tube(shoulder,0xffe392,0,.28,0,.015,.093,.211,6);
      tube(lower,0xe8b24a,0,.46,0,.265,.282,.629,8);
    }
    for(let i=0;i<2;i++)box(shoulder,dark,-.071+i*.095,.075,-s*.224*size,.052,.121,.03,.011).rotation.z=-.37;
    tube(upper,dark,0,.5,0,.122,.156,.99);
    tube(upper,carbon,0,.53,0,.151,.184,.471,10);
    tube(upper,trim,0,.738,0,.148,.153,.093);
    ball(upper,dark,0,.98,0,.139,.33,.139);
    tube(lower,dark,0,.5,0,.132,.135,1);
    tube(lower,color,0,.49,0,.166*size,.21*size,.633,8);
    tube(lower,heavy?carbon:white,0,.305,0,.207*size,.203*size,.272,8);
    tube(lower,dark,0,.785,0,.16*size,.181*size,.148,10);
    tube(lower,led,0,.82,0,.168*size,.171*size,.061,10);
    box(hand,dark,0,0,0,.337,.366,.338,.087);
    box(hand,color,.048,.053,0,.342,.332,.37,.081);
    for(let i=0;i<3;i++)box(hand,heavy?trim:white,.192,.073,.115-i*.115,.096,.23,.099,.035);
    box(hand,carbon,.032,-.051,s*.164,.227,.152,.127,.048);
    hand.scale.setScalar(size);
    for(const g of [thigh,shin,foot,knee,shoulder,upper,lower,hand])batch(g);
    const aura=glow(hand,trim,.13,0,0,1.55,1.55);
    limbs.push({s,thigh,shin,foot,knee,shoulder,upper,lower,hand,aura});
  }
  }
  if(!pumpkin)armor();
  const guard=mesh(root,new T.SphereGeometry(1,24,18),new T.MeshBasicMaterial({color:trim,transparent:true,opacity:.22,depthWrite:false}),.69,1.37,0);
  guard.scale.set(.19,1.04,.77);
  const rim=mesh(root,new T.TorusGeometry(.88,.018,6,40),led,.7,1.37,0);rim.rotation.y=Math.PI/2;rim.scale.set(.86,1.16,1);
  function pose(p,t){
    const action=p.act?.kind, u=p.act?p.act.t/p.act.duration:0;
    const power=p.act?Math.sin(Math.PI*.5*Math.min(1,u/p.act.peak,Math.max(0,(1-u)/(.91-p.act.peak))))**2:0;
    const jab=action==='punch'?power:0,kick=action==='kick'?power:0,special=p.act?.cost?power:0;
    const step=Math.sin(p.stride),walk=p.walk, jump=Math.min(1,p.y*2.2);
    const block=p.guard?1:0, hurt=Math.min(1,p.stun*9),fall=p.fall;
    const breath=Math.sin(t*3.7+id*1.7);
    root.position.set(p.x,p.y,0);root.scale.x=p.face;
    shade.position.set(p.x,.012,0);shade.scale.setScalar(1-.19*jump+.24*fall);
    const lift=1.16+.034*breath-.075*walk*Math.abs(step)-.12*block-.076*hurt+.084*kick-(p.low?.45:0);
    const lean=.105+.22*jab+.12*special-.33*kick-.36*hurt+.13*block;
    const hip=vec(.11*jab+.135*kick-.085*hurt,lift,0);
    body.rotation.z=fall*Math.PI*.5;body.position.set(.89*fall,.22*fall,0);
    guard.visible=rim.visible=!!block;
    guard.position.y=rim.position.y=p.low?.72:1.47;
    guard.scale.y=p.low?.68:1.01;rim.scale.y=guard.scale.y/.88;
    guard.material.opacity=p.blockFlash>0?.65:.15+.045*breath;
    if(pumpkin){
      pumpkin(p,t,lift,lean,jab,kick,special,block,hurt,jump,walk,step,link);return;
    }
    torso.position.copy(hip);torso.rotation.set(0,.78+.8*jab-.33*kick+.64*special,-lean,'ZXY');
    belt.position.copy(hip);belt.rotation.y=.8+kick*.56;
    head.position.set(hip.x+Math.sin(lean)*1.04+.06,hip.y+Math.cos(lean)*1.055-.054*block,0);
    head.rotation.set(.026,(p.preview?.65:1.1)+.09*jab-.16*hurt,-.09-.09*block+.21*hurt,'ZXY');
    ribbons.forEach((g,i)=>{
      g.position.copy(head.position);g.position.y-=.24;g.position.z=-.085;
      g.rotation.z=.2+i*.28+.086*Math.sin(t*5+i)+.22*jump-.28*walk;
      g.scale.x=1-i*.21;
    });
    for(const {s,thigh,shin,foot,knee,shoulder,upper,lower,hand,aura} of limbs){
      const near=s<0, k=near?0:kick, arm=near===(p.act?.index!==2)?jab:0;
      const ankle=vec(s*(.60+step*.327*walk),.176+walk*Math.max(0,-step*s)*.23,-s*.24);
      ankle.y+=jump*(near?.19:.51);ankle.x+=jump*(near?.27:-.13);
      ankle.x=lerp(ankle.x,near?-.105:1.46,kick);
      ankle.y=lerp(ankle.y,p.low?.254:1.68,k);
      const joint=hip.clone().add(vec(s*.129,-.062,-s*.169));
      const mid=bend(joint,ankle,.54,vec(1,0,-s*.36));
      link(thigh,joint,mid);link(shin,mid,ankle);knee.position.copy(mid);
      foot.position.copy(ankle);foot.rotation.set(0,s*.29,.11*jump+k*.62);
      const a=vec(s*.448*size,.66,.004).applyEuler(torso.rotation).add(hip);
      shoulder.position.copy(a);shoulder.rotation.z=near?.14:-.17;
      const wrist=vec(near?.455:.745,near?1.86:1.66,near?.398:-.124);
      wrist.x+=.047*breath+s*.08*walk*step;
      wrist.y+=lift-1.16+.042*Math.cos(t*3.7+s);
      wrist.lerp(vec(.58,(near?1.91:1.55)-(p.low?.61:0),-s*.244),block);
      wrist.lerp(vec(near?-.4:.28,(near?1.39:1.89)-(p.low?.45:0),-s*.391),kick);
      wrist.lerp(vec(1.5,p.low?.545:1.93,.18),arm);
      wrist.lerp(vec(1.13,1.62-s*.118,-s*.17),special);
      wrist.lerp(vec(-.34+s*.27,1.39,-s*.51),hurt);
      const elbow=bend(a,wrist,.469,vec(-.44,-1,-s*.58));
      link(upper,a,elbow);link(lower,elbow,wrist);hand.position.copy(wrist);
      hand.rotation.z=.62-arm*.62-special*.46;
      aura.visible=special>.13||arm>.7;
      aura.material.opacity=.83*special+.27*arm;
    }
  }
  return {pose,show(value){root.visible=shade.visible=value}};
}
