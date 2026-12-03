// عوالم + زعيم + مهام يومية + متجر موسّع
const WORLDS=[{bg0:'#1d0f4a',bg1:'#07041a'},{bg0:'#4a1208',bg1:'#1a0503'},{bg0:'#0c3a5c',bg1:'#03101f'},{bg0:'#0b3b24',bg1:'#020a06'}];
let bossT=0,bossWins=0,stage=0;
function say(x){const b=$('banner');b.textContent=x;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function persist(){S.set('best',D.best);S.set('coins',D.coins);S.set('own',D.own);S.set('skin',D.skin);S.set('up',D.up)}
const _reset=reset;reset=function(){_reset();bossT=0;bossWins=0;stage=0;WRL.bg0=WORLDS[0].bg0;WRL.bg1=WORLDS[0].bg1;if(D.up.life)lives++;if(D.up.shield)shield=true;ui()};
const _upd=update;update=function(dt){_upd(dt);if(st!=='play')return;
const sg=Math.floor(score/200);if(sg!==stage){stage=sg;const w=WORLDS[sg%4];WRL.bg0=w.bg0;WRL.bg1=w.bg1;say(T('w'+(sg%4)));if(sg>0){bossT=12;setTimeout(()=>say(T('boss')),1300);A.pw()}}
if(bossT>0){bossT-=dt;if(spawnT>.35)spawnT=.35;if(bossT<=0){bossWins++;run+=15;burst(cx,cy,'#ffc94a',40);say('+15 🪙');A.gem(8)}}};
const _spawn=spawn;spawn=function(){_spawn();if(bossT>0){const e=E[E.length-1];e.kind='mine';e.warm=.8;e.life=9;e.r=.026}};
const _draw=draw;draw=function(s){_draw(s);if(st==='play'&&bossT>0){g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=.08+.07*Math.sin(s*8);g.fillStyle='#ff3d81';g.fillRect(0,0,W,H);g.globalAlpha=.9;g.fillRect(0,0,W*bossT/12,5);g.globalAlpha=1}};
// ── المهام اليومية ──
const dstr=o=>new Date(Date.now()-o*864e5).toISOString().slice(0,10);
let DAY=S.get('daily',{});
function dayInit(){if(DAY.day===dstr(0))return;DAY={day:dstr(0),streak:DAY.day===dstr(1)&&DAY.got?DAY.streak:0,got:false,m:[{id:'gems',need:25,p:0,r:30,c:0},{id:'score',need:250,p:0,r:40,c:0},{id:'boss',need:1,p:0,r:50,c:0}]};S.set('daily',DAY)}
const dReward=()=>20+10*Math.min(DAY.streak,6);
function refreshMenu(){dayInit();const b=$('bDaily');b.style.display=DAY.got?'none':'';b.textContent='🎁 '+T('daily')+' +'+dReward()}
const _over=over;over=function(){const sc=Math.floor(score);dayInit();DAY.m[0].p+=run;DAY.m[1].p=Math.max(DAY.m[1].p,sc);DAY.m[2].p+=bossWins;S.set('daily',DAY);_over();persist();cloudSave();refreshMenu()};
$('bDaily').onclick=()=>{if(DAY.got)return;DAY.got=true;DAY.streak++;D.coins+=dReward();S.set('daily',DAY);persist();cloudSave();A.init();A.gem(6);refreshMenu()};
function renderMis(){const l=$('mlist');l.innerHTML='';DAY.m.forEach(m=>{const ok=m.p>=m.need,d=document.createElement('div');d.innerHTML=`<span>${T('m_'+m.id)}<small>${Math.min(m.p,m.need)} / ${m.need}</small></span>`;const b=document.createElement('button');b.className='s';b.textContent=m.c?'✓':ok?T('claim')+' +'+m.r:m.r+' 🪙';b.disabled=!ok||!!m.c;b.onclick=()=>{m.c=1;D.coins+=m.r;S.set('daily',DAY);persist();cloudSave();A.gem(5);renderMis()};d.appendChild(b);l.appendChild(d)})}
$('bMis').onclick=()=>{dayInit();renderMis();show('missions')};
// ── المتجر ──
const PI_ITEMS=[{id:'rainbow',pi:'o_rainbow',a:.5,img:'rainbow'},{id:'coins',pi:'o_coins',a:.2,img:'coins'},{id:'life',pi:'o_life',a:.3,img:'life'}];
function card(img,name,price,fn){const b=document.createElement('button');b.className='s card';b.innerHTML=`<img src="images/shop/${img}.png" alt="" width="56" height="56" decoding="async" onerror="this.onerror=null;this.src='images/shop/${img}.svg'"><span>${name}</span><span class="pr">${price}</span>`;b.onclick=fn;return b}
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
