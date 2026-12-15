// Cache only this game's versioned assets. A failed cache write never blocks play.
const bundled=typeof assets!=='undefined'
const online=!bundled&&/^https?:$/.test(location.protocol)
const cacheReady=online&&window.isSecureContext&&'caches' in window?
 Promise.resolve().then(()=>caches.open('jq-v2-art-1')).catch(()=>null):Promise.resolve(null)
const loadedArt=new Map()
const tablePath='art/table.jpg',backPath='art/card.webp'
const originalArt=catalog.map(d=>d.art)
const sourceFor=path=>bundled?assets[path]:smallArt[path]||path
function artFor(path){return loadedArt.get(path)?.url||sourceFor(path)}
for(const d of catalog)Object.defineProperty(d,'art',{get(){return artFor(originalArt[this.id])}})
async function fetchArt(path){
 const src=sourceFor(path)
 const cache=await cacheReady
 async function decode(url){
  const img=new Image()
  img.src=url
  await img.decode()
  return {url,img}
 }
 if(!online)return decode(src)
 const cached=await cache?.match(src).catch(()=>null)
 if(cached){
  const url=URL.createObjectURL(await cached.blob())
  try{return await decode(url)}catch{URL.revokeObjectURL(url);await cache.delete(src).catch(()=>{})}
 }
 const controller=new AbortController()
 const limit=setTimeout(()=>controller.abort(),16000)
 try{
  const res=await fetch(src,{signal:controller.signal})
  if(!res.ok)throw Error(src)
  const blob=await res.blob()
  const url=URL.createObjectURL(blob)
  let ready
  try{ready=await decode(url)}catch(e){URL.revokeObjectURL(url);throw e}
  if(cache)cache.put(src,new Response(blob)).catch(()=>{})
  return ready
 }finally{clearTimeout(limit)}
}
const waitingArt=new Map()
function prepare(path){
 if(loadedArt.has(path))return Promise.resolve()
 if(!waitingArt.has(path))waitingArt.set(path,fetchArt(path).then(info=>{
  loadedArt.set(path,info)
 }).finally(()=>waitingArt.delete(path)))
 return waitingArt.get(path)
}
async function backgroundArt(){
 const paths=[...new Set([...state.players.flatMap(p=>p.hand.map(c=>originalArt[c.id])),...originalArt])]
 for(const path of paths){
  if(!loadedArt.has(path))await prepare(path).catch(()=>{})
 }
}
let launchId=0
async function readyTable(next,restoring=false,initial=false){
 const id=++launchId
 const gate=$('#launch'),status=$('#load-status'),bar=$('#loaded'),enter=$('#enter')
 gate.hidden=false;root.inert=true
 enter.hidden=true;$('#choices').hidden=true
 const cards=[...next.players[0].hand,...next.land,next.bin.at(-1)].filter(Boolean)
 const paths=[...new Set([tablePath,backPath,...originalArt.slice(6,10),...cards.map(c=>originalArt[c.id])])]
 let count=0
 function report(){
  const percent=Math.round(100*count/paths.length)
  bar.style.width=percent+'%'
  $('#percent').textContent=percent+'%'
  $('#meter').setAttribute('aria-valuenow',percent)
  status.textContent='准备牌桌与手牌　'+count+' / '+paths.length
 }
 report()
 const results=await Promise.allSettled(paths.map(async path=>{
  await prepare(path)
  if(id===launchId){count++;report()}
 }))
 if(id!==launchId)return
 if(results.some(x=>x.status==='rejected')){
  status.textContent='有 '+(paths.length-count)+' 张图片未载入，请检查网络'
  enter.hidden=false;enter.textContent='重新加载'
  enter.onclick=()=>readyTable(next,restoring,initial)
  return
 }
 function enterTable(teach=false){
  if(id!==launchId)return
  state=next;selected=choice=null
  document.documentElement.style.setProperty('--back','url("'+artFor(backPath)+'")')
  gate.hidden=true;root.inert=false
  if(restoring&&state.winner!=null)finishBox()
  else if(teach)tutorial()
  render()
  if(!restoring){
   document.querySelectorAll('.hand button,.rival').forEach((el,i)=>fly($('#deck'),el,i*85))
  }
  if(!navigator.connection?.saveData)setTimeout(backgroundArt,350)
 }
 if(!initial){enterTable();return}
 status.textContent=restoring?'第 '+next.round+' 轮 · 已找回上次进度':'牌桌已就绪 · 集齐四种圣物获胜'
 enter.hidden=false;enter.textContent=restoring?'继续游戏':'开始巡游'
 enter.onclick=()=>enterTable()
 $('#choices').hidden=restoring
 $('#learn').onclick=()=>enterTable(true)
 $('#four').onclick=()=>start(4)
}
function boot(){
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 if(saved?.state){
  ;({state,sound,music=sound,voice=sound,fast}=saved)
  updateSeats(state)
  readyTable(state,true,true)
 }else readyTable(game(3),false,true)
}
boot()
