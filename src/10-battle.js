/* ===== HOW A BATTLE IS FOUGHT =====
   Both sides draw up in ranks: long weapons in front, bows behind, horse on the wings. The attackers form up outside
   the town, advance together, and send their horse round the flanks. Nobody piles on: each figure picks a target that
   is not already busy, and everyone keeps an arm's length from everyone else.
   They come from a fresh side each time, and from rank 5 they may split and come from two or three at once. Each
   company is a column in WAR.col, with its own line of march. ph is its plan: form, adv (advance in line), then
   loose (every one for himself). */

/* a place on a column's line of march: s paces out from the middle of the town, lat paces to one side */
const colAt=(c,s,lat)=>[c.ox+c.ux*s+c.px*lat,c.oz+c.uz*s+c.pz*lat],colS=(c,x,z)=>(x-c.ox)*c.ux+(z-c.oz)*c.uz,colL=(c,x,z)=>(x-c.ox)*c.px+(z-c.oz)*c.pz;
const colOf=a=>WAR.col[a.c]||WAR.col[0];
/* how far the houses reach on that side: this is the border they come in over */
function column(an){const L=S.b.filter(b=>b.p>0&&!b.ruin),c={an,ox:CX,oz:CZ,ux:Math.cos(an),uz:Math.sin(an),ph:'form',pt:0,met:0,mel:false,sweep:false};if(L.length){c.ox=c.oz=0;for(const b of L){const[x,z]=bCenter(b);c.ox+=x/L.length;c.oz+=z/L.length}}
  c.px=-c.uz;c.pz=c.ux;let e=18;for(const b of L){const[x,z]=bCenter(b);if(Math.abs(colL(c,x,z))<24)e=Math.max(e,colS(c,x,z)+Math.max(...BLD[b.t].s)*CELL/2)}c.e=e+3;c.fx=c.e+20;return c}
/* can a company march here? No river, pond or castle hill in the way, and some way in to the middle */
function openSide(c){let bad=0,n=0;for(let s=c.e;s<=c.e+46;s+=3)for(const l of[-10,-5,0,5,10]){const[x,z]=colAt(c,s,l),i=ci(x),j=cj(z);n++;if(inG(i,j)){const k=j*GN+i;if(waterCells[k]||hillCells[k])bad+=3}else if(nearWater(x,z)<2)bad+=3;if(Math.hypot(x-CASTLE.x,z-CASTLE.z)<48)bad+=3}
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

/* who the attackers bring. w is a figure's share of the total strength, compared with a man on foot */
const FT={foot:{n:'men on foot',w:1},spear:{n:'spearmen',w:1.1,pike:1.4},arms:{n:'men-at-arms',w:1.6},bow:{n:'archers',w:.75,far:1},xbow:{n:'crossbowmen',w:1.1,far:1},
  rider:{n:'light riders',w:1.8,horse:1},lancer:{n:'lancers',w:2.5,horse:1},knight:{n:'knights',w:3.5,horse:1}};
const FKIT={foot:()=>FOELOOK[WAR.foe.look](),bow:()=>({fl:F.hood|F.bow,c:['#33402a','#26221c']}),xbow:()=>({fl:F.helm|F.bow,c:['#4a3a22','#26221c']}),spear:()=>({fl:F.helm|F.spear|(Math.random()<.4?F.shield:0),c:[pick(['#3a3438','#4a3428']),'#26221c']}),
  arms:()=>({fl:F.helm|F.shield|F.tool,c:['#55585c','#2a2a2c']}),rider:()=>({fl:(Math.random()<.5?F.hood:F.helm)|F.spear,c:[pick(['#33281e','#3a3f3a']),'#26221c']}),lancer:()=>({fl:F.helm|F.shield|F.spear,c:['#2a2a2c','#3a3a3e']}),knight:()=>({fl:F.helm|F.shield|F.spear|F.cloak,c:['#1c1c20','#c8942c']})};
/* a town that keeps winning is taken more seriously: every second victory brings one more of their best riders, up to four */
function foeMix(r=Math.max(3,S.rank)){const f=FOES[r],m={...f.mix},x=Math.min(4,S.stats.raids>>1);if(x)m[f.up]=(m[f.up]||0)+x;return m}
function foeBrings(){const L=Object.keys(foeMix()).filter(k=>k!=='foot').map(k=>FT[k].n);return L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]}
function raiders(){const m=foeMix(FOES[S.rank]===WAR.foe?S.rank:+Object.keys(FOES).find(k=>FOES[k]===WAR.foe)),q=[.75,.9,1][LOOK.q],out=[];let w=0;
  for(const k in m)for(let i=0,n=Math.max(1,Math.round(m[k]*q));i<n;i++){const a=warrior('raider',FKIT[k]),d=FT[k];a.role=k;a.far=d.far;a.pike=d.pike;a.off=R1()*3.2;a.st='march';a.sp=d.horse?2.6:1.9+Math.random()*.3;if(d.horse)a.mount=newMount();out.push(a);w+=d.w}
  for(const a of out)a.hp=a.mx=WAR.str*FT[a.role].w/w;share(out).forEach((L,i)=>{const c=WAR.col[i];layout(L);for(const a of L){[a.x,a.z]=colAt(c,c.fx+15+a.dep+R1()*3,a.lat*.8);a.ry=Math.atan2(-c.ux,-c.uz)}});return out}
