/* ---------- inside the space stations ----------
   The user's wish: dock with every space station there has ever been and go inside, with all the details. This file is what all of them share: docking, floating
   about inside, the card of what one finds, true stories told in the very room, the map. It comes with the first docking (fileNeed), and with it the file of the station,
   web/stations/<id>.js, which calls stAdd({...}). The stubs (STNS: names, years, how many things) are in index.html, so that STATS and the map of the orbit know them before.

   Measures are true metres: x to starboard, y up (away from the Earth), z aft; it flies towards -z. Everybody is drawn at FS of his size in there, or a phone would show nothing but his back.
   A station S: mods: rooms {id, n, c: middle, b: [half of x, y, z]} or round ones {.., r: radius (to the flat of a wall), L: half length, a: axis 0 1 2, k: how many walls}, w / f / o / e: colours of walls, floor, ceiling, ends.
   links: [room, side, room, half of the opening]; the sides are S P F A O D: starboard, port, forward, aft, overhead, deck. Round rooms number their walls 0, 1, 2...; wallOf finds the one that faces a way.
   things: what there is to find {id, m: room, s: side, u, v: place on that wall (u to the right, v up, as one looks at it; on deck and ceiling v is forward), n, l, sub, f: facts, draw (on the wall: x right, y up, z into the room),
   act: [word, fn], story: id, R: how near}. props: the same without id, just to be looked at; still: 1 = baked. free: 1 and at: [x,y,z] = floats in the room, drawn upright.
   A wall between the camera and the room is left out with all that hangs on it, so one looks in from outside as into a doll's house and is never in his own way. */
const STS={},FS=.62,SB=.36;
function stAdd(S){STS[S.id]=S;S.mi={};S.mods.forEach((m,i)=>{S.mi[m.id]=i;m.i=i;m.holes={};m.hs=[];
    if(m.b){m.F={S:[[1,0,0],m.b[0]],P:[[-1,0,0],m.b[0]],F:[[0,0,-1],m.b[2]],A:[[0,0,1],m.b[2]],O:[[0,1,0],m.b[1]],D:[[0,-1,0],m.b[1]]};}
    else{const a=m.a,X=[0,0,0],Y=[0,0,0];X[a===0?2:0]=1;Y[a===1?2:1]=a===1?-1:1;m.F={};for(let i=0;i<m.k;i++){const t=i/m.k*TAU+(m.t||0);m.F[i]=[[0,1,2].map(j=>X[j]*cs(t)+Y[j]*sn(t)),m.r];}const E=[0,0,0],B=[0,0,0];E[a]=1;B[a]=-1;m.F[['S','O','A'][a]]=[E,m.L];m.F[['P','D','F'][a]]=[B,m.L];}
    for(const k in m.F){const [n,h]=m.F[k],up=ab(n[1])<.8?[0,1,0]:[0,0,-1],q=dot3(up,n),v=unit(up.map((c,j)=>c-q*n[j])),N=n.map(c=>-c),u=cross3(v,N),o=m.c.map((c,j)=>c+n[j]*h);
      const ext=d=>{if(m.b)return ab(d[0])*m.b[0]+ab(d[1])*m.b[1]+ab(d[2])*m.b[2];if(isNaN(k))return m.r/Math.cos(Math.PI/m.k);return ab(d[m.a])>.9?m.L:m.r*Math.tan(Math.PI/m.k);};
      m.F[k]={k:k,n:n,h:h,u:u,v:v,N:N,o:o,w:ext(u),l:ext(v),fr:[...u,...v,...N,...o],holes:[],wins:[]};}
    m.rad=m.b?Math.hypot(...m.b):Math.hypot(m.r,m.L);m.ext=m.b||[0,1,2].map(j=>j===m.a?m.L:m.r);});
  S.lk=S.links.map(([a,s,b,q,at])=>{const A=S.mods[S.mi[a]],B=S.mods[S.mi[b]],f=A.F[s]||wallOf(A,s),j=f.n.findIndex(c=>ab(c)>.9),sg=Math.sign(f.n[j]),c=[0,1,2].map(i=>i===j?0:at?at[i]:A.ext[i]<B.ext[i]?A.c[i]:B.c[i]),p0=A.c[j]+sg*f.h,g=Object.values(B.F).filter(e=>dot3(e.n,f.n)<-.95)[0],p1=B.free?p0+sg*.04:B.c[j]-sg*g.h,L={open:!!B.free,f:{[A.i]:f,[B.i]:g},a:A.i,b:B.i,j:j,c:c,q:q||.62,p0:p0,p1:p1,mid:(p0+p1)/2};L.P=c.map((v,i)=>i===j?L.mid:v);
    for(const [e,M] of [[f,A],[g,B]]){const d=c.map((v,i)=>i===j?0:v-e.o[i]);e.holes.push([dot3(d,e.u),dot3(d,e.v),L.q,L.q]);}A.hs.push(L);B.hs.push(L);return L;});
  for(const t of [...S.things,...S.props||[]]){const m=S.mods[S.mi[t.m]];t.mi=m.i;if(t.free){t.p=t.at||m.c;t.N=[0,0,0];}else{const f=m.F[t.s]||wallOf(m,t.s);t.w=f;if(t.u==null)t.u=0;if(t.v==null)t.v=0;t.p=f.o.map((c,i)=>c+f.u[i]*t.u+f.v[i]*t.v+f.N[i]*(t.out==null?.45:t.out));if(t.win)f.wins.push([t.u,t.v,t.win,t.winv||t.win]);}}
  S.things.forEach(t=>{t.key=S.id+'-'+t.id;});}
const SDIR={S:[1,0,0],P:[-1,0,0],F:[0,0,-1],A:[0,0,1],O:[0,1,0],D:[0,-1,0]},wallOf=(m,s)=>{let b=null,q=-9;const d=SDIR[s];for(const k in m.F){const v=dot3(m.F[k].n,d);if(v>q){q=v;b=m.F[k];}}return b;};
const stHas=t=>SAVE.found.includes('in-'+t.key),stHere=()=>ST.S.things.filter(t=>!t.exit),stN=()=>stHere().filter(stHas).length;
/* a flat piece of wall, seen from the room only: a shape of its own, as the boxes would show their backs to the camera outside */
{const L=[],P=[[-.5,0,-.5],[-.5,0,.5],[.5,0,.5],[.5,0,-.5]];for(const i of [0,1,2,0,2,3])L.push(...P[i],0,1,0,0);GEO.pane=L;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.STATIC_DRAW);GB.pane={b:b,n:6,v:gl.createVertexArray()};}
/* in the axes of a wall: from (x0,y0) to (x1,y1), z into the room */
const pane=(x0,y0,x1,y1,z,c,e)=>put('pane',x1-x0,0,0,0,0,1,0,-(y1-y0),0,(x0+x1)/2,(y0+y1)/2,z||0,c,e||0);
/* on a wall: a box from the surface outwards, middle x y, width, height, depth; slab lies at z */
const slab=(x,y,w,h,d,c,e,z)=>sol('box',x,y-h/2,(z||0)+d/2,w,h,d,c,e);
const knob=(x,y,r,d,c,e,z)=>rod('cyl',[x,y,z||0],[x,y,(z||0)+d],r,r,c,1,e);
const says=(s,x,y,z,u,c,e)=>sign3(s,x,y-2.5*u,z,u,c,e==null?.25:e);
const rail=(x,y,l,vert,c)=>{const a=vert?[0,l/2]:[l/2,0];bar([x-a[0],y-a[1],.07],[x+a[0],y+a[1],.07],.014,c||'#3a78c8');for(const s of [-1,1])bar([x+a[0]*s*.9,y+a[1]*s*.9,0],[x+a[0]*s*.9,y+a[1]*s*.9,.07],.014,c||'#3a78c8');};
function screenOf(x,y,w,h,c,z){slab(x,y,w+.05,h+.05,.05,'#1b1d24',0,z);slab(x,y,w,h,.055,c||'#2b5aa8',.7,z);}
const laptop=(x,y,c)=>{slab(x,y,.36,.03,.26,'#2b2d35',0,.05);slab(x,y+.14,.36,.25,.03,'#2b2d35',0,.05);slab(x,y+.14,.31,.2,.035,c||'#4d8fe0',.7,.05);};
const bagW=(x,y,w,h,d,c)=>{slab(x,y,w,h,d,c||'#eceae2');slab(x,y,w*1.01,.035,d*1.01,'#9a9da8');slab(x,y+h*.18,w*.3,h*.16,d*1.02,'#c9ccd6');};

/* the walls, one bundle per side, painted once: panels with gaps for hatches and windows, then whatever the station wants on them (m.deco[side], S.deco) */
function wallPaint(S,m,f){if(m.nw&&m.nw.includes(f.k))return;const col=m.sc&&m.sc[f.k]||f.k==='D'||f.n[1]<-.9?m.f:f.n[1]>.9?m.o||m.w:isNaN(f.k)&&!m.b?m.e||m.w:m.w,H=[...f.holes,...f.wins],cut=(a,l)=>{const X=new Set([-l,l]);for(const h of H)for(const s of [-1,1]){const x=h[a]+s*h[a+2];if(ab(x)<l)X.add(x);}const g=m.g||1.05,n=Math.max(1,Math.round(2*l/g));for(let i=1;i<n;i++)X.add(-l+2*l*i/n);return[...X].sort((a,b)=>a-b).filter((v,i,L)=>!i||v-L[i-1]>.004);},U=cut(0,f.w),V=cut(1,f.l);
  for(let i=0;i+1<U.length;i++)for(let j=0;j+1<V.length;j++){const x=(U[i]+U[i+1])/2,y=(V[j]+V[j+1])/2;if(H.some(h=>ab(x-h[0])<h[2]&&ab(y-h[1])<h[3]))continue;const a=.012;pane(U[i],V[j],U[i+1],V[j+1],-.004,dk(col,.6));pane(U[i]+a,V[j]+a,U[i+1]-a,V[j+1]-a,0,(i*7+j*5)%3?col:dk(col,.95),S.glow==null?.42:S.glow);}
  for(const [x,y,q] of f.holes){const c=m.h||'#8a90a4';for(const s of [-1,1]){slab(x+s*(q+.05),y,.1,q*2+.2,.05,c);slab(x,y+s*(q+.05),q*2,.1,.05,c);}}
  for(const [x,y,w,h] of f.wins){for(const s of [-1,1]){slab(x+s*(w+.035),y,.07,h*2+.14,.07,'#c3cad8');slab(x,y+s*(h+.035),w*2,.07,.07,'#c3cad8');}}
  if(m.deco)m.deco(f,m);}
function stBake(S){if(S.baked)return;S.baked=1;for(const m of S.mods){if(!m.f)m.f=m.w;for(const k in m.F){const f=m.F[k];f.B=bake(()=>under(f.fr,()=>{wallPaint(S,m,f);for(const t of [...S.things,...S.props||[]])if(t.w===f&&t.still)at(t.u,t.v,0,t.draw);}));}}
  for(const L of S.lk)L.B=bake(()=>{{const q=L.q,l=ab(L.p1-L.p0)/2+.01,o=L.P;for(const i of [0,1,2])if(i!==L.j)for(const s of [-1,1]){const n=[0,0,0],u=[0,0,0];n[i]=-s;u[L.j]=1;const v=cross3(n,u),p=o.map((c,a)=>c-n[a]*q);put('pane',u[0]*2*l,u[1]*2*l,u[2]*2*l,n[0],n[1],n[2],...cross3(u,n).map(c=>c*2*q),...p,S.hatch||'#dfe3ea',0);}}});}

/* ----- where he may be -----
   He is a ball of SB metres in one of the rooms (ST.m) or in one of its openings, whichever is nearer; half way through an opening the next room takes over */
