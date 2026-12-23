// Exercise the controller without a browser, USB hardware or network.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import * as drums from '../app/javascript/drums.js'

class Element {
  children=[]
  get options(){return this.children}
  style={}
  getAttribute(key){return this[key]}
  classList={toggle(){}}
  append(child){ this.children.push(child);child.parentElement=this }
  replaceChildren(){this.children=[]}
  add(child){this.append(child)}
  setAttribute(key,value){this[key]=value}
}
const html=fs.readFileSync('app/views/kits/index.html.erb','utf8')
const elements=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Element()]))
const targets=Array.from({length:17},(_,zone)=>Object.assign(new Element(),{dataset:{zone}}))
elements.drums=Object.assign(new Element(),{querySelectorAll:()=>targets})
const sent=[], kits={}
const input={state:'connected',name:'EDRUM',open(){}}
const output={...input,send(data){sent.push(data)}}
let panel, reloads=0
const context={
  ...drums,clearTimeout,setTimeout,Option:Element,Controller:class { element={dataset:{names:"{}",version:"1"}}; get targets(){return {}} },
  Application:{start:()=>({register:(_,Studio)=>{panel=new Studio()}})},
  sessionStorage:{getItem(){},setItem(){}},setInterval(){},clearInterval(){},
  window:{location:{reload(){reloads++}},addEventListener(){},removeEventListener(){}},
  document:{getElementById:id=>elements[id],createElement:()=>new Element(),querySelector:()=>({content:'token'})},
  navigator:{requestMIDIAccess:async()=>({inputs:[input],outputs:[output]})},
  fetch:async(url,opts)=>{
    if(opts.body) kits[url]=JSON.parse(opts.body)
    return {ok:true,json:async()=>({version:"2",kit:structuredClone(kits[url]),exported:true})}
  }
}
vm.runInNewContext(fs.readFileSync('app/javascript/application.js','utf8').replace(/^import .*$/gm,''),context)
panel.connect()
await new Promise(resolve=>setImmediate(resolve))
assert.equal(panel.buttons.length,17)
elements.velocity.value=65
elements.mapNav.onclick()
assert.equal(elements.kitView.hidden,true)
assert.equal(elements.mapView.hidden,false)
elements.filter.value='confirmed'
elements.filter.onchange()
assert.equal(elements.emptyMap.hidden,false)
elements.filter.value='pending'
elements.filter.onchange()
assert.equal(elements.emptyMap.hidden,true)
elements.filter.value='all'
elements.filter.onchange()
elements.midiNav.onclick()
assert.equal(elements.midiView.hidden,false)
elements.kitNav.onclick()
assert.equal(elements.kitView.hidden,false)
elements.level.oninput({target:{value:'1'}})
assert.match(elements.effective.textContent,/1.*127/)
elements.level.oninput({target:{value:'100'}})
await elements.connect.onclick()
assert.equal(elements.connection.textContent,'EDRUM conectada')
targets[12].onclick()
assert.deepEqual(sent[0],[153,38,65])
elements.switchZone.onclick()
assert.equal(panel.index,13)
for(let i=0;i<17;i++){
  targets[i].onclick()
  assert.equal(panel.index,i)
  assert.equal(sent.at(-2)[1],drums.zones[i][2])
}
targets[12].onclick()
panel.tune(39)
panel.fields.pitch.oninput({target:{value:'-2'}})
elements.learn.onclick()
input.onmidimessage({data:[153,40,80]})
assert.equal(panel.current.note,40)
assert.equal(panel.current.confirmed,false)
panel.tune(39)
await panel.checkVersion()
assert.equal(reloads,0)
assert.equal(elements.updateNotice.hidden,false)
await panel.save()
assert.match(elements.state.textContent,/kit-01.json/)
assert.match(elements.slot.options[0].text,/Meu kit 1/)
await panel.load('2')
assert.equal(elements.slot.value,'2')
assert.equal(panel.current.note,38)
await panel.load('1')
assert.equal(panel.current.note,39)
assert.equal(panel.current.settings.pitch,'-2')
await elements.query.onclick()
assert.equal(sent.at(-1).join(','),'240,126,127,6,1,247')
input.onmidimessage({data:Buffer.from('f07e7f060200200000071d29312e3134f7','hex')})
assert.match(elements.identity.textContent,/1\.14/)
assert.match(elements.readings.textContent,/DREAM.*1\.14/)
panel.disconnect()
console.log('Painel, troca de kits, notas e SysEx simulados OK')
await elements.connect.onclick()
input.onmidimessage({data:[201,5]})
input.onmidimessage({data:[185,7,83]})
input.onmidimessage({data:[185,7,94]})
assert.match(elements.readings.textContent,/Programa.*5/)
assert.match(elements.readings.textContent,/CC 7.*94/)
assert.doesNotMatch(elements.readings.textContent,/83/)
assert.equal(panel.current.note,39)
elements.resetCapture.onclick()
assert.doesNotMatch(elements.readings.textContent,/CC 7/)
panel.disconnect()
elements.resetCapture.onclick()
await panel.checkVersion()
assert.equal(reloads,1)
// Simulate the module, including the browser's matching MIDI-CI destination.
output.send=bytes=>{
  let data
  if(bytes[3]===6) data=Buffer.from('f07e7f060200200000071d29312e3134f7','hex')
  if(bytes[3]===13) data=[240,126,127,13,113,2,7,6,5,4,...bytes.slice(6,10),0,32,0,0,7,29,41,49,46,49,52,8,0,4,0,0,0,0,247]
  if(bytes[3]===5) data=[240,126,127,5,3,0,0,0,4,75,105,99,107,247]
  queueMicrotask(()=>input.onmidimessage({data}))
}
await elements.probe.onclick()
assert.equal(kits['/usb-report'].sample,'Kick')
assert.match(kits['/usb-report'].identity,/1\.14/)
assert.match(kits['/usb-report'].discovery,/anunciado/)
assert.match(elements.probeStatus.textContent,/salvo/)
panel.disconnect()
console.log('Diagnóstico USB simulado OK')
const realTimer=context.setTimeout
context.setTimeout=fn=>setTimeout(fn,1)
const queries=[]
output.send=bytes=>{
  queries.push(bytes[3])
  if(bytes[3]===6) input.onmidimessage({data:Buffer.from('f07e7f060200200000071d29312e3134f7','hex')})
}
await elements.probe.onclick()
assert.deepEqual(queries,[6,13,5])
assert.match(kits['/usb-report'].sample,/Sem resposta/)
queries.length=0
output.send=bytes=>queries.push(bytes[3])
await elements.probe.onclick()
assert.deepEqual(queries,[6])
assert.match(elements.probeStatus.textContent,/não confirmada/)
panel.disconnect()
context.setTimeout=realTimer