const newMount=()=>({tack:1,x:0,y:0,z:0,ry:0,ph:0,wk:0,act:0,s:1.06,cols:mkCols('#fff','#fff','#fff','#fff')});

/* give everyone a place: dep is how far behind the front, lat how far along it */
function layout(L){const foot=L.filter(a=>!a.mount&&!a.far).sort((a,b)=>(b.pike||0)-(a.pike||0)),bow=L.filter(a=>a.far&&!a.mount),horse=L.filter(a=>a.mount).sort((a,b)=>b.mx-a.mx);let half=3;
  const put=(L,per,gz,gx,d0)=>L.forEach((a,i)=>{const r=i/per|0,n=Math.min(per,L.length-r*per);a.lat=(i%per-(n-1)/2+(r%2)*.5)*gz;a.dep=d0+r*gx;half=Math.max(half,Math.abs(a.lat))});
  const n=foot.length,rows=n>26?3:n>9?2:1,per=Math.ceil(n/rows)||1;put(foot,per,n<10?2.9:2.1,2.6,0);put(bow,Math.max(5,Math.min(12,Math.ceil(bow.length/(bow.length>12?2:1)))),2.7,2.6,n?rows*2.6+3:0);
  horse.forEach((a,i)=>{const k=i>>1;a.lat=(i%2?1:-1)*(half+5+(k%3)*3);a.dep=1+(k/3|0)*4});
  for(const a of L){if(a.jx===undefined){a.jx=R1();a.jz=R1()}a.dep+=a.jx*.8;a.lat+=a.jz*.8}}
/* the nearest spot to stand that is not inside a house */
function freeSpot(x,z,used,fits=k=>passable[k]){const i=ci(x),j=cj(z),full=k=>used?(used[k]||0)*4:0,take=(k,p)=>{if(used)used[k]=(used[k]||0)+1;return p};if(!inG(i,j)||fits(j*GN+i)&&full(j*GN+i)<8)return take(j*GN+i,[x,z]);let b=null,bd=1e9;for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){const p=i+u,q=j+v;if(!inG(p,q)||!fits(q*GN+p))continue;const d=u*u+v*v+full(q*GN+p);if(d<bd){bd=d;b=[p,q]}}return b?take(b[1]*GN+b[0],[cellX(b[0])+R1()*2.2,cellZ(b[1])+R1()*2.2]):[x,z]}
/* the garrison falls in as soon as the alarm goes, not when the first arrow lands */
function formUp(){const L=agents.filter(a=>a.kind==='soldier'&&!a.dead&&!a.gone),key=L.length+S.army.post+S.b.length+WAR.col.map(c=>c.an).join();if(WAR.key===key&&L.every(a=>a.sl))return;WAR.key=key;const used={};share(L).forEach((L,i)=>{const c=WAR.col[i],R=region(0);let s=linePoint(c);layout(L);const h=L.length?R[cellK(L[0].x,L[0].z)]:0;/* fall in where they can get to */if(h)for(let k=0;k<12&&s>6&&R[cellK(...freeSpot(...colAt(c,s,0)))]!==h;k++)s-=3;for(const a of L){const h=R[cellK(a.x,a.z)];a.sl=freeSpot(...colAt(c,s-a.dep,a.lat),used,k=>passable[k]&&(!h||R[k]===h))}})}
/* walk to a place and stay there without fidgeting */
function hold(a,x,z,sp,face,dt){const d=Math.hypot(x-a.x,z-a.z);if(d>(a.set?2.8:.7)){a.set=false;seek(a,x,z,sp,dt);return false}a.set=true;a.path=null;a.wk*=.8;a.act=0;a.ry=turn(a.ry,face,dt*4);return true}

