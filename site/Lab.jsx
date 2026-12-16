import React,{useState} from 'react'
import {createMockApi} from '../sdk/mock'
import {ArrowUpRight,RefreshCw} from 'lucide-react'
const experiments=[
 ['haulpoint','Rescue a late delivery','Your customer leaves in 35 minutes. Pick a driver and collect cash at the door.'],
 ['tallywave','Buy today or wait?','Test a laptop purchase against your rent, grocery bill and payday.'],
 ['dwellatlas','Find the cheaper home','Change office days and taxi fares. Watch the better deal switch neighborhoods.'],
 ['roamfold','Split a Kyoto trip','Enter three receipts to work out who owes whom, down to the cent.']
]
export function Application({i}){
 const [slug,title,desc]=experiments[i]
 return <div className="real"><small>TRY THE FULL APP</small><h3>{title}</h3><p>{desc}</p><a className="button" target="_blank" rel="noreferrer" href={'https://'+slug+'-shishir.vercel.app/?challenge'}>Open {['Haulpoint','Tallywave','DwellAtlas','Roamfold'][i]} <ArrowUpRight/></a></div>
}
export function MockLab(){
 const [api,set]=useState(null),[orders,O]=useState([]),[seed,S]=useState(42),[line,L]=useState('Run a sample request to begin.')
 async function load(){
  const a=createMockApi({seed,count:4})
  set(a);S(seed+1);O(await (await a.fetch('/orders')).json());L('200 · GET /orders · seed '+seed)
 }
 async function update(id){
  const state=orders.find(x=>x.id===id).status==='queued'?'sent':'delivered'
  const r=await api.fetch('/orders/'+id,{method:'PATCH',body:JSON.stringify({status:state})})
  const changed=await r.json()
  O(orders.map(x=>x.id===id?changed:x));L(r.status+' · PATCH /orders/'+id+' → '+changed.status)
 }
 return <section className="wrap mock"><small>FOR DEVELOPERS / MOCK API</small><h2>Test orders without a server</h2>
 <p>Generate four sample orders, dispatch one and mark it delivered. These requests run in this tab. Your real orders stay untouched.</p>
 <button onClick={load}><RefreshCw/>{orders.length?'Generate new orders':'Generate sample orders'}</button>
 <pre aria-live="polite">{line}</pre>
 {orders.map(o=><div key={o.id} className="mockrow"><b>#{o.id} · {o.customer}</b><span>{o.city} · ${(o.amountCents/100).toFixed(2)}</span><small>{o.status}</small><button disabled={o.status==='delivered'} onClick={()=>update(o.id)}>{{queued:'Dispatch',sent:'Mark delivered',delivered:'Delivered'}[o.status]}</button></div>)}
 </section>
}
