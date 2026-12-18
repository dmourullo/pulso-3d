import * as T from 'three';
import {group,mesh,ball,mat,texture,vec,batch,glow} from './world.js';

const fabric=texture(256,256,c=>{
  c.fillStyle='#e9e9e9';c.fillRect(0,0,256,256);
  for(let i=0;i<31000;i++){
    c.fillStyle=Math.random()>.5?'#ffffff92':'#85858566';
    c.fillRect(Math.random()*256,Math.random()*256,1,2);
  }
});
const orange=new T.MeshStandardMaterial({color:0xff6514,map:fabric,roughness:1,bumpMap:fabric,bumpScale:.009});
const purple=new T.MeshPhongMaterial({color:0x58287f,map:fabric,shininess:17,specular:0x654b88});
const ink=mat(0x341320,false);
function starShape(){
  const s=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.43:1;
    const x=Math.sin(a)*r,y=Math.cos(a)*r;
    if(i)s.lineTo(x,y);else s.moveTo(x,y);
  }
  s.closePath();return new T.ShapeGeometry(s);
}
const star=starShape();
export function pumpkinHead(head,hat=true){
  const shell=new T.SphereGeometry(1,96,48),v=shell.attributes.position;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),z=v.getZ(i),y=v.getY(i),phi=Math.atan2(x,z);
    const r=1+.045*Math.cos(phi*9);
    v.setXYZ(i,x*r*.527,y*(.445-.02*y**6),z*r*.455);
  }
  shell.computeVertexNormals();mesh(head,shell,orange);
  for(const s of [-1,0,1]){
    const t=mesh(head,new T.ConeGeometry(s?.041:.036,s?.128:.11,3),ink,s*.128,s?.118:-.026,s?.426:.476);
    t.rotation.z=-.045*s;t.rotation.y=s*.27;
  }
  const smile=new T.CatmullRomCurve3(Array.from({length:19},(_,i)=>{
    const f=i/9-1;return vec(f*.188,-.20+.077*f*f,.425-.035*f*f);
  }));
  mesh(head,new T.TubeGeometry(smile,32,.018,8,false),ink);
  if(!hat)return;
  const cap=group(head,-.025,.39,0);
  cap.rotation.z=.115;
  const brim=mesh(cap,new T.SphereGeometry(1,48,14),purple);
  const b=brim.geometry.attributes.position;
  for(let i=0;i<b.count;i++){
    const x=b.getX(i),z=b.getZ(i);
    b.setXYZ(i,x*.443,b.getY(i)*.069+.032*Math.sin(x*6+z*2),z*.386);
  }
  brim.geometry.computeVertexNormals();
  const cone=new T.CylinderGeometry(1,1,1,36,20,true),cv=cone.attributes.position;
  for(let i=0;i<cv.count;i++){
    const f=cv.getY(i)+.5,r=.241*(1-f)**.72;
    cv.setXYZ(i,cv.getX(i)*r+.198*f**3,f*.546,cv.getZ(i)*r);
  }
  cone.computeVertexNormals();mesh(cap,cone,purple);
  for(const [a,f,size] of [[0,.41,.047],[.87,.25,.04],[-.97,.23,.033],[.76,.64,.035],[-.53,.69,.024],[1.64,.42,.033],[.1,.82,.018]]){
    const r=.241*(1-f)**.72+.01;
    const o=mesh(cap,star,mat(f>.5?0xa7fff0:0xffde89,false),Math.sin(a)*r+.198*f**3,.546*f,Math.cos(a)*r);
    o.rotation.set(-.36,a,.22,'YXZ');o.scale.setScalar(size);
  }
  batch(cap);
}
export function plush(body,head){
  pumpkinHead(head);
  const trunk=group(body);
  ball(trunk,orange,0,0,0,.483,.683,.373);
  for(const s of [-1,1]){
    ball(trunk,purple,s*.155,.454,.341,.189,.122,.079).rotation.z=s*.26;
    ball(trunk,0x8537a4,s*.175,.472,.397,.115,.035,.039).rotation.z=s*.34;
    const badge=mesh(trunk,star,mat(0xffbae5,false),s*.223,.474,.435);badge.scale.setScalar(.033);
  }
  ball(trunk,purple,0,.454,.403,.086,.085,.066);
  batch(trunk);batch(head);
  const limbs=[-1,1].map(s=>{
    const arm=group(body),leg=group(body);
    ball(arm,orange,0,.5,0,.138,.55,.134);
    ball(leg,orange,0,.5,0,.174,.61,.18);
    return {s,arm,leg,hand:ball(body,orange,0,0,0,.146,.141,.139),foot:ball(body,orange,0,0,0,.265,.178,.202),
      aura:glow(body,0xec93ff,0,0,0,1.14)};
  });
  return function pose(p,t,lift,lean,jab,kick,special,block,hurt,jump,walk,step,link){
    const low=p.low?1:0,idle=p.preview?1:0;
    const center=lift*.73-.033+.064*idle;
    trunk.position.set(.07*jab,center+.069*low,0);
    trunk.scale.y=1-.224*low;
    trunk.rotation.set(0,.36+special*.18,-lean*.66,'ZXY');
    head.position.set(.073+lean*.46,center+.858-.068*low,0);
    head.rotation.set(-.04,.36+.19*jab+.085*Math.sin(t*2)-idle*.18,-lean*.52+.048*Math.sin(t*3),'ZXY');
    for(const {s,arm,leg,hand,foot,aura} of limbs){
      const near=s<0,k=near?0:kick;
      const ankle=vec(s*(.389+step*.268*walk-.144*idle),.184+.13*walk*Math.max(0,-step*s)+jump*(near?.17:.36),-s*.134);
      ankle.lerp(vec(1.5,low?.265:1.63,-.12),k);
      foot.position.copy(ankle);foot.rotation.z=k*.73;
      link(leg,vec(s*.182,center-.29,-s*.1),ankle);
      const shoulder=vec(s*.334,center+.249,-s*.152);
      const wrist=vec(near?-.485:.94,center+(near?.045:.13)+.064*Math.sin(t*4+s),near?.383:-.086);
      wrist.lerp(vec(s*1.03,center+.15+s*.085+.09*Math.sin(t*3+s),-.12*s),idle);
      wrist.lerp(vec(.649,center+.37-s*.16,-s*.236),block);
      const punch=near===(p.act?.index===2)?jab:0;
      shoulder.x+=near?.49*Math.max(special,punch,block):0;
      wrist.lerp(vec(1.55,low?.486:1.83,.23),punch);
      wrist.lerp(vec(1.13,1.45-s*.14,-s*.16),special);
      wrist.lerp(vec(-.59+s*.18,center+.214,-s*.45),hurt);
      link(arm,shoulder,wrist);hand.position.copy(wrist);
      aura.position.copy(wrist);aura.material.opacity=special*.97+jab*.27;
    }
  };
}
