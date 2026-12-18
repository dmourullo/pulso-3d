export const roster=[
  {name:'VOLT',style:'Velocidad',ultimate:'Rayo orbital',color:0x43fff4,speed:1.14,power:.94,shot:13,height:1.5,radius:.5,damage:32},
  {name:'BRASA',style:'Potencia',ultimate:'Sol abrasador',color:0xff6a29,speed:.93,power:1.09,shot:7.6,height:1.38,radius:.77,damage:36},
  {name:'CALABÚ',style:'Magia',ultimate:'Noche de brujas',color:0xd695ff,speed:1,power:1,shot:6.8,height:1.36,radius:.92,damage:35},
  {name:'NIX',style:'Agilidad',ultimate:'Luna partida',color:0xff65cf,speed:1.09,power:.96,shot:10.5,height:1.7,radius:.68,damage:33},
  {name:'ATLAS',style:'Impacto',ultimate:'Ruptura sísmica',color:0xbcff58,speed:.86,power:1.14,shot:9.2,height:.47,radius:.48,damage:38}
];
const moves={
  punch:{duration:.345,start:.099,end:.183,reach:1.88,damage:7,knock:1.8,stun:.265},
  kick:{duration:.51,start:.18,end:.29,reach:2.09,damage:12,knock:4.7,stun:.31},
  pulse:{duration:.57,start:.204,damage:15,knock:6.6,stun:.34,cost:25},
  ultra:{duration:.88,start:.41,knock:10,stun:.49,cost:100}
};
export const controls=[
  ['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH','KeyR'],
  ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL','KeyI']
];
const clamp=x=>Math.max(-4.23,Math.min(4.23,x));
function player(i,wins,id){
  const face=i?-1:1;
  return {i,id,wins,face,x:-2.04*face,y:0,vy:0,vx:0,walk:0,stride:0,hp:100,blue:0,quiet:0,healing:false,
    energy:40,guard:false,low:false,stun:0,blockFlash:0,act:null,buffer:null,fall:0,combo:0,chain:0,lock:0};
}
export class Match{
  constructor(event){
    this.event=event;this.held=new Set();this.ids=[2,0];this.select();
  }
  select(){
    this.reset(true);this.mode='ready';
  }
  reset(fresh){
    this.round=fresh?1:this.round+1;
    this.ps=this.ids.map((id,i)=>player(i,fresh?0:this.ps[i].wins,id));
    this.balls=[];this.time=60;this.freeze=0;this.elapsed=0;this.mode='fight';this.held.clear();
  }
  press(code){
    if(this.mode!=='fight'||this.held.has(code))return;
    this.held.add(code);
    for(const p of this.ps){
      const key=controls[p.i].indexOf(code);
      if(key<2||key===3||p.lock>0&&key>3)continue;
      const kind=['jump',null,'punch','kick','pulse','ultra'][key-2];
      p.buffer={kind,low:this.held.has(controls[p.i][3]),life:p.act?.index===2?.235:.19};
    }
  }
  begin(p,index){
    const {kind,low}=p.buffer,base=moves[kind],spec=roster[p.id];
    p.buffer=null;
    if(base.cost&&p.energy<base.cost){this.event('empty',p,base.cost);return false}
    const level=base.cost?'mid':low&&!p.y?'low':'high';
    const damage=kind==='ultra'?spec.damage:base.damage*spec.power;
    const start=index>1?Math.min(base.start,.145):base.start;
    p.energy-=base.cost||0;p.low=level==='low';p.guard=false;
    p.act={...base,kind,index,level,t:0,used:false,connected:false,start,peak:start/base.duration,
      damage:Math.round(damage*[1,.88,.8][index-1])};
    if(!base.cost)p.vx=p.face*(kind==='kick'?2.4:1.7);
    this.event('attack',p);return true;
  }
  finish(p){
    const a=p.act;
    p.lock=Math.max(p.lock,a.kind==='ultra'?.85:a.index>1?.65:a.connected?.19:.29);
    p.act=null;p.buffer=null;
  }
  move(p,q,dt){
    const keys=controls[p.i],down=i=>this.held.has(keys[i]);
    for(const key of ['chain','stun','blockFlash','lock'])p[key]=Math.max(0,p[key]-dt);
    if(!p.chain)p.combo=0;
    p.energy=Math.min(100,p.energy+dt*2);
    p.guard=false;p.low=false;
    if(p.buffer&&(p.buffer.life-=dt)<0)p.buffer=null;
    if(p.act){
      const a=p.act;
      a.t+=dt;p.low=a.level==='low';
      if(a.cost&&!a.used&&a.t>=a.start){
        a.used=true;
        const spec=roster[p.id],ultra=a.kind==='ultra';
        this.balls.push({owner:p.i,x:p.x+p.face*.86,y:p.y+(ultra?spec.height:1.42),
          v:p.face*(ultra?spec.shot:8.4),r:ultra?spec.radius:.26,act:a});
        this.event('fire',p);
      }
      // Only confirmed hits can cancel recovery. The third move always finishes the chain.
      if(a.connected&&!a.cost&&a.index<3&&p.buffer&&q.stun>0&&a.t>=a.start+.065){
        const next=p.buffer.kind;
        if(next==='pulse'||next==='ultra'||a.kind==='punch'&&(next==='kick'||next==='punch'&&a.index===1)){
          this.begin(p,a.index+1);
        }
      }
      if(p.act===a&&a.t>=a.duration)this.finish(p);
    }
    let dir=0;
    if(!p.stun&&!p.act){
      if(Math.abs(q.x-p.x)>.04)p.face=Math.sign(q.x-p.x);
      dir=Number(down(1))-Number(down(0));
      p.low=down(3)&&!p.y;
      p.guard=dir===-p.face&&!p.y;
      if(p.low||p.blockFlash)dir=0;
      if(!p.blockFlash&&p.buffer){
        if(p.buffer.kind==='jump'){
          if(!p.y){p.vy=p.id===3?7.05:6.7;p.buffer=null;p.guard=p.low=false;this.event('jump',p)}
        }else if(!p.lock&&this.begin(p,1))dir=0;
      }
    }
    p.walk+=(Number(!!dir&&!p.y)-p.walk)*Math.min(1,dt*24);
    p.stride+=dt*dir*p.face*11;
    p.x=clamp(p.x+dt*(dir*(dir===p.face?3.55:2.25)*roster[p.id].speed+p.vx));
    p.vx*=Math.exp(-dt*8.8);
    p.vy-=dt*16.6;p.y+=dt*p.vy;
    if(p.y<=0){p.y=0;p.vy=0}
  }
  hit(p,q,act,facing){
    const blocked=q.guard&&(act.level==='mid'||(act.level==='low')===q.low);
    const damage=blocked?(act.cost?Math.ceil(act.damage*.13):0):act.damage;
    q.hp=Math.max(0,q.hp-damage);
    q.blue=Math.min(100-q.hp,q.blue+damage*(blocked?1:.5));
    q.quiet=0;q.healing=false;
    if(blocked)q.blockFlash=.15;
    else{
      if(q.act)this.finish(q);
      q.stun=act.stun;q.guard=false;q.low=false;
      act.connected=true;p.combo=act.index;p.chain=.82;
    }
    q.vx=facing*(blocked?1.9:act.index===3?Math.max(7.8,act.knock):act.knock);
    if(!act.cost)p.energy=Math.min(100,p.energy+(blocked?5:act.damage*1.8));
    q.energy=Math.min(100,q.energy+act.damage*(blocked?.36:.89));
    this.freeze=Math.max(this.freeze,blocked?.034:act.kind==='ultra'?.135:act.kind==='punch'?.046:.072);
    this.event(blocked?'block':'hit',q,act,facing);
  }
  step(dt){
    if(this.mode==='over'||this.mode==='between'){
      this.elapsed+=dt;
      for(const p of this.ps){
        if(!p.hp)p.fall=Math.min(1,p.fall+dt*2.8);
        p.y=Math.max(0,p.y-dt*4);
      }
      if(this.mode==='between'&&this.elapsed>=2.3){this.reset(false);this.event('round')}
      return;
    }
    if(this.mode!=='fight')return;
    if(this.freeze>0){this.freeze-=dt;return}
    this.time=Math.max(0,this.time-dt);
    const [a,b]=this.ps;
    this.move(a,b,dt);this.move(b,a,dt);
    const [left,right]=a.x<=b.x?[a,b]:[b,a];
    const spacing=1.66*Math.max(0,1-Math.abs(a.y-b.y)/1.16);
    const gap=spacing-(right.x-left.x);
    if(gap>0){
      left.x=clamp(left.x-gap*.5);right.x=clamp(left.x+spacing);left.x=right.x-spacing;
    }
    const hits=[];
    for(const p of this.ps){
      const q=this.ps[1-p.i],act=p.act;
      if(!act||act.used||act.cost||act.t<act.start||act.t>act.end)continue;
      const d=(q.x-p.x)*p.face;
      if(d>0&&d<=act.reach&&p.y-q.y<.76&&q.y-p.y<(act.level==='low'?.34:1.22)){
        hits.push([p,q,act,p.face]);act.used=true;
      }
    }
    for(const orb of this.balls)orb.x+=orb.v*dt;
    for(let i=0;i<this.balls.length;i++)for(const y of this.balls.slice(i+1)){
      const x=this.balls[i];
      if(x.owner!==y.owner&&!x.dead&&!y.dead&&Math.hypot(x.x-y.x,x.y-y.y)<x.r+y.r){
        x.dead=x.act.cost<=y.act.cost;y.dead=y.act.cost<=x.act.cost;this.event('clash',x);
      }
    }
    this.balls=this.balls.filter(o=>{
      const p=this.ps[o.owner],q=this.ps[1-o.owner];
      if(o.dead||Math.abs(o.x)>5.8)return false;
      if(Math.abs(o.x-q.x)<.33+o.r&&o.y+o.r>q.y+.41&&o.y-o.r<q.y+(q.low?1.74:2.35)){
        hits.push([p,q,o.act,Math.sign(o.v)]);return false;
      }
      return true;
    });
    for(const hit of hits)this.hit(...hit);
    for(const p of this.ps){
      const q=this.ps[1-p.i];
      const pressure=p.stun||p.blockFlash||(q.act&&Math.abs(q.x-p.x)<2.45)||
        this.balls.some(o=>o.owner!==p.i&&Math.abs(o.x-p.x)<2.3);
      p.quiet=pressure?0:p.quiet+dt;
      p.healing=p.hp>0&&p.blue>0&&p.quiet>=3;
      if(p.healing){
        const gain=Math.min(p.blue,dt*4);
        p.hp=Math.min(100,p.hp+gain);p.blue-=gain;
      }
    }
    if(!a.hp||!b.hp||!this.time){
      const winner=Math.abs(a.hp-b.hp)<.001?null:(a.hp>b.hp?a:b);
      if(winner)winner.wins++;
      this.mode=winner?.wins===2?'over':'between';this.elapsed=0;
      this.balls=[];this.held.clear();
      for(const p of this.ps){p.act=null;p.guard=p.healing=p.low=false;p.walk=p.stun=p.combo=p.lock=0}
      this.event('finish',winner);
    }
  }
}
