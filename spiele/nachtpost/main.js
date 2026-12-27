// ---------- Ton ----------
let AC=null,MG=null,SG=null,muted=false,mst=0,mt=0;
function audio(){if(AC){if(AC.state=='suspended')AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();const m=AC.createDynamicsCompressor();m.connect(AC.destination);SG=AC.createGain();SG.gain.value=muted?0:.5;SG.connect(m);MG=AC.createGain();MG.gain.value=muted?0:.3;MG.connect(m);
  const d=AC.createDelay(1),f=AC.createGain(),lp=AC.createBiquadFilter();d.delayTime.value=.36;f.gain.value=.35;lp.frequency.value=1800;MG.dl=d;d.connect(lp);lp.connect(f);f.connect(d);f.connect(m);mt=AC.currentTime+.1;setInterval(music,60)}catch(e){AC=null}}
function tone(f,t,l,type='sine',v=.2,out=SG,to=0,att=.005){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+l);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g);g.connect(out);o.start(t);o.stop(t+l+.05);return g}
let NB=null;function noise(t,l,v,f,q=1,to=0,out=SG,type='bandpass'){if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+l);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);s.connect(b);b.connect(g);g.connect(out);s.start(t);s.stop(t+l)}
function sfx(n){if(!AC||muted)return;const t=AC.currentTime;({
 throw(){noise(t,.2,.5,900,1.2,3200);tone(520,t,.12,'triangle',.12,SG,900)},recall(){noise(t,.22,.4,3000,1.2,900);tone(900,t,.14,'triangle',.1,SG,500)},catch(){noise(t,.05,.4,2400,2);tone(660,t,.08,'sine',.14)},
 land(){noise(t,.06,.25,1500,1)},hit(){noise(t,.12,.6,700,1,200);tone(190,t,.14,'square',.1,SG,70)},tink(){tone(2100,t,.16,'triangle',.14);tone(2900,t,.1,'sine',.08)},free(){[523,659,784,988].forEach((f,i)=>tone(f,t+i*.07,.6,'sine',.11))},
 hurt(){noise(t,.3,.6,500,.8,120);tone(220,t,.3,'sawtooth',.12,SG,80)},die(){[392,330,262,196].forEach((f,i)=>tone(f,t+i*.16,.5,'triangle',.16))},dash(){noise(t,.18,.4,600,.8,2600)},lamp(){noise(t,.3,.25,2500,1,600);[392,587,784].forEach((f,i)=>tone(f,t+i*.05,.9,'triangle',.13))},
 prism(){[784,1175,1568,1976].forEach((f,i)=>tone(f,t+i*.06,1.1,'sine',.1))},gate(){noise(t,.7,.5,180,1,90);tone(70,t,.6,'square',.08,SG,45)},mirror(){tone(1320,t,.25,'triangle',.12,SG,1760)},warn(){tone(330,t,.09,'square',.07);tone(440,t+.1,.12,'square',.07)},
 inhale(){noise(t,1.1,.35,300,1,2400)},blow(){noise(t,.6,.6,2400,.7,200)},thud(){noise(t,.2,.8,130,.8,60);tone(80,t,.2,'sine',.4,SG,40)},stamp(){noise(t,.25,.9,160,.7,60);tone(95,t,.25,'sine',.5,SG,38)},tick(){tone(1500,t,.03,'square',.08);tone(1100,t+.12,.03,'square',.08)},
 boss(){[98,104,98].forEach((f,i)=>tone(f,t+i*.3,.7,'sawtooth',.16,SG,f*.8))},bosshit(){noise(t,.25,.8,400,.8,100);tone(140,t,.3,'square',.16,SG,50);tone(880,t,.2,'triangle',.1)},snip(){[1175,1568].forEach((f,i)=>tone(f,t+i*.08,.6,'sine',.12))},splash(){noise(t,.5,.6,900,.6,200)},
 tear(){noise(t,.6,.7,3000,.5,400)},hush(){noise(t,2.5,.3,1200,.4,60)},fold(){noise(t,.12,.6,3500,1);noise(t+.14,.12,.6,2800,1);noise(t+.28,.2,.5,900,1.2,3200);[262,392,523,784].forEach((f,i)=>tone(f,t+.1+i*.1,1.8,'triangle',.12))},
 bell(){[1,2,2.76,5.4].forEach((k,i)=>tone(196*k,t,3.5-i*.6,'sine',.22/(i+1)))},click(){tone(700,t,.05,'triangle',.1)}}[n]||(()=>{}))()}