const SIN=[0,0,0];
function inMod(m,p,r){for(const k in m.F){const f=m.F[k];if(dot3(p.map((c,i)=>c-m.c[i]),f.n)>f.h-r+1e-6)return false;}return true;}
function clampMod(m,p,r){const q=p.slice();for(let n=0;n<4;n++)for(const k in m.F){const f=m.F[k],d=dot3(q.map((c,i)=>c-m.c[i]),f.n)-(f.h-Math.min(r,f.h*.9));if(d>0)for(let i=0;i<3;i++)q[i]-=f.n[i]*d;}return q;}
function clampLink(L,p,r){return p.map((c,i)=>{if(i===L.j)return clamp(c,Math.min(L.p0,L.p1)-r-.05,Math.max(L.p0,L.p1)+r+.05);const g=Math.max(.02,L.q-Math.min(r,L.q*.72));return clamp(c,L.c[i]-g,L.c[i]+g);});}
function stMove(p){const S=ST.S,m=S.mods[ST.m];
  /* free: 1 = no room at all but the open space round the ship. S.hit(p, r) pushes a ball of r out of the hull; the box of the room is as far as his line goes */
  if(m.free){const a=clampMod(m,p,SB),b=S.hit(a,SB),d=b.map((c,i)=>c-p[i]),l=Math.hypot(...d);if(Math.hypot(...a.map((c,i)=>c-p[i]))>.01&&!ST.say&&S.taut)ST.say=[S.taut,2.2];if(l>1e-4){const u=d.map(c=>c/l),q=dot3(ST.v,u);if(q<0){for(let i=0;i<3;i++)ST.v[i]-=u[i]*q*1.25;if(q<-1.2&&ST.bump<=0){ST.bump=.35;beep(80+rnd()*30,.16,'sine',Math.min(.1,-.02*q),-30);}}}ST.p=b;for(const L of m.hs){const o=L.a===m.i?L.b:L.a;if(inMod(S.mods[o],b,SB*.97)){stRoom(o);break;}}return;}
  if(!inMod(m,p,SB)){let b=clampMod(m,p,SB),d=Math.hypot(...b.map((c,i)=>c-p[i])),l=null;for(const L of m.hs){const q=clampLink(L,p,SB),e=Math.hypot(...q.map((c,i)=>c-p[i]));if(e<d){d=e;b=q;l=L;}}const n=p.map((c,i)=>b[i]-c);if(d>1e-4){const u=n.map(c=>c/d),a=dot3(ST.v,u);if(a<0){const e=-a;for(let i=0;i<3;i++)ST.v[i]+=u[i]*e*1.28;if(e>1.1&&ST.bump<=0){ST.bump=.35;beep(95+rnd()*40,.13,'sine',Math.min(.1,.02*e),-40);if(e>3.4){noise(.12,300,.05,.01);G.shake=.12;}}}}p=b;
    if(l){const o=l.a===m.i?l.b:l.a,s=(l.a===m.i?l.p1-l.p0:l.p0-l.p1)||1;if((p[l.j]-l.mid)*s>0)stRoom(o);}}
  for(const t of S.solid||(S.solid=[...S.things,...S.props||[]].filter(t=>t.R0)))if(t.mi===ST.m){const v=p.map((c,i)=>c-t.p[i]),l=Math.hypot(...v)||1,o=t.R0+SB*.7-l;if(o>0)for(let i=0;i<3;i++)p[i]+=v[i]/l*o;}
  ST.p=p;}
function stRoom(i){const m=ST.S.mods[i];if(ST.m===i)return;ST.m=i;ST.rt=0;if(!ST.been[m.id]){ST.been[m.id]=1;}}
/* the way through the hatches: for each room the opening to take to get to room b */
function stWay(b){const S=ST.S,D={[b]:[0,null]},Q=[b];while(Q.length){const i=Q.shift();for(const L of S.mods[i].hs){const o=L.a===i?L.b:L.a;if(D[o])continue;D[o]=[D[i][0]+1,L];Q.push(o);}}return D;}
function stPath(p,mi){if(mi===ST.m)return{q:p,l:Math.hypot(...p.map((c,i)=>c-ST.p[i])),L:null};const D=stWay(mi),f=D[ST.m];if(!f)return{q:p,l:99,L:null};let l=0,a=ST.p,i=ST.m;while(i!==mi){const L=D[i][1];l+=Math.hypot(...L.P.map((c,k)=>c-a[k]));a=L.P;i=L.a===i?L.b:L.a;}l+=Math.hypot(...p.map((c,k)=>c-a[k]));const L=f[1],s=(L.a===ST.m?L.p1-L.p0:L.p0-L.p1)>0?1:-1,q=L.P.slice(),near=Math.hypot(...L.P.map((c,k)=>k===L.j?0:c-ST.p[k]))<.5;if(near)q[L.j]+=s*1.2;return{q:q,l:l,L:L};}

/* ----- coming and going ----- */
function stClear(){STICK.id=null;for(const k in KEYS)delete KEYS[k];jumpDown=fartDown=downDown=false;$('wstick').classList.remove('on');}
/* from free flight to the hatch. The files come while he steers, so nobody waits */
STX.dock=function(p,fast){const s=STNS.find(s=>s.ups===p.id);if(!s)return;closeCard();melt();const W=WK;if(!ST.back)ST.back={q:W.q,r:W.r,hd:W.hd,cam:W.cam};Object.assign(ST,{on:true,id:s.id,ups:p,S:null,dk:{t:0,x:fast?0:(rnd()<.5?-1:1)*2.6,y:fast?0:1.7,vx:0,vy:0,d:46,past:s.when,ph:s.when?'time':'fly',e:0},g:null,sc:null,ready:0,say:null});W.news=null;W.newsT=0;W.goal=null;W.v=[0,0,0];W.bits=[];LOOK.cut=1;ACT.e=null;ACT.line='';stClear();
  const id=s.id;const get=()=>fileNeed('stations/'+id,()=>{if(ST.id===id&&STS[id]){ST.S=STS[id];ST.ready=1;}},()=>{if(ST.id===id)ST.ready=-1;});get();if(s.when)noise(1.2,900,.05,.2);else SFX.fart(false);};
function stIn(o){const S=ST.S,W=WK;stBake(S);if(!DECK.busy)melt();const i=S.mi[S.start.m],m=S.mods[i];Object.assign(ST,{dk:null,m:i,p:(S.start.p||m.c).slice(),v:[0,0,0],hd:S.start.hd||0,cam:S.start.hd?S.start.hd+Math.PI:0,pit:0,foc:0,fp:0,still:0,bump:0,bits:[],been:{[m.id]:1},rt:0,t:0,odd:null,near:null,jet:0,bz:0,tl:0,useL:'?',altL:'?',lap:S.lap0||.1,say:null,T:{},q0:W.q});
  if(o&&o.p&&o.p.length===3&&o.p.every(isFinite)){const k=S.mods.findIndex(m=>inMod(m,o.p,SB*.5));if(k>=0){ST.m=k;ST.p=o.p.slice();ST.cam=o.cam||0;ST.hd=o.hd||0;}}
  /* the strip along the top reads WK.q: forward is east, as it flies */W.q=[0,-1,0,0,0,1,-1,0,0];W.goal=null;W.cam=ST.cam;W.useL=W.altL='?';LOOK.cut=1;stClear();if(S.enter)S.enter();
  const me=S.home&&S.home[SAVE.sel];if(!o)tell(S.n,(me||S.hello)+(S.date?' IT IS '+S.date+'.':''),6);save();}
STX.out=function(){const W=WK,B=ST.back,S=ST.S;if(ST.g)stGameEnd();if(!ST.on)return;closeCard();W.show=null;hush();melt();Object.assign(ST,{on:false,dk:null,sc:null,g:null,S:null});if(B)Object.assign(W,{q:B.q,r:B.r,hd:B.hd,cam:B.cam});ST.back=null;Object.assign(W,{v:[0,0,0],bits:[],goal:null,useL:'?',alt:null,altL:'?',news:null,newsT:0});if(W.map)closeMap();keyLook($('wstory'),'');LOOK.cut=1;ACT.e=null;ACT.line='';stClear();SFX.fart(false);tell('BACK IN FREE FLIGHT',S&&S.date?'AND BACK IN '+NOWY+'.':'RIGHT WHERE YOU LEFT OFF.',4);save();};
const NOWY=new Date().getFullYear();
/* LEAVE, SKIP: the first key of the bank */
STX.word=()=>ST.dk?'SKIP':ST.g?'LEAVE':'FLY ON';
STX.quit=()=>{if(ST.dk){if(ST.ready<0){STX.out();return;}ST.dk.skip=1;}else if(ST.g)stGameEnd();else STX.out();};

/* ----- docking: keep the cross in the ring. A bump costs nothing, and whoever lets go is helped ----- */
function dockTick(dt){const D=ST.dk;D.t+=dt;if(D.skip&&ST.ready>0){stIn();return;}
  if(ST.ready<0&&!CARD&&!D.ask){D.ask=1;card({n:'NO SIGNAL FROM THE STATION',sub:'IT COULD NOT BE LOADED',facts:[['NOT YET','Is the phone online? Nothing is lost, you can try again.']],btn:['TRY AGAIN',()=>{const p=ST.ups;ST.on=false;STX.dock(p,1);}],btn2:['FLY ON',()=>STX.out()]});}
  if(D.ph==='time'){if(D.t>3.4||D.skip){D.ph='fly';D.t=0;melt();}else if((D.e-=dt)<0){D.e=.16;beep(900-D.t*150,.05,'square',.012);}return;}
  const ix=(KEYS.ArrowRight||KEYS.KeyD?1:0)-(KEYS.ArrowLeft||KEYS.KeyA?1:0)+(STICK.id!==null?STICK.x:0),iy=(KEYS.ArrowUp||KEYS.KeyW||KEYS.Space||jumpDown?1:0)-(KEYS.ArrowDown||KEYS.KeyS||KEYS.KeyC||downDown?1:0)+(STICK.id!==null?STICK.y:0),go=Math.hypot(ix,iy)>.12,J=boostHeldO();
  /* the cross is where he is not: he steers himself, so the station moves the other way */
  D.vx+=(clamp(ix,-1,1)*2.3-D.vx)*Math.min(1,dt*(go?3:1.2));D.vy+=(clamp(iy,-1,1)*2.3-D.vy)*Math.min(1,dt*(go?3:1.2));D.x-=D.vx*dt;D.y-=D.vy*dt;D.idle=go?0:(D.idle||0)+dt;const w=sn(D.t*.7)*.22,z=cs(D.t*.53)*.18;D.x+=w*dt;D.y+=z*dt;
  if(D.idle>2.2||D.d<9){const k=Math.exp(-dt*(D.d<9?1.3:.55));D.x*=k;D.y*=k;}D.x=clamp(D.x,-5,5);D.y=clamp(D.y,-4,4);
  const hold=D.d<1.2&&!ST.ready,sp=hold?0:(D.d>12?J?9:5.2:Math.max(1.25,D.d*.42));D.sp=sp;D.d=Math.max(0,D.d-sp*dt);D.go=go||J;
  if((go||J)&&(D.bz=(D.bz||0)-dt)<=0){D.bz=J?.15:.3;beep(80+rnd()*40,.16,'sawtooth',.04,-30);}
  if(D.d<20){D.pp=(D.pp||0)-dt;if(D.pp<=0){D.pp=.12+D.d*.035;beep(Math.hypot(D.x,D.y)<.6?1250:700,.04,'sine',.02);}}
  if(D.d<=.02&&ST.ready>0){const o=Math.hypot(D.x,D.y),S=ST.S;noise(.5,260,.16,.02);beep(o<.35?190:90,.3,'sine',.14,-40);G.shake=o<.35?.15:.4;stIn();WK.news.n=o<.35?'PERFECT DOCKING!':o<.9?'DOCKED!':'BUMP! DOCKED.';}}
