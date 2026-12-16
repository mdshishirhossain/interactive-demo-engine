import React,{useState} from 'react'
import {X,Plus,Play,ArrowUp} from 'lucide-react'
import {customFlow} from './custom'
export default function Builder({flow,apply}){
 const [title,T]=useState(flow?.subtitle||'Design approval')
 const [rows,R]=useState(flow?.steps.map(x=>[x.role,x.label])||[['Designer','Submit design'],['Client','Approve design'],['Designer','Publish update']])
 const [focus,F]=useState(0)
 const presets=[
 ['Design approval',['Designer','Submit design'],['Client','Approve design'],['Designer','Publish update']],
 ['Return a damaged item',['Buyer','Report damage'],['Support','Review photo'],['Warehouse','Receive item'],['Finance','Refund order']],
 ['Book a consultation',['Patient','Choose a time'],['Clinic','Confirm appointment'],['Patient','Check in']]
 ]
 const [error,E]=useState('')
 const change=(i,k,v)=>R(rows.map((r,j)=>j===i?r.map((x,h)=>h===k?v:x):r))
 function submit(e){
  e.preventDefault()
  try{apply(customFlow([title.trim(),...rows.map(r=>r.map(x=>x.trim()))]))}
  catch(err){E(err.message)}
 }
 return <form className="builder" onSubmit={submit}>
 <p>Pick a template. Give each person an action and use the arrows to reorder the steps. Shared links contain your labels, so use sample data only.</p>
 <div className="actions">{presets.map(([name,...items])=><button type="button" key={name} onClick={()=>{R(items);T(name);E('');F(0)}}>{name}</button>)}</div>
 <div className="editgrid"><div>
 <label>Demo title<input required maxLength="40" value={title} onChange={e=>T(e.target.value)}/></label>
 <small>STEPS · {rows.length}/6</small>
 {rows.map(([role,action],i)=><div className="fields" onFocus={()=>F(i)} key={i}>
 <label>Role {i+1}<input required value={role} maxLength="18" onChange={e=>change(i,0,e.target.value)}/></label>
 <label>Action {i+1}<input required value={action} maxLength="40" onChange={e=>change(i,1,e.target.value)}/></label>
 <button type="button" className="circle" disabled={!i} aria-label={'Move step '+(i+1)+' up'} onClick={()=>{const next=rows.slice();next.splice(i-1,0,...next.splice(i,1));R(next)}}><ArrowUp/></button>
 <button type="button" className="circle" disabled={rows.length<=2} aria-label={'Remove step '+(i+1)} onClick={()=>R(rows.filter((_,j)=>j!==i))}><X/></button>
 </div>)}
 </div><div className="path"><small>LIVE WORKFLOW</small>{rows.map(([role,label],i)=><button type="button" key={i} aria-pressed={focus===i} onClick={e=>{F(i);e.currentTarget.form.querySelectorAll('.fields')[i].querySelector('input').focus()}}><b>{i+1}</b><span><small>{role||'Role'}</small>{label||'Name the action'}</span></button>)}</div></div>
 {error&&<p role="alert">{error}</p>}
 <div className="row"><button type="button" disabled={rows.length>=6} onClick={()=>R([...rows,['','']])}><Plus/>Add step</button>
 <button className="primary"><Play/>Run demo</button></div></form>
}
