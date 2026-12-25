// All art is procedural canvas: sea, islands, decor, people, boat, sky tint.
function drawWorld(c,cam,t,day){ // day: 0..1 (0.25 noon, 0.75 midnight)
  const W=c.canvas.width,H=c.canvas.height;
  const grad=c.createLinearGradient(0,0,0,H);
  const sun=Math.max(0,Math.sin(day*Math.PI*2)); // daylight amount
  grad.addColorStop(0, mix('#0a4d68','#19b3b1',sun)); grad.addColorStop(1,mix('#062f45','#0e7f96',sun));
  c.fillStyle=grad;c.fillRect(0,0,W,H);
  c.save();c.translate(W/2,H/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  // animated wave sparkles
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2/cam.z;
  for(let i=0;i<90;i++){const x=(i*397+t*22)%WORLD,y=(i*613+((i*37)%120))%WORLD;
    if(landAt(x,y))continue;const w=14+((i*13)%18);
    c.beginPath();c.arc(x,y,w,Math.PI*1.15,Math.PI*1.75);c.stroke();}
  for(const s of ISLANDS) drawIsland(c,s,t);
  for(const d of DOCKS) drawDock(c,d);
  // rice terraces + volcano cone on top of base land
  drawTerraces(c,ISLANDS[3]); drawVolcano(c,ISLANDS[2],t);
  const sorted=[...DECOR].sort((a,b)=>a.y-b.y);
  for(const d of sorted) drawDecor(c,d,t,day);
  for(const sh of SHELLS) if(!sh.got) drawShell(c,sh,t);
  drawLanterns(c,t,day);
  for(const n of NPCS) drawPerson(c,n.x,n.y,n.color,n.hat,t,0);
  c.restore();
}
// Night-market lantern strings: glowing dots strung between the market houses,
// fading in as the sun sets so the island earns its name after dark.
function drawLanterns(c,t,day){
  const night=Math.max(0,-Math.sin(day*Math.PI*2));
  if(night<.15)return;
  const houses=DECOR.filter(d=>d.isl===4&&d.kind==='house');
  const cols=['#ffd166','#ff6b9d','#4ecdc4','#ff9f43'];
  houses.forEach((h,i)=>{
    const next=houses[(i+3)%houses.length];
    c.strokeStyle=`rgba(255,230,180,${.35*night})`;c.lineWidth=2;
    c.beginPath();c.moveTo(h.x,h.y-58);
    c.quadraticCurveTo((h.x+next.x)/2,(h.y+next.y)/2-30,next.x,next.y-58);c.stroke();
    for(let k=1;k<5;k++){const u=k/5;
      const x=(1-u)*(1-u)*h.x+2*(1-u)*u*(h.x+next.x)/2+u*u*next.x;
      const y=(1-u)*(1-u)*(h.y-58)+2*(1-u)*u*((h.y+next.y)/2-30)+u*u*(next.y-58);
      const g=c.createRadialGradient(x,y,1,x,y,17);
      g.addColorStop(0,cols[(i+k)%4]);g.addColorStop(1,'rgba(255,180,80,0)');
      c.globalAlpha=.85*night;c.fillStyle=g;
      c.beginPath();c.arc(x,y,17,0,7);c.fill();c.globalAlpha=1;
      c.fillStyle=cols[(i+k)%4];c.beginPath();
      c.ellipse(x,y+3,4.5,6,0,0,7);c.fill();}
  });
}
function mix(a,b,k){const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  const A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')})`;}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();}
function drawIsland(c,s,t){
  ellipse(c,s.x,s.y+10,s.rx*1.05,s.ry*1.08,'rgba(255,255,255,.28)'); // foam
  ellipse(c,s.x,s.y,s.rx,s.ry,s.sand);
  ellipse(c,s.x,s.y,s.rx*.9,s.ry*.88,s.land);
  ellipse(c,s.x-s.rx*.18,s.y-s.ry*.2,s.rx*.55,s.ry*.5,shade(s.land,18));
  // name banner
  c.font='700 30px Georgia';c.textAlign='center';
  c.fillStyle='rgba(6,48,62,.55)';const w=c.measureText(s.name).width+36;
  roundRect(c,s.x-w/2,s.y-s.ry-46,w,40,12);c.fill();
  c.fillStyle='#ffe3a3';c.fillText(s.name,s.x,s.y-s.ry-18);
}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);
  const f=v=>Math.max(0,Math.min(255,v+amt));
  return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function drawDock(c,d){c.save();c.translate(d.x,d.y);c.rotate(.5);
  c.fillStyle='#8a5a2b';c.fillRect(-8,-70,90,16);
  c.fillStyle='#6e451f';for(let i=0;i<5;i++)c.fillRect(-4+i*20,-70,4,16);
  c.fillStyle='#5b3418';c.fillRect(70,-58,8,34);c.fillRect(6,-58,8,30);
  c.restore();}
function drawTerraces(c,s){for(let i=5;i>0;i--){const k=i/6;
  ellipse(c,s.x+40,s.y+30,s.rx*.78*k,s.ry*.74*k,i%2?'#a8e063':'#7ed957');
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;
  c.beginPath();c.ellipse(s.x+40,s.y+30,s.rx*.78*k,s.ry*.74*k,0,.4,2.6);c.stroke();}}
function drawVolcano(c,s,t){
  c.fillStyle='#5a4a42';c.beginPath();c.moveTo(s.x-190,s.y+90);c.lineTo(s.x,s.y-210);
  c.lineTo(s.x+190,s.y+90);c.closePath();c.fill();
  c.fillStyle='#77635a';c.beginPath();c.moveTo(s.x-190,s.y+90);c.lineTo(s.x,s.y-210);
  c.lineTo(s.x-30,s.y+90);c.closePath();c.fill();
  ellipse(c,s.x,s.y-205,44,15,'#ff6b35');ellipse(c,s.x,s.y-207,26,9,'#ffd166');
  c.strokeStyle='#ff6b35';c.lineWidth=9;c.beginPath();c.moveTo(s.x+8,s.y-198);
  c.quadraticCurveTo(s.x+60,s.y-90,s.x+40,s.y+40);c.stroke();
  for(let i=0;i<4;i++){const yy=s.y-240-((t*24+i*36)%130);
    c.fillStyle=`rgba(240,240,240,${.5-i*.1})`;c.beginPath();
    c.arc(s.x+Math.sin(t+i)*16,yy,20+i*8,0,7);c.fill();}
}
function drawDecor(c,d,t,day){c.save();c.translate(d.x,d.y);c.scale(d.s,d.s);
  const night=Math.max(0,-Math.sin(day*Math.PI*2));
  if(d.kind==='palm'||d.kind==='mangrove'){
    c.strokeStyle=d.kind==='palm'?'#8a5a2b':'#4a3520';c.lineWidth=7;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(8,-34,20,-58);c.stroke();
    if(d.kind==='mangrove'){c.lineWidth=4;for(let i=-2;i<3;i++){c.beginPath();
      c.moveTo(0,-6);c.lineTo(i*13,12);c.stroke();}}
    c.strokeStyle=d.kind==='palm'?'#2e9e4f':'#1f7a4d';c.lineWidth=6;c.lineCap='round';
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.sin(t*1.4+d.seed)*.06;
      c.beginPath();c.moveTo(20,-58);
      c.quadraticCurveTo(20+Math.cos(a)*34,-58+Math.sin(a)*20-14,20+Math.cos(a)*52,-58+Math.sin(a)*30+8);c.stroke();}
    c.fillStyle='#6e451f';c.beginPath();c.arc(16,-52,6,0,7);c.arc(26,-50,6,0,7);c.fill();
  }else if(d.kind==='house'||d.kind==='hut'){
    const wall=['#fff3d6','#ffe0b5','#ffd6d6','#d6f0ff'][Math.floor(d.seed)%4];
    const roof=['#c75146','#e07a3f','#a63d40','#d95d39'][Math.floor(d.seed*2)%4];
    c.fillStyle='rgba(0,0,0,.18)';ellipse(c,4,4,40,12,'rgba(0,0,0,.18)');
    c.fillStyle=wall;c.fillRect(-32,-34,64,38);
    c.fillStyle=roof;c.beginPath();c.moveTo(-42,-32);c.lineTo(0,-66);c.lineTo(42,-32);c.closePath();c.fill();
    c.fillStyle='#5b3418';c.fillRect(-8,-22,16,26);
    c.fillStyle=night>.25?'#ffd166':'#9fd8e8';c.fillRect(-26,-26,13,13);c.fillRect(14,-26,13,13);
    if(night>.25){const g=c.createRadialGradient(0,-18,4,0,-18,64);
      g.addColorStop(0,`rgba(255,209,102,${.5*night})`);g.addColorStop(1,'rgba(255,209,102,0)');
      c.fillStyle=g;c.beginPath();c.arc(0,-18,64,0,7);c.fill();}
  }else if(d.kind==='pine'){
    c.fillStyle='#6e451f';c.fillRect(-4,-16,8,18);
    c.fillStyle='#1f7a4d';for(let i=0;i<3;i++){c.beginPath();
      c.moveTo(-26+i*6,-14-i*20);c.lineTo(0,-48-i*20);c.lineTo(26-i*6,-14-i*20);c.closePath();c.fill();}
  }else{ // rock
    c.fillStyle='#8d8d99';c.beginPath();c.moveTo(-24,4);c.lineTo(-12,-24);
    c.lineTo(14,-30);c.lineTo(26,4);c.closePath();c.fill();
    c.fillStyle='#a9a9b5';c.beginPath();c.moveTo(-12,-24);c.lineTo(14,-30);c.lineTo(6,0);c.lineTo(-16,0);c.closePath();c.fill();
  }
  c.restore();}
