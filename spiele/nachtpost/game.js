// ---------- Spiellogik ----------
const T=48,RNG=330,TAU=Math.PI*2;
const hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const dst=(a,b)=>hyp(a.x-b.x,a.y-b.y),angd=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const G={mode:'title',lv:0,ups:[],snips:[],calm:false,time:0,t:0,deaths:0,shake:0,stop:0,parts:[],words:[],rings:[],cam:{x:0,y:0},delivered:0};
const In={mx:0,my:0,ax:1,ay:0,aimD:RNG,src:'key',held:false,throwQ:false,dashQ:false,cx:0,cy:0};
let L=null,P=null,B=null; // Bezirk, Figur, Brief
const has=u=>G.ups.includes(u);
const maxHp=()=>G.calm?8:5;
const lightR=()=>(has('fast')?116:138);

function loadLevel(i){
  const d=LV[i],g=Array.from({length:d.H},()=>Array(d.W).fill('#'));
  L={hint:[],i,d,g,W:d.W,H:d.H,lan:[],pri:[],mir:[],lens:[],foes:[],snip:[],gates:{},press:[],plats:[],wet:new Map(),torn:new Set(),goal:null,shots:[],trails:[],anch:[],boss:null,done:false,litN:0,dark:0,t:0};
  const R=(x,y,w,h,c='.')=>{for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++)g[j][k]=c};
  const objs=[];d.make(R,(c,x,y)=>objs.push([c,x,y]));
  let sn=0;
  for(const[c,tx,ty]of objs){const o={x:tx*T+T/2,y:ty*T+T/2,tx,ty,c};
    if(c=='@')L.start=o;else if(c=='!'){L.goal=o}
    else if(c=='*'){o.id=i*3+sn++;o.got=G.snips.includes(o.id);o.vis=0;L.snip.push(o)}
    else if('abcl'.includes(c)){o.lit=0;(d.kinds?.[c]=='prism'?L.pri:L.lan).push(o);o.water=g[ty][tx]=='~';g[ty][tx]='O'}
    else if('/\\'.includes(c)){o.a=c=='/'?1:-1;o.rot=o.a;L.mir.push(o);g[ty][tx]='O'}
    else if('<>^v'.includes(c)){o.dir={'>':[1,0],'<':[-1,0],'^':[0,-1],v:[0,1]}[c];L.lens.push(o);g[ty][tx]='O'}
    else if(c=='o'){L.anch.push(o);g[ty][tx]='.'}
    else if(FOE[c])L.foes.push(mkFoe(c,o.x,o.y))}
  for(let y=0;y<d.H;y++)for(let x=0;x<d.W;x++){const c=g[y][x];if(c>='A'&&c<='Z'&&c!='O')(L.gates[c]??={open:false,t:0,tiles:[]}).tiles.push([x,y])}
  for(const[a,b,c,e]of d.plats||[])L.plats.push({x:a*T,y:b*T,ax:a*T,ay:b*T,bx:c*T,by:e*T,w:96,h:96,dir:1,wait:0,on:0});
  for(const[x,y]of d.press||[])L.press.push({x:x*T+T/2,y:y*T+T/2,tx:x,ty:y,ph:1.7,on:0});
  if(d.boss)L.boss=mkBoss(d.boss);
  P={x:L.start.x,y:L.start.y,vx:0,vy:0,fx:1,fy:0,hp:maxHp(),inv:0,dash:0,dcd:0,walk:0,held:0,safe:{x:L.start.x,y:L.start.y},cp:{x:L.start.x,y:L.start.y},fly:null,fold:0,fcd:0,self:!!d.self,scarf:Array.from({length:9},()=>({x:L.start.x,y:L.start.y-26})),hurt:0,blink:0};
  B={st:'hand',x:P.x,y:P.y,vx:0,vy:0,left:0,off:0,still:0,hit:new Set(),n:0,twin:null,spin:0};
  G.lv=i;G.words=[];G.parts=[];G.rings=[];G.cam.x=P.x;G.cam.y=P.y;
  if(typeof renderGround=='function')renderGround();
}
function mkFoe(c,x,y){const f=FOE[c];return{c,x,y,hx:x,hy:y,hp:f.hp,r:f.r,t:rnd(3),st:'idle',st_t:0,vx:0,vy:0,face:rnd(TAU),stun:0,flash:0,awake:false,ph:rnd(TAU),alive:true,clones:c=='w'?[0,1,2]:null,cd:rnd(1,2)}}
// ---------- Kacheln ----------
const at=(tx,ty)=>L.g[ty]?.[tx]??'#';
const tileAt=(x,y)=>at(Math.floor(x/T),Math.floor(y/T));
const bossOn=()=>L.boss&&L.boss.on&&!L.boss.dead;
function solid(c,who){ // who: walk | letter | self
  if(c=='#')return true;
  if(c>='A'&&c<='Z'&&c!='O')return !L.gates[c].open;
  if(c=='s')return who=='walk'||(L.d.self&&L.boss.on);
  if(c=='O')return who=='walk';
  return false}
function circSolid(x,y,r,who){for(let ty=Math.floor((y-r)/T);ty<=Math.floor((y+r)/T);ty++)for(let tx=Math.floor((x-r)/T);tx<=Math.floor((x+r)/T);tx++){
    if(!solid(at(tx,ty),who))continue;const nx=clamp(x,tx*T,tx*T+T),ny=clamp(y,ty*T,ty*T+T);if((x-nx)**2+(y-ny)**2<r*r)return true}
  if(who=='walk')for(const p of L.press)if(pressDown(p)>.5&&Math.abs(x-p.x)<T/2+r-2&&Math.abs(y-p.y)<T/2+r-2)return true;
  return false}
const pressDown=p=>{const t=p.ph;return t<1.3?0:t<1.45?(t-1.3)/.15:t<2.05?1:1-(t-2.05)/.55};
const wetKey=(tx,ty)=>ty*999+tx;
const onPlat=(x,y)=>L.plats.find(p=>x>p.x-3&&x<p.x+p.w+3&&y>p.y-3&&y<p.y+p.h+3);
function ground(x,y){const tx=Math.floor(x/T),ty=Math.floor(y/T),c=at(tx,ty);
  if(L.torn.has(wetKey(tx,ty)))return false;
  if(c=='_')return !!onPlat(x,y);if(c=='~')return (L.wet.get(wetKey(tx,ty))||0)>0;return !solid(c,'walk')}
function los(x,y,x2,y2){const n=Math.ceil(hyp(x2-x,y2-y)/20);for(let i=1;i<n;i++){const c=tileAt(lerp(x,x2,i/n),lerp(y,y2,i/n));if(c=='#'||(c>='A'&&c<='Z'&&c!='O'&&!L.gates[c].open))return false}return true}
// ---------- Licht der Welt: nur Brief (unterwegs), Laternen, Strahl, Selbstwurf ----------
function letterLight(){if(P.fly)return{x:P.x,y:P.y,r:lightR()+20};if(B.st=='hand'||B.off>0)return null;return{x:B.x,y:B.y,r:lightR()+(has('seal')?Math.min(90,B.still*32):0)}}
function litAt(x,y){const l=letterLight();if(l&&hyp(x-l.x,y-l.y)<l.r)return true;if(B.twin&&B.off<=0&&hyp(x-B.twin.x,y-B.twin.y)<lightR())return true;
  for(const o of L.lan)if(o.lit&&hyp(x-o.x,y-o.y)<158)return true;return false}
