// Arusara world data: five islands in a 2400x2400 sea.
const WORLD = 2400;
const ISLANDS = [
 {name:'Pelabuhan Arus', x:520, y:1780, rx:430, ry:300, theme:'port',   sand:'#f2ddae', land:'#7fbf5a', dark:'#4e8f3a'},
 {name:'Hutan Bakau',    x:560, y:620,  rx:380, ry:330, theme:'mangrove',sand:'#e8d8a8', land:'#3f9e63', dark:'#1f6e45'},
 {name:'Gunung Bara',    x:1280,y:520,  rx:400, ry:340, theme:'volcano', sand:'#d9c9a3', land:'#6fae56', dark:'#3d3d3d'},
 {name:'Sawah Teras',    x:1820,y:1050, rx:430, ry:360, theme:'rice',    sand:'#f2ddae', land:'#8fd14f', dark:'#4e9e3a'},
 {name:'Pasar Malam',    x:1750,y:1900, rx:460, ry:320, theme:'market',  sand:'#f6e3b4', land:'#79b657', dark:'#8a5a2b'},
];
// docks sit on each island's shore facing the straits
const DOCKS = ISLANDS.map((s,i)=>({island:i, x:s.x+s.rx*0.82, y:s.y+s.ry*0.35}));
// deterministic scatter so every visit looks the same
function rng(seed){let a=seed>>>0;return()=>{a=a*1664525+1013904223>>>0;return a/4294967296}}
const DECOR=[];
ISLANDS.forEach((s,ii)=>{
  const r=rng(1000+ii*77);
  const n = s.theme==='market'||s.theme==='port'?46:70;
  for(let i=0;i<n;i++){
    const ang=r()*Math.PI*2, rad=Math.sqrt(r())*0.82;
    const x=s.x+Math.cos(ang)*s.rx*rad, y=s.y+Math.sin(ang)*s.ry*rad;
    let kind='palm';const u=r();
    if(s.theme==='mangrove') kind=u<.8?'mangrove':'palm';
    else if(s.theme==='rice') kind=u<.38?'hut':'palm';
    else if(s.theme==='volcano') kind=u<.5?'rock':'pine';
    else if(s.theme==='market') kind=u<.46?'stall':u<.76?'house':'palm';
    else kind=u<.62?'house':u<.78?'crate':'palm';
    DECOR.push({kind,x,y,s:.8+r()*.55,seed:r()*10,isl:ii});
  }
});
// Village paths: each house/stall/hut links to its nearest neighbour and the
// island plaza, so settlements read as connected villages, not scattered boxes.
const PATHS=[];
ISLANDS.forEach((s,ii)=>{
  const homes=DECOR.filter(d=>d.isl===ii&&['house','hut','stall'].includes(d.kind));
  homes.forEach((h,i)=>{
    let best=null,bd=1e18;
    homes.forEach((o,j)=>{if(i!==j){const d=(h.x-o.x)**2+(h.y-o.y)**2;
      if(d<bd){bd=d;best=o;}}});
    if(best&&bd<520*520)PATHS.push({x1:h.x,y1:h.y+14,x2:best.x,y2:best.y+14,seed:h.seed});
    if(i%2===0)PATHS.push({x1:h.x,y1:h.y+14,x2:s.x,y2:s.y+26,seed:h.seed+3});
  });
});
// Deterministic ground detail: grass patches, flower dots, coast rocks.
const PATCHES=[],FLOWERS=[],COASTROCKS=[];
ISLANDS.forEach((s,ii)=>{
  const r=rng(7000+ii*131);
  for(let i=0;i<26;i++){const a=r()*6.283,rad=Math.sqrt(r())*.8;
    PATCHES.push({x:s.x+Math.cos(a)*s.rx*rad,y:s.y+Math.sin(a)*s.ry*rad,
      rx:34+r()*86,ry:18+r()*44,rot:r()*3.14,light:r()<.5,isl:ii});}
  for(let i=0;i<70;i++){const a=r()*6.283,rad=Math.sqrt(r())*.84;
    FLOWERS.push({x:s.x+Math.cos(a)*s.rx*rad,y:s.y+Math.sin(a)*s.ry*rad,
      c:['#ffd166','#ff6b9d','#ffffff','#ff9f43'][Math.floor(r()*4)],isl:ii});}
  for(let i=0;i<11;i++){const a=r()*6.283,k=1.07+r()*.15;
    COASTROCKS.push({x:s.x+Math.cos(a)*s.rx*k,y:s.y+Math.sin(a)*s.ry*k,
      s:.34+r()*.62,seed:r()*10});}
});
const SHELLS=[];
// 12 glowing shells spread over all five coasts (3-2-2-2-3)
{const r=rng(4242);const perIsland=[3,2,2,2,3];
 ISLANDS.forEach((s,ii)=>{for(let i=0;i<perIsland[ii];i++){
  const ang=r()*Math.PI*2;SHELLS.push({x:s.x+Math.cos(ang)*s.rx*.93,y:s.y+Math.sin(ang)*s.ry*.93,got:false});}});}
function landAt(x,y){ // 0 water, else island index+1; ellipse test with soft shore
  for(let i=0;i<ISLANDS.length;i++){const s=ISLANDS[i];
    const d=((x-s.x)/s.rx)**2+((y-s.y)/s.ry)**2; if(d<1)return i+1;}
  return 0;
}
function shoreDist(x,y){let m=1e9;for(const s of ISLANDS){
  const d=Math.sqrt(((x-s.x)/s.rx)**2+((y-s.y)/s.ry)**2);m=Math.min(m,Math.abs(d-1)*Math.min(s.rx,s.ry));}return m;}
