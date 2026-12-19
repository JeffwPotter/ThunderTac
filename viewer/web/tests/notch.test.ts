// Bundle with esbuild --platform=node --bundle and run with node --test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { corridor, evaluate, incoming } from '../src/notch';
import type { Session, Unit } from '../src/data';

const north = {x:0,y:0,z:1000}, east = {x:200,y:0,z:0};
test('both beam headings and speed-dependent width', () => {
  for (const x of [-200,200]) {
    const g = corridor(north,{...east,x})!;
    assert.equal(g.turn,0);
    assert.ok(Math.abs(g.radial) < 1e-6 && g.down);
    assert.ok(Math.abs(g.hi-95.73917)<0.001);
  }
  assert.ok(corridor(north,{...east,x:400})!.hi < corridor(north,east)!.hi);
});

test('shortest turn across north and vertical component', () => {
  const g = corridor(east,{x:-20,y:0,z:200})!;
  assert.ok(g.turn > 5 && g.turn < 6);
  const high = {...north,y:1000};
  const climb = corridor(high,{...east,y:100})!;
  assert.ok(Math.abs(climb.turn-30)<1e-6);
  assert.equal(corridor(high,{...east,y:300}),null);
  assert.equal(corridor({...north,y:-200},east)!.down,false);
  assert.equal(corridor(north,{x:0,y:0,z:0}),null);
});

function fixture() {
  const unit = (id:number, x:number[], z:number) => ({
    id, n:5, t:[0,250,500,750,1000], tStart:0,tEnd:1000,cls:'plane',
    kind:id===2?'missile':'aircraft', x, z:x.map(()=>z), y:x.map(()=>0),
  } as unknown as Unit);
  const u = unit(0,[0,50,100,150,200],0);
  const l = unit(1,[0,0,0,0,0],1000);
  l.radar = [{t:0,on:true,targets:[0]}] as Unit['radar'];
  const m = unit(2,[1000,1000,1000,1000,1000],0);
  m.seekerMode = Uint8Array.from([1,2,1,2,2]);
  m.tex = Float32Array.from([0,50,100,150,999]);
  m.tey = m.tez = new Float32Array(5);
  const s = {units:[u,l,m],launches:['ARH','IR','SARH','Unknown'].map(guidance=>
    ({t:0,missile:2,target:0,shooter:1,guidance}))} as unknown as Session;
  return {u,l,m,shots:incoming(s,u)};
}

test('ARH handoff, search, reacquisition, divergence and backwards seek', () => {
  const {u,shots} = fixture();
  assert.equal(shots.length,2);
  const at = (t:number) => evaluate(shots[0],u,t);
  assert.equal(at(-1),null);
  assert.equal(at(250)?.g?.bearing,90);
  assert.equal(at(500)?.reason,'Seeker searching');
  assert.equal(at(500)?.verified,false);
  assert.equal(at(500)?.g?.bearing,90);
  assert.equal(at(750)?.verified,true);
  assert.equal(at(1000)?.reason,'Seeker track diverged');
  assert.equal(at(1000)?.verified,false);
  assert.equal(at(1000)?.g?.bearing,90);
  assert.equal(at(1001),null);
  assert.equal(at(0)?.g?.bearing,0);
  assert.equal(evaluate(shots[1],u,250)?.phase,'SARH launcher');
});

test('missing launcher or unconfirmed track cannot score green', () => {
  const {u,l,m,shots} = fixture();
  l.radar = [];
  assert.equal(evaluate(shots[0],u,0)?.reason,'Track unverified');
  l.tEnd = 100;
  assert.equal(evaluate(shots[1],u,250)?.g,null);
  m.tex = undefined;
  assert.equal(evaluate(shots[0],u,250)?.reason,'Track unverified');
});