/* what one sees of the station from his seat: the same model as in free flight, or a better one from its file (S.ext) */
function dockDraw(){const D=ST.dk,p=ST.ups,s=STNS.find(s=>s.id===ST.id),T=D.ph==='time',k=T?0:Math.exp(-D.d/16),z=D.d*.55+6.2,t=G.t;camera(0,0,0,0,0,PORT?1.15:.9,.5,.5,.2);sky(rgb('#03040b'),rgb('#070a1c'),-1,0,0,0);{const q=WK.q;WK.q=ST.back.q;const o=STARRY.m;STARRY.m=OSKY;drawStars(0);STARRY.m=o;WK.q=q;}fog([0,0,0],0);
  const a=T?D.t*D.t*2.6:-t/95*TAU,ax=(x,y,z)=>[x*cs(a)+z*sn(a),y,-x*sn(a)+z*cs(a)];nearEarth([0,-132,-40],118,unit([.5,.7,.5]),[...[1,0,0],...[0,cs(a),sn(a)],...[0,-sn(a),cs(a)]].map((v,i)=>v));
  const X=D.x*(.25+.75*k)*1.1,Y=D.y*(.25+.75*k)*1.1;
  if(T){/* a glass ball, in which the years run backwards */const u=sm(D.t,2.5,3.4);at(0,0,-15+12*u,()=>at(0,0,0,p.draw,.5+D.t*D.t*.5),0,0,0,1);for(let i=0;i<26;i++){const b=i*2.4+t*(1.5+i%3),q=6+i%5*1.1;ball(cs(b)*q,sn(b)*q,-15+(i*1.7+D.t*26)%26,.07,'#9be8ff',{e:1});}}
  else{const S=ST.S,m=S&&S.ext;at(X,Y,-z,()=>at(0,m&&S.extY||0,m&&S.extZ||-5,()=>(m||p.draw)(),m?0:Math.PI*.5*(p.id==='iss'?0:0),0,0,m?S.extS||1:1));
    /* the docking target: a cross on a plate, with a ring light round the port */at(X,Y,-z+1.4,()=>{at(0,0,0,()=>sol('hoop',0,0,0,1.15,.9,1.15,'#c3cad8'),0,Math.PI/2);at(0,0,-.1,()=>cyl(0,-.1,0,1.05,.2,'#2b2d3a'),0,Math.PI/2);box(0,-.06,.06,1.1,.12,.05,'#ffffff',1,.7);box(0,-.55,.06,.12,1.1,.05,'#ffffff',1,.7);for(let i=0;i<8;i++){const b=i/8*TAU;ball(cs(b)*1.15,sn(b)*1.15,.1,.06,(t*3|0)%8===i?'#6fe857':'#2f7a3a',{e:1});}});}
  flush();}
function dockWords(){const D=ST.dk,s=STNS.find(s=>s.id===ST.id),g=ctx,X=VW/2,Y=(VH-(DASH.on?0:0))/2*1;dashBase('DOCKING');
  if(D.ph==='time'){const u=clamp(D.t/3,0,1),e=u*u*(3-2*u),a=Date.now(),b=Date.parse(s.when),d=new Date(a+(b-a)*e),q=String(d.getUTCDate())+' '+MONS[d.getUTCMonth()]+' '+d.getUTCFullYear();head(q,PORT?50:40,PORT?17:18,'#ffd23f',[['THE GLASS BALL TAKES YOU BACK TO WHEN IT STILL FLEW','#fff']]);dashGoal({t:'TIME TRAVEL',l:'PLEASE HOLD ON TO YOUR WATCH'});dashNums([['YEAR',d.getUTCFullYear(),'#ffd23f'],['','','#fff'],['','','#fff']].slice(0,1),dashGeo().a);stMap();headTape([],['BACK TO '+new Date(b).getUTCFullYear()]);return;}
  const c=onScreen(0,0,-20),o=Math.hypot(D.x,D.y),ok=o<.35,C=ok?'#6fe857':o<.9?'#ffd23f':'#ff8a70',R=PORT?15:13;if(c){g.strokeStyle=C;g.lineWidth=1;g.beginPath();g.arc(c[0],c[1],R,0,TAU);g.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2;g.beginPath();g.moveTo(c[0]+cs(a)*R,c[1]+sn(a)*R);g.lineTo(c[0]+cs(a)*(R+6),c[1]+sn(a)*(R+6));g.stroke();}}
  const lost=ST.ready===0&&D.d<1.2;head(lost?'KNOCK KNOCK...':D.d<10?ok?'JUST LIKE THAT':'GENTLY...':'DOCKING',PORT?46:36,PORT?13:14,'#ffd23f',[[lost?'SOMEBODY IS COMING TO THE DOOR':D.d>10?(TOUCHY?'DRAG':'ARROWS')+': KEEP THE WHITE CROSS IN THE RING':'A BUMP COSTS NOTHING','#c9e86a']]);
  dashGoal({t:s.short||s.n,l:ok?'RIGHT ON LINE':'STEER TO THE CROSS'});dashNums([['DISTANCE',D.d.toFixed(1)+' M','#9fe8b0'],['SPEED',(D.sp||0).toFixed(1)+' M/S','#9fe8b0'],['OFF LINE',o.toFixed(1)+' M',C]],dashGeo().a);attball(...miniAt(),0,0,clamp(-D.x,-3,3)*1.5,clamp(-D.y,-3,3)*1.5);headTape([],[ok?'ON LINE':'OFF LINE']);}
const MONS=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];

/* ----- every frame ----- */
STX.tick=function(dt){const W=WK,S=ST.S;OT.still=0;if(W.newsT>0)W.newsT-=dt;if(ST.dk){if(!CARD)dockTick(dt);else if(!ST.on)return;if(ST.dk)stKeys(null,null);return;}if(!S)return;ST.t+=dt;ST.rt+=dt;ST.lap=(ST.lap+dt/(S.lapT||330))%1;if(ST.bump>0)ST.bump-=dt;
  for(const b of ST.bits){b.t-=dt;for(let i=0;i<3;i++){b.p[i]+=b.v[i]*dt;b.v[i]*=1-dt*(b.dr||.9);}b.r+=b.gr*dt;}if(ST.bits.length)ST.bits=ST.bits.filter(b=>b.t>0);
  /* the hum: it is never quiet in there */if((ST.hum=(ST.hum||0)-dt)<=0){ST.hum=1.7;noise(2.1,S.hum||340,.012,.5);}
  if(W.show){stShowTick(dt);return;}if(S.tick)S.tick(dt);
  if(ST.g){ST.g.t+=dt;ST.g.K.tick(dt,ST.g);if(!ST.g||ST.g.K.still){stKeys(null,null);return;}}
  if(ST.do){const D=ST.do;D.t+=dt;if(D.a.tick)D.a.tick(D.t,dt,D);if(D.t>D.a.T){ST.do=null;if(D.a.end)D.a.end(D);}else{stKeys(null,null);return;}}
  let ix=0,iy=0,up=0,J=false;if(!W.map){const K=(...k)=>k.some(c=>KEYS[c])?1:0;ix=K('ArrowRight','KeyD')-K('ArrowLeft','KeyA');iy=K('ArrowUp','KeyW')-K('ArrowDown','KeyS');if(STICK.id!==null){ix+=STICK.x;iy+=STICK.y;}up=(KEYS.Space||jumpDown?1:0)-(K('KeyC','ShiftLeft','ShiftRight')||downDown?1:0);J=boostHeldO();}
  let m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m;m=1;}if(m<.12)m=ix=iy=0;const go=m>0||up||J;if(go&&G.state==='result'&&!W.fold)fold(true);
  /* stick: sideways turns, forwards goes where he looks */
  const [wx,wz]=steer(ix,iy,m,dt,1.9-.5*ab(iy),!!(ST.do||ST.g),ST,.45);if(m){let d=wrapA(Math.atan2(wx,wz)-ST.hd);ST.hd+=d*Math.min(1,dt*6);}
  const sp=J?5.4:2.5,T=m?[wx*sp,0,wz*sp]:J&&!up?[sn(ST.hd)*sp,0,cs(ST.hd)*sp]:[0,0,0];if(up)T[1]=up*(J?4.6:2.3);
  /* he is helped through the openings: near one that he heads for, he drifts to its middle */
  const M=S.mods[ST.m];let hl=null,hb=0;const tv=Math.hypot(...T);if(tv>.3)for(const L of M.hs){const s=(L.a===ST.m?L.p1-L.p0:L.p0-L.p1)>0?1:-1,a=T[L.j]*s/tv,d=L.P.map((c,i)=>c-ST.p[i]),far=d[L.j]*s,lat=Math.hypot(...d.map((c,i)=>i===L.j?0:c));if(a>.55&&far>-.6&&far<3.4&&lat<2.1){const w=a-lat*.2-far*.05;if(w>hb){hb=w;hl=L;}}}
  ST.hl=hl;if(hl)for(let i=0;i<3;i++)if(i!==hl.j)T[i]=T[i]*.35+clamp((hl.c[i]-ST.p[i])*3.4,-2.2,2.2);
  else if(m&&!up){/* and along a room, back to its middle height */const a=M.ext[1];T[1]=clamp((M.c[1]-.05-ST.p[1])*.9,-.5,.5)*(a<1.6?1:0);}
  /* somebody who still hangs in the mouth of a hatch and pushes along gets out of it into the room first */if(m&&!up)for(const L of M.hs)if(L!==hl){const s=(L.a===ST.m?L.p1-L.p0:L.p0-L.p1)>0?1:-1,f=L.a===ST.m?L.p0:L.p1;if((ST.p[L.j]-f)*s>-SB-.04&&T[L.j]*s<tv*.55&&[0,1,2].every(i=>i===L.j||ab(ST.p[i]-L.c[i])<L.q+.05))T[L.j]=-s*1.5;}
  /* outside nothing stops him: he drifts on for a long while */const k=Math.min(1,dt*(M.free?go?1.7:.1:go?3.4:.55));for(let i=0;i<3;i++)ST.v[i]+=(T[i]*(M.free?1.7:1)-ST.v[i])*k;
  stMove(ST.p.map((c,i)=>c+ST.v[i]*dt));const sv=ST.sv=Math.hypot(...ST.v);
  /* every push is a fart, here too. It hangs about: there is no wind */
  if(go){ST.still=0;ST.moved=1;if((ST.bz-=dt)<=0){ST.bz=J?.14:.6;beep(84+rnd()*50,J?.17:.2,'sawtooth',J?.055:.03,-34);if(J)noise(.2,480,.05,.03);}const l=Math.hypot(...T)||1;if(rnd()<(J?.9:.3))stBit(ST.p.map((c,i)=>c-T[i]/l*.4+(rnd()-.5)*.12),T.map(c=>-c/l*(J?2.2:.9)+(rnd()-.5)*.5),.035+rnd()*.04,any(GAS),{t:J?1.3:1,gr:.09});}else{ST.still+=dt;ST.bz=0;}
  ST.jet+=((go?J?1:.45:0)-ST.jet)*Math.min(1,dt*8);
  /* what is near */
  let n=null,nd=1e9;for(const t of S.things){if(t.mi!==ST.m&&!(t.reach))continue;const q=t.pos?t.pos():t.p,d=Math.hypot(...q.map((c,i)=>c-ST.p[i]));if(d<(t.R||1.35)&&d-(t.pri||0)<nd){nd=d-(t.pri||0);n=t;}}ST.near=n;
  if(CARD&&CARD.stt&&(CARD.stt.mi!==ST.m||Math.hypot(...(CARD.stt.pos?CARD.stt.pos():CARD.stt.p).map((c,i)=>c-ST.p[i]))>(CARD.stt.R||1.35)+1.4))closeCard();
  ST.odd=n&&!n.exit&&!stHas(n)?n:null;if(W.map||CARD)stKeys(null,null);else if(ST.odd)stKeys(['IDENTIFY',()=>stFind(ST.odd)],null);else if(n)stKeys([n.exit?'LEAVE':'INFO',()=>n.exit?STX.out():stCard(n)],n.act?[n.act[0],()=>stAct(n)]:n.story?['STORY',()=>stStory(n.story)]:S.rest&&S.rest());else stKeys(null,S.rest&&S.rest());
  if(ST.all&&!CARD&&W.newsT<=0){ST.all=0;tell('ALL '+stHere().length+' FOUND!','YOU KNOW THIS HOUSE BETTER THAN ITS PLUMBER.',8);}};