const N=n=>440*2**((n-69)/12);
// Die Musik gewinnt mit jeder Zustellung ein Instrument
function music(){if(!AC||AC.state!='running')return;if(mt<AC.currentTime)mt=AC.currentTime+.05;while(mt<AC.currentTime+.2){const boss=G.mode=='play'&&bossOn()&&!(L.boss.id=='marta'&&L.boss.phase==3),quiet=L&&L.dark>0||G.mode=='end',sp=boss?.155:.2;const n=G.mode=='title'?G.delivered:Math.max(G.lv,0),i=mst%16,bar=(mst>>4)%8,maj=G.mode=='fin';
    const ch=maj?[[50,57,62,66],[55,59,62,67],[57,61,64,69],[50,57,62,66]]:[[50,57,62,65],[46,53,58,65],[41,53,57,60],[48,55,60,64]],c=ch[(bar>>1)%4],mel=[[74,0,0,77,0,76,0,74,0,0,69,0,0,72,0,0],[74,0,0,77,0,81,0,79,0,0,77,0,76,0,74,0],[72,0,0,69,0,72,0,74,0,0,77,0,0,76,0,0],[76,0,0,72,0,67,0,69,0,0,0,0,0,0,0,0]][(bar>>1)%4];
    if(!quiet){if(i==0&&bar%2==0)c.forEach((k,j)=>{tone(N(k+(j?0:0)),mt,sp*32,'sine',.09,MG,0,1.2);if(n>2)tone(N(k+12)*1.003,mt,sp*32,'triangle',.035,MG,0,1.6)});
      const m=mel[i];if(m&&(!boss)){const q=maj?({77:78,72:73}[m]||m):m;const g=tone(N(q),mt,1.2,'sine',.13,MG);g.connect(MG.dl);tone(N(q)*2.01,mt,.5,'sine',.05,MG)}
      if(n>0&&i%4==0)tone(N(c[0]-12+(i==12?7:0)),mt,.7,'triangle',.24,MG);if(n>1&&i%2==1)tone(N(c[1+(mst>>1)%3]+12),mt,.35,'triangle',.05,MG).connect(MG.dl);
      if((n>2||boss)&&i%4==2)noise(mt,.05,.16,6500,1,0,MG);if(n>3&&(i==4||i==12))noise(mt,.13,.22,1700,.8,0,MG);
      if(boss){if(i%4==0)tone(110,mt,.16,'sine',.5,MG,42);if(i%2==0)tone(N(c[0]-12),mt,.16,'sawtooth',.09,MG);if([0,3,6,10,12].includes(i))tone(N(c[1+(i%3)]+12),mt,.2,'square',.05,MG)}}
    mst++;mt+=sp}}