// ---------- Effekte ----------
function part(x,y,n,col,sp=120,life=.7,size=3,g=0){for(let i=0;i<n&&G.parts.length<700;i++){const a=rnd(TAU),s=rnd(sp*.2,sp);G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,l:life*rnd(.6,1.3),c:col,s:size*rnd(.6,1.4),g,r:rnd(TAU),vr:rnd(-6,6)})}}
function word(x,y,t,col='#fff0d6',l=2.1,s=30){G.words.push({x,y,t,c:col,l,a:0,s})}
function ring(x,y,r,col='#ffe3b8',l=.45){G.rings.push({x,y,r,c:col,l,t:0})}
const kick=(s,st=0)=>{G.shake=Math.max(G.shake,s);G.stop=Math.max(G.stop,st)};
// ---------- Schaden ----------
function hurt(n,x,y,force){if(!force&&(P.inv>0||P.fly&&!P.fly.fall||P.dash>0)||G.mode!='play'||P.dead||L.done)return false;
  P.hp-=n;P.inv=G.calm?1.8:1.2;P.hurt=.35;P.held=0;const a=Math.atan2(P.y-y,P.x-x);if(!force){P.vx=Math.cos(a)*340;P.vy=Math.sin(a)*340}
  kick(9,.07);part(P.x,P.y-18,14,'#fff0d6',190,.8,4,120);sfx('hurt');hud();if(P.hp<=0)die();return true}
function die(){P.dead=1.9;G.deaths++;sfx('die');part(P.x,P.y-16,46,'#fff0d6',260,1.4,5,90);radio(pick(FAIL));B.st='hand';B.twin=null}
function respawn(){P.dead=0;P.hp=maxHp();P.x=P.cp.x;P.y=P.cp.y;P.vx=P.vy=0;P.inv=1.5;P.fly=null;P.held=0;P.safe={...P.cp};B.st='hand';L.shots=[];
  if(L.boss&&!L.boss.dead)resetBoss();for(const f of L.foes){if(f.alive){f.x=f.hx;f.y=f.hy;f.st='idle';f.awake=false;f.stun=0}}hud()}
function fallOff(){sfx('splash');part(P.x,P.y,16,L.d.rain?'#a9c8ff':'#fff0d6',150,.7,3,200);const wasInv=P.inv;P.x=P.safe.x;P.y=P.safe.y;P.vx=P.vy=0;P.dash=0;P.fly=null;if(wasInv<=0||G.calm===false)hurt(1,P.x,P.y+1,true)}
function hitFoe(f,dmg,vx,vy,leg){
  if(!f.alive)return false;
  if(f.c=='e'&&leg!='beam'&&f.stun<=0){if(Math.cos(f.face)*vx+Math.sin(f.face)*vy<0){f.flash=.12;sfx('tink');part(f.x,f.y-14,6,'#b9c6ff',140,.3,3);ring(f.x,f.y-14,34,'#b9c6ff',.2);return 'block'}}
  if(f.c=='x'&&f.st=='inhale')dmg=9;if(f.c=='j'&&f.st=='stuck')dmg=2;if(f.c=='k'&&f.st=='hide')return false;
  f.hp-=dmg;f.flash=.15;f.vx+=Math.sign(vx)*60;f.vy+=Math.sign(vy)*60;f.awake=true;kick(3,.035);sfx('hit');part(f.x,f.y-14,10,'#2a2148',170,.6,5);part(f.x,f.y-14,6,'#ffe3b8',170,.5,3);
  if(f.hp<=0){f.alive=false;const D=FOE[f.c];word(f.x,f.y-30,pick(D.e),'#ffe9c4',2.6,33);part(f.x,f.y-14,26,'#ffd9a0',130,1.4,4,-60);ring(f.x,f.y-10,70);sfx('free');if(f.c=='k')P.held=0;G.freed=(G.freed||0)+1;
    G.heal=(G.heal||0)+1;if(G.heal>=6&&P.hp<maxHp()){G.heal=0;P.hp++;hud();word(P.x,P.y-50,'+1','#ff9c8f',1.4,30)}}
  return true}
// ---------- Brief ----------
function aim(){ // Richtung und Weite je nach Eingabegerät
  if(In.src=='mouse'){const dx=In.wx-P.x,dy=In.wy-(P.y-14),d=hyp(dx,dy)||1;return{x:dx/d,y:dy/d,d:clamp(d,60,RNG),hold:false}}
  if(In.src=='touch'&&In.aimD)return{x:In.ax,y:In.ay,d:In.aimD,hold:false};
  let bx=P.fx,by=P.fy,bd=RNG,hold=true,best=.5; // Tastatur: Zielhilfe
  const c=[...L.foes.filter(f=>f.alive&&(f.awake||f.c=='k')),...L.lan.filter(o=>!o.lit),...L.lens,...L.mir,...(P.self?L.anch:[])];if(bossOn())c.push(...bossTargets());
  for(const o of c){const dx=o.x-P.x,dy=o.y-(P.y),d=hyp(dx,dy);if(d<30||d>RNG+20)continue;const a=Math.abs(angd(Math.atan2(dy,dx),Math.atan2(P.fy,P.fx)));if(a<best){best=a;bx=dx/d;by=dy/d;bd=Math.min(RNG,d+6);hold=false}}
  return{x:bx,y:by,d:bd,hold}}
function throwPress(){if(G.mode!='play'||P.dead||L.done)return;
  if(P.self)return selfThrow();
  if(B.st=='hand'){const a=aim(),sp=640*(has('fast')?1.8:1)*(has('pierce')?.82:1);Object.assign(B,{st:'out',x:P.x,y:P.y-14,vx:a.x*sp,vy:a.y*sp,left:a.d,hold:a.hold,gone:0,still:0,sp});B.hit.clear();B.mirHit=null;
    B.n++;B.twin=has('copy')&&B.n%3==0?{x:P.x,y:P.y-14,vx:-B.vx,vy:-B.vy,left:a.d,hit:new Set()}:null;P.fx=a.x;P.fy=a.y;P.throwT=.22;sfx('throw')}
  else if(B.st!='back'){B.st='back';B.hit.clear();B.twin&&B.twin.hit.clear();sfx('recall')}}
function throwRelease(){if(B.st=='out'&&B.hold)B.hold=false,B.left=Math.min(B.left,Math.max(0,95-B.gone))}
function letterHits(o,leg){let stop=false;
  for(const f of L.foes)if(f.alive&&!o.hit.has(f)&&hyp(f.x-o.x,f.y-14-o.y)<f.r+15){const r=hitFoe(f,1,o.vx,o.vy,leg);if(r){o.hit.add(f);if(leg=='out'&&(r=='block'||!has('pierce')))stop=true}}
    else if(f.alive&&f.clones)for(const k of [...f.clones]){const c=clonePos(f,k);if(hyp(c.x-o.x,c.y-14-o.y)<28){f.clones.splice(f.clones.indexOf(k),1);part(c.x,c.y-14,12,'#8f86b8',120,.5,4);sfx('tink')}}
  if(bossOn()&&!o.hit.has(L.boss)){const r=bossHit(o,leg);if(r){o.hit.add(L.boss);if(leg=='out'&&(r=='block'||!has('pierce')))stop=true}}
  return stop}
function touchWorld(x,y,self){for(const o of L.lan)if(!o.lit&&hyp(o.x-x,o.y-8-y)<(self?44:36))lightLan(o);
  for(const s of L.snip)if(!s.got&&s.vis>.3&&hyp(s.x-x,s.y-y)<(self?46:38))takeSnip(s)}
function lightLan(o){o.lit=.01;L.litN++;sfx('lamp');ring(o.x,o.y-20,170,'#ffd9a0',.8);part(o.x,o.y-30,24,'#ffd08a',150,1.1,3,-40);kick(2);
  if(P.hp<maxHp()){P.hp=maxHp();hud()}P.cp={...P.safe};P.cpT=1.6;checkGates()}
