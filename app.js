const $=s=>document.querySelector(s);
const E=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=E;
const safeUrl=(s)=>{try{let u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
let placeList=[...basePlaces], restaurants=foodDB.map(([name,city,lat,lng,address],i)=>({hours:mealHours[i],name,city,lat,lng,address,source:"交通部觀光署",desc:""})), userCity=read('go.city','臺北市'), origin='', gps=null, transport=read('go.transport','transit'), favorites=read('go.saved',[]), seen=new Set(), likeCats=read('go.likes',{}), page='home', step=0, answers={}, selected=null, recommendation=[], recIndex=0, category='all', exploreCount=15, exploreOrder=[], resultPlace=null, dataState='內建觀光署 2026 年 12 月 21 日餐飲及地標資料，地標僅供起點比對。', importCounts={places:0,foods:0}, foodPreference='any', quizResult=false;
if(!cities.some(c=>c[0]===userCity))userCity='臺北市';
const modes={transit:'大眾運輸',driving:'自駕／機車',walking:'步行'};
function cityInfo(){return cities.find(c=>c[0]===userCity)||cities[0]}
function getPos(){let c=cityInfo();return gps||point()?.slice(2,4)||[c[1],c[2]]}
function distance(a,b,c,d){const rad=x=>x*Math.PI/180,k=Math.sin(rad(c-a)/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(rad(d-b)/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,k)))}
function km(p){let [a,b]=getPos();return distance(a,b,p.lat,p.lng)}
function eta(p){let k=km(p),factor=transport==='walking'?14:transport==='driving'?2.2:3.1,base=transport==='walking'?0:transport==='driving'?8:12;return Math.max(5,Math.ceil((k*factor+base)/5)*5)}
function minutes(v){return v>=60?Math.floor(v/60)+' 小時'+(v%60?' '+v%60+' 分':''):v+' 分鐘'}
function isIsland(c){return cities.find(a=>a[0]===c)?.[3]==='離島'}
function eligible(p){if(isIsland(p.city)||isIsland(userCity))return p.city===userCity;return true}
function gmaps(query,id){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)+(id?'&query_place_id='+encodeURIComponent(id):'')}
function pmap(p){return gmaps((p.mapName||p.name)+' '+p.city,p.placeId)}
function direction(p,from=null,to=null,mode=transport){let start=from||((gps&&gps.join(','))||point()?.slice(2,4).join(',')||getPos().join(',')),end=to||(p.mapName||p.name)+' '+p.city;return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(start)+'&destination='+encodeURIComponent(end)+'&travelmode='+mode}
function link(url,label,classes='textlink'){return '<a class="'+A(classes)+'" href="'+A(safeUrl(url))+'" target="_blank" rel="noopener noreferrer">'+E(label)+'</a>'}
function cityField(){return `<div class="locationbar"><span class="locicon" aria-hidden="true">⌖</span><div class="field"><label for="city">出發縣市</label><select id="city" aria-label="出發縣市">${cities.map(c=>`<option value="${c[0]}" ${userCity===c[0]?'selected':''}>${c[0]}</option>`).join('')}</select></div><div class="vert"></div><div class="field"><label for="origin">出發地標（選填）</label><input id="origin" list="suggestions" autocomplete="off" value="${A(origin)}" placeholder="例如：淡江大學"><datalist id="suggestions"></datalist><small id="originStatus" aria-live="polite">${E(pointLabel())}</small></div><div class="vert"></div><div class="field"><label for="transport">交通方式</label><select id="transport">${Object.entries(modes).map(([k,v])=>`<option value="${k}" ${k===transport?'selected':''}>${v}</option>`).join('')}</select></div><button class="btn secondary small gps" data-action="gps">${gps?'✓ 已定位':'⌖ 使用定位'}</button></div>${["home","explore","result","empty"].includes(page)?preferences():""}`}
function notify(msg){let el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(notify.t);notify.t=setTimeout(()=>el.classList.remove('show'),3300)}
function nav(p){
 if(p!=='home'){setupOpen=false;if(page==='home'&&origin&&!point())origin=''}
 lifeTransition(p)
 if(!['result','empty','pause'].includes(p))journey=null
 if(p==='home')returnPage='home'
 if(!['result','empty'].includes(p))restoreTime()
 if(!['quiz','result','pause','empty'].includes(p)){answers={};quizResult=false;foodPreference='any'}
 page=p; if(p==='explore'){exploreCount=15;refreshFeed()}render();window.scrollTo({top:0,behavior:'smooth'})}
