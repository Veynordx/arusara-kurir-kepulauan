// All art is procedural canvas: sea, islands, decor, people, boat, sky tint.
// v2 visual polish: wobbly coasts, foam, coast rocks, village paths, varied
// houses, market stalls, landmarks, and stateless deterministic particles
// (pure functions of time, so ?shot= frames always catch them).
function mix(a,b,k){const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  const A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')})`;}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);
  const f=v=>Math.max(0,Math.min(255,v+amt));
  return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
// Own deterministic coast wobble: layered sines, stable across frames/shots.
function wob(a,seed){return 1+.030*Math.sin(3*a+seed)+.021*Math.sin(5*a+seed*2.7)
  +.013*Math.sin(9*a+seed*5.1)+.008*Math.sin(15*a+seed*9.3);}
function blobPath(c,s,k,seed){c.beginPath();
  for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,w=wob(a,seed)*k;
    const x=s.x+Math.cos(a)*s.rx*w,y=s.y+Math.sin(a)*s.ry*w;
    i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();}
function blob(c,s,k,seed,col){blobPath(c,s,k,seed);c.fillStyle=col;c.fill();}

function drawWorld(c,cam,t,day,player){
  const W=c.canvas.width,H=c.canvas.height;
  const sun=Math.max(0,Math.sin(day*Math.PI*2));
  const grad=c.createLinearGradient(0,0,W*.35,H);
  grad.addColorStop(0,mix('#0a4d68','#1fc2bd',sun));
  grad.addColorStop(.55,mix('#083f5c','#1199ad',sun));
  grad.addColorStop(1,mix('#052a42','#0b7595',sun));
  c.fillStyle=grad;c.fillRect(0,0,W,H);
  c.save();c.translate(W/2,H/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  drawSea(c,t,sun);
  ISLANDS.forEach((s,i)=>drawIsland(c,s,i,t));
  for(const r of COASTROCKS)drawCoastRock(c,r,t);
  for(const s of ISLANDS)drawBanner(c,s);
  for(const d of DOCKS)drawDock(c,d);
  drawTerraces(c,ISLANDS[3],t);drawVolcano(c,ISLANDS[2],t);
  drawPaths(c);
  const sorted=[...DECOR].sort((a,b)=>a.y-b.y);
  for(const d of sorted)drawDecor(c,d,t,day);
  drawLighthouse(c,ISLANDS[0],t,day);
  for(const sh of SHELLS)if(!sh.got)drawShell(c,sh,t);
  drawLanterns(c,t,day);
  drawMarketGate(c,ISLANDS[4],t,day);
  drawFireflies(c,t,day);
  if(player&&player.boat)drawWake(c,player,t);
  for(const n of NPCS){drawPerson(c,n.x,n.y,n.color,n.hat,t,0);drawNameTag(c,n);}
  c.restore();
}
function drawSea(c,t,sun){
  // broad current bands drifting slowly
  for(let i=0;i<16;i++){
    const x=(i*463+Math.sin(t*.07+i)*60)%WORLD,y=(i*719)%WORLD;
    c.save();c.translate(x,y);c.rotate(.5+((i*37)%10)/14);
    ellipse(c,0,0,300+((i*53)%260),34+((i*29)%30),
      i%2?'rgba(255,255,255,.045)':'rgba(0,40,70,.06)');c.restore();}
  // wave sparkles, two sizes
  c.lineCap='round';
  for(let i=0;i<150;i++){const x=(i*397+t*20)%WORLD,y=(i*613+((i*37)%140))%WORLD;
    if(landAt(x,y))continue;const w=11+((i*13)%22);
    c.strokeStyle=`rgba(255,255,255,${.16+((i*7)%10)/38})`;
    c.lineWidth=2.4;c.beginPath();c.arc(x,y,w,Math.PI*1.12,Math.PI*1.78);c.stroke();}
  for(let i=0;i<70;i++){const x=(i*811+200-t*13)%WORLD,y=(i*389+90)%WORLD;
    if(x<0||landAt(x,y))continue;
    c.fillStyle=`rgba(210,250,255,${.25+.3*sun})`;
    c.beginPath();c.arc(x,y,2.2,0,7);c.fill();}
}
function drawIsland(c,s,ii,t){
  const seed=ii*2.39+1.7;
  blob(c,s,1.16,seed,'rgba(64,224,208,.20)');          // shallow reef halo
  blob(c,s,1.085,seed,'rgba(140,240,220,.26)');
  // animated foam edge
  blobPath(c,s,1.038,seed);c.strokeStyle='rgba(255,255,255,.42)';
  c.lineWidth=4;c.setLineDash([17,30]);c.lineDashOffset=-t*26;c.stroke();
  blobPath(c,s,1.012,seed);c.strokeStyle='rgba(255,255,255,.28)';
  c.lineWidth=3;c.setLineDash([11,34]);c.lineDashOffset=t*18;c.stroke();
  c.setLineDash([]);
  blob(c,s,1,seed,s.sand);                              // beach
  blob(c,s,.955,seed,shade(s.sand,-16));                // wet sand ring
  blob(c,s,.90,seed,s.land);                            // grass
  blob(c,s,.62,seed+4,shade(s.land,14));                // sunlit heart
  for(const p of PATCHES)if(p.isl===ii){c.save();c.translate(p.x,p.y);c.rotate(p.rot);
    ellipse(c,0,0,p.rx,p.ry,p.light?'rgba(255,255,190,.13)':'rgba(0,70,20,.13)');
    c.restore();}
  for(const f of FLOWERS)if(f.isl===ii){c.fillStyle=f.c;
    c.beginPath();c.arc(f.x,f.y,2.6,0,7);c.fill();}
}
function drawBanner(c,s){
  c.font='800 30px Georgia';c.textAlign='center';
  const w=c.measureText(s.name).width+40;
  c.fillStyle='rgba(6,48,62,.68)';roundRect(c,s.x-w/2,s.y-s.ry-50,w,42,13);c.fill();
  c.strokeStyle='rgba(255,209,102,.85)';c.lineWidth=2.5;
  roundRect(c,s.x-w/2,s.y-s.ry-50,w,42,13);c.stroke();
  c.fillStyle='#ffe9b0';c.fillText(s.name,s.x,s.y-s.ry-20);
}
function drawCoastRock(c,r,t){
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;
  c.beginPath();c.ellipse(r.x,r.y+6*r.s,30*r.s,10*r.s,0,.15*Math.PI,.9*Math.PI);c.stroke();
  c.save();c.translate(r.x,r.y);c.scale(r.s,r.s);
  c.fillStyle='#7d7d8c';c.beginPath();c.moveTo(-24,8);c.lineTo(-13,-18);
  c.lineTo(4,-27);c.lineTo(22,-8);c.lineTo(26,8);c.closePath();c.fill();
  c.fillStyle='#a7a7b8';c.beginPath();c.moveTo(-13,-18);c.lineTo(4,-27);
  c.lineTo(10,-4);c.lineTo(-6,6);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.75)';ellipse(c,-2,-20,9,3.4,'rgba(255,255,255,.75)');
  c.restore();}
function drawPaths(c){
  c.lineCap='round';
  for(const p of PATHS){const mx=(p.x1+p.x2)/2+Math.sin(p.seed*7)*26,
      my=(p.y1+p.y2)/2+Math.cos(p.seed*5)*20;
    c.strokeStyle='rgba(146,104,52,.55)';c.lineWidth=15;c.beginPath();
    c.moveTo(p.x1,p.y1);c.quadraticCurveTo(mx,my,p.x2,p.y2);c.stroke();
    c.strokeStyle='rgba(238,214,160,.9)';c.lineWidth=10;c.beginPath();
    c.moveTo(p.x1,p.y1);c.quadraticCurveTo(mx,my,p.x2,p.y2);c.stroke();}
  // village plazas
  for(const ii of[0,3,4]){const s=ISLANDS[ii];
    ellipse(c,s.x,s.y+26,74,40,'rgba(238,214,160,.95)');
    ellipse(c,s.x,s.y+26,58,30,'rgba(222,190,128,.95)');
    c.strokeStyle='rgba(146,104,52,.6)';c.lineWidth=3;
    c.beginPath();c.ellipse(s.x,s.y+26,74,40,0,0,7);c.stroke();}
}
function drawDock(c,d){c.save();c.translate(d.x,d.y);c.rotate(.5);
  c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-6,-58,96,14);
  c.fillStyle='#9a6a35';c.fillRect(-10,-74,104,18);
  c.fillStyle='#7c5325';for(let i=0;i<6;i++)c.fillRect(-6+i*18,-74,4,18);
  c.fillStyle='#5b3418';c.fillRect(80,-62,9,38);c.fillRect(4,-62,9,34);
  c.fillStyle='#c75146';c.beginPath();c.arc(84,-66,6,0,7);c.fill();
  c.restore();
  // moored skiff beside every dock
  c.save();c.translate(d.x+86,d.y+34);c.rotate(.9+Math.sin(d.island*3)*.2);
  ellipse(c,0,8,38,9,'rgba(0,0,0,.2)');
  c.fillStyle='#2a9d8f';c.beginPath();c.moveTo(-38,-4);c.quadraticCurveTo(0,18,42,-3);
  c.lineTo(32,-13);c.lineTo(-30,-13);c.closePath();c.fill();
  c.fillStyle='#fff3d6';c.fillRect(-30,-16,62,5);c.restore();}
