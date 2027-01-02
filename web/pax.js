/* ---------- the passengers of the buggy ----------
   The user's wish, 2027-01-02: "you can have a passenger you find out there and change them out as you discover them e.g. aliens, local fauna of strange creatures that sci fi has mentioned on these planets that you can collect using the jellys collected".
   Every creature is an IDEA somebody once had about that world, told as a true fact on its card (sources in FACTS.md), and the creature itself is our own: name, looks, words. Nothing out of a book, film or show that is still protected.
   PAXL in index.html is the list (id, place, price, name), as LOGS, QUESTS and the map need it without this file. Here: P[id] = {draw(o), home(k, o), voice, lines}.
   draw(o): feet at 0, looking along z. o.sit: the origin is the top of the cushion. o: t clock, up arms in the air 0 to 1, sq squashed, look, nod, mouth, lean (sideways), push (how hard he is pressed back), joy.
   home: the place round its middle, with the creature in it unless it is out for a drive. k: how much it has eaten, 0 to 1: it comes nearer with every helping */
window.PAX=(()=>{const F=FAUNA,W=WARES,V=(a,b,c)=>[a,b,c],mix=(a,b,k)=>a+(b-a)*k,mx3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),S=Math.sin,C=Math.cos;
 /* arm from the shoulder A to the hand B, the elbow out and down */
 const arm=(A,B,r,col,s,hc,o)=>{const K=[(A[0]+B[0])/2+s*.07,(A[1]+B[1])/2-.05,(A[2]+B[2])/2-.02];F.limb(A,K,r,r*.85,col);F.limb(K,B,r*.85,r*.7,col);W.mitt(K,B,r*.95,hc||col,o);};
 const leg=(A,K,B,r,col)=>{F.limb(A,K,r,r*.85,col);F.limb(K,B,r*.85,r*.65,col);};
 /* squashed towards the seat, leaning and pressed back */
 const pose=(o,fn)=>at(0,0,0,()=>under([1+.25*(o.sq||0),0,0,0,1-.28*(o.sq||0),0,0,0,1+.25*(o.sq||0),0,0,0],fn),0,-(o.push||0),-(o.lean||0));
 const bob=(o,w)=>.012*S((o.t||0)*(w||2.1));

 const P={
 /* ----- Timber: the beaver on two legs of the Moon Hoax, 1835. No tail, a hut with a chimney, and a fire ----- */
 timber:{h:1.05,sh:1.16,voice:[330,'triangle',1.25],draw(o){const t=o.t,f='#8a5630',d='#6a3f22',b='#d2a46a',sit=o.sit,u=o.up||0,y=sit?0:.15;skin(0,()=>pose(o,()=>{
   for(const s of [-1,1]){if(sit){leg([s*.13,.10,.08],[s*.17,.13,.26],[s*.16,.03,.40],.085,f);at(s*.17,.0,.42,()=>W.foot3(0,0,0,.082,d,{n:4,trk:0}),s*.25,-.5);}else{F.limb([s*.11,.24,0],[s*.13,.07,.02],.10,.07,f);W.foot3(s*.14,0,.05,.085,d,{n:4,ts:.9});}}
   at(0,y+bob(o)*.5,0,()=>{
    W.body('pxt',[[0,0,-.02,.01,.01,.01],[0,.01,-.02,.15,.13,.13],[0,.10,-.01,.235,.19,.21],[0,.25,0,.245,.19,.235],[0,.41,0,.205,.165,.19],[0,.55,.01,.15,.13,.14],[0,.64,.02,.11,.10,.10],[0,.69,.02,.01,.01,.01]],f,{r:(p,v,a)=>{p[1]+=.008*S(a*9+v*31);}});
    W.spots('pxt',[[.44,3.1416,.33,.92]],b,.007);
    /* his lantern: he knows about fire */const L=sit?[0,.17,.345]:[.30,.10,.26];at(L[0],L[1],L[2],()=>{cyl(0,-.03,0,.060,.025,'#3a3f4a');cyl(0,.095,0,.062,.022,'#3a3f4a');for(let i=0;i<4;i++)bar([C(i*1.571+.8)*.05,0,S(i*1.571+.8)*.05],[C(i*1.571+.8)*.05,.10,S(i*1.571+.8)*.05],.006,'#3a3f4a');F.orb(0,.05,0,.034+.004*S(t*13),'#ffb030',{e:1,y:1.35});F.orb(0,.15,0,.014,'#3a3f4a');bar([-.04,.12,0],[0,.155,0],.006,'#3a3f4a');bar([.04,.12,0],[0,.155,0],.006,'#3a3f4a');});
    for(const s of [-1,1]){const A=[s*.155,.50,.06],r=sit?[s*.085,.24,.33]:s>0?[.28,.27,.25]:[-.20,.27,.20],B=mx3(r,[s*(.31+.03*S(t*17+s)),.86+.05*S(t*15+s*2),.08],u);arm(A,B,.052,f,s,d,{n:4,k:u?.1:.7});}
    at(0,.76+bob(o),.03,()=>{
     W.body('pxth',[[0,0,-.15,.01,.01,.01],[0,0,-.14,.08,.08,.08],[0,.02,-.04,.170,.155,.145],[0,.02,.06,.172,.150,.150],[0,-.01,.15,.135,.105,.120],[0,-.03,.22,.094,.068,.085],[0,-.035,.258,.05,.04,.05],[0,-.035,.27,.01,.01,.01]],f,{r:(p,v,a)=>{const k=Math.max(0,1-ab(v-.45)*3);p[0]*=1+.05*k*ab(S(a*6));}});
     W.spots('pxth',[[.80,3.1416,.16,1.35]],b,.006);
     F.orb(0,.018,.262,.042,'#2b2024',{y:.72,x:1.15});F.orb(.012,.036,.285,.010,'#ffffff',{e:.3});
     /* the teeth of beavers are orange: there is iron in them */const m=o.mouth||0;F.orb(0,-.095-.02*m,.185,.045+.02*m,'#4a1a1e',{y:.5+.7*m});for(const s of [-1,1])F.piece('pxtt',(L,l)=>F.horn(L,[[0,.02,0,.019,.010],[0,-.03,.006,.020,.010],[0,-.072,.004,.018,.007]],[0,0,1],l,6),'#f29a34',s*.021,-.085,.218);
     at(0,-.13-.05*m,.13,()=>F.orb(0,0,.02,.062,b,{y:.45}),0,.2*m);
     for(const s of [-1,1]){F.orb(s*.125,.150,-.045,.050,f,{z:.6});F.orb(s*.127,.152,-.022,.030,'#d98a80',{z:.5});W.peep(s*.098,.118,.112,.048,s,{col:'#5a3416',lid:f,t:t+.4,turn:.40,pu:.55,up:.85});
      for(const k of [-1,0,1])F.limb([s*.07,-.03+.012*k,.215],[s*.21,-.02+.045*k,.20],.0035,.002,'#f4e6d0');}
     /* a tuft */F.piece('pxtf',(L,l)=>{for(const [x,a] of [[-.03,-.3],[0,.05],[.03,.35]])F.horn(L,[[x,0,0,.022,.016],[x+a*.06,.05,.0,.016,.012],[x+a*.16,.095,-.02,.002,.002]],[0,0,1],l,6);},d,0,.165,-.01);
    },o.look||0,o.nod||0);});}));},
  home(k,o){const t=G.t;skin(0,()=>{
   /* the pond */sol('disc',2.3,.03,.5,1.5,.05,1.15,'#3f9db0',.12);sol('disc',2.3,.05,.5,1.34,.02,1.0,'#6fc6cf',.22);for(let i=0;i<9;i++){const a=i*.7+.2;F.orb(2.3+C(a)*1.5,.05,.5+S(a)*1.15,.13+.05*S(i*5),'#8d8f99',{y:.6});}
   for(let i=0;i<3;i++){const f=(t*.35+i/3)%1;clear(.5*(1-f),()=>at(2.3,.07,.5,()=>W.ring9('pxr',.9,.02,'#d9f6f4'),0,0,0,f*.9+.1));}});
   /* the lodge: higher than a beaver's at home, with a door and a chimney */at(-1.5,0,-1.25,()=>{skin(0,()=>{F.piece('pxlo',(L,l)=>{const S0=F.coat('pxlo',[[0,0,0,1.18,1.18,1.18],[0,.35,0,1.12,1.12,1.12],[0,.85,0,.88,.88,.88],[0,1.30,0,.52,.52,.52],[0,1.55,0,.22,.22,.22],[0,1.62,0,.01,.01,.01]],{r:(p,v,a)=>{const q=1+.05*S(a*7+v*9)+.03*S(a*13-v*17);p[0]*=q;p[2]*=q;}});F.skinM(L,S0,l,{m:14,n:30});},'#6d5238');
     for(let i=0;i<34;i++){const a=i*i*.7,h=.10+1.15*((i*.618)%1),r=1.17*Math.sqrt(Math.max(.05,1-(h/1.62)**2*.96)),b=a+.75+.3*S(i*3),c=V(C(a)*r,h,S(a)*r),q=.42;if(ab(wrapA(a-1.571))<.45&&h<.95)continue;F.limb([c[0]-C(b+1.57)*q*.4,c[1]-.12,c[2]-S(b+1.57)*q*.4],[c[0]+C(b+1.57)*q*.4,c[1]+.14,c[2]+S(b+1.57)*q*.4],.045,.036,i%3?'#9a7048':'#b98a58');}
     /* the door */at(0,0,1.02,()=>{F.orb(0,.32,-.02,.42,'#1d120c',{z:.28,y:1.15});for(let i=0;i<7;i++){const a=i/6*3.1416,q=(i+1)/6*3.1416;if(i<6)F.limb([C(a)*.44,.34+S(a)*.47,.05],[C(q)*.44,.34+S(q)*.47,.05],.06,.06,'#b98a58');}for(const s of [-1,1])F.limb([s*.44,0,.06],[s*.44,.36,.05],.06,.06,'#b98a58');F.orb(0,.22,.03,.10+.012*S(t*9),'#ff9a30',{e:.9,z:.4});});
     W.turn('pxch',[[[.10,.52],[.15,.52],[.16,.48],[.13,.46],[.13,0]]],'#8d8f99',.30,1.28,-.25);});PROP.steam(.30,1.85,-.25,6,'#dfe0e6',1.5,t);
    brd(1.55,.0,.45,1.05,.46,.04,'#b98a58',[['NO TAIL.',.03,'#3a2312'],['DO NOT ASK.',.02,'#3a2312']]);bar([1.55,-.3,.42],[1.55,.1,.42],.035,'#8a5a34');},.35);
   if(o)at(mix(-.6,.15,k),o.hop||0,mix(.25,1.55,k),()=>P.timber.draw(o),o.ry||0);},pos:k=>[mix(-.6,.15,k),0,mix(.25,1.55,k)]},

 /* ----- Loop: Kepler's people of the Moon, 1634. More snake than man, legs longer than a camel's, a skin like a sponge, and a nap in the noon sun ----- */
 loop:{h:1.35,sh:1.30,voice:[520,'sine',.8],draw(o){const t=o.t,c='#8d74d0',d='#5b4699',b='#d9c8f6',u=o.up||0,sit=o.sit,y=sit?0:1.18;skin(0,()=>pose(o,()=>{
   for(const s of [-1,1]){const q=.03*S(t*1.3+s);if(sit){const H=[s*.12,.10,0],K=[s*(.20+.02*S(t*.9)),.66+q,.30],B=[s*.15,-.13,.50];leg(H,K,B,.046,c);F.orb(K[0],K[1],K[2],.056,d);at(B[0],B[1]-.03,B[2],()=>W.foot3(0,0,0,.060,d,{n:2,trk:0}));}else{const K=[s*.16,.62,-.10],B=[s*.15,.05,.04];leg([s*.11,y+.08,0],K,B,.046,c);F.orb(K[0],K[1],K[2],.056,d);W.foot3(B[0],0,B[2],.062,d,{n:2,ts:.8});}}
   at(0,y,0,()=>{/* once round on the seat, then up */
    const Q=[];for(let i=0;i<9;i++){const a=-2.2+i*.72;Q.push([C(a)*.155,.075+.012*i,S(a)*.155-.01]);}const sw=.05*S(t*1.1),x=(o.look||0)*.05;Q.push([.02,.24,-.10],[-.03+sw*.3,.40,-.12],[0+sw*.6,.58,-.07],[.03+sw,.76,.0],[x+sw*.8,.92,.05]);
    W.arm(Q,.105,.060,c,{p:1});/* belly side, lighter, and the pores of a sponge */for(let i=10;i<14;i++)F.limb([Q[i-1][0],Q[i-1][1],Q[i-1][2]+.035],[Q[i][0],Q[i][1],Q[i][2]+.03],.060,.048,b);
    for(let i=0;i<22;i++){const k=Math.min(12,Math.floor(i*13/22)),f=(i*.618)%1,a=i*i*.7,q=mx3(Q[k],Q[k+1],f),r=mix(.100,.062,k/13);if(k<9&&S(a)<0||k>8&&S(a)>.2)continue;F.orb(q[0]+C(a)*r,q[1]+(k<9?ab(S(a))*r:0),q[2]+(k<9?0:S(a)*r),.016,d,{y:k<9?.5:1});}
    for(const s of [-1,1]){const A=[s*.06,.60,-.05],B=mx3(s>0?[.17,.44,.20]:[-.15,.40,.16],[s*(.30+.05*S(t*9+s)),1.06+.06*S(t*11+s*2),.05],u);arm(A,B,.026,c,s,d,{n:2,k:u?.1:.8});
     if(s>0&&u<.5)at(B[0],B[1]+.03,B[2]+.04,()=>{/* something cold and green */clear(.55,()=>W.turn('pxgl',[[[.046,.12],[.032,0],[0,.002]]],'#d9f6ff'));F.orb(0,.055,0,.033,'#62e83a',{y:1.3,e:.35});F.limb([.01,.06,0],[.045,.19,.01],.005,.005,'#ff6b88');});}
    const N=Q[Q.length-1];at(N[0],N[1]+.05+bob(o),N[2]+.02,()=>{
     W.body('pxlh',[[0,.03,-.10,.01,.01,.01],[0,.03,-.09,.055,.055,.055],[0,.045,-.01,.092,.090,.085],[0,.030,.08,.078,.068,.070],[0,.000,.17,.056,.044,.050],[0,-.012,.235,.062,.040,.044],[0,-.014,.262,.04,.026,.03],[0,-.014,.272,.01,.01,.01]],c);
     W.spots('pxlh',[[.72,3.1416,.24,1.1]],b,.004);const m=o.mouth||0;at(0,-.040,.225,()=>W.grin(0,0,.035,.042,m,{up:.3,teeth:0}));for(const s of [-1,1])F.orb(s*.026,.012,.262,.008,d);
     /* eyes, and the sun glasses: on the nose while he basks, on the brow when there is something to see */const g=o.shade==null?1:o.shade;for(const s of [-1,1]){W.peep(s*.062,.078,.055,.032,s,{col:'#3a7a2c',lid:d,t:t*.7,turn:.35,pu:.35,up:.45,lash:1});}
     at(0,.078+.075*(1-g),.105-.055*(1-g),()=>{for(const s of [-1,1]){at(s*.050,0,0,()=>{F.orb(0,0,0,.043,'#15161c',{z:.30,y:.85});F.orb(-.012,.014,.011,.010,'#ffffff',{e:.5,z:.4});},s*.30);F.limb([s*.088,.004,-.012],[s*.10,0,-.10],.006,.005,'#ffd23f');}F.limb([-.014,.006,.012],[.014,.006,.012],.006,.006,'#ffd23f');},0,-.5*(1-g));
     /* a straw hat with two holes for what he hears with */at(0,.118,-.03,()=>{W.turn('pxha',[[[0,.085],[.060,.080],[.082,.050],[.086,.005]],[[.086,.005],[.175,-.008],[.178,-.016],[.085,-.008]]],'#f0d48a');W.turn('pxhb',[[[.0865,.030],[.0885,.018],[.0885,.008]]],'#ff6b88');for(const s of [-1,1])W.feeler([[s*.05,.05,0],[s*.085,.13,-.01],[s*.12+.01*S(t*3+s),.19,.0]],.010,c,'#ffd23f',.020,.2);},0,-.10);
    },o.look||0,o.nod||0);});}));},
  home(k,o){const t=G.t;skin(0,()=>{
   /* the burrow they slip into when the sun gets too much */at(-1.9,0,-1.1,()=>{W.ring9('pxbu',.62,.20,'#a5a6af',.10);F.orb(0,.03,0,.60,'#0e0b16',{y:.10});for(let i=0;i<11;i++){const a=i*.571;F.orb(C(a)*(.80+.06*S(i*3)),.06,S(a)*(.80+.06*S(i*3)),.17+.05*S(i*7),i%2?'#b9bac2':'#9a9ba6',{y:.75});}});
   at(1.15,2.35,-.55,()=>W.parasol('pxpa',1.15,['#ff8a5a','#fff4dc']),0,-.12);F.limb([1.15,0,-.55],[1.15,2.35,-.55],.028,.024,'#d8dce8');
   /* a mat, a bottle, sun cream */W.turn('pxcr',[[[0,.25],[.03,.25],[.03,.20],[.06,.18],[.06,0]]],'#ff9a3d',1.35,0,.70);});
   brd(-.45,.0,-1.75,1.0,.40,.04,'#8d74d0',[['CAVE OPEN',.03,'#ffffff'],['BY NIGHT ONLY',.02,'#ffe9a8']]);bar([-.45,-.3,-1.78],[-.45,.1,-1.78],.03,'#5b4699');
   at(.25,0,mix(-.45,.55,k),()=>{W.deckch(['#ffd23f','#ff8a5a']);if(o)at(0,.56+(o.hop||0),-.02,()=>P.loop.draw(Object.assign({},o,{sit:1})),clamp(o.ry||0,-.5,.5)*.4);},.15);},pos:k=>[.25,.56,mix(-.45,.55,k)]},

 /* ----- Canalina: a digger of Percival Lowell's canals, 1895. By his sums a Martian could be three times as large as we are. She is small: a child ----- */
 canalina:{h:1.20,sh:1.26,voice:[255,'square',1.5],draw(o){const t=o.t,c='#d06a40',d='#a04a2a',bl='#3c62c8',b='#f0a880',u=o.up||0,sit=o.sit,y=sit?0:.24;skin(0,()=>pose(o,()=>{
   for(const s of [-1,1]){if(sit){leg([s*.13,.10,.06],[s*.16,.13,.27],[s*.15,-.05,.38],.085,bl);at(s*.15,-.10,.42,()=>W.foot3(0,0,0,.085,'#5a3a22',{n:2,trk:0}));}else{F.limb([s*.12,y+.08,0],[s*.13,.10,.01],.10,.085,bl);W.foot3(s*.14,0,.04,.095,'#5a3a22',{n:2,ts:1});}}
   at(0,y+bob(o)*.5,0,()=>{/* a wide chest: the air is thin */
    W.body('pxc',[[0,0,0,.01,.01,.01],[0,.01,0,.16,.13,.13],[0,.10,0,.205,.165,.175],[0,.25,0,.205,.160,.175],[0,.42,0,.245,.175,.190],[0,.54,.0,.225,.155,.165],[0,.63,.0,.12,.10,.10],[0,.68,0,.01,.01,.01]],c);
    F.piece('pxcd',(L,l)=>F.zoneM(L,F.coat('bdpxc',[]),l,.02,.50,.008),bl);for(const s of [-1,1]){F.limb([s*.10,.36,.178],[s*.13,.55,.13],.020,.020,bl);F.limb([s*.13,.55,.13],[s*.12,.58,-.08],.020,.020,bl);F.orb(s*.10,.38,.197,.021,'#ffd23f');}PROP.rbox&&at(0,.16,.172,()=>PROP.rbox(.16,.11,.02,.008,'#2f4ea6'));
    const hold=sit?{1:[.15,.30,.30],'-1':[-.15,.30,.30]}:o.dig?{1:[.20,.42+.06*S(t*4),.30],'-1':[-.02,.28+.10*S(t*4),.34]}:{1:[.33,.42,.18],'-1':[-.28,.16,.10]};
    /* her shovel: across the knees, or at work */if(sit){F.limb([-.40,.28,.34],[.34,.33,.34],.018,.018,'#e0b070');at(.36,.33,.34,()=>F.piece('pxsh',(L,l)=>F.horn(L,[[0,0,0,.05,.012],[.05,0,0,.085,.012],[.17,0,.01,.075,.010],[.235,0,.015,.012,.006]],[0,0,1],l,8),'#c3cad8'));}else{const p=hold[1],q=hold['-1'],e=o.dig?[mix(p[0],q[0],2.1),mix(p[1],q[1],2.1),p[2]+.12]:[.36,-.10,.20],a=o.dig?p:[.33,.86,.17];F.limb(a,e,.018,.018,'#e0b070');at(e[0],e[1],e[2],()=>F.piece('pxsv',(L,l)=>F.horn(L,[[0,.02,0,.05,.012],[0,-.04,0,.085,.012],[0,-.15,.01,.075,.010],[0,-.20,.015,.012,.006]],[0,0,1],l,8),'#c3cad8'));}
    for(const s of [-1,1]){const B=mx3(hold[s],[s*(.37+.04*S(t*13+s)),1.02+.06*S(t*16+s*2),.04],u*(sit?1:.9));arm([s*.215,.52,.02],B,.066,c,s,d,{n:3,k:u?.15:.8,s:1.15});}
    at(0,.80+bob(o),.02,()=>{
     W.body('pxch',[[0,-.15,0,.01,.01,.01],[0,-.145,0,.07,.07,.08],[0,-.09,.005,.155,.125,.150],[0,.0,.0,.190,.160,.175],[0,.09,-.005,.170,.150,.160],[0,.16,-.01,.09,.085,.09],[0,.185,-.01,.01,.01,.01]],c);
     /* ears like sails */for(const s of [-1,1]){at(s*.165,.03,-.01,()=>{const w=.10*S(t*2.3+s)+.35*u;at(0,0,0,()=>{F.twin('pxce',(L,l)=>F.horn(L,[[-.02,0,0,.05,.022],[.08,.05,-.02,.115,.016],[.20,.11,-.035,.125,.014],[.31,.17,-.045,.075,.012],[.37,.21,-.05,.008,.006]],[0,0,1],l,12),c,s);F.twin('pxci',(L,l)=>F.horn(L,[[.02,.02,.012,.035,.010],[.10,.06,-.004,.075,.010],[.20,.105,-.020,.080,.009],[.29,.15,-.032,.040,.008]],[0,0,1],l,10),b,s);},0,0,s*w);});
      W.peep(s*.073,.022,.148,.050,s,{col:'#e0a020',lid:d,t:t+.9,turn:.30,pu:.5,up:.85,lash:1});F.orb(s*.118,-.052,.128,.030,'#f08a70',{z:.4,y:.7});
      /* pigtails */let A=[s*.13,-.02,-.11];for(let i=1;i<4;i++){const B=[s*(.15+.03*i),-.02-.075*i,-.12-.02*i-.05*(o.push||0)*i*6];F.limb(A,B,.032-.004*i,.030-.004*i,'#5a1f12');A=B;}F.orb(A[0],A[1],A[2],.026,'#ffd23f');}
     F.orb(0,-.022,.178,.024,d,{y:.8});const m=Math.max(.25,o.mouth||0);W.grin(0,-.080,.166,.082,m,{up:.4,bow:.55,teeth:1,c:'#4a1420'});
     /* hard hat with a lamp */at(0,.085,-.005,()=>{W.turn('pxcp',[[[0,.140],[.06,.134],[.12,.108],[.165,.060],[.182,.0]],[[.182,0],[.215,-.006],[.215,-.018],[.178,-.014]]],'#ffc928');F.limb([0,.140,-.03],[0,.100,.13],.020,.018,'#ffe48a');cyl(0,.035,.165,.034,.03,'#5a5f70');F.orb(0,.05,.195,.028,'#fff6d0',{e:.9});},0,-.10);
    },o.look||0,o.nod||0);});}));},
  home(k,o){const t=G.t;skin(0,()=>{
   /* the one canal of Mars that is really there: 2.7 metres so far */at(-1.1,0,-1.0,()=>{for(const s of [-1,1])for(let i=0;i<8;i++)F.orb(-1.55+i*.44,.06,s*(.58+.05*S(i*5)),.24+.05*S(i*3),i%2?'#b9562f':'#c9683c',{y:.65});box(0,.02,0,3.1,.03,.9,'#6a2a18');box(-.25,.05,0,2.5,.03,.74,'#3f9db0');for(let i=0;i<4;i++){const f=(t*.16+i/4)%1;clear(.45*S(f*3.1416),()=>box(-1.35+2.2*f,.085,.12*S(i*4),.34,.008,.03,'#d9f6f4'));}},.25);
   for(const [x,z,r] of [[1.9,-1.2,.62],[2.5,-.7,.42],[1.4,-1.75,.40]])F.orb(x,.10,z,r,'#c9683c',{y:.85});
   /* a bucket of water from the pole */PROP.pail&&at(1.35,0,.2,()=>PROP.pail('#4f7dff'));});
   brd(-2.35,0,.45,1.15,.52,.04,'#ffd23f',[['CANAL NO. 1',.03,'#18204a'],['READY IN 9,000 YEARS',.02,'#18204a']]);bar([-2.35,-.3,.42],[-2.35,.1,.42],.035,'#8a5a2b');
   if(o)at(mix(.35,.45,k),o.hop||0,mix(-.55,1.30,k),()=>P.canalina.draw(Object.assign({dig:o.work},o)),o.ry||0);},pos:k=>[mix(.35,.45,k),0,mix(-.55,1.30,k)]},

 /* ----- Drip: from the swamps of Venus, where everything is dripping wet (Arrhenius, 1918) ----- */
 drip:{h:.95,sh:.92,voice:[190,'sawtooth',.7],draw(o){const t=o.t,c='#3fae94',d='#2a7a72',b='#dff0a8',u=o.up||0,sit=o.sit;skin(0,()=>pose(o,()=>{const th=.10+.02*S(t*2.3)+.05*(o.mouth||0);
   for(const s of [-1,1]){/* folded legs of a frog */const K=[s*.33,.24,.10],B=[s*.21,sit?-.02:.03,.30];leg([s*.15,.10,-.05],K,B,.075,c);F.orb(K[0],K[1],K[2],.072,c);W.foot3(B[0],sit?-.03:0,B[2],.085,d,{n:3,trk:0});for(let i=0;i<3;i++)F.orb(s*(.27+.02*i),.30-.05*i,.06-.05*i,.022,d,{y:.6});}
   W.body('pxd',[[0,0,-.02,.01,.01,.01],[0,.01,-.02,.17,.16,.16],[0,.10,-.01,.255,.215,.230],[0,.24,.0,.270,.215,.245],[0,.38,.02,.245,.195,.235],[0,.50,.03,.215,.170,.210],[0,.59,.03,.14,.12,.14],[0,.635,.03,.01,.01,.01]],c);
   W.spots('pxd',[[.36,3.1416,.28,1.0]],b,.008);W.spots('pxd',[[.45,.35,.08,.24],[.62,-.5,.07,.22],[.30,-.3,.09,.26],[.72,.9,.05,.16],[.50,-1.35,.05,.16],[.34,1.25,.06,.18]],d,.009);
   /* the throat, in and out */F.orb(0,.33,.19,.05+th,b,{z:.75,y:.8});
   for(const s of [-1,1]){const B=mx3([s*.13,.10,.33],[s*.34,.86+.05*S(t*14+s),.10],s<0?u:0);if(s>0){/* holds the leaf */arm([.19,.33,.10],[.25,.52,.24],.040,c,1,d,{n:3,k:.9});}else arm([-.19,.33,.10],B,.040,c,-1,d,{n:3,k:.2});}
   at(0,.50+bob(o,1.7),.04,()=>{const m=o.mouth||0;W.grin(0,.0,.215,.155,m,{up:.35,bow:.55,teeth:0,c:'#1d4a44'});for(const s of [-1,1]){F.orb(s*.118,.135,.06,.078,c);W.peep(s*.122,.150,.085,.062,s,{col:'#f2b233',lid:d,t:t*1.1,turn:.38,pu:.45,up:.8});F.orb(s*.03,.065,.198,.010,d);}
    /* the tongue: out after jello */if(o.tg>0){const q=S(Math.min(1,o.tg)*3.1416),E=[.5*q,.10*q+.25*q*q,.2+1.5*q];W.arm([[0,-.01,.17],[E[0]*.4,.06*q,.2+.6*q],[E[0]*.75,.16*q,.2+1.05*q],E],.030,.022,'#ff7a8a',{p:1});F.orb(E[0],E[1],E[2],.055,'#ff7a8a');}
   },(o.look||0)*.5,(o.nod||0)*.5);
   /* a leaf against the rain that never stops. It bends back at speed */const w=-.25-(o.push||0)*3.5+.04*S(t*2);at(.25,.52,.24,()=>{F.limb([0,-.16,.01],[.0,.34,-.02],.016,.013,'#4f8a3a');at(0,.34,-.02,()=>{W.cloth('pxle',(a,v)=>{const q=a*TAU,r=v*(.40+.05*C(q)+.02*S(q*7)*v);return[C(q)*r,-.16*v*v+.02*S(q*7)*v,S(q)*r];},28,6,'#6cc24a');for(let i=0;i<7;i++){const q=i/7*TAU;F.limb([0,.012,0],[C(q)*.36,-.115,S(q)*.36],.009,.004,'#4f9a38');}},0,w*.6);},0,w);
   for(let i=0;i<5;i++){const f=(t*.8+i*.37)%1,a=i*i*.7+1;F.orb(.22+C(a)*.40,.70-.70*f*f,.12+S(a)*.38,.016*(1-.4*f),'#a8e8ff',{y:1.5,e:.2});}}));},
  home(k,o){const t=G.t;skin(0,()=>{
   sol('disc',0,.03,-.2,2.5,.05,1.9,'#2f6e5c',.12);sol('disc',0,.06,-.2,2.25,.02,1.65,'#4a9a78',.2);for(let i=0;i<4;i++){const f=(t*.5+i*.27)%1,a=i*i*.7;F.orb(C(a)*1.5,.07,-.2+S(a)*1.0,.13*f+.01,'#a8e0b0',{y:.8});}
   /* lilies to sit on, reeds, a mushroom or two */for(const [x,z,r] of [[.1,.25,.62],[-1.3,.35,.42],[1.4,-.7,.46]])F.piece('pxli',(L,l)=>{const n=[26,16,10][l];F.sheet(L,[[.02,.02],[.8,.02],[1,.075]].map(([q,h])=>[...Array(n+1)].map((_,j)=>{const a=.25+j/n*(TAU-.5);return[S(a)*q,h,C(a)*q,0];})),{n:[0,1,0]});},'#58b048',x,.07,z,[r,1,r]);
   for(let i=0;i<9;i++){const a=2.6+i*.42,x=C(a)*2.2,z=-.2+S(a)*1.7,h=.9+.5*ab(S(i*3));F.limb([x,0,z],[x+.08*S(t*.8+i),h,z],.022,.014,'#5a9a3a');if(i%2)F.limb([x+.08*S(t*.8+i),h,z],[x+.09*S(t*.8+i),h+.28,z],.052,.046,'#7a4a24');}
   /* his own cloud */});at(0,2.55+.06*S(t*.7),.0,()=>W.cloud('pxcl',7,'#dfe4ea',1.5,.55,.9));for(let i=0;i<(PHONE?10:18);i++){const f=(t*1.3+i*.618)%1,a=i*i*.7,r=.75*Math.sqrt((i+.5)/18);F.limb([C(a)*r*1.3,2.4-2.3*f,S(a)*r*.8],[C(a)*r*1.3,2.27-2.3*f,S(a)*r*.8],.008,.008,'#a8d8f0');}
   brd(-2.3,0,1.15,1.05,.46,.04,'#3fae94',[['WET PAINT',.03,'#ffffff'],['WET EVERYTHING',.02,'#dff0a8']]);bar([-2.3,-.3,1.12],[-2.3,.1,1.12],.035,'#2a7a72');
   if(o)at(.1,.09+(o.hop||0),mix(.15,.85,k),()=>P.drip.draw(o),(o.ry||0)*.8);},pos:k=>[.1,.09,mix(.15,.85,k)]},

 /* ----- Bodkin, the clay dog of our own scene after the film of 1989 (bodkin in index.html, which also keeps his look). He never says a word: brows, a paw, a bubble with a sign in it. Clay moves twelve times a second ----- */
 bodkin:{h:1.3,sh:1.1,voice:[165,'triangle',1],draw(o){const u=o.up||0,T=clayT(o.t||0),g=()=>bodkin(T,{sit:1,brow:u>.4||o.mouth>.3?1:S(T*.7)>.6?-.6:.2,eye:clamp((o.look||0)*1.4,-1,1),head:[(o.look||0)*.8,(o.nod||0)-.12*(o.mouth||0)],paw:u>.4?[.34,1.0,.30+.06*S(T*12)]:null});
    if(o.sit)pose(o,()=>at(0,-.07,.31,g,0,0,0,.72));else pose(o,g);},home(k,o){if(o)at(-.2,o.hop||0,0,()=>P.bodkin.draw(o),o.ry||0);},pos:k=>[-.2,0,0]}};

 /* ----- what they say, all our own. hi: met for the first time, want: waiting for jello, eat, won, seat: gets a lift, jump, land, hit, fast, idle, ej: the driver was thrown out, find: only Loop, save: only Timber, back: at home, when somebody else rides ----- */
 const SAY={
 timber:{hi:['NO TAIL. WHAT OF IT?','MIND THE WOOD PILE.'],want:['IS THAT JELLO I SMELL?','I AM TIRED OF TWIGS.','THERE ARE NO TREES HERE. GUESS WHAT I EAT.'],eat:['CHOMP.','MORE. FOR MY TEETH.','NO SPLINTERS! LOVELY.'],won:['I WILL PUT THE FIRE OUT AND COME.'],seat:['NICE WOOD. OH. IT IS NOT WOOD.','TAIL ROOM! WASTED ON ME.'],jump:['I CANNOT SWIM IN THIS!','MY HAT! I HAVE NO HAT!'],land:['TIMBER!','THAT WAS MY BACK TOOTH.'],hit:['THAT TREE CAME FROM NOWHERE.'],fast:['FASTER! THE DAM IS BREAKING!'],idle:['I COULD BUILD A DAM HERE. FOR NO REASON.','IN 1835 I WAS IN THE PAPER.','NOBODY CHECKED. I WAS FRONT PAGE.'],ej:['HA! HE FLIES LIKE A LOG!','BYE! I AM KEEPING THE SEAT.'],save:['I SAVED YOU ONE.','FOUND THIS BEHIND THE SEAT.'],back:['KETTLE IS ON. WHO IS IN MY SEAT?']},
 loop:{hi:['YOU ARE IN MY SUN.','SHH. NOON ONLY COMES ONCE A MONTH.'],want:['IS IT COLD? IS IT GREEN?','I ONLY GET UP FOR JELLO.'],eat:['SLURP.','IT WOBBLES. SO DO I.','CHILLED. AS I LIKE IT.'],won:['FINE. BUT I AM BRINGING THE HAT.'],seat:['NO ROOF? PERFECT.','WHERE DO MY KNEES GO?'],jump:['CLOSER TO THE SUN!','WHEEE, MY HAT!'],land:['I AM SHORTER NOW.','THERE GO MY KNEES.'],hit:['THAT WAS A ROCK. I SAW IT COMING.'],fast:['WIND IN MY FEELERS!'],idle:['A DAY HERE LASTS TWO WEEKS. SO DOES MY NAP.','WAKE ME WHEN IT IS NIGHT.','AN ASTRONOMER DREAMT ME UP. HE SLEPT WELL.'],ej:['ENJOY THE VIEW!','THAT SEAT BITES.'],back:['BACK TO MY SUNBED. AT LAST.']},
 canalina:{hi:['CAREFUL! WET CANAL!','ARE YOU FROM THE DIGGING OFFICE?'],want:['I DIG FOR FIFTY. I EAT FOR FIFTY.','LUNCH BREAK IS IN 400 YEARS. UNLESS...'],eat:['CAN I DIG IN IT?','YUM! IT GLOWS!','ONE FOR ME, ONE FOR THE CANAL.'],won:['HOLIDAY! MY FIRST IN 9,000 YEARS!'],seat:['I CALL THE FRONT!','DOES IT HAVE A SHOVEL?'],jump:['AGAIN! AGAIN!','LOOK! NO CANALS!'],land:['GOOD HOLE! DEEP!','BOING!'],hit:['I CAN DIG THAT AWAY!'],fast:['HOLD ON TO THE CORNERS, WHEELS!'],idle:['THIS GROUND NEEDS A CANAL.','SOMEBODY SAW MY LINES FROM EARTH. THROUGH A TELESCOPE!','ARE WE THERE YET?'],ej:['DO THAT AGAIN!','WOW! CAN I GO NEXT?'],back:['BACK TO WORK. ONLY 8,999 YEARS LEFT.']},
 drip:{hi:['LOVELY WEATHER. WET.','DO COME IN. MIND THE EVERYTHING.'],want:['IT JIGGLES. I LIKE IT ALREADY.','RIBBIT. THAT MEANS JELLO.'],eat:['GLOP.','SLIPPERY! DELICIOUS!','IT IS ALMOST A POND.'],won:['I SHALL BRING MY OWN RAIN.'],seat:['THIS CUSHION IS TOO DRY. WAS.','ONE SMALL PUDDLE FOR A FROG.'],jump:['FINALLY! A PROPER HOP!','CALL THAT A HOP?'],land:['SPLAT.','SQUELCH.'],hit:['WE HAVE SPRUNG A LEAK.'],fast:['MY LEAF! MY LEAF!'],idle:['IS IT ALWAYS THIS DRY HERE?','RAIN WOULD HELP.','THEY SAID VENUS WAS ONE BIG SWAMP. I MOVED IN.'],ej:['NOW THAT WAS A HOP!','GOOD FORM. WET LANDING?'],back:['HOME IS WHERE THE DRIPS ARE.']},
 bodkin:{hi:['?'],want:['...','?','!'],eat:['!','!!'],won:['!!!'],seat:['!'],jump:['!!','...!'],land:['...','?!'],hit:['?!'],fast:['!!!'],idle:['...','?'],ej:['...','?!'],back:['...']}};

 /* ----- life -----
    T: how the one in the seat holds himself. H[id]: the one at home: k how near he has come, F the cubes on their way {t, a from}, ch chewing, joy since when, go the leap to the buggy. BB: what is being said {who, s, t} */
 const T={up:0,sq:0,vs:0,push:0,lean:0,mouth:0,look:0,nod:0,shade:1,tg:0,air:0,fast:0,idle:0,d:0,lk:0,ask:0,see:null},H={},BB={s:null,t:0,cool:0,who:null,last:{}},def=id=>PAXL.find(p=>p.id===id),got=id=>(SAVE.pax||{})[id]||0;
 /* a little run of notes, as long as what he says */
 function talk(id,s){const [f,w,q]=P[id].voice,n=clamp(s.split(' ').length,2,6);for(let i=0;i<n;i++){const v=f*q*[1,1.19,.9,1.33,1.05,1.5][(i*5+s.length)%6];beep(v,.07,w,w==='sawtooth'?.022:.05,v*.25*(i%2?-1:1),i*.095);}}
 function tells(id,kind,now){if(BB.cool>0&&!now||WK.show||CARD)return;const L=SAY[id][kind];if(!L)return;let s=any(L);if(L.length>1&&s===BB.last[id+kind])s=L[(L.indexOf(s)+1)%L.length];BB.last[id+kind]=s;BB.s=s;BB.who=id;BB.t=1.6+s.length*.045;BB.cool=BB.t+(now?1.5:5);talk(id,s);}
 /* who sits in the second seat */
 const rider=()=>paxWon(SAVE.rid)?SAVE.rid:null,inBug=()=>WK.ride&&WK.ride.k==='buggy'?WK.ride:null;

 function seatTick(dt){const id=rider();if(!id)return;const W=WK,R=inBug(),K=Math.min(1,dt*7),to=(k,v)=>{T[k]+=(v-T[k])*K;};const v=VEH.buggy,sp=R?Math.hypot(W.v[0],W.v[2]):0;
   if(T.id!==id){if(H[id]==null||H[id].joy==null)show9(def(id));T.id=id;T.idle=0;T.was=false;}
   if(R&&!T.was){tells(id,'seat',1);T.idle=0;}T.was=!!R;
   const air=!!(R&&W.air&&W.at>.25);if(air&&!T.air){T.air=1;T.top=0;if(rnd()<.6)tells(id,'jump');}if(T.air&&R&&!W.air){T.air=0;T.vs=-Math.min(5,1.5+(R.hit||0)*1.6);if(T.top>1.1)tells(id,'land');}if(!R)T.air=0;if(T.air)T.top=Math.max(T.top,W.at);
   /* a spring, pressed together by every landing */T.vs+=(-T.sq*130-T.vs*9)*dt;T.sq=clamp(T.sq-T.vs*dt,-.5,1);
   to('up',T.air?1:T.fast>2.5&&sn(G.t*.9)>.2?1:0);to('push',R?clamp(R.dv*.02,-.16,.2):0);to('lean',R?clamp(R.ln*.014,-.16,.16):0);to('mouth',BB.who===id&&BB.t>0&&BB.s?.35+.35*ab(sn(G.t*13)):T.air?.85:0);
   T.fast=sp>6.2?T.fast+dt:0;if(T.fast>2.5&&T.fast-dt<=2.5)tells(id,'fast');
   T.idle=R&&sp<.4&&!W.air?T.idle+dt:0;if(T.idle>9){T.idle=-16;tells(id,'idle');}
   /* thrown out of the seat: only the driver */const E=W.ej;if(E&&E.v===v&&E!==T.ej){T.ej=E;T.laugh=2.2;tells(id,'ej',1);}if(T.laugh>0){T.laugh-=dt;T.up+=(1-T.up)*K;}
   /* where he looks: ahead and about, at whoever stands beside the buggy, Loop at what is still a secret */let l=.5*sn(G.t*.37)*sn(G.t*.23+1),n=0;if(!R&&vehHere(v)&&arc(upNow(),v.d)<9){const p=toView(v.d);l=clamp(wrapA(Math.atan2(-p[0],-p[2])-Math.atan2(toView(hdF(v))[0],toView(hdF(v))[2])),-1.3,1.3);}
   if(id==='loop'){if((T.ask-=dt)<=0){T.ask=1;const u=upNow();let b=null,m=62;if(R&&!W.race)for(const p of [...PLACES,...filmsHere()])if(p.d&&!p.up&&!known(p)){const a=arc(u,p.d);if(a<m&&a>7){m=a;b=p;}}T.see=b;}
     T.hint=(T.hint||0)-dt;if(T.see&&R){const p=toView(T.see.d),a=wrapA(Math.atan2(p[0],p[2])-W.hd);l=clamp(a,-1.3,1.3);if(T.hint<=0&&BB.cool<=0&&!W.air){T.hint=26;const s=ab(a)<.5?'SOMETHING STRAIGHT AHEAD.':ab(a)>2.5?'SOMETHING BEHIND US.':'SOMETHING ON THE '+(a>0?'LEFT':'RIGHT')+'.';BB.s=s;BB.who=id;BB.t=3;BB.cool=6;talk(id,s);}}to('shade',T.see&&R?0:1);}
   to('look',l);to('nod',n);
   /* Timber keeps one cube for every 60 m */if(id==='timber'&&R&&!W.race){T.d+=sp*dt;if(T.d>60){T.d=0;jelGain(1);BOO.w={s:'+1 JELLO',t:.8,d:1,lv:2};beep(740,.1,'triangle',.06,160);if(rnd()<.35)tells(id,'save');}}
   /* Drip's tongue, after every cube that was out of reach */if(id==='drip'){if(JEL.at!==T.jl){T.jl=JEL.at;if(R&&T.tg<=0&&G.t-JEL.at<.1)T.tg=1;}if(T.tg>0)T.tg=Math.max(0,T.tg-dt*3.2);}}

 /* one at home: waits, looks at whoever comes, eats, jumps for joy, and off to the buggy */
 const near9=(p,d)=>{const A=axes(p.d),q=d.map(v=>v*MR);return[dot3(q,A.slice(0,3)),dot3(q,A.slice(6))];},place=D=>{if(!D.film)return PLACES.find(p=>p.id===D.at);if(WD||!shown(D.at))return null;const f=filmsHere().find(f=>f.id===D.at);if(!f)return null;remSpots();const e=remOf(f)[1];return D.pl||(D.pl={id:f.id,by:f.by,d:e.d});},spotAt=(p,q)=>{const A=axes(p.d),r=MR+moonH(p.d)+q[1];return p.d.map((v,i)=>v*r+A[i]*q[0]+A[6+i]*q[2]);};
 const hm=id=>H[id]||(H[id]={k:Math.min(1,got(id)/def(id).want),F:[],ch:0,ry:0,look:0,nod:0,up:0,hop:0,wk:0});
 const away=id=>{const h=H[id];return paxWon(id)&&SAVE.rid===id&&!(h&&h.joy!=null);};
 function homeTick(D,dt){const p=place(D);if(!p)return;const id=D.id,u=upNow(),a=arc(u,p.d);solids(D,p);if(a>40)return;const h=hm(id),K=Math.min(1,dt*6),won=paxWon(id);h.k+=(Math.min(1,got(id)/D.want)-h.k)*Math.min(1,dt*2.2);
   const c=P[id].pos(h.k),me=near9(p,u),x=me[0]-c[0],z=me[1]-c[2],d=Math.hypot(x,z),by=d<12&&WK.r-MR-moonH(u)<6,w=by&&d>.4?Math.atan2(x,z):0;h.by=by;h.d=d;
   h.ry+=wrapA((by&&!(ab(w)>2.4)?w*.75:0)-h.ry)*K;h.look+=(clamp(by?wrapA(w-h.ry):.5*sn(G.t*.4),-1,1)-h.look)*K;h.wk=!by;
   if(away(id))return;
   if(by&&BB.cool<=0){if(!h.hi&&d<8){h.hi=1;tells(id,won?'back':'hi',1);}else if(h.hi&&known(p)&&!won&&d<7&&(h.w=(h.w||0)+dt)>3){h.w=-14;tells(id,'want');}}if(!by)h.hi=h.hi&&d<25;
   /* the cubes arrive one by one */for(const q of h.F){const t0=q.t;q.t+=dt;if(t0<.55&&q.t>=.55){h.ch=.35;beep(392*JELN[q.i%5]*1.5,.12,'sine',.09,140);beep(150,.08,'triangle',.05,-50,.05);q.i===q.n-1&&!q.won&&rnd()<.6&&tells(id,'eat',1);if(q.won&&q.i===q.n-1){h.joy=0;win(D);}}}h.F=h.F.filter(q=>q.t<.56);h.ch=Math.max(0,h.ch-dt);
   if(h.joy!=null){h.joy+=dt;h.up+=(1-h.up)*K;h.hop=h.joy<1.9?.28*ab(sn(h.joy*6.5)):Math.pow(h.joy-1.9,2)*9;if(h.joy>1.9&&h.joy-dt<=1.9){show9(D);beep(260,.7,'sine',.1,900);tell(D.n+' RIDES WITH YOU!',(known({k:'buggy'})?'IN THE SECOND SEAT OF THE BUGGY. ':'WAITS IN THE SECOND SEAT OF THE MOON BUGGY. ')+D.can,7);}if(h.joy>1.9&&rnd()<dt*40){const e=toView(unit(spotAt(p,c))),r=MR+moonH(p.d)+h.hop+.3;moonBit([e[0]*r,e[1]*r-WK.r,e[2]*r],[(rnd()-.5)*1.5,-.6,(rnd()-.5)*1.5],.05+rnd()*.06,.9,any(['#7dff4a','#b6ff7a','#ffd23f']),{e:.7,g:0});}if(h.joy>3)h.joy=null;}else{h.up+=((h.F.length?.0:0)-h.up)*K;h.hop*=1-K;}}
 /* his house and he himself are solid; who is out is no obstacle */
 const SD={timber:[[-1.5,-1.25,1.15,1.5]],loop:[],canalina:[],drip:[]};
 function solids(D,p){if(D.film)return;const k='px-'+D.id;let s=SOLID.find(s=>s.id===k);if(!s){for(const [x,z,r,t] of SD[D.id])solid(near(p.d,x,z),r,t,0,'pxh-'+D.id);solid(p.d,.34,P[D.id].h,0,k);s=SOLID[SOLID.length-1];}const h=hm(D.id),c=P[D.id].pos(h.k);s.d=near(p.d,c[0],c[2]);s.g=MR+moonH(s.d)+s.t;s.r=away(D.id)||h.joy!=null?0:D.id==='loop'?.5:.34;}

 /* five cubes a helping; what is eaten stays eaten */
 function feed(id){const D=def(id),h=hm(id),left=D.want-got(id),n=Math.min(5,Math.max(1,left),jelBal());if(h.F.length||h.joy!=null||paxWon(id))return;if(n<1){SFX.nope();tell('NO JELLO','GREEN CUBES LEAD TO WHAT IS HIDDEN. SO DO FINDS AND GAMES.',4);return;}if(!jelPay(n))return;
   if(!SAVE.pax)SAVE.pax={};SAVE.pax[id]=got(id)+n;const won=SAVE.pax[id]>=D.want;if(won){if(!SAVE.rides)SAVE.rides=[];if(!paxWon(id))SAVE.rides.push(id);SAVE.rid=id;h.joy=-1.4;}save();SFX.blip();for(let i=0;i<n;i++)h.F.push({t:-.13*i,i:i,n:n,won:won,a:toMoon([.25*sn(i*2),WK.r+1.15,.25*cs(i*2)])});}
 function win(D){SFX.unlock();sparkle(40);tells(D.id,'won',1);BB.t=3;}
 /* who was no find before (the clay dog) goes to the Visitor Centre once he is won */function show9(D){if(D.film&&!SAVE.found.includes(D.film)){SAVE.found.push(D.film);save();}}
 function seat(id){SAVE.rid=id;save();T.id=null;SFX.good();const h=id&&H[id];if(h)h.joy=null;if(id&&inBug())tells(id,'seat',1);}
 /* who rides: one card, NEXT goes round those he has won */
 function pick(){const L=SAVE.rides||[],c=rider(),i=L.indexOf(c),n=L.filter(q=>q!==c)[0]?L[(i+1)%L.length]:null,D=c&&def(c);card({n:D?D.n+' RIDES WITH YOU':'NOBODY RIDES WITH YOU',sub:'THE SECOND SEAT OF THE BUGGY',facts:[...(D?[['HOW',D.can[0]+D.can.slice(1).toLowerCase()]]:[]),['TIP',L.length+' of '+PAXL.length+' passengers won so far. Everybody you have met and fed can be swapped here, whenever you sit in the buggy.']],
    btn:n&&n!==c?['NEXT: '+def(n).n,()=>{seat(n);closeCard();pick();}]:['RIDE ALONE',()=>{closeCard();seat(null);}],btn2:n&&n!==c&&c?['RIDE ALONE',()=>{closeCard();seat(null);}]:null});}

 /* ----- drawing ----- */
 const faceO=(id,h)=>({t:G.t+h.d*0,up:clamp(h.up,0,1),mouth:h.ch>0?.4+.5*ab(sn(h.ch*18)):h.F.length?.9:BB.who===id&&BB.t>0?.35+.35*ab(sn(G.t*13)):0,look:h.look,nod:h.nod,ry:h.ry,hop:h.hop,sq:h.ch>0?.12*sn(h.ch*18):0,shade:h.by?0:1,work:h.wk,joy:h.joy!=null?1:0});
 function draw(see){const W=WK;if(W.show&&W.show.p==='on'&&rolling())return;for(const D of PAXL){if(D.w!==(WD?WD.id:'moon'))continue;const p=place(D);if(!p||!see(p.d))continue;const h=hm(D.id),s=h.joy>1.9?Math.max(0,1-(h.joy-1.9)/1.1):1,L=lv(p.id),out=away(D.id);onMoon(p.d,()=>P[D.id].home(h.k,out||s<.02?null:faceO(D.id,h)));
     const m=spotAt(p,P[D.id].pos(h.k)).map((v,i)=>v+p.d[i]*(P[D.id].h*.8));for(const q of h.F){if(q.t<0)continue;const k=clamp(q.t/.55,0,1),b=.9*sn(k*3.1416);under([...axes(unit(q.a)),...q.a.map((v,i)=>v+(m[i]-v)*k+p.d[i]*b)],()=>jello(q.i*.7,.8,.24*(1-.5*k)));}}}
 /* the second seat; the origin is the top of its cushion. parked: nobody at the wheel */
 function ride(parked){const id=rider();if(!id)return;const o={t:G.t,sit:1,up:clamp(T.up,0,1),sq:clamp(T.sq,-.4,1)*.5,push:T.push,lean:T.lean,mouth:T.mouth,look:T.look,nod:T.nod,shade:T.shade,tg:T.tg};at(0,T.air&&!parked?.05*Math.min(1,T.up):0,0,()=>P[id].draw(o));}

 /* ----- words: what he says, and how much he still wants ----- */
 function words(){const W=WK;if(W.map||CARD||W.sky||W.trip||W.show)return;const sz=PORT?6:5.6;
   for(const D of PAXL){if(D.w!==(WD?WD.id:'moon')||paxWon(D.id))continue;const p=place(D),h=H[D.id];if(!p||!h||!h.by||!known(p))continue;const q=toScr(D,p,h,.3);if(q&&q[1]>24&&!(BB.who===D.id&&BB.t>0))tx('JELLO '+got(D.id)+' / '+D.want,q[0],q[1],PORT?5.4:5,'#9dff6a',{al:'center',w:700,ol:1.4});}
   if(!(BB.t>0)||!BB.s)return;const k=clamp(BB.t*4,0,1),id=BB.who;let q=null;const h=H[id],D=def(id),p=place(D);if(h&&h.by&&p&&!away(id))q=toScr(D,p,h,.05);else if(rider()===id){const v=VEH.buggy,R=inBug(),y=.65+P[id].h*.95;if(R){const c=cs(W.hd),s=sn(W.hd);q=onScreen(.28*c-.1*s,W.r+y,-.28*s-.1*c);}else if(vehHere(v)&&!v.off&&arc(upNow(),v.d)<16){const c=cs(v.hd),s=sn(v.hd),d=near(v.d,.28*c-.1*s,-.28*s-.1*c),e=toView(d),r=v.s.g-v.t+y;q=onScreen(e[0]*r,e[1]*r,e[2]*r);}}
   if(q&&q[0]>0&&q[0]<VW&&q[1]>(W.newsT>0?PORT?110:95:20)&&q[1]<dashY()-4)bubble(BB.s,q[0],q[1],sz,4,VW-4,k,{up:1});}
 function toScr(D,p,h,up){const e=toView(unit(spotAt(p,P[D.id].pos(h.k)))),r=MR+moonH(p.d)+P[D.id].pos(h.k)[1]+h.hop+(D.id==='loop'?1.1:P[D.id].h)+up;return onScreen(e[0]*r,e[1]*r,e[2]*r);}

 function tick(dt){const W=WK;BB.t-=dt;BB.cool-=dt;if(W.trip||W.show||W.map||LD.on||VIS.on)return;for(const D of PAXL)if(D.w===(WD?WD.id:'moon'))homeTick(D,dt);seatTick(dt);}
 /* the key: FEED, close to somebody who is known and still hungry */
 function use(){const W=WK;if(W.ride||W.air||W.sky||W.sit||W.map||W.trip||W.show)return null;for(const D of PAXL){if(D.w!==(WD?WD.id:'moon')||paxWon(D.id))continue;const p=place(D),h=H[D.id];if(p&&known(p)&&h&&h.d<3.4&&(jelHas(1)||h.F.length))return{l:'FEED',go:()=>feed(D.id)};}return null;}
 return{P:P,tick:tick,draw:draw,ride:ride,words:words,use:use,feed:feed,seat:seat,pick:pick,rider:rider,T:T,H:H};})();

