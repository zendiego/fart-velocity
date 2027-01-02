/* The sound of the game: music, orchestra, machines and panels. Everything is made here out of notes; the only recordings are single notes of a real
   orchestra (web/orchestra.js). How it is built: CLAUDE.md, "The sound". The game goes on without this file, with its old beeps. */
(()=>{'use strict';
const TAU=Math.PI*2,R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,mh=m=>440*Math.pow(2,(m-69)/12),sm=(a,b,x)=>{x=cl((x-a)/(b-a||1e-9),0,1);return x*x*(3-2*x);},pick=a=>a[R()*a.length|0],
  hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
/* ---------- scales and chords ----------
   Notes are steps of the scale of the theme (0 = its root, 7 = an octave up). A chord is the step it stands on, with 7, 9 or s (fourth in place of the third) behind it */
const MODES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],lyd:[0,2,4,6,7,9,11],phr:[0,1,3,5,7,8,10],mix:[0,2,4,5,7,9,10],hmi:[0,2,3,5,7,8,11],loc:[0,1,3,5,6,8,10]};
const dg=(M,d)=>M[((d%7)+7)%7]+12*Math.floor(d/7);
function chord(M,c){const d=+c[0],x=c.slice(1),q=[d,d+(x.includes('s')?3:2),d+4];if(x.includes('7'))q.push(d+6);if(x.includes('9'))q.push(d+8);return q.map(k=>dg(M,k));}
/* the melody that goes through the whole game, 8 bars, and the chords under it in every scale */
const LM='0/6 2/2 4/8|7/6 6/2 4/8|3/6 4/2 5/4 4/4|1/16|0/6 2/2 4/8|7/6 8/2 9/8|8/6 7/2 6/4 4/4|7/16',
  LMC={min:'0 57 3 4 0 5 6 0',dor:'0 07 3 4 0 37 6 0',lyd:'0 57 1 4 0 5 4 0',mix:'0 57 3 6 0 5 6 0',phr:'0 57 3 6 0 5 6 0',maj:'0 57 3 4 0 5 4 0',hmi:'0 57 3 4 0 5 4 0',loc:'0 1 3 4 0 5 1 0'};
/* bl: how long a bar is; what is missing at its end is silence */
const mel=(s,bl)=>{const o=[];let p=0;s.split('|').forEach((b,i)=>{if(bl)p=Math.max(p,i*bl);for(const q of b.trim().split(/\s+/)){if(!q)continue;const [a,l]=q.split('/');if(a!=='.')o.push([p,+a,+l]);p+=+l;}});return{n:o,len:p};};

/* ---------- the desk ---------- */
let C=null,N=null,T=null,INS={},live=0,MAXV=56,ready=false,offl=false;
const LV={mus:1,fx:1};
function curve(k){const a=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;a[i]=Math.tanh(x*k)/Math.tanh(k);}return a;}
function build(ctx){C=ctx;const g=(v,to)=>{const q=C.createGain();q.gain.value=v;if(to)q.connect(to);return q;};
  const lim=C.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=5;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.16;
  /* the last thing before the loudspeaker: up to .8 nothing changes, above that it gives way softly, so that music, machines and the radio together (RD.out comes in here) never break up */
  const pre=g(.5),end=C.createWaveShaper(),cv9=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i/2048-1)*2,a=Math.abs(x);cv9[i]=a<=.8?x:Math.sign(x)*(.8+.19*Math.tanh((a-.8)/.19));}end.curve=cv9;pre.connect(end);end.connect(C.destination);lim.connect(pre);
  const out=g(1,lim),mus=g(.44,out),air=C.createBiquadFilter();air.type='highshelf';air.frequency.value=3600;air.gain.value=7;air.connect(mus);const duck=g(1,air),muf=C.createBiquadFilter();muf.type='lowpass';muf.frequency.value=19000;muf.Q.value=.3;muf.connect(duck);
  const fx=g(1,out),ui=g(.72,fx);
  /* a hall: made of noise that gets darker as it dies away */
  const rate=C.sampleRate,len=rate*(MAXV<50?1.5:2.3)|0,ir=C.createBuffer(2,len,rate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);let l=0;for(let i=0;i<len;i++){const t=i/rate,k=cl(.62-.24*t,.1,.62);l+=(R()*2-1-l)*k;a[i]=l*Math.pow(10,-3*t/2.2)*Math.min(1,t/.012);}}
  const rev=C.createConvolver();rev.buffer=ir;const rin=g(1),rhp=C.createBiquadFilter();rhp.type='highpass';rhp.frequency.value=180;rin.connect(rhp);rhp.connect(rev);const rout=g(.9,muf);rev.connect(rout);
  /* and an echo from side to side */
  const dly=C.createDelay(1.5),dl2=C.createDelay(1.5),fb=g(.42),pl=C.createStereoPanner?C.createStereoPanner():g(1),pr=C.createStereoPanner?C.createStereoPanner():g(1),din=g(1),dlp=C.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=3800;if(pl.pan){pl.pan.value=-.7;pr.pan.value=.7;}
  din.connect(dly);dly.connect(pl);dly.connect(dl2);dl2.connect(pr);dl2.connect(dlp);dlp.connect(fb);fb.connect(dly);const dout=g(.5,muf);pl.connect(dout);pr.connect(dout);dly.delayTime.value=dl2.delayTime.value=.3;
  const fr=g(.5,rin);/* hall for the machines */
  N={lim,end:pre,out,mus,duck,muf,fx,ui,rin,din,dly,dl2,fr,g};}
/* a filter that is moved all the time works its sums out anew for every single sample; 340 times a second is enough, and saves a phone most of the work */
const lazy=f=>{for(const p of [f.frequency,f.Q,f.gain,f.detune])try{p.automationRate='k-rate';}catch(e){}return f;};
const pan=(v,to)=>{if(!C.createStereoPanner)return to;const p=C.createStereoPanner();p.pan.value=v;p.connect(to);return p;};

/* ---------- instruments ----------
   The orchestra is decoded from web/orchestra.js; the electronic ones are played once into memory (render), so that a phone only has to play back samples.
   INS[name] = [{b buffer, m its note, off where it begins, ls, le the loop}] */
function addIns(n,b,m,off,ls,le,g){(INS[n]||(INS[n]=[])).push({b,m,off:off||0,ls:ls||0,le:le||0,g:g||1});INS[n].sort((a,c)=>a.m-c.m);}
async function orchestra(ctx){const X=window.ORCH,B=window.ORCHB;if(!X||!B)return;const s=atob(B),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);window.ORCHB=null;
  for(const k in X){const [o,l,m,ls,le,pk]=X[k];try{const b=await new Promise((y,n)=>{const p=ctx.decodeAudioData(a.slice(o,o+l).buffer,y,n);if(p&&p.catch)p.catch(n);});
    /* browsers differ in what silence they leave in front: look where the sound begins */const d=b.getChannelData(0);let i=0;const th=k.startsWith('sw')?0:.012;while(i<d.length&&Math.abs(d[i])<th)i++;const on=Math.max(0,i/b.sampleRate-.003),sh=ls?.02:0;if(ls){/* the decoder moves the sound a little: blend the last piece of the loop once more, so that it meets exactly */const q=b.sampleRate,X=q*.1|0,A=Math.round((ls+sh)*q),E=A+Math.round((le-ls)*q);for(let j=0;j<X&&E-X+j<d.length;j++){const u=j/X;d[E-X+j]=d[E-X+j]*(1-u)+d[A-X+j]*u;}}
    addIns(k.replace(/\d+$/,''),b,m||60,on,ls?Math.round((ls+sh)*b.sampleRate)/b.sampleRate:0,ls?(Math.round((ls+sh)*b.sampleRate)+Math.round((le-ls)*b.sampleRate))/b.sampleRate:0,pk);}catch(e){}}}
/* one tape for many short sounds: each is built by fn(ctx,to,f,t) on a piece of its own, then cut off */
const sat=(d,k)=>{for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*k)/Math.tanh(k);},crush=(d,h,q)=>{let v=0;for(let i=0;i<d.length;i++){if(i%h===0)v=Math.round(d[i]*q)/q;d[i]=v;}};
async function render(L){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,tot=L.reduce((a,q)=>a+q.d+.05,0);let c;try{c=new O(1,Math.ceil(tot*32000),32000);}catch(e){c=new O(1,Math.ceil(tot*44100),44100);}
  let t=0;for(const q of L){q.t=t;const g=c.createGain();g.gain.setValueAtTime(0,0);g.gain.setValueAtTime(1,t);g.gain.setValueAtTime(0,t+q.d);g.connect(c.destination);q.f(c,g,mh(q.m),t,q.d);t+=q.d+.05;}
  const b=await c.startRendering(),sr=b.sampleRate,all=b.getChannelData(0);
  for(const q of L){const i=Math.round(q.t*sr),n=Math.round(q.d*sr),o=C.createBuffer(1,n,sr),d=o.getChannelData(0);d.set(all.subarray(i,i+n));if(q.px)q.px(d,sr);let pk=0,e=0;for(let j=0;j<n;j++){pk=Math.max(pk,Math.abs(d[j]));e+=d[j]*d[j];}
    let ls=0,le=0;if(q.lp){/* ends like it began: blend */const X=Math.round(.7*sr),a=Math.round(.9*sr);for(let j=0;j<X;j++){const u=j/X;d[n-X+j]=d[n-X+j]*Math.cos(u*1.5708)+d[a-X+j]*Math.sin(u*1.5708);}ls=a/sr;le=n/sr;}else for(let j=0,f=Math.min(n,sr*.02|0);j<f;j++)d[n-1-j]*=j/f;
    const k=q.lp?.16/Math.sqrt(e/n):.89/pk;for(let j=0;j<n;j++)d[j]*=k;
    /* what dies away below hearing (-50 dB) is cut off: a voice less to carry for a phone */let b2=o;if(!q.lp){let z=n-1;while(z>0&&Math.abs(d[z])<.003)z--;z=Math.min(n,z+(sr*.01|0));if(z<n*.95){b2=C.createBuffer(1,z,sr);const y=b2.getChannelData(0);y.set(d.subarray(0,z));for(let j=0,f=Math.min(z,sr*.01|0);j<f;j++)y[z-1-j]*=j/f;}}
    addIns(q.n,b2,q.m,0,ls,le);}}
const osc=(c,type,f,t,d,to,det)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d);return o;},
  gn=(c,v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g;},env=(c,to,t,a,p,d)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);return g;},
  flt=(c,type,f,q,to)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b;};
let NZ=null;const nz=(c,t,d,to)=>{if(!NZ||NZ.sampleRate!==c.sampleRate){NZ=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=NZ.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1;}const s=c.createBufferSource();s.buffer=NZ;s.loop=true;s.connect(to);s.start(t,R());s.stop(t+d);return s;};
const many=(n,ms,d,f,o)=>ms.map(m=>Object.assign({n,m,d,f},o));
function synths(){
  const saw=(c,o,f,t,d)=>{const l=flt(c,'lowpass',Math.min(9000,f*14+900),.4,o);for(const [k,v] of [[-16,.7],[-10,.9],[-4,1],[3,1],[9,.9],[15,.7]])osc(c,'sawtooth',f,t,d,gn(c,v*.1,l),k);osc(c,'sine',f/2,t,d,gn(c,.12,o));},
   cho=(c,o,f,t,d)=>{const m=gn(c,1,o);for(const [q,w,v] of [[650,7,1],[1080,8,.7],[2650,9,.3],[3300,9,.16]]){const b=flt(c,'bandpass',q,w,gn(c,v,m));for(const k of [-13,-5,4,12]){const s=osc(c,'sawtooth',f,t,d,gn(c,.25,b),k),l=osc(c,'sine',4.3+R()*1.6,t,d,gn(c,f*.005,s.frequency));}}const h=flt(c,'bandpass',2400,1.2,gn(c,.016,o));nz(c,t,d,h);},
   ree=(c,o,f,t,d)=>{const l=flt(c,'lowpass',620,2,o);for(const k of [-22,0,21])osc(c,'sawtooth',f,t,d,gn(c,.3,l),k);osc(c,'sine',f/2,t,d,gn(c,.35,o));},
   led=(c,o,f,t,d)=>{const l=flt(c,'lowpass',f*5+700,3,o),v=osc(c,'sine',5.4,t,d,gn(c,f*.007,l.detune));for(const [ty,k,a] of [['square',0,.3],['sawtooth',7,.3],['sawtooth',-7,.3]]){const s=osc(c,ty,f,t,d,gn(c,a,l),k);v.connect(gn(c,f*.0045,s.frequency));}},
   plk=(c,o,f,t)=>{const e=env(c,o,t,.003,1,.55),l=flt(c,'lowpass',400,5,e);l.frequency.setValueAtTime(Math.min(11000,f*12+1500),t);l.frequency.exponentialRampToValueAtTime(f*1.6+150,t+.24);for(const k of [-7,6])osc(c,'sawtooth',f,t,.65,gn(c,.4,l),k);osc(c,'square',f/2,t,.65,gn(c,.2,l));},
   bas=(c,o,f,t,d)=>{const e=c.createGain();e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(1,t+.005);e.gain.setTargetAtTime(.5,t+.03,.14);e.gain.setTargetAtTime(0,t+d-.15,.05);e.connect(o);const l=flt(c,'lowpass',200,7,e);l.frequency.setValueAtTime(f*16+300,t);l.frequency.exponentialRampToValueAtTime(f*3+70,t+.2);osc(c,'sawtooth',f,t,d,gn(c,.5,l));osc(c,'square',f*1.003,t,d,gn(c,.3,l));osc(c,'sine',f,t,d,gn(c,.5,e));},
   acd=(c,o,f,t)=>{const e=env(c,o,t,.003,1,.3),l=flt(c,'lowpass',400,15,e);l.frequency.setValueAtTime(f*22+200,t);l.frequency.exponentialRampToValueAtTime(f*2.2+80,t+.17);osc(c,'sawtooth',f,t,.36,gn(c,.6,l));osc(c,'sine',f,t,.36,gn(c,.25,e));},
   bel=(c,o,f,t,d)=>{const e=env(c,o,t,.002,.8,d-.1),s=osc(c,'sine',f,t,d,e),g=c.createGain();g.gain.setValueAtTime(f*3.2,t);g.gain.exponentialRampToValueAtTime(f*.04,t+.9);g.connect(s.frequency);osc(c,'sine',f*3.503,t,d,g);osc(c,'sine',f*2,t,d,env(c,o,t,.002,.2,.5));},
   gla=(c,o,f,t,d)=>{for(const [k,a,z] of [[1,1,d-.1],[2.756,.45,1],[5.404,.2,.5],[.5,.25,d-.1]])osc(c,'sine',f*k,t,d,env(c,o,t,.006,a,z));},
   /* plucks for the music of the worlds: a narrow pulse, a thumb piano, a celesta */
   pls=(c,o,f,t,d)=>{const e=env(c,o,t,.002,1,.3),l=flt(c,'lowpass',500,4,e);l.frequency.setValueAtTime(Math.min(12000,f*9+1200),t);l.frequency.exponentialRampToValueAtTime(f*1.8+120,t+.16);osc(c,'square',f,t,d,gn(c,.5,l));osc(c,'sawtooth',f*2,t,d,gn(c,.16,l),6);},
   kal=(c,o,f,t,d)=>{osc(c,'sine',f,t,d,env(c,o,t,.002,1,.55));osc(c,'sine',f*2.92,t,d,env(c,o,t,.001,.3,.12));osc(c,'triangle',f*6.1,t,d,env(c,o,t,.001,.12,.04));},
   cel=(c,o,f,t,d)=>{osc(c,'sine',f,t,d,env(c,o,t,.002,1,d-.1));osc(c,'sine',f*3.0,t,d,env(c,o,t,.001,.16,.5));osc(c,'sine',f*4.01,t,d,env(c,o,t,.001,.3,.28));osc(c,'sine',f*9.2,t,d,env(c,o,t,.001,.07,.06));},
   /* a silk string, plucked hard, and a struck bell of bronze with its two tones */
   zhe=(c,o,f,t,d)=>{const e=env(c,o,t,.002,1,d-.05),l=flt(c,'lowpass',700,3,e);l.frequency.setValueAtTime(Math.min(12000,f*11+900),t);l.frequency.exponentialRampToValueAtTime(f*1.9+100,t+.3);for(const [ty,k,a] of [['sawtooth',-4,.35],['triangle',3,.7],['sawtooth',5,.2]]){const s=osc(c,ty,f,t,d,gn(c,a,l));s.detune.setValueAtTime(k+34,t);s.detune.exponentialRampToValueAtTime(Math.max(1,k+5),t+.07);}osc(c,'sine',f*5.02,t,d,env(c,o,t,.001,.2,.03));},
   bia=(c,o,f,t,d)=>{for(const [k,a,z] of [[1,1,d-.1],[2.01,.5,1.1],[2.41,.3,.7],[3.02,.28,.6],[4.17,.2,.35],[6.3,.1,.15]])osc(c,'sine',f*k,t,d,env(c,o,t,.002,a,z));osc(c,'sine',f*1.004,t,d,env(c,o,t,.002,.5,d-.1));},
   /* a machine that tries to sing: saw teeth through a mouth that moves, then robbed of most of its bits */
   vox=(a,b)=>(c,o,f,t,d)=>{const e=env(c,o,t,.012,1,d-.03);for(let i=0;i<3;i++){const p=flt(c,'bandpass',a[i],8,gn(c,[1,.8,.35][i],e));p.frequency.setValueAtTime(a[i],t);p.frequency.exponentialRampToValueAtTime(b[i],t+d*.55);osc(c,'sawtooth',f,t,d,p);osc(c,'square',f*1.006,t,d,gn(c,.5,p));}},
   F={a:[730,1090,2440],o:[420,800,2400],i:[280,2250,2900],u:[310,760,2200],e:[530,1840,2480]},
   bit=(c,o,f,t,d)=>{osc(c,'square',f,t,d,env(c,o,t,.002,.8,d-.02));},
   /* the clean bleep of a panel: a bell with hardly any overtones, and a tiny chirp at the start */
   blp=(c,o,f,t,d)=>{const e=env(c,o,t,.002,1,d-.02),s=osc(c,'sine',f,t,d,e);s.frequency.setValueAtTime(f*1.18,t);s.frequency.exponentialRampToValueAtTime(f,t+.014);osc(c,'triangle',f*2,t,d,env(c,o,t,.002,.34,d*.45));osc(c,'square',f,t,d,env(c,o,t,.002,.16,d*.6));},
   /* seven beeps of the panels, each with a character of its own, all with a hard edge */
   hd=(c,to,t,p,d,l)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+.0012);g.gain.setValueAtTime(p,t+(l||.03));g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(to);return g;},
   pu=(c,o,f,t,d)=>{/* thin pulse */const e=hd(c,o,t,.5,.09,.05),n=flt(c,'highpass',f*.9,.7,e);osc(c,'square',f,t,d,n);osc(c,'square',f*2,t,d,gn(c,.5,n));},
   rg=(c,o,f,t,d,q)=>{/* bell metal: two tones multiplied */const e=hd(c,o,t,.9,.13,.02),m=gn(c,0,e);osc(c,'sine',f*(q||1.5),t,d,m);osc(c,'square',f,t,d,m.gain);osc(c,'sine',f,t,d,gn(c,.45,e));},
   pp=(c,o,f,t,d)=>{/* the clean pip of a time signal */const e=hd(c,o,t,.9,.075,.055);osc(c,'sine',f,t,d,e);osc(c,'sine',f*3,t,d,gn(c,.1,e));},
   zi=(c,o,f,t,d)=>{/* a resonance that snaps shut */const e=hd(c,o,t,.9,.14,.01),l=flt(c,'lowpass',f*9,14,e);l.frequency.setValueAtTime(f*10,t);l.frequency.exponentialRampToValueAtTime(f*.9,t+.1);osc(c,'sawtooth',f,t,d,gn(c,.5,l));},
   tw=(c,o,f,t,d,q)=>{/* two tones in quick turns */const e=hd(c,o,t,.6,.12,.09),s=osc(c,'square',f,t,d,flt(c,'lowpass',f*5,1,e));for(let i=0;i<9;i++)s.frequency.setValueAtTime(i&1?f*(q||1.5):f,t+i*.0125);},
   dn=(c,o,f,t,d)=>{/* a glassy ding */const e=env(c,o,t,.001,.8,d-.02),s=osc(c,'sine',f,t,d,e),g=env(c,s.frequency,t,.0005,f*4.5,.09);osc(c,'sine',f*2.01,t,d,g);},
   bo=(c,o,f,t,d)=>{/* a round drop */const e=hd(c,o,t,1,.17,.03),s=osc(c,'triangle',f,t,d,e);s.frequency.setValueAtTime(f*2.6,t);s.frequency.exponentialRampToValueAtTime(f,t+.026);osc(c,'square',f*2,t,d,gn(c,.12,e));},
   /* the instruments of the space stations: nothing but clean oscillators, hard edges, pitch and brightness that move in steps, and few bits. DIG says which one plays in place of which */
   stp=(p,a,b,t,d,n)=>{for(let i=0;i<=n;i++)p.setValueAtTime(a*Math.pow(b/a,i/n),t+d*i/n);},
   dpl=(c,o,f,t,d)=>{const e=hd(c,o,t,.9,.3,.04),l=flt(c,'lowpass',f*8,5,e);stp(l.frequency,Math.min(9000,f*10),f*1.5,t,.15,6);osc(c,'square',f,t,d,gn(c,.5,l));osc(c,'square',f*2,t,d,gn(c,.2,l));},
   dzh=(c,o,f,t,d)=>{/* a silk string made of numbers: it starts two steps too high and snaps down */const e=hd(c,o,t,.9,.5,.03),l=flt(c,'lowpass',f*8,4,e);stp(l.frequency,Math.min(9000,f*12),f*2,t,.24,8);for(const [ty,k,a] of [['square',1,.4],['sawtooth',2,.25]]){const s=osc(c,ty,f*k,t,d,gn(c,a,l));s.frequency.setValueAtTime(f*k*1.1225,t);s.frequency.setValueAtTime(f*k*1.0595,t+.016);s.frequency.setValueAtTime(f*k,t+.032);}},
   dfm=(r,x,z)=>(c,o,f,t,d)=>{/* two oscillators, one shakes the other, by whole numbers */const e=hd(c,o,t,.8,z,.02),s=osc(c,'sine',f,t,d,e),g=c.createGain();stp(g.gain,f*x,f*.06,t,z*.45,9);g.connect(s.frequency);osc(c,'sine',f*r,t,d,g);},
   dch=(c,o,f,t,d)=>{/* a choir of chips: pulses through three fixed mouths, no breath */for(const [q,w,v] of [[620,5,1],[1150,6,.6],[2500,7,.2]]){const b=flt(c,'bandpass',q,w,gn(c,v,o));osc(c,'square',f,t,d,gn(c,.4,b),-4);osc(c,'sawtooth',f,t,d,gn(c,.4,b),4);}osc(c,'sine',f,t,d,gn(c,.25,o));},
   dst=(c,o,f,t,d)=>{const l=flt(c,'lowpass',Math.min(7000,f*7+300),.6,o);osc(c,'sawtooth',f,t,d,gn(c,.35,l),-5);osc(c,'square',f,t,d,gn(c,.25,l),5);osc(c,'square',f/2,t,d,gn(c,.16,l));},
   dld=(c,o,f,t,d)=>{const l=flt(c,'lowpass',f*4+300,2,o);osc(c,'square',f,t,d,gn(c,.45,l));osc(c,'triangle',f*2,t,d,gn(c,.25,l));},
   dba=(c,o,f,t,d)=>{const e=hd(c,o,t,.9,d,Math.max(.05,d-.3)),l=flt(c,'lowpass',f*6,3,e);stp(l.frequency,f*12,f*3.5,t,.2,8);osc(c,'square',f,t,d,gn(c,.45,l));osc(c,'sine',f,t,d,gn(c,.6,e));},
   dki=(c,o,f,t,d)=>{const s=osc(c,'sine',200,t,d,hd(c,o,t,1,.3,.05));stp(s.frequency,420,46,t,.09,12);},
   dto=(c,o,f,t,d)=>{const s=osc(c,'triangle',200,t,d,hd(c,o,t,.9,.17,.02));stp(s.frequency,f*3,f,t,.06,5);},
   dtk=(c,o,f,t,d)=>{osc(c,'square',f,t,d,hd(c,o,t,.9,.012,.002));},
   dbl=(c,o,f,t,d)=>{const e=hd(c,o,t,.7,.07,.045);osc(c,'square',f,t,d,gn(c,.5,e));osc(c,'sine',f*2,t,d,gn(c,.4,e));},
   dha=(c,o,f,t,d)=>{const e=hd(c,o,t,.6,.022,.006);for(const k of [3200,4800,6400])osc(c,'square',k,t,d,gn(c,.3,e));},
   dsn=(c,o,f,t,d)=>{const e=hd(c,o,t,.8,.12,.03),s=osc(c,'square',300,t,d,flt(c,'lowpass',3200,1,e));for(let i=0;i<12;i++)s.frequency.setValueAtTime([900,310,620,240,480,200][i%6]*(1-i*.04),t+i*.008);},
   kik=(c,o,f,t)=>{const s=osc(c,'sine',170,t,.45,env(c,o,t,.002,1,.38));s.frequency.setValueAtTime(190,t);s.frequency.exponentialRampToValueAtTime(47,t+.085);nz(c,t,.02,flt(c,'highpass',2500,.5,env(c,o,t,.001,.3,.014)));},
   snr=(c,o,f,t)=>{nz(c,t,.26,flt(c,'bandpass',2900,.5,env(c,o,t,.001,.8,.2)));const s=osc(c,'triangle',240,t,.15,env(c,o,t,.001,.7,.11));s.frequency.exponentialRampToValueAtTime(165,t+.07);},
   clp=(c,o,f,t)=>{const b=flt(c,'bandpass',1700,.9,o);for(const [k,l] of [[0,.018],[.014,.018],[.027,.02],[.04,.17]])nz(c,t+k,l+.01,env(c,b,t+k,.001,.9,l));},
   hat=l=>(c,o,f,t)=>{const h=flt(c,'highpass',7400,.8,env(c,o,t,.001,.7,l));nz(c,t,l+.02,h);for(const k of [5400,8011,9733])osc(c,'square',k,t,l+.02,gn(c,.09,h));},
   met=(c,o,f,t)=>{const s=osc(c,'square',f,t,.22,env(c,o,t,.001,.6,.17)),g=c.createGain();g.gain.setValueAtTime(f*5,t);g.gain.exponentialRampToValueAtTime(f*.3,t+.14);g.connect(s.frequency);osc(c,'sine',f*1.414,t,.22,g);},
   zap=(c,o,f,t)=>{const s=osc(c,'sawtooth',3600,t,.2,flt(c,'lowpass',5200,2,env(c,o,t,.001,.7,.17)));s.frequency.setValueAtTime(3600,t);s.frequency.exponentialRampToValueAtTime(90,t+.16);},
   ris=(c,o,f,t,d)=>{const e=c.createGain();e.gain.setValueAtTime(.001,t);e.gain.exponentialRampToValueAtTime(.9,t+d-.03);e.gain.linearRampToValueAtTime(0,t+d);e.connect(o);const b=flt(c,'bandpass',300,1.6,e);b.frequency.setValueAtTime(260,t);b.frequency.exponentialRampToValueAtTime(7800,t+d);nz(c,t,d,b);const s=osc(c,'sawtooth',90,t,d,gn(c,.12,b));s.frequency.exponentialRampToValueAtTime(1400,t+d);};
  const S2=d=>sat(d,2.2),cr=(h,q)=>d=>{sat(d,1.6);crush(d,h,q);};
  return [[...many('kik',[60],.45,kik,{px:S2}),...many('snr',[60],.28,snr,{px:S2}),...many('clp',[60],.26,clp),...many('hat',[60],.07,hat(.045)),...many('oht',[60],.3,hat(.24)),...many('met',[62,74],.24,met,{px:cr(3,40)}),...many('zap',[60],.2,zap,{px:cr(2,30)}),
     ...many('blp',[72,84,96],.22,blp),...many('pu',[79,91],.1,pu,{px:cr(2,24)}),...many('rg',[72,84],.14,rg),...many('pp',[84,96],.09,pp),...many('zi',[67,79],.15,zi),...many('tw',[76,88],.13,tw,{px:cr(2,20)}),...many('rgl',[72,84],.14,(c,o,f,t,d)=>rg(c,o,f,t,d,Math.SQRT2)),...many('twl',[76,88],.13,(c,o,f,t,d)=>tw(c,o,f,t,d,Math.SQRT2),{px:cr(2,20)}),...many('dn',[84,96],.5,dn),...many('bo',[60,72],.18,bo),...many('bit',[72,84],.13,bit,{px:cr(3,16)}),...many('ris',[60],3,ris)],
    [...many('bas',[28,36,44],.95,bas,{px:S2}),...many('acd',[33,42],.4,acd,{px:S2}),...many('plk',[48,60,72,84],.68,plk),...many('bel',[60,72,84],1.7,bel),...many('gla',[72,86],2.2,gla),...many('pls',[48,62,76,90],.34,pls),...many('kal',[55,69,83],.62,kal),...many('cel',[72,86],1.8,cel),...many('zhe',[50,64,78],.95,zhe),...many('bia',[62,78],1.9,bia),...many('dpl',[48,62,76],.34,dpl,{px:cr(2,28)}),...many('dzh',[50,64,78],.55,dzh,{px:cr(2,30)}),...many('dbe',[72,86],1.3,dfm(3,2.6,1.2),{px:cr(1,60)}),...many('dbz',[62,78],1.6,dfm(2,3.4,1.5),{px:cr(1,60)}),...many('dgl',[78,90],.7,dfm(5,.5,.6),{px:cr(1,60)}),...many('dba',[28,36,44],1.2,dba,{px:cr(2,40)}),
     ...many('dki',[60],.32,dki,{px:cr(3,30)}),...many('dto',[50,62],.18,dto,{px:cr(3,24)}),...many('dtk',[84],.015,dtk),...many('dbl',[60,72,84],.08,dbl,{px:cr(2,20)}),...many('dha',[60],.03,dha),...many('dsn',[60],.13,dsn,{px:cr(3,16)}),
     ...many('vxa',[50,62],.42,vox(F.o,F.a),{px:cr(4,22)}),...many('vxi',[50,62],.34,vox(F.u,F.i),{px:cr(4,22)}),...many('vxw',[50,62],.6,vox(F.a,F.u),{px:cr(3,30)})],
    [...many('saw',[43,55,67],4.6,saw,{lp:1}),...many('cho',[50,60,69],4.4,cho,{lp:1}),...many('ree',[31,40],3.6,ree,{lp:1}),...many('led',[60,72],3.2,led,{lp:1}),...many('dch',[50,60,69],3.2,dch,{lp:1,px:cr(1,48)}),...many('dst',[43,55,67],3.2,dst,{lp:1,px:cr(1,48)}),...many('dld',[60,72],2.6,dld,{lp:1,px:cr(2,36)})]];}

/* ---------- playing a note ----------
   Every theme has a group of its own (T.out), in it a fader for every layer, in that a place on the stage for every instrument: DESK = [loudness, left or right, hall, echo] */
