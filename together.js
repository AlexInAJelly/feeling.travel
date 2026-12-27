'use strict'
const duoQuestions=[
 ['今天最想和對方一起做什麼？',['放空休息','邊走邊聊','吃點好吃的','試一件新鮮事']],
 ['如果要選一個地方，你最想去哪？',['樹蔭下的公園','有小吃的街道','看得到水的地方','展覽或文創空間']],
 ['你希望有多少互動？',['各做各的也很好','偶爾聊幾句','想好好聊一聊','想一起玩個遊戲']],
 ['今天願意花多少時間？',['留在原地','一小時內','兩小時內','半天都可以']],
 ['有點累的時候，最希望對方怎麼做？',['給我安靜的空間','在旁邊陪著我','聽我說說話','帶我換個環境']],
 ['今天最想留下一個什麼回憶？',['一起看天空','互相說一句感謝','一起拍張照','交換一個小驚喜']]
]
let duo=null,bridge=null,duoTimer=null
function endDuo(){
 clearTimeout(duoTimer);bridge?.remove();bridge=null;duo=null
}
function roomFromLink(){
 const hash=typeof location==='undefined'?'':location.hash
 return /^#two=[a-f0-9]{16}$/.test(hash)?hash.slice(5):''
}
function roomLink(){return location.href.split(/[?#]/)[0]+'#two='+duo.code}
function startDuo(mode,code){
 endDuo()
 duo={mode,code,a:[],b:[],phase:mode==='local'?'a':'connecting'}
 if(mode!=='local'){
  const frame=document.createElement('iframe')
  bridge=frame;frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer'
  frame.src='peer-bridge.html';frame.title='雙人同步連線'
  document.body.append(frame)
  duoTimer=setTimeout(()=>{if(bridge===frame)duoFail()},25000)
 }
 render()
}
function duoFail(){
 if(!duo||duo.phase==='done')return
 clearTimeout(duoTimer);bridge?.remove();bridge=null;duo.phase='failed';render()
}
function syncAnswer(value){
 if(!duo||duo.phase!=='live'||typeof value!=='string'||!(/^[0-5][0-3]$/).test(value))return
 if(+value[0]!==duo.b.length||duo.b.length>duo.a.length)return
 duo.b.push(+value[1]);checkDuo()
}
function checkDuo(){
 if(duo.a.length===6&&duo.b.length===6){
  duo.phase='done';clearTimeout(duoTimer)
  if(bridge)duoTimer=setTimeout(()=>{bridge?.remove();bridge=null},6000)
 }
 render()
}
if(window.addEventListener)window.addEventListener('message',e=>{
 if(!bridge||e.source!==bridge.contentWindow||page!=='duet'||!duo)return
 const {type,value}=e.data||{}
 if(type==='boot')bridge.contentWindow.postMessage({type:duo.mode,value:'ft2-'+duo.code},'*')
 if(type==='waiting'&&duo.phase==='connecting'){duo.phase='waiting';clearTimeout(duoTimer);render()}
 if(type==='ready'&&['connecting','waiting'].includes(duo.phase)){clearTimeout(duoTimer);duo.phase='live';render()}
 if(type==='answer')syncAnswer(value)
 if(type==='failed'&&duo.phase!=='done')duoFail()
})
function respondDuo(n){
 if(!duo||!['a','b','live'].includes(duo.phase)||!Number.isInteger(n)||n<0||n>3)return
 const list=duo.phase==='b'?duo.b:duo.a
 if(list.length>=6||duo.phase==='live'&&list.length>duo.b.length)return
 if(duo.phase==='live')bridge.contentWindow.postMessage({type:'answer',value:String(list.length)+n},'*')
 list.push(n)
 if(list.length===6&&duo.phase==='a')duo.phase='pass'
 checkDuo()
}
function duoSummary(a,b){
 const same=a.map((v,i)=>v===b[i]),count=same.filter(Boolean).length
 const minutes=[0,60,120,240][Math.min(a[3],b[3])]
 const place=same[1]?a[1]:[a[1],b[1]].sort((x,y)=>[0,3,1,2].indexOf(x)-[0,3,1,2].indexOf(y))[0]
 const prompt=same[5]?['一起看一分鐘天空。','輪流說一句今天想謝謝對方的事。','拍下一張兩個人都喜歡的照片。','各自想一件能讓對方微笑的小事。'][a[5]]:'各自指給對方看一樣剛剛注意到的小東西。'
 const pace=Math.min(a[2],b[2])===0?'先各自安靜一下，不必一直找話題。':same[2]?'照你們喜歡的互動方式開始。':'先問對方想聊聊還是想安靜一下。'
 return {count,same,minutes,place,prompt,pace}
}
function duetResult(){
 const {a,b}=duo,s=duoSummary(a,b),local=duo.mode==='local'
 return `<div class="pairScore">${artTile(1)}<div><div class="eyebrow">今天的默契</div><h1>${s.count} / 6 題相同</h1><p>相同的選擇可以先試，不同的地方留給彼此討論。這份結果只反映今天的偏好。</p></div></div>
 <div class="littleStep"><h3>${s.minutes?'留 '+s.minutes+' 分鐘，試試「'+landscape[s.place]+'」':'今天就留在原地'}</h3><p>${s.pace}${s.prompt}</p><small>時間以雙方較短的選項為準，地點依各自裝置的出發設定推薦。</small>${s.minutes&&!s.same[1]?'<p>你們選了不同環境，先從較容易放慢步調的選項開始。</p>':''}
 <div class="bookBtns">${s.minutes?'<button class="btn primary" data-life="duoPlan">找適合的地方</button>':''}<button class="btn secondary" data-life="duoNote">記下這一刻</button></div></div>
 ${s.minutes?compactOrigin():''}
 <button class="textlink" data-life="duoShare">分享默契摘要 ↗</button><small>只分享相同題數和小任務，不包含個別答案。</small>
 <h2>彼此的選擇</h2>${duoQuestions.map(([q,opts],i)=>`<div class="pairRow"><strong>${q}</strong><p>${s.same[i]?'兩人都選了「'+opts[a[i]]+'」':(local?'第一位':'你')+' · '+opts[a[i]]+'<br>'+(local?'第二位':'對方')+' · '+opts[b[i]]}</p></div>`).join('')}`
}
function duetPage(){
 let content=''
 const phase=duo?.phase,code=roomFromLink()
 if(!duo||phase==='failed'){
  content=`<div class="pairScore">${artTile(1)}<div><div class="eyebrow">情侶默契配對</div><h1>今天的我們</h1><p>6 題，看看你們今天想怎麼相處。答完後，雙方都能看到彼此的選項。</p></div></div>
  ${phase==='failed'?'<p role="alert">連線中斷或邀請已失效。請重新開房，或選同一支手機輪流答。</p>':''}
  <button class="btn primary wide" data-life="local">同一支手機輪流答</button>
  <h2>兩支手機同步答</h2><p>透過 PeerJS 公共服務協助連線，對方可能看見你的網路位址。只和信任的人分享邀請，保持頁面開啟。作答時會逐題傳送選項，不傳定位或日記。</p>
  <button class="btn secondary wide" data-life="host">建立雙人房間</button>
  <label class="lifeLabel">收到邀請？貼上連結或房號<input id="joinCode" value="${code}" placeholder="16 位房號" maxlength="500" autocomplete="off"></label>
  <button class="btn ${code?'primary':'secondary'} wide" data-life="join">同意分享作答並加入</button>`
 }else if(phase==='waiting'){
  content=`<h1>等另一位加入</h1><p>請保持頁面開啟，把這個一次性邀請私下傳給對方。</p><div class="littleStep"><strong>${duo.code}</strong></div><div class="bookBtns"><button class="btn primary" data-life="invite">傳送邀請</button><button class="btn secondary" data-life="copyRoom">複製連結</button></div>`
 }else if(phase==='connecting')content='<h2 role="status">正在連線…</h2><p>若連不上，可以改用同一支手機輪流答。</p>'
 else if(phase==='pass')content='<h1>換你了</h1><p>請把手機交給第二位，前一位的答案會等你答完才顯示。</p><button class="btn primary" data-life="pass">開始作答</button>'
 else if(phase==='done')content=duetResult()
 else{
  const index=phase==='b'?duo.b.length:duo.a.length
  if(phase==='live'&&duo.a.length>duo.b.length)content=`<h2 role="status">第 ${index} 題已選好</h2><p>正在等對方作答，兩人都選好後會自動繼續。</p>`
  else{
   const [q,opts]=duoQuestions[index]
   content=`<div class="eyebrow">${phase==='live'?'已連線':phase==='a'?'第一位':'第二位'} · 第 ${index+1} / 6 題</div><h1>${q}</h1>${opts.map((o,i)=>`<button class="bookChoice" data-life="answer" data-v="${i}"><span>${'ABCD'[i]}</span>${o}</button>`).join('')}`
  }
 }
 return `<section class="bookPage assessment"><div class="quiz-header"><button class="textlink" data-nav="life">‹ 生活手帳</button>${duo?'<button class="textlink" data-life="end">結束配對</button>':''}</div><div class="questionBox">${content}</div></section>`
}