/* on foot you fight who you can get to. While the walls hold, nobody runs the long way round unless you order a charge */
const canGet=(a,o)=>colOf(a).ph==='siege'&&!(a.kind==='soldier'&&WAR.charge>0)?clearLine(a,o.x,o.z,foePass):canReach(a,o.x,o.z);
/* choose someone to fight: close, not already mobbed, and for riders the archers rather than the spears */
function aim(a,L,R,dt){a.tt=(a.tt||0)-dt;let t=a.tg;if(t&&(t.dead||t.gone||t.st==='run'))t=a.tg=null;R=Math.max(R,3.4);
  if(a.tt<=0){a.tt=.35+Math.random()*.3;let bs=1e9,b=null;for(const o of L){if(o.dead||o.gone)continue;const d=Math.hypot(o.x-a.x,o.z-a.z);if(d>R||!a.far&&!canGet(a,o))continue;let s=d+((o.on||0)-(o===t?1:0))*(a.far?.8:3);if(o===t)s-=2;if(o===WAR.focus)s-=6;if(a.mount)s+=(o.far?-9:0)+(o.pike?8:0);if(s<bs){bs=s;b=o}}a.tg=b;return b}
  return t&&Math.hypot(t.x-a.x,t.z-a.z)<R*1.2?t:null}
/* riders go wide before they turn in, so a charge lands on the side of a line and not on its points */
function engage(a,T,sp,k,dt){const d=Math.hypot(T.x-a.x,T.z-a.z),reach=a.far?18:a.mount||T.mount?2.75:1.8;if(d<reach&&(a.far||clearLine(a,T.x,T.z))){a.swept=true;strike(a,T,dt,k);return}
  if(a.mount){a.run=(a.run||0)+dt;if(!a.swept&&d>9){a.sw=(a.sw||0)+dt;const c=colOf(a),[x,z]=colAt(c,lerp(colS(c,a.x,a.z),colS(c,T.x,T.z),.6),(a.lat<0?-1:1)*(Math.abs(a.lat||0)+7));if(a.sw>4.5||Math.hypot(x-a.x,z-a.z)<4)a.swept=true;else{seek(a,x,z,sp,dt);return}}}
  seek(a,T.x,T.z,sp,dt)}
/* nobody stands inside anybody else */
function spread(dt){const L=agents.filter(a=>(a.kind==='soldier'||a.kind==='raider')&&!a.dead&&!a.gone&&!a.hidden),k=Math.min(.5,dt*7),ok=(a,x,z)=>{const i=ci(x),j=cj(z);return!inG(i,j)||ground(a)[j*GN+i]},go=(a,x,z)=>{if(!ok(a,a.x,a.z)){if(!hit(a,x,z)||hit(a,a.x,a.z)){a.x=x;a.z=z}}else if(ok(a,x,z)){a.x=x;a.z=z}else if(ok(a,x,a.z))a.x=x;else if(ok(a,a.x,z))a.z=z};
  for(let i=0;i<L.length;i++){const a=L[i],ra=a.mount?1.2:.72;for(let j=i+1;j<L.length;j++){const b=L[j],r=ra+(b.mount?1.2:.72);let dx=b.x-a.x,dz=b.z-a.z;if(dx>r||dx<-r||dz>r||dz<-r)continue;let d=Math.hypot(dx,dz);if(d>=r)continue;if(d<.02){dx=R1();dz=R1();d=Math.hypot(dx,dz)||1}
    const p=(r-d)*k/d,w=a.mount&&!b.mount?.25:b.mount&&!a.mount?.75:.5;go(a,a.x-dx*p*w,a.z-dz*p*w);go(b,b.x+dx*p*(1-w),b.z+dz*p*(1-w))}}}

