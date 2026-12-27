// Choices remain in memory. Only a pending activity flag survives a tab refresh.
const companions=[
 ['慢慢兔','給自己一杯茶的時間。','你想把步調放慢，留一點空白給自己。','把手邊的飲料捧在掌心，感受一下溫度。'],
 ['晚霞雙狐','有些路，並肩走就夠了。','今天的你很在意連結，也想保留舒服的距離。','想一個讓你自在的人，寫下一句想跟他分享的小事。'],
 ['漂漂海獺','今天，讓水輕輕托住你。','你想為心裡還沒安放的感受，留一點空間。','把背靠好，聽一段喜歡的聲音，讓肩膀歇一會兒。'],
 ['拾光小熊','轉個彎，也許會遇見一點光。','你想找回一點好奇，讓今天和昨天有些不同。','找一件身旁的小東西，換個角度拍一張照片。']
]
const chapters=[
 {name:'今天的我',title:'搭一班沒有目的地的車',hook:'最近的你，想去哪裡？',art:0,
 open:'下班路上，一輛寫著「慢慢來」的公車停在你面前。司機問，要帶著什麼心情上車？',
 reply:['想把腦袋放空','有點想念某個人','心裡悶悶的','好想遇到新鮮事'],
 scene:'車窗映出一張小小的車票。背面有一行空白，你想寫下哪一句？',
 notes:['今天不用趕路','好想有人一起看窗外','有些事還可以慢慢想','下一站，我想試點新的'],
 end:'車門開了，司機把那張票送給了你。',task:'替今天取個站名，寫在一張小紙條上。'},
 {name:'情侶吵架',title:'兩個人的月台',hook:'想靠近，還是先靜一靜？',art:1,
 open:'剛才的對話停在半句話。你們站在月台兩端，下一班車還有一會兒才來。此刻，你最想說什麼？',
 reply:['我需要先冷靜一下','我還是想跟你待在一起','剛剛那句話讓我很難過','我們能不能換個方式聊？'],
 scene:'站務員遞來一張空白明信片。即使不寄出去，你也可以先寫給自己。',
 notes:['等我準備好再說','我希望我們輪流聽彼此說完','我想先弄懂自己的委屈','可以從一件簡單的小事重新開始'],
 end:'列車進站。你可以先照自己的步調走，不急著在今天和好。',task:'把剛才想說的話改成「我感到……，我希望……」，先留給自己。'},
 {name:'失戀之後',title:'寄給明天的信',hook:'想念的時候，陪自己一下。',art:2,
 open:'海邊的郵局只收寄給自己的信。你拿起一張淡藍色的信紙，第一句會是什麼？',
 reply:['今天連提筆都有點累','好想有人聽我說話','有些回憶又突然跑回來了','想把時間留給新的事情'],
 scene:'你看見櫃檯上有四枚郵票。每一枚都印著一句給明天的提醒。',
 notes:['好好吃一頓飯','找個信任的人說說話','想念和往前走可以同時發生','去看看沒走過的小路'],
 end:'信已經投進郵筒。你不需要給想念設期限。',task:'寫一句給明天自己的話。只寫「記得吃早餐」也很好。'},
 {name:'生活壓力',title:'把今天寄放在山腳',hook:'暫時卸下做不完的事。',art:3,
 open:'山腳下有間行李寄放處。老闆說，任何東西都可以寄放一會兒。你最想放下什麼？',
 reply:['永遠做不完的待辦','什麼都要自己扛的感覺','怕讓別人失望的心情','每天重複的節奏'],
 scene:'背包輕了一點。老闆給你一張行李牌，請你替這段空白時間取個名字。',
 notes:['不用回訊息的午後','有人接手的十分鐘','允許自己做得不完美','去試一件好玩的事'],
 end:'回到山腳，行李還在。你可以先拿最需要的一件。',task:'把待辦寫下來，圈出一件今天可以先不做的事。'}
]
let journey=null, shareBlob=null, shareKey='', pending=false, feedback=''
try{pending=sessionStorage.getItem('go.pending')==='1'}catch{}
const artTile=i=>`<span class="tileArt a${i}" role="img" aria-label="${companions[i][0]}"></span>`
function shelves(){
 return `<section class="shelves"><div class="shelfHead"><h2>心情故事館</h2><span>6 個選擇 · 約 2 分鐘</span></div><div class="books">${chapters.map((c,i)=>`<button data-book="${i}">${artTile(c.art)}<span><strong>${c.name} <b>›</b></strong><small>${c.hook}</small></span></button>`).join('')}</div></section>`
}
function libraryPage(){
 return `<div class="pagetitle"><div class="eyebrow">故事型心情測驗</div><h1>今天，想讀哪個故事？</h1><p>從一個情境開始，跟著直覺選，遇見今天的心情角色。</p></div>${shelves()}<p class="sub">只供自我探索，沒有標準答案，也不會儲存作答內容。</p>`
}
function chapterSteps(){
 const c=chapters[journey.id],a=journey.picks
 return [
 ['出發之前',c.open,c.reply],
 ['口袋裡的電量','你把手伸進口袋，摸到一盞小燈。它現在有多亮？',['只剩一點微光，想休息','亮著一小圈，能走一會兒','穩穩地亮著，可以慢慢逛','照得很遠，想活動筋骨']],
 ['一段距離',journey.id===1?'如果雙方都願意，接下來你想怎麼走？也可以自己先離開。':'前方有幾個空位。現在的你想坐在哪裡？',
 journey.id===1?['先分開，自己安靜一下','自己去有人經過的地方','一起走一小段，先不用說話','各自去熱鬧的街上走走']:['靠窗的單人座','有其他人，但不用聊天的角落','留一個位子給信任的人','靠近有說有笑的人群']],
 ['沿途風景', ['一個人走到岔路，','循著遠處的腳步聲，','和身旁的人放慢腳步，','穿過熱鬧的人群，'][a[2]??0]+'你看到四幅風景。哪一幅讓你想多留一下？',['樹影落在草地上','街角亮起暖黃的燈','風吹過水面','展間裡有幅沒看過的畫']],
 ['給自己的話',c.scene,c.notes],
 ['故事的下一頁',c.end+' 接下來，你想留多少時間給自己？',['原地就好，試一件小事','給我一小時，含來回','兩小時內回來','最多半天，慢慢走']]
 ]
}
function storyPage(){
 const c=chapters[journey.id],n=journey.picks.length,[label,q,opts]=chapterSteps()[n]
 return `<section class="bookPage"><div class="quiz-header"><button class="textlink" data-bookact="back">‹ ${n?'上一頁':'所有故事'}</button><span>${n+1} / 6</span><button class="textlink" data-nav="home">先離開</button></div>
 <div class="bookPanel">${artTile(c.art)}<div class="bookText"><div class="eyebrow">${c.name}　·　${label}</div><h1 tabindex="-1" class="quiz-title">${c.title}</h1><div class="bookMeter"><div style="width:${(n+1)/6*100}%"></div></div><p>${q}</p>
 ${opts.map((t,i)=>`<button class="bookChoice" data-choice="${i}"><span>${'ABCD'[i]}</span>${t}</button>`).join('')}
 <small>${journey.id===1?'如果感到不安全，先到安全的地方，找信任的人陪你。':'依照此刻的感覺選就好。回答只用在這次測驗。'}</small></div></div></section>`
}
function storyAnswers(){
 const [start,energy,company,land,note,time]=journey.picks
 const score=[0,0,0,0]
 ;[start,energy<2?0:3,company===2?1:company===0?2:company===1?0:3,land,note].forEach((v,i)=>score[v]+=[3,2,2,2,4][i])
 const role=score.indexOf(Math.max(...score))
 return {role, mood:['busy','unsure','blue','flat'][start],energy:['empty','low','steady','full'][energy],company:['solo','around','pair','social'][company],land,time:['any','60','120','240'][time],intent:'out',book:journey.id}
}
function roleOf(){
 return answers.role??(answers.company==='pair'||answers.rest==='company'?1:gentle()?0:['blue','busy'].includes(answers.mood)?2:3)
}
function characterPage(){
 const r=roleOf(),[name,line,desc,task]=companions[r],c=journey&&chapters[journey.id], stay=c&&journey.picks[5]===0
 const personal=c?`你選了「${c.notes[journey.picks[4]]}」。${c.end}`:desc
 const action=c?(journey.id===1&&answers.company==='pair'?'如果彼此都願意，先約好散步幾分鐘，任何一方都可以喊停。':c.task):task
 return `<section class="bookPage"><div class="quiz-header"><button class="textlink" data-bookact="back">‹ 回上一步</button><button class="textlink" data-nav="home">回首頁</button></div>
 <div class="bookPanel"><div class="printCard">${artTile(r)}<span>出走一下　 /　今日心情角色</span><h1 class="quiz-title" tabindex="-1">${name}</h1><p>${line}</p></div>
 <div class="bookText"><div class="eyebrow">給今天的你</div><h2>${desc}</h2><p>${c?personal:'今天選的步調，明天也可以不一樣。'}</p>
 <div class="littleStep"><strong>先試一件小事</strong><p>${action}</p></div>
 ${c?`<div class="bookBtns">${stay?activityButton():''}<button class="btn ${stay?'secondary':'primary'}" data-bookact="plan">${stay?'也看看附近':'找一個適合的地方'}</button></div>${compactOrigin()}<button class="textlink" data-bookact="homeTask">${stay?'換一件小事':'想留在原地'}</button>`:'<button class="btn primary" data-bookact="return">回到我的提案</button>'}
 <div class="sharing"><div class="bookBtns"><button class="btn secondary" data-bookact="send">分享角色卡</button><button class="btn secondary" data-bookact="png">下載 PNG</button></div><small>圖卡只有角色、插畫和一句話，不含主題、回答或位置。</small></div>
 </div></div></section>`
}
function compactOrigin(){return `<details class="adjust"><summary>${E(pointLabel())} · ${modes[transport]}　改出發地</summary>${cityField()}</details>`}
function placesForFeelings(p){
 const f=traits(p),n=p.name
 return [f.green||p.cat==="nature"||/植物園|林場|綠地|森林/.test(n),f.bustle||/商街|步行區|商業區/.test(n),f.water||/河濱|溪畔|湖畔|港口|海岸/.test(n),f.gallery||/文化創意|文創|藝文|藝術|文化園區/.test(n)]
}
const landscape=['綠地散心','街區人氣','水岸放空','藝文轉換']
function storyFit(p){
 if(answers.book==null)return 0
 const f=traits(p),tags=placesForFeelings(p)
 return (tags[answers.land]?55:0)+(answers.book===1&&answers.company=== 'pair'&&f.stroll?35:0)+(answers.book===3&&tags[0]?18:0)+(answers.book===2&&(tags[2]||tags[3])?16:0)-(answers.company==='solo'&&tags[1]?55:0)
}
function storyReason(p){
 if(answers.book==null)return ''
 const tags=placesForFeelings(p),hit=tags[answers.land],label=landscape[answers.land]
 const what=hit?['找一小片樹影，讓眼睛休息一下。','挑一間有興趣的小店，逛完就能折返。','沿著水邊看看遠方，想停就停。','選一件作品多看一會兒，看看注意到了什麼。'][answers.land]:'這次先選了「'+(landscape[tags.findIndex(Boolean)]||'換個環境')+'」，如果更想要「'+label+'」，可以再換一個地方。'
 return `<p>${hit?'符合你選的「'+label+'」。':''}${what}${answers.book===1&&answers.company==='pair'?'先確認彼此都想同行，不需要在路上談出結論。':''}</p>`
}
let returnPage='home'
function bookView(p){
 page=p;render();window.scrollTo({top:0})
 if(p==='character')prepareCard()
}
function characterLink(){
 return answers.energy?`<button class="textlink" data-bookact="card">看今日角色 · ${companions[roleOf()][0]} ›</button>`:''
}
function activityButton(){
 return pending?'<button class="textlink" data-bookact="review">活動結束，回饋心情 ›</button>':`<button class="textlink" data-bookact="begin">開始活動，回來聊聊心情 ›</button>`
}
function trackActivity(val){
 pending=val
 try{if(val)sessionStorage.setItem('go.pending','1');else sessionStorage.removeItem('go.pending')}catch{}
}
function feedbackBar(){
 if(feedback)return `<div class="afterTrip" role="status"><strong>${feedback}</strong><button class="textlink" data-bookact="close">知道了</button></div>`
 if(!pending)return ''
 return `<div class="afterTrip"><strong>活動結束了嗎？現在感覺如何？</strong><div class="bookBtns">${['輕鬆一點','差不多','更累了'].map((v,i)=>`<button class="btn secondary small" data-feel="${i}">${v}</button>`).join('')}<button class="textlink" data-bookact="close">略過</button></div></div>`
}
function refreshFeedback(){
 const bar=$('#feedbackBar')
 if(bar)bar.innerHTML=feedbackBar()
 window.scrollTo({top:0,behavior:'smooth'})
}
async function drawCharacter(r){
 const img=new Image()
 img.src='companions.png'
 await img.decode()
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350
 const ctx=canvas.getContext('2d'),w=img.naturalWidth/2,h=img.naturalHeight/2
 ctx.fillStyle='#faf7eb';ctx.fillRect(0,0,1080,1350)
 ctx.drawImage(img,r%2*w+3,Math.floor(r/2)*h+3,w-6,h-6,45,45,990,990)
 ctx.fillStyle='#225742';ctx.textAlign='center'
 const write=(s,y,size,weight)=>{ctx.font=weight+' '+size+'px "Noto Sans CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';ctx.fillText(s,540,y,940)}
 write('出走一下   /   今日心情角色',1105,33,500)
 write(companions[r][0],1210,84,800)
 write(companions[r][1],1290,42,500)
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error()),'image/png'))
}
function prepareCard(){
 if(typeof Image==='undefined')return
 const r=roleOf()
 if(shareKey===r&&shareBlob)return
 shareKey=r;shareBlob=null
 drawCharacter(r).then(b=>{if(shareKey===r)shareBlob=b}).catch(()=>{})
}
async function sendCard(share){
 const r=roleOf(),name=companions[r][0]+'.png'
 try{
  const blob=shareBlob&&shareKey===r?shareBlob:await drawCharacter(r)
  if(share&&navigator.share&&typeof File==='function'){
   const files=[new File([blob],name,{type:'image/png'})]
   try{
    if(navigator.canShare?.({files})){await navigator.share({files});return}
   }catch(e){if(e.name==='AbortError')return}
  }
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
  notify(share?'已改用下載，可將圖卡傳給朋友。':'已產生角色圖卡')
 }catch{notify('圖卡產生失敗，請確認 companions.png 已上傳，再試一次。')}
}
function bookClick(d){
 if(d.book!=null){
  restoreTime();journey={id:+d.book,picks:[]};answers={};quizResult=false;seen.clear()
  bookView('story');return
 }
 if(d.choice!=null&&page==='story'){
  journey.picks.push(+d.choice)
  if(journey.picks.length===6){answers=storyAnswers();bookView('character')}
  else bookView('story')
  return
 }
 if(d.feel!=null){
  feedback=['記住這個舒服的片刻，今天這樣就很好。','感覺沒變也沒關係。謝謝你留時間給自己。','今天就到這裡吧。找個舒服的地方坐下，喝口水。'][+d.feel]
  trackActivity(false);render();refreshFeedback();return
 }
 switch(d.bookact){
 case 'begin':feedback='';trackActivity(true);render();notify('回來後，點「活動結束」就能留下感受。');break
 case 'review':refreshFeedback();break
 case 'close':feedback='';trackActivity(false);render();refreshFeedback();break
 case 'back':
  if(!journey){bookView(returnPage);break}
  restoreTime()
  if(!journey.picks.length){nav('library');break}
  journey.picks.pop();answers={};bookView('story');break
 case 'card':returnPage=page;if(journey){restoreTime();answers=storyAnswers()}bookView('character');break
 case 'return':bookView(returnPage);break
 case 'plan':
  if(origin&&!point()&&!$('#origin')){origin=''}
  if(!checkOrigin())return
  if(priorTime===null)priorTime=prefs.total||''
  if(answers.time==='any')delete prefs.total
  else prefs.total=answers.time
  expanded=false;setResult(rank(),true);break
 case 'homeTask':
  restoreTime();answers.intent='home';answers.rest=answers.role===3?'play':'sense';ideaIndex=journey.picks[5]===0?1:0;bookView('pause');break
 case 'send':case 'png':sendCard(d.bookact==='send');break
 }
}
function reflection(){
 return journey&&journey.picks.length===6?'你選了「'+chapters[journey.id].notes[journey.picks[4]]+'」':'你說'+moodLine[answers.mood]
}
function feelingTag(p){
 const i=placesForFeelings(p).findIndex(Boolean)
 const label=i>=0?landscape[i]:traits(p).stroll?'並肩散步':'換個環境'
 return `<span class="tag light">${label}</span>`
}
