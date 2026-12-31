/* ===== HOW A BATTLE IS FOUGHT =====
   Both sides draw up in ranks: long weapons in front, bows behind, horse on the wings. The attackers form up outside
   the town, advance together, and send their horse round the flanks. Nobody piles on: each figure picks a target that
   is not already busy, and everyone keeps an arm's length from everyone else.
   WAR.ph is the attackers' plan: form, adv (advance in line), then loose (every company for itself). */

/* who the attackers bring. w is a figure's share of the total strength, compared with a man on foot */
const FT={foot:{n:'men on foot',w:1},spear:{n:'spearmen',w:1.1,pike:1.4},arms:{n:'men-at-arms',w:1.6},bow:{n:'archers',w:.75,far:1},xbow:{n:'crossbowmen',w:1.1,far:1},
  rider:{n:'light riders',w:1.8,horse:1},lancer:{n:'lancers',w:2.5,horse:1},knight:{n:'knights',w:3.5,horse:1}};
const FKIT={foot:()=>FOELOOK[WAR.foe.look](),bow:()=>({fl:F.hood|F.bow,c:['#33402a','#26221c']}),xbow:()=>({fl:F.helm|F.bow,c:['#4a3a22','#26221c']}),spear:()=>({fl:F.helm|F.spear|(Math.random()<.4?F.shield:0),c:[pick(['#3a3438','#4a3428']),'#26221c']}),
  arms:()=>({fl:F.helm|F.shield|F.tool,c:['#55585c','#2a2a2c']}),rider:()=>({fl:(Math.random()<.5?F.hood:F.helm)|F.spear,c:[pick(['#33281e','#3a3f3a']),'#26221c']}),lancer:()=>({fl:F.helm|F.shield|F.spear,c:['#2a2a2c','#3a3a3e']}),knight:()=>({fl:F.helm|F.shield|F.spear|F.cloak,c:['#1c1c20','#c8942c']})};
/* a town that keeps winning is taken more seriously: every second victory brings one more of their best riders, up to four */
function foeMix(r=Math.max(3,S.rank)){const f=FOES[r],m={...f.mix},x=Math.min(4,S.stats.raids>>1);if(x)m[f.up]=(m[f.up]||0)+x;return m}
function foeBrings(){const L=Object.keys(foeMix()).filter(k=>k!=='foot').map(k=>FT[k].n);return L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]}
function raiders(){const m=foeMix(FOES[S.rank]===WAR.foe?S.rank:+Object.keys(FOES).find(k=>FOES[k]===WAR.foe)),q=[.75,.9,1][LOOK.q],out=[];let w=0;
  for(const k in m)for(let i=0,n=Math.max(1,Math.round(m[k]*q));i<n;i++){const a=warrior('raider',FKIT[k]),d=FT[k];a.role=k;a.far=d.far;a.pike=d.pike;a.off=R1()*3.2;a.st='march';a.ry=-1.57;a.sp=d.horse?2.6:1.9+Math.random()*.3;if(d.horse)a.mount=newMount();out.push(a);w+=d.w}
  for(const a of out)a.hp=a.mx=WAR.str*FT[a.role].w/w;layout(out);for(const a of out){a.x=WAR.fx+15+a.dep+R1()*3;a.z=roadZ(a.x)+a.lat*.8}return out}
const newMount=()=>({x:0,y:0,z:0,ry:0,ph:0,wk:0,act:0,s:1.06,cols:mkCols('#fff','#fff','#fff','#fff')});

/* give everyone a place: dep is how far behind the front, lat how far along it */
function layout(L){const foot=L.filter(a=>!a.mount&&!a.far).sort((a,b)=>(b.pike||0)-(a.pike||0)),bow=L.filter(a=>a.far&&!a.mount),horse=L.filter(a=>a.mount).sort((a,b)=>b.mx-a.mx);let half=3;
  const put=(L,per,gz,gx,d0)=>L.forEach((a,i)=>{const r=i/per|0,n=Math.min(per,L.length-r*per);a.lat=(i%per-(n-1)/2+(r%2)*.5)*gz;a.dep=d0+r*gx;half=Math.max(half,Math.abs(a.lat))});
  const n=foot.length,rows=n>26?3:n>9?2:1,per=Math.ceil(n/rows)||1;put(foot,per,n<10?2.9:2.1,2.6,0);put(bow,Math.max(5,Math.min(12,Math.ceil(bow.length/(bow.length>12?2:1)))),2.7,2.6,n?rows*2.6+3:0);
  horse.forEach((a,i)=>{const k=i>>1;a.lat=(i%2?1:-1)*(half+5+(k%3)*3);a.dep=1+(k/3|0)*4});
  for(const a of L){if(a.jx===undefined){a.jx=R1();a.jz=R1()}a.dep+=a.jx*.8;a.lat+=a.jz*.8}}
