// ── عوالم جديدة: البركان 🌋 + مصنع الروبوتات 🤖 (20 مرحلة لكل عالم) ──
const WI=['🌌','🌋','🤖'];
let volFan=0;
let NE=[],HZ=[],lavaT=0,lasT=0,waveT=0,bossCnt=0,lastPh=0,curW=0;

// ═══ إطارات أعداء عالم المصنع (Sprite Sheets) ═══
const _fi=src=>{const o={im:new Image(),ok:0};o.im.onload=()=>o.ok=1;o.im.src=src;return o};
const FIB=_fi('images/factory/bit.png'),FIG=_fi('images/factory/guard.png'),FIS=_fi('images/factory/saw.png'),FIM=_fi('images/factory/mecha.png');
// مذنب مخصص لعالم المصنع (إضافة بجانب المنشار) — شيت إطارات images/factory/comet.png على غرار مذنب النيون:
// FC_COLS×FC_ROWS إطاراً متساوية الحجم، رأس المذنب جهة اليسار عند FC_AX من عرض الإطار والذيل جهة اليمين. بدون الصورة تبقى المنشارات فقط.
const _fiAny=l=>{const o={im:new Image(),ok:0};let k=0;const nx=()=>{if(k>=l.length)return;o.im=new Image();o.im.onload=()=>{o.ok=1};o.im.onerror=nx;o.im.src=l[k++]};nx();return o};
const FCM=_fiAny(['images/factory/comet.png?v=12','images/factory/Comet.png?v=12','images/factory/comet.webp?v=12','images/factory/comet.jpg?v=12','images/factory/comet.PNG?v=12']),FC_COLS=6,FC_ROWS=1,FC_SIZE=.3,FC_AX=.25;
const FB={"idle":[[0,0,192,192,96,96],[192,0,192,192,96,96],[384,0,192,192,96,96],[576,0,192,192,96,96],[768,0,192,192,96,96],[960,0,192,192,96,96]],"boom":[[1152,0,192,192,96,96],[1344,0,192,192,96,96],[0,192,192,192,96,96],[192,192,192,192,96,96],[384,192,192,192,96,96],[576,192,192,192,96,96]],"bw":110},FG={"idle":[[0,0,224,224,112,112],[224,0,224,224,112,112],[448,0,224,224,112,112],[672,0,224,224,112,112]],"shield":[[896,0,224,224,112,112],[1120,0,224,224,112,112],[1344,0,224,224,112,112],[1568,0,224,224,112,112]],"hit":[[0,224,224,224,112,112],[224,224,224,224,112,112],[448,224,224,224,112,112],[672,224,224,224,112,112]],"boom":[[896,224,224,224,112,112],[1120,224,224,224,112,112],[1344,224,224,224,112,112],[1568,224,224,224,112,112],[0,448,224,224,112,112],[224,448,224,224,112,112],[448,448,224,224,112,112]],"bw":127},FS={"idle":[[0,0,160,160,80,80],[160,0,160,160,80,80],[320,0,160,160,80,80],[480,0,160,160,80,80],[640,0,160,160,80,80],[800,0,160,160,80,80]],"fast":[[0,160,160,160,80,80],[160,160,160,160,80,80],[320,160,160,160,80,80],[480,160,160,160,80,80],[640,160,160,160,80,80],[800,160,160,160,80,80]],"bw":145},MK={"idle":[[0,0,256,256,128,128],[256,0,256,256,128,128],[512,0,256,256,128,128],[768,0,256,256,128,128],[1024,0,256,256,128,128],[1280,0,256,256,128,128]],"atk":[[0,256,256,256,128,128],[256,256,256,256,128,128],[512,256,256,256,128,128],[768,256,256,256,128,128],[1024,256,256,256,128,128],[1280,256,256,256,128,128]],"hit":[[0,512,256,256,128,128]],"bw":200};

