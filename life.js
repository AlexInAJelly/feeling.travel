'use strict'
const quests=[
 ['在家','替今天找一種顏色','在身邊找三樣顏色相似的東西，把最喜歡的那件留在眼前。',2],
 ['在家','聽見遠方','放下手機，找出最近和最遠的兩種聲音。',1],
 ['在家','留一盞小燈','把桌面清出手掌大的一小塊，放上一件喜歡的東西。',3],
 ['在家','給明天的便條','寫一句明天起床時想聽見的話，放到水杯旁。',2],
 ['在家','一首歌的假期','放一首喜歡的歌，這幾分鐘先不處理訊息。',4],
 ['在家','窗邊觀察員','找個能看向遠處的位置，找一個正在變化的細節。',2],
 ['出走','轉角的字體','沿熟悉的路走，找一塊手寫招牌，看看哪個字最有趣。',10],
 ['出走','撿一段光影','散步時找一片好看的影子，拍下來，取個名字。',8],
 ['出走','今天的樹','走到附近一棵樹旁，看看樹梢和樹根的顏色。',8],
 ['出走','慢一條街','挑一條安全的人行道，走到下一個路口再回來。',6],
 ['出走','城市裡的綠','找出三處讓植物長出來的角落，不用碰它們。',10],
 ['出走','抬頭找天空','站在安全、不擋路的地方，看一分鐘天空，記住一種顏色。',5],
 ['雙人','交換一扇窗','各選眼前一樣小東西，輪流說為什麼注意到它。',3],
 ['雙人','今天謝謝你','各自說出最近一件想感謝對方的小事。想跳過也可以。',2],
 ['雙人','默契選色','先各自決定今天的代表色，再一起說出來，聊聊原因。',3],
 ['雙人','兩張不同的照片','從同一個位置拍一張照片，交換看看彼此的視角。',5]
]
const leaves=['初遇','熟悉','相伴','知心'], milestones=[0,3,8,16]
const diaryMoods=['平靜','開心','期待','低落','煩躁','疲憊','說不上來']
const lifeKey='feeling.travel.life.v2'
// This script loads before app.js. Do not rely on its globals during startup.
function loadNotebook(){
 try{
  const n=JSON.parse(localStorage.getItem(lifeKey))
  return n&&Array.isArray(n.notes)&&Array.isArray(n.xp)&&n.awards&&companions[n.pal]?n:null
 }catch{return null}
}
let notebook=loadNotebook()||{pal:0,xp:[0,0,0,0],notes:[],awards:{},quest:null}
let noteDraft=null,sceneList=[],sceneIndex=0,sceneTimer,autoScene=false,sceneCat='all',touchFrom=null
function localDay(){
 const date=new Date(Date.now()+28800000)
 return date.toISOString().slice(0,10)
}
function storeLife(edit){
 const n=loadNotebook()||JSON.parse(JSON.stringify(notebook))
 edit(n)
 try{localStorage.setItem(lifeKey,JSON.stringify(n));notebook=n;return true}
 catch{notify('無法儲存，請確認瀏覽器允許本機儲存且有足夠空間。');return false}
}
function award(n,reason){
 const k=localDay()+reason
 if(n.awards[k])return false
 n.awards[k]=true;n.xp[n.pal]++;return true
}
function lifeBtn(action,label,style='secondary',v=''){
 return `<button class="btn ${style}" data-life="${action}" data-v="${A(v)}">${label}</button>`
}
function dayLinks(){
 return `<div class="dayLinks"><button data-nav="duet">雙人默契</button><button data-nav="quest">神秘任務</button><button data-nav="journal">出走日記</button><button data-nav="vista">隨機看風景</button></div>`
}
function lifeHeader(title){
 return `<div class="quiz-header"><button class="textlink" data-nav="life">‹ 生活手帳</button><span>${localDay()}</span></div><h1>${title}</h1>`
}
function palPane(){
 const r=notebook.pal,x=notebook.xp[r],level=milestones.filter(k=>x>=k).length-1,next=milestones[level+1]
 return `<section class="palPane"><div class="portrait lv${level}">${artTile(r)}<b>${['✳','🌱','🌷','🌳'][level]}</b></div><div><div class="eyebrow">我的夥伴 · 第 ${level+1} 階段</div><h2>${companions[r][0]} · ${leaves[level]}</h2>
 <p>${[companions[r][1],'慢慢熟悉你的步調了，想一起看看今天的風景嗎？','又見面了。今天有哪個細節想留給明天的你？','一路走來，謝謝你為自己留了這麼多小片刻。'][level]}</p>
 <progress value="${x}" max="${next||x}"></progress><small>${x} 片葉子 · ${next?'再收集 '+(next-x)+' 片就能進入「'+leaves[level+1]+'」':'已到達知心階段'}</small>
 <div class="palChoice">${companions.map(([name],i)=>`<button aria-pressed="${r===i}" data-life="pal" data-v="${i}">${name} · ${notebook.xp[i]}</button>`).join('')}</div></div></section>`
}
function lifePage(){
 return `<section class="lifePage"><div class="eyebrow">出走一下 · ${localDay()}</div><h1>生活手帳</h1>${palPane()}<p class="sub">每天完成任務、寫日記，各能為目前的夥伴收集一片葉子。換夥伴會保留各自的成長進度。</p>
 <div class="lifeGrid">${[['duet','雙人默契','用六個問題，找到今天一起做的事。',1],['quest','神秘任務',notebook.awards[localDay()+'quest']?'今天已收集葉子，再抽一件小事。':'給日常一個小小的變化。',3],['journal','心情與出走日記','留下了 '+notebook.notes.length+' 篇紀錄。',0],['vista','隨機看風景','不用出門，也能看看臺灣。',2]].map(([id,name,text,r])=>`<button data-nav="${id}">${artTile(r)}<span><strong>${name} ›</strong><small>${text}</small></span></button>`).join('')}${typeof memoryCards==='function'?memoryCards():''}</div>
 <p class="sub">夥伴和日記只存在這台裝置的瀏覽器，清除網站資料會移除紀錄。</p></section>`
}
function questPage(){
 const q=notebook.quest?.date===localDay()?notebook.quest:null,t=q&&quests[q.id]
 return `<section class="bookPage assessment lifePage">${lifeHeader('神秘任務')}<div class="questionBox taskPanel">${artTile(notebook.pal)}
 <div class="eyebrow">${companions[notebook.pal][0]} 的今日邀請</div>
 ${t?`<h2>${t[1]}</h2><p>${t[0]} · 約 ${t[3]} 分鐘</p><p>${t[2]}</p><div class="bookBtns">${q.done?lifeBtn('questNote','寫進日記','primary'):lifeBtn('complete','我完成了','primary')}${lifeBtn('draw','換一個','secondary',t[0])}</div>`:'<h2>今天願意試試哪一種？</h2><p>抽一個 1 到 10 分鐘的小挑戰，隨時可以換。</p>'}
 ${t?'<button class="textlink" data-life="questShare">分享這個挑戰 ↗</button>':''}
 <div class="bookBtns groups">${['在家','出走','雙人'].map(g=>lifeBtn('draw',g+'抽一題','secondary small',g)).join('')}</div><small>${notebook.awards[localDay()+'quest']?'今天的任務葉子已收集。':'今天首次完成可獲得一片葉子。'}</small></div></section>`
}
function newNote(topic='',text=''){
 noteDraft={id:'',date:localDay(),mood:'說不上來',topic,text}
 nav('journal')
}
function journalPage(){
 const d=noteDraft
 if(d)return `<section class="bookPage assessment lifePage">${lifeHeader(d.id?'編輯日記':'寫一篇日記')}<div class="questionBox">
 <label class="lifeLabel">日期<input type="date" id="noteDay" value="${A(d.date)}" max="${localDay()}"></label>
 <label class="lifeLabel">現在的心情<select id="noteMood">${diaryMoods.map(m=>`<option ${d.mood===m?'selected':''}>${m}</option>`).join('')}</select></label>
 <label class="lifeLabel">去了哪裡，或做了什麼？<input id="noteTitle" maxlength="100" value="${A(d.topic)}" placeholder="在家看了一場雨"></label>
 <label class="lifeLabel">想留下的片刻<textarea id="noteText" maxlength="3000" rows="6" placeholder="今天有什麼值得記住的小事？">${E(d.text)}</textarea></label>
 <p class="sub">儲存在這個瀏覽器中，同一裝置的其他使用者也可能看見。</p><div class="bookBtns">${lifeBtn('write','儲存日記','primary')}${lifeBtn('cancelNote','取消')}</div></div></section>`
 return `<section class="bookPage assessment lifePage">${lifeHeader('心情與出走日記')}<div class="bookBtns">${lifeBtn('note','＋ 寫日記','primary')}${notebook.notes.length?lifeBtn('export','下載日記備份'):''}</div><p class="sub">只存在此瀏覽器，不會自動同步或分享。清除資料前請先下載備份。</p>
 ${notebook.notes.length?[...notebook.notes].sort((a,b)=>b.date.localeCompare(a.date)).map(n=>`<article class="pairRow"><div class="eyebrow">${E(n.date)} · ${E(n.mood)}</div><h2>${E(n.topic)||'今天的片刻'}</h2><p class="noteBody">${E(n.text)}</p><button class="textlink" data-life="edit" data-v="${A(n.id)}">編輯</button>　<button class="textlink" data-life="delete" data-v="${A(n.id)}">刪除</button></article>`).join(''):'<div class="taskPanel questionBox">'+artTile(0)+'<h2>從一句話開始</h2><p>就算今天沒有出門，也值得記下來。</p></div>'}</section>`
}
function writeNote(){
 const d={...noteDraft,date:$('#noteDay').value,mood:$('#noteMood').value,topic:$('#noteTitle').value.trim(),text:$('#noteText').value.trim()}
 if(!d.date||d.date>localDay()||(!d.topic&&!d.text))return notify('請選擇今天或更早的日期，寫下標題或內容。')
 const fresh=!d.id
 if(fresh)d.id=Date.now().toString(36)+Math.random().toString(36).slice(2)
 let earned=false
 if(storeLife(n=>{n.notes=[d,...n.notes.filter(i=>i.id!==d.id)];if(fresh)earned=award(n,'note')})){
  noteDraft=null;render();notify(earned?'已儲存，夥伴收到一片葉子！':'已儲存日記')
 }
}
function sceneShuffle(){
 const old=sceneList[sceneIndex]
 sceneList=basePlaces.filter(p=>(sceneCat==='all'||p.cat===sceneCat)&&!['seed69','seed79','walk9','walk17','walk18'].includes(p.id))
 for(let i=sceneList.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sceneList[i],sceneList[j]]=[sceneList[j],sceneList[i]]}
 if(sceneList.length>1&&sceneList[0]===old)sceneList.push(sceneList.shift())
 sceneIndex=0
}
function changeScene(delta){
 sceneIndex=(sceneIndex+delta+sceneList.length)%sceneList.length;render()
}
function sceneryPage(){
 if(!sceneList.length)sceneShuffle()
 const p=sceneList[sceneIndex],saved=favorites.includes(p.id)
 clearTimeout(sceneTimer)
 if(autoScene)sceneTimer=setTimeout(()=>{if(page==='vista'&&autoScene)changeScene(1)},9000)
 return `<section class="panorama" aria-label="隨機實景探索">${realPhoto(p,false,'',true)}<div class="skyTools"><button data-nav="life">‹ 返回手帳</button><select id="skyFilter" aria-label="景色類別">${[['all','全部風景'],...Object.entries(categories).map(([k,c])=>[k,c.name])].map(([k,n])=>`<option value="${k}" ${k===sceneCat?'selected':''}>${n}</option>`).join('')}</select></div>
 <div class="skyWords"><small>${E(p.city)}　/　${sceneIndex+1} · ${sceneList.length}</small><h1>${E(p.name)}</h1><p>${E(p.desc)}</p><div class="skyBar"><button data-life="prevScene" aria-label="上一張">‹</button><button data-life="auto">${autoScene?'暫停':'自動播放'}</button><button data-life="nextScene">下一張 ›</button><button data-save="${A(p.id)}">${saved?'♥ 已收藏':'♡ 收藏'}</button><button data-life="sceneNote">寫日記</button>${visitPlan(p)?`<button data-place="${A(p.id)}">就去這裡</button>`:link(pmap(p),'查看地圖')}</div></div></section>`
}
document.addEventListener('change',e=>{if(e.target.id==='skyFilter'){sceneCat=e.target.value;sceneShuffle();render()}})
document.addEventListener('keydown',e=>{
 if(page!=='vista'||e.target.tagName==='SELECT')return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')changeScene(e.key==='ArrowLeft'?-1:1)
 if(e.key==='Escape')nav('life')
})
document.addEventListener('touchstart',e=>{if(page==='vista')touchFrom=e.touches[0]},{passive:true})
document.addEventListener('touchend',e=>{
 if(page!=='vista'||!touchFrom)return
 const dx=e.changedTouches[0].clientX-touchFrom.clientX,dy=e.changedTouches[0].clientY-touchFrom.clientY
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))changeScene(dx<0?1:-1)
 touchFrom=null
},{passive:true})
async function shareLife(text,copy=false){
 try{
  if(!copy&&navigator.share){await navigator.share({text});return}
  await navigator.clipboard.writeText(text);notify('已複製到剪貼簿')
 }catch(e){if(e.name!=='AbortError')window.prompt('請複製以下內容',text)}
}
function lifeAction(action,v){
 switch(action){
 case 'local':startDuo('local');break
 case 'host':startDuo('host',Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join(''));break
 case 'join':{
  const m=$('#joinCode').value.trim().toLowerCase().match(/(?:^|#two=)([a-f0-9]{16})$/)
  if(!m)return notify('請貼上完整邀請連結或 16 位房號')
  startDuo('guest',m[1]);break
 }
 case 'invite':shareLife('一起做個雙人默契測驗吧！ '+roomLink());break
 case 'copyRoom':shareLife(roomLink(),true);break
 case 'answer':respondDuo(+v);break
 case 'pass':duo.phase='b';render();break
 case 'end':endDuo();render();break
 case 'duoShare':{
  const s=duoSummary(duo.a,duo.b)
  shareLife('出走一下 · 我們今天有 '+s.count+' / 6 題默契相同。今日任務：'+s.prompt+' '+location.href.split(/[?#]/)[0]);break
 }
 case 'duoNote':newNote('兩個人的一天',duoSummary(duo.a,duo.b).prompt);break
 case 'duoPlan':{
  if(!checkOrigin())return
  const s=duoSummary(duo.a,duo.b)
  if(!s.minutes)return
  priorTime=prefs.total||'';prefs.total=String(s.minutes)
  answers={time:prefs.total,shared:s.place};seen.clear()
  const options=rank()
  if(!options.length){restoreTime();answers={};notify('這段時間內找不到適合的行程，先試試上面的雙人任務。');return}
  setResult(options,false);break
 }
 case 'pal':if(companions[+v]&&storeLife(n=>n.pal=+v)){render();notify('今天和'+companions[+v][0]+'一起出走')}break
 case 'draw':{
  const list=quests.map((q,i)=>i).filter(i=>quests[i][0]===v&&i!==notebook.quest?.id)
  if(list.length&&storeLife(n=>n.quest={date:localDay(),id:list[Math.floor(Math.random()*list.length)],done:false}))render()
  break
 }
 case 'complete':{
  let earned=false
  if(notebook.quest?.date!==localDay())return render()
  if(storeLife(n=>{if(n.quest?.id!==notebook.quest.id||n.quest.done)return;n.quest.done=true;earned=award(n,'quest')})){
   render();notify(earned?'任務完成，夥伴收到一片葉子！':'完成了今天的小挑戰')
  }break
 }
 case 'questShare':{
  const q=quests[notebook.quest.id]
  shareLife('出走一下 · '+q[1]+'（約 '+q[3]+' 分鐘）\n'+q[2]+'\n'+location.href.split(/[?#]/)[0]);break
 }
 case 'questNote':newNote(quests[notebook.quest.id][1]);break
 case 'sceneNote':newNote(sceneList[sceneIndex].name);break
 case 'tripNote':feedback='';newNote(page==='result'&&resultPlace?resultPlace.name:'');break
 case 'note':newNote();break
 case 'edit':noteDraft={...notebook.notes.find(n=>n.id===v)};render();window.scrollTo({top:0});break
 case 'cancelNote':noteDraft=null;render();break
 case 'write':writeNote();break
 case 'delete':if(confirm('要刪除這篇日記嗎？刪除後無法復原。')&&storeLife(n=>n.notes=n.notes.filter(i=>i.id!==v)))render();break
 case 'export':{
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(notebook.notes,null,2)],{type:'application/json'}))
  a.href=url;a.download='出走日記-'+localDay()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);break
 }
 case 'nextScene':changeScene(1);break
 case 'prevScene':changeScene(-1);break
 case 'auto':autoScene=!autoScene;render();break
 }
}
function lifeTransition(p){
 if(page==='duet'&&p!=='duet'){endDuo();if(roomFromLink())history.replaceState(null,'',location.pathname+location.search)}
 if(page==='vista'){clearTimeout(sceneTimer);autoScene=false}
 if(p==='vista')sceneShuffle()
 if(['life','journal','quest'].includes(p))notebook=loadNotebook()||notebook
 if(p!=='journal')noteDraft=null
}
if(window.addEventListener)window.addEventListener('hashchange',()=>{if(roomFromLink()){endDuo();nav('duet')}})
