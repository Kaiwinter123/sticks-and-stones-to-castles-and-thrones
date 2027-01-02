/* ===== HOW A BATTLE IS FOUGHT =====
   Every figure is one soldier. Both sides draw up in companies: blocks of foot in ranks and files, bows in open lines
   behind, horse in a wedge on each wing. When somebody falls, the man behind steps into the place.
   They come from a fresh side each time, and from rank 5 they may split and come from two or three at once. Each
   company is a column in WAR.col, with its own line of march. ph is its plan:
   form (draw up), adv (march in line), stand (halt and trade arrows), clash (the lines meet, and hold), back (fall
   back and draw up again for another go), siege (see 10-breach.js) and loose (every one for himself). */

/* a place on a column's line of march: s paces out from the middle of the town, lat paces to one side */
const colAt=(c,s,lat)=>[c.ox+c.ux*s+c.px*lat,c.oz+c.uz*s+c.pz*lat],colS=(c,x,z)=>(x-c.ox)*c.ux+(z-c.oz)*c.uz,colL=(c,x,z)=>(x-c.ox)*c.px+(z-c.oz)*c.pz;
const colOf=a=>WAR.col[a.c]||WAR.col[0];
/* how far the houses reach on that side: this is the border they come in over */
function column(an){const L=S.b.filter(b=>b.p>0&&!b.ruin),c={an,ox:CX,oz:CZ,ux:Math.cos(an),uz:Math.sin(an),ph:'form',pt:0,met:0,mel:false,sweep:false};if(L.length){c.ox=c.oz=0;for(const b of L){const[x,z]=bCenter(b);c.ox+=x/L.length;c.oz+=z/L.length}}
  c.px=-c.uz;c.pz=c.ux;let e=18;for(const b of L){const[x,z]=bCenter(b);if(Math.abs(colL(c,x,z))<24)e=Math.max(e,colS(c,x,z)+Math.max(...BLD[b.t].s)*CELL/2)}c.e=e+3;c.fx=c.e+30;c.wave=0;return c}
/* how much of the ground a block of soldiers would stand on is clear of houses */
function openAt(c,s){let n=0,o=0;for(let d=-2;d<=9;d+=2.5)for(let l=-12;l<=12;l+=3){const[x,z]=colAt(c,s-d,l),i=ci(x),j=cj(z);n++;if(!inG(i,j)||passable[j*GN+i])o++}return o/n}
/* where the garrison stands on that side: in the field outside, or on the clearest ground behind the walls or among the houses */
function linePoint(c){const k=S.army.post+S.b.length;if(c.lk2===k)return c.lp;c.lk2=k;const p=S.army.post,[a,m,b]=p==='road'?[1,1,1]:p==='walls'?[.5,.65,.9]:[.25,.35,.6];let best=c.e*m,bs=-9;if(p==='road')best=c.e+6;else for(let s=c.e*a;s<=c.e*b;s+=2){const v=openAt(c,s)-Math.abs(s-c.e*m)*.008;if(v>bs){bs=v;best=s}}
  c.open=openAt(c,best)>.7;return c.lp=best}
/* can a company march here? No river, pond or castle hill in the way, and some way in to the middle */
function openSide(c){let bad=0,n=0;for(let s=c.e;s<=c.e+58;s+=3)for(const l of[-20,-10,-5,0,5,10,20]){const[x,z]=colAt(c,s,l),i=ci(x),j=cj(z);n++;if(inG(i,j)){const k=j*GN+i;if(waterCells[k]||hillCells[k])bad+=3}else if(nearWater(x,z)<2)bad+=3;if(Math.hypot(x-CASTLE.x,z-CASTLE.z)<48)bad+=3}
  if(bad>n*.06)return false;c.dry=1;const p=freeSpot(...colAt(c,c.e+8,0)),q=freeSpot(c.ox,c.oz);return!!findPath(clamp(ci(p[0]),0,GN-1),clamp(cj(p[1]),0,GN-1),clamp(ci(q[0]),0,GN-1),clamp(cj(q[1]),0,GN-1))}
const apart=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
/* choose the sides: never the one they used last time if there is another */
function plotAttack(){const r=Math.max(3,S.rank),want=r<5?1:r<7?(Math.random()<.5?2:1):r<8?2:Math.random()<.5?3:2,out=[],st=Math.random()*6.283,dry=[];let all=[];for(let i=0;i<24;i++){const c=column(st+i*6.283/24);if(openSide(c))all.push(c);else if(c.dry)dry.push(c)}if(!all.length)all=dry;
  const pool=all.sort(()=>Math.random()-.5);for(const gap of[1,0])for(const c of pool){if(out.length>=want)break;if(!out.length&&gap&&WAR.lastAn!==undefined&&apart(c.an,WAR.lastAn)<.9)continue;if(out.every(o=>apart(o.an,c.an)>1.2))out.push(c)}
  if(!out.length)out.push(column(0));WAR.lastAn=out[0].an;WAR.col=out}
