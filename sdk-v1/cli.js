#!/usr/bin/env node
import {readFileSync,writeFileSync} from 'node:fs'
import {createDemo} from './index.js'
const [cmd,file='scenario.json'] = process.argv.slice(2)
try {
  if (cmd === 'init') {
    const sample = {id:'shipping',roles:['Dispatch','Driver'],initial:'Ready',steps:[
      {id:'send',from:'Ready',to:'Transit',role:'Dispatch',label:'Send parcel'},
      {id:'finish',from:'Transit',to:'Delivered',role:'Driver',label:'Deliver parcel'}
    ]}
    writeFileSync(file,JSON.stringify(sample,null,2)+'\n',{flag:'wx'})
    console.log('Created',file)
  } else if (cmd === 'check') {
    const config = JSON.parse(readFileSync(file,'utf8'))
    createDemo(config)
    const reachable = new Set([config.initial])
    for (const state of reachable) {
      for (const step of config.steps) if(step.from===state) reachable.add(step.to)
    }
    if(config.steps.some(s=>!reachable.has(s.from))) throw Error('Unreachable step')
    console.log(config.id, reachable.size, 'reachable states')
  } else throw Error('Usage: demo-engine init | check [scenario.json]')
} catch(error) { console.error(error.message); process.exitCode=1 }
