const examples={nature:57,sea:0,culture:10,art:43,city:44,coast:17}
function realPhoto(p,caption=false,saveButton='',eager=false){
 const record=credits[p.id], index=p.id.slice(4)
 const src=(p.photo&&(![9,17,18].includes(+index)?p.id+".jpg":p.photo))|| (record?(['69','79'].includes(index)?record[0]:index+'.webp'):'')
 const fallback=caption?E(p.name):link(pmap(p),'在 Google 地圖看實景','btn secondary small')
 return `<div class="photo realphoto"><div class="missing">${fallback}</div>${src?`<img src="${A(src)}" alt="${A(p.name)}" loading="${eager?'eager':'lazy'}" decoding="async" referrerpolicy="no-referrer">`:''}${caption&&src?`<span class="placeCaption">${E(p.city)} · ${E(p.name)}</span>`:''}${saveButton}</div>`
}
document.addEventListener('error',ev=>{if(ev.target.matches?.('.realphoto img')){
 const file=ev.target.getAttribute('src')
 if(/^(?:walk[0-9]+[.]jpg|[0-9]+[.]webp)$/.test(file)){
  ev.target.setAttribute('src','photos/'+file)
  return
 }
 ev.target.parentElement.querySelector('.placeCaption')?.remove();ev.target.remove()}},true)
function photoSources(){
 return `<details class="panel attribution"><summary>景點實拍照片與授權來源</summary><p>交通部觀光署「景點－觀光資訊資料庫」2026 年 12 月 21 日版，依${link('https://data.gov.tw/licenses','政府資料開放授權條款第 1 版')}使用。其他照片來自 Wikimedia Commons，依各原作授權提供。本站將照片縮放、轉檔並依畫面比例裁切，沿用原授權。</p>${basePlaces.map(p=>{const [url,by,lic,terms]=credits[p.id]||[p.photo,'交通部觀光署'];return `<div>${link(url,p.name)} · ${E(by)} · ${lic?link(terms,lic):'交通部觀光署觀光資訊資料庫'}</div>`}).join('')}</details>`
}