/* the same sides, measured again in case the town has grown since the warning */
function freshColumns(){WAR.col=WAR.col.map(c=>column(c.an))}
const SIDES=['east','south-east','south','south-west','west','north-west','north','north-east'],sideOf=c=>SIDES[(Math.round(c.an/(Math.PI/4))%8+8)%8];
function sidesText(){const L=[...new Set(WAR.col.map(sideOf))];return'the '+(L.length>1?L.slice(0,-1).join(', the ')+' and the '+L[L.length-1]:L[0])}
/* share a list out between the columns, so each gets some of every kind */
function share(L){const n=WAR.col.length,k={};for(const a of L){const t=a.role||a.t;k[t]=k[t]===undefined?Object.keys(k).length:k[t];a.c=k[t]++%n}return WAR.col.map((c,i)=>L.filter(a=>a.c===i))}

/* who the attackers bring. w is the strength of one of them, a little under what the same soldier is worth to you */
const FT={foot:{n:'men on foot',w:2},spear:{n:'spearmen',w:5,pike:1.4},arms:{n:'men-at-arms',w:12},bow:{n:'archers',w:3,far:1},xbow:{n:'crossbowmen',w:8,far:1},
  rider:{n:'light riders',w:12,horse:1},lancer:{n:'lancers',w:22,horse:1},knight:{n:'knights',w:34,horse:1}};
const FKIT={foot:()=>FOELOOK[WAR.foe.look](),bow:()=>({fl:F.hood|F.bow,c:['#33402a','#26221c']}),xbow:()=>({fl:F.helm|F.bow,c:['#4a3a22','#26221c']}),spear:()=>({fl:F.helm|F.spear|(Math.random()<.4?F.shield:0),c:[pick(['#3a3438','#4a3428']),'#26221c']}),
  arms:()=>({fl:F.helm|F.shield|F.tool,c:['#55585c','#2a2a2c']}),rider:()=>({fl:(Math.random()<.5?F.hood:F.helm)|F.spear,c:[pick(['#33281e','#3a3f3a']),'#26221c']}),lancer:()=>({fl:F.helm|F.shield|F.spear,c:['#2a2a2c','#3a3a3e']}),knight:()=>({fl:F.helm|F.shield|F.spear|F.cloak,c:['#1c1c20','#c8942c']})};
/* a town that keeps winning is taken more seriously: every second victory brings one more of their best riders, up to four */
function foeMix(r=Math.max(3,S.rank)){const f=FOES[r],m={...f.mix},x=Math.min(4,S.stats.raids>>1);if(x)m[f.up]=(m[f.up]||0)+x;return m}
function foeBrings(){const L=Object.keys(foeMix()).filter(k=>k!=='foot').map(k=>FT[k].n);return L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]}
/* the most figures one side can have on the field. More than that wait in reserve and come up as others fall */
const field=()=>[150,210,260][LOOK.q];
/* how many of each kind a given strength comes to */
function roster(str,f=WAR.foe){const m=foeMix(+Object.keys(FOES).find(k=>FOES[k]===f)||undefined);let n=0,w=0;for(const k in m){n+=m[k];w+=m[k]*FT[k].w}const N=Math.max(6,Math.round(str*n/w)),o={};for(const k in m)o[k]=Math.max(1,Math.round(N*m[k]/n));return o}
const heads=o=>{let n=0;for(const k in o)n+=o[k];return n};
function raider(k){const a=warrior('raider',FKIT[k]),d=FT[k];a.role=k;a.far=d.far;a.pike=d.pike;a.off=R1()*3.2;a.st='march';a.sp=d.horse?2.6:1.9+Math.random()*.3;if(d.horse)a.mount=newMount();a.hp=a.mx=d.w*WAR.each;return a}
/* as many as fit draw up at once. The rest follow on, like your own reserves */
function raiders(){const m=roster(WAR.str),n=heads(m),k=Math.min(1,field()/n),out=[];let w=0;for(const t in m)w+=m[t]*FT[t].w;WAR.men=n;WAR.each=WAR.str/w;WAR.more={};
  for(const t in m){const q=Math.max(1,Math.floor(m[t]*k));WAR.more[t]=m[t]-q;for(let i=0;i<q;i++)out.push(raider(t))}
  share(out).forEach((L,i)=>{const c=WAR.col[i];layout(L);for(const a of L){[a.x,a.z]=colAt(c,c.fx+9+a.dep+R1()*2,a.lat);a.ry=Math.atan2(-c.ux,-c.uz)}});return out}
