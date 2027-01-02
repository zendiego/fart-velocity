/* FART VELOCITY: the grand finale and the memorial. The names are in web/credits-data.js; index.html fetches both (crdOpen). The pages of the menu (CREDITS) are made in index.html from the same names (crdPages).
   The user's wishes: the finale is the reward for 100 %, for everybody in the history of spaceflight; the memorial "especially to those that died trying" is its heart; the dedication is the last thing of all, alone among the stars.
   It runs in the place of the visitor centre, as the museum does: VIS.on is true and VIS.tick, draw, words, key are those below; VIS.sc is set, so the tape player is its panel (PAUSE, REWIND). STOP is SKIP here: one part on (f.next).
   Everything is drawn from the time s.t alone, so pause, rewind and skipping need nothing more.
   C.Q is the whole run, a list of [from, to, kind, ...]: title, plate (names as a constellation in front of a world), flown, src, you, mtitle, mem, sky, ded. C.P the parts one can skip to.
   RULES of the memorial: no jokes, no farts, no blips, no score, nobody's last moments. A star lights up for every name and stays. SKIP and CLOSE ask once more there (ask9). It is the same in the finale and by itself.
   During the memorial and the dedication the panel is away (VIS.bare); a tap, a key or the mouse brings it back for some seconds */
(()=>{
const D=CRED,$=id=>document.getElementById(id),C={on:false},ONE=[1,0,0,0,1,0,0,0,1],SKYM=[[1,0,0],[0,-sn(TILT),cs(TILT)],[0,-cs(TILT),-sn(TILT)]],wrap=$('wrap'),
  hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);},names=s=>s?s.split(';'):[],QUIET9=['mtitle','mem','sky','ded'];
/* ---------- what happens when ---------- */
function build(kind){const Q=[],P=[];let t=0;const add=(k,d,o)=>{Q.push(Object.assign({a:t,b:t+d,k:k},o));t+=d;},part=n=>P.push({t:t,n:n});
  if(kind==='fin'){part('BEGIN');add('open',9);let n=0;
    const src=()=>{part('SOURCES');add('title',4.6,{n:'WHERE IT ALL COMES FROM',l:'The ground, the sky, the music and the words of this game.',i:++n,w:'moon'});for(const [h,L] of D.SRC.slice(1))add('plate',3+L.length*.6,{h:h,w:'moon',L:L.slice(0,8).map(q=>[q[0],''])});};
    for(const p of D.PARTS){if(p.id==='crew')src();part(p.n);const L=[...p.S.map(s=>({h:s[0],w:s[1],L:crdNames(s[2])})),...crdAuto(p).map(q=>Object.assign(q,{f:p.auto==='radio'}))];add('title',4.6,{n:p.n,l:p.id==='crew'?CRDCREW():p.l,i:++n,w:L[0]?L[0].w:'earth'});
      if(p.id==='crew'){add('flown',D.FLOWN.length*.1+5,{w:'earth'});continue;}
      for(const s of L)for(let i=0;i<s.L.length;i+=8){const q=s.L.slice(i,i+8);add('plate',s.f?2.5+q.length*.3:2.9+q.length*.42,{h:s.h,w:s.w,L:q});}}
    add('you',13,{w:'earth'});}
  /* the memorial */
  part('IN MEMORY');const m0=t;add('mtitle',8,{n:'IN MEMORY',l:'of those who died on the way to the stars',big:1});let si=0;
  for(const [n,L] of D.MEM){if(n!=='AND ALL THE OTHERS')add('mtitle',4.4,{n:n});for(const [h,d,who,s,o] of L){const w=names(who),q=o||{},iv=q.many?.6:1.7,hold=3.8+(s||'').length/15;add('mem',1.8+w.length*iv+hold,{h:h,d:d,L:w,s:s||'',many:q.many,band:q.band||0,iv:iv,si:si});si+=w.length;}}
  C.m=[m0,t];C.sn=si;add('sky',kind==='fin'?9:14);
  if(kind==='fin'){part('');const w=D.DED.length/15;add('ded',5+w+18);}
  C.Q=Q;C.P=P;C.dur=t;C.kind=kind;}