/* the attackers' captain */
function battleTick(dt){for(const a of WAR.foes)a.on=0;for(const a of WAR.line)a.on=0;for(const L of[WAR.foes,WAR.line])for(const a of L)if(a.tg&&!a.tg.dead)a.tg.on=(a.tg.on||0)+1;
  WAR.col.forEach((c,i)=>{const mine=WAR.foes.filter(a=>a.c===i),front=linePoint(c);c.n=mine.length;c.pt+=dt;if(!c.n)return;if(c.ram)ramTick(c,mine,dt);
    if(c.ph==='form'){const n=mine.filter(a=>c.ram&&c.ram.crew.includes(a)||Math.abs(colS(c,a.x,a.z)-c.fx-a.dep)<3).length;if(c.pt>13||c.pt>4&&n>=mine.length*.8){c.ph='adv';c.pt=0;AUD.horn(1);AUD.roar(.7)}}
    else if(c.ph==='adv'){c.fx-=2*dt;if(c.mel)c.met+=dt;
      if(!c.sweep&&c.fx-front<26&&WAR.line.length){c.sweep=true;const h=mine.filter(a=>a.mount);if(h.length){AUD.neigh(1);toast(`Their horse is coming round the ${sideOf(c)} flank!`,'fire',()=>flyTo(h[0].x,h[0].z,38))}}
      if(c.br?c.met>2.5||c.fx<Math.max(front+3,c.e+7):c.met>2.5||c.fx<front+3||c.fx<c.e*.8){if(c.br)beginSiege(c);else c.ph='loose'}}
    else if(c.ph==='siege')siegeTick(c,mine,dt);
    else{c.lk=(c.lk||0)-dt;if(c.lk<=0){c.lk=2;/* nothing left that they can get to: look for the next thing to break */const a=mine.find(a=>!a.tg)||mine[0],P=prey();if(P.length&&!P.some(b=>{const d=doorOf(b);return d&&canReach(a,d.x,d.z)})){c.br=planBreach(c,[a.x,a.z]);if(c.br)beginSiege(c)}}}});
  /* a side that has been cleared sends its soldiers to help where the fight is */
  const live=WAR.col.map((c,i)=>i).filter(i=>WAR.col[i].n);if(live.length)for(const a of WAR.line)if(!WAR.col[a.c]||!WAR.col[a.c].n){a.c=live[Math.random()*live.length|0];const c=WAR.col[a.c];a.sl=freeSpot(...colAt(c,Math.min(linePoint(c),Math.max(4,c.fx-6))-(a.dep||0),a.lat||0))}
  torches(dt)}
function soldierStep(a,dt){if(a.cheer>0){a.cheer-=dt;a.act=5;a.wk*=.8;return}
  const c=colOf(a),out=c?Math.atan2(c.ux,c.uz):0;if(WAR.st==='warn'&&a.sl){hold(a,a.sl[0],a.sl[1],2.6,out,dt);return}
  if(a.st!=='line'||WAR.st!=='fight'){a.st=a.st==='line'?'idle':a.st;peaceStep(a,dt);return}
  const loose=c.ph==='loose'||c.ph==='siege',boost=WAR.charge>0,town=S.army.post==='town'?1.3:1,R=(a.far?loose?38:18:a.mount?loose?70:c.ph==='form'?0:30:loose?34:9)*(boost?2:town),T=aim(a,WAR.foes,R,dt);
  if(T){engage(a,T,(a.mount?4.8:2.7)*(boost?1.5:1),boost&&!a.far?a.mount?2.6:2:1,dt);return}
  if(a.sl)hold(a,a.sl[0],a.sl[1],a.mount?4:2.9,out,dt)}
