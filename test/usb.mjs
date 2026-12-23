import assert from 'node:assert/strict'
import {usbQueries,usbReply} from '../app/javascript/drums.js'
const id=[1,2,3,4]
const q=usbQueries(id)
assert.deepEqual(q.identity,[240,126,127,6,1,247])
assert.deepEqual(q.sample,[240,126,127,5,4,0,0,247])
assert.equal(q.discovery.length,32)
assert.equal(usbReply('identity',Buffer.from('f07e7f060200200000071d29312e3134f7','hex'),id),'DREAM · 1.14')
const ci=[240,126,127,13,113,2,7,6,5,4,...id,0,32,0,0,7,29,41,49,46,49,52,8,0,4,0,0,0,0,247]
assert.match(usbReply('discovery',ci,id),/anunciado/)
assert.equal(usbReply('discovery',ci,[4,3,2,1]),null)
const name=[240,126,127,5,3,0,0,0,4,75,105,99,107,247]
assert.equal(usbReply('sample',name,id),'Kick')
assert.equal(usbReply('sample',name.slice(0,-1),id),null)
assert.equal(usbReply('sample',q.sample,id),null)