function checkGates(){for(const k in L.gates){if(k=='Z')continue;const g=L.gates[k],lo=k.toLowerCase(),all=[...L.lan,...L.pri].filter(o=>o.c==lo);
  if(!g.open&&all.length&&all.every(o=>o.lit)&&!(L.d.boss?.gate==k&&bossOn())){g.open=true;sfx('gate');kick(5);for(const[x,y]of g.tiles)part(x*T+24,y*T+24,14,'#2a2148',120,.9,5)}}}
function takeSnip(s){s.got=true;if(!G.snips.includes(s.id))G.snips.push(s.id);sfx('snip');part(s.x,s.y,18,'#fff0d6',120,1,4,-30);radio('„'+SNIPS[s.id]+'“',1);save();hud()}
function updLetter(dt){
  if(B.off>0)B.off-=dt;
  if(B.st=='hand'){B.x=P.x;B.y=P.y-14;return}
  B.spin+=dt*(B.st=='hover'||B.st=='lens'?1.2:16);
  const steps=3,h=dt/steps;
  if(B.st=='out')for(let i=0;i<steps&&B.st=='out';i++){const nx=B.x+B.vx*h,ny=B.y+B.vy*h;
    if(solid(tileAt(nx,ny),'letter')){B.st='hover';sfx('land');break}
    B.x=nx;B.y=ny;B.gone+=B.sp*h;B.left-=B.sp*h;touchWorld(B.x,B.y);
    for(const m of L.mir)if(B.mirHit!=m&&hyp(m.x-B.x,m.y-6-B.y)<30){B.mirHit=m;m.a*=-1;sfx('mirror');part(m.x,m.y-10,8,'#d7e4ff',110,.4,3);B.st='hover'}
    for(const l of L.lens)if(hyp(l.x-B.x,l.y-6-B.y)<30){B.st='lens';B.lens=l;B.x=l.x;B.y=l.y-12;sfx('lamp')}
    if(B.st=='out'&&letterHits(B,'out')){B.st='hover'}
    if(B.left<=0&&B.st=='out')B.st='hover'}
  else if(B.st=='back')for(let i=0;i<steps&&B.st=='back';i++){const dx=P.x-B.x,dy=P.y-14-B.y,d=hyp(dx,dy)||1,s=780*(has('fast')?1.5:1);B.vx=dx/d*s;B.vy=dy/d*s;B.x+=B.vx*h;B.y+=B.vy*h;touchWorld(B.x,B.y);letterHits(B,'back');
    if(has('pull'))for(const f of L.foes)if(f.alive&&f.c!='k'){const q=hyp(f.x-B.x,f.y-14-B.y);if(q<130&&q>8){f.x+=(B.x-f.x)/q*330*h;f.y+=(B.y+14-f.y)/q*330*h}}
    if(d<26){B.st='hand';B.twin=null;sfx('catch');G.caught=true;P.catchT=.2}}
  else{B.still+=dt;const pl=onPlat(B.x,B.y);if(B.st=='hover'&&pl){B.x+=pl.dx||0;B.y+=pl.dy||0}
    if(has('seal')&&B.still>2)for(const f of L.foes)if(f.alive&&dst(f,B)<lightR()*.9)f.stun=Math.max(f.stun,.2)}
  const w=B.twin;if(w){if(B.st=='back'){const dx=P.x-w.x,dy=P.y-14-w.y,d=hyp(dx,dy)||1;w.vx=dx/d*780;w.vy=dy/d*780;w.x+=w.vx*dt;w.y+=w.vy*dt;letterHits(w,'back');if(d<30)B.twin=null}
    else if(w.left>0){const nx=w.x+w.vx*dt,ny=w.y+w.vy*dt;if(solid(tileAt(nx,ny),'letter'))w.left=0;else{w.x=nx;w.y=ny;w.left-=B.sp*dt;touchWorld(w.x,w.y);if(letterHits(w,'out'))w.left=0}}}
  if(B.st=='out'||B.st=='back')trail(B.x,B.y)}
function trail(x,y){const l=L.trails.at(-1);if(!l||hyp(l.x-x,l.y-y)>14)L.trails.push({x,y,t:0,l:has('trail')?3:.35})}
// ---------- Selbstwurf (Akt III): die Botin ist der Brief ----------
function selfThrow(){
  if(P.fly){if(!P.fly.back){P.fly.back=true;sfx('recall');if(P.fly.last)lastRecall()}return}
  if(P.fcd>0||P.held>0)return;const a=aim(),bs=L.boss;
  if(bs.on&&bs.phase==3){const dx=bs.slit.x-P.x,dy=bs.slit.y-P.y;if(Math.abs(angd(Math.atan2(a.y,a.x),Math.atan2(dy,dx)))<.55){const d=hyp(dx,dy);P.fly={ox:P.x,oy:P.y,vx:dx/d*58,vy:dy/d*58,left:d,sp:58,last:true,hit:new Set(),t:0};sfx('fold');bs.say=0;return}}
  const sp=620*(has('fast')?1.5:1);P.fly={ox:P.x,oy:P.y,vx:a.x*sp,vy:a.y*sp,left:a.d,sp,hold:a.hold,hit:new Set(),t:0};P.fx=a.x;P.fy=a.y;P.folded=true;sfx(G.firstFold?'throw':'fold');if(!G.firstFold){G.firstFold=true;kick(0,.25);ring(P.x,P.y-14,220,'#fff0d6',1.1)}}
function updFly(dt){const f=P.fly;f.t+=dt;const steps=4,h=dt/steps;
  for(let i=0;i<steps&&P.fly;i++){
    if(f.back){const dx=f.ox-P.x,dy=f.oy-P.y,d=hyp(dx,dy);const s=f.last?240:860;if(d<14||d<s*h){P.x=f.ox;P.y=f.oy;endFly();break}f.vx=dx/d*s;f.vy=dy/d*s;P.x+=f.vx*h;P.y+=f.vy*h}
    else{const nx=P.x+f.vx*h,ny=P.y+f.vy*h;if(!f.last&&circSolid(nx,ny,9,'self')){land();break}
      P.x=nx;P.y=ny;f.left-=f.sp*h;if(f.hold&&!In.held&&f.t>.14){f.hold=false;f.left=Math.min(f.left,10)}
      if(f.last){if(f.left<=0){P.fly=null;P.gone=true;finale();return}}else if(f.left<=0){land();break}}
    touchWorld(P.x,P.y-10,true);const o={x:P.x,y:P.y-14,vx:f.vx,vy:f.vy,hit:f.hit};letterHits(o,'self');if(has('copy')&&f.t<.4&&!f.tw){f.tw=true;for(const q of L.foes)if(q.alive&&dst(q,P)<110)hitFoe(q,1,-f.vx,-f.vy,'self')}
    if(has('pull')&&f.back)for(const q of L.foes)if(q.alive&&dst(q,P)<130&&q.c!='k'){q.x+=(P.x-q.x)*h*3;q.y+=(P.y-q.y)*h*3}}
  if(P.fly)trail(P.x,P.y-14)}