/* the user's wish for the stations: "completely digital in nature", no crickets, even the bells and whistles robotic and precise. A piece with dg:1 has every instrument played by one of these; '' = not at all */
const DIG={cel:'dbe',bel:'dbe',gla:'dgl',gl:'dgl',bia:'dbz',go:'dbz',zhe:'dzh',hp:'dpl',kal:'dpl',pls:'dpl',plk:'dpl',pz:'dpl',vs:'dpl',cs:'dpl',cho:'dch',hn:'dch',tb:'dst',saw:'dst',vl:'dst',vt:'dst',vc:'dst',ct:'dst',cb:'dst',tu:'dst',fl:'dld',ob:'dld',cl:'dld',tp:'dld',led:'dld',ree:'dba',bas:'dba',kik:'dki',bd:'dki',ti:'dki',tm:'dto',met:'dbl',tg:'dtk',hat:'dha',oht:'dha',clp:'dsn',snr:'dsn',cy:'',sw:'',ris:'',bt:'',tr:''};
const DESK={dpl:[.34,.05,.16,.22],dzh:[.38,-.1,.2,.2],dbe:[.3,.2,.35,.3],dbz:[.32,.2,.4,.25],dgl:[.26,-.2,.35,.35],dch:[.4,0,.4],dst:[.34,0,.3],dld:[.3,.1,.25,.28],dba:[.5,0,.03],dki:[.8,0,.02],dto:[.5,-.25,.1,.12],dtk:[.6,.2,.04,.1],dbl:[.24,.3,.12,.25],dha:[.2,.25,.02],dsn:[.3,.05,.08],vl:[.5,-.35,.55],vc:[.56,.35,.4],cb:[.62,.25,.25],vt:[.46,-.3,.6],ct:[.5,.3,.45],vs:[.42,-.4,.4],cs:[.5,.35,.32],pz:[.5,-.15,.4,.12],hn:[.6,-.2,.6],hs:[.5,-.2,.5],tp:[.42,.25,.5],ts:[.4,.25,.45],tb:[.5,.3,.45],bs:[.48,.3,.4],tu:[.55,.1,.35],
  fl:[.62,-.12,.55,.12],ob:[.5,.12,.5,.1],cl:[.58,.08,.45,.1],hp:[.5,-.5,.5,.15],gl:[.26,.45,.6,.2],ti:[.75,.1,.45],tr:[.55,.1,.45],bd:[.85,0,.4],go:[.55,-.1,.5],cy:[.42,.2,.45],sw:[.5,-.1,.4],sn:[.4,.05,.35],bt:[.3,.4,.5,.2],tg:[.25,.5,.5,.1],tm:[.5,-.25,.25,.05],
  saw:[.36,0,.35],cho:[.42,0,.6],ree:[.5,0,.06],led:[.3,.1,.3,.3],plk:[.3,-.1,.22,.28],bas:[.5,0,.04],acd:[.8,0,.08,.08],bel:[.28,.2,.45,.3],gla:[.26,-.2,.6,.35],cel:[.34,.15,.6,.35],kal:[.4,-.1,.3,.2],zhe:[.38,-.1,.35,.2],bia:[.3,.2,.55,.3],pls:[.3,.1,.2,.25],vxa:[.34,-.3,.25,.3],vxi:[.32,.3,.25,.3],vxw:[.34,0,.3,.3],kik:[.74,0,.03],snr:[.42,0,.16],clp:[.36,.05,.24],hat:[.3,.25,.05],oht:[.25,.25,.1],met:[.22,-.35,.25,.2],zap:[.16,.3,.2,.3],bit:[.12,-.25,.15,.35],blp:[.2,.3,.2,.35],ris:[.24,0,.25]};
function bus(T,L,n,was){const k=L+(was||n);if(T.b[k])return T.b[k];const [g,p,r,d]=DESK[n]||[.4,0,.2],q=N.g(g*((T.d.mix||{})[was||n]||1)),y=pan(p,T.l[L]);q.connect(y);if(r)q.connect(N.g(r*.8,T.rs[L]));if(d)q.connect(N.g(d,T.ds[L]));return T.b[k]=q;}
function note(to,ins,m,t,d,v,o){const I=INS[ins];if(!I||v<.012||!offl&&(live>MAXV&&v<.45||live>MAXV*1.5))return;let s=I[0];for(const q of I)if(Math.abs(q.m-m)<Math.abs(s.m-m))s=q;o=o||{};const n=C.createBufferSource(),g=C.createGain(),r=Math.pow(2,(m-s.m)/12),A=o.a==null?s.le?.05:.001:o.a,Z=o.r==null?s.le?.3:.06:o.r;
  n.buffer=s.b;n.playbackRate.value=r;v*=s.g;let e=t+Math.max(d,A+.01);const P=g.gain;P.setValueAtTime(0,t);if(A>.002)P.linearRampToValueAtTime(v,t+A);else P.setValueAtTime(v,t);if(o.to!=null){P.linearRampToValueAtTime(o.to*s.g,e);v=o.to*s.g;}
  if(o.bend){n.playbackRate.setValueAtTime(r*Math.pow(2,o.bend/12),t);n.playbackRate.exponentialRampToValueAtTime(r,t+(o.bt||.09));}
  if(s.le){n.loop=true;n.loopStart=s.ls;n.loopEnd=s.le;}n.connect(g);g.connect(to);n.start(t,s.off+(o.off||0));const full=t+(s.b.duration-s.off)/r;if(s.le||o.gate&&e<full){P.setValueAtTime(v,e);P.setTargetAtTime(0,e,Z/3);n.stop(e+Z*2);}else n.stop(full);
  live++;n.onended=()=>{live--;g.disconnect();};return n;}
const play=(T,L,ins,m,t,d,v,o)=>{const q=T.d.dg?DIG[ins]:null;return q===''?null:q?note(bus(T,L,q,ins),q,m,t,d,v,ins==='sw'?{}:o):note(bus(T,L,ins),ins,m,t,d,v,o);};

/* ---------- a theme at work ---------- */
const LAY=['pad','arp','bass','hat','drum','str','spi','brs','mel','deco','sw'],
  /* from which energy on a layer comes in, and where it is all there */
  TH={pad:[-1,-.5],arp:[.08,.3],bass:[.14,.32],hat:[.22,.4],drum:[.3,.46],str:[.26,.5],spi:[.48,.68],brs:[.7,.88],mel:[-1,-.5],deco:[-1,-.5],sw:[-1,-.5]};
  /* how loud the layers are against each other, measured one by one (sound/render.js, T.solo): beat and tune in front, arpeggios close behind, the orchestra around them */
const LG={pad:.95,arp:3.3,bass:1.2,hat:3,drum:.95,str:.5,spi:.75,brs:.75,mel:2.3,deco:2.4,sw:1},
  /* the same for the music of the worlds: the robots lead, arpeggios round them, all in a wide sky */
  LW={pad:2.2,arp:2.3,bass:1.2,hat:3.9,drum:1.35,str:1.3,spi:.75,brs:1.1,mel:.9,deco:3.1,sw:1};
function begin(id,t,o){const d=THEMES[id];if(!d)return null;const X={id,d,M:MODES[(o&&o.m)||d.m],k:d.k+((o&&o.tr)||0),sp:60/d.b/4,bl:d.bl||16,n:0,next:t,b:{},l:{},rs:{},ds:{},lg:{},out:N.g(0,N.muf),bar:-1,sec:-1,at:0,F:d.form||'AB',e:(o&&o.e)||.3,arc:0,pass:0,mi:R()*9|0,v:{},c:null,rv:null,bag:0,t0:t};
  X.pump=N.g(1,X.out);for(const L of LAY){const q=N.g(0);X.l[L]=q;X.rs[L]=N.g(0,N.rin);X.ds[L]=N.g(0,N.din);X.lg[L]=-1;if(L==='pad'||L==='arp'||L==='bass'){const f=C.createBiquadFilter();lazy(f);f.type='lowpass';f.frequency.value=900;f.Q.value=L==='arp'?2.5:.6;q.connect(f);f.connect(X.pump);X.l['f'+L]=f;}else q.connect(L==='str'?X.pump:X.out);}
  X.out.gain.setValueAtTime(0,t);X.out.gain.linearRampToValueAtTime(d.g||1,t+((o&&o.in)||1.2));return X;}
function end(X,t,fade){X.dead=t+fade;X.out.gain.cancelScheduledValues(t);X.out.gain.setTargetAtTime(0,t,fade/3.5);for(const L of LAY){X.rs[L].gain.cancelScheduledValues(t);X.rs[L].gain.setTargetAtTime(0,t,fade/3.5);X.ds[L].gain.cancelScheduledValues(t);X.ds[L].gain.setTargetAtTime(0,t,fade/3.5);}}
function bury(X){if(X.kill)X.kill();X.out.disconnect();for(const L of LAY){X.rs[L].disconnect();X.ds[L].disconnect();}}
function layers(X,t){const H=X.d.th||{};X.ee=cl(X.e+X.arc,0,1);for(const L of LAY){const [a,b]=H[L]||TH[L];let v=X.d.w?(L==='hat'||L==='drum'?.55+.6*X.ee:1)*((X.d.lg||{})[L]||1):sm(a,b,X.ee);if(X.solo)v=X.solo===L?1:0;if(X.rv&&t>=X.rv.t&&(L==='hat'||L==='arp'))v*=.6;if(L==='mel'&&(X.hush||X.rv))v*=X.hush?.25:0;if(L==='deco'&&X.hush)v*=.3;if(Math.abs(v-X.lg[L])>.012||v===0&&X.lg[L]>0){X.lg[L]=v;for(const q of [X.l,X.rs,X.ds])q[L].gain.setTargetAtTime(v*(X.d.w?LW:LG)[L],t,.45);}}
  const w=.5+.5*Math.sin(t*.21+X.id.length),c=X.d.cut||1;X.l.farp.frequency.setTargetAtTime(X.d.w?16000:cl(700*c*Math.pow(2,X.ee*3.5+w*1.1),200,15000),t,.35);X.l.fpad.frequency.setTargetAtTime(cl(700*c*Math.pow(2,X.ee*2.6+(1-w)*.8),200,14000),t,.5);X.l.fbass.frequency.setTargetAtTime(cl(420*Math.pow(2,X.ee*3.2),200,9000),t,.4);}
/* four voices that move as little as they can from chord to chord */
function voicing(X,k,c,lo,hi,n){const P=X.v[k],o=[];for(let m=lo;m<=hi;m++)if(c.some(q=>((X.k+q-m)%12+12)%12===0))o.push(m);if(!P){const s=Math.max(1,Math.floor(o.length/(n+1))),r=[];for(let i=0;i<n&&i<o.length;i++)r.push(o[Math.min(o.length-1,(i*s)+(s>>1))]);return X.v[k]=r;}
  const r=[];for(const p of P){let b=null;for(const m of o)if(!r.includes(m)&&(b==null||Math.abs(m-p)<Math.abs(b-p)))b=m;if(b!=null)r.push(b);}/* every note of the triad must be there */for(const q of c.slice(0,3)){const pc=((X.k+q)%12+12)%12;if(!r.some(m=>m%12===pc)){let w=-1,bd=99,bm=0;r.forEach((m,i)=>{if(r.filter(z=>z%12===m%12).length>1)for(const z of o)if(z%12===pc&&Math.abs(z-m)<bd){bd=Math.abs(z-m);w=i;bm=z;}});if(w>=0)r[w]=bm;}}
  return X.v[k]=r.sort((a,b)=>a-b);}
const inR=(m,lo,hi)=>{while(m<lo)m+=12;while(m>hi)m-=12;return m;};
const SEC={};function section(X,n){const d=X.d,key=X.id+n;if(SEC[key])return SEC[key];let s=d[n];if(n==='L')s=Object.assign({ch:LMC[d.m],mel:LM},d.L||{});if(!s)s=d.A;const ch=s.ch.trim().split(/\s+/);return SEC[key]={ch,mel:s.mel?mel(s.mel,d.w?d.bl||16:0):null,o:s.o||0,mi:s.mi||d.mi||['fl','ob'],x:s};}
/* what happens at the beginning of a bar: a new part, a new chord */
function newBar(X,bar,t){let S=X.S;X.bar=bar;if(X.rv&&bar>=X.rv.b0+X.rv.n){X.rv=null;X.S=null;S=null;X.v={};}
  if(!S||bar-X.at>=S.ch.length||X.hurry&&bar>X.at&&(bar-X.at)%4===0){X.at=bar;X.sec++;const f=X.F,i=X.sec%f.length;if(!i&&X.sec)X.pass++;/* a piece with turn: the part of the room every other time and at once when he gets there */X.ltr=X.want&&(X.hurry||X.sec%2===0)?X.want:f[i];X.hurry=false;S=X.S=section(X,X.ltr);X.mi++;X.arc=(X.d.arc||{A:0,B:.08,L:.14,C:-.18})[X.ltr]||0;/* now and then the music draws breath */if(X.sec%7===6)X.arc-=.3;
    X.sing=S.mel&&X.sec%7!==6&&(X.sec<2||R()<.86);X.ins=S.mi[X.mi%S.mi.length];if(X.sec&&X.ee>.5&&!X.rv){play(X,'drum','cy',60,t,3,.35+.3*X.ee);play(X,'drum','bd',60,t,1,.6);}}
  X.i=bar-X.at;let c,len=1;
  if(X.rv&&bar>=X.rv.b0){const q=bar-X.rv.b0;c=X.rv.ch[q];X.c9='r'+q;X.fresh=true;X.len=1;X.c=c;return;}
  const tk=S.ch[X.i],was=S.ch[X.i-1];c=chord(X.M,tk);X.fresh=!X.i||tk!==was;if(X.fresh)while(X.i+len<S.ch.length&&S.ch[X.i+len]===tk)len++;X.len=len;X.c=c;
  /* the last bar of a part leads over to the next */X.turn=X.i===S.ch.length-1;if(X.turn&&X.ee>.42){const L=X.bl*X.sp;play(X,'drum','sw',60,t,L,.28+.3*X.ee,{off:Math.max(0,6-L)});if(R()<.4)play(X,'deco','ris',60,t+Math.max(0,L-3),3,.35,{off:Math.max(0,3-L)});}
}
const VEL={x:.62,X:1,o:.34,'-':0,'.':0};
function step(X,n,t){if(X.d.fn)return X.d.fn(X,n,t);if(X.d.w)return stepW(X,n,t);const d=X.d,bl=X.bl,s=n%bl,bar=n/bl|0,sp=X.sp;if(s===0)newBar(X,bar,t);const c=X.c,S=X.S,lg=X.lg,rv=X.rv&&bar>=X.rv.b0?X.rv:null,tt=t+(s&1?(d.sw||0)*sp:0),hv=.9+R()*.2,root=X.k+c[0],pi=(X.at/8|0)+X.i;
  const pt=(p,i)=>{if(!p)return '.';const q=typeof p==='string'?p:p[(i==null?X.i:i)%p.length];return q[s%q.length];};
  if(s===0&&X.fresh){const L=X.len*bl*sp;
    if(d.pad&&lg.pad>.02)for(const i of [].concat(d.pad))voicing(X,'p'+i,c,i==='cho'?53:50,i==='cho'?74:72,4).forEach(m=>play(X,'pad',i,m,t,L*.97,.5,{a:Math.min(.9,L*.25),r:.9}));
    if(!rv&&lg.str>.02&&d.str!==0){const v=voicing(X,'s',c,60,81,3),I=d.str||'vl';v.forEach((m,i)=>play(X,'str',I,m,t,L*.98,.42+.2*X.ee,{a:.22,r:.5}));play(X,'str','vc',inR(root,36,47),t,L*.98,.55,{a:.14,r:.5});if(X.ee>.55)play(X,'str','vc',inR(X.k+c[2],47,58),t,L*.98,.4,{a:.2,r:.5});}
    if(!rv&&lg.brs>.05&&d.brs!==0){voicing(X,'b',c,48,64,3).forEach(m=>play(X,'brs','hn',m,t,L*.96,.5,{a:.1}));play(X,'brs','tb',inR(root,36,47),t,L*.9,.5,{a:.07});}}
  /* bass: 0 root, 5 fifth, 8 octave, 3 third, 7 the step below */
  const B=d.bass;if(B&&lg.bass>.02){const q=pt(B.p);if(q!=='.'&&q!=='-'){let l=1;const pp=typeof B.p==='string'?B.p:B.p[X.i%B.p.length];while(s+l<bl&&pp[(s+l)%pp.length]==='-')l++;const lo=B.lo||28,m=inR(root,lo,lo+11)+(q==='8'?12:q==='5'?inR(c[2]-c[0],0,11):q==='3'?c[1]-c[0]:q==='7'?-2:0);play(X,'bass',B.i,m,tt,l*sp*(B.g||.92),(B.v||.75)*hv,{gate:1,r:.05});}}
  const A=d.arp;if(A&&lg.arp>.02){const q=pt(A.p);if(q!=='.'){const i=parseInt(q,36),k=c.length,b=inR(X.k+c[0],A.lo||55,(A.lo||55)+11)-c[0],m=b+c[i%k]+12*(i/k|0);play(X,'arp',A.i,m,tt,sp*(A.g||1.4),(A.v||.55)*(s%4?.78:1)*hv,{gate:A.gate});}}
  const A2=d.arp2;if(A2&&X.ee>(A2.e||.35)){const q=pt(A2.p);if(q!=='.'){const i=parseInt(q,36),k=c.length,b=inR(X.k+c[0],A2.lo||67,(A2.lo||67)+11)-c[0];play(X,'arp',A2.i,b+c[i%k]+12*(i/k|0),tt,sp*1.4,(A2.v||.4)*hv);}}
  if(d.spi&&lg.spi>.02){const a=pt(d.spi[0]),b=pt(d.spi[1]);if(a!=='.')play(X,'spi','cs',inR(X.k+c[+a%c.length],36,57),tt,.5,(s%4?.5:.75)*hv);if(b&&b!=='.')play(X,'spi','vs',inR(X.k+c[+b%c.length],62,83),tt,.5,(s%4?.42:.6)*hv);}
  const D=d.dr;if(D&&!(rv&&rv.f!=='joy')){if(lg.drum>.02){const k=VEL[pt(D.k)];if(k){play(X,'drum','kik',60,tt,.4,k*.95);const p=X.pump.gain;p.setValueAtTime(1,tt);p.linearRampToValueAtTime(1-.42*k*lg.drum,tt+.02);p.linearRampToValueAtTime(1,tt+Math.min(.3,sp*3.4));}for(const [q,i,m] of [[D.s,D.si||'snr',60],[D.t,'tm',60+(s%3)*2-2],[D.b,'bd',60],[D.m,'met',62+(hash(X.id+s)%8)]]){const v=VEL[pt(q)];if(v)play(X,'drum',i,m,tt,.3,v*.8*hv);}
      /* a roll into the next part */if(X.turn&&s>=bl-4&&X.ee>.5)play(X,'drum',d.fill||'sn',60,tt,.3,.3+.14*(s-bl+4));}
    if(lg.hat>.02){const v=VEL[pt(D.h)],w=VEL[pt(D.o)];if(v)play(X,'hat','hat',60,tt,.06,v*.8*hv);if(w)play(X,'hat','oht',60,tt,.3,w*.7);}}
  if(d.orn&&lg.str>.1&&!rv){const q=VEL[pt(d.orn.p)];if(q)for(const k of d.orn.c||[0])play(X,'str',d.orn.i,inR(X.k+c[k%c.length],d.orn.lo||60,(d.orn.lo||60)+11),tt,.5,q*(d.orn.v||.5)*hv);}
  /* the tune */
  if(X.sing&&S.mel&&!rv&&(X.sec||X.i>3||X.ltr==='L')){const at=X.i*bl+s;for(const [p,a,l] of S.mel.n)if(p===at){const I=X.ins,o=DESK[I]?I:'fl',m=X.k+dg(X.M,a+(S.o||0))+(OCT[o]||0),L=l*sp;play(X,'mel',o,m,tt,L*.94,.72,{a:INS[o]&&INS[o][0].le?.045:.001,r:.22,bend:(o==='led'&&l>3)?-1:0});if(X.ee>.62&&o!=='vl')play(X,'mel','vl',inR(m+12,60,88),tt,L*.95,.34,{a:.07});}}
  /* small things machines say in passing, in key */
  if(!rv&&d.cho!==0&&lg.deco>.1&&s===(bl>>1)&&X.i%2===1&&R()<.34){const g=pick(CHOP),i=pick(d.chop||['vxa','vxi','vxw','bit','met','blp']);for(const [p,k] of g)play(X,'deco',i,inR(X.k+c[k%c.length],i==='bit'||i==='blp'?72:50,i==='bit'||i==='blp'?90:66),t+p*sp,.3,.3+R()*.2);}
  swell(X,s,t,bar,rv);}
/* ---------- the music of the worlds ----------
   The user's wish: every planet, moon and rock has a music of its own; whimsical beeps and blips of robots, orchestrated over a sense of wonder, with huge drifts of syncopation, dense electronic arpeggios, and magical notes of wonder and awe on top.
   A theme with w is played by stepW in place of step:
   ar  arpeggios, several at once, each a row p of chord notes (0 to z) with a length of its own, so that they slide against the bar and each other and only meet again when a part begins. ac = every how many notes one is louder,
       br = [bars of one tide, where it starts]: each opens and closes like a tide (loudness and brightness), ra = how many sixteenths a note takes (4/3 is a triplet)
   gt  the pads breathe in this pattern; gs moves it on by so many sixteenths each bar: the syncopation drifts round the bar and is back after a while. The same gs in the rows of beat
   bots who the robots are (VO), and each part has a line for every one of them: words of steps, see bot(). They hold the tune
   mg  the magic on top: [instrument, row, lowest note], sparse, with much hall; each part begins with a run of it
   turn which part belongs to which room of a station, calm: the robots keep to their lines, bal what sound/balance.py should give more or less of (dB)
   lv  in a part: how much of each layer is heard. Energy of the game adds beat and strings */
/* the robots. o octave shift, w wave, r and x ratio and depth of the second tone, f and q the mouth (times the note), v vibrato, g loud, p place, glue how much of a step sounds */
/* the pieces themselves are in web/music.js */
const VO={
  pip:{o:24,w:'sine',r:2,x:.25,g:.34,p:.4,glue:.82,v:.008},
  tock:{o:0,w:'square',r:.5,x:.3,f:3.2,q:5,g:.42,p:-.45,glue:.6},
  prim:{o:12,w:'sawtooth',r:0,f:4.5,q:7,g:.5,p:-.1,glue:.5},
  whale:{o:-12,w:'triangle',r:.5,x:.6,f:5,q:4,g:.7,p:-.2,glue:.97,v:.006,sl:.3},
  mote:{o:24,w:'triangle',r:3,x:.5,g:.3,p:.55,glue:.55},
  sonar:{o:12,w:'sine',r:1.5,x:.35,g:.44,p:-.5,glue:.95,v:.01,sl:.16},
  /* the computers of the space stations: one that sings like a hand in the air before two antennas, and one that hums deep in its valves */
  ther:{o:12,w:'sine',r:1,x:.18,g:.5,p:.25,glue:.99,v:.013,sl:.3},
  basso:{o:-12,w:'sawtooth',r:0,f:3.4,q:3,g:.9,p:-.15,glue:.97,v:.004,sl:.14},
  drip:{o:24,w:'sine',r:1,x:.9,g:.32,p:.5,glue:.4},
  /* lull sings softly, owl hoots, ring is a robot of bell metal, duck quacks through its nose, fizz is small and hot, chip a pocket calculator, moog a wooden cabinet full of cables, pearl slides like a finger on a long string */
  lull:{o:12,w:'sine',r:2,x:.12,g:.5,p:-.3,glue:.98,v:.009,sl:.12},
  owl:{o:0,w:'triangle',r:1,x:.3,g:.7,p:-.35,glue:.92,v:.01,sl:.2},
  ring:{o:12,w:'sine',r:3.5,x:.55,g:.42,p:.3,glue:.72},
  duck:{o:0,w:'sawtooth',r:0,f:5.5,q:9,g:.42,p:.2,glue:.62,v:.012},
  fizz:{o:24,w:'square',r:0,f:2.6,q:7,g:.2,p:.45,glue:.45},
  chip:{o:24,w:'square',r:0,f:4,q:1,g:.2,p:.35,glue:.5},
  moog:{o:0,w:'sawtooth',r:0,f:6,q:6,g:.46,p:-.2,glue:.9,sl:.06},
  pearl:{o:12,w:'triangle',r:2,x:.35,g:.5,p:.2,glue:.95,sl:.09,v:.014}};
const STA={},stairs=n=>{if(STA[n])return STA[n];const a=new Float32Array(2049);for(let i=0;i<2049;i++)a[i]=Math.round((i/1024-1)*n)/n;return STA[n]=a;};
const PHR={};/* "u4/2": how it is said, which step of the scale, how many sixteenths. '.' is silence and ends a sentence */
function phrases(s,bl){const key=s+bl;if(PHR[key])return PHR[key];const L=[];let p=0,c=null;s.split('|').forEach((b,i)=>{/* what is missing at the end of a bar is silence */if(p<i*bl){p=i*bl;c=null;}for(const q of b.trim().split(/\s+/)){if(!q)continue;const m=/^([a-z]?)(-?\d+|\.)\/([\d.]+)$/.exec(q);if(!m)throw Error('bot '+q);const l=+m[3];if(m[2]==='.')c=null;else{if(!c)L.push(c={at:p,e:[]});c.e.push([p-c.at,m[1]||'n',+m[2],l]);}p+=l;}});L.len=p;return PHR[key]=L;}
/* one sentence of a robot, on one oscillator: n a note, u whoops up to it, d falls from it, w warbles between two, t trills, c chirps, g giggles, q ends as a question, s is startled, b babbles, z sighs. Each comes to rest on its note, so it is always in tune */
function bot(X,who,E,t){const V=VO[who],sp=X.sp,B=X.bt[who]||(X.bt[who]=(()=>{const q=N.g(V.g),y=pan(V.p,X.l.mel);q.connect(y);q.connect(N.g(.34,X.rs.mel));q.connect(N.g(.3,X.ds.mel));return q;})());
  const end=E.reduce((a,e)=>Math.max(a,e[0]+e[3]),0)*sp+t+.1,o=C.createOscillator(),g=C.createGain(),D9=X.d.dg,hz=d=>{let h=mh(X.k+V.o+dg(X.M,d));/* a droid of the stations never chirps up high */if(D9)while(h>1900)h/=2;return h;};let m,mg,f,lh=440,la=t;o.type=V.w;g.gain.setValueAtTime(0,t);
  if(V.f){f=C.createBiquadFilter();f.type='lowpass';f.Q.value=V.q;o.connect(f);f.connect(g);}else if(D9){const q=C.createWaveShaper();q.curve=stairs(7);o.connect(q);q.connect(g);}else o.connect(g);g.connect(B);
  if(V.r){m=C.createOscillator();mg=C.createGain();m.connect(mg);mg.connect(o.frequency);}
  if(V.v){const l=C.createOscillator(),lg=N.g(V.v*(D9?700:1200),o.detune);if(D9)l.type='square';l.frequency.value=5.6;l.connect(lg);l.start(t);l.stop(end);}
  const set=(h,a)=>{lh=h;la=a;o.frequency.setValueAtTime(h,a);if(m){m.frequency.setValueAtTime(h*V.r,a);mg.gain.setValueAtTime(h*V.r*V.x,a);}},to=(h,a)=>{if(D9){/* slides are stairs: half tones, one every 1/60 s */const n=Math.max(1,Math.min(Math.round((a-la)*60),Math.ceil(Math.abs(Math.log2(h/lh))*12))),b=lh,z=la;for(let i=1;i<=n;i++){const y=b*Math.pow(h/b,i/n),x=z+(a-z)*i/n;o.frequency.setValueAtTime(y,x);if(m)m.frequency.setValueAtTime(y*V.r,x);}lh=h;la=a;return;}o.frequency.exponentialRampToValueAtTime(h,a);if(m)m.frequency.exponentialRampToValueAtTime(h*V.r,a);},
    amp=(a,b,v)=>{const G=g.gain,w=Math.min(.012,(b-a)*.3);G.setValueAtTime(0,a);G.linearRampToValueAtTime(v,a+w*.5);G.setValueAtTime(v*.9,Math.max(a+w*.5,b-w));G.linearRampToValueAtTime(0,b);};
  let last=null;for(const [p,k,d,l] of E){const a=t+p*sp,L=l*sp,b=a+L*(k==='n'?V.glue:Math.max(.84,V.glue)),h=hz(d),v=p%4?.8:1;
    if(f){const q=Math.min(9000,h*V.f);f.frequency.setValueAtTime(q*.35+120,a);f.frequency.exponentialRampToValueAtTime(q,a+(b-a)*.35);f.frequency.exponentialRampToValueAtTime(q*.45+100,b);}
    if(k==='u'){set(h*.42,a);to(h*1.03,a+(b-a)*.5);to(h,a+(b-a)*.62);amp(a,b,v);}
    else if(k==='d'){set(h,a);to(h,a+(b-a)*.45);to(h*.4,b);amp(a,b,v);}
    else if(k==='z'){set(h,a);to(h*1.06,a+(b-a)*.25);to(hz(d-2),b);amp(a,b,v*.8);}
    else if(k==='q'){set(h,a);to(h,a+(b-a)*.5);to(hz(d+4),b);amp(a,b,v);}
    else if(k==='s'){set(h*.6,a);to(h*2,a+.05);to(h*2.05,a+.05+(b-a)*.3);to(h,b);amp(a,b,v*.9);}
    else if(k==='w'||k==='t'){const q=k==='w'?sp/3:sp/2,h2=hz(d+(k==='w'?4:1));set(h,a);for(let i=1;a+i*q<b;i++)set(i&1?h2:h,a+i*q);amp(a,b,v*.85);}
    else{const c=k==='c'?sp:k==='g'?sp*2/3:k==='b'?sp/2:0;if(c){const n=Math.max(1,Math.round(L/c));for(let i=0;i<n;i++){const y=a+i*c,z=y+c*.72;if(k==='c'){set(h*.5,y);to(h*1.5,z);}else if(k==='g'){const r=hz(d-i%5);set(r*.84,y);to(r*1.06,y+c*.3);to(r*.94,z);}else set(hz(d+[0,4,2,7,1,9,4,6][(i*5+E.length+l*3+X.bar)%8]),y);amp(y,z,v*(k==='g'?1-.45*i/n:.8));}}
      else{if(last!=null&&V.sl){set(last,a);to(h,a+Math.min(V.sl,L*.5));}else{set(h*.93,a);to(h,a+.018);}amp(a,b,v);}}
    last=h;}
  o.start(t);o.stop(end);if(m){m.start(t);m.stop(end);}live+=2;o.onended=()=>{live-=2;g.disconnect();};}
/* ---------- whale songs between the stars ----------
   The user's wish: looking out into space one hears a digitised version of whale songs, carrying over long distances, a haunting melody of loneliness and yet of the desire to find others. No recording: oscillators, robbed of some of their bits.
   call(X, points, t, {far 0 to 1, p from, q to}): one long gliding voice. points: [second, half tones over the key, loudness]. Far away it is thinner, darker, coarser and mostly echo. WH.ask are the calls, WH.meet what happens when somebody answers:
   seldom, never before the third minute, so that it is an event for who keeps looking (X.ans = 1 brings it at once, for tests). Nothing else plays but a sky that hardly moves */
const WH={ask:[
   [[0,-12,0],[1.4,-12,.7],[3.2,-5,.8],[4.1,-5,.75],[5.2,3,1],[7.4,3,.85],[8.3,2,.6],[10.4,-5,0]],
   [[0,-12,0],[1.2,-11.5,.7],[2.8,-5,.8],[3.6,-5,.7],[4.7,3,.95],[5.5,3,.8],[6.4,7,1],[8.6,7,.8],[9.6,5,.55],[11.6,2,0]],
   [[0,0,0],[.9,1,.75],[2.6,0,.6],[3.6,-4,.7],[5.6,-5,.55],[8.2,-12,0]],
   [[0,2,0],[.7,3,.6],[1.7,7,.8],[2.9,12,1],[4.9,12,.75],[5.8,10,.7],[7,7,.5],[9.4,3,0]],
   [[0,-17,0],[1.6,-16.5,.8],[4.2,-17,.7],[5.4,-12,.8],[7.6,-10,.5],[9.4,-12,0]],
   [[0,-5,0],[.8,-4,.7],[2,3,.9],[3.6,2,.8],[4.4,8,.95],[6.4,7,.75],[8.8,0,0]]],
  /* [when, points, how far, from, to] */
  meet:[[0,[[0,7,0],[1.2,7,.8],[2.5,14,.9],[3.8,15,1],[5.8,15,.8],[7.6,14,0]],1,.75,.6],
   [10.2,[[0,-5,0],[.9,-5,.8],[2.2,3,1],[3.8,3,.9],[4.8,7,1],[8,7,.8],[9.4,5,.8],[11.4,3,.9],[14.6,0,.75],[17.6,0,0]],.05,-.45,-.1],
   [14.2,[[0,15,0],[1,15,.9],[2.6,14,.9],[3.8,10,.9],[5.2,12,.95],[7.4,12,1],[10.6,12,.8],[13.8,12,0]],.55,.7,.2]]};
