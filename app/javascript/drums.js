// General MIDI starting points only. Rim notes need ear training on the ACE.
export const zones = [
  ['Chimbal','Corpo',42],['Chimbal','Borda',46],
  ['Crash 1','Corpo',49],['Crash 1','Borda',55],
  ['Crash 2','Corpo',57],['Crash 2','Borda',52],
  ['Ride','Corpo',51],['Ride','Borda',59],
  ['Tom 1','Pele',48],['Tom 1','Aro',50],
  ['Tom 2','Pele',45],['Tom 2','Aro',47],
  ['Caixa','Pele',38],['Caixa','Aro',37],
  ['Surdo','Pele',41],['Surdo','Aro',43],
  ['Bumbo','Pele',36]
]
export function revision(bytes) {
  if(bytes.length!==17 || bytes[16]!==247 ||
    ![240,126,null,6,2,0,32,0].every((n,i)=>n===null||bytes[i]===n)) return null
  const value=String.fromCharCode(...bytes.slice(12,16))
  return /^\d\.\d{2}$/.test(value) ? value : null
}
export function strike(port,channel,note,velocity){
  for(const [v,min,max] of [[channel,1,16],[note,0,127],[velocity,1,127]]){
    if(!Number.isInteger(v)||v<min||v>max) throw RangeError('Valor MIDI inválido')
  }
  port.send([143+channel,note,velocity])
  port.send([127+channel,note,0],performance.now()+180)
}

// Only universal non-real-time inquiries. Never transmit sample data.
export function usbQueries(muid){
  return {
    identity:[0xf0,0x7e,0x7f,6,1,0xf7],
    discovery:[0xf0,0x7e,0x7f,0x0d,0x70,2,...muid,127,127,127,127,
      0x7d,0,0, 0,0, 0,0, 1,0,0,0, 0, 0,4,0,0, 0,0xf7],
    sample:[0xf0,0x7e,0x7f,5,4,0,0,0xf7]
  }
}

export function usbReply(kind,d,muid){
  if(d[0]!==240||d[1]!==126||d[d.length-1]!==247) return null
  if(kind==='identity'){
    const version=revision(d)
    return version?'DREAM · '+version:null
  }
  if(kind==='discovery'&&d[3]===13&&d[4]===113&&
     ((d[5]===1&&d.length===31)||(d[5]===2&&d.length===33))&&
     muid.every((b,i)=>d[i+10]===b)){
    return 'MIDI-CI · Property Exchange '+(d[25]&8?'anunciado':'não anunciado')
  }
  if(kind==='sample'&&d[3]===5&&d[4]===3&&d[5]===0&&d[6]===0){
    const offset=8+d[7]
    if(offset+2+d[offset]!==d.length) return null
    return String.fromCharCode(...d.slice(offset+1,-1)).trim()||'Resposta sem nome'
  }
  return null
}
