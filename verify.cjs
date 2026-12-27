const fs=require('fs'),vm=require('vm'),assert=require('assert');const mock={innerHTML:'',textContent:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){}};const context={console,process,URL,TextEncoder,TextDecoder,DataView,Uint8Array,ArrayBuffer,Blob,Response,DecompressionStream,localStorage:{getItem(){return null},setItem(){}},document:{querySelector:()=>mock,querySelectorAll:()=>[],addEventListener(){}},window:{scrollTo(){}},setTimeout,clearTimeout,navigator:{},assert};
let c=vm.createContext(context)
const scriptFiles=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1])
assert(scriptFiles.includes('app.js')&&scriptFiles.includes('life.js'))
for(const file of scriptFiles)vm.runInContext(fs.readFileSync(file,'utf8'),c,{filename:file})
vm.runInContext(cases(),c)
function cases(){return `
assert.equal(basePlaces.length,124);assert.equal(new Set(basePlaces.map(p=>p.city)).size,22);
Date.now=()=>Date.UTC(2026,11,19,6);for(const p of basePlaces){resultPlace=p;const links=compareTrip(p);if(visitPlan(p))assert(result().includes(links));assert.equal(links.split('google.com/search?q=').length,6);assert(decodeURIComponent(links).includes('site:liontravel.com '+p.name+' 一日遊'));}
assert(home().includes('30 秒心情測驗')); for(const city of cities){userCity=city[0];assert(rank().length>0);assert(rank()[0].city===userCity || !isIsland(userCity));}
userCity='臺北市'; answers={mood:'relax',environment:'indoor',time:'240',food:'cafe'};quizResult=true;resultPlace=rank()[0];assert(result().includes('Google Maps'));assert(result().includes('出遊提案'));assert(getFood(resultPlace).length===2);assert(direction(resultPlace).startsWith('https://www.google.com/maps/dir/'));for(const cat of Object.keys(categories)){assert(rank(false,cat).every(p=>p.cat===cat))}
refreshFeed();assert(explore().includes('隨意探索'));assert(tours().includes('雄獅旅遊'));assert(savedPage().includes('沒有收藏'));assert(sources().includes('同步官方資料'));
assert.equal(home().split('data-pref=').length-1,9);
prefs={region:'臺北市',ticket:'free',total:'120',ride:'30'};
let options=rank();assert(options.length);assert(options.every(p=>duration(p)<=120&&eta(p)<=30&&p.city==='臺北市'&&ticketType(p)==='free'));
prefs={region:'高雄市',ride:'15'};assert.equal(rank().length,0);assert(emptyPage().includes('沒有符合'));
prefs={region:'北部',ticket:'paid'};assert(rank().length);assert(rank().every(p=>ticketType(p)==='paid'));
prefs={};console.log('Preference controls, short trips, ticket filters and no match passed');
answers={};quizResult=false;userCity='臺北市';readOrigin({value:'淡江大學'});assert.equal(userCity,'新北市');assert(point());let lin=basePlaces[16];assert(km(lin)>18&&km(lin)<20);assert(!visitPlan(lin,22*60+15));assert(!getFood(lin)[0].query);console.log(rank().slice(0,4).map(p=>[p.name,km(p)]));assert(km(rank()[0])<2);console.log(km(lin),rank()[0].name,restaurants.length,basePlaces.filter(p=>getFood(p).some(f=>!f.query)).length);origin='';
for(const h of [10,14,16,18,20,22]){
Date.now=()=>Date.UTC(2026,11,19,h-8);let missing=[],n=0;
for(let [city] of cities){userCity=city;let a=rank();if(!a.length)missing.push(city);prefs={total:'120',budget:'500'};let b=rank();if(b.length)n++;for(let p of b){let x=visitPlan(p);assert(x.back<=x.now+120&&x.start-x.now<=30&&x.price<=500)}prefs={}}
console.log(h,22-missing.length,n,missing.join(' '));
origin='淡江大學';userCity='新北市';console.log(rank()[0]?.name,rank()[0]&&departure(rank()[0]));origin='';}
let count=0;
for(const mode of Object.keys(modes))for(let h of [6,10,14,16,18,20,22,23]){
 transport=mode;Date.now=()=>Date.UTC(2026,11,19,h-8)
 for(const [city] of cities)for(const total of [60,120,240]){
  userCity=city;answers={time:String(total)};prefs={ride:'30',budget:'500'}
  for(const p of rank()){
    const plan=visitPlan(p)
    assert(plan.start-plan.now<=30&&plan.start>=plan.now&&plan.price<=500&&plan.t<=30)
    assert(plan.arr+plan.stay<=plan.close&&plan.back<1440&&plan.back-plan.now<=total)
    count++
  }
 }
}
console.log('validated timed options',count)
transport='transit';userCity='臺北市';prefs={};answers={};Date.now=()=>Date.UTC(2026,11,19,6)
assert(!visitPlan(basePlaces[7]));assert(!visitPlan(basePlaces[16],1320))
assert(mealStatus({hours:'星期六: 11:00 – 14:00星期日: 休息'},735)===1)
assert(mealStatus({hours:'星期六: 11:00 – 14:00星期日: 休息'},930)===-1)

origin='';gps=null;userCity='臺北市';prefs={total:'240'}
function simulate(...choices){
 step=0;answers={};nav('quiz')
 for(const choice of choices){
  assert.equal(page,'quiz')
  assert(quizPage().includes('data-answer="'+choice+'"'))
  pick(choice)
 }
}
for(const intent of ['home','micro','either']){
 simulate('blue','empty',intent,...(intent==='home'?['sense']:[]))
 assert.equal(page,'pause')
 assert(!pausePage().includes('id="city"'))
 const before=pausePage();ideaIndex++;assert.notEqual(before,pausePage())
 revisit();assert.equal(step,intent==='home'?3:2)
}
simulate('flat','steady','out','social','120')
assert.equal(page,'result');assert(result().includes('careWhy'))
revisit();step--;step--;pick('home');pick('company')
assert.equal(page,'pause');assert(!answers.company&&!answers.time);assert.equal(prefs.total,'240')
let samples=0
for(const energy of ['empty','low','steady','full']){
 for(const company of ['solo','around','pair','social']){
  simulate('busy',energy,'out',company,'120')
  for(const p of rank()){
   let a=visitPlan(p);samples++
   if(company==='solo')assert(!traits(p).bustle)
   if(gentle()){
    assert(!traits(p).climb&&!a.meal)
    assert(a.t<=(energy==='empty'?15:20))
    assert(a.back-a.now<=(energy==='empty'?60:90))
   }
  }
 }
}
assert(samples>0)
Date.now=()=>Date.UTC(2026,11,19,15,59)
simulate('unsure','low','out','pair','60')
assert.equal(page,'empty');assert(emptyPage().includes('data-action="inside"'))
nav('home');assert(!answers.energy&&prefs.total==='240')
console.log('P0 branch and limit checks passed',samples)
Date.now=()=>Date.UTC(2026,11,19,6)
const foundRoles=new Set()
for(let book=0;book<4;book++){
 for(let code=0;code<4096;code++){
  journey={id:book,picks:Array.from({length:6},(_,i)=>(code>>(2*i))&3)}
  const a=storyAnswers()
  assert(companions[a.role]&&landscape[a.land])
  answers=a
  const analysis=insights()
  assert(!/undefined|NaN/.test(analysis))
  assert(analysis.includes(chapters[book].causes[journey.picks[1]]))
  assert(analysis.includes(chapters[book].needs[journey.picks[3]]))
  foundRoles.add(a.role)
 }
 bookClick({book:String(book)})
 for(const n of [0,2,2,0,1,2]){
  assert.equal(page,'story')
  assert(storyPage().includes(chapters[book].title))
  bookClick({choice:String(n)})
 }
 assert.equal(page,'character')
 assert(characterPage().includes('分享角色卡'))
 const originalQuery=document.querySelector
 document.querySelector=selector=>selector==='#feelLand'?{value:'0'}:selector==='#feelTime'?{value:'新北市'}:originalQuery(selector)
 readPlanOptions()
 assert.equal(answers.time,'120')
 assert.equal(answers.land,0)
 document.querySelector=selector=>selector==='#feelLand'?{value:'2'}:selector==='#feelTime'?{value:'60'}:originalQuery(selector)
 readPlanOptions()
 assert.equal(limitMinutes(),60)
 assert.equal(answers.land,2)
 document.querySelector=selector=>selector==='#feelLand'?{value:'0'}:selector==='#feelTime'?{value:'120'}:originalQuery(selector)
 bookClick({bookact:'plan'});document.querySelector=originalQuery
 assert.equal(page,'result')
 assert(result().includes('回看心情分析'))
 assert(visitPlan(resultPlace).back-visitPlan(resultPlace).now<=120)
 bookClick({bookact:'card'});bookClick({bookact:'back'})
 assert.equal(journey.picks.length,5)
 bookClick({choice:'0'});bookClick({bookact:'homeTask'})
 assert.equal(page,'pause')
 bookClick({bookact:'begin'});assert(pending)
 bookClick({feel:String(book%3)});assert(!pending&&feedback)
 bookClick({bookact:'close'});assert(!feedback)
 nav('home');assert(!journey)
}
assert.equal(foundRoles.size,4)
console.log('P1 16384 answer combinations, 4 themed check-ins, 4 characters, trip, revision and feedback passed')
nav('life');assert(lifePage().includes('生活手帳'))
nav('duet');startDuo('local')
for(let i=0;i<6;i++)respondDuo(i%4)
assert.equal(duo.phase,'pass')
lifeAction('pass')
for(let i=0;i<6;i++)respondDuo(i===3?0:i%4)
assert.equal(duo.phase,'done')
assert(duetResult().includes('5 / 6'))
assert.equal(duoSummary(duo.a,duo.b).minutes,0)
for(let a=0;a<4;a++)for(let b=0;b<4;b++){
 const x=Array(6).fill(a),y=Array(6).fill(b)
 assert(JSON.stringify(duoSummary(x,y))===JSON.stringify(duoSummary(y,x)))
}
endDuo()
duo={phase:'live',mode:'host',a:[],b:[]}
let out=[]
bridge={contentWindow:{postMessage(m){out.push(m.value)}},remove(){}}
syncAnswer('13');syncAnswer('91');assert(!duo.b.length)
for(let i=0;i<6;i++){
 let packet=String(i)+'1'
 if(i%2)syncAnswer(packet)
 respondDuo(1)
 if(!(i%2)){respondDuo(2);syncAnswer(packet)}
 syncAnswer(packet)
}
assert.equal(out.length,6);assert.equal(duo.phase,'done')
assert.equal(duoSummary(duo.a,duo.b).count,6)
nav('quest');assert(!duo)
for(const group of ['在家','雙人','出走']){
 lifeAction('draw',group)
 assert.equal(quests[notebook.quest.id][0],group)
 lifeAction('complete');assert(notebook.quest.done)
}
assert.equal(notebook.xp[0],1)
lifeAction('pal','2');lifeAction('questNote')
assert.equal(page,'journal')
const oldQuery=document.querySelector
const noteFields={'#noteTitle':'今天','#noteDay':localDay(),'#noteMood':'開心','#noteText':'<img src=x>'}
document.querySelector=k=>noteFields[k]?{value:noteFields[k]}:oldQuery(k)
writeNote()
assert.equal(notebook.xp[2],1);assert.equal(notebook.notes.length,1)
assert(journalPage().includes('&lt;img src=x&gt;'))
lifeAction('edit',notebook.notes[0].id);noteFields['#noteTitle']='改好了';writeNote()
assert.equal(notebook.notes.length,1);assert.equal(notebook.notes[0].topic,'改好了')
document.querySelector=oldQuery
nav('vista');assert.equal(sceneList.length,119);assert.equal(new Set(sceneList).size,119)
changeScene(-1);assert.equal(sceneIndex,118)
for(const key of Object.keys(categories)){sceneCat=key;sceneShuffle();assert(sceneList.length&&sceneList.every(p=>p.cat===key))}
nav('home')
console.log('P2 validated local pairing, simulated message ordering, missions, daily reward caps, journal and 119 scenes.')
let obj={Attractions:[{AttractionID:'test',AttractionName:'測試景點',PositionLat:25.05,PositionLon:121.51,PostalAddress:'臺北市中正區',Description:'博物館'}]};
(async()=>{await importData(new TextEncoder().encode(JSON.stringify(obj)).buffer,'places');assert(placeList.some(p=>p.id==='gov-test'));console.log('Verified homepage, quiz/result, 22 cities, category rankings, map links, explore, providers, favorites, source page, government import.')})().catch(e=>{console.error(e);process.exitCode=1});
`}
require('./check-nav.cjs')