let WWV=null;function call(X,P,t,o){const F9=o.far,end=t+P[P.length-1][0],B=X.wh,a=C.createOscillator(),b=C.createOscillator(),u=C.createOscillator(),m=C.createOscillator(),mg=C.createGain(),q=C.createWaveShaper(),f=C.createBiquadFilter(),h=C.createBiquadFilter(),g=N.g(0),pa=C.createStereoPanner?C.createStereoPanner():N.g(1);
  if(!WWV||WWV.c!==C){const v=new Float32Array([0,1,.6,.34,.42,.12,.16,.05,.09]);WWV={c:C,w:C.createPeriodicWave(new Float32Array(9),v)};}a.setPeriodicWave(WWV.w);b.setPeriodicWave(WWV.w);b.detune.value=7;u.type='sine';
  q.curve=stairs(F9>.6?5:9);f.type='lowpass';f.Q.value=1.6;h.type='highpass';h.frequency.value=40+F9*340;const pre=N.g(.3,q);a.connect(pre);b.connect(pre);q.connect(f);f.connect(h);h.connect(g);const sb=N.g(.5*(1-F9),g);u.connect(sb);m.connect(mg);mg.connect(a.frequency);mg.connect(b.frequency);
  g.connect(pa);if(pa.pan){pa.pan.setValueAtTime(o.p,t);pa.pan.linearRampToValueAtTime(o.q,end);}pa.connect(N.g(.62*Math.pow(1-F9,1.5)+.03,X.out));pa.connect(N.g(.34+.1*F9,B));
  /* the way: 36 samples a second, in eighths of a tone, eased from point to point. A slow shiver where it holds on, a growl where it is low */let i=0,ph=0;const G=g.gain;for(let x=0;x<end-t;x+=1/36){while(i<P.length-2&&x>=P[i+1][0])i++;const [x0,y0,v0]=P[i],[x1,y1,v1]=P[i+1],w=cl((x-x0)/(x1-x0),0,1),e=w*w*(3-2*w),hold=Math.abs(y1-y0)<1.1;ph+=TAU*(4.6-F9)/36;
    const y=y0+(y1-y0)*e+(hold?.22*Math.sin(ph)*Math.sin(Math.PI*w):0)-F9*.15*x/(end-t),z=mh(X.k+Math.round(y*4)/4),v=v0+(v1-v0)*e,y9=t+x;
    a.frequency.setValueAtTime(z,y9);b.frequency.setValueAtTime(z,y9);u.frequency.setValueAtTime(z/2,y9);m.frequency.setValueAtTime(z/2,y9);mg.gain.setValueAtTime(z*.5*cl(.55-(y+17)/40,.02,.6)*(.4+.6*v),y9);f.frequency.setTargetAtTime(Math.min(6000,(z*(1.3+4.2*v*v)+160)*(1-.45*F9)),y9,.05);G.setTargetAtTime(v*v*(o.v||1)*(1-.35*F9),y9,.07);}
  G.setTargetAtTime(0,end-.1,.12);for(const o9 of [a,b,u,m]){o9.start(t);o9.stop(end+1);}live+=4;a.onended=()=>{live-=4;g.disconnect();pa.disconnect();};}
/* ---------- listening to the universe ----------
   The user's wish: round the whale "distant echoes of space sounds": supernovas, black holes, radio transmissions, weird signals of distant civilizations, dark matter, solar flares, "as someone looking deep into space and finding something, hearing something, detecting something, searching for something".
   COS[kind](X, t, id) plays one and gives its length. What is known is true (sources in FACTS.md): the beat of the pulsars, the last 14 seconds of two neutron stars at their true pitch and speed, the twelve neutrinos of 1987 to the tenth of a second, how a radio burst is spread out,
   the first lines of the message of 1974. The signals of others are ours and never explained. One thing at a time, silence in between (`listen`). No noise, no wind, all in the key of the whale
   SND.heard: what sounds now, for the picture of the sky: {k, id, n, ra, dec, t seconds since it began, d, v 0 to 1}. SND.lookAt(ra, dec), J2000 in degrees: what lies there comes to the front and has its turn next. Keep the ids */
const SKY9={crab:{k:'pulsar',n:'CRAB PULSAR',ra:83.633,dec:22.014,P:.0338},vela:{k:'pulsar',n:'VELA PULSAR',ra:128.836,dec:-45.176,P:.08933},cp1919:{k:'pulsar',n:'CP 1919',ra:290.437,dec:21.884,P:1.3373},b0329:{k:'pulsar',n:'PSR B0329+54',ra:53.247,dec:54.579,P:.71452},
  sgra:{k:'hole',n:'SAGITTARIUS A*',ra:266.417,dec:-29.008},ngc1275:{k:'hole',n:'NGC 1275',ra:49.951,dec:41.512},ngc4993:{k:'merge',n:'GW170817',ra:197.448,dec:-23.384},sn1987a:{k:'nova',n:'SN 1987A',ra:83.867,dec:-69.27},casa:{k:'nova',n:'CASSIOPEIA A',ra:350.85,dec:58.815},
  frb121102:{k:'burst',n:'FRB 121102',ra:82.995,dec:33.148},m13:{k:'line',n:'THE ARECIBO MESSAGE',ra:250.423,dec:36.461},wow:{k:'signal',n:'THE WOW! SIGNAL',ra:291.4,dec:-26.95}};
const HEARD=[],SPOTS=[];let LOOK9={id:null,t:-99};
const hear=(k,id,t,d,f)=>{const q=SKY9[id]||{},e={k,id,n:q.n||'',ra:q.ra==null?null:q.ra,dec:q.dec==null?null:q.dec,d,t0:t,get t(){return now()-t;},get v(){const u=now()-t;return u<0||u>d?0:cl(f(u),0,1);}};HEARD.push(e);return e;},
  lookAt=(ra,dec)=>{const r=Math.PI/180;let b=null,m=Math.cos(8*r);for(const i in SKY9){const q=SKY9[i],c=Math.sin(dec*r)*Math.sin(q.dec*r)+Math.cos(dec*r)*Math.cos(q.dec*r)*Math.cos((ra-q.ra)*r);if(c>m){m=c;b=i;}}if(b!==LOOK9.id){LOOK9={id:b,t:C?now():0};if(C)for(const q of SPOTS)q.y.gain.setTargetAtTime(q.id&&q.id===b?q.v*1.8:q.v,now(),.5);}},
  /* a place for one sound: its loudness v, its side p, how dull it is (lp), and the long echoes */
  spot=(X,id,v,p,lp,wet)=>{const g=N.g(1),f=C.createBiquadFilter(),y=N.g(LOOK9.id&&LOOK9.id===id?v*1.8:v,f);f.type='lowpass';f.frequency.value=lp;f.Q.value=.4;SPOTS.push({id,y,v});if(SPOTS.length>6)SPOTS.shift();g.connect(y);const q=pan(p,X.out);f.connect(N.g(1,q));f.connect(N.g(wet==null?.5:wet,X.wh));return g;},
  sine=(to,f,t,d,ty)=>{const o=C.createOscillator();o.type=ty||'sine';o.frequency.value=f;o.connect(to);o.start(t);o.stop(t+d);return o;},
  /* one clean drop of sound */drop=(to,m,t,v,z,ty)=>{const e=N.g(0,to);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.003);e.gain.setTargetAtTime(0,t+.004,z/4);sine(e,mh(m),t,z*1.6,ty).onended=()=>e.disconnect();},
  bellc=(u,d)=>Math.pow(Math.max(0,Math.sin(Math.PI*cl(u/d,0,1))),1.3),
  degs=[0,2,3,5,7,8,10],dq=i=>degs[((i%7)+7)%7]+12*Math.floor(i/7);
const COS={
  /* someone turns a dial through the silence: single steps, wider, closer, and it stands on one tone */
  seek(X,t){const g=spot(X,'',.17,-.1,3000,.35),S=[9,4,11,6,10,7,9,8,8.5,8,8];let x=t;S.forEach((q,i)=>{drop(g,X.k+12+dq(Math.floor(q))+(q%1?.5:0),x,.5+.05*i,i===10?2.4:.3);x+=.62-.03*i;});hear('line','',t,x-t+2,u=>.3);return x-t+1;},
  /* a star that fell in on itself, turning. The beat is exact; one turn is painted into a buffer and goes round */
  pulsar(X,t,id){const P=SKY9[id].P,d=P<.05?15:P<.2?14:P*Math.round(24/P),sr=C.sampleRate,n=Math.round(P*sr),B=C.createBuffer(1,n,sr),a=B.getChannelData(0),lo=mh(X.k+(P<.2?-12:P>1?0:7)),z=Math.min(P*.3,.09);for(let i=0;i<n;i++){const u=i/sr,e=Math.exp(-u/z)*Math.min(1,i/40)*Math.min(1,(n-i)/60);a[i]=e*(Math.sin(TAU*lo*u)+.45*Math.sin(TAU*lo*2*u)+(P>.2?.3*Math.exp(-u/.012)*Math.sin(TAU*lo*8*u):.2*Math.sin(TAU*lo*3*u)));}
    const g=spot(X,id,.46,id==='b0329'||id==='vela'?.5:-.5,P<.2?900:2600,P<.2?.25:.4),e=N.g(0,g),o=C.createBufferSource();o.buffer=B;o.playbackRate.value=n/sr/P;o.loop=true;o.connect(e);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+d*.4);e.gain.setValueAtTime(1,t+d*.55);e.gain.linearRampToValueAtTime(0,t+d);o.start(t);o.stop(t+d);o.onended=()=>g.disconnect();
    /* and the key it gives: a thin line of light over the beat */if(P<.2)drop(g,X.k+19,t+d*.45,.16,5);hear('pulsar',id,t,d,u=>bellc(u,d)*(P<.05?.8:Math.exp(-(u%P)/(P*.25))));return d;},
  /* a black hole: B flat, as in the gas round NGC 1275, where one wave takes ten million years; 57 octaves higher here. Three great swells, in steps */
  hole(X,t,id){const d=24,g=spot(X,id,.5,0,520,.35),f=mh(X.k-16),e=N.g(0,g);for(const [k,v,ty] of [[1,.6],[1.004,.45],[2,.3,'triangle'],[2.994,.16,'triangle'],[4.01,.07]])sine(N.g(v,e),f*k,t,d+2,ty);const sw=u=>{const i=Math.min(2,Math.floor(u/8));return Math.pow(Math.sin(Math.PI*cl(u/8-i,0,1)),2)*[.55,1,.6][i];};
    for(let u=0;u<d;u+=.125)e.gain.setTargetAtTime(Math.round(sw(u)*24)/24,t+u,.05);setTimeout9(g,t+d+3);/* light bent round it */[19,15,14].forEach((m,i)=>drop(g,X.k+m,t+4+i*8,.1,5));hear('hole',id,t,d,sw);return d;},
  /* two neutron stars, 17 August 2017: f = 134 Hz (1.21/1.188)^(5/8) tau^(-3/8), their last 14 seconds. 1.7 seconds after the end comes the flash of gamma rays */
  merge(X,t,id){const g=spot(X,id,.46,.25,4200,.4),T9=14,e=N.g(0,g),o=sine(e,50,t,T9+.1),o2=sine(N.g(.5,e),100,t,T9+.1,'triangle'),F=q=>134*Math.pow(1.21/1.188,.625)*Math.pow(q,-.375);for(let u=0;u<T9-.004;u+=u<12?.06:u<13.7?.02:.004){const f=Math.min(1100,F(T9-u));o.frequency.setValueAtTime(f,t+u);o2.frequency.setValueAtTime(f*2,t+u);e.gain.setValueAtTime(Math.min(1,.2*Math.pow(f/50,.66))*Math.min(1,u/3),t+u);}
    e.gain.setValueAtTime(1,t+T9-.002);e.gain.linearRampToValueAtTime(0,t+T9+.004);const z=t+T9+1.7;for(let i=0;i<22;i++)drop(g,X.k+12+dq(16-Math.round(i*.6)),z+i*.05+.0016*i*i,.34*Math.exp(-i/11),.5);[-5,3,7,14].forEach((m,i)=>drop(g,X.k+m,z+.3+i*.12,.22,9));setTimeout9(g,z+16);hear('merge',id,t,T9+10,u=>u<T9?.15+.85*Math.pow(u/T9,8):u<T9+1.7?0:Math.exp(-(u-T9-1.7)/2.5));return T9+10;},
  /* a star falls in. 1987A: the twelve neutrinos that the tank at Kamioka caught, at their true moments, higher the more energy they had. Then the light, and a long ring that sinks */
  nova(X,t,id){const g=spot(X,id,.6,-.2,5200,.55),real=id==='sn1987a',A=real?[[0,20],[.107,13.5],[.303,7.5],[.324,9.2],[.507,12.8],[.686,6.3],[1.541,35.4],[1.728,21],[1.915,19.8],[9.219,8.6],[10.433,13],[12.439,8.9]]:[];for(const [u,E] of A)drop(g,X.k+12+dq(Math.round(E/35*12)),t+u,.3,.9);const z=t+(real?13.6:.5),
      b=N.g(0,g),o=sine(b,mh(X.k+7),z-1.2,3.4);o.frequency.setValueAtTime(mh(X.k+7),z-1.2);for(let i=0;i<=16;i++)o.frequency.setValueAtTime(mh(X.k+7-i*1.9),z-1.2+i*.075);b.gain.setValueAtTime(0,z-1.2);b.gain.linearRampToValueAtTime(.8,z-.02);b.gain.setTargetAtTime(0,z,.7);
    /* the light: a chord that opens from the middle outwards, every voice fades at its own pace and sinks by a few steps */[-12,-5,0,3,7,10,14,19,22].forEach((m,i)=>{const e=N.g(0,g),f=mh(X.k+m),q=sine(e,f,z,15,i<3?'triangle':'sine'),y=z+Math.abs(i-4)*.07;e.gain.setValueAtTime(0,y);e.gain.linearRampToValueAtTime([.3,.3,.26,.24,.24,.18,.16,.1,.07][i],y+.05);e.gain.setTargetAtTime(0,y+.05,3.4-i*.25);for(let j=0;j<20;j++)q.frequency.setValueAtTime(f*Math.pow(2,-j*.05/12*(1+i*.15)),z+2+j*.5);});
    for(let i=0;i<26;i++)drop(g,X.k+12+dq((i*5)%15),z+.15+Math.pow(i/26,1.7)*7,.13*(1-i/30),.35);setTimeout9(g,z+17);const q=z-t;hear('nova',id,t,q+13,u=>u<q?(A.some(a=>u>=a[0]&&u<a[0]+.1)?.35:0):Math.exp(-(u-q)/4));return q+13;},
  /* a radio burst from three thousand million light years away: the gas on the way holds the low tones back, by 4.149 ms DM / f^2. From 1.5 down to 1.2 GHz that takes .58 s. It comes again and again, never on time */
  burst(X,t,id){const g=spot(X,id,.52,.6,6000,.7),L=[0,1.9,2.6,5.3].slice(0,2+(R()*3|0)),DM=557;for(const q of L){const e=N.g(0,g),o=sine(e,1500,t+q,1);for(let i=0;i<=40;i++){const nu=1.5-.3*i/40,d=.004149*DM*(1/nu/nu-1/2.25);o.frequency.setValueAtTime(mh(X.k+39-Math.round(i*27/40)),t+q+d);}e.gain.setValueAtTime(0,t+q);e.gain.linearRampToValueAtTime(.55,t+q+.01);e.gain.setValueAtTime(.5,t+q+.56);e.gain.linearRampToValueAtTime(0,t+q+.6);drop(g,X.k,t+q+.58,.5,1.6);}const d=L[L.length-1]+3;hear('burst',id,t,d,u=>L.some(q=>u>=q&&u<q+.6)?1:0);setTimeout9(g,t+d+5);return d;},
  /* the Sun flares: streams of electrons race outwards, and their radio tone falls as the gas gets thinner (type III). Each is a shower of clean grains over a warm swell */
  flare(X,t){const g=spot(X,'',.72,-.35,3600,.35),d=15,e=N.g(0,g);for(const [m,v] of [[-12,.5],[-5,.35],[3,.22],[7,.2]])sine(N.g(v,e),mh(X.k+m),t,d+2,'triangle');e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.75,t+5);e.gain.linearRampToValueAtTime(0,t+d);const B=[[1,1.6],[3.4,2.6],[4.6,2],[8,3.4]];for(const [q,l] of B)for(let i=0;i<26;i++){const u=Math.pow(i/26,1.25);drop(g,X.k+24+dq(Math.round(10-18*Math.sqrt(u)))-(u>.6?12:0),t+q+l*u+R()*.03,.24*(1-.55*u),.16+.4*u);}hear('flare','',t,d,u=>bellc(u,d)*(B.some(q=>u>=q[0]&&u<q[0]+q[1])?1:.45));setTimeout9(g,t+d+4);return d;},
  /* our own call, still on its way to M13: the first four lines of the message of 16 November 1974, ten bits a second in two tones */
  line(X,t,id){const g=spot(X,id,.28,.35,2600,.45),b='00000010101010000000000'+'00101000001010000000100'+'10001000100010010110010'+'10101010101010100100100',e=N.g(0,g),o=sine(e,440,t,9.4),d=9.2;for(let i=0;i<b.length;i++)o.frequency.setValueAtTime(mh(X.k+(b[i]==='1'?15:7)),t+i*.1);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.5,t+1.5);e.gain.setValueAtTime(.5,t+6);e.gain.linearRampToValueAtTime(0,t+d);setTimeout9(g,t+d+6);hear('line',id,t,d,u=>bellc(u,d)*(b[Math.floor(u*10)]==='1'?1:.5));return d;},
  /* somebody? With id wow: the six steps of 15 August 1977, 6EQUJ5, three times as fast as it was. Otherwise it counts 2, 3, 5, 7, waits, and then says back in its own way what the whale has just sung */
  signal(X,t,id){const wow=id==='wow',g=spot(X,id,.55,X.sg=X.sg>0?-.7:.7,3400,.6);if(wow){const d=24,e=N.g(0,g);sine(e,mh(X.k+27),t,d+1);sine(N.g(.4,e),mh(X.k+15),t,d+1);[0,6,14,26,30,19,5,0].forEach((v,i)=>e.gain.setTargetAtTime(v/30*.4,t+i*3.4,.9));setTimeout9(g,t+d+5);hear('signal',id,t,d,u=>bellc(u,d));return d;}
    const Y=[];let x=0;[2,3,5,7].forEach((n,i)=>{for(let j=0;j<n;j++){Y.push([x,19+(i&1?3:0),.09]);x+=.19;}x+=.5;});x+=1;const W=X.lw||WH.ask[0],M=W.filter((q,i)=>i&&i<W.length-1&&Math.abs(q[1]-W[i-1][1])>1.5).map(q=>q[1]);for(const r of [0,1]){M.forEach((m,i)=>{const y=m+12+(r&&i===M.length-1?5:0);Y.push([x,y,.3],[x+.2,y+7,.12],[x+.3,y,.12]);x+=.62;});x+=.9;}
    for(const [u,m,l] of Y){const e=N.g(0,g),o=sine(e,mh(X.k+m),t+u,l+.06,'triangle'),f=sine(N.g(mh(X.k+m)*.8,o.frequency),mh(X.k+m)*1.5,t+u,l+.06);e.gain.setValueAtTime(0,t+u);e.gain.linearRampToValueAtTime(.34,t+u+.004);e.gain.setValueAtTime(.34,t+u+l);e.gain.linearRampToValueAtTime(0,t+u+l+.02);}hear('signal','',t,x,u=>Y.some(q=>u>=q[0]&&u<q[0]+q[2])?1:0);HEARD[HEARD.length-1].ra=(X.sr=(X.sr||37)*7%360);HEARD[HEARD.length-1].dec=(X.sr*3%120)-60;setTimeout9(g,t+x+5);return x;},
  /* what nobody has ever caught, though there is five times more of it than of everything else: hardly a sound, two deep tones that pass through each other, and over them their shadow */
  dark(X,t){const d=26,g=spot(X,'',.5,0,700,.3),f=mh(X.k-17);for(const [k,v,p] of [[1,.5,7],[1.06,.5,7],[2,.16,9],[3.01,.08,5]]){const e=N.g(0,g),o=sine(e,f*k,t,d+1,k>1.5?'triangle':'sine');for(let u=0;u<d;u+=.25)e.gain.setTargetAtTime(v*bellc(u,d)*(.55+.45*Math.sin(u/p*TAU+k*3)),t+u,.12);o.frequency.setValueAtTime(f*k,t);if(k===1.06)for(let i=0;i<48;i++)o.frequency.setValueAtTime(f*(1.06-.06*i/47),t+i*.5);}setTimeout9(g,t+d+4);hear('dark','',t,d,u=>bellc(u,d)*.6);return d;}};
/* lets go of a place when all is over */const GONE=[];function setTimeout9(g,t){GONE.push([t,g]);}
/* who is heard next: the whale and the universe take turns. Rare things not before the second minute; whoever looks at a source hears it soon */
const ODDS=[['pulsar','b0329',1.2],['pulsar','cp1919',1.2],['pulsar','vela',.7],['pulsar','crab',.6],['hole','ngc1275',1.1],['hole','sgra',.8],['burst','frb121102',1.3],['flare','',1],['dark','',1.1],['line','m13',.5],['seek','',1.3],['nova','casa',.5],['nova','sn1987a',.35,1],['merge','ngc4993',.4,1],['signal','?',.45,1],['signal','wow',.15,1]];
function listen(X,t){const P=X.pl||(X.pl=[]),L=LOOK9.id&&t-LOOK9.t>1.5&&t-LOOK9.t<400&&!P.slice(-3).includes(LOOK9.id)?LOOK9.id:null;let o;if(L)o=[SKY9[L].k,L];else{if(R()<.16)return 5+R()*5;const Q=ODDS.filter(q=>!P.slice(-7).includes(q[0]+q[1])&&!(q[3]&&t-X.wt<100)&&P[P.length-1]!==q[0]);let r=R()*Q.reduce((a,q)=>a+q[2],0);o=Q[0];for(const q of Q)if((r-=q[2])<=0){o=q;break;}}
  P.push(o[0]+o[1],o[1],o[0]);X.le=o[0];const d=COS[o[0]](X,t,o[1]);/* over what is deep and slow the whale may sing */return o[0]==='hole'||o[0]==='dark'||o[0]==='pulsar'?d*(.4+R()*.3):d;}
/* the sky: two deep tones a fifth apart, five high ones that come and go over half a minute, and the great distance: three long echoes that darken each time they come back */
function whale(X,n,t){if(!X.wh){const I=X.wh=N.g(1),O=[],of=(f,v,to,ty)=>{const o=C.createOscillator();o.type=ty||'sine';o.frequency.value=f;o.connect(N.g(v,to));o.start(t);O.push(o);return o;};
    const E=[[1.37,-.6],[2.11,.6],[3.05,0]].map(([d,p])=>{const y=C.createDelay(4),l=C.createBiquadFilter(),f=N.g(.44);y.delayTime.value=d;l.type='lowpass';l.frequency.value=1500;l.Q.value=.3;I.connect(y);y.connect(l);l.connect(f);l.connect(pan(p,N.g(.55,X.out)));l.connect(N.g(.4,N.rin));return{y,f};});E.forEach((e,i)=>{e.f.connect(E[(i+1)%3].y);});I.connect(N.g(.5,N.rin));X.we=E;
    const bed=N.g(0,X.out);bed.gain.setTargetAtTime(1,t,3);X.wb=[];of(mh(X.k-12),.032,bed);of(mh(X.k-12)*1.0035,.008,bed);of(mh(X.k-5),.014,bed);[14,19,22,26,31].forEach((m,i)=>{const g=N.g(0,pan((i-2)*.4,bed));of(mh(X.k+m),.5,g,'triangle');g.connect(N.g(1,N.rin));X.wb.push(g);});X.kill=()=>{HEARD.length=0;SPOTS.length=0;GONE.length=0;O.forEach(o=>{try{o.stop();}catch(e){}});E.forEach(e=>{e.y.disconnect();e.f.disconnect();});};X.wn=t+2.2;X.wc=0;X.wa=0;X.wt=t;}
  if(n%4===0)X.wb.forEach((g,i)=>g.gain.setTargetAtTime(.007*Math.pow(.5+.5*Math.sin(t*TAU/(23+i*5.3)+i*2),3),t,1));
  for(let i=HEARD.length;i--;)if(t>HEARD[i].t0+HEARD[i].d+1)HEARD.splice(i,1);while(GONE.length&&t>GONE[0][0]){GONE.shift()[1].disconnect();}
  /* a score for tests: [[second, kind, id] or [second, number of a call]...] */if(X.score){while(X.score.length&&t-X.wt>=X.score[0][0]){const [,k,id]=X.score.shift();if(k==='meet')for(const [d,P,far,p,q] of WH.meet.slice(0,2))call(X,P,t+d,{far,p,q});else if(typeof k==='number'){X.lw=WH.ask[k];call(X,WH.ask[k],t,{far:id||0,p:k%2?-.5:.35,q:k%2?.3:-.2});}else COS[k](X,t,id);}return;}
  if(X.cn&&t>=X.cn){X.cn=0;X.wn=t+listen(X,t)+2+R()*4;return;}
  if(t<X.wn||X.cn)return;X.wc++;/* somebody out there? */const long=t-X.wt;if(X.ans===X.wc||!X.ans&&long>150&&X.wc-X.wa>7&&R()<.25){X.wa=X.wc;for(const [d,P,far,p,q] of WH.meet)call(X,P,t+d,{far,p,q});X.wn=t+44+R()*10;X.cn=X.wn-4;return;}
  const k=X.wc<5?X.wc-1:R()*WH.ask.length|0,side=X.wc%2?-.5:.35;call(X,WH.ask[k],t,{far:X.wc>4&&R()<.3?.35:0,p:side,q:-side*.6});const P=WH.ask[k];X.lw=P;X.wn=t+P[P.length-1][0]+5+(X.ans?0:R()*7);if(X.wc>1)X.cn=X.wn-2;}
/* ---------- a machine learns to love (the user's words) ----------
   soul of a piece: {a, b: two voices (SVO), n: bars of a lesson, L: lessons [line of a, line of b, h]}. h is how much it feels, 0 to 1: at 0 every note is as long and as loud as the other, to the sample; then it finds an interval, waits before the high note,
   leans on it, swells, and is answered. All feeling is pitch, time and loudness: the sound stays a few bits and steps. After the last lesson the last two are heard by turns.
   A line is written as height in steps of the scale; every note goes to the nearest note of the chord that is playing, so it fits any room of a station. "+" starts one step too high and gives way: the longing. "q" ends as a question */
const SVO={psi:{o:12,w:'square',r:2,x:.5,g:.5,p:-.12},phi:{o:12,w:'triangle',r:1,x:.5,g:.6,p:.42},
  /* the Soviet ones, deeper */ivan:{o:0,w:'square',r:1,x:.5,g:.62,p:-.15},vera:{o:12,w:'triangle',r:2,x:.35,g:.52,p:.4},
  /* the Chinese ones, clear as glass */ming:{o:0,w:'triangle',r:3,x:.3,g:.55,p:-.15},yue:{o:12,w:'square',r:2,x:.2,g:.42,p:.4},
  /* the American ones: a cabinet full of cables, and the five computers of the Shuttle */moog:{o:12,w:'sawtooth',r:1,x:.3,g:.46,p:-.15},gpc:{o:12,w:'square',r:3,x:.4,g:.44,p:.4}};
const SL={};function lines9(s,bl){const k=s+bl;if(SL[k])return SL[k];const O=[];let p=0,c=null;s.split('|').forEach((b,i)=>{if(p<i*bl){p=i*bl;}for(const q of b.trim().split(/\s+/)){if(!q)continue;const m=/^([nq+]?)(-?\d+|\.)\/([\d.]+)$/.exec(q);if(!m)throw Error('soul '+q);if(m[2]==='.')c=null;else{if(!c)O.push(c={at:p,e:[]});c.e.push([p-c.at,m[1],+m[2],+m[3]]);}p+=+m[3];}c=null;});return SL[k]=O;}
function feel(X,who,E,t,h,CH){const V=SVO[who],sp=X.sp,B=X.bt['*'+who]||(X.bt['*'+who]=(()=>{const q=N.g(V.g),y=pan(V.p,X.l.mel);q.connect(y);q.connect(N.g(.3,X.rs.mel));q.connect(N.g(.32,X.ds.mel));return q;})());
  const end=E.reduce((a,e)=>Math.max(a,e[0]+e[3]),0)*sp+t+.1,o=C.createOscillator(),m=C.createOscillator(),mg=C.createGain(),q=C.createWaveShaper(),f=C.createBiquadFilter(),g=C.createGain(),G=g.gain,F=o.frequency,D=o.detune;
  o.type=V.w;q.curve=stairs(h<.3?3:h<.7?6:11);f.type='lowpass';f.Q.value=2.5;m.connect(mg);mg.connect(F);o.connect(q);q.connect(f);f.connect(g);g.connect(B);G.setValueAtTime(0,t);D.setValueAtTime(0,t);
  const set=(z,a)=>{F.setValueAtTime(z,a);m.frequency.setValueAtTime(z*V.r,a);mg.gain.setValueAtTime(z*V.r*V.x*(1-h*.6),a);},near=(c,d)=>{const w=X.k+V.o+dg(X.M,d);let b=w,z=99;for(let i=w-6;i<=w+6;i++)if(c.some(y=>((X.k+y-i)%12+12)%12===0)&&Math.abs(i-w)<z){z=Math.abs(i-w);b=i;}return b;},
    above=n=>{for(let i=n+1;i<n+4;i++)if(X.M.includes(((i-X.k)%12+12)%12))return i;return n+2;};
  let was=null;for(const [p,k,d,l] of E){const a=t+p*sp,L=l*sp,b=a+L*(.45+.52*Math.min(1,h*1.6)),n=near(CH(p),d),lean=k==='+'&&h>.2,n0=lean?above(n):n,v=h<.15?.8:.62+.3*Math.min(1,l/6)+(p%4?0:.08);
    /* stairs from the note before, in quarter tones */if(was!=null&&was!==n0&&h>.35){const st=Math.min(9,Math.abs(n0-was)*2),T9=Math.min(L*.35,.02*st*(1+h*.6));for(let i=0;i<=st;i++)set(mh(was+(n0-was)*i/st),a+T9*i/st);}else set(mh(n0),a);
    if(lean){const c=a+L*(.3+.14*h);set(mh((n0+n)/2),c-.03);set(mh(n),c);}
    if(k==='q')for(let i=1;i<=5;i++)set(mh(n+i),b-(6-i)*.028);
    const fq=mh(n);if(h<.25){f.frequency.setValueAtTime(Math.min(9000,fq*6),a);G.setValueAtTime(0,a);G.linearRampToValueAtTime(v,a+.0015);G.setValueAtTime(v,b-.0015);G.linearRampToValueAtTime(0,b);}
    else{const u=Math.min(.09,L*.25)*h+.004;f.frequency.setValueAtTime(fq*2.2,a);f.frequency.linearRampToValueAtTime(Math.min(8000,fq*(3+3*h)),a+(b-a)*.5);f.frequency.linearRampToValueAtTime(fq*2,b);
      G.setValueAtTime(was==null?0:v*.35,a);G.linearRampToValueAtTime(v*(1-.3*h),a+u);G.linearRampToValueAtTime(v,a+(b-a)*.5);G.linearRampToValueAtTime(v*.35,b);
      /* it trembles, in exact steps, and more the longer it holds on */if(b-a>.55){let i=0;for(let y=a+.38;y<b-.05;y+=.045,i++)D.setValueAtTime([0,1,0,-1][i%4]*26*h*Math.min(1,i/14),y);D.setValueAtTime(0,b-.01);}}
    was=n;const nx=E.find(e=>e[0]>p);if(!nx||nx[0]>p+l+.01){G.setValueAtTime(h<.25?0:v*.35,b);G.linearRampToValueAtTime(0,b+.03);was=null;}}
  o.start(t);m.start(t);o.stop(end+.05);m.stop(end+.05);live+=2;o.onended=()=>{live-=2;g.disconnect();};}
/* bits that gather: the last two bars of a part. Clicks, then bleeps, twice as many every time, climbing through the chord, and all of them fall into place on the first beat of the next part */
function gather(X,s,t,c,big){const bl=X.bl,sp=X.sp,left=X.S.ch.length-X.i;if(left>(big?2:1))return;const N9=(big?2:1)*bl,u=((big&&left===1?bl:0)+s)/N9,r=u<.3?1:u<.62?2:u<.9?3:6,v=(big?.9:.55)*(.16+.84*u*u),k=c.length,lo=inR(X.k+c[0],53,64)-c[0];
  for(let j=0;j<r;j++){const w=u+j/r/N9,n=Math.floor(w*13)+[0,2,1,3,2,4][(s*r+j)%6],tt=t+j*sp/r,y=lo+c[n%k]+12*(n/k|0);if(u<.5||j%2===0)play(X,'deco','tg',84-(j%2)*12,tt,.02,v*.8);if(u>.2)play(X,'deco','met',Math.min(82,y),tt,.07,v);}}