function stKeys(a,b){const W=WK;ST.use=a;const l=a?a[0]:'',k=b?b[0]:'';if(l!==W.useL){W.useL=l;keyLook($('wuse'),l);}if(k!==W.altL){W.altL=k;keyLook($('wstory'),k);$('wstory').classList.toggle('tape',k==='STORY');}W.alt=b?{go:b[1]}:null;}
function stBit(p,v,r,c,o){ST.bits.push(Object.assign({p:p,v:v,r:r,col:c,t:1,gr:.05},o));if(ST.bits.length>160)ST.bits.shift();}
function stParty(n){for(let i=0;i<(n||22);i++)stBit(ST.p.slice(),[(rnd()-.5)*3,(rnd()-.5)*3,(rnd()-.5)*3],.025+rnd()*.02,any(['#ffd23f','#ff6b88','#4de1ff','#c9e86a','#ffffff']),{t:1.6+rnd(),gr:0,dr:.8});}
function stFind(t){SAVE.found.push('in-'+t.key);save();SFX.unlock();stParty();if(stN()===stHere().length)ST.all=1;stCard(t);}
function stCard(t){const b=[];if(t.act)b.push([t.act[0],()=>stAct(t)]);if(t.story)b.push(['SEE HOW IT WAS',()=>stStory(t.story)]);if(t.more)b.push(t.more);card({n:t.n,sub:t.sub||t.l,facts:[...(t.sub&&t.l?[]:[]),...t.f.map(f=>Array.isArray(f)?f:['REAL',f])],stt:t,btn:b[0],btn2:b[1]});}
STX.use=()=>{if(CARD)closeCard(1);else if(ST.use)ST.use[1]();};
/* something to do with a thing: act: [word, {T: seconds, tick(t,dt), pose(t) for him, cam, say, end}] or a function */
function stAct(t){closeCard();const a=t.act[1];if(typeof a==='function'){a(t);return;}ST.v=[0,0,0];ST.do={a:a,t:0,o:t,c:{}};if(a.say)ST.say=[a.say,a.T];if(a.start)a.start(ST.do);}
const once=(t,fn)=>{const D=ST.do||WK.show;if(D&&D.t>=t&&!D.c[t]){D.c[t]=1;fn();}};
/* ----- the true stories: in the very room. A story: {id,n,y,dur,cap,cam(t): {e,to,f}, draw(t), hide: things that are not there then} ----- */
function stStory(id){const q=ST.S.stories[id],W=WK,f={id:'in-'+ST.S.id+'-'+id,n:q.n,y:q.y,dur:q.dur,cap:q.cap,re:1};closeCard();W.newsT=0;stClear();ST.say=null;W.show={f:f,q:q,t:0,p:'in',c:{},real:0};$('kstop').lastChild.textContent='STOP';$('krew').classList.remove('dark');$('dkeys').classList.remove('wind');QUIET=false;holdShow(0);SFX.blip();noise(.5,700,.06,.1);}
function stShowTick(dt){const W=WK,s=W.show;stKeys(null,null);if(s.wind){windTick(s,dt);return;}s.t+=dt;s.real=(s.real||0)+dt;if(s.p==='in'&&s.t>=DARK){s.p='on';s.t=0;ST.bits=[];LOOK.cut=1;}else if(s.p==='on'){if(s.q.tick)s.q.tick(s.t,dt);if(s.t>=s.f.dur){s.done=true;endShow();}}
  else if(s.p==='out'&&s.t>=DARK/2&&!s.off){if(s.f.tour){s.f.tour(s);return;}s.off=true;ST.bits=[];LOOK.cut=1;}if(s.p==='out'&&s.t>=DARK){W.show=null;hush();if(s.done&&!(SAVE.seen||(SAVE.seen=[])).includes(s.f.id)){SAVE.seen.push(s.f.id);save();}if(s.done)tell('THAT IS HOW IT WAS',s.f.n+', '+s.f.y,4);}}
/* games: K: {n, btn, start(g), tick(dt,g), draw(g), words(g), cam(g), end(g), still: he cannot move}; best results in SAVE.pg['in-'+station] = {n, best, m: medal} */
function stGame(K){closeCard();stClear();ST.say=null;melt();ST.g={K:K,t:0,c:{}};LOOK.cut=1;WK.news=null;WK.newsT=0;K.start(ST.g);}
function stGameEnd(){const g=ST.g;if(!g)return;melt();ST.g=null;LOOK.cut=1;if(g.K.end)g.K.end(g);stClear();}
function stBook(score,med,low){const k='in-'+ST.S.id,o=SAVE.pg[k]||(SAVE.pg[k]={n:0,best:null,m:0}),rec=o.best==null||(low?score<o.best:score>o.best);o.n++;if(rec)o.best=score;o.m=Math.max(o.m||0,med);save();return rec;}

/* ----- the picture ----- */
const look3=(e,to,f,near)=>{const d=to.map((c,i)=>c-e[i]),h=Math.hypot(d[0],d[2]);camera(e[0],e[1],e[2],Math.atan2(-d[0],-d[2]),Math.atan2(d[1],h),f||1,.5,.5,near||.08,400);};
/* how far the camera can go back from him: through walls it may (they are left out then), but not past the frame of an opening */
function stEye(p,d,far){const S=ST.S;let i=ST.m,out=false,l=far;if(S.mods[i].free){for(let t=.5;t<=far;t+=.15){const q=p.map((c,k)=>c+d[k]*t),h=S.hit(q,.15);if(h.some((c,k)=>ab(c-q[k])>1e-4)){l=Math.max(.9,t-.2);break;}}return{l:l,out:false,i:i};}for(let t=.1;t<=far;t+=.1){const q=p.map((c,k)=>c+d[k]*t);if(out)continue;if(inMod(S.mods[i],q,.02))continue;let ok=false;for(const L of S.mods[i].hs){const x=Math.max(...[0,1,2].map(k=>k===L.j?0:ab(q[k]-L.c[k]))),a=(q[L.j]-Math.min(L.p0,L.p1)+.06),b=Math.max(L.p0,L.p1)+.06-q[L.j];if(a>=0&&b>=0&&x<L.q+.3){if(x<L.q-.08){ok=true;const o=L.a===i?L.b:L.a;if(inMod(S.mods[o],q,.02))i=o;}else{l=Math.max(.9,t-.25);return{l:l,out:false,i:i};}break;}}
    if(!ok){const o=S.mods[i].hs.map(L=>L.a===i?L.b:L.a).find(o=>inMod(S.mods[o],q,0));if(o!=null)i=o;else out=true;}}return{l:l,out:out,i:i};}
/* the Earth below and the stars: only where there is something to see them through */
function stSky(){const S=ST.S,a=ST.lap*TAU,cv=v=>[dot3(CAM.r,v),dot3(CAM.u,v),dot3(CAM.b,v)],E=CAM.e,R=ST.er||S.er||900,h=ST.g&&ST.g.K.up||S.up||200,sun=[.35,sn(a),cs(a)];sky(rgb('#020308'),rgb('#050714'),-1,0,0,0);{const o=STARRY.m,q=WK.q;STARRY.m=OSKY;WK.q=[1,0,0,0,cs(a),-sn(a),0,sn(a),cs(a)];drawStars(0);STARRY.m=o;WK.q=q;}fog([0,0,0],0);
  nearEarth(cv([-E[0],-R-h-E[1],-E[2]]),R,cv(unit(sun)),stAxes().flatMap(cv),ST.g&&ST.g.K.sky);}
/* the axes of the Earth [x,y,z] in those of the station: it flies towards -z along a lap that leans 51.6 degrees; the place below is at [la,lo] of stBelow */
function stAxes(){const S=ST.S,i=(S.inc||51.6)*TAU/360,u=ST.trk!=null?ST.trk:ST.lap*TAU*1.0+(S.trk0||0),lo=ST.lon0||S.lon0||0;/* radial, along, across, in the axes of the Earth (north = y, 0 longitude = z) */const n0=[sn(lo),0,cs(lo)],e0=[cs(lo),0,-sn(lo)],t=[0,1,2].map(k=>e0[k]*cs(i)+(k===1?sn(i):0)),r=[0,1,2].map(k=>n0[k]*cs(u)+t[k]*sn(u)),f=[0,1,2].map(k=>-n0[k]*sn(u)+t[k]*cs(u)),c=cross3(f,r);/* station: y=r, -z=f, x=c */return[0,1,2].map(k=>[c[k],r[k],-f[k]]);}
const stBelow=()=>{const A=stAxes(),r=[A[0][1],A[1][1],A[2][1]];return[Math.asin(clamp(r[1],-1,1))*360/TAU,Math.atan2(r[0],r[2])*360/TAU];};
function stRoomDraw(V){const S=ST.S,E=CAM.e,F=CAM.b,s=WK.show,hide=s&&s.p!=='in'&&!s.off&&s.q.hide||[],see=m=>{if(V.only)return m.i===V.m;if(S.sees&&!S.sees(m))return false;const d=m.c.map((c,i)=>c-E[i]),l=Math.hypot(...d);return l<m.rad+(S.far||26)&&-dot3(d,F)>-m.rad;},cv=V.out?S.mods.findIndex(m=>m.i!==V.m&&inMod(m,E,0)):-1;
  /* the wall of a neighbour that stands between the camera and him is left out as well */const me=V.out&&!s&&!ST.g&&!ST.do,cross=f=>{const a=E.map((c,i)=>c-f.o[i]),d=ST.p.map((c,i)=>c-E[i]),n=dot3(d,f.N),t=ab(n)<1e-4?-1:-dot3(a,f.N)/n;if(t<0||t>1)return false;const q=a.map((c,i)=>c+d[i]*t);return ab(dot3(q,f.u))<f.w+.4&&ab(dot3(q,f.v))<f.l+.4;};
  const on=[];for(const m of S.mods){if(m.i===cv||!see(m))continue;on[m.i]=1;for(const k in m.F){const f=m.F[k];f.on=dot3(E.map((c,i)=>c-m.c[i]),f.n)<f.h-.02&&!(me&&m.i!==ST.m&&cross(f));if(f.on)showB(f.B);}}
  /* the short tunnel in a wall that is left out would stand between him and the camera */for(const L of S.lk)if(!L.open&&(on[L.a]||on[L.b])&&!(V.out&&L.f[V.m]&&!L.f[V.m].on))showB(L.B);
  for(const t of [...S.things,...S.props||[]]){if(!on[t.mi]||t.still||!t.draw||t.w&&!t.w.on||hide.includes(t.id))continue;if(t.w)under(t.w.fr,()=>at(t.u,t.v,0,t.draw));else{const q=t.pos?t.pos():t.p;if(Math.hypot(...q.map((c,i)=>c-E[i]))>.75)at(...q,t.draw);}}
  for(const b of ST.bits)ball(b.p[0],b.p[1],b.p[2],b.r*Math.min(1,b.t*2),b.col,{e:.12});if(S.live)S.live(on);}
