const cv=document.getElementById('c'),g=cv.getContext('2d'),$=id=>document.getElementById(id);
let W,H,U,cx,cy,dpr;
function rs(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;U=Math.min(W,H*.8);cx=W/2;cy=H/2}
addEventListener('resize',rs);rs();
const RING=[.2,.31,.42],TAU=Math.PI*2;
const S={get(k,d){try{const v=localStorage.getItem('no_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('no_'+k,JSON.stringify(v))}catch(e){}}};
const D={best:S.get('best',0),coins:S.get('coins',0),skin:S.get('skin','aqua'),own:S.get('own',['aqua']),board:S.get('board',[]),up:S.get('up',{})};
const SKINS=[{id:'aqua',c:'#2ef2d0',p:0},{id:'gold',c:'#ffc94a',p:40},{id:'pink',c:'#ff3d81',p:80},{id:'white',c:'#ffffff',p:150},{id:'rainbow',c:'#9b6bff',pi:1}];
const skinCol=()=>D.skin==='rainbow'?`hsl(${(performance.now()/8)%360},100%,60%)`:SKINS.find(s=>s.id===D.skin).c;
const stars=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:Math.random()*1.6+.4,p:Math.random()*6}));
var WRL={bg0:'#1d0f4a',bg1:'#07041a'};let st='menu',P={a:0,rr:RING[1],trail:[]},E=[],F=[],score=0,t,lives=3,combo=0,comboT,inv=0,shake=0,spawnT,ringIdx,dirR,shield,slowT=0,run;
function show(id){document.querySelectorAll('.scr').forEach(e=>e.classList.add('hide'));if(id)$(id).classList.remove('hide');$('hud').style.display=id?'none':'flex'}
function ui(){$('score').textContent=Math.floor(score);$('lives').textContent='♥'.repeat(Math.max(lives,0))+(shield?' 🛡':'');const c=$('combo');if(combo>1){c.textContent='×'+combo+' '+T('combo');c.style.opacity=1}else c.style.opacity=0}
function burst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=40+Math.random()*180;F.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.6+Math.random()*.5,m:1,c:col})}}
const pos=(a,r)=>[cx+Math.cos(a)*r*U,cy+Math.sin(a)*r*U];
function reset(){P={a:-Math.PI/2,rr:RING[1],trail:[]};ringIdx=1;dirR=1;E=[];F=[];score=0;t=0;lives=3;combo=0;comboT=0;inv=0;shake=0;spawnT=.6;shield=false;slowT=0;run=0;ui()}
function start(){A.init();A.music();reset();st='play';show(null)}
function tap(){if(st!=='play')return;A.init();ringIdx+=dirR;if(ringIdx>=2)dirR=-1;if(ringIdx<=0)dirR=1;ringIdx=Math.max(0,Math.min(2,ringIdx));A.tap();burst(...pos(P.a,P.rr),skinCol(),5)}
addEventListener('pointerdown',e=>{if(st==='play'&&!e.target.closest('button'))tap()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(st==='play')tap()}});
function spawn(){const r=Math.random(),kind=r<.3?'gem':r<.38?(Math.random()<.5?'shield':'slow'):'mine',ri=Math.floor(Math.random()*3);
E.push({kind,ri,a:P.a+1.3+Math.random()*2.2,w:(Math.random()<.5?-1:1)*(.4+Math.random()*.9)*(1+Math.min(t,90)*.008),warm:kind==='mine'?.8:0,life:kind==='mine'?9:7,r:kind==='mine'?.026:.024})}
function over(){st='over';A.over();D.coins+=run;const sc=Math.floor(score);if(sc>D.best)D.best=sc;D.board.push({n:piUser||T('you'),s:sc});D.board.sort((a,b)=>b.s-a.s);D.board=D.board.slice(0,5);S.set('best',D.best);S.set('coins',D.coins);S.set('board',D.board);
$('res').textContent=T('score')+': '+sc+'  (+'+run+' 🪙)';$('bst').textContent=T('best')+': '+D.best;show('over')}
function update(dt){t+=dt;score+=dt*4;if(slowT>0)slowT-=dt;const d=dt*(slowT>0?.55:1);
P.a+=d*(1.5+Math.min(t,90)*.012);P.rr+=(RING[ringIdx]-P.rr)*Math.min(1,dt*14);
const[px,py]=pos(P.a,P.rr);P.trail.push([px,py]);if(P.trail.length>22)P.trail.shift();
spawnT-=d;if(spawnT<=0){spawn();spawnT=Math.max(.4,1.15-t*.011)}
if(inv>0)inv-=dt;if(shake>0)shake-=dt*30;if(comboT>0){comboT-=dt;if(comboT<=0&&combo){combo=0;ui()}}
for(const e of E){e.a+=e.w*d;e.life-=dt;if(e.warm>0)e.warm-=dt;if(e.warm>0)continue;
const[ex,ey]=pos(e.a,RING[e.ri]);if(Math.hypot(ex-px,ey-py)>=(.024+e.r)*U)continue;
if(e.kind==='gem'){e.dead=1;combo++;comboT=3;score+=10*combo;run++;A.gem(combo);burst(ex,ey,'#ffc94a',16)}
else if(e.kind==='shield'){e.dead=1;shield=true;A.pw();burst(ex,ey,'#5bb8ff',16)}
else if(e.kind==='slow'){e.dead=1;slowT=5;A.pw();burst(ex,ey,'#b58cff',16)}
else if(inv<=0){e.dead=1;if(shield){shield=false;inv=.8;A.pw()}else{lives--;inv=1.6;shake=10;combo=0;A.hit()}burst(px,py,'#ff3d81',28);if(lives<=0){ui();over();return}}
ui()}
E=E.filter(e=>e.life>0&&!e.dead);for(const f of F){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.97;f.vy*=.97;f.m-=dt/f.l}F=F.filter(f=>f.m>0);$('score').textContent=Math.floor(score)}
function draw(s){g.setTransform(dpr,0,0,dpr,0,0);
const bg=g.createRadialGradient(cx,cy,10,cx,cy,Math.max(W,H)*.7);bg.addColorStop(0,slowT>0?'#10285a':WRL.bg0);bg.addColorStop(1,WRL.bg1);g.fillStyle=bg;g.fillRect(0,0,W,H);
for(const q of stars){g.globalAlpha=.3+.5*Math.abs(Math.sin(s*.8+q.p));g.fillStyle='#fff';g.fillRect(q.x*W,q.y*H,q.s,q.s)}g.globalAlpha=1;
if(shake>0)g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
g.lineWidth=2;RING.forEach((r,i)=>{g.strokeStyle=i===ringIdx&&st==='play'?'rgba(46,242,208,.55)':'rgba(180,160,255,.2)';g.beginPath();g.arc(cx,cy,r*U,0,TAU);g.stroke()});
const pul=1+.08*Math.sin(s*3),core=g.createRadialGradient(cx,cy,0,cx,cy,.1*U*pul);core.addColorStop(0,'#fff');core.addColorStop(.35,'#ff3d81');core.addColorStop(1,'rgba(255,61,129,0)');g.fillStyle=core;g.beginPath();g.arc(cx,cy,.1*U*pul,0,TAU);g.fill();
for(const e of E){const[x,y]=pos(e.a,RING[e.ri]),r=e.r*U*1.2;g.globalAlpha=Math.min(1,e.life);
if(e.warm>0){g.strokeStyle='#ff3d81';g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();g.arc(x,y,e.r*U*(1+e.warm*1.6),0,TAU);g.stroke();g.setLineDash([]);continue}
g.save();g.translate(x,y);g.rotate(e.kind==='mine'?-s*1.5:s*2);
if(e.kind==='gem'){g.shadowColor='#ffc94a';g.shadowBlur=18;g.fillStyle='#ffc94a';g.beginPath();g.moveTo(0,-r);g.lineTo(r*.8,0);g.lineTo(0,r);g.lineTo(-r*.8,0);g.fill()}
else if(e.kind==='mine'){g.shadowColor='#ff3d81';g.shadowBlur=20;g.fillStyle='#ff3d81';g.beginPath();for(let k=0;k<8;k++){const q=k%2?r*.5:r*1.15,a=k/8*TAU;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()}
else{const c=e.kind==='shield'?'#5bb8ff':'#b58cff';g.shadowColor=c;g.shadowBlur=18;g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.arc(0,0,r*.9,0,TAU);g.stroke();g.fillStyle=c;g.beginPath();g.arc(0,0,r*.4,0,TAU);g.fill()}
g.restore()}
g.globalAlpha=1;const tr=P.trail,col=skinCol();g.lineCap='round';g.strokeStyle=col;
for(let i=1;i<tr.length;i++){g.globalAlpha=i/tr.length*.6;g.lineWidth=i/tr.length*9;g.beginPath();g.moveTo(...tr[i-1]);g.lineTo(...tr[i]);g.stroke()}g.globalAlpha=1;
const[px,py]=pos(P.a,P.rr);if(!(inv>0&&Math.floor(s*14)%2)){g.save();g.shadowColor=col;g.shadowBlur=24;g.fillStyle='#fff';g.beginPath();g.arc(px,py,.024*U,0,TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(px,py,.016*U,0,TAU);g.fill();if(shield){g.strokeStyle='#5bb8ff';g.lineWidth=3;g.beginPath();g.arc(px,py,.04*U,0,TAU);g.stroke()}g.restore()}
g.globalCompositeOperation='lighter';for(const f of F){g.globalAlpha=Math.max(f.m,0);g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,2.5,0,TAU);g.fill()}g.globalCompositeOperation='source-over';g.globalAlpha=1}
let last=performance.now();
function loop(n){requestAnimationFrame(loop);const dt=Math.min((n-last)/1000,.05);last=n;if(st==='play')update(dt);else{P.a+=dt*.8;P.rr=RING[1];P.trail=[]}draw(n/1000)}
function renderShop(){$('coins').textContent=T('coins')+': '+D.coins+' 🪙';const box=$('items');box.innerHTML='';
SKINS.forEach(k=>{const b=document.createElement('button'),own=D.own.includes(k.id),on=D.skin===k.id;b.className='s';
b.innerHTML=`<span><i style="background:${k.id==='rainbow'?'linear-gradient(90deg,#f33,#ff3,#3f3,#33f)':k.c}"></i></span><span>${own?(on?'✓ '+T('owned'):T('use')):(k.pi?k.pi+' Pi':k.p+' 🪙')}</span>`;
b.onclick=()=>{if(own){D.skin=k.id;S.set('skin',k.id)}else if(k.pi){piBuy(k.pi,'Rainbow skin',k.id,()=>{D.own.push(k.id);D.skin=k.id;S.set('own',D.own);S.set('skin',k.id);renderShop()});return}else if(D.coins>=k.p){D.coins-=k.p;D.own.push(k.id);D.skin=k.id;S.set('coins',D.coins);S.set('own',D.own);S.set('skin',k.id)}renderShop()};box.appendChild(b)})}
function renderBoard(){$('rows').innerHTML=D.board.map(r=>`<li>${r.n} — ${r.s}</li>`).join('')||'<li>—</li>'}
$('play').onclick=start;$('again').onclick=start;
$('bShop').onclick=()=>{renderShop();show('shop')};$('bBoard').onclick=()=>{renderBoard();show('board')};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{st='menu';show('menu')});
$('bLang').onclick=()=>{buildLangs();show('langs')};
$('bSnd').onclick=()=>{A.init();$('bSnd').textContent=A.toggle()?'🔊':'🔇'};
$('bLogin').onclick=async()=>{const u=await piLogin();$('user').textContent=u?T('hello')+' '+u:T('needpi')};
applyLang();reset();show('menu');requestAnimationFrame(loop);
