import fs from "node:fs"
const stones=JSON.parse(fs.readFileSync("src/stones.json"))
const extra="Actinolite Albite Almandine Andalusite Andesine Anhydrite Aragonite Astrophyllite Aventurine Azurite Baryte Benitoite Brazilianite Bronzite Calcite Cancrinite Cassiterite Celestine_(mineral) Cerussite Chiastolite Chrysotile Clinohumite Clinozoisite Cuprite Datolite Diaspore Dumortierite Ekanite Epidote Eudialyte Feldspar Fire_agate Fluorapatite Gahnite Goethite Hackmanite Howlite Hiddenite Hypersthene Idocrase Inderite Jadeite Labradorite Lazulite Lazurite Leucite Magnesite Maw_sit_sit Microcline Moldavite Moonstone_(gemstone) Natrolite Nuummite Orthoclase Painite Pectolite Petalite Pietersite Prehnite Proustite Rhodochrosite Richterite Schorl Selenite_(mineral) Seraphinite Shattuckite Sillimanite Smithsonite Spessartine Spodumene Staurolite Sugilite Taaffeite Thomsonite Titanite Topaz Tremolite Unakite Vivianite Willemite Zincite".split(" ")
for(const n of extra){
 const name=n.replaceAll('_',' ').split(' (')[0]
 if(stones.some(s=>s.name===name))continue
 try{
 const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+n,{headers:{'User-Agent':'SoneGemsEducation/1.0 (https://sonegems.store/contact)'},signal:AbortSignal.timeout(5000)})
 if(r.status===429)break
 const d=await r.json()
 if(d.type==='standard'&&d.thumbnail&&d.originalimage?.source.startsWith('https://upload.wikimedia.org/wikipedia/commons/')&&d.description&&!stones.some(s=>s.url===d.content_urls.desktop.page)){
 stones.push({name,detail:d.description,url:d.content_urls.desktop.page,img:d.thumbnail.source.split('?')[0],file:'https://commons.wikimedia.org/wiki/File:'+d.originalimage.source.split('?')[0].split('/').pop()})
 fs.writeFileSync('src/stones.json',JSON.stringify(stones,null,2))
 }
 }catch{}
 await new Promise(r=>setTimeout(r,350))
}
console.log(stones.length)