/* the nearest spot to stand that is not inside a house */
function freeSpot(x,z,used){const i=ci(x),j=cj(z),full=k=>used?(used[k]||0)*4:0,take=(k,p)=>{if(used)used[k]=(used[k]||0)+1;return p};if(!inG(i,j)||passable[j*GN+i]&&full(j*GN+i)<8)return take(j*GN+i,[x,z]);let b=null,bd=1e9;for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){const p=i+u,q=j+v;if(!inG(p,q)||!passable[q*GN+p])continue;const d=u*u+v*v+full(q*GN+p);if(d<bd){bd=d;b=[p,q]}}return b?take(b[1]*GN+b[0],[cellX(b[0])+R1()*2.2,cellZ(b[1])+R1()*2.2]):[x,z]}
/* the garrison falls in as soon as the alarm goes, not when the first arrow lands */
function formUp(){const L=agents.filter(a=>a.kind==='soldier'&&!a.dead&&!a.gone),x0=linePoint(),key=L.length+S.army.post+S.b.length;if(WAR.key===key&&L.every(a=>a.sl))return;WAR.key=key;const used={};layout(L);for(const a of L){const x=x0-a.dep;a.sl=freeSpot(x,roadZ(x)+a.lat,used)}}
/* walk to a place and stay there without fidgeting */
function hold(a,x,z,sp,face,dt){const d=Math.hypot(x-a.x,z-a.z);if(d>(a.set?2.8:.7)){a.set=false;seek(a,x,z,sp,dt);return false}a.set=true;a.path=null;a.wk*=.8;a.act=0;a.ry=turn(a.ry,face,dt*4);return true}

/* choose someone to fight: close, not already mobbed, and for riders the archers rather than the spears */
function aim(a,L,R,dt){a.tt=(a.tt||0)-dt;let t=a.tg;if(t&&(t.dead||t.gone||t.st==='run'))t=a.tg=null;R=Math.max(R,3.4);
  if(a.tt<=0){a.tt=.35+Math.random()*.3;let bs=1e9,b=null;for(const o of L){if(o.dead||o.gone)continue;const d=Math.hypot(o.x-a.x,o.z-a.z);if(d>R)continue;let s=d+((o.on||0)-(o===t?1:0))*(a.far?.8:3);if(o===t)s-=2;if(o===WAR.focus)s-=6;if(a.mount)s+=(o.far?-9:0)+(o.pike?8:0);if(s<bs){bs=s;b=o}}a.tg=b;return b}
  return t&&Math.hypot(t.x-a.x,t.z-a.z)<R*1.2?t:null}
/* riders go wide before they turn in, so a charge lands on the side of a line and not on its points */
function engage(a,T,sp,k,dt){const d=Math.hypot(T.x-a.x,T.z-a.z),reach=a.far?18:a.mount||T.mount?2.75:1.8;if(d<reach){a.swept=true;strike(a,T,dt,k);return}
  if(a.mount){a.run=(a.run||0)+dt;if(!a.swept&&d>9){a.sw=(a.sw||0)+dt;const x=lerp(a.x,T.x,.6),z=roadZ(x)+(a.lat<0?-1:1)*(Math.abs(a.lat||0)+7);if(a.sw>4.5||Math.hypot(x-a.x,z-a.z)<4)a.swept=true;else{seek(a,x,z,sp,dt);return}}}
  seek(a,T.x,T.z,sp,dt)}
/* nobody stands inside anybody else */
function spread(dt){const L=agents.filter(a=>(a.kind==='soldier'||a.kind==='raider')&&!a.dead&&!a.gone&&!a.hidden),k=Math.min(.5,dt*7),ok=(x,z)=>{const i=ci(x),j=cj(z);return!inG(i,j)||passable[j*GN+i]},go=(a,x,z)=>{const s=!ok(a.x,a.z);if(s||ok(x,z)){a.x=x;a.z=z}else if(ok(x,a.z))a.x=x;else if(ok(a.x,z))a.z=z};
  for(let i=0;i<L.length;i++){const a=L[i],ra=a.mount?1.2:.72;for(let j=i+1;j<L.length;j++){const b=L[j],r=ra+(b.mount?1.2:.72);let dx=b.x-a.x,dz=b.z-a.z;if(dx>r||dx<-r||dz>r||dz<-r)continue;let d=Math.hypot(dx,dz);if(d>=r)continue;if(d<.02){dx=R1();dz=R1();d=Math.hypot(dx,dz)||1}
    const p=(r-d)*k/d,w=a.mount&&!b.mount?.25:b.mount&&!a.mount?.75:.5;go(a,a.x-dx*p*w,a.z-dz*p*w);go(b,b.x+dx*p*(1-w),b.z+dz*p*(1-w))}}}