const newMount=()=>({tack:1,x:0,y:0,z:0,ry:0,ph:0,wk:0,act:0,s:1.06,cols:mkCols('#fff','#fff','#fff','#fff')});

/* give everyone a place: dep is how far behind the front, lat how far along it, file who stands behind whom */
const WORTH=a=>a.t?TROOPS[a.t].str:FT[a.role].w;
function layout(L){const by=(f)=>{const g={};for(const a of L)if(f(a))(g[a.t||a.role]=g[a.t||a.role]||[]).push(a);return Object.values(g).sort((a,b)=>WORTH(b[0])-WORTH(a[0]))},foot=by(a=>!a.mount&&!a.far),bow=by(a=>a.far&&!a.mount).flat(),horse=by(a=>a.mount).flat();
  const n=foot.reduce((s,g)=>s+g.length,0),R=Math.max(n>80?5:n>36?4:n>12?3:n>4?2:1,Math.ceil(n/27)),GX=1.55,GZ=1.8,put=(a,lat,dep,f)=>{a.lat=lat+R1()*.14;a.dep=dep+R1()*.14;a.file=f};
  /* the best company holds the middle, the next ones stand to its left and right */
  const row=[];foot.forEach((g,i)=>i%2?row.push(g):row.unshift(g));const F=row.map(g=>Math.ceil(g.length/R)),wide=F.reduce((s,f)=>s+f*GX,0)+Math.max(0,row.length-1)*1.6;let x=-wide/2;
  row.forEach((g,i)=>{g.forEach((a,k)=>{const r=k/F[i]|0,f=k%F[i],last=Math.min(F[i],g.length-r*F[i]),c=r&&last<F[i]?Math.floor((F[i]-last)/2)+f:f;put(a,x+(c+.5)*GX,r*GZ,i+':'+c)});x+=F[i]*GX+1.6});
  const br=bow.length>45?4:bow.length>14?3:bow.length>5?2:1,per=Math.ceil(bow.length/br)||1,bz=Math.max(1.75,Math.min(2.6,wide/per)),d0=n?R*GZ+2:0;bow.forEach((a,i)=>{const r=i/per|0,m=Math.min(per,bow.length-r*per);put(a,(i%per-(m-1)/2+(r%2)*.5)*bz,d0+r*2,'b'+i%per)});
  const half=Math.max(wide/2,bow.length?per*bz/2:0,3),W=Math.ceil(horse.length/2),deep=Math.ceil((Math.sqrt(8*W+1)-1)/2);horse.forEach((a,i)=>{const k=i>>1,r=Math.floor((Math.sqrt(8*k+1)-1)/2),q=k-r*(r+1)/2;put(a,(i%2?1:-1)*(half+3+deep*1.35+(q-r/2)*2.7),r*3-1,'h'+i)})}
/* somebody is down: whoever stands behind steps up, and so on to the back */
function closeUp(d){if(!d.file)return;const L=(d.kind==='raider'?WAR.foes:WAR.line).filter(a=>a!==d&&!a.dead&&a.c===d.c&&a.file===d.file&&a.dep>d.dep).sort((a,b)=>a.dep-b.dep);let p={lat:d.lat,dep:d.dep,sl:d.sl};for(const a of L){const o={lat:a.lat,dep:a.dep,sl:a.sl};Object.assign(a,p);a.set=false;p=o}d.file=''}
/* the nearest spot to stand that is not inside a house */
function freeSpot(x,z,used,fits=k=>passable[k]){const i=ci(x),j=cj(z),full=k=>used?(used[k]||0)*1.3:0,take=(k,p)=>{if(used)used[k]=(used[k]||0)+1;return p};if(!inG(i,j)||fits(j*GN+i)&&full(j*GN+i)<8)return take(j*GN+i,[x,z]);let b=null,bd=1e9;for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){const p=i+u,q=j+v;if(!inG(p,q)||!fits(q*GN+p))continue;const d=u*u+v*v+full(q*GN+p);if(d<bd){bd=d;b=[p,q]}}return b?take(b[1]*GN+b[0],[cellX(b[0])+R1()*2.2,cellZ(b[1])+R1()*2.2]):[x,z]}
/* the garrison falls in as soon as the alarm goes, not when the first arrow lands */
function formUp(){const L=agents.filter(a=>a.kind==='soldier'&&!a.dead&&!a.gone),key=L.length+S.army.post+S.b.length+WAR.col.map(c=>c.an).join();if(WAR.key===key&&L.every(a=>a.sl))return;WAR.key=key;const used={};share(L).forEach((L,i)=>fallIn(WAR.col[i],L,used))}
function fallIn(c,L,used={}){const R=region(0);let s=linePoint(c);layout(L);const h=L.length?R[cellK(L[0].x,L[0].z)]:0;/* fall in where they can get to */if(h)for(let k=0;k<12&&s>6&&R[cellK(...freeSpot(...colAt(c,s,0)))]!==h;k++)s-=3;for(const a of L){const h=R[cellK(a.x,a.z)];a.set=false;a.sl=freeSpot(...colAt(c,s-a.dep,a.lat),used,k=>passable[k]&&(!h||R[k]===h))}}
/* walk to a place and stay there without fidgeting */
function hold(a,x,z,sp,face,dt){const d=Math.hypot(x-a.x,z-a.z);if(d>(a.set?.6:.25)){a.set=false;seek(a,x,z,sp,dt);return false}a.set=true;a.path=null;a.wk*=.8;a.act=0;a.ry=turn(a.ry,face,dt*4);return true}

