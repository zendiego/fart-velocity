/* The places the museum is built into (the user's wish: the halls and the reception "gotta blow your mind", they were "barren and boring, stark"). Fetched by web/museum.js when it opens; MUS9.sets is what it uses.
   The exhibits stand where web/museum.js puts them (spot); everything round them is made here, and all of it is there from the first visit, whatever has been found.
   SET[hall]={
     sky:   what backdrop() paints behind everything: h horizon, z overhead, d below (left out: the sky mirrored), s stars, n two colours of clouds of gas and how strong, g a galaxy [direction, how it is tipped, size], u a sun [direction, size, colour]
     mir:   1 = polished floor: whatever is baked, and live(1), is drawn a second time upside down below it. The dearest thing in here; MUS9.sets.plain leaves it out on slow devices
     fog, sun (where the light comes from), up (how far the camera looks up)
     base(L): baked once, L the length of the hall (from z 1.6 to -L; exhibits reach out to x 8.1, so scenery begins at 9)
     live(t,p,L,mir): drawn every frame, p the visitor. Keep it to a few hundred shapes
   }. The great hall is GH: R the radius of the wall, RE of the ring of exhibits, D of the doors */
(()=>{
const sn=Math.sin,cs=Math.cos,ab=Math.abs,hsh=i=>{const v=sn(i*127.1+311.7)*43758.5453;return v-Math.floor(v);},fr=v=>v-Math.floor(v),any=(L,i)=>L[Math.floor(hsh(i)*L.length)],V3=c=>rgb(c);
const GOLD='#e9b93a',STEEL='#8d939e',BLK='#15171b',GRAPH='#26282d';
const halo=(x,y,z,r,c,a)=>{for(let i=0;i<3;i++)clear((a||.25)*(1-i*.28),()=>ball(x,y,z,r*(.6+i*.42),c,{k:'orb',e:1}));};
/* a thin ring: w how wide, flat on the ground or hanging */const circ=(r,y,w,c,e,n)=>{n=n||Math.ceil(24+r*3);for(let i=0;i<n;i++){const a=(i+.5)*TAU/n;at(sn(a)*r,y,cs(a)*r,()=>box(0,0,0,TAU*r/n*1.02,w*.5,w,c,1,e),a);}};
const beam9=(x,y,z,h,r0,r1,c,a)=>clear(a,()=>sol('cyl',x,y,z,r0,h,r0,c,1,r1/r0));
/* ---------- the backdrop: one shader over the whole picture ---------- */
let PB=null,UB={};
function backdrop(o,mir){if(!PB){const sh=(t,q)=>{const s=gl.createShader(t);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+q);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s;};PB=gl.createProgram();
    gl.attachShader(PB,sh(gl.VERTEX_SHADER,'layout(location=0)in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.9999,1.);}'));
    gl.attachShader(PB,sh(gl.FRAGMENT_SHADER,`in vec2 u;uniform vec3 R,U,B,H,Z,D,N1,N2,GC,GN,SD,SC;uniform vec4 P,Q;uniform float T,GS,M;out vec4 o;
      float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.26+ns(p*4.3)*.15+ns(p*8.7)*.09;}
      vec3 st(vec3 d,float n,float k){vec3 p=d*n,i=floor(p),f=fract(p)-.5;float r=h1(i+3.);vec3 q=f-(vec3(h1(i+7.),h1(i+13.),h1(i+19.))-.5)*.6;float w=.8+.2*sin(T*(1.+3.*r)+r*40.);return mix(vec3(1.,.84,.66),vec3(.72,.86,1.),h1(i+23.))*smoothstep(.17*k,.0,length(q))*step(.72,r)*w*(.35+r*r);}
      void main(){vec3 v=vec3((u-P.zw)/P.xy,-1.),d=normalize(R*v.x+U*v.y+B*v.z);float low=step(d.y,0.);if(M>.5)d.y=abs(d.y);vec3 c=d.y>0.?mix(H,Z,pow(d.y,Q.z)):mix(H,D,pow(-d.y,.45));
        if(Q.x>0.)c+=Q.x*(st(d,38.,1.)+st(d+3.,80.,.9)*.7);
        if(Q.y>0.){vec3 w=d*2.2+vec3(0.,T*.006,0.);float a=fb(w+1.7*ns(w*1.3+5.)),b=fb(w*1.6+vec3(9.)),k=smoothstep(.42,.86,a),l=smoothstep(.45,.9,b);c+=Q.y*(N1*k*k*1.5+N2*l*l*1.1+vec3(1.,.9,.85)*pow(k*l,2.)*.9);c*=1.-.55*Q.y*smoothstep(.5,.75,fb(w*2.3+20.))*k;}
        if(GS>0.){float q=dot(d,GN);float t=dot(GC,GN)/q;if(t>0.){vec3 p=(d*t-GC)/GS,X=normalize(cross(GN,vec3(.1,1.,.2))),Y=cross(GN,X);vec2 g=vec2(dot(p,X),dot(p,Y));float r=length(g),a=atan(g.y,g.x)+T*.03;if(r<1.3){float s=.5+.5*cos(2.*(a-3.4*log(r+.06))),n=ns(vec3(g*9.,2.)),m=pow(s,2.2)*exp(-r*2.6)*(.45+.9*n)*smoothstep(1.3,.5,r);
          c+=mix(vec3(.45,.62,1.),vec3(1.,.72,.9),n)*m*2.1+vec3(1.,.86,.62)*(exp(-r*r*70.)*1.3+exp(-r*9.)*.55);}}}
        if(SC.r>0.){float e=acos(clamp(dot(d,SD),-1.,1.));c+=SC*(smoothstep(Q.w,Q.w*.93,e)+.5*exp(-e/max(.01,Q.w*1.6))+.16*exp(-e*2.2));}
        if(M>.5)c*=1.-.35*low;o=vec4(c,1.);}`));
    gl.linkProgram(PB);for(const n of ['R','U','B','H','Z','D','N1','N2','GC','GN','SD','SC','P','Q','T','GS','M'])UB[n]=gl.getUniformLocation(PB,n);}
  const u3=(n,v)=>gl.uniform3f(UB[n],v[0],v[1],v[2]),C=CAM;gl.useProgram(PB);gl.bindVertexArray(QV);gl.disable(gl.DEPTH_TEST);u3('R',C.r);u3('U',C.u);u3('B',C.b);gl.uniform4f(UB.P,C.f/C.a,C.f,C.sx,C.s2);u3('H',V3(o.h));u3('Z',V3(o.z));u3('D',V3(o.d||o.h));
  const n=o.n||['#000000','#000000',0];u3('N1',V3(n[0]));u3('N2',V3(n[1]));gl.uniform4f(UB.Q,o.s||0,n[2],o.p||.6,o.u?o.u[1]:0);gl.uniform1f(UB.T,G.t%2000);gl.uniform1f(UB.M,mir?1:0);
  if(o.g){u3('GC',unit(o.g[0]));u3('GN',unit(o.g[1]));gl.uniform1f(UB.GS,o.g[2]);}else gl.uniform1f(UB.GS,0);if(o.u){u3('SD',unit(o.u[0]));u3('SC',V3(o.u[2]));}else u3('SC',[0,0,0]);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);gl.useProgram(PG);}
