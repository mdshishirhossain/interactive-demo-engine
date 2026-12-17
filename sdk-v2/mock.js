/** Inject this fetch-compatible function only into a demo client. No network fallback. */
export function createMockApi({seed=42,count=8,delay=0}={}) {
  if(!Number.isInteger(seed)||!Number.isInteger(count)||count<1||count>100||!Number.isFinite(delay)||delay<0||delay>5000) throw RangeError('Invalid fixture options')
  let rows
  function reset(){
    let n=seed>>>0
    const next=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
    const names=['Mina','Eli','Isha','Sam','Nila','Noah','Ava','Tara']
    const cities=['Dhaka','Oslo','Lima','Tokyo','London','Paris']
    rows=Array.from({length:count},(_,i)=>({id:1001+i,customer:names[Math.floor(next()*8)],city:cities[Math.floor(next()*6)],amountCents:500+Math.floor(next()*25000),status:'queued'}))
  }
  reset()
  async function fetch(input,options={}){
    const request=input instanceof Request?input:null
    const url=new URL(request?.url??input,'https://demo.invalid/')
    const method=(options.method||request?.method||'GET').toUpperCase()
    const signal=options.signal||request?.signal
    signal?.throwIfAborted()
    if(delay) await new Promise(r=>setTimeout(r,delay))
    signal?.throwIfAborted()
    if(url.pathname==='/orders'&&method==='GET')return Response.json(rows)
    const row=rows.find(r=>url.pathname==='/orders/'+r.id)
    if(!row)return Response.json({error:'Not found'},{status:404})
    if(method==='GET')return Response.json(row)
    if(method!=='PATCH')return new Response(null,{status:405})
    let body
    try{body=JSON.parse(options.body??await request.text())}catch{return new Response(null,{status:400})}
    if(!['queued','sent','delivered'].includes(body?.status))return new Response(null,{status:422})
    row.status=body.status
    return Response.json(row)
  }
  return {fetch,reset}
}
