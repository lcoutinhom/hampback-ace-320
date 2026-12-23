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
