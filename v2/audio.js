// One audio clock for percussion, melody, scene cues and voice ducking.
const score=(()=>{
 let ac,band,fx,noise,next,step=0,speaker,serial=0,unlocked=false
 const clips=new Map()
 function init(){
  if(!ac){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ac=new Audio()
   const limiter=ac.createDynamicsCompressor()
   limiter.connect(ac.destination)
   band=ac.createGain();fx=ac.createGain()
   band.connect(limiter);fx.connect(limiter)
   band.gain.value=music?.32:0;fx.gain.value=sound?.7:0
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   next=ac.currentTime+.05
   setInterval(pump,60)
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
  if(!unlocked){unlocked=true;cue('start');say('intro')}
 }
 function mix(){
  if(!ac)return
  if(!voice)stop()
  fx.gain.setTargetAtTime(sound?.7:0,ac.currentTime,.02)
  duck(!!speaker)
 }
 function duck(active){
  band.gain.setTargetAtTime(music?(active?.095:.32):0,ac.currentTime,active?.035:.16)
 }
 function stop(){
  serial++
  if(speaker){speaker.onended=null;speaker.stop();speaker=null;duck(false)}
 }
 async function say(id){
  if(!voice||!ac||document.hidden)return
  stop()
  const request=serial,path='voice/'+id+'.m4a'
  try{
   if(!clips.has(id)){
    const url=typeof assets==='undefined'?path:assets[path]
    clips.set(id,fetch(url).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)))
   }
   const buffer=await clips.get(id)
   if(request!==serial||document.hidden)return
   const src=ac.createBufferSource()
   speaker=src;src.buffer=buffer;src.playbackRate.value=fast?1.1:1
   src.connect(ac.destination);duck(true)
   src.onended=()=>{if(speaker===src){speaker=null;duck(false)}}
   src.start()
  }catch{clips.delete(id)}
 }
 function note(bus,time,type,f,end,len,vol,attack=.006){
  const env=ac.createGain(),src=type==='noise'?ac.createBufferSource():ac.createOscillator()
  if(type==='noise'){
   src.buffer=noise
   const filter=ac.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=1.5
   filter.frequency.setValueAtTime(f,time);filter.frequency.exponentialRampToValueAtTime(end,time+len)
   src.connect(filter);filter.connect(env)
  }else{
   src.type=type;src.frequency.setValueAtTime(f,time)
   src.frequency.exponentialRampToValueAtTime(end,time+len)
   src.connect(env)
  }
  env.gain.setValueAtTime(0,time);env.gain.linearRampToValueAtTime(vol,time+attack)
  env.gain.exponentialRampToValueAtTime(.0001,time+len)
  env.connect(bus);src.start(time);src.stop(time+len+.01)
 }
 function pluck(bus,time,hz,v){
  note(bus,time,'triangle',hz*1.009,hz,.46,v)
  note(bus,time,'sine',hz*2.01,hz*2,.23,v*.42)
  note(bus,time+.215,'sine',hz,hz,.37,v*.19)
 }
 const riffs=[[0,7,12,14,12,7,5,7],[5,7,10,12,17,14,12,10],[0,5,7,10,7,5,0,-2],[7,12,14,19,17,14,12,7]]
 const hz=n=>293.665*2**(n/12)
 function pump(){
  if(!music||document.hidden||ac.state!=='running')return
  const now=ac.currentTime,beat=60/126/4
  if(next<now)next=now+.015
  while(next<now+.16){
   const pos=step%16,bar=Math.floor(step/16)%16,t=next
   const intense=typeof state!=='undefined'&&state?.players.some(p=>kinds(p)>=3)
   if([0,6,8,14].includes(pos)||intense&&pos===11){
    note(band,t,'sine',152,42,.29,.76)
    note(band,t,'noise',1200,320,.09,.24)
   }
   if(pos===4||pos===12){
    note(band,t,'noise',3200,820,.2,.38)
    note(band,t,'triangle',210,120,.14,.17)
   }
   if(pos%2===0||intense)note(band,t,'noise',8200,5100,.08,pos%4===2?.23:.095)
   if([0,3,8,10].includes(pos)){
    const bass=hz([-12,-17,-14,-19][bar%4]+(pos===10?7:0))
    note(band,t,'triangle',bass,bass,.32,.28)
   }
   if((pos%2===0&&![4,10].includes(pos)||pos===13&&bar%2)&&bar%4!==3||bar%4===3&&[0,6,8,14].includes(pos)){
    const n=riffs[(bar+Math.floor(bar/4))%4][pos>>1]
    pluck(band,t,hz(n+(bar>=8?12:0)),.21)
   }
   step++;next+=beat
  }
 }
 function cue(kind){
  if(!ac||!sound||document.hidden)return
  const t=ac.currentTime
  const hit=(offset=0)=>{note(fx,t+offset,'sine',210,46,.43,.57);note(fx,t+offset,'noise',1900,210,.28,.43)}
  const run=(notes,gap=.085)=>notes.forEach((n,i)=>pluck(fx,t+i*gap,hz(n),.24))
  switch(kind){
   case 'tap':pluck(fx,t,587,.14);break
   case 'draw':note(fx,t,'noise',1200,6600,.17,.37,.045);break
   case 'play':note(fx,t,'noise',450,4400,.36,.54,.13);break
   case 'land':hit();run([0,7]);break
   case 'royal':hit();hit(.28);run([0,7,12,19,24],.115);break
   case 'water':note(fx,t,'noise',2300,160,.9,.72,.17);hit(.25);break
   case 'trick':note(fx,t,'triangle',154,740,.36,.16);hit(.24);run([7,12,10]);break
   case 'loot':run([7,12,16,19,24]);note(fx,t+.34,'sine',2350,2348,.8,.12);break
   case 'win':hit();run([0,4,7,12,16,19,24,19,24],.125);break
   case 'start':run([0,7,12]);break
  }
 }
 document.addEventListener('click',init,true)
 document.addEventListener('visibilitychange',()=>{
  if(!ac)return
  if(document.hidden){stop();ac.suspend().catch(()=>{})}
  else init()
 })
 return {cue,say,stop,mix}
})()
