// NODE_PATH pointing to a Node installation with sharp, or npm install --no-save sharp
const sharp=require('sharp'),fs=require('node:fs'),crypto=require('node:crypto')
process.chdir(__dirname)
async function build(){
 fs.mkdirSync('lite',{recursive:true})
 const manifest={}
 const paths=['art/table.jpg','art/card.webp',...Array.from({length:15},(_,i)=>'art/'+String(i+1).padStart(2,'0')+'.webp'),...[13,17,18,19,20].map(i=>'art/print/'+i+'.webp')]
 for(const file of paths){
  const table=file.endsWith('jpg'),back=file.endsWith('card.webp'),treasure=/0[789]|10/.test(file)
  const bytes=await sharp(file).resize({width:table?468:back?120:treasure?320:280,withoutEnlargement:true}).webp({quality:table?48:back?65:treasure?65:73,effort:5}).toBuffer()
  const path='lite/'+file.slice(4).replace('/','-').replace('.jpg','.webp')
  fs.writeFileSync(path,bytes)
  manifest[file]=path+'?v='+crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12)
  console.log(file,bytes.length)
 }
 for(const [name,width] of [['box',680],['board',680],['comic',480]]){
  await sharp('promo/'+name+'.webp').resize({width}).webp({quality:71,effort:5}).toFile('promo/'+name+'-small.webp')
 }
 fs.writeFileSync('lite.js','const smallArt='+JSON.stringify(manifest,null,1)+'\n')
}
build().catch(e=>{console.error(e);process.exitCode=1})
