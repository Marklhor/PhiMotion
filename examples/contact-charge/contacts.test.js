// SPDX-License-Identifier: MPL-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { createContacts, contact } from './contacts.js';

function setup(count=2, hooks={}) {
  const bodies=Array.from({length:count}, (_,id)=>({
    id, cx:id*10, cy:0, x:0, y:0, oldX:0, oldY:0, vx:0, vy:0,
    spin:0, angle:0, yaw:0, roll:0, turn:0, omega:0, seed:0, z:0,
    clock:1, motion:1, lift:1, edges:new Float64Array(12)
  }));
  const hits=[];
  const game={bodies,dwell:new Float32Array(count**2)};
  const solver=createContacts({game,width:10,height:10,
    impact:(a,b,x,y,nx,ny,impulse)=>hits.push([a.id,b.id,impulse]),...hooks});
  function step(dt=0) {
    bodies.forEach(solver.prepareBody);
    solver.contactsStep(bodies,dt,false,4);
  }
  return {game,bodies,hits,step};
}

test('central collision preserves momentum and calibrated restitution',()=>{
  const {bodies:[a,b],hits,step}=setup();
  a.vx=100;
  step();
  assert.equal(hits.length,1);
  assert.equal(a.vx+b.vx,100);
  assert.equal(b.vx-a.vx,100*contact.restitution);
});

test('swept contact catches a cube crossing another within one step',()=>{
  const {bodies:[a,b],hits,step}=setup();
  b.cx=14;
  a.x=30;
  a.vx=3600;
  step(1/120);
  assert.equal(hits.length,1);
  assert.ok(a.x+a.cx<b.x+b.cx);
  assert.ok(b.vx>a.vx);
});

test('short crossings on distant layers stay free until sustained contact',()=>{
  const {game,bodies:[a,b],hits,step}=setup();
  b.z=2;
  a.vx=100;
  step();
  assert.equal(hits.length,0);
  game.dwell[1]=1;
  step();
  assert.equal(hits.length,1);
});

test('grip overrides depth and releases without leaking mass to another scene',()=>{
  let held;
  const first=setup(2,{heldBody:()=>held});
  const other=setup();
  held=first.bodies[0];
  held.vx=100;
  first.bodies[1].z=2;
  first.step();
  other.step();
  assert.equal(first.hits.length,1);
  assert.equal(held.inv,1/contact.heldMass);
  assert.equal(other.bodies[0].inv,1);
  assert.equal(other.hits.length,0);
  held=null;
  first.step();
  assert.equal(first.bodies[0].inv,1);
});

test('dense scenes sort their own working copies without reordering bodies',()=>{
  const {bodies,step,hits}=setup(25);
  bodies.reverse();
  const ids=bodies.map(a=>a.id);
  bodies.at(-1).vx=100;
  step();
  assert.deepEqual(bodies.map(a=>a.id),ids);
  assert.ok(hits.length>1);
  assert.ok(bodies.every(a=>Number.isFinite(a.vx)));
});

test('the scene can direct separation near an obstacle and recheck boundaries',()=>{
  let checks=0;
  const {bodies:[a,b],step}=setup(2,{
    preferVertical:()=>true, walls:()=>{checks++;return true}
  });
  b.cx=5;
  step();
  assert.ok(a.y<0&&b.y>0);
  assert.equal(a.x,0);
  assert.ok(checks>=2);
});
