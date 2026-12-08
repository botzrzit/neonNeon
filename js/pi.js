// عدّل هذا الرابط إلى رابط موقعك على Netlify (نفس موقع Super Cowboy)
const API='https://neon-orbit333.netlify.app/.netlify/functions';
let piUser=null,piToken=null;
const BUILD='b18-login';
(()=>{const e=document.getElementById('build');if(e)e.textContent='build '+BUILD+' · Pi SDK '+(window.Pi?'✓':'✗')+' · PiBrowser '+(/PiBrowser/i.test(navigator.userAgent)?'✓':'✗')})();
const post=(fn,b)=>fetch(API+'/'+fn,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json());
let piErr='';
const piWait=(p,ms)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),ms))]);
async function piLogin(needWallet){
  piErr='';
  if(!window.Pi){piErr='no_pi_sdk';return null}
  try{Pi.init({version:'2.0'})}catch(e){piErr='init: '+((e&&e.message)||e)}
  const cb=p=>{if(!p||!p.identifier)return;
    if(p.transaction&&p.transaction.txid)post('pi-payment',{action:'complete',paymentId:p.identifier,txid:p.transaction.txid}).catch(()=>{});
    else post('pi-payment',{action:'cancel',paymentId:p.identifier}).catch(()=>{})};
  // الدخول العادي: username + payments فقط (متوافق مع الميننت). صلاحية المحفظة تُطلب عند المطالبة بمكافأة Test-Pi فقط
  const sc=needWallet?['username','payments','wallet_address']:['username','payments'];
  try{
    const a=await piWait(Pi.authenticate(sc,cb),20000);
    piUser=a.user.username;piToken=a.accessToken;await cloudLoad();return piUser
  }catch(e){piErr=(e&&e.message)||String(e);return null}
}
function piBuy(item,amount,memo,done){
  if(!window.Pi){alert(T('needpi')+' [no_pi_sdk]');return}
  if(!piToken){piLogin().then(u=>{if(u)piBuy(item,amount,memo,done);else alert(T('needpi')+' ['+(piErr||'?')+']')});return}
  const pay=(action,x)=>post('pi-payment',{action,...x});
  Pi.createPayment({amount,memo,metadata:{item,game:'neon-orbit'}},{
    onReadyForServerApproval:id=>pay('approve',{paymentId:id}),
    onReadyForServerCompletion:(id,tx)=>pay('complete',{paymentId:id,txid:tx}).then(r=>{if(r.ok)done()}),
    onCancel:id=>pay('cancel',{paymentId:id}),onError:()=>{}});
}
function cloudSave(){if(!piToken)return;post('orbit-game',{action:'save',accessToken:piToken,best:D.best,coins:D.coins,own:D.own,skin:D.skin,up:D.up}).catch(()=>{})}
async function cloudLoad(){try{const r=await post('orbit-game',{action:'load',accessToken:piToken});const p=r.player;if(p){D.best=Math.max(D.best,p.best||0);D.coins=Math.max(D.coins,p.coins||0);D.own=[...new Set([...D.own,...(p.own||[])])];D.skin=p.skin||D.skin;D.up={...D.up,...(p.up||{}),lvl:Math.max(D.up.lvl||1,(p.up&&p.up.lvl)||1)};persist()}cloudSave()}catch(e){}}
async function cloudBoard(){try{return (await post('orbit-game',{action:'leaderboard'})).rows}catch(e){return null}}

// ── مكافأة Test-Pi (App-to-User): الخادم يتحقق من اللاعب ويرسل المكافأة من محفظة التطبيق ──
const A2U_URL='https://neon-orbit333.netlify.app/.netlify/functions/a2u';
async function piClaim(retry){
  const r=await fetch(A2U_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'claim',accessToken:piToken})});
  const j=(await r.json().catch(()=>null))||{error:'http_'+r.status};
  // الصلاحية wallet_address لم تُمنح بعد لهذا الحساب: نطلب الموافقة من جديد مرة واحدة ثم نعيد المحاولة
  if(!retry&&/missing_scope|wallet_address/.test(JSON.stringify(j))){
    if(await piLogin(true))return piClaim(true);
  }
  return j;
}