/* on foot you fight who you can get to. While the walls hold, nobody runs the long way round unless you order a charge */
const canGet=(a,o)=>colOf(a).ph==='siege'&&!(a.kind==='soldier'&&WAR.charge>0)?clearLine(a,o.x,o.z,foePass):canReach(a,o.x,o.z);
/* choose someone to fight: close, not already mobbed, and for riders the archers rather than the spears */
function aim(a,L,R,dt,at,leash){a.tt=(a.tt||0)-dt;let t=a.tg;if(t&&(t.dead||t.gone||t.st==='run'))t=a.tg=null;R=Math.max(R,3.4);
  if(a.tt<=0){a.tt=.35+Math.random()*.3;let bs=1e9,b=null;for(const o of L){if(o.dead||o.gone)continue;const d=Math.hypot(o.x-a.x,o.z-a.z);if(d>R||at&&!a.far&&d>2.6&&Math.hypot(o.x-at[0],o.z-at[1])>leash||!a.far&&!canGet(a,o))continue;let s=d+((o.on||0)-(o===t?1:0))*(a.far?.8:3);if(o===t)s-=2;if(o===WAR.focus)s-=6;if(a.mount)s+=(o.far?-9:0)+(o.pike?8:0);if(s<bs){bs=s;b=o}}a.tg=b;return b}
  return t&&Math.hypot(t.x-a.x,t.z-a.z)<R*1.2?t:null}
const BOW=26;
/* riders go wide before they turn in, so a charge lands on the side of a line and not on its points */
function engage(a,T,sp,k,dt){const d=Math.hypot(T.x-a.x,T.z-a.z),reach=a.far?BOW:a.mount||T.mount?2.75:1.8;if(d<reach&&(a.far||clearLine(a,T.x,T.z))){a.swept=true;strike(a,T,dt,k);return}
  if(a.mount){a.run=(a.run||0)+dt;if(!a.swept&&d>9){a.sw=(a.sw||0)+dt;const c=colOf(a),[x,z]=colAt(c,lerp(colS(c,a.x,a.z),colS(c,T.x,T.z),.6),(a.lat<0?-1:1)*(Math.abs(a.lat||0)+7));if(a.sw>4.5||Math.hypot(x-a.x,z-a.z)<4)a.swept=true;else{seek(a,x,z,sp,dt);return}}}
  seek(a,T.x,T.z,sp,dt)}
/* nobody stands inside anybody else */
function spread(dt){const L=agents.filter(a=>(a.kind==='soldier'||a.kind==='raider')&&!a.dead&&!a.gone&&!a.hidden),k=Math.min(.5,dt*7),ok=(a,x,z)=>{const i=ci(x),j=cj(z);return!inG(i,j)||ground(a)[j*GN+i]},go=(a,x,z)=>{if(!ok(a,a.x,a.z)){if(!hit(a,x,z)||hit(a,a.x,a.z)){a.x=x;a.z=z}}else if(ok(a,x,z)){a.x=x;a.z=z}else if(ok(a,x,a.z))a.x=x;else if(ok(a,a.x,z))a.z=z};
  for(let i=0;i<L.length;i++){const a=L[i],ra=a.mount?1.2:.72;for(let j=i+1;j<L.length;j++){const b=L[j],r=ra+(b.mount?1.2:.72);let dx=b.x-a.x,dz=b.z-a.z;if(dx>r||dx<-r||dz>r||dz<-r)continue;let d=Math.hypot(dx,dz);if(d>=r)continue;if(d<.02){dx=R1();dz=R1();d=Math.hypot(dx,dz)||1}
    const p=(r-d)*k/d,w=a.mount&&!b.mount?.25:b.mount&&!a.mount?.75:.5;go(a,a.x-dx*p*w,a.z-dz*p*w);go(b,b.x+dx*p*(1-w),b.z+dz*p*(1-w))}}}