function stMe(){const ch=ST.S.dress?ST.S.dress(cur()):cur(),wear=ST.S.wear||(()=>{}),D=ST.do,Q=acting(),v=ST.v,vh=Math.hypot(v[0],v[2]),sp=ST.sv||0;let po=D&&D.a.pose?D.a.pose(D.t,D):null;if(po&&po.no)return;const want=sp>.5?clamp(Math.atan2(vh,v[1]+.35*vh),0,2.6):.1,tl=ST.tl=glide('sttl',want*Math.min(1,sp/2)*.8,DT*.8),sway=.1*sn(G.t*.7),on=showing()&&ST.still>.3,yw=toYou('stme',ST.hd,toCam(ST.p[0],ST.p[2]),on);
  const o={pose:ST.jet>.75&&sp>2?'fly':'fall',t:ST.jet>.75?G.t*.3:G.t*.13,look:0,nod:-tl*.6};if(po){at(...(po.p||ST.p),()=>{wear(po);at(0,-.95,0,()=>fig(ch,Object.assign({pose:'fall',t:G.t*.13},po.o)));},po.y==null?ST.hd:po.y,po.rx||0,po.rz||0,FS);return;}
  at(ST.p[0],ST.p[1]+.03*sn(G.t*1.1),ST.p[2],()=>{wear();at(0,-.95,0,()=>perform(ch,Object.assign(o,Q?{pose:'stand',t:G.t}:{}),Q,ACT.k));},yw,tl*(on?0:1),sway*.5,FS);}
STX.draw=function(){if(ST.dk){dockDraw();return;}const S=ST.S,W=WK,s=W.show,D=ST.do;if(!S)return;let V={m:ST.m,out:true};const g=ST.g;
  let C=null;if(s&&s.p!=='in'&&!s.off)C=s.q.cam(s.p==='on'?s.t:s.f.dur);else if(g&&g.K.cam)C=g.K.cam(g);else if(D&&D.a.cam)C=typeof D.a.cam==='function'?D.a.cam(D.t,D):D.a.cam;
  if(C){const e=C.e.slice();look3(e,C.to,C.f||(PORT?1.15:.95));V.m=C.m!=null?S.mi[C.m]:ST.m;V.out=C.out!==false;V.only=C.only;}
  else{/* behind him; while he rests beside something the camera comes round to show it */
    const n=ST.near,/* a tap on the strip wins over what is near */tk=AIM.tt>0&&AIM.see?AIM.see():null,idle=ST.still>.55&&n&&!W.map&&!acting()&&!tk,q=n&&(n.pos?n.pos():n.p),to=n?wrapA((ab(n.N?0:n.w?n.w.n[1]:0)<.8&&n.w?Math.atan2(-n.w.n[0],-n.w.n[2]):Math.atan2(-(q[0]-ST.p[0]),-(q[2]-ST.p[2])))-ST.cam):0;
    /* from the side a little, or he would stand in front of it */const fs=ST.fs=ST.still>.55?ST.fs||(to>0?-1:1):0;const fo=ST.foc=glide('stf',idle&&n.w&&ab(n.w.n[1])<.8||idle&&n.free&&Math.hypot(q[0]-ST.p[0],q[2]-ST.p[2])>.3?clamp(to+.62*fs,-2.4,2.4):0,DT*(ST.still>.1?.5:2.2)),vy=ST.v[1],hv=Math.hypot(ST.v[0],ST.v[2]),fl=idle&&n.look?n.look:idle&&n.w&&ab(n.w.n[1])>.8?n.w.n[1]*.62:0,pit=glide('stp',tk?clamp(Math.atan2(tk[1],Math.hypot(tk[0],tk[2])+.6)*.8,-.9,.9):fl||clamp(Math.atan2(vy,hv+1.1)*(S.mods[ST.m].free?.4:.85),-.95,.95)-(S.mods[ST.m].pit||.13),DT*.5),yaw=ST.cam+fo;W.cam=yaw;
    const far=glide('std',(PORT?2.7:2.25)*(S.mods[ST.m].far||1)*(1+.1*ST.jet)+(idle?.2:0),DT*.5),d=[sn(yaw)*cs(pit),-sn(pit),cs(yaw)*cs(pit)],p=ST.p.map((c,i)=>c+(i===1?.1:0));V=stEye(p,d,far);const l=V.l<LOOK.stl?LOOK.stl=V.l:glide('stl',V.l,DT*.6);camera(p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l,yaw,pit,PORT?1.22:1.02,.5*DOCK.x,(PORT?.46:.5)*DOCK.y,.08,400);V={m:V.i===ST.m?ST.m:V.i,out:V.out};if(V.out)V.m=ST.m;}
  stSky();if(S.light)S.light();if(!(g&&g.K.bare||s&&s.p==='on'&&s.q.out&&s.q.out(s.t)))stRoomDraw(V);if(s&&s.p!=='in'&&!s.off)s.q.draw(s.p==='on'?s.t:s.f.dur);else if(!(g&&g.K.alone))stMe();if(D&&D.a.draw)D.a.draw(D.t,D);if(g&&g.K.draw)g.K.draw(g);
  /* the opening to take for what is looked for */
  if(!s&&!g&&!D&&ST.to&&ST.to.L&&!W.map){const L=ST.to.L,k=.5+.5*sn(G.t*4);clear(.25+.35*k,()=>{for(const i of [0,1,2])if(i!==L.j)for(const s of [-1,1]){const A=L.P.slice(),B=L.P.slice(),o=3-i-L.j;A[L.j]=B[L.j]=ST.p[L.j]<L.mid?Math.min(L.p0,L.p1)-.06:Math.max(L.p0,L.p1)+.06;A[i]+=s*L.q;B[i]+=s*L.q;A[o]-=L.q;B[o]+=L.q;bar(A,B,.03,'#c9e86a',null,1);}});}
  flush();const bp=D&&D.a.pose&&!(D.a.pose(D.t,D)||{}).no&&(D.a.pose(D.t,D)||{}).p||ST.p,h=onScreen(bp[0],bp[1]+.55,bp[2]);if(h)BUB=[h[0]-(PORT?8:9),h[1]-2,PORT?6:5.6,4,VW*DOCK.x-4];if(g&&g.K.shot)g.K.shot(g);};

/* ----- the words ----- */
STX.words=function(){const W=WK,S=ST.S,g=ST.g;if(ST.dk){dockWords();return;}if(!S)return;if(W.show){const s=W.show,d=s.p==='on'&&s.q.dark?s.q.dark(s.t):0;/* lights that fail */if(d>0){ctx.fillStyle='rgba(2,3,8,'+d+')';ctx.fillRect(0,0,VW,VH);}showWords();return;}if(!W.fold&&G.state==='result'&&!DASH.on)return;
  if(S.over&&!g)S.over();if(g){dashGame(g.K.n);g.K.words(g);stMap();return;}
  /* names over what is found, "?" over what is not, in this room and through its openings */
  const z=PORT?4.8:4.4;ST.to=null;if(!W.map&&!ST.do)for(const t of S.things){if(t.hush)continue;const q=t.pos?t.pos():t.p,l=Math.hypot(...q.map((c,i)=>c-CAM.e[i]));if(t.mi!==ST.m&&!S.mods[ST.m].hs.some(L=>(L.a===t.mi||L.b===t.mi)&&l<9&&stSees(L,q)))continue;if(t.mi===ST.m&&t.w&&!t.w.on)continue;const s=onScreen(q[0],q[1]+(t.tag==null?.38:t.tag),q[2]);if(!s||s[0]<6||s[0]>VW-6||s[1]>dashY()-3||s[1]<topY()+10)continue;
    if(t.exit){if(l>6)continue;}else if(!stHas(t)){if(ST.odd===t&&!CARD&&s[1]<(PORT?84:68)&&ab(s[0]-VW/2)<60)continue;askTag(s[0],s[1],clamp(1.15-l/12,.5,1)*(ST.odd===t?1.3:1));continue;}if(t.mi!==ST.m||l>6)continue;const k=clamp(1.15-l/14,.6,1),n=t.tn||t.n,w=txw(n,z*k,700)+7*k,x=clamp(s[0]-w/2,2,VW-w-2);glass(x,s[1]-8*k,w,7.8*k,3*k,.7);tx(n,x+w/2,s[1]-2.5*k,z*k,t.exit?'#ffa63b':'#ffffff',{al:'center',w:700});}
  const left=stHere().filter(t=>!stHas(t)).map(t=>Object.assign({t:t},stPath(t.pos?t.pos():t.p,t.mi))).sort((a,b)=>a.l-b.l),goal=W.goal&&W.goal.st?Object.assign({t:W.goal.st,n:W.goal.st.n},stPath(W.goal.st.p,W.goal.st.mi)):null,to=ST.to=goal||left[0]||null;
  if(DASH.on&&W.map!=='atlas'){dashBase(S.nn||'STATION');const B=ST.sayB=stBelow(),M=S.mods[ST.m];dashNums([['FOUND',stN()+'/'+stHere().length,'#ffd23f'],['BELOW',ab(Math.round(B[0]))+(B[0]<0?' S ':' N ')+(FLAT?'':ab(Math.round(B[1]))+(B[1]<0?' W':' E')),'#9fe8b0'],S.date?['YEAR',S.date.slice(-4),'#8fe8ff']:['SPEED',(ST.sv||0).toFixed(1)+' M/S','#9fe8b0']],dashGeo().a);dashGoal({g:'ROOM',t:M.n,l:M.l||'YOU ARE IN THIS ROOM'});stMap();
    if(to){const v=to.q.map((c,i)=>c-ST.p[i]),hz=Math.hypot(v[0],v[2]),ud=ab(v[1])>1.1&&ab(v[1])>hz;headTape([{d:toMoon(v),see:()=>to.q.map((c,i)=>c-ST.p[i]),c:'#c9e86a',q:0,n:goal?goal.n:ud?'':'SOMETHING',v:Math.max(1,Math.round(to.l))+' M'+(ud?v[1]>0?(to.L?', HATCH ABOVE':', UP'):(to.L?', HATCH BELOW':', DOWN'):''),a:ud&&v[1]>0}]);}else headTape([],['YOU HAVE SEEN IT ALL!']);}
  if(W.map==='atlas'){const g=$('acv').getContext('2d');g.clearRect(0,0,600,600);AMARK=stChart(g,300,300,276);}
  /* crew and he have something to say */
  if(ST.say&&BUB&&!CARD){ST.say[1]-=DT;if(ST.say[1]<=0)ST.say=null;else{const b=ST.say[2]&&onScreen(...ST.say[2]);bubble(ST.say[0],b?b[0]-8:BUB[0],Math.max(topY()+(PORT?34:30),b?b[1]:BUB[1]),BUB[2],BUB[3],BUB[4],clamp(ST.say[1]*3,0,1));}}
  if(ST.do&&ST.do.a.words)ST.do.a.words(ST.do.t,ST.do);
  if(W.newsT>0&&W.news&&!CARD){stHead(W.news.n,W.news.l,clamp(Math.min(W.newsT*3,(W.news0-W.newsT)*5+.2),0,1));}
  else if(ST.odd&&!CARD&&!W.map&&!ST.do)head('WHAT IS THIS?',PORT?46:36,PORT?12:14,'#ffd23f',[[askLine(),'#c9e86a']]);
  else if(ST.t<16&&!CARD&&!W.map&&!ST.do){const a=TOUCHY?[['DRAG ANYWHERE: FORWARD FLOATS, SIDEWAYS TURNS','#fff'],['UP AND DOWN AT THE RIGHT, THERE IS NO FLOOR','#c9e86a'],['A GREEN FRAME IS THE HATCH TO TAKE','#b9bcc2']]:[['ARROWS: FORWARD FLOATS, SIDEWAYS TURNS','#fff'],['SPACE UP, C DOWN, G TO BOOST','#c9e86a'],['A GREEN FRAME IS THE HATCH TO TAKE. M: PLAN','#b9bcc2']],m=VW*.94,w=Math.min(m,Math.max(...a.map(l=>txw(l[0],5.4)))+12),Y=dashY()-8-a.length*8;ctx.globalAlpha=clamp((16-ST.t)*2,0,1);glass(VW/2-w/2,Y,w,a.length*8+4,4);a.forEach((l,i)=>tx(l[0],VW/2,Y+7.6+i*8,5.4,l[1],{al:'center',max:w-8}));ctx.globalAlpha=1;}};
