const A={ctx:null,on:true,mus:null,
init(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(C)this.ctx=new C()}if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
beep(f,d=.12,type='sine',v=.12,sl=0){if(!this.on||!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)},
shoot(){this.beep(900,.05,'square',.02,-500)},pop(){this.beep(260,.12,'triangle',.12,-120)},tap(){this.beep(380,.07,'triangle',.1,200)},gem(n=0){this.beep(660+Math.min(n,8)*70,.14,'sine',.13,300)},hit(){this.beep(140,.35,'sawtooth',.18,-90)},pw(){this.beep(520,.25,'square',.08,500)},over(){this.beep(300,.7,'sawtooth',.15,-250)},
music(){if(this.mus)return;const n=[220,262,330,392,330,262,247,294,370,440,370,294];let i=0;this.mus=setInterval(()=>{if(this.on&&this.ctx&&!this.hold)this.beep(n[i++%n.length],.28,'triangle',.045)},300)},
toggle(){this.on=!this.on;return this.on}};
