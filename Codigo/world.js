import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.05,70);
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:false,powerPreference:'high-performance'});
const mats=new Map(), shapes=new Map();
export const vec=(...v)=>new T.Vector3(...v);
export function group(p,x=0,y=0,z=0){
  const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
}
export function mat(color,lit=true){
  const key=color+':'+lit;
  if(!mats.has(key))mats.set(key,lit?new T.MeshPhongMaterial({color,shininess:24,specular:0x393447}):new T.MeshBasicMaterial({color}));
  return mats.get(key);
}
export function mesh(p,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m.isMaterial?m:mat(m));p.add(o);o.position.set(x,y,z);return o;
}
function shape(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
export function box(p,m,x,y,z,w,h,d,r=0){
  const geo=r?shape([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):shape('box',()=>new T.BoxGeometry());
  const o=mesh(p,geo,m,x,y,z);if(!r)o.scale.set(w,h,d);return o;
}
export function ball(p,m,x,y,z,w,h=w,d=w){
  const o=mesh(p,shape('sphere',()=>new T.SphereGeometry(1,16,12)),m,x,y,z);o.scale.set(w,h,d);return o;
}
export function tube(p,m,x,y,z,top,bottom,h,n=12){
  return mesh(p,shape('c'+[top,bottom,h,n].join(),()=>new T.CylinderGeometry(top,bottom,h,n)),m,x,y,z);
}
export function batch(g){
  const groups=new Map();
  for(const c of [...g.children]){
    if(!c.isMesh)continue;
    c.updateMatrix();
    const geo=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();
    geo.applyMatrix4(c.matrix);
    if(!groups.has(c.material))groups.set(c.material,[]);
    groups.get(c.material).push(geo);g.remove(c);
  }
  for(const [m,geos] of groups)mesh(g,mergeGeometries(geos),m);
}
export function texture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
const glowMap=texture(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[.14,.68],[.42,.21],[1,0]])grad.addColorStop(r,`rgba(255,255,255,${a})`);
  c.fillStyle=grad;c.fillRect(0,0,128,128);
});
export function glow(p,color,x,y,z,w,h=w,a=.6){
  const s=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,opacity:a,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  s.position.set(x,y,z);s.scale.set(w,h,1);p.add(s);return s;
}
export function shadow(){
  const g=group(scene);
  for(const [w,h,a] of [[3.3,1.9,.92],[2.3,1.2,.85]]){
    const s=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x08051a,map:glowMap,transparent:true,opacity:a,depthWrite:false}));
    s.rotation.x=-Math.PI/2;
  }
  return g;
}
let seed=97832;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function skyline(c,w,h){
  const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
  const grad=c.createLinearGradient(0,0,0,h*.62);
  ['#271c59','#60449e','#cc689e','#ff956c','#ffce7d','#ff827e'].forEach((v,i)=>grad.addColorStop(i/5,v));
  rect(0,0,w,h,grad);
  const r=c.createRadialGradient(w/2,455,30,w/2,455,740);
  r.addColorStop(0,'#fff395');r.addColorStop(.34,'#ffa46199');r.addColorStop(1,'#ff665500');
  rect(0,0,w,h,r);
  for(let i=0;i<530;i++)rect(rand()*w,rand()*340,rand()*2+1,1.5,'#ffffff82');
  for(let i=0;i<64;i++){
    const x=rand()*w,y=110+rand()*365,ww=rand()*360+25;
    for(let j=0;j<6;j++)rect(x+rand()*ww*.6,y+rand()*16,ww*rand(),rand()*4+1,'#ffe2b22b');
  }
  c.save();c.beginPath();c.arc(w/2,446,145,0,Math.PI*2);c.clip();
  rect(w/2-150,300,300,140,'#fff6bf');
  for(let i=0;i<10;i++)rect(w/2-150,440+i*16,300,15-i*1.32,'#fff2ae');
  c.restore();
  for(let k=0;k<3;k++){
    c.fillStyle=['#b66287','#905482','#65447b'][k];c.beginPath();c.moveTo(0,h);
    for(let x=0;x<=w+50;x+=30+rand()*40)c.lineTo(x,510+40*k+Math.sin(x*.016)*37+rand()*30-75*Math.abs(x-w/2)/(w/2));
    c.lineTo(w,h);c.fill();
  }
  for(let k=0;k<4;k++){
    const color=['#945388','#61447d','#3d3265','#221f49'][k];
    for(let x=0;x<w;){
      const bw=12+rand()*(26+18*k),dist=Math.abs(x-w/2)/920;
      const y=515+k*54-rand()*(114+dist*175)-dist*76+Math.max(0,1-dist*4)*125;
      const base=Math.floor(y);
      rect(x,base,bw,h,color);rect(x,base,bw*.28,h,'#190e422a');
      rect(x+bw*.28,base,2,h,'#ffd89a42');
      if(rand()>.36)rect(x+bw*.25,base-8,bw*.6,9,color);
      if(rand()>.54){
        const hh=rand()*74+10;
        rect(x+bw*.6,base-hh,2,hh,color);rect(x+bw*.6,base-hh-2,3,3,'#ffccac');
      }
      const light=rand()>.5?'#ffc88b':'#7de5fc';
      if(k>=1&&rand()>.75)rect(x+bw-5,base+3,3,rand()*97+11,light);
      for(let j=base+9;j<805;j+=9+k*2)for(let i=x+5;i<x+bw-3;i+=7+k){
        if(rand()>.72)rect(i,j,3+k,2+k,rand()>.5?light+'b0':'#ffd5ab65');
      }
      if(rand()>.8)for(let i=0;i<4;i++)rect(x+2,base+3+i*5,bw-4,2,light);
      x+=bw+rand()*9;
    }
  }
  const haze=c.createLinearGradient(0,450,0,770);haze.addColorStop(0,'#ff92ba00');haze.addColorStop(1,'#8b68c095');rect(0,450,w,h,haze);
}
const sky=texture(3200,1200,skyline);scene.background=sky;
scene.add(new T.HemisphereLight(0xfff3ff,0xa595ee,1.52));
for(const [col,intensity,x,y,z] of [[0xffe5d1,2.05,3,7,5],[0xff8960,3.25,0,4,-5],[0x87cfff,1.65,-5,2,1]]){
  const l=new T.DirectionalLight(col,intensity);l.position.set(x,y,z);scene.add(l);
}
function deck(c,w,h){
  const s=w/2;
  c.translate(s,s);
  const bg=c.createLinearGradient(0,-s,0,s);bg.addColorStop(0,'#97648b');bg.addColorStop(.47,'#403858');bg.addColorStop(.7,'#24253e');bg.addColorStop(1,'#181d33');
  c.fillStyle=bg;c.fillRect(-s,-s,w,h);
  function ring(radius,width,color,steps=[]){
    c.setLineDash(steps);c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke();
  }
  for(let i=0;i<48;i++){
    c.fillStyle='#100e2333';c.fillRect(348,0,s,3);
    c.fillStyle='#ffffff15';c.fillRect(348,3,s,2);
    c.rotate(Math.PI/24);
  }
  for(const a of [350,534,782,927,983]){ring(a,6,'#18152c');ring(a-5,2,'#c7c2f355')}
  ring(320,6,'#c0afde95');ring(340,13,'#261c3f',[5,17.25]);ring(525,3,'#c3c4ee70');
  ring(760,18,'#c0b4d345',[82,17.48]);ring(796,5,'#fbdbc5');ring(805,6,'#ff6491');
  ring(951,30,'#151b32');ring(951,12,'#ffc77a',[57,17.7]);
  c.fillStyle='#c1b3d939';
  for(let i=0;i<2;i++){
    c.beginPath();c.moveTo(-215,95);c.lineTo(-34,-140);c.lineTo(63,-140);c.lineTo(-115,95);c.fill();c.rotate(Math.PI);
  }
  for(let i=0;i<22000;i++){c.fillStyle=rand()>.5?'#ffffff10':'#00000016';c.fillRect(rand()*w-s,rand()*w-s,rand()*6+1,rand()*3+1)}
}
const stage=group(scene),floor=texture(2048,2048,deck);
mesh(scene,new T.CircleGeometry(6.45,128),new T.MeshBasicMaterial({map:floor})).rotation.x=-Math.PI/2;
const steel=mat(0x201e39), black=mat(0x11142b),pink=mat(0xff5885,false),peach=mat(0xffdd9c,false);
for(let i=-12;i<=12;i++){
  const a=i*Math.PI/20,x=6.12*Math.sin(a),z=-6.12*Math.cos(a);
  box(stage,steel,x,.22,z,.12,.56,.12).rotation.y=-a;
  box(stage,peach,x,.51,z,.13,.025,.13);
  const mid=a+Math.PI/40;
  for(const [y,h,m] of [[.1,.17,black],[.18,.024,pink],[.41,.045,steel],[.45,.016,peach]]){
    box(stage,m,6.1*Math.sin(mid),y,-6.1*Math.cos(mid),.961,h,.06).rotation.y=-mid;
  }
}
for(const side of [-1,1]){
  const neon=mat(side<0?0x44fff7:0xff7540,false);
  for(let i=0;i<2;i++){
    const x=side*(5.13+1.75*i),z=-3.4-2.3*i;
    const base=group(scene,x,0,z);base.rotation.y=-side*.42;
    box(base,black,0,1.4,0,.41,3.5,.44);
    box(base,steel,0,1.1,.15,.56,2.8,.29);
    box(base,neon,-side*.22,1.42,.31,.042,2.38,.04);
    for(let j=0;j<7;j++)box(base,neon,0,.6+j*.235,.31,.19,.08,.05).rotation.z=-.4;
    for(const s of [-1,1]){
      box(base,black,0,2.84+s*.18,0,1.2,.35,.32);
      for(let j=-1;j<=1;j++){
        box(base,peach,j*.37,2.84+s*.18,.17,.31,.26,.04);
        glow(base,0xffb05c,j*.37,2.84+s*.18,.22,1.2,1.2,.58);
      }
    }
    batch(base);
  }
  for(let i=0;i<3;i++){
    const g=group(scene,side*(3.65+i*.55),.3,-4.55+i*.45);g.rotation.y=-side*.6;
    box(g,black,0,0,0,.64,.7,.46);box(g,neon,0,.13,.238,.58,.05,.01);
    glow(g,neon.color,0,.13,.3,1.1,.6,.5);
  }
}
batch(stage);
const dust=[];
for(let j=0;j<72;j++){
  const o=box(scene,j%2?peach:pink,rand()*15-7.5,rand()*6-1,-rand()*5,.016+rand()*.03,.009,.008);
  dust.push(o);
}
export function resize(){
  const aspect=innerWidth/innerHeight;
  camera.aspect=aspect;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(3200000/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);
  sky.repeat.x=Math.min(1,aspect*1200/3200);sky.offset.x=(1-sky.repeat.x)/2;
}
resize();window.addEventListener('resize',resize);
let focus=0,dist=8.56;
export function render(dt,a,b,shake){
  const f=1-Math.exp(-dt*7),span=Math.abs(b.x-a.x);
  focus+=((a.x+b.x)*.5-focus)*f;
  dist+=(Math.max(8.15+Math.max(0,span-2.7)*.3,(span+3.2)/(.57*camera.aspect))-dist)*f;
  const air=Math.max(a.y,b.y),z=Math.max(dist+air*2.14,7.3/camera.aspect/.57);
  camera.position.set(focus*.90+shake*(rand()-.5),2.13+air*.54+shake*(rand()-.5),z);
  camera.lookAt(focus,1.35+air*.54,0);
  sky.offset.x=(1-sky.repeat.x)*(.5+focus*.025);
  for(const [i,o] of dust.entries()){
    o.position.x+=dt*(.14+i%6*.08);o.position.y+=dt*(.08+i%5*.07);o.rotation.z+=dt;
    if(o.position.y>4.5||o.position.x>7.7)o.position.set(rand()*16-8,-.1,-rand()*5);
  }
  renderer.render(scene,camera);
}
