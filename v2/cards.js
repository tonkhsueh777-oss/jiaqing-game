const config={start:[0,1,2,3],directions:[-1,1],emptyPush:null,relicIds:[7,8,6,9]}
// 库存、宝库沿用原存档的圣物序号，不再用格号索引。
const treasureByLand={'台南府城':2,'艋舺':1,'诸罗大营':0,'麻豆古镇':3}
const prints={return:13,reset:17,lock:18,push:19,steal:20}
const catalog=[
 ['明察',19,'每张取一件。有库存就能留在原地再次明察，取得同种圣物。起点或封锁区无效。','take','自身'],
 ['巡游',29,'沿环线走到相邻的已铺地区。起点可任选已铺地区。','move','地图'],
 ...['台南府城','艋舺','诸罗大营','麻豆古镇'].map(n=>[n,3,'在任意空格铺设此地牌，同名地牌只能铺一次。','land','地图']),
 ...['嘉亲王金印','尚方宝剑','自来火铳','麻豆文旦柚'].map(n=>[n,3,'集齐四种圣物立即获胜。','relic','收藏']),
 ...['嘉庆令','王德禄令'].map(n=>[n,1,'指定一名有圣物的对手，各拿一件圣物强制交换。双方各有一件即可，由出牌者选择。','trade','交换']),
 ['恶霸王豹',1,'指定对手，由对方选一张手牌交给你。下回合若已有四张，跳过摸牌。','gift'],
 ['火烧百顺楼',1,'随机弃掉对手两张手牌，不足则全部弃掉。','fire'],
 ['假绿菊花',1,'与不在起点的对手互换位置。','swap'],
 ['海盗二出海',1,'指定一名对手，选择逆时针或顺时针击退一格，只能退到已铺地牌的地区。','push'],
 ['火铳哑火',1,'对手弃掉所有手牌，再摸回相同张数。','reset'],
 ['双将镇守',1,'封锁一个已铺地区，直到你下回合开始时解除。期间不可明察。','lock','地图'],
 ['宝珠花魁',1,'指定一名宝库区内拥有重复圣物的对手，直接夺取其1张重复圣物放入己方宝库区。','steal','圣物'],
 ['大海盗蔡牵',1,'将对手一件圣物放回原堆。','return','圣物']
].map(([name,count,desc,effect,target='对手'],id)=>({id,name,count,desc,effect,target,
 type:({take:'明察',move:'巡游',land:'地牌',relic:'圣物',trade:'王牌'})[effect]||'计策',
 print:prints[effect],
 art:prints[effect]?'art/print/'+prints[effect]+'.webp':'art/'+String(id+1).padStart(2,'0')+'.webp',
 legal:s=>options(s,effect,id)}))
const region=[0,1,2,3], relic=i=>catalog[config.relicIds[i]], def=c=>catalog[c.id]
const copies=d=>Array.from({length:d.count},(_,i)=>({id:d.id,uid:d.id+'-'+i}))


const landAt=(s,i)=>s.land[i]?def(s.land[i]):null

const treasureOf=place=>treasureByLand[place?.name]
const treasureAt=(s,pos)=>treasureOf(landAt(s,pos))
const positionOf=(s,r)=>region.find(pos=>treasureAt(s,pos)===r)
for(const d of catalog)if(d.effect==='land')d.desc+='明察可获得'+relic(treasureOf(d)).name+'。'
