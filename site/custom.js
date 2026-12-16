import {createDemo} from '../sdk/index.js'
const phrase=/^[A-Za-z0-9][A-Za-z0-9 ,&'()_-]{1,39}$/
export function customFlow(raw){
 if(!Array.isArray(raw)||raw.length<3||raw.length>7||typeof raw[0]!=='string'||!phrase.test(raw[0]))throw Error('Use a 2–40 character English title and two to six steps.')
 const [title,...rows]=raw
 const roles=[]
 const steps=rows.map((row,i)=>{
  if(!Array.isArray(row)||row.length!==2||row.some(v=>typeof v!=='string'))throw Error('Invalid step')
  const [role,label]=row
  if(!/^[A-Za-z][A-Za-z0-9_-]{0,17}$/.test(role))throw Error('Role names must start with a letter and use up to 18 letters, digits, underscores or hyphens.')
  if(!phrase.test(label))throw Error('Use a 2–40 character English action. Start with a letter or digit and avoid special symbols.')
  if(!roles.includes(role))roles.push(role)
  return {id:'step'+i,from:i?'Step_'+i:'Ready',to:i===rows.length-1?'Complete':'Step_'+(i+1),label,done:label,role}
 })
 const encoded=btoa(JSON.stringify(raw)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 return {title:'Custom',subtitle:title,ref:'Community demo',roles,steps,initial:'Ready',id:'custom',encoded}
}
export function loadCustom(hash){
 if(hash.length>1250)throw Error('Link too long')
 const [,payload,...trace]=hash.split('.')
 const config=customFlow(JSON.parse(atob(payload.replaceAll('-','+').replaceAll('_','/'))))
 return {config,engine:createDemo(config,trace.join('.'))}
}