function drawTerraces(c,s,t){
  for(let i=6;i>0;i--){const k=i/7;
    const ring={x:s.x+46,y:s.y+36,rx:s.rx*.80*k,ry:s.ry*.76*k};
    blob(c,ring,1,3.1+i*.8,i%2?'#a8e063':'#74cf4e');
    blobPath(c,ring,1,3.1+i*.8);c.strokeStyle='rgba(120,82,36,.55)';
    c.lineWidth=4;c.stroke();
    c.strokeStyle='rgba(190,245,255,.65)';c.lineWidth=3.4;
    c.beginPath();c.ellipse(ring.x,ring.y,ring.rx*.93,ring.ry*.93,0,.35,2.5);c.stroke();}
}
function drawVolcano(c,s,t){
  ellipse(c,s.x,s.y+96,214,34,'rgba(0,0,0,.16)');
  c.fillStyle='#5a4a42';c.beginPath();c.moveTo(s.x-205,s.y+100);c.lineTo(s.x,s.y-225);
  c.lineTo(s.x+205,s.y+100);c.closePath();c.fill();
  c.fillStyle='#7d675c';c.beginPath();c.moveTo(s.x-205,s.y+100);c.lineTo(s.x,s.y-225);
  c.lineTo(s.x-34,s.y+100);c.closePath();c.fill();
  c.strokeStyle='rgba(60,44,38,.7)';c.lineWidth=5;
  for(let i=-2;i<3;i++){c.beginPath();c.moveTo(s.x+i*14,s.y-196);
    c.quadraticCurveTo(s.x+i*52,s.y-60,s.x+i*76,s.y+92);c.stroke();}
  const pulse=.75+Math.sin(t*2.4)*.25;
  const g=c.createRadialGradient(s.x,s.y-218,4,s.x,s.y-218,86);
  g.addColorStop(0,`rgba(255,150,60,${.75*pulse})`);g.addColorStop(1,'rgba(255,90,30,0)');
  c.fillStyle=g;c.beginPath();c.arc(s.x,s.y-218,86,0,7);c.fill();
  ellipse(c,s.x,s.y-220,50,17,'#ff6b35');ellipse(c,s.x,s.y-223,30,10,'#ffd166');
  c.strokeStyle='#ff7b33';c.lineWidth=11;c.lineCap='round';c.beginPath();
  c.moveTo(s.x+9,s.y-212);c.quadraticCurveTo(s.x+66,s.y-96,s.x+44,s.y+48);c.stroke();
  c.strokeStyle='#ffd166';c.lineWidth=4;c.beginPath();
  c.moveTo(s.x+9,s.y-212);c.quadraticCurveTo(s.x+66,s.y-96,s.x+44,s.y+48);c.stroke();
  for(let i=0;i<5;i++){const yy=s.y-258-((t*26+i*34)%150);
    c.fillStyle=`rgba(245,245,245,${.55-i*.09})`;c.beginPath();
    c.arc(s.x+Math.sin(t*.8+i*1.7)*20,yy,21+i*9,0,7);c.fill();}
}
const ROOFS=['#c75146','#e07a3f','#a63d40','#d95d39','#2a9d8f','#4361ee','#9b5de5','#8a5a2b'];
const WALLS=['#fff3d6','#ffe0b5','#ffd6d6','#d6f0ff','#e6ffd6','#fff0f6'];
const CANOPY=['#e63946','#f4a259','#2a9d8f','#4361ee','#f15bb5','#ffb703','#7209b7','#06d6a0'];
function drawDecor(c,d,t,day){c.save();c.translate(d.x,d.y);c.scale(d.s,d.s);
  const night=Math.max(0,-Math.sin(day*Math.PI*2));
  if(d.kind==='palm'||d.kind==='mangrove'){
    ellipse(c,6,5,30,8,'rgba(0,0,0,.16)');
    c.strokeStyle=d.kind==='palm'?'#8a5a2b':'#4a3520';c.lineWidth=7;c.lineCap='round';
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(8,-34,20,-58);c.stroke();
    if(d.kind==='mangrove'){c.lineWidth=4;for(let i=-2;i<3;i++){c.beginPath();
      c.moveTo(0,-6);c.lineTo(i*14,13);c.stroke();}}
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2+Math.sin(t*1.4+d.seed)*.06;
      c.strokeStyle=i%2?(d.kind==='palm'?'#35b558':'#238a56'):(d.kind==='palm'?'#238a3f':'#175f3d');
      c.lineWidth=6;c.beginPath();c.moveTo(20,-58);
      c.quadraticCurveTo(20+Math.cos(a)*36,-58+Math.sin(a)*21-15,
        20+Math.cos(a)*56,-58+Math.sin(a)*32+9);c.stroke();}
    c.fillStyle='#6e451f';c.beginPath();c.arc(15,-52,6,0,7);c.arc(26,-50,6,0,7);c.fill();
  }else if(d.kind==='house'||d.kind==='hut')drawHouse(c,d,night);
  else if(d.kind==='stall')drawStall(c,d,night,t);
  else if(d.kind==='crate'){
    ellipse(c,2,6,34,9,'rgba(0,0,0,.18)');
    c.fillStyle='#b07a3f';c.fillRect(-26,-26,34,32);c.fillRect(2,-18,28,24);
    c.strokeStyle='#7c5325';c.lineWidth=3;c.strokeRect(-26,-26,34,32);c.strokeRect(2,-18,28,24);
    c.beginPath();c.moveTo(-26,-26);c.lineTo(8,6);c.moveTo(8,-26);c.lineTo(-26,6);c.stroke();
    c.fillStyle='#8a5a2b';c.beginPath();c.ellipse(20,2,11,14,0,0,7);c.fill();
    c.strokeStyle='#5b3418';c.beginPath();c.ellipse(20,-4,11,4,0,0,7);c.stroke();
    c.fillStyle='#e63946';c.beginPath();c.arc(-9,-32,7,0,7);c.fill();
    c.fillStyle='#ffd166';c.beginPath();c.arc(3,-30,6,0,7);c.fill();
  }else if(d.kind==='pine'){
    ellipse(c,3,4,24,7,'rgba(0,0,0,.16)');
    c.fillStyle='#6e451f';c.fillRect(-4,-16,8,18);
    for(let i=0;i<3;i++){c.fillStyle=['#175f3d','#1f7a4d','#2b9e5f'][i];
      c.beginPath();c.moveTo(-27+i*6,-13-i*21);c.lineTo(0,-50-i*21);
      c.lineTo(27-i*6,-13-i*21);c.closePath();c.fill();}
  }else{ // rock
    ellipse(c,2,6,27,8,'rgba(0,0,0,.16)');
    c.fillStyle='#83838f';c.beginPath();c.moveTo(-25,5);c.lineTo(-12,-25);
    c.lineTo(14,-31);c.lineTo(27,5);c.closePath();c.fill();
    c.fillStyle='#b0b0bc';c.beginPath();c.moveTo(-12,-25);c.lineTo(14,-31);
    c.lineTo(7,1);c.lineTo(-16,1);c.closePath();c.fill();
    c.fillStyle='rgba(255,120,60,.8)';c.beginPath();c.arc(8,-14,3.4,0,7);c.fill();
  }
  c.restore();}