// ═══ إطارات أعداء عالم البركان 🌋 (Sprite Sheets مقصوصة بنفس مراحل الصور الأصلية) ═══
const VB=_fi('images/volcano/boss.png'),VF=_fi('images/volcano/fire.png'),VR=_fi('images/volcano/rocks.png'),VS=_fi('images/volcano/small.png');
const vg=(n,cw,ch,ax,ay,cols,y0=0)=>Array.from({length:n},(_,i)=>[(i%cols)*cw,y0+((i/cols)|0)*ch,cw,ch,ax,ay]);
const _vb=vg(32,330,225,112,97,8),
 VBS={idle:_vb.slice(0,6),atk:_vb.slice(6,12),laser:_vb.slice(12,18),die:_vb.slice(20,32),bw:176},          // الزعيم: ثبات/كرة نار/ليزر/انهيار
 _vf=vg(18,200,200,100,100,6),VFX={ball:_vf.slice(0,6),boom:_vf.slice(6,18),bw:92,ew:190},                  // الشرارة: كرة النار ثم الانفجار والتلاشي
 _vr=vg(12,210,192,105,96,6),VRX={idle:_vr.slice(0,4),crack:_vr.slice(4,6),boom:_vr.slice(6,12),bw:170},   // الصخرة: سليمة ← متشققة ← انفجار
 VSM=[vg(9,160,152,80,76,9,0),vg(9,160,152,80,76,9,152)],                                                 // شظايا الصخور: 3 سليمة + 6 انفجار
 VGY=[vg(9,160,224,80,216,9,304),vg(9,160,224,80,216,9,528)],GYW=130;                                      // ينابيع الحمم: 4 تحضير + 5 ثوران
let FXL=[];

// ═══ 1) تعريف المراحل ═══
(function(){
 LEVELS.forEach(c=>c.wd=0);
 const GT=['score','gems','kills','time','boss'],r2=x=>Math.round(x*20)/20;
 for(let wd=1;wd<=2;wd++)for(let i=0;i<20;i++){
  const vol=wd===1,g=GT[i%5],j=(i/5)|0,t=i/19,lp=(a,b)=>a+(b-a)*t;
  const v={score:(vol?160:190)+j*110,gems:10+j*5,kills:8+j*4,time:45+j*15,boss:25+j*10}[g];
  const gw=g==='gems'?44:24,hv=4+i*1.1,sp2=5+i*.9,pw=8,lf=g==='boss'?3:2;
  const wt=[gw,pw,lf,hv,sp2,Math.max(20,100-gw-pw-lf-hv-sp2)].map(x=>Math.round(x*10)/10);
  let rev=0,dark=0,lava=0,las=0,lasN=1,fan=0,ph=0,bs=2;
  if(vol){rev={7:7,12:6,17:5}[i]||0;dark=([10,15,18].includes(i)&&g!=='boss')?1:0;lava=i<3?0:i<8?15:i<13?12:i<18?10:8;fan=(g==='boss'&&j>=1)?1:0;bs=[2.4,2,1.7,1.3][j]}
  else{rev={6:7,11:6,16:5}[i]||0;dark=([9,14,19].includes(i)&&g!=='boss')?1:0;las=i<1?0:i<5?9:i<10?7.5:i<15?6:4.8;lasN=i>=12?2:1;ph=g==='boss'?1:0;bs=[2.3,1.9,1.6,1.3][j]}
  const sp=r2(vol?lp(1.15,1.6):lp(1.25,1.7)),sd=r2(vol?lp(.95,.55):lp(.9,.5)),ew=r2(vol?lp(1,1.5):lp(1.1,1.6));
  const w=vol?{bg0:`hsl(${6+(i%5)*5},75%,18%)`,bg1:`hsl(${3+(i%5)*3},85%,4%)`,ring:'rgba(255,150,70,.34)'}
             :{bg0:`hsl(${205+(i%4)*6},42%,17%)`,bg1:`hsl(${215+(i%3)*4},55%,4%)`,ring:'rgba(130,200,255,.32)'};
  LEVELS.push({n:wd*20+i+1,g,v,sp,sd,ew,wt,rev,dark,bs,w,wd,lava,las,lasN,fan,ph,
   tags:(rev?'🔄':'')+(dark?'🌑':'')+(lava?'🔥':'')+(las?'🔆':'')+(sp>=1.5?'⚡':'')});
 }
})();

// إزالة العتمة من كل المراحل
LEVELS.forEach(c=>{c.dark=0;c.tags=(c.tags||'').replace('🌑','')});

// ═══ 2) إنشاء الأعداء الجدد بدل القديمة ═══
const _sp=spawn;spawn=function(){_sp();worldSpawn()};
function worldSpawn(){
 if(!cfg||!cfg.wd)return;const e=E[E.length-1];if(!e)return;const vol=cfg.wd===1,n=(cfg.n-1)%20;
 if(e.kind==='mine'||e.kind==='big'){
  E.pop();const hv=e.kind==='big',k=vol?(hv?'rock':'spark'):(hv?'robot':'bolt');
  const o={k,ri:e.ri,rad:e.rad,a:e.a,w:e.w,warm:hv?1.5:1.2,life:hv?12:9,age:0,hit:0,seed:Math.random()*9,dead:0,sh:0};
  if(k==='spark'){o.r=.042;o.hp=1}
  else if(k==='rock'){o.r=.07;o.hp=3+(n>=10?1:0)}
  else if(k==='bolt'){o.r=.04;o.hp=1;o.vr=(Math.random()<.5?-1:1)*(.07+Math.random()*.05)}
  else{o.r=.07;o.hp=4+(n>=10?1:0)+(n>=16?1:0)}
  o.hp0=o.hp;NE.push(o)
 }else if(e.kind==='comet'){
  if(vol){E.pop();HZ.push({ty:'gey',ri:e.ri,a:e.a,hw:.13,w:0,warm:1.4,life:2.8})}
  else e.sk=Math.random()<.5?'fc':'saw'
 }
}

