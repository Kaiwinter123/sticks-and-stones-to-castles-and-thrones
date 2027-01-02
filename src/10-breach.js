/* ===== GETTING IN =====
   Nobody walks through a wall, and a gate is shut to attackers. Each column works out its cheapest way to somebody's door.
   If that runs through a gate it brings a ram. If it runs through a wall it sends a sapper with a keg of powder.
   A column doing this is in phase 'siege'. c.br is what it means to break, c.ram the ram, c.sap the sapper, c.fuse the
   time left on the powder. What they break is rubble, and open to all, until the masons mend it after the fight. */
const MEND=80,BRK={gate:8,pal:14,wall:20,fence:4},RAMS=[];
const prey=()=>burnable().concat(S.b.filter(b=>b.t==='store'&&okB(b))).filter(b=>!b.sacked);
/* the cheapest way in from where they stand, counting what must be broken. Null when the way is open */
function planBreach(c,at){const dist=new Int32Array(GN*GN).fill(1e9),from=new Int32Array(GN*GN).fill(-1),goal=new Set(),ids=new Map(S.b.map(b=>[b.id,b]));
  for(const b of prey()){const d=doorOf(b);if(d)goal.add(d.j*GN+d.i)}if(!goal.size){const p=freeSpot(c.ox,c.oz);goal.add(cellK(p[0],p[1]))}
  const p=at||freeSpot(...colAt(c,c.e+8,0),null,k=>foePass[k]),s=cellK(p[0],p[1]),q=[[s]];dist[s]=0;let end=-1;
  for(let d=0;d<q.length&&end<0;d++)for(const k of q[d]||[]){if(dist[k]!==d)continue;if(goal.has(k)){end=k;break}const i=k%GN,j=k/GN|0;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){if(!inG(i+a,j+b))continue;const m=(j+b)*GN+i+a,o=occ[m]&&ids.get(occ[m]);if(!foePass[m]&&!o)continue;const n=d+(foePass[m]?1:BRK[o.t]||60);if(n<dist[m]){dist[m]=n;from[m]=k;(q[n]=q[n]||[]).push(m)}}}
  if(end<0)return null;const way=[];for(let k=end;k>=0;k=from[k])way.push(k);way.reverse();const n=way.findIndex(k=>!foePass[k]);if(n<1)return null;
  const b=ids.get(occ[way[n]]),o=way[n-1],bx=cellX(way[n]%GN),bz=cellZ(way[n]/GN|0),inn=way.slice(n).filter(k=>foePass[k]);
  return{id:b.id,t:b.t,x:bx,z:bz,nx:Math.sign(cellX(o%GN)-bx),nz:Math.sign(cellZ(o/GN|0)-bz),out:o,inn:inn.length?inn[Math.min(2,inn.length-1)]:o}}
const brSide=c=>SIDES[(Math.round(Math.atan2(c.br.z-c.oz,c.br.x-c.ox)/(Math.PI/4))%8+8)%8];
const brAt=(c,d,l=0)=>[c.br.x+c.br.nx*d-c.br.nz*l,c.br.z+c.br.nz*d+c.br.nx*l];

/* called once the attackers are on the field */
function planSieges(){WAR.col.forEach((c,i)=>{c.br=planBreach(c);if(!c.br||c.br.t!=='gate')return;const[x,z]=colAt(c,c.fx+9,0);c.ram=makeRam(x,z,Math.atan2(-c.ux,-c.uz));
  const go=()=>flyTo(c.ram?c.ram.x:c.br.x,c.ram?c.ram.z:c.br.z,34);setTimeout(()=>{if(WAR.st==='fight'&&c.ram)toast(`They have brought a battering ram for the ${brSide(c)} gate!`,'fire',go)},2500)})}
