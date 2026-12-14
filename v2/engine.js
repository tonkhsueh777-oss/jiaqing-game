function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const actor=s=>s.players[s.turn], kinds=p=>p.bag.filter(a=>a.length).length
function log(s,msg){s.logs.unshift('第'+s.round+'轮 · '+msg);s.logs.length=Math.min(150,s.logs.length)}
const handLimit=4
function draw(s,p,n){
 n=Math.min(n,handLimit-p.hand.length)
 while(n-->0){
  if(!s.deck.length){s.deck=shuffle(s.bin.splice(0));log(s,'废牌重新洗入牌库')}
  p.hand.push(s.deck.pop())
 }
}
function begin(s){
 if(s.lock?.owner===s.turn){s.bin.push(s.lock.card);s.lock=null;log(s,'镇守解除')}
 const p=actor(s)
 s.drawn=Math.max(0,handLimit-p.hand.length)
 draw(s,p,s.drawn)
}
const seats=['我自己','玩家2','玩家3','玩家4']
function updateSeats(s){
 s.players.forEach((p,t)=>{
  p.name=seats[t]
  // 旧局多摸的牌放回牌库顶，交牌等待时保留一个空位。
  const limit=handLimit-Number(s.pending!=null&&t===s.turn)
  if(p.hand.length>limit){
   while(p.hand.length>limit)s.deck.push(p.hand.pop())
   if(t===s.turn)s.drawn=0
   log(s,p.name+'多出的手牌已放回牌库顶')
  }
 })
 const old=['你','探索者','收藏家','谋略家','一玩家','二玩家','三玩家','四玩家']
 s.logs=s.logs.map(line=>line.replace(/你|探索者|收藏家|谋略家|[一二三四]玩家/g,name=>seats[old.indexOf(name)%4]))
}
function game(n){
 const s={turn:0,round:1,deck:shuffle(catalog.filter(d=>d.effect!='relic').flatMap(copies)),bin:[],land:region.map(()=>null),stock:region.map(i=>copies(relic(i))),players:[],logs:[],winner:null,lock:null,pending:null}
 for(let name of seats.slice(0,n)){
  const p={name,hand:[],pos:-1,bag:region.map(()=>[])}
  draw(s,p,3);s.players.push(p)
 }
 log(s,'洗牌完成，每人发三张牌');begin(s);return s
}
const directionName=dir=>dir===1?'顺时针':'逆时针'
function retreat(s,pos,dir){
 const end=(pos+4+dir)%4
 return pos<0||!s.land[end]?config.emptyPush:end
}
function options(s,e,id){
 if(e==='land'&&s.land.some(c=>c?.id===id))return [{waste:true}]
 const p=actor(s),x=p.pos,a=[]
 for(const i of region){
  // 兼容旧局：缺少的地牌也能替换重复格，原地牌进入废牌堆。
  const replaceable=e==='land'&&s.land[i]&&s.land.some((c,k)=>k!==i&&c?.id===s.land[i].id)
  if(e==='land'&&(!s.land[i]||replaceable) || e==='lock'&&s.land[i] || e==='move'&&s.land[i]&&(x<0?config.start.includes(i):Math.abs(x-i)%2===1) ||
     e==='take'&&x===i&&s.land[i]&&s.stock[treasureAt(s,i)]?.length&&s.lock?.i!==i)a.push({i})
 }
 s.players.forEach((q,t)=>{
  if(t===s.turn)return
  if(['gift','fire','reset'].includes(e)&&q.hand.length || e==='swap'&&q.pos>=0)a.push({t})
  if(e==='push')for(const dir of config.directions)if(retreat(s,q.pos,dir)!=null)a.push({t,dir})
  for(const i of region)if(q.bag[i].length){
   if(e==='return'||e==='steal'&&q.bag[i].length>1)a.push({t,i})
   if(e==='trade')for(const j of region)if(p.bag[j].length>0)a.push({t,i,j})
  }
 })
 return a.length?a:[{waste:true}]
}
const effects={
 land:({s,c,i})=>{if(s.land[i])s.bin.push(s.land[i]);s.land[i]=c},
 move:({p,i})=>p.pos=i,
 take:({s,p,i})=>{const r=treasureAt(s,i);p.bag[r].push(s.stock[r].pop())},
 lock:({s,c,i})=>s.lock={owner:s.turn,card:c,i},
 swap:({p,q})=>[p.pos,q.pos]=[q.pos,p.pos],
 fire:({s,q})=>s.bin.push(...shuffle(q.hand).splice(0,2)),
 gift:({s,t})=>s.pending=t,
 push:({s,q,dir})=>q.pos=retreat(s,q.pos,dir),
 reset:({s,q})=>{const n=q.hand.length;s.bin.push(...q.hand.splice(0));draw(s,q,n)},
 steal:({p,q,i})=>p.bag[i].push(q.bag[i].pop()),
 return:({s,q,i})=>s.stock[i].push(q.bag[i].pop()),
 trade:({p,q,i,j})=>{p.bag[i].push(q.bag[i].pop());q.bag[j].push(p.bag[j].pop())}
}
function finish(s,hold){
 const win=[s.turn,...s.players.keys()].find(t=>kinds(s.players[t])===4)
 if(win!=null){s.winner=win;log(s,s.players[win].name+'集齐四宝，获胜！');return}
 s.ending=true
 if(!hold)advance(s)
}
function advance(s){
 if(!s.ending)return
 delete s.ending
 s.turn=(s.turn+1)%s.players.length
 if(!s.turn)s.round++
 begin(s)
}
function give(s,uid,hold=false){
 if(s.pending==null)return
 const q=s.players[s.pending],k=q.hand.findIndex(c=>c.uid===uid)
 if(k<0)return
 actor(s).hand.push(q.hand.splice(k,1)[0]);log(s,q.name+'交出一张手牌')
 s.pending=null;finish(s,hold)
}
function play(s,uid,choice,hold=false){
 if(s.ending||s.winner!=null||s.pending!=null)return
 const p=actor(s),k=p.hand.findIndex(c=>c.uid===uid)
 if(k<0)return
 const c=p.hand[k],d=def(c),o=d.legal(s).find(x=>JSON.stringify(x)===JSON.stringify(choice))
 if(!o)return
 const {i,t,j,waste}=o,q=s.players[t]
 const removed=d.effect==="fire"&&q?Math.min(2,q.hand.length):0
 p.hand.splice(k,1)
 if(!waste)effects[d.effect]({s,c,p,q,...o})
 if(waste||!['land','lock'].includes(d.effect))s.bin.push(c)
 if(waste)log(s,p.name+'弃出「'+d.name+'」，无效果')
 else if(d.effect==='land')log(s,p.name+'铺设「'+d.name+'」 · '+relic(treasureAt(s,i)).name)
 else if(d.effect==='move')log(s,p.name+'移动到'+landAt(s,i).name+' · '+relic(treasureAt(s,i)).name)
 else if(d.effect==='take'){
  const r=treasureAt(s,i)
  log(s,p.name+'在'+landAt(s,i).name+'取得'+relic(r).name+'，现有 '+p.bag[r].length+' 件 · '+kinds(p)+'/4 种')
 }
 else if(d.effect==='lock')log(s,p.name+'封锁'+landAt(s,i).name+'，暂时不能明察')
 else if(d.effect==='swap')log(s,p.name+'和'+q.name+'互换位置')
 else if(d.effect==='fire')log(s,q.name+'随机弃掉 '+removed+' 张手牌')
 else if(d.effect==='reset')log(s,q.name+'弃掉全部手牌，重新摸取 '+q.hand.length+' 张')
 else if(d.effect==='return')log(s,q.name+'将一张'+relic(i).name+'放回原区')
 else if(d.effect==='gift')log(s,q.name+'须交给'+p.name+'一张手牌')
 else if(d.effect==='trade')log(s,p.name+'用'+relic(j).name+'换取'+q.name+'的'+relic(i).name)
 else if(d.effect==='steal')log(s,p.name+'使用「宝珠花魁」，从'+q.name+'夺取'+relic(i).name+' ×1')
 else if(d.effect==='push')log(s,p.name+'使用「海盗二出海」，'+q.name+directionName(o.dir)+'退至'+landAt(s,q.pos).name)
 else log(s,p.name+'打出「'+d.name+'」'+(waste?'，无效果':(q?' → '+q.name:'')+(j!=null?' · 用'+relic(j).name+'换':'')+(i!=null?' · '+relic(i).name:'')))
 if(s.pending==null)finish(s,hold)
}
