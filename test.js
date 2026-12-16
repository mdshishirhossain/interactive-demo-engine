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
