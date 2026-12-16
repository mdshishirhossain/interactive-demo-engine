import {Application,MockLab} from './Lab'
import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ArrowRight,ArrowDown,RotateCcw,Copy,Check,Code2,Truck,Wallet,House,Plane,BookOpen,Share2,X,UserRound,Layers,Undo2,Terminal,Play,Braces,Monitor,Link2,Box,Sun,Moon} from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource-variable/dm-sans'
import {createDemo} from '../sdk/index.js'
import {useDemo} from '../sdk/react.js'
import {examples} from './scenarios.js'
import Builder from './Builder'
import {loadCustom} from './custom'
import {Stack,Route} from './Art.jsx'
import './style.css'

const base=new URL('.',location.href).href
const repo='https://github.com/mdshishirhossain/interactive-demo-engine'
const embed=new URLSearchParams(location.search).has('embed')
const icons=[Truck,Wallet,House,Plane]
const notes=[
 ['A parcel is ready for pickup. Assign it to Mina, the local courier.','Mina has the job. Switch to Courier to collect the parcel.','The parcel is on its way to North Dock.','The parcel has arrived. The recipient can confirm delivery.','The recipient confirmed delivery. This order is complete.'],
 ['Maya needs approval to pay Studio North.','A reviewer needs to approve the request.','Maya can now release the payment.','The sample ledger has been updated.'],
 ['Linden House has an open slot on Friday at 10 AM.','The agent needs to approve Friday’s tour.','The appointment is reserved. Check in as the buyer.','The viewing has been recorded.'],
 ['Sam planned a three-day trip to Kyoto.','Maya can join Sam’s itinerary.','The host can now confirm the booking.','The group is booked for two nights.']
]
function start(){
 const code=location.hash.slice(1)
 const i=examples.findIndex(x=>x.id===code.split('.')[1])
 try{if(code.startsWith('build.'))return {i:4,...loadCustom(code)};if(i>=0)return {i,engine:createDemo(examples[i],code)}}
 catch{}
 return {i:0,engine:createDemo(examples[0]),invalid:code.startsWith('build.')||code.startsWith('v1.')}
}
function CopyButton({value,label='Copy',primary=false}){
 const [msg,set]=useState('')
 async function copy(){
  try{await navigator.clipboard.writeText(value);set('Copied')}
  catch{set('Select and copy manually')}
  setTimeout(()=>set(''),2200)
 }
 return <button className={primary?'primary':''} onClick={copy}>{msg==='Copied'?<Check/>:<Copy/>}{msg||label}</button>
}
function Modal({title,close,children}){
 const d=useRef()
 useEffect(()=>{const el=d.current;el.showModal();return()=>el.close()},[])
 return <dialog className={title==='Demo builder'?'wide':''} ref={d} aria-label={title} onCancel={close}><div className="row"><h2>{title}</h2><button className="circle" aria-label="Close" onClick={close}><X/></button></div>{children}</dialog>
}
function Visual({i,n}){
 if(!i)return <Route step={n}/>
 const [top,main,bottom]=[
 [],['AVAILABLE BALANCE',n===3?'$4,560.00':'$4,800.00','$240.00   /   Studio North'],
 ['LINDEN HOUSE','Fri, 10:00 AM','Oak Lane    /    3 bedrooms'],
 ['KYOTO    /    JAPAN','2 nights','River House   /   '+(n<2?'1 guest':'2 guests')]
 ][i]
 const Icon=icons[i]
 return <div className={'visual v'+i}><Icon/><small>{top}</small><strong>{main}</strong><span>{bottom}</span></div>
}
function App(){
 const [{i,engine,invalid,config},set]=useState(start)
 const [draft,saveDraft]=useState(config)
 const all=draft?[...examples,draft]:examples
 const s=useDemo(engine),a=config||examples[i],n=s.history.length,step=s.next[0],Icon=icons[i]
 const [modal,M]=useState(!embed&&new URLSearchParams(location.search).has('create')?'Demo builder':''),[code,C]=useState(false),[dark,D]=useState(()=>localStorage.getItem('appearance')==='dark')
 const play=useRef()
 const url=base+'#'+(config?'build.'+config.encoded+'.':'')+engine.encode()
 const cloud='https://demo-studio-shishir.vercel.app/'
 const cloudLink=cloud+'#save.'+(config?'build.'+config.encoded+'.':'')+(step?engine.encode():createDemo(a).encode())
 const iframe='<iframe title="'+a.subtitle+' demo" src="'+url.replace('/#','/?embed=1#')+'" width="100%" height="900" loading="lazy"></iframe>'
 const install='npm install '+base+'mdshishirhossain-interactive-demo-engine-0.2.0.tgz'
 useEffect(()=>{
  if(!embed&&location.hash)play.current.scrollIntoView()
  function change(){const data=start();if(data.config)saveDraft(data.config);set(data);play.current.scrollIntoView()}
  window.addEventListener('hashchange',change)
  return()=>window.removeEventListener('hashchange',change)
 },[])
 function choose(j){set({i:j,config:j===4?draft:null,engine:createDemo(all[j])});C(false);history.replaceState(null,'',location.pathname+(embed?'?embed=1':''))}
 function close(){M('');if(location.search.includes('create='))history.replaceState(null,'',location.pathname+location.hash)}
 function jump(){play.current.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 const example="import { createDemo } from '@mdshishirhossain/interactive-demo-engine'\nimport flow from './scenario.json'\n\nconst demo = createDemo(flow)\ndemo.run('"+a.steps[0].id+"')\nconsole.log(demo.read().state) // "+a.steps[0].to+"\nconst snapshot = demo.encode()"
 return <div className={'shell '+(dark?'dark ':'')+(embed?'embedded':'')}>
 {!embed&&<><header><div className="wrap row"><a className="brand" href={base}><img src={base+"mark.svg"}/>Demo Engine</a><nav><a href={cloud}>Studio ↗</a>
 <button onClick={jump}>Playground</button><button onClick={()=>M('Quickstart')}>Docs</button></nav>
 <div className="actions"><button className="circle" aria-label="Toggle theme" onClick={()=>{localStorage.setItem('appearance',dark?'light':'dark');D(!dark)}}>{dark?<Sun/>:<Moon/>}</button>
 <a className="button git" href={repo}>GitHub <ArrowUpRight/></a></div></div></header>
 <section className="hero wrap"><div className="intro"><div className="eyebrow"><span/>Open source <b>·</b> v0.2.0</div>
 <h1>Show your app<br/><em>step by step.</em></h1>
 <p>Let a customer try your product before signing up. Choose who does what, then share a link they can play through.</p>
 <div className="actions"><button className="primary" onClick={jump}><Play fill="currentColor"/>Try a demo</button><button onClick={()=>M('Demo builder')}><Layers/>Build yours</button></div>
 </div><div className="drawing"><Stack/></div></section>
 <section className="wrap how">{[['01','Describe a task','Start with an example or write up to six steps.'],['02','Play both sides','Be the dispatcher, then the courier and the customer.'],['03','Share a copy','Send a link or save to Studio for opt-in progress reports.']].map(([n,t,d])=><div key={n}><small>{n}</small><b>{t}</b><p>{d}</p></div>)}</section></>}
 <main className="wrap" ref={play}>
 <div className="row heading"><h2>{embed?'Demo Engine':'Try it yourself'}</h2><div className="actions">{!embed&&<button className="maker" onClick={()=>M('Demo builder')}><Layers/>{draft?'Edit demo':'Create demo'}</button>}</div></div>
 {invalid&&<p role="alert">This link is invalid. A fresh delivery demo is open.</p>}
 <section className="board">
 <div className="tabs" aria-label="Scenarios">{all.map((x,j)=>{const I=icons[j]||Layers;return <button key={j} disabled={i===j} aria-pressed={i===j} onClick={()=>choose(j)}><I/>{x.title}</button>})}</div>
 <div className="work">
 <div className="stage">
 <div className="row bar"><small><Box/> {a.ref}</small><div className="actions"><button className="plain" onClick={()=>choose(i)}><RotateCcw/>Reset</button><button onClick={()=>M('Share snapshot')}><Share2/>Share</button></div></div>
 <div className="card">
 <div className="row"><h3>{a.subtitle}</h3><span className="pill">{s.state.replaceAll('_',' ')}</span></div>
 {config?<div className="customView"><small>USER-CREATED EXAMPLE</small><b>{step?.role||'Complete'}</b><span>{step?.label||'All steps finished'}</span></div>:<Visual i={i} n={n}/>}
 <p aria-live="polite">{config?(step?(s.role===step.role?'Run this action to advance the workflow.':'Switch roles to continue.'):'Share the result or reset to try again.'):notes[i][n]}</p>
 <div className="row controls"><label><UserRound/><select aria-label="Active role" value={s.role} onChange={e=>engine.switchRole(e.target.value)}>{a.roles.map(r=><option key={r}>{r}</option>)}</select></label>
 {step?s.available.length?<button className="primary" onClick={()=>engine.run(step.id)}>{step.label}<ArrowRight/></button>:<button className="primary" onClick={()=>engine.switchRole(step.role)}>Switch to {step.role}<ArrowRight/></button>:<button className="primary" onClick={()=>choose(i)}>Run again<RotateCcw/></button>}</div>
 </div></div>
 <aside><div className="row"><h3>Session</h3><button className="plain" onClick={()=>C(!code)}><Braces/>{code?'Timeline':'Inspect'}</button></div>
 {code?<><pre>{JSON.stringify({scenario:s.id,role:s.role,state:s.state,history:s.history,available:s.available.map(x=>x.id)},null,2)}</pre><CopyButton value={JSON.stringify({id:a.id,initial:a.initial,roles:a.roles,steps:a.steps},null,2)} label="Copy scenario JSON"/></>:<>
 <div className="meter">{a.steps.map((_,j)=><b key={j} className={j<n?'on':''}/>)}</div>
 <div className="row muted"><span>{n} of {a.steps.length} steps</span><b>{Math.round(n/a.steps.length*100)}%</b></div>
 <ol>{a.steps.map((x,j)=><li key={x.id} className={j<n?'done':j===n?'now':''}><span>{j<n?<Check/>:j+1}</span><div>{j<n?x.done:x.label}<small>{x.role}</small></div></li>)}</ol>
 <button disabled={!n} onClick={()=>{engine.backTo(n-1);engine.switchRole(a.steps[n-1].role)}}><Undo2/>Undo last step</button></>}
 </aside></div></section>
 <div className="row caption"><span>Sample data only. No external actions.</span>{embed?<a href={url} target="_blank" rel="noreferrer">Open in Demo Engine ↗</a>:<button className="plain" onClick={()=>M('Embed demo')}><Code2/>Embed demo</button>}</div>
  {!embed&&<><div className="actions toolsrow"><a className="button primary" href={cloudLink}>{step?'Save to Studio':'Save from start'} <ArrowUpRight/></a><a className="button" href={cloud}>My demos</a><button onClick={()=>M('Quickstart')}><Terminal/>Get SDK</button></div>{!config&&<Application i={i}/>}</>}
 </main>
 {!embed&&<><section className="wrap build"><div><small>DEVELOPER TOOLKIT</small><h2>Build your own demo</h2><p>Define roles and steps in JSON. Use the JavaScript core or connect a React component. No backend required.</p><button onClick={()=>M('Quickstart')}><BookOpen/>Read quickstart</button></div><div className="snippet"><div className="row"><small>scenario.json</small><CopyButton value={JSON.stringify({id:a.id,initial:a.initial,roles:a.roles,steps:a.steps},null,2)} label="Copy full config"/></div><pre>{JSON.stringify({id:a.id,roles:a.roles,initial:a.initial,steps:[a.steps[0]]},null,2)}</pre></div></section>
 <MockLab/><footer className="wrap row"><a href="https://mdshishirhossain.vercel.app/">MD. Shishir Hossain ↗</a><a href={repo}>MIT License · GitHub ↗</a></footer></>}
 {modal&&<Modal title={modal} close={close}>{modal==='Demo builder'?<Builder flow={draft} apply={next=>{saveDraft(next);set({i:4,config:next,engine:createDemo(next)});history.replaceState(null,'',location.pathname);C(false);close();requestAnimationFrame(jump)}}/>:modal==='Quickstart'?<>
 <p>Install the versioned SDK archive directly from this site. React is optional.</p><pre>{install}</pre><CopyButton value={install} label="Copy install command"/>
 <h3>1. Save the example</h3><p>Paste this configuration into scenario.json next to your JavaScript module.</p><CopyButton value={JSON.stringify({id:a.id,initial:a.initial,roles:a.roles,steps:a.steps},null,2)} label={'Copy '+a.title+' JSON'}/>
 <h3>2. Run the first step</h3><pre>{example}</pre><CopyButton value={example} label="Copy example"/><p><a href={repo+'#readme'}>React, CLI and API reference ↗</a></p></>:<>
 <p>{modal==='Embed demo'?'Paste this iframe into your page. Each visitor gets a separate copy.':'Anyone with the link can try their own copy from this step. Future edits stay separate.'}</p><pre>{modal==='Embed demo'?iframe:url}</pre><CopyButton value={modal==='Embed demo'?iframe:url} primary label={modal==='Embed demo'?'Copy embed code':'Copy link'}/><p><a target="_blank" rel="noreferrer" href={modal==='Embed demo'?url.replace('/#','/?embed=1#'):url}>Preview in new tab ↗</a></p></>}</Modal>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
