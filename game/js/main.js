// Arusara main loop: movement, boat, quests, day cycle, HUD.
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const mini=document.getElementById('mini').getContext('2d');
const $=id=>document.getElementById(id);
function resize(){cv.width=innerWidth;cv.height=innerHeight;}
addEventListener('resize',resize);resize();
const P={x:ISLANDS[0].x-60,y:ISLANDS[0].y+40,ang:0,boat:false,walk:0};
const cam={x:P.x,y:P.y,z:.85};
const keys={};let started=false,t0=performance.now(),dayT=.32; // late morning
let qi=0,carrying=false,shells=0,done=0,dialog=null,toastT=0,shotMode=false;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;
  if(['arrowup','arrowdown',' '].includes(e.key.toLowerCase()))e.preventDefault();
  if(e.key.toLowerCase()==='m'){muted=!muted;toast(muted?'🔇 Sound off':'🔊 Sound on');}
  if(started&&(e.key.toLowerCase()==='e'||e.key===' '))interact();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('wheel',e=>{cam.z=Math.max(.38,Math.min(1.6,cam.z*(e.deltaY<0?1.1:.9)));});
// Mouse: click the world to set a waypoint; the courier walks or sails toward it.
let waypoint=null,waypointAge=0;
cv.addEventListener('pointerdown',e=>{if(!started||dialog)return;
  waypointAge=0;
  waypoint={x:cam.x+(e.clientX-cv.width/2)/cam.z,
            y:cam.y+(e.clientY-cv.height/2)/cam.z};});
$('play').onclick=()=>{started=true;$('start').style.display='none';audioStart();bell();
  toast('📦 Talk to Nek Sari — follow the route!');updateQuest();};
function toast(msg){$('toast').textContent=msg;$('toast').style.opacity=1;toastT=3.4;}
function target(){if(qi>=QUESTS.length)return null;
  const q=QUESTS[qi];return NPCS[carrying?q.to:q.from];}
function updateQuest(){const q=QUESTS[qi];
  if(!q){$('qname').textContent='🏆 Semua paket terkirim!';
    $('qtext').textContent='Kepulauan Arusara berutang padamu, Kurir. Jelajahi dan kumpulkan kerang!';
    $('qdist').textContent='';return;}
  const npc=target();
  $('qname').textContent=(carrying?'Antar: ':'Ambil: ')+q.item;
  $('qtext').textContent=(carrying?'Bawa ke ':'Temui ')+npc.name+' — '+ISLANDS[npc.isl].name;
  $('done').textContent=done;}
function interact(){
  if(dialog){dialog=null;$('dialog').style.display='none';return;}
  const npc=target();
  if(npc&&!P.boat&&Math.hypot(P.x-npc.x,P.y-npc.y)<78){
    const q=QUESTS[qi];
    if(!carrying){carrying=true;showDialog(npc.name,q.ask);chime();
      toast('📦 Paket diambil: '+q.item);}
    else{carrying=false;done++;showDialog(npc.name,q.thanks);bell();
      toast('✅ Terkirim! '+done+'/6');qi++;}
    updateQuest();return;}
  // boat toggle near shore/dock
  if(!P.boat&&shoreDist(P.x,P.y)<95){P.boat=true;toast('⛵ Berlayar! E untuk mendarat di pantai');bell();}
  else if(P.boat&&shoreDist(P.x,P.y)<95){
    // step ashore toward nearest island center
    let best=null,bd=1e9;for(const s of ISLANDS){const d=Math.hypot(P.x-s.x,P.y-s.y);
      if(d<bd){bd=d;best=s;}}
    const a=Math.atan2(best.y-P.y,best.x-P.x);
    let nx=P.x,ny=P.y;for(let i=0;i<40&&!landAt(nx,ny);i++){nx+=Math.cos(a)*14;ny+=Math.sin(a)*14;}
    if(landAt(nx,ny)){P.x=nx;P.y=ny;P.boat=false;toast('🏝 Mendarat di '+best.name);}}
}
function showDialog(name,text){dialog=name;$('dname').textContent=name;
  $('dtext').textContent=text;$('dialog').style.display='block';}