function land(){let ok=ground(P.x,P.y)&&!circSolid(P.x,P.y,12,'walk');
  if(!ok){let best=null,bd=1e9;const f=P.fly,sx=Math.sign(f.vx),l=hyp(f.vx,f.vy)||1;
    for(let r=6;r<=66&&!best;r+=6)for(let a=0;a<16;a++){const x=P.x+Math.cos(a/16*TAU)*r,y=P.y+Math.sin(a/16*TAU)*r;if(ground(x,y)&&!circSolid(x,y,13,'walk')){const s=-(Math.cos(a/16*TAU)*f.vx+Math.sin(a/16*TAU)*f.vy)/l;if(s<bd){bd=s;best={x,y}}}}
    if(best){P.x=best.x;P.y=best.y;ok=true}}
  if(ok){endFly();ring(P.x,P.y,40,'#fff0d6',.25)}
  else{const f=P.fly;f.back=true;f.fall=true;sfx('recall');word(P.x,P.y-20,'kein Halt','#cdbfd6',1.1,26);if(!G.calm&&P.hp>1){P.hp--;hud();P.hurt=.3}}}
function endFly(){P.fly=null;P.fcd=.16;P.inv=Math.max(P.inv,.28);P.vx=P.vy=0;sfx('land')}
// ---------- Figur ----------
function updPlayer(dt){
  if(P.dead){P.dead-=dt;if(P.dead<=0)respawn();return}
  for(const k of['inv','dcd','hurt','fcd','throwT','catchT','cpT'])if(P[k]>0)P[k]-=dt;
  if(P.fly){updFly(dt);return}
  const pl=onPlat(P.x,P.y);if(pl&&tileAt(P.x,P.y)=='_'){P.x+=pl.dx||0;P.y+=pl.dy||0}
  let mx=In.mx,my=In.my;const m=hyp(mx,my);if(m>1){mx/=m;my/=m}
  if(In.dashQ){In.dashQ=false;if(P.dcd<=0&&P.held<=0){const a=m>.2?Math.atan2(my,mx):Math.atan2(P.fy,P.fx);P.dash=.19;P.dashed=true;P.dcd=.62;P.dx=Math.cos(a);P.dy=Math.sin(a);P.inv=Math.max(P.inv,.27);sfx('dash');part(P.x,P.y-6,7,'#fff0d6',80,.4,3)}}
  let vx,vy;
  if(P.held>0){P.held-=dt;vx=vy=0;if(P.held<=0)hurt(1,P.x,P.y+1)}
  else if(P.dash>0){P.dash-=dt;vx=P.dx*610;vy=P.dy*610}
  else{const k=Math.exp(-dt*13);P.vx=lerp(mx*208,P.vx,k);P.vy=lerp(my*208,P.vy,k);vx=P.vx;vy=P.vy;if(L.pullF){vx+=L.pullF.x;vy+=L.pullF.y}}
  if(m>.15){if(In.src!='mouse'||P.throwT<=0){P.fx=mx/(hyp(mx,my)||1);P.fy=my/(hyp(mx,my)||1)}P.walk+=dt*m*11}else P.walk=0;
  const n=Math.ceil(hyp(vx,vy)*dt/6)||1;for(let i=0;i<n;i++){const sx=vx*dt/n,sy=vy*dt/n;const free=P.dash>0;
    if(!circSolid(P.x+sx,P.y,13,'walk')&&(free||ground(P.x+sx,P.y)||!ground(P.x,P.y)))P.x+=sx;
    if(!circSolid(P.x,P.y+sy,13,'walk')&&(free||ground(P.x,P.y+sy)||!ground(P.x,P.y)))P.y+=sy}
  if(P.dash<=0){if(!ground(P.x,P.y)){P.coy=(P.coy||0)+dt;if(P.coy>.09){let s=null;for(const a of[0,1,2,3,4,5,6,7]){const x=P.x+Math.cos(a*TAU/8)*18,y=P.y+Math.sin(a*TAU/8)*18;if(ground(x,y)&&!circSolid(x,y,13,'walk'))s={x,y}}if(s){P.x=s.x;P.y=s.y}else fallOff()}}
    else{P.coy=0;const c=tileAt(P.x,P.y);if(c=='.'&&!L.press.some(p=>hyp(p.x-P.x,p.y-P.y)<50)&&!L.torn.size&&[[-14,0],[14,0],[0,-14],[0,14]].every(([a,b])=>at(Math.floor((P.x+a)/T),Math.floor((P.y+b)/T))!='~'))P.safe={x:P.x,y:P.y}}}
  touchWorld(P.x,P.y-6,false);
  if(L.goal&&!L.done&&hyp(L.goal.x-P.x,L.goal.y-P.y)<62){if(B.st=='hand')deliver();else if(B.st!='back')throwPress()}}
// ---------- Gegner ----------
const clonePos=(f,k)=>{const a=f.ph+f.t*1.1+(k+1)*TAU/4,r=96;return{x:f.cx+Math.cos(a)*r,y:f.cy+Math.sin(a)*r}};
function updFoe(f,dt){f.t+=dt;if(f.flash>0)f.flash-=dt;
  if(f.stun>0){f.stun-=dt;return}
  const d=dst(f,P);
  if(!f.awake){if(d<330&&!P.dead&&los(f.x,f.y,P.x,P.y)){f.awake=true;if(f.c!='h'&&f.c!='k')word(f.x,f.y-34,FOE[f.c].n,'#d9cdf5',1.5,28)}else return}
  if(P.dead)return;
  const go=(x,y,s)=>{const a=Math.atan2(y-f.y,x-f.x);f.vx=lerp(f.vx,Math.cos(a)*s,dt*5);f.vy=lerp(f.vy,Math.sin(a)*s,dt*5)};
  f.st_t+=dt;const touch=(x,y,r)=>{if(hyp(P.x-x,P.y-y)<r+12)hurt(1,x,y)};let ghost=f.c=='h'||f.c=='x'||f.c=='w';
  if(f.c=='h'){const l=letterLight(),lure=l&&B.st!='hand'&&dst(f,B)<250;const tx=lure?B.x:P.x,ty=lure?B.y+14:P.y;const w=Math.sin(f.t*3+f.ph)*.7;const a=Math.atan2(ty-f.y,tx-f.x)+w;go(f.x+Math.cos(a)*50,f.y+Math.sin(a)*50,lure&&dst(f,{x:tx,y:ty})<40?0:92);touch(f.x,f.y,f.r-2)}
  else if(f.c=='j'){if(f.st=='idle'){go(P.x,P.y,62);if(d<290&&f.st_t>.8&&los(f.x,f.y,P.x,P.y)){f.st='aim';f.st_t=0;sfx('warn')}}
    else if(f.st=='aim'){f.vx*=.8;f.vy*=.8;if(f.st_t<.5)f.face=Math.atan2(P.y-f.y,P.x-f.x);if(f.st_t>.78){f.st='run';f.st_t=0;sfx('dash')}}
    else if(f.st=='run'){f.vx=Math.cos(f.face)*500;f.vy=Math.sin(f.face)*500;if(f.bump||f.st_t>.85){f.st='stuck';f.st_t=0;f.vx=f.vy=0;if(f.bump){kick(4);sfx('thud')}}}
    else if(f.st_t>1.25){f.st='idle';f.st_t=0}touch(f.x,f.y,f.st=='stuck'?-20:f.r)}
  else if(f.c=='k'){f.vx=f.vy=0;if(f.st=='idle'||f.st=='hide'){f.st='hide';if(d<92&&f.st_t>.9){f.st='rise';f.st_t=0;sfx('warn')}}
    else if(f.st=='rise'){if(f.st_t>.62){f.st='grab';f.st_t=0;if(d<74&&P.inv<=0&&!P.fly&&P.dash<=0){P.held=2.1;P.vx=P.vy=0;f.got=true;word(f.x,f.y-50,'Bleib.','#d9cdf5',1.6,34)}else f.got=false}}
    else if(f.st=='grab'&&f.st_t>(f.got&&P.held>0?2.3:1.2)){f.st='hide';f.st_t=0}}
  else if(f.c=='e'){const l=letterLight(),tx=l&&B.st!='hand'?B:P;f.face+=clamp(angd(Math.atan2(tx.y-f.y,tx.x-f.x),f.face),-1.25*dt,1.25*dt);if(f.st=='idle'){go(P.x,P.y,d<60?20:66);if(d<120&&f.st_t>1.6){f.st='push';f.st_t=0;f.pa=Math.atan2(P.y-f.y,P.x-f.x);sfx('warn')}}else{if(f.st_t<.45){f.vx=f.vy=0}else{f.vx=Math.cos(f.pa)*330;f.vy=Math.sin(f.pa)*330}if(f.st_t>.72){f.st='idle';f.st_t=0}}touch(f.x,f.y,f.r-2)}
  else if(f.c=='x'){if(f.st=='idle'){const a=Math.atan2(f.y-P.y,f.x-P.x)+.35;go(P.x+Math.cos(a)*190,P.y+Math.sin(a)*190,95);if(f.st_t>2.8&&d<330){f.st='inhale';f.st_t=0;sfx('inhale')}}
    else{f.vx*=.85;f.vy*=.85;if(f.st_t>1.35){f.st='idle';f.st_t=0;sfx('blow');ring(f.x,f.y-14,260,'#6d62a0',.6);if(B.st!='hand'){B.off=3;word(B.x,B.y-20,'aus','#b7aede',1,26)}const a=Math.atan2(P.y-f.y,P.x-f.x);for(const k of[-.28,0,.28])shot(f.x,f.y-12,a+k,190)}}touch(f.x,f.y,f.r-4)}
  else if(f.c=='w'){if(f.st=='idle'){f.cx??=P.x;f.cy??=P.y;f.cx=lerp(f.cx,P.x,dt*1.6);f.cy=lerp(f.cy,P.y,dt*1.6);const a=f.ph+f.t*1.1;go(f.cx+Math.cos(a)*96,f.cy+Math.sin(a)*96,170);if(f.st_t>2.6){f.st='dive';f.st_t=0;f.pa=Math.atan2(P.y-f.y,P.x-f.x);sfx('warn')}}
    else{if(f.st_t<.4){f.vx*=.8;f.vy*=.8}else{f.vx=Math.cos(f.pa)*300;f.vy=Math.sin(f.pa)*300}if(f.st_t>.95){f.st='idle';f.st_t=0;if(f.clones.length<3&&rnd()<.5)f.clones=[0,1,2]}}
    f.seen=litAt(f.x,f.y);touch(f.x,f.y,f.r-3)}
  let nx=f.x+f.vx*dt,ny=f.y+f.vy*dt;f.bump=false;const ok=(x,y)=>ghost?!circSolid(x,y,8,'letter'):!circSolid(x,y,f.r-5,'walk')&&(ground(x,y));
  if(ok(nx,f.y))f.x=nx;else f.bump=true;if(ok(f.x,ny))f.y=ny;else f.bump=true;
  for(const o of L.foes)if(o!=f&&o.alive&&o.c!='k'&&f.c!='k'){const q=dst(o,f);if(q<34&&q>0){f.x+=(f.x-o.x)/q*30*dt;f.y+=(f.y-o.y)/q*30*dt}}}