const at9=t=>C.Q.find(q=>t<q.b)||C.Q[C.Q.length-1],solemn=t=>QUIET9.includes(at9(t).k);
/* ---------- the worlds behind the names ---------- */
const BIG=['jupiter','saturn','uranus','neptune'];
function free(fn){const q=WK.q,m=STARRY.m,w=WD,s=SUN.slice();WK.q=ONE;STARRY.m=SKYM;WD=null;try{fn();}finally{WK.q=q;STARRY.m=m;WD=w;SUN[0]=s[0];SUN[1]=s[1];SUN[2]=s[2];}}
const space=()=>{sky(rgb('#010207'),rgb('#04060f'),-1,0,0,0);drawStars(0);fog([0,0,0],0);},look=(e,yaw,pitch,fov,ax,ay)=>camera(e[0],e[1],e[2],yaw,pitch||0,fov,ax,ay,.02,400);
const ups=id=>UPS.find(p=>p.id==='orb-'+id);
function world(w,u,d){/* u: seconds since this world came, d: how long it stays */
  const go=w.startsWith('st-')||w==='eye',k=CALM?1:smooth(0,3.4,u),out=CALM?0:sm(u,d-1.5,d),rg=w==='saturn'||w==='uranus',z0=(rg?7.6:4.3)*(at9(C.t).k==='you'?1+3.6*smooth(0,3.4,C.t-at9(C.t).a):1),z=PORT?z0*1.5:z0*.98,far=1-k,o3=out*out*out;
  /* he comes from afar, drifts, and goes past on the right, close by */
  const e=[far*3.4+o3*2.5+(CALM?0:.16*sn(u*.12)),far*-.9+.1*sn(u*.09),z+far*far*46-o3*(z+2)+.25*cs(u*.1)];look(e,far*.07,0,.84,.5,PORT?.27:.5);space();SUN[0]=-.62;SUN[1]=.36;SUN[2]=.7;
  if(go){const p=ups(w==='st-iss'||w==='st-sts'?'iss':u%24<12?'hst':'webb');earthAt(-4.6,-5.2,-9,6.4,G.t*.02,.5,.03);if(p)at(0,.1,0,()=>p.draw(),.6+u*.07,.25,.1,w==='eye'?.3:.115);}
  else if(w==='earth')earthAt(0,0,0,1,.4+u*.045,.35,.04);
  else at(0,0,0,()=>planet3(w),.5+u*.05,.16,w==='uranus'?1.2:.1);
  /* dust that streams by, so that one feels the speed */
  if(!CALM){const v=(far*far*46+o3*8);for(let i=0;i<46;i++){const a=i*2.399,r=1.3+3.2*hs(i),zz=((hs(i+50)*44-u*1.1-v*.35)%44+44)%44;ball(cs(a)*r,sn(a)*r,z-zz+1,.006+.006*hs(i+9),'#bcd4ff',{e:1});}}
  flush();}
/* the same world is one visit, however many plates stand in front of it */
function visit(t){const Q=C.Q;let i=Q.indexOf(at9(t)),a=i,b=i;const w=Q[i].w||'earth';while(a>0&&Q[a-1].w===w)a--;while(b<Q.length-1&&Q[b+1].w===w)b++;return[w,t-Q[a].a,Q[b].b-Q[a].a];}
/* the quiet sky of the memorial: the night side of the Earth far below, a little light at its edge */
function still(t,ded){const k=ded?1:0;look([0,0,0],CALM?0:t*.0022,.1+.25*k,1,.5,.5);space();
  if(!ded){const r=PORT?4.6:7.5;SUN[0]=.55;SUN[1]=-.12;SUN[2]=-.8;look([0,0,0],0,0,.8,.5,.5);const y=-r-(PORT?2.05:1.62),p=onScreen(0,y,-5.2);earthAt(0,y,-5.2,r,1+(CALM?0:t*.0016),.6,.03);C.lim=p&&[p[0],p[1],r*CAM.f/p[2]*VH/2];}else C.lim=null;flush();}
