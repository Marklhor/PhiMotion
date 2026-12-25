// SPDX-License-Identifier: MPL-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElectricity, coefficient, electricalResponse } from './conductivity.mjs';
import { materialDefaults, createMaterialModel, cubeRole } from './materials.mjs';
import { presets } from './settings.js';

const defaults=presets[0].electricity;
const originalPalette=createElectricity({...materialDefaults,enabled:true});
const orange={id:0},blue={id:2};

test('O14 palette and support bindings retain all impact coefficients',()=>{
  const model=createMaterialModel(originalPalette);
  for(const [a,source] of [[orange,100],[blue,120]]){
    const contacts=[
      [orange,'pair',0,0,100],[blue,'pair',0,0,120],[null,'button',0,-1,160],
      [null,'wall',-1,0,80],[null,'wall',1,0,80],
      [null,'wall',0,-1,80],[null,'wall',0,1,80],
    ];
    for(const [b,kind,x,y,target] of contacts){
      const gain=Math.sqrt(source*target)/100;
      assert.deepEqual(model.response(a,b,kind,x,y),
        {gain,length:1+(gain-1)*40/100,duration:1+(gain-1)*25/100});
    }
  }
});

test('each wall has an independent role and obstacles can declare their own',()=>{
  const materials={a:1,b:4,c:9,d:16,e:25};
  const bindings={left:'a',right:'b',top:'c',bottom:'d',rail:'e'};
  const model=createMaterialModel(createElectricity({enabled:true,materials,bindings}));
  const gain=(x,y,kind='wall')=>model.response(blue,null,kind,x,y).gain;
  assert.deepEqual([gain(-1,0),gain(1,0),gain(0,-1),gain(0,1),gain(1,0,'rail')],[.1,.2,.3,.4,.5]);
});

test('one material assignment drives cube rendering roles, charge and impacts',()=>{
  const model=createMaterialModel(defaults);
  for(let id=0;id<60;id++){
    const expected=id%5===2?120:100;
    assert.equal(model.metal({id}),expected);
    assert.equal(model.value(cubeRole(id)),expected);
    assert.equal(model.response({id},{id},'pair',0,0).gain,expected/100);
  }
});

test('insulation suppresses gain, disabled modulation restores uniform response',()=>{
  const input={...materialDefaults,bindings:{...materialDefaults.bindings,orange:'insulator'}};
  const insulated=createMaterialModel(createElectricity({...input,enabled:true}));
  assert.equal(insulated.metal(orange),0);
  assert.equal(insulated.response(orange,blue,'pair',0,0).gain,0);
  assert.deepEqual(electricalResponse(createElectricity(input),'orange','blue'),
    {gain:1,length:1,duration:1});
});

test('missing bindings stay neutral even with a material literally called undefined',()=>{
  const config=createElectricity({enabled:true,materials:{undefined:0},bindings:{ground:'undefined'}});
  assert.equal(coefficient(config,'ground'),0);
  assert.equal(coefficient(config,'button'),100);
});

test('Q06 material edits and custom role functions stay local to the scene',()=>{
  const materials={...defaults.materials,alloy:165};
  const custom=createMaterialModel(createElectricity({...defaults,materials}),()=> 'blue');
  const standard=createMaterialModel(defaults);
  materials.alloy=0;
  assert.equal(custom.metal(orange),165);
  assert.equal(standard.metal(orange),100);
  assert.equal(standard.metal(blue),120);
  assert.throws(()=>{defaults.bindings.orange='alloy'},TypeError);
  assert.throws(()=>{materialDefaults.materials.alloy=0},TypeError);
});

test('invalid conductivity, response limits and unknown references are rejected',()=>{
  for(const value of [-1,201,NaN,Infinity,'80',1.5]){
    assert.throws(()=>createElectricity({materials:{copper:value}}),RangeError);
  }
  assert.throws(()=>createElectricity({bindings:{left:'missing'}}),RangeError);
  assert.throws(()=>createElectricity({bindings:{left:'toString'}}),RangeError);
  assert.throws(()=>createElectricity({lengthResponse:101}),RangeError);
  assert.throws(()=>createElectricity({durationResponse:-1}),RangeError);
  assert.throws(()=>createElectricity({materials:JSON.parse('{"__proto__":50}')}),TypeError);
});
