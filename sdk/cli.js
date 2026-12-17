#!/usr/bin/env node
import {readFileSync,writeFileSync} from 'node:fs'
import {analyzeDemo} from './index.js'
const [cmd,file='scenario.json'] = process.argv.slice(2)
try {
  if (cmd === 'init') {
    const sample = {id:'shipping',roles:['Dispatch','Driver'],initial:'Ready',steps:[
      {id:'send',from:'Ready',to:'Transit',role:'Dispatch',label:'Send parcel'},
      {id:'finish',from:'Transit',to:'Delivered',role:'Driver',label:'Deliver parcel'}
    ]}
    writeFileSync(file,JSON.stringify(sample,null,2)+'\n',{flag:'wx'})
    console.log('Created',file)
  } else if (cmd === 'check' || cmd === 'audit') {
    const config = JSON.parse(readFileSync(file,'utf8'))
    const report = analyzeDemo(config)
    if (cmd === 'audit') {
      console.log(JSON.stringify(report, null, 2))
      if (report.unreachableSteps.length || report.trapped.length || report.overBudget.length) process.exitCode = 1
    } else {
      if (report.unreachableSteps.length) throw Error('Unreachable step')
      console.log(config.id, report.reachable.length, 'reachable states')
    }
  } else throw Error('Usage: demo-engine init | check | audit [scenario.json]')
} catch(error) { console.error(error.message); process.exitCode=1 }