/* the attackers' captain. In open ground the two lines meet, hold, break off and come again. Among houses it is every one for himself */
const bouts=()=>WAR.host?4:S.rank<4?2:3,power=L=>L.reduce((s,a)=>s+a.hp,0);
function battleTick(dt){for(const a of WAR.foes)a.on=0;for(const a of WAR.line)a.on=0;for(const L of[WAR.foes,WAR.line])for(const a of L)if(a.tg&&!a.tg.dead)a.tg.on=(a.tg.on||0)+1;
  WAR.goals=new Map();for(const a of WAR.foes)if(a.goal)WAR.goals.set(a.goal,(WAR.goals.get(a.goal)||0)+1);
  WAR.col.forEach((c,i)=>{const mine=WAR.foes.filter(a=>a.c===i),ours=WAR.line.filter(a=>a.c===i),front=linePoint(c);c.n=mine.length;c.pt+=dt;if(!c.n)return;if(c.ph!=='form'&&c.ph!=='stand')dust(c,mine.concat(ours),dt);if(c.ram)ramTick(c,mine,dt);const go=(ph)=>{c.ph=ph;c.pt=0},at=()=>flyTo(...colAt(c,front+4,0),48);
    if(c.ph==='form'){const n=mine.filter(a=>c.ram&&c.ram.crew.includes(a)||Math.abs(colS(c,a.x,a.z)-c.fx-a.dep)<2).length;if(c.pt>15||c.pt>6&&n>=mine.length*.85){go('adv');AUD.horn(1);AUD.roar(.7)}}
    else if(c.ph==='adv'){c.fx-=(c.rush?3.5:2.1)*dt;if(c.mel)c.met+=dt;const fight=c.open&&!c.br&&ours.length;
      if(!c.rush&&fight&&c.fx-front<21){if(mine.concat(ours).some(a=>a.far)){go('stand');return}c.rush=true}
      if(!c.sweep&&c.fx-front<(fight?9:26)&&ours.length){c.sweep=true;const h=mine.filter(a=>a.mount);if(h.length){AUD.neigh(1);toast(`Their horse is coming round the ${sideOf(c)} flank!`,'fire',()=>flyTo(h[0].x,h[0].z,38))}}
      if(c.br){if(c.met>2.5||c.fx<Math.max(front+3,c.e+7))beginSiege(c)}
      else if(fight){if(c.fx<front+1.9){c.fx=front+1.9;c.s0=power(mine)*(WAR.push||1);go('clash');AUD.roar(1);AUD.clash(near(),1)}}
      else if(c.met>2.5||c.fx<front+3||c.fx<c.e*.8)go('loose')}
    else if(c.ph==='stand'){if(c.pt>(c.wave?5:10)||!ours.length){go('adv');c.rush=true;AUD.horn(1);AUD.roar(1);toast(c.wave?'Here they come again!':'They are charging!','fire',at)}}
    else if(c.ph==='clash'){const f=power(mine)*(WAR.push||1),o=power(ours)*(WAR.press||1);/* the stronger side gains ground */c.fx-=clamp(Math.log(f/Math.max(1,o)),-.6,.6)*.25*dt;c.cheer=(c.cheer||0)-dt;if(c.cheer<0){c.cheer=5+Math.random()*4;AUD.roar(near()*.7)}
      if(!ours.length)go('loose');else if(c.wave<bouts()-1?f<c.s0*.72||c.pt>34:c.pt>30){if(c.wave<bouts()-1){c.wave++;c.fx=front+20;c.rush=c.sweep=false;layout(mine);fallIn(c,ours);go('back');AUD.horn(0);toast('They are falling back to re-form. Your lines are closing up.','ren',at)}else go('loose')}}
    else if(c.ph==='back'){if(c.pt>17||c.pt>6&&mine.filter(a=>Math.abs(colS(c,a.x,a.z)-c.fx-a.dep)<2).length>mine.length*.85)go('stand')}
    else if(c.ph==='siege')siegeTick(c,mine,dt);
    else{c.lk=(c.lk||0)-dt;if(c.lk<=0){c.lk=2;/* nothing left that they can get to: look for the next thing to break */const a=mine.find(a=>!a.tg)||mine[0],P=prey();if(P.length&&!P.some(b=>{const d=doorOf(b);return d&&canReach(a,d.x,d.z)})){c.br=planBreach(c,[a.x,a.z]);if(c.br)beginSiege(c)}}}});
  reserves(dt);
  /* a side that has been cleared sends its soldiers to help where the fight is */
  const live=WAR.col.map((c,i)=>i).filter(i=>WAR.col[i].n);if(live.length)for(const a of WAR.line)if(!WAR.col[a.c]||!WAR.col[a.c].n){a.c=live[Math.random()*live.length|0];a.file='';const c=WAR.col[a.c];a.sl=freeSpot(...colAt(c,Math.min(linePoint(c),Math.max(4,c.fx-6))-(a.dep||0),a.lat||0))}
  torches(dt)}