function beginSiege(c){c.ph='siege';c.pt=0;c.holes=undefined;c.sap=null;c.fuse=0;c.sid=(c.sid||0)+1;const ci0=WAR.col.indexOf(c),F=region(1),mine=WAR.foes.filter(a=>a.c===ci0),used={};
  for(const a of mine){a.goal=0;a.tg=null;a.path=null;a.ss=freeSpot(...brAt(c,8+Math.min(14,(a.dep||0)*.7),(a.lat||0)*.6),used,k=>foePass[k]&&F[k]===F[c.br.out])}
  /* whoever is inside goes to meet them behind the place they mean to break */
  const back={},[x,z]=brAt(c,-7);for(const a of WAR.line)if(a.c===ci0&&F[cellK(a.x,a.z)]!==F[c.br.out]){const s=freeSpot(x-c.br.nx*(a.dep||0)*.7-c.br.nz*(a.lat||0)*.6,z-c.br.nz*(a.dep||0)*.7+c.br.nx*(a.lat||0)*.6,back,k=>passable[k]&&F[k]===F[c.br.inn]);a.sl=s;a.set=false}
  const go=()=>flyTo(c.br.x,c.br.z,34);if(!c.ram&&c.br.t!=='fence')toast(c.br.t==='gate'?'They are bringing powder up to the gate. Stop the sapper!':c.br.t==='wall'||c.br.t==='pal'?`They are going to blow a hole in the ${BLD[c.br.t].n.toLowerCase()}. Stop the sapper!`:'They mean to blow their way through your houses. Stop the sapper!','fire',go)}
function siegeTick(c,mine,dt){const b=byId(c.br.id);if(!b||down(b)||b.ruin){breachDone(c);return}
  /* a company that has brought a ram uses it. One with powder will take a hole that somebody else has just made */
  if(c.holes===undefined)c.holes=S.b.filter(down).length;c.lk=(c.lk||0)-dt;if(c.lk<=0){c.lk=2;if(!(c.ram&&c.br.t==='gate')&&S.b.filter(down).length>c.holes){
    const F=region(1),r=F[c.br.out];if(prey().some(b=>{const d=doorOf(b);return d&&F[d.j*GN+d.i]===r})){c.br=null;c.ph='loose';return}}}
  if(c.fuse>0){c.fuse-=dt;const[x,z]=brAt(c,1.9);emit(2,x,groundY(x,z)+.8,z,R1()*2,2,R1()*2,.35,.06,0);if(Math.random()<.4)emit(0,x,groundY(x,z)+.9,z,0,1,0,1,.15,.5,.7,.7,.7);if(c.fuse<=0)blast(c,b);return}
  if(c.ram&&c.br.t==='gate'){if(c.pt>100)breakDown([b]);return}
  if(!c.sap||c.sap.dead||c.sap.gone||c.sap.st!=='march'){const[x,z]=brAt(c,2);c.sap=mine.slice().sort((a,b)=>(a.mount?60:0)+(a.far?20:0)+Math.hypot(a.x-x,a.z-z)-(b.mount?60:0)-(b.far?20:0)-Math.hypot(b.x-x,b.z-z))[0]||null;if(c.sap){c.sap.lt=c.br.t==='fence'?1.5:3;c.sap.fl|=F.sack}}
  if(c.pt>75)blast(c,b)}
function breachDone(c){const at=[cellX(c.br.out%GN),cellZ(c.br.out/GN|0)];c.sap=null;c.fuse=0;c.br=planBreach(c,at);if(c.br)beginSiege(c);else{c.ph='loose';for(const a of WAR.foes)if(WAR.col[a.c]===c){a.path=null;a.goal=0}AUD.horn(1);AUD.roar(1)}}
function blast(c,b){const{x,z,t}=c.br,y=groundY(x,z);if(t==='fence'){breakDown([b]);return}
  /* a charge takes the lengths on either side with it, so the hole is wide enough for a horse */
  const L=[b];if(BLD[b.t].line)for(const o of S.b)if(o!==b&&BLD[o.t].line&&o.p>=1&&!down(o)&&Math.abs(o.x-b.x)+Math.abs(o.z-b.z)===1)L.push(o);
  for(let i=0;i<46;i++)emit(1,x+R1()*2,y+.5+Math.random()*2,z+R1()*2,R1()*7,2+Math.random()*5,R1()*7,.5+Math.random()*.5,1.1,1.2);for(let i=0;i<40;i++)emit(0,x+R1()*3,y+1+Math.random()*3,z+R1()*3,R1()*5,1.5+Math.random()*3,R1()*5,3+Math.random()*2,1,1.6,.32,.3,.28);AUD.thunder();
  for(const a of WAR.line.concat(WAR.foes)){const d=Math.hypot(a.x-x,a.z-z);if(d<6)hurt(a,a.mx*.5*(1-d/6))}breakDown(L)}
