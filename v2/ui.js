const $=x=>document.querySelector(x), root=$('main'), modal=$('dialog')
let state,selected,choice,timer,sound=true,music=true,voice=true,fast=false
const html=(xs,f)=>xs.map(f).join(''),button=(label,action,cls='')=>`<button class="${cls}" onclick="${action}">${label}</button>`
const key='jq-v2-01'
function save(){try{localStorage.setItem(key,JSON.stringify({state,sound,music,voice,fast}));return true}catch{return false}}
function audioSetting(channel){
 if(channel==='配乐')music=!music
 if(channel==='配音')voice=!voice
 if(channel==='音效')sound=!sound
 score.mix();save();menu()
 if(channel==='配音'&&voice)score.say('intro')
 if(channel==='音效'&&sound)score.cue('loot')
}
function tone(){score.cue('tap')}
function show(title,body){
 clearTimeout(timer)
 modal.innerHTML=button('×','closeBox()','x')+'<h2>'+title+'</h2>'+body
 if(!modal.open)modal.showModal()
}
function closeBox(){modal.close();schedule()}
modal.oncancel=e=>{e.preventDefault();closeBox()}
function start(n){
 resetSequence();modal.close();readyTable(game(n))
}
const lessons=['地牌可铺在任意空格，同名只铺一次。台南府城对应嘉亲王金印，艋舺对应自来火铳，诸罗大营对应尚方宝剑，麻豆古镇对应麻豆文旦柚。','选择巡游牌，金框会标出可走的地区。','从罗盘出发可任选已铺地区，之后每次沿环线走一格，不能斜走。','每张明察取一件。只要还有库存，下回合可留在原地再用明察，取得第二件同种圣物。重复圣物只算一种。封锁期间无法取得。','打出计策时选择亮起的地区或列表中的对手。被恶霸王豹指定时由你选牌交出。','嘉庆令和王德禄令可强制交换圣物。双方各有一件即可，不需要重复。','率先集齐四种圣物者立即获胜。不足三张先补至三张，再摸一张。已有四张就跳过摸牌。每回合必须打出一张。无目标也可弃出。']
function tutorial(i=0){
 show('巡游入门　'+(i+1)+' / 7',face(catalog[[2,1,1,0,12,10,6][i]])+'<p>'+lessons[i]+'</p>'+button('跳过','closeBox()')+button(i===6?'开始巡游':'下一步',i===6?'closeBox()':'tutorial('+(i+1)+')','gold'))
}
function rules(){show('游戏规则',button('新手教学','tutorial()')+button('卡牌图鉴','library()')+html(lessons,x=>'<p>'+x+'</p>')+'<p>抽完后只重洗废牌。每种圣物各三件，空手不出局。旧版插图中的文字以这里的新版说明为准。</p>')}
function library(){
 const printed=catalog.filter(d=>d.print).sort((a,b)=>a.print-b.print)
 show('卡牌图鉴 · 82 张','<div class="prints">'+html(printed,d=>button(face(d)+'<span>'+d.name+'</span>','zoom('+d.id+',true)'))+'</div>'+html(catalog.filter(d=>!d.print),d=>button(d.name+' × '+d.count,'zoom('+d.id+',true)')))
}
function menu(){show('设置与存档','<p>本机自动保存进度。开新局会替换当前存档。</p>'+button('继续游戏','closeBox()')+button('保存进度',"show('存档',save()?'已保存':'浏览器禁止存储')")+'<p>'+html(['配乐','配音','音效'],(x,i)=>button(x+' '+([music,voice,sound][i]?'开':'关'),"audioSetting('"+x+"')"))+'</p><p>'+button('电脑速度 '+(fast?'快':'标准'),'fast=!fast;save();menu()')+'</p>'+button('重新开始','start(state.players.length)')+button('三人新局','start(3)')+button('四人新局','start(4)'))}
function face(d){
 if(d.print)return '<div class="face printed"><img src="'+d.art+'" alt="'+d.name+' · 计策牌"></div>'
 return `<div class="face" style="--art:url(${d.art})"><small>${d.type}</small><b>${d.name}</b></div>`}