/* the true Earth, far away: c its middle as seen from the eye, R its radius */
const earth9=(c,R,turn)=>{const S=unit([-.55,.5,.66]),v=a=>[dot3(CAM.r,a),dot3(CAM.u,a),dot3(CAM.b,a)],a=(turn||0)+G.t*.012,X=[cs(a),0,-sn(a)],Y=[sn(a)*.39,.92,cs(a)*.39],Z=[sn(a)*.92,-.39,cs(a)*.92],q=[v(X),v(Y),v(Z)];nearEarth(v(c),R,v(S),new Float32Array([...q[0],...q[1],...q[2]]),1);};
/* ---------- shapes used by several ---------- */
/* lumps of ground on both sides, from x0 outwards; h(x,z) how high */
const bumps=(n,x0,x1,L,cs9,h,sq)=>{for(let i=0;i<n;i++){const s=i%2?1:-1,u=hsh(i+.3),x=x0+(x1-x0)*u*u,z=8-(L+45)*fr(i*.618),r=(1.4+3.4*hsh(i+9))*(1+u*1.6);ball(s*(x+r),h*.12-r*(sq||.35)*.4,z,r,any(cs9,i),{y:(sq||.35)*(.6+.8*hsh(i+5)),x:1+hsh(i+2)*.7});}};
const peaks=(n,x0,x1,L,cs9,h0,h1,cap9)=>{for(let i=0;i<n;i++){const s=i%2?1:-1,x=x0+(x1-x0)*hsh(i+.7),z=14-(L+70)*fr(i*.618+.2),h=h0+(h1-h0)*hsh(i+3),w=h*(.75+.5*hsh(i+6));at(s*x,-.4,z,()=>{sol('rock',0,0,0,w,h,w,any(cs9,i));if(cap9)sol('snow',0,0,0,w,h,w,cap9);},hsh(i)*6);}};
const ends=(n,L,cs9,h0,h1)=>{for(let i=0;i<n;i++)for(const e of [0,1]){const x=(i-(n-1)/2)*11+5*hsh(i+e*9),h=h0+(h1-h0)*hsh(i+40*e),z=e?24+10*hsh(i+7):-L-26-14*hsh(i+5);at(x,-.4,z,()=>sol('rock',0,0,0,h*1.1,h,h*1.1,any(cs9,i+e)),hsh(i)*6);}};
const crater=(x,z,r,c,d)=>{for(let i=0;i<16;i++){const a=i*TAU/16;ball(x+cs(a)*r,-.25,z+sn(a)*r*.9,r*.27,i%3?c:d,{y:.5});}sol('disc',x,-.25,z,r*.9,.04,r*.82,d);};
const ground=(L,c)=>box(0,-.5,-L/2,420,.2,L+420,c);
/* the floor everybody walks on: plates, a runner of light on each side */
const walkway=(L,c,a,b)=>{const n=Math.ceil((L+2)/4);for(let i=0;i<n;i++)for(let j=0;j<5;j++)box((j-2)*3.5,-.07,1.5-i*4-2,3.46,.07,3.96,(i+j)%2?a:b);};
const edge=(L,c,rail)=>{for(const s of [-1,1]){box(s*8.72,-.22,-L/2+.8,.24,.34,L+1.6,GRAPH);box(s*8.58,.02,-L/2+.8,.07,.1,L+1.6,c,1,.9);if(rail)for(let z=1;z>-L;z-=3)cyl(s*8.72,.1,z,.05,.95,STEEL);if(rail)for(const y of [.6,1.05])bar([s*8.72,y,1],[s*8.72,y,-L+.6],.03,STEEL);}};
/* an arch over the way every so many metres: [half width, height] */
const arches=(L,d,fn)=>{for(let z=-10,i=0;z>-L+3;z-=d,i++)at(0,0,z,()=>fn(i,z));};
/* galactic gates at both ends: where they lead is written over them */
const gate=(z,back,c)=>at(0,0,z,()=>{for(const s of [-1,1]){at(s*2.5,0,0,()=>{box(0,0,0,.55,4.7,.7,GRAPH);box(-s*.3,.1,0,.06,4.5,.5,c,1,1);});}box(0,4.6,0,5.6,.6,.75,GRAPH);box(0,4.56,0,4.5,.05,.5,c,1,1);at(0,4.75,.4,()=>sign3('GREAT HALL',0,0,0,.062,'#ffd23f',.9));clear(.5,()=>box(0,0,-.1,4.5,4.55,.02,c,1,1));for(let i=0;i<4;i++)clear(.28,()=>box(0,.5+i*.45,-.06+.01*i,3.6-i*.8,3.5-i*.85,.01,'#ffffff'));},back?0:Math.PI);
/* a flat hexagon standing up, r from its middle to a corner */const hex9=(r,d,c,e)=>{for(let k=0;k<3;k++)at(0,0,0,()=>box(0,-r*.866,0,r,r*1.732,d,c,1,e),0,0,k*Math.PI/3);};
const SET={};
/* ---------- the great hall ---------- */
const GH={R:23,RE:10.4,D:22.3,N:13};
/* rockets in a row between the doors, all at one scale of 1:8, so that one sees how large they were. [name, year of the first flight, metres, model in metres, feet at 0] */
const W='#eef0f4',K='#1d1f24',O='#c8642a',GR='#5d6a52';
const nose=(y,r,h,c)=>sol('cyl',0,y,0,r,h,r,c,0,.02),seg=(y,h,r,c,r2)=>sol('cyl',0,y,0,r,h,r,c,0,r2==null?1:r2/r),bells=(n,r,d,b)=>{for(let i=0;i<n;i++){const a=(i+.5)*TAU/n;sol('cyl',cs(a)*d,0,sn(a)*d,r,b,r,'#4a4d55',0,.55);}},fins=(n,r,w,h,y,c)=>{for(let i=0;i<n;i++)at(0,y,0,()=>box(r+w/2,0,0,w,h,.18,c),i*TAU/n+.4);};
const booster7=(c,h)=>{for(let i=0;i<4;i++)at(0,0,0,()=>{at(1.95,1.2,0,()=>{sol('cyl',0,0,0,1.34,h*.52,1.34,c,0,.72);sol('cyl',0,h*.52,0,.96,h*.48,.96,c,0,.06);bells(4,.34,.6,-.9);},0,0,.085);},i*TAU/4+.78);};
const side=(x,y,h,r,c,tip)=>{sol('cyl',x,y,0,r,h,r,c);sol('cyl',x,y+h,0,r,r*2.6,r,tip||c,0,.1);};
const ROCKETS=[
 ['SATURN V',1967,111,()=>{bells(4,1.9,3.2,3);bells(1,1.9,0,3);seg(2.5,39.5,5.05,W);fins(4,5,2.4,5,2.5,K);for(const y of [9,24])for(let i=0;i<4;i++)at(0,y,0,()=>box(5,0,0,.3,7,3.9,K),i*TAU/4);seg(42,2,5.1,K);seg(44,23,5.05,W);seg(50,3,5.1,K);seg(67,5,5.05,W,3.3);seg(72,14,3.3,W);seg(80,3,3.35,K);seg(86,8.5,3.3,'#c9ccd4',1.95);seg(94.5,7,1.95,'#dfe3ea');nose(101.5,1.95,3.6,W);seg(103,8,.33,W);}],
 ['SLS',2022,98,()=>{bells(4,1.2,2.2,2.5);seg(2.5,60,4.2,O);seg(62.5,6,4.2,O,2.6);seg(68.5,12,2.6,W);seg(80.5,6,2.6,W);nose(86.5,2.5,5,W);seg(88,10,.35,W);for(const s of [-1,1]){side(s*6.1,1,48,1.85,W);for(const y of [14,26,38])box(s*6.1,y,0,3.9,.7,3.9,K);}}],
 ['SOYUZ',1966,50,()=>{seg(1.5,26,1.3,GR,1.45);booster7('#7f8a74',19.6);seg(27.5,8,1.33,GR);seg(35.5,8,1.45,W);nose(43.5,1.45,3,W);seg(45,5,.3,W);}],
 ['FALCON 9',2018,70,()=>{bells(8,.45,1.25,1.4);seg(1.4,41,1.83,W);for(let i=0;i<4;i++)at(0,1.4,0,()=>box(1.9,0,0,.25,9,1.3,K),i*TAU/4);seg(41,4.5,1.86,K);for(let i=0;i<4;i++)at(0,43.5,0,()=>box(2.3,0,0,1.1,.3,1.1,STEEL),i*TAU/4+.78);seg(45.5,11,1.83,W);seg(56.5,8.5,2.6,W);nose(65,2.6,5,W);}],
 ['REDSTONE',1961,25,()=>{seg(0,19,.9,W);fins(4,.9,.9,1.6,0,K);for(const y of [3,9,15])seg(y,1.5,.92,K);seg(19,2,.95,K,.35);seg(21,1,.35,K);bar([0,21,0],[0,25,0],.16,'#d8262e');for(const s of [-1,1])bar([s*.35,21,0],[0,25,0],.07,'#d8262e');}],
 ['ARIANE 5',1996,53,()=>{bells(1,1.3,0,2.6);seg(2.6,30,2.72,W);for(const s of [-1,1])side(s*4.3,1,26,1.53,W,'#dfe3ea');seg(32.6,7,2.72,W);nose(39.6,2.72,0,W);seg(39.6,8,2.72,W);nose(47.6,2.72,5.4,W);seg(20,3,2.76,'#2c55c4');}],
 ['SPACE SHUTTLE',1981,56,()=>{at(0,0,-4.4,()=>{seg(8,34,4.2,O);nose(42,4.2,9,O);});for(const s of [-1,1])at(0,0,-4.4,()=>{side(s*6.3,1,38,1.85,W);});at(0,5,2.6,()=>{seg(0,27,2.5,W);nose(27,2.5,7,W);at(0,31,1.2,()=>box(0,0,0,2.4,1.2,.7,K));const tri9=(x,w,h,c)=>box(x,0,-.9,w,h,.6,c);for(const s of [-1,1]){tri9(s*4.4,4.4,8,W);tri9(s*3.3,2.2,15,W);tri9(s*2.9,1,21,K);}box(0,0,3.6,.5,7,4.6,W);box(0,3,5.2,.5,6,2.4,W);bells(3,1,1.3,-1.6);});}],
 ['LVM3',2014,43,()=>{seg(1,23,2,W);for(const s of [-1,1])side(s*3.7,0,22,1.6,W);seg(24,2,2.05,K);seg(26,5,2.1,'#c98a3a');seg(31,7,2.5,W);nose(38,2.5,5.5,W);}],
 ['H-IIB',2009,57,()=>{bells(2,.9,1.3,2);seg(2,36,2.6,O);for(let i=0;i<4;i++)at(0,0,0,()=>side(3.9,1,12.5,1.25,W),i*TAU/4+.78);seg(38,9,2.6,W);nose(47,2.6,9.5,W);seg(36,2.2,2.64,K);}],
 ['ATLAS',1962,29,()=>{bells(3,.5,.9,1.3);seg(1,2.6,2.2,'#9aa0ac',1.55);seg(3.6,15,1.53,'#d4d8e0');seg(18.6,3,1.53,'#d4d8e0',.95);seg(21.6,2.8,.95,K,.38);bar([0,24.2,0],[0,29,0],.17,'#d8262e');for(const s of [-1,1])bar([s*.36,24.4,0],[0,29,0],.07,'#d8262e');}],
 ['LONG MARCH 5',2016,57,()=>{bells(2,.9,1.1,2);seg(2,31,2.5,W);for(let i=0;i<4;i++)at(0,0,0,()=>side(4.3,1,24,1.68,W),i*TAU/4+.78);seg(33,11,2.5,W);seg(44,7,2.6,W);nose(51,2.6,6,W);seg(40,2,2.55,'#d8262e');}],
 ['R-7 SPUTNIK',1957,29,()=>{seg(1.5,24,1.3,'#b9bfae',1.45);booster7('#a9b09c',19.6);nose(25.5,1.35,3.9,'#dfe3ea');}],
 ['N1',1969,105,()=>{bells(24,.5,6.9,2);seg(2,30,8.4,'#a8aea0',5.2);for(let i=0;i<8;i++)seg(3+i*3.3,.5,8.3-i*.35,'#7c8376');seg(32,3,4.9,K);seg(35,20,5,'#a8aea0',3.6);seg(55,2.4,3.5,K);seg(57.4,14,3.5,'#a8aea0',3);seg(71.4,20,3,W);nose(91.4,3,6,W);seg(95,10,.4,W);}]];
