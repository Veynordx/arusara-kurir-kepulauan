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
    let kind='palm';
    if(s.theme==='mangrove') kind=r()<.8?'mangrove':'palm';
    else if(s.theme==='rice') kind=r()<.45?'hut':'palm';
    else if(s.theme==='volcano') kind=r()<.5?'rock':'pine';
    else kind=r()<.72?'house':'palm';
    DECOR.push({kind,x,y,s:.8+r()*.55,seed:r()*10,isl:ii});
  }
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