/* soldiers who did not fit on the field come up from the yards as places fall empty */
function reserves(dt){const r=WAR.res;if(!r)return;WAR.resT=(WAR.resT||0)-dt;if(WAR.resT>0)return;WAR.resT=.5;
  let q=Math.min(4,field()-WAR.foes.length);const open=WAR.col.map((c,i)=>i).filter(i=>WAR.col[i].n);for(const t in WAR.more)while(WAR.more[t]>0&&q-->0){WAR.more[t]--;const a=raider(t),c=WAR.col[a.c=open.length?pick(open):0];a.lat=R1()*12;a.dep=12+Math.random()*5;a.file='';[a.x,a.z]=colAt(c,Math.max(c.fx,c.e)+30,a.lat);agents.push(a)}
  let room=Math.min(4,field()-WAR.line.length);for(const t in r)while(r[t]>0&&room-->0){r[t]--;const a=troopAgent(t),[x,z]=musterPoint(t);a.x=x;a.z=z;enlist(a);const L=WAR.col.map((c,i)=>i).filter(i=>WAR.col[i].n);a.c=L.length?pick(L):0;const c=WAR.col[a.c];a.lat=R1()*12;a.dep=12+Math.random()*5;a.file='';a.sl=freeSpot(...colAt(c,linePoint(c)-a.dep,a.lat));agents.push(a)}}
function enlist(a){a.men=1;a.hp=a.mx=troopStr(a.t)*armyMul();a.path=null;a.drill=false;a.st='line';a.tg=null;a.swept=false;a.sw=0;a.cheer=0;a.dst=a.mate=null;a.look=undefined}
/* each company carries a standard: whoever stands nearest the middle of the front rank has it, and it passes on when they fall */
let stdMesh=null;const STD=12;
function initStandards(){const pole=[],g=new THREE.BufferGeometry(),P=[],C=[],I=[],box=(x0,x1,y0,y1,z,c)=>{const b=P.length/3;for(const[x,y]of[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]){P.push(x,y,z);C.push(...c)}I.push(b,b+1,b+2,b,b+2,b+3)};
  const wood=[.16,.09,.04],cloth=[1,1,1];for(const[a,b]of[[-.035,.035]]){box(a,b,0,4.3,0,wood);const q=P.length/3;for(const y of[0,4.3])for(const z of[-.035,.035]){P.push(0,y,z);C.push(...wood)}I.push(q,q+1,q+3,q,q+3,q+2)}
  for(let i=0;i<5;i++){const a=i/5,b=(i+1)/5,w=u=>.16*Math.sin(u*5)*u,q=P.length/3,tail=u=>u>.99?.35:0;P.push(.04+a*1.7,2.9,w(a),.04+b*1.7,2.9+tail(b),w(b),.04+b*1.7,4.2-tail(b),w(b),.04+a*1.7,4.2,w(a));for(let k=0;k<4;k++)C.push(...cloth);I.push(q,q+1,q+2,q,q+2,q+3)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  stdMesh=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9}),STD);stdMesh.count=0;stdMesh.castShadow=true;stdMesh.frustumCulled=false;stdMesh.setColorAt(0,clr('#fff'));scene.add(stdMesh)}