function shot(x,y,a,s,r=8){L.shots.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r,t:0})}
// ---------- Strahl im Glasmarkt ----------
function trace(l){let[tx,ty]=[l.tx,l.ty],[dx,dy]=l.dir;const pts=[[l.x,l.y-8]];let end=null;
  for(let i=0;i<80;i++){tx+=dx;ty+=dy;const c=at(tx,ty);if(c=='#'||solid(c,'letter')){pts.push([tx*T+24-dx*24,ty*T+16-dy*24]);break}
    const m=L.mir.find(m=>m.tx==tx&&m.ty==ty);if(m){pts.push([m.x,m.y-8]);if(m.a==1){[dx,dy]=[-dy,-dx]}else{[dx,dy]=[dy,dx]}continue}
    const p=L.pri.find(m=>m.tx==tx&&m.ty==ty);if(p){pts.push([p.x,p.y-8]);end=p;break}}
  return{pts,end}}
const segD=(x,y,[ax,ay],[bx,by])=>{const l=(bx-ax)**2+(by-ay)**2,t=l?clamp(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l,0,1):0;return hyp(x-ax-(bx-ax)*t,y-ay-(by-ay)*t)};
function updBeam(dt){for(const l of L.lens){l.on=B.st=='lens'&&B.lens==l&&B.off<=0;l.tr=trace(l);if(!l.on)continue;const{pts,end}=l.tr;
    if(end&&!end.lit){end.lit=.01;L.litN++;sfx('prism');ring(end.x,end.y,120,'#e6d2ff',.7);part(end.x,end.y-12,24,'#e9d7ff',150,1,3);P.cp={...P.safe};P.cpT=1.6;P.hp=maxHp();hud();checkGates()}
    for(const f of L.foes)if(f.alive){f.bcd=(f.bcd||0)-dt;if(f.bcd<=0)for(let i=1;i<pts.length;i++)if(segD(f.x,f.y-10,pts[i-1],pts[i])<f.r+4){f.bcd=.35;hitFoe(f,1,0,0,'beam');break}}}}
// ---------- Bosse ----------
function mkBoss(d){const cx=(d.x+d.w/2)*T,cy=(d.y+d.h/2)*T;return{...d,cx,cy,X:cx,Y:cy,on:false,dead:false,phase:1,hp:0,max:1,t:0,st:'intro',st_t:0,flash:0,rot:0,name:{crumple:'Der Rückzieher',clock:'Die Ausrede',marta:'„Morgen schicke ich ihn ab.“'}[d.id]}}
function resetBoss(){L.boss=mkBoss(L.d.boss);untear();L.pullF=null;L.dark=0;const g=L.gates[L.d.boss.gate];if(g&&[...L.lan,...L.pri].filter(o=>o.c==L.d.boss.gate.toLowerCase()).every(o=>o.lit))g.open=true;bossHud()}
function bossStart(){const b=L.boss;b.on=true;const g=L.gates[b.gate];if(g&&b.id!='marta')g.open=false;b.st='intro';b.st_t=0;sfx('boss');kick(8);radio('');word(b.cx,b.cy-90,b.name,'#ffe9c4',3,46);
  if(b.id=='crumple'){b.max=b.hp=7;b.Y=b.y*T+190}
  if(b.id=='clock'){b.max=b.hp=6;b.gears=[[3,3],[13,3],[8,11.5]].map(([x,y])=>({x:(b.x+x)*T+24,y:(b.y+y)*T,lit:0}));b.echo=[]}
  if(b.id=='marta'){b.max=b.hp=4;b.Y=b.y*T+150}bossHud()}
