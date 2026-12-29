const points=[['淡江大學','新北市',25.17619,121.45042],['淡江大學淡水校區','新北市',25.17619,121.45042],['臺北車站','臺北市',25.0478,121.517],['板橋車站','新北市',25.014,121.464],['捷運淡水站','新北市',25.1678,121.445],...basePlaces.map(p=>[p.name,p.city,p.lat,p.lng]),...landmarks];
const normal=s=>s.replaceAll('台','臺').replace(/\s/g,'');
const lookup=new Map();
for(const row of points){
 const [name,city]=row;
 for(const label of [city+name,name]){
 const key=normal(label);
 if(!lookup.has(key))lookup.set(key,row);
 else if(lookup.get(key)?.[1]!==city)lookup.set(key,null)
 }
}
function point(){return lookup.get(normal(origin))}
function pointLabel(){return gps?'目前定位':point()?point()[1]+' '+point()[0]:userCity+'中心'}
function readOrigin(input){
 origin=input.value.trim();gps=null;seen.clear();
 let found=point();
 if(found){userCity=found[1];$('#city').value=userCity}
 let list=$('#suggestions'),note=$('#originStatus');
 list.innerHTML=origin?[...new Set(points.filter(r=>normal(r[1]+r[0]).includes(normal(origin))).slice(0,15).map(r=>r[1]+r[0]))].map(s=>'<option value="'+A(s)+'"></option>').join(''):'';
 note.textContent=origin&&!found?'尚未辨識，請選清單中的地標或使用定位':'估算起點 · '+pointLabel();
 if(page==='home')$('#fromHint').textContent=pointLabel()+' · '+modes[transport]
 $('.gps').textContent='使用定位'
}
function checkOrigin(){if(origin&&!point()){notify('請選擇清單內的地標、清空欄位或使用定位');const details=$('#origin')?.closest?.('details');if(details)details.open=true;$('#origin')?.focus?.();return false}return true}
function timeNow(){const d=new Date(Date.now()+28800000);return d.getUTCHours()*60+d.getUTCMinutes()}
function when(m){return ['今天','明天','後天'][Math.floor(m/1440)]||'第 '+(Math.floor(m/1440)+1)+' 天'}
function compactFields(){return '<details class="adjust"><summary>'+E(pointLabel())+' · '+E(modes[transport])+'　調整條件</summary>'+cityField()+'<button class="btn subtle small" style="margin:0 12px 12px" data-action="updateOrigin">更新推薦</button></details>'}
basePlaces[16].foods=[{name:'高記生炒魷魚',address:'新北市板橋區宮口街28號',type:'黃石市場小吃'},basePlaces[16].foods[1]];
basePlaces[9].foods=[{name:'老店淡水魚丸阿給',address:'新北市淡水區中正路',type:'老街小吃'},basePlaces[9].foods[1]];
basePlaces[16].official='https://www.linfamily.ntpc.gov.tw/xmdoc/cont?xsmsid=0G245356561322447606';
for(let i of [0,9,14])basePlaces[i].cat='water';
categories.water={name:'河岸散步',desc:'沿著水岸走走，看看夕陽',tags:['relax','outdoor','solo']};
examples.water=14;examples.sea=19;
categories.sea.name='港灣夕陽';categories.sea.desc='到港邊看天色慢慢變化';
providers[1]={name:'野柳、九份、十分一日遊',type:'易遊網 · 台北出發',desc:'從台北出發，沿北海岸到山城老街。集合地點、日期與餘位請查看業者頁面。',url:'https://activity.eztravel.com.tw/detail/TKAI000012964',cat:'culture'};
function compareTrip(p){
 const find=(domain,words,label)=>link('https://www.google.com/search?q='+encodeURIComponent('site:'+domain+' '+words),label,'btn secondary small');
 const where=p.city+' '+p.name, tour=p.name+' 一日遊';
 return `<details class="compare"><summary>想再比較？查景點與跟團行程</summary>
 <p>用 Google 分別搜尋「${E(p.name)}」，結果會在新分頁開啟。</p>
 <div><strong>景點介紹與交通</strong>${find('taiwan.net.tw',where,'交通部觀光署')}${find('travelking.com.tw',where,'旅遊王')}</div>
 <div><strong>一日遊與團費</strong>${find('liontravel.com',tour,'雄獅旅遊')}${find('eztravel.com.tw',tour,'易遊網')}</div>
 <p>找不到這個景點的團？${find('liontravel.com OR site:eztravel.com.tw',p.city+' 一日遊','改查'+p.city+'一日遊')}</p></details>`
}
nearbyRows.forEach(([name,city,lat,lng,address,desc,photo],i)=>{
 const cat=/河濱|水岸/.test(name)?'water':/公園/.test(name)?'nature':/夜市|聚落/.test(name)?'culture':'city'
 basePlaces.push({name:name==='南投戲院'?'南投戲院周邊街區':name,mapName:name,city,lat,lng,address,photo,desc,cat,tags:categories[cat].tags,id:'walk'+i,area:name+'周邊',source:'交通部觀光署 · 2026/12/21 景點與實景照片',stay:45,ticket:'free',foods:['小吃','咖啡店'].map(s=>({name:name+'附近'+s,query:true}))})
})
const windows={
 seed4:[600,1080,1],seed7:[960,1440],seed13:[480,1020],seed16:[540,1020],seed17:[480,1080],seed28:[540,1020,1],seed39:[540,1020,1],seed50:[600,1080],seed53:[480,1080],seed57:[420,1020],seed65:[540,1020,1],seed69:[570,1050],walk11:[1020,1410]
}
function period(p,day){
 const id=p.id,n=p.name,w=day.getUTCDay(),i=+id.slice(4)
 if(id==='seed16'&&w===1&&day.getUTCDate()<=7||n==='斗六觀光夜市'&&![0,2,6].includes(w))return null
 if(windows[id])return windows[id][2]===w?null:windows[id]
 if(id.startsWith('seed')){
  if([29,59,101].includes(i)||w===1&&[6,37,43,52,66,72].includes(i)||w===3&&[35,73].includes(i))return null
  if([0,9,14,44,58,71,76,81,82,92].includes(i))return [600,1290]
  if([2,26,47,63,95].includes(i))return [540,1200]
  if([1,3,10,33,46,70,78,80].includes(i))return [600,1110]
  if(i===52)return [810,960]
 }
 if(n.includes('夜市'))return [1050,1350]
 if(n==='淡水金色水岸')return [420,1290]
 if(/商圈|戲院周邊/.test(n))return [660,1290]
 if(/公園/.test(n)&&id.startsWith('walk'))return [480,1110]
 if(['coast','nature','sea','water'].includes(p.cat))return [510,990]
 return [600,990]
}
function limitMinutes(){
 return Math.min(+prefs.total||Infinity,+answers.time||Infinity,answers.energy==='empty'?60:answers.energy==='low'?90:Infinity)
}
function cost(p,t){
 const fare=transport==='walking'?0:transport==='driving'?100+Math.ceil(km(p)/2)*20:Math.max(50,Math.ceil(t/10)*30)
 const ticket=ticketType(p)==='free'?0:ticketType(p)==='paid'?350:450
 const snack=/夜市/.test(p.name)?180:0
 return {fare,ticket,base:fare+ticket+snack,extra:snack?0:150}
}
function visitPlan(p,now=timeNow()){
 const date=new Date(Date.now()+28800000),range=period(p,date),t=eta(p),limit=limitMinutes()
 if(!range||!eligible(p)||!matchPrefs(p)||t>(+prefs.ride||60))return null
 if(answers.energy){
  const f=traits(p)
  if(answers.company==='solo'&&f.bustle)return null
  if(gentle()&&(f.climb||t>(answers.energy==='empty'?15:20)))return null
 }
 const [open,close]=range,start=Math.max(now+5,open-t),arr=start+t
 if(start-now>30)return null
 const end=Math.min(now+limit,transport==='transit'?1410:1439),money=cost(p,t),cap=+prefs.budget||Infinity
 if(money.base>cap||prefs.budget&&!ticketType(p))return null
 const slack=Math.min(close-arr,end-arr-t-5)
 const minStay=/森林遊樂|自然教育|博物|動物園|步道/.test(p.name)?45:20
 if(slack<minStay)return null
 const stay=Math.min(p.stay,Math.floor(slack/5)*5,gentle()?(answers.energy==="empty"?20:30):limit<=120?40:90)
 if(stay<minStay)return null
 const meal=!gentle()&&end-arr-stay-t-5>=30&&money.extra&&money.base+money.extra<=cap?30:0
 const back=arr+stay+meal+5+t
 return {now,start,arr,t,stay,meal,back,close,price:money.base+(meal?money.extra:0),money}
}
function departure(p){let a=visitPlan(p);return a?'今天 '+fmtClock(a.start)+' 出發':'目前不適合出發'}
function duration(p){let a=visitPlan(p);return a?a.back-a.now:Infinity}
function mealStatus(f,at){
 if(!f.hours)return 0
 const day='日一二三四五六'[new Date(Date.now()+28800000).getUTCDay()]
 let s=f.hours.replaceAll('：',':')
 if(s.includes('星期')){
  s=s.split('星期'+day)[1]?.split('星期')[0]||''
  if(/休息|公休|休業/.test(s))return -1
 }else if(!/^\s*\d{1,2}:\d\d\s*[-–~～]\s*\d{1,2}:\d\d\s*$/.test(s))return 0
 const slots=[...s.matchAll(/(\d{1,2}):(\d\d)\s*[-–~～]\s*(\d{1,2}):(\d\d)/g)]
 return !slots.length?0:slots.some(([,a,b,c,d])=>{let lo=a*60+ +b,hi=c*60+ +d;return lo<=at&&at+30<=(hi<lo?hi+1440:hi)})?1:-1
}
function quick(){
 return `<div class="quick"><button data-action="originEdit" class="textlink" id="fromHint">${E(pointLabel())} · ${modes[transport]}</button><button class="textlink" data-action="gps">使用定位</button></div>
 <div class="quicktime" aria-label="從現在到回來">${[['','不限時間'],['60','1 小時'],['120','2 小時'],['240','4 小時'],...(prefs.total==='480'?[['480','8 小時']]:[])].map(([n,label])=>`<button data-time="${n}" aria-pressed="${(prefs.total||'')===n}">${label}</button>`).join('')}</div>`
}
// 交通提示以景點為索引，僅描述可選路徑，不假設使用者的起站或班次。
const arrivalTips={
 西門町商圈:'可搭捷運板南線（藍線）或松山新店線（綠線）到西門站，從 6 號出口走進西門町步行區。',
 大稻埕碼頭:'搭捷運綠線到北門站，沿塔城街往北走，再沿民生西路往河岸走，從水門進入碼頭。',
 華山1914文化創意產業園區:'搭捷運板南線或中和新蘆線到忠孝新生站，從 1 號出口步行約 3 分鐘到園區。',
 大安森林公園:'搭捷運淡水信義線（紅線）到大安森林公園站，依公園指標出站。',
 松山文創園區:'搭捷運板南線到國父紀念館站，沿光復南路往北走，依園區指標轉入。',
 北投溫泉博物館:'搭捷運紅線到北投站，換新北投支線到新北投站，沿北投公園步行到博物館。',
 象山步道:'搭捷運紅線到象山站，從 2 號出口沿象山公園往靈雲宮登山口走。',
 國立故宮博物院:'搭捷運紅線到士林站，從 1 號出口往中正路，轉搭紅30公車到故宮博物院。',
 士林夜市:'搭捷運紅線到劍潭站，從 1 號出口過馬路往大東路夜市入口走。',
 陽明山花鐘:'可從捷運劍潭站轉紅5公車到陽明山總站，再依花鐘指標步行上坡。',
 淡水老街:'搭捷運紅線往淡水，在淡水站下車，沿河岸步行到老街。',
 九份老街:'可搭臺鐵到瑞芳站，步行到區民廣場旁的公車站，轉往九份的公車，在九份老街站下車。',
 鶯歌陶瓷博物館:'搭臺鐵到鶯歌站，依文化路及陶瓷博物館指標步行。',
 三峽老街:'從捷運永寧站轉往三峽的公車，查詢三峽老街附近下車站，再步行到民權街。',
 野柳地質公園:'可從臺北轉運站搭往金山、經野柳的客運，在野柳站下車後沿漁港往公園走。',
 碧潭風景區:'搭捷運綠線到新店站，出站後往碧潭吊橋方向步行。',
 十分老街:'搭臺鐵到瑞芳站，轉平溪線至十分站。若遇停駛，請先查臺鐵接駁公告。',
 林本源園邸:'搭捷運板南線到府中站，沿府中路往林家花園方向步行。',
 和平島地質公園:'可從基隆車站轉 101 公車往和平島，在和平島公園附近下車後步行。',
 基隆廟口夜市:'搭臺鐵到基隆站，沿港邊往仁三路奠濟宮方向走。',
 正濱漁港:'從基隆車站轉往和平島的市公車，在正濱漁港附近下車，步行至彩色屋對岸。',
 內灣老街:'可搭臺鐵到竹中站，換內灣線至內灣站，出站步行進老街。',
 礁溪溫泉公園:'搭客運到礁溪轉運站，出站步行到旁邊的溫泉公園。',
 蘭陽博物館:'可搭臺鐵到頭城站，再轉往烏石港的公車至蘭陽博物館站。',
 羅東林業文化園區:'搭臺鐵到羅東站，從前站沿站前北路步行到園區。',
 外澳沙灘:'搭臺鐵區間車到外澳站，經行人穿越道往海邊走。',
 宮原眼科:'搭臺鐵到臺中站，從前站沿中山路往綠川步行。',
 彰化扇形車庫:'搭臺鐵到彰化站，從前站往三民路走，經民生地下道旁入口前往車庫。',
 日月潭向山遊客中心:'從臺中搭客運到日月潭水社，轉搭有停向山遊客中心的環湖公車。',
 溪頭自然教育園區:'可在高鐵臺中站搭台灣好行溪頭線，到溪頭站後步行至園區入口，先確認回程末班車。',
 嘉義市立美術館:'搭臺鐵到嘉義站，從前站沿中山路往廣寧街走。',
 故宮南院:'可搭高鐵到嘉義站，再轉往故宮南院的公車，依園區指標步行至展館。',
 奮起湖老街:'可從嘉義搭往奮起湖的客運，在奮起湖站下車。先確認班次有繞駛奮起湖。',
 奇美博物館:'搭臺鐵區間車到保安站，再依博物館指標步行至園區。',
 駁二藝術特區:'可搭高雄輕軌到駁二大義站或駁二蓬萊站，依想逛的倉庫區下車。',
 西子灣:'搭高雄捷運橘線到哈瑪星站，再查往中山大學西子灣方向的公車。',
 蓮池潭:'可搭臺鐵到左營（舊城）站，步行前往蓮池潭南側。',
 旗津老街:'搭高雄捷運橘線到哈瑪星站，步行至鼓山輪渡站，搭渡輪到旗津，出站即是老街。',
 衛武營國家藝術文化中心:'搭高雄捷運橘線到衛武營站，由 6 號出口往藝術中心走。',
 美麗島站光之穹頂:'搭高雄捷運紅線或橘線到美麗島站，前往地下 1 樓大廳。',
 國立海洋生物博物館:'可搭客運到車城或恆春，再轉搭有停海生館的墾丁街車。',
 寧夏觀光夜市:'搭捷運紅線或綠線到中山站，沿南京西路往西走到寧夏路。',
 永和樂華夜市:'搭捷運中和新蘆線到頂溪站，沿永和路往南走到夜市入口。',
 板橋湳雅觀光夜市:'搭捷運板南線到府中站，沿南雅南路往夜市入口走。',
 淡水金色水岸:'搭捷運紅線到淡水站，出站往河邊走，沿水岸步道散步。',
 新堀江商圈:'搭高雄捷運紅線到中央公園站，出站往五福二路與玉竹街方向走。'
}
// 無法確定下車站的地方只列轉乘查詢起點。
const transferHubs=[
 ['臺鐵基隆站','中正公園'],['桃園客運大溪總站','大溪老街'],['臺鐵中壢站','石門水庫 中壢觀光夜市'],['臺鐵桃園站','虎頭山公園 桃園市立圖書館總館 桃園火車站前商圈'],
 ['臺鐵新竹站','新竹城隍廟 南寮漁港 新竹市立動物園 新竹州廳'],['臺鐵竹東站','北埔老街 峨眉湖'],['高鐵新竹站','新瓦屋客家文化保存區 竹北光明商圈'],
 ['臺鐵宜蘭站','宜蘭設治紀念館 東門夜市 宜蘭河濱公園'],['臺鐵羅東站','羅東觀光夜市'],['臺鐵三義站','三義木雕博物館 勝興車站'],['臺鐵竹南站','南庄老街'],['臺鐵苗栗站','明德水庫 貓裏喵親子公園'],
 ['臺鐵臺中站','國立臺灣美術館 草悟道 審計新村 逢甲夜市 東海大學路思義教堂 一中商圈'],['臺鐵清水站','高美濕地'],['臺鐵彰化站','鹿港老街 八卦山大佛風景區 彰化大埔商圈'],['臺鐵員林站','田尾公路花園'],['臺鐵二水站','集集車站'],['埔里轉運站','埔里酒廠'],['南投客運南投站','南投戲院'],
 ['臺鐵斗六站','斗六太平老街 古坑綠色隧道 斗六觀光夜市'],['高鐵雲林站','虎尾糖廠 北港朝天宮'],['臺鐵嘉義站','檜意森活村 嘉義公園 文化路夜市'],['高鐵嘉義站','東石漁人碼頭 板陶窯交趾剪黏工藝園區 朴子藝術公園'],
 ['臺鐵臺南站','安平老街 神農街 臺南市美術館二館 赤崁樓 漁光島'],['臺鐵屏東站','屏東勝利星村 屏東夜市'],['東港轉運站','東港華僑市場 大鵬灣國家風景區'],['恆春轉運站','恆春古城'],
 ['臺鐵花蓮站','七星潭 花蓮文化創意產業園區 東大門夜市 鯉魚潭風景區'],['臺鐵臺東站','臺東森林公園 鐵花村音樂聚落周邊 加路蘭遊憩區'],['臺鐵池上站','池上伯朗大道'],
 ['馬公總站','中央老街 觀音亭親水遊憩區 山水沙灘'],['金城車站','莒光樓 翟山坑道 後浦小鎮商圈'],['山外車站','山后民俗文化村'],['南竿介壽公車總站','北海坑道 津沙聚落 馬港天后宮 牛角聚落']
]
const hubsByName=new Map(transferHubs.flatMap(([hub,names])=>names.split(' ').map(name=>[name,hub])))
function transitAdvice(p){
 const name=p.mapName||p.name, hub=hubsByName.get(name)
 if(name==='西門町商圈'&&!gps){
  const start=point()?.[0]
  if(start==='臺北車站'||(!start&&userCity==='臺北市')){
   return (start?'從臺北車站':'以臺北車站出發為例，')+'搭捷運板南線（藍線）往頂埔或亞東醫院方向，搭 1 站到西門站，從 6 號出口走進西門町步行區。'
  }
  if(start==='板橋車站')return '從板橋站搭捷運板南線（藍線）往南港展覽館方向，到西門站從 6 號出口走進步行區。'
 }
 return arrivalTips[name]||(hub?'可從'+hub+'轉乘，先查到'+name+'的公車或步行路線，出發前也看看回程班次。':'請在地圖選擇適合的班次，確認上車站、行車方向與下車後的步行路線。')
}
function transitReturn(p){
 if((p.mapName||p.name)==='西門町商圈'&&!gps&&point()?.[0]==='臺北車站')
  return '從西門站搭板南線往南港展覽館方向，搭 1 站回臺北車站。'
 return '若已離開景點，請在地圖將起點改成「你的位置」，再確認回程班次。'
}
function transitLinks(p,back){
 const destination=(p.mapName||p.name)+' '+p.city
 const hub=hubsByName.get(p.mapName||p.name)
 const center=!gps&&!point()
 const url=back?direction(p,destination,getPos().join(','),'transit'):direction(p)
 const label=(back?'回程':'去程')+'班次與轉乘 ↗'
 const extra=!back&&hub?link(direction(p,hub+' 台灣'),'從'+hub+'查路線 ↗','rideLink'):''
 const here=!back&&center?link('https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(destination),'從目前位置查 ↗','rideLink'):''
 return '<div class="rideLinks">'+link(url,label,'rideLink')+here+extra+'</div>'
}

function timeline(p){
 const a=visitPlan(p);if(!a)return ''
 const {start,arr,stay,t,meal,back}=a
 const rows=[[start,'從'+pointLabel()+'出發',modes[transport]+'約 '+minutes(t)],[arr,p.name,'停留 '+minutes(stay)]]
 if(meal)rows.push([arr+stay,'附近吃點東西','預留 30 分鐘，含步行。下方店家選一間即可'])
 rows.push([back-t-5,'回程','含 5 分鐘緩衝及約 '+minutes(t)+' 交通'],[back,'預計回到起點','從現在起共 '+minutes(back-a.now)])
 const rail=transport==='transit'
 if(rail){
  rows[0][2]='單程估計 '+minutes(t)+'。'+transitAdvice(p)
  rows[rows.length-2][2]+='。'+transitReturn(p)
 }
 return rows.map(([m,title,desc],i)=>`<li><span class="time">${fmtClock(m)}</span><div><strong>${E(title)}</strong><p>${E(desc)}</p>${rail&&(i===0||i===rows.length-2)?transitLinks(p,i!==0):''}</div></li>`).join('')
}
function alternative(key){
 const old=resultPlace,a=visitPlan(old)
 let list=rank().filter(p=>p.id!==old.id)
 if(a&&key==='cheaper')list=list.filter(p=>visitPlan(p).price<a.price)
 if(a&&key==='nearer')list=list.filter(p=>eta(p)<=a.t&&km(p)<km(old))
 if(key==='different')list=list.filter(p=>p.cat!==old.cat)
 if(!list.length){notify('找不到更符合這個要求的地方，先保留原提案');return}
 setResult(list,quizResult)
}
function result(){
 const p=resultPlace;if(!p)return emptyPage()
 const a=visitPlan(p);if(!a)return emptyPage()
 const food=getFood(p),costs=a.money
 const label=windows[p.id]?'參考開放時間':'建議造訪時段'
 const when=period(p,new Date(Date.now()+28800000)).slice(0,2).map(fmtClock).join('–')
 return `<div class="resulthead"><div><div class="eyebrow">你的出遊提案</div><h1>${answers.energy?(gentle()?'今天，近一點就好':'這裡，想去看看嗎？'):'就去這裡吧！'}</h1></div><button class="btn secondary" data-action="reroll">換一個地方</button></div>
 <article class="resulthero nowcard">${realPhoto(p,false,'',true)}
 <div class="result-details"><div class="tags"><span class="tag">${E(p.city)}</span><span class="tag light">${categories[p.cat].name}</span>${feelingTag(p)}<span class="tag light">${a.start-a.now} 分鐘後出發</span></div>
 <h2>${E(p.name)}</h2>${moodReason(p,a)}<p class="reason">${E(p.desc)}</p>
 <div class="metrics">${[['今天出發',fmtClock(a.start)],['預計回到起點',fmtClock(a.back)],['每人預留',a.price?'$'+a.price:'$0']].map(([k,v])=>`<div class="metric"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>
 <div class="routeNote">從 ${E(pointLabel())} · ${modes[transport]}約 ${a.t} 分鐘 · 直線 ${km(p).toFixed(1)} km</div>
 <div class="row-actions">${link(direction(p),transport==='transit'?'Google Maps 查大眾運輸':'開啟 Google Maps 導航','btn primary')}<button class="btn secondary" data-save="${A(p.id)}">${favorites.includes(p.id)?'♥ 已收藏':'♡ 收藏'}</button></div>
 <div class="retry"><span>想換個地方？</span><button data-action="nearer">近一點</button><button data-action="cheaper">省一點</button><button data-action="different">換個氛圍</button></div>
 <div class="routeNote">${label} ${when} · ${link(pmap(p),'查營業狀態與評價')}</div>
 <div class="help">依距離與常態時段估算，未查即時班次、臨時公休或天候。${transport==='transit'?'請確認末班車。':''}</div>
 </div></article>
 <div class="careSwitch">${activityButton()}</div>${moodActions()}${compactFields()}
 <div class="two-col"><section class="panel"><h2>今天的小行程</h2>${transport==='transit'?`<p class="rideInfo">${!gps&&!point()?'去回程以市中心為起點與終點。':''}搭法與時間供參考。請在 Google 地圖選擇出發時間，確認班次、轉乘與末班車。</p>`:''}<ul class="timeline">${timeline(p)}</ul>
 <p class="routeNote">每人預留 NT$ ${a.price} · 來回交通 ${costs.fare}、門票 ${costs.ticket}、吃喝 ${a.price-costs.fare-costs.ticket} 元</p>
 <p class="aside-note">費用為規劃用估算，未含購物或額外消費。實際票價請查官方資訊。</p></section>
 <section class="panel"><h2>${a.meal?'順路吃點什麼':'附近還有什麼？'}</h2><p class="sub">${E(p.area)} · ${a.meal?'兩個選項，挑一間就好':'未另排用餐時間'}</p>
 ${food.map((f,i)=>foodRow(f,i,p)).join('')}
 <div class="buttonrow">${link(gmaps(p.area+' '+p.city),'查看商圈','btn secondary small')}${link(gmaps(p.name+' '+p.city+' 附近營業中餐廳'),'找附近餐廳','btn secondary small')}</div></section></div>
 ${compareTrip(p)}<div class="statusline"><div>${E(p.source)} · ${link(p.official||'https://www.taiwan.net.tw/m1.aspx?sNo=0001016','旅遊資訊')}</div><button class="textlink" data-action="share">分享行程</button></div>
 <div class="buttonrow" style="justify-content:center;margin:20px 0"><button class="btn secondary" data-action="copy">複製行程文字</button><button class="btn secondary" data-action="download">下載行程圖卡</button><button class="btn primary" data-action="reroll">再給我一個提案</button></div>`
}
function walkOption(){
 if(transport!=='transit'||prefs.pace==='easy'||prefs.group==='elder')return null
 const prev=transport
 try{
  transport='walking'
  const p=rank().find(p=>eta(p)<=20)
  return p?{p,plan:visitPlan(p)}:null
 }finally{transport=prev}
}
function emptyPage(){
 const walk=gentle()?null:walkOption()
 if(walk)return `${moodActions()}<div class="pagetitle"><div class="eyebrow">附近還有一個選擇</div><h1>改用步行，去${E(walk.p.name)}？</h1><p>大眾運輸沒有符合條件的行程。從${E(pointLabel())}步行約 ${walk.plan.t} 分鐘，預計 ${fmtClock(walk.plan.back)} 回來。</p></div>
 <article class="resulthero nowcard">${realPhoto(walk.p,false,'',true)}<div class="result-details"><div class="tags"><span class="tag">步行備案</span><span class="tag light">每人預留 $${walk.plan.price}</span></div><h2>${E(walk.p.name)}</h2><p class="reason">${E(walk.p.desc)}</p><button class="btn primary" data-action="walkInstead">改用步行，查看行程</button>${link(pmap(walk.p),'查看營業狀態與評價')}<p class="help">時間與費用為估算，請先確認實際步行路線。</p></div></article>${cityField()}`

 return `${moodActions()}<div class="pagetitle"><h1>現在沒有符合條件的地方，換個方式吧。</h1><p>依目前條件，找不到能在 30 分鐘內出發、今天回到起點的方案。${answers.energy?"不必勉強跑遠，可以改選留在原地的小事。":"想換換心情，也可以先在家看一會兒風景。"}</p></div>
 ${answers.energy?`<div class="careTask"><strong>先給自己兩分鐘</strong><p>${smallIdeas[['flat','bright'].includes(answers.mood)?'play':'sense'][0][1]}</p><button class="textlink" data-action="inside">挑一件別的小事</button></div>`:`<div class="careTask"><strong>先給自己幾分鐘</strong><div class="bookBtns"><button class="btn primary" data-nav="vista">看一會兒風景</button><button class="btn secondary" data-action="indoors">抽個在家任務</button></div></div>`}
 <div class="buttonrow" style="margin:16px 0">${link(gmaps((gps?gps.join(','):point()?.[0]||userCity)+' 附近 營業中 美食'),'查附近營業中的店','btn primary')}<button class="btn secondary" data-nav="explore">隨意探索</button></div>${cityField()}`
}
