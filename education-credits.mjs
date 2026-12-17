import fs from 'node:fs'
const stones=JSON.parse(fs.readFileSync('src/stones.json')).filter(s=>!['Chrysotile','Actinolite','Inderite','Proustite','Richterite'].includes(s.name))
const clean=v=>v?.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
for(let i=0;i<stones.length;i+=10){
 const group=stones.slice(i,i+10)
 const title=s=>decodeURIComponent(s.file.split('/wiki/')[1]).replaceAll('_',' ')
 const params=new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'extmetadata',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl',titles:group.map(title).join('|')})
 try{
 const r=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{headers:{'User-Agent':'SoneGemsEducation/1.0 (https://sonegems.store/contact)'},signal:AbortSignal.timeout(10000)})
 const pages=Object.values((await r.json()).query.pages)
 for(const s of group){
 const m=pages.find(p=>p.title===title(s))?.imageinfo?.[0]?.extmetadata
 if(m){s.credit=clean(m.Artist?.value);s.license=clean(m.LicenseShortName?.value);s.terms=m.LicenseUrl?.value}
 }
 }catch{console.log('missing',i)}
}
console.log(stones.length,stones.filter(s=>s.license).length)
fs.writeFileSync('src/stones.json',JSON.stringify(stones,null,2))