/* night down there, and only the edge of the day */
function night(){const L=C.lim;if(!L)return;const g=ctx,q=g.createRadialGradient(L[0],L[1],L[2]*.86,L[0],L[1],L[2]*1.04);q.addColorStop(0,'rgba(1,2,8,.95)');q.addColorStop(.55,'rgba(1,2,8,.86)');q.addColorStop(.76,'rgba(1,2,8,.45)');q.addColorStop(.8,'rgba(1,2,8,.2)');q.addColorStop(1,'rgba(1,2,8,0)');g.fillStyle=q;g.beginPath();g.arc(L[0],L[1],L[2]*1.04,0,TAU);g.fill();}
/* ---------- stars and letters, in the units of the display ---------- */
const GLW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(255,255,255,1)');G.addColorStop(.08,'rgba(255,252,240,.95)');G.addColorStop(.2,'rgba(190,214,255,.34)');G.addColorStop(.5,'rgba(120,160,255,.08)');G.addColorStop(1,'rgba(80,120,255,0)');g.fillStyle=G;g.fillRect(0,0,64,64);return c;})();
const star=(x,y,r,a)=>{if(a<=.01)return;const g=ctx,o=g.globalAlpha;g.globalAlpha=Math.min(1,a)*o;g.globalCompositeOperation='lighter';g.drawImage(GLW,x-r,y-r,r*2,r*2);g.globalCompositeOperation='source-over';g.globalAlpha=o;};
const fade=(u,d,i,o)=>clamp(Math.min(u/(i||.7),(d-u)/(o||.7)),0,1),al=(a,fn)=>{if(a<=.005)return;const g=ctx,o=g.globalAlpha;g.globalAlpha=o*a;fn();g.globalAlpha=o;};
function wrapT(s,z,w){const L=[''];for(const q of String(s).split(' ')){const p=L[L.length-1];if(p&&txw(p+' '+q,z)>w)L.push(q);else L[L.length-1]=p?p+' '+q:q;}return L;}
const para=(s,x,y,z,w,c,o)=>{const L=wrapT(s,z,w);L.forEach((l,i)=>tx(l,x,y+i*z*1.42,z,c,Object.assign({al:'center',ol:1.6},o)));return L.length*z*1.42;};
const low9=()=>FH-dashGeo('film').h;/* where the panel begins, also while it is away */
/* names as a constellation: where the stars of a plate stand. Two flanks beside the world, one below it on an upright phone */
function spots(n,i0){const H=low9(),O=[];if(PORT){const y0=H*.5,h=Math.min(25,(H-y0-8)/Math.max(n,5));for(let i=0;i<n;i++)O.push([18+19*(i%2)+9*hs(i+i0),y0+h*(i+.45),VW-58,h]);return O;}
  const l=Math.ceil(n/2),y0=40,h=Math.min(30,(H-y0-8)/Math.max(4,l));for(let i=0;i<n;i++){const r=i>=l,j=r?i-l:i;O.push([(r?VW*.635:14)+22*hs(i*3+i0)*(j%2?1:.35),y0+h*(j+.5),VW*.3,h]);}return O;}
