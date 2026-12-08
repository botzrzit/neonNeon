const cv=document.getElementById('c'),g=cv.getContext('2d'),$=id=>document.getElementById(id);
let W,H,U,cx,cy,dpr;
function rs(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;U=Math.min(W,H*.8);cx=W/2;cy=H/2}
addEventListener('resize',rs);rs();
const RING=[.22,.335,.45],TAU=Math.PI*2;
const S={get(k,d){try{const v=localStorage.getItem('no_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('no_'+k,JSON.stringify(v))}catch(e){}}};
const D={best:S.get('best',0),coins:S.get('coins',0),skin:S.get('skin','aqua'),own:S.get('own',['aqua']),board:S.get('board',[]),up:S.get('up',{})};
const SKINS=[{id:'aqua',c:'#2ef2d0',p:0},{id:'gold',c:'#ffc94a',p:40},{id:'pink',c:'#ff3d81',p:80},{id:'white',c:'#ffffff',p:150},{id:'rainbow',c:'#9b6bff',pi:1}];
const skinCol=()=>D.skin==='rainbow'?`hsl(${(performance.now()/8)%360},100%,60%)`:SKINS.find(s=>s.id===D.skin).c;
const stars=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:Math.random()*1.6+.4,p:Math.random()*6}));
var WRL={bg0:'#1d0f4a',bg1:'#07041a'};let B=[],EX=[],dieT=0,rapidT=0,fireT=0,tr=.335,bossT=0,bossHP=0,bossMax=1,bossWins=0,stage=0,bossHit=0,bossAtk=0,bossDie=0,BX=0,BY=0,BP=[],bossLive=0,bossPaid=0,bossShot=1;var cfg=null,LV=0,kills=0,gemsGot=0,dirP=1,PSP=1.5,shipTint={};let st='menu',P={a:0,rr:RING[1],trail:[]},E=[],F=[],score=0,t,lives=3,combo=0,comboT,inv=0,shake=0,spawnT,ringIdx,dirR,shield,slowT=0,run;
function show(id){document.querySelectorAll('.scr').forEach(e=>e.classList.add('hide'));if(id)$(id).classList.remove('hide');$('hud').style.display=id?'none':'flex';$('pbtn').style.display=(!id&&st==='play')?'flex':'none'}
function ui(){$('score').textContent=Math.floor(score);$('lives').textContent='♥'.repeat(Math.max(lives,0))+(shield?' 🛡':'');const c=$('combo');if(combo>1){c.textContent='×'+combo+' '+T('combo');c.style.opacity=1}else c.style.opacity=0}
function burst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=40+Math.random()*180;F.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.6+Math.random()*.5,m:1,c:col})}}
const pos=(a,r)=>[cx+Math.cos(a)*r*U,cy+Math.sin(a)*r*U];
function reset(){P={a:-Math.PI/2,rr:.335,trail:[]};tr=.335;ringIdx=1;dirR=1;E=[];F=[];B=[];EX=[];score=0;t=0;lives=3;combo=0;comboT=0;inv=0;shake=0;spawnT=.8;shield=false;slowT=0;rapidT=0;fireT=.3;run=0;ui()}
function start(){A.init();A.music();reset();st='play';show(null)}
function aim(e){if(st!=='play')return;tr=Math.max(.19,Math.min(.475,Math.hypot(e.clientX-cx,e.clientY-cy)/U))}
addEventListener('pointerdown',e=>{if(!e.target.closest('button')){A.init();aim(e)}});
addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')aim(e)});
addEventListener('keydown',e=>{if(e.code==='ArrowUp'||e.code==='ArrowRight')tr=Math.min(.475,tr+.05);if(e.code==='ArrowDown'||e.code==='ArrowLeft')tr=Math.max(.19,tr-.05)});
const adiff=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function pickKind(){const w=cfg.wt,K=['gem','pw','life','big','comet','mine'];let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<6;i++){if(r<w[i])return K[i]==='pw'?['shield','slow','rapid'][Math.random()*3|0]:K[i];r-=w[i]}return'mine'}
function spawn(){const r=Math.random(),ri=Math.floor(Math.random()*3);
let kind=cfg?pickKind():r<.3?'gem':r<.4?['shield','slow','rapid'][Math.random()*3|0]:r<.42?'life':(r<.455&&t>30)?'big':(r<.59&&t>12)?'comet':'mine';
const e={kind,ri,rad:RING[ri],a:P.a+(dirP||1)*(1.3+Math.random()*2.2),w:(Math.random()<.5?-1:1)*(.25+Math.random()*.6)*(1+Math.min(t,90)*.004),warm:0,life:8,r:.024,hp:1};
if(kind==='mine'){e.warm=1.2;e.r=.05;e.hp=1}
else if(kind==='big'){e.warm=1.5;e.r=.07;e.hp=7;e.w*=.45;e.life=11}
else if(kind==='comet'){e.warm=1.2;e.r=.045;e.w=0;e.life=30;
 const th=Math.random()*TAU,R=Math.hypot(W,H)/2+90,o=(Math.random()*2-1)*.3*U,dx=Math.cos(th),dy=Math.sin(th);
 e.dx=dx;e.dy=dy;e.len=2*R;e.s=0;e.sp=R*(.95+Math.random()*.25);
 e.x0=cx-dx*R-dy*o;e.y0=cy-dy*R+dx*o;e.px=e.x0;e.py=e.y0}
if(cfg&&e.w)e.w*=cfg.ew;if(['shield','slow','rapid','life'].includes(kind))e.r=.032;if(kind==='gem')e.r=.026;E.push(e)}
function over(){st='over';A.over();D.coins+=run;const sc=Math.floor(score);if(!LV){if(sc>D.best)D.best=sc;D.board.push({n:piUser||T('you'),s:sc});D.board.sort((a,b)=>b.s-a.s);D.board=D.board.slice(0,5)}S.set('best',D.best);S.set('coins',D.coins);S.set('board',D.board);
$('res').textContent=T('score')+': '+sc+'  (+'+run+' 🪙)';$('bst').textContent=T('best')+': '+D.best;show('over')}
function win(){st='won';A.pw();A.gem(8);run+=10+3*((LV-1)%20+1)+10*Math.floor((LV-1)/20);D.coins+=run;D.up.lvl=Math.max(D.up.lvl||1,Math.min(60,LV+1));S.set('coins',D.coins);
$('wres').textContent=T('level')+' '+((LV-1)%20+1)+' ✓   (+'+run+' 🪙)';$('wnext').style.display=LV<60?'':'none';show('won')}
function bossLeave(){bossT=0;bossHP=0;bossDie=1;bossWins++;run+=30;A.pw();A.gem(8);burst(cx,cy,'#ffc94a',40);say(T('bossgone'))}
function hurt(px,py,e){if(inv>0)return;e.dead=1;if(shield){shield=false;inv=1;A.pw()}else{lives--;inv=2;shake=10;combo=0;A.hit();EX.push({x:px,y:py,t:0,s:1})}burst(px,py,'#ff3d81',28);if(lives<=0){st='dying';dieT=.8;P.trail=[];ui()}}
function update(dt){t+=dt;score+=dt*4;if(slowT>0)slowT-=dt;if(rapidT>0)rapidT-=dt;const d=dt*(slowT>0?.55:1);
PSP=(cfg?cfg.sp:Math.min(1.7,1+t*.007))*dirP;P.a+=d*PSP;P.rr+=(tr-P.rr)*Math.min(1,dt*10);
const[px,py]=pos(P.a,P.rr);P.trail.push([px,py]);if(P.trail.length>22)P.trail.shift();
spawnT-=d;if(spawnT<=0){spawn();spawnT=Math.max(.7,1.7-t*.01)*(cfg?cfg.sd:1)}
fireT-=dt;if(fireT<=0){fireT=rapidT>0?.16:.4;B.push({a:P.a+.05*dirP,r:P.rr,l:.75,dr:dirP});A.shoot()}
if(inv>0)inv-=dt;if(shake>0)shake-=dt*30;if(comboT>0){comboT-=dt;if(comboT<=0&&combo){combo=0;ui()}}
for(const b of B){b.a+=dt*5.5*b.dr;b.l-=dt;if(bossT>0&&b.l>0){const[qx,qy]=pos(b.a,b.r);if(Math.hypot(qx-BX,qy-BY)<.16*U){b.l=0;bossHit=.15;score+=1;A.pop();burst(qx,qy,'#c77dff',6)}}}
for(const e of E){e.a+=e.w*d;e.life-=dt;if(e.hit>0)e.hit-=dt;if(e.warm>0){e.warm-=dt;continue}
if(e.kind==='comet'){e.s+=e.sp*d;e.px=e.x0+e.dx*e.s;e.py=e.y0+e.dy*e.s;if(e.s>=e.len)e.life=0}
if(e.kind==='mine'||e.kind==='big'){const[hx,hy]=pos(e.a,e.rad);for(const b of B)if(b.l>0&&adiff(b.a,e.a)<(e.r+.02)/e.rad&&Math.abs(b.r-e.rad)<e.r+.025){b.l=0;e.hp--;e.hit=.12;burst(...pos(b.a,b.r),'#fff',3);if(e.hp<=0){e.dead=1;kills++;score+=e.kind==='big'?40:8;A.pop();EX.push({x:hx,y:hy,t:0,d:e.kind==='big'?.9:.55,s:1,k:e.kind==='big'?'fighter':'drone',a:e.a,w:e.w});burst(hx,hy,e.kind==='big'?'#ffb347':'#ff3d81',e.kind==='big'?26:14);break}}}
if(e.dead)continue;
const[ex,ey]=e.kind==='comet'?[e.px,e.py]:pos(e.a,e.rad);if(Math.hypot(ex-px,ey-py)>=(.024+e.r)*U)continue;
if(e.kind==='gem'){e.dead=1;gemsGot++;combo++;comboT=3;score+=10*combo;run++;A.gem(combo);burst(ex,ey,'#ffc94a',16)}
else if(e.kind==='shield'){e.dead=1;shield=true;A.pw();burst(ex,ey,'#5bb8ff',16)}
else if(e.kind==='slow'){e.dead=1;slowT=5;A.pw();burst(ex,ey,'#b58cff',16)}
else if(e.kind==='rapid'){e.dead=1;rapidT=7;A.pw();burst(ex,ey,'#ff9f3d',16)}
else if(e.kind==='life'){e.dead=1;lives=Math.min(lives+1,5);A.pw();burst(ex,ey,'#ff6fa5',16)}
else{hurt(px,py,e);if(st!=='play')return}
ui()}
E=E.filter(e=>e.life>0&&!e.dead);B=B.filter(b=>b.l>0);for(const f of F){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.97;f.vy*=.97;f.m-=dt/f.l}F=F.filter(f=>f.m>0);$('score').textContent=Math.floor(score)}
const SH=new Image();let shOk=false;SH.onload=()=>shOk=true;SH.src='images/ship.png';
const SPR={"ship":[[0,0,120,72,81.0,37.5],[120,0,120,72,80.5,37.5],[240,0,120,72,80.5,37.5],[360,0,120,72,81.0,37.5],[480,0,120,72,81.0,37.5],[600,0,120,72,80.5,37.5],[720,0,120,72,81.0,37.5]],"slow":[[0,72,120,72,81.0,34.0],[120,72,120,72,80.5,34.0],[240,72,120,72,80.5,34.0],[360,72,120,72,80.5,34.0],[480,72,120,72,80.5,34.0]],"boom":[[0,144,120,72,60,36],[120,144,120,72,60,36],[240,144,120,72,60,36],[360,144,120,72,60,36],[480,144,120,72,60,36]]};
function spr(k,i,x,y,rot,sc,src){const f=SPR[k][i%SPR[k].length];g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);g.drawImage(src||SH,f[0],f[1],f[2],f[3],-f[4],-f[5],f[2],f[3]);g.restore()}
const SKH={aqua:175,gold:45,pink:330};
function shipSrc(){if(!shOk||D.skin==='white')return SH;let key=D.skin,h=SKH[D.skin];if(D.skin==='rainbow'){const q=Math.floor(performance.now()/100)%12;key='rb'+q;h=q*30}
if(shipTint[key])return shipTint[key];
try{const c=document.createElement('canvas');c.width=SH.width;c.height=SH.height;const x=c.getContext('2d');x.drawImage(SH,0,0);const im=x.getImageData(0,0,c.width,c.height),d=im.data,hh=h/360;
const f=(p,q,t)=>{t<0&&(t+=1);t>1&&(t-=1);return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),l=(mx+mn)/2,dl=mx-mn;if(dl<.14)continue;const sat=l>.5?dl/(2-mx-mn):dl/(mx+mn),qq=l<.5?l*(1+sat):l+sat-l*sat,pp=2*l-qq;d[i]=f(pp,qq,hh+1/3)*255;d[i+1]=f(pp,qq,hh)*255;d[i+2]=f(pp,qq,hh-1/3)*255}
x.putImageData(im,0,0);return shipTint[key]=c}catch(e){return SH}}
function gemI(r){g.shadowColor='#ffc94a';g.shadowBlur=18;const q=g.createLinearGradient(0,-r,0,r);q.addColorStop(0,'#fff2b0');q.addColorStop(.5,'#ffc94a');q.addColorStop(1,'#d9860b');g.fillStyle=q;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.75,-r*.15);g.lineTo(0,r);g.lineTo(-r*.75,-r*.15);g.closePath();g.fill();g.shadowBlur=0;g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.2;g.beginPath();g.moveTo(-r*.75,-r*.15);g.lineTo(r*.75,-r*.15);g.moveTo(0,-r);g.lineTo(-r*.3,-r*.15);g.lineTo(0,r);g.lineTo(r*.3,-r*.15);g.closePath();g.stroke()}
function badge(k,r,s){const c=COL[k],p=1+.06*Math.sin(s*5);g.scale(p,p);g.shadowColor=c;g.shadowBlur=18;const q=g.createRadialGradient(0,-r*.3,r*.1,0,0,r*1.2);q.addColorStop(0,'#33297a');q.addColorStop(1,'#120a36');g.fillStyle=q;g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6;g.lineTo(Math.cos(a)*r*1.15,Math.sin(a)*r*1.15)}g.closePath();g.fill();g.stroke();g.shadowBlur=0;g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=1.5;g.lineJoin='round';const u=r*.62;g.beginPath();
if(k==='shield'){g.moveTo(0,-u);g.lineTo(u*.85,-u*.5);g.lineTo(u*.75,u*.2);g.quadraticCurveTo(u*.5,u*.8,0,u);g.quadraticCurveTo(-u*.5,u*.8,-u*.75,u*.2);g.lineTo(-u*.85,-u*.5)}
else if(k==='slow'){g.moveTo(-u*.7,-u);g.lineTo(u*.7,-u);g.lineTo(0,0);g.lineTo(u*.7,u);g.lineTo(-u*.7,u);g.lineTo(0,0)}
else if(k==='rapid'){g.moveTo(u*.2,-u);g.lineTo(-u*.7,u*.1);g.lineTo(-u*.05,u*.1);g.lineTo(-u*.25,u);g.lineTo(u*.7,-u*.2);g.lineTo(u*.05,-u*.2)}
else{g.moveTo(0,u*.9);g.bezierCurveTo(-u*1.3,-u*.1,-u*.7,-u,0,-u*.35);g.bezierCurveTo(u*.7,-u,u*1.3,-u*.1,0,u*.9)}
g.closePath();g.fill();g.stroke()}
const ldi=(src,cb)=>{const i=new Image();i.onload=cb;i.src=src;return i};let DRok=0,CMok=0,BSok=0,FTok=0;
const DR_IMG=ldi('images/enemy-drone.png',()=>DRok=1),CM_IMG=ldi('images/enemy-comet.png',()=>CMok=1),BS_IMG=ldi('images/enemy-boss.png',()=>BSok=1),FT_IMG=ldi('images/enemy-fighter.png',()=>FTok=1);
const DR={"idle":[[0,0,85,58,42.5,23.6],[87,0,86,62,42.8,24.9],[175,0,84,55,41.6,24.2],[261,0,88,54,43.7,23.8],[351,0,95,54,46.7,24.0],[448,0,88,52,42.4,22.8]],"move":[[538,0,105,54,53.4,25.3],[645,0,106,55,56.8,25.1],[753,0,100,56,51.7,25.2],[855,0,98,58,50.8,23.7],[0,64,92,60,45.9,24.9],[94,64,88,55,42.2,25.4]],"atk":[[184,64,82,53,39.4,22.2],[268,64,76,52,34.2,23.3],[346,64,72,53,34.2,23.6],[420,64,75,53,36.1,23.8],[497,64,79,51,37.5,23.7],[578,64,81,49,33.6,21.8],[661,64,88,42,35.2,19.5]],"boom":[[751,64,78,48,36.8,20.4],[831,64,77,55,37.7,25.6],[910,64,72,52,35.4,24.2],[0,126,78,62,39.6,30.0],[80,126,90,71,44.7,32.2],[172,126,76,64,36.6,34.2],[250,126,80,52,46.4,31.1]],"smoke":[[332,126,71,47,38.5,23.6],[405,126,61,52,32.8,25.6],[468,126,85,49,30.1,23.8],[555,126,117,50,20.6,29.1],[674,126,93,34,46.8,17.4]],"bw":87.0},CM={"a":[[0,0,62,40,17.6,23.2],[64,0,62,38,16.8,20.8],[128,0,66,42,17.6,25.6],[196,0,73,39,16.8,23.6],[271,0,78,39,15.6,23.2],[351,0,75,39,13.6,24.4],[428,0,79,39,18.0,23.2],[509,0,76,40,22.0,26.4],[587,0,73,40,22.0,21.2],[662,0,71,29,26.0,7.0]],"b":[[735,0,73,50,20.8,25.2],[810,0,86,52,26.4,26.8],[898,0,86,55,25.2,27.6],[0,57,91,52,24.8,28.4],[93,57,92,52,24.0,29.6],[187,57,97,55,24.0,32.0],[286,57,91,52,22.0,31.2],[379,57,94,48,18.0,28.4],[475,57,87,44,12.8,25.6]],"c":[[564,57,93,68,27.2,37.6],[659,57,94,73,27.2,37.2],[755,57,105,79,28.8,41.2],[862,57,118,82,32.0,42.8],[0,141,138,80,36.8,41.6],[140,141,140,82,41.6,38.4],[282,141,103,68,30.8,32.8],[387,141,74,64,21.6,32.0],[463,141,82,49,34.0,26.8]],"bw":91.0},BS={"idle":[[0,0,131,121,62,60],[131,0,119,121,62,60],[250,0,119,121,62,60]],"atk":[[369,0,128,121,62,60],[497,0,146,121,62,60]],"hit":[[847,0,136,125,68,62]],"bw":115},
FT={"idle":[[0,0,95,41,48,20],[93,0,98,41,49,20],[189,0,98,41,49,20],[285,0,99,41,50,20]],"hit":[[205,61,95,55,48,28]],"boom":[[441,61,92,65,46,32],[532,61,95,76,48,38],[713,61,92,69,46,34],[803,61,125,93,62,46],[926,61,93,61,46,30]],"bw":98};
function spr2(im,L,i,x,y,rot,sc,fl){const f=L[i%L.length];g.save();g.translate(x,y);g.rotate(rot);g.scale(fl?-sc:sc,sc);g.drawImage(im,f[0],f[1],f[2],f[3],-f[4],-f[5],f[2],f[3]);g.restore()}
const COL={shield:'#5bb8ff',slow:'#b58cff',rapid:'#ff9f3d',life:'#ff6fa5'};
function draw(s){g.setTransform(dpr,0,0,dpr,0,0);
const bg=g.createRadialGradient(cx,cy,10,cx,cy,Math.max(W,H)*.7);bg.addColorStop(0,slowT>0?'#10285a':WRL.bg0);bg.addColorStop(1,WRL.bg1);g.fillStyle=bg;g.fillRect(0,0,W,H);
for(const q of stars){g.globalAlpha=.3+.5*Math.abs(Math.sin(s*.8+q.p));g.fillStyle='#fff';g.fillRect(q.x*W,q.y*H,q.s,q.s)}g.globalAlpha=1;
if(typeof drawBG==='function')drawBG(s);
if(shake>0)g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
g.lineWidth=2;RING.forEach(r=>{g.strokeStyle=WRL.ring||'rgba(180,160,255,.2)';g.beginPath();g.arc(cx,cy,r*U,0,TAU);g.stroke()});
if(st==='play'){g.strokeStyle='rgba(46,242,208,.35)';g.setLineDash([3,7]);g.beginPath();g.arc(cx,cy,tr*U,0,TAU);g.stroke();g.setLineDash([])}
const pul=1+.08*Math.sin(s*3),core=g.createRadialGradient(cx,cy,0,cx,cy,.1*U*pul);core.addColorStop(0,'#fff');core.addColorStop(.35,'#ff3d81');core.addColorStop(1,'rgba(255,61,129,0)');g.fillStyle=core;g.beginPath();g.arc(cx,cy,.1*U*pul,0,TAU);g.fill();
if(BSok&&(bossT>0||bossDie>0)&&(st==='play'||st==='dying')){const[sx]=pos(P.a,P.rr);let k='idle',i=Math.floor(s*5)%3;
if(bossHit>0){k='hit';i=0}else if(bossAtk>0){k='atk';i=Math.floor(s*14)%2}
g.globalAlpha=bossDie>0?Math.max(0,bossDie):1;if(!(typeof bossSpr==='function'&&bossSpr(k,i,s,BX,BY+Math.sin(s*2)*4,bossDie>0?1+(1-bossDie)*.25:1)))spr2(typeof bossImg==='function'?bossImg():BS_IMG,BS[k],i,BX,BY+Math.sin(s*2)*4,0,.34*U/BS.bw*(bossDie>0?1+(1-bossDie)*.25:1),sx<BX);g.globalAlpha=1}
const num=(t,x,y,sz)=>{g.save();g.font='900 '+sz+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=sz*.28;g.strokeStyle='#12062e';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y);g.restore()};
for(const e of E){const isC=e.kind==='comet',[x,y]=isC?[e.px,e.py]:pos(e.a,e.rad),r=e.r*U*1.2;g.globalAlpha=Math.min(1,e.life);
if(e.warm>0&&isC){g.strokeStyle='rgba(255,61,129,.75)';g.lineWidth=3;g.setLineDash([10,9]);g.beginPath();g.moveTo(e.x0,e.y0);g.lineTo(e.x0+e.dx*e.len,e.y0+e.dy*e.len);g.stroke();g.setLineDash([]);g.globalAlpha=.35+.35*Math.sin(s*30)}
else if(e.warm>0)g.globalAlpha=.25+.25*Math.sin(s*28);
if((e.kind==='mine'||e.kind==='big')&&(DRok||FTok)){const big=e.kind==='big',fl=e.w<0;
if(big&&FTok){const tang=e.a+(e.w>0?Math.PI/2:-Math.PI/2);spr2(FT_IMG,e.hit>0?FT.hit:FT.idle,Math.floor(s*12+e.a*3),x,y,tang,.24*U/FT.bw)}
else spr2(DR_IMG,DR.idle,Math.floor(s*10+e.a*3),x,y+Math.sin(s*3+e.a)*2,0,.17*U/DR.bw,fl);
if(e.warm<=0)num(e.hp,x,y+(big?0:.012*U),big?.06*U:.05*U);g.globalAlpha=1;continue}
g.save();g.translate(x,y);
if(isC&&e.sk==='saw'){drawSaw(e,s)}
else if(isC&&e.sk==='fc'){drawFC(e,s)}
else if(isC&&CMok){spr2(CM_IMG,CM.b,Math.floor(s*14)%6,0,0,Math.atan2(e.dy,e.dx)+Math.PI,.3*U/CM.bw)}
else if(isC){g.rotate(Math.atan2(e.dy,e.dx));g.shadowColor='#ff9f3d';g.shadowBlur=18;g.fillStyle='#ffb347';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.strokeStyle='rgba(255,179,71,.6)';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(-r*6,0);g.stroke()}
else if(e.kind==='gem'){g.rotate(Math.sin(s*3+e.a)*.15);gemI(r)}
else if(e.kind==='mine'||e.kind==='big'){g.rotate(-s*1.5);const c=e.kind==='big'?'#b04dff':'#ff3d81';g.shadowColor=c;g.shadowBlur=20;g.fillStyle=c;g.beginPath();for(let k=0;k<8;k++){const q=k%2?r*.5:r*1.15,a=k/8*TAU;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill();g.shadowBlur=0;g.fillStyle='#1a0620';g.beginPath();g.arc(0,0,r*.38,0,TAU);g.fill()}
else badge(e.kind,r*1.3,s)
g.restore()}
if(typeof drawX==='function')drawX(s);
g.globalAlpha=1;const col=skinCol();g.lineCap='round';
for(const b of B){g.strokeStyle=col;g.lineWidth=4;g.globalAlpha=Math.min(1,b.l*3);g.beginPath();g.arc(cx,cy,b.r*U,Math.min(b.a,b.a-.07*b.dr),Math.max(b.a,b.a-.07*b.dr));g.stroke()}
const tl=P.trail;g.strokeStyle=col;for(let i=1;i<tl.length;i++){g.globalAlpha=i/tl.length*.6;g.lineWidth=i/tl.length*9;g.beginPath();g.moveTo(...tl[i-1]);g.lineTo(...tl[i]);g.stroke()}g.globalAlpha=1;
const[px,py]=pos(P.a,P.rr),SC=.12*U/60;if(st!=='dying'&&!(inv>0&&Math.floor(s*14)%2)){
if(shOk)spr(slowT>0?'slow':'ship',Math.floor(s*14),px,py,P.a+(dirP>0?1:-1)*Math.PI/2,SC,shipSrc());
else{g.save();g.shadowColor=col;g.shadowBlur=24;g.fillStyle='#fff';g.beginPath();g.arc(px,py,.024*U,0,TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(px,py,.016*U,0,TAU);g.fill();g.restore()}
if(shield){const q=g.createRadialGradient(px,py,.02*U,px,py,.06*U);q.addColorStop(0,'rgba(91,184,255,0)');q.addColorStop(1,'rgba(91,184,255,.35)');g.fillStyle=q;g.strokeStyle='rgba(140,210,255,.9)';g.lineWidth=2;g.beginPath();g.arc(px,py,.06*U,0,TAU);g.fill();g.stroke()}}
for(const x of EX){if(x.k==='drone'){if(DRok){const i=1+Math.floor(x.t*12);if(i<7)spr2(DR_IMG,DR.boom,i,x.x,x.y,0,.2*U/DR.bw)}}else if(x.k==='fighter'){if(FTok){const i=Math.floor(x.t*6);if(i<5)spr2(FT_IMG,FT.boom,i,x.x,x.y,x.a+(x.w>0?Math.PI/2:-Math.PI/2),.28*U/FT.bw)}}else if(shOk){const i=Math.floor(x.t*14);if(i<5)spr('boom',i,x.x,x.y,0,SC*1.5*x.s)}}
g.globalCompositeOperation='lighter';for(const f of F){g.globalAlpha=Math.max(f.m,0);g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,2.5,0,TAU);g.fill()}g.globalCompositeOperation='source-over';g.globalAlpha=1}
let last=performance.now();
let lastS=0;
function loop(n){requestAnimationFrame(loop);const dt=st==='pause'?0:Math.min((n-last)/1000,.05);last=n;if(st!=='pause')lastS=n/1000;for(const x of EX)x.t+=dt;EX=EX.filter(x=>x.t<(x.d||.4));bossHit-=dt;bossAtk-=dt;if(bossDie>0)bossDie-=dt;
if(st==='play')update(dt);else if(st==='pause'){}else if(st==='dying'){dieT-=dt;if(dieT<=0)over()}else{P.a+=dt*.8;P.rr=.335;P.trail=[];B=[]}draw(st==='pause'?lastS:n/1000)}
function renderShop(){$('coins').textContent=T('coins')+': '+D.coins+' 🪙';const box=$('items');box.innerHTML='';
SKINS.forEach(k=>{const b=document.createElement('button'),own=D.own.includes(k.id),on=D.skin===k.id;b.className='s';
b.innerHTML=`<span><i style="background:${k.id==='rainbow'?'linear-gradient(90deg,#f33,#ff3,#3f3,#33f)':k.c}"></i></span><span>${own?(on?'✓ '+T('owned'):T('use')):(k.pi?k.pi+' Pi':k.p+' 🪙')}</span>`;
b.onclick=()=>{if(own){D.skin=k.id;S.set('skin',k.id)}else if(k.pi){piBuy(k.pi,'Rainbow skin',k.id,()=>{D.own.push(k.id);D.skin=k.id;S.set('own',D.own);S.set('skin',k.id);renderShop()});return}else if(D.coins>=k.p){D.coins-=k.p;D.own.push(k.id);D.skin=k.id;S.set('coins',D.coins);S.set('own',D.own);S.set('skin',k.id)}renderShop()};box.appendChild(b)})}
function renderBoard(){$('rows').innerHTML=D.board.map(r=>`<li>${r.n} — ${r.s}</li>`).join('')||'<li>—</li>'}
$('play').onclick=start;$('again').onclick=start;
$('bShop').onclick=()=>{renderShop();show('shop')};$('bBoard').onclick=()=>{renderBoard();show('board')};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{st='menu';show('menu')});
// ⏸ إيقاف مؤقت / استئناف / خروج
function setPause(on){if(on){if(st!=='play')return;st='pause';A.hold=1;show('pause')}else{if(st!=='pause')return;st='play';A.hold=0;show(null)}}
$('pbtn').onclick=()=>setPause(1);$('presume').onclick=()=>setPause(0);
$('pquit').onclick=()=>{A.hold=0;st='menu';show('menu')};
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP')setPause(st==='play')});
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(1)});
$('bClaim').onclick=async()=>{const b=$('bClaim');if(b.disabled)return;if(!window.Pi||!piToken){alert(T('needpi'));return}
  b.disabled=true;b.textContent=T('a2uBusy');
  try{const r=await piClaim();const e=r&&r.error;
    alert(r&&r.ok?T('a2uOk'):e==='already_claimed'?T('a2uDone'):e==='limit_reached'?T('a2uLimit'):e==='busy'?T('a2uBusy'):(e==='invalid_token'||e==='missing_token')?T('needpi'):T('a2uErr')+' ['+(e||'?')+(r&&r.msg?': '+r.msg:'')+(r&&r.detail?' '+JSON.stringify(r.detail).slice(0,120):'')+']')}
  catch(x){alert(T('a2uErr')+' [net: '+(x&&x.message||x)+']')}
  b.disabled=false;b.textContent=T('a2uBtn')};
$('bLang').onclick=()=>show('langs');
$('bSnd').onclick=()=>{A.init();$('bSnd').textContent=A.toggle()?'🔊':'🔇'};
$('bLogin').onclick=async()=>{const b=$('bLogin');if(b.disabled)return;b.disabled=true;const u=await piLogin();b.disabled=false;
  if(u)$('user').textContent=T('hello')+' '+u;else{$('user').textContent=T('needpi');alert(T('needpi')+' ['+(piErr||'?')+'] '+BUILD)}};
applyLang();reset();show('menu');requestAnimationFrame(loop);