const GEAR=()=>G.calm?14:10.5;
const setB=(b,s)=>{b.st=s;b.st_t=0;b.oh=0};
function tear(k){L.torn.add(k)}function untear(){L.torn.clear()}
function isles(b){return[[1,2],[15,2],[1,10],[15,10],[8,6]].map(([x,y],i)=>({i,x:(b.x+x+1.5)*T,y:(b.y+y+1.5)*T,tx:b.x+x,ty:b.y+y}))}
function applyTear(b){untear();for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){const i=b.isl.find(q=>x>=q.tx&&x<q.tx+3&&y>=q.ty&&y<q.ty+3);if(!i||i.gone>0)tear(wetKey(x,y))}}
function bossTargets(){const b=L.boss;if(b.id=='clock')return[b,...b.gears].map(o=>({x:o.X??o.x,y:o.Y??o.y}));if(b.id=='marta')return b.phase==1?(b.stamp?[b.stamp]:[]):b.phase==2?[...b.seals.filter(s=>!s.hit),...b.isl.filter(i=>!(i.gone>0))]:[b.slit];return[{x:b.X,y:b.Y}]}
function dmgBoss(n=1){const b=L.boss;b.hp-=n;b.flash=.2;kick(6,.06);sfx('bosshit');part(b.X,b.Y-20,20,'#fff0d6',240,.9,5,100);bossHud();if(b.hp<=0)bossNext();else if(b.id=='clock'&&(b.oh=(b.oh||0)+1)>=3){setB(b,'run');b.gears.forEach(g=>g.lit=0);b.echo=[];sfx('tick')}}
function bossNext(){const b=L.boss;L.shots=[];L.pullF=null;
  if(b.id=='marta'){if(b.phase==1){b.phase=2;b.stamp=null;setB(b,'shift');b.isl=isles(b);b.isl.forEach(i=>i.gone=0);b.seals=[[4.6,4.7],[14.4,4.7],[4.6,10.3],[14.4,10.3]].map(([x,y])=>({x:(b.x+x)*T,y:(b.y+y)*T,hit:false}));b.max=b.hp=4;word(b.cx,b.cy,'Der Boden reißt. Zur Mitte.','#ffe9c4',2.6,40);sfx('gate');kick(12)}
    else{b.phase=3;untear();setB(b,'quiet');L.shots=[];b.slit={x:b.cx,y:b.y*T+34};b.isl=null;L.dark=.01;sfx('hush')}bossHud();return}
  if(b.phase==1){b.phase=2;b.max=b.hp=b.id=='crumple'?5:5;setB(b,'shift');sfx('gate');kick(10);part(b.X,b.Y-20,40,'#fff0d6',300,1.2,6,60);if(b.id=='clock')b.gears.forEach(g=>g.lit=0);bossHud();return}
  b.dead=true;b.on=false;b.deadT=0;sfx('free');kick(14,.15);part(b.X,b.Y-20,90,'#ffe3b8',340,2,6,-30);ring(b.X,b.Y,420,'#ffe3b8',1.2);word(b.X,b.Y-50,b.id=='crumple'?'Ich wollte ihn ja abschicken.':'Ich hatte die ganze Zeit Zeit.','#ffe9c4',4,42);
  L.gates.Z.open=true;const g=L.gates[b.gate];if(g)g.open=true;P.hp=maxHp();P.cp={...P.safe};hud();bossHud()}
function bossHit(o,leg){const b=L.boss,R=(x,y,r)=>hyp(o.x-x,o.y-y)<r;
  if(b.id=='crumple'){if(b.phase==1){if(!R(b.X,b.Y-26,62))return;if(b.st=='inhale'||b.st=='tired'){dmgBoss();return true}sfx('tink');b.flash=.05;return 'block'}
    if(b.st=='shift')return;if(leg=='back'&&Math.abs(o.x-b.sx)<44&&Math.abs(o.y-b.Y)<26){dmgBoss();return true}
    return}
  if(b.id=='clock'){for(const g of b.gears)if(R(g.x,g.y-6,40)&&g.lit<=0&&b.phase==1&&b.st!='open'){g.lit=GEAR();sfx('lamp');ring(g.x,g.y,80,'#ffd9a0',.5);if(b.gears.every(q=>q.lit>0)){setB(b,'open');sfx('prism');kick(8)}}
    if(R(b.X,b.Y-30,56)){if(b.st=='open'){dmgBoss();return true}sfx('tink');return 'block'}return}
  if(b.id=='marta'){if(b.phase==1&&b.stamp?.down&&R(b.stamp.x,b.stamp.y-40,52)){const s=b.stamp;part(s.x,s.y-40,20,'#d8343f',220,.9,5);word(s.x,s.y-90,pick(['Morgen.','Nächste Woche.','Wenn es passt.','Nicht jetzt.']),'#ff9c8f',1.6,36);b.stamp=null;setB(b,'wait');dmgBoss(1);return true}
    if(b.phase==2)for(const s of b.seals)if(!s.hit&&R(s.x,s.y-10,46)){s.hit=true;part(s.x,s.y,26,'#d8343f',240,1,5);dmgBoss(1);return false}}}