/* what a robot says off the cuff, on notes of the chord */
const ADLIB=[[[0,'c',4,1],[1,'n',7,1],[2,'q',4,3]],[[0,'g',9,4]],[[0,'b',4,4]],[[0,'u',7,2],[2,'w',9,3]],[[0,'n',2,1],[1,'n',2,1],[3,'s',4,3]],[[0,'t',7,3],[3,'d',4,2]],[[0,'n',0,1],[1.5,'n',4,1],[3,'n',2,1],[4,'u',7,2]]];
const tide=(X,bar,A)=>{const [L,o]=A.br||[8,0];return .5-.5*Math.cos(TAU*(bar/L+o));};
function stepW(X,n,t){const d=X.d,bl=X.bl,s=n%bl,bar=n/bl|0,sp=X.sp;
  if(s===0){const was=X.at;newBar(X,bar,t);if(X.at!==was||!n){X.zero=n;}}
  const c=X.c,S=X.S,x=S.x,rv=X.rv&&bar>=X.rv.b0?X.rv:null,z=n-(X.zero||0),tt=t+(s&1?(d.sw||0)*sp:0),i8=X.i,hv=.92+R()*.16,lv=x.lv||{},L=X.len*bl*sp;
  if(!X.ar){X.bt={};X.ar=d.ar.map(A=>{const f=C.createBiquadFilter(),q=N.g(0,f),y=pan(A.pan||0,X.l.arp);f.type='lowpass';f.Q.value=A.q||3;lazy(f);f.connect(y);f.connect(N.g(A.h||.2,X.rs.arp));f.connect(N.g(A.e==null?.25:A.e,X.ds.arp));return{f,q};});
    X.pg=N.g(1,X.pump);X.l.fpad.disconnect();X.l.fpad.connect(X.pg);/* the arpeggios step back while a robot talks */X.ag=N.g(1,X.pump);X.l.farp.disconnect();X.l.farp.connect(X.ag);}
  /* tides */if(s%4===0)d.ar.forEach((A,i)=>{const u=tide(X,n/bl,A),l=(lv.ar?lv.ar[i]:.6)*(rv?.5:1);X.ar[i].q.gain.setTargetAtTime(l*(.3+.7*u),t,.25);X.ar[i].f.frequency.setTargetAtTime(Math.min(15000,(A.lc||420)*Math.pow(2,u*(A.oc||4))*(1+X.ee*.5)),t,.25);});
  /* the sky: wide pads and strings */
  if(s===0&&X.fresh){for(const i of [].concat(d.pad))voicing(X,'p'+i,c,i==='cho'?53:50,i==='cho'?76:72,4).forEach(m=>play(X,'pad',i,m,t,L*1.02,.55*(lv.pad==null?1:lv.pad),{a:Math.min(1.4,L*.3),r:1.4}));
    const q=(lv.str==null?.6:lv.str)*(.75+.5*X.ee);if(q&&!rv){const I=d.str||'vl';voicing(X,'s',c,62,86,3).forEach((m,i)=>play(X,'str',I,m,t,L*1.01,.18*q,{a:.5,r:1.1,to:(.6+.1*i)*q}));play(X,'str','vc',inR(X.k+c[0],36,47),t,L,.6*q,{a:.5,r:.8});if(lv.hn)play(X,'brs','hn',inR(X.k+c[2],46,60),t,L,.15,{a:.6,r:.9,to:.5*lv.hn});}}
  if(d.gt){const q=d.gt[((z-(z/bl|0)*(d.gs||0))%d.gt.length+d.gt.length)%d.gt.length],P=X.pg.gain,lo=1-(lv.gt==null?.6:lv.gt);if(q!=='.'){P.setTargetAtTime(1,tt,.012);P.setTargetAtTime(lo,tt+sp*(q==='X'?1.9:.9),.07);}}
  /* arpeggios that interlock */
  d.ar.forEach((A,i)=>{const l=lv.ar?lv.ar[i]:.6;if(l<.02)return;const ra=A.ra||1;for(let j=Math.ceil(z/ra-1e-6);j*ra<z+1-1e-6;j++){const P=A.p[(z/bl/4|0)%A.p.length]||A.p[0],q=P[j%P.length];if(q==='.')continue;const a=parseInt(q,36),k=c.length,b=inR(X.k+c[0],A.lo,A.lo+11)-c[0];note(X.ar[i].q,d.dg&&DIG[A.i]||A.i,b+c[a%k]+12*(a/k|0),(ra===1?tt:t)+(j*ra-z)*sp,sp*(A.g||1.5),(A.v||.5)*(j%(A.ac||4)?.62:1)*hv,{gate:A.gt});}});
  /* the floor */
  const B=d.bs;if(B&&(lv.bass==null||lv.bass)){const P=B.p[i8%B.p.length],q=P[s%P.length];if(q!=='.'&&q!=='-'){let l=1;while(s+l<bl&&P[(s+l)%P.length]==='-')l++;const m=inR(X.k+c[0],B.lo,B.lo+11)+(q==='8'?12:q==='5'?inR(c[2]-c[0],0,11):q==='3'?c[1]-c[0]:0);play(X,'bass',B.i,m,tt,l*sp*(B.g||.92),(B.v||.7)*(lv.bass||1)*hv,{gate:1,r:.06});}}
  const bt=lv.beat==null?1:lv.beat;if(bt&&!rv)for(const [i,P,v,gs,m] of d.beat||[]){const q=VEL[P[((z-(z/bl|0)*(gs||0))%P.length+P.length)%P.length]];if(!q)continue;play(X,i==='hat'||i==='oht'?'hat':'drum',i,m||60,tt,.3,q*v*bt*hv);if(i==='kik'){const p=X.pump.gain;p.setValueAtTime(1,tt);p.linearRampToValueAtTime(1-.3*q*bt,tt+.02);p.linearRampToValueAtTime(1,tt+Math.min(.34,sp*3));}}
  /* digital pieces: the crescendo of bits, and the one that learns */
  if(d.dg&&!rv){/* calm: no crescendo and no stroke of the drum */if(!d.calm)gather(X,s,t,c,X.sec%2===1);if(!z&&n&&!d.calm){play(X,'drum','kik',60,t,.3,1);c.slice(0,4).forEach((q,i)=>{play(X,'deco','bel',inR(X.k+q,72,84),t,1.3,.5);});}
    const Q=d.soul;if(Q){const B9=Q.n||8,g9=bar/B9|0,q=g9<Q.L.length?g9:Q.L.length-1-((g9-Q.L.length)%2?0:1),[la9,lb9,h9]=Q.L[q],ps=(bar%B9)*bl+s,CH=p=>{const i=Math.min(S.ch.length-1,X.i+((s+p)/bl|0));return X.i+((s+p)/bl|0)<S.ch.length?chord(X.M,S.ch[i]):c;};
      for(const [w,l] of [[Q.a,la9],[Q.b,lb9]])if(l)for(const e of lines9(l,bl))if(Math.floor(e.at)===ps){const z9=e.e[e.e.length-1];for(const k9 in X.bt)if(k9[0]!=='*'){const V9=VO[k9].g,Y=X.bt[k9].gain;Y.setTargetAtTime(V9*.3,t,.04);Y.setTargetAtTime(V9,t+(z9[0]+z9[3])*sp,.25);}X.ag.gain.setTargetAtTime(.5,t,.05);X.ag.gain.setTargetAtTime(1,t+(z9[0]+z9[3])*sp,.3);feel(X,w,e.e,tt+(e.at%1)*sp,h9,CH);}}}
  /* the robots */
  const pos=i8*bl+s;if(!rv&&x.bots)for(const w in x.bots){const P=phrases(x.bots[w][X.pass%x.bots[w].length],bl);for(const q of P)if(Math.floor(q.at)===pos){const l=q.e[q.e.length-1];X.ag.gain.setTargetAtTime(.58,t,.05);X.ag.gain.setTargetAtTime(1,t+(l[0]+l[3])*sp,.3);if(X.pass>1&&!d.calm&&R()<.22)bot(X,w,pick(ADLIB).map(e=>[e[0],e[1],e[2],e[3]]),tt+(q.at%1)*sp);else bot(X,w,q.e,tt+(q.at%1)*sp);}}
  if(S.mel&&!rv)for(const [p,a,l] of S.mel.n)if(p===pos){const I=S.mi[X.pass%S.mi.length],m=X.k+dg(X.M,a+(S.o||0))+(OCT[I]||0);play(X,'mel',I,m,tt,l*sp*.96,.42,{a:INS[I]&&INS[I][0].le?.08:.001,r:.3});}
  /* magic */
  const mq=lv.mg==null?1:lv.mg;if(mq&&!rv){if(!z&&n)for(let i=0;i<11;i++)play(X,'deco',i%2?'gl':d.run||'cel',inR(X.k+c[0],67,78)-c[0]+c[i%c.length]+12*(i/c.length|0),t+i*sp*.5,1.5,(.5-.03*i)*mq);
    for(const [i,P,lo,v] of d.mg){const q=P[z%P.length];if(q==='.')continue;const a=parseInt(q,36),k=c.length;play(X,'deco',i,inR(X.k+c[0],lo,lo+11)-c[0]+c[a%k]+12*(a/k|0),tt,2,(v||.5)*mq*hv);}}
  swell(X,s,t,bar,rv);}
const OCT={vl:12,fl:12,ob:12,cl:0,hn:-12,vc:-12,tp:0,led:0,tb:-24,gl:24,bel:12,gla:12,cel:12,kal:0,zhe:0,bia:12,hp:12,pz:0,cho:0,plk:0,vxa:-12};
const CHOP=[[[0,0],[1,0],[3,1]],[[0,2],[2,1],[3,0]],[[0,0],[3,0],[6,0]],[[0,1],[.5,1],[1,1],[1.5,1],[2,2]],[[0,0],[2,2],[4,1],[5,3]],[[1,0],[1.5,1],[2,2],[2.5,3]]];

/* ---------- orchestral manoeuvres (the user's wish) ----------
   Something fantastic comes near: SWL.p goes from 0 (far) to 1 (there), and the orchestra opens up with it, in the chords and the time of what is playing:
   trembling strings, harp, horns, a climbing line, kettledrum and cymbal. reveal(feeling) is the moment itself: on the very next eighth the bar begins anew and the whole
   orchestra plays 8 bars in the chords of that feeling, which the theme underneath follows; then all settles again */
const SWL={p:0,f:'awe'};
const RVL={
  awe:{ch:[[0,4,7],[0,4,7],[8,12,15],[10,14,17],[0,4,7],[0,4,7,14],[5,9,12],[0,4,7]],mel:'0/6 4/2 7/8|12/6 10/2 7/8|8/6 12/2 15/8|14/6 12/2 10/8|12/16|16/8 19/8|21/6 19/2 17/8|19/16'},
  mystery:{ch:[[0,3,7],[0,3,7],[1,5,8],[1,5,8],[0,3,7],[8,12,15],[6,10,13],[0,7,12]],mel:'7/12 8/4|7/16|8/12 5/4|1/16|3/8 7/8|8/12 12/4|13/8 10/8|12/16'},
  danger:{ch:[[0,3,7],[1,5,8],[0,3,7],[-1,2,5],[0,3,7],[8,12,15],[1,5,8],[0,7,12]],mel:'0/4 0/4 3/8|1/12 0/4|7/4 7/4 3/8|2/8 5/8|12/12 7/4|8/8 3/8|5/8 1/8|0/16'},
  joy:{ch:[[0,4,7],[7,11,14],[9,12,16],[5,9,12],[0,4,7],[5,9,12],[7,11,14],[0,4,7]],mel:'7/4 7/2 7/2 12/8|14/4 11/4 7/8|9/6 12/2 16/8|17/4 16/4 14/4 12/4|16/6 14/2 12/8|17/4 21/4 17/8|19/4 17/4 14/4 11/4|12/16'}};
for(const k in RVL)RVL[k].m=mel(RVL[k].mel);
function reveal(f,n){const X=T,t=now();if(!X||X.rv||!RVL[f])return;/* the next eighth that is not planned yet */while(X.n%2||X.next<t+.03){if(X.n%2===0&&X.next>=t+.03)break;step(X,X.n++,X.next);X.next+=X.sp;}
  X.n=Math.ceil(X.n/X.bl)*X.bl;const b0=X.n/X.bl|0;X.rv={f,b0,n:n||8,ch:RVL[f].ch,t:X.next};X.at=b0;X.S=X.S||section(X,'A');X.v={};X.turn=false;SWL.p=0;}
function swell(X,s,t,bar,rv){const bl=X.bl,sp=X.sp,c=X.c,L=bl*sp,P=(i,m,tt,d,v,o)=>play(X,'sw',i,m,tt,d,v*(rv?1.55:1.15),o&&o.to?Object.assign({},o,{to:o.to*(rv?1.55:1.15)}):o);
  if(!rv){const p=SWL.p;if(p<.06||X.rv)return;const H=bl>>1,f=SWL.f,dk=f==='danger';
    if(s%H===0){const d=H*sp,hi=voicing(X,'w',c,dk?57:64,dk?74:84,3),j=Math.min(hi.length,1+(p*3|0));for(let i=0;i<j;i++)P('vt',hi[hi.length-1-i],t,d*1.02,.16+.5*p*p,{a:.12,r:.25,to:.2+.56*p*p});
      if(p>.18&&f!=='danger')for(let i=0;i<4+(p*5|0);i++)P(f==='mystery'?'gla':'hp',inR(X.k+c[0],55,66)-c[0]+c[i%c.length]+12*(i/c.length|0),t+i*d/(4+(p*5|0)),1,.2+.3*p);
      if(p>.34)voicing(X,'wh',c,48,64,3).slice(0,1+(p*2.4|0)).forEach(m=>P(dk?'tb':'hn',m-(dk?12:0),t,d*1.01,.2+.4*p,{a:.15,to:.25+.5*p}));
      if(p>.3)P('ct',inR(X.k+c[0],36,47),t,d*1.02,.2+.45*p,{a:.1,r:.2});if(p>.5&&f==='mystery')hi.forEach(m=>P('cho',inR(m,55,72),t,d*1.05,.3*p,{a:.3,r:.5}));
      if(p>.62)P('tr',inR(X.k,43,54),t,d*1.01,.16+.4*p,{a:.15,to:.2+.55*p});}
    /* the line that climbs: one more step of the chord every beat */if(p>.45&&s%2===0){const k=(s/2|0)+((bar&1)?bl/2:0);P('vs',inR(X.k+c[0],55,66)-c[0]+c[k%c.length]+12*Math.min(2,k/c.length|0),t,.4,.16+.36*p);}return;}
  /* the moment itself */const q=bar-rv.b0,f=rv.f,F=RVL[f],r=X.k+c[0],fade=q<rv.n-2?1:q===rv.n-2?.72:.46,big=q===0||q===4;
  if(s===0){if(!q){P('cy',60,t,3.5,f==='mystery'?.3:.85);P('bd',60,t,1.5,f==='mystery'?.5:1);if(f!=='joy')P('go',60,t,5,f==='mystery'?.6:.5);P('bt',60,t,2,.5);}else if(big){P('cy',60,t,3,.5);P('bd',60,t,1,.8);}
    if(f!=='mystery')P('ti',inR(X.k+c[0],43,54),t,1.5,.8*fade);if(f==='danger'||q===3||q===7)P('tr',inR(X.k+c[0],43,54),t,L*.98,.25*fade,{to:q===3?.6:.3});
    if(q===3&&f!=='mystery')P('sw',60,t,L,.6,{off:Math.max(0,6-L)});
    voicing(X,'r1',c,62,86,4).forEach(m=>P(f==='mystery'||f==='danger'?'vt':'vl',m,t,L*.99,.5*fade,{a:.06,r:.5}));
    P('vc',inR(r,36,47),t,L*.99,.7*fade,{a:.05});P('cb',inR(r,28,39),t,L*.99,.62*fade,{a:.05});P('vc',inR(X.k+c[2],47,58),t,L*.99,.5*fade,{a:.05});
    if(f!=='mystery'){voicing(X,'r2',c,48,66,3).forEach(m=>P('hn',m,t,L*.96,.5*fade,{a:.04}));P('tb',inR(r,36,47),t,L*.94,.62*fade,{a:.04});P('tu',inR(r,26,37),t,L*.9,.5*fade,{a:.05});}
    if(f!=='joy')voicing(X,'r3',c,55,74,3).forEach(m=>P('cho',m,t,L*1.02,(f==='mystery'?.62:.5)*fade,{a:.18,r:.9}));}
  /* harp up, glockenspiel, running strings */if(f==='awe'||f==='joy'){if(q%2===0&&s<12)P('hp',inR(X.k+c[0],48,59)-c[0]+c[s%c.length]+12*(s/c.length|0),t,1.4,.4*fade);if(s%2===0)P('vs',inR(X.k+c[(s/2)%c.length],67,84),t,.4,.34*fade);}
  if(f==='danger'){P('cs',inR(X.k+c[s%4===0?0:s%3?0:1],36,50),t,.4,(s%4?.45:.8)*fade);if(s%8===0||s===6)P('bd',60,t,1,.6*fade);}
  if(f==='mystery'&&s%4===0)P('gla',inR(X.k+c[(s/4+q)%c.length],76,90),t,1.5,.4*fade);
  for(const [p,a,l] of F.m.n)if((p>>4)===q&&Math.round((p&15)*bl/16)===s){const m=X.k+a,d=l*L/16*.96;if(f==='awe'){P('tp',inR(m,58,79),t,d,.52*fade,{a:.03});P('hn',inR(m-12,46,64),t,d,.75*fade,{a:.03});P('vl',inR(m+12,70,91),t,d,.5*fade,{a:.05});}
    else if(f==='joy'){P('tp',inR(m,60,81),t,d,.6*fade,{a:.02});P('fl',inR(m+12,72,93),t,d,.5*fade,{a:.02});P('gl',inR(m+12,76,96),t,1,.45*fade);}
    else if(f==='danger'){P('tb',inR(m-12,36,55),t,d,.85*fade,{a:.02});P('hn',inR(m-12,43,60),t,d,.7*fade,{a:.02});}else{P('fl',inR(m,67,86),t,d,.62*fade,{a:.1});P('led',inR(m,60,80),t,d,.16*fade,{a:.2,bend:-.5,bt:.2});}}}

/* ---------- time ---------- */
let sim=null;const now=()=>sim==null?C.currentTime:sim;let old=[];
function theme(id,o){if(!C||!ready)return;o=o||{};const t=now();if(T&&T.id===id&&T.k===THEMES[id].k+(o.tr||0))return;if(T){end(T,t,o.fade||2.2);old.push(T);}T=id&&THEMES[id]?begin(id,t+(T?.35:.08),Object.assign({in:T?1.6:.6},o)):null;if(T){const q=T.sp*3;N.dly.delayTime.setTargetAtTime(Math.min(1.4,q),t,.05);N.dl2.delayTime.setTargetAtTime(Math.min(1.4,q),t,.05);}}
function run(LA){const t=now();if(!offl)old=old.filter(X=>{if(t>X.dead+.5){bury(X);return false;}return true;});if(!T)return;if(T.next<t-.25){/* he was away: on with the next bar, without a rush of notes */T.n=Math.ceil(T.n/T.bl)*T.bl;T.next=t+.05;}
  layers(T,t);while(T.next<t+LA){step(T,T.n,Math.max(t,T.next));T.n++;T.next+=T.sp;}}
/* ---------- the themes ----------
   b beats a minute, k the root (50 = D), m the scale, bl sixteenths in a bar, form the order of the parts. A part: ch one chord for every bar, mel the tune as step/length
   in sixteenths, '|' between the bars ('.' = rest), o moves it by steps. L is the melody of the whole game (LM). mi: who sings, in turn. bass, arp, arp2, spi (cellos, violins),
   dr (kick, snare, hat, open hat, tumba, bass drum, metal) are patterns of a bar each, several follow one another. Energy decides what is heard of them (TH) */
const THEMES={whale:{fn:whale,b:60,k:50,m:'min',g:1.1},
/* the first screen: the melody in full dress */
pick:{b:112,k:50,m:'mix',form:'LABLC',mi:['hn','tp','vl','led'],pad:'saw',
  A:{ch:'0 0 6 6 3 3 0 0',mel:'4/4 3/2 4/2 7/8|6/4 4/4 2/8|6/4 5/2 6/2 8/8|5/6 4/2 3/8|3/4 4/2 5/2 7/8|9/4 8/4 7/8|4/6 3/2 2/4 1/4|0/16'},
  B:{ch:'5 5 3 3 0 0 6 6',mel:'9/8 7/8|5/4 7/4 9/8|10/8 9/8|7/12 5/4|4/8 7/8|9/4 8/4 7/4 4/4|6/8 8/8|10/12 8/4'},C:{ch:'0 0 5 5 3 3 6 6'},
  bass:{i:'bas',p:['0..0..8.0..0..7.','0..0..8.0..5..7.']},arp:{i:'plk',p:['0.2.4.3.1.4.2.5.','0.2.4.6.5.4.3.2.'],lo:55},arp2:{i:'bit',p:'..4...5...3...6.',e:.5,v:.25},spi:['0.00.00.0.00.0.0','2...1...2...0.1.'],
  dr:{k:'X...x..xX...x...',s:'....X.......X...',h:'x.o.x.o.x.o.x.oo',o:'..............x.',m:'...o......o.....'}},
/* the kitchen: eating in a swing */
kitchen:{b:108,k:55,m:'mix',sw:.34,form:'ABAC',mi:['cl','pz','vxa','ob'],pad:0,str:0,brs:0,g:.9,
  A:{ch:'0 0 3 3 0 0 6 4',mel:'0/2 2/2 4/2 5/2 4/4 ./4|4/2 5/2 7/2 5/2 4/2 2/2 ./4|3/2 5/2 7/2 8/2 7/4 ./4|5/2 3/2 2/2 3/2 5/4 ./4|4/2 2/2 0/4 ./2 2/2 4/4|7/3 8/1 7/4 4/4 2/4|6/2 5/2 3/2 1/2 6/8|4/2 3/2 2/2 1/2 ./8'},
  B:{ch:'3 3 0 0 3 3 4 4',mel:'5/6 3/2 5/8|7/4 5/4 3/8|4/6 2/2 4/8|7/4 4/4 2/8|5/2 5/2 7/4 8/8|7/2 5/2 3/2 5/2 7/8|8/4 6/4 4/8|1/4 ./12'},C:{ch:'0 0 0 0 3 3 0 0'},
  bass:{i:'pz',p:['0...5...8...7...','0...3...5...8...'],lo:36,v:.9},arp:{i:'pz',p:['..2...3...2...3.','..3...2...4...2.'],lo:55,v:.5},arp2:{i:'bit',p:['............4.5.','................','....5.4.........','................'],e:.1,v:.3},
  dr:{k:'x.......x.......',s:'....o.......o..o',h:'x.xox.xox.xox.xo',t:'..o...o...o..oo.',m:'......o.........'},chop:['vxa','vxw','bit','blp'],th:{drum:[.1,.3],hat:[0,.2],bass:[-1,-.5],arp:[0,.15]}},
/* counting down and lifting off */
launch:{b:126,k:50,m:'min',form:'ALBL',mi:['hn','tp','vl'],pad:'saw',
  A:{ch:'0 0 5 5 3 3 4 4',mel:'0/12 4/4|3/8 2/4 1/4|5/12 4/4|2/16|3/12 5/4|7/8 5/8|4/8 6/8|8/12 6/4'},B:{ch:'5 6 0 0 5 6 2 4',mel:'5/4 7/4 9/8|8/4 6/4 8/8|7/8 9/4 11/4|7/16|9/4 7/4 5/8|6/4 8/4 10/8|9/8 11/8|8/16'},
  bass:{i:'bas',p:'0.00.00.0.00.0.8'},arp:{i:'plk',p:'0123123423452345',lo:50,v:.4},spi:['0.000.000.000.00','2.1.2.1.2.0.1.2.'],
  dr:{k:'X...X...X...X...',s:'....X..o....X.oo',si:'sn',h:'xoxoxoxoxoxoxoxo',b:'X.....x...x.....',m:'......o.......o.'},arc:{A:0,L:.12,B:.18}},
/* among the planets, on the way: a long straight road of light */
trip:{b:100,k:48,m:'min',form:'ABLAC',mi:['led','vl','fl','hn'],pad:['saw'],
  A:{ch:'0 0 5 57 2 2 6 6',mel:'4/12 3/2 4/2|7/16|5/12 4/2 2/2|4/16|9/12 8/2 7/2|6/8 4/8|8/12 7/2 6/2|8/16'},B:{ch:'3 3 0 0 5 5 6 6',mel:'7/4 5/4 3/8|./4 5/4 7/4 8/4|9/8 7/8|4/16|9/4 7/4 5/8|./4 7/4 9/4 11/4|10/8 8/8|6/16'},C:{ch:'0 0 2 2 5 5 3 3'},
  bass:{i:'bas',p:'0.0.0.0.0.0.0.0.',v:.6},arp:{i:'plk',p:['0.3.2.4.3.5.4.2.','0.3.2.4.5.4.3.1.'],lo:60},arp2:{i:'bel',p:'4.......6.....5.',e:.3,v:.35},spi:['0..0..0.0..0..0.','2.......1.......'],
  dr:{k:'X...x...X...x...',s:'....X.......X...',h:'..x...x...x...x.',o:'..............o.',m:'.......o........'}},
/* round the Earth */
orbit:{b:84,k:56,m:'lyd',form:'ABLC',mi:['fl','vl','bel','cl'],pad:['cho','saw'],mix:{saw:.5},
  A:{ch:'0 09 1 1 5 5 4 4',mel:'4/8 6/4 7/4|8/12 4/4|5/8 3/4 1/4|3/16|7/8 5/4 7/4|9/12 7/4|8/8 6/8|4/16'},B:{ch:'5 1 0 0 2 5 1 4',mel:'2/6 4/2 7/8|5/6 3/2 1/8|2/4 4/4 6/4 7/4|9/16|8/6 6/2 4/8|7/6 5/2 2/8|3/8 5/8|6/16'},C:{ch:'0 0 1 1 0 0 1 1'},
  bass:{i:'bas',p:'0.......0...5...',v:.55,g:.8},arp:{i:'bel',p:['0...2...4...3...','1...3...5...4...'],lo:68,v:.4},arp2:{i:'plk',p:'..2.3.4...4.3.2.',e:.3,v:.3},spi:['0.......0.......','2..1..2...1...0.'],
  dr:{k:'x.........x.....',s:'........o.......',si:'clp',h:'....o.......o.o.',m:'..o.......o.....'}},
/* the last kilometres: clock, cellos, held breath */
landing:{b:120,k:52,m:'min',form:'ABAL',mi:['hn','cl','vc'],pad:'saw',
  A:{ch:'0 0 09 0 5 5 4 4',mel:'0/16|./8 2/8|1/16|./16|5/16|./8 4/4 2/4|6/16|1/16'},B:{ch:'5 57 6 6 0 0 0 0',mel:'7/8 5/8|4/16|8/8 6/8|3/16|4/8 7/8|9/16|7/16|./16'},
  bass:{i:'ree',p:'0---------------',lo:28,v:.5,g:.98},arp:{i:'pz',p:['0...0...0...0...','0...0.1.0...0.1.'],lo:50,v:.6},arp2:{i:'blp',p:'4...4...4...4...',e:.05,v:.3},spi:['0.0.0.0.0.0.0.1.','..2...2...2...1.'],
  dr:{k:'X.......X.......',s:'................',h:'x...x...x...x...',b:'X.......x.......',t:'......o.......oo'},th:{spi:[.3,.5],drum:[.3,.5]}},
/* the comet and everything that only comes by once */
comet:{b:102,k:57,m:'lyd',form:'ALBC',mi:['fl','bel','vl','hp'],pad:['cho','saw'],
  A:{ch:'0 0 4 4 1 1 5 5',mel:'7/4 6/4 4/4 2/4|4/16|8/4 6/4 4/4 1/4|6/16|8/4 7/4 5/4 3/4|5/16|9/4 7/4 5/4 2/4|7/16'},B:{ch:'2 5 1 4 2 5 1 4',mel:'6/8 8/4 9/4|7/12 5/4|3/8 5/4 8/4|6/12 4/4|9/8 11/4 13/4|12/12 9/4|8/8 7/4 5/4|4/16'},C:{ch:'0 0 1 1 0 0 1 1'},
  bass:{i:'bas',p:'0..0....0..0..5.',v:.6},arp:{i:'plk',p:['6543210123456543','5432101234543210'],lo:57,v:.36},arp2:{i:'bel',p:'5.......4.......',e:.2,v:.35},spi:['0..0..0.0..0..0.','2...1...2...1...'],dr:{k:'X.......x.x.....',s:'....X.......X...',si:'clp',h:'x.x.x.x.x.x.x.x.',m:'.....o....o.....'}},
/* inside the space stations: a machine hall with plants */
station:{b:96,k:48,m:'dor',form:'ABCA',mi:['cl','bel','vxi','fl'],pad:['saw'],cut:.7,brs:0,
  A:{ch:'0 0 3 3 0 0 6 6',mel:'4/4 ./4 7/4 6/4|4/8 2/8|5/4 ./4 7/4 9/4|7/8 5/8|9/4 ./4 7/4 4/4|2/8 4/8|3/4 ./4 6/4 8/4|6/16'},B:{ch:'5 2 3 0 27 6 3 4'.replace('5','3'),mel:'5/8 7/8|6/8 4/8|3/8 5/8|4/16|6/8 9/8|8/8 6/8|5/8 7/8|6/8 4/8'},C:{ch:'0 0 3 3 0 0 3 3'},
  bass:{i:'bas',p:['0..0......0.5...','0..0......0.7.8.']},arp:{i:'plk',p:['0.3...2...4.....','0.3...4...2.....'],lo:60,v:.5},arp2:{i:'bit',p:'......3.......5.',e:.2,v:.25},spi:['0..0..0...0.....','........2...1...'],dr:{k:'X..x......x.....',s:'....X.......X..o',si:'clp',h:'x.x.x.x.x.x.x.xo',m:'.o....o..o....o.',t:'..........o.....'},th:{drum:[.15,.35],hat:[.1,.3]}},
/* the museum: strings by night, and a music box that remembers */
museum:{b:72,k:58,m:'maj',form:'ABLC',mi:['vc','cl','gl','vl'],pad:0,brs:0,
  A:{ch:'0 4 5 2 3 0 3 4',mel:'4/8 2/4 4/4|8/12 6/4|7/8 5/4 7/4|4/16|5/8 3/4 5/4|4/8 2/8|3/8 5/4 7/4|6/16'},B:{ch:'5 2 3 0 5 2 1 4',mel:'7/4 9/4 7/8|6/4 4/4 2/8|5/4 7/4 5/8|4/4 2/4 0/8|9/4 7/4 5/8|6/4 9/4 6/8|8/8 5/4 3/4|4/16'},C:{ch:'0 0 3 3 0 0 3 3'},
  bass:{i:'pz',p:'0...............',lo:34,v:.8},arp:{i:'hp',p:['0.2.3.4.5.4.3.2.','0.1.3.4.5.4.3.1.'],lo:46,v:.5},arp2:{i:'bel',p:'....4.....5.....',e:.25,v:.35},dr:{h:'................',m:'................'},spi:['................','................'],th:{arp:[0,.15],bass:[0,.15],str:[.05,.25]}},
/* looking through the telescopes: almost nothing */
deep:{b:62,k:49,m:'lyd',form:'ACBC',mi:['gla','vc','bel'],pad:['cho','saw'],cut:.7,brs:0,mix:{saw:.6},
  A:{ch:'0 07 1 1 5 5 4 4',mel:'4/16|6/16|8/16|5/16|7/16|9/16|8/16|4/16'},B:{ch:'2 2 5 5 1 1 4 4',mel:'6/16|9/16|7/16|5/16|8/8 5/8|3/16|6/16|4/16'},C:{ch:'0 0 0 0 1 1 1 1'},
  bass:{i:'ree',p:'0---------------',lo:30,v:.34},arp:{i:'gla',p:['....0.......2...','..1.......3.....'],lo:68,v:.45},arp2:{i:'bel',p:'........4.......',e:.1,v:.3},dr:{h:'................'},th:{str:[.1,.35]}},
/* games against the clock */
game:{b:138,k:52,m:'min',form:'ABLA',mi:['led','tp','vxa','vl'],pad:'saw',cut:1.3,
  A:{ch:'0 0 5 5 3 3 4 4',mel:'0/2 2/2 4/2 7/2 ./2 6/2 4/4|7/2 6/2 4/4 2/8|5/2 7/2 9/2 7/2 ./2 5/2 2/4|4/2 5/2 7/4 5/8|3/2 5/2 7/2 10/2 ./2 9/2 7/4|8/2 7/2 5/4 3/8|4/2 6/2 8/2 11/2 ./2 9/2 8/4|6/4 8/4 4/8'},B:{ch:'5 6 0 0 5 6 0 4',mel:'9/4 7/4 5/4 7/4|8/4 6/4 3/8|4/4 7/4 9/4 7/4|4/16|9/4 11/4 12/8|10/4 8/4 6/8|7/8 9/8|8/8 6/8'},
  bass:{i:'bas',p:'0.00.0.00.00.0.8'},arp:{i:'bit',p:['0.2.3.2.4.2.3.2.','0.2.3.4.5.4.3.2.'],lo:64,v:.34},arp2:{i:'plk',p:'0123012301230123',e:.5,lo:52,v:.35},spi:['0.00.00.0.00.00.','2..2..1.2..2..1.'],dr:{k:'X...X...X...X...',s:'....X.......X..o',h:'x.Xxx.Xxx.Xxx.Xx',o:'..o...o...o...o.',m:'...o.....o...o..'},arc:{A:0,B:.1,L:.1}},
/* the way home, and the Earth */
home:{b:104,k:50,m:'maj',form:'LABL',mi:['hn','vl','tp','fl'],pad:['saw','cho'],
  A:{ch:'0 4 5 5 3 0 3 4',mel:'4/6 5/2 4/4 2/4|8/8 6/8|9/6 8/2 7/4 5/4|7/16|5/6 7/2 10/8|9/8 7/8|5/4 7/4 8/4 10/4|8/16'},B:{ch:'5 3 0 4 5 3 4 4',mel:'9/8 7/4 5/4|10/8 7/8|9/4 7/4 4/8|6/8 8/8|9/8 11/4 12/4|10/8 7/8|8/8 11/8|13/16'},
  bass:{i:'bas',p:'0...0.0.0...0.5.'},arp:{i:'plk',p:['0.2.3.4.5.4.3.2.','0.2.3.5.6.5.3.2.'],lo:57},arp2:{i:'bel',p:'4.......5...3...',e:.3,v:.35},spi:['0.00.0.00.00.0.0','2...1...2...1...'],dr:{k:'X...x...X...x...',s:'....X.......X...',h:'x.o.x.o.x.o.x.o.',o:'......o.......o.',b:'X...............'},arc:{L:.12,A:0,B:.1}},
};
/* ---------- the voice of the machines ----------
   Machines whistle, chirp, warble and grumble (the user's wish: in the spirit of the droids of old space films; every sound here is our own). One utterance is one oscillator whose
   pitch runs through a row of syllables, in the key of the music. who: a number that gives every machine a voice of its own. mood: talk, happy, ask, sad, busy, alarm, hello */