/* which goes where, counted from the right of the Saturn V, which stands straight ahead of whoever comes in */
const ORDER=[0,12,2,3,4,6,9,11,7,8,5,10,1];
const ORBS=[['mercury',3.4,.34],['venus',4.9,.6],['mars',8,.46],['jupiter',11.2,1.75],['saturn',15.6,1.3],['uranus',18.6,.85],['neptune',20.6,.82]],OY=12.2;
const orbAt=(i,t)=>{const r=ORBS[i][1],a=i*2.3+1+t*.55/Math.pow(r,.8);return[sn(a)*r,OY+.9*sn(a+i)*.6,cs(a)*r];};
SET.great={sky:{h:'#0b1030',z:'#05061a',s:1,n:['#3a2a90','#8a2f6a',.75],g:[[.62,.62,-.5],[.5,.72,-.1],.42]},mir:1,fog:['#0b1030',.0035],sun:[.3,.86,.42],up:.2,
 far(mir){const c=[-150,mir?-70:70,-260];earth9(c,96,2.2);},
 floor(){sol('disc',0,-.08,0,GH.R+.4,.08,GH.R+.4,'#10131d');},
 base(){const R=GH.R,N=GH.N;/* inlaid in the floor: the way of every planet, and rays */for(const [,r] of ORBS)circ(r,-.012,.07,GOLD,.9);for(let i=0;i<52;i++)at(0,0,0,()=>box(0,-.01,2.9,.03,.014,i%4?.35:1.3,GOLD,1,.7),i*TAU/52);
  /* the wall: dark blue, with a gallery on top and open space above */const n=52;for(let i=0;i<n;i++){const a=(i+.5)*TAU/n;at(sn(a)*(R+.3),0,cs(a)*(R+.3),()=>{box(0,0,0,2.86,6.3,.4,i%2?'#1b2138':'#171c30');for(const y of [.25,5.7])box(0,y,-.24,2.86,.07,.08,GOLD,1,.8);box(0,6.3,-.35,2.9,.25,1.5,'#2a3150');box(0,6.34,-1.1,2.9,.1,.07,'#8fd8ff',1,1);for(const y of [6.95,7.4])box(0,y,-1,2.9,.05,.05,GOLD,1,.3);box(1.4,6.5,-1,.07,.95,.07,GOLD);},a);}
  /* the ribs of the glass roof */const Y=14,A=29,rib=(a,k)=>{const q=k/7*Math.PI/2;return[sn(a)*(R+.2)*cs(q),Y+(A-Y)*sn(q),cs(a)*(R+.2)*cs(q)];};for(let i=0;i<N;i++){const a=(i+.5)*TAU/N;bar([sn(a)*(R+.2),6.3,cs(a)*(R+.2)],[sn(a)*(R+.2),Y,cs(a)*(R+.2)],.2,'#39435f');for(let k=0;k<7;k++)bar(rib(a,k),rib(a,k+1),.2-.015*k,'#39435f');for(let k=0;k<7;k++){const u=rib(a,k),v=rib(a,k+1);bar([u[0]*.985,u[1]-.1,u[2]*.985],[v[0]*.985,v[1]-.1,v[2]*.985],.035,GOLD,.035,.9);}}
  for(const k of [0,2,4,6])for(let i=0;i<N;i++)bar(rib((i+.5)*TAU/N,k),rib((i+1.5)*TAU/N,k),.1,'#39435f');
  /* the rings the planets run on */for(const [,r] of ORBS)circ(r,OY+.37,.045,GOLD,.7);
  /* the rockets */for(let i=0;i<N;i++){const a=(i+.5-N/2+.5-.5)*TAU/N+Math.PI+Math.PI/N*0,r=ROCKETS[ORDER[i]],b=rockAt(i);at(b[0],0,b[1],()=>{cyl(0,0,0,1.75,.34,GRAPH,.94);sol('hoop',0,.33,0,1.62,.7,1.62,'#8fd8ff',1);at(0,.36,0,()=>at(0,0,0,r[3],.0,0,0,.125));at(0,.42,1.62,()=>{box(0,-.02,0,2.5,.62,.1,BLK);sign3(r[0],0,.3,.06,Math.min(.05,2.3/(r[0].length*4)),'#ffd23f',1);sign3(r[2]+' M  '+r[1],0,.05,.06,.034,'#cfe6ff',.9);},0,-.35);beam9(0,.3,0,r[2]*.125+2,1.5,.5,'#8fc8ff',.07);},b[2]);}
  /* the middle: the desk of the guard, and the light of the Sun rising from it */cyl(0,0,0,1.5,1,'#232a44');for(let i=0;i<20;i++)at(0,0,0,()=>box(0,.1,1.49,.1,.8,.06,i%2?GOLD:'#8fd8ff',1,.8),i*TAU/20);cyl(0,1,0,1.66,.08,GOLD);cyl(0,1.02,0,1.25,.08,'#151a2c');
  /* pools of light on the floor under what hangs there */},
 live(t,p,L,mir){const S0=1.55;halo(0,OY+.4,0,S0*1.35,'#ffb040',.2);ball(0,OY+.4,0,S0,'#ffdf80',{k:'globe',e:1});if(!mir)beam9(0,1.1,0,OY-1,.5,.8,'#ffd880',.07);
  ORBS.forEach(([id,r,s],i)=>{const q=orbAt(i,t);at(q[0],q[1],q[2],()=>{if(id==='saturn')saturn();else globe(id);},t*.25+i,i===5?1.4:.3,.1,s);bar([0,OY+.4,0],[q[0],q[1],q[2]],.028,GOLD,.02,.35);});
  /* lights that run along the inlaid orbits, under their planets */ORBS.forEach(([,r],i)=>{const q=orbAt(i,t),a=Math.atan2(q[0],q[2]);for(let k=0;k<9;k++)clear(.9-.1*k,()=>ball(sn(a-k*.25/r)*r,.02,cs(a-k*.25/r)*r,.09-.006*k,'#ffe9a0',{e:1,y:.3}));});
  if(mir)return;/* dust in the light */for(let i=0;i<46;i++){const a=i*2.399+t*.02,r=3+18*hsh(i),y=1+13*fr(hsh(i+5)+t*.008);clear(.25+.25*sn(t*2+i),()=>ball(sn(a)*r,y,cs(a)*r,.03,'#ffe9c0',{e:1}));}
  /* a shooting star over the roof now and then */const k=fr(t/9);if(k<.1){const u=k*10,a=Math.floor(t/9)*1.7;for(let i=0;i<10;i++)clear((1-i*.1)*(1-u),()=>ball(sn(a)*30+40*(u-i*.03),34-16*(u-i*.03),cs(a)*30-10,.2-.015*i,'#ffffff',{e:1}));}}};