function drawStandards(){let n=0;if(WAR.st==='fight'||WAR.st==='warn'){const ours=WAR.st==='fight'?WAR.line:agents.filter(a=>a.kind==='soldier'&&!a.dead&&!a.gone&&a.sl);
    WAR.col.forEach((c,i)=>{for(const[L,h]of[[ours,'#b3141a'],[WAR.st==='fight'?WAR.foes:[],WAR.foe.look==='host'?'#c8942c':WAR.foe.look==='merc'?'#3a4a2c':'#2a2622']]){const k=h==='#b3141a'?'sa':'sb';let b=c[k];if(!b||b.dead||b.gone||b.st==='run'||b.c!==i){b=null;let bs=1e9;for(const a of L){if(a.c!==i||a.mount||a.dead)continue;const s=(a.dep||0)*2+Math.abs(a.lat||0);if(s<bs){bs=s;b=a}}c[k]=b}
      if(!b||n>=STD)continue;_bm.makeRotationY(Math.sin(U.time.value*1.3+i)*.25+(camera.position.x>b.x?.2:-.2)).setPosition(b.x+.3,b.y,b.z-.2);stdMesh.setMatrixAt(n,_bm);stdMesh.setColorAt(n++,col(h))}})}
  stdMesh.count=n;if(n){stdMesh.instanceMatrix.needsUpdate=true;stdMesh.instanceColor.needsUpdate=true}}
/* boots and hooves raise dust where the lines are at each other */
function dust(c,mine,dt){if(!LOOK.fx||!mine.length)return;for(let k=Math.min(3,mine.length/20+1)*dt*14;k>Math.random();k--){const a=pick(mine);if(a.wk>.3||a.act===2)emit(0,a.x+R1(),a.y+.25,a.z+R1(),R1()*.8,.35,R1()*.8,1.6+Math.random(),.45,1.1,.5,.43,.33)}}
const ranked=ph=>ph!=='loose'&&ph!=='siege';
/* how far somebody may step out of the line to get at an enemy. It grows, so the ends of a longer line wrap round a shorter one */
const leash=c=>c.ph==='clash'?4+c.pt*.3:c.ph==='back'?2.5:4.5;
function soldierStep(a,dt){if(a.cheer>0){a.cheer-=dt;a.act=5;a.wk*=.8;return}
  const c=colOf(a),out=c?Math.atan2(c.ux,c.uz):0;if(WAR.st==='warn'&&a.sl){hold(a,a.sl[0],a.sl[1],a.mount?4.5:3.2,out,dt);return}
  if(a.st!=='line'||WAR.st!=='fight'){a.st=a.st==='line'?'idle':a.st;peaceStep(a,dt);return}
  const held=c.open&&ranked(c.ph),boost=WAR.charge>0,town=S.army.post==='town'?1.3:1;let R,at=null;
  if(held){R=a.far?BOW:a.mount?c.ph==='clash'&&c.pt>2?60:c.ph==='back'?3:5:c.ph==='clash'?16:c.ph==='back'?2.2:6;if(!a.mount&&!boost)at=a.sl;if(boost)R=a.far?BOW:45}
  else{const loose=!ranked(c.ph);R=(a.far?loose?38:BOW:a.mount?loose?70:c.ph==='form'?0:30:loose?34:9)*(boost?2:town)}
  const T=aim(a,WAR.foes,R,dt,at,leash(c));
  if(T){engage(a,T,(a.mount?4.8:2.7)*(boost?1.5:1),boost&&!a.far?a.mount?2.6:2:1,dt);return}
  if(a.sl)hold(a,a.sl[0],a.sl[1],a.mount?4:2.9,out,dt)}
