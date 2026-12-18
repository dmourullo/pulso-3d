import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match,roster} from './match.js';

function fight(id=2){
  const events=[];
  const g=new Match((type,p,act)=>events.push({type,kind:act?.kind,index:act?.index}));
  g.ids[0]=id;g.reset(true);
  const [a,b]=g.ps;a.x=-.83;b.x=.83;
  const tap=k=>{g.press(k);g.held.delete(k)};
  const run=seconds=>{for(let i=0;i<Math.round(seconds*120);i++)g.step(1/120)};
  return {g,a,b,tap,run,events};
}
test('Back changes sides, down alone does not block, high and low require matching guards',()=>{
  for(const reversed of [true,false])for(const low of [true,false])for(const crouch of [true,false])for(const back of [true,false]){
    const {g,a,b,tap,run,events}=fight();
    if(reversed)[a.x,b.x]=[b.x,a.x];
    if(back)g.press(reversed?'ArrowLeft':'ArrowRight');
    if(crouch)g.press('ArrowDown');
    if(low)g.press('KeyS');
    tap('KeyF');run(.18);
    assert.equal(events.at(-1).type,back&&low===crouch?'block':'hit');
    assert.equal(b.hp,back&&low===crouch?100:93);
  }
});
test('Three-hit routes accept fast and deliberate inputs, then discard mashed keys',()=>{
  for(const route of ['FFG','FGH','FFR'])for(const dt of [.12,.205,.29]){
    const {g,a,tap,run,events}=fight();
    a.energy=100;
    for(const k of route){tap('Key'+k);run(dt)}
    for(let i=0;i<200&&!a.lock;i++)run(1/120);
    assert.deepEqual(events.filter(e=>e.type==='hit').map(e=>e.index),[1,2,3],route+' '+dt);
    assert.ok(a.lock>=.64);
    for(let i=0;i<12;i++){tap('KeyF');run(.05)}
    assert.equal(events.filter(e=>e.type==='attack').length,3);
    run(.3);assert.equal(a.act,null);tap('KeyG');run(.02);assert.equal(a.act.kind,'kick');
  }
});
test('Blocked and missed openers cannot chain and repeated punches stop at two',()=>{
  for(const mode of ['guard','miss','hit']){
    const {g,b,tap,run,events}=fight();
    if(mode==='guard')g.press('ArrowRight');
    if(mode==='miss')b.x=4;
    for(let i=0;i<6;i++){tap('KeyF');run(.09)}
    assert.equal(events.filter(e=>e.type==='attack').length,mode==='hit'?2:1);
  }
});
test('Incoming pressure resets blue health delay; ordinary damage cannot heal beyond half',()=>{
  const {g,b,tap,run}=fight();
  tap('KeyF');run(2.94);assert.equal(b.hp,93);
  b.x=.85;g.press('ArrowRight');tap('KeyF');run(.6);
  assert.equal(b.hp,93);g.held.clear();run(2);assert.equal(b.hp,93);
  run(1);assert.ok(b.hp>93&&b.hp<96.5);run(3);
  assert.ok(Math.abs(b.hp-96.5)<.001);assert.equal(b.blue,0);
});
test('Each ultimate needs full energy, travels across the arena and spends the meter',()=>{
  for(const [id,spec] of roster.entries()){
    const {a,b,tap,run,events}=fight(id);a.x=-3.2;b.x=3.2;
    tap('KeyR');run(.1);assert.equal(a.act,null);assert.equal(events.at(-1).type,'empty');
    a.energy=100;tap('KeyR');run(1.65);
    assert.ok(a.energy<4);assert.equal(b.hp,100-spec.damage);
  }
});
test('Both players can pick the same character, KO and restart with the same choices',()=>{
  const {g,tap,run}=fight();g.ids=[2,2];g.reset(true);
  for(let i=1;i<=2;i++){
    g.ps[0].hp=6;g.ps[0].x=-.84;g.ps[1].x=.84;tap('KeyJ');run(.28);
    assert.equal(g.ps[1].wins,i);run(2.4);
  }
  assert.equal(g.mode,'over');g.reset(true);
  assert.deepEqual(g.ps.map(p=>[p.id,p.wins,p.hp]),[[2,0,100],[2,0,100]]);
});