function breakDown(L){const b=L[0],[x,z]=bCenter(b),n=BLD[b.t].n.toLowerCase(),line=BLD[b.t].line||b.t==='gate';for(const o of L){o.siege=0;if(line){o.dmg=MEND;o.fire=0}const[X,Z]=bCenter(o);shatter(X,groundY(X,Z),Z,2.4,o.t==='fence'?1:3.5,2.4,o.t==='wall'||o.t==='gate'?['#a59a86','#8f8778','#77705f']:['#7a5a38','#8d6b43','#5b412a'],o.t==='fence'?8:26,1.5)}
  if(!line){burnDown(b);b.bre=1}townChanged();staticDirty=true;if(sel.b&&L.includes(sel.b))UI.panel();
  for(const c of WAR.col)if(c.ram&&c.br&&c.br.id===b.id){const r=c.ram;shatter(r.x,groundY(r.x,r.z),r.z,2,2,2,['#6b4a2c','#4a3826','#3a3633'],30);dropRam(r);c.ram=null}
  if(b.t!=='fence')toast(b.t==='gate'?'The gate is down! They are coming through.':line?`They have blown a hole in the ${n}!`:`They have blown up the ${n}!`,'fire',()=>flyTo(x,z,34))}

/* --- the ram: a log slung under a roof of hides, pushed by six and swung at the gate --- */
let ramGeo=null,leafGeo=null,kegGeo=null;const one=f=>{const b=new B(5);f(b);return mergeInto([{model:b.build(),x:0,y:0,z:0,ry:0}])},put3=(geo,g)=>{for(const m of geo){const q=new THREE.Mesh(m.geometry,m.material);q.castShadow=q.receiveShadow=true;g.add(q)}return g};
function ramModels(){if(ramGeo)return;ramGeo=[one(b=>{for(const s of[-1,1]){b.box('beam',s*.78,.55,0,.2,.22,4.4);for(const z of[-1.5,0,1.5]){wheel(b,s*1,.5,z,.5,Math.PI/2);b.rod('beam',[s*.78,.7,z],[s*.1,2.5,z],.09)}b.grid('cloth',6,10,(u,v)=>new V3(s*lerp(.02,1.12,u),lerp(2.66,1.35,u)+.05*Math.sin(v*21+u*5),(v-.5)*4.3),1.5,4.3,'#6e5138',s<0);b.grid('cloth',6,10,(u,v)=>new V3(s*lerp(.02,1.12,u),lerp(2.63,1.32,u)+.05*Math.sin(v*21+u*5),(v-.5)*4.3),1.5,4.3,'#4a3626',s>0)}b.box('beam',0,2.52,0,.2,.2,4.5);for(const z of[-1.5,1.5])b.box('beam',0,.55,z,1.7,.18,.18)}),
  one(b=>{b.rod('bark',[0,1.25,-2.3],[0,1.25,2.2],.3,'#8a6a48',12);b.rod('iron',[0,1.25,2.1],[0,1.25,2.62],.36,'#45413d',12);b.ball('iron',0,1.25,2.62,.34,.34,.24,'#55504a',10);for(const z of[-1.5,0,1.5]){b.rod('iron',[0,1.25,z-.06],[0,1.25,z+.06],.34,'#3a3633',12);for(const s of[-1,1])b.rod('hay',[s*.24,1.3,z],[s*.08,2.5,z],.03,'#c8b080')}})];
  kegGeo=one(b=>{b.barrel(-.34,0,0,.8);b.barrel(.34,0,.1,.8);b.barrel(0,.72,.05,.7)});leafGeo=one(b=>{for(let i=0;i<4;i++)b.box('plank',.1+i*.21,.02,0,.2,2.95-(i*.02),.1,{c:i%2?'#6b4d30':'#77573a'});for(const y of[.45,1.45,2.4]){b.box('iron',.42,y,0,.84,.12,.14,{c:'#35322f'})}b.box('beam',.42,1.0,-.08,.84,.14,.1)})}
