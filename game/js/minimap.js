// Minimap: islands, dashed route to target, player, shells.
// Labels are drawn LAST on dark pills so route/target/player markers can
// never cover or clip an island name.
function drawMinimap(mc,player,target,t){
  const S=mc.canvas.width,k=S/WORLD;
  const grad=mc.createLinearGradient(0,0,0,S);
  grad.addColorStop(0,'#0d6e8c');grad.addColorStop(1,'#084a66');
  mc.fillStyle=grad;mc.fillRect(0,0,S,S);
  mc.strokeStyle='rgba(255,255,255,.14)';mc.lineWidth=1;
  for(let i=1;i<4;i++){mc.beginPath();mc.moveTo(S*i/4,0);mc.lineTo(S*i/4,S);
    mc.moveTo(0,S*i/4);mc.lineTo(S,S*i/4);mc.stroke();}
  ISLANDS.forEach((s,ii)=>{
    mc.fillStyle='rgba(140,240,220,.35)';mc.beginPath();
    mc.ellipse(s.x*k,s.y*k,s.rx*k*1.1,s.ry*k*1.12,0,0,7);mc.fill();
    mc.fillStyle=s.sand;mc.beginPath();
    mc.ellipse(s.x*k,s.y*k,s.rx*k,s.ry*k,0,0,7);mc.fill();
    mc.fillStyle=s.land;mc.beginPath();
    mc.ellipse(s.x*k,s.y*k,s.rx*k*.88,s.ry*k*.86,0,0,7);mc.fill();
    // landmark dot: volcano / market / port
    mc.fillStyle=['#e63946','#1f6e45','#ff6b35','#a8e063','#f15bb5'][ii];
    mc.beginPath();mc.arc(s.x*k,s.y*k-13,3.4,0,7);mc.fill();});
  if(target){ // dashed route with dark underlay
    for(const[style,w]of[['rgba(6,48,62,.75)',5.5],['#ffd166',3]]){
      mc.strokeStyle=style;mc.lineWidth=w;mc.setLineDash([7,6]);
      mc.lineDashOffset=-t*22;mc.beginPath();
      mc.moveTo(player.x*k,player.y*k);mc.lineTo(target.x*k,target.y*k);
      mc.stroke();}
    mc.setLineDash([]);
    const p=4+Math.sin(t*5)*1.6;mc.fillStyle='#e63946';
    mc.beginPath();mc.arc(target.x*k,target.y*k,p+3.4,0,7);mc.fill();
    mc.strokeStyle='#fff';mc.lineWidth=2;mc.stroke();
    mc.fillStyle='#fff';mc.beginPath();mc.arc(target.x*k,target.y*k,2.4,0,7);mc.fill();}
  for(const sh of SHELLS)if(!sh.got){mc.fillStyle='#fff3b0';
    mc.beginPath();mc.arc(sh.x*k,sh.y*k,2.2,0,7);mc.fill();}
  mc.save();mc.translate(player.x*k,player.y*k);mc.rotate(player.ang);
  mc.fillStyle='#ff7b00';mc.strokeStyle='#fff';mc.lineWidth=2.2;
  mc.beginPath();mc.moveTo(10,0);mc.lineTo(-7,-6.5);mc.lineTo(-3.5,0);mc.lineTo(-7,6.5);
  mc.closePath();mc.fill();mc.stroke();mc.restore();
  // island name pills LAST, clamped inside the map
  mc.font='800 11px Georgia';mc.textAlign='center';
  for(const s of ISLANDS){
    const label=s.name.split(' ')[0],w=mc.measureText(label).width+13;
    const cx=Math.max(w/2+2,Math.min(S-w/2-2,s.x*k));
    const cy=Math.max(24,Math.min(S-12,s.y*k+4));
    mc.fillStyle='rgba(6,48,62,.78)';
    mc.beginPath();mc.roundRect(cx-w/2,cy-9,w,17,8);mc.fill();
    mc.strokeStyle='rgba(255,209,102,.75)';mc.lineWidth=1.2;mc.stroke();
    mc.fillStyle='#ffe9b0';mc.fillText(label,cx,cy+3.5);}
  // title pill
  mc.font='800 12px Georgia';mc.textAlign='left';
  const tw=mc.measureText('🗺 Kepulauan Arusara').width+16;
  mc.fillStyle='rgba(6,48,62,.78)';
  mc.beginPath();mc.roundRect(6,5,tw,20,9);mc.fill();
  mc.strokeStyle='rgba(255,209,102,.75)';mc.lineWidth=1.2;mc.stroke();
  mc.fillStyle='#ffe9b0';mc.fillText('🗺 Kepulauan Arusara',14,19);
}
