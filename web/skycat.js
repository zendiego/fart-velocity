/* The catalogue of the sky: who found what, when and with what, a hint for everything still missing, and the telescope of the museum (MT). Fetched when somebody looks up for the first time, by the museum and by THE SKY under STATS. Shares the names of the main script.
   L: one line for each name of SKYA (index.html): NAME|persons, with ";" between|year|instrument|a = found by an amateur|what they did, one true sentence|hint. No person and no year: known since antiquity.
   A hint may say where to look or what it is like, but never a name, a discoverer or a story. Sources: FACTS.md, "Who found what in the sky". The discoverers join the credits by themselves (people()) */
(()=>{
const E={};for(const l of `SUN||||||
EARTH||||||Look from the Moon. Large, blue, hard to miss. You grew up on it.
MERCURY||||||It never goes far from the Sun. Look at dusk or dawn, close to where the Sun is.
VENUS||||||Brighter than any star. Often called a star, too, in the evening and in the morning.
MARS||||||A wanderer with a rusty face.
JUPITER||||||The brightest wanderer that is out all night.
SATURN||||||A steady, yellowish light that takes its time. 29 years for one lap.
URANUS|William Herschel|1781|6.2-INCH TELESCOPE, HOME-MADE|a|William Herschel, a musician, saw it on 13 March 1781 from his back garden in Bath. At first he took it for a comet.|A faint greenish point, just at the limit of your eyes. From a world close to it, it is easy.
NEPTUNE|Urbain Le Verrier;Johann Galle;Heinrich d'Arrest|1846|9-INCH REFRACTOR, BERLIN||Urbain Le Verrier worked out where it had to be. Johann Galle and the student Heinrich d'Arrest looked there on 23 September 1846, and it was there.|Too faint for bare eyes from almost anywhere. Go and stand on its largest moon.
COMET ENCKE|Pierre Méchain;Caroline Herschel;Johann Encke|1786|SMALL TELESCOPES||Pierre Méchain saw it first, in 1786, Caroline Herschel again in 1795. Johann Encke worked out in 1819 that it was always the same one.|
SIRIUS||||||Nothing outside the solar system shines brighter.
CANOPUS||||||Second place. Far in the south.
ALPHA CENTAURI||||||Two bright stars point at a small cross in the south. It is the brighter one.
VEGA||||||Blue-white, in the small harp of summer.
BETELGEUSE||||||The red shoulder of the hunter.
ANTARES||||||A red heart with a poisonous tail.
POLARIS||||||From home it never moves. The end of the handle of the small dipper.
PLEIADES||||||A tiny dipper on the back of the bull. Count them: six, or seven?
ORION NEBULA|Nicolas-Claude Fabri de Peiresc|1610|AN EARLY TELESCOPE||Nicolas-Claude Fabri de Peiresc first wrote down that it is a cloud, on 26 November 1610.|The middle star of the sword is not a star.
ANDROMEDA GALAXY|Al-Sufi;Edwin Hubble|964|BARE EYES||Al-Sufi, in Persia, described it about 964 as a small cloud. In 1925 Edwin Hubble showed with the 100-inch telescope on Mount Wilson that it is a galaxy of its own.|A small smear beside the chained princess. The farthest thing most eyes will ever see.
LARGE MAGELLANIC CLOUD|Amerigo Vespucci|1502|BARE EYES||People in the south have always known it. The first sure record from Europe is a letter by Amerigo Vespucci of 1502.|A piece of the Milky Way seems to have come off, far in the south. The larger piece.
SMALL MAGELLANIC CLOUD|Amerigo Vespucci|1502|BARE EYES||People in the south have always known it. Amerigo Vespucci wrote home about both clouds in 1502.|The smaller of two lost clouds near the south pole of the sky.
HEART OF THE MILKY WAY|Bruce Balick;Robert Brown;Reinhard Genzel;Andrea Ghez|1974|RADIO TELESCOPES, GREEN BANK||Bruce Balick and Robert Brown found the bright point at the very middle in February 1974. Reinhard Genzel and Andrea Ghez got the Nobel Prize of 2020 for showing that it has to be a black hole.|Follow the band of light to where it is widest. It is right in the middle, and it is dark.
BIG DIPPER||||||Seven stars, one pan. Or a plough, or a wagon.
SOUTHERN CROSS||||||Small, in the south, and on several flags.
CARINA NEBULA|Nicolas-Louis de Lacaille|1752|SMALL TELESCOPE, CAPE OF GOOD HOPE||Nicolas-Louis de Lacaille found it on 25 January 1752 at the Cape of Good Hope.|The brightest mist in the keel of an old ship.
LAGOON NEBULA|Giovanni Battista Hodierna|1654|SMALL TELESCOPE, SICILY||Giovanni Battista Hodierna, a priest in Sicily, found it before 1654.|Steam over the spout of the teapot.
TRIANGULUM GALAXY|Giovanni Battista Hodierna;Charles Messier|1654|SMALL TELESCOPE, SICILY||Giovanni Battista Hodierna probably saw it before 1654. Charles Messier found it again in August 1764.|A dull little figure with three corners. Beside it is something very, very far away.
OMEGA CENTAURI|Ptolemy;Edmond Halley;James Dunlop|150|BARE EYES||Ptolemy noted it as a star about the year 150. Edmond Halley saw in 1677 that it is none, and James Dunlop in 1826 that it is a ball of stars.|On the back of the one who is half a horse. A star that is none.
47 TUCANAE|Nicolas-Louis de Lacaille|1751|SMALL TELESCOPE, CAPE OF GOOD HOPE||Nicolas-Louis de Lacaille wrote it down in 1751 and took it for the head of a comet.|A fuzzy star right beside the smaller lost cloud.
GREAT CLUSTER IN HERCULES|Edmond Halley|1714|TELESCOPE||Edmond Halley, the one with the comet, found it in 1714.|The strongest man of the sky keeps it in his side.
JEWEL BOX|Nicolas-Louis de Lacaille;John Herschel|1752|HALF-INCH TELESCOPE, CAPE OF GOOD HOPE||Nicolas-Louis de Lacaille found it with a telescope only half an inch wide. John Herschel gave it its name.|Right beside the small cross. It sparkles.
DOUBLE CLUSTER|Hipparchus;William Herschel|130 BC|BARE EYES||Hipparchus listed it about 130 BC as a patch of light. William Herschel was the first to see that there are two.|Between a hero and a W. Look twice.
BEEHIVE||||||A dim crab has a small cloud on its shell.
PTOLEMY'S CLUSTER|Ptolemy|130|BARE EYES||Ptolemy wrote it down in the year 130.|Over the sting of the scorpion.
HYADES|Giovanni Battista Hodierna|1654|SMALL TELESCOPE, SICILY||The eye has always known it. Giovanni Battista Hodierna was the first to list it as a cluster, probably in 1654.|The face of the bull is a V.
COALSACK|Vicente Yáñez Pinzón|1499|BARE EYES||Peoples of the south have always known it. In Europe Vicente Yáñez Pinzón first told of it, in 1499.|Beside the small cross there is nothing. Look at the nothing.
ALGOL|John Goodricke|1783|BARE EYES|a|John Goodricke, a deaf young man of 18 in York, worked out in 1783 why it winks. He was an amateur and got the medal of the Royal Society.|The hero holds a head in his hand. One eye winks.
MIRA|David Fabricius|1596|BARE EYES|a|David Fabricius, a village pastor, saw it grow in August 1596 and fade away by October.|In the neck of the whale. Sometimes there, sometimes not. Here it always is.
DELTA CEPHEI|John Goodricke|1784|BARE EYES|a|John Goodricke noticed its rhythm in October 1784, aged 20. He died a year and a half later.|In the house of the king, a star that breathes.
ALBIREO||||||The beak of the swan.
61 CYGNI|Friedrich Bessel|1838|HELIOMETER, KÖNIGSBERG||Friedrich Bessel measured its distance in 1838, the first time anybody managed that for a star.|Under the wing of the swan, faint, and in a hurry.
51 PEGASI|Michel Mayor;Didier Queloz|1995|ELODIE SPECTROGRAPH, HAUTE-PROVENCE||Michel Mayor and Didier Queloz announced its planet on 6 October 1995. They got the Nobel Prize of 2019.|Just in front of the great square of the winged horse. It looks like nothing special. So does the Sun.
UPSILON ANDROMEDAE|Geoffrey Marcy;Paul Butler|1996|LICK OBSERVATORY||Geoffrey Marcy and Paul Butler found the first planet in 1996. Two teams saw in 1999 that there are three.|The chained princess has a star with a large family.
BETA PICTORIS|Bradford Smith;Richard Terrile|1984|TELESCOPE WITH A CORONAGRAPH||Bradford Smith and Richard Terrile took the first picture of its disc in 1984. They hid the star itself behind a small dot.|Near the second brightest star of all. A building site.
TAU CETI|Frank Drake|1960|26-METRE RADIO TELESCOPE, GREEN BANK||Always there, but in 1960 Frank Drake was the first to listen to it for the radio of somebody else. Nobody was on air.|In the whale. Yellow, quiet, rather like home.
EPSILON ERIDANI|Frank Drake|1960|26-METRE RADIO TELESCOPE, GREEN BANK||Always there, but in 1960 Frank Drake listened to it for the radio of somebody else. Silence.|High up on the long river, a small orange neighbour.
THUBAN||||||In the tail of the dragon, between the two dippers. It once had an important job.
P CYGNI|Willem Blaeu|1600|BARE EYES||Willem Blaeu, a maker of globes, first saw it on 18 August 1600.|At the bottom of the swan's neck, a troublemaker.
ARCTURUS||||||Follow the curve of the handle of the large dipper.
CAPELLA||||||Yellow, high in the north, and the brightest in its five-cornered figure.
RIGEL||||||The blue-white foot of the hunter.
PROCYON||||||The small dog has hardly more than this one star.
ACHERNAR||||||Where the long river ends, far in the south.
ALTAIR||||||Three in a row, the middle one is bright: the eagle.
ALDEBARAN||||||The red eye of the bull.
SPICA||||||Follow the curve of the handle past the first bright star, to the second.
POLLUX||||||Two bright stars side by side. The brighter one.
FOMALHAUT||||||Alone in an empty part of the southern sky.
DENEB||||||The tail of the swan.
REGULUS||||||At the foot of a large question mark turned round: the lion.
CASTOR||||||Two bright stars side by side. The less bright one.
POLE STAR OF THE MOON||||||Straight above the north pole of the Moon. Faint. Walk north to see it higher.
PHOBOS|Asaph Hall|1877|26-INCH REFRACTOR, WASHINGTON||Asaph Hall found it on 18 August 1877. He had nearly given up. His wife, Angeline Stickney, had told him to go on.|Look up from Mars. It is in a hurry and goes the wrong way.
DEIMOS|Asaph Hall|1877|26-INCH REFRACTOR, WASHINGTON||Asaph Hall found it on 12 August 1877 with what was then the largest telescope with a lens.|Look up from Mars. It looks like a star, but it is a small rock.
IO|Galileo Galilei|1610|HOME-MADE TELESCOPE||Galileo Galilei saw it in January 1610. On the first night he took it and its neighbour for one.|Look up from Jupiter. Yellow, and it does not look well.
EUROPA|Galileo Galilei|1610|HOME-MADE TELESCOPE||Galileo Galilei saw it in January 1610.|Look up from Jupiter. White and smooth.
GANYMEDE|Galileo Galilei|1610|HOME-MADE TELESCOPE||Galileo Galilei saw it on 7 January 1610.|Look up from Jupiter. The largest of the family.
CALLISTO|Galileo Galilei|1610|HOME-MADE TELESCOPE||Galileo Galilei saw it on 7 January 1610.|Look up from Jupiter. The dark one, farthest out.
TITAN|Christiaan Huygens|1655|HOME-MADE TELESCOPE||Christiaan Huygens found it on 25 March 1655. He and his brother Constantijn built their telescopes themselves.|Look up from Saturn. The orange one.
ENCELADUS|William Herschel|1789|40-FOOT TELESCOPE||William Herschel found it on 28 August 1789 with his giant telescope, 12 metres long.|Look up from Saturn. Small, and white as snow.
MIMAS|William Herschel|1789|40-FOOT TELESCOPE||William Herschel found it on 17 September 1789 with his giant telescope.|Stand on the small white moon of Saturn with the geysers. It has a very large hole.
TETHYS|Giovanni Domenico Cassini|1684|LONG TELESCOPES, PARIS||Giovanni Domenico Cassini found it in Paris on 21 March 1684.|Stand on a small moon of Saturn. The bright one next door.
DIONE|Giovanni Domenico Cassini|1684|LONG TELESCOPES, PARIS||Giovanni Domenico Cassini found it in Paris on the same night as its neighbour, 21 March 1684.|Stand on the small white moon of Saturn with the geysers, and look for the larger neighbours.
RHEA|Giovanni Domenico Cassini|1672|LONG TELESCOPES, PARIS||Giovanni Domenico Cassini found it in Paris on 23 December 1672.|Stand on the moon of Saturn that is black on one side.
ARIEL|William Lassell|1851|24-INCH TELESCOPE, HOME-MADE|a|William Lassell, who had got rich by brewing beer, found it on 24 October 1851. He ground the mirror himself.|Look up from Uranus. The brightest of them.
UMBRIEL|William Lassell|1851|24-INCH TELESCOPE, HOME-MADE|a|William Lassell, a brewer, found it on 24 October 1851, two moons in one night.|Look up from Uranus. The darkest of them.
MIRANDA|Gerard Kuiper|1948|82-INCH TELESCOPE, TEXAS||Gerard Kuiper found it on 16 February 1948 at McDonald Observatory in Texas.|Look up from Uranus. It looks like a jigsaw put together in a hurry.
PUCK|Stephen Synnott|1985|VOYAGER 2||Stephen Synnott found it in pictures of Voyager 2 taken on 30 December 1985.|Stand on the moon of Uranus with the great cliff. Small, dark, a goblin.
TRITON|William Lassell|1846|24-INCH TELESCOPE, HOME-MADE|a|William Lassell, a brewer, found it on 10 October 1846, 17 days after the planet itself.|Look up from Neptune. It goes round the wrong way.
PROTEUS|Stephen Synnott|1989|VOYAGER 2||Stephen Synnott found it in pictures of Voyager 2 in June 1989.|Stand on the great moon of Neptune. A dark lump of rock.
DIDYMOS|Spacewatch|1996|36-INCH TELESCOPE, KITT PEAK||The Spacewatch survey found it on 11 April 1996. Its moon only came out in 2003.|Stand on the small rock that a probe once hit on purpose. Look at what it goes round.
PLUTO|Clyde Tombaugh|1930|13-INCH ASTROGRAPH, FLAGSTAFF||Clyde Tombaugh, a farmer's son of 24 without a degree, found it on 18 February 1930 by comparing photographs.|Stand on its largest moon. It never moves from its place, and it has a heart.
NIX|Max Mutchler;Andrew Steffl|2005|HUBBLE||Max Mutchler and Andrew Steffl found it in pictures that Hubble took in May 2005.|Stand on the largest moon of Pluto. One of two small ones, the nearer.
HYDRA|Max Mutchler;Andrew Steffl|2005|HUBBLE||Found together with its neighbour, in pictures that Hubble took in May 2005.|Stand on the largest moon of Pluto. One of two small ones, the farther.`.split('\n')){const q=l.split('|');E[q[0]]={p:q[1]?q[1].split(';'):[],y:q[2],i:q[3],a:!!q[4],t:q[5],h:q[6]};}
/* the poles: [right ascension, declination], and what stands there. For the museum, which has not been to all these worlds */
const POLE={mercury:[281.01,61.41],venus:[272.76,67.16],mars:[317.68,52.89],jupiter:[268.06,64.5],saturn:[40.59,83.54],uranus:[257.31,-15.18],neptune:[299.36,43.46],vesta:[309.06,42.23],ceres:[291.43,66.76],titan:[40.59,83.54],io:[268.06,64.5],enceladus:[40.66,83.52],europa:[268.08,64.5],triton:[306.1,19.1],phobos:[317.7,52.9],miranda:[257.31,-15.18],mimas:[40.66,83.52],ganymede:[268.2,64.57],callisto:[268.7,64.83],iapetus:[318.16,75.03],deimos:[316.65,53.52],charon:[132.99,-6.16]};
for(const w in SKYW)for(const n of SKYW[w])if(/^POLE /.test(n)&&!E[n])E[n]={p:[],y:'',i:'',a:false,t:'',h:'Look up there, walk as far north as you can, and look straight up.',pole:w};
window.SKYC={E:E,
  /* the line on the card of a find */
  who(n){const e=E[n];if(!e||n==='SUN'||n==='EARTH')return[];if(e.t)return[[e.a?'AMATEUR':'FOUND BY',e.t]];return e.pole||/^POLE/.test(n)?[]:[['FOUND BY','Nobody knows. It is bright enough for everybody, and has been known since antiquity.']];},
  amateurs(){return skyOf(SKYA.filter(n=>E[n]&&E[n].a));},
  /* for the credits: [name, ''] of everybody who found something. What it was stays a secret there */
  people(){return[...new Set(Object.values(E).flatMap(e=>e.p))].sort((a,b)=>a.split(' ').pop().localeCompare(b.split(' ').pop()));},
  /* the world from which something can be seen: its own, or the Moon for what everybody sees */
  from(n){if(n==='NEPTUNE')return'triton';for(const w in SKYW)if(SKYW[w].includes(n))return w;return'moon';}};
/* ---------- the telescope of the museum ----------
   It shows the sky as from the Moon, without land, all the way round, and in it only what has been found. It is the star gazing of the game itself (WK.sky, ZOO, the dashboard) with a list of sights of its own (MT.L); the museum puts the game aside before (aside) and back afterwards (end9) */
/* moons without a globe of their own borrow one that is like them; the lumps are lumps */
const LIKE={RHEA:'mimas',TETHYS:'enceladus',DIONE:'mimas',PUCK:'callisto'},LUMP={PROTEUS:'#7c7a7c',NIX:'#dedad4',HYDRA:'#e8e4de',DIDYMOS:'#a89888'},BALLS={ARIEL:'#d8dce8',UMBRIEL:'#8f8a86'},
  /* said of moons that are seen from a small world whose file may not be here */SAID={TETHYS:'A ball of almost pure ice, 1,060 km wide. One of its craters, Odysseus, is wider than all of Mimas.',DIONE:'It makes one round for every two of Enceladus. That regular tug helps to keep an ocean there from freezing.',MIMAS:'With its one huge crater it looks like the battle station of a famous film.',RHEA:'The second largest moon of Saturn, 1,527 km wide.',PUCK:'162 km wide and dark as coal.',PROTEUS:'420 km wide and lumpy, about as large as a moon can be without turning round. Nobody knew of it until Voyager 2 came.',NIX:'50 km long and tumbling. It is named after the goddess of the night.',HYDRA:'The farthest of the small moons of Pluto. It turns round once in ten hours.',PLUTO:'From its moon Charon it never moves from its place, it only waxes and wanes. Its heart is a plain of frozen nitrogen.',DIDYMOS:'780 metres wide, and it turns once in 2 hours and 16 minutes, so fast that stones roll up to its belly.'};
MT.moon=id=>{const N=id.toUpperCase();if(LUMP[N])boulderM(LUMP[N]);else if(LIKE[N])globe(LIKE[N]);else if(BALLS[N])ball(0,0,0,1,BALLS[N],{k:'orb'});else if(MINI[id]&&MINI[id].draw)MINI[id].draw();else if(GLOBES[id])globe(id);else ball(0,0,0,1,'#c8c8cc',{k:'orb'});};
function dad(n){for(const w in SKYW)if(SKYW[w].includes(n))return MINI[w]?MINI[w].of||'':w;return'';}
function list(){const L=[],P=STARRY.P;for(const n of SKYA){if(!skyHas(n))continue;const s=SIGHTS.find(s=>s.n===n),e=E[n]||{};if(s){L.push({n:n,k:s.k,v:s.v,f:s.f});continue;}
    if(e.pole){const w=e.pole,N=NSKY[w];L.push({n:n,k:'o',v:eqv(...POLE[w]),f:[N&&N.pn?N.pn[1]:'The point about which the sky of '+wName(w)+' turns.']});continue;}
    /* moons stand where their planet stands today. Pluto and what belongs to it, and Didymos, are worked out from their own orbits */
    const d=dad(n);let v=P[d];if(!v){const id=/DIDYMOS/.test(n)?'dimorphos':'charon',T=(STARRY.date-Date.UTC(2000,0,1,12))/8.64e7/36525,a=orbitOf('earth',T);if(MINI[id]&&MINI[id].orb)v=unit(ecl(orbitOf(id,T).map((q,i)=>q-a[i])));}if(!v)continue;
    let f=SAID[n]?[SAID[n]]:null;if(!f)for(const w in NSKY){const m=(NSKY[w].moons||[]).find(m=>m.n===n);if(m)f=m.f;}L.push({n:n,k:'m',mu:1,v:v,f:f||['A moon of '+wName(d||'charon')+'.']});}
  for(const s of L)s.d=toSky(s.v);return L;}
MT.start=(n,aside,end)=>{MT.back=end;melt();hush();aside();const W=WK;Object.assign(FL,{res:{land:true},ph:'moon',t:SHOW+9});OT.res=null;setWorld('moon');walkInit();Object.assign(W,{moved:true,fold:true,hid:false,sky:true,sp:.5,newsT:0});STARRY.m=SKYM;MT.on=true;MT.L=list();MT.want=n||null;MT.t=0;NS.gr=n?0:1;NS.aim=null;LOOK.lk=1;if(window.ZOO)ZOO.reset();DECK.re=1;LOOK.cut=1;};
MT.tick=dt=>{MT.t+=dt;if(MT.want&&MT.t>.5&&scope9()&&SKYP.up){const s=MT.L.find(s=>s.n===MT.want);MT.want=null;if(s){const v=toView(ZOO.dir(s));WK.cam=Math.atan2(-v[0],-v[2])+.5;WK.sp=clamp(Math.asin(clamp(v[1],-1,1))-.14,-1.4,1.4);MT.go=s;MT.gt=.35;}}if(MT.go&&(MT.gt-=dt)<=0){const s=MT.go;MT.go=null;ZOO.go(s);}};
MT.end=()=>{if(!MT.on)return;MT.on=false;MT.want=MT.go=null;closeCard(1);if(window.ZOO)ZOO.reset();WK.sky=false;const b=MT.back;MT.back=null;if(b)b();};
})();
