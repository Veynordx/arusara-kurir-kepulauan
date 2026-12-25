// Minimap: islands, dashed route to target, player, shells.
function drawMinimap(mc,player,target,t){
  const S=mc.canvas.width,k=S/WORLD;
  mc.fillStyle='#0a5a74';mc.fillRect(0,0,S,S);
  mc.strokeStyle='rgba(255,255,255,.15)';
  for(let i=1;i<4;i++){mc.beginPath();mc.moveTo(S*i/4,0);mc.lineTo(S*i/4,S);
    mc.moveTo(0,S*i/4);mc.lineTo(S,S*i/4);mc.stroke();}
  for(const s of ISLANDS){mc.fillStyle=s.land;mc.beginPath();
    mc.ellipse(s.x*k,s.y*k,s.rx*k,s.ry*k,0,0,7);mc.fill();
    mc.strokeStyle='#f2ddae';mc.lineWidth=2;mc.stroke();}
  mc.fillStyle='#ffe3a3';mc.font='700 10px Georgia';mc.textAlign='center';
  for(const s of ISLANDS)mc.fillText(s.name.split(' ')[0],s.x*k,s.y*k+3);
  if(target){ // dashed route
    mc.strokeStyle='#ffd166';mc.lineWidth=3;mc.setLineDash([7,6]);
    mc.lineDashOffset=-t*22;mc.beginPath();
    mc.moveTo(player.x*k,player.y*k);mc.lineTo(target.x*k,target.y*k);mc.stroke();
    mc.setLineDash([]);
    const p=4+Math.sin(t*5)*1.6;mc.fillStyle='#e63946';
    mc.beginPath();mc.arc(target.x*k,target.y*k,p+3,0,7);mc.fill();
    mc.fillStyle='#fff';mc.beginPath();mc.arc(target.x*k,target.y*k,2.4,0,7);mc.fill();}
  for(const sh of SHELLS)if(!sh.got){mc.fillStyle='#fff3b0';
    mc.beginPath();mc.arc(sh.x*k,sh.y*k,2.2,0,7);mc.fill();}
  mc.save();mc.translate(player.x*k,player.y*k);mc.rotate(player.ang);
  mc.fillStyle='#fff';mc.strokeStyle='#06303e';mc.lineWidth=2;
  mc.beginPath();mc.moveTo(9,0);mc.lineTo(-6,-6);mc.lineTo(-3,0);mc.lineTo(-6,6);
  mc.closePath();mc.fill();mc.stroke();mc.restore();
  mc.fillStyle='#ffe3a3';mc.font='800 12px Georgia';mc.textAlign='left';
  mc.fillText('🗺 Kepulauan Arusara',8,16);
}