function refreshFeed(){exploreOrder=rank(true).filter(p=>category==='all'||p.cat===category)}
function rank(discover=false,cat=null){const time=answers.time&&answers.time!=='any'?Number(answers.time):240;let pool=placeList.filter(eligible).filter(p=>discover?matchPrefs(p):visitPlan(p)).filter(p=>!cat||p.cat===cat);const score=p=>{let d=km(p),s=preferenceScore(p);let plan=visitPlan(p),t=plan?plan.back-plan.now:eta(p)*2+p.stay;if(plan)s+=20-plan.t*.8-(plan.start-plan.now)*.6;s+=p.city===userCity?17:0;s+=Math.max(-60,30-d*.8);s+=t<=time?18:Math.max(-90,-(t-time)*.2);if(discover)return s+(likeCats[p.cat]||0)*2+(seen.has(p.id)?-18:4);s+=moodFit(p)+storyFit(p)+(answers.shared!=null&&placesForFeelings(p)[answers.shared]?70:0);if(answers.mood&&answers.mood!=='any'&&p.tags.includes(answers.mood))s+=24;if(answers.environment&&answers.environment!=='any'){if(answers.environment==='city'&&['culture','city'].includes(p.cat))s+=24;else if(p.tags.includes(answers.environment))s+=24;else s-=14}if(answers.food==='cafe'&&['art','city','sea'].includes(p.cat))s+=7;if(answers.food==='local'&&p.cat==='culture')s+=10;if(answers.food==='meal'&&p.area)s+=5;s+=(likeCats[p.cat]||0)*2;s-=seen.has(p.id)?40:0;return s};return pool.map(p=>({p,s:score(p)})).sort((a,b)=>b.s-a.s).map(a=>a.p)}
function setResult(list,fromQuiz=false){quizResult=fromQuiz;if(!list.length){noMatch();return}recommendation=list;recIndex=0;resultPlace=list[0];quizResult=fromQuiz;seen.add(resultPlace.id);nav('result')}
function showPlace(p){if(!p)return;if(!visitPlan(p)){notify('這裡目前不符合出發條件，可查看地圖或調整偏好');return}setResult([p,...rank().filter(x=>x.id!==p.id)],false)}
function recommend(cat=null){answers={};foodPreference=prefs.style==='cafe'?'cafe':prefs.style==='eat'?'local':'any';setResult(rank(false,cat),false)}
function getFood(p){const plan=visitPlan(p),at=plan?plan.arr+plan.stay:timeNow();let local=restaurants.filter(r=>r.city===p.city&&Number.isFinite(r.lat)&&Number.isFinite(r.lng)).map(r=>({...r,dist:distance(p.lat,p.lng,r.lat,r.lng)})).filter(r=>r.dist<=(plan?.meal?0.45:1.2)&&mealStatus(r,at)>=0).sort((a,b)=>{let boost=r=>foodPreference==='cafe'&&/咖啡|甜點|茶/.test(r.name+' '+r.desc)?0.35:foodPreference==='local'&&/小吃|米粉|牛肉|麵|市場/.test(r.name+' '+r.desc)?0.35:0;return mealStatus(b,at)-mealStatus(a,at)+a.dist-boost(a)-b.dist+boost(b)});let list=[...p.foods.filter(f=>!f.query),...local.slice(0,3)];let fallback=p.foods||[];if(foodPreference==='cafe')fallback=[...fallback].sort((a,b)=>Number(/咖啡|甜點/.test(b.name))-Number(/咖啡|甜點/.test(a.name)));if(foodPreference==='local')fallback=[...fallback].sort((a,b)=>Number(/小吃|麵|夜市|米粉/.test(b.name))-Number(/小吃|麵|夜市|米粉/.test(a.name)));return [...list,...fallback].filter((r,i,a)=>a.findIndex(x=>x.name===r.name)===i).slice(0,2)}
const motifs={
 sun:'<circle cx="12" cy="12" r="5" fill="#f5b643" stroke="none"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 star:'<path d="M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM19 2v6m-3-3h6"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4" transform="rotate(-12 12 12)"/><path stroke-width="3" d="M8 9h.01M12 12h.01M16 15h.01"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 leaf:'<path d="M3 21c0-8 5-15 17-18 1 12-4 17-13 15M2 22 15 9"/>',
 steps:'<path d="M3 20h5v-5h5v-5h6V5h3M4 6l3-3 3 3M7 3v8"/>',
 edit:'<path d="m4 16 12-12 4 4L8 20l-5 1 1-5ZM14 6l4 4"/>'
}
function icon(name){return `<svg class="inkIcon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${motifs[name]}</svg>`}
let setupOpen=false
function tinyWalk(){
 ideaIndex=0;nav('shortwalk')
}
function shortWalkPage(){
 const [title,body]=smallIdeas.micro[ideaIndex%smallIdeas.micro.length]
 return `<section class="quiz-shell care"><div class="quiz-header"><button class="textlink" data-action="backHome">‹ 回首頁</button><span>四分鐘散步</span></div>
 <article class="panel careBox"><div class="skyline">${vista()}</div><div class="careBody">
 <div class="tags"><span class="tag">家附近</span><span class="tag light">來回 4 分鐘</span><span class="tag light">不用花錢</span></div>
 <h1 class="quiz-title" tabindex="-1">${title}</h1><p class="careIntro">${body}</p>
 <div class="careTask"><strong>去程 2 分鐘，再走 2 分鐘回來。</strong><p>選一條熟悉、好走的路。太晚了或不方便出門，也可以在窗邊看一會兒。</p></div>
 <div class="bookBtns"><button class="btn primary" data-action="newIdea">換個散步提議</button><button class="btn secondary" data-action="indoors">在家試試</button></div>
 <div class="careFoot">${activityButton()}<button class="textlink" data-life="note">寫日記</button></div></div></article></section>`

}
function launchpads(){
 const entries=[['quest','神秘任務',notebook.quest?.date===localDay()?(notebook.quest.done?'今天已完成，再抽一題':'繼續今天的小挑戰'):'抽一件新鮮小事'],['duet','雙人默契','一起找點事做'],['vista','隨機看風景','躺著也能看海'],['journal','心情日記','留住今天的片刻']]
 return `<section class="launch" aria-label="生活手帳捷徑">${entries.map(([id,name,hint],i)=>`<button class="shortcut" data-nav="${id}"><span class="spot spot${i}" aria-hidden="true"></span><span><strong>${name}</strong><small>${hint}</small></span>${icon('arrow')}</button>`).join('')}</section>`
}
function home(){
 const pal=notebook.pal
 return `<div class="startPage">
 <section class="shore">
 <div class="shoreCopy"><div class="hello">${icon('sun')} 給自己一點時間</div>
 <h1>今天，陪自己<br><span>出去走走</span>吧。</h1>
 <p>不用想好去哪裡，從現在的心情開始。</p>
 <div class="shoreActions"><button class="btn primary" data-action="quiz">${icon('star')}30 秒心情測驗</button><button class="btn secondary" data-action="direct">${icon('dice')}幫我選個地方</button></div>
 <button class="startPoint" data-action="originEdit" aria-controls="outingSetup" aria-expanded="${setupOpen}">${icon('pin')}<span id="fromHint">${E(pointLabel())} · ${modes[transport]}</span> ${icon('edit')}</button>
 </div></section>
 <div id="outingSetup" ${setupOpen?'':'hidden'}><div class="setupTop"><h2>從哪裡出發？</h2><button class="textlink" data-action="finishSetup">完成設定　✓</button></div>
 ${cityField()}<h3>想在多久內回來？</h3>${quick().slice(quick().indexOf('<div class="quicktime"'))}
 <button class="btn primary" data-action="direct">看看適合的地方 ${icon('arrow')}</button></div>
 ${launchpads()}
 <section class="themes"><div class="springHead"><div><h2>最近的你，還好嗎？</h2><p>選一個貼近你的情境，花兩分鐘整理心情。</p></div><button class="textlink" data-nav="library">所有測驗 ${icon('arrow')}</button></div>
 <div class="topicRow">${chapters.map((c,i)=>`<button data-book="${i}">${artTile(i)}<span><strong>${c.name}</strong><small>${c.hook}</small></span></button>`).join('')}</div></section>
 <section class="walkStrip">${artTile(pal)}<div><small>${companions[pal][0]} 的小邀請</small><h2>只走到門口，也算出走。</h2><p>留四分鐘給自己，走兩分鐘，沿原路回來。</p></div><button class="btn secondary" data-action="tinyWalk">試試四分鐘散步 ${icon('arrow')}</button></section>
 <section><div class="springHead"><div><h2>想去什麼樣的地方？</h2><p>挑個喜歡的風景，我們幫你找適合現在去的地方。</p></div><button class="textlink" data-nav="explore">隨意探索 ${icon('arrow')}</button></div>
 <div class="moodgrid">${Object.entries(categories).map(([k,c])=>`<button class="moodcard" data-cat="${k}">${realPhoto(basePlaces[examples[k]],true)}<div class="cardbody"><h3>${c.name}${icon('arrow')}</h3><p>${c.desc}</p></div></button>`).join('')}</div></section>
 <div class="tourMore">希望有人帶路？<button class="textlink" data-nav="tours">看看旅行社行程 ${icon('arrow')}</button></div></div>`
}
function fmtClock(m){let h=Math.floor(m/60)%24;return String(h).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}