const SYL={up:[.11,1],dn:[.13,1],wb:[.24,1],tr:[.26,1],ow:[.2,1],st:[.06,.8],rs:[.16,.9],gl:[.15,.9],wh:[.34,1],sq:[.05,.9]},
  MOODS={talk:['st','up','tr','wb','ow','dn','sq','rs','gl','wh'],happy:['up','tr','up','ow','wb'],ask:['st','st','ow','up'],sad:['dn','wh','dn'],busy:['st','sq','st','tr','st','sq'],alarm:['up','up','up','wb','up'],hello:['ow','st','wb','up'],no:['rs','rs','dn'],tick:['sq','st']};
const voiceOf=w=>{const h=typeof w==='number'?w:hash(String(w)),r=i=>((h>>>(i*4))&15)/15;return{o:72+Math.round(r(0)*3)*4+(r(5)>.8?-12:0),w:['sine','sine','triangle','square'][(h>>>4)&3],fm:[1,1.5,2,2.76,3.5,.5][(h>>>7)%6],id:.15+r(3)*1.3,sp:.75+r(4)*.6,pan:(r(6)-.5)*1.2};};
/* the key of the moment: n-th step of a pentatonic row that fits under every theme, from note lo up */
const key=(n,lo)=>{const k=T?T.k:50,M=T?T.M:MODES.dor,P=M[1]===1?[0,2,3,4,6]:[0,1,2,4,6],b=lo+(((k-lo)%12)+12)%12;return b+dg(M,P[((n%5)+5)%5])+12*Math.floor(n/5);};
/* nearest note of the key, for a pitch the game asks for; only small steps, so that nothing changes its character */
const tune=f=>{if(!T)return f;const m=69+12*Math.log2(f/440);let b=null;for(let q=Math.floor(m)-2;q<=m+2;q++)if(T.M.includes((((q-T.k)%12)+12)%12)&&(b==null||Math.abs(q-m)<Math.abs(b-m)))b=q;return b==null?f:mh(b);};
function droid(who,mood,vol,o){if(!C||!ready)return 0;o=o||{};const V=voiceOf(who),t0=(o.t||now())+.01,c=C.createOscillator(),m=C.createOscillator(),mg=C.createGain(),g=C.createGain(),f=C.createBiquadFilter(),F=c.frequency,M=m.frequency,I=mg.gain,G=g.gain;
  let L=mood==='talk'?Array.from({length:3+(R()*5|0)},()=>pick(MOODS.talk)):(MOODS[mood]||MOODS.busy).slice();if(o.n)L=L.slice(0,o.n);if(mood==='happy'&&R()<.5)L.push('wb');c.type=V.w;f.type='lowpass';f.frequency.value=V.w==='square'?2600:5200;f.Q.value=3;
  let t=t0,k=R()*4|0;const set=(p,v,tt)=>p.setValueAtTime(v,tt),go=(p,v,tt)=>p.exponentialRampToValueAtTime(Math.max(1,v),tt);set(G,0,0);set(F,800,0);set(I,0,0);
  L.forEach((s,i)=>{let [d,a]=SYL[s];d*=(.75+R()*.5)/V.sp*(mood==='sad'?1.7:1);k+=(R()*5|0)-2;k=cl(k,-3,8);const b=mh(key(k,V.o));let x=V.id;const on=(z)=>{set(M,b*V.fm,t);set(I,b*z,t);};
    if(s==='up'){on(x*.4);set(F,b*.8,t);go(F,b*(1.9+R()*.8),t+d);}else if(s==='dn'){on(x*.5);set(F,b*1.9,t);go(F,b*(mood==='sad'?.55:.8),t+d);}else if(s==='st'){on(x*.3);set(F,b,t);}else if(s==='sq'){on(x*.2);set(F,b*2.4,t);go(F,b*2,t+d);}
    else if(s==='ow'){on(x*.5);set(F,b*.7,t);go(F,b*1.8,t+d*.4);go(F,b*.9,t+d);}else if(s==='wb'){on(x*.5);const n=Math.max(4,d/.026|0);for(let q=0;q<n;q++)set(F,b*(q&1?1.38:1)*(1+q*.018),t+q*d/n);}
    else if(s==='tr'){on(x*.3);const n=4+(R()*4|0);for(let q=0;q<n;q++)set(F,mh(key(k+pick([0,1,2,3,5]),V.o+(R()<.2?12:0))),t+q*d/n);}else if(s==='wh'){set(M,6.5,t);set(I,b*.05,t);set(F,b*.95,t);go(F,b*1.5,t+d*.3);go(F,b*(mood==='sad'?.7:1.34),t+d);}
    else if(s==='gl'){on(x*.8);set(F,b*4,t);go(F,b*.45,t+d);}else{/* a rude one */set(M,27+R()*18,t);set(I,b*.28,t);set(F,b*.36,t);go(F,b*.27,t+d);}
    set(G,0,t);G.linearRampToValueAtTime(a*vol*(s==='rs'?1.3:1),t+.006);set(G,a*vol*(s==='rs'?1.3:1),t+Math.max(.008,d-.014));G.linearRampToValueAtTime(0,t+d);t+=d+(R()<.25?.07:.014)/V.sp;});
  m.connect(mg);mg.connect(F);c.connect(f);f.connect(g);const y=pan(o.pan==null?V.pan:o.pan,o.to||N.fx);g.connect(y);const w=N.g(.5,N.fr);g.connect(w);c.start(t0);m.start(t0);c.stop(t+.02);m.stop(t+.02);c.onended=()=>{g.disconnect();w.disconnect();};return t-t0;}

/* ---------- the panels ----------
   Lamps, switches and the computer behind them. The user's wish: distinct electronic beeps, arpeggios and crescendos of them, as from an analog control panel but digital. So every instrument
   on the panel (POST) has a tone of its own, hard and dry, its own register and its place from left to right. They play in the chord of the music and on its beat.
   Between events they work to themselves (WORK): runs that answer each other, calls in Morse rhythm, two speeds against each other. cascade() is the crescendo: single beeps, then two posts, then all of them
   faster and higher, and one clear chord at the end. Lamps (lamp) have a note of their own when they come on; a lamp that keeps blinking gets quieter */
const POST=[{i:'pu',lo:79,v:.5},{i:'rg',lo:72,v:.52},{i:'pp',lo:84,v:.72},{i:'zi',lo:67,v:.5},{i:'tw',lo:76,v:.5},{i:'dn',lo:84,v:.5},{i:'bo',lo:60,v:.7}],PP=[-.8,-.45,0,.45,.8,.2,-.2];
const PB={};const ubus=i=>PB[i]||(PB[i]=(()=>{const q=N.g(1);q.connect(pan(PP[i],N.ui));q.connect(N.g(.13,N.din));q.connect(N.g(.09,N.rin));return q;})());
const grid=(t,q)=>{if(!T)return t;const u=T.sp*(q||.5),b=T.next-Math.ceil((T.next-t)/u)*u;return b<t-.001?b+u:b;};
/* n-th note of the chord that is playing, from lo up */
const ck=(n,lo)=>{const c=T&&T.c?T.c.slice(0,3):[0,3,7],k=T?T.k:50,l=c.length,b=lo+((((k+c[0]-lo)%12)+12)%12);return b+c[((n%l)+l)%l]-c[0]+12*Math.floor(n/l);};
const ublip=(ins,m,t,v,i)=>note(ubus(i==null?2:i),ins,m,t,.2,v,{}),pip=(s,n,t,v)=>{const P=POST[s];note(ubus(s),T&&T.M[4]===6&&INS[P.i+'l']?P.i+'l':P.i,ck(n,P.lo),t,.2,P.v*v,{});};
const AMB={on:false};const LAMP={},PAN={v:1,last:0,busy:0,next:0,side:1,casc:0,cn:0};
function lamp(k,on){if(!C||!ready||!on)return;const t=now(),L=LAMP[k]||(LAMP[k]={t:-9,n:0,h:hash(k)}),gap=t-L.t;L.n=Math.max(0,L.n+1-gap/7);L.t=t;if(t-PAN.last<.055||t<PAN.casc)return;let v=Math.pow(.62,L.n)*.85;if(v<.12){if(R()>.3)return;v=.12;}PAN.last=t;const h=L.h,s=h%7;if(AMB.on){note(ubus(s),POST[s].i,key((h>>>4)%6,POST[s].lo),t+.005,.2,POST[s].v*v*.8,{});return;}pip(s,(h>>>4)%6,grid(t+.012),v*PAN.v);if(h&64&&L.n<2)pip(s,(h>>>4)%6+2,grid(t+.012)+(T?T.sp*.5:.06),v*.8*PAN.v);}
const U=()=>T?T.sp:.125,ARP=[[0,1,2,3,4,5,6,7],[7,6,5,4,3,2,1,0],[0,2,1,3,2,4,3,5],[0,3,1,4,2,5,3,6],[5,3,4,2,3,1,2,0],[0,1,2,3,2,1,2,4],[0,0,3,3,1,1,4,4]];
const WORK={
  /* a run, and the answer from the other side */
  run:(t,s)=>{const q=U()/2,A=pick(ARP),B=pick(ARP),z=(s+3)%7;A.forEach((k,i)=>pip(s,k,t+i*q,.55+.06*i));B.forEach((k,i)=>pip(z,k,t+(10+i)*q,1-.06*i));pip(z,7,t+19*q,.7);return 20*q;},
  /* three posts throw a run from hand to hand across the panel */
  relay:(t,s)=>{const q=U()/2,o=[0,1,2,3,4,5];o.forEach((p,j)=>{for(let i=0;i<4;i++)pip((p+s)%7,j+i,t+(j*4+i)*q,.5+.08*j);});return 24*q;},
  /* one post calls, always the same rhythm, and is heard */
  call:(t,s)=>{const q=U(),M=pick([[0,1,2,4],[0,2,3,4,6],[0,1,4,5],[0,3,4,7]]),n=R()*4|0,z=(s+2)%7;for(let r=0;r<2;r++)for(const p of M)pip(s,n+(p===M[M.length-1]?2:0),t+(p+r*8)*q,.8);pip(z,3,t+17*q,.9);pip(z,5,t+18*q,.9);return 19*q;},
  /* three against four */
  poly:(t,s)=>{const q=U(),z=(s+4)%7;for(let i=0;i<8;i++)pip(s,i%3+(i>5?3:0),t+i*1.5*q,.6+.03*i);for(let i=0;i<6;i++)pip(z,4-i%4,t+i*2*q,.6);return 12*q;},
  /* a counter: one tone, steady as a clock, and then it jumps */
  count:(t,s)=>{const q=U();for(let i=0;i<8;i++)pip(s,i===7?4:i===3?1:0,t+i*q,i%4===3?1:.55);return 8*q;},
  /* a question of three notes, two beats of thought, the answer in double time */
  ask:(t,s)=>{const q=U(),n=R()*3|0,z=(s+3)%7;[0,1,3].forEach((k,i)=>pip(s,n+k,t+i*q,.8));for(let i=0;i<6;i++)pip(z,n+[3,2,4,3,5,6][i],t+(6+i*.5)*q,.6+.07*i);return 10*q;},
  /* the sweep of a scanner: glides of single beeps through all the posts */
  scan:(t,s)=>{const q=U()/2;for(let i=0;i<12;i++)pip([6,3,1,4,0,2][i/2|0],i,t+i*q,.4+.05*i);pip(5,7,t+13*q,1);return 16*q;},
  /* a burst of data */
  data:(t,s)=>{const o=C.createOscillator(),g=C.createGain(),n=16+(R()*14|0),a=mh(ck(3,79)),b=mh(ck(5,79));o.type='square';for(let i=0;i<n;i++)o.frequency.setValueAtTime(R()<.5?a:b,t+i*.019);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.004);g.gain.setValueAtTime(.07,t+n*.019);g.gain.linearRampToValueAtTime(0,t+n*.019+.006);o.connect(g);g.connect(ubus(s));o.start(t);o.stop(t+n*.019+.03);o.onended=()=>g.disconnect();pip((s+3)%7,4,t+n*.019+U(),.9);return n*.019+.3;}};
const WKEY=['run','run','relay','call','poly','count','ask','scan','data','run'];
/* the crescendo: len seconds to the top, which is at t+len. big: how many posts at the end; at the top a chord of bells */
function cascade(len,big,at){if(!C||!ready)return;if(AMB.on){rush(len+.6,at);return;}const t0=at||grid(now()+.03,1),q=U()/2,n=Math.max(8,Math.round(len/q)),top=t0+len,r=R()*7|0,A=pick(ARP);if(!at&&t0<PAN.casc)return;PAN.casc=top+.4;PAN.next=Math.max(PAN.next,top+2.5);PAN.cn++;
  for(let i=0;i<n;i++){const x=i/n,t=top-(n-i)*q,v=.3+.42*x*x;/* eighths, sixteenths, then everything */if(x<.28?i%4===0:x<.55?i%2===0:true)pip((r+(x<.28?0:x<.55?(i>>1)%2:i%4))%7,(i>>(x<.28?2:1))%3+(x*7|0),t,v);if(x>.5&&i%2===0)pip((r+4)%7,A[(i>>1)%8]+(x*3|0),t,v*.75);if(x>.75)pip((r+5)%7,7-(i%4)+((x-.75)*16|0),t,v*.6);}
  [[5,0],[5,2],[5,4],[2,3],[0,6]].slice(0,big||5).forEach(([s,k])=>pip(s,k,top,.62));[[2,5],[2,7]].forEach(([s,k],i)=>pip(s,k,top+(i+2)*2*q,.55-.2*i));return top-now();}
/* busy: 0 asleep, .3 strolling, 1 cockpit in full work */
function panel(busy){if(!C||!ready)return;PAN.busy=busy;const t=now();if(busy<=.02){PAN.next=Math.max(PAN.next,t+1.5);return;}if(t<PAN.next)return;PAN.side=(PAN.side+1+(R()*4|0))%7;const g=grid(t+.03,2);
  if(busy>.35&&(PAN.k=(PAN.k||0)+1)%9===6){cascade(U()*(busy>.7?32:16),4);PAN.next=t+U()*40+3;return;}
  let k=pick(WKEY);if(k===PAN.was)k=pick(WKEY);PAN.was=k;const d=WORK[k](g,PAN.side);PAN.next=t+d+(.5+R()*1.6)+(1-busy)*(4+R()*6);}
/* data on a telephone line, 11 seconds that go round without an end: the phase of a steady carrier jumps, slowly so that one hears every jump, then four phases at 75 and sixteen at 600 a second,
   the two-tone warble of an old 300 baud modem (1070 and 1270 Hz lie a minor third apart, which suits every key of ours), and the greeting, a high tone whose phase turns over. All parts are equally loud.
   The carrier is the C at 1046.5 Hz; whoever plays it sets the speed so that it is in tune */
function modem(seed,sr){const n=11*sr|0,B=C.createBuffer(1,n,sr),a=B.getChannelData(0),W=TAU*1046.5/sr,m3=Math.pow(2,.25);let z=seed;const rn=()=>(z=z*16807%2147483647)/2147483647;
  const K=[['psk',13.3,2,1.5],['qam',75,4,.8],['fsk',150,0,1],['psk',26.6,4,1.2],['hail',0,0,.55],['fsk',60,0,.9],['qam',600,16,.7],['psk',18,2,1.3],['fsk',300,0,.6],['hail',0,0,.4],['qam',110,8,.9],['psk',40,4,1.15]];let i0=0;const X9=sr*.012|0;
  K.forEach(([k,bd,N9,len],q)=>{const i1=q===K.length-1?n:Math.min(n,i0+len*sr|0),b=new Float32Array(i1-i0+X9);let p=0,ph=0,to=0,am=1,f=1,nx=0,e=0;for(let i=0;i<b.length;i++){if(k==='hail'){f=2;if(i>=nx){nx=i+sr*.11;to+=Math.PI;}}else if(i>=nx){nx+=sr/bd;if(k==='fsk')f=rn()<.5?1:m3;else{to+=(1+(rn()*(N9-1)|0))*TAU/N9;am=N9>8?.6+rn()*.8:1;}}
      /* the jump takes a moment, as the line is narrow: this is the gurgle */ph+=(to-ph)*(k==='qam'?.2:.035);p+=W*f;const v=(Math.sin(p+ph)+.3*Math.sin(2*p+2*ph)+.14*Math.sin(3*p+ph))*am;b[i]=v;e+=v*v;}
    e=.5/Math.sqrt(e/b.length);for(let i=0;i<b.length;i++){const g=Math.min(1,i/X9,(b.length-i)/X9);a[(i0+i)%n]+=b[i]*e*g;}i0=i1;});return B;}
/* both lines of data and their phaser in one loop of 22 seconds, worked out once and not all the time, as phones have better things to do: six stages turn the phase, a slow wave moves them,
   and together with the straight sound they cut wandering notches */
let MD=null,mdAsk=0;async function carrier(){if(mdAsk)return;mdAsk=1;const sr=22050,len=22,c=new OfflineAudioContext(1,len*2*sr,sr),g=(v,to)=>{const q=c.createGain();q.gain.value=v;q.connect(to);return q;},lf=c.createOscillator(),ld=c.createGain();ld.gain.value=1500;lf.frequency.value=5/22;lf.connect(ld);lf.start();const dry=g(.75,c.destination);let ap=g(.9,c.destination);
  for(let i=0;i<6;i++){const f=c.createBiquadFilter();f.type='allpass';f.frequency.value=1500*(.72+.13*i);f.Q.value=.9;ld.connect(f.detune);f.connect(ap);ap=f;}for(const [seed,v,rate] of [[7,1,1],[99,.45,.5]]){const n=c.createBufferSource(),q=g(v,ap);q.connect(dry);n.buffer=modem(seed,sr);n.loop=true;n.playbackRate.value=rate;n.connect(q);n.start(0);}
  const b=await c.startRendering(),o=C.createBuffer(1,len*sr,sr);o.copyToChannel(b.getChannelData(0).subarray(len*sr,len*2*sr),0);MD=o;}
/* the bed under it all, which the user put together by ear: base, a computer that murmurs on one level and never stops: a modem, whose phase shifts can plainly be heard (modem), and a phaser that wanders through it; hum, the current in the cabinet;
   tick, controls that each beep to themselves at short intervals, all with a beat of their own; scan, the sweep of the radar that turns past now and then. bed(lv, a) every 1/20 s:
   lv how loud, 0 is silence, a the angle of the beam on the map. It breathes: every layer swells and sinks slowly, and no two together, so that it does not tire anybody */
const TICKS=[{s:2,n:0,p:4,o:0,v:.3},{s:0,n:3,p:6,o:2,v:.26},{s:4,n:1,p:5,o:1,v:.28},{s:5,n:5,p:12,o:7,v:.5},{s:3,n:2,p:8,o:3,v:.3},{s:6,n:4,p:16,o:11,v:.5}],BL={base:1,hum:1,tick:1,scan:1};let BD=null,bt=0,bk=0,bn=0;
/* the beam itself. The user's rule: a digital sweep, never anything like wind: tones only, no noise, no hall. The turn is cut into N fine steps, each set at its exact time while the beam gets there; the pitch is high when it points up.
   A run of fine short pips (sample 19, "a keeper"), every eighth an octave lower */
const SW={N:96,w:1.6};
function scanner(t,a,on){const S=BD,N9=SW.N,q=TAU/SW.w/N9,u=(a+Math.PI/2)/TAU,ph=x=>u+(x-t)*SW.w/TAU;if(on<.03){S.st=0;return;}
  if(!(S.st>t-.1&&S.st<t+.6))S.st=t+(Math.ceil(u*N9)/N9-u)*TAU/SW.w;
  for(;S.st<t+.2;S.st+=q){const x=Math.max(S.st,t+.002),k=((Math.round(ph(S.st)*N9)%N9)+N9)%N9,up=Math.abs(1-2*k/N9);/* 1 at the top, 0 at the bottom */
    beep(S.sg,mh(key(Math.round(up*9),86)-(k%8?0:12)),x,.016,k%8?.13:.2);}}
function beep(to,f,t,d,v){const o=C.createOscillator(),g=N.g(0,to);o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.setValueAtTime(v,t+d*.45);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);o.start(t);o.stop(t+d+.005);o.onended=()=>g.disconnect();}
function bed(lv,a,amb){if(!C||!ready)return;const t=now();if(!BD){if(lv<=.02)return;const g=N.g(0,N.ui),o=(ty,f,to)=>{const n=C.createOscillator();n.type=ty;n.frequency.value=f;n.connect(to);n.start(t);return n;},F=(ty,f,q,to)=>{const n=C.createBiquadFilter();n.type=ty;n.frequency.value=f;n.Q.value=q;n.connect(to);return n;};
    const mg=N.g(0,pan(.12,g)),mf=F('lowpass',2600,.8,mg),hg=N.g(0,g),hf=F('lowpass',430,1.2,hg),sp=C.createStereoPanner?C.createStereoPanner():N.g(1),sg=N.g(0,sp);sp.connect(g);
    const og=N.g(0,pan(.12,g)),of=F('lowpass',2600,.8,og);BD={g,mg,mf,og,hg,sg,sp,st:0,o:[o('triangle',990,of),o('square',990,N.g(.28,of))],m:[],h:[o('sawtooth',55,N.g(.5,hf)),o('sawtooth',55.35,N.g(.5,hf)),o('square',110,N.g(.25,hf)),o('sine',660,N.g(.03,hg))]};bt=0;}
  if(!BD.m.length&&MD){const n=C.createBufferSource();n.buffer=MD;n.loop=true;n.connect(BD.mf);n.start(t);BD.m=[n];BD.ch=0;}
  const wv=(p,q)=>.5+.5*Math.sin(t/p*6.283+q);if(a!=null&&!front()&&amb&&lv>.02)turn(a,false);if(ab9(BD.lv,lv)){BD.lv=lv;BD.g.gain.setTargetAtTime(lv,t,lv>.02?.7:.25);}if(lv<=.02){bt=0;return;}
  BD.og.gain.setTargetAtTime(amb?0:BL.base*(.05+.018*wv(23,0)),t,.4);BD.mg.gain.setTargetAtTime(amb?BL.base*(.085+.02*wv(23,0))*(front()?.15:1):0,t,.4);BD.hg.gain.setTargetAtTime(BL.hum*(.15+.05*wv(31,2)),t,.25);
  /* the hum stands on the root of the music */const r=mh(33+(((T?T.k:45)-33)%12+12)%12);if(r!==BD.r){BD.r=r;[1,1.0063,2,12].forEach((q,i)=>BD.h[i].frequency.setTargetAtTime(r*q,t,.2));}
  /* the beam: brighter to the front, from side to side, two turns out of five */if(a!=null){const c=Math.cos(a),y=-Math.sin(a),fr=front(),on=fr?2.6:BL.scan*(BL.scan>1?1:cl(wv(19.6,4)*2.4-1,0,1));BD.on=on;BD.sg.gain.setTargetAtTime(on*(.8+.2*y),t,.06);scanner(t,a,on);if(BD.sp.pan)BD.sp.pan.setTargetAtTime(c*.85,t,.05);}
  /* the cockpit: a place, not a piece of music. The carrier of the modem only drifts, and changes its channel when it likes */if(amb){bt=0;if(t>(BD.ch||0)){BD.ch=t+2.5+R()*6;const f=mh(key(pick([0,0,2,3,4]),78)+(R()-.5)*.2)/1046.5;const gl9=pick([.004,.004,.12]);for(const n of BD.m)n.playbackRate.setTargetAtTime(f,t,gl9);}agents(BL.tick*lv,t);return;}
  const q=U();if(!bt||bt<t-.5){bt=grid(t+.03);}while(bt<t+.22){/* the murmur: always sounding, only its tone jumps */if(bk%2===0||R()<.45){const m=ck(0,78),f=mh(pick([m,m,m,m-2,ck(1,78),ck(2,78)]));for(const n of BD.o)n.frequency.setValueAtTime(f,bt);}
    TICKS.forEach((K,i)=>{if((bk+K.o)%K.p===0){const w=BL.tick*lv*cl(wv(17+i*5.3,i*2.1)*1.5-.25,0,1);if(w>.06)pip(K.s,K.n,bt,K.v*w);}});bt+=q;bk++;}}
/* the machines of the cockpit, each about its own business: no beat, no melody, no bar. every: seconds between two visits, more or less; p from left to right, d how far away (duller, more room); do: what it does.
   AM.v, how busy the whole place is, wanders up and down by itself (0 to 1); rush(len) is the crescendo: more and more of them find something to do, until the moment when they all have it */
const at9=(A,t,i,n,v,d)=>note(A.bus,i,n+A.de,t,d||.2,v*A.v,{}),AG=[
  {p:-.85,d:.15,every:4.2,v:.5,do(A,t){const n=key(1,84),k=1+(R()*3|0);for(let i=0;i<k;i++)at9(A,t+i*.19,'pu',n,.8);return k*.19;}},
  {p:.8,d:.3,every:6.5,v:.5,do(A,t){at9(A,t,'dn',key(3,86),.9);if(R()<.4)at9(A,t+.31,'dn',key(2,86),.6);return .5;}},
  {p:-.4,d:.7,every:2.1,v:.5,do(A,t){at9(A,t,'pp',key(0,84),.8);return .1;}},
  {p:.45,d:.5,every:3.4,v:.45,do(A,t){const n=key(2,76);at9(A,t,'tw',n,.9);if(R()<.3)at9(A,t+.16,'tw',n,.7);return .3;}},
  {p:.15,d:.1,every:11,v:.55,do(A,t){/* a few notes up or down, and the last one hangs in the air */const n=3+(R()*4|0),q=.055+R()*.05,s=R()<.65?1:-1,o=R()*4|0;for(let i=0;i<n;i++)at9(A,t+i*q*(1+i*.04),'rg',key(o+s*i+(s<0?5:0),74),.55+.07*i);return n*q;}},
  {p:-.65,d:.45,every:9,v:.5,do(A,t){/* data: quick and uneven */const n=6+(R()*12|0),o=R()*3|0;let x=t;for(let i=0;i<n;i++){at9(A,x,'bit',key(o+pick([0,0,1,2,4]),79),.4+R()*.4);x+=.034+(R()<.2?.06:0);}return x-t;}},
  {p:.65,d:.8,every:7.5,v:.5,do(A,t){at9(A,t,'bo',key(0,60)+(R()<.5?0:3),.9);return .2;}},
  {p:-.15,d:.35,every:13,v:.5,do(A,t){/* asks, and is answered from across the room */const o=R()*3|0;at9(A,t,'zi',key(o,69),.8);at9(A,t+.13,'zi',key(o+2,69),.8);const B=AG[1];if(B.bus)at9(B,t+.6+R()*.3,'pp',key(o+4,84),.6);return 1;}},
  {p:.3,d:.25,every:5.2,v:1,do(A,t){/* relays drop */const n=1+(R()*R()*7|0);let x=t;for(let i=0;i<n;i++){clk(A,'relay',x,.2+R()*.2,.8+R()*.5);x+=.02+R()*.07;}if(n>3)clk(A,'notch',x+.03,.2,.8);return x-t;}},
  {p:-.75,d:.6,every:17,v:1,do(A,t){/* a strip of paper is printed */const n=14+(R()*16|0);let x=t;for(let i=0;i<n;i++){clk(A,'key',x,.13+R()*.08,1.7+R()*.3);x+=.058+(R()<.12?.16:0);}clk(A,'up',x+.1,.3,.6);return x-t;}},
  {p:.9,d:.5,every:15,v:1,do(A,t){/* a tape turns to its place */clk(A,'motor',t,.16,.9+R()*.6);if(R()<.5)clk(A,'motor',t+.9,.12,1.3);return 1.2;}},
  {p:0,d:.9,every:19,v:1,do(A,t){/* something heavy, rooms away */clk(A,'thump',t,.3,.6+R()*.3);clk(A,'steel',t+.01,.13,.5);return .4;}}];
function clk(A,n,t,v,r){if(!MP.micro)parts();const s=C.createBufferSource(),g=N.g(v,A.bus);s.buffer=MP['a_'+n]||MP[n];s.playbackRate.value=r||1;s.connect(g);s.start(t);s.onended=()=>g.disconnect();}
const AM={v:.3,to:.3,nx:0,t:0,r0:0,top:0};
function rush(len,at){const t=at||now();if(AM.top>t)return;AM.r0=t;AM.top=t+len;AM.hit=0;}
function agents(lv,t){const dt=cl(t-AM.t,0,.2);AM.t=t;if(t>AM.nx){AM.nx=t+7+R()*16;AM.to=R()<.25?.05:.15+R()*.85;}AM.v+=(AM.to-AM.v)*dt/4;let m=.3+1.5*AM.v*AM.v,loud=.62+.38*AM.v;const ru=AM.top>t?cl((t-AM.r0)/(AM.top-AM.r0),0,1):0;if(ru){m=m*(1-ru)+.8+13*ru*ru*ru;loud=.5+1*ru;}
  AG.forEach((A,i)=>{if(!A.bus){const f=C.createBiquadFilter(),q=N.g(1-.6*A.d,pan(A.p,N.ui));f.type='lowpass';f.frequency.value=9000*Math.pow(1-A.d*.82,1.5);f.connect(q);f.connect(N.g(.05+.4*A.d,N.rin));A.bus=f;A.de=(R()-.5)*.24;A.nx=t+R()*A.every*1.2;}
    if(AM.top&&t>=AM.top-.1&&!AM.hit){if(i===AG.length-1){AM.hit=1;AM.v=.03;AM.to=.1;AM.nx=t+6;clk(AG[8],'clunk',AM.top,.5);for(const [k,n,o] of [[1,'dn',0],[1,'dn',2],[4,'rg',3],[2,'pp',5],[7,'zi',0]])at9(AG[k],AM.top+R()*.05,n,key(o,n==='zi'?62:79),1);for(const B of AG)B.nx=AM.top+1.5+R()*B.every;}return;}
    if(ru&&A.every<=12&&A.nx>t+1.6*A.every/m)A.nx=t+R()*1.2*A.every/m;if(t<A.nx)return;/* in a rush the long stories stay away */if(ru>.3&&A.every>12){A.nx=AM.top+2+R()*A.every;return;}const v=A.v;A.v=v*loud*Math.sqrt(lv)*(.7+R()*.45);const l=A.do(A,t+.01+R()*.045);A.v=v;A.nx=t+l+A.every*(.25+R()*R()*2.1)/m;});}
const ab9=(a,b)=>a==null||Math.abs(a-b)>.01;
/* a mark on the map lights up as the beam goes over it, and every kind has its own voice: found a glassy ding, not found yet a question of two notes, a part a little run upwards, the launch base a low double beep,
   a film a buzz, he himself a clean pip. x and y: where on the map, -1 to 1. On the large map (FR) it is all in front, on the small dial it belongs to the symphony and rests with the scanner */
const chk=(n,lo)=>ck(n,lo);const EC={},PK={ok:[[0,'dn',0,1]],new:[[0,'tw',0,.7],[.5,'pu',2,.6]],part:[[0,'pu',0,.6],[.5,'pu',1,.65],[1,'pp',3,.9]],pad:[[0,'bo',-3,1],[1,'bo',-3,.8]],film:[[0,'zi',0,.7],[1,'zi',1,.6]],me:[[0,'pp',4,.9]]};let ecT=-9,FR=-9;const DB={},dry9=i=>DB[i]||(DB[i]=pan(PP[i],N.ui));const front=()=>now()-FR<.3;
function ping(k,kind,x,y){if(!C||!ready||!offl&&muted)return;const t=now(),f=front();if(t-(EC[k]||-9)<2||!f&&(t-ecT<.07||!BD||!(BD.lv>.05)||!(BD.on>.15)))return;EC[k]=ecT=t;const v=f?.85:BD.on*.34*Math.sqrt(BD.lv),n=Math.round(2-cl(y||0,-1,1)*3),u=.075,ck=AMB.on?key:chk,bus=dry9(x>.6?4:x>.2?3:x<-.6?0:x<-.2?1:2);for(const [p,i,d,q] of PK[kind]||PK.ok){if(!f&&p)break;note(bus,i,ck(n+d,i==='bo'?62:79),t+.004+p*u,.25,v*q,{});}
  if(f){/* and its sonar return from the depth */const d=cl(Math.hypot(x,y),0,1);sonar(.17-.09*d,t+.09+.38*d,{d,x,y});}}

