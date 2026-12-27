const fs=require('fs'),vm=require('vm'),assert=require('assert'),{EventEmitter}=require('events')
let peers={},queue=[],uid=0
const later=f=>queue.push(f)
const drain=()=>{while(queue.length)queue.shift()()}
class Peer extends EventEmitter{
 constructor(id){super();this.id=id||'guest'+uid++;peers[this.id]=this;later(()=>this.emit('open',this.id))}
 connect(id){const a=new EventEmitter(),b=new EventEmitter()
 a.send=x=>later(()=>b.emit('data',x));b.send=x=>later(()=>a.emit('data',x))
 later(()=>{peers[id].emit('connection',b);a.open=b.open=true;a.emit('open');b.emit('open')});return a}
}
const script=fs.readFileSync('peer-bridge.html','utf8').split('<script>')[1].split('</script>')[0]
function page(){
 let dispatch,bridgeMsg
 const window={addEventListener:(k,fn)=>dispatch=fn}
 const parent={postMessage:d=>later(()=>dispatch({data:d,source:frame.contentWindow}))}
 const frame={setAttribute(){},remove(){},contentWindow:{postMessage:d=>later(()=>bridgeMsg({source:parent,data:d}))}}
 const c=vm.createContext({window,page:'duet',render(){},clearTimeout,setTimeout(){},document:{createElement:()=>frame,body:{append:()=>{vm.runInNewContext(script,{parent,window:{},Peer,addEventListener:(k,fn)=>bridgeMsg=fn,document:{createElement:()=>({}),head:{append:s=>s.onload()}}})}}}})
 vm.runInContext(fs.readFileSync('together.js','utf8'),c)
 return expr=>vm.runInContext(expr,c)
}
let a=page(),b=page()
a("startDuo('host','1122334455667788')");drain();assert.equal(a('duo.phase'),'waiting')
b("startDuo('guest','1122334455667788')");drain()
for(let i=0;i<6;i++){
 const x=i%2?a:b,y=i%2?b:a
 assert.equal(x('duo.phase'),'live');x('respondDuo(1)');x('respondDuo(2)')
 if(i%3)drain()
 y('respondDuo(2)');drain()
}
for(const p of [a,b])assert.equal(p('duo.phase'),'done')
assert.equal(a('duo.a.join()'),b('duo.b.join()'))
assert.equal(a('duo.b.join()'),b('duo.a.join()'))
assert.equal(a('JSON.stringify(duoSummary(duo.a,duo.b))'),b('JSON.stringify(duoSummary(duo.a,duo.b))'))
console.log('two sandbox bridge simulations passed')