const rockAt=i=>{const a=i*TAU/GH.N,r=19.2;return[sn(a)*r,-cs(a)*r,-a];};
/* what turns over each door: [hall] => drawn about 1 in size */
const hexm=(t,n)=>{for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++)if(ab(q+r)<=2&&(q||r)&&!(n&&0))at((q+r/2)*.42,r*.364,.06*(q*q+r*r+q*r)*.42,()=>hex9(.225,.03,'#f2c14a',.35));};
const EMB={moon:()=>globe('moon'),mars:()=>globe('mars'),inner:t=>{at(-.45,0,0,()=>globe('venus'),t*.2,0,0,.72);at(.85,.1,.3,()=>globe('mercury'),t*.2,0,0,.4);},giants:()=>at(0,0,0,saturn,0,.25,0,.72),
 rocks:t=>{for(let i=0;i<5;i++)at(.75*sn(i*1.3+t*.4),.4*sn(i*2.1),.75*cs(i*1.3+t*.4),()=>ball(0,0,0,.3+.16*hsh(i),any(['#8a8378','#6d6762','#a09684'],i),{x:1.5,y:.8}),t+i,t*.5);},
 orbit:t=>{at(0,0,0,()=>globe('neptune'),0,0,0,.62);at(0,0,0,()=>{for(let i=0;i<3;i++)at(1.1*sn(t+i*2.1),0,1.1*cs(t+i*2.1),()=>{box(0,-.06,0,.14,.14,.14,STEEL);for(const s of [-1,1])box(s*.25,0,0,.3,.02,.14,'#3f6fe0',1,.3);},t);},0,.4);},
 eyes:t=>at(0,0,0,()=>hexm(t),sn(t*.5)*.7),holo:t=>{for(let i=0;i<3;i++)at(0,0,0,()=>sol('hoop',0,0,0,.95-.2*i,.3,.95-.2*i,'#5ff0e0',1),t*(.5+i*.2),t*(.8-i*.3)+i);ball(0,0,0,.3,'#c8fffa',{k:'ball',e:1});},
 deep:t=>at(0,0,0,()=>{for(let i=0;i<90;i++){const r=.06+i/90*.95,a=(i%2)*Math.PI+r*3.6+t*.5;ball(sn(a)*r,0,cs(a)*r,.07-.04*r,i%3?'#ff9ad8':'#b8d0ff',{e:1});}ball(0,0,0,.2,'#ffe9b0',{e:1});},0,.9),
 odd:t=>at(0,-.3,0,()=>{sol('cyl',0,0,0,.7,.35,.7,GOLD,.25,1.25);for(let i=0;i<7;i++){const a=i*TAU/7;at(sn(a)*.84,.3,cs(a)*.84,()=>{sol('cyl',0,0,0,.22,.5,.1,GOLD,.25,.05);ball(0,.52,0,.08,any(['#ff5a6a','#5ab8ff','#7dff8a'],i),{e:.8});},a);}},t*.5),
 work:t=>{const gear=(x,y,r,n,a,c)=>at(x,y,0,()=>{at(0,0,0,()=>{cyl(0,-.1,0,r,.2,c);for(let i=0;i<n;i++)at(0,-.1,0,()=>box(r+.05,0,0,.16,.2,.16,c),i*TAU/n);cyl(0,-.12,0,r*.4,.24,BLK);},a,0,0);},0,1.571);gear(-.3,-.1,.6,10,t*.6,'#8fd8ff');gear(.62,.42,.34,6,-t+.3,GOLD);},
 tape:t=>{for(const s of [-1,1])at(s*.55,0,0,()=>{sol('hoop',0,0,0,.46,.8,.46,'#ff9a5a',.8);for(let i=0;i<5;i++)at(0,0,0,()=>box(.22,-.02,0,.42,.05,.08,'#ffd0a8',1,.4),i*TAU/5+t);},0,1.571);},
 exit:t=>{for(let i=0;i<3;i++){const k=fr(t*.5+i/3);clear(1-k,()=>at(0,.7-1.5*k,0,()=>{for(const s of [-1,1])bar([s*.55,.45,0],[0,0,0],.08,'#7dff8a',.08,1);}));}}};
/* a door of the great hall: a tall gate of light in the colour of the hall behind it */
const portal=(c,w,cnt9)=>{for(const s of [-1,1]){box(s*2,0,.1,.6,5,1.1,'#222a46');box(s*1.67,.1,.1,.08,4.8,.9,c,1,1);box(s*2,0,.68,.1,5,.06,c,1,.9);}box(0,4.9,.1,4.7,.5,1.2,'#222a46');box(0,4.84,.1,3.3,.07,.9,c,1,1);clear(.55,()=>box(0,0,-.05,3.3,4.9,.04,c,1,1));for(let i=0;i<5;i++)clear(.2,()=>box(0,.35+i*.34,.02+.015*i,2.8-i*.5,4.1-i*.72,.01,'#ffffff'));
 box(0,-.005,1.7,3.1,.02,2,c,1,.28);at(0,5.02,.72,()=>{const u=Math.min(.075,4.3/(w.length*4));sign3(w,0,-.02,.02,u,'#ffffff',1);});if(cnt9)at(0,5.6,.55,()=>{box(0,-.1,0,cnt9.length*.19+.5,.5,.1,BLK);sign3(cnt9,0,.02,.06,.045,c,1);});};
/* ---------- the Moon: out on the plain, at night ---------- */
SET.moon={sky:{h:'#07080d',z:'#020308',s:1.15},fog:['#07080d',.0012],sun:[.72,.5,-.48],up:.12,
 far(){earth9([-70,95,-250],30,3.4);},
 floor(L){walkway(L,0,'#3a3d46','#343740');},
 base(L){ground(L,'#77787c');edge(L,'#c9d8ff',1);bumps(120,9.4,60,L,['#85868a','#77787c','#6c6d72','#909196'],1,.3);peaks(34,48,110,L,['#8d8e92','#7d7e83','#9a9b9e'],10,27);ends(9,L,['#8d8e92','#7d7e83'],12,26);for(let i=0;i<14;i++)crater((i%2?1:-1)*(15+26*hsh(i)),2-(L+20)*fr(i*.618),1.6+3*hsh(i+4),'#9a9b9f','#5c5d62');
  for(let i=0;i<60;i++)ball((i%2?1:-1)*(9.6+9*hsh(i)),-.3,5-(L+10)*fr(i*.618),.12+.35*hsh(i+8),'#9c9da0',{y:.7});/* tracks of a buggy */for(let z=6;z>-L-10;z-=.55)for(const x of [11,12.1])box(x+2.2*sn(z*.06),-.31,z,.28,.012,.3,'#58595e');
  /* masts with lamps */arches(L,11.8,()=>{for(const s of [-1,1]){bar([s*8.9,0,0],[s*8.9,5.2,0],.07,'#c3cad8');bar([s*8.9,5.2,0],[s*7.3,5.9,0],.05,'#c3cad8');box(s*7.1,5.75,0,.9,.12,.5,'#fff4d8',1,1);beam9(s*6.1,0,0,5.7,1.9,.3,'#fff0cc',.05);}});},
 live(t,p,L){/* somebody drives about out there */const z=-L/2+(L/2+6)*cs(t*.07),x=17+4*sn(t*.14);at(x,-.3,z,()=>{at(0,0,0,()=>{box(0,.45,0,1.2,.14,2.3,'#c3cad8');for(const a of [-1,1])for(const b of [-1,1])at(a*.75,.38,b*.9,()=>sol('cyl',0,-.12,0,.38,.24,.38,'#3a3d44'),0,0,1.571);at(-.28,.62,-.1,()=>{person(SPACESUIT,0,0,{pose:'sit',seat:.11,edge:.36,back:.17,hand:{1:[.27,.24,.26]}});helm(.935);});cyl(.3,.6,-.9,.02,1.1,STEEL);sol('dome',.3,1.7,-.9,.42,-.2,.42,'#e9b93a');ball(0,.5,1.2,.1,'#fff6d0',{e:1});});},sn(t*.07)>0?0:Math.PI);
  /* a lander comes down far off, hovers, and rises again */const k=(t%40)/40,h=k<.5?34*(1-smooth(0,.4,k)):34*smooth(.62,1,k);at(-30,h,-L*.55,()=>{cyl(0,1,0,1.7,1.2,GOLD);cyl(0,2.2,0,1.2,1.5,'#d4d8e0');for(let i=0;i<4;i++){const a=i*TAU/4+.78;bar([cs(a)*1.5,1.6,sn(a)*1.5],[cs(a)*2.9,-.2,sn(a)*2.9],.09,GOLD);}ball(0,3,.9,.16,'#ff5a4a',{e:sn(t*4)>0?1:.1});});if(h>.4)for(let i=0;i<9;i++){const f=fr(t*.9+i/9);clear(.34*(1-f),()=>ball(-30+.5*sn(i*3),h+.8-4*f,-L*.55+.5*cs(i*3),.4+f*1.3,'#c9e86a'));}}};
