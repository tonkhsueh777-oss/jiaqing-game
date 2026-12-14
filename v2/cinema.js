const movies={10:'jiaqing-order',11:'wang-order',12:'bully',13:'fire',14:'flower'}
const captions={trade:'奉令换宝',fire:'随机弃牌',gift:'交出手牌',swap:'互换位置',push:'海浪击退',lock:'禁止明察',reset:'弃牌重抽',return:'圣物归位',steal:'夺取圣物'}
let endScene=null
function clearScene(){
 endScene?.(false)
 document.querySelectorAll('.loot,.prize').forEach(el=>el.remove())
}
function cutscene(d,name,target,done){
 const scene=document.createElement('dialog')
 scene.className='cinema '+d.effect
 scene.innerHTML=`<div class="movie"><div class="still" style="background-image:url(${d.art})"></div><div class="rays"></div></div>
 <div class="cinematic-title"><small>${name}　·　${captions[d.effect]}</small><h2>${d.name}</h2><p>${target}</p></div>
 <button class="skip">跳过 ›</button>`
 document.body.append(scene)
 scene.showModal()
 const movie=scene.querySelector('.movie')
 const speed=fast?.4:1
 let timeout,finished=false,video
 function finish(commit=true){
  if(finished)return
  finished=true;clearTimeout(timeout);endScene=null
  score.stop();video?.pause();scene.close();scene.remove()
  if(commit)done()
 }
 endScene=finish
 scene.oncancel=e=>{e.preventDefault();finish()}
 scene.querySelector('button').onclick=()=>finish()
 function playArt(){
  if(finished)return
  video?.remove()
  clearTimeout(timeout)
  timeout=setTimeout(finish,fast?1850:2600)
 }
 const sea=['push','return'].includes(d.effect)
 score.cue(d.effect==='trade'?'royal':sea?'water':'trick')
 score.say(d.id)
 orbit(movie,sea?'sea':d.effect==='trade'?'gold':'rose',speed*1500)
 if(!reduced()){
  scene.style.setProperty('--span',fast?'1.85s':'2.6s')
  for(let n=0;n<32;n++){
   const particle=document.createElement('span')
   particle.className='mote'
   particle.style.left=Math.random()*100+'%'
   movie.append(particle)
   particle.animate([{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.2},{transform:'translate('+((n%5-2)*35)+'px,-60vh)',opacity:0}],{duration:speed*(1300+n*40),delay:speed*n*35,iterations:Infinity})
  }
 }
 if(!movies[d.id]||reduced()){playArt();return}
 video=document.createElement('video')
 video.playsInline=true;video.muted=true;video.autoplay=true
 video.onended=()=>finish()
 video.onerror=playArt
 video.onplaying=()=>{
  clearTimeout(timeout);timeout=setTimeout(finish,fast?2000:7500)
  video.classList.add('playing')
 }
 const url='video/'+movies[d.id]+'.mp4'
 video.src=typeof assets==='undefined'?url:assets[url]
 movie.prepend(video)
 timeout=setTimeout(playArt,2600)
 video.play().catch(playArt)
}
function treasureScene(s,t,d,o,r,from,to,bag){
 const overlay=document.createElement('div')
 overlay.className='loot'
 const traded=d.effect==='trade',back=d.effect==='return'
 const count=s.players[t].bag[r].length
 const title=back?'圣物归还':traded?'交换成功':d.effect==='steal'?'夺得圣物':count>1?'再获圣物':'获得圣物'
 const who=seats[back?o.t:t]
 if(traded)overlay.classList.add('exchange')
 overlay.innerHTML=`<div class="loot-title"><small>${who}</small>${title}</div><div class="prizes"></div><strong>${back?'已放回圣物堆':'第 '+count+' 件　·　已收集 '+kinds(s.players[t])+' / 4 种圣物'}</strong>`
 document.body.append(overlay)
 const duration=fast?880:2460
 const prizes=overlay.querySelector('.prizes')
 const item=(i,txt)=>'<div>'+badge(i)+'<b>'+txt+relic(i).name+'</b></div>'
 prizes.innerHTML=traded?item(o.j,'交出')+'<em>⇄</em>'+item(r,'获得'):item(r,'')
 const points=prizes.querySelectorAll('.badge')
 const animated=!reduced()
 function route(i,source,center,dest){
  if(!animated)return
  const token=document.createElement('div')
  token.className='prize';token.innerHTML=badge(i)
  document.body.append(token)
  token.firstElementChild.animate([
   {transform:'perspective(450px) rotateY(-65deg) rotateZ(-16deg)',filter:'brightness(1.7)'},
   {transform:'perspective(450px) rotateY(12deg) rotateZ(4deg)',filter:'brightness(1)',offset:.26},
   {transform:'translateY(-3px)',offset:.42},
   {transform:'translateY(1px)',offset:.73},
   {transform:'rotateZ(14deg)'}
  ],{duration})
  const frame=(el,scale,offset)=>{
   const b=el.getBoundingClientRect()
   return {offset,transform:'translate('+(b.x+b.width/2)+'px,'+(b.y+b.height/2)+'px) translate(-50%,-50%) scale('+scale+')'}
  }
  center.style.visibility='hidden'
  const k=center.offsetWidth/220
  token.animate([frame(source,.14,0),frame(center,k*1.08,.27),frame(center,k,.36),frame(center,k,.72),frame(dest||center,.12,1)],{duration,easing:'ease-in-out'}).onfinish=()=>token.remove()
  if(dest)dest.animate([{opacity:0},{opacity:0,offset:.92},{opacity:1,filter:'brightness(3)'}],{duration})
 }
 route(r,from,points[points.length-1],to)
 if(traded)route(o.j,bag(t,o.j),points[0],bag(o.t,o.j))
 score.cue('loot')
 const p=s.players[t]
 score.say(back?'back':p.bag[r].length>1?'again':kinds(p)===3&&!fast?'near':relic(r).id)
 if(animated){
  for(let j=0;j<30;j++){
   const glint=document.createElement('span')
   glint.className='glint'
   overlay.append(glint)
   const x=(Math.random()-.5)*86,y=(Math.random()-.5)*40
   glint.animate([{opacity:0,transform:'translate('+x*.65+'vw,'+(y+12)+'vh) scale(0)'},
    {opacity:1,offset:.34},{opacity:0,transform:'translate('+x+'vw,'+(y-10)+'vh) scale(1.3)'}],
    {duration:duration*.52,delay:duration*(.12+Math.random()*.35)})
  }
 }
 overlay.animate([{opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.73},{opacity:0}],{duration}).onfinish=()=>overlay.remove()
}
function previewScene(id){
 cutscene(catalog[id],'过场预览','',()=>{})
}