function plate(q,u){const d=q.b-q.a,n=q.L.length,S=spots(n,q.a|0),a=fade(u,d,.35,.5),past=CALM?0:sm(u,d-.6,d),z1=Math.min(PORT?8.2:7.6,S[0][3]*.4),z2=Math.min(PORT?5.8:5.2,S[0][3]*.3),g=ctx,cx=VW/2,cy=PORT?low9()*.27:low9()/2,s=1+past*past*.5-(CALM?0:.05*(1-sm(u,0,.9)));
  al(a,()=>{g.save();g.translate(cx,cy);g.scale(s,s);g.translate(-cx,-cy);const T=i=>.25+i*.3;
    /* the figure draws itself from star to star; on a wide screen each flank is a figure of its own */const half=PORT?99:Math.ceil(n/2);g.strokeStyle='#9fc2ff';g.lineWidth=.45;for(let i=1;i<n;i++){if(i===half)continue;const k=clamp((u-T(i)+.25)/.35,0,1);if(k<=0)continue;const A=S[i-1],B=S[i],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,m=3.2/l;if(m*2>1)continue;al(.5,()=>{g.beginPath();g.moveTo(A[0]+dx*m,A[1]+dy*m);g.lineTo(A[0]+dx*(m+(1-2*m)*k),A[1]+dy*(m+(1-2*m)*k));g.stroke();});}
    q.L.forEach(([nm,why],i)=>{const k=clamp((u-T(i))/.45,0,1),p=S[i];if(k<=0)return;star(p[0],p[1],(5.5+6*(1-k))*(1+.08*sn(G.t*2+i*2)),k);al(k,()=>{tx(nm.toUpperCase(),p[0]+7,p[1]+(why?.4:z1*.36),z1,'#ffffff',{w:600,ol:1.8,max:p[2]});if(why)tx(why,p[0]+7,p[1]+z2*1.25,z2,'#a9c4ee',{ol:1.5,max:p[2]});});});g.restore();});
  al(fade(u,d,.5,.4),()=>{tx(q.h,VW/2,PORT?17+DASH.sat:17,PORT?8.6:8.2,'#ffd23f',{al:'center',w:600,ol:1.8,max:VW-24});});}
function title(q,u){const d=q.b-q.a,y=PORT?low9()*.6:low9()*.52;al(fade(u,d,.6,.6),()=>{const z=PORT?17:22,L=wrapT(q.n,z,PORT?VW-24:VW*.74);tx(String(q.i),VW/2,y-z*1.5*(1)-(L.length-1)*z*.9,PORT?8:8,'#ffd23f',{al:'center',w:600,ol:1.6});L.forEach((l,i)=>tx(l,VW/2,y-(L.length-1-i)*z*1.05,z,'#ffffff',{al:'center',w:600,ol:2.4,max:VW-20}));para(q.l,VW/2,y+(PORT?15:16),PORT?8:7.4,PORT?VW-30:VW*.62,'#cfe0ff');});}
/* everybody who ever went: a star for each, in the order in which they were born. Names come up in lanes, so that no two stand on top of each other */
function flown(q,u){const N=D.FLOWN,rate=10,n=Math.min(N.length,Math.floor(u*rate)),d=q.b-q.a,g=ctx,H=low9(),cx=VW/2,cy=PORT?H*.27:H*.5,R=PORT?62:58,a=fade(u,d,.6,1.4);
  al(a,()=>{for(let i=0;i<n;i++){const ag=u-i/rate,w=hs(i*1.7),an=i*2.39996+u*(.03+.02*hs(i)),r=R*(1+1.5*Math.pow(hs(i+77),1.4))*(1-.25*Math.exp(-ag*1.6)),x=cx+cs(an)*r*(PORT?.86:1.72),y=cy+sn(an)*r*(PORT?1.02:.74),b=Math.exp(-ag*.9);star(x,y,1.5+w*1.3+7*b,.5+.3*w+b);}
    const lanes=PORT?[2,9]:[4,9],L=lanes[0]*lanes[1],W=VW/lanes[0],z=PORT?7:6.4,life=L/rate,y0=PORT?H*.56:34,h=PORT?(H*.9-y0)/lanes[1]:(H-y0-20)/lanes[1];
    for(let i=Math.max(0,n-L);i<n;i++){const ag=u-i/rate,c=i*7%L,col=c%lanes[0],row=c/lanes[0]|0;let x=W*(col+.5);al(clamp(Math.min(ag/.25,(life-ag)/.6),0,1),()=>tx(N[i],x,y0+h*(row+.7),z,'#ffffff',{al:'center',w:600,ol:1.8,max:W-5}));}
    tx(n+(n===N.length?' PEOPLE':''),VW/2,H-7,PORT?12:11,'#ffd23f',{al:'center',w:600,ol:2});});}
