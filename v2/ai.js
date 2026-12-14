function decide(s){
 if(s.pending!=null){
  const q=s.players[s.pending]
  return {uid:q.hand.find(c=>def(c).effect==='land'&&s.land.some(x=>x?.id===c.id))?.uid||q.hand[0].uid}
 }
 const p=actor(s),need=i=>{const r=treasureAt(s,i);return r!=null&&!p.bag[r].length&&s.stock[r].length&&s.lock?.i!==i}
 const moves=p.hand.flatMap(c=>def(c).legal(s).map(o=>{
  const {i,t,j}=o,q=s.players[t],e=def(c).effect
  const threat=q?kinds(q)*7+(s.turn===3?10:0):0
  let score=0
  if(o.waste)score=e==='land'?-1:e==='take'?-9:-4
  else if(e==='take')score=need(i)?120:38
  else if(e==='trade')score=i===j?0:(!p.bag[i].length?45:4)+(p.bag[j].length>1?65:0)-(kinds(q)===3&&!q.bag[j].length&&q.bag[i].length>1?120:0)
  else if(e==='steal')score=!p.bag[i].length?110:18
  else if(e==='land')score=(s.land.every(x=>!x)?99:s.turn===1?70:48)+(!p.bag[treasureOf(def(c))].length?5:0)
  else if(e==='move')score=need(i)?75+(s.turn===2?9:0):region.some(need)?45:22
  else if(e==='swap')score=need(q.pos)?70:10
  else if(e==='lock')score=s.players.some(a=>a!==p&&a.pos===i&&!a.bag[treasureAt(s,i)].length)?49:5
  else if(e==='return')score=threat+(q.bag[i].length===1?50:20)
  else score=threat+(e==='reset'?4:27)
  return {uid:c.uid,o,score:score+Math.random()*3}
 }))
 return moves.sort((a,b)=>b.score-a.score)[0]
}