// ═══ 3) التحديث ═══
const _rs3=reset;reset=function(){_rs3();NE=[];FXL=[];HZ=[];lavaT=cfg&&cfg.lava?cfg.lava*.45:0;lasT=cfg&&cfg.las?cfg.las*.4:0;waveT=0;bossCnt=0;lastPh=0;WRL.ring=(cfg&&cfg.w.ring)||null};
const _u3=update;update=function(dt){_u3(dt);if(st!=='play'||!cfg||!cfg.wd)return;wUpdate(dt)};
function neKill(e,ex,ey){
 e.dead=1;kills++;A.pop();const big=e.k==='rock'||e.k==='robot';
 score+=e.k==='robot'?40:e.k==='rock'?25:8;
 if((e.k==='bolt'&&FIB.ok)||(e.k==='robot'&&FIG.ok)||(e.k==='spark'&&VF.ok)||(e.k==='rock'&&VR.ok)||(e.k==='rock2'&&VS.ok))FXL.push({x:ex,y:ey,t0:performance.now(),k:e.k,r:e.r,sd:e.seed});else EX.push({x:ex,y:ey,t:0,d:big?.6:.45,s:big?1.3:.9});
 burst(ex,ey,e.k==='bolt'||e.k==='robot'?'#5bd8ff':'#ff8a2a',big?26:14);
 if(e.k==='spark')HZ.push({ty:'fire',ri:e.ri,a:e.a,hw:.17,w:0,warm:.5,life:3.4});
 if(e.k==='rock')for(const sg of[-1,1])NE.push({k:'rock2',ri:e.ri,rad:e.rad,a:e.a+sg*.12,w:sg*(.55+Math.random()*.3)*cfg.ew,warm:.35,life:8,age:0,hit:0,seed:Math.random()*9,r:.045,hp:1,hp0:1,dead:0,sh:0})
}
function wUpdate(dt){
 const d=dt*(slowT>0?.55:1),[px,py]=pos(P.a,P.rr);
 // نهر الحمم (البركان)
 if(cfg.lava){lavaT+=d;if(lavaT>=cfg.lava){lavaT=0;HZ.push({ty:'lava',ri:Math.random()*3|0,a:0,hw:4,w:0,warm:1.6,life:4.8});say('🔥')}}
 // أشعة الليزر (المصنع)
 if(cfg.las){lasT+=d;if(lasT>=cfg.las){lasT=0;const rs=[0,1,2].sort(()=>Math.random()-.5);
  for(let k=0;k<cfg.lasN;k++)HZ.push({ty:'las',ri:rs[k],a:Math.random()*TAU,hw:.3,w:(Math.random()<.5?-1:1)*(.8+Math.random()*.5),warm:1.3,life:4.9});say('🔆')}}
 // موجة نار الزعيم (البركان)
 if(cfg.wd===1&&cfg.g==='boss'&&bossT>0&&bossLive>2){waveT+=d;if(waveT>=6.5){waveT=0;HZ.push({ty:'wave',ri:Math.random()*3|0,a:P.a+dirP*(1.8+Math.random()),hw:.55,w:dirP*.7,warm:1.2,life:3.8})}}
 // مراحل زعيم المصنع
 if(cfg.ph&&bossT>0){const f=bossLive/cfg.v,ph=f<.34?0:f<.67?1:2;if(ph!==lastPh){lastPh=ph;if(ph>0){say('⚙ '+(ph+1)+'/3');shake=8;A.pw()}}}
 // الأخطار
 for(const h of HZ){h.a+=h.w*d;h.life-=d;if(h.warm>0){h.warm-=d;continue}
  if(Math.abs(P.rr-RING[h.ri])<.062&&adiff(P.a,h.a)<h.hw+.03){hurt(px,py,{});if(st!=='play')return}}
 HZ=HZ.filter(h=>h.life>0);
 // الأعداء
 for(const e of NE.slice()){
  e.age+=d;e.life-=dt;if(e.hit>0)e.hit-=dt;e.a+=e.w*d;
  if(e.k==='bolt'){e.rad+=e.vr*d;if(e.rad>RING[2]){e.rad=RING[2];e.vr=-Math.abs(e.vr)}else if(e.rad<RING[0]){e.rad=RING[0];e.vr=Math.abs(e.vr)}}
  if(e.warm>0){e.warm-=dt;continue}
  const[ex,ey]=pos(e.a,e.rad);e.sh=e.k==='robot'&&(e.age%2.3)<1.3?1:0;
  for(const b of B)if(b.l>0&&adiff(b.a,e.a)<(e.r+.02)/e.rad&&Math.abs(b.r-e.rad)<e.r+.025){
   b.l=0;
   if(e.sh){burst(...pos(b.a,b.r),'#8fd8ff',4);A.beep(1200,.04,'square',.03,-300);continue}
   e.hp--;e.hit=.12;burst(...pos(b.a,b.r),'#fff',3);
   if(e.hp<=0){neKill(e,ex,ey);break}}
  if(e.dead)continue;
  if(Math.hypot(ex-px,ey-py)<(.024+e.r)*U){hurt(px,py,e);if(st!=='play')return}
 }
 NE=NE.filter(e=>e.life>0&&!e.dead);
 ui()
}