// ---------- Oberfläche ----------
const $=i=>document.getElementById(i),show=(id,on=true)=>$(id).classList.toggle('on',on);
let store={};try{store=JSON.parse(localStorage.getItem('nachtpost')||'{}')}catch(e){}
function save(){store={lv:G.lv,ups:G.ups,snips:G.snips,calm:G.calm,time:G.time,deaths:G.deaths,freed:G.freed||0,fifth:G.fifth,done:store.done};try{localStorage.setItem('nachtpost',JSON.stringify(store))}catch(e){}}
function hud(){const h=$('hearts');h.innerHTML='';for(let i=0;i<maxHp();i++){const e=document.createElement('i');if(i>=P.hp)e.className='off';h.append(e)}$('snip').textContent=`Schnipsel ${L.snip.filter(s=>s.got).length} von 3`}
function bossHud(){const b=L.boss;$('boss').style.display=b?.on&&b.phase<3?'block':'none';if(b){$('bossN').textContent=b.name;$('bossB').style.width=clamp(b.hp/b.max*100,0,100)+'%'}}
let rT=0;function radio(t){const r=$('radio');if(!t){r.classList.remove('on');return}r.textContent=t;r.classList.add('on');clearTimeout(rT);rT=setTimeout(()=>r.classList.remove('on'),2200+t.length*55)}
let D=null;function dialog(lines,cb,cls=''){G.mode='dialog';D={lines,i:0,n:0,cb,cls};show('dlg');dlgLine()}
function dlgLine(){const l=D.lines[D.i];D.n=0;$('dlg').classList.toggle('brief',!!l.brief);$('dlg').querySelector('.who').textContent=l.w||'';$('dlg').querySelector('.tx').textContent='';l.go?.()}
function dlgStep(dt){if(!D)return;const l=D.lines[D.i];if(D.n<l.t.length){const o=D.n|0;D.n+=dt*(l.brief?48:42);const n=Math.min(l.t.length,D.n|0);if(n!=o){$('dlg').querySelector('.tx').textContent=l.t.slice(0,n);if(n%3==0&&AC&&!muted&&!l.brief)tone(l.w=='Marta'?300:l.w=='Juna'?430:220,AC.currentTime,.035,'triangle',.05)}}}
function dlgNext(){if(!D)return;const l=D.lines[D.i];if(D.n<l.t.length){D.n=l.t.length;$('dlg').querySelector('.tx').textContent=l.t;return}sfx('click');if(++D.i<D.lines.length)dlgLine();else{const c=D.cb;D=null;show('dlg',false);c&&c()}}
function place(){const d=L.d;$('placeN').textContent=d.n;$('placeS').textContent=d.to;$('place').classList.add('on');setTimeout(()=>$('place').classList.remove('on'),3200)}
function enter(i){loadLevel(i);save();G.mode='play';for(const s of['title','up','fin','pause','dlg'])show(s,false);show('hud');In.throwQ=In.dashQ=false;hud();bossHud();place();
  if(i==4){radio('Marta: „'+L.d.start+'“');setTimeout(()=>G.lv==4&&G.mode=='play'&&radio('Die Tasche ist leer. Auf deinem Handrücken: ein Stempel. „Für Juna“.'),6500);setTimeout(()=>G.lv==4&&G.mode=='play'&&!G.firstFold&&radio('Die Mauer hat nur Briefschlitze. '+(In.src=='touch'?'Rechts ziehen und loslassen.':'Werfen.')),14000)}
  else setTimeout(()=>G.mode=='play'&&radio('Marta: „'+L.d.start+'“'),1500)}
function deliver(){L.done=.01;const d=L.d,g=L.goal;P.vx=P.vy=0;P.walk=0;P.fx=0;P.fy=-1;L.shots=[];sfx('prism');ring(g.x,g.y-30,300,'#ffe9c4',1.4);part(g.x,g.y-30,50,'#ffd9a0',240,1.8,4,-40);
  dialog([{w:d.who,t:d.door[0]},{brief:1,t:d.brief,go:()=>sfx('fold')},{w:d.who,t:d.door[1]},{w:'Marta',t:d.after}],()=>{G.delivered=G.lv+1;panorama()})}
function panorama(){G.mode='pano';show('hud',false);G.panoT=0;sfx('bell');G.lv++;save();G.lv--;}
function upgrade(next){G.mode='up';show('up');const c=$('cards');c.innerHTML='';const left=Object.keys(UPS).filter(u=>!has(u)).sort(()=>rnd()-.5).slice(0,3);for(const u of left){const b=document.createElement('button');b.id='u_'+u;b.append(UPS[u][0]);const s=document.createElement('span');s.textContent=UPS[u][1];b.append(s);b.onclick=()=>{G.ups.push(u);sfx('lamp');show('up',false);next()};c.append(b)}c.firstChild?.focus({preventScroll:true})}
function finale(){G.mode='end';G.end={t:0,open:false,said:false};G.delivered=5;show('hud',false);sfx('snip');store.done=true;save()}
function endLines(){const e=G.end;dialog([{w:'Juna',t:'Mama?'},{w:'Juna',t:'Du hast ja tatsächlich geschrieben.'},{w:'',t:'Papier wird auseinandergefaltet.',go:()=>{sfx('fold');e.open=true}},{brief:1,t:LAST},{w:'Juna',t:'Ach, Mama.'},{w:'',t:'Zum ersten Mal schlägt die Uhr sechs.',go:()=>{for(let i=0;i<6;i++)setTimeout(()=>sfx('bell'),i*900)}},{w:'Marta',t:LV[4].after}],()=>{
    if(G.snips.length>=15)dialog([{w:'',t:'Einige Wochen später. Das Radio knistert.'},{w:'Marta',t:'Postamt. Guten Morgen?'},{w:'Juna',t:'Hast du Sonntag schon was vor?'},{w:'Marta',t:'Ich kauf noch Brötchen.'}],credits);else credits()});G.mode='end'}
