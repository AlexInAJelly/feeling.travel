'use strict'
// Keep photos and posts separate from the localStorage diary and companion data.
function memoryCards(){
 return [
  ['photo','照片打卡','把今天走過的地方，收進相簿。','<path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>'],
  ['blog','我的網誌','試寫一篇，慢慢整理出走的故事。','<path d="M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M17 3a2.8 2.8 0 0 1 4 4L12 16l-5 1 1-5Z"/>']
 ].map(([kind,name,desc,icon])=>`<button data-memory="${kind}"><span class="tileArt memoryIcon"><svg viewBox="0 0 24 24" width="46%" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icon}</svg></span><span><strong>${name} ›</strong><small>${desc}</small></span></button>`).join('')
}

;(()=>{
 const store='entries'
 function connect(){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('feeling.travel.memories.v1',1)
   req.onupgradeneeded=()=>req.result.createObjectStore(store,{keyPath:'id',autoIncrement:true}).createIndex('kind','kind')
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>resolve(req.result)
  })
 }
 async function access(op,value){
  const db=await connect()
  try{
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction(store,op==='list'?'readonly':'readwrite')
    const table=tx.objectStore(store)
    const req=op==='list'?table.index('kind').getAll(value):table[op](value)
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error)
   })
  }finally{db.close()}
 }
 async function resize(file){
  if(file.size>20*1024*1024)throw Error('size')
  if(!/^image\/(jpeg|png|webp)$/i.test(file.type))throw Error('format')
  const img=new Image(),url=URL.createObjectURL(file)
  try{
   img.src=url
   await img.decode()
   const ratio=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight))
   const c=document.createElement('canvas')
   c.width=Math.max(1,Math.round(img.naturalWidth*ratio))
   c.height=Math.max(1,Math.round(img.naturalHeight*ratio))
   const ctx=c.getContext('2d')
   ctx.fillStyle='white'
   ctx.fillRect(0,0,c.width,c.height)
   ctx.drawImage(img,0,0,c.width,c.height)
   return await new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('decode')),'image/jpeg',.86))
  }finally{URL.revokeObjectURL(url)}
 }

 document.addEventListener('click',ev=>{
  const kind=ev.target.closest('[data-memory]')?.dataset.memory
  if(kind==='photo'||kind==='blog')openBook(kind)
 })
 function openBook(kind){
  const photo=kind==='photo',name=photo?'照片打卡':'我的網誌'
  const dialog=document.createElement('dialog')
  dialog.className='memoryBook'
  dialog.setAttribute('aria-labelledby','memoryTitle')
  document.body.append(dialog)
  dialog.showModal()
  let entries=[],item,dirty=false,busy=false,urls=[]
  const find=s=>dialog.querySelector(s)
  const btn=(action,text,primary=false)=>`<button type="button" class="btn ${primary?'primary':'secondary'}" data-do="${action}">${text}</button>`
  function image(row){
   if(!row.image)return ''
   const src=URL.createObjectURL(row.image)
   urls.push(src)
   return `<img loading="lazy" alt="${E(row.title||'照片預覽')}" src="${src}">`
  }
  function clear(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
  function shell(title,body){
   clear()
   dialog.innerHTML=`<header><h2 id="memoryTitle" tabindex="-1">${title}</h2><button type="button" aria-label="關閉" data-do="close">×</button></header>
   <div class="memoryContent">${body()}</div><div class="memoryError" role="alert"></div>`
   dialog.scrollTop=0
   find('h2').focus({preventScroll:true})
  }
  function message(text){find('.memoryError').textContent=text;find('.memoryError').scrollIntoView({block:'nearest'})}
  function leave(){return !dirty||confirm('還有未儲存的內容，確定要捨棄嗎？')}
  function warn(ev){if(dirty){ev.preventDefault();ev.returnValue=''}}
  window.addEventListener('beforeunload',warn)
  dialog.onclose=()=>{clear();window.removeEventListener('beforeunload',warn);dialog.remove()}
  dialog.oncancel=e=>{e.preventDefault();if(!busy&&leave())dialog.close()}
  function meta(r){return E(r.date)+(photo?'':r.draft?' · 草稿':' · 已收錄')}
  function list(){
   dirty=false
   entries.sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated)
   shell(name,()=>`<p class="memoryHelp">只保存在這個瀏覽器，不會公開或同步。清除網站資料前，請先下載想保留的${photo?'照片':'文章'}。</p>
    <div class="bookBtns">${btn('new',photo?'＋ 新增打卡':'＋ 試寫網誌',true)}</div>
    ${entries.length?`<div class="memoryList ${photo?'album':''}">${entries.map((r,i)=>`<button data-do="view" data-index="${i}">${image(r)}<span><small>${meta(r)}</small><strong>${E(r.title||'未命名草稿')}</strong><em>${E(r.body.slice(0,90))}</em></span></button>`).join('')}</div>`:`<div class="memoryBlank">${photo?'還沒有打卡照片。選一張喜歡的風景，記下它在哪裡。':'還沒有文章。從今天最想記住的一件小事開始吧。'}</div>`}`)
  }
  function edit(){
   shell(photo?'記下這一站':'寫網誌',()=>`<form>
    ${photo?`<label class="lifeLabel">${item.image?'更換照片':'選擇打卡照片'}<input type="file" accept="image/jpeg,image/png,image/webp"></label>`:``}
    <div class="memoryPhoto">${image(item)}</div>
    <label class="lifeLabel">${photo?'打卡地點':'文章標題'}<input name="title" maxlength="100" placeholder="${photo?'例如，西門町商圈':'替這段回憶取個名字'}" value="${E(item.title)}"></label>
    <label class="lifeLabel">日期<input name="date" type="date" required max="${localDay()}" value="${E(item.date)}"></label>
    ${photo?'':'<label class="lifeLabel">封面照片（選填）<input type="file" accept="image/jpeg,image/png,image/webp"></label>'}
    <small>JPG、PNG 或 WebP，限 20 MB 內。儲存時會縮小照片。</small>
    ${item.image?btn('remove','移除照片'):''}
    <label class="lifeLabel">${photo?'想說的話（選填）':'內文'}<textarea name="body" rows="${photo?3:9}" maxlength="${photo?1000:30000}" placeholder="${photo?'這裡有什麼讓你停下腳步？':'那天，我走到了……'}">${E(item.body)}</textarea></label>
    <div class="bookBtns">${btn('save',photo?'儲存打卡':'收錄到網誌',true)}${photo?'':btn('draft','儲存草稿')+btn('preview','預覽')}${btn('list','取消')}</div></form>`)
  }
  function readForm(){
   const form=find('form')
   for(const key of ['title','date','body'])item[key]=form.elements.namedItem(key).value
  }
  function detail(preview=false){
   shell(preview?'文章預覽':name,()=>`<article><small>${preview?E(item.date):meta(item)}</small><h3>${E(item.title||'未命名草稿')}</h3>${image(item)}<p>${E(item.body)}</p></article>
   <div class="bookBtns">${preview?btn('edit','繼續編輯',true):btn('list','返回列表')+btn('edit','編輯',true)+btn('download',photo?'下載照片':'下載文章')+btn('delete','刪除')}</div>`)
  }
  async function download(){
   const article=find('article').cloneNode(true)
   if(!photo&&item.image){
    article.querySelector('img').src=await new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve(reader.result)
     reader.onerror=()=>reject(reader.error)
     reader.readAsDataURL(item.image)
    })
   }
   const a=document.createElement('a')
   const data=photo?item.image:new Blob(['<!doctype html><meta charset="utf-8"><title>'+E(item.title)+'</title><main style="max-width:680px;margin:auto;line-height:1.9;overflow-wrap:anywhere">'+article.outerHTML.replace('<p>','<p style="white-space:pre-wrap">').replace('<img ','<img style="max-width:100%" ')+'</main>'],{type:'text/html'})
   a.href=URL.createObjectURL(data)
   a.download=item.date+(photo?'-打卡.jpg':'-網誌.html')
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  dialog.oninput=()=>{dirty=true}
  dialog.onsubmit=e=>e.preventDefault()
  dialog.onchange=async e=>{
   const file=e.target.files?.[0]
   if(!file||busy)return
   readForm()
   busy=true
   find('form').inert=true
   message('正在處理照片…')
   try{item.image=await resize(file);dirty=true;edit()}
   catch{e.target.value='';message('照片讀取失敗。請選用 20 MB 內的 JPG、PNG 或 WebP。')}
   finally{busy=false;find('form').inert=false}
  }
  dialog.onclick=async e=>{
   const b=e.target.closest('[data-do]')
   if(!b||busy)return
   const act=b.dataset.do
   if(act==='close'){if(leave())dialog.close();return}
   if(act==='list'){if(leave())list();return}
   if(act==='new'){item={kind,title:'',date:localDay(),body:'',draft:!photo};edit();return}
   if(act==='view'){item={...entries[Number(b.dataset.index)]};detail();return}
   if(act==='edit'){edit();return}
   if(act==='download'){try{await download()}catch{message('無法下載，請再試一次。')}return}
   if(act==='retry'){load();return}
   const deleting=act==='delete'
   if(deleting){
    if(!confirm('確定要刪除這筆紀錄和附圖嗎？刪除後無法復原。'))return
   }else{
    readForm()
    if(act==='remove'){delete item.image;dirty=true;edit();return}
    if(!find('form').reportValidity())return
    if(act==='preview'){detail(true);return}
    if(photo&&!item.image)return message('請先選擇打卡照片。')
    if(act==='draft'&&!item.title.trim()&&!item.body.trim()&&!item.image)return message('先寫幾個字或放一張照片吧。')
    if(act==='save'&&!item.title.trim())return message(photo?'請填寫打卡地點。':'請填寫文章標題。')
    if(act==='save'&&!photo&&!item.body.trim())return message('請填寫內文，或先儲存草稿。')
    item.draft=act==='draft'
    item.updated=Date.now()
   }
   busy=true
   find('.memoryContent').inert=true
   try{
    const id=await access(deleting?'delete':'put',deleting?item.id:item)
    entries=entries.filter(r=>r.id!==item.id)
    if(!deleting)entries.push({...item,id})
    list()
   }catch{message('變更未儲存。請確認瀏覽器允許網站儲存資料，且裝置空間足夠。')}
   finally{busy=false;find('.memoryContent').inert=false}
  }
  async function load(){
   shell(name,()=>'正在讀取…')
   try{entries=await access('list',kind);if(dialog.open)list()}
   catch{if(dialog.open)shell(name,()=>'<p>無法讀取紀錄。請確認瀏覽器允許網站儲存資料。</p>'+btn('retry','重試'))}
  }
  load()
 }
})()
