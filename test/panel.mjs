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