function credits(){G.mode='fin';G.panoT=0;const m=Math.floor(G.time/60),s=Math.floor(G.time%60);$('fInfo').textContent=`Fünf von fünf Briefen. ${m} Min ${s} Sek, ${G.freed||0} Sätze zu Ende gesprochen, ${G.snips.length} von 15 Schnipseln gefunden.`+(G.snips.length<15?' Wer alle findet, hört, wie es weitergeht.':'');setTimeout(()=>G.mode=='fin'&&show('fin'),4200);store.lv=0;store.over=true;try{localStorage.setItem('nachtpost',JSON.stringify(store))}catch(e){}}
function title(){G.mode='title';L=null;G.zoom=1;resize();for(const s of['hud','up','fin','pause','dlg'])show(s,false);show('title');const c=store.lv>0||store.ups?.length;$('bCont').hidden=!(c&&!store.over&&store.lv<5);G.calm=!!store.calm;calmL();G.delivered=store.over?5:store.lv||0;
  $('keys').textContent=matchMedia('(pointer:coarse)').matches?'Links laufen. Rechts ziehen und loslassen: werfen. Rechts tippen: zurückrufen.':'WASD laufen. Maus zielen, Klick wirft und ruft zurück. Umschalt springt. Oder: Pfeile, Leertaste, K.'}
const calmL=()=>{$('bCalm').textContent='Ruhiger Modus: '+(G.calm?'an':'aus');$('bCalm').setAttribute('aria-pressed',G.calm)};
$('bNew').onclick=()=>{audio();Object.assign(G,{ups:[],snips:[],time:0,deaths:0,freed:0,firstFold:false,fifth:false,delivered:0});store.over=false;show('title',false);dialog(INTRO.map(t=>({w:'Marta, über Funk',t})),()=>enter(0));G.mode='pre'};
$('bCont').onclick=()=>{audio();Object.assign(G,{ups:store.ups||[],snips:store.snips||[],time:store.time||0,deaths:store.deaths||0,freed:store.freed||0,fifth:!!store.fifth,firstFold:false});show('title',false);const lv=clamp(store.lv,0,4);const go=()=>enter(lv);if(G.ups.length<lv){G.delivered=lv;upgrade(go)}else go()};
$('bCalm').onclick=()=>{G.calm=!G.calm;store.calm=G.calm;calmL();audio();sfx('click')};
function pause(){if(G.mode!='play')return;G.mode='pause';show('pause');$('pInfo').textContent=G.ups.length?'Dabei: '+G.ups.map(u=>UPS[u][0]).join(', ')+'.':'Marta wartet am Funkgerät.'}
function resume(){show('pause',false);G.mode='play';In.throwQ=In.dashQ=false}
$('bPause').onclick=pause;$('bRes').onclick=resume;$('bQuit').onclick=()=>{save();title()};$('bAgain').onclick=title;$('bLant').onclick=()=>{resume();if(!P.dead&&!P.fly?.last)respawn()};
$('bSnd').onclick=()=>{muted=!muted;if(AC){SG.gain.value=muted?0:.5;MG.gain.value=muted?0:.3}$('bSnd').textContent='Ton: '+(muted?'aus':'an')};
$('dlg').onclick=dlgNext;
// ---------- Eingabe ----------
const K={};const MV={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
function mv(){let x=0,y=0;for(const k in MV)if(K[k]){x+=MV[k][0];y+=MV[k][1]}In.mx=clamp(x,-1,1);In.my=clamp(y,-1,1)}
addEventListener('keydown',e=>{if(D&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();if(!e.repeat)dlgNext();return}if(e.code=='Escape'){G.mode=='play'?pause():G.mode=='pause'&&resume();return}
  if(MV[e.code]||e.code=='Space'&&G.mode=='play')e.preventDefault();if(e.repeat)return;K[e.code]=1;mv();if(G.mode!='play')return;
  if(e.code=='Space'||e.code=='KeyJ'){In.src='key';In.held=true;In.throwQ=true}if(e.code=='ShiftLeft'||e.code=='ShiftRight'||e.code=='KeyK')In.dashQ=true});
addEventListener('keyup',e=>{delete K[e.code];mv();if(e.code=='Space'||e.code=='KeyJ'){In.held=false;if(B&&L)throwRelease()}});
addEventListener('blur',()=>{for(const k in K)delete K[k];mv();pause()});
const tp={};let jid=null,aid=null;
cv.addEventListener('pointerdown',e=>{audio();if(G.mode!='play')return;if(e.pointerType=='mouse'){In.src='mouse';In.cx=e.clientX;In.cy=e.clientY;wpos();if(e.button==2)In.dashQ=true;else In.throwQ=true;return}
  document.body.classList.add('touch');In.src='touch';tp[e.pointerId]={x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,t:G.t};if(e.clientX<innerWidth*.45&&jid==null)jid=e.pointerId;else if(aid==null)aid=e.pointerId});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){In.cx=e.clientX;In.cy=e.clientY;if(Math.abs(e.movementX)+Math.abs(e.movementY)>2)In.src='mouse';return}const p=tp[e.pointerId];if(!p)return;p.cx=e.clientX;p.cy=e.clientY;const dx=p.cx-p.x,dy=p.cy-p.y,d=hyp(dx,dy);
  if(e.pointerId==jid){const m=Math.min(1,d/46);In.mx=d>6?dx/d*m:0;In.my=d>6?dy/d*m:0}else if(e.pointerId==aid&&d>14){In.ax=dx/d;In.ay=dy/d;In.aimD=clamp(d/90,.2,1)*RNG}});