/* ---------- Mars: at the bottom of a canyon, late in the day ---------- */
const canyon=(L,C,x0,hs)=>{for(const s of [-1,1])for(let z=14,i=0;z>-L-50;z-=7.5,i++)for(let k=0;k<4;k++){const j=i*4+k+(s>0?500:0),h=hs*(k+1)/4*(.75+.5*hsh(j)),x=x0+k*5.2+3*hsh(j+3),w=9+4*hsh(j+5);at(s*(x+w/2),-.5,z+2*hsh(j+2),()=>{const n=3+k;for(let q=0;q<n;q++)box(s*q*.5,h*q/n,0,w-q*.3*hsh(j+q),h/n+.04,9.5-q*.35,C[(q*2+k+(hsh(j+q)>.6?1:0))%C.length]);},.16*(hsh(j+1)-.5));}};
SET.mars={sky:{h:'#e0a878',z:'#8a5a4a',d:'#a86440',p:.75,u:[[-.38,.3,-.87],.045,'#dfe8ff']},fog:['#d89a68',.0085],sun:[-.5,.62,.6],up:.1,
 floor(L){walkway(L,0,'#7a4632','#6c3c2a');},
 base(L){ground(L,'#b0603a');edge(L,'#ffb070',1);canyon(L,['#a8522e','#c06a3e','#8f4426','#d08a5a','#b55c34'],12,17);ends(7,L,['#a8522e','#b55c34'],14,30);bumps(70,9.3,13,L,['#b8683e','#a85a34','#c4774a'],.6,.3);for(let i=0;i<70;i++)ball((i%2?1:-1)*(9.5+3.4*hsh(i)),-.3,5-(L+10)*fr(i*.618),.12+.4*hsh(i+8)**2,i%3?'#8a4628':'#6f3820',{y:.75});
  /* arches of rock over the way */arches(L,23.6,i=>{const c=['#9c4c2a','#b0603a'];for(let j=0;j<3;j++)for(let k=0;k<=11;k++){const a=k/11*Math.PI,q=hsh(k+i*9+j*31),w=10.2+j*1.3+(k<2||k>9?.6*j:0);at(w*cs(a),8.4*sn(a)*(1+j*.13)-.6,(q-.5)*.9,()=>box(0,-.7,0,1.25+.5*q,3.1+.8*q,2.9-j*.4+q,['#9c4c2a','#b0603a','#c47a4c'][(k+j)%3]),.2*(q-.5),0,a);}});
  arches(L,11.8,()=>{for(const s of [-1,1]){cyl(s*8.95,0,0,.14,1.5,GRAPH);ball(s*8.95,1.66,0,.17,'#ffe0b0',{e:1});}});},
 live(t,p,L){/* dust devils */for(let i=0;i<3;i++){const z=-L*fr(.25+i*.37)+7*sn(t*.17+i*2),x=(i%2?1:-1)*(10.6+.8*sn(t*.3+i));for(let k=0;k<11;k++){const y=k*.75,a=t*5+k*.8;clear(.15-.009*k,()=>sol('hoop',x+.25*sn(a),y,z+.25*cs(a),.35+k*.17,3.4,.35+k*.17,'#e8b088',1));}}
  for(let i=0;i<34;i++){const z=p.z+6-26*hsh(i),x=-9+18*fr(hsh(i+4)+t*(.1+.07*hsh(i+8)));clear(.3,()=>ball(x,.3+3.6*hsh(i+2)+.2*sn(t+i),z,.03,'#ffdcb8',{e:1,x:3}));}
  /* a little helicopter */const a=t*.25;at(6.5*sn(a),6.6+.4*sn(t*.9),p.z-12+5*cs(a),()=>{box(0,-.1,0,.34,.24,.34,GRAPH);for(const s of [-1,1]){clear(.5,()=>cyl(0,.35+s*.1,0,1,.01,'#e8ecf2'));at(0,.35+s*.1,0,()=>box(0,0,0,2,.02,.12,BLK),t*30*s);}for(let i=0;i<4;i++)bar([0,0,0],[.5*sn(i*1.571+.78),-.5,.5*cs(i*1.571+.78)],.015,STEEL);});}};
/* ---------- Venus and Mercury: a bridge over fire, and the Sun at its end ---------- */
SET.inner={sky:{h:'#ff9a3a',z:'#4a1620',d:'#ff6a1a',p:.55,n:['#ffb050','#ff6a30',.4]},fog:['#c8601c',.0055],sun:[.1,.5,-.86],up:.1,
 floor(L){walkway(L,0,'#3a2a2a','#322424');},
 base(L){box(0,-3.2,-L/2,420,.2,L+420,'#ff7a1a',1,1);edge(L,'#ffd070',1);/* plates of dark rock drifting on it */for(let i=0;i<210;i++){const s=i%2?1:-1,u=hsh(i),x=s*(10.5+62*u*u),z=12-(L+50)*fr(i*.618),r=1.2+3.8*hsh(i+4)*(.5+u);at(x,-3.05,z,()=>{sol('cyl',0,0,0,r,.16+.3*hsh(i+6),r*(.6+.4*hsh(i+7)),any(['#2a1a18','#3a221c','#1f1414'],i),0,.96);},i);}
  /* the piers of the bridge */arches(L,11.8,()=>{for(const s of [-1,1])box(s*7.6,-3.2,0,1.3,3.1,1.3,'#2a1e1e');box(0,-.8,0,16.5,.55,1.1,'#2a1e1e');for(const s of [-1,1]){sol('cyl',s*9,-.2,0,.34,1.1,.34,GRAPH,0,1.3);}});
  /* volcanoes, with fire running down */for(let i=0;i<13;i++){const s=i%2?1:-1,x=s*(34+30*hsh(i)),z=-6-(L+22)*fr(i*.618+.1),h=11+14*hsh(i+2);at(x,-3.2,z,()=>{sol('cyl',0,0,0,h*1.05,h,h*1.05,i%3?'#3a2420':'#4a2c22',0,.2);sol('cyl',0,h-.1,0,h*.18,.3,h*.18,'#ffd060',1);for(let k=0;k<3;k++){const a=k*2.1+i,f=q=>[sn(a+.12*sn(q*9))*(h*1.05*(1-q*.8)+.12),h*q,cs(a+.12*sn(q*9))*(h*1.05*(1-q*.8)+.12)];for(let q=0;q<8;q++)bar(f(q/8),f((q+1)/8),.5-.03*q,'#ffae30',.5-.03*(q+1),1);}});}},
 live(t,p,L){at(0,9,-L-95,()=>sunDisc({}),0,0,0,26);/* flames in the bowls, bubbles in the lava, sparks */arches(L,11.8,(i,z)=>{if(ab(z-p.z+6)<34)for(const s of [-1,1])for(let k=0;k<4;k++){const f=fr(t*1.5+k/4+i*.3);clear(.8*(1-f),()=>ball(s*9+.08*sn(t*8+k),.95+f*1,0,.3*(1-f*.75),f<.4?'#fff0a0':'#ff8a2a',{e:1}));}});
  for(let i=0;i<16;i++){const c=Math.floor(t*.5+hsh(i)),k=fr(t*.5+hsh(i)),x=(i%2?1:-1)*(11+14*hsh(i+c*3)),z=p.z+4-34*hsh(i*3+c);ball(x,-3.1,z,1.1*Math.sin(k*3.14),'#ffc24a',{e:1,y:.6});}
  for(let i=0;i<40;i++){const k=fr(t*.16+hsh(i));clear((1-k)*.9,()=>ball((i%2?1:-1)*(9.5+5*hsh(i+3))+sn(t+i)*.5,-3+9*k,p.z+6-30*hsh(i+9),.045,'#ffd070',{e:1}));}}};
/* ---------- the giants: a road through the clouds ---------- */
SET.giants={sky:{h:'#f2b98a',z:'#241a4a',d:'#c87a54',p:.42,s:.5},fog:['#d99a78',.0052],sun:[.5,.6,.55],up:.2,
 floor(L){walkway(L,0,'#4a4058','#433a50');},
 base(L){edge(L,'#ffe0b0',1);const C=['#f4dcc4','#e8b890','#d89a70','#fff0e0','#c98460','#e8c8b0'];for(let i=0;i<330;i++){const s=i%2?1:-1,u=hsh(i),x=s*(11.5+75*u*u),z=20-(L+80)*fr(i*.618),r=(2.2+4.5*hsh(i+4))*(1+u*1.3);ball(x,-3.4-3*hsh(i+6)+u*2,z,r,C[Math.floor(3+3*sn(z*.09+u*5))%6],{k:'puf',y:.55,x:1.35});}
  /* towers of cloud */for(let i=0;i<16;i++){const s=i%2?1:-1,x=s*(26+26*hsh(i)),z=-(L+30)*fr(i*.618);for(let k=0;k<9;k++)ball(x+3*sn(k*2+i),-2+k*2.1,z+3*cs(k*1.7+i),4.4-k*.28+(k>6?1.6:0),C[(i+k)%6],{k:'puf',y:.72});}
  arches(L,17.7,()=>{for(let k=0;k<14;k++){const a=k/14*Math.PI,b=(k+1)/14*Math.PI;bar([9.4*cs(a),7*sn(a),0],[9.4*cs(b),7*sn(b),0],.12,GOLD,.12,.15);}for(const s of [-1,1])ball(s*9.4,0,0,.35,GOLD);});},
 live(t,p,L){at(-52,26,-L*.5-46,()=>globe('jupiter'),t*.05,.05,.05,27);at(44,33,-L-60,saturn,t*.06,.42,.3,15);at(18,25,-L-10,()=>globe('neptune'),t*.1,0,0,3.4);at(-14,23,-34,()=>globe('uranus'),t*.1,0,1.4,2.3);
  /* lightning in the heaps */for(let i=0;i<3;i++){const c=Math.floor(t*.45+i*.33),k=fr(t*.45+i*.33);if(k<.16&&hsh(c*3+i)>.35){const s=hsh(c+i)>.5?1:-1,x=s*(24+18*hsh(c*5+i)),z=p.z-8-30*hsh(c*7+i);halo(x,1,z,5*(1-k*4),'#e8e0ff',.5);let a=[x,9,z];for(let q=0;q<6;q++){const b=[a[0]+(hsh(c+q*3)-.5)*3,a[1]-2.2,a[2]+(hsh(c+q*5)-.5)*2];bar(a,b,.09,'#ffffff',.06,1);a=b;}}}
  for(let i=0;i<16;i++){const x=-12+24*fr(hsh(i)+t*.035*(1+hsh(i+2)));clear(.06,()=>ball(x,.15+.5*hsh(i+5),p.z+4-34*hsh(i+3),1.5,'#fff0e0',{k:'orb',y:.25,x:2}));}}};