function updBoss(dt){const b=L.boss;if(!b)return;if(b.dead){b.deadT+=dt;return}
  if(!b.on){const m=T*1.2;if(P.x>b.x*T+m&&P.x<(b.x+b.w)*T-T&&P.y>b.y*T&&P.y<(b.y+b.h)*T&&!P.dead&&!P.fly)bossStart();return}
  b.t+=dt;b.st_t+=dt;if(b.flash>0)b.flash-=dt;L.pullF=null;const pd=hyp(P.x-b.X,P.y-b.Y),hard=G.calm?.75:1;
  const l=b.x*T,r=(b.x+b.w)*T,t=b.y*T,bt=(b.y+b.h)*T;
  if(b.id=='crumple'){
    if(b.phase==1){if(b.st=='intro'){if(b.st_t>1.4)setB(b,'roll')}
      else if(b.st=='roll'){if(b.st_t<.5){b.ra=Math.atan2(P.y-b.Y,P.x-b.X)}else{b.X+=Math.cos(b.ra)*270*hard*dt;b.Y+=Math.sin(b.ra)*270*hard*dt;b.rot+=dt*6;if(b.X<l+66||b.X>r-66){b.ra=Math.PI-b.ra;kick(5);sfx('thud')}if(b.Y<t+90||b.Y>bt-50){b.ra=-b.ra;kick(5);sfx('thud')}b.X=clamp(b.X,l+66,r-66);b.Y=clamp(b.Y,t+90,bt-50)}if(b.st_t>2.6){setB(b,'inhale');sfx('inhale')}}
      else if(b.st=='inhale'){const a=Math.atan2(b.Y-P.y,b.X-P.x);if(b.st_t>.5&&pd>30){const f=125*hard;L.pullF={x:Math.cos(a)*f,y:Math.sin(a)*f}}if(B.st=='hover'){const q=hyp(b.X-B.x,b.Y-26-B.y);if(q>20){B.x+=(b.X-B.x)/q*110*dt;B.y+=(b.Y-26-B.y)/q*110*dt;}}if(rnd()<.6){const q=rnd(TAU);G.parts.push({x:b.X+Math.cos(q)*190,y:b.Y+Math.sin(q)*190,vx:-Math.cos(q)*300,vy:-Math.sin(q)*300,t:0,l:.5,c:'#fff0d6',s:3,g:0,r:0,vr:5})}
        if(b.st_t>2.8){for(let i=0;i<10;i++)shot(b.X,b.Y-20,i/10*TAU+b.t,205*hard,10);sfx('blow');setB(b,'tired')}}
      else if(b.st_t>1.1)setB(b,'roll');
      if(pd<58)hurt(1,b.X,b.Y)}
    else{if(b.st=='shift'){b.Y=lerp(b.Y,t+70,dt*3);b.X=lerp(b.X,b.cx,dt*3);b.sx=b.cx;b.dir=1;b.gA=b.cx-170;if(b.st_t>1.6)setB(b,'sweep')}
      else{const e=1+(5-b.hp)*.09;b.Y+=b.dir*72*e*hard*dt;if(b.Y>bt-34)b.dir=-1;if(b.Y<t+64)b.dir=1;const m=(l+r)/2,w=(r-l)/2-90;b.gA=m+Math.sin(b.st_t*.55)*w;b.gB=m+Math.sin(b.st_t*.55+2.4)*w;b.sx=m+Math.sin(b.st_t*.8+1.2)*(w-20);
        if(b.st_t%2.6<dt)for(const k of[-.4,0,.4])shot(b.sx,b.Y,Math.atan2(P.y-b.Y,P.x-b.sx)+k,170*hard,8);
        const gap=x=>Math.abs(x-b.gA)<54||Math.abs(x-b.gB)<54;if(Math.abs(P.y-b.Y)<20&&!gap(P.x))hurt(1,P.x,b.Y+(P.y<b.Y?9:-9));
        if(B.st=='out'&&Math.abs(B.y-b.Y)<16&&!gap(B.x)){B.st='hover';B.y=b.Y-Math.sign(B.vy)*22;sfx('land')}}}}
  else if(b.id=='clock'){b.gears.forEach(g=>{if(g.lit>0&&b.st!='open')g.lit-=dt});
    if(b.st=='intro'){if(b.st_t>1.4)setB(b,'run')}
    else if(b.st=='shift'){if(b.st_t>1.4){setB(b,'run');b.echo=[];b.eT=0}}
    else if(b.st=='open'){if(b.st_t>(b.phase==1?4.6:3.6)){setB(b,'run');b.gears.forEach(g=>g.lit=0);b.echo=[]}}
    else{const sp=(b.phase==1?.75:.5)*hard;b.rot+=dt*sp;const n=b.phase==1?2:1;for(let i=0;i<n;i++){const a=b.rot+i*Math.PI,dx=P.x-b.X,dy=P.y-b.Y,al=dx*Math.cos(a)+dy*Math.sin(a),of=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(al>40&&al<(i?230:270)&&of<13)hurt(1,P.x-Math.cos(a+1.57)*20,P.y-Math.sin(a+1.57)*20)}
      if(b.st_t%2.4<dt&&b.st_t>1){for(let i=0;i<12;i++)if(i%3||b.phase==1)shot(b.X,b.Y-20,i/12*TAU+b.rot*.3,150*hard,7);sfx('tick')}
      if(b.phase==2){b.echo.push({x:P.x,y:P.y,fx:P.fx,w:P.walk});const D=95;if(b.echo.length>D){const e=b.echo.shift();b.ec=e;const l2=letterLight();if(l2&&hyp(e.x-l2.x,e.y-l2.y)<l2.r*.75){b.eT=(b.eT||0)+dt;if(b.eT>.42){b.eT=0;b.ec=null;b.echo=[];part(e.x,e.y-16,30,'#8f86b8',220,1,5);word(e.x,e.y-40,'Keine Ausrede.','#ffe9c4',1.8,34);setB(b,'open');sfx('prism')}}else{b.eT=0;if(hyp(e.x-P.x,e.y-P.y)<24)hurt(1,e.x,e.y)}}else b.ec=null}else b.ec=null}
    if(b.st=='open')b.ec=null;if(pd<48)hurt(1,b.X,b.Y)}
  else if(b.id=='marta'){
    if(b.phase==1){if(b.st=='intro'){if(b.st_t>.9&&!b.s1){b.s1=1;radio('Schatten: „'+L.d.door[0]+'“')}if(b.st_t>4.6)radio('Schatten: „'+L.d.door[1]+'“'),setB(b,'wait')}
      else if(b.st=='wait'){if(b.st_t>.9){b.stamp={x:P.x,y:P.y,z:1,down:false};setB(b,'aim');sfx('warn')}}
      else if(b.st=='aim'){const s=b.stamp;if(b.st_t<.75){s.x=lerp(s.x,P.x,dt*7);s.y=lerp(s.y,P.y,dt*7)}s.z=b.st_t<.95?1:Math.max(0,1-(b.st_t-.95)/.12);if(b.st_t>1.07){s.down=true;setB(b,'stuck');kick(11);sfx('stamp');ring(s.x,s.y,150,'#d8343f',.4);part(s.x,s.y,20,'#4a3a66',260,.6,5);if(hyp(P.x-s.x,P.y-s.y)<62)hurt(1,s.x,s.y);for(let i=0;i<8+(4-b.hp)*2;i++)shot(s.x,s.y,i/(8+(4-b.hp)*2)*TAU,165*hard,8)}}
      else if(b.st=='stuck'){if(b.st_t>2.3){b.stamp=null;setB(b,'wait')}}
      if(b.t%3.4<dt&&b.t>6){const y=rnd(t+140,bt-40),d=rnd()<.5;for(let i=0;i<4;i++)L.shots.push({x:d?l+10-i*50:r-10+i*50,y:y+rnd(-40,40),vx:(d?1:-1)*190*hard,vy:rnd(-20,20),r:9,t:0,paper:1})}}
    else if(b.phase==2){if(b.st=='shift'){if(b.st_t>1.9){applyTear(b);setB(b,'tear');b.next=null;if(!ground(P.x,P.y)&&!P.fly){const i=b.isl[4];P.x=i.x;P.y=i.y;P.inv=1;ring(P.x,P.y,90)}}}
      else{for(const i of b.isl)if(i.gone>0){i.gone-=dt;if(i.gone<=0)applyTear(b)}
        if(b.next){b.next.warn-=dt;if(b.next.warn<=0){const i=b.next;b.next=null;i.gone=5;i.warn=0;applyTear(b);sfx('tear');kick(7);for(let k=0;k<20;k++)part(i.x+rnd(-70,70),i.y+rnd(-70,70),1,'#dcbcae',60,1.2,8,240);if(!P.fly&&!ground(P.x,P.y)){const q=b.isl.filter(z=>!(z.gone>0)).sort((a,c)=>dst(a,P)-dst(c,P))[0];P.x=q.x;P.y=q.y;ring(P.x,P.y,80);hurt(1,P.x,P.y+1,true)}}}
        else if((()=>{const i=b.isl.find(q=>!(q.gone>0)&&dst(q,P)<112);if(!P.fly&&i&&i==b.cur)b.stay+=dt;else{b.cur=P.fly?null:i;b.stay=0}return b.st_t>3.2&&b.stay>1.5})()){setB(b,'tear');const near=b.isl.filter(i=>!(i.gone>0)).sort((a,c)=>dst(a,P)-dst(c,P))[0];b.next=near;near.warn=G.calm?2.8:2;sfx('warn')}
        if(b.t%2.8<dt)shot(b.X,b.Y+20,Math.atan2(P.y-b.Y,P.x-b.X),180*hard,10)}}
    else{L.dark=Math.min(1,L.dark+dt*.5);b.say=(b.say||0);if(P.fly?.last){const f=P.fly;if(!f.back){const pr=f.t;const lines=[[.8,'Morgen.'],[2.8,'Morgen schicke ich ihn ab.'],[4.9,'Bleib doch noch.'],[7,'…']];while(b.say<lines.length&&pr>lines[b.say][0]){word(b.cx+rnd(-60,60),P.y-70,lines[b.say][1],'#cdbfd6',2,34);b.say++}}}}
  }}