function open9(q,u){const d=q.b-q.a,y=low9()*(PORT?.62:.5),z=PORT?15:20;al(fade(u,d,1.2,1),()=>{const L=PORT?['NOBODY','FLIES ALONE']:['NOBODY FLIES ALONE'];L.forEach((l,i)=>tx(l,VW/2,y+i*z*1.1,z,'#ffffff',{al:'center',w:600,ol:2.4}));});al(fade(u-2.4,d-2.4,1,1),()=>para('You have seen everything there is to see. Now meet the people who made it possible.',VW/2,y+(PORT?z*2.3:z*1.1),PORT?8.4:8,PORT?VW-30:VW*.6,'#cfe0ff'));}
/* the stars of all who flew gather and write two words */
let YP=null;function youAt(){const k=VW+'.'+FH;if(YP&&YP.k===k)return YP;const c=document.createElement('canvas'),L=PORT?['AND','YOU']:['AND   YOU'],w=c.width=PORT?180:366,h=c.height=PORT?190:96,g=c.getContext('2d'),z=PORT?Math.min(84,(low9()*.66)/2.1):84;g.font='700 '+z+'px '+(getComputedStyle(document.body).fontFamily||'sans-serif');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';L.forEach((l,i)=>g.fillText(l,w/2,h/2+(i-(L.length-1)/2)*z*1.28,w-4));
  const d=g.getImageData(0,0,w,h).data,A=[],r=rng(7);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>140)A.push([x,y]);const P=[];for(let i=0;i<D.FLOWN.length;i++){let b=null,m=-1;for(let j=0;j<7;j++){const q=A[r()*A.length|0];let e=1e9;for(let n=Math.max(0,P.length-260);n<P.length;n++){const v=(P[n][0]-q[0])**2+(P[n][1]-q[1])**2;if(v<e)e=v;}if(e>m){m=e;b=q;}}P.push(b);}
  const X=(VW-w)/2,Y=low9()*(PORT?.35:.5)-h/2;return YP={k,P:P.map(p=>[p[0]+X,p[1]+Y])};}
function you(q,u){const d=q.b-q.a,H=low9(),A=lgAll(),P=youAt().P,cx=VW/2,cy=PORT?H*.27:H*.5,R=PORT?62:58;al(fade(u,d,.3,1.4),()=>{P.forEach((p,i)=>{const t=u+q.a,an=i*2.39996+(u+D.FLOWN.length*.1)*(.03+.02*hs(i)),r=R*(1+1.5*Math.pow(hs(i+77),1.4)),x=cx+cs(an)*r*(PORT?.86:1.72),y=cy+sn(an)*r*(PORT?1.02:.74),k=CALM?1:smooth(.3+1.6*hs(i+5),3+1.8*hs(i+5),u);star(x+(p[0]-x)*k,y+(p[1]-y)*k,2+hs(i)*1.3+k*.5,.75+.25*sn(G.t*2+i));});});
  al(fade(u-5,d-5,1,1.2),()=>para('You were curious '+comma(A[0])+' times.',VW/2,H*(PORT?.8:.86),PORT?9:9,VW-30,'#ffd23f'));}
/* ---------- the memorial ---------- */
/* where the star of a name ends up: high in the sky, a wide band. Small stars without a name fill the gaps */
const home=i=>{const u=(i*.61803398875)%1,v=hs(i*3+1);return[VW*(.03+.94*u),FH*((PORT?.05:.06)+(PORT?.30:.36)*v+.1*sn(u*5))];},dusty=i=>{const u=hs(i*1.31+4),v=(hs(i*2.17+9)+hs(i*3.3+2)+hs(i*.77))/3;return[VW*u,FH*((PORT?.0:.0)+(PORT?.5:.62)*v+.1*sn(u*5)+.02)];};
function lay(q){const n=q.L.length,z=q.many?(PORT?6.6:6.2):(PORT?10.5:10.5),cols=q.many?PORT?(n>14?2:1):n>12?3:2:1,rows=Math.ceil(n/cols),lh=q.many?z*1.75:z*1.75,w=q.many?Math.min((VW-14)/cols,24+Math.max(...q.L.map(l=>txw(l,z,600)))):VW*.8,hN=rows*lh,note=q.s?wrapT(q.s,PORT?7.4:6.8,PORT?VW-28:VW*.66):[],hT=(PORT?30:27),all=hT+hN+(note.length?8+note.length*10:0),y=PORT?Math.max(FH*.36,(FH*1.04-all)/2):Math.max(FH*.14,(FH*.92-all)/2);
  return{z,cols,rows,lh,w,y,yn:y+hT,note,ys:y+hT+hN+8,p:i=>{const c=q.many?i/rows|0:0,r=q.many?i%rows:i,W=cols*w,nw=txw(q.L[i],z,600);return q.many?[VW/2-W/2+c*w+7,y+hT+r*lh]:[VW/2-Math.min(nw,VW*.8)/2-7,y+hT+r*lh];}};}