/* the sonar (the user's wish): a deep round ping each time the beam comes past the top, which dies away in water: the tone sinks a little, trembles against a twin, and its echoes come back later and darker. No hall: its tail sounds like breath.
   The marks answer after it, near ones soon and bright, far ones late and dull (sonar with o.d, 0 near to 1 far). On the small dial a faint one only now and then */
let SO=null;function sonar(v,at,o){if(!C||!ready)return;const t=at||now()+.005;if(!SO){const i=N.g(1),d=C.createDelay(1.5),e=C.createDelay(1.5),f=C.createBiquadFilter(),b=N.g(.38),L=pan(-.55,N.ui),Q=pan(.55,N.ui);d.delayTime.value=.37;e.delayTime.value=.53;f.type='lowpass';f.frequency.value=800;i.connect(N.ui);i.connect(d);d.connect(f);f.connect(N.g(.5,L));f.connect(e);e.connect(N.g(.42,Q));e.connect(b);b.connect(d);
    /* the water: the echoes waver */const l=C.createOscillator();l.frequency.value=.9;const a=N.g(.0016,d.delayTime);l.connect(a);l.start();SO=i;}
  const back=!!o,d=back?o.d:0,f=mh(back?key(2-Math.round(o.y*2),74):key(0,67)),len=back?.5+.5*d:1.7,g=N.g(0,back?pan(o.x*.8,SO):SO);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(back?.008+.02*d:.014));g.gain.setTargetAtTime(0,t+.05,len/4.2);
  for(const [q,w] of back?[[1,.8],[1.004,.3],[2,.16*(1-d)]]:[[1,.75],[1.0035,.4],[.5,.35],[2,.07]]){const n=C.createOscillator();n.frequency.setValueAtTime(f*q*1.012,t);n.frequency.exponentialRampToValueAtTime(f*q*.985,t+len);n.connect(N.g(w,g));n.start(t);n.stop(t+len*1.25);if(q===1)n.onended=()=>g.disconnect();}}
let swA=0,swT=0,snN=0;const turn=(a,big)=>{/* past the top */const k=Math.floor((a+Math.PI/2)/TAU);if(k===swT)return;swT=k;if(big)sonar(.27);else if(BD&&BD.on>.3&&++snN%2===0)sonar(.1*Math.sqrt(BD.lv));};
const sweep=a=>{FR=now();/* the angle may come as it is or within one turn */if(a<swA-Math.PI){swT=-9;}swA=a;turn(a,true);};

/* ---------- inside a space station ----------
   The user's wish: electronic blips and radar, computers, vacuum tubes, and space vibrations running through the structure; each station a place of its own, by age and country. This is the place; the computer that sings to itself is its music (THEMES, st-...).
   habitat(id, lv, t) every 1/20 s. No noise as in wind or breath: tones, struck metal and relays only.
   HAB: hum the mains, tube / dig how much of valves and of digital beeps, rel relays and teleprinters, mt metal that warms and cools, hull the lowest tone of the structure in Hz, rad seconds between two calls of the radar */
const HAB={mir:{hum:50,tube:1,dig:.35,rel:1,mt:1,hull:41,rad:5.6},
  /* the Soviet ones: valves, relays, creaks. Salyut 1 keeps quiet. Salyut 7 is frozen: only its metal speaks, until the batteries are joined (sal7w) */
  sal1:{hum:50,tube:.6,dig:.05,rel:.3,mt:.45,hull:38,rad:9},sal3:{hum:50,tube:.9,dig:.3,rel:1.6,mt:.8,hull:44,rad:3.6},sal4:{hum:50,tube:1,dig:.35,rel:.7,mt:.7,hull:40,rad:6.4},sal5:{hum:50,tube:1.3,dig:.15,rel:.8,mt:1.2,hull:36.5,rad:7},
  sal6:{hum:50,tube:.9,dig:.45,rel:1.2,mt:.8,hull:43,rad:5},sal7:{hum:50,tube:.12,dig:.03,rel:.1,mt:1.9,hull:34.5,rad:11},sal7w:{hum:50,tube:.9,dig:.35,rel:1,mt:1.1,hull:39,rad:5.8},
  /* the American ones */sky:{hum:60,tube:.35,dig:.5,rel:.9,mt:.9,hull:37,rad:5.2},sts:{hum:100,tube:.05,dig:.9,rel:.5,mt:.45,hull:52,rad:4.4},
  /* the Chinese ones and the ISS: clean and digital */tg1:{hum:50,tube:0,dig:1,rel:.2,mt:.4,hull:55,rad:4.8},tg2:{hum:50,tube:0,dig:.7,rel:.12,mt:.35,hull:49,rad:6},tian:{hum:50,tube:0,dig:1.1,rel:.15,mt:.35,hull:46,rad:5.2},iss:{hum:60,tube:.1,dig:1.1,rel:.3,mt:.6,hull:44,rad:4.6}};
/* d: completely digital (DAG in place of HAG), from su, us, cn or eu. the music of Mir stays as it was loved (21 to 24), only its crickets are gone */
for(const [c,l] of [['su','mir sal1 sal3 sal4 sal5 sal6 sal7 sal7w'],['us','sky sts'],['cn','tg1 tg2 tian'],['eu','iss']])for(const k of l.split(' '))HAB[k].d=c;HAB.sal1.calm=1;
let HB=null;
/* struck: a row of partials [times f, loud, seconds] */
function struck(to,f,P,t,v,at){const g=N.g(v,to);let l=null,m=0;for(const [k,a,d] of P){const o=C.createOscillator(),e=N.g(0,g);o.frequency.value=f*k;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a,t+(at||.003));e.gain.setTargetAtTime(0,t+(at||.003),d/4);o.connect(e);o.start(t);o.stop(t+d*1.6);if(d>m){m=d;l=o;}}if(l)l.onended=()=>g.disconnect();}
const HULL=[[1,1,5],[1.51,.5,4],[2.32,.34,3.2],[3.41,.2,2.2],[4.9,.1,1.4]],GLASS=[[1,1,.9],[2.73,.4,.45],[5.1,.16,.2]],BEAM=[[1,1,.5],[2.76,.5,.26],[5.4,.3,.12]];
/* [the more of what, seconds between, what happens] */
const HAG=[
  ['hull',11,(H,t,p)=>{/* something far away knocks, and the whole house answers, from one end to the other */const f=H.hull*pick([1,1.12,1.33]),s=p<0?-1:1;struck(pan(s*.7,HB.r),f*2,HULL,t,.16,.02);struck(pan(0,HB.r),f*2.98,HULL,t+.35,.09,.09);struck(pan(-s*.7,HB.r),f*2.01,HULL,t+.75,.09,.16);}],
  ['mt',8,(H,t,p)=>{/* metal warms in the Sun: ticks that come slower and slower */let x=t,q=.05+R()*.05;const f=380+R()*700,n=3+R()*7|0,to=pan(p,HB.r);for(let i=0;i<n;i++){struck(to,f*(1+.03*i),BEAM,x,.07+R()*.08,.001);x+=q;q*=1.25+R()*.3;}}],
  ['mt',19,(H,t,p)=>{/* a beam groans: a tone that sticks and slips */const o=C.createOscillator(),g=N.g(0,pan(p,HB.r)),f=C.createBiquadFilter(),f0=H.hull*(1.9+R()),d=1.3+R();f.type='bandpass';f.frequency.value=f0*5;f.Q.value=3;o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.18,t+d*.6);o.frequency.linearRampToValueAtTime(f0*.94,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(g);o.start(t);o.stop(t+d+.05);o.onended=()=>g.disconnect();}],
  ['tube',4.5,(H,t,p)=>{/* a valve rings when it is touched, and trembles */const f=mh(key(R()*5|0,84)),to=pan(p,HB.r);struck(to,f,GLASS,t,.1);struck(to,f*1.006,GLASS,t,.07);}],
  ['tube',15,(H,t,p)=>{/* a cabinet wakes: its valves glow up one after another, and the tone climbs with them */const o=C.createOscillator(),g=N.g(0,pan(p,HB.r)),a=mh(key(0,50)),d=3.4;o.type='triangle';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(a*4,t+d*.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.1,t+d*.5);g.gain.setValueAtTime(.1,t+d*.8);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);o.start(t);o.stop(t+d+.05);o.onended=()=>g.disconnect();for(let i=0;i<6;i++)struck(HB.r,mh(key(i,74)),GLASS,t+.5+i*.44,.06);}],
  ['rel',5,(H,t,p)=>{/* relays and a teleprinter */const n=4+R()*12|0;let x=t;for(let i=0;i<n;i++){clk({bus:HB.r},'relay',x,.16+R()*.14,.75+R()*.4);x+=R()<.2?.16:.055;}if(R()<.4)clk({bus:HB.r},'clunk',x+.1,.2,.7);}],
  ['rel',17,(H,t,p)=>{/* a pump turns over */for(let i=0;i<7;i++){struck(pan(p,HB.r),H.hull*(i&1?2.6:2),[[1,1,.18],[2.1,.3,.08]],t+i*.34,.22,.012);}}],
  ['dig',3,(H,t,p)=>{/* numbers go by */const n=5+R()*10|0,o=R()*4|0;for(let i=0;i<n;i++)note(ubus(R()*5|0),'bit',key(o+pick([0,1,2,2,4]),77),t+i*.048,.1,.2+R()*.16,{});}],
  ['rel',6.5,(H,t,p)=>{/* an old computer counts aloud, low and round */const n=3+R()*5|0,o=R()*3|0;for(let i=0;i<n;i++)note(ubus(1),'bo',key(o+(i*2)%5,55),t+i*.13,.2,.34,{});note(ubus(3),'dn',key(o+4,79),t+n*.13+.12,.4,.3,{});}]];
/* the digital ones. The user heard crickets in the older ones: relays and numbers at 20 a second, all on one high pitch. So nothing here repeats one pitch between 12 and 35 times a second, nothing chirps above 2 kHz, and everything sits on the grid of the music */
const hole=(to,m,t,v)=>{/* it falls into place: a click, a deep round tone, its octave */struck(to,mh(m-24),[[1,1,.5],[2,.3,.2]],t,v,.001);note(to,'dtk',84,t,.02,v*2.2,{});note(to,'dgl',m,t,.5,v*1.1,{});};
const slow9=()=>U()>.2?U()/2:U();
const DAG=[HAG[0],
  ['dig',4,(H,t,p)=>{/* a byte: eight bits, a low tone for 0 and a fifth above for 1. The Soviet machines count in fives, as a teleprinter does */const g=grid(t,.5),u=slow9(),su=H.d==='su',n=su?5:8,w=su?'SOYUZMIR':H.d==='cn'?'TIANGONG':'HELLO',b=su?48:60,to=pan(p,HB.r),q=1+(R()*3|0);for(let k=0;k<q;k++){const x=w.charCodeAt(R()*w.length|0);for(let i=0;i<n;i++){const on=x>>(n-1-i)&1,a=g+(k*(n+2)+i)*u;note(to,'dtk',on?84:72,a,.02,.5,{});note(to,'dbl',key(on?3:0,b),a,.07,on?.4:.26,{});}}}],
  ['dig',7,(H,t,p)=>{/* an electron wanders through the crystal, spins faster and faster, and drops into a hole */const u=slow9(),g=grid(t,1),L=[pan(-.7,HB.r),pan(0,HB.r),pan(.7,HB.r)],lo=H.d==='su'?60:67,P=[0,1,2,1];let k=4+(R()*3|0),x=g,i=0;const n=8+(R()*3|0)*4;for(;i<n;i++){k=cl(k+pick([-2,-1,1,2]),0,8);if(R()<.8)note(L[P[i%4]],'dbl',key(k,lo),x,.07,.3,{});x+=u;}
    /* the spin: an octave and its fifth, until they melt into one tone */const o=C.createOscillator(),e=N.g(0,L[1]),f0=mh(key(k,lo)),d=U()*12;o.type='square';let y=x,q=u;const z=x+d;let j=0;while(y<z-.01){const w=(y-x)/d;o.frequency.setValueAtTime(f0*[1,1.5,2][j++%3]*(1-.45*Math.floor(w*6)/6),y);q=Math.max(.007,u*Math.pow(.07,w*1.5));y+=q;}e.gain.setValueAtTime(0,x);e.gain.linearRampToValueAtTime(.035,x+.01);e.gain.linearRampToValueAtTime(.1,z-.02);e.gain.linearRampToValueAtTime(0,z);o.connect(e);o.start(x);o.stop(z+.02);o.onended=()=>e.disconnect();hole(L[1],key(0,72),z,.16);}],
  ['dig',10,(H,t,p)=>{/* two tones look for each other, step by step, until they are one */const g=grid(t,2),u=U(),a=mh(key(0,H.d==='su'?55:67)),to=pan(p*.5,HB.r),S9=[7,-5,4,-3,2,-1,.5,0];for(const w of [0,1]){const o=C.createOscillator(),e=N.g(0,to);o.type='triangle';S9.forEach((q,i)=>o.frequency.setValueAtTime(a*(w?Math.pow(2,q/12):1),g+i*u));e.gain.setValueAtTime(0,g);S9.forEach((q,i)=>{e.gain.setValueAtTime(.05+.01*i,g+i*u);if(i<7)e.gain.setValueAtTime(0,g+i*u+u*.6);});e.gain.setTargetAtTime(0,g+8*u,.25);o.connect(e);o.start(g);o.stop(g+8*u+1.4);o.onended=()=>e.disconnect();}hole(to,key(0,72),g+7*u,.07);}],
  ['rel',6,(H,t,p)=>{/* steps of a sequencer: 3 and 3 and 2, every click where it belongs */const g=grid(t,.5),u=slow9(),to=pan(p,HB.r),o=R()*3|0;for(let i=0;i<16;i++){const q=i%8;note(to,'dtk',q%3?72:60,g+i*u,.02,q%3?.35:.8,{});if(q%3===0)note(to,'dto',key(o+(q/3|0),45),g+i*u,.16,.3,{});}}],
  ['dig',13,(H,t,p)=>{if(H.calm)return;/* droids talk to each other, and one answers */const a=H.d+'a',b=H.d+'b',d=droid(a,pick(['ask','talk','hello']),.1,{t:grid(t,1),to:HB.r,pan:-.5});droid(b,pick(['happy','talk','busy']),.08,{t:grid(t+d+.2,1),to:HB.r,pan:.5});}],
  ['mt',15,(H,t,p)=>{/* the hull as a computer feels it: the deep tone climbs in four exact steps and comes back */const g=grid(t,4),u=U()*4,o=C.createOscillator(),e=N.g(0,HB.r);o.type='triangle';[1,1.125,1.25,1.5,1].forEach((k,i)=>o.frequency.setValueAtTime(H.hull*2*k,g+i*u));e.gain.setValueAtTime(0,g);e.gain.linearRampToValueAtTime(.2,g+u);e.gain.setValueAtTime(.2,g+4*u);e.gain.linearRampToValueAtTime(0,g+6*u);o.connect(e);o.start(g);o.stop(g+6*u+.05);o.onended=()=>e.disconnect();}]];
function habitat(id,lv,t){if(!C||!ready)return;t=t==null?now():t;const H=HAB[id];if(!HB){if(!H||lv<=.02)return;
    const g=N.g(0,N.ui),r=N.g(1.5,g);r.connect(N.g(.22,N.rin));r.connect(N.g(.16,N.din));const o=(ty,f,v,to)=>{const n=C.createOscillator();n.type=ty;n.frequency.value=f;n.connect(N.g(v,to));n.start(t);return n;},tb=N.g(0,g),lf=C.createBiquadFilter(),sh=C.createWaveShaper();lf.type='lowpass';lf.frequency.value=620;sh.curve=curve(3);sh.connect(lf);lf.connect(tb);
    /* the structure: three deep tones that beat against each other, too slow to count */const hl=N.g(0,g),hp=pan(-.25,hl),hq=pan(.25,hl);HB={id:null,g,r,tb,hl,h:[o('sine',41,.6,hp),o('sine',41.3,.6,hq),o('triangle',61.6,.22,hl),o('sine',82.9,.16,hq)],m:[o('sine',100,.5,sh),o('sine',100.4,.4,sh),o('triangle',200,.2,sh)],nx:HAG.map(a=>t+R()*a[1]*.8),rd:t+1.5,lv:0};}
  if(!H||lv<=.02){if(HB.lv){HB.lv=0;HB.g.gain.setTargetAtTime(0,t,.4);}return;}
  if(HB.id!==id){HB.id=id;[1,1.008,1.503,2.02].forEach((k,i)=>HB.h[i].frequency.setTargetAtTime(H.hull*k,t,.2));[2,2.008,4].forEach((k,i)=>HB.m[i].frequency.setTargetAtTime(H.hum*k,t,.2));}
  if(Math.abs(HB.lv-lv)>.01){HB.lv=lv;HB.g.gain.setTargetAtTime(lv*(H.d?.55:1),t,.6);}
  const w=(p,q)=>.5+.5*Math.sin(t/p*TAU+q);HB.hl.gain.setTargetAtTime(.1+.09*w(13,0)*w(31,1),t,.3);HB.tb.gain.setTargetAtTime(H.tube*(.06+.03*w(17,2)),t,.3);
  /* the radar: a double call, and what comes back */if(t>HB.rd){HB.rd=t+H.rad;const k=key(0,74);struck(HB.r,mh(k),[[1,1,.5],[2,.14,.2]],t+.02,.17);struck(HB.r,mh(k+7),[[1,1,.35]],t+.17,.11);struck(pan(.6,HB.r),mh(k),[[1,1,.4]],t+1.1+R(),.05,.02);}
  (H.d?DAG:HAG).forEach((a,i)=>{const q=H[a[0]==='hull'?'mt':a[0]]||0;if(t<HB.nx[i])return;HB.nx[i]=t+a[1]*(.4+R()*1.2)/Math.max(.15,q);if(q>.03)a[2](H,t+.02+R()*.04,(R()-.5)*1.6);});}

/* ---------- switches, buttons and keys ----------
   The user's wish: everything one flips or presses sounds as it might in Apollo, but larger than life. Then (2027-01-02, after playing): "switches need to sound like clicking things not a bump", "different sounds for different type of switches with a very satisfying sound".
   So everything here CLICKS: a small tick as the spring gives way, and a few milliseconds later the snap, bright (1 to 7 kHz), dry and over at once; letting go answers a little higher. No thud: nothing sounds below 300 Hz, except the great switch of WHERE NEXT? (knife).
   Parts (MP): a part is a struck piece of metal or plastic, a few tones that die away at their own speed, and the grain of the blow. mech(kind, on) puts them together with tiny differences, so that no press is like another:
   push a round lit button, key the computer key with its spring, cam IDENTIFY (the shutter of a sextant camera), snap the metal toggle, lock the toggle that is lifted first, rocker two beats, close the rocker CLOSE (falls over and latches), knob three notches,
   tab one notch of a selector, heavy the striped keys, cover and deep the guarded HELP, clack, play and stop the keys of the tape player, pull the handle on its ratchet, grip the hand controller, plunge the round BOOST, back going back without a key, slide the antenna. kindOf says which key is which.
   Mouse, finger, keyboard and controller all give the same: the press by control(), the letting go by up9() */
const MP={};function parts(){const sr=C.sampleRate,mk=(n,len,M,nz,fn)=>{const B=C.createBuffer(1,len*sr|0,sr),a=B.getChannelData(0);for(const [f,d,v,p] of M){const w=TAU*f/sr,k=Math.exp(-1/(d*sr));let e=v;for(let i=0;i<a.length;i++){a[i]+=Math.sin(w*i+(p||0))*e*(i<12?i/12:1);e*=k;}}
    for(const [at,d,v,lo] of nz||[]){const s=at*sr|0,k=Math.exp(-1/(d*sr));let e=v,l=0;for(let i=s;i<a.length&&e>.0004;i++){const q=R()*2-1;l+=(q-l)*lo;a[i]+=(lo<.5?l*1.6:q-l*.3)*e;e*=k;}}if(fn)fn(a,sr);let m=0;for(let i=0;i<a.length;i++){a[i]=Math.tanh(a[i]*1.5);m=Math.max(m,Math.abs(a[i]));}const f=Math.min(a.length,sr*.006|0);for(let i=0;i<a.length;i++)a[i]*=.95/m*(i>a.length-f?(a.length-i)/f:1);MP[n]=B;};
  /* a small snap switch: the one in every button */mk('micro',.06,[[1720,.0055,.55],[2630,.006,.7],[3940,.005,.6],[5650,.004,.5],[7600,.0025,.35],[690,.008,.3]],[[0,.0009,1.5,.95]]);
  /* a dome of spring steel that turns inside out */mk('dome',.08,[[1180,.009,.6],[1890,.009,.7],[3020,.007,.6],[4720,.005,.45],[610,.011,.4]],[[0,.0012,1.3,.9],[.0032,.0015,.6,.9]]);
  /* the spring gives way, just before */mk('pre',.03,[[3100,.0025,.6],[4700,.002,.5],[1500,.003,.4]],[[0,.0005,1,.95]]);
  /* the blade of a metal toggle hits its stop */mk('bat',.14,[[1310,.016,.45],[2140,.019,.6],[3190,.015,.6],[4710,.01,.5],[6650,.006,.35],[490,.011,.4]],[[0,.0011,1.5,.92],[.0045,.002,.6,.9]]);
  /* a wound spring rings after it */mk('ping',.22,[[3140,.045,.5],[3173,.04,.4],[4890,.028,.35],[6930,.014,.2]],[]);
  /* hollow plastic: rockers */mk('roc',.08,[[930,.009,.7],[1610,.009,.7],[2570,.007,.6],[4050,.004,.45],[520,.01,.35]],[[0,.0012,1.3,.9]]);
  /* one contact of a relay */mk('relay',.05,[[1520,.006,.6],[2630,.005,.6],[3890,.003,.5]],[[0,.0008,1,.9]]);
  /* one notch of a selector */mk('notch',.07,[[1290,.007,.6],[2710,.007,.7],[4020,.005,.6],[6100,.003,.3],[560,.009,.3]],[[0,.0009,1.2,.93]]);
  /* heavy metal, and the bolt that locks it */mk('steel',.35,[[521,.03,.35],[873,.04,.45],[1426,.034,.5],[2210,.026,.45],[3470,.017,.35],[5200,.008,.25]],[[0,.0014,1.4,.9],[.011,.002,.8,.9]]);
  /* what stands behind a heavy key: short and tight, a knock and no boom */mk('body',.09,[[337,.013,.8],[512,.011,.8],[790,.008,.6]],[[0,.0012,.6,.8]]);
  /* the lid of a guard */mk('lid',.14,[[840,.013,.7],[1384,.012,.7],[2215,.009,.6],[3620,.005,.5]],[[0,.0012,1.2,.92]]);
  /* a key of the tape player, wood and steel */mk('wood',.14,[[460,.01,.45],[743,.011,.75],[1180,.01,.75],[2540,.009,.6],[4100,.005,.4]],[[0,.0014,1.3,.9],[.0055,.002,.7,.9]]);
  /* the leaves of a shutter */mk('leaf',.05,[[2050,.004,.5],[3330,.004,.6],[5150,.003,.5],[7900,.002,.35]],[[0,.0022,1.2,.95]]);
  /* only the great switch */mk('thump',.5,[[176,.05,.55],[262,.035,.4]],[[0,.012,.6,.12]],(a,s)=>{let p=0;for(let i=0;i<a.length;i++){const t=i/s;p+=TAU*(46+95*Math.exp(-t*34))/s;a[i]+=Math.sin(p)*1.3*Math.exp(-t*9.5)*Math.min(1,t/.0015);}});
  /* what works by itself in the cockpit and the stations keeps the sound it had: the user loves it (clk) */mk('a_clunk',.24,[[94,.045,.9],[163,.038,.9],[246,.03,.7],[418,.018,.5],[905,.007,.35],[1340,.005,.25]],[[0,.002,1,.75],[.007,.009,.5,.25]]);mk('a_up',.1,[[610,.008,.5],[1120,.007,.5],[2150,.005,.4],[285,.015,.5]],[[0,.0015,.8,.8]]);mk('a_key',.17,[[188,.024,.8],[331,.02,.9],[782,.011,.7],[1255,.008,.5],[2480,.005,.35]],[[0,.0018,1.3,.85],[.011,.004,.7,.5]]);mk('a_relay',.05,[[1520,.006,.6],[2630,.005,.6],[3890,.003,.5],[420,.008,.4]],[[0,.0008,1,.9]]);mk('a_notch',.09,[[1090,.008,.6],[2310,.007,.6],[3420,.005,.5],[262,.02,.9],[150,.018,.5]],[[0,.0011,1.1,.85]]);mk('a_steel',.4,[[226,.07,.5],[521,.06,.45],[873,.05,.4],[1426,.035,.35],[2210,.02,.3]],[[0,.002,1.2,.8],[.016,.003,.9,.7]]);
  mk('motor',.75,[],[],(a,s)=>{let p=0,l=0;for(let i=0;i<a.length;i++){const t=i/s,r=sm(0,.28,t);p+=TAU*(34+88*r)/s;l+=(R()*2-1-l)*.18;const e=Math.min(1,t/.03)*(1-sm(.42,.75,t));a[i]+=(((p/TAU)%1-.5)*.35+Math.sin(p*7)*.16+Math.sin(p*13.02)*.07+l*(.35+.3*Math.sin(p)))*e;}});
  /* a tube slides out of a tube */mk('tube',.2,[],[],(a,s)=>{let l=0,b=0;for(let i=0;i<a.length;i++){const t=i/s,f=.16+t*1.5,n=R()*2-1;l+=f*b;b+=f*(n-l-.22*b);a[i]+=b*.5*Math.sin(Math.PI*Math.min(1,t/.19))*(.7+.3*Math.sin(TAU*95*t));}});}
/* the recordings (web/switches.js, made by sound/switches.py): a tape of real clicks, cut up here. Browsers put a little silence before an mp3, so the first click says where the tape begins */
let CK=null;const TAKE={};async function clicks(ctx){const K=window.CLK;if(!K||CK)return;const s=atob(K.b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);K.b='';const B=await new Promise((y,n)=>{const p=ctx.decodeAudioData(a.buffer,y,n);if(p&&p.then)p.then(y,n);}),x=B.getChannelData(0),sr=B.sampleRate;let o=0;while(o<x.length&&Math.abs(x[o])<.1)o++;o=o/sr-K.on;
  for(const n in K.cut){const [t,l]=K.cut[n],i=Math.max(0,Math.round((t+o)*sr)),c=C.createBuffer(1,Math.ceil(l*sr),sr),d=c.getChannelData(0);d.set(x.subarray(i,i+d.length));for(let j=0;j<20;j++)d[j]*=j/20;MP[n]=c;}CK=K.cut;}
/* the next take of several, never the same one twice in a row */const take=l=>{const a=l.split(' '),n=a.length;if(n<2)return l;const k=TAKE[l]=((TAKE[l]==null?R()*n|0:TAKE[l])+1+(n>2?R()*(n-1)|0:0))%n;return a[k];};
/* the same kinds again with the recordings in them. Each is a real thing that somebody pressed, and a part of steel or a spring under it for the weight */
const REAL=(h,on,j)=>({
  /* the button of a torch */push(){h('fl1 fl3',0,.85);h('dome',.002,.3,.95);h('body',.002,.16,1.2);},up(){h('fl2 fl4',0,.34,1.08);},
  /* a keyboard with springs under its keys */key(){h('mx1 mx2 mx3',0,.85);h('dome',.001,.24,1.1);h('ping',.003,.07,.9);},upK(){h('kb3 kb4',0,.26,1.12);},
  /* a typewriter */type(){h('tw1 tw2 tw3 tw4',0,1);h('body',.001,.24,1.1);h('bat',.002,.14,1.15);},
  /* MENU: two blades of steel, clack-clack */menu(){h('bl2 bl3',0,.8,.76);h('body',.001,.3);h('steel',.045,.12,1.3);},
  /* the shutter of an old reflex camera, mirror and all */cam(){h('cam1 cam2',0,.95);h('leaf',0,.3,.9);h('body',.034,.24,1.1);},upC(){h('cam3',0,.2,1.3);},
  /* a whole photograph: the mirror goes up, the shutter falls, and the motor winds the film on */photo(){h('cam1 cam2',0,1.25);h('leaf',0,.45,.9);h('body',.034,.3,1.1);h('leaf',.07,.3,1.15);h('wnd1 wnd2',.24,.5,1.4);},
  /* WHERE NEXT?: the film is wound on to the next picture, up to the stop */wind(){h('bat',0,.3,1.1);h('wnd1 wnd2',.012,.95,1.25);},
  /* one picture further in the projector */next(){h('tri2',0,.9,1.18);h('micro',0,.3);},
  /* the gear lever of a bicycle */tab(){h('gr1 gr2',0,.62,1.1);h('notch',0,.3);},
  /* the light switch on the wall, with the steel of a cockpit */snap(){h(on?'tg1':'tg2',0,.95,on?1:.92);h('bat',.001,.5,on?1:.84);h('ping',.003,on?.12:.08,on?.8:.68);},
  lock(){h('rt1',0,.5,1.1);h('bl1',.075,.8,on?.82:.72);h('ping',.077,.09,.85);},
  /* two beats, over the edge */rocker(){h('two',0,.8,on?1.04:.88);h('roc',.001,.34,on?.95:1.05);h('roc',on?.054:.064,.5,on?1.16:.88);},
  /* CLOSE: falls over and the latch of a heavy door catches */close(){h('app',0,.5,1.15);h('mw1',.024,.85,1.06);h('bat',.025,.3,.8);h('hit1',.05,.26,.9);},back(){h('app',0,.4,1.25);h('mw2',.02,.62,1.22);},
  /* three notches of a ratchet */knob(){h('rt1',0,.85);h('notch',0,.25);h('notch',.066,.28,1.08);},wheel(){h('rt2',0,.75);},
  /* an adding machine of 1920 does its sum */heavy(){h('ad2',0,.9,1.12);h('steel',0,.34);h('body',0,.3);h('bat',.001,.3,.8);},
  /* LAUNCH: the door falls shut, the machine turns, and the bell rings */launch(){h('shed',0,.8);h('steel',0,.5,.9);h('thump',0,.26,1.2);h('bl1',.002,.5,.8);h('ad1',.07,.75,1.15);h('bell',.44,.42);},
  knife(){h('shed',0,.85,.92);h('steel',0,.6,.8);h('bat',0,.5,.72);h('thump',0,.42,1);h('bl2',.012,.7,.82);let p=.13;for(let i=0;i<7;i++){h('tk1 tk2 tk3',p,.34-i*.03,.9+i*.06);p+=.045;}},
  cover(){h('bl4',0,.5,on===false?.9:1.06);h('lid',.002,.4,on===false?.85:1);h('hit1',.06,.4,.9);},deep(){h('rel',0,.85);h('dome',.001,.5,.84);h('body',.002,.45);h('mw3',.02,.4,1.1);},
  clack(){h('kick',0,.72,1.2);h('wood',0,.4,1.1);},play(){h('mw3',0,.85,1.06);h('wood',0,.4,.94);h('notch',.04,.3);h('motor',.07,.18);},stop(){h('wood',0,.4,1.12);h('mw2',.03,.85,1.1);},
  /* the handbrake of an old car */pull(){h('hb',0,1,1.25);h('mw2',.5,.5,1.1);},grip(){h('kb1 kb2',0,.42,1.1);},slideT(){h('tk1 tk2 tk3',0,.5);},drum(){h('tk1 tk2 tk3 ck1',0,on?.3:.14,on?.85:1.2);},
  /* choosing somebody, a world, something to eat: small, quick, a little different each time */pick(){h('hit2 hit3 app',0,.66);h('notch',.001,.3,1.1);},
  upH(){h('kick',0,.2,1.5);h('bat',0,.14,1.2);},upP(){h('app',0,.26,1.35);}});
