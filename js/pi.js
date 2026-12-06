// عدّل هذا الرابط إلى رابط موقعك على Netlify (نفس موقع Super Cowboy)
const API='https://neon-orbit-volcano.netlify.app/.netlify/functions';
let piUser=null,piToken=null;
const post=(fn,b)=>fetch(API+'/'+fn,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json());
async function piLogin(){
  if(!window.Pi)return null;
  try{Pi.init({version:'2.0'});
    const a=await Pi.authenticate(['username','payments'],p=>{if(!p||!p.identifier)return;
      if(p.transaction&&p.transaction.txid)post('pi-payment',{action:'complete',paymentId:p.identifier,txid:p.transaction.txid}).catch(()=>{});
      else post('pi-payment',{action:'cancel',paymentId:p.identifier}).catch(()=>{})});
    piUser=a.user.username;piToken=a.accessToken;await cloudLoad();return piUser}catch(e){return null}
}
function piBuy(item,amount,memo,done){
  if(!window.Pi||!piToken){alert(T('needpi'));return}
  const pay=(action,x)=>post('pi-payment',{action,...x});
  Pi.createPayment({amount,memo,metadata:{item,game:'neon-orbit'}},{
    onReadyForServerApproval:id=>pay('approve',{paymentId:id}),
    onReadyForServerCompletion:(id,tx)=>pay('complete',{paymentId:id,txid:tx}).then(r=>{if(r.ok)done()}),
    onCancel:id=>pay('cancel',{paymentId:id}),onError:()=>{}});
}
function cloudSave(){if(!piToken)return;post('orbit-game',{action:'save',accessToken:piToken,best:D.best,coins:D.coins,own:D.own,skin:D.skin,up:D.up}).catch(()=>{})}
async function cloudLoad(){try{const r=await post('orbit-game',{action:'load',accessToken:piToken});const p=r.player;if(p){D.best=Math.max(D.best,p.best||0);D.coins=Math.max(D.coins,p.coins||0);D.own=[...new Set([...D.own,...(p.own||[])])];D.skin=p.skin||D.skin;D.up={...D.up,...(p.up||{}),lvl:Math.max(D.up.lvl||1,(p.up&&p.up.lvl)||1)};persist()}cloudSave()}catch(e){}}
async function cloudBoard(){try{return (await post('orbit-game',{action:'leaderboard'})).rows}catch(e){return null}}