function drawHouse(c,d,night){
  const wall=WALLS[Math.floor(d.seed)%6],roof=ROOFS[Math.floor(d.seed*2.3)%8];
  const style=Math.floor(d.seed*3.7)%3,stilts=d.seed%1>.62;
  ellipse(c,5,stilts?16:6,44,12,'rgba(0,0,0,.18)');
  if(stilts){c.strokeStyle='#6e451f';c.lineWidth=5;
    for(const lx of[-26,-9,9,26]){c.beginPath();c.moveTo(lx,-6);c.lineTo(lx,16);c.stroke();}}
  const base=stilts?-10:4;
  c.fillStyle=wall;c.fillRect(-33,base-38,66,42);
  c.fillStyle='rgba(0,0,0,.10)';c.fillRect(12,base-38,21,42);
  c.strokeStyle='rgba(120,80,40,.45)';c.lineWidth=2;c.strokeRect(-33,base-38,66,42);
  // roof variants: gable / hip / tiered joglo
  c.fillStyle=roof;c.beginPath();
  if(style===0){c.moveTo(-45,base-36);c.lineTo(0,base-74);c.lineTo(45,base-36);}
  else if(style===1){c.moveTo(-46,base-36);c.lineTo(-20,base-64);c.lineTo(20,base-64);c.lineTo(46,base-36);}
  else{c.moveTo(-46,base-36);c.lineTo(-24,base-56);c.lineTo(24,base-56);c.lineTo(46,base-36);}
  c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.20)';c.beginPath();
  c.moveTo(style===0?0:-20,base-(style===0?74:64));c.lineTo(0,base-36);
  c.lineTo(-45,base-36);c.closePath();c.fill();
  if(style===2){c.fillStyle=shade(roof.startsWith('#')?roof:'#c75146',-26);
    c.beginPath();c.moveTo(-27,base-54);c.lineTo(0,base-82);c.lineTo(27,base-54);
    c.closePath();c.fill();
    c.fillStyle='#ffd166';c.beginPath();c.arc(0,base-84,4,0,7);c.fill();}
  if(d.seed%1<.3){c.fillStyle='#9a6a5a';c.fillRect(20,base-70,10,20);} // chimney
  // door, windows with shutters, awning
  c.fillStyle='#5b3418';roundRect(c,-8,base-24,16,28,5);c.fill();
  c.fillStyle='#ffd166';c.beginPath();c.arc(4,base-11,2.2,0,7);c.fill();
  for(const wx of[-27,15]){c.fillStyle=roof;c.fillRect(wx-4,base-29,4,15);c.fillRect(wx+13,base-29,4,15);
    c.fillStyle=night>.22?'#ffd166':'#aee6f5';c.fillRect(wx,base-29,13,15);
    c.strokeStyle='rgba(91,52,24,.7)';c.lineWidth=1.6;c.strokeRect(wx,base-29,13,15);}
  if(d.seed%1>.45){for(let i=0;i<5;i++){c.fillStyle=i%2?'#ffffff':roof;
    c.beginPath();c.moveTo(-16+i*6.4,base-27);c.lineTo(-9.6+i*6.4,base-27);
    c.lineTo(-11+i*6.4,base-19);c.lineTo(-17.4+i*6.4,base-19);c.closePath();c.fill();}}
  // fence + flowers out front
  c.strokeStyle='#a97c50';c.lineWidth=3;
  for(let i=0;i<5;i++){c.beginPath();c.moveTo(-36+i*9,base+6);c.lineTo(-36+i*9,base+15);c.stroke();}
  c.beginPath();c.moveTo(-38,base+10);c.lineTo(2,base+10);c.stroke();
  for(let i=0;i<4;i++){c.fillStyle=CANOPY[(Math.floor(d.seed)+i)%8];
    c.beginPath();c.arc(-32+i*10,base+17,3,0,7);c.fill();}
  if(night>.2){const g=c.createRadialGradient(0,base-18,4,0,base-18,70);
    g.addColorStop(0,`rgba(255,209,102,${.5*night})`);g.addColorStop(1,'rgba(255,209,102,0)');
    c.fillStyle=g;c.beginPath();c.arc(0,base-18,70,0,7);c.fill();}
}
function drawStall(c,d,night,t){
  const col=CANOPY[Math.floor(d.seed*1.7)%8];
  ellipse(c,4,10,46,12,'rgba(0,0,0,.20)');
  c.strokeStyle='#6e451f';c.lineWidth=5;c.lineCap='round';
  for(const px of[-34,34]){c.beginPath();c.moveTo(px,-44);c.lineTo(px,10);c.stroke();}
  // counter + goods piles (fruit / spice mounds)
  c.fillStyle='#8a5a2b';c.fillRect(-38,-16,76,26);
  c.fillStyle='#a97c50';c.fillRect(-38,-16,76,7);
  const goods=['#ff6b35','#ffd166','#06d6a0','#e63946','#9b5de5','#ff9f43'];
  for(let i=0;i<6;i++){const gx=-29+i*11.6;
    c.fillStyle=goods[(Math.floor(d.seed)+i)%6];
    c.beginPath();c.arc(gx,-19,6.4,Math.PI,0);c.fill();
    c.beginPath();c.arc(gx-3,-24,3.4,0,7);c.arc(gx+3,-25,3.4,0,7);c.fill();}
  c.fillStyle='#5b3418';c.fillRect(-30,12,20,13);c.fillRect(14,12,20,13);
  // striped scalloped canopy
  for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff8e7':col;c.beginPath();
    const x0=-46+i*11.5;c.moveTo(x0,-42);c.lineTo(x0+5.75,-66);c.lineTo(x0+11.5,-42);
    c.quadraticCurveTo(x0+5.75,-35,x0,-42);c.closePath();c.fill();}
  c.fillStyle=col;c.beginPath();c.moveTo(-7,-66);c.lineTo(0,-80);c.lineTo(7,-66);
  c.closePath();c.fill();
  c.fillStyle='#ffd166';c.beginPath();c.arc(0,-82,3.6,0,7);c.fill();
  // hanging lantern, glowing after dark
  const sway=Math.sin(t*2+d.seed*4)*3;
  c.strokeStyle='rgba(60,40,20,.8)';c.lineWidth=2;c.beginPath();
  c.moveTo(0,-44);c.lineTo(sway,-34);c.stroke();
  if(night>.12){const g=c.createRadialGradient(sway,-27,2,sway,-27,46);
    g.addColorStop(0,`rgba(255,190,90,${.75*night})`);g.addColorStop(1,'rgba(255,150,60,0)');
    c.fillStyle=g;c.beginPath();c.arc(sway,-27,46,0,7);c.fill();}
  c.fillStyle=night>.12?'#ffd166':col;
  c.beginPath();c.ellipse(sway,-27,6,8,0,0,7);c.fill();
  c.strokeStyle='rgba(140,60,20,.8)';c.lineWidth=1.4;
  c.beginPath();c.ellipse(sway,-27,3,8,0,0,7);c.stroke();
}
function drawLighthouse(c,s,t,day){
  const x=s.x+318,y=s.y+18,night=Math.max(0,-Math.sin(day*Math.PI*2));
  const dusk=Math.max(night,Math.abs(Math.sin(day*Math.PI*2))<.45?.55:0);
  ellipse(c,x,y+8,40,12,'rgba(0,0,0,.2)');
  for(let i=0;i<5;i++){c.fillStyle=i%2?'#fff8e7':'#e63946';
    const w0=30-i*3.4,w1=30-(i+1)*3.4,y0=y-i*30;
    c.beginPath();c.moveTo(x-w0/2,y0);c.lineTo(x+w0/2,y0);
    c.lineTo(x+w1/2,y0-30);c.lineTo(x-w1/2,y0-30);c.closePath();c.fill();}
  c.fillStyle='#073b4c';c.fillRect(x-17,y-168,34,10);
  c.fillStyle=dusk>.2?'#ffe9a0':'#aee6f5';c.fillRect(x-11,y-188,22,20);
  c.fillStyle='#c75146';c.beginPath();c.moveTo(x-19,y-188);c.lineTo(x,y-212);
  c.lineTo(x+19,y-188);c.closePath();c.fill();
  c.fillStyle='#5b3418';roundRect(c,x-7,y-26,14,26,5);c.fill();
  if(dusk>.2){const a=t*.55,g=c.createRadialGradient(x,y-178,4,x,y-178,150);
    g.addColorStop(0,`rgba(255,230,150,${.8*dusk})`);g.addColorStop(1,'rgba(255,210,100,0)');
    c.fillStyle=g;c.beginPath();c.arc(x,y-178,150,0,7);c.fill();
    c.fillStyle=`rgba(255,236,170,${.20*dusk})`;c.beginPath();c.moveTo(x,y-178);
    c.lineTo(x+Math.cos(a)*330,y-178+Math.sin(a)*330-44);
    c.lineTo(x+Math.cos(a)*330,y-178+Math.sin(a)*330+44);c.closePath();c.fill();}
}
function drawMarketGate(c,s,t,day){
  const x=s.x+40,y=s.y+128,night=Math.max(0,-Math.sin(day*Math.PI*2));
  ellipse(c,x,y+66,86,14,'rgba(0,0,0,.18)');
  c.fillStyle='#7c3f21';c.fillRect(x-72,y-58,14,124);c.fillRect(x+58,y-58,14,124);
  c.fillStyle='#a0522d';c.fillRect(x-88,y-82,176,20);
  c.fillStyle='#c75146';c.beginPath();c.moveTo(x-98,y-82);c.lineTo(x,y-112);
  c.lineTo(x+98,y-82);c.closePath();c.fill();
  c.fillStyle='rgba(6,48,62,.82)';roundRect(c,x-82,y-80,164,27,10);c.fill();
  c.strokeStyle='#ffd166';c.lineWidth=2;roundRect(c,x-82,y-80,164,27,10);c.stroke();
  c.fillStyle='#ffe9b0';c.font='800 21px Georgia';c.textAlign='center';
  c.fillText('PASAR MALAM',x,y-60);
  for(let i=0;i<7;i++){const lx=x-66+i*22,ly=y-52+Math.sin(i*1.1)*5;
    if(night>.12){const g=c.createRadialGradient(lx,ly,2,lx,ly,30);
      g.addColorStop(0,`rgba(255,190,90,${.8*night})`);g.addColorStop(1,'rgba(255,150,60,0)');
      c.fillStyle=g;c.beginPath();c.arc(lx,ly,30,0,7);c.fill();}
    c.fillStyle=CANOPY[i%8];c.beginPath();c.ellipse(lx,ly,6.5,8.5,0,0,7);c.fill();}
}
function drawLanterns(c,t,day){
  const night=Math.max(0,-Math.sin(day*Math.PI*2));
  if(night<.08)return;
  const ms=ISLANDS[4],pool=c.createRadialGradient(ms.x,ms.y,30,ms.x,ms.y,430);
  pool.addColorStop(0,`rgba(255,180,90,${.30*night})`);pool.addColorStop(1,'rgba(255,150,60,0)');
  c.fillStyle=pool;c.beginPath();c.ellipse(ms.x,ms.y,430,300,0,0,7);c.fill();
  const spots=DECOR.filter(d=>d.isl===4&&(d.kind==='house'||d.kind==='stall'));
  spots.forEach((h,i)=>{
    const next=spots[(i+3)%spots.length];
    c.strokeStyle=`rgba(255,230,180,${.4*night})`;c.lineWidth=2;
    c.beginPath();c.moveTo(h.x,h.y-62);
    c.quadraticCurveTo((h.x+next.x)/2,(h.y+next.y)/2-34,next.x,next.y-62);c.stroke();
    for(let k=1;k<5;k++){const u=k/5;
      const x=(1-u)*(1-u)*h.x+2*(1-u)*u*(h.x+next.x)/2+u*u*next.x;
      const y=(1-u)*(1-u)*(h.y-62)+2*(1-u)*u*((h.y+next.y)/2-34)+u*u*(next.y-62);
      const g=c.createRadialGradient(x,y,1,x,y,20);
      g.addColorStop(0,CANOPY[(i+k)%8]);g.addColorStop(1,'rgba(255,180,80,0)');
      c.globalAlpha=.9*night;c.fillStyle=g;
      c.beginPath();c.arc(x,y,20,0,7);c.fill();c.globalAlpha=1;
      c.fillStyle=CANOPY[(i+k)%8];c.beginPath();
      c.ellipse(x,y+3,5,7,0,0,7);c.fill();}});
}
// Stateless particles: positions are pure functions of (seed, t).
function drawFireflies(c,t,day){
  const night=Math.max(0,-Math.sin(day*Math.PI*2));
  if(night<.15)return;
  for(const ii of[1,4]){const s=ISLANDS[ii];
    for(let i=0;i<30;i++){const a=(i*2.399)%6.283,rad=.25+((i*37)%60)/100;
      const x=s.x+Math.cos(a)*s.rx*rad+Math.sin(t*.9+i*2.1)*22;
      const y=s.y+Math.sin(a)*s.ry*rad+Math.cos(t*.7+i*1.6)*16-14;
      const tw=.35+.65*Math.abs(Math.sin(t*1.8+i*2.7));
      const g=c.createRadialGradient(x,y,1,x,y,13);
      g.addColorStop(0,`rgba(255,240,160,${.85*night*tw})`);
      g.addColorStop(1,'rgba(255,220,120,0)');
      c.fillStyle=g;c.beginPath();c.arc(x,y,13,0,7);c.fill();
      c.fillStyle=`rgba(255,250,200,${night*tw})`;
      c.beginPath();c.arc(x,y,2.4,0,7);c.fill();}}
}
function drawWake(c,P,t){
  const dx=Math.cos(P.ang),dy=Math.sin(P.ang),px=-dy,py=dx;
  for(let i=1;i<=16;i++){const back=i*17,spread=6+i*3.4;
    const ph=((t*1.6+i*.62)%1);
    for(const side of[-1,1]){
      const x=P.x-dx*back+px*side*spread*.55,y=P.y-dy*back+py*side*spread*.55+10;
      c.strokeStyle=`rgba(255,255,255,${.38*(1-i/17)})`;c.lineWidth=3;
      c.beginPath();c.arc(x,y,6+i*1.05+ph*4,Math.PI*.15,Math.PI*.85);c.stroke();}}
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3.4;
  c.beginPath();c.arc(P.x+dx*44,P.y+dy*44+8,20,0,7);c.stroke();
}
function drawShell(c,sh,t){const p=1+Math.sin(t*3+sh.x)*.15;
  const g=c.createRadialGradient(sh.x,sh.y,2,sh.x,sh.y,34);
  g.addColorStop(0,'rgba(255,240,180,.95)');g.addColorStop(1,'rgba(255,240,180,0)');
  c.fillStyle=g;c.beginPath();c.arc(sh.x,sh.y,34,0,7);c.fill();
  for(let i=0;i<3;i++){const a=t*2.2+i*2.09,sx=sh.x+Math.cos(a)*26,sy=sh.y+Math.sin(a)*18-6;
    c.fillStyle='rgba(255,250,210,.95)';c.beginPath();
    c.moveTo(sx,sy-8);c.lineTo(sx+2.4,sy-2.4);c.lineTo(sx+8,sy);c.lineTo(sx+2.4,sy+2.4);
    c.lineTo(sx,sy+8);c.lineTo(sx-2.4,sy+2.4);c.lineTo(sx-8,sy);c.lineTo(sx-2.4,sy-2.4);
    c.closePath();c.fill();}
  c.save();c.translate(sh.x,sh.y);c.scale(p,p);c.font='27px serif';c.textAlign='center';
  c.fillText('🐚',0,9);c.restore();}
