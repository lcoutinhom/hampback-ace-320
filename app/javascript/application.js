import '@hotwired/turbo-rails'
import {Application, Controller} from '@hotwired/stimulus'
import {zones, strike, revision, usbQueries, usbReply} from 'drums'

const $ = id => document.getElementById(id)
const show = (id,text) => { $(id).textContent=text }
const parameters={
  sound:'Timbre / nº', volume:'Volume', pitch:'Afinação', pan:'Panorama',
  decay:'Decaimento', reverb:'Reverb', chorus:'Chorus', sensitivity:'Sensibilidade',
  threshold:'Limiar', curve:'Curva', crosstalk:'Diafonia', retrigger:'Retrigger', other:'Outros'
}
const controlNames={0:'Banco MSB',1:'Modulação',4:'Pedal',6:'Entrada de dados',7:'Volume do canal',
  10:'Panorama',11:'Expressão',32:'Banco LSB',64:'Sustentação',91:'Efeito 1',93:'Efeito 3',
  98:'NRPN LSB',99:'NRPN MSB',100:'RPN LSB',101:'RPN MSB'}
const app = Application.start()

app.register('studio',class extends Controller {
  connect(){
    this.index=12
    this.history=[]
    this.slot='1'
    this.names=JSON.parse(this.element.dataset.names)
    this.resetCapture()
    $('resetCapture').onclick=()=>this.resetCapture()
    $('exportCapture').onclick=()=>{
      const blob=new Blob([JSON.stringify(this.capture)],{type:'application/json'})
      const a=document.createElement('a')
      a.href=URL.createObjectURL(blob)
      a.download='EDRUM-'+Date.now()+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),1000)
    }
    this.setupPads()
    this.setupMap()
    for(const id of ['kit','map','midi']) $(id+'Nav').onclick=()=>this.navigate(id)
    $('filter').onchange=()=>{if(this.rows) this.filterMap()}
    $('editZone').onclick=()=>this.focusEditor()
    $('backKit').onclick=()=>$('kitNav').focus()
    for(const [id,size] of [['slot',20],['channel',16]]){
      $(id).replaceChildren()
      for(let i=1;i<=size;i++) $(id).add(new Option(id==='slot'?this.slotName(i):i,i))
    }
    $('channel').value=10
    $('slot').onchange=()=>{
      if(this.dirty&&!confirm('Descartar as alterações deste kit?')) $('slot').value=this.slot
      else this.load($('slot').value)
    }
    $('save').onclick=()=>this.save()
    $('name').oninput=()=>this.change()
    $('velocity').oninput=()=>{
      show('strength',$('velocity').value)
      this.updateStrength()
    }
    $('note').onchange=()=>this.tune($('note').valueAsNumber)
    $('minus').onclick=()=>this.tune(this.current.note-1)
    $('plus').onclick=()=>this.tune(this.current.note+1)
    $('play').onclick=()=>this.play()
    for(const key of ['voice','level','confirmed']){
      $(key).oninput=e=>{
        this.current[key]=key==='confirmed'?e.target.checked:key==='level'?+e.target.value:e.target.value
        this.change()
      }
    }
    $('connect').onclick=()=>this.link(false)
    $('query').onclick=()=>this.link(true)
    $('probe').onclick=()=>this.diagnose()
    this.warn=e=>{if(this.dirty){e.preventDefault();e.returnValue=true}}
    window.addEventListener('beforeunload',this.warn)
    $('reload').onclick=()=>window.location.reload()
    this.poll=setInterval(()=>this.checkVersion(),4000)
    const last=sessionStorage.getItem('hammpbackSlot')
    this.load(/^([1-9]|1[0-9]|20)$/.test(last)?last:'1')
  }
  navigate(view){
    for(const id of ['kit','map','midi']){
      $(id+'View').hidden=id!==view
      $(id+'Nav').setAttribute('aria-pressed',String(id===view))
    }
    if(view!=='kit') this.stopLearning()
  }
  focusEditor(){
    $('editor').scrollIntoView({block:'start'})
    $('note').focus({preventScroll:true})
  }
  filterMap(){
    const filter=$('filter').value
    let visible=0
    this.rows.forEach((row,i)=>{
      const hidden=filter==='confirmed'?!row.confirmed:filter==='pending'&&row.confirmed
      this.cells[i][0].parentElement.hidden=hidden
      if(!hidden) visible++
    })
    $('emptyMap').hidden=visible>0
  }
  get speed(){return Math.max(1,Math.round(+$('velocity').value*this.current.level/100))}
  updateStrength(){
    show('effective','Força MIDI · '+this.speed+' / 127'+(this.speed<10?' · Som muito baixo':''))
    $('effective').classList.toggle('quiet',this.speed<10)
  }
  slotName(i){
    return String(i).padStart(2,'0')+' · '+(this.names[i]||'Livre')
  }
  async checkVersion(){
    if(document.hidden||this.checking) return
    this.checking=true
    try{
      const response=await fetch('/',{headers:{Accept:'application/json'},cache:'no-store'})
      if(!response.ok) return
      const {version}=await response.json()
      if(!version||version===this.element.dataset.version) return
      if(this.dirty||this.busy||this.out||this.capture.length){
        $('updateNotice').hidden=false
      }else window.location.reload()
    }catch{ /* A próxima consulta tenta novamente. */ }
    finally{this.checking=false}
  }
  disconnect(){
    clearInterval(this.poll)
    window.removeEventListener('beforeunload',this.warn)
    this.detach()
  }
  setupPads(){
    this.zoneElements=Array.from($('drums').querySelectorAll('[data-zone]'))
    for(const target of this.zoneElements){
      const i=Number(target.dataset.zone)
      target.onclick=()=>this.buttons[i].onclick()
    }
    $('switchZone').onclick=()=>{
      if(this.index<16) this.buttons[this.index ^ 1].onclick()
    }
    $('pads').replaceChildren()
    let pad
    this.buttons=zones.map(([name,part],i)=>{
      if(i%2===0){
        pad=document.createElement('div')
        pad.className='pad'
        const label=document.createElement('b')
        label.textContent=name
        pad.append(label)
        $('pads').append(pad)
      }
      const button=document.createElement('button')
      button.onclick=()=>{
        this.index=i
        this.render()
        this.play()
      }
      pad.append(button)
      return button
    })
  }
  setupMap(){
    this.fields={}
    $('settings').replaceChildren()
    for(const [key,name] of Object.entries(parameters)){
      const label=document.createElement('label')
      label.textContent=name
      const field=document.createElement('input')
      field.maxLength=80
      field.placeholder='—'
      field.oninput=e=>{
        this.current.settings??={}
        this.current.settings[key]=e.target.value
        this.change()
      }
      label.append(field)
      if(['sound','reverb','sensitivity','other'].includes(key)){
        const title=document.createElement('h3')
        title.textContent=({sound:'Som',reverb:'Efeitos',sensitivity:'Resposta do pad',other:'Observações'})[key]
        $('settings').append(title)
      }
      $('settings').append(label)
      this.fields[key]=field
    }
    const table=$('matrix')
    table.replaceChildren()
    const header=document.createElement('tr')
    for(const label of ['Zona','Nota','Força','Som identificado','Timbre desejado',...Object.values(parameters)]){
      const th=document.createElement('th')
      th.textContent=label
      header.append(th)
    }
    table.append(header)
    this.cells=zones.map(([name,part],i)=>{
      const tr=document.createElement('tr')
      const first=document.createElement('th')
      const btn=document.createElement('button')
      btn.textContent=name+' · '+part
      btn.onclick=()=>{
        this.index=i
        this.render()
        this.navigate('kit')
        this.focusEditor()
      }
      first.append(btn)
      tr.append(first)
      table.append(tr)
      return Array.from({length:4+Object.keys(parameters).length},()=>{
        const td=document.createElement('td')
        tr.append(td)
        return td
      })
    })
    $('learn').onclick=()=>{
      if(this.learning){this.stopLearning();return}
      if(!this.input){show('learnStatus','Conecte a EDRUM primeiro.');return}
      show('learnStatus','Aguardando uma nota de entrada por 15 s. Sem pads, use os botões − e +.')
      show('learn','Cancelar captura')
      this.learning=setTimeout(()=>this.stopLearning('Nenhuma nota recebida.'),15000)
    }
  }
  stopLearning(message=''){
    clearTimeout(this.learning)
    this.learning=null
    show('learn','Capturar próxima nota MIDI')
    show('learnStatus',message)
  }
  get current(){return this.rows[this.index]}
  render(){
    this.stopLearning()
    const row=this.current
    for(const [key,field] of Object.entries(this.fields)) field.value=row.settings?.[key]??''
    show('zone',zones[this.index].slice(0,2).join(' · '))
    for(const key of ['level','voice','note']) $(key).value=row[key]
    $('confirmed').checked=row.confirmed
    this.refresh()
  }
  refresh(){
    this.buttons.forEach((button,i)=>{
      const row=this.rows[i]
      const values=[row.note,row.level+'%',row.confirmed?'Sim':'Pendente',row.voice,
        ...Object.keys(parameters).map(key=>row.settings?.[key])]
      this.cells[i].forEach((cell,j)=>{cell.textContent=String(values[j]??'')||'—'})
      button.textContent=zones[i][1]+' · '+row.note+(row.confirmed?' ✓':'')
      button.setAttribute('aria-label',zones[i][0]+' '+button.textContent)
      button.setAttribute('aria-pressed',String(this.index===i))
      button.parentElement.classList.toggle('active',Math.floor(i/2)===Math.floor(this.index/2))
    })
    for(const target of this.zoneElements){
      const i=Number(target.dataset.zone)
      target.classList.toggle('playing',i===this.index)
      target.setAttribute('aria-label',this.buttons[i].getAttribute('aria-label'))
    }
    show('selected',zones[this.index].slice(0,2).join(' · ')+' · '+this.current.note)
    $('switchZone').hidden=this.index===16
    if(this.index<16) show('switchZone','Tocar '+zones[this.index ^ 1][1].toLowerCase())
    this.filterMap()
    this.updateStrength()
    const noted=Object.values(this.current.settings??{}).filter(value=>value.trim()).length
    show('noted',noted?noted+' de '+Object.keys(parameters).length:'Anotar')
    show('gain',this.current.level+'%')
    show('count',this.rows.filter(r=>r.confirmed).length+'/17 identificadas')
  }
  change(){
    this.dirty=true
    $('save').classList.toggle('primary',true)
    show('state','Alterações pendentes')
    this.refresh()
  }
  tune(n){
    if(Number.isInteger(n)&&n>=0&&n<=127&&n!==this.current.note){
      this.current.note=n
      this.current.confirmed=false
      this.change()
    }
    $('note').value=this.current.note
  }
  lock(value){
    if(value) this.stopLearning()
    this.busy=value
    $('drums').style.pointerEvents=value?'none':''
    for(const id of ['slot','save','name','editor','pads','matrix','drums','switchZone']) $(id).inert=value
  }
  async load(slot){
    this.lock(true)
    try{
      const response=await fetch('/kits/'+slot,{headers:{Accept:'application/json'}})
      if(!response.ok) throw Error()
      const {kit}=await response.json()
      this.rows=kit?.zones??zones.map(([,,note])=>({note,level:100,voice:'',confirmed:false}))
      $('name').value=kit?.name??'Meu kit '+slot
      this.slot=slot
      $('slot').value=slot
      sessionStorage.setItem("hammpbackSlot",slot)
      this.dirty=false
      $('save').classList.toggle('primary',false)
      this.render()
      show('state',kit?'Kit carregado':'Novo kit')
    }catch{
      $('slot').value=this.slot
      show('state','Falha ao carregar. Tente novamente.')
    }finally{
      this.lock(!this.rows)
      $('slot').inert=false
    }
  }
  async save(){
    const name=$('name').value.trim()
    if(!name){show('state','Informe o nome do kit');return}
    this.lock(true)
    try{
      const response=await fetch('/kits/'+this.slot,{
        method:'PUT',
        headers:{'Content-Type':'application/json','X-CSRF-Token':document.querySelector('meta[name=csrf-token]').content},
        body:JSON.stringify({name,zones:this.rows})
      })
      if(!response.ok) throw Error()
      const {kit,exported}=await response.json()
      this.names[this.slot]=kit.name
      $('slot').options[Number(this.slot)-1].text=this.slotName(this.slot)
      this.dirty=false
      $('save').classList.toggle('primary',false)
      show('state',exported?'Salvo no SQLite e em kits/kit-'+this.slot.padStart(2,'0')+'.json':'Salvo no SQLite · cópia JSON indisponível')
    }catch{show('state','Não foi possível salvar. Tente novamente.')}
    finally{this.lock(false)}
  }
  log(text){
    this.history=[text,...this.history].slice(0,30)
    show('log',this.history.join('\n'))
    $('log').scrollTop=0
  }
  play(){
    if(!this.out||this.out.state!=='connected'){
      show('guide','Clique em Conectar MIDI para ouvir a peça no fone do módulo.')
      return
    }
    const speed=this.speed
    try{
      strike(this.out,+$('channel').value,this.current.note,speed)
      show('guide','Nota '+this.current.note+' enviada · Canal '+$('channel').value+' · '+$('zone').textContent)
      this.log('→ '+$('zone').textContent+' · '+this.current.note+' / '+speed)
    }catch{show('connection','Reconecte a EDRUM')}
  }
  resetCapture(){
    this.capture=[]
    this.values=new Map()
    show('readings','Aguardando dados da EDRUM')
    show('captureCount','0 mensagens')
    $('exportCapture').disabled=true
  }
  receive(data){
    const [status,key,value]=data
    if(status>=248) return
    const ch='Canal '+((status&15)+1)+' · '
    const version=revision(data)
    const set=(label,v)=>this.values.set(label,v)
    if(version) set('Identidade','DREAM · Revisão '+version)
    else if(status===240) set('SysEx sem identificação',data.length+' bytes')
    else if((status>>4)===12) set(ch+'Programa MIDI',key)
    else if((status>>4)===11) set(ch+'CC '+key+(controlNames[key]?' · '+controlNames[key]:''),value)
    else if((status>>4)===14) set(ch+'Pitch bend',(value<<7)+key-8192)
    else if((status>>4)===13) set(ch+'Pressão do canal',key)
    else if((status>>4)===10) set(ch+'Pressão da nota '+key,value)
    else if((status>>4)===9&&value) set(ch+'Última nota',key+' · intensidade '+value)
    if(this.learning&&(status>>4)===9&&value>0){
      this.tune(key)
      this.stopLearning(ch+'Nota '+key+' recebida. Confira antes de salvar.')
    }
    this.capture.push({time:new Date().toISOString(),bytes:Array.from(data)})
    if(this.capture.length>500) this.capture.shift()
    $('exportCapture').disabled=false
    show('captureCount',this.capture.length+' de até 500 mensagens')
    show('readings',Array.from(this.values,([k,v])=>k+'  →  '+v).join('\n')||'Mensagem sem identificação. Consulte o monitor MIDI.')
  }
  async diagnose(){
    const status=text=>show('probeStatus',text)
    const names={identity:'Identidade',discovery:'Recursos',sample:'Amostra 0'}
    const results={}
    $('probe').disabled=$('connect').disabled=$('query').disabled=true
    status('Aguardando permissão SysEx…')
    show('probeResults','')
    try{
      if(!await this.link(true,true)) return status('Confira o USB e a permissão SysEx.')
      const port=this.out
      const muid=Array.from({length:4},()=>Math.floor(Math.random()*126)+1)
      for(const [kind,bytes] of Object.entries(usbQueries(muid))){
        status('Consultando · '+names[kind])
        results[kind]=await new Promise(resolve=>{
          const finish=value=>{
            clearTimeout(timeout)
            this.pendingUsb=null
            resolve(value)
          }
          const timeout=setTimeout(()=>finish('Sem resposta em 4 s'),4000)
          this.pendingUsb=data=>{
            if(!data) return finish(null)
            const reply=usbReply(kind,data,muid)
            if(reply!==null) finish(reply)
          }
          try{port.send(bytes)}
          catch(error){finish(null)}
        })
        if(!results[kind]||this.out!==port) return status('Teste interrompido. Reconecte o módulo.')
        show('probeResults',Object.entries(results).map(([k,v])=>names[k]+' · '+v).join('\n'))
        if(kind==='identity'&&!results[kind].startsWith('DREAM')){
          return status('Identidade DREAM não confirmada. Verifique o módulo e a permissão SysEx.')
        }
      }
      const response=await fetch('/usb-report',{
        method:'POST',
        headers:{'Content-Type':'application/json','X-CSRF-Token':document.querySelector('meta[name=csrf-token]').content},
        body:JSON.stringify(results)
      })
      status(response.ok?'Relatório salvo em kits/diagnostico-usb.json':'Resultado na tela. Falha ao salvar o relatório.')
    }catch{status('Falha no teste ou na gravação local. Confira os resultados acima.')}
    finally{
      $('probe').disabled=$('connect').disabled=false
      $('query').disabled=!this.out
    }
  }
  detach(){
    this.pendingUsb?.(null)
    this.stopLearning()
    clearTimeout(this.timer)
    if(this.input) this.input.onmidimessage=null
    if(this.access) this.access.onstatechange=null
    this.input=this.out=this.access=null
  }
  async link(sysex,diagnostic=false){
    if(!navigator.requestMIDIAccess){show('connection','Use Chrome ou Edge em localhost');return}
    try{
      const access=await navigator.requestMIDIAccess({sysex})
      const find=ports=>Array.from(ports.values()).find(p=>p.state==='connected'&&/EDRUM/i.test(p.name))
      const input=find(access.inputs),out=find(access.outputs)
      if(!input||!out){show('connection','EDRUM ausente');return}
      await Promise.all([input.open(),out.open()])
      if(!this.input||this.input.id!==input.id) this.resetCapture()
      this.detach()
      Object.assign(this,{input,out,access})
      show('connection','EDRUM conectada')
      show('connect','Reconectar')
      show('guide','Toque na bateria para ouvir pelo fone do módulo.')
      $('query').disabled=diagnostic
      access.onstatechange=()=>{
        if([input,out].some(port=>port.state==='disconnected')){
          this.detach()
          show('connection','EDRUM desconectada')
          show('guide','Verifique o cabo USB e clique em Reconectar. A leitura anterior continua na área MIDI.')
          show('identity','Consulta SysEx opcional')
          $('query').disabled=true
        }
      }
      input.onmidimessage=({data})=>{
        this.pendingUsb?.(data)
        this.receive(data)
        const version=revision(data)
        if(version){
          clearTimeout(this.timer)
          show('identity','DREAM · Revisão '+version)
        }
        if(data[0]<248) this.log('← '+Array.from(data.slice(0,32),n=>n.toString(16).padStart(2,'0')).join(' '))
      }
      if(diagnostic) return true
      if(sysex){
        show('identity','Consultando…')
        this.timer=setTimeout(()=>show('identity','Sem resposta em 4 s'),4000)
        out.send([240,126,127,6,1,247])
      }
    }catch{show(sysex?'identity':'connection','Confira a permissão MIDI do navegador')}
  }
})