function mem(q,u){const d=q.b-q.a,L=q.l9&&q.l9.k===VW+FH?q.l9:(q.l9=Object.assign(lay(q),{k:VW+FH})),e=fade(u,d,1.1,1.1);
  al(e,()=>{tx(q.h,VW/2,L.y,PORT?8.8:8.2,'#e8eefc',{al:'center',w:600,ol:1.6,max:VW-18});tx(q.d,VW/2,L.y+(PORT?11.5:10.5),PORT?7.4:6.8,'#9db0d2',{al:'center',ol:1.4,max:VW-18});});
  q.L.forEach((n,i)=>{const k=clamp((u-1.8-i*q.iv-.3)/1.1,0,1),p=L.p(i);al(Math.min(k,e),()=>tx(n,p[0]+7,p[1]+L.z*.35,L.z,'#ffffff',{w:600,ol:1.6,max:q.many?L.w-16:VW*.8}));});
  const t0=1.8+q.L.length*q.iv*.8+.4;al(Math.min(e,clamp((u-t0)/1.2,0,1)),()=>L.note.forEach((l,i)=>tx(l,VW/2,L.ys+i*10,PORT?7.4:6.8,'#c3d2ee',{al:'center',ol:1.5})));}
/* all the stars lit so far. They wait beside the name, then rise to their place and stay */
function lit(t){const dim=at9(t).k==='sky'?1:.62;for(const q of C.Q){if(q.k!=='mem'||q.a>t)continue;const u=t-q.a,d=q.b-q.a,L=q.l9&&q.l9.k===VW+FH?q.l9:(q.l9=Object.assign(lay(q),{k:VW+FH}));
    q.L.forEach((n,i)=>{const k=u-1.8-i*q.iv;if(k<=0)return;const h=home(q.si+i),p=L.p(i),m=CALM?u>d-.6?1:0:smooth(d-1,d+3.4,u),x=p[0]+(h[0]-p[0])*m,y=p[1]+(h[1]-p[1])*m,b=Math.exp(-k*.9),tw=CALM?1:.86+.14*sn(G.t*(1+hs(i))+q.si+i);star(x,y,(q.many?4:5.5)*(1-m)+(3.3+1.6*hs(q.si+i))*m+9*b*clamp(k*3,0,1),clamp(k*2,0,1)*((1-m)+m*dim)*tw);});
    if(q.band){const o=q.a|0,g=ctx;g.fillStyle='#e6eeff';for(let i=0;i<q.band;i++){const k=clamp((u-1.5-hs(i+o)*Math.min(6,d-3.5))/1.6,0,1);if(k<=0)continue;const p=dusty(i+o*7),r=.28+.34*hs(i*5+o);ctx.globalAlpha=k*(.24+.42*hs(i*9+o))*dim*1.15;g.fillRect(p[0]-r/2,p[1]-r/2,r,r);}ctx.globalAlpha=1;}}}
