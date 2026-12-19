import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mountScene} from '../examples/contact-charge/scene.js'
test('O17 importing a scene requires no page or global DOM',()=>{
 assert.equal(typeof mountScene,'function')
 assert.throws(()=>mountScene(null),TypeError)
})