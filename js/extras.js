// مراحل + زعيم + مهام يومية + متجر
const WORLDS=[{bg0:'#1d0f4a',bg1:'#07041a'},{bg0:'#4a1208',bg1:'#1a0503'},{bg0:'#0c3a5c',bg1:'#03101f'},{bg0:'#0b3b24',bg1:'#020a06'}];
function say(x){const b=$('banner');b.textContent=x;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function persist(){S.set('best',D.best);S.set('coins',D.coins);S.set('own',D.own);S.set('skin',D.skin);S.set('up',D.up)}
// 20 مرحلة: g=الهدف v=المقدار sp=سرعة السفينة sd=فاصل الظهور ew=سرعة الأعداء wt=[بلورة،تعزيز،حياة،مقاتلة،مذنّب،دورية] rev=عكس الاتجاه dark=ظلام bs=فاصل نيران الزعيم
const LD=[['score',100,1,1.2,.8,[30,8,2,0,0,60]],['gems',8,1,1,.9,[60,10,3,0,0,27]],['kills',8,1.05,.9,1,[12,8,2,0,0,78]],['time',40,1.1,.9,1,[20,8,2,0,15,55]],['boss',25,1.1,1,1,[20,10,3,0,0,67],{bs:2.4}],
['score',180,1.2,.9,1,[20,8,2,10,8,52]],['gems',12,1.25,.9,1.1,[45,8,2,0,10,35],{rev:7}],['kills',14,1.2,.55,1.1,[8,6,2,6,0,78]],['time',55,1.25,.85,1.1,[15,8,2,5,35,35]],['boss',35,1.3,1,1.1,[20,8,2,0,10,60],{bs:2}],
['score',260,1.3,.85,1.1,[25,8,2,8,10,47],{dark:1}],['gems',18,1.55,.9,1.2,[45,8,2,5,12,28]],['kills',10,1.3,.8,1.2,[8,8,2,28,0,54]],['time',70,1.35,.8,1.2,[15,8,2,8,35,34],{rev:6}],['boss',45,1.4,.6,1.2,[15,8,2,5,0,72],{bs:1.7}],
['score',360,1.5,.8,1.3,[25,8,2,10,10,45],{dark:1}],['gems',24,1.4,.6,1.3,[45,8,2,5,5,35],{rev:5}],['kills',20,1.4,.7,1.3,[6,6,2,22,25,39]],['time',90,1.5,.65,1.4,[15,8,2,12,25,38],{rev:5,dark:1}],['boss',60,1.55,.6,1.4,[15,8,2,10,25,40],{bs:1.2,rev:8}]];
const GI={score:'🎯',gems:'💎',kills:'💥',time:'⏱',boss:'👑'};
const LEVELS=LD.map((d,i)=>{const h=(i*37+250)%360,o=d[6]||{};return{n:i+1,g:d[0],v:d[1],sp:d[2],sd:d[3],ew:d[4],wt:d[5],rev:o.rev||0,dark:(d[0]==='boss'?0:(o.dark||0)),bs:o.bs||2,w:{bg0:`hsl(${h},55%,16%)`,bg1:`hsl(${h},65%,4%)`},tags:(o.rev?'🔄':'')+(o.dark?'🌑':'')+(d[2]>=1.5?'⚡':'')+(d[3]<=.6?'👾':'')+(d[5][4]>=25?'☄':'')+(d[5][3]>=20?'✈':'')}});
let bossOn=0,revT=0,warned=0,lvlIntro=0,lastG='';
const _show=show;show=function(id){_show(id);$('goal').style.display=(!id&&cfg)?'block':'none'};
const _reset=reset;reset=function(){_reset();cfg=LV>0?LEVELS[LV-1]:null;BX=cx;BY=cy;BP=[];bossLive=0;bossPaid=0;bossShot=1;bossT=0;bossOn=0;bossWins=0;stage=0;bossHP=0;bossDie=0;kills=0;gemsGot=0;dirP=1;revT=0;warned=0;lastG='';lvlIntro=!!cfg;const w=cfg?cfg.w:WORLDS[0];WRL.bg0=w.bg0;WRL.bg1=w.bg1;if(D.up.life)lives++;if(D.up.shield)shield=true;ui()};
const goalDesc=c=>T('g_'+c.g).replace('{n}',c.v);
const _upd=update;update=function(dt){_upd(dt);if(st!=='play')return;
if(cfg){
 if(lvlIntro){lvlIntro=0;introSay()}
 if(cfg.rev){revT+=dt;if(!warned&&revT>cfg.rev-1.2){warned=1;say('🔄')}if(revT>=cfg.rev){revT=0;warned=0;dirP*=-1;shake=6}}
 if(cfg.g==='boss'&&!bossOn&&t>2){bossOn=1;bossT=999;bossMax=1;bossHP=1;bossDie=0;bossLive=0;bossShot=1.5;say(T('boss'));A.pw()}
 const cur={score:score,gems:gemsGot,kills:kills,time:t,boss:bossLive}[cfg.g],k=Math.min(1,cur/cfg.v),txt=GI[cfg.g]+' '+Math.floor(Math.min(cur,cfg.v))+' / '+cfg.v;
 if(txt!==lastG){lastG=txt;$('gtxt').textContent=txt;$('gbar').style.width=(k*100)+'%'}
 if(k>=1&&cfg.g==='boss'){bossWins++}
 if(k>=1){win();return}
}else{
 const sg=Math.floor(score/300);if(sg!==stage){stage=sg;const w=WORLDS[sg%4];WRL.bg0=w.bg0;WRL.bg1=w.bg1;say('∞ '+(sg+1));if(sg>0){bossT=999;bossMax=1;bossHP=1;bossDie=0;bossLive=0;bossPaid=0;bossShot=1.2;setTimeout(()=>say(T('boss')),1300);A.pw()}}
}
if(bossT>0){if(spawnT>.7*(cfg?cfg.sd:1))spawnT=.7*(cfg?cfg.sd:1);bossLive+=dt;
 BX=cx+Math.sin(t*.8)*.13*U;BY=cy+Math.sin(t*1.3)*.07*U;
 if(!cfg&&!bossPaid&&bossLive>=25){bossPaid=1;bossWins++;run+=30;A.gem(8);say(T('bossgone'))}
 bossShot-=dt;if(bossShot<=0){bossShot=(cfg?cfg.bs:Math.max(1,2.1-.12*stage))*bossRate();bossAtk=.4;A.beep(190,.15,'sawtooth',.05,-70);
  bossFire()}
 const dd=dt*(slowT>0?.55:1),[px,py]=pos(P.a,P.rr);
 for(const q of BP){q.x+=q.vx*dd;q.y+=q.vy*dd;if(Math.hypot(q.x-px,q.y-py)<.045*U){q.x=-9999;hurt(px,py,{})}}
 BP=BP.filter(q=>q.x>-W&&q.x<2*W&&q.y>-H&&q.y<2*H)}};
const _spawn=spawn;spawn=function(){_spawn();if(bossT>0){bossAtk=.3;const e=E[E.length-1];if(['comet','big'].includes(e.kind)){e.kind='mine';e.hp=1;e.rad=RING[e.ri];e.warm=1;e.life=8;e.r=.05;e.w=(Math.random()<.5?-1:1)*(.3+Math.random()*.5)}}};
const _draw=draw;draw=function(s){_draw(s);if(st==='play'&&bossT>0){g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=.04+.04*Math.sin(s*8);g.fillStyle='#ff3d81';g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='lighter';for(const q of BP){const r=.03*U,gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#ffb347');gr.addColorStop(1,'rgba(255,90,0,0)');g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,r,0,TAU);g.fill()}g.globalCompositeOperation='source-over'}
 if(st==='play'&&cfg&&cfg.dark&&cfg.g!=='boss'){g.setTransform(dpr,0,0,dpr,0,0);const[px,py]=pos(P.a,P.rr),q=g.createRadialGradient(px,py,.08*U,px,py,.34*U);q.addColorStop(0,'rgba(2,0,12,0)');q.addColorStop(1,'rgba(2,0,12,.94)');g.fillStyle=q;g.fillRect(0,0,W,H)}};
// ── شاشة المراحل واللغات ──
const TEST_UNLOCK_ALL=false;   // وضع التجربة: يفتح كل المراحل — اجعلها false قبل النشر
const unlocked=()=>TEST_UNLOCK_ALL?60:Math.min(60,D.up.lvl||1);
function renderLevels(){const b=$('lgrid');b.innerHTML='';const u=unlocked();LEVELS.forEach(c=>{const x=document.createElement('button'),ok=c.n<=u;x.className='s lv'+(ok?'':' lock');x.disabled=!ok;x.innerHTML=ok?`<b>${c.n}</b><small>${GI[c.g]}${c.tags}</small>`:`<b>🔒</b><small>${c.n}</small>`;x.onclick=()=>{LV=c.n;start()};b.appendChild(x)});
 const en=document.createElement('button');en.className='s lv endless';en.innerHTML=`<b>∞</b><small>${T('endless')}</small>`;en.onclick=()=>{LV=0;start()};b.appendChild(en)}
$('play').onclick=()=>{renderLevels();show('levels')};
$('wnext').onclick=()=>{LV=Math.min(60,LV+1);start()};
$('wagain').onclick=start;
(function(){const b=$('lang');Object.keys(L).forEach(k=>{const x=document.createElement('button');x.className='s';x.textContent=LANGN[k];x.onclick=()=>{lang=k;applyLang();show('menu')};b.appendChild(x)})})();
// ── المهام اليومية ──
const dstr=o=>new Date(Date.now()-o*864e5).toISOString().slice(0,10);
let DAY=S.get('daily',{});
function dayInit(){if(DAY.day===dstr(0))return;DAY={day:dstr(0),streak:DAY.day===dstr(1)&&DAY.got?DAY.streak:0,got:false,m:[{id:'gems',need:25,p:0,r:30,c:0},{id:'score',need:250,p:0,r:40,c:0},{id:'boss',need:1,p:0,r:50,c:0}]};S.set('daily',DAY)}
const dReward=()=>20+10*Math.min(DAY.streak,6);
function refreshMenu(){dayInit();const b=$('bDaily');b.style.display=DAY.got?'none':'';b.textContent='🎁 '+T('daily')+' +'+dReward()}
const _win=win;win=function(){const sc=Math.floor(score);dayInit();DAY.m[0].p+=run;DAY.m[1].p=Math.max(DAY.m[1].p,sc);DAY.m[2].p+=bossWins;S.set('daily',DAY);_win();persist();cloudSave();refreshMenu()};
const _over=over;over=function(){const sc=Math.floor(score);dayInit();DAY.m[0].p+=run;DAY.m[1].p=Math.max(DAY.m[1].p,sc);DAY.m[2].p+=bossWins;S.set('daily',DAY);_over();persist();cloudSave();refreshMenu()};
$('bDaily').onclick=()=>{if(DAY.got)return;DAY.got=true;DAY.streak++;D.coins+=dReward();S.set('daily',DAY);persist();cloudSave();A.init();A.gem(6);refreshMenu()};
function renderMis(){const l=$('mlist');l.innerHTML='';DAY.m.forEach(m=>{const ok=m.p>=m.need,d=document.createElement('div');d.innerHTML=`<span>${T('m_'+m.id).replace('{n}',m.need)}<small>${Math.min(m.p,m.need)} / ${m.need}</small></span>`;const b=document.createElement('button');b.className='s';b.textContent=m.c?'✓':ok?T('claim')+' +'+m.r:m.r+' 🪙';b.disabled=!ok||!!m.c;b.onclick=()=>{m.c=1;D.coins+=m.r;S.set('daily',DAY);persist();cloudSave();A.gem(5);renderMis()};d.appendChild(b);l.appendChild(d)})}
$('bMis').onclick=()=>{dayInit();renderMis();show('missions')};
// ── المتجر ──
const PI_ITEMS=[{id:'rainbow',pi:'o_rainbow',a:.5,img:'rainbow'},{id:'coins',pi:'o_coins',a:.2,img:'coins'},{id:'life',pi:'o_life',a:.3,img:'life'}];
function card(img,name,price,fn){const b=document.createElement('button');b.className='s card';b.innerHTML=`<img src="images/shop/${img}.png" alt=""><span>${name}</span><span class="pr">${price}</span>`;b.onclick=fn;return b}
function head(k){const h=document.createElement('h3');h.textContent=T(k);return h}
renderShop=function(){$('coins').textContent=T('coins')+': '+D.coins+' 🪙';const box=$('items');box.innerHTML='';box.appendChild(head('skins'));
SKINS.filter(k=>!k.pi).forEach(k=>{const own=D.own.includes(k.id),on=D.skin===k.id;box.appendChild(card(k.id,T('n_'+k.id),own?(on?'✓ '+T('owned'):T('use')):k.p+' 🪙',()=>{if(own)D.skin=k.id;else if(D.coins>=k.p){D.coins-=k.p;D.own.push(k.id);D.skin=k.id}else return;persist();cloudSave();renderShop()}))});
box.appendChild(head('upgrades'));
box.appendChild(card('shield',T('n_shield'),D.up.shield?'✓ '+T('owned'):'200 🪙',()=>{if(D.up.shield||D.coins<200)return;D.coins-=200;D.up.shield=1;persist();cloudSave();renderShop()}));
box.appendChild(head('pi'));
PI_ITEMS.forEach(it=>{const own=it.id==='rainbow'?D.own.includes('rainbow'):it.id==='life'?D.up.life:0;box.appendChild(card(it.img,T('n_'+it.id),own?'✓ '+T('owned'):it.a+' Pi',()=>{if(it.id==='rainbow'&&own){D.skin='rainbow';persist();renderShop();return}if(own)return;
piBuy(it.pi,it.a,T('n_'+it.id),()=>{if(it.id==='rainbow'){D.own.push('rainbow');D.skin='rainbow'}else if(it.id==='coins')D.coins+=300;else D.up.life=1;persist();cloudSave();renderShop()})}))})};
renderBoard=function(){const r=D.board.map(x=>`<li>${x.n} — ${x.s}</li>`).join('')||'<li>—</li>';$('rows').innerHTML=r;cloudBoard().then(rows=>{if(rows&&rows.length)$('rows').innerHTML=rows.map(x=>`<li>${x.pi_username||'—'} — ${x.best}</li>`).join('')})};
const _al=applyLang;applyLang=function(){_al();refreshMenu()};
applyLang();
if(!S.get('seen',0)){S.set('seen',1);setTimeout(()=>say(T('tip')),600)}