function raiderStep(a,dt){if(a.st==='run'){if(along(a,a.mount?5:3.4,dt))a.gone=1;return}
  const c=colOf(a),ph=c.ph,busy=c.ram&&c.ram.crew.includes(a)||ph==='siege'&&a===c.sap,T=aim(a,WAR.line,busy?3.4:ph==='form'?a.far?14:6:a.far?18:a.mount?(c.sweep?55:7):ph==='adv'?8:14,dt);if(T){engage(a,T,a.sp*(a.mount?1.8:1.3),1,dt);return}
  if((ph==='siege'||busy)&&siegeStep(a,c,dt))return;
  if(ph!=='loose'){const[x,z]=colAt(c,c.fx+a.dep,a.lat),d=Math.hypot(x-a.x,z-a.z);if(d>.4)seek(a,x,z,Math.min(a.sp*1.7,1.2+d),dt);else{a.wk*=.8;a.act=0;a.ry=turn(a.ry,Math.atan2(-c.ux,-c.uz),dt*4)}return}
  let b=a.goal&&byId(a.goal);if(!b||!okB(b)||b.sacked){a.goal=0;a.pk=(a.pk||0)-dt;if(a.pk<=0&&(colS(c,a.x,a.z)<c.e+14||S.rank<5)){a.pk=.5;b=pickTarget(a);if(b)a.goal=b.id}else b=null}
  if(!b){const s=colS(c,a.x,a.z);seek(a,...colAt(c,s>24?s-12:0,a.lat*.6),a.sp,dt);if(s<0)a.st='run',runOff(a);return}
  const d=a.door&&a.door.id===b.id?a.door:(a.door={...(doorOf(b)||{x:bCenter(b)[0],z:bCenter(b)[1]}),id:b.id});if(Math.hypot(d.x-a.x,d.z-a.z)>3.2){seek(a,d.x+a.off*.8,d.z,a.sp*1.15,dt);return}
  a.wk*=.8;a.act=2;const[x,z]=bCenter(b);a.ry=turn(a.ry,Math.atan2(x-a.x,z-a.z),dt*6);b.siege=(b.siege||0)+dt*a.hp/WAR.max*.9;if(b.siege>5)sack(b)}

/* from door to door, out again with a full sack, and on to the next */
function lootStep(a,dt){if(a.rest>0){a.rest-=dt;a.wk*=.8;a.act=5;return}let b=a.goal&&byId(a.goal);if(!b||b.ruin){const L=S.b.filter(b=>okB(b)&&!BLD[b.t].line&&!['decor','def'].includes(BLD[b.t].cat)&&doorOf(b)&&canReach(a,doorOf(b).x,doorOf(b).z)).map(b=>{const[x,z]=bCenter(b);return[Math.hypot(x-a.x,z-a.z)+Math.random()*26,b]}).sort((p,q)=>p[0]-q[0]);b=L.length&&L[0][1];if(!b){a.rest=3;return}a.goal=b.id;a.lt=1.6+Math.random()*1.6;a.door=doorOf(b)}
  const d=a.door;if(Math.hypot(d.x-a.x,d.z-a.z)>1.8){seek(a,d.x+a.off*.4,d.z,a.mount?4:3,dt);return}
  const[x,z]=bCenter(b);a.wk*=.8;a.act=2;a.ry=turn(a.ry,Math.atan2(x-a.x,z-a.z),dt*6);a.lt-=dt;if(a.lt<=0){a.fl|=F.sack;a.goal=0;a.act=0;if(camDist<90)AUD.clash(near());for(let i=0;i<6;i++)emit(0,d.x,groundY(d.x,d.z)+1,d.z,R1()*2,1.2,R1()*2,.8,.3,.6,.5,.38,.24)}}
/* away the way they came */
function runOff(a){const c=colOf(a);if(!c){outOfTown(a,1);return}const[x,z]=freeSpot(...colAt(c,c.e+6,(a.lat||0)*.5));if(colS(c,a.x,a.z)>c.e+4||!goTo(a,clamp(ci(x),0,GN-1),clamp(cj(z),0,GN-1)))a.path=[];a.path.push(colAt(c,c.e+46,(a.lat||0)*.8));a.pi=0}

/* after dark a few on each side carry fire, or nobody would see a thing */
function torches(dt){WAR.tl.length=0;if(TOD.night<.35)return;for(const L of[WAR.foes,WAR.line])for(let i=1;i<L.length;i+=4){const a=L[i],t=a.torch||(a.torch=[0,0,0]);t.live=1;t[0]=a.x+Math.cos(a.ry)*.45;t[1]=a.y+2.15*a.s;t[2]=a.z-Math.sin(a.ry)*.45;WAR.tl.push(t);
    if(LOOK.fx&&Math.random()<dt*16){const v=a.wk>.4||a.mount&&a.mount.wk>.4?a.sp:0;emit(1,t[0],t[1],t[2],Math.sin(a.ry)*v+R1()*.15,.5,Math.cos(a.ry)*v+R1()*.15,.22+Math.random()*.16,.3,-.4)}}
  for(const o of lamps)if(o.src&&o.src.live)o.position.set(...o.src)}