function zoom(id,back=false){const d=catalog[id];show(d.name,face(d)+'<p>'+d.desc+'</p>'+(['王牌','计策'].includes(d.type)?button('预览过场','previewScene('+id+')','gold'):'')+button(back?'返回图鉴':'返回牌桌',back?'library()':'closeBox()'))
 const faceEl=modal.querySelector('.face')
 if(online&&faceEl){
  const large=new Image()
  large.onload=()=>{
   if(!faceEl.isConnected)return
   if(d.print)faceEl.querySelector('img').src=large.src
   else faceEl.style.setProperty('--art','url("'+large.src+'")')
  }
  large.src=originalArt[id]
 }
}
function finishBox(){show(state.players[state.winner].name+'集齐四宝！','<div class="win">'+html(region,i=>badge(i))+'</div><p>巡游结束 · 共 '+state.round+' 轮</p>'+button('查看牌局','closeBox()')+button('再来一局','start(state.players.length)','gold'))}
// Visible contours in the original card illustrations, in 194 × 300 coordinates.
const silhouettes={
 6:[51,43,94,'58,91 79,83 74,80 74,73 82,67 91,65 79,61 87,55 83,50 92,52 98,47 108,50 115,56 116,64 124,67 129,76 124,85 138,91 137,116 102,132 58,117'],
 7:[27,31,140,'30,161 38,145 60,122 65,111 80,105 110,77 107,71 112,67 120,70 135,59 149,48 158,42 164,48 158,56 135,75 139,84 132,89 125,84 96,109 87,125 72,127 49,151'],
 8:[26,48,140,'29,151 35,130 53,106 53,95 51,87 57,84 67,90 73,79 77,80 76,93 142,71 148,73 155,69 163,72 163,85 156,92 145,91 157,97 154,102 140,103 116,112 84,121 80,132 74,137 64,136 59,131 56,135 53,148 54,158 46,165 35,165 30,160'],
 9:[36,44,122,'48,119 50,104 56,90 67,75 73,60 81,51 92,48 103,49 111,54 119,65 123,73 135,89 142,105 145,121 143,132 138,143 130,150 118,156 104,160 89,160 74,157 62,151 54,142 49,132']
}
function badge(i,n=''){
 const d=relic(i),[x,y,w,path]=silhouettes[d.id]
 const shape=path.split(' ').map(pt=>{
  const [u,v]=pt.split(',')
  return (u-x)*100/w+'% '+(v-y)*100/w+'%'
 }).join(',')
 return '<span class="badge" title="'+d.name+'" style="--icon:url('+d.art+');--size:'+19400/w+'%;--pos:'+100*x/(194-w)+'% '+100*y/(300-w)+'%;--shape:polygon('+shape+')">'+(n>1?'<b class="copies">'+n+'</b>':n?'<span hidden>1</span>':'')+'</span>'
}
// 参考图仅作为木纹和金属框的纹理，牌局内容全部由状态生成。
function surface(cls,box){
 return '<svg class="mobile-art '+cls+'" aria-hidden="true" viewBox="'+box+'" preserveAspectRatio="none" overflow="hidden"><image href="'+artFor(tablePath)+'" width="756" height="1344"/></svg>'
}
function player(p,t){
 return `<section id="p${t}" class="p${t} ${t?'rival':'self'} ${state.turn===t?'active':''}">
 <div class="portrait" aria-hidden="true">${t?t+1:'我'}</div>
 <div><strong>${p.name}</strong> <small>${t?'▥ '+p.hand.length:'圣物 '+kinds(p)+'/4'}</small>
 <div class="bag">${html(p.bag,(b,i)=>badge(i,b.length))}</div></div>
 ${t?'<div class="fanbacks" aria-hidden="true">'+html(p.hand.slice(0,4),(_,i)=>'<span style="--n:'+i+'"></span>')+'</div>':''}</section>`
}
function pieces(i){return '<div class="pieces">'+html(state.players,(p,t)=>p.pos===i?`<i id="pawn${t}" aria-label="${p.name}" class="p${t}">${t?t+1:'我'}</i>`:'')+'</div>'}
function label(o){
 if(o.waste)return '本次打出无效果'
 if(o.i!=null&&o.t==null)return relic(treasureAt(state,o.i)).name
 if(o.j!=null)return state.players[o.t].name+' · '+relic(o.j).name+' ⇄ '+relic(o.i).name+(o.j===o.i?'（同种）':'')
 if(o.dir)return state.players[o.t].name+' · '+directionName(o.dir)+' → '+landAt(state,retreat(state,state.players[o.t].pos,o.dir)).name
 return (o.t!=null?state.players[o.t].name:'')+(o.j!=null?' · 用'+relic(o.j).name+'换':'')+(o.i!=null?' '+relic(o.i).name:'')
}
function select(k){
 if(busy)return
 const c=state.players[0].hand[k]
 if(state.pending===0){act(c.uid);return}
 if(selected===k||state.turn||state.winner!=null){zoom(c.id);return}
 selected=k;const a=def(c).legal(state);choice=a.length===1&&(a[0].waste||def(c).effect!=='steal')?0:null;tone();render()
}
function stealTargets(s,a){
 return '<div class="targets steal-options">'+html(s.players,(q,t)=>{
  const available=html(a,(o,k)=>o.t!==t?'':button(badge(o.i)+relic(o.i).name+' ×'+q.bag[o.i].length+(choice===k?' ✓':''),'pick('+k+')',choice===k?'gold':''))
  return available?'<div><strong>'+q.name+'</strong>'+available+'</div>':''
 })+'</div>'
}
function pick(k){if(busy)return;choice=k;tone();render()}
function destination(i){
 const pos=state.players[0].pos
 if(pos===-1)return '前往'
 const horizontal=[0,3].includes(pos)
 return (pos+i===1||pos+i===5)?(horizontal?'→':'←'):(pos<2?'↓':'↑')
}
function areaInfo(i){
 if(busy)return
 const place=landAt(state,i)
 const r=treasureAt(state,i)
 const body=place?face(place)+'<p>'+relic(r).name+' · 剩余 '+state.stock[r].length+' 件 · 持有 '+state.players[0].bag[r].length+' 件</p>':'<p>铺设地牌后，显示该地对应的圣物。</p>'
 show(place?.name||'空地牌格',body+button('返回地图','closeBox()'))
}
function render(){
 const keepScroll=$('.hand')?.scrollLeft||0,expanded=$('details')?.open
 const s=state,p=s.players[0],d=selected==null?null:def(p.hand[selected]),a=d?d.legal(s):[],map=d?.target==='地图',done=s.winner!=null
 const action=({move:'巡游',land:'铺牌',lock:'封锁'})[d?.effect]
 const stealing=d?.effect==='steal'
 const taking=d?.effect==='take'&&!a[0].waste
 const rTake=taking?treasureAt(s,p.pos):null
 const owned=taking?p.bag[rTake].length:0
 const hint=taking?(owned?'再取':'取得')+relic(rTake).name+' · 持有 '+owned+' → '+(owned+1):stealing?(a[0].waste?'对手都没有重复圣物 · 可弃出':choice==null?'请选择对手的重复圣物':'从'+s.players[a[choice].t].name+'夺取'+relic(a[choice].i).name+' ×1'):done?'巡游结束':s.pending===0?'恶霸王豹 · 请选择一张手牌交出':s.turn?s.logs[0]:!d?'选择一张手牌 · 再点一次查看详情':a[0].waste?(d.effect==='trade'?(kinds(p)?'对手尚无圣物可交换':'先获得一件圣物才能交换'):d.effect==='land'?d.name+'已铺设 · 可弃出':d.effect==='take'?(p.pos<0?'先巡游到已开放地区':s.lock?.i===p.pos?'地区已封锁':'此处圣物已取完'):d.effect==='move'?'没有可走的相邻地区':'本次打出无效果'):choice!=null?(map?action+' → '+(d.effect==='land'?d:landAt(s,a[choice].i)).name+' · '+relic(d.effect==='land'?treasureOf(d):treasureAt(s,a[choice].i)).name:d.name+' → '+label(a[choice])):map?action+' · 请选择发光的地区':d.effect==='trade'?'选择对手和交换的圣物':'请选择目标'
 root.innerHTML=`${surface('tabletop','85 322 80 394')}<header><h1 aria-label="嘉庆君游台湾">
 <svg viewBox="0 0 340 72" aria-hidden="true">
 <defs>
 <linearGradient id="gilt" x2="0" y2="1"><stop stop-color="#fff8c1"/><stop offset=".31" stop-color="#ffc559"/><stop offset=".5" stop-color="#fff6b9"/><stop offset="1" stop-color="#cf7727"/></linearGradient>
 <linearGradient id="lacquer" x2="0" y2="1"><stop stop-color="#4d0907"/><stop offset=".35" stop-color="#a82913"/><stop offset=".85" stop-color="#530909"/><stop offset="1" stop-color="#290808"/></linearGradient>
 <path id="plaque" d="M28 9H137L153 6H163L170 1L177 6H187L203 9H312Q312 20 325 22V50Q312 52 312 63H203L177 66L170 71L163 66L137 63H28Q28 52 15 50V22Q28 20 28 9Z"/>
 <g id="cloud" fill="#44120b" stroke="url(#gilt)" stroke-width="2.6">
 <path d="M39 24C29 13 18 24 23 32C26 37 32 32 29 29C38 35 23 44 16 34Q9 30 3 35Q13 36 19 45C28 57 40 47 35 41Q32 38 29 42"/>
 <path d="M15 14L18 21L15 27L12 21Z" fill="#ffd983"/></g>
 </defs>
 <use href="#plaque" fill="url(#lacquer)" stroke="url(#gilt)" stroke-width="2"/>
 <use href="#plaque" transform="translate(10 6) scale(.941 .833)" fill="none" stroke="#edb655" stroke-width="1.2"/>
 <use href="#cloud"/><use href="#cloud" transform="translate(340 0) scale(-1 1)"/>
 <text x="170" y="50" text-anchor="middle" fill="url(#gilt)" stroke="#490d03" stroke-width="3" paint-order="stroke">嘉庆君游台湾</text>
 </svg></h1><div class="turn">第 ${s.round} 轮　◆　${done?'已结束':s.turn?actor(s).name+'回合':'我的回合'}</div>
 <a class="table-promo" href="promo/?v=36">
 <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 6 12 1 22 6 22 18 12 23 2 18ZM2 6 12 11 22 6M12 11V23M7 3.5 17 8.5V13"/></svg>
 实体桌游 · 即将发售 <span>查看详情 ›</span></a>
 <nav>${button('规则','rules()')}${button('设置 / 存档','menu()')}</nav></header>
 <div class="rivals">${html(s.players,(p,t)=>t?player(p,t):'')}</div>
 <article>
 ${surface('boardwood','88 334 76 361')}
 ${surface('rim top','0 231 756 48')}
 ${surface('rim bottom','0 782 756 55')}
 ${surface('rim left','0 279 81 503')}
 ${surface('rim right','675 279 81 503')}
 ${html(region,i=>{
 const k=map?a.findIndex(o=>o.i===i):-1,c=s.land[i]
 const place=landAt(s,i),r=treasureAt(s,i),here=p.pos===i,locked=s.lock?.i===i
 const prompt=k>=0?(d.effect==='land'&&c?(choice===k?'✓ 替换':'替换重复牌'):choice===k?'✓ 已选':d.effect==='move'?destination(i)+(p.pos===-1?'':' 前往'):action):here?(taking?(owned?'再取一件':'明察取宝'):'我在此'):c?'':'＋ 待铺牌'
 return button(`${place?'<img class="placed-card" src="'+place.art+'" alt="">':''}
 <span class="land">${place?.name||'空地牌格'}</span>
 ${place?'<div class="treasure">'+badge(r)+relic(r).name+' <em>×'+s.stock[r].length+'</em></div>':''}
 ${prompt?'<span class="tag">'+prompt+'</span>':''}
 ${locked?'<span class="lock">禁止明察</span>':''}${pieces(i)}`,k<0?'areaInfo('+i+')':'pick('+k+')','zone z'+i+(c?' paved':'')+(here?' here':'')+(k>=0?' legal':'')+(k>=0&&choice===k?' chosen':''))
 })}<div class="compass"><b>起点</b>${pieces(-1)}</div></article>
 <aside><button id="deck" onclick="library()"><div></div>牌库 · ${s.deck.length}</button>
 ${button((s.bin.length?face(def(s.bin.at(-1))):'<div>空</div>')+'废牌 · '+s.bin.length,'discard()','discard')}</aside>
 <details><summary>巡游记录</summary>${html(s.logs,x=>'<p>'+x+'</p>')}</details>
 <div class="hint" aria-live="polite">${hint}${d?button('详情','zoom('+d.id+')'):''}
 ${stealing&&!a[0].waste?stealTargets(s,a):a.length>1&&!map?'<div class="targets">'+html(a,(o,k)=>button(label(o),'pick('+k+')',choice===k?'gold':''))+'</div>':''}</div>
 ${player(p,0)}
 <div class="hand">${html(p.hand,(c,k)=>button(face(def(c)),'select('+k+')',(k===selected?'selected ':'')+(!s.turn&&def(c).legal(s)[0].waste?'invalid':'')))}</div>
 <footer>${surface('btn-edge start','446 1211 54 110')}${surface('btn-edge end','682 1211 54 110')}${done?button('查看结算','finishBox()','gold'):choice!=null?button(a[choice].waste?'弃出此牌':taking&&owned?'再取一件':stealing?'确认夺取':d?.effect==='trade'?'确认交换':'确认出牌','commit()','gold'):'<button disabled>'+(s.pending===0?'请选择':s.turn?'思考中…':d?(map?'请选择地区':'请选择目标'):'请选牌')+'</button>'}</footer>`
 if(expanded)$('details').open=true
 const hand=$('.hand')
 hand.scrollLeft=keepScroll
 Array.from(hand.children).forEach((el,i)=>{
  const tilt=hand.children.length>5?0:(i-(hand.children.length-1)/2)
  el.style.setProperty('--tilt',tilt*4+'deg')
  el.style.setProperty('--lift',Math.abs(tilt)*5+'px')
 })
 if(selected!=null){
  const b=hand.children[selected].getBoundingClientRect(),h=hand.getBoundingClientRect()
  if(b.left<h.left||b.right>h.right)hand.scrollLeft+=b.left+b.width/2-h.left-h.width/2
 }
 $("#deck").dataset.count="抽"+s.deck.length;$(".discard").dataset.count="废"+s.bin.length;save();schedule()
}
function discard(){show('废牌区',html([...state.bin].reverse(),c=>button(def(c).name,'zoom('+c.id+')'))||'暂无废牌')}
function commit(){
 if(busy)return
 if(selected!=null&&choice!=null&&!state.turn){
 const c=actor(state).hand[selected];act(c.uid,def(c).legal(state)[choice])
 }
}
// 独立浮层让动画跨越地图、手牌的裁切边界。
function flight(content,from,to,delay=0,hide=false){
 if(!from||!to||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect()
 const layer=document.createElement('div')
 layer.className='flight'
 layer.innerHTML=content
 document.body.append(layer)
 const x=a.left+a.width/2,y=a.top+a.height/2,u=b.left+b.width/2,v=b.top+b.height/2
 const duration=fast?260:620
 if(hide)to.animate([{opacity:0},{opacity:0}],{duration,delay,fill:'backwards'})
 const frame=(x,y,z,r)=>({transform:'translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+z+') rotate('+r+'deg)'})
 const animation=layer.animate([frame(x,y,.85,-6),frame((x+u)/2,(y+v)/2-38,1.32,3),frame(u,v,hide?1:.45,0)],{duration,delay,fill:'backwards',easing:'cubic-bezier(.25,.75,.35,1)'})
 animation.onfinish=()=>layer.remove()
 to.animate([{filter:'brightness(1.85)'},{filter:'brightness(1)'}],{duration:320,delay:duration+delay})
}
function fly(from,to,delay=0,move=false){
 if(!from||!to)return
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect()
 to.animate([{transform:'translate('+(a.x+a.width/2-b.x-b.width/2)+'px,'+(a.y+a.height/2-b.y-b.height/2)+'px) scale('+(move?1:.2)+')',opacity:.6},{}],{duration:430,delay,easing:'ease-out',fill:'backwards'})
}
function resolveAction(uid,o){
 const s=state,t=s.turn,d=o?def(actor(s).hand.find(c=>c.uid===uid)):null
 const old=Array.from(document.querySelectorAll('i,.selected,section,.zone'),el=>[el,el.getBoundingClientRect()])
 const before=el=>({getBoundingClientRect:()=>old.find(x=>x[0]===el)[1]})
 const pawns=s.players.map((_,i)=>before($('#pawn'+i))),zone=o?.i!=null?before($('.z'+o.i)):null
 if(o)play(s,uid,o,true);else give(s,uid,true)
 selected=choice=null;render();score.cue(d?.effect==='land'&&!o.waste?'land':'tap')
 const wait=fast?30:160
 pawns.forEach((p,i)=>{
  const target=$('#pawn'+i),r=target.getBoundingClientRect(),old=p.getBoundingClientRect()
  if(Math.hypot(old.x-r.x,old.y-r.y)>2)flight(target.outerHTML.replace(/id="[^"]+"/,''),p,target,wait,true)
 })
 if(o){
  const placed=d.effect==='land'&&!o.waste
  const dest=placed||d.effect==='lock'&&!o.waste?$('.z'+o.i):$('.discard')

  if(placed)landImpact(dest)
  if(!o.waste&&['take','steal','trade','return'].includes(d.effect)){
   const bag=(t,i)=>$('#p'+t+' .bag').children[i]
   const r=d.effect==='take'?treasureAt(s,o.i):o.i
   const home=positionOf(s,r)
   const destination=d.effect==='return'?(home==null?$('#deck'):$('.z'+home+' .badge')):bag(t,r)
   treasureScene(s,t,d,o,r,d.effect==='take'?zone:bag(o.t,r),d.effect==='return'&&home==null?null:destination,bag)

  }
 }
 stage('结算',s.logs[s.winner!=null?1:0].replace(/^第\d+轮 · /,''),3)
 later(o&&!o.waste&&['take','steal','trade','return'].includes(d.effect)?2650:1050,()=>{
  if(s.winner!=null){busy=false;render();score.cue('win');score.say(s.winner===0?'win':'end');finishBox()}
  else if(s.pending!=null){busy=false;render()}
  else handoff()
 })
}

// 在换人之前展示结算结果，弹窗暂停后从同一阶段继续。
let busy=false,resume=null
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function resetSequence(){
 clearTimeout(timer);busy=false;resume=null;clearScene()
 document.querySelectorAll('.flight,.reveal').forEach(el=>el.remove())
}
function later(ms,fn){
 clearTimeout(timer)
 resume=()=>{resume=null;fn()}
 timer=setTimeout(()=>{if(!modal.open)resume?.()},fast?Math.round(ms*.35):ms)
}
function stage(title,detail,index){
 const s=state
 $('footer button').disabled=true; $('footer button').textContent=title
 $('.hint').innerHTML=`<div class="sequence p${s.turn}"><div>${html([s.drawn===0?'满手':'摸牌','思考','出牌','结算','换人'],(x,i)=>'<span class="'+(i===index?'now':i<index?'past':'')+'">'+x+'</span>')}</div><strong>${detail}</strong></div>`
}
function handoff(){
 const next=state.players[(state.turn+1)%state.players.length]
 stage('回合结束',actor(state).name+'回合结束　→　下一位 '+next.name,4)
 later(850,()=>{advance(state);render();drawStage()})
}
function drawStage(){
 const s=state,n=s.drawn??1
 if(n)score.cue('draw')
 if(!s.turn&&!fast)score.say('turn')
 stage(n?'摸牌':'手牌已满',actor(s).name+(!n?'已有 4 张，跳过摸牌':n>1?'补牌 '+(n-1)+' 张，再摸 1 张':'摸 1 张牌'),0)
 for(let i=0;i<n;i++)flight('<div class="back"></div>',$('#deck'),s.turn?$('#p'+s.turn+' small'):$('.hand').children[actor(s).hand.length-n+i],i*(fast?30:85),!s.turn)
 later(740+85*(n-1),()=>{
  if(!s.turn){
   busy=false;render()
   $('.hint').textContent='轮到你了 · 请选择一张手牌'
   return
  }
  stage('思考中',actor(s).name+'正在选择手牌…',1)
  later(1100,()=>{const {uid,o}=decide(s);act(uid,o)})
 })
}
function schedule(){
 clearTimeout(timer)
 if(modal.open||!$("#launch").hidden)return
 if(busy){if(resume)timer=setTimeout(resume,100);return}
 if(state.winner!=null||state.pending===0)return
 if(state.ending){busy=true;handoff();return}
 if(state.pending!=null){
  busy=true;stage('交牌',seats[state.pending]+'正在选择交给'+actor(state).name+'的手牌',2)
  later(900,()=>act(decide(state).uid))
 }else if(state.turn){busy=true;drawStage()}
}
function act(uid,o){
 busy=true
 if(!o){resolveAction(uid,o);return}
 const s=state,d=def(actor(s).hand.find(c=>c.uid===uid))
 const placed=d.effect==='land'&&!o.waste
 const target=d.effect==='lock'&&!o.waste?'封锁 '+landAt(s,o.i).name:o.waste?'弃出，无效果':o.dir?label(o):o.t!=null?label(o):o.i!=null?(placed?relic(treasureOf(d)).name:landAt(s,o.i).name):''
 stage('出牌',actor(s).name+'打出「'+d.name+'」'+(target?' → '+target:''),2)
 const zone=o.i!=null&&o.t==null?$('.z'+o.i):null
 const focus=zone||(o.t!=null?$('#p'+o.t):null)
 focus?.classList.add('aim')
 if(!o.waste&&['计策','王牌'].includes(d.type)){
  cutscene(d,actor(s).name,target,()=>resolveAction(uid,o));return
 }
 score.cue('play')
 if(placed&&!fast)score.say(d.id)
 if(!o.waste&&d.effect==='move'&&!s.turn&&!fast)score.say('move')
 const source=s.turn?$('#p'+s.turn):$('.selected')
 const duration=placed?1450:1150
 if(!reduced()){
  const layer=document.createElement('div')
  layer.className='reveal';layer.innerHTML=face(d);document.body.append(layer)
  const frame=(el,scale,r,offset)=>{
   const b=el.getBoundingClientRect()
   return {offset,transform:'translate('+(b.x+b.width/2)+'px,'+(b.y+b.height/2)+'px) translate(-50%,-50%) perspective(620px) rotateY('+(offset===0?-82:offset===.26?12:0)+'deg) rotateX('+(offset===1?54:0)+'deg) rotate('+r+'deg) scale('+scale+')'}
  }
  const board=$('article')
  const end=placed?zone:d.effect==='lock'&&zone?zone:$('.discard')
  const animation=layer.animate([frame(source,.52,-12,0),frame(board,1.05,2,.26),frame(board,1,0,.63),frame(end,placed?.58:.4,0,1)],{duration:fast?duration*.35:duration,easing:'ease-in-out',fill:'both'})
  animation.onfinish=()=>layer.remove()
 }
 later(duration,()=>resolveAction(uid,o))
}
function landImpact(zone){
 if(reduced())return
 zone.classList.add('landed');orbit(zone,'gold',fast?350:780)
 const tile=zone.querySelector('.placed-card')
 const a=zone.getBoundingClientRect(),b=tile.getBoundingClientRect()
 tile.animate([{transform:'translate('+(a.x+a.width/2-b.x-b.width/2)+'px,'+(a.y+a.height/2-b.y-b.height/2)+'px) scale('+(Math.min(innerHeight*.23,innerWidth*.36/.69)*.58/b.height)+')'}, {transform:'scale(1.1)',offset:.76},{}],{duration:fast?180:490,easing:'ease-out'})
 for(let i=0;i<18;i++){
  const dot=document.createElement('span')
  dot.className='spark';zone.append(dot)
  const theta=i*Math.PI/9
  dot.animate([{opacity:1},{opacity:0,transform:'translate('+Math.cos(theta)*a.width*.48+'px,'+Math.sin(theta)*a.height*.5+'px) scale(.3)'}],{duration:fast?240:650+i%4*70,easing:'ease-out'}).onfinish=()=>dot.remove()
 }
}