function step(dt,t){
  if(!started)return;
  if(!shotMode)dayT=(dayT+dt/210)%1; // ~3.5 min full cycle
  let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  let dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if(dx||dy)waypoint=null; // keyboard overrides the mouse waypoint
  if(!dx&&!dy&&waypoint&&!dialog){
    waypointAge+=dt; // give up on an unreachable waypoint (e.g. across water on foot)
    const wx=waypoint.x-P.x,wy=waypoint.y-P.y;
    if(Math.hypot(wx,wy)<18||waypointAge>14)waypoint=null;else{dx=wx;dy=wy;}}
  const moving=dx||dy;
  if(moving&&!dialog){const m=Math.hypot(dx,dy);dx/=m;dy/=m;
    P.ang=Math.atan2(dy,dx);
    const sp=(P.boat?265:keys.shift?295:185)*dt;
    const nx=Math.max(30,Math.min(WORLD-30,P.x+dx*sp));
    const ny=Math.max(30,Math.min(WORLD-30,P.y+dy*sp));
    if(P.boat){if(!landAt(nx,ny)){P.x=nx;P.y=ny;}
      else if(!landAt(nx,P.y))P.x=nx;else if(!landAt(P.x,ny))P.y=ny;}
    else if(landAt(nx,ny)){P.x=nx;P.y=ny;}
    else if(landAt(nx,P.y))P.x=nx;else if(landAt(P.x,ny))P.y=ny;
    P.walk=1;
  }else P.walk=0;
  for(const sh of SHELLS)if(!sh.got&&Math.hypot(P.x-sh.x,P.y-sh.y)<42){
    sh.got=true;shells++;$('shells').textContent=shells;chime();
    toast('🐚 Kerang bercahaya '+shells+'/12');}
  cam.x+=(P.x-cam.x)*Math.min(1,dt*4);cam.y+=(P.y-cam.y)*Math.min(1,dt*4);
  const tg=target();
  if(tg)$('qdist').textContent='🧭 '+Math.round(Math.hypot(P.x-tg.x,P.y-tg.y)/10)+' m · '+
    (P.boat?'berlayar ⛵':'jalan kaki 🚶');
  const s=Math.sin(dayT*Math.PI*2);
  $('clock').textContent=s>.45?'☀️ Siang':s>.05?'🌅 Senja':s>-.45?'🌆 Petang':'🌙 Malam';
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}
}
function frame(now){const dt=Math.min(.05,(now-t0)/1000);t0=now;const t=now/1000;
  step(dt,t);
  drawWorld(ctx,cam,t,dayT,P);
  // route line in world + target marker
  const tg=target();
  ctx.save();ctx.translate(cv.width/2,cv.height/2);ctx.scale(cam.z,cam.z);
  ctx.translate(-cam.x,-cam.y);
  if(started&&tg){for(const[style,w]of[['rgba(6,48,62,.55)',8],['rgba(255,209,102,.95)',4.5]]){
      ctx.strokeStyle=style;ctx.lineWidth=w/cam.z;
      ctx.setLineDash([16,13]);ctx.lineDashOffset=-t*36;ctx.beginPath();
      ctx.moveTo(P.x,P.y);ctx.lineTo(tg.x,tg.y);ctx.stroke();}
    ctx.setLineDash([]);
    const bobY=Math.sin(t*4)*7;
    ctx.strokeStyle='rgba(255,209,102,.95)';ctx.lineWidth=4/cam.z;
    ctx.beginPath();ctx.arc(tg.x,tg.y+8,34+Math.sin(t*4)*5,0,7);ctx.stroke();
    ctx.font='48px serif';ctx.textAlign='center';
    ctx.fillText(carrying?'📦':'❗',tg.x,tg.y-78+bobY);}
  // gold ring so the courier reads at thumbnail size
  ctx.strokeStyle='rgba(255,209,102,.95)';ctx.lineWidth=4/cam.z;
  ctx.beginPath();ctx.ellipse(P.x,P.y+14,30+Math.sin(t*4)*3,11,0,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2/cam.z;
  ctx.beginPath();ctx.ellipse(P.x,P.y+14,36+Math.sin(t*4)*3,14,0,0,7);ctx.stroke();
  if(P.boat){drawBoat(ctx,P.x,P.y,P.ang,t);
    drawPerson(ctx,P.x,P.y-16,'#ff7b00','#073b4c',t,0);}
  else drawPerson(ctx,P.x,P.y,'#ff7b00','#073b4c',t,P.walk);
  if(carrying&&!P.boat){ctx.font='24px serif';ctx.fillText('📦',P.x+20,P.y-34);}
  if(waypoint){ctx.strokeStyle='#fff';ctx.lineWidth=3/cam.z;
    ctx.beginPath();ctx.arc(waypoint.x,waypoint.y,16+Math.sin(t*5)*4,0,7);ctx.stroke();
    ctx.font='26px serif';ctx.textAlign='center';
    ctx.fillText('🚩',waypoint.x,waypoint.y-14);}
  ctx.restore();
  skyTint(ctx,dayT);
  // edge arrow toward target
  if(started&&tg){const sx=cv.width/2+(tg.x-cam.x)*cam.z,sy=cv.height/2+(tg.y-cam.y)*cam.z;
    if(sx<40||sx>cv.width-40||sy<40||sy>cv.height-40){
      const a=Math.atan2(sy-cv.height/2,sx-cv.width/2);
      const ex=cv.width/2+Math.cos(a)*(cv.width/2-70),ey=cv.height/2+Math.sin(a)*(cv.height/2-70);
      ctx.save();ctx.translate(ex,ey);ctx.rotate(a);ctx.fillStyle='#ffd166';
      ctx.strokeStyle='#5b3418';ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(22,0);ctx.lineTo(-12,-13);ctx.lineTo(-6,0);ctx.lineTo(-12,13);
      ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}}
  drawMinimap(mini,P,started?tg:null,t);
  requestAnimationFrame(frame);}
// Screenshot scenes (?shot=1..4): real gameplay states the maker frames for the
// entry's screenshots — same world, quests and rendering, just staged positions.
const SHOT_SCENES={
  1:{x:885,y:1945,boat:true,ang:-.6,z:.74,day:.46,qi:0,carrying:true},   // dusk sail from port
  2:{x:1180,y:1250,boat:true,ang:-2.2,z:.40,day:.25,qi:1,carrying:true}, // wide strait, route + islands
  3:{x:1678,y:1032,boat:false,ang:.4,z:.95,day:.27,qi:3,carrying:false,dialog:true}, // rice terraces task
  4:{x:1680,y:1930,boat:false,ang:.2,z:.8,day:.78,qi:4,carrying:true},   // night market lamps
};
function applyShotScene(){
  const n=new URLSearchParams(location.search).get('shot');
  const s=SHOT_SCENES[n];if(!s)return;
  started=true;shotMode=true;$('start').style.display='none';
  P.x=s.x;P.y=s.y;P.boat=s.boat;P.ang=s.ang;
  cam.x=s.x;cam.y=s.y;cam.z=s.z;dayT=s.day;
  qi=s.qi;carrying=s.carrying;done=s.qi;shells=3;
  $('shells').textContent=shells;$('done').textContent=done;
  updateQuest();
  if(s.dialog){const npc=target();showDialog(npc.name,QUESTS[qi].ask);}
}
applyShotScene();
updateQuest();requestAnimationFrame(frame);