// ═══ 4) الزعماء ═══
function bossFire(){
 const[tx,ty]=pos(P.a+PSP*.55,P.rr),L2=Math.hypot(tx-BX,ty-BY)||1,v=.62*U,vx=(tx-BX)/L2*v,vy=(ty-BY)/L2*v;
 BP.push({x:BX,y:BY,vx,vy});
 let fan=0;if(cfg&&cfg.wd===1&&cfg.fan)fan=bossCnt%3===2;else if(cfg&&cfg.wd===2&&cfg.ph)fan=lastPh>=1;
 volFan=!!fan;bossCnt++;
 if(fan)for(const sg of[-.4,.4]){const c=Math.cos(sg),s2=Math.sin(sg);BP.push({x:BX,y:BY,vx:vx*c-vy*s2,vy:vx*s2+vy*c})}
}
const bossRate=()=>cfg&&cfg.wd===2&&cfg.ph&&lastPh===2?.7:1;
const BTI={};
function bossImg(){
 const wd=cfg?(cfg.wd|0):0;if(!wd)return BS_IMG;if(BTI[wd])return BTI[wd];
 try{
  const c=document.createElement('canvas');c.width=BS_IMG.width;c.height=BS_IMG.height;const x=c.getContext('2d');x.drawImage(BS_IMG,0,0);
  const im=x.getImageData(0,0,c.width,c.height),d=im.data,delta=wd===1?-12:170;
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;const r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),C=mx-mn;if(C<.1)continue;
   const l=(mx+mn)/2;let h=mx===r?((gg-b)/C+6)%6:mx===gg?(b-r)/C+2:(r-gg)/C+4;h=(h*60+delta+720)%360/60;
   const X=C*(1-Math.abs(h%2-1)),m=l-C/2;let R=0,G=0,B2=0;
   if(h<1){R=C;G=X}else if(h<2){R=X;G=C}else if(h<3){G=C;B2=X}else if(h<4){G=X;B2=C}else if(h<5){R=X;B2=C}else{R=C;B2=X}
   d[i]=(R+m)*255;d[i+1]=(G+m)*255;d[i+2]=(B2+m)*255}
  x.putImageData(im,0,0);return BTI[wd]=c
 }catch(e){return BS_IMG}
}

