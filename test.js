import test from 'node:test'
import assert from 'node:assert/strict'
import {createDemo} from './sdk/index.js'
import {examples} from './site/scenarios.js'
const flow=examples[0]
for(const e of examples){
  test(e.id+' works across roles and forks',()=>{
    const a=createDemo(e)
    for(const step of e.steps){
      a.switchRole(step.role)
      a.run(step.id)
      const b=createDemo(e,a.encode())
      assert.deepEqual(b.read(),a.read())
      b.reset()
      assert.equal(a.read().state,step.to)
    }
    assert.equal(a.read().next.length,0)
    a.backTo(0)
    assert.equal(a.read().state,e.initial)
  })
}
test('wrong role and unknown action are atomic',()=>{
  const a=createDemo(flow)
  a.switchRole('Courier')
  const before=a.read()
  assert.throws(()=>a.run('step0'))
  assert.throws(()=>a.run('constructor'))
  assert.throws(()=>a.switchRole('other'))
  assert.equal(before,a.read())
})
test('forged traces fail without partial mutation',()=>{
  const a=createDemo(flow)
  for(const bad of ['v1.parcel.Dispatcher.step3','v1.parcel.Dispatcher.step0.step0','v1.wallet.Member','v2.parcel.Dispatcher','v1.parcel.fake','x'.repeat(4000)])assert.throws(()=>a.restore(bad))
  assert.equal(a.read().history.length,0)
})
test('immutable reads and detached config',()=>{
  const f=structuredClone(flow),a=createDemo(f)
  f.steps[0].to='other'
  assert.throws(()=>a.read().available[0].to='fake')
  a.run('step0')
  assert.equal(a.read().state,'Assigned')
})
test('subscription lifecycle',()=>{
  let changes=0
  const a=createDemo(flow),off=a.subscribe(()=>changes++)
  a.run('step0');off();a.reset()
  assert.equal(changes,1)
})
test('invalid configuration rejected',()=>{
  assert.throws(()=>createDemo({...flow,roles:['Other']}))
  assert.throws(()=>createDemo({...flow,steps:[...flow.steps,flow.steps[0]]}))
})
test('branches rewind and replay',()=>{
  const step={...flow.steps[0],id:'decline',to:'Declined'}
  const a=createDemo({...flow,steps:[...flow.steps,step]})
  a.run('decline')
  const trace=a.encode()
  a.backTo(0);a.run('step0')
  assert.equal(a.read().state,'Assigned')
  a.restore(trace);assert.equal(a.read().state,'Declined')
  assert.throws(()=>a.backTo(-1))
})
test('history bounded for cycles',()=>{
  const a=createDemo({...flow,steps:[{...flow.steps[0],to:'Queued'}]})
  for(let i=0;i<60;i++)a.run('step0')
  assert.throws(()=>a.run('step0'))
})
import {customFlow,loadCustom} from './site/custom.js'
test('builder can fork a custom link exactly',()=>{
 const f=customFlow(['Product review',['Owner','Request review'],['Reviewer','Approve work']])
 const a=createDemo(f)
 a.run('step0')
 const b=loadCustom('build.'+f.encoded+'.'+a.encode())
 assert.deepEqual(a.read(),b.engine.read())
 assert.equal(b.config.subtitle,'Product review')
 b.engine.switchRole('Reviewer');b.engine.run('step1')
 assert.equal(a.read().state,'Step_1')
})
test('builder rejects invalid and oversized content',()=>{
 assert.throws(()=>customFlow(['Title',['X','<b>'],['Y','Print']]))
 assert.throws(()=>loadCustom('build.'+'A'.repeat(1450)))
 assert.throws(()=>customFlow(['Title',['X','Print']]))
})
import {createMockApi} from './sdk/mock.js'
test('mock order changes stay in the active sandbox',async()=>{
 const a=createMockApi(),b=createMockApi()
 const list=async client=>(await client.fetch('/orders')).json()
 assert.deepEqual(await list(a),await list(b))
 await a.fetch('/orders/1001',{method:'PATCH',body:'{"status":"sent"}'})
 assert.equal((await list(a))[0].status,'sent')
 assert.equal((await list(b))[0].status,'queued')
 a.reset();assert.deepEqual(await list(a),await list(b))
})
test('mock rejects invalid input and never falls through',async()=>{
 assert.throws(()=>createMockApi({count:101}))
 const api=createMockApi()
 assert.equal((await api.fetch('/unknown')).status,404)
 assert.equal((await api.fetch('/orders/1001',{method:'PATCH',body:'{}'})).status,422)
 const controller=new AbortController();controller.abort()
 await assert.rejects(api.fetch('/orders',{signal:controller.signal}))
})

import {analyzeDemo} from './sdk/index.js'
const graph = edges => ({id:'sample',initial:'s0',roles:['Agent'],steps:edges.map(([from,to],i)=>({
  from:'s'+from,to:'s'+to,id:'a'+i,role:'Agent'
}))})
test('audit separates terminal states, trapped branches and disconnected actions',()=>{
  const d=graph([[0,1],[1,2],[2,1],[0,3],[4,5]])
  assert.deepEqual(analyzeDemo(d),{reachable:['s0','s1','s3','s2'],endings:['s3'],unreachableSteps:['a4'],trapped:['s1','s2'],overBudget:[],shortestFinish:1})
})
test('an optional cycle with an exit can finish',()=>{
  const r=analyzeDemo(graph([[0,1],[1,0],[1,2]]))
  assert.deepEqual(r.trapped,[])
  assert.equal(r.shortestFinish,2)
})
test('closed loops have no shortest completion',()=>{
  assert.equal(analyzeDemo(graph([[0,0]])).shortestFinish,null)
})
test('audit respects the exact 60 action limit including branch detours',()=>{
  const chain=Array.from({length:60},(_,i)=>[i,i+1])
  assert.deepEqual(analyzeDemo(graph(chain)).overBudget,[])
  assert.deepEqual(analyzeDemo(graph([...chain,[0,61],[61,1]])).overBudget,['s61'])
})
test('invalid scenario fails validation before traversal',()=>{
  assert.throws(()=>analyzeDemo(graph([])))
})
