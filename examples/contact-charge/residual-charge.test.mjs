// SPDX-License-Identifier: MPL-2.0
import test from 'node:test'
import assert from 'node:assert/strict'
import {createResidualCharge} from './residual-charge.mjs'

const a={id:1},b={id:2},pair={a,b,kind:'pair'}
const create=(changes={})=>createResidualCharge({
  residualMs:1500,releasePercent:95,transferPercent:35,wallPercent:85,
  buttonPercent:90,contactPercent:6,...changes
})
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10)

test('E01 finite charge, freeze and scene isolation',()=>{
  const x=create(),y=create()
  x.release(a,.8)
  near(x.read(a),.76)
  x.advance(0,()=>true)
  near(x.read(a),.76)
  x.advance(750,()=>true)
  near(x.read(a),.38)
  near(y.read(a),0)
  x.advance(750,()=>true)
  assert.equal(x.size,0)
})
test('E02 conservative exchange once per continuous contact',()=>{
  const x=create()
  x.release(a,1)
  x.contact(pair,1,1)
  near(x.read(b),.95*.35)
  x.contact({...pair,a:b,b:a},1,1)
  near(x.read(b),.95*.35)
  x.advance(0,()=>true)
  x.contact(pair,1,1)
  assert.ok(x.read(b)>.95*.35)
  near(x.read(a)+x.read(b),.95)
  x.advance(1500,()=>true)
  assert.equal(x.size,0)
})
test('E05 retention depends on the support and does not renew lifetime',()=>{
  const x=create()
  x.release(a,1)
  x.advance(500,()=>true)
  x.contact({a,kind:'button'},1,1)
  x.contact({a,kind:'wall',nx:1,ny:0},1,1)
  near(x.read(a),.95*2/3*.90*.85)
  x.advance(1000,()=>true)
  assert.equal(x.size,0)
})
test('Zero settings, insulating material and weak impacts',()=>{
  for(const settings of [{residualMs:0},{releasePercent:0}]){
    const x=create(settings)
    x.release(a,1)
    assert.equal(x.size,0)
  }
  for(const [settings,gain,power] of [[{transferPercent:0},1,1],[{},0,1],[{},1,.01]]){
    const x=create(settings)
    x.release(a,1)
    x.contact(pair,gain,power)
    near(x.read(a),.95)
    near(x.read(b),0)
  }
})
