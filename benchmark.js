import {analyzeDemo} from './sdk/index.js'
import assert from 'node:assert/strict'
const steps=Array.from({length:10000},(_,i)=>({id:'step'+i,from:'start',to:'end'+i,role:'User'}))
const config={id:'benchmark',roles:['User'],initial:'start',steps}
const times=[]
for(let i=0;i<35;i++){
  const start=performance.now()
  const report=analyzeDemo(config)
  const elapsed=performance.now()-start
  assert.equal(report.endings.length,10000)
  if(i>=5)times.push(elapsed)
}
times.sort((a,b)=>a-b)
console.log(process.version, 'median ms', ((times[14]+times[15])/2).toFixed(2), 'p95 ms',times[28].toFixed(2))