function makeRam(x,z,ry){ramModels();const g=new THREE.Group(),log=new THREE.Group();put3(ramGeo[0],g);put3(ramGeo[1],log);g.add(log);g.rotation.order='YXZ';scene.add(g);const r={kind:'raider',st:'march',mount:1,x,z,ry,off:0,s:1,ph:0,wk:0,act:0,g,log,t:0,at:0,life:22,crew:[]};RAMS.push(r);return r}
function dropRam(r){scene.remove(r.g);const i=RAMS.indexOf(r);if(i>=0)RAMS.splice(i,1)}
const RAMSLOT=[[-1.28,1.5],[1.28,1.5],[-1.28,0],[1.28,0],[-1.28,-1.5],[1.28,-1.5]];
const ramSlot=(r,i)=>{const[x,z]=RAMSLOT[i],c=Math.cos(r.ry),s=Math.sin(r.ry);return[r.x+x*c+z*s,r.z-x*s+z*c]};
function ramTick(c,mine,dt){const r=c.ram;/* somebody else got in first: leave it standing */if(!c.br||c.br.t!=='gate'){r.n=0;c.ram=null;return}r.crew=r.crew.filter(a=>!a.dead&&!a.gone&&a.st==='march');if(r.crew.length<Math.min(6,mine.length)){const a=mine.filter(a=>!r.crew.includes(a)).sort((a,b)=>(a.mount?90:0)+(a.far?30:0)+Math.hypot(a.x-r.x,a.z-r.z)-(b.mount?90:0)-(b.far?30:0)-Math.hypot(b.x-r.x,b.z-r.z))[0];if(a)r.crew.push(a)}
  if(c.ph==='form')return;const n=r.crew.filter((a,i)=>{const[x,z]=ramSlot(r,i);return Math.hypot(a.x-x,a.z-z)<1.5}).length;r.n=n;
  /* stuck for good, or nobody left to push: fall back on powder */
  if(c.ph==='siege'){const k=Math.round(r.x*2)+Math.round(r.z*2)*1e4+Math.round(r.t*10)*1e-3;r.idle=k===r.was?(r.idle||0)+(r.crew.some(a=>a.tg&&Math.hypot(a.tg.x-a.x,a.tg.z-a.z)<3)?0:dt):0;r.was=k;if(r.idle>12){r.n=0;c.ram=null;c.pt=0;toast('Their ram is stuck. They are bringing up powder instead!','fire',()=>flyTo(c.br.x,c.br.z,34));return}}
  if(!r.at){if(n<Math.min(3,r.crew.length)||!n){r.wk=0;return}if(!r.path){r.rt=(r.rt||0)-dt;if(r.rt>0)return;r.rt=1;const[x,z]=brAt(c,4.5);if(!goTo(r,c.br.out%GN,c.br.out/GN|0))return;if(r.path.length)r.path.pop();r.path.push([x,z]);r.pi=0}if(along(r,.8+n*.16,dt))r.at=1;return}
  r.wk=0;const face=Math.atan2(-c.br.nx,-c.br.nz),[x,z]=brAt(c,4.5);r.ry=turn(r.ry,face,dt*3);r.x=lerp(r.x,x,Math.min(1,dt*2));r.z=lerp(r.z,z,Math.min(1,dt*2));if(!n||c.ph!=='siege'||Math.cos(r.ry-face)<.98)return;
  const was=r.t;r.t+=dt*(.35+.65*n/6)/1.7;if(Math.floor(was)===Math.floor(r.t))return;const b=byId(c.br.id);if(!b||down(b))return;b.siege=(b.siege||0)+.1;if(camDist<110){AUD.crash();AUD.drum(1)}
  const[hx,hz]=brAt(c,1.3);for(let i=0;i<12;i++)emit(0,hx+R1(),groundY(hx,hz)+1.3+R1(),hz+R1(),R1()*3,1,R1()*3,1.2,.25,.7,.6,.5,.38);shatter(hx,groundY(hx,hz)+1,hz,.8,.8,.8,['#6b4d30','#8d6b43'],3);if(b.siege>=.99)breakDown([b])}
