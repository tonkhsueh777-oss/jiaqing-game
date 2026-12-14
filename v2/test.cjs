const fs=require('fs'),assert=require('assert/strict')
eval(['cards','engine','ai'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
function check(s){
 assert(s.players.every(p=>p.hand.length<=4))
 if(s.pending==null&&s.winner==null&&!s.ending)assert.equal(actor(s).hand.length,4)
 const cards=[...s.deck,...s.bin,...s.stock.flat(),...s.land,s.lock?.card,...s.players.flatMap(p=>p.hand.concat(p.bag.flat()))].filter(Boolean)
 assert.equal(cards.length,82);assert.equal(new Set(cards.map(c=>c.uid)).size,82)
 for(let i of region)assert.equal(s.stock[i].length+s.players.reduce((n,p)=>n+p.bag[i].length,0),3)
}
for(const i of region)for(const id of [2,3,4,5]){
 const board=game(3),tile=copies(catalog[id])[0],stock=board.stock[i]
 assert.equal(landAt(board,i),null)
 actor(board).hand=[tile]
 play(board,tile.uid,{i})
 assert.equal(landAt(board,i),catalog[id])
 assert.equal(board.stock[i],stock)
 const r=treasureAt(board,i)
 assert.equal(relic(r).name,['嘉亲王金印','自来火铳','尚方宝剑','麻豆文旦柚'][id-2])
 assert.deepEqual(catalog[id].legal(board),[{waste:true}])
 const p=actor(board)
 p.pos=i;p.hand=[copies(catalog[0])[0]]
 play(board,p.hand[0].uid,{i})
 assert.equal(p.bag[r][0].id,relic(r).id)
 assert.equal(board.stock[r].length,2)
 const pirate=actor(board)
 pirate.hand=[copies(catalog[19])[0]]
 play(board,pirate.hand[0].uid,{t:1,i:r})
 assert.equal(board.stock[r].length,3)
 assert.equal(p.bag[r].length,0)
 assert.equal(landAt(JSON.parse(JSON.stringify(board)),i).name,catalog[id].name)
}
for(const i of region){
 const s=game(3),p=actor(s)
 s.land[i]=copies(catalog[5])[0]
 p.pos=i
 p.hand=copies(catalog[0]).slice(0,3)
 for(let count=1;count<=3;count++){
  assert.deepEqual(options(s,'take'),[{i}])
  play(s,p.hand[0].uid,{i})
  assert.equal(p.bag[3].length,count)
  assert.equal(s.stock[3].length,3-count)
  assert.equal(kinds(p),1)
  assert.equal(p.pos,i)
  for(let j=1;j<=2;j++){
   actor(s).hand=[copies(catalog[0])[j+3]]
   play(s,actor(s).hand[0].uid,{waste:true})
  }
 }
 assert.deepEqual(options(s,'take'),[{waste:true}])
}
for(let n=0;n<=4;n++){
 const s=game(3),p=actor(s)
 s.bin.push(...p.hand.splice(n))
 begin(s)
 assert.equal(s.drawn,4-n)
 check(s)
}
{
 const s=game(3),p=actor(s),q=s.players[1]
 p.hand=[copies(catalog[12])[0],...p.hand.slice(1)]
 play(s,p.hand[0].uid,{t:1})
 const gift=q.hand[0]
 give(s,gift.uid)
 assert.equal(p.hand.length,4)
 assert.equal(q.hand.length,4)
 assert.equal(s.drawn,2)
 for(let j=1;j<=2;j++){
  actor(s).hand=[copies(catalog[0])[j]]
  play(s,actor(s).hand[0].uid,{waste:true})
 }
 assert.equal(s.drawn,0)
 assert.equal(p.hand.length,4)
 assert.equal(p.hand[3],gift)
}
{
 const s=game(4),deck=s.deck.slice()
 actor(s).hand.push(s.deck.pop(),s.deck.pop())
 updateSeats(s)
 assert.deepEqual(s.deck,deck)
 check(s)
}
let a=game(3)
assert.deepEqual(a.players.map(p=>p.hand.length),[4,3,3])
assert.equal(options(a,'move')[0].waste,true)
a.land=[2,3,4,5].map(id=>copies(catalog[id])[0]);actor(a).pos=0
assert.deepEqual(options(a,'move'),[{i:1},{i:3}])
a.lock={i:0};assert(options(a,'take')[0].waste)
assert.equal(retreat(a,0,-1),3)
assert.equal(retreat(a,0,1),1)
assert.deepEqual(game(4).players.map(p=>p.name),['我自己','玩家2','玩家3','玩家4'])
for(const dir of [-1,1]){
 const b=game(3)
 b.land=[2,3,4,5].map(id=>copies(catalog[id])[0])
 b.players[1].pos=0
 const push=catalog.find(d=>d.effect==='push')
 actor(b).hand=copies(push)
 assert.deepEqual(push.legal(b),[{t:1,dir:-1},{t:1,dir:1}])
 play(b,actor(b).hand[0].uid,{t:1,dir})
 assert.equal(b.players[1].pos,dir===1?1:3)
}
for(const d of catalog.filter(d=>d.print)){
 assert.equal(d.count,1)
 assert(fs.existsSync(d.art))
}
// 仅允许夺取对手重复的那一种，自己无需持有或交出圣物。
const jewel=catalog.find(d=>d.effect==='steal')
const table=game(4),[me,one,two,three]=table.players
const card=copies(jewel)[0]
me.hand=[card]
one.bag[0].push(table.stock[0].pop())
assert.deepEqual(jewel.legal(table),[{waste:true}])
two.bag[1]=table.stock[1].splice(0,2)
two.bag[2]=table.stock[2].splice(0,3)
three.bag[3]=table.stock[3].splice(0,2)
assert.deepEqual(jewel.legal(table),[{t:2,i:1},{t:2,i:2},{t:3,i:3}])
play(table,card.uid,{t:1,i:0})
assert.equal(table.turn,0)
const original=two.bag[2].at(-1)
play(table,card.uid,{t:2,i:2})
assert.deepEqual(me.bag[2],[original])
assert.equal(two.bag[2].length,2)
assert.equal(two.bag[1].length,2)
assert.equal(three.bag[3].length,2)
assert.equal(one.bag[0].length,1)
assert.equal(table.turn,1)
const held=game(3)
actor(held).hand=copies(catalog[2])
play(held,"2-0",{i:1},true)
assert.equal(held.turn,0);assert(held.ending)
play(held,"2-1",{i:2},true);assert.equal(held.land[2],null)
const restored=JSON.parse(JSON.stringify(held))
advance(restored);advance(restored)
assert.equal(restored.turn,1);assert.equal(actor(restored).hand.length,4)
const legacy=game(3)
legacy.land=[...copies(catalog[2]).slice(0,2),copies(catalog[3])[0],copies(catalog[4])[0]]
actor(legacy).hand=[copies(catalog[5])[0]]
assert.deepEqual(catalog[5].legal(legacy),[{i:0},{i:1}])
play(legacy,"5-0",{i:1})
assert.equal(legacy.bin.at(-1).uid,"2-1")
assert.deepEqual(region.map(i=>treasureAt(legacy,i)),[2,3,1,0])
const seen=new Set()
for(const id of [10,11]){
 const s=game(3),p=actor(s),q=s.players[1],card=copies(catalog[id])[0]
 p.hand=[card]
 assert.deepEqual(catalog[id].legal(s),[{waste:true}])
 p.bag[2].push(s.stock[2].pop())
 assert.deepEqual(catalog[id].legal(s),[{waste:true}])
 q.bag[3].push(s.stock[3].pop())
 assert.deepEqual(catalog[id].legal(s),[{t:1,i:3,j:2}])
 play(s,card.uid,{t:1,i:3,j:2},true)
 play(s,card.uid,{t:1,i:3,j:2},true)
 assert.deepEqual(p.bag.map(a=>a.length),[0,0,0,1])
 assert.deepEqual(q.bag.map(a=>a.length),[0,0,1,0])
 assert.equal(s.bin.length,1)
}
for(let n of [3,4]){
 let max=0
 for(let k=0;k<100;k++){
  let s=game(n);check(s)
  while(s.winner==null&&s.round<500){
   let {uid,o}=decide(s)
   if(o){
    if(!o.waste)seen.add(def(actor(s).hand.find(c=>c.uid===uid)).effect)
    play(s,uid,o)
   }else give(s,uid)
   check(s)
   if(Math.random()<.05)s=JSON.parse(JSON.stringify(s))
  }
  assert(s.winner!=null);assert.equal(kinds(s.players[s.winner]),4);max=Math.max(max,s.round)
 }
 console.log(n,max)
}
console.log(seen);assert.equal(seen.size,12)
`)
