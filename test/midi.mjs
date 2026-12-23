import assert from 'node:assert/strict'
import {zones, revision, strike} from '../app/javascript/drums.js'
assert.equal(zones.length,17)
assert.equal(revision(Buffer.from('f07e7f060200200000071d29312e3134f7','hex')),'1.14')
assert.equal(revision([0xf0]),null)
let sent=[]
const out={send:data=>sent.push(data)}
strike(out,10,38,65)
assert.deepEqual(sent,[[153,38,65],[137,38,0]])
assert.throws(()=>strike(out,10,128,70))
