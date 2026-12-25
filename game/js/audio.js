// Procedural WebAudio ambience: waves, birds, pickup chime. No files.
let AC=null,muted=false;
function audioStart(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();
  const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
  let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2;}
  const src=AC.createBufferSource();src.buffer=buf;src.loop=true;
  const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=520;
  const g=AC.createGain();g.gain.value=.11;
  const lfo=AC.createOscillator();lfo.frequency.value=.09;
  const lg=AC.createGain();lg.gain.value=.055;lfo.connect(lg);lg.connect(g.gain);
  src.connect(f);f.connect(g);g.connect(AC.destination);src.start();lfo.start();
  setInterval(()=>{if(!muted&&Math.random()<.55)chirp();},3400);
 }catch(e){}}
function tone(fr,dur,type='sine',vol=.12,slide=0){if(!AC||muted)return;
  const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
  o.type=type;o.frequency.setValueAtTime(fr,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(fr+slide,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur);}
function chirp(){const b=1900+Math.random()*900;tone(b,.14,'sine',.035,700);
  setTimeout(()=>tone(b+300,.11,'sine',.03,500),150);}
function chime(){tone(880,.35,'triangle',.14);setTimeout(()=>tone(1318,.45,'triangle',.12),110);}
function bell(){tone(659,.7,'sine',.16);setTimeout(()=>tone(988,.9,'sine',.1),60);}