/* ---------- rocks and comets: in the middle of them ---------- */
const stone=(i,r)=>{const c=any(['#7d766c','#635e58','#94897a','#55524f'],i);ball(0,0,0,r,c,{x:1.3,y:.85});ball(r*.5,r*.25,r*.2,r*.62,c,{y:.9});ball(-r*.55,-r*.1,-r*.25,r*.58,c);ball(r*.1,r*.55,r*.55,r*.2,'#4a4744');ball(-r*.6,r*.3,r*.3,r*.16,'#4a4744');};
SET.rocks={sky:{h:'#101a3a',z:'#04050f',s:1.2,n:['#1a4a8a','#2a7a8a',.55]},mir:1,fog:['#0a1028',.0022],sun:[-.6,.55,.58],up:.16,
 floor(L){walkway(L,0,'#1a2338','#161e30');},
 base(L){edge(L,'#9ad8ff',1);for(let i=0;i<90;i++){const s=i%2?1:-1,u=hsh(i),x=s*(12+44*u),z=14-(L+60)*fr(i*.618),y=-9+26*hsh(i+2);at(x,y,z,()=>stone(i,.5+2.3*hsh(i+5)**2*(1+u)),i,i*2);}for(let i=0;i<11;i++){const s=i%2?1:-1;at(s*(22+12*hsh(i+30)),4+9*hsh(i+20),-(L+14)*fr(i*.618+.3),()=>stone(i+40,4.4+2.4*hsh(i+50)),i*2,i);}
  arches(L,17.7,()=>{for(let k=0;k<14;k++){const a=k/14*Math.PI,b=(k+1)/14*Math.PI;bar([9.2*cs(a),6.8*sn(a),0],[9.2*cs(b),6.8*sn(b),0],.09,'#9ad8ff',.09,.9);}});},
 live(t,p,L,mir){/* tumbling by */for(let i=0;i<22;i++){const z=p.z+12-56*hsh(i),x=-34+68*fr(hsh(i+4)+t*.012*(1+hsh(i+6))),y=8+10*hsh(i+8);at(x,y,z,()=>stone(i,.35+.9*hsh(i+9)),t*.3*(1+hsh(i)),t*.2+i);}
  /* a comet over the way, its tail blown from the Sun */const a=t*.03,cx=-16+34*sn(a),cy=24,cz=-L*.5-34;halo(cx,cy,cz,2.2,'#bff0ff',.4);ball(cx,cy,cz,.9,'#ffffff',{e:1});for(let i=0;i<46;i++){const k=i/46,w=sn(t*.7-k*6)*k*2;clear(.3*(1-k),()=>ball(cx+44*k+w,cy+13*k,cz-10*k,1+5*k,i%2?'#7ad0ff':'#c8f0ff',{e:1,x:2}));if(i%2)clear(.22*(1-k),()=>ball(cx+36*k,cy+4*k+10*k*k,cz-6*k,1+5*k,'#ffe0a8',{e:1,x:2}));}}};
/* ---------- round the Earth: a glass deck high above it ---------- */
SET.orbit={sky:{h:'#040818',z:'#01020a',d:'#020410',s:1.1},fog:['#02040c',.0008],sun:[-.5,.6,.62],up:.06,
 far(){earth9([30,-150,-120],128,1);},
 floor(L){const n=Math.ceil((L+2)/4);clear(.3,()=>{for(let i=0;i<n;i++)for(let j=0;j<5;j++)box((j-2)*3.5,-.05,1.5-i*4-2,3.3,.05,3.8,(i+j)%2?'#4a7ab8':'#3a6aa8');});},
 base(L){const n=Math.ceil((L+2)/4);for(let j=-3;j<3;j++)box((j+.5)*3.5,-.14,-L/2+.8,.09,.12,L+1.6,'#c3cad8');for(let i=0;i<=n;i++)box(0,-.14,1.5-i*4,17.4,.12,.09,'#c3cad8');edge(L,'#7dc4ff',1);
  /* the truss with its wings */for(const s of [-1,1]){const X=s*12.5;for(let z=4;z>-L;z-=2.4){bar([X,4.4,z],[X,4.4,z-2.4],.07,'#c3cad8');bar([X,5.8,z],[X,5.8,z-2.4],.07,'#c3cad8');bar([X,4.4,z],[X,5.8,z-2.4],.045,'#9aa2b2');bar([X,4.4,z],[X,5.8,z],.045,'#9aa2b2');}
   for(let z=-4,i=0;z>-L+2;z-=11.8,i++)at(X+s*.4,5.1,z,()=>{bar([0,0,0],[s*19,0,0],.1,STEEL);for(const q of [-1,1])for(let k=0;k<8;k++)for(let m=0;m<2;m++)box(s*(2.2+k*2.15),0,q*(1.3+m*1.75),2.05,.05,1.65,(k+m)%2?'#c8842c':'#a8641c',1,.12);},0,0,s*.25);}
  arches(L,17.7,()=>{for(const s of [-1,1])bar([s*8.8,0,0],[s*12.5,5.1,0],.13,'#c3cad8');});},
 live(t,p,L){for(let i=0;i<5;i++){const k=fr(t*.02*(1+.3*i)+i*.21),s=i%2?1:-1;at(s*(-50+100*k),9+4*i+3*sn(k*6),-14-L*.22*i,()=>{box(0,-.5,0,1,1,1.5,i%2?GOLD:W);for(const q of [-1,1])box(q*2.1,0,0,2.9,.06,1.1,'#2c55c4',1,.25);sol('dome',0,.5,.6,.5,.25,.5,W);ball(0,.6,-.7,.12,'#ff4a4a',{e:sn(t*5+i)>.4?1:.1});},t*.15+i,.2);}
  at(34,14,-L-40,()=>globe('moon'),.4,0,0,4);}};
/* ---------- the eyes: a hall of golden mirrors ---------- */
const mirror9=(n,u,c)=>{for(let q=-n;q<=n;q++)for(let r=-n;r<=n;r++)if(ab(q+r)<=n&&(q||r))at((q+r/2)*u*1.02,r*.866*u*1.02,.035*u*(q*q+r*r+q*r),()=>hex9(u*.56,.08,any(['#e0a42e','#eebb46','#f8d470'],q*7+r*3+90),.35));};
SET.eyes={sky:{h:'#1c1446',z:'#07051c',s:1.3,n:['#5a2a9a','#2a5aa8',.9]},mir:1,fog:['#120e30',.0028],sun:[.2,.7,.68],up:.14,
 floor(L){walkway(L,0,'#1c1834','#18142c');},
 base(L){edge(L,'#c6a6ff');arches(L,11.8,i=>{for(const s of [-1,1])at(s*12.6,4.4,5.9,()=>mirror9(2,1.75),-s*(Math.PI/2+.1),0);for(const s of [-1,1]){bar([s*10.6,0,0],[s*10.6,8.4,0],.16,'#4a4470');bar([s*10.6,8.4,0],[0,10.6,0],.13,'#4a4470');bar([s*10.55,.2,.1],[s*10.55,8.3,.1],.03,'#c6a6ff',.03,1);}ball(0,10.6,0,.3,'#e8d8ff',{e:1});});
  /* the great mirror at the end, on its five layers of shade */at(0,15,-L-22,()=>{mirror9(4,3.1);for(const a of [2.2,4.1,0])bar([11*sn(a+.02),11*cs(a+.02),0],[0,0,15],.16,'#7a74a8');sol('cyl',0,0,14.5,1.2,.5,1.2,'#7a74a8');});for(let i=0;i<5;i++)at(0,-2.5-i*.55,-L-20,()=>sol('disc',0,0,0,24-i,.05,11-i*.5,i%2?'#d8a8d0':'#f0c8e8',.15));},
 live(t,p,L,mir){/* light falls into the mirrors and is gathered */const z0=-L-22;for(let i=0;i<14;i++){const k=fr(t*.35+i/14),a=i*2.4,r=3+9*hsh(i),x=sn(a)*r,y=15+cs(a)*r;if(k<.5){const q=k*2;bar([x,y,z0+46*(1-q)],[x,y,z0+46*(1-q)+4],.05,'#fff0c0',.02,1);}else{const q=(k-.5)*2;bar([x*(1-q),15+(y-15)*(1-q),z0+15*q],[x*(1-q*.85),15+(y-15)*(1-q*.85),z0+15*q*.85],.05,'#ffd070',.05,1);}}halo(0,15,z0+14.3,1.1+.3*sn(t*4),'#fff0c0',.4);
  for(let i=0;i<30;i++)clear(.5+.4*sn(t*3+i*2),()=>ball((hsh(i)-.5)*18,1.5+6*hsh(i+3),p.z+5-36*hsh(i+7),.035,'#f0e0ff',{e:1}));}};