function stHead(n,l,k){ctx.globalAlpha=k;const L=[];let q='';for(const s of String(l).split(' ')){if(q&&txw(q+' '+s,5.4)>160){L.push([q,'#fff']);q=s;}else q=q?q+' '+s:s;}L.push([q,'#fff']);head(n,PORT?46:36,PORT?Math.min(15,15*170/txw(n,15,700)):Math.min(17,17*166/txw(n,17,700)),'#ffd23f',L);ctx.globalAlpha=1;}
const stSees=(L,q)=>{const e=CAM.e,d=q[L.j]-e[L.j];if(ab(d)<.01)return false;const t=(L.mid-e[L.j])/d;if(t<0||t>1)return false;return[0,1,2].every(i=>i===L.j||ab(e[i]+(q[i]-e[i])*t-L.c[i])<L.q);};
/* ----- the plan of the station: round window (from above, he in the middle, up is where the camera looks) and the large one (from above and from the side) ----- */
function stMap(){const [X,Y,R]=miniAt(),g=ctx,S=ST.S;g.save();g.beginPath();g.arc(X,Y,R,0,TAU);g.fillStyle='#0b1017';g.fill();g.clip();if(S&&!ST.dk){const k=R/9,c=cs(-WK.cam),s=sn(-WK.cam);g.translate(X,Y);const P=(x,z)=>[(x*c-z*-s)*k,(x*-s+z*c)*k],Q=(x,z)=>{const a=x*cs(WK.cam)-z*sn(WK.cam),b=x*sn(WK.cam)+z*cs(WK.cam);return[a*k,b*k];};
    const L=S.mods.filter(m=>!m.free).sort((a,b)=>a.c[1]+a.ext[1]-b.c[1]-b.ext[1]);for(const m of L){const e=m.ext,C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>Q(m.c[0]+a*e[0]-ST.p[0],m.c[2]+b*e[2]-ST.p[2]));g.beginPath();C.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle=m.i===ST.m?'#2f6a3c':ab(m.c[1]-ST.p[1])>m.ext[1]+1?'rgba(70,80,110,.35)':'#33405c';g.fill();g.lineWidth=.5;g.strokeStyle=m.i===ST.m?'#9be8a0':'#8fa0c8';g.stroke();}
    for(const t of S.things){if(!stHas(t)&&!t.exit)continue;const q=Q(t.p[0]-ST.p[0],t.p[2]-ST.p[2]);g.fillStyle=t.exit?'#ffa63b':MARK.ok;g.beginPath();g.arc(q[0],q[1],1,0,TAU);g.fill();}
    g.rotate(Math.PI-ST.hd+WK.cam);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-3);g.lineTo(2.1,2.3);g.lineTo(0,1);g.lineTo(-2.1,2.3);g.fill();}g.restore();bezel(g,X,Y,R,1);}
function stChart(g,x,y,R){const S=ST.S,M=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const m of S.mods)if(!m.free)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],m.c[i]-m.ext[i]);hi[i]=Math.max(hi[i],m.c[i]+m.ext[i]);}g.save();g.fillStyle='rgba(16,17,20,.9)';rr9(g,x-R,y-R,R*2,R*2,18);g.fill();
  /* forward is to the left in both */const W=hi[2]-lo[2],k=Math.min((R*2-40)/W,(R*2-120)/(hi[0]-lo[0]+hi[1]-lo[1])),X=z=>x+(z-(lo[2]+hi[2])/2)*k,hA=(hi[0]-lo[0])*k,hB=(hi[1]-lo[1])*k,y0=y-(hA+hB+50)/2+16,yA=v=>y0+(hi[0]-v)*k,yB=v=>y0+hA+50+(hi[1]-v)*k;
  for(const [j,Y,n,t] of [[0,yA,'FROM ABOVE',y0-10],[1,yB,'FROM THE SIDE',y0+hA+40]]){g.font='600 15px Jost,sans-serif';g.textAlign='left';g.fillStyle='#b9bcc2';g.fillText(n,x-R+16,t);for(const m of S.mods.filter(m=>!m.free).sort((a,b)=>j?b.ext[0]-a.ext[0]:a.c[1]-b.c[1])){const a=X(m.c[2]-m.ext[2]),b=Y(m.c[j]+m.ext[j]),w=m.ext[2]*2*k,h=m.ext[j]*2*k;g.fillStyle=m.i===ST.m?'rgba(70,160,90,.85)':'rgba(52,66,98,.8)';g.strokeStyle=m.i===ST.m?'#c9ffc9':'#8fa0c8';g.lineWidth=1.5;rr9(g,a,b,w,h,5);g.fill();g.stroke();}
    for(const t of S.things)if(stHas(t)||t.exit){const q=[X(t.p[2]),Y(t.p[j])];if(!j)M.push({p:t,k:'place',ok:true,x:q[0],y:q[1],st:t});g.beginPath();g.arc(q[0],q[1],4.5,0,TAU);g.fillStyle=t.exit?'#ffa63b':MARK.ok;g.fill();if(WK.goal&&WK.goal.st===t){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],9+2*sn(G.t*5),0,TAU);g.stroke();}}
    g.fillStyle='#fff';g.beginPath();g.arc(X(ST.p[2]),Y(ST.p[j]),6+1.5*sn(G.t*6),0,TAU);g.fill();}
  g.font='600 13px Jost,sans-serif';g.fillStyle='#8d929b';g.textAlign='right';g.fillText('IT FLIES TO THE LEFT. THE WHITE DOT IS YOU',x+R-14,y+R-12);g.restore();return M;}
const rr9=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
STX.log=function(){const S=ST.S;if(WK.map||!S||ST.dk||ST.g||WK.show||ST.do)return;closeCard();WK.map='atlas';stClear();SFX.blip();$('aname').textContent='PLAN OF '+S.n;const L=$('alist');L.textContent='';AROW=[];ASEL=-1;
  for(const m of S.mods){const P=stHere().filter(t=>t.mi===m.i),F=P.filter(stHas);if(!P.length)continue;const h=document.createElement('h4'),b=document.createElement('b'),q=document.createElement('div');h.append(m.n,b);b.textContent=F.length+'/'+P.length;q.className='agr';L.append(h,q);const row=(n,c,t)=>{const e=document.createElement('button'),i=document.createElement('i'),s=document.createElement('span'),r=document.createElement('s');e.tabIndex=-1;if(c)i.style.background=c;else{e.className='un';i.style.border='calc(var(--u)*.6) solid #8a94c8';}s.textContent=n;e.append(i,s,r);q.append(e);if(t){const k=AROW.length;AROW.push({p:t,b:e,d:[0,1,0],n:t.n});e.addEventListener('click',()=>{pickRow(k);if(WK.goal)WK.goal.st=t;});}};for(const t of F)row(t.tn||t.n,MARK.ok,t);if(F.length<P.length)row(P.length-F.length+' STILL TO FIND','',null);}
  $('atlas').classList.remove('hide');L.scrollTop=0;};
STX.key=function(k){if(CARD){if(/^(Escape|KeyF|Enter)$/.test(k)){if(k==='Enter'&&CARD.btn)cardGo();else closeCard(1);}else if(k==='KeyV'&&CARD.btn2)cardGo(2);return;}if(WK.show){if(k==='Escape'||k==='KeyF')endShow();else if(k==='Space'||k==='KeyK')holdShow(!WK.show.hold);else if(k==='KeyR'){rewDown();}else if(k==='Home')wind();return;}if(WK.map==='atlas'){atlasKey(k);if(WK.goal&&ASEL>=0)WK.goal.st=AROW[ASEL].p;return;}if(ST.g&&ST.g.K.key&&ST.g.K.key(k,ST.g))return;if(k==='KeyE'){centre();return;}
  if(k==='KeyF')STX.use();else if(k==='KeyV'){if(WK.alt)WK.alt.go();}else if(k==='KeyM')STX.log();else if(k==='Escape'){if(ST.g||ST.dk)STX.quit();else lgOpen('stats');}else if(k==='Enter'&&ST.dk)ST.dk.skip=1;};
