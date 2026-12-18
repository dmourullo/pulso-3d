import * as T from 'three';
import {scene,group,ball,mesh,mat,glow,tube,vec} from './world.js';
import {pumpkinHead} from './pumpkin.js';
import {roster} from './match.js';

function projectile(id){
  const g=group(scene),color=id<0?[0x45ffef,0xff7130][-1-id]:roster[id].color;
  const light=mat(color,false),white=mat(0xfff6cc,false);
  const trail=group(g);
  if(id<0){
    ball(g,white,0,0,0,.265,.194,.194);
    for(let i=0;i<4;i++)ball(g,light,-.36-.05*i,(i-1.5)*.094,0,.29+Math.random()*.26,.037,.04);
  }else{
    const ring=(r,thickness,m=light)=>mesh(trail,new T.TorusGeometry(r,thickness,8,56),m);
    if(id===0){
      ball(g,white,-1,0,0,1.45,.155,.155);
      for(let j=-1;j<=1;j+=2){
        const path=new T.CatmullRomCurve3(Array.from({length:15},(_,i)=>vec(.14-i*.18,j*(.16+Math.random()*.29),.06)));
        mesh(g,new T.TubeGeometry(path,28,.036,5,false),light);
      }
      ring(.45,.05).rotation.y=.89;
    }
    if(id===1){
      ball(g,white,0,0,0,.55);
      for(let j=0;j<3;j++)ring(.65+j*.06,.052).rotation.x=j*.87;
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9;
        ball(trail,light,.65*Math.cos(a),.65*Math.sin(a),0,.31,.092,.116).rotation.z=a-.82;
      }
    }
    if(id===2){
      const jack=group(g);pumpkinHead(jack,false);jack.scale.setScalar(1.31);jack.rotation.y=.3;
      ring(.81,.032);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        const o=group(trail,.81*Math.cos(a),.81*Math.sin(a),0);o.rotation.z=a;
        for(const j of [0,1])ball(o,white,0,0,0,.037,.162,.032).rotation.z=j*Math.PI/2;
      }
    }
    if(id===3){
      for(let j=0;j<3;j++){
        const o=mesh(g,new T.TorusGeometry(.77,.059,9,42,Math.PI),j===1?white:light,-j*.17,0,0);o.rotation.z=-Math.PI*.5;
      }
      ring(.57,.032).rotation.x=1.12;
    }
    if(id===4){
      for(let i=0;i<5;i++){
        const crystal=tube(g,i%2?white:light,-i*.29,.03-.05*i,0,.01,.226,1.22-.13*i,5);crystal.rotation.z=-.4;
      }
      ring(.46,.05);
    }
    glow(g,color,-.42,0,-.2,4.6,3.4,1);
  }
  glow(g,color,0,0,-.12,2,1.55,1);glow(g,color,-.5,0,-.1,2.3,.8,1);
  return {g,trail};
}
const pool=[];
export function shots(game,t){
  for(const slot of pool)slot.g.visible=false;
  for(const b of game.balls){
    const id=b.act.kind==='ultra'?game.ps[b.owner].id:-1-b.owner;
    let slot=pool.find(s=>s.id===id&&!s.g.visible);
    if(!slot){slot={id,...projectile(id)};pool.push(slot)}
    slot.g.visible=true;slot.g.position.set(b.x,b.y,.22);slot.g.scale.x=Math.sign(b.v);
    slot.trail.rotation.z=t*5.2;
  }
}
