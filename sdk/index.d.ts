export interface Step { id:string; role:string; from:string; to:string; label?:string }
export interface Scenario { id:string; roles:readonly string[]; initial:string; steps:readonly Step[] }
export interface Snapshot {
 readonly id:string; readonly state:string; readonly role:string
 readonly history:readonly string[]; readonly available:readonly Readonly<Step>[]; readonly next:readonly Readonly<Step>[]
}
export interface Demo {
 read():Snapshot
 subscribe(fn:()=>void):()=>void
 run(name:string):void
 switchRole(name:string):void
 reset():void
 restore(value:string):void
 backTo(index:number):void
 encode():string
}
export declare function createDemo(config:Scenario, link?:string):Demo

export interface DemoAnalysis {
  reachable: string[]
  endings: string[]
  unreachableSteps: string[]
  trapped: string[]
  overBudget: string[]
  shortestFinish: number | null
}
export declare function analyzeDemo(config: Scenario): DemoAnalysis