/* a save that was made inside: back to the same spot */
STX.back=function(o){const p=UPS.find(q=>q.id===STNS.find(s=>s.id===o.id).ups);STX.dock(p,1);ST.dk.skip=1;ST.dk.ph='fly';const q=ST.dk;ST.at=o;const go=()=>{if(!ST.on||ST.dk!==q)return;if(ST.ready>0){stIn(o);tell('BACK IN '+ST.S.n,'RIGHT WHERE YOU LEFT OFF.',4);}else setTimeout(go,60);};q.wait=1;go();};
STX.spot=()=>ST.S&&!ST.dk?{st:{id:ST.id,p:ST.p.map(c=>Math.round(c*100)/100),hd:Math.round(ST.hd*100)/100,cam:Math.round(ST.cam*100)/100}}:{};
/* crew: somebody of our own in a plain overall, floating; o: what fig takes */
const crewman=(c,o,s)=>at(0,0,0,()=>at(0,-.95,0,()=>fig(c,Object.assign({pose:'fall',calm:1,t:G.t*.11},o))),0,0,0,s||FS);
const CREW=(shirt,skin,hair,col,o)=>Object.assign({name:'',skin:skin,shirt:shirt,sleeve:1,pants:'#5d6674',shoes:'#f4f4f4',bw:8,hair:hair||'short',hairCol:col||'#3a2618',fem:0},o);
/* ----- for the files of the stations ----- */
/* a point d metres off the wall at a thing, du dv along it; the way he faces to look at it, or away from it; a camera on it */
const by=(t,d,du,dv)=>t.w?t.w.o.map((c,i)=>c+t.w.u[i]*(t.u+(du||0))+t.w.v[i]*(t.v+(dv||0))+t.w.N[i]*(d||0)):[t.p[0]+(du||0),t.p[1]+(dv||0),t.p[2]+(d||0)];
const faceW=t=>Math.atan2(t.w.n[0],t.w.n[2]),view=(t,du,dv,d,f)=>({e:by(t,d*(PORT?1.6:1.34),du*1.25,dv),to:by(t,.5,0,-.12),f:f});
/* somebody else who would stand between the camera and him, or right before the lens, is left out */const tooNear=p=>{const E=CAM.e,a=ST.p.map((c,i)=>c-E[i]),b=p.map((c,i)=>c-E[i]),l=dot3(a,a)||1,u=dot3(a,b)/l;return Math.hypot(...b)<.9||u>0&&u<.9&&Math.hypot(...b.map((c,i)=>c-a[i]*u))<.55;};
const thing=id=>ST.S.things.find(t=>t.id===id);
/* floating drops, notes, crumbs */
const bitsAt=(p,n,cols,v,r,t)=>{for(let i=0;i<n;i++)stBit(p.slice(),[(rnd()-.5)*v,(rnd()-.5)*v,(rnd()-.5)*v],r*(.6+rnd()*.8),any(cols),{t:t*(.6+rnd()*.6),gr:0,dr:.5});};
/* a wobbling ball of water */
const blob=(x,y,z,r,c,o)=>{const t=G.t*3;clear(o||.55,()=>ball(x,y,z,r,c||'#8fd4ff',{k:'orb',x:1+.08*sn(t),y:1+.08*sn(t*1.3+2),z:1+.08*sn(t*.8+4)}));clear(.8,()=>ball(x-r*.35,y+r*.4,z+r*.5,r*.16,'#ffffff',{k:'orb'}));};
const gtr=()=>{/* a small guitar, upright, its face to +z */ball(0,-.16,0,.19,'#c98a45',{z:.36,y:.9});ball(0,.06,0,.145,'#c98a45',{z:.45,y:.9});cyl(0,0,0,.001,.001,'#000');at(0,-.06,.06,()=>cyl(0,0,0,.05,.012,'#2b1a10'),0,Math.PI/2);box(0,.16,.045,.05,.5,.03,'#5a3a22');box(0,.66,.045,.085,.14,.03,'#3a2416');box(0,-.24,.07,.12,.03,.02,'#3a2416');for(let i=-1;i<2;i++)box(i*.014,-.24,.085,.005,.95,.004,'#f4f4f4',1,.3);};
/* what several stations have: walls with racks, walls of the Russian kind, somebody afloat, a suit, a toilet, a bed */
const KIT={};{const B='#3a78c8';
/* walls of the western half: racks with lids, blue rails, bags tied on, lamps along the ceiling corners */
const rackWall=(f,m)=>{const H=[...f.holes,...f.wins],own=ST.S.things.concat(ST.S.props||[]).filter(t=>t.w===f).map(t=>[t.u,t.v]),free=(x,y,r)=>H.every(h=>ab(x-h[0])>h[2]+r||ab(y-h[1])>h[3]+r)&&own.every(o=>ab(x-o[0])>.55+r||ab(y-o[1])>.5+r);
  if(f.n[1]>.9){for(const s of [-1,1]){const n=Math.max(1,Math.round(f.l/1.1));for(let i=0;i<n;i++){const y=-f.l+(i+.5)*2*f.l/n;if(f.w<f.l){if(free(s*(f.w-.2),y,.1))slab(s*(f.w-.2),y,.16,f.l*1.5/n,.05,'#fffef2',1);}else{const x=-f.w+(i+.5)*2*f.w/n;if(free(x,s*(f.l-.2),.1))slab(x,s*(f.l-.2),f.w*1.5/n,.16,.05,'#fffef2',1);}}}return;}
  if(f.l<.9&&f.w<.9)return;const wide=f.w>f.l;if(f.n[1]<-.9){/* a stripe to know down by */for(const s of [-1,1])if(wide)slab(0,s*(f.l-.06),f.w*2,.07,.012,'#6d80a0');else slab(s*(f.w-.06),0,.07,f.l*2,.012,'#6d80a0');return;}
  const n=Math.round(f.w*2/1.05);for(let i=0;i<n;i++){const x=-f.w+(i+.5)*2*f.w/n,q=(i*37+f.n[0]*11+m.i*17)%5;if(!free(x,0,.3))continue;if(q===0){bagW(x,.35,.5,.4,.16);bagW(x+.05,-.2,.44,.36,.2,'#d9d4c4');}else if(q===1){for(let k=0;k<3;k++)slab(x-.24+k*.24,.4,.2,.14,.03,['#b9c4d8','#c9ccd6','#a8b4cc'][k]);screenOf(x,0,.34,.2,'#2f6a8a');for(let k=0;k<4;k++)knob(x-.24+k*.16,-.35,.03,.04,'#6b7284');}else if(q===2){laptop(x,0,'#4d8fe0');cap([x+.16,-.05,.04],[x+.3,-.7,.02],.012,.012,'#2b2d35');}else if(q===3){slab(x,.1,.66,.9,.03,'#f6f7f9');for(let k=0;k<3;k++)slab(x-.2+k*.2,-.1,.13,.34,.05,k%2?'#8fa0c0':'#dfe3ea');slab(x-.2,.4,.16,.1,.04,'#d8303a');}else{cap([x-.3,.55,.05],[x+.3,.2,.05],.025,.025,'#c9ccd6');bagW(x,-.3,.6,.42,.14,'#f1efe8');}}
  for(const y of [-.85,.85]){if(y*1.05>f.l)continue;for(let x=-f.w+.7;x<f.w-.4;x+=1.5)if(free(x,y,.05))rail(x,y,.62);}};
/* the eastern half: carpet and straps, lockers with round knobs, warm light */
const ruWall=(f,m)=>{const H=[...f.holes,...f.wins],own=ST.S.things.concat(ST.S.props||[]).filter(t=>t.w===f).map(t=>[t.u,t.v]),free=(x,y,r)=>H.every(h=>ab(x-h[0])>h[2]+r||ab(y-h[1])>h[3]+r)&&own.every(o=>ab(x-o[0])>.45+r||ab(y-o[1])>.45+r);
  if(!isNaN(f.k)||m.b)for(let y=-f.l+.55;y<f.l-.3;y+=1.1){const q=(Math.round(y*3)+(+f.k||2)*5+m.i*3)%4,w=Math.min(.42,f.w-.08);if(!free(0,y,.3))continue;if(f.n[1]>.8){slab(0,y,.12,.7,.05,'#fff6d8',1);continue;}if(f.n[1]<-.8&&m.a!==1){slab(0,y,.03,.9,.02,'#e9e0c0');continue;}if(q===0){bagW(0,y,w*1.5,.5,.16,'#cfc8b4');}else if(q===1){for(const s of [-1,1]){slab(s*w*.52,y,w*.95,.7,.04,'#c2b88e');knob(s*w*.52,y+.2,.03,.07,'#8a8468');}}else if(q===2){slab(0,y,w*1.6,.34,.06,'#9aa48a');for(let k=-1;k<2;k++){knob(k*w*.5,y+.05,.035,.1,'#2b2d35');slab(k*w*.5,y-.09,.04,.03,.07,k?'#6fe857':'#ffb52e',.7);}}else{cap([-w*.7,y-.3,.05],[w*.7,y+.25,.05],.03,.03,'#a8a890');rail(0,y+.05,.5,1,'#c9a23a');}}};
const person=(c,o)=>at(0,-.95,0,()=>fig(c,Object.assign({pose:'fall',calm:1,t:G.t*.11},o)));
/* a suit for outside, its back to the wall. The Russian one opens like a door */
const emu=(c,vis)=>{cap([0,-.25,.24],[0,.16,.24],.24,.25,c);slab(0,0,.52,.66,.16,'#f4f7fc');ball(0,.48,.26,.17,'#f4f7fc',{k:'orb'});ball(0,.48,.33,.135,vis||'#e9b93a',{k:'orb'});for(const s of [-1,1]){cap([s*.27,.18,.25],[s*.43,-.1,.33],.085,.08,c);ball(s*.45,-.18,.36,.07,'#c3cad8');cap([s*.12,-.3,.24],[s*.15,-.8,.26],.11,.1,c);cap([s*.15,-.86,.24],[s*.15,-.86,.36],.07,.07,'#c3cad8');}slab(0,.02,.28,.2,.06,'#dfe3ea',0,.46);for(let i=0;i<3;i++)slab(-.08+i*.08,.05,.04,.04,.03,['#d8303a','#3a78c8','#ffc642'][i],.3,.52);};
const wc=()=>{/* funnel, seat, rails: as it stands in Tranquility */slab(0,0,1,1.7,.03,'#dfe3ea');cap([0,-.45,.05],[0,-.45,.42],.2,.17,'#c3cad8',1);at(0,-.45,.46,()=>{sol('hoop',0,0,0,.17,.3,.17,'#f4f7fc');},0,Math.PI/2);at(0,-.45,.45,()=>cyl(0,0,0,.09,.02,'#15161a'),0,Math.PI/2);for(const s of [-1,1])bar([s*.3,-.6,.1],[s*.3,-.6,.5],.02,B);cap([.28,-.05,.05],[.2,-.1,.3],.03,.03,'#6b7284');cap([.2,-.1,.3],[.12,.05,.42],.03,.07,'#ffd23f');slab(-.28,.35,.3,.4,.08,'#a8b4cc');for(let i=0;i<3;i++)knob(-.36+i*.09,.42,.022,.1,['#6fe857','#ffb52e','#c3cad8'][i],.6);slab(.25,.5,.34,.2,.14,'#f4f7fc');knob(.25,.5,.07,.18,'#ffffff');says('WC',0,.74,.05,.022,'#2f5fc4',.4);};
const bunk=(open,c)=>{slab(0,0,.78,1.75,.05,'#f4f5f7');slab(0,0,.62,1.55,.07,open?'#1f2a44':'#dfe3ea');if(open){slab(0,-.05,.46,1.25,.14,c||'#4a7ab8');slab(0,.5,.34,.18,.17,'#f4f7fc');slab(.2,.1,.12,.16,.1,'#ffe9a8',.8);slab(-.21,.35,.1,.14,.1,'#ffb0c0');laptop(0,.1);}else{slab(.24,0,.04,.16,.1,'#6b7284');slab(0,.5,.2,.14,.09,'#8fb0f0');}};
Object.assign(KIT,{rackWall,ruWall,person,emu,wc,bunk});}
/* ----- for the older Soviet houses, which are all alike: rooms, furniture, the hull from outside, a crew that hangs about, and acts in short hand ----- */
{const SV='#c9ccd6',BK='#2b2d35',LN='#8a8468';
/* act: word, seconds, first words, o: {u, v, d: the camera beside the thing and its distance (or cam), r, x, y: where he is off the wall, turn: 0 looks at it, pose: more for fig (t,D) or the whole by at:(t,D), say: [[t, words, seconds]], fart: [t], do: [[t, fn(D)]], draw, tick} */
const play=(word,T,say,o)=>{const q=(t,D)=>o.at?o.at(t,D):{p:by(D.o,o.r||1.05,o.x||0,o.y||0),y:faceW(D.o)+(o.turn||0),o:Object.assign({pose:'fall',t:t*.08},o.pose?o.pose(t,D):{})};
  return[word,{T:T,say:say,cam:o.cam||((t,D)=>view(D.o,o.u==null?.9:o.u,o.v==null?.25:o.v,o.d||2.1)),start:o.start,end:o.end,pose:q,tick(t,dt,D){for(const f of o.fart||[])once(f,()=>SFX.fart(true));for(const [a,w,s] of o.say||[])once(a+.001,()=>{ST.say=[w,s||2];});for(const [a,f] of o.do||[])once(a+.002,()=>f(D));if(o.tick)o.tick(t,dt,D);},draw:o.draw&&((t,D)=>o.draw(t,D,q(t,D))),words:o.words}];};
/* in his hands or on him: fn in his own axes */
const onHim=(q,fn)=>at(...q.p,fn,q.y,q.rx||0,q.rz||0,FS);
const dos=o=>{const c=Object.assign({w:'#dccb9c',f:'#7a5f3c',o:'#f2f2ec',e:'#cfc9ae'},o.c),R=KIT.ruWall,M={tra:{id:'tra',c:[0,0,-4.75],r:1.05,L:1.4,a:2,k:8,w:c.e,f:c.f,deco:R,h:LN},wo1:{id:'wo1',c:[0,0,-1.5],b:[1.15,1.1,1.7],w:c.w,f:c.f,o:c.o,sc:c.sc,deco:R,h:LN},wo2:{id:'wo2',c:[0,0,2.95],b:[1.6,1.3,2.6],w:c.w2||c.w,f:c.f,o:c.o,sc:c.sc2||c.sc,deco:R,h:LN},agg:{id:'agg',c:[0,0,6.45],r:1,L:.72,a:2,k:8,w:c.e,f:c.f,h:LN},soy:{id:'soy',c:[0,0,-7.25],r:1.05,L:.95,a:2,k:8,w:'#b8b490',f:'#8a8a68',h:LN}},L=[['soy','A','tra',.42],['tra','A','wo1',.45],['wo1','A','wo2',.8],['wo2','A','agg',.45]];
  return{mods:Object.keys(o.n).map(k=>Object.assign(M[k],{n:o.n[k][0],l:o.n[k][1]},o.more&&o.more[k])),links:L.filter(l=>o.n[l[0]]&&o.n[l[2]])};};
const door=()=>{knob(0,0,.5,.1,SV);knob(0,0,.4,.14,'#8a90a4');says('EXIT',0,.02,.18,.03,'#ffa63b',.8);};
const mill=(run)=>{slab(0,0,.6,1.3,.1,'#3a3f4a');slab(0,0,.46,1.18,.12,'#15161a');for(let i=0;i<6;i++)slab(0,.5-((G.t*(run||.15)+i/6)%1)*1,.46,.02,.125,'#6b7080');for(const s of [-1,1])bar([s*.28,.6,.1],[s*.28,.6,.75],.02,SV);bar([-.28,.6,.75],[.28,.6,.75],.02,SV);};
const table=()=>{bar([0,0,0],[0,0,.6],.07,'#6b6450');slab(0,0,.95,1.1,.06,'#b98a55',0,.58);};
const loo=()=>{slab(0,0,.8,1.8,.05,LN);cap([0,-.5,.05],[0,-.44,.42],.19,.16,SV,1);at(0,-.44,.44,()=>sol('hoop',0,0,0,.15,.3,.15,'#f4f1e8'),0,Math.PI/2);cap([.25,.05,.06],[.14,-.03,.42],.03,.065,'#e9b93a');says('WC',0,.68,.06,.022,'#4f7a5c',.3);};
const cot=c=>{slab(0,0,.74,1.8,.05,LN);slab(0,-.1,.56,1.4,.16,c||'#3a5a8a');slab(0,.65,.4,.24,.14,'#f4f1e8');for(const y of [-.5,.2])slab(0,y,.6,.06,.18,BK);};
const tub=()=>{slab(0,0,.9,2.1,.04,LN);clear(.3,()=>cap([0,-.6,.44],[0,.6,.44],.36,.36,'#dff2ff'));slab(0,.94,.8,.12,.84,SV);slab(0,-.94,.8,.12,.84,SV);};
const desk=()=>{slab(0,0,1.25,.62,.45,'#6f7a62');for(let i=0;i<12;i++)slab(-.5+(i%6)*.2,.14-(i/6|0)*.17,.13,.1,.48,['#6fe857','#ffb52e','#3a4a38'][(i*5+(G.t*.5|0))%3],.4);};
const pots=(n,c)=>{slab(0,0,.75,.7,.06,LN);slab(0,0,.62,.56,.12,'#24301f');slab(0,.3,.62,.05,.3,'#fff6c8',1);for(let i=0;i<n;i++){const x=-.26+i*.52/(n-1),h=.2+.07*(i%3),w=.02*sn(G.t+i);cap([x,-.25,.15],[x+w,-.25+h,.18],.018,.007,c||'#6fb84a');}};
const suitW=()=>{slab(0,0,.78,1.7,.05,'#a8a48a');KIT.emu('#e9e4d4','#24304a');};
const LADY={name:'',skin:'#d9d4c4',shirt:'#e9e4d4',sleeve:2,pants:'#e9e4d4',shoes:'#e9e4d4',bw:10,hair:'short',hairCol:'#6a4a2a',fem:0};
const orlan=(o,c)=>{KIT.person(LADY,o);ball(0,.72,0,.27,'#f4f6fa',{k:'orb'});ball(0,.73,.1,.22,'#24304a',{k:'orb'});box(0,.05,-.24,.5,.55,.2,'#dfe3ea');for(const s of [-1,1])box(s*.1,-.62,.1,.12,.05,.06,c||'#d8303a');};
const soyuz=w=>{const g='#6f7a58';ball(0,0,-.9,1.1,g,{k:'orb'});cap([0,0,.1],[0,0,1.6],.85,1.1,'#5a6448',1);cap([0,0,1.6],[0,0,3.9],1.1,1.25,g,1);cap([0,0,-2.1],[0,0,-1.9],.45,.5,SV,1);if(w!==0)for(const s of [-1,1])wing(s*2.9,0,2.7,3.2,1.2,'#2f4a8a',4);};
/* the hull: o.w colour, o.k stripes, o.wings: [[z, angle round the hull, length, width]], o.tail: 'eng' or 'port' */
const hull=o=>{const w=o.w||'#dfe3dc',k=o.k;cap([0,0,-6.15],[0,0,-3.3],1.05,1.05,w,1);cap([0,0,-3.3],[0,0,.2],1.5,1.5,w,1);cap([0,0,.2],[0,0,1.1],1.5,2.08,w,1);cap([0,0,1.1],[0,0,5.6],2.08,2.08,w,1);if(k)for(let i=0;i<4;i++){const z=1.6+i*1.05;cap([0,0,z],[0,0,z+.5],2.1,2.1,k,1);}if(o.tail==='eng'){cap([0,0,5.6],[0,0,7.9],1.1,1.25,'#8a90a4',1);cap([0,0,7.9],[0,0,8.5],.35,.6,'#4a4f5c',1);}else cap([0,0,5.6],[0,0,7.2],1.5,1.2,'#8a90a4',1);
  for(const [z,a,l,b] of o.wings||[[-1.6,0,6.8,2.2],[-1.6,Math.PI,6.8,2.2],[-1.6,Math.PI/2,6.8,2.2]]){const r=z<-3.3?1.05:z>5.6?1.15:1.5;at(0,0,z,()=>{bar([r,0,0],[r+1,0,0],.05,SV);wing(r+1+l/2,0,0,l,b,'#2f4a8a',Math.round(l/1.3));},0,0,a);}};
/* crew who float about, look at him and say one line: P: [{m, p, y, c, l: words or nothing, w: what he wears or holds}] */
const gang=(S,P)=>{const L=S.live,K=S.tick;S.live=on=>{const s=WK.show;if(L)L(on);if(s&&s.p!=='in'||ST.g||ST.do)return;for(const k of P){if(k.if&&!k.if()||!on[S.mi[k.m]]||tooNear(k.p))continue;const near=Math.hypot(...k.p.map((c,i)=>c-ST.p[i]))<1.8,w=.1*sn(G.t*.5+k.y*3);k.a=glide('gg'+S.id+P.indexOf(k),near?1:0,DT*.5);const y=k.y+w*2+wrapA(Math.atan2(ST.p[0]-k.p[0],ST.p[2]-k.p[2])-k.y)*k.a;at(k.p[0],k.p[1]+w*.5,k.p[2],()=>{at(0,-.95,0,()=>fig(k.c,{pose:'fall',calm:1,t:G.t*.09+k.y,hand:near?{1:[.45,1.6+.12*sn(G.t*7),.15]}:{}}));if(k.w)k.w();},y,0,w,FS);}};
  S.tick=dt=>{if(K)K(dt);for(const k of P){const n=k.m===S.mods[ST.m].id&&Math.hypot(...k.p.map((c,i)=>c-ST.p[i]))<1.7;if(n&&!k.was&&k.l&&!CARD&&!ST.say&&(k.t||0)<ST.t&&!(k.if&&!k.if())){ST.say=[k.l,4,[k.p[0],k.p[1]+.55,k.p[2]]];k.t=ST.t+60;}k.was=n;}};};
const tune=(f,d,v)=>f.forEach((q,i)=>q&&beep(q,(d||.3)*1.3,'triangle',v||.05,0,i*(d||.3)));
/* acts that come back in many houses. A station gives its own words: toilet, bed, treadmill */
const sitLoo=(w,say,o)=>play(w,8,say[0],Object.assign({u:-.8,v:.3,at:(t,D)=>({p:by(D.o,.68,0,.06),y:faceW(D.o)+Math.PI,o:{pose:'sit',seat:.3,t:t,hand:{1:[.25,.85,.15],'-1':[-.25,.85,.15]}}}),do:[[.5,()=>beep(900,5,'sine',.015,200)]],say:[[3.4,say[1],2.2],say[2]?[6.1,say[2],1.8]:[99,'']],fart:[2.3,3]},o)),
  nap=(w,say,o)=>play(w,7,say[0],Object.assign({u:-.8,at:(t,D)=>({p:by(D.o,.32),y:faceW(D.o)+Math.PI,o:{pose:'stand',t:0,nap:1,hand:{1:[.1,1.3,.2],'-1':[-.1,1.3,.2]}}}),do:[[2,()=>noise(.9,240,.07,.2)],[3.4,()=>noise(.9,240,.07,.2)]],say:[[5.1,say[1],1.8]],fart:[4.6]},o)),
  jog=(w,say,cam,o)=>play(w,9,say[0],Object.assign({cam:()=>cam,at:(t,D)=>({p:by(D.o,.68,0,-.15),y:Math.PI,o:{pose:'run',t:t*(t>6?.3:1.3)}}),tick(t,dt,D){if(t<6&&(D.c.s=(D.c.s||0)-dt)<0){D.c.s=.24;noise(.05,500,.12,.005);}},say:[[2.6,say[1],2.2],[6.8,say[2],2]],fart:[6.3],draw(t,D){for(const s of [-1,1])bar(by(D.o,.1,s*.25,-.1),by(D.o,.72,s*.1,-.15),.012,'#e9b93a');}},o));
/* steering in a game: [x, y], sideways and up, from keys, stick and the keys UP and DOWN */
const steer=up=>{const K=(...k)=>k.some(c=>KEYS[c])?1:0;let x=K('ArrowRight','KeyD')-K('ArrowLeft','KeyA'),y=K('ArrowUp','KeyW')-K('ArrowDown','KeyS');if(STICK.id!==null){x+=STICK.x;y+=STICK.y;}if(up)y+=(KEYS.Space||jumpDown?1:0)-(downDown||KEYS.KeyC?1:0);const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y];};
/* the military stations (Almaz): living room in front, work room behind it, the port at the back. o.n: wo1, wo2, agg, soy */
const almaz=o=>{const D=dos(Object.assign({},o,{n:{wo1:o.n.wo1,wo2:o.n.wo2,agg:o.n.agg},more:o.more}));if(o.n.soy)D.mods.push({id:'soy',n:o.n.soy[0],l:o.n.soy[1],c:[0,0,8.3],r:1.05,L:.95,a:2,k:8,w:'#b8b490',f:'#8a8a68',h:LN});if(o.n.soy)D.links.push(['agg','A','soy',.42]);return D;};
/* medal card at the end of a game: v points, G the three limits */
const prize=(K,v,G,real,again)=>{const m=v>=G[0]?3:v>=G[1]?2:v>=G[2]?1:0,r=stBook(v,m);if(m)SFX.good();card({n:v+' POINTS',sub:(m?MEDW[m]:'NO MEDAL YET')+(r?', YOUR BEST YET':''),facts:real.map(f=>['REAL',f]).concat([['GOAL','Gold from '+G[0]+', silver from '+G[1]+', bronze from '+G[2]+'.']]),btn:[again,()=>stGame(K)]});};
Object.assign(KIT,{sitLoo,nap,jog,steer,almaz,prize,play,onHim,dos,door,mill,table,loo,cot,tub,desk,pots,suitW,orlan,soyuz,hull,gang,tune});}