function drawNameTag(c,n){
  c.font='700 15px Georgia';c.textAlign='center';
  const w=c.measureText(n.name).width+16;
  c.fillStyle='rgba(6,48,62,.62)';roundRect(c,n.x-w/2,n.y-88,w,21,9);c.fill();
  c.fillStyle='#fff3d6';c.fillText(n.name,n.x,n.y-73);}
function drawPerson(c,x,y,color,hat,t,walk){
  const bob=walk?Math.abs(Math.sin(t*11))*4:Math.sin(t*2+x)*1.5;
  ellipse(c,x,y+16,16,5.5,'rgba(0,0,0,.28)');
  c.fillStyle='#3a4a6b';const sw=walk?Math.sin(t*11)*8:0;
  c.fillRect(x-9+sw*.4,y+2,7,15);c.fillRect(x+3-sw*.4,y+2,7,15);
  c.fillStyle=color;roundRect(c,x-12,y-22-bob,24,27,8);c.fill();
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;roundRect(c,x-12,y-22-bob,24,27,8);c.stroke();
  c.fillStyle='#f2c49b';c.beginPath();c.arc(x,y-32-bob,11,0,7);c.fill();
  c.fillStyle=hat;c.beginPath();c.ellipse(x,y-39-bob,17,6,0,0,7);c.fill();
  c.fillRect(x-9,y-50-bob,18,12);
  c.fillStyle='#222';c.beginPath();c.arc(x-4,y-32-bob,1.8,0,7);c.arc(x+4,y-32-bob,1.8,0,7);c.fill();
}
function drawBoat(c,x,y,ang,t){
  c.save();c.translate(x,y+Math.sin(t*2.2)*3);c.rotate(ang);
  ellipse(c,0,15,56,14,'rgba(0,0,0,.24)');
  c.fillStyle='#a0522d';c.beginPath();c.moveTo(-54,-8);c.quadraticCurveTo(0,28,60,-6);
  c.lineTo(46,-21);c.lineTo(-42,-21);c.closePath();c.fill();
  c.fillStyle='#e63946';c.fillRect(-44,-25,92,7);
  c.fillStyle='#c97b4a';c.fillRect(-42,-18,88,5);
  c.strokeStyle='#6e451f';c.lineWidth=5;c.beginPath();c.moveTo(2,-22);c.lineTo(2,-100);c.stroke();
  c.fillStyle='#fff8e7';c.beginPath();c.moveTo(6,-98);c.quadraticCurveTo(56,-62,8,-28);c.closePath();c.fill();
  c.fillStyle='#f4a259';c.beginPath();c.moveTo(7,-80);c.quadraticCurveTo(38,-62,8,-44);
  c.lineTo(8,-56);c.quadraticCurveTo(28,-63,7,-70);c.closePath();c.fill();
  c.fillStyle='#fff8e7';c.beginPath();c.moveTo(-2,-92);c.quadraticCurveTo(-34,-64,-3,-30);c.closePath();c.fill();
  c.fillStyle='#e63946';c.beginPath();c.moveTo(2,-100);c.lineTo(34,-91);c.lineTo(2,-82);c.closePath();c.fill();
  const g=c.createRadialGradient(-46,-30,2,-46,-30,26);
  g.addColorStop(0,'rgba(255,210,110,.9)');g.addColorStop(1,'rgba(255,180,80,0)');
  c.fillStyle=g;c.beginPath();c.arc(-46,-30,26,0,7);c.fill();
  c.fillStyle='#ffd166';c.beginPath();c.ellipse(-46,-30,5,7,0,0,7);c.fill();
  c.restore();
}
function skyTint(c,day){const W=c.canvas.width,H=c.canvas.height;
  const s=Math.sin(day*Math.PI*2);
  if(s<0.25){const k=Math.min(.40,(0.25-s)*.60);
    c.fillStyle=`rgba(8,14,54,${k})`;c.fillRect(0,0,W,H);}
  if(Math.abs(s)<.38){const k=(.38-Math.abs(s))*.72;
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,`rgba(255,140,66,${k})`);g.addColorStop(1,'rgba(255,90,90,0)');
    c.fillStyle=g;c.fillRect(0,0,W,H);}
  if(s<-0.35){for(let i=0;i<90;i++){const x=(i*337)%W,y=(i*197)%(H*.62);
      c.fillStyle=`rgba(255,255,255,${.45+((i*13)%10)/18})`;
      const r=i%9===0?3:2;c.fillRect(x,y,r,r);}}
}