/* everybody's part in it. True when the figure has been dealt with */
function siegeStep(a,c,dt){const r=c.ram,k=r?r.crew.indexOf(a):-1;if(k>=0){const[x,z]=ramSlot(r,k),d=Math.hypot(x-a.x,z-a.z);if(d>1.6)seek(a,x,z,3.4,dt);else if(d>.12){walkTo(a,x,z,Math.min(3.4,d*5),dt);a.ry=r.ry}else{a.wk*=.8;a.ry=turn(a.ry,r.ry,dt*8)}if(r.at&&d<1){a.act=2;a.ry=r.ry}return true}
  if(c.ph!=='siege')return false;if(a===c.sap&&!(c.fuse>0)){const[x,z]=brAt(c,2.3);if(Math.hypot(x-a.x,z-a.z)>.8){seek(a,x,z,2.9,dt);return true}a.wk*=.7;a.act=2;a.ry=turn(a.ry,Math.atan2(-c.br.nx,-c.br.nz),dt*8);a.lt-=dt;if(a.lt<=0){a.fl&=~F.sack;if(c.br.t==='fence')c.fuse=.01;else{c.fuse=4;AUD.place();say(a,'Run!',1500)}}return true}
  if(a.ss)hold(a,a.ss[0],a.ss[1],3.2,Math.atan2(-c.br.nx,-c.br.nz),dt);return true}

/* --- what the camera sees: rams, kegs, and the leaves of every gate --- */
const leaves=new Map(),kegs=[];
function drawSiege(dt){for(const r of RAMS.slice()){if(WAR.st!=='fight'){r.life-=dt;if(r.life<0){dropRam(r);continue}}const f=r.t%1,k=f<.72?-Math.sin(f/.72*1.571)*.7:lerp(-.7,.62,((f-.72)/.28)**2);r.g.position.set(r.x,agentY(r.x,r.z),r.z);r.g.rotation.y=r.ry;r.log.position.z=r.at&&r.n?k:0}
  const lit=WAR.st==='fight'?WAR.col.filter(c=>c.fuse>0&&c.br&&c.br.t!=='fence'):[];while(kegs.length<lit.length){ramModels();const g=put3(kegGeo,new THREE.Group());scene.add(g);kegs.push(g)}kegs.forEach((g,i)=>{const c=lit[i];g.visible=!!c;if(c){const[x,z]=brAt(c,1.9);g.position.set(x,groundY(x,z),z)}});
  const live=new Set();for(const b of S.b){if(b.t!=='gate'||b.p<1||b.ruin||down(b))continue;live.add(b.id);let L=leaves.get(b.id);if(!L){ramModels();const P0=placeOf(b),g=new THREE.Group();g.position.set(P0.x,P0.y,P0.z);g.rotation.y=P0.ry;const l=put3(leafGeo,new THREE.Group()),r=put3(leafGeo,new THREE.Group());l.position.x=-.85;r.position.x=.85;g.add(l,r);scene.add(g);L={g,l,r,o:1,x:P0.x,z:P0.z};leaves.set(b.id,L)}
    let open=1;if(WAR.st==='fight'){open=0;for(const a of agents){const d=Math.hypot(a.x-L.x,a.z-L.z);if(d>5.5||a.dead||a.hidden)continue;if(a.kind==='raider'&&a.st==='march'){open=0;break}if(d<2.6)open=1}}
    L.o+=clamp(open-L.o,-dt*1.6,dt*3);const t=L.o*1.52,sh=b.siege?Math.sin(U.time.value*30)*.01*b.siege:0;L.l.rotation.y=t+sh;L.r.rotation.y=Math.PI-t-sh}
  for(const[id,L]of leaves)if(!live.has(id)){scene.remove(L.g);leaves.delete(id)}}
function clearSiege(){for(const r of RAMS.slice())dropRam(r);kegs.forEach(g=>g.visible=false)}
/* the signs that hang over it */
function siegeMarks(want){WAR.col.forEach((c,i)=>{if(!c.br)return;const r=c.ram;if(r&&c.br.t==='gate'){const b=byId(c.br.id),k=b&&b.siege||0;want.push(['r'+i,r.x,groundY(r.x,r.z)+3.6,r.z,`<span class="fir"><i style="width:${Math.round(k*100)}%"></i>${r.at?'Ram at the gate':'Battering ram'}</span>`])}
  if(c.ph!=='siege')return;if(c.fuse>0){if(c.br.t!=='fence')want.push(['p'+i,c.br.x,groundY(c.br.x,c.br.z)+4.6,c.br.z,'<span class="fir">Powder lit!</span>'])}else if(c.sap&&!c.sap.dead&&!(r&&c.br.t==='gate')&&c.br.t!=='fence'){const a=c.sap;want.push(['p'+i,a.x,a.y+2.5,a.z,'<span class="fir">Sapper! Click to stop</span>',()=>hitFoe(a)])}})}