// Perspective orbit of faceted gold shards. All geometry is local to the event.
function orbit(host,theme='gold',duration=1200){
 if(reduced()||!host)return
 const stage=document.createElement('div')
 stage.className='orbit orbit-'+theme
 stage.innerHTML='<div class="halo"></div><div class="wheel"></div>'
 host.append(stage)
 const wheel=stage.lastElementChild
 for(let k=0;k<16;k++){
  const gem=document.createElement('span')
  gem.style.transform='rotateZ('+k*22.5+'deg) translateY(-'+(k%2?41:48)+'cqw) rotateX(-52deg) rotateY('+k*36+'deg)'
  wheel.append(gem)
 }
 stage.firstElementChild.animate([{transform:'rotateX(55deg) scale(.12)',opacity:0},{opacity:1,offset:.18},{transform:'rotateX(55deg) scale(1.3)',opacity:0}],{duration:duration*.72})
 wheel.animate([
  {transform:'rotateX(72deg) rotateZ(-160deg) scale(.24)',opacity:0},
  {opacity:1,offset:.18},
  {transform:'rotateX(42deg) rotateZ(40deg) scale(.94)',opacity:1,offset:.68},
  {transform:'rotateX(20deg) rotateZ(105deg) scale(1.34)',opacity:0}
 ],{duration,easing:'ease-out'}).onfinish=()=>stage.remove()
}
