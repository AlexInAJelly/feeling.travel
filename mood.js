// Quiz state is transient. No emotion or energy values go to storage or map links.
const checkIn = {
 mood:['現在的心情，像哪種天氣？','憑直覺選就好，說不清楚也沒關係。',[
 ['bright','☀️','晴天','心情不錯，想找點樂子'],['flat','☁️','陰天','有點無聊，想換個節奏'],
 ['blue','🌧️','小雨','心情有點低落'],['busy','⛈️','雷雨','腦袋很忙，有點煩'],
 ['unsure','🌫️','起霧了','還說不上來']]],
 energy:['今天還剩多少電量？','想想現在的體力，照你舒服的步調來。',[
 ['empty','🪫','只剩一點點','光是準備出門就覺得累'],['low','🌱','大約三成','走一小段就想休息'],
 ['steady','🌿','還有六成','可以慢慢逛一陣子'],['full','⚡','電力充足','想多活動一下']]],
 intent:['想怎麼過接下來這段時間？','選一件現在願意試試看的事。',[
 ['home','🛋️','留在原地','給我一件不用出門的小事'],['micro','🚪','只到門外透透氣','在家附近，來回最多 10 分鐘'],
 ['out','🎒','想找個地方去','依出發地和時間幫我選'],['either','🍃','我還沒決定','從最小的一步開始']]],
 rest:['這幾分鐘，想留給什麼？','不用準備，也不用完成什麼。',[
 ['sense','🪟','安靜待一下','讓眼睛離開螢幕'],['play','🎨','換個小樂趣','找一件平常沒注意的事'],
 ['company','💌','想有個人陪','可以只傳一句話'],['any','🌼','幫我決定','選一個簡單的就好']]],
 company:['今天想怎麼和人相處？','這會影響我替你挑的地方。',[
 ['solo','🍂','想自己待著','先避開夜市和商圈'],['around','☕','想有點人氣','自己逛，不用特地聊天'],
 ['pair','🫶','有人一起','找個能並肩走走的地方'],['social','🎪','想熱鬧一下','逛街、看人、吃小吃']]],
 time:['想在多久內回來？','從現在算起，包含準備、停留和來回交通。',[
 ['60','🌱','1 小時內','在附近走走'],['120','🌤️','2 小時內','換個地方待一會兒'],
 ['240','🌳','4 小時內','給自己半天'],['any','🍀','今天都可以','依體力和時段安排']]]
}
const moodLine={
 bright:'想把今天的好心情延續一下',flat:'想替重複的日常加點變化',
 blue:'今天心情有點低落',busy:'想讓忙碌的腦袋歇一會兒',unsure:'還說不清楚現在的感覺'
}
function gentle(){return ['empty','low'].includes(answers.energy)}
function pathForMood(){
 const branch=answers.intent
 return ['mood','energy','intent',...(branch==='out'?['company','time']:branch==='home'?['rest']:[])]
}
let ideaIndex=0, priorTime=null
function restoreTime(){
 if(priorTime===null)return
 if(priorTime)prefs.total=priorTime
 else delete prefs.total
 priorTime=null
}
function facing(){
 return answers.intent==='micro'?'micro':answers.intent==='home'?'home':'either'
}
function pick(key){
 const path=pathForMood(),field=path[step]
 if(!field||!checkIn[field][2].some(row=>row[0]===key))return
 if(field==='time'&&!checkOrigin())return
 // Drop later choices on revision, especially when switching between home and outside.
 answers=Object.fromEntries(path.slice(0,step).map(k=>[k,answers[k]]))
 answers[field]=key
 if(field==='time'){
  if(priorTime===null)priorTime=prefs.total||''
  if(key==='any')delete prefs.total
  else prefs.total=key
  foodPreference=prefs.style==='cafe'?'cafe':prefs.style==='eat'?'local':'any'
  expanded=false
  setResult(rank(),true)
 }else if(step+1===pathForMood().length){
  ideaIndex=0;nav('pause')
 }else{
  step++;render();window.scrollTo({top:0})
 }
}
function revisit(){step=pathForMood().length-1;nav('quiz')}
function vista(){
 const tone=answers.mood||'unsure'
 return `<svg class="vista ${tone}" viewBox="0 0 400 148" aria-hidden="true">
 <rect width="400" height="148" fill="var(--sky)"/>
 <circle cx="299" cy="59" r="34" fill="var(--sun)"/>
 <path fill="#fff" opacity=".73" d="M28 63q4-15 22-14a27 27 0 0153-3q22-2 27 17zM311 76q4-13 23-13q18-33 39 0q15 0 19 13z"/>
 <path fill="#abc9b4" d="M0 90Q82 43 183 103T400 80V148H0"/>
 <path fill="#78a491" d="M0 121Q144 148 250 95T400 103V148H0"/>
 <path fill="#386956" d="M0 88Q92 65 226 131Q342 102 400 117V148H0"/>
 <path fill="#f9edcd" d="M170 148Q190 128 255 121Q215 131 210 148"/>
 <g fill="#225341"><ellipse cx="72" cy="70" rx="12" ry="31"/><ellipse cx="97" cy="78" rx="8" ry="19"/><path stroke="#225341" stroke-width="4" d="M72 92v25M97 92v24"/></g>
 <g fill="none" stroke="#315b51" stroke-linecap="round" stroke-width="2"><path d="M175 46q6 0 9 5q3-6 9-6M201 31q4 0 7 4q2-5 7-5"/></g>
 </svg>`
}
function quizPage(){
 const k=pathForMood()[step], [title,sub,options]=checkIn[k]
 const count=answers.intent&&step>=3?pathForMood().length:5
 const low=gentle()
 return `<section class="quiz-shell care">
 <div class="quiz-header"><button class="textlink" data-action="prev">${step?'上一題':'回首頁'}</button><span>30 秒心情測驗 · ${step+1} / ${step<3?'最多 5':count}</span></div>
 <div class="panel careBox">
 <div class="skyline">${vista()}</div>
 <div class="careBody">
 <div class="progress" role="progressbar" aria-label="作答進度" aria-valuenow="${step+1}" aria-valuemin="0" aria-valuemax="${count}"><div style="width:${(step+1)*100/count}%"></div></div>
 <h1 class="quiz-title" tabindex="-1">${title}</h1>
 <p class="sub">${k==='intent'&&low?'電量不多，也可以選擇留在原地。':k==='time'&&low?'依照你的電量，只安排一站，最多 '+(answers.energy==='empty'?60:90)+' 分鐘。':sub}</p>
 ${k==='time'?`<details class="adjust"><summary>${E(pointLabel())} · ${modes[transport]}　改出發地</summary>${cityField()}</details>`:''}
 <div class="options">${options.map(([id,icon,label,description])=>`<button data-answer="${id}" class="option ${answers[k]===id?'selected':''}" aria-pressed="${answers[k]===id}"><span class="mIcon ${id}" aria-hidden="true">${icon}</span><span><strong>${label}</strong><small>${description}</small></span></button>`).join('')}</div>
 <div class="careFoot"><span>點選即繼續 · 心情回答不儲存</span><button class="textlink" data-action="backHome">先到這裡</button></div>
 </div></div></section>`
}
const smallIdeas={
 sense:[['把目光放遠一點','找個舒服的位置，看看窗外。找一個正在移動的東西，讓目光跟它走一小段。'],['聽聽身邊的聲音','先把手機放下，找一個離你最近的聲音，再聽一個遠一點的。']],
 play:[['找三樣顏色相近的東西','挑一個喜歡的顏色，在身邊找到三樣相近的東西。也可以替它們拍張合照。'],['給今天選一首歌','翻到一首很久沒聽的歌，聽到喜歡的那一段就好。']],
 company:[['傳一個小小的招呼','想一個相處起來舒服的人。願意的話，傳一句「剛剛想到你，想跟你打聲招呼」。'],['把喜歡的東西留給一個人','找一張想和朋友分享的照片。先寫一句想說的話，要不要送出都可以。']],
 micro:[['走到熟悉的轉角','沿著熟悉的路走，看看今天哪一扇窗或哪棵樹跟平常不同。走到一半就原路回來。'],['換一個地方看看天空','走到門外熟悉、方便折返的地方，看看天色，或找一片葉子。看夠了就回來。']]
}
function pausePage(){
 const micro=facing()==='micro', undecided=facing()==='either'
 const type=micro?'micro':answers.rest&&answers.rest!=='any'?answers.rest:
 ['flat','bright'].includes(answers.mood)?'play':'sense'
 const ideas=journey?[['把這一刻留給自己',chapters[journey.id].task],...smallIdeas[type]]:smallIdeas[type]
 const [title,body]=ideas[ideaIndex%ideas.length]
 const mins=micro?(gentle()?4:10):gentle()?2:5
 return `<section class="quiz-shell care"><div class="quiz-header"><button class="textlink" data-action="revise">改一下回答</button><button class="textlink" data-action="backHome">回首頁</button></div>
 <article class="panel careBox"><div class="skyline">${vista()}</div><div class="careBody">
 <div class="tags"><span class="tag">${micro?'家門口走走':undecided?'先試一小步':'留在原地'}</span><span class="tag light">約 ${mins} 分鐘</span><span class="tag light">不用花錢</span></div>
 <h1 class="quiz-title" tabindex="-1">${title}</h1>
 <p class="careIntro">${reflection()}。${gentle()?'電量不多，先把這件事縮小一點。':'留幾分鐘給自己，看看喜不喜歡。'}</p>
 <p class="careTask">${body}${micro?' 去程最多 '+mins/2+' 分鐘，留一半時間回家。':''}</p>
 <p class="sub">可以隨時停下來，今天這樣就很好。</p>
 <div class="buttonrow"><button class="btn primary" data-action="newIdea">換一件小事</button>
 ${micro?'<button class="btn secondary" data-action="inside">還是留在家</button>':'<button class="btn secondary" data-action="goOut">也看看附近</button>'}</div>
 <div class="careSwitch">${characterLink()}${activityButton()}</div><div class="careFoot"><button class="textlink" data-action="quiz">重新測驗</button><span>這是生活提案，無須打卡。</span></div>
 </div></article></section>`
}
// Use venue type and route estimates only. Do not infer today's crowd, noise or seating.
function traits(p){
 const n=p.name
 const bustle=/夜市|商圈|老街|市場/.test(n)
 const climb=/步道|森林遊樂|自然教育|山公園|坑道/.test(n)
 const water=['water','sea','coast'].includes(p.cat)
 const gallery=/博物館|美術館|圖書館|紀念館/.test(n)
 const green=/公園|草悟道|綠色隧道/.test(n)
 return {bustle,climb,water,gallery,green,stroll:!climb&&(water||green||/街|園區/.test(n))}
}
function moodFit(p){
 if(!answers.energy)return 0
 const f=traits(p),active=answers.energy==='full'
 const vibe={
 bright:f.bustle||f.water,flat:f.bustle||p.cat==='art'||p.cat==='culture',
 busy:f.green||f.water||active&&f.climb,blue:f.green||f.gallery||f.water
 }[answers.mood]
 const fit={
 solo:f.green||f.gallery||f.water,around:f.gallery||p.cat==='art'||p.cat==='city',
 pair:f.stroll,social:f.bustle
 }[answers.company]
 return (vibe?30:0)+(fit?42:0)+(gentle()?-eta(p)*1.2:active&&(f.climb||f.stroll)?13:0)
}
function moodReason(p,a){
 if(!answers.energy)return ''
 const f=traits(p)
 const why=answers.company==='pair'&&f.stroll?'這裡可以並肩走一段，想聊再聊。':
 answers.company==='social'&&f.bustle?'你想逛逛有點人氣的地方，可以從街邊的小吃開始。':
 answers.company==='around'&&(f.gallery||p.cat==='art'||p.cat==='city')?'想感受一點人氣，也可以照自己的節奏慢慢看。':
 answers.company==='solo'?'你想自己待著，這次先避開夜市、商圈和老街。':
 f.green?'可以先看一會兒綠意。':f.water?'可以從看水景開始。':f.gallery?'挑一個有興趣的展區就夠了。':'到這裡換個環境，走到想停的地方就好。'
 const task=gentle()?'電量不多，只排一站，停留約 '+a.stay+' 分鐘。':
 ({flat:'試著找一個平常會錯過的小細節。',busy:'先花一分鐘看看遠處。',bright:'可以拍一張今天最喜歡的畫面。',blue:'不用急著逛完，想回去就回去。',unsure:'先看看，喜歡再多待一會兒。'})[answers.mood]
 return `<div class="careWhy"><strong>${reflection()}</strong><p>${why}${journey&&!gentle()?'':task}</p>${storyReason(p)}</div>`
}
function moodActions(){
 if(journey)return `<div class="careSwitch">${characterLink()}<button class="textlink" data-bookact="back">修改故事選擇</button><button class="textlink" data-bookact="homeTask">留在原地</button></div>`
 return answers.energy?`<div class="careSwitch">${characterLink()}<button class="textlink" data-action="revise">調整心情回答</button><button class="textlink" data-action="inside">想留在原地</button></div>`:''
}