function foodRow(f,i,p){let q=f.query?f.name+' 附近 '+p.name+' '+p.city:f.name+' '+(f.address||p.city), type=f.type||(/咖啡|甜點|冰|茶|飲/.test(f.name)?'咖啡／點心':'美食');return `<div class="foodrow"><span class="foodicon">${/咖啡|甜點|冰|茶|飲/.test(f.name)?'☕':'🍴'}</span><div><span class="tag light">${f.query?'地圖搜尋':f.source?'觀光署餐飲資料':type}</span><h3 style="margin:5px 0 3px">${E(f.name)}</h3><p>${f.dist!==undefined?'直線約 '+Math.round(f.dist*1000)+' 公尺，步行路線請查地圖':f.address?E(f.address):'搜尋景點周邊的店家，依即時評價挑選'}${f.rating?' · ★ '+f.rating+'（'+f.reviews+' 則；查詢快照）':''}</p><p>${link(gmaps(q,f.placeId),'查看 Google Maps 評價及營業時間')}</p></div></div>`}
function card(p){return `<article class="feedcard">${realPhoto(p,false,`<button class="heartbtn ${favorites.includes(p.id)?'saved':''}" data-save="${A(p.id)}" title="收藏 ${A(p.name)}" aria-label="收藏 ${A(p.name)}">${favorites.includes(p.id)?'♥':'♡'}</button>`)}<div class="cardbody"><div class="tags"><span class="tag">${categories[p.cat].name}</span><span class="tag light">${E(p.city)}</span>${feelingTag(p)}</div><h3>${E(p.name)}</h3><p>${E(p.desc)}</p><p class="muted">⌖ 約 ${km(p).toFixed(1)} km（直線） · 單程估 ${minutes(eta(p))}</p><div class="buttonrow"><button class="btn primary small" data-place="${A(p.id)}" ${visitPlan(p)?'':'disabled'}>${visitPlan(p)?'就去這裡':'暫不適合出發'}</button>${link(pmap(p),'實景與評價')}</div></div></article>`}
function explore(){return `<div class="pagetitle"><div class="eyebrow">不必有計畫</div><h1>隨意探索</h1><p>往下滑，找一個想去的地方。</p></div>${compactFields()}<div class="filterbar"><button class="chip ${category==='all'?'on':''}" data-filter="all">全部氛圍</button>${Object.entries(categories).map(([k,v])=>`<button class="chip ${k===category?'on':''}" data-filter="${k}">${v.name}</button>`).join('')}</div><div class="sectionhead"><p>依所在地、距離及收藏偏好排序 · ${exploreOrder.length} 個候選</p><button class="textlink" data-action="shuffle">↻ 換個順序</button></div><div class="feed">${exploreOrder.slice(0,exploreCount).map(card).join('')}</div>${exploreOrder.length===0?'<div class="empty">目前沒有符合條件的地點，請放寬出遊偏好或換個氛圍。</div>':''}${exploreCount<exploreOrder.length?'<div class="loadmore"><button class="btn secondary" data-action="loadMore">繼續滑，載入更多</button></div>':''}`}
function savedPage(){let list=favorites.map(id=>placeList.find(p=>p.id===id)).filter(Boolean);return `<div class="pagetitle"><h1>我的收藏</h1><p>留住那些你想去的地方，下一次出門不用再想。</p></div>${list.length?`<div class="feed">${list.map(card).join('')}</div>`:'<div class="empty"><h3>還沒有收藏地點</h3><p class="sub">遇到喜歡的景點，點一下愛心就能留在這裡。</p><button class="btn primary" data-nav="explore" style="margin-top:15px">去探索</button></div>'}<p class="disclaimer">收藏儲存在此裝置的瀏覽器；不需註冊，也不會自動跨裝置同步。</p>`}
function tours(){return `<div class="pagetitle"><div class="eyebrow">讓人帶路</div><h1>跟團出發</h1><p>看一日遊路線，或前往旅行社挑選其他行程。</p></div><div class="feed">${providers.map((p,i)=>`<article class="feedcard">${realPhoto(basePlaces[[57,10,70,17][i]],true)}<div class="cardbody"><span class="tag">${p.type}</span><h3>${p.name}</h3><p>${p.desc}</p>${link(p.url,i===1?'查看這趟行程':'查看業者網站','btn primary wide')}</div></article>`).join('')}</div><p class="disclaimer">價格、日期、餘位、集合點與成團狀態皆以供應商官方頁面為準。本站不代售、不預訂。</p>`}
const DATA_BASE='https://media.taiwan.net.tw/XMLReleaseAll_public/v2.0/Zh_tw/';
function sources(){return `<div class="pagetitle"><div class="eyebrow">可信資訊，透明推薦</div><h1>資料來源與更新</h1><p>把真實景點和周邊資訊整理成更容易開始的小旅行。</p></div><div class="sources-grid"><article class="panel"><span class="tag">官方開放資料</span><h3>交通部觀光署 · 景點</h3><p class="sub">官方觀光景點資料標準 V2.1，包含名稱、地址、經緯度、景點分類與開放資訊。開放資料採每日更新。</p>${link('https://data.gov.tw/dataset/7777','查看景點資料集','btn secondary')}</article><article class="panel"><span class="tag">官方開放資料</span><h3>交通部觀光署 · 餐飲</h3><p class="sub">官方餐飲資料含餐廳名稱、地址、座標和分類；匯入後依距離與偏好配對附近店家。</p>${link('https://data.gov.tw/dataset/7779','查看餐飲資料集','btn secondary')}</article><article class="panel"><span class="tag">地圖即時資訊</span><h3>Google Maps</h3><p class="sub">每個景點和餐飲建議都有地圖連結，可查看實際交通、最新評論、星等與營業狀態。不爬取 Google Maps，也不虛構即時評價。</p>${link('https://www.google.com/maps','前往 Google Maps','btn secondary')}</article><article class="panel"><span class="tag">官方旅遊資訊與業者</span><h3>臺灣觀光資訊網</h3><p class="sub">精選候選庫參考各地觀光資料及實際知名景點。情緒標籤、時間與文字由本站整理估算，照片取自景點實拍，拍攝日期與現況可能不同。</p>${link('https://www.taiwan.net.tw/m1.aspx?sNo=0001016','查詢各縣市觀光資訊','btn secondary')}</article></div>${photoSources()}<section class="panel data-panel"><h2>擴充推薦資料庫</h2><p class="sub">嘗試從觀光署下載官方 ZIP 並更新本次瀏覽器的資料，也可手動匯入下載的 JSON 或 ZIP。若官方跨域限制或網路不通，原有精選資料仍可正常使用。</p><div class="source-status" id="dataStatus">${E(dataState)}<br>目前：${placeList.length} 景點（含 ${importCounts.places} 筆匯入）・${restaurants.length} 餐飲位置</div><div class="buttonrow"><button class="btn primary" data-action="sync">同步官方資料</button><label class="btn secondary filelabel">匯入景點 JSON／ZIP<input type="file" id="placesFile" accept=".json,.zip"></label><label class="btn secondary filelabel">匯入餐飲 JSON／ZIP<input type="file" id="foodsFile" accept=".json,.zip"></label></div><p class="help">官方檔案：${link(DATA_BASE+'Attraction-json.zip','景點 ZIP')} · ${link(DATA_BASE+'Restaurant-json.zip','餐飲 ZIP')}。匯入只影響本次工作階段，不會把檔案上傳。資料可隨時重新整理。</p></section><section class="panel"><h3>推薦計算與限制</h3><p class="sub" style="margin-top:9px">採用心情、交通、時間與收藏加權。預設單程最多 60 分鐘，需在 30 分鐘內出發。以常態開放時間或建議遊玩時段估算，未確認即時營業、天氣或班次。距離為座標間直線距離，行程時間為粗估；地圖評價、營業與交通資訊透過官方地圖連結查詢。</p><p class="sub" style="margin-top:9px">定位需經使用者同意，座標僅供頁面計算，不傳給本站後端。點選地圖導航時，Google Maps 會取得起點與目的地。精選資料為人工整理，不是交通部完整資料的即時鏡像。</p></section>`}
function render(){
 const avatar=$('#currentPal')
 if(avatar)avatar.innerHTML=artTile(notebook.pal)
 let fn={shortwalk:shortWalkPage,duet:duetPage,life:lifePage,quest:questPage,journal:journalPage,vista:sceneryPage,library:libraryPage,story:storyPage,character:characterPage,empty:emptyPage,home,pause:pausePage,quiz:quizPage,result,explore,saved:savedPage,tours,sources}[page]||home;$('#app').innerHTML='<div id="feedbackBar">'+(page==='journal'&&noteDraft?'':feedbackBar())+'</div>'+fn();document.querySelectorAll('.nav').forEach(n=>{const active=n.dataset.nav===(['duet','quest','journal','vista'].includes(page)?'life':['story','character'].includes(page)?'library':page==='quiz'||page==='pause'||page==='shortwalk'||page==='result'?'home':page);n.classList.toggle('active',active);if(active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});$('#saveCount').textContent=favorites.length||'';bindFields();if(['quiz','pause','story','character','shortwalk'].includes(page))document.querySelector('.quiz-title')?.focus?.({preventScroll:true})}
function bindFields(){
 const panel=$('.preferences');
 if(panel)panel.addEventListener('toggle',()=>{if(panel.isConnected)expanded=panel.open});
 let c=$('#city'),o=$('#origin'),t=$('#transport');if(c)c.addEventListener('change',()=>{userCity=c.value;origin="";gps=null;save('go.city',userCity);seen.clear();if(page==='explore')refreshFeed();if(page==='result'||page==='empty'){page='result';recommendation=rank();recIndex=0;resultPlace=recommendation[0];if(!resultPlace)return noMatch();seen.add(resultPlace.id)}render()});if(o){o.addEventListener('input',()=>readOrigin(o));o.addEventListener('keydown',e=>{if(e.key==='Enter'&&checkOrigin()){if(page==='explore'){refreshFeed();render()}else if(page==='result')setResult(rank(),quizResult);else if(page==='empty'&&quizResult)setResult(rank(),true);else if(page==='home'||page==='empty')recommend()}})}if(t)t.addEventListener('change',()=>{if(!checkOrigin()){t.value=transport;return}transport=t.value;save('go.transport',transport);if(page==='explore')refreshFeed();if(page==='result'||page==='empty'){page='result';recommendation=rank();recIndex=0;resultPlace=recommendation[0];if(!resultPlace)return noMatch()}render()});for(let [id,type] of [['placesFile','places'],['foodsFile','foods']]){let e=$('#'+id);if(e)e.addEventListener('change',async()=>{if(e.files[0]){try{dataState='正在匯入…';render();await importData(await e.files[0].arrayBuffer(),type);dataState='已匯入本次工作階段，資料已加入推薦。';notify('匯入完成')}catch(err){dataState='匯入失敗：'+err.message;notify('匯入失敗，原有資料仍可使用')}render()}})}}
function getGPS(){if(!navigator.geolocation){notify('目前瀏覽器不支援定位，請選擇縣市');return}notify('請允許瀏覽器取得目前位置');navigator.geolocation.getCurrentPosition(pos=>{let a=pos.coords.latitude,b=pos.coords.longitude;let near=[...cities].sort((c,d)=>distance(a,b,c[1],c[2])-distance(a,b,d[1],d[2]))[0];if(distance(a,b,near[1],near[2])>100){notify('目前位置不在臺灣推薦範圍，請手動選縣市');return}gps=[a,b];userCity=near[0];origin='';if(page==='explore')refreshFeed();if(page==='result'||page==='empty'){page='result';recommendation=rank();recIndex=0;resultPlace=recommendation[0];if(!resultPlace)return noMatch()}notify('定位成功 · 鄰近 '+userCity+'，縣市可手動修改');render()},()=>notify('無法取得定位。請手動選擇出發縣市。'),{enableHighAccuracy:false,timeout:10000,maximumAge:60000})}
function toggleSave(id){let p=placeList.find(x=>x.id===id);if(favorites.includes(id)){favorites=favorites.filter(x=>x!==id);notify('已取消收藏')}else{favorites.push(id);if(p){likeCats[p.cat]=(likeCats[p.cat]||0)+1;save('go.likes',likeCats)}notify('已加入收藏')}save('go.saved',favorites);render()}
function planText(){let p=resultPlace;if(!p||!visitPlan(p))return '';return `出走一下｜出遊提案\n${p.name}（${p.city}）\n${p.desc}\n預計${departure(p)} · 約 ${fmtClock(visitPlan(p).back)} 回到起點 · 預留 $${visitPlan(p).price} · 起點：${pointLabel()}，${modes[transport]}\n單程估算：${minutes(eta(p))}；從現在到返回約 ${minutes(duration(p))}\n周邊商圈：${p.area||p.city}\n美食靈感：${getFood(p).map(f=>f.name).join('、')}\n導航：${direction(p)}\n時間為估算，出發前確認現場開放及營業資訊。`}
async function copyText(){try{await navigator.clipboard.writeText(planText());notify('行程已複製')}catch{let t=document.createElement('textarea');t.value=planText();document.body.append(t);t.select();let ok=document.execCommand('copy');t.remove();notify(ok?'行程已複製':'目前無法複製，請使用分享功能')}}
function downloadCard(){let p=resultPlace;if(!p)return;let canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;let ctx=canvas.getContext('2d');ctx.fillStyle='#e6edda';ctx.fillRect(0,0,1080,1350);ctx.fillStyle='#205c45';ctx.fillRect(0,0,1080,280);ctx.fillStyle='#ffffff';ctx.font='bold 62px sans-serif';ctx.fillText('✳ 出走一下.',75,105);ctx.font='36px sans-serif';ctx.fillText(departure(p)+" · 約 "+fmtClock(visitPlan(p).back)+" 回來 · $"+visitPlan(p).price,75,190);let wrap=(txt,x,y,max,line,font,color='#1b3a2b')=>{ctx.fillStyle=color;ctx.font=font;let row='';for(const ch of txt){if(ctx.measureText(row+ch).width>max){ctx.fillText(row,x,y);row=ch;y+=line}else row+=ch}if(row){ctx.fillText(row,x,y);y+=line}return y};let y=365;y=wrap(p.name,75,y,930,82,'bold 68px sans-serif');y=wrap(p.city+'｜'+categories[p.cat].name,75,y+22,930,51,'36px sans-serif');y=wrap(p.desc,75,y+22,930,53,'37px sans-serif');y=wrap('單程估算 '+minutes(eta(p))+'｜含來回約 '+minutes(duration(p)),75,y+30,930,50,'33px sans-serif');y=wrap('周邊：'+(p.area||p.city),75,y+30,930,48,'34px sans-serif');for(let f of getFood(p))y=wrap('• '+f.name,75,y+15,930,49,'33px sans-serif');ctx.font='27px sans-serif';ctx.fillText('實際路線、評價與開放情況請查 Google Maps',75,1250);canvas.toBlob(blob=>{if(!blob){notify('圖卡產生失敗');return}let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='出走一下-'+p.name+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);notify('已產生圖卡')})}
async function unzipJson(buf){let v=new DataView(buf),bytes=new Uint8Array(buf),end=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){if(v.getUint32(i,true)===0x06054b50){end=i;break}}if(end<0)throw Error('ZIP 格式無法讀取');let offset=v.getUint32(end+16,true),entries=v.getUint16(end+10,true);for(let i=0;i<entries;i++){if(v.getUint32(offset,true)!==0x02014b50)break;let method=v.getUint16(offset+10,true),sz=v.getUint32(offset+20,true),nameLen=v.getUint16(offset+28,true),ext=v.getUint16(offset+30,true),comment=v.getUint16(offset+32,true),local=v.getUint32(offset+42,true),name=new TextDecoder().decode(bytes.slice(offset+46,offset+46+nameLen));offset+=46+nameLen+ext+comment;if(!/\.json$/i.test(name))continue;let start=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),part=bytes.slice(start,start+sz);if(method===0)return JSON.parse(new TextDecoder().decode(part));if(method===8&&typeof DecompressionStream!=='undefined'){let out=await new Response(new Blob([part]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();return JSON.parse(out)}throw Error('瀏覽器無法解壓縮，請先解壓 JSON 檔再匯入')}throw Error('ZIP 內未找到 JSON')}
async function parseBuffer(b){const bytes=new Uint8Array(b);if(bytes[0]===80&&bytes[1]===75)return unzipJson(b);return JSON.parse(new TextDecoder().decode(bytes))}
function collect(obj,key){if(Array.isArray(obj)){if(obj.some(x=>x&&typeof x==='object'&&(x[key]||x.Name||x.name)))return obj;for(let x of obj){let r=collect(x,key);if(r.length)return r}}else if(obj&&typeof obj==='object'){for(let val of Object.values(obj)){let r=collect(val,key);if(r.length)return r}}return []}
function str(v){if(typeof v==='string'||typeof v==='number')return String(v);if(v&&typeof v==='object'){if(Array.isArray(v))return v.map(str).join(' ');return Object.values(v).map(str).join(' ')}return ''}
function cityFrom(a){let s=str(a).replaceAll('台','臺');return cities.find(c=>s.includes(c[0]))?.[0]||''}
function guessCat(name,desc){let s=name+' '+desc;if(/博物|美術|文創|文化館|展覽|藝文|紀念館|藝術|圖書|工藝/.test(s))return 'art';if(/老街|夜市|商圈|市場|古蹟|寺|廟|聚落|古城/.test(s))return 'culture';if(/海岸|海濱|沙灘|漁港|海灘|海邊|岬角|海景/.test(s))return 'coast';if(/河岸|碼頭|港灣|夕陽|湖畔/.test(s))return 'sea';if(/山|森林|步道|公園|水庫|湖|瀑布|自然|園區/.test(s))return 'nature';return 'city'}
async function importData(buffer,type){let obj=await parseBuffer(buffer),key=type==='places'?'AttractionName':'RestaurantName',rows=collect(obj,key);if(!rows.length)throw Error('找不到符合資料標準的景點或餐飲列');let mapped=[];for(let i=0;i<rows.length;i++){let r=rows[i],name=str(r[key]||r.Name||r.name).trim(),lat=Number(r.PositionLat??r.Py??r.Latitude??r.lat??r.Position?.PositionLat),lng=Number(r.PositionLon??r.Px??r.Longitude??r.lng??r.Position?.PositionLon),address=str(r.PostalAddress||r.Add||r.Address||r.address),city=cityFrom(r.LocatedCities||r.Region||r.City||address)||cityFrom(address);if(!city&&Number.isFinite(lat)&&Number.isFinite(lng)){let c=[...cities].sort((a,b)=>distance(lat,lng,a[1],a[2])-distance(lat,lng,b[1],b[2]))[0];if(distance(lat,lng,c[1],c[2])<80)city=c[0]}if(!name||!city||!Number.isFinite(lat)||!Number.isFinite(lng)||lat<21||lat>27||lng<118||lng>123)continue;let desc=str(r.Description||r.DescriptionDetail||r.Toldescribe||r.description).trim(),id=str(r.AttractionID||r.RestaurantID||r.Id||r.id)||String(i),cat=guessCat(name,desc.slice(0,200));if(type==='places'){let status=str(r.ServiceStatus);if(/停業|歇業|永久關閉|停止營業/.test(status))continue;mapped.push({id:'gov-'+id,name,city,lat,lng,cat,ticket:String(r.IsAccessibleForFree)==='true'?'free':'',area:name+' 周邊',desc:desc.slice(0,110)||(categories[cat].desc),stay:75,source:'交通部觀光署 · 匯入資料',official:safeUrl(str(r.WebsiteURL||r.Website||r.WebsiteUrl)),tags:categories[cat].tags,foods:[{name:name+' 附近在地小吃',query:true},{name:name+' 附近咖啡甜點',query:true}]})}else mapped.push({id:'rest-'+id,hours:str(r.ServiceTimeInfo),name,city,lat,lng,address,desc:desc.slice(0,120),source:'交通部觀光署'})}if(!mapped.length)throw Error('沒有可用且含座標的臺灣資料');if(type==='places'){let keys=new Set(basePlaces.map(p=>p.city+p.name));mapped=mapped.filter(p=>!keys.has(p.city+p.name));placeList=[...basePlaces,...mapped];importCounts.places=mapped.length}else{restaurants=mapped;importCounts.foods=mapped.length}}
async function syncData(){dataState='正在向觀光署取得資料…';render();let b=document.querySelector('[data-action=sync]');if(b){b.disabled=true;b.textContent='同步中…'}let results=await Promise.allSettled([['Attraction-json.zip','places'],['Restaurant-json.zip','foods']].map(async ([file,type])=>{let res=await fetch(DATA_BASE+file,{signal:AbortSignal.timeout(18000)});if(!res.ok)throw Error('HTTP '+res.status);await importData(await res.arrayBuffer(),type);return type}));let ok=results.filter(r=>r.status==='fulfilled').length;dataState=ok===2?'已取得官方最新資料並加入本次推薦。':ok===1?'部分資料已同步。另一資料集未能存取，可手動匯入。':'無法直接取得官方資料（網路或跨域限制）。請下載官方 JSON／ZIP 後手動匯入；精選候選庫仍可使用。';notify(dataState);render()}
document.addEventListener('change',ev=>{
 const k=ev.target.dataset.pref;if(!k)return;
 if(k==='total'){priorTime=null;delete answers.time;}if(ev.target.value==='any')delete prefs[k];else prefs[k]=ev.target.value;if(page==='home'&&k==='total')$('.quicktime').outerHTML=quick().slice(quick().indexOf('<div class="quicktime"'));
 expanded=true;
 const summary=$('.preferences summary span');
 if(summary)summary.textContent=Object.keys(prefs).map(key=>fields[key][1][prefs[key]]).join(' · ')||'選填 · 目的地、預算、同行者與時間';
});
document.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;
if(page==='journal'&&noteDraft&&b.dataset.nav&&($('#noteText')?.value!==noteDraft.text||$('#noteTitle')?.value!==noteDraft.topic||$('#noteMood')?.value!==noteDraft.mood||$('#noteDay')?.value!==noteDraft.date)&&!confirm('日記還沒儲存，確定要離開嗎？'))return;
if(b.dataset.life){lifeAction(b.dataset.life,b.dataset.v);return}
if(['book','choice','bookact','feel'].some(k=>b.dataset[k]!=null)){bookClick(b.dataset);return}
if(b.dataset.action==='indoors'){
 const q=notebook.quest
 if(q?.date===localDay()&&!q.done&&quests[q.id][0]!=='在家'&&!confirm('要將進行中的任務換成在家任務嗎？'))return
 nav('quest')
 if(!q||q.date!==localDay()||q.done||quests[q.id][0]!=='在家')lifeAction('draw','在家')
 return
}
if(b.dataset.action==='tinyWalk'){tinyWalk();return}
if(b.dataset.action==='originEdit'||b.dataset.action==='finishSetup'){
 const setup=$('#outingSetup'),toggle=$('[data-action="originEdit"]')
 if(setupOpen&&!checkOrigin())return
 setupOpen=!setupOpen;setup.hidden=!setupOpen;toggle.setAttribute('aria-expanded',String(setupOpen))
 if(setupOpen){setup.scrollIntoView({block:'start'});$('#city').focus({preventScroll:true})}
 else{toggle.focus({preventScroll:true});window.scrollTo({top:0,behavior:'smooth'})}
 return
}
if(b.dataset.time!==undefined){if(!checkOrigin())return;if(b.dataset.time)prefs.total=b.dataset.time;else delete prefs.total;answers={};render();return}
if(page==='result'&&['copy','download','share'].includes(b.dataset.action)&&!visitPlan(resultPlace)){notify('原提案已過時，已重新查找');setResult(rank(),quizResult);return}
if(b.dataset.action==='updateOrigin'){if(!checkOrigin())return;if(page==='explore'){refreshFeed();render()}else setResult(rank(),quizResult);return}
if(b.dataset.action==='quiz'){step=0;answers={};seen.clear();quizResult=false;nav('quiz');return}
if(b.dataset.answer&&page==='quiz'){pick(b.dataset.answer);return}