function drawShell(c,sh,t){const p=1+Math.sin(t*3+sh.x)*.15;
  const g=c.createRadialGradient(sh.x,sh.y,2,sh.x,sh.y,30);
  g.addColorStop(0,'rgba(255,240,180,.9)');g.addColorStop(1,'rgba(255,240,180,0)');
  c.fillStyle=g;c.beginPath();c.arc(sh.x,sh.y,30,0,7);c.fill();
  c.save();c.translate(sh.x,sh.y);c.scale(p,p);c.font='26px serif';c.textAlign='center';
  c.fillText('🐚',0,9);c.restore();}
function drawPerson(c,x,y,color,hat,t,walk){
  const bob=walk?Math.abs(Math.sin(t*11))*4:Math.sin(t*2+x)*1.5;
  ellipse(c,x,y+16,15,5,'rgba(0,0,0,.25)');
  c.fillStyle='#3a4a6b';const sw=walk?Math.sin(t*11)*8:0;
  c.fillRect(x-9+sw*.4,y+2,7,15);c.fillRect(x+3-sw*.4,y+2,7,15); // legs
  c.fillStyle=color;roundRect(c,x-12,y-22-bob,24,27,8);c.fill();   // torso
  c.fillStyle='#f2c49b';c.beginPath();c.arc(x,y-32-bob,11,0,7);c.fill(); // head
  c.fillStyle=hat;c.beginPath();c.ellipse(x,y-39-bob,17,6,0,0,7);c.fill();
  c.fillRect(x-9,y-50-bob,18,12);                                     // hat top
  c.fillStyle='#222';c.beginPath();c.arc(x-4,y-32-bob,1.8,0,7);c.arc(x+4,y-32-bob,1.8,0,7);c.fill();
}
function drawBoat(c,x,y,ang,t){
  c.save();c.translate(x,y+Math.sin(t*2.2)*3);c.rotate(ang);
  ellipse(c,0,14,52,13,'rgba(0,0,0,.22)');
  c.fillStyle='#a0522d';c.beginPath();c.moveTo(-52,-8);c.quadraticCurveTo(0,26,58,-6);
  c.lineTo(44,-20);c.lineTo(-40,-20);c.closePath();c.fill();
  c.fillStyle='#c97b4a';c.fillRect(-42,-24,88,9);
  c.strokeStyle='#6e451f';c.lineWidth=5;c.beginPath();c.moveTo(2,-22);c.lineTo(2,-96);c.stroke();
  c.fillStyle='#fff8e7';c.beginPath();c.moveTo(6,-94);c.quadraticCurveTo(52,-60,8,-28);c.closePath();c.fill();
  c.fillStyle='#e63946';c.beginPath();c.moveTo(2,-96);c.lineTo(30,-88);c.lineTo(2,-80);c.closePath();c.fill();
  c.restore();
}
function skyTint(c,day){const W=c.canvas.width,H=c.canvas.height;
  const s=Math.sin(day*Math.PI*2);
  if(s<0.25){const k=Math.min(.55,(0.25-s)*.8);
    c.fillStyle=`rgba(10,16,60,${k})`;c.fillRect(0,0,W,H);}
  if(Math.abs(s)<.35){const k=(.35-Math.abs(s))*.55; // dawn/dusk glow
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,`rgba(255,140,66,${k})`);g.addColorStop(1,'rgba(255,90,90,0)');
    c.fillStyle=g;c.fillRect(0,0,W,H);}
  if(s<-0.4){c.fillStyle='rgba(255,255,255,.85)'; // stars
    for(let i=0;i<70;i++){const x=(i*337)%W,y=(i*197)%(H*.6);
      c.fillRect(x,y,2,2);}}
}