function raiderStep(a,dt){if(a.st==='run'){if(along(a,a.mount?5:3.4,dt))a.gone=1;return}
  const c=colOf(a),ph=c.ph,busy=c.ram&&c.ram.crew.includes(a)||ph==='siege'&&a===c.sap,rk=ranked(ph),at=rk&&!a.mount?colAt(c,c.fx+a.dep,a.lat):null,
    T=ph==='back'&&c.pt<8?a.tg=null:aim(a,WAR.line,busy?3.4:ph==='form'?a.far?14:6:a.far?BOW:a.mount?ph==='back'||ph==='stand'?4:c.sweep?55:7:ph==='clash'?16:rk?6:14,dt,at,leash(c));
  if(T&&!(a.far&&(ph==='adv'||ph==='back')&&Math.hypot(at[0]-a.x,at[1]-a.z)>2)){engage(a,T,a.sp*(a.mount?1.8:1.3),1,dt);return}
  if((ph==='siege'||busy)&&siegeStep(a,c,dt))return;
  if(ph!=='loose'){const[x,z]=colAt(c,c.fx+a.dep,a.lat),d=Math.hypot(x-a.x,z-a.z);if(d>.3)seek(a,x,z,Math.min(c.rush||ph==='back'?a.mount?6.5:4.2:a.sp*1.7,1+d*1.4),dt);else{a.wk*=.8;a.act=0;a.ry=turn(a.ry,Math.atan2(-c.ux,-c.uz),dt*4)}return}
  let b=a.goal&&byId(a.goal);if(!b||!okB(b)||b.sacked){a.goal=0;a.pk=(a.pk||0)-dt;if(a.pk<=0&&(colS(c,a.x,a.z)<c.e+14||S.rank<5)){a.pk=.5;b=pickTarget(a);if(b)a.goal=b.id}else b=null}
  if(!b){const s=colS(c,a.x,a.z);seek(a,...colAt(c,s>24?s-12:0,a.lat*.6),a.sp,dt);if(s<0)a.st='run',runOff(a);return}
  const d=a.door&&a.door.id===b.id?a.door:(a.door={...(doorOf(b)||{x:bCenter(b)[0],z:bCenter(b)[1]}),id:b.id});if(Math.hypot(d.x-a.x,d.z-a.z)>3.2){seek(a,d.x+a.off*.8,d.z,a.sp*1.15,dt);return}
  a.wk*=.8;a.act=2;const[x,z]=bCenter(b);a.ry=turn(a.ry,Math.atan2(x-a.x,z-a.z),dt*6);b.siege=(b.siege||0)+dt*a.hp/WAR.max*(WAR.line.length?.9:3);if(b.siege>5)sack(b)}

/* from door to door, out again with a full sack, and on to the next */
function lootStep(a,dt){if(a.rest>0){a.rest-=dt;a.wk*=.8;a.act=5;return}let b=a.goal&&byId(a.goal);if(!b||b.ruin){const L=S.b.filter(b=>okB(b)&&!BLD[b.t].line&&!['decor','def'].includes(BLD[b.t].cat)&&doorOf(b)&&canReach(a,doorOf(b).x,doorOf(b).z)).map(b=>{const[x,z]=bCenter(b);return[Math.hypot(x-a.x,z-a.z)+Math.random()*26,b]}).sort((p,q)=>p[0]-q[0]);b=L.length&&L[0][1];if(!b){a.rest=3;return}a.goal=b.id;a.lt=1.6+Math.random()*1.6;a.door=doorOf(b)}
  const d=a.door;if(Math.hypot(d.x-a.x,d.z-a.z)>1.8){seek(a,d.x+a.off*.4,d.z,a.mount?4:3,dt);return}
  const[x,z]=bCenter(b);a.wk*=.8;a.act=2;a.ry=turn(a.ry,Math.atan2(x-a.x,z-a.z),dt*6);a.lt-=dt;if(a.lt<=0){a.fl|=F.sack;a.goal=0;a.act=0;if(camDist<90)AUD.clash(near());for(let i=0;i<6;i++)emit(0,d.x,groundY(d.x,d.z)+1,d.z,R1()*2,1.2,R1()*2,.8,.3,.6,.5,.38,.24)}}
/* away the way they came */
function runOff(a){const c=colOf(a);if(!c){outOfTown(a,1);return}const[x,z]=freeSpot(...colAt(c,c.e+6,(a.lat||0)*.5));if(colS(c,a.x,a.z)>c.e+4||!goTo(a,clamp(ci(x),0,GN-1),clamp(cj(z),0,GN-1)))a.path=[];a.path.push(colAt(c,c.e+46,(a.lat||0)*.8));a.pi=0}

/* after dark a few on each side carry fire, or nobody would see a thing */
function torches(dt){WAR.tl.length=0;if(TOD.night<.35)return;for(const L of[WAR.foes,WAR.line])for(let i=1,n=Math.max(4,Math.ceil(L.length/12));i<L.length;i+=n){const a=L[i],t=a.torch||(a.torch=[0,0,0]);t.live=1;t[0]=a.x+Math.cos(a.ry)*.45;t[1]=a.y+2.15*a.s;t[2]=a.z-Math.sin(a.ry)*.45;WAR.tl.push(t);
    if(LOOK.fx&&Math.random()<dt*16){const v=a.wk>.4||a.mount&&a.mount.wk>.4?a.sp:0;emit(1,t[0],t[1],t[2],Math.sin(a.ry)*v+R1()*.15,.5,Math.cos(a.ry)*v+R1()*.15,.22+Math.random()*.16,.3,-.4)}}
  for(const o of lamps)if(o.src&&o.src.live)o.position.set(...o.src)}