function mtitle(q,u){const d=q.b-q.a,y=FH*(PORT?.55:.55),z=q.big?PORT?17:20:PORT?11:11.5;al(fade(u,d,1.4,1.3),()=>tx(q.n,VW/2,y,z,'#ffffff',{al:'center',w:600,ol:2,max:VW-16}));if(q.l)al(fade(u-1.6,d-1.6,1.4,1.3),()=>para(q.l,VW/2,y+(PORT?15:16),PORT?8.6:8.4,VW-30,'#c3d2ee'));}
/* the last words */
function ded(q,u){const d=q.b-q.a,z=PORT?10:10.5,L=wrapT(D.DED,z,PORT?VW-34:VW*.68),h=L.length*z*1.6,y=(FH-h)/2+z,T=D.DED.length/15/L.length;L.forEach((l,i)=>al(Math.min(clamp((u-4-i*T)/2.2,0,1),clamp((d-1-u)/3,0,1)),()=>tx(l,VW/2,y+i*z*1.6,z,'#ffffff',{al:'center',ol:1.4})));}
/* ---------- the run of it ---------- */
const sh=()=>WK.show;
function jump(t){const s=sh();if(!s||s.p!=='on')return;melt();s.wind=null;$('dkeys').classList.remove('wind','ffwd');s.t=clamp(t,0,C.dur-.1);C.t=s.t;C.sure=0;if(s.hold)holdShow(0);DECK.re=1;LOOK.cut=1;}
/* in the quiet part nobody is thrown out by accident: the first time it only asks */
function ask9(what){if(!solemn(C.t)||at9(C.t).k==='ded')return false;if(C.sure>0&&C.what===what)return false;C.sure=5;C.what=what;C.keys=5;return true;}
function next(d){const t=C.t,L=C.P;if(d<0){let i=L.length-1;while(i>0&&L[i].t>t-3)i--;jump(L[i].t);return;}const n=L.find(p=>p.t>t+.05);if(!n){if(C.kind==='mem')endShow();return;}if(ask9('skip'))return;if(!solemn(t))SFX.blip();jump(n.t);}
function song(t){const q=at9(t);if(q.k==='ded')return t-q.a<2?null:'dedic';if(QUIET9.includes(q.k))return'memoir';if(q.k==='open'||q.k==='flown'||q.k==='you')return'flown';const w=q.w||'earth';return w==='earth'||w==='eye'?'flown':w==='pluto'?'charon':w;}
const own={
 tick(dt){const s=sh();if(!s){leave();return;}if(s.p==='out'){C.o+=dt;if(C.o>1.1)leave();return;}
  if(s.wind){if(solemn(s.t))s.wind.n=1e9;windTick(s,dt);C.t=s.t;bare();return;}s.t+=dt;s.real=(s.real||0)+dt;C.t=s.t;C.keys=Math.max(0,C.keys-dt);C.sure=Math.max(0,C.sure-dt);CRD.song=song(s.t);CRD.still=solemn(s.t);AWAKE.at=performance.now()/1000;
  if(C.kind==='fin'&&C.t>C.Q[C.Q.length-1].a&&SAVE.fin<2){SAVE.fin=2;save();}
  if(s.t>=C.dur){s.done=true;C.t=C.dur;s.p='out';s.t=0;C.o=.9;}bare();},
 draw(){const t=Math.min(C.t,C.dur-.001),q=at9(t);free(()=>{if(QUIET9.includes(q.k))still(t,q.k==='ded');else world(...visit(t));});},
 words(){const t=Math.min(C.t,C.dur-.001),q=at9(t),u=t-q.a;if(QUIET9.includes(q.k))night();({open:open9,title,plate,flown,you,mtitle,mem,sky(){},ded})[q.k](q,u);if(QUIET9.includes(q.k)&&q.k!=='ded')al(q.k==='sky'?clamp((q.b-t)/2.4,0,1):1,()=>lit(t));
  /* dark between the loud part and the quiet one, and at both ends */let b=Math.max(1-t/1.2,0);if(C.kind==='fin')b=Math.max(b,1-Math.abs(t-C.m[0])/1.3,1-Math.abs(t-C.Q[C.Q.length-1].a)/1.6);if(sh()&&sh().p==='out')b=Math.max(b,C.o/.9);if(t>C.dur-1.5)b=Math.max(b,1-(C.dur-t)/1.5);b=clamp(b,0,1);if(b>0){ctx.globalAlpha=b;ctx.fillStyle='#000';ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1;}
  if(C.sure>0&&solemn(t)){const m=(C.what==='skip'?'TO PASS OVER THE MEMORIAL':'TO LEAVE THE MEMORIAL')+', PRESS ONCE MORE',z=PORT?6.8:6.4,w=txw(m,z,600)+14,y=VH-16;glass(VW/2-w/2,y,w,11,4);tx(m,VW/2,y+7.8,z,'#ffffff',{al:'center',w:600,max:VW-16});}},
 key(k,rep){const s=sh();if(!s)return true;const b=VIS.bare;C.keys=4;if(rep)return true;if(k==='Space'||k==='Enter')playDown();else if(k==='KeyR')rewDown();else if(k==='MediaFastForward')windDown(1);else if(k==='Home')wind();else if(k==='KeyS')next(1);else if(k==='ArrowRight'||k==='ArrowLeft'){if(!b)next(k==='ArrowRight'?1:-1);}else if(k==='Escape')endShow();else if(k==='KeyH'||k==='KeyT'||k==='KeyF'||k==='KeyV')return true;else return/^Arrow/.test(k);return true;},
 layer:()=>null,lr(d){next(d);return true;},dp:()=>true,dpad(i){if(i===2)next(-1);else if(i===3)next(1);else C.keys=4;}};