/* ---------- the holograms: inside the machine ---------- */
SET.holo={sky:{h:'#ff4ab0',z:'#08041c',d:'#08041c',p:.28,s:.9},mir:1,fog:['#2a0c48',.0045],sun:[.2,.8,.55],up:.12,
 floor(L){walkway(L,0,'#0a0c1c','#080a18');},
 base(L){const c='#2ad8d0',m='#d83ab8';box(0,-.6,-L/2,300,.05,L+300,'#070614');for(let x=-60;x<=60;x+=4)if(ab(x)>8)box(x,-.52,-L/2-10,.06,.03,L+90,m,1,.9);for(let z=20;z>-L-70;z-=4)for(const s of [-1,1])box(s*39,-.52,z,60,.03,.06,m,1,.9);edge(L,'#5ff0e0');for(let x=-7;x<=7;x+=3.5)box(x,.001,-L/2,.03,.006,L,c,1,.7);for(let z=1;z>-L;z-=4)box(0,.001,z,17,.006,.03,c,1,.7);
  /* mountains of wire */for(const s of [-1,1])for(let i=0;i<Math.ceil((L+60)/9);i++){const P=(j,k)=>[s*(20+k*8),k?(hsh(j*3+k+s*50)*13*k*.55):-.5,16-j*9];for(let k=0;k<4;k++){bar(P(i,k),P(i+1,k),.06,c,.06,1);bar(P(i,k),P(i,k+1),.06,c,.06,1);bar(P(i,k),P(i+1,k+1),.04,'#1a8a90',.04,1);}}
  /* towers of light */for(let i=0;i<46;i++){const s=i%2?1:-1,x=s*(11+6*hsh(i)),z=2-(L+6)*fr(i*.618),h=1+5*hsh(i+4)**2;box(x,-.5,z,1.1,h,1.1,'#12102e');for(const q of [-.55,.55])for(const r of [-.55,.55])box(x+q,-.5,z+r,.05,h,.05,i%3?c:m,1,1);box(x,h-.5,z,1.15,.05,1.15,i%3?c:m,1,1);}
  arches(L,11.8,i=>{const q=i%2?c:m;for(const s of [-1,1])bar([s*9.2,0,0],[s*6.4,6.9,0],.07,q,.07,1);bar([-6.4,6.9,0],[6.4,6.9,0],.07,q,.07,1);});},
 live(t,p,L,mir){/* the sun of every game of 1984, never any nearer */at(0,9,p.z-92,()=>{for(let i=0;i<15;i++){const y=-15+i*2.1,w=Math.sqrt(Math.max(0,16.5*16.5-(y+.8)*(y+.8)));box(0,y,0,w*2,1+i*.08,.2,i<5?'#ff3a90':i<10?'#ff7a60':'#ffd050',1,1);}});
  for(let i=0;i<4;i++){const z=1-fr(t*.11+i/4)*L;box(0,.01,z,17,.02,.16,'#c8fffa',1,1);}for(let i=0;i<10;i++){const z=12-fr(t*.16*(1+hsh(i))+hsh(i+3))*(L+30),x=(i%2?1:-1)*(12+4*Math.floor(6*hsh(i+5)));for(let k=0;k<5;k++)clear(1-k*.2,()=>ball(x,-.45,z+k*.9,.17-.02*k,'#ffffff',{e:1}));}
  if(!mir)for(let i=0;i<26;i++){const k=fr(t*.09+hsh(i));clear(.7*sn(k*3.14),()=>at((hsh(i+2)-.5)*19,.4+7*k,p.z+4-34*hsh(i+6),()=>box(0,0,0,.09,.09,.09,i%2?'#5ff0e0':'#ff8ad8',1,1),t+i,t));}}};
/* ---------- the deep sky: a path of glass among galaxies ---------- */
SET.deep={sky:{h:'#2a0a3a',z:'#0a0420',s:1.35,n:['#ff4a9a','#3a6aff',1.25],g:[[.1,.6,-.9],[.25,.8,-.35],.75]},mir:1,fog:['#1a0828',.0016],sun:[.3,.8,.5],up:.2,
 floor(L){walkway(L,0,'#170e2c','#140c26');},
 base(L){edge(L,'#ff8fd0');const C=['#ff8fd0','#8fb8ff','#ffe0a0','#c89aff'];for(let j=0;j<16;j++){const s=j%2?1:-1,x=s*(18+26*hsh(j)),y=-4+22*hsh(j+2),z=6-(L+40)*fr(j*.618),R=3+4*hsh(j+4);at(x,y,z,()=>{for(let i=0;i<110;i++){const r=.08+i/110,a=(i%2)*Math.PI+r*(3+hsh(j)*3);ball(sn(a)*r+.08*(hsh(i)-.5),.05*(hsh(i+4)-.5),cs(a)*r+.08*(hsh(i+7)-.5),.05-.03*r+.015*hsh(i+2),i%4?C[j%4]:'#ffffff',{e:1});}ball(0,0,0,.13,'#fff0c8',{e:1,y:.7});clear(.12,()=>ball(0,0,0,.8,C[j%4],{k:'orb',y:.16,e:1}));},j,.4+hsh(j+9),hsh(j+8)-.5,R);}
  for(let z=-2,i=0;z>-L;z-=2.95,i++)for(const s of [-1,1])ball(s*8.9,.35+.2*sn(i*1.3),z,.1+.05*hsh(i),C[i%4],{e:1});},
 live(t,p,L,mir){for(let i=0;i<40;i++){const k=.5+.5*sn(t*1.5+i*2);clear(k,()=>ball((hsh(i)-.5)*40,1+15*hsh(i+3),p.z+6-50*hsh(i+7),.05+.05*hsh(i+2),any(['#ffffff','#ffc8e8','#c8dcff'],i),{e:1}));}
  /* a pulsar that sweeps its two beams over everybody */const a=t*.8;at(-16,13,-L*.45,()=>{halo(0,0,0,.9,'#c8e0ff',.5);ball(0,0,0,.45,'#ffffff',{e:1});for(const s of [-1,1])clear(.16,()=>at(0,0,0,()=>sol('cyl',0,.4*s,0,.1,17*s,.1,'#a8d0ff',1,15)));},a,.9);}};
