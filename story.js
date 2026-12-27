// Choices remain in memory. Only a pending activity flag survives a tab refresh.
const companions=[
 ['慢慢兔','給自己一杯茶的時間。','你想把步調放慢，留一點空白給自己。','把手邊的飲料捧在掌心，感受一下溫度。'],
 ['晚霞雙狐','有些路，並肩走就夠了。','今天的你很在意連結，也想保留舒服的距離。','想一個讓你自在的人，寫下一句想跟他分享的小事。'],
 ['漂漂海獺','今天，讓水輕輕托住你。','你想為心裡還沒安放的感受，留一點空間。','把背靠好，聽一段喜歡的聲音，讓肩膀歇一會兒。'],
 ['拾光小熊','轉個彎，也許會遇見一點光。','你想找回一點好奇，讓今天和昨天有些不同。','找一件身旁的小東西，換個角度拍一張照片。']
]
const chapters=[
 {name:'今天的我',title:'日常心情測驗',hook:'我現在需要什麼？',art:0,
 q:'今天到目前為止，你最常有哪種感覺？',
 feelings:['疲倦，什麼事都提不起勁','有點孤單，想找人說說話','心裡悶悶的，說不上原因','無聊，想讓今天不太一樣'],
 trigger:'什麼情況最容易影響你今天的心情？',
 causes:['一直被事情打斷','沒有人可以分享小事','腦中反覆想著同一件事','每天做的事都差不多'],
 readings:['頻繁切換注意力，連休息都很容易中斷。','你可能想要的只是一點日常交流，哪怕是有人回應一件小事。','同一個念頭一直出現，可能讓你很難把注意力放回眼前。','生活裡可期待的變化有點少，簡單的新鮮感也許就夠了。'],
 needs:['有一段不被打擾的時間','有人聽我說說今天的事','弄清楚自己在意什麼','做一件和平常不同的事'],
 tasks:['把通知靜音兩分鐘，坐到喜歡的位置。','想一句今天最想分享的小事，先寫給自己。','試著補完「今天讓我最在意的是……」。','換一首沒聽過的歌，聽到副歌就好。']},
 {name:'情侶吵架',title:'衝突後的心情測驗',hook:'想靠近，還是需要空間？',art:1,
 q:'回想剛才的爭執，現在最強烈的感受是什麼？',
 feelings:['生氣，想到就還是很不舒服','不安，擔心兩個人越來越遠','委屈，有些話沒能好好說完','疲憊，已經不想繼續爭論'],
 trigger:'爭執裡，哪個部分最讓你放不下？',
 causes:['對方說話的語氣','對方突然不回應','我的意思一直被誤解','同樣的問題反覆發生'],
 readings:['語氣帶來的不舒服可能還在。先想好自己能接受的說話方式，有助於決定何時再談。','突然沒了回應，容易讓人一直猜測。你也許更在意何時能再聯絡。','你可能希望自己的意思先被聽懂。就算看法不同，也可以先確認彼此聽到了什麼。','反覆爭論容易消耗心力。下次只挑一件具體的小事討論，或許比較容易開始。'],
 needs:['先冷靜，暫時不用說話','確認彼此還願意溝通','讓我的感受被理解','找到下次能改變的一件事'],
 tasks:['先寫下你願意再談的時間。現在不需要傳出去。','想想你希望怎麼重新開口，例如「等我們都準備好，再聊一下好嗎？」','把想說的話縮成「當時我感到……，我希望……」。','寫下一個具體請求，例如「下次能讓我先把話說完嗎？」']},
 {name:'失戀之後',title:'分開後的心情測驗',hook:'最難適應的是什麼？',art:2,
 q:'想到這段關係結束，哪種感覺最接近你？',
 feelings:['心很累，只想休息','孤單，少了一個人分享生活','難過，還是很想念對方','有點釋然，也有點不習慣'],
 trigger:'什麼時候最容易想起這段關係？',
 causes:['一天結束，安靜下來時','遇到想分享的事情時','看到熟悉的照片或地點時','安排原本一起度過的時間時'],
 readings:['白天忙完才有空感受失落。晚上可以留一點時間給自己，讓一天慢慢結束。','原來分享生活的習慣還在。想說的話可以先留下來，再決定要和誰分享。','熟悉的線索會帶出回憶，今天可以自己決定要接觸多少。','原來固定的相處時間空了出來，安排一個屬於自己的小習慣或許會有幫助。'],
 needs:['把吃飯和休息照顧好','感覺有人陪著我','允許自己還會想念','重新安排自己的生活'],
 tasks:['倒一杯水，想好下一餐要吃什麼就夠了。','挑一張想分享的日常照片，留給一個信任的人。','用兩分鐘寫下今天想念的事，寫完就收起來。','為明天選一個只屬於自己的小安排，例如換一家早餐店。']},
 {name:'生活壓力',title:'壓力與休息需求測驗',hook:'最近什麼最消耗心力？',art:3,
 q:'最近面對手上的事，你最常出現哪種感受？',
 feelings:['緊繃，休息時還在想進度','孤立，覺得只能自己扛','挫折，怎麼做都覺得不夠好','麻木，只想趕快把事情做完'],
 trigger:'最近哪件事最消耗你的心力？',
 causes:['很多事同時有期限','別人一直來找我幫忙','擔心成果達不到期待','做了很多卻看不到進展'],
 readings:['多個期限擠在一起，光是決定先做什麼就很費力。','一直回應別人的需要，容易讓自己的時間變得零碎。','你可能花了不少心力預想別人的評價。先訂一個能收工的標準，會更容易停下來。','忙了很久卻看不見成果，可能讓你很難感受到完成一件事的踏實感。'],
 needs:['讓腦袋真的休息一下','有人可以分擔一小部分','減少對自己的苛求','找回一點掌握感'],
 tasks:['把接下來要做的事記下來，闔上清單，休息兩分鐘。','挑一件能交給別人的小事，寫下需要什麼協助。','替手邊的工作補一句「今天做到這裡就可以」。','選一件兩分鐘能做完的小事，完成後把它劃掉。']}
]
const reactions=['先擱著，等情緒過去','找人說說自己的感受','反覆想哪裡出了問題','讓自己忙起來，轉移注意力']
const companyOptions=['自己待著，不想被打擾','周圍有人就好，不一定要聊天','想和信任的人單獨相處','想去熱鬧的地方換個心情']
const energyOptions=['連準備出門都覺得累','只想稍微動一動','可以慢慢走一段路','還有力氣做點活動']
let journey=null, shareBlob=null, shareKey='', pending=false, feedback=''
try{pending=sessionStorage.getItem('go.pending')==='1'}catch{}
const artTile=i=>`<span class="tileArt a${i}" role="img" aria-label="${companions[i][0]}"></span>`
function shelves(){
 return `<section class="shelves"><div class="shelfHead"><h2>主題心情測驗</h2><span>每份 6 題 · 約 2 分鐘</span></div><div class="books">${chapters.map((c,i)=>`<button data-book="${i}">${artTile(c.art)}<span><strong>${c.name} <b>›</b></strong><small>${c.hook}</small></span></button>`).join('')}</div></section>`
}
function libraryPage(){
 return `<div class="pagetitle"><div class="eyebrow">自我探索</div><h1>你想了解哪一種感受？</h1><p>選一個最近遇到的情況，整理情緒、應對習慣和當下需要。</p></div>${shelves()}<p class="sub">這是日常自我整理工具，沒有標準答案，也不提供心理診斷。</p>`
}
function chapterSteps(){
 const c=chapters[journey.id]
 return [
 ['當下的感受',c.q,c.feelings],
 ['影響心情的原因',c.trigger,c.causes],
 ['應對方式',journey.id===1?'爭執之後，你通常怎麼應對？':'這種感受出現時，你通常會怎麼做？',reactions],
 ['現在的需要','如果現在只能先滿足一個需要，你最希望的是？',c.needs],
 ['人際距離',journey.id===1?'不考慮對方的期待，現在你想怎麼和人相處？':'此刻，怎樣的陪伴讓你最自在？',companyOptions],
 ['可用的體力','以現在的精神和體力，你覺得自己能做多少？',energyOptions]
 ]
}
function storyPage(){
 const c=chapters[journey.id],n=journey.picks.length,[label,q,opts]=chapterSteps()[n]
 return `<section class="bookPage assessment"><div class="quiz-header"><button class="textlink" data-bookact="back">‹ ${n?'上一題':'所有測驗'}</button><span>第 ${n+1} 題，共 6 題</span><button class="textlink" data-nav="home">先離開</button></div>
 <div class="questionBox"><div class="testLabel">${artTile(c.art)}<strong>${c.title}</strong></div>
 <div class="bookMeter"><div style="width:${(n+1)/6*100}%"></div></div>
 <div class="eyebrow">${label}</div><h1 tabindex="-1" class="quiz-title">${q}</h1>
 <p class="sub">單選，請選最接近你的描述。${n===5?'選完查看分析。':''}</p>
 ${opts.map((t,i)=>`<button class="bookChoice" data-choice="${i}"><span>${'ABCD'[i]}</span>${t}</button>`).join('')}
 <small>${journey.id===1?'如果感到不安全，先到安全的地方，找信任的人陪你。':'回答只用在這次測驗，不會放進分享卡。'}</small></div></section>`
}
function storyAnswers(){
 const [feel,,response,need,company,energy]=journey.picks
 const mood=[['busy','unsure','blue','flat'],['busy','busy','blue','busy'],['busy','blue','blue','unsure'],['busy','unsure','blue','flat']][journey.id][feel]
 const land=journey.land??[0,company===0?3:1,2,3][need]
 return {role:need,mood,energy:['empty','low','steady','full'][energy],company:['solo','around','pair','social'][company],land,time:energy===0?'60':journey.time||'120',intent:'out',book:journey.id,response}
}
function personalTask(){
 const c=chapters[journey.id],need=journey.picks[3]
 return c.tasks[need]
}
function insights(){
 const c=chapters[journey.id],[feel,cause,response,need,company,energy]=journey.picks
 const pattern=[
  ['你習慣先擱著，和現在需要休息的感覺一致。可以給自己一段明確的空白時間。','你習慣先擱著，現在卻想有人回應。可以先留一句簡短的話，等想談時再說。','暫時擱著能留出空間。等有餘力時，試著說出你最想被理解的一件事。','你通常會先等等，這次也想有些改變。把改變縮小到今天能試的一步就好。'],
  ['你常透過說話整理情緒。今天也許只需要說一小段，然後好好休息。','找人說話是你熟悉的方式。可以先說清楚，希望對方聽你說，還是一起想辦法。','你傾向用說話整理感受。試著從最想讓人聽懂的一句話開始。','你習慣找人聊聊，這次可以請對方陪你想一個做得到的小改變。'],
  ['你想休息，腦中卻可能還在反覆分析。先記下最在意的一點，留到有精神再想。','你習慣自己反覆想，現在也希望有人分擔。可以先把困住你的那一點說給信任的人聽。','你常回頭找原因。這次可以先問「當下我有什麼感受」，讓自己有時間辨認它。','你想往前走，卻容易在同一個問題上打轉。先挑一件自己能決定的小事。'],
  ['你習慣用忙碌轉移注意力，這次卻想休息。可以先空出幾分鐘，暫時不加新任務。','忙起來可以暫時轉移注意力，你也希望有人陪。和信任的人一起做件簡單的事就好。','你常用事情填滿時間。今天也可以留一點空白，聽聽還沒說出口的感受。','你習慣透過行動轉換心情。挑一件自己真的想做的小事，做完就可以停。']
 ][response][need]
 const distance=company===0&&need===1?'想被支持，也想先獨處，這兩件事可以同時存在。你可以自己決定什麼時候才聯絡別人。':
 ['你想保留自己的空間，先安排不需要交談的活動。','你希望周圍有人，又能自己決定要不要互動。',journey.id===1?'你想找信任的人陪伴，可以是朋友。若想和伴侶同行，先確認雙方都願意。':'你想和信任的人相處，找一個讓你自在的人就好。','你想感受一點人氣，逛一小段街區也是一種選擇。'][company]
 return `<section class="interpret"><div class="eyebrow">${c.name} · 心情分析</div>
 <h1 class="quiz-title" tabindex="-1">此刻，你最希望「${c.needs[need]}」</h1>
 <h3>什麼牽動了你的情緒？</h3><p>你選了「${c.feelings[feel]}」，也提到「${c.causes[cause]}」。${c.readings[cause]}</p>
 <h3>你的應對方式和需要</h3><p>${pattern}</p>
 <h3>適合現在的步調</h3><p>${distance}${['你現在的體力很有限，先留在原地就好。','體力有限，出門的話只排一站，最多 90 分鐘。','今天可以慢慢走，覺得累了就提早折返。','你還有活動的餘裕，可以按自己的節奏多探索一點。'][energy]}</p>
 <div class="littleStep"><strong>現在可以試試</strong><p>${personalTask()}</p>${activityButton()}</div>
 <small>依這次的選項整理，供自我探索，沒有分數或臨床診斷。</small></section>`
}
function planChoices(){
 const times=['60','120','240','any'].filter(t=>answers.energy==='empty'?t==='60':answers.energy==='low'?['60','120'].includes(t):true)
 const selected=answers.energy==='empty'?'60':answers.time
 return `<div class="planOptions"><label>環境偏好（可調整）<select id="feelLand">${landscape.map((v,i)=>`<option value="${i}" ${i===answers.land?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>時間上限（含來回）<select id="feelTime">${times.map(t=>`<option value="${t}" ${t===selected?'selected':''}>${t==='any'?'今天都可以':t==='120'&&gentle()?'90 分鐘':Number(t)/60+' 小時'}</option>`).join('')}</select></label></div>`
}
function roleOf(){
 return answers.role??(answers.company==='pair'||answers.rest==='company'?1:gentle()?0:['blue','busy'].includes(answers.mood)?2:3)
}
function characterPage(){
 const r=roleOf(),[name,line,desc,task]=companions[r],c=journey&&chapters[journey.id], stay=c&&journey.picks[5]===0
 if(c)return `<section class="bookPage assessment"><div class="quiz-header"><button class="textlink" data-bookact="back">‹ 修改回答</button><button class="textlink" data-nav="library">其他測驗</button></div>
 ${insights()}
 <section class="nextAction"><h2>接下來，想怎麼過？</h2>${planChoices()}${compactOrigin()}<div class="bookBtns"><button class="btn ${stay?'primary':'secondary'}" data-bookact="homeTask">留在原地</button><button class="btn ${stay?'secondary':'primary'}" data-bookact="plan">推薦一個地方</button></div></section>
 <div class="resultShare"><div class="printCard">${artTile(r)}<span>出走一下　 /　今日心情角色</span><h2>${name}</h2><p>${line}</p></div><div><h2>分享今天的心情</h2><p>這張卡片只包含角色、插畫和一句話。你的主題、回答、分析與位置都會保留在自己這邊。</p><div class="bookBtns"><button class="btn secondary" data-bookact="send">分享角色卡</button><button class="btn secondary" data-bookact="png">下載 PNG</button></div></div></div></section>`
 return `<section class="bookPage"><div class="quiz-header"><button class="textlink" data-bookact="back">‹ 回上一步</button><button class="textlink" data-nav="home">回首頁</button></div>
 <div class="bookPanel"><div class="printCard">${artTile(r)}<span>出走一下　 /　今日心情角色</span><h1 class="quiz-title" tabindex="-1">${name}</h1><p>${line}</p></div>
 <div class="bookText"><div class="eyebrow">給今天的你</div><h2>${desc}</h2><p>今天選的步調，明天也可以不一樣。</p>
 <div class="littleStep"><strong>先試一件小事</strong><p>${task}</p></div>
 <button class="btn primary" data-bookact="return">回到我的提案</button>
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
 return answers.energy?`<button class="textlink" data-bookact="card">${journey?'回看心情分析':'看今日角色 · '+companions[roleOf()][0]} ›</button>`:''
}
function activityButton(){
 return pending?'<button class="textlink" data-bookact="review">活動結束，回饋心情 ›</button>':`<button class="textlink" data-bookact="begin">開始活動，回來聊聊心情 ›</button>`
}
function trackActivity(val){
 pending=val
 try{if(val)sessionStorage.setItem('go.pending','1');else sessionStorage.removeItem('go.pending')}catch{}
}
function feedbackBar(){
 if(feedback)return `<div class="afterTrip" role="status"><strong>${feedback}</strong><button class="textlink" data-life="tripNote">寫進日記</button><button class="textlink" data-bookact="close">知道了</button></div>`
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
function readPlanOptions(){
 if(!journey||page!=='character')return
 const env=$('#feelLand')?.value,duration=$('#feelTime')?.value
 if(['0','1','2','3'].includes(env))journey.land=Number(env)
 if(['60','120','240','any'].includes(duration))journey.time=duration
 answers=storyAnswers()
}
document.addEventListener('change',ev=>{
 if(['feelLand','feelTime'].includes(ev.target.id))readPlanOptions()
})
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
  journey.picks.pop();delete journey.land;delete journey.time;answers={};bookView('story');break
 case 'card':returnPage=page;if(journey){restoreTime();answers=storyAnswers()}bookView('character');break
 case 'return':bookView(returnPage);break
 case 'plan':
  readPlanOptions()
  if(origin&&!point()&&!$('#origin')){origin=''}
  if(!checkOrigin())return
  if(priorTime===null)priorTime=prefs.total||''
  if(answers.time==='any')delete prefs.total
  else prefs.total=answers.time
  expanded=false;setResult(rank(),true);break
 case 'homeTask':
  restoreTime();answers.intent='home';answers.rest=answers.role===3?'play':'sense';ideaIndex=0;bookView('pause');break
 case 'send':case 'png':sendCard(d.bookact==='send');break
 }
}
function reflection(){
 return journey&&journey.picks.length===6?'你選了「'+chapters[journey.id].needs[journey.picks[3]]+'」':'你說'+moodLine[answers.mood]
}
function feelingTag(p){
 const i=placesForFeelings(p).findIndex(Boolean)
 const label=i>=0?landscape[i]:traits(p).stroll?'並肩散步':'換個環境'
 return `<span class="tag light">${label}</span>`
}