let MX=null,mcT=-9,mcL=-9,mcK='',drT=-9;
function mech(kind,on,at){if(!C||!ready)return;if(!MP.micro)parts();if(!MX){MX=N.g(.8,N.fx);MX.connect(N.g(.1,N.fr));}const t=at||C.currentTime;mcL=t;if(!/^(up|drum)/.test(kind))mcK=kind;const q=1+(R()-.5)*.05,h=(n,d,v,r)=>{const s=C.createBufferSource(),g=N.g(v*(.92+R()*.16),MX);s.buffer=MP[take(n)];s.playbackRate.value=q*(r||1)*(1+(R()-.5)*.02);s.connect(g);s.start(t+(d||0));s.onended=()=>g.disconnect();},j=()=>R()*.004,Y={push(){h('pre',0,.3);h('micro',.008,.8);h('dome',.0085,.36,1.15);},
    key(){h('pre',0,.28,.85);h('dome',.006,.74);h('ping',.007,.1,.9);const n=3+(R()*2|0);for(let i=0,p=.062;i<n;i++){h('relay',p,.15-i*.02,.95+i*.1);p+=.021+j();}},
    cam(){h('leaf',0,.5,.85);h('micro',.004,.62,.9);h('leaf',.052,.62,1.12);h('dome',.056,.3,1.3);h('ping',.058,.06,1.4);},
    snap(){h('pre',0,.24,.8);h('bat',.011,.84,on?1:.84);h('ping',.013,on?.14:.1,on?.8:.68);h('body',.011,.2,on?1.3:1.1);h('pre',.024,.2,.7);},
    lock(){h('notch',0,.3,1.2);h('ping',.004,.06,1.3);h('bat',.07,.8,on?1.08:.9);h('ping',.072,.12,.85);h('body',.07,.2,1.2);h('micro',.086,.24,.9);},
    rocker(){h('roc',0,.46,on?.92:1.08);h('roc',.03,.8,on?1.16:.9);h('micro',.031,.34,on?1.1:.9);},
    close(){h('roc',0,.44,1.22);h('roc',.026,.74,.98);h('bat',.062,.36,.74);h('roc',.063,.56,.76);},
    knob(){for(let i=0;i<3;i++)h('notch',i*.034,.42+.12*i,.88+.08*i);h('micro',.07,.3,1.1);},
    tab(){h('pre',0,.2);h('notch',.01,.66);h('notch',.036,.2,1.3);},
    heavy(){h('pre',0,.3,.7);h('steel',.012,.72);h('bat',.012,.6,.8);h('body',.012,.55,1.05);h('wood',.058,.3,.9);h('relay',.1,.2);h('relay',.127,.17,1.1);h('relay',.15,.14,1.2);},
    /* the great switch of WHERE NEXT?: copper into copper, all of its weight, the relays behind it */knife(){h('steel',0,.8,.8);h('bat',0,.7,.72);h('thump',0,.42,1);h('body',.002,.6,.9);h('ping',.01,.12,.6);h('bat',.03,.3,.95);let p=.09;for(let i=0;i<7;i++){h('relay',p,.28-i*.025,.8+i*.06);p+=.045;}},
    cover(){h('lid',0,.5,on===false?.85:1);h('ping',.004,.1,.72);h('lid',.064,.52,1.25);},deep(){h('pre',0,.3,.8);h('dome',.011,.8,.84);h('bat',.012,.46,.9);h('body',.012,.5);h('ping',.014,.1,1.1);h('relay',.07,.22,.9);},
    clack(){h('wood',0,.74);h('bat',.005,.24,1.1);h('micro',.03,.22,.9);},play(){h('wood',0,.78,.94);h('bat',.005,.3);h('notch',.036,.34);h('motor',.06,.18);},stop(){h('wood',0,.6,1.12);h('wood',.044,.72,.88);h('bat',.046,.3,.85);},
    slide(){h('tube',0,.3,on===false?.8:1);h('bat',.085,.34,1.2);},plunge(){if(on){h('pre',0,.26,.8);h('dome',.007,.78,.9);h('bat',.008,.34,.88);h('body',.007,.4,1.15);h('ping',.01,.07,.75);}else{h('dome',0,.38,1.28);h('micro',.003,.26,1.15);}},
    drum(){h('pre',0,on?.17:.07,on?.8:1.25);},slideT(){h('notch',0,.44,1.25);},pull(){for(let i=0;i<4;i++)h('notch',i*.019,.24+.05*i,.9+.07*i);h('bat',.082,.62,.82);h('body',.082,.3);},
    grip(){h('micro',0,.3,1.12);},back(){h('notch',0,.5,1.1);h('roc',.03,.56,.84);},
    /* letting go */up(){h('micro',0,.3,1.25);},upK(){h('dome',0,.26,1.35);h('pre',.012,.1);},upH(){h('bat',0,.28,1.2);h('wood',.003,.2,1.2);},upP(){h('roc',0,.24,1.35);}};Object.assign(Y,{type:Y.key,menu:Y.lock,wind:Y.knob,next:Y.tab,wheel:Y.knob,photo:Y.cam,launch:Y.heavy,pick:Y.push,upC:Y.upK});if(CK&&X.syn!==kind)Object.assign(Y,REAL(h,on,j));(Y[kind]||(()=>{}))();}
/* whatever pushes makes no click at all (the user's wish: "no you do not need the button sound when thrusting"): BOOST, UP and DOWN, THRUST, the key of a burn. burn9: such a key is what Enter, Space or A press now */
const burn9=()=>LD.on?LD.ph==='fly'||LD.ph==='ready':!!(WK.trip&&WK.trip.ph==='space'&&/^(orb1|burn)$/.test(WK.trip.sc));
/* the third press at golf: what one hears is the ball, not the key */const teed=()=>!!(WK.golf&&/^(back|swing|fly)$/.test(WK.golf.ph));
const kindOf=b=>{const i=b.id,c=b.classList,$in=q=>!!b.closest(q);if(i==='wjump'&&teed())return'';if(c.contains('boost')&&!c.contains('gk')||/^(wdown|ldf)$/.test(i)||i==='tgo'&&burn9()||c.contains('sl')||i==='menu'/* helpGo has its own */)return'';
  if(/^(ldl|ldr)$/.test(i)||c.contains('boost'))return'grip';if($in('#mkids')/* the levers of the moons */||c.contains('rk')||c.contains('fss'))return'rocker';if(c.contains('kn'))return'knob';if(i==='kclose'||c.contains('clz'))return'close';if(i==='wquit')return'pull';if(/^(full)$/.test(i)||c.contains('fsk'))return'lock';if(c.contains('sw'))return'snap';
  if(/^(launch|tgo|ldgo)$/.test(i)||i==='wuse'&&c.contains('fire'))return'launch';if(/^(tokitchen|explore|again|lpgo|aover|mgo)$/.test(i))return'heavy';if(i==='mapgo')return c.contains('go')?'heavy':c.contains('arm')?'grip':'key';
  if(c.contains('ask')&&!$in('#wjump'))return'cam';if(c.contains('where'))return'wind';if(i==='kplay'||c.contains('tape'))return'play';if(i==='kstop')return'stop';if(/^k(rew|pause|back)$/.test(i))return'clack';if(i==='stat')return'menu';
  if($in('#ltop,#llist,#groups,.tabs')&&i!=='lx')return'tab';if(/^(lpp|lpn|vbk|vfw|lpb|lpf|mto)$/.test(i)||c.contains('sh'))return'next';if($in('#mapgrid,#pick,#looks,#foods')||c.contains('eat')||c.contains('less'))return'pick';if(/^(undo|clear|rback)$/.test(i))return'back';
  if(c.contains('inf')||$in('#fact,#fquiz,#mtalk')||/^(wstory|fgo2?|mapvr)$/.test(i))return'type';if($in('#atlas,#trip,#dtrip,#log')||i==='wuse')return'key';return'push';};
/* down: at once when the finger or the mouse goes down, or the key or the button of a controller; then a small sound as it comes up again. What works without a button on the screen clicks too */
const UPS9={key:'upK',type:'upK',menu:'upK',cam:'upC',launch:'upH',pick:'',heavy:'upH',clack:'upH',play:'upH',stop:'upH',rocker:'upP',close:'upP',push:'up',deep:'upK',back:'up'};let hold9=null;
const up9=()=>{const k=UPS9[mcK];if(k&&X.on&&!muted&&C.currentTime-mcL>.075)mech(k);};
function control(b,down){if(C&&ready&&muted&&!down&&b&&(b.id==='mute'||b.classList.contains('fss')))/* the sound comes back: that is heard too */setTimeout(()=>{if(X.on&&!muted&&C.currentTime-mcL>.2)mech('rocker',true);},90);if(!C||!ready||!X.on||muted||!b||b.disabled)return;const t=C.currentTime,k=kindOf(b);if(!k)return;if(!down&&t-mcT<1.2){mcT=-9;return;}if(down)mcT=t;if(down)pd9=true;mech(k,b.getAttribute('aria-pressed')==null?b.classList.contains('no'):b.getAttribute('aria-pressed')!=='true');}
/* is there a CLOSE in sight? */const shut9=()=>[...document.querySelectorAll('button.clz')].some(b=>b.getClientRects().length&&!b.disabled);
let pd9=false;/* a button of the controller, called by gpTick before and after the game has done with it: pad9(i, 0) remembers, pad9(i, 1) clicks if nothing did, pad9(i, 2) is letting go */
function pad9(i,w){if(!C||!ready||!X.on||muted)return;const t=C.currentTime;if(w===0)hold9={i,t,l:mcL,s:i===1&&shut9(),k:i===2?like('wuse'):i===3?like('wstory'):i===9?'menu':i===8?'key':'push'};else if(w===1){if(hold9&&hold9.l===mcL&&(i===1||i===2||i===3||i===8||i===9))mech(i===1?hold9.s?'close':'back':hold9.k);else if(hold9&&hold9.l===mcL&&i===0&&LGB.on)mech('tab');}else if(hold9&&hold9.i===i){if(mcL>=hold9.t&&t-hold9.t<5)up9();hold9=null;}}
function pressHooks(){const B=e=>e.target&&e.target.closest&&e.target.closest('button'),o={capture:true,passive:true};addEventListener('pointerdown',e=>{const b=B(e);pd9=false;if(b)control(b,true);},o);addEventListener('click',e=>{const b=B(e);if(b)control(b,false);},o);
  addEventListener('pointerup',e=>{if(pd9)up9();pd9=false;},o);
  }
/* keys that do something without a button of their own; a made-up key of the controller is seen to by pad9. index.html hands them over before anybody else gets them */let kd=null;const like=i=>{const b=document.getElementById(i);return b&&b.getClientRects().length&&kindOf(b)||'push';},KEY9=c=>c==='KeyF'?like('wuse'):c==='KeyV'?like('wstory'):/Key[THJ]/.test(c)?'menu':c==='KeyM'?'key':c==='Tab'?'tab':c==='KeyE'?'next':'push';
const keyD=e=>{if(!C||!ready)return;if(e.repeat||!e.isTrusted)return;const c=e.code,q=kd={c,t:C.currentTime,l:mcL,s:c==='Escape'&&shut9(),k:KEY9(c)};
    if(!/^(Key[FVMENTHJRKQ]|Enter|Escape|Tab)$/.test(c)||/^(INPUT|TEXTAREA)$/.test(e.target.tagName||''))return;/* once the game has done with it, whoever stopped it on the way */setTimeout(()=>{if(c==='Enter'&&burn9())return;if(X.on&&!muted&&mcL===q.l)mech(c==='Escape'?q.s?'close':'back':q.k);},0);};
const keyU=e=>{if(!e.isTrusted||!kd||kd.c!==e.code)return;if(mcL>=kd.t&&mcK!=='plunge'&&C.currentTime-kd.t<5)up9();kd=null;};

/* ---------- the club meets the ball ----------
   The user's wish (2027-01-02): the strike at golf "like hitting a golf ball, but a digital one capturing that classic hit golfball sound". strike(p, o, k): p how hard (0 to 1), o how far off the line (0 on it, 1 at the very edge), k the club (0 spoon, 1 iron, 2 driver).
   A true strike is over in half a millisecond and lives between 1.5 and 7 kHz: the crack, the hollow tock of the ball, whose pitch drops as it springs back, and the short ring of the face of the club. All of it is worked out here and then put on coarse steps, as the chips of the old golf games did (fewer moments, few levels);
   a well hit one leaves with a thin tone that falls in steps of half a note, and comes back twice from far away, as across a fairway. Off the line there is hardly any ring: lower, duller, a clack. The spoon only ticks */
const FACE9=[[1180,[[2350,.012,.3],[3720,.007,.22]]],[1620,[[3130,.03,.42],[4870,.022,.36],[6900,.011,.25]]],[1950,[[2060,.022,.3],[3420,.05,.5],[4560,.04,.42],[6240,.024,.3]]]];
function strikeA(sr,p,o,k){const good=1-o,[f0,M]=FACE9[k],n=(k&&p>.25?.62:.2)*sr|0,a=new Float32Array(n),w=new Float32Array(Math.min(n,.19*sr|0)),hold=Math.max(1,Math.round(sr/15500)),q=1-.38*o,lo=.3+.62*(.35+.65*p)*(1-.55*o);let ph=0,l=0,v=0;
  for(let i=0;i<w.length;i++){if(i%hold===0){const t=i/sr;ph+=TAU*f0*q*(.52+.75*Math.exp(-t/.0045))/sr*hold;let x=(R()*2-1)*(1.5*Math.exp(-t/.0011)+.35*Math.exp(-t/.006))+Math.sin(ph+1.3*Math.sin(ph*1.5)*Math.exp(-t/.006))*Math.exp(-t/(.011+.008*o))*(.95+.25*o);
      for(const [f,d,g] of M)x+=Math.sin(TAU*f*t)*g*(.18+.82*good)*(.4+.6*p)*Math.exp(-t/(d*(.5+.7*p)*(.35+.65*good)));if(o)x+=Math.sin(TAU*430*t)*.55*o*Math.exp(-t/.02);
      l+=(x-l)*lo;const S=18;v=Math.round(Math.tanh(l*1.5)*S)/S;}w[i]=v*(i<6?i/6:1);}
  const e=k===2?.16:k?.1:0;for(const [d,g] of [[0,1],[.105,e*p*good],[.215,e*.45*p*good]])if(g>.01){const s=d*sr|0;let m=0;for(let i=0;i<w.length&&s+i<n;i++){m+=(w[i]-m)*(d?.35:1);a[s+i]+=m*g;}}
  /* and off it goes */if(k&&p>.25&&good>.15){let h=0;const z=(.1+.11*p)*good;for(let i=.012*sr|0;i<n;i++){const t=i/sr-.012,st=Math.floor(t/.021),f=(k===2?2900:2350)*Math.pow(2,-st/12);h+=f/sr;const e=Math.min(1,t/.02)*Math.pow(1-i/n,2.2);a[i]+=(Math.abs((h%1)*4-2)-1)*z*e;}}
  let m=0;for(const x of a)m=Math.max(m,Math.abs(x));for(let i=0;i<n;i++)a[i]/=m;return a;}
function strike(p,o,k,at){if(!C||!ready)return;p=cl(p,0,1);o=cl(o,0,1);const a=strikeA(C.sampleRate,p,o,k),B=C.createBuffer(1,a.length,C.sampleRate),s=C.createBufferSource(),g=N.g((k?.3+.36*p:.2+.25*p)*(1-.2*o),N.fx);B.getChannelData(0).set(a);s.buffer=B;g.connect(N.g(.1+.12*p,N.fr));s.connect(g);s.start(at||C.currentTime);s.onended=()=>g.disconnect();}

/* ---------- the radio looks for its signal ----------
   The user's wish: before each message more of the sound of tuning in, warm and crackling, as on an old set that hunts for somebody far away. tuning(d) plays for d seconds and is then exactly on the signal:
   static that the dial sweeps through, crackles, whistles that slide down to nothing (a carrier and the oscillator of the set, as in a real receiver) and scraps of other stations (AIR), every time
   others. It ends with the whistle falling into place, a click, and a moment of quiet. Everything goes through a small loudspeaker. Gives back a function that stops it */
const MORSE={A:'.-',C:'-.-.',D:'-..',E:'.',F:'..-.',I:'..',L:'.-..',N:'-.',O:'---',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',Y:'-.--'},AIR={
  /* a few letters of Morse: FART, VELOCITY, SOS ... */
  morse(b,t,d){const f=620+R()*260,o=C.createOscillator(),g=N.g(0,b),u=.042+R()*.018;o.frequency.value=f;o.connect(g);let p=t;for(const l of pick(['FART','VELOCITY','DO IT','CAT','FUEL'])){if(l===' '){p+=u*4;continue;}for(const c of MORSE[l]){const q=c==='-'?3*u:u;if(p+q>t+d)break;g.gain.setTargetAtTime(.34,p,.003);g.gain.setTargetAtTime(0,p+q,.003);p+=q+u;}p+=2*u;}o.start(t);o.stop(t+d+.05);},
  /* somebody is talking, too far away to be understood */
  voice(b,t,d){const f0=95+R()*95,o=C.createOscillator(),sb=N.g(0,b);o.type='sawtooth';for(const [q,v] of [[1,.9],[2.6,.5]]){const f=C.createBiquadFilter();f.type='bandpass';f.Q.value=7;o.connect(f);f.connect(N.g(v,sb));let p=t;while(p<t+d){f.frequency.setTargetAtTime((380+R()*420)*q,p,.03);p+=.09+R()*.08;}}let p=t;while(p<t+d){const l=.07+R()*.12;o.frequency.setTargetAtTime(f0*(.85+R()*.45),p,.04);sb.gain.setTargetAtTime(.5+R()*.5,p,.012);sb.gain.setTargetAtTime(.04,p+l,.02);p+=l+.03+(R()<.15?.12:0);}o.start(t);o.stop(t+d+.05);},
  /* an old dance band: our own melody, on a music box and a clarinet */
  band(b,t,d){const r=52+(R()*7|0),q=.125+R()*.03,L=[0,2,4,5,4,2,7,4,5,2];L.forEach((k,i)=>{const p=t+i*q;if(p>t+d)return;const m=r+12+dg(MODES.maj,k);note(b,INS.cl?'cl':'plk',m,p,q*.9,.5,{});if(i%2===0)note(b,'bas',r-12+(i%4?7:0),p,q,.55,{});else note(b,'plk',r+7,p,q*.5,.35,{});});},
  /* teletype */
  tele(b,t,d){const o=C.createOscillator(),g=N.g(.2,b),f=900+R()*500;o.type='square';for(let p=t;p<t+d;p+=.022)o.frequency.setValueAtTime(R()<.5?f:f+170,p);o.connect(g);o.start(t);o.stop(t+d+.02);},
  /* the beep of a small satellite */
  sat(b,t,d){const o=C.createOscillator(),g=N.g(0,b),f=900+R()*300;o.type='triangle';o.frequency.value=f;for(let p=t;p<t+d;p+=.3){g.gain.setTargetAtTime(.45,p,.01);g.gain.setTargetAtTime(0,p+.15,.012);}o.connect(g);o.start(t);o.stop(t+d+.05);},
  /* the wobble of something huge: Jupiter on a short wave */
  wash(b,t,d){const o=C.createOscillator(),l=C.createOscillator(),lg=N.g(160,o.frequency),f=C.createBiquadFilter();o.type='sawtooth';o.frequency.value=260+R()*120;f.type='bandpass';f.frequency.value=900;f.Q.value=2;l.frequency.value=5+R()*6;l.connect(lg);o.connect(f);f.connect(N.g(.5,b));o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05);}};
let airN=[];
/* worn grit for an old set: hiss that breathes, crackle in clusters and now and then a pop */
function grit(s,cr){const n=C.sampleRate*s|0,B=C.createBuffer(1,n,C.sampleRate),a=B.getChannelData(0);let w=.8,l=0,k=0,c=0,cv=0;for(let i=0;i<n;i++){if(i%256===0){w+=(.45+R()*.8-w)*.06;if(R()<.012)k=R()<.3?0:cr*(.3+R());}const h=R()*2-1;l+=(h-l)*.55;if(R()<.0011*k){c=(R()<.5?-1:1)*(1.2+R()*2.6);cv=.35+R()*.6;}c*=cv;a[i]=(h*.55+l*.75)*w+c*1.5;if(R()<.0000035*cr){for(let j=0;j<400&&i+j<n;j++)a[i+j]+=3.2*Math.exp(-j/70)*Math.sin(j*.05);}}return B;}
/* the hunt, sample 12, which the user calls perfect (do not change it): a digital receiver. Chirps step around the right note, closer and faster, then a tone swings in on it, stands, and it snaps in.
   d seconds, e the moment of the lock */
function hunt(o,t,e){const d=e-t,f0=mh(ck(0,96)),n=Math.round(5+d*5),W=[];let p=0;for(let i=0;i<n;i++){const l=1-i/n*.72;W.push(l);p+=l;}const len=d*.66;let x=t;W.forEach((l,i)=>{const q=l/p*len,k=Math.pow(1-i/n,1.3),fr=f0*Math.pow(2,(i%2?-1:1)*1.25*k);o.tone(x,x+q*.72,u=>fr*Math.pow(2,(i%2?1:-1)*.55*k*u)*(1+.3*k*Math.exp(-u*9)),i%3===2?'square':'triangle',(i%3===2?.14:.34));x+=q;});
    /* swings in */o.tone(x,e-.02,u=>f0*(1+.16*Math.exp(-u*4.2)*Math.cos(u*(e-x)*TAU*17)),'triangle',.4);o.tone(x,e-.02,u=>f0*1.5*(1+.16*Math.exp(-u*4.2)*Math.cos(u*(e-x)*TAU*17+1)),'sine',.16);o.hiss(.22,.12);note(o.all,'pp',Math.round(69+12*Math.log2(f0/440)),e+.005,.2,1.25,{});note(o.all,'pp',Math.round(69+12*Math.log2(f0/440))+(T&&T.M[4]===6?12:7),e+.075,.2,1.35,{});}
function tuning(d){if(!C||!ready)return null;const t=now()+.01,e=t+d-.16,F=(ty,f,q,to,g)=>{const n=C.createBiquadFilter();n.type=ty;n.frequency.value=f;n.Q.value=q;if(g!=null)n.gain.value=g;n.connect(to);return n;},B=C._gr||(C._gr=grit(3.1,1)),all=N.g(.13,N.fx);
  /* what is high and clear goes past the small loudspeaker, hiss and stations go through it */const sh=C.createWaveShaper(),hi=N.g(1,sh),spk=F('lowpass',3400,.9,F('peaking',1450,1.4,all,5)),box=F('highpass',320,.9,spk);sh.curve=curve(1.4);sh.connect(F('highpass',420,.7,F('lowpass',7600,.7,all)));
  const noise=(to,v)=>{const n=C.createBufferSource(),g=N.g(0,to);n.buffer=B;n.loop=true;n.connect(g);g.gain.setTargetAtTime(v,t,.02);g.gain.setTargetAtTime(0,e-.015,.02);n.start(t,R()*.8);n.stop(e+.2);return g;},
   o={all,hi,noise,hiss:(v,sw)=>{const g=noise(box,v),n=C.createOscillator();n.frequency.value=1.3+R();n.connect(N.g(sw,g.gain));n.start(t);n.stop(e);},
    /* f: 0 to 1 gives the pitch */tone:(a,b,f,ty,v,to)=>{const n=C.createOscillator(),g=N.g(0,to||hi),l=b-a,c=new Float32Array(Math.max(8,l*260|0));for(let i=0;i<c.length;i++)c[i]=cl(f(i/(c.length-1)),20,12000);n.type=ty;n.frequency.setValueAtTime(c[0],a);n.frequency.setValueCurveAtTime(c,a+.001,l);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.02,l*.15));g.gain.setValueAtTime(v,b-Math.min(.02,l*.2));g.gain.linearRampToValueAtTime(0,b);n.connect(g);n.start(a);n.stop(b+.03);n.onended=()=>g.disconnect();},
    dive:(a,b,f,v)=>o.tone(Math.max(a,t+.01),b,u=>f*Math.pow(1-u,2)+45,'sine',v)};
  hunt(o,t,e);
  /* a scrap of another station, far behind */if(d>1.3){const k=pick(Object.keys(AIR)),p=t+.25+R()*(d-1.1),g=N.g(0,box);g.gain.setTargetAtTime(.22,p,.05);g.gain.setTargetAtTime(0,p+.4,.04);AIR[k](g,p,.5);}
  /* locked: the click, and the room that opens */note(all,'met',40,e,.06,1,{});note(all,'bo',60,e+.004,.2,.5,{});
  if(!offl)setTimeout(()=>{try{all.disconnect();}catch(x){}},(e-t+1.5)*1000);return()=>{try{all.gain.cancelScheduledValues(0);all.gain.setTargetAtTime(0,C.currentTime,.02);}catch(x){}};}
/* and under the voice: the same hiss and crackle, thin enough that every word stays clear. Gives back something to stop */
function underVoice(d,at){if(!C||!ready)return null;const t=at||C.currentTime+.001,g=N.g(0,N.fx),n=C.createBufferSource(),f=C.createBiquadFilter(),h=C.createBiquadFilter();f.type='lowpass';f.frequency.value=3200;h.type='highpass';h.frequency.value=500;n.buffer=C._gr||(C._gr=grit(3.1,1));n.loop=true;n.connect(f);f.connect(h);h.connect(g);g.gain.setValueAtTime(.055,t);g.gain.setTargetAtTime(.024,t+.05,.15);g.gain.setTargetAtTime(.07,t+d,.012);g.gain.setTargetAtTime(0,t+d+.1,.05);n.start(t,R());n.stop(t+d+.45);n.onended=()=>g.disconnect();return n;}

/* ---------- engines ----------
   A voice that keeps running: eng(name, how much gas 0 to 1, how fast 0 to 1) every frame; who is not asked for any more falls silent by itself.
   f root, r how far it climbs, l and ld the wobble, n wind, w the whine on top, c how bright */
const EK={buggy:{f:52,r:1.3,l:11,ld:.12,n:.1,w:7.02,wv:.09,c:520,v:.16},lander:{f:38,r:.5,l:6,ld:.3,n:.6,w:9.5,wv:.05,c:420,v:.2},probe:{f:61,r:.7,l:4.6,ld:.38,n:.22,w:6.01,wv:.12,c:640,v:.13},ship:{f:34,r:.5,l:.7,ld:.35,n:.3,w:12,wv:.025,c:360,v:.17},wing:{f:82,r:1,l:2.3,ld:.3,n:.8,w:4,wv:.03,c:900,v:.11},dock:{f:46,r:.3,l:1.3,ld:.25,n:.2,w:8.02,wv:.05,c:420,v:.1},servo:{f:110,r:1.6,l:23,ld:.2,n:.02,w:5.03,wv:.14,c:900,v:.07},/* the dish of the radio: a small smooth motor, no noise in it */dish:{f:96,r:1.3,l:6,ld:.1,n:0,w:4.02,wv:.16,c:700,v:.06}},EN={};
function eng(k,gas,speed){if(!C||!ready)return;const K=EK[k];if(!K)return;let E=EN[k];const t=now();if(!E){if(gas<.02&&speed<.02)return;const mix=N.g(1),f=C.createBiquadFilter(),g=N.g(0,N.fx),trem=N.g(1-K.ld/2,g),o=[];f.type='lowpass';f.Q.value=4;f.connect(trem);mix.connect(f);N.g(.35,N.fr);
    const os=(ty,q,v,to)=>{const n=C.createOscillator();n.type=ty;n.frequency.value=K.f*q;n.connect(N.g(v,to));n.start();o.push([n,q]);return n;};os('sawtooth',1,.5,mix);os('sawtooth',1.012,.5,mix);os('square',.5,.25,mix);const wg=N.g(1,trem);os('sine',K.w,K.wv,wg);os('triangle',K.w*1.006,K.wv*.6,wg);
    const l=C.createOscillator();l.frequency.value=K.l;l.connect(N.g(K.ld/2,trem.gain));l.start();const w=C.createBufferSource(),wf=C.createBiquadFilter(),wn=N.g(0,trem);if(!C._nz){C._nz=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const a=C._nz.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1;}w.buffer=C._nz;w.loop=true;wf.type='bandpass';wf.Q.value=.8;w.connect(wf);wf.connect(wn);w.start();E=EN[k]={o,l,w,wf,wn,f,g,K,x:0,s:0};}
  E.t=t;E.x=gas;const s=speed,q=1+K.r*(.55*s+.45*gas);for(const [n,m] of E.o)n.frequency.setTargetAtTime(K.f*m*q,t,.14);E.l.frequency.setTargetAtTime(K.l*(.7+.9*s),t,.2);E.f.frequency.setTargetAtTime(K.c*(1+2.6*gas+1.4*s),t,.12);E.wf.frequency.setTargetAtTime(500+2600*s+900*gas,t,.15);E.wn.gain.setTargetAtTime(K.n*(.25+.75*Math.max(s,gas)),t,.15);E.g.gain.setTargetAtTime(K.v*(.28+.5*gas+.3*s),t,.09);}
/* ---------- thrust ----------
   The user's wish (2027-01-02): "boosting that needs a much more vigorous thrust sound". Everything that pushes here is a fart, so this is the mightiest one there is: a rocket's roar that crackles as the real ones do (the sharp edges of its shock waves), a reed of 40 to 90 Hz that
   flaps, pushed through a small horn so that it also sounds on a phone, and a deep tone below. thrust(x) keeps it going at a strength from 0 to 1; kick(n) is the blow at each press, 1 JUMP, 2 PUFF, 3 THRUST, 4 BLAST, each longer, lower and louder than the last.
   THP: how much of each there is */
const THP={roar:.8,crack:1.1,reed:1.8,sub:.9,whine:0,f:46};let THR=null,thX=0,kcT=-9,kcN=0;const KB={};
function crackle(d){const sr=C.sampleRate,B=C.createBuffer(1,d*sr|0,sr),a=B.getChannelData(0);let l=0,m=0,w=0;for(let i=0;i<a.length;i++){const n=R()*2-1;l+=(n-l)*.06;m+=(n-m)*.35;w+=(R()-.5-w*.02)*.03;a[i]=l*2.1+m*.42*(1+w);}
  /* shock waves: up in no time, down again, a little below zero */for(let i=0;i<a.length;i+=sr*(.0015+.014*R()*R()*2)|0){const v=.25+1.1*Math.pow(R(),3),k=Math.exp(-1/(sr*(.0006+.0016*R()))),q=sr*.006|0;let e=v;for(let j=0;j<q&&i+j<a.length;j++){a[i+j]+=e*(1-j/q*1.5);e*=k;}}
  const f=sr*.05|0;for(let i=0;i<f;i++){const u=i/f;a[i]=a[i]*u+a[a.length-f+i]*(1-u);}let p=0;for(const v of a)p=Math.max(p,Math.abs(v));for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]/p*3.2);B.len=(a.length-f)/sr;return B;}
function thrust(x){if(!C||!ready)return;const t=now(),P=THP;if(!THR){if(x<.02)return;const mix=N.g(.34),sh=C.createWaveShaper(),out=N.g(0,N.fx),F=(ty,f,q,to,g)=>{const n=C.createBiquadFilter();n.type=ty;n.frequency.value=f;n.Q.value=q;if(g!=null)n.gain.value=g;n.connect(to);return n;};
    sh.curve=curve(2.4);const hs=F('highshelf',2600,.7,out,2),pk=F('peaking',420,.8,hs,4);sh.connect(pk);mix.connect(sh);N.g(.14,N.fr);const w=N.g(.16,N.fr);out.connect(w);if(!C._ck)C._ck=crackle(2.7);
    const n=C.createBufferSource(),chop=N.g(.78,mix),lp=F('lowpass',400,.6,chop),ng=N.g(0,lp);n.buffer=C._ck;n.loop=true;n.loopEnd=C._ck.len;n.connect(ng);n.start(t,R()*2);const n2=C.createBufferSource(),bp=F('bandpass',1900,.5,mix),cg=N.g(0,bp);n2.buffer=C._ck;n2.loop=true;n2.loopEnd=C._ck.len;n2.playbackRate.value=.71;n2.connect(cg);n2.start(t,R()*2);
    /* the reed: two saws through the vowels of a horn, chopped by its own flapping */const flap=N.g(.62,mix),v1=F('bandpass',190,1.6,flap),v2=F('bandpass',520,2.2,flap),v3=F('bandpass',1150,2.5,flap),rg=N.g(0);rg.connect(v1);rg.connect(N.g(.8,v2));rg.connect(N.g(.45,v3));const o=[];for(const [m,g] of [[1,.9],[1.013,.7],[.5,.6]]){const q=C.createOscillator();q.type='sawtooth';q.frequency.value=P.f*m;q.connect(N.g(g,rg));q.start(t);o.push([q,m]);}
    const lf=C.createOscillator();lf.type='triangle';lf.frequency.value=19;lf.connect(N.g(.38,flap.gain));lf.connect(N.g(.3,chop.gain));lf.start(t);const sb=C.createOscillator(),sg=N.g(0,mix);sb.frequency.value=52;sb.connect(sg);sb.start(t);const wh=C.createOscillator(),wg=N.g(0,mix);wh.type='triangle';wh.frequency.value=300;wh.connect(wg);wh.start(t);
    THR={out,lp,ng,bp,cg,rg,o,lf,sb,sg,wh,wg,n,n2,x:0,nx:0};}
  const H=THR;if(x<.02){if(!H.off){H.off=t;H.out.gain.cancelScheduledValues(t);H.out.gain.setTargetAtTime(0,t,.075);for(const [q,m] of H.o)q.frequency.setTargetAtTime(P.f*m*.6,t,.1);H.lp.frequency.setTargetAtTime(220,t,.08);/* the last of it */if(H.x>.5&&t-kcT>.25)kick(0);}else if(t-H.off>1){for(const [q] of H.o)q.stop(t);for(const k of ['n','n2','lf','sb','wh'])H[k].stop(t);if(!offl)H.out.disconnect();THR=null;}H.x=x;thX=0;return;}
  if(H.off&&t>=H.off){H.off=0;H.nx=0;}const q=x*x;H.x=x;thX=x;H.out.gain.setTargetAtTime(.2+.36*x,t,.03);H.lp.frequency.setTargetAtTime(380+2900*q,t,.07);H.ng.gain.setTargetAtTime(P.roar*(.42+.85*x),t,.05);H.bp.frequency.setTargetAtTime(1100+1500*x,t,.1);H.cg.gain.setTargetAtTime(P.crack*(.12+.95*q),t,.05);H.rg.gain.setTargetAtTime(P.reed*(1.15-.25*x),t,.04);H.sg.gain.setTargetAtTime(P.sub*(.25+.4*x),t,.05);H.wg.gain.setTargetAtTime(P.whine*.16*x,t,.2);H.wh.frequency.setTargetAtTime(340+1500*x,t,.5);
  /* it never sits still: a new pitch and another flapping every few hundredths of a second */if(t>H.nx){H.nx=t+.06+.1*R();const k=(.84+.5*R())*(1+.55*x);for(const [o,m] of H.o)o.frequency.setTargetAtTime(P.f*m*k,t,.03);H.lf.frequency.setTargetAtTime(15+R()*13+9*x,t,.03);}}
