import React,{useState} from 'react'
import {X,Plus,Play,ArrowUp} from 'lucide-react'
import {customFlow} from './custom'
export default function Builder({flow,apply}){
 const [title,T]=useState(flow?.subtitle||'Design approval')
 const [rows,R]=useState(flow?.steps.map(x=>[x.role,x.label])||[['Designer','Submit design'],['Client','Approve design'],['Designer','Publish update']])
 const [error,E]=useState('')
 const change=(i,k,v)=>R(rows.map((r,j)=>j===i?r.map((x,h)=>h===k?v:x):r))
 function submit(e){
  e.preventDefault()
  try{apply(customFlow([title.trim(),...rows.map(r=>r.map(x=>x.trim()))]))}
  catch(err){E(err.message)}
 }
 return <form className="builder" onSubmit={submit}>
 <p>Write a short workflow. Each step unlocks the next. Anyone with a shared link can see these labels. Use sample data only.</p>
 <label>Demo title<input required maxLength="40" value={title} onChange={e=>T(e.target.value)}/></label>
 <small>STEPS · {rows.length}/6</small>
 {rows.map(([role,action],i)=><div className="fields" key={i}>
 <label>Role {i+1}<input required value={role} maxLength="18" onChange={e=>change(i,0,e.target.value)}/></label>
 <label>Action {i+1}<input required value={action} maxLength="40" onChange={e=>change(i,1,e.target.value)}/></label>
 <button type="button" className="circle" disabled={!i} aria-label={'Move step '+(i+1)+' up'} onClick={()=>{const next=rows.slice();next.splice(i-1,0,...next.splice(i,1));R(next)}}><ArrowUp/></button>
 <button type="button" className="circle" disabled={rows.length<=2} aria-label={'Remove step '+(i+1)} onClick={()=>R(rows.filter((_,j)=>j!==i))}><X/></button>
 </div>)}
 {error&&<p role="alert">{error}</p>}
 <div className="row"><button type="button" disabled={rows.length>=6} onClick={()=>R([...rows,['','']])}><Plus/>Add step</button>
 <button className="primary"><Play/>Run demo</button></div></form>
}
