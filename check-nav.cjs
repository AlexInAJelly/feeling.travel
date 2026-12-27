const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1])
async function check(saved,broken=false){
 const hasPreviousNote=!!saved['feeling.travel.life.v2']
 const nodes=new Map(),listeners={},errors=[]
 const document={addEventListener(type,fn){(listeners[type]??=[]).push(fn)},querySelectorAll(){return []},querySelector(selector){
  if(selector.startsWith('#')&&!['#app','#saveCount','#toast'].includes(selector)&&!nodes.get('#app')?.innerHTML.includes('id="'+selector.slice(1)+'"'))return null
  if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',textContent:'',classList:{toggle(){},remove(){},add(){}},addEventListener(){},focus(){},setAttribute(){},scrollIntoView(){}})
  return nodes.get(selector)
 }}
 const ctx=vm.createContext({document,console,window:{scrollTo(){},addEventListener(){}},navigator:{},location:{hash:''},localStorage:{getItem(k){if(broken)throw Error('unavailable');return saved[k]??null},setItem(k,v){saved[k]=v}},URL,setTimeout(){},clearTimeout(){}})
 for(const file of scripts){
  try{vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})}catch(e){errors.push(file+' '+e.message)}
 }
 const read=code=>vm.runInContext(code,ctx)
 const click=async(dataset,expected)=>{
  try{
   for(const fn of listeners.click)await fn({target:{closest:()=>({dataset})}})
   assert.equal(read('page'),expected)
   assert(nodes.get('#app').innerHTML.length>100)
  }catch(e){errors.push(JSON.stringify(dataset)+' '+e.message)}
 }
 const start=nodes.get('#app').innerHTML
 for(const id of ['duet','quest','journal','vista'])assert(start.includes('data-nav="'+id+'"'))
 for(const action of ['quiz','direct','originEdit','tinyWalk'])assert(start.includes('data-action="'+action+'"'))
 await click({action:'originEdit'},'home')
 assert(read('setupOpen'))
 await click({time:'120'},'home')
 assert(read('setupOpen && prefs.total==="120"'))
 await click({action:'finishSetup'},'home')
 assert(!read('setupOpen'))
 await click({action:'tinyWalk'},'shortwalk')
 await click({action:'newIdea'},'shortwalk')
 await click({action:'indoors'},'quest')
 if(!broken)assert(read("quests[notebook.quest.id][0]==='在家'"))
 await click({nav:'home'},'home')
 for(const name of ['duet','quest','journal','vista','life']){
  await click({nav:name},name)
  await click({nav:'home'},'home')
 }
 await click({book:'1'},'story')
 await click({choice:'2'},'story')
 for(const name of ['library','explore','tours','saved','sources','home'])await click({nav:name},name)
 await click({action:'quiz'},'quiz')
 await click({nav:'life'},'life')
 await click({nav:'home'},'home')
 if(errors.length)throw Error(errors.join('\n'))
 if(hasPreviousNote)assert.equal(read('notebook.notes[0].topic'),'原本的日記')
}
;(async()=>{
 await check({})
 await check({'feeling.travel.life.v2':JSON.stringify({pal:2,xp:[0,0,3,0],notes:[{id:'a',topic:'原本的日記',date:'2026-12-15',mood:'平靜',text:'內容'}],awards:{},quest:null})})
 await check({},true)
 console.log('PASS index.html: individual scripts, four entry points, both quizzes, header navigation, existing journal and blocked storage')
})().catch(e=>{console.error(e.message);process.exitCode=1})