/* the blow: painted once, in two takes */
function kickBuf(n,i){const sr=C.sampleRate,d=[.3,.34,.46,.7,1.25][n],P=THP,x=[.2,.35,.55,.8,1][n],B=C.createBuffer(1,d*sr|0,sr),a=B.getChannelData(0),ck=C._ck||(C._ck=crackle(2.7)),c=ck.getChannelData(0),o=R()*sr|0;let p=0,r=0,l=0,lw=0,f=1,y=0;
  for(let j=0;j<a.length;j++){const t=j/sr,u=t/d,e=Math.pow(1-u,1.5)*Math.min(1,t/.002),b=Math.exp(-t*(15-7*x));/* the punch: a drum that falls from 210 to 50 Hz */p+=TAU*(48+165*Math.exp(-t*(34-10*x)))/sr;
    /* the fart in it: it starts high and tight and gives way */if(j%441===0){y=R()-.5;f=(n===1?118-60*u:n?104-52*u+14*Math.sin(t*23+i):70-34*u)*(1+.28*y);}r+=f/sr;const saw=(r%1)*2-1,fl=.55+.45*Math.sign(Math.sin(TAU*(17+9*x+6*y)*t+i*2)+.35);l+=(saw*fl-l)*(.16+.1*x);
    const z=c[(o+j)%c.length],g=.08+.5*x*Math.exp(-t*(9-5*x));lw+=(z-lw)*g;a[j]=Math.tanh((Math.sin(p)*1.5*b*(n?1:.2)+l*1.25*P.reed*e+(lw*1.5*P.roar+(z-lw)*.55*P.crack*b)*(.45+.9*x)*(n?1:.4)*e)*(1.1+x));}
  let m=0;for(const v of a)m=Math.max(m,Math.abs(v));const q=sr*.03|0;for(let j=0;j<a.length;j++)a[j]*=.95/m*(j>a.length-q?(a.length-j)/q:1);return B;}
function kick(n,at){if(!C||!ready)return;const t=at||C.currentTime;if(!at&&t-kcT<.12&&n<=kcN)return;kcT=t;kcN=n;const i=kcI=(kcI+1)%2,k=n+'-'+i,s=C.createBufferSource(),v=[.26,.5,.6,.78,1][n],g=N.g(v*.52,N.fx);s.buffer=KB[k]||(KB[k]=kickBuf(n,i));s.playbackRate.value=.95+R()*.1;const w=N.g(.1+.05*n,N.fr);s.connect(g);g.connect(w);s.start(t);s.onended=()=>{g.disconnect();w.disconnect();};}let kcI=0;
/* how hard he pushes just now */
function power(){const W=WK;if(W.show||paused||LGB.on||VIS.on||SCO.on)return 0;if(LD.on)return LD.ph==='fly'?cl(LD.gas>0?LD.j||0:0,0,1)*.85:0;const T=W.trip;if(T)return T.ph==='space'?T.burn>0?.95*cl(T.th||0,0,1):0:T.ph==='up'?1:W.jet?.6:0;if(otOn())return !ST.dk&&boostHeldO()&&!CARD?inSt()?/* A and G work the key of a game too: CLICK, PUMP or STEP push nobody */ST.g&&CON.c&&(CON.one?CON.c.w!=='BOOST':CON.c.nb)?0:.3:.7:0;
  if(W.ride)return cl(W.ride.j||0,0,1)*.8;return walking()&&!W.map&&W.jet>0?cl(W.jet,0,1)*[.5,.5,.58,.78,1][BOO.lv]:0;}
function thrusts(){const x=power();if(x>.25&&thX<.05&&C.currentTime-kcT>.3)kick(x>.6?3:2);thrust(x);}
function engines(){const t=now();for(const k in EN){const E=EN[k];if(t-E.t>.12&&!E.off){E.g.gain.setTargetAtTime(0,t,.18);E.off=t;}else if(t-E.t<=.12&&E.off)E.off=0;if(E.off&&t-E.off>1.4){for(const [n] of E.o)n.stop(t);E.l.stop(t);E.w.stop(t);if(!offl)E.g.disconnect();delete EN[k];}}}
/* ====================== in the game ======================
   on: everything is ready. tick() runs 20 times a second (and once every picture) and looks at the game: where() says which theme belongs to the moment and how much is going on,
   sight() whether something fantastic is near, busy() how hard the panels work */
THEMES.menu=THEMES.station;/* sample 5: the same clock and chords, but only the panel is to be heard */THEMES.five=Object.assign({},THEMES.station,{g:.0001});
/* the music of a world has the id of the world, that of a station st- and its id (web/music.js). One without a piece of its own borrows that of its planet */
const songOf=k=>k==='earth'?'home':THEMES[k]?k:typeof MINI!=='undefined'&&MINI[k]&&MINI[k].of||(WD&&WD.gas?'jupiter':'moon'),songSt=()=>THEMES['st-'+ST.id]?'st-'+ST.id:'st-mir';
/* the truly great sights, and what one feels there. Few on purpose: it has to stay something special. A new world brings its own here */
const GREAT={awe:['rise','tycho','huyg','mars-oly','mars-val','merc-cal','merc-sun','ven-max','jup-spot','jup-aur','sat-hex','sat-ring','sat-ice','ura-mir','nep-tri','titan-sat','io-jup','enceladus-alx','enceladus-sat','europa-jup','triton-nep','phobos-mar','deimos-mar','miranda-ver','miranda-ura','mimas-sat','ganymede-jup','callisto-val','callisto-jup','iapetus-sat','iapetus-rid','charon-hea','charon-arg','vesta-rhe','ceres-occ','dimorphos-dar','orb-hst','orb-webb2'],
  mystery:['hut','pit','moscow','mars-eye','mars-face','mars-noc','ven-phos','merc-ice','jup-pole','nep-eye','ura-dark','titan-kra','titan-life','europa-vos','europa-ven','enceladus-ocean','triton-unk','phobos-mon','mimas-oce','ganymede-aur','charon-unk','charon-mor','psyche-cor','p67-sig'],
  danger:['orien','mars-dev','ven-balt','ven-deep','jup-bolt','sat-storm','nep-wind','io-pele','io-tva','io-loki','miranda-rac','p67-jet','psyche-fer','bennu-par'],joy:['a11','picnic','mars-jez','sat-tub','titan-fly','enceladus-ski','phobos-jmp','miranda-jum','iapetus-sli','deimos-thr','eros-val','ryugu-omu']};
const FEEL={};for(const f in GREAT)for(const k of GREAT[f])FEEL[k]=f;
/* what one feels when a world first fills the window */
const FACE={venus:'danger',io:'danger',neptune:'mystery',uranus:'mystery',titan:'mystery',triton:'mystery',charon:'mystery',p67:'mystery',miranda:'danger',phobos:'danger',eros:'joy',moon:'awe',earth:'joy'};
const X={on:false,load:0,raw:0,who:null,film:null,e:.3,done:{},rv:-999,w:null,vm:3,vf:3,src:new Map()},STEP=[0,.38,.68,1,1.35],FXG=1.7;
const ab=Math.abs,hid=id=>{const e=document.getElementById(id);return!e||e.classList.contains('hide');},spd=()=>Math.hypot(WK.v[0]||0,WK.v[1]||0,WK.v[2]||0);
/* the same whale everywhere, a little higher or lower with the world one stands on: deep over the gas planets, high over the small ones */const tint9=k=>k==='moon'?0:WD&&WD.gas?-4:(hash(k)%5)-1+(typeof MINI!=='undefined'&&MINI[k]?1:0);
/* approved by the user */const WHALE=true;
function where(){const w=(id,e,o)=>Object.assign({id,e},o),T9=WK.trip,wt=(k,e,o)=>w(songOf(k),e,o);
  /* the grand finale and the memorial choose their own, null is silence */if(CRD.on)return w(CRD.song||'hush',CRD.still?.4:.62);
  /* the first screen, MENU, HELP and WHERE NEXT? have the music that the user chose for them (sample 6: the panel playing in time, with its old base) */if(LGB.on||WK.map===true||G.state==='pick')return w('menu',.5);
  /* films, shows and mini games: sample 5, all the time they are open (also the user's choice) */if(otOn()&&inSt()&&ST.g&&ST.g.K&&ST.g.K.n==='JUST LOOK'&&!WK.show&&WHALE)return w('whale',.3,{tr:-1});if(WK.show||WK.pg||WK.race||WK.golf||otOn()&&inSt()&&(ST.g||ST.pg))return w('five',.1);
  if(SCO.on)return WHALE?w('whale',.3,{tr:-2}):w('deep',.34);if(!hid('mus'))return w('museum',.42);if(!hid('vis'))return w('comet',.4);if(typeof VR!=='undefined'&&VR.on)return w('museum',.3);
  if(G.state==='kitchen')return w('kitchen',.55+(typeof EAT!=='undefined'&&EAT.chew>.02?.2:0));
  if(LD.on){const L=LD;return w('landing',L.ph==='fly'?cl(.46+.4*sm(70,6,L.y||70),0,.9):.3);}
  if(T9){const s=T9.sc;if(T9.ph==='count')return w('launch',.35+.5*sm(0,T9.n||3,T9.t));if(T9.ph==='up')return w('launch',.95);if(T9.ph==='space'){if(homing(s))return w('home',s==='entry'?.9:s==='party'?.85:.62);if(s==='star'||s==='laps')return w('sun',.7);if(s==='far')return w('edge',.3);if(s==='see'||s==='cap'||s==='orb2'||s==='drop')return wt(T9.to,s==='see'?.34:.5);if(rdv(s)||s==='orb1')return w('orbit',.42);return w('trip',s==='esc'?.85:.66);}
    if(T9.ph==='down')return wt(T9.to,.55);return w('trip',.5);}
  if(otOn())return inSt()?w(songSt(),ST.dk?.22:.36+.2*cl(Math.hypot(...(ST.v||[0]))/2,0,1)):w('orbit',.3+.35*cl(spd()/9,0,1));
  if(FL.ph==='count'||FL.ph==='up'||FL.ph==='escape')return w('launch',FL.ph==='count'?.4+.5*sm(0,3,FL.t):.92);if(nearing())return w('trip',.45+.35*sm(18,SHOW,FL.t));if(FL.ph==='orbit')return w('orbit',.5);
  if(onMoonNow()){const k=WD?WD.id:'moon',v=cl(spd()/6,0,1),P=WK.pg;if(WK.sky)return WHALE?w('whale',.3,{tr:tint9(k)}):w('deep',.3);let e=.3+.2*v;if(WK.air)e=Math.max(e,.46+.16*v);if(WK.ride)e=Math.max(e,.52+.25*v);if(WK.jet>.1||boostHeld())e+=.1;if(WK.still>14)e-=.12;return wt(k,e,{map:WK.map});}
  return w(G.state==='result'?'orbit':'launch',.3);}
/* the nearest great sight on the ground: how close, 0 to 1 */
function sight(){const t=now(),S={p:0,f:'awe',id:null};const T9=WK.trip,once=(k,f)=>{if(!X.done[k]){X.done[k]=1;X.rv=t;reveal(f);}};
  if(WK.show||G.state==='kitchen'||G.state==='pick'||LGB.on||paused)return S;
  if(T9&&T9.ph==='space'){if(T9.sc==='see'){const f=FACE[T9.to]||'awe';S.f=f;S.p=sm(0,3.6,T9.s);if(T9.s>3.8)once('see'+T9.to+(T9.plan&&T9.plan.t|0),f);}else if(T9.sc==='coast'){S.p=sm(0,4,T9.s);if(T9.s>4.2)once('coast'+T9.plan.t,'awe');}else if(T9.sc==='party')once('party'+T9.plan.t,'joy');return T&&T.rv?Object.assign(S,{p:0}):S;}
  if(nearing()){const a=NT.find(q=>q[1]==='orbit');if(a){S.p=sm(a[0]-5,a[0],FL.t);if(FL.t>=a[0]){S.p=0;if(FL.t<a[0]+2&&X.w!==FL.res){X.w=FL.res;X.rv=t;reveal('awe');}}}return S;}
  const orb=otOn()&&!inSt(),foot=walking()&&!WK.pg&&!WK.race&&!WK.golf;if(!orb&&!foot)return S;const u=upNow();let L=PLACES;if(orb)L=UPS;let b=99;for(const p of L){if(!p.d)continue;const f=FEEL[p.id]||orb&&STNS.some(s=>s.ups===p.id)&&'awe';if(!f)continue;const d=Math.hypot(arc(u,p.d),orb&&p.r?WK.r-p.r:0)-(p.f||5)*.4;if(d<b){b=d;S.id=p.id;S.f=f;}}
  if(S.id){const k=(WD?WD.id:'')+S.id;S.p=X.done[k]||t-X.rv<40?0:sm(orb?30:27,6,b);if(b<6.5&&!X.done[k]){if(t-X.rv>70&&!rdBusy()){once(k,S.f);S.p=0;}else if(t-X.rv<=70)X.done[k]=1;}}return S;}
/* how hard the computers work where he is */
function busy(){if(WK.show||paused)return 0;if(WK.map)return .8;if(LD.on)return LD.ph==='fly'?.75:.5;if(WK.trip||nearing()||FL.ph==='up'||FL.ph==='count')return .9;if(SCO.on||!hid('vis'))return .6;if(!hid('mus'))return .12;if(G.state==='kitchen')return .15;if(otOn())return inSt()?.7:.55;return WK.pg||WK.race?.25:.4;}
function motors(){thrusts();const W=WK,v=cl(spd()/10,0,1);if(W.show||paused||LGB.on)return;if(LD.on){const L=LD;if(L.ph==='fly')eng('lander',L.j||0,cl(Math.hypot(L.vx||0,L.vy||0)/12,0,1));return;}
  const T9=W.trip;if(T9){if(T9.ph==='up')eng('ship',.9,.6);else if(T9.ph==='space'&&!homing(T9.sc))eng(rdv(T9.sc)?'dock':'ship',T9.burn>0?.85:.08,T9.sc==='fly'?.7:.2);return;}
  if(FL.ph==='up'||FL.ph==='count'){const q=engineOn()||0;if(q>.02)eng('ship',q,.5);return;}if(nearing()){eng('dock',.15,.3);return;}
  if(W.ride){eng(W.ride.k==='lander'?'lander':'buggy',W.ride.j||0,W.ride.k==='buggy'?cl(Math.hypot(W.v[0],W.v[2])/5,0,1):v);return;}if(walking()&&WD&&WD.gas)eng('probe',cl(W.jet||0,0,1)*.7,v);else if(walking()&&WD&&WD.flap&&W.air)eng('wing',.05,v);else if(otOn()&&!inSt()&&spd()>.4)eng('dock',.1,v);}
/* crescendos of the panel for what happens: the countdown runs up to the moment of liftoff, the map wakes up, a card comes up with what the computer has found out */
function moments(w){if(WK.show)return;const T9=WK.trip,left=FL.ph==='count'&&!T9?3-FL.t:T9&&T9.ph==='count'?(T9.n||3)-T9.t:0;if(left>.8&&left<2.9){if(!X.cd){X.cd=1;cascade(left-.04,5,now()+.04);}}else if(left<=0)X.cd=0;
  if(!!WK.map!==X.mp){X.mp=!!WK.map;if(X.mp&&WK.map!==true&&!rdBusy())cascade(1.1,3);}const c=!!CARD&&!WK.show;if(c!==X.cdn){X.cdn=c;if(c&&!rdBusy()&&now()>PAN.casc&&now()-(X.ct||-9)>5){X.ct=now();AG[4].bus&&AG[4].do(AG[4],now()+.05);AG[5].bus&&AG[5].do(AG[5],now()+.45);}}}
let tl=-9;
function tick(){if(!X.on)return;const t=now();if(muted||document.hidden){if(!X.mu){X.mu=1;N.out.gain.setTargetAtTime(0,t,.03);}return;}if(X.mu){X.mu=0;if(T)T.next=t-1;N.out.gain.setTargetAtTime(1,t,.05);}
  if(t-tl>.045){const dt=Math.min(.5,t-tl);tl=t;try{const w=where(),vm=STEP[X.vm],menu=w.id==='menu',five=w.id==='five',gaze=w.id==='whale'&&!SCO.on,beat=menu||five,wait=paused&&!beat,tk=!!RD.cur;
      if(w.id!==X.id||(w.tr||0)!==X.tr){/* a moment of patience, so that nothing flickers between two themes */X.ch=(X.ch||0)+dt;if(X.ch>.12){X.id=w.id;X.tr=w.tr||0;X.ch=0;X.e=w.e;theme(w.id,{tr:X.tr,e:w.e,fade:w.id?2.4:1.1});}}else X.ch=0;
      X.e+=(w.e-X.e)*Math.min(1,dt/(w.e>X.e?1.6:5));if(T){/* which part of the piece belongs to the room he is in */const tn=T.d.turn,q7=tn&&inSt()&&ST.S&&ST.S.mods&&ST.S.mods[ST.m]&&tn[ST.S.mods[ST.m].id]||null;if(q7!==T.want){T.hurry=!!q7;T.want=q7;}T.e=wait?Math.min(X.e,.3):X.e;T.hush=tk;}
      const q=sight();SWL.f=q.f;SWL.p+=(q.p-SWL.p)*Math.min(1,dt*3);
      AMB.on=!beat&&!CRD.on;if(five){const u=t-(X.f5||(X.f5=t));BL.hum=sm(.5,2,u);BL.tick=sm(2,3.5,u);BL.scan=sm(4,6,u);}else if(X.f5){X.f5=0;BL.hum=BL.tick=BL.scan=1;}const muf=w.map&&!menu||wait?1400:19000;if(muf!==X.mf){X.mf=muf;N.muf.frequency.setTargetAtTime(muf,t,.25);}const dk=(tk?.45:1)*(wait?.7:1)*(menu?.55:1);if(dk!==X.dk){X.dk=dk;N.duck.gain.setTargetAtTime(dk,t,tk?.12:.5);}
      /* the panel steps back for a voice, for the score of a film and, less, for a game that is running */const S9=WK.show,ud=(tk?.25:1)*(S9&&S9.p==='on'&&!S9.hold&&SCORE[S9.f.id]?.5:five&&!S9?.7:1);if(ud!==X.ud){X.ud=ud;N.ui.gain.setTargetAtTime(ud*.42,t,ud<1?.15:.7);}
      if(vm!==X.gm){X.gm=vm;N.mus.gain.setTargetAtTime(.44*vm,t,.06);}const vf=STEP[X.vf];if(vf!==X.gf){X.gf=vf;N.fx.gain.setTargetAtTime(FXG*vf,t,.06);}
      if(!wait)motors();engines();const bz=wait||CRD.on?0:beat?1:busy();if(menu||five&&t-X.f5>5)panel(1);moments(w);/* in a station its own machines are heard, those of his cockpit only through the hatch */const st=!beat&&!CRD.on&&inSt()&&HAB[ST.id]&&!LGB.on,q9=rdBusy()?.6:.85;habitat(st?ST.id==='sal7'&&SAVE.warm7?'sal7w':ST.id:null,wait||!st||gaze?0:q9*(WK.show?.3:ST.dk?.4:.9));bed(gaze?0:bz*q9*(st&&!ST.dk?.22:1),front()?swA:typeof SWP!=='undefined'?G.t*SWP:null,!beat&&!CRD.on);}catch(e){if(!X.err){X.err=1;console.warn('sound',e);}}}
  if(X.vm)run(.24);}
/* the two old tools of the game, beep and noise, in new clothes: same moment, same pitch (pulled into the key), same length. Farts and thumps stay as they were */
function beep2(f,d,type,vol,slide,delay){const t=C.currentTime+(delay||0);vol=vol||.05;if(X.film)return filmNote(f,d,type,vol,slide,t);const plain=f<=135||type==='sawtooth'&&X.who==null,sl=slide||0;
  if(!plain&&!sl&&d<=.16&&f>280){const m=69+12*Math.log2(tune(f)/440);note(ubf(f),X.who!=null?'bit':type==='square'||!type?(d<.07?'blp':'bit'):type==='sine'?'gla':'blp',m,t,d,Math.min(.9,vol*3.1));return;}
  const o=C.createOscillator(),g=C.createGain(),e=t+d;let last=g;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,e);
  if(plain){o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),e);o.connect(g);}
  else{/* a whistle, a servo, a chime: a round tone that a second one sets trembling */const V=voiceOf(X.who!=null?X.who:Math.round(f/50)),fq=sl?f:tune(f),m=C.createOscillator(),mg=C.createGain(),l=C.createBiquadFilter();o.type=type==='sine'?'sine':'triangle';l.type='lowpass';l.frequency.value=Math.min(9000,fq*6+600);o.frequency.setValueAtTime(fq,t);m.frequency.setValueAtTime(sl?fq*V.fm:5.5,t);mg.gain.setValueAtTime(sl?fq*.45*V.id:fq*.008,t);
    if(slide){const z=Math.max(30,f+slide);o.frequency.exponentialRampToValueAtTime(z,e);m.frequency.exponentialRampToValueAtTime(z*V.fm,e);}mg.gain.linearRampToValueAtTime(sl?fq*.1:fq*.012,e);m.connect(mg);mg.connect(o.frequency);o.connect(l);l.connect(g);m.start(t);m.stop(e+.02);last=g;const h=N.g(.5,N.fr);g.connect(h);g.gain.setValueAtTime(vol*1.35,t);g.gain.exponentialRampToValueAtTime(.001,e);}
  last.connect(N.fx);o.start(t);o.stop(e+.02);o.onended=()=>g.disconnect();}
const ubf=f=>ubus(Math.round(f)%5);
/* the scores of the films (scoreTick): the same notes at the same moments, but played by the orchestra */
const FI={waltz:{lo:'pz',mid:'pz',hi:'fl'},march:{lo:'cs',mid:'hs',hi:'ts'},dread:{lo:'cs',mid:'vt',hi:'vs'},eerie:{lo:'cho',mid:'cho',hi:'gla'},awe:{lo:'vc',mid:'vl',hi:'hp'},lonely:{lo:'vc',mid:'cl',hi:'ob'}};
function filmNote(f,d,type,vol,slide,t){const F=FI[X.film]||FI.awe,m=69+12*Math.log2(f/440),b=X.fb||(X.fb=N.g(1,N.muf)),h=X.fh||(X.fh=(()=>{const q=N.g(.5,N.rin);b.connect(q);return q;})());if(f<75&&slide){note(b,'bd',60,t,1,Math.min(1,vol*6));return;}
  const long=d>1.2,low=m<(X.film==='waltz'?53:50);let i=low?F.lo:type==='sine'&&!long||type==='square'?F.hi:F.mid;if(long&&(i==='pz'||i==='cs'||i==='hs'||i==='hp'))i=low?'vc':'vl';const k=i==='gla'?m:i==='fl'?inR(m,70,90):i==='ts'?inR(m,58,77):m;note(b,i,k,t,Math.max(d,.12),Math.min(.95,vol*(low?9:11)),{a:long?.25:undefined,r:long?.5:undefined,bend:slide&&slide>0?-1:0});}
const SND2={start(ac){if(X.load)return;X.load=1;X.vm=SAVE.vm==null?3:SAVE.vm;X.vf=SAVE.vf==null?3:SAVE.vf;const sml=matchMedia('(pointer:coarse)').matches;MAXV=sml?48:72;build(ac);N.mus.gain.value=.44*STEP[X.vm];N.fx.gain.value=FXG*STEP[X.vf];N.ui.gain.value=.42;
    (async()=>{/* without the pieces of the worlds there is still everything else */await new Promise(y=>fileNeed('music',y,y));const S=synths();await render(S[0]);await render(S[1]);ready=true;X.on=true;SND.on=true;gameSfx();parts();pressHooks();carrier();setInterval(tick,50);await render(S[2]);fileNeed('switches',()=>clicks(ac).catch(()=>{}),()=>{});const go=()=>orchestra(ac);if(window.ORCH)await go();else fileNeed('orchestra',go,()=>{});})().catch(e=>{console.warn('sound',e);});},
  tick,beep:beep2,noiseOut:()=>{if(!X.no){X.no=N.g(1,N.fx);X.no.connect(N.g(.22,N.fr));}return X.no;},level(k,v){X[k]=SAVE[k]=v;save();},get vm(){return X.vm;},get vf(){return X.vf;},
  plunge:on=>{if(X.on&&!muted&&ready)mech('plunge',on);},drum:on=>{if(!X.on||muted||!ready)return;const t=C.currentTime;if(t-drT<(on?.05:.085))return;drT=t;const l=mcL;mech('drum',on);mcL=l;},
  press:k=>{if(X.on&&!muted&&ready)mech(k);},strike:(p,o,k)=>{if(X.on&&!muted&&ready)strike(p,o,k);},kick:n=>{if(X.on&&!muted&&ready)kick(n);},pad:pad9,keyD,keyU,
  lampOn:k=>{if(X.on&&!muted&&!WK.show)lamp(k,true);},
  /* a living machine makes its own noise (ALIVE: snd), in its own voice, and now and then it has something to say */
  machine(id,n,f,L){if(!X.on||muted){f(n,L);return;}let q=X.src.get(id);if(q==null){q=/square/.test(f.toString());X.src.set(id,q);}X.who=q?id:null;try{f(n,L);}finally{X.who=null;}if(q&&R()<.5&&!rdBusy()){/* its lamps flash along (L.q, see wakeTick) */const l=droid(id,pick(['talk','talk','ask','happy','busy','hello']),.06*n,{t:now()+.2});if(L&&L.q&&l>0)for(let i=0;i<l;i+=.14)L.q.push([G.t+.2+i,.09]);}},
  servo(n,v){if(X.on&&!muted&&n>.02&&v>.05){eng('servo',.1,cl(v,0,1));if(EN.servo)EN.servo.g.gain.setTargetAtTime(EK.servo.v*.5*n,now(),.1);}},
  dish(n,v){if(X.on&&!muted&&v>.05){eng('dish',.1,cl(v,0,1));if(EN.dish)EN.dish.g.gain.setTargetAtTime(EK.dish.v*n*(.4+.6*cl(v,0,1)),now(),.07);}},
  film(m,fn){if(!X.on){fn();return;}X.film=m;try{fn();}finally{X.film=null;}},say:(w,m,v)=>{if(X.on&&!muted)droid(w,m,v||.07);},state:X};
/* the sounds of the game that everybody hears all the time (SFX), except the fart, which is sacred */
function gameSfx(){const o=(n,f)=>{const was=SFX[n];SFX[n]=(...a)=>{if(!X.on||muted||QUIET)return;f(...a);};SFX[n].was=was;},c=(i,k,lo,t,v,p)=>note(ubus(p==null?2:p),i,key(k,lo),t,.3,v,{}),sp=()=>T?cl(T.sp*.5,.05,.075):.06;
  o('mast',(i,out)=>{mech('slide',out);if(out&&i>=4)note(ubus(3),'dn',key(3,84),now()+.11,.3,.4,{});});
  o('blip',()=>{const t=now()+.004,k=pick([0,2,3]);c('blp',k,84,t+.008,.62);c('blp',k+2,84,t+.05,.3,3);});
  o('coin',n=>{const t=now()+.004,k=Math.min(n||0,24)%10;c('gla',k,79,t,.55,1);c('blp',k+2,84,t+.05,.5,3);});
  o('good',()=>{const t=now()+.004,s=sp();[0,2,3,5].forEach((k,i)=>c(i<3?'blp':'gla',k,79,t+i*s,.6,i+1));droid(5,'happy',.05,{t:t+.3});});
  o('bad',()=>{const t=now();droid(6,'sad',.13);note(ubus(2),'met',40,t,.2,.5,{});});
  o('nope',()=>{const t=now()+.004;note(ubus(2),'bit',52,t,.1,.7,{});note(ubus(2),'bit',46,t+.085,.1,.7,{});if(R()<.3)droid(7,'no',.07,{t:t+.2,n:2});});
  o('hit',()=>{const t=now();note(ubus(2),'met',38,t,.2,.8,{});note(ubus(2),'zap',52,t,.2,.5,{});});o('smash',()=>{const t=now();note(ubus(2),'met',45,t,.2,.7,{});note(ubus(2),'kik',60,t,.3,.6,{});});
  o('jump',n=>{const t=now();note(ubus(2),'zap',n?50:46,t,.15,.22,{});beep2(n?520:380,.13,'sine',.035,320);});
  o('clear',()=>fanfare(1));o('unlock',()=>fanfare(0));o('die',()=>{const t=now();[4,3,2,0].forEach((k,i)=>note(N.fx,'cl',key(k,55),t+i*.16,.17,.32,{}));droid(8,'sad',.1,{t:t+.7});});}
/* something found: harp and bells up the scale, a short word of the brass, and the machines are pleased */
function fanfare(big){const t=now()+.01,s=sp9(),b=N.g(.5,N.fx);b.connect(N.g(.6,N.fr));[0,1,2,3,4,5,7].forEach((k,i)=>{note(b,'hp',key(k,67),t+i*s*.5,1,.55);if(i%2===0)note(b,'gl',key(k,79),t+i*s*.5,1,.5);});const r=key(0,55),q=T?T.M:MODES.maj;[[0,0,1.4],[1.5,0,1.2],[3,4,6]].forEach(([p,d,l])=>{for(const z of [0,4])note(b,l>3?'tp':'ts',inR(r+dg(q,d+z),60,80),t+p*s,l*s,.42);});note(b,'hn',inR(r,48,60),t+3*s,6*s,.5);if(big){note(b,'cy',60,t+3*s,2,.5);note(b,'ti',inR(r,43,54),t+3*s,1,.7);}droid(5,'happy',.06,{t:t+7*s});}
const sp9=()=>T?cl(T.sp,.085,.13):.11;
const SND={SKY9,heard:HEARD,lookAt,COS,VO,pieces:M=>Object.assign(THEMES,M),HAB,HAG,DAG,SVO,lines9,habitat,build,get C(){return C;},N:()=>N,INS,T:()=>T,THEMES,theme,run,reveal,SWL,droid,lamp,panel,mech,tee:strike,MP,thrust,THP,blow:kick,/* for tests: this kind without its recordings */set syn(k){X.syn=k;},ping,sweep,tuning,underVoice,AIR,bed,BL,AMB,AM,rush,cascade,ck,pip,eng,engines,key,tune,ublip,WORK,PAN,MODES,mel,chord,LM,LMC,RVL,
  async init(ctx,o){build(ctx);offl=!!(o&&o.off);await carrier();const S=synths();await render(S[0]);await render(S[1]);ready=true;await render(S[2]);await orchestra(ctx);await clicks(ctx);},
  sim:t=>{sim=t;},live:()=>live,max:n=>{MAXV=n;},note,synths};
window.SND=Object.assign(SND,{on:false});for(const k of Object.keys(SND2))if(!(k in SND))Object.defineProperty(SND,k,Object.getOwnPropertyDescriptor(SND2,k));if(typeof AC!=='undefined'&&AC)SND.start(AC);
})();