// ═══ 5) الرسم ═══
const EMB=Array.from({length:40},()=>({x:Math.random(),y:Math.random(),s:Math.random()*2.2+.8,v:.03+Math.random()*.06,p:Math.random()*6}));
function gearPath(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='rgba(120,200,255,.1)';g.lineWidth=3;g.beginPath();for(let k=0;k<24;k++){const q=(k%4<2)?r*1.12:r*.9,th=k/24*TAU;g.lineTo(Math.cos(th)*q,Math.sin(th)*q)}g.closePath();g.stroke();g.beginPath();g.arc(0,0,r*.4,0,TAU);g.stroke();g.restore()}
function drawBG(s){
 if(!cfg||!cfg.wd)return;
 if(cfg.wd===1){
  const gr=g.createLinearGradient(0,H,0,H*.55);gr.addColorStop(0,'rgba(255,70,0,.28)');gr.addColorStop(1,'rgba(255,70,0,0)');g.fillStyle=gr;g.fillRect(0,H*.55,W,H*.45);
  g.fillStyle='#ffb347';for(const q of EMB){const y=((q.y-s*q.v)%1+1)%1;g.globalAlpha=.25+.5*Math.abs(Math.sin(s*2+q.p));g.fillRect((q.x+Math.sin(s*.7+q.p)*.02)*W,y*H,q.s,q.s)}g.globalAlpha=1
 }else{
  g.strokeStyle='rgba(120,200,255,.06)';g.lineWidth=1;const o=(s*14)%46;g.beginPath();for(let x=0;x<W;x+=46){g.moveTo(x,0);g.lineTo(x,H)}for(let y=-46+o;y<H;y+=46){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
  gearPath(.1*W,.12*H,.16*U,s*.25);gearPath(.92*W,.9*H,.22*U,-s*.2);gearPath(.9*W,.1*H,.1*U,s*.4)
 }
}
const nnum=(tx,x,y,sz)=>{g.save();g.font='900 '+sz+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=sz*.28;g.strokeStyle='#12062e';g.strokeText(tx,x,y);g.fillStyle='#fff';g.fillText(tx,x,y);g.restore()};
function drawHz(h,s){
 const R=RING[h.ri]*U,full=h.hw>3,a0=full?0:h.a-h.hw,a1=full?TAU:h.a+h.hw,las=h.ty==='las',
  c1=las?'255,30,90':'255,80,0',c2=las?'255,100,150':'255,170,40',core=las?'#ffffff':'#fff1b8';
 g.save();g.lineCap='butt';
 if(h.warm>0){
  g.globalAlpha=.07;g.strokeStyle='rgb('+c2+')';g.lineWidth=.1*U;g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();
  g.globalAlpha=.35+.35*Math.sin(s*24);g.lineWidth=3;g.setLineDash([10,9]);g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();g.setLineDash([])
 }else if(las&&FIS.ok){ // المنشار الدوّار يتحرك على الحلقة بدل شريط الليزر
  const f=Math.min(1,h.life*2),an=h.a,sx=cx+Math.cos(an)*R,sy=cy+Math.sin(an)*R,dir=h.w>=0?1:-1,
   rad=Math.min(.068*U,Math.max(.045*U,(h.hw+.03)*R));
  g.globalAlpha=f*.4;g.strokeStyle='rgb(255,130,60)';g.lineWidth=.014*U;g.lineCap='round';g.beginPath();
  if(dir>0)g.arc(cx,cy,R,an-.5,an);else g.arc(cx,cy,R,an,an+.5);g.stroke();
  g.globalAlpha=f;spr2(FIS.im,FS.idle,Math.floor(s*22),sx,sy,0,rad*2/FS.bw)
 }else if(!(h.ty==='gey'&&VS.ok)){
  const f=Math.min(1,h.life*2);g.globalCompositeOperation='lighter';
  g.globalAlpha=f*.28;g.strokeStyle='rgb('+c1+')';g.lineWidth=.1*U;g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();
  g.globalAlpha=f*.65;g.strokeStyle='rgb('+c2+')';g.lineWidth=.055*U;g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();
  g.globalAlpha=f*.95;g.strokeStyle=core;g.lineWidth=.016*U;g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();
  if(!las){ // ألسنة اللهب
   const n=full?28:Math.max(3,Math.round(h.hw*2/.12)),k2=h.ty==='gey'?2.2:1;g.fillStyle='rgba(255,200,60,.8)';g.globalAlpha=f;
   for(let k=0;k<n;k++){const an=a0+(k+.5)/n*(a1-a0),cs=Math.cos(an),sn=Math.sin(an),fh=(.025+.02*(.5+.5*Math.sin(s*14+k*1.7)))*U*k2,bw=.016*U,
    bx=cx+cs*R,by=cy+sn*R;g.beginPath();g.moveTo(bx-sn*bw,by+cs*bw);g.lineTo(bx+sn*bw,by-cs*bw);g.lineTo(bx+cs*fh,by+sn*fh);g.closePath();g.fill()}
  }else{ // مثبّتات الليزر
   g.globalAlpha=f;g.fillStyle=core;for(const an of[a0,a1]){g.beginPath();g.arc(cx+Math.cos(an)*R,cy+Math.sin(an)*R,.018*U,0,TAU);g.fill()}
  }
 }
 if(h.ty==='gey'&&VS.ok){ // ينبوع الحمم: تحضير (4 إطارات) ثم ثوران (5 إطارات)
  const act=h.warm<=0,q=act?Math.min(.999,1-h.life/1.4):0,p=act?0:Math.min(.999,1-h.warm/1.4),
   L=VGY[Math.abs(h.ri+Math.floor(h.a*10))%2],i=act?4+Math.floor(q*5):Math.floor(p*4),
   bx=cx+Math.cos(h.a)*R,by=cy+Math.sin(h.a)*R,sc=Math.max(2*h.hw*R*1.25,.12*U)/GYW;
  g.globalCompositeOperation='source-over';g.globalAlpha=1;g.shadowBlur=0;
  if(act){g.globalCompositeOperation='lighter';g.globalAlpha=.16*(1-q);g.strokeStyle='rgb(255,140,40)';g.lineWidth=.07*U;g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();g.globalCompositeOperation='source-over';g.globalAlpha=1}
  spr2(VS.im,L,i,bx,by,h.a+Math.PI/2,sc)
 }
 g.restore()
}
function drawNE(e,s){
 const[x,y]=pos(e.a,e.rad),r=e.r*U,fl=e.hit>0;
 g.save();g.translate(x,y);if(e.warm>0)g.globalAlpha=.25+.25*Math.sin(s*28);
 if(e.k==='spark'&&VF.ok){ // كرة نار: اللهب يتبع خلفها عكس اتجاه الحركة
  const dr=e.w<0?-1:1,ta=Math.atan2(-dr*Math.cos(e.a),dr*Math.sin(e.a))+Math.PI/2;
  g.rotate(ta);if(fl){g.shadowColor='#fff';g.shadowBlur=18}
  spr2(VF.im,VFX.ball,Math.floor(s*12+e.seed*5),0,0,0,e.r*U*2.7/VFX.bw)
 }else if(e.k==='rock'&&VR.ok){ // صخرة بركانية: سليمة ثم متشققة عند نصف الصحة
  const cr=e.hp<=Math.ceil((e.hp0||e.hp)/2);
  if(fl){g.shadowColor='#fff';g.shadowBlur=18}
  spr2(VR.im,cr?VRX.crack:VRX.idle,Math.floor(s*(cr?7:4)+e.seed*5),0,0,0,e.r*U*2.5/VRX.bw)
 }else if(e.k==='rock2'&&VS.ok){ // شظية صخرية
  if(fl){g.shadowColor='#fff';g.shadowBlur=14}
  spr2(VS.im,VSM[e.seed>4.5?0:1],Math.floor(s*8+e.seed*5)%3,0,0,0,e.r*U*2.3/80)
 }else if(e.k==='bolt'&&FIB.ok){ // Robo-Bit: الدرون الصغير
  if(fl){g.shadowColor='#fff';g.shadowBlur=16}
  spr2(FIB.im,FB.idle,Math.floor(s*12+e.seed*5),0,0,0,e.r*U*3/FB.bw)
 }else if(e.k==='robot'&&FIG.ok){ // الروبوت الحارس: درع أزرق في طور الحماية
  const sh=e.sh&&e.warm<=0;
  if(fl&&!sh){g.shadowColor='#ff9f3d';g.shadowBlur=18}
  spr2(FIG.im,sh?FG.shield:fl?FG.hit:FG.idle,Math.floor(s*(sh?10:8)+e.seed*5),0,0,0,e.r*U*2.9/FG.bw)
 }else if(e.k==='spark'){
  g.rotate(s*3+e.seed);g.shadowColor='#ff6a00';g.shadowBlur=20;g.fillStyle=fl?'#fff':'#ff7a1a';g.beginPath();
  for(let k=0;k<12;k++){const q=k%2?r*.55:r*1.2,a=k/12*TAU;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();g.shadowBlur=0;
  g.fillStyle='#ffe08a';g.beginPath();g.arc(0,0,r*.42,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,r*.2,0,TAU);g.fill()
 }else if(e.k==='rock'||e.k==='rock2'){
  const rr=r*1.12;g.rotate(e.seed+s*.4);g.shadowColor='#ff5a1a';g.shadowBlur=16;g.fillStyle=fl?'#fff':'#3a140c';g.strokeStyle='#ff7a1a';g.lineWidth=2.5;g.lineJoin='round';g.beginPath();
  for(let k=0;k<9;k++){const q=rr*(.82+.22*Math.sin(k*2.7+e.seed*3)),a=k/9*TAU;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();g.stroke();g.shadowBlur=0;
  g.strokeStyle='#ffb347';g.lineWidth=2;g.beginPath();g.moveTo(-rr*.5,-rr*.2);g.lineTo(-rr*.1,rr*.05);g.lineTo(rr*.2,-rr*.3);g.moveTo(-rr*.1,rr*.05);g.lineTo(rr*.1,rr*.5);g.stroke()
 }else if(e.k==='bolt'){
  g.rotate(s*5+e.seed);g.shadowColor='#2ef2d0';g.shadowBlur=16;g.fillStyle=fl?'#fff':'#26364f';g.strokeStyle='#2ef2d0';g.lineWidth=2.5;g.lineJoin='round';g.beginPath();
  for(let k=0;k<6;k++){const a=k/6*TAU;g.lineTo(Math.cos(a)*r*1.15,Math.sin(a)*r*1.15)}g.closePath();g.fill();g.stroke();g.shadowBlur=0;
  g.fillStyle='#0a0720';g.beginPath();g.arc(0,0,r*.5,0,TAU);g.fill();g.strokeStyle='#8fd8ff';g.lineWidth=2;g.beginPath();g.moveTo(-r*.35,0);g.lineTo(r*.35,0);g.moveTo(0,-r*.35);g.lineTo(0,r*.35);g.stroke()
 }else if(e.k==='robot'){
  const sh=e.sh&&e.warm<=0;g.shadowColor=sh?'#5bb8ff':'#ff9f3d';g.shadowBlur=18;g.fillStyle=fl?'#fff':'#252c4a';g.strokeStyle=sh?'#5bb8ff':'#ffb347';g.lineWidth=3;g.lineJoin='round';
  g.beginPath();g.rect(-r*.9,-r*.8,r*1.8,r*1.6);g.fill();g.stroke();g.shadowBlur=0;
  g.fillStyle='#2ef2d0';g.fillRect(-r*.6,-r*.4,r*1.2,r*.35);
  g.strokeStyle='#8fd8ff';g.lineWidth=2;g.beginPath();g.moveTo(0,-r*.8);g.lineTo(0,-r*1.15);g.stroke();g.fillStyle='#ff3d81';g.beginPath();g.arc(0,-r*1.2,r*.1,0,TAU);g.fill();
  if(sh){g.fillStyle='rgba(91,184,255,.18)';g.strokeStyle='rgba(140,210,255,.9)';g.lineWidth=3;g.beginPath();g.arc(0,0,r*1.5*(1+.04*Math.sin(s*12)),0,TAU);g.fill();g.stroke()}
  else{g.fillStyle='#ff9f3d';g.fillRect(-r*.5,r*.35,r*.25,r*.2);g.fillRect(-r*.12,r*.35,r*.25,r*.2);g.fillRect(r*.25,r*.35,r*.25,r*.2)}
 }
 g.restore();
 if((e.k==='rock'||e.k==='robot')&&e.warm<=0)nnum(e.hp,x,y+r*.55,.05*U)
}
function drawSaw(e,s){
 const r=e.r*U*1.25,ang=Math.atan2(e.dy,e.dx);
 g.save();g.strokeStyle='rgba(255,180,70,.5)';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(-Math.cos(ang)*r*5,-Math.sin(ang)*r*5);g.stroke();g.restore();
 g.save();g.rotate(s*9);g.shadowColor='#2ef2d0';g.shadowBlur=18;g.fillStyle='#b8c6dc';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();
 for(let k=0;k<24;k++){const q=(k%4<2)?r*1.12:r*.86,a=k/24*TAU;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();g.stroke();g.shadowBlur=0;
 g.fillStyle='#0a0720';g.beginPath();g.arc(0,0,r*.35,0,TAU);g.fill();g.strokeStyle='#2ef2d0';g.lineWidth=2.5;g.beginPath();g.arc(0,0,r*.5,0,TAU);g.stroke();g.restore()
}
function drawFC(e,s){
 if(!FCM.ok||!FCM.im.naturalWidth){drawSaw(e,s);return}   // الصورة غير جاهزة/غير موجودة: يبقى المنشار
 const fw=FCM.im.naturalWidth/FC_COLS,fh=FCM.im.naturalHeight/FC_ROWS,n=FC_COLS*FC_ROWS,i=Math.floor(s*14)%n,dw=FC_SIZE*U,dh=dw*fh/fw;
 g.save();g.rotate(Math.atan2(e.dy,e.dx)+Math.PI);g.drawImage(FCM.im,(i%FC_COLS)*fw,((i/FC_COLS)|0)*fh,fw,fh,-dw*FC_AX,-dh/2,dw,dh);g.restore()
}
function drawX(s){
 if(st!=='play'&&st!=='dying')return;
 for(const h of HZ)drawHz(h,s);
 for(const e of NE)drawNE(e,s);
 const now=performance.now();
 FXL=FXL.filter(f=>{
  if(f.k==='spark'||f.k==='rock'||f.k==='rock2'){const dt=(now-f.t0)/1000;
   if(f.k==='spark'){const i=Math.floor(dt*18);if(i>=VFX.boom.length)return false;spr2(VF.im,VFX.boom,i,f.x,f.y,0,f.r*U*5.2/VFX.ew);return true}
   if(f.k==='rock'){const i=Math.floor(dt*13);if(i>=VRX.boom.length)return false;spr2(VR.im,VRX.boom,i,f.x,f.y,0,f.r*U*5/VRX.bw);return true}
   const i=Math.floor(dt*16),Lr=VSM[f.sd>4.5?0:1].slice(3);if(i>=Lr.length)return false;spr2(VS.im,Lr,i,f.x,f.y,0,f.r*U*2.6/80);return true}
  const L=f.k==='robot'?FG.boom:FB.boom,i=Math.floor((now-f.t0)/1000*(f.k==='robot'?12:14));
  if(i>=L.length)return false;
  spr2(f.k==='robot'?FIG.im:FIB.im,L,i,f.x,f.y,0,f.r*U*(f.k==='robot'?3.3:3.4)/(f.k==='robot'?FG.bw:FB.bw));return true})
}
// زعيم المصنع: الميكا العملاق
function bossVol(k,s,x,y,fac){ // زعيم البركان: ثبات ← كرة نار / ليزر (للرشقة المروحية) ← انهيار وانفجار
 const[sx]=pos(P.a,P.rr),fl=sx<x,sc=.38*U/VBS.bw*fac;
 let L=VBS.idle,i=Math.floor(s*8);
 if(bossDie>0){L=VBS.die;i=Math.min(L.length-1,Math.floor((1-bossDie)*L.length));g.globalAlpha=1}
 else if(k==='atk'){const p=Math.max(0,Math.min(.999,1-bossAtk/.4));L=volFan?VBS.laser:VBS.atk;i=Math.floor(p*L.length)}
 spr2(VB.im,L,i,x,y,0,sc,fl);
 if(k==='hit'&&bossDie<=0){g.globalCompositeOperation='lighter';g.globalAlpha=.4;spr2(VB.im,VBS.idle,Math.floor(s*8),x,y,0,sc,fl);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 return true
}
function bossSpr(k,i,s,x,y,fac){
 if(cfg&&cfg.wd===1&&VB.ok)return bossVol(k,s,x,y,fac);
 if(!cfg||cfg.wd!==2||!FIM.ok)return false;
 const L=k==='hit'?MK.hit:k==='atk'?MK.atk:MK.idle;
 spr2(FIM.im,L,Math.floor(s*(k==='idle'?8:14)),x,y,0,.38*U/MK.bw*fac,false);return true
}

// ═══ 6) شاشة المراحل: تبويب للعوالم ═══
function renderLevels(){
 const b=$('lgrid'),tb=$('wtabs'),u=unlocked();b.innerHTML='';tb.innerHTML='';
 for(let w=0;w<3;w++){
  const ok=u>w*20,x=document.createElement('button');x.className='s wt'+(w===curW?' on':'')+(ok?'':' lock');x.disabled=!ok;
  x.textContent=(ok?WI[w]:'🔒')+' '+T('w_'+w);x.onclick=()=>{curW=w;renderLevels()};tb.appendChild(x)
 }
 LEVELS.slice(curW*20,curW*20+20).forEach(c=>{
  const x=document.createElement('button'),ok=c.n<=u,loc=(c.n-1)%20+1;x.className='s lv'+(ok?'':' lock');x.disabled=!ok;
  x.innerHTML=ok?`<b>${loc}</b><small>${GI[c.g]}${c.tags}</small>`:`<b>🔒</b><small>${loc}</small>`;x.onclick=()=>{LV=c.n;start()};b.appendChild(x)
 });
 const en=document.createElement('button');en.className='s lv endless';en.innerHTML=`<b>∞</b><small>${T('endless')}</small>`;en.onclick=()=>{LV=0;start()};b.appendChild(en)
}
$('play').onclick=()=>{curW=Math.min(2,Math.floor((unlocked()-1)/20));renderLevels();show('levels')};
function introSay(){
 const wd=cfg.wd|0,loc=(cfg.n-1)%20+1,lv=(wd?WI[wd]+' ':'')+T('level')+' '+loc,go=()=>{if(st==='play')say(goalDesc(cfg))};
 if(wd&&loc===1){say(WI[wd]+' '+T('w_'+wd));setTimeout(()=>{if(st==='play')say(lv)},1600);setTimeout(go,3200)}
 else{say(lv);setTimeout(go,1500)}
}

// كرات نار الزعيم في عالم البركان
const _dv=draw;draw=function(s){_dv(s);
 if(st==='play'&&cfg&&cfg.wd===1&&bossT>0&&VF.ok&&BP.length){g.setTransform(dpr,0,0,dpr,0,0);
  for(const q of BP)spr2(VF.im,VFX.ball,Math.floor(s*14),q.x,q.y,Math.atan2(q.vy,q.vx)-Math.PI/2,.1*U/VFX.bw)}};