/* the panel steps aside for the quiet part */
function bare(){const s=sh(),b=solemn(C.t)&&!(C.keys>0)&&!s.hold&&!s.wind&&s.p==='on';if(b!==!!VIS.bare){VIS.bare=b;melt();DECK.re=1;LOOK.cut=1;wrap.classList.toggle('crdq',b);}}
const wake=()=>{if(C.on)C.keys=Math.max(C.keys,4);};for(const n of ['pointerdown','pointermove'])wrap.addEventListener(n,wake,{passive:true});
/* STOP is SKIP as long as it runs */
const KS=$('kstop'),KS0=KS.innerHTML,KS1='<svg viewBox="0 0 12 10"><path d="M1.500 1l4 4-4 4zM5.500 1l4 4-4 4zM9.700 1h1.300v8H9.700z" fill="currentColor"/></svg><span>SKIP</span>';
function open(kind,back){build(kind);Object.assign(C,{on:true,t:0,o:0,keys:kind==='mem'?0:3,sure:0,back:back||null,was:Object.assign({},VIS),keep:WK.show});for(const k of ['pad','arr','y','x'])delete VIS[k];Object.assign(VIS,own,{on:true,bare:false});hush();radHold();
  const f={id:'crd-'+kind,n:kind==='mem'?'IN MEMORY':'THE GRAND FINALE',dur:C.dur,cap:[],tag:kind==='mem'?'AT YOUR OWN PACE':'THANK YOU, ALL OF YOU',re:true,next:()=>next(1),ask:()=>ask9('leave'),/* winding forward ends where the memorial begins, and there every name gets its time */far:t=>{const q=C.Q.find(q=>solemn(q.a+.01));return solemn(t)?t:q?q.a-.05:C.dur-.5;}};WK.show={f:f,t:0,real:0,p:'on',c:{},at:{}};VIS.sc=f;wrap.classList.add('crd');KS.innerHTML=KS1;tapeKeys();holdShow(0);CRD.on=true;CRD.song=song(0);CRD.still=kind==='mem';DECK.re=1;LOOK.cut=1;C.o=0;}
function leave(){if(!C.on)return;C.on=false;hush();holdShow(0);melt();WK.show=C.keep||null;for(const k in VIS)if(!(k in C.was))delete VIS[k];Object.assign(VIS,C.was,{bare:false});C.was=null;CRD.on=false;CRD.song=null;CRD.still=false;KS.innerHTML=KS0;wrap.classList.remove('crd','crdq');$('dkeys').classList.remove('wind','ffwd','held','stop');G.shake=0;DECK.re=1;LOOK.cut=1;const b=C.back;C.back=null;if(b)b();}
CRD.open=open;CRD.C=C;CRD.jump=jump;CRD.build=build;
})();