function lastRecall(){word(P.x,P.y-60,'Siehst du. Morgen ist auch noch ein Tag.','#cdbfd6',3,32)}
// ---------- Weltschritt ----------
// Kreidehinweise: nur der nächste offene, erledigte verblassen in 0,4 s
const HINT=[[()=>B.n>0,()=>G.caught||B.n>1,()=>L.gates.B.open,()=>P.dashed],[()=>tileAt(P.x,P.y)=='~',()=>L.lan.some(o=>o.c=='a'&&o.lit)],[()=>L.pri[0].lit,()=>L.foes.some(f=>f.c=='e'&&!f.alive)],[()=>P.x>21*T,()=>P.x>36*T],[()=>G.firstFold]];
function updHints(dt){let best=null,bd=420;L.d.chalk.forEach((h,i)=>{const o=L.hint[i]??={a:0,done:false};if(!o.done&&HINT[L.i][i]())o.done=true;if(!o.done){const d=hyp(h[0]*T+80-P.x,h[1]*T-P.y);if(d<bd){bd=d;best=o}}});for(const o of L.hint)if(o)o.a=clamp(o.a+(o==best?dt*2.5:-dt*2.5),0,1)}
function step(dt){G.t+=dt;
  if(G.mode!='play')return stepFx(dt);
  if(G.stop>0){G.stop-=dt;return}
  G.time+=dt;L.t+=dt;updHints(dt);
  if(In.throwQ){In.throwQ=false;throwPress()}
  for(const o of[...L.lan,...L.pri])if(o.lit&&o.lit<1)o.lit=Math.min(1,o.lit+dt*1.6);
  for(const k in L.gates){const g=L.gates[k];g.t=clamp(g.t+(g.open?dt:-dt)*1.8,0,1)}
  for(const m of L.mir)m.rot=lerp(m.rot,m.a,1-Math.exp(-dt*12));
  for(const p of L.plats){const cx=p.x+48,cy=p.y+48;p.dx=p.dy=0;p.on=litAt(cx,cy);if(p.on){p.spin=Math.min(1,(p.spin||0)+dt*(onPlat(P.x,P.y)==p?3:.8));if(p.wait>0)p.wait-=dt;else if(p.spin>=1){const tx=p.dir>0?p.bx:p.ax,ty=p.dir>0?p.by:p.ay,d=hyp(tx-p.x,ty-p.y),s=Math.min(d,96*dt);if(d<.5){p.x=tx;p.y=ty;p.dir*=-1;p.wait=1.6}else{p.dx=(tx-p.x)/d*s;p.dy=(ty-p.y)/d*s;p.x+=p.dx;p.y+=p.dy}}p.idle=0}
    else p.spin=0;if(p.on);else if(onPlat(P.x,P.y)==p||hyp(cx-P.x,cy-P.y)<330)p.idle=0;else if((p.idle=(p.idle||0)+dt)>2.5){ // nie außer Reichweite stranden: zurück zum näheren Ufer
      const nb=hyp(p.bx-P.x,p.by-P.y)<hyp(p.ax-P.x,p.ay-P.y),tx=nb?p.bx:p.ax,ty=nb?p.by:p.ay,d=hyp(tx-p.x,ty-p.y);if(d>1){const s=Math.min(d,130*dt);p.x+=(tx-p.x)/d*s;p.y+=(ty-p.y)/d*s}else p.dir=nb?-1:1}}
  for(const p of L.press){p.on=litAt(p.x,p.y);if(p.on){const o=p.ph;p.ph=(p.ph+dt)%2.6;if(o<1.45&&p.ph>=1.45){sfx('stamp');kick(4);part(p.x,p.y+14,8,'#d9b48a',130,.4,3);if(Math.abs(P.x-p.x)<38&&Math.abs(P.y-p.y)<38&&!P.dead){P.x=P.safe.x;P.y=P.safe.y;hurt(1,p.x,p.y,true)}}}}
  updPlayer(dt);if(!P.dead&&!P.self)updLetter(dt);updBeam(dt);
  if(L.d.rain){const l=letterLight();if(l||B.twin){const R=Math.ceil((l?l.r:0)/T)+1;for(const q of[l,B.twin&&B.off<=0?{...B.twin,r:lightR()}:null])if(q)for(let y=Math.floor(q.y/T)-R;y<=q.y/T+R;y++)for(let x=Math.floor(q.x/T)-R;x<=q.x/T+R;x++)if(at(x,y)=='~'&&hyp(x*T+24-q.x,y*T+24-q.y)<q.r+10)L.wet.set(wetKey(x,y),G.calm?2.8:2.1)}
    for(const o of L.lan)if(o.lit&&(o.water||o.near!==0)){let n=0;for(let y=o.ty-3;y<=o.ty+3;y++)for(let x=o.tx-3;x<=o.tx+3;x++)if(at(x,y)=='~'&&hyp(x-o.tx,y-o.ty)<3.5){L.wet.set(wetKey(x,y),1);n++}o.near=n}
    for(const[k,v]of L.wet){const n=v-dt;n<=0?L.wet.delete(k):L.wet.set(k,n)}}
  for(const s of L.snip)if(!s.got)s.vis=clamp(s.vis+(litAt(s.x,s.y)?dt*4:-dt*1.5),0,1);
  for(const f of L.foes)if(f.alive&&Math.abs(f.x-P.x)<900)updFoe(f,dt);
  for(const f of L.foes)if(f.alive&&f.clones&&f.awake&&f.st=='idle'&&f.cx)for(const k of f.clones){const c=clonePos(f,k);if(hyp(P.x-c.x,P.y-c.y)<22)hurt(1,c.x,c.y)}
  if(has('trail'))for(const q of L.trails)if(q.t>.1)for(const f of L.foes)if(f.alive&&!(f.tcd>G.t)&&hyp(f.x-q.x,f.y-14-q.y)<f.r+8){f.tcd=G.t+.8;hitFoe(f,1,0,0,'beam')}
  updBoss(dt);
  for(const s of L.shots){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(hyp(P.x-s.x,P.y-12-s.y)<s.r+10&&hurt(1,s.x,s.y))s.t=99;if(!s.paper&&solid(tileAt(s.x,s.y),'letter'))s.t=99;if(B.st!='hand'&&hyp(B.x-s.x,B.y-s.y)<20){s.t=99;part(s.x,s.y,4,'#fff0d6',80,.3,3)}}
  L.shots=L.shots.filter(s=>s.t<5);
  for(const q of L.trails)q.t+=dt;while(L.trails[0]&&L.trails[0].t>L.trails[0].l)L.trails.shift();
  stepFx(dt)}
function stepFx(dt){for(const p of G.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2.2;p.vy=p.vy*(1-dt*2.2)+p.g*dt;p.r+=p.vr*dt}G.parts=G.parts.filter(p=>p.t<p.l);
  for(const w of G.words)w.a+=dt;G.words=G.words.filter(w=>w.a<w.l);for(const r of G.rings)r.t+=dt;G.rings=G.rings.filter(r=>r.t<r.l);
  G.shake=Math.max(0,G.shake-dt*26);
  if(P&&L){let x=P.x,y=P.y-10;if(G.mode=='play'){const a=In.src=='mouse'&&In.wx?{x:clamp(In.wx-P.x,-260,260)*.22,y:clamp(In.wy-P.y,-200,200)*.22}:{x:P.fx*40,y:P.fy*30};x+=a.x;y+=a.y}
    if(P.fly?.last){x=lerp(P.x,L.boss.slit.x,.35);y=lerp(P.y,L.boss.slit.y,.35)}else if(bossOn()){x=lerp(x,L.boss.cx,.5);y=lerp(y,L.boss.cy-(L.boss.id=='marta'?105:0),L.boss.id=='marta'?.72:.5)}const k=1-Math.exp(-dt*4.5);G.cam.x=lerp(G.cam.x,x,k);G.cam.y=lerp(G.cam.y,y,k);
    const s=P.scarf;s[0].x=P.x-P.fx*5;s[0].y=P.y-25;for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i];b.x+=(-P.fx*16+Math.sin(G.t*5+i)*9)*dt;b.y+=26*dt;const d=hyp(b.x-a.x,b.y-a.y)||1;if(d>4.2){b.x=a.x+(b.x-a.x)/d*4.2;b.y=a.y+(b.y-a.y)/d*4.2}}}}
