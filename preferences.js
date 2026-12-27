let prefs={}, expanded=false;
const fields={
 style:['出遊風格',{any:'沒想法，幫我決定',green:'放空吸收芬多精',photo:'拍照打卡',eat:'美食探險',cafe:'咖啡與文青散步',waves:'看海踏浪'}],
 region:['目的地',{any:'全台不限，優先附近',local:'只看出發縣市',...Object.fromEntries([...new Set(cities.map(c=>c[3])),...cities.map(c=>c[0])].map(v=>[v,v]))}],
 ticket:['景點門票',{any:'免費或購票皆可',free:'只看免門票景點',paid:'只看購票景點'}],
 group:['跟誰一起去',{any:'不限',solo:'一個人',pair:'兩人約會',friends:'朋友同行',family:'親子出遊',elder:'和長輩一起'}],
 budget:['每人預算上限（估算）',{any:'不限預算',500:'500 元以內',1000:'1,000 元以內',1500:'1,500 元以內'}],
 venue:['天氣與場地',{any:'室內外都可以',inside:'下雨或怕曬，室內優先',outside:'想曬太陽，戶外優先'}],
 pace:['活動量',{any:'都可以',easy:'少走路，輕鬆坐',walk:'輕鬆散步',active:'健走爬山'}],
 ride:['單程交通上限',{any:'預設 1 小時內',15:'15 分鐘',30:'30 分鐘',60:'1 小時',90:'1.5 小時',120:'2 小時'}],
 total:['行程總時間（含來回）',{any:'不限時間',60:'1 小時內',120:'短程，2 小時內',240:'半日，4 小時內',480:'一日，8 小時內'}]
};
function preferences(){
 let summary=Object.entries(fields).filter(([k])=>prefs[k]).map(([k,f])=>f[1][prefs[k]]).join(' · ');
 return `<details class="preferences" ${expanded?'open':''}><summary><b>出遊偏好</b><span>${summary||'選填 · 目的地、預算、同行者與時間'}</span></summary><div class="prefgrid">${Object.entries(fields).map(([k,[label,items]])=>`<label>${label}<select data-pref="${k}">${['any',...Object.keys(items).filter(v=>v!=='any')].map(v=>`<option value="${v}" ${(prefs[k]||'any')===v?'selected':''}>${items[v]}</option>`).join('')}</select></label>`).join('')}</div><p class="help">時間從現在算到回到起點。預算依交通、門票及餐飲預留額篩選，實際費用以現場為準。</p><div class="row-actions"><button class="textlink" data-action="resetPrefs">清除偏好</button><button class="btn primary" data-action="applyPrefs">${page==='explore'?'套用到探索':'依偏好推薦'}</button></div></details>`
}
const paidIds=[6,11,13,16,17,28,35,37,39,57,65,66,69,73,74,86];
const freeIds=[0,2,4,5,7,8,9,10,12,14,15,18,19,20,21,23,24,25,26,27,30,31,32,34,36,38,40,41,43,44,45,46,48,50,51,52,53,54,55,58,60,61,62,63,64,67,68,70,71,75,77,78,79,81,82,83,85,87,89,91,93,94,95,96,97,98,99,100,102,103];
function ticketType(p){let i=Number(p.id.slice(4));return p.id.startsWith('seed')?(paidIds.includes(i)?'paid':freeIds.includes(i)?'free':''):p.ticket||''}
function matchPrefs(p){
 const {region,ticket,ride,total}=prefs;
 return (!region||region===p.city||region===cities.find(c=>c[0]===p.city)?.[3]||(region==='local'&&p.city===userCity))&&(!ticket||ticket===ticketType(p))&&(!ride||eta(p)<=+ride)
}
function preferenceScore(p){
 let {style,group,venue,pace,budget}=prefs,c=p.cat,n=p.name;
 let score=0;
 if(({green:['nature'],photo:['sea','coast','city','culture'],eat:['culture'],cafe:['art','city'],waves:['coast','sea']})[style]?.includes(c))score+=42;
 let indoor=/館|展覽|坑道/.test(n),hike=/步道|森林遊樂|山公園|自然教育/.test(n);
 if(venue==='inside'&&indoor||venue==='outside'&&!indoor)score+=35;
 if(group==='solo'&&p.tags.includes('solo')||group==='pair'&&['sea','art'].includes(c)||group==='friends'&&p.tags.includes('social')||group==='family'&&/公園|動物|博物/.test(n)||group==='elder'&&indoor)score+=19;
 if(pace==='easy'&&indoor||pace==='walk'&&/老街|公園|園道/.test(n)||pace==='active'&&(hike||c==='nature'))score+=24;
 if(hike&&pace==='active')score+=20;
 if(hike&&(pace==='easy'||group==='elder'))score-=38;
 if(budget==='500')score+=(ticketType(p)==='free'?22:-6)-Math.min(50,km(p)*2);
 if(budget==='1000')score+=Math.max(0,15-km(p)*0.5);
 if(budget==='1500'&&ticketType(p)==='paid')score+=10;
 return score
}
function noMatch(){expanded=true;page='empty';render();window.scrollTo({top:0,behavior:'smooth'})}