if($('#origin')&&origin&&!point()&&!['gps','backHome','prev','inside','revise'].includes(b.dataset.action)){if(b.dataset.nav){origin=''}else if(!checkOrigin())return}
if(b.dataset.nav){nav(b.dataset.nav);return}if(b.dataset.cat){recommend(b.dataset.cat);return}if(b.dataset.filter){category=b.dataset.filter;exploreCount=15;refreshFeed();render();return}if(b.dataset.place){showPlace(placeList.find(p=>p.id===b.dataset.place));return}if(b.dataset.save){toggleSave(b.dataset.save);return}switch(b.dataset.action){
case 'resetPrefs':priorTime=null;prefs={};delete answers.time;expanded=true;if(page==='explore')refreshFeed();if(page==='empty'){nav('home');break}render();break;
case 'applyPrefs':expanded=false;seen.clear();if(page==='explore'){exploreCount=15;refreshFeed();render()}else if((page==='result'||page==='empty')&&quizResult){setResult(rank(),true)}else recommend();break;
case 'walkInstead':{const w=walkOption();if(!w){render();return}transport='walking';expanded=false;setResult([w.p,...rank().filter(p=>p.id!==w.p.id)],quizResult);break}case 'nearer':case 'cheaper':case 'different':alternative(b.dataset.action);break;case 'gps':getGPS();break;case 'direct':recommend();break;
case 'backHome':nav('home');break;
case 'prev':if(step>0){step--;render()}else nav('home');break;
case 'newIdea':ideaIndex++;render();break;
case 'revise':if(journey)bookClick({bookact:'back'});else revisit();break;
case 'inside':case 'goOut':
 if(journey){if(b.dataset.action==='inside'){bookClick({bookact:'homeTask'});break}answers=storyAnswers();bookView('character');break}
 answers={mood:answers.mood,energy:answers.energy,intent:b.dataset.action==='inside'?'home':'out'}
 step=3;nav('quiz');break;
case 'reroll':if($('#origin')&&$('.adjust summary')?.textContent.indexOf(pointLabel())!==0){setResult(rank(),quizResult);return}recommendation=rank().filter(p=>p.id!==resultPlace.id);if(!recommendation.length&&!visitPlan(resultPlace))return noMatch();if(!recommendation.length){notify('符合條件的只有這一個地點，可調整出遊偏好');return}recIndex=0;resultPlace=recommendation[recIndex];seen.add(resultPlace.id);render();window.scrollTo({top:0,behavior:'smooth'});break;case 'copy':copyText();break;case 'share':if(navigator.share){try{await navigator.share({title:'出走一下｜出遊提案',text:planText()})}catch(err){if(err.name!=='AbortError')copyText()}}else copyText();break;case 'download':downloadCard();break;case 'shuffle':for(let i=exploreOrder.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[exploreOrder[i],exploreOrder[j]]=[exploreOrder[j],exploreOrder[i]]}render();break;case 'loadMore':exploreCount+=15;render();break;case 'sync':syncData();break}});
if(roomFromLink())page='duet';
render();
