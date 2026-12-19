// SPDX-License-Identifier: MPL-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import {createBoundaries,obstacle} from './boundaries.js';

const dimensions={width:200,height:200,tileWidth:10,tileHeight:10};
const button=obstacle({cx:100,cy:100,width:80,height:40,corner:14,kind:'button'});
function body(cx,cy,vx=0,vy=0){
  return {cx,cy,vx,vy,x:0,y:0,hx:5,hy:5,clock:1,turn:0,lift:1,
    edges:new Float64Array([5,0,0,1,0,5,-1,0,0,0,0,0])};
}

test('all four walls retain half of the incoming normal speed',()=>{
  const walls=createBoundaries(dimensions).walls;
  for(const [x,y,vx,vy] of [[3,50,-200,0],[197,50,200,0],[50,3,0,-200],[50,197,0,200]]){
    const a=body(x,y,vx,vy);
    assert.ok(walls(a));
    assert.ok(a.vx===-vx/2&&a.vy===-vy/2);
    assert.equal(walls(a),false);
  }
});
test('corner impacts preserve the two wall events and the grip',()=>{
  const a=body(2,2,-100,-50),events=[];
  const bounds=createBoundaries({...dimensions,heldBody:()=>a,impact:(...args)=>events.push(args.at(-1))});
  bounds.walls(a);
  assert.deepEqual(events,['wall','wall']);
  assert.ok(a.vx===0&&a.vy===0);
  assert.deepEqual([a.x,a.y],[3,3]);
});
test('course button reflects moving cubes and lets the last return pass',()=>{
  let restoring=false;
  const bounds=createBoundaries({...dimensions,obstacles:[button],isReleasing:()=>restoring});
  const a=body(100,75,0,200);
  assert.ok(bounds.walls(a));
  assert.equal(a.vy,-36);
  restoring=true;
  assert.equal(bounds.walls(body(100,75,0,200)),false);
});
test('circular and rectangular obstacles can coexist without a renderer',()=>{
  const shapes=[obstacle({cx:50,cy:50,width:40,height:40,corner:20,margin:0,bounce:.5}),
    obstacle({cx:150,cy:150,width:40,height:30,margin:0,bounce:.25})];
  const bounds=createBoundaries({...dimensions,obstacles:shapes});
  const a=body(26,50,80),b=body(150,131,0,80);
  bounds.walls(a);bounds.walls(b);
  assert.equal(a.vx,-40);assert.equal(b.vy,-20);
  assert.equal(bounds.walls(body(27,27)),false);
});
test('configuration is scene-local and rejects impossible geometry',()=>{
  assert.throws(()=>obstacle({cx:0,cy:0,width:20,height:30,corner:11}),RangeError);
  assert.throws(()=>createBoundaries({...dimensions,bounce:NaN}),RangeError);
  assert.throws(()=>createBoundaries({...dimensions,padding:{left:200}}),RangeError);
  const a=body(8,50,-120),b=body(8,50,-120);
  createBoundaries({...dimensions,padding:{left:5},bounce:.25}).walls(a);
  createBoundaries(dimensions).walls(b);
  assert.equal(a.vx,30);assert.equal(b.vx,-120);
});
test('return path detours around the padded course button',()=>{
  const a=body(25,100);a.x=150;
  const end={x:0,y:0,vx:0,vy:0,spin:0};
  const route=createBoundaries(dimensions).route(a,button,end);
  assert.ok(route.length>150);
  assert.equal(route.path.at(-1),end);
  assert.equal(route.inside,false);
  assert.ok(route.path.every(p=>Number.isFinite(p.until)));
});