/* ---------- the treasures: a vault ---------- */
SET.odd={sky:{h:'#1a0f1c',z:'#0c0814'},mir:1,fog:['#1c0f12',.009],sun:[.25,.85,.45],up:.1,
 floor(L){walkway(L,0,'#3a1a1e','#2a1418');},
 base(L){box(0,-.001,-L/2,3.2,.02,L,'#9a1f2c');for(const s of [-1,1])box(s*1.65,0,-L/2,.1,.024,L,GOLD,1,.25);
  /* shelves full of curiosities, and the wall behind */for(const s of [-1,1]){box(s*12.2,-.1,-L/2,.3,9.4,L+6,'#3a1c1a');for(let z=1,i=0;z>-L;z-=2.95,i++){if(i%2){at(s*11.5,0,z-1.47,()=>{box(0,0,0,.9,5.4,2.5,'#4a2818');for(let k=0;k<4;k++){box(-s*.42,.35+k*1.2,0,.12,1,2.2,'#241210');for(let j=0;j<9;j++){const q=i*40+k*9+j+(s>0?900:0),h=.35+.45*hsh(q);if(hsh(q+3)>.25)box(-s*.5,.37+k*1.2,-.95+j*.235,.14,h,.16+.05*hsh(q+5),any(['#8a2a2a','#2a5a4a','#2c3f7a','#b08a3a','#6a3a6a','#c8b890'],q));else ball(-s*.52,.5+k*1.2,-.95+j*.235,.12,any([GOLD,'#5ab8ff','#ff6a7a','#7dd88a'],q),{e:.4});}}box(-s*.1,5.4,0,1.2,.25,2.75,GOLD,1,.1);});}
   else{/* a golden pillar */cyl(s*10.4,0,z,.62,.5,GOLD,.85);cyl(s*10.4,.5,z,.44,6.2,'#d8a83a',.9);for(let k=0;k<8;k++)at(s*10.4,.5,z,()=>box(.42,0,0,.06,6.2,.1,'#f4d070'),k*TAU/8);cyl(s*10.4,6.7,z,.44,.6,GOLD,1.6);for(let k=0;k<10;k++){const a=k/10*Math.PI/2,b=(k+1)/10*Math.PI/2;bar([s*10.4*cs(a),7.2+4*sn(a),z],[s*10.4*cs(b),7.2+4*sn(b),z],.22,'#d8a83a');}}}
   /* heaps of gold */for(let i=0;i<5;i++){const z=-4-(L-6)*fr(i*.618+(s>0?.3:0));for(let k=0;k<120;k++){const r=1.5*Math.sqrt(hsh(k+i*7)),a=k*2.4;cyl(s*9.9+cs(a)*r*.6,.85*(1-r/1.5)*hsh(k+2)+.02,z+sn(a)*r,.1,.035,k%5?GOLD:'#ffe08a',1,.15);}ball(s*9.9,0,z,1,'#c8962a',{y:.75,x:.7,z:1.3});for(let k=0;k<5;k++)ball(s*(9.5+.1*k),.55+.1*k,z-.6+.3*k,.09,any(['#ff4a5a','#4a9aff','#5ae08a','#c87aff'],k+i),{e:.8});}}
  /* a painted heaven */for(let i=0;i<18;i++){const a=(i+.5)/18*Math.PI;at(12*cs(a),7.2+4.6*sn(a),-L/2,()=>box(0,0,0,2.4,.12,L+6,i%2?'#141c46':'#172050'),0,0,a+Math.PI/2);}for(let i=0;i<190;i++){const a=(.08+.84*hsh(i))*Math.PI,z=3-(L+4)*hsh(i+5);ball(11.5*cs(a),7.1+4.3*sn(a),z,.05+.07*hsh(i+2)**2,GOLD,{e:1});}for(const z of [3.6,-L-3.2])for(let i=0;i<9;i++)box((i-4)*2.8,-.1,z,2.8,12,.3,i%2?'#3a1c1a':'#40201c');
  /* lamps on chains */arches(L,11.8,()=>{bar([0,11.5,0],[0,6.6,0],.03,GOLD);sol('hoop',0,6.5,0,1.5,1,1.5,GOLD,.3);for(let k=0;k<8;k++){const a=k*TAU/8;bar([0,7.4,0],[cs(a)*1.5,6.5,sn(a)*1.5],.015,GOLD);cyl(cs(a)*1.5,6.52,sn(a)*1.5,.06,.25,'#f4ead0');}});},
 live(t,p,L,mir){arches(L,11.8,(i,z)=>{if(ab(z-p.z+8)>34)return;for(let k=0;k<8;k++){const a=k*TAU/8,f=.8+.2*sn(t*11+k*3+i);ball(cs(a)*1.5,6.9,sn(a)*1.5,.07*f,'#ffd880',{e:1,y:1.9});}halo(0,6.8,0,1.7,'#ffb050',.09);});
  for(let i=0;i<22;i++){const k=fr(t*.5+hsh(i)*9),s=i%2?1:-1;if(k<.3)clear(sn(k/.3*3.14),()=>{const x=s*(9.4+hsh(i)),z=p.z+3-28*hsh(i+4),y=.3+.7*hsh(i+6);ball(x,y,z,.05,'#ffffff',{e:1,y:4});ball(x,y,z,.05,'#ffffff',{e:1,x:4});});}}};
/* ---------- the workshop: a hangar at full steam ---------- */
SET.work={sky:{h:'#16345a',z:'#050a1a',s:.9},mir:1,fog:['#0c1626',.0055],sun:[.3,.85,.4],up:.12,
 floor(L){walkway(L,0,'#2c3440','#28303a');},
 base(L){for(const s of [-1,1]){for(let i=0;i*.9<L+2;i++)box(s*6.6,.002,1-i*.9,.5,.006,.45,i%2?'#ffd23f':BLK);for(let z=2,i=0;z>-L-6;z-=4,i++){box(s*15,-.1,z-2,.3,11,3.96,i%2?'#2c3c50':'#283648');box(s*14.8,8.2,z-2,.12,.12,3.96,'#8fd8ff',1,1);bar([s*14.6,0,z],[s*14.6,11,z],.16,'#ffb52e');for(const y of [0,3.7,7.4])bar([s*14.6,y,z],[s*14.6,y+3.7,z-4],.07,'#c8861e');}bar([s*13.6,8.9,4],[s*13.6,8.9,-L-5],.22,'#ffb52e');/* shelves with parts, pipes */for(let i=0;i<Math.floor(L/5);i++)at(s*12.6,0,-3-i*5,()=>{for(let k=0;k<3;k++){box(0,.9+k*1.1,0,1.4,.08,3.4,STEEL);for(let j=0;j<4;j++){const q=i*12+k*4+j+(s>0?300:0),x=hsh(q);if(x<.35)box(0,.98+k*1.1,-1.2+j*.8,.6,.45,.55,any(['#d8a67c','#c8642a','#3f6fe0','#7c8a9a'],q));else if(x<.7)cyl(0,.98+k*1.1,-1.2+j*.8,.24,.6,any(['#d8303a','#e8ecf2','#7dff8a'],q));else ball(0,1.25+k*1.1,-1.2+j*.8,.27,any([GOLD,'#8fd8ff','#ff9a5a'],q));}}for(const q of [-1.7,1.7])box(0,0,q,1.4,3.8,.08,'#4a5668');});}
  for(let z=0;z>-L-4;z-=6){bar([-15,11,z],[0,13,z],.14,'#4a5a70');bar([15,11,z],[0,13,z],.14,'#4a5a70');box(0,12.6,z,5,.12,.7,'#e8f4ff',1,1);}
  /* the open end: a ship on its stand, half done */at(0,0,-L-24,()=>{cyl(0,-.1,0,9,.5,'#3a4656',.96);sol('hoop',0,.42,0,8.6,1,8.6,'#8fd8ff',1);at(0,.5,0,()=>{for(let i=0;i<4;i++)at(0,0,0,()=>box(3.4,0,0,2.6,3.6,.4,'#d8303a'),i*TAU/4+.78);cyl(0,1.6,0,2.9,7,W);cyl(0,4,0,2.95,1,'#3f6fe0');for(let i=0;i<12;i++){const a=i*TAU/12;bar([cs(a)*2.8,8.6,sn(a)*2.8],[cs(a)*2.4,12.6,sn(a)*2.4],.09,STEEL);}for(const y of [9.9,11.2,12.6])sol('hoop',0,y,0,2.65-.08*(y-9.9),1.2,2.65-.08*(y-9.9),STEEL);ball(0,6.5,2.5,1,'#8fe0ff',{e:.35});});for(const s of [-1,1]){for(let y=0;y<13;y+=2.2){box(s*6,y,0,.2,2.2,.2,'#ffb52e');box(s*4.9,y+2,0,2.4,.1,2,STEEL);}}});},
 live(t,p,L,mir){/* cranes run along under the roof */for(let i=0;i<2;i++){const z=-L/2+(L/2-2)*sn(t*.12+i*2.4),x=7*sn(t*.2+i*3),y=7.2+.8*sn(t*.3+i);box(0,8.9,z,27,.45,.7,'#ffb52e');box(x,8.5,z,1.2,.5,1,GRAPH);bar([x,8.5,z],[x,y,z],.03,'#c3cad8');at(x,y-.5,z,()=>{if(i){sol('hoop',0,-.9,0,1,1.4,1,'#c9e86a',.3);}else{box(0,-.9,0,1.3,.9,1,'#d8a67c');box(0,-.5,0,1.34,.1,1.04,GOLD);}bar([0,0,0],[0,.5,0],.06,BLK);},t*.3);ball(x,8.4,z+.55,.12,'#ff5a3a',{e:sn(t*6)>0?1:.1});}
  /* arms that weld */for(let i=0;i<Math.ceil(L/11);i++){const s=i%2?1:-1,z=-5.5-i*11;if(ab(z-p.z+6)>32)continue;const a=t*.8+i*2,e=[s*(9.9+.3*sn(a)),1+.35*sn(a*1.3),z+1.1*cs(a*.7)];cyl(s*10.9,0,z,.5,.5,GRAPH);bar([s*10.9,.4,z],[s*(11.1+.2*sn(a)),2.7,z],.17,'#ff9a2e');bar([s*(11.1+.2*sn(a)),2.7,z],e,.13,'#ff9a2e',.07);if(sn(a*1.9)>-.1){halo(e[0],e[1],e[2],.28,'#a8e0ff',.6);for(let k=0;k<7;k++){const f=fr(t*2.2+k/7),b=k*2.4+Math.floor(t*2.2+k/7);ball(e[0]-s*f*.9*hsh(b),e[1]+.5*f-1.9*f*f,e[2]+(hsh(b+2)-.5)*1.7*f,.03,'#ffe9a0',{e:1});}}}
  /* wheels on the wall */for(let i=0;i<Math.ceil(L/9);i++)for(const s of [-1,1])at(s*14.5,6.1,-4-i*9,()=>at(0,0,0,()=>{cyl(0,0,0,1.05,.2,'#5a6a80');for(let k=0;k<10;k++)at(0,0,0,()=>box(1.12,0,0,.25,.2,.25,'#5a6a80'),k*TAU/10);cyl(0,.1,0,.4,.16,GOLD);},t*.5*(i%2?1:-1)),0,0,s*Math.PI/2);}};
/* ---------- */
MUS9.sets={SET:SET,GH:GH,EMB:EMB,portal:portal,gate:gate,backdrop:backdrop,rockAt:rockAt,rockets:ROCKETS,order:ORDER,plain:false};
})();