/* the attackers' captain */
function battleTick(dt){for(const a of WAR.foes)a.on=0;for(const a of WAR.line)a.on=0;for(const L of[WAR.foes,WAR.line])for(const a of L)if(a.tg&&!a.tg.dead)a.tg.on=(a.tg.on||0)+1;
  WAR.pt+=dt;const front=linePoint(),R=RANKS[S.rank-1].r;
  if(WAR.ph==='form'){const n=WAR.foes.filter(a=>Math.abs(a.x-WAR.fx-a.dep)<3).length;if(WAR.pt>13||WAR.pt>4&&n>=WAR.foes.length*.8){WAR.ph='adv';WAR.pt=0;AUD.horn(1);AUD.roar(.7)}}
  else if(WAR.ph==='adv'){WAR.fx-=2*dt;if(WAR.mel)WAR.met+=dt;
    if(!WAR.sweep&&WAR.fx-front<26&&WAR.line.length){WAR.sweep=true;const h=WAR.foes.filter(a=>a.mount);if(h.length){AUD.neigh(1);toast('Their horse is coming round the flanks!','fire',()=>flyTo(h[0].x,h[0].z,38))}}
    if(WAR.met>2.5||WAR.fx<front+3||WAR.fx<CX+R*.8)WAR.ph='loose'}
  torches(dt)}
function soldierStep(a,dt){if(a.cheer>0){a.cheer-=dt;a.act=5;a.wk*=.8;return}
  if(WAR.st==='warn'&&a.sl){hold(a,a.sl[0],a.sl[1],2.6,1.57,dt);return}
  if(a.st!=='line'||WAR.st!=='fight'){a.st=a.st==='line'?'idle':a.st;peaceStep(a,dt);return}
  const loose=WAR.ph==='loose',boost=WAR.charge>0,town=S.army.post==='town'?1.3:1,R=(a.far?loose?38:18:a.mount?loose?70:WAR.ph==='form'?0:30:loose?34:9)*(boost?2:town),T=aim(a,WAR.foes,R,dt);
  if(T){engage(a,T,(a.mount?4.8:2.7)*(boost?1.5:1),boost&&!a.far?a.mount?2.6:2:1,dt);return}
  if(a.sl)hold(a,a.sl[0],a.sl[1],a.mount?4:2.9,1.57,dt)}
function raiderStep(a,dt){if(a.st==='run'){if(along(a,a.mount?5:3.4,dt))a.gone=1;return}
  const ph=WAR.ph,T=aim(a,WAR.line,ph==='form'?a.far?14:6:a.far?18:a.mount?(WAR.sweep?55:7):ph==='adv'?8:14,dt);if(T){engage(a,T,a.sp*(a.mount?1.8:1.3),1,dt);return}
  if(ph!=='loose'){const x=WAR.fx+a.dep,z=roadZ(x)+a.lat,d=Math.hypot(x-a.x,z-a.z);if(d>.4)seek(a,x,z,Math.min(a.sp*1.7,1.2+d),dt);else{a.wk*=.8;a.act=0;a.ry=turn(a.ry,-1.57,dt*4)}return}
  let b=a.goal&&byId(a.goal);if(!b||!okB(b)||b.sacked){a.goal=0;if(a.x<GX0+GN*CELL-2||S.rank<5){b=pickTarget(a);if(b)a.goal=b.id}}
  if(!b){walkTo(a,a.x-3,roadZ(a.x-3)+a.lat*.6,a.sp,dt);if(a.x<CX)a.st='run',a.path=[[96,'road']],a.pi=0;return}
  const d=a.door&&a.door.id===b.id?a.door:(a.door={...(doorOf(b)||{x:bCenter(b)[0],z:bCenter(b)[1]}),id:b.id});if(Math.hypot(d.x-a.x,d.z-a.z)>3.2){seek(a,d.x+a.off*.8,d.z,a.sp*1.15,dt);return}
  a.wk*=.8;a.act=2;const[x,z]=bCenter(b);a.ry=turn(a.ry,Math.atan2(x-a.x,z-a.z),dt*6);b.siege=(b.siege||0)+dt*a.hp/WAR.max*.9;if(b.siege>5)sack(b)}

/* after dark a few on each side carry fire, or nobody would see a thing */
function torches(dt){WAR.tl.length=0;if(TOD.night<.35)return;for(const L of[WAR.foes,WAR.line])for(let i=1;i<L.length;i+=4){const a=L[i],t=a.torch||(a.torch=[0,0,0]);t.live=1;t[0]=a.x+Math.cos(a.ry)*.45;t[1]=a.y+2.15*a.s;t[2]=a.z-Math.sin(a.ry)*.45;WAR.tl.push(t);
    if(LOOK.fx&&Math.random()<dt*16){const v=a.wk>.4||a.mount&&a.mount.wk>.4?a.sp:0;emit(1,t[0],t[1],t[2],Math.sin(a.ry)*v+R1()*.15,.5,Math.cos(a.ry)*v+R1()*.15,.22+Math.random()*.16,.3,-.4)}}
  for(const o of lamps)if(o.src&&o.src.live)o.position.set(...o.src)}