const pup=e=>{const p=tp[e.pointerId];if(!p)return;delete tp[e.pointerId];if(e.pointerId==jid){jid=null;In.mx=In.my=0}if(e.pointerId==aid){aid=null;const d=hyp(p.cx-p.x,p.cy-p.y);if(e.type=='pointerup'){if(d<=14)In.aimD=0;if(G.mode=='play')throwPress()}In.aimD=0}};
addEventListener('pointerup',pup);addEventListener('pointercancel',pup);addEventListener('contextmenu',e=>e.preventDefault());
$('bDash').addEventListener('pointerdown',e=>{e.preventDefault();In.dashQ=true});
function wpos(){if(G.css){In.wx=In.cx/G.css+(G.ox||0);In.wy=In.cy/G.css+(G.oy||0)}}
// ---------- Takt ----------
function frame(dt){const zt=(G.mode=='play'||G.mode=='dialog')&&L&&bossOn()?(P.fly?.last&&!P.fly.back?.82:L.boss.id=='marta'?1.46:1.32):1,z0=G.zoom||1;if(zt!=z0){G.zoom=lerp(z0,zt,1-Math.exp(-dt*(P?.fly?.last?.5:3)));if(Math.abs(zt-G.zoom)<.003)G.zoom=zt;resize()}wpos();
  if(G.mode=='play'||G.mode=='dialog'){step(dt);if(L&&L.done)L.done=Math.min(1,L.done+dt*.5);if(L?.i==4&&!G.fifth&&P.x>43.6*T&&P.x<49*T&&!P.fly&&!P.dead&&G.mode=='play'){G.fifth=true;upgrade(()=>{G.mode='play';save();radio('Hinter dieser Mauer liegt das Postamt.')})}}else G.t+=dt;
  if(L)$('hud').style.opacity=P.fly?.last?0:1;dlgStep(dt);
  if(G.mode=='pano'){G.panoT+=dt;if(G.panoT>3.6){const n=G.lv+1;upgrade(()=>enter(n))}}
  if(G.mode=='end'&&G.end){G.end.t+=dt;if(G.end.t>4.4&&!G.end.said){G.end.said=true;endLines()}}
  if(G.mode=='fin'&&G.panoT!=null)G.panoT+=dt}
function draw(){const m=G.mode;if(m=='title'||m=='pre'||!L)drawPano(G.delivered,store.over&&m=='title'?.9:0);else if(m=='pano'||m=='up'&&!(L.i==4))drawPano(m=='pano'?G.delivered-(G.panoT<1.1?1:0):G.delivered,0);else if(m=='end'||G.end&&m=='dialog')drawEnd(G.end);else if(m=='fin')drawPano(5,clamp(G.panoT/5,.1,1),{gone:1,fly:1});else drawWorld()}
let last=0,acc=0,manual=false;function loop(n){requestAnimationFrame(loop);if(manual)return;const dt=Math.min(.05,(n-last)/1000||0);last=n;acc+=dt;let k=0;while(acc>=1/60&&k++<3){frame(1/60);acc-=1/60}draw()}
addEventListener('resize',resize);resize();title();document.fonts?.load('30px "Reenie Beanie"');requestAnimationFrame(loop);
window.NP={G,In,frame,draw,enter,get L(){return L},get P(){return P},get B(){return B},stop(){manual=true},go(){manual=false}};
