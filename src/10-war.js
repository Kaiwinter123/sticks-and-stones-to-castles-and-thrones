/* ===== ROBBERS, THE GARRISON AND ATTACKS ON THE TOWN =====
   Strength is the only currency of a fight: every figure on the field is one soldier with a strength of their own,
   loses it when hit and strikes in proportion to it. Nothing here is saved but S.army, S.ev and S.stats. */
const WAR={st:'',t:0,str:0,max:0,ours:0,foe:null,looted:0,fightT:0,cool:{volley:0,charge:0},charge:0,focus:null,paused:false,report:null,shot:0,fallen:{},foes:[],line:[],took:{coin:0},syncT:0,flash:0,col:[],lit:0,tl:[]};
const atArms=()=>WAR.st==='fight'||WAR.st==='ransack';
const HITK=.0145,HOSTK=1.17,DRILLED={3:.74,4:.95,5:.97,6:1,7:1,8:1},WALLK=.005;
/* close enough to the houses for a tower to reach */
const inReach=a=>{const c=colOf(a);return colS(c,a.x,a.z)<c.e+12};
const FOELOOK={out:()=>({fl:F.hood|F.tool|(Math.random()<.6?F.beard:0),c:[pick(['#2b3326','#33281e','#2e2a26']),'#26221c']}),
  merc:()=>({fl:(Math.random()<.5?F.helm:F.hood|F.beard)|(Math.random()<.6?F.spear:F.tool)|(Math.random()<.4?F.shield:0),c:[pick(['#4a4436','#5a4a2c','#3a3f3a']),'#2a2622']}),
  host:()=>({fl:F.helm|(Math.random()<.7?F.spear:F.tool)|(Math.random()<.6?F.shield:0),c:[pick(['#2a2a2c','#c8942c']),'#26221c']})};
const red=(fl,hat=F.tric)=>()=>({fl:REDCOAT|hat|fl,c:[SCARLET,BREECH]});
const KIT={militia:red(F.tool),spear:red(F.spear),bill:red(F.tool|F.long),arms:red(F.shield|F.tool,F.bear),archer:red(F.bow),xbow:red(F.bow,F.bear),hobelar:red(F.spear),lancer:red(F.shield|F.spear,F.bear),
  knight:()=>({fl:F.helm|F.shield|F.spear|F.cloak,c:['#c8a030','#5a5f66']}),banner:()=>({fl:F.helm|F.shield|F.spear|F.cloak|F.beard,c:['#274a8a','#c8a030']})};
function warrior(kind,kit){const a=newPerson(kind);a.w=false;a.child=false;a.s=1.02+Math.random()*.06;const k=kit();a.fl=k.fl;a.cols=mkCols(pick(SKIN),k.c[0],k.c[1],pick(HAIR));a.cd=Math.random();return a}
function troopAgent(t){const a=warrior('soldier',KIT[t]);a.t=t;a.far=TROOPS[t].far;a.pike=TROOPS[t].pike;if(TROOPS[t].horse){a.mount=newMount();a.sp=2;if(t==='banner')a.s=1.1}return a}
const troopFace=t=>FACE['t_'+t]||(FACE['t_'+t]=faceOf(troopAgent(t)));

/* --- missiles --- */
const SHOTS=300,shots=[];let shotMesh;
function initWar(){shotMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.035,.035,.8),new THREE.MeshStandardMaterial({color:'#8a6a44',roughness:.8}),SHOTS);shotMesh.count=0;shotMesh.frustumCulled=false;scene.add(shotMesh);initStandards()}
function shoot(x0,y0,z0,x1,y1,z1,big=1){if(shots.length>=SHOTS)return;const d=Math.hypot(x1-x0,z1-z0);shots.push({x0,y0,z0,x1,y1,z1,t:0,T:Math.max(.25,d/(big>2?26:34)),h:d*(big>2?.3:.13),s:big})}
function drawShots(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t+=dt;if(s.t>=s.T){if(s.s>2){for(let k=0;k<14;k++)emit(0,s.x1+R1(),s.y1,s.z1+R1(),R1()*3,1.5,R1()*3,1.6,.4,.9,.6,.52,.4);if(camDist<90)AUD.crash()}shots.splice(i,1)}}
  shots.forEach((s,i)=>{const k=s.t/s.T,at=k=>[lerp(s.x0,s.x1,k),lerp(s.y0,s.y1,k)+s.h*4*k*(1-k),lerp(s.z0,s.z1,k)],p=at(k),q=at(k+.02);const v=new V3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();_m.compose(new V3(...p),_q.setFromUnitVectors(new V3(0,0,1),v),new V3(s.s>2?12:s.s,s.s>2?12:s.s,s.s>2?.6:s.s));shotMesh.setMatrixAt(i,_m)});if(shots.length||shotMesh.count){shotMesh.count=shots.length;shotMesh.instanceMatrix.needsUpdate=true}}

/* --- moving on foot --- */
function walkTo(a,x,z,sp,dt){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);if(d<.05)return true;const w=Math.min(d,sp*dt);move(a,a.x+dx/d*w,a.z+dz/d*w);a.ry=turn(a.ry,Math.atan2(dx,dz),dt*8);a.ph+=sp*dt*4.4/a.s;a.wk=lerp(a.wk,1,.2);a.act=0;return d<.45}
function along(a,sp,dt){const p=a.path&&a.path[a.pi];if(!p){a.path=null;return true}const road=p[1]==='road',x=road?a.x+Math.sign(p[0]-a.x)*2:p[0],z=road?roadLeg(a,x,roadZ(x)+a.off):p[1];walkTo(a,x,z,sp,dt);if(a.stk>1.5){a.stk=0;a.pi++}else if(road?Math.abs(p[0]-a.x)<1.4:Math.hypot(p[0]-a.x,p[1]-a.z)<.5)a.pi++;return false}
/* close targets are walked at directly while the ground is clear, others by path */
function seek(a,x,z,sp,dt){const d=Math.hypot(x-a.x,z-a.z);const ahead=()=>{const m=Math.min(d,2)/(d||1);return clearLine(a,a.x+(x-a.x)*m,a.z+(z-a.z)*m)};if(!(a.stk>1)&&(d<1.2||(d<24?clearLine(a,x,z):!inG(ci(a.x),cj(a.z))&&ahead()))){a.path=null;return walkTo(a,x,z,sp,dt)}
  a.rp=(a.rp||0)-dt;/* a route is good for as long as the place they are going to stays put */if(a.path&&(a.rp>0||a.gx!==undefined&&Math.hypot(a.gx-x,a.gz-z)<2.5)){along(a,sp,dt);return false}if(pathBudget>=1&&a.rp<=0){pathBudget--;a.rp=2+Math.random();a.gx=x;a.gz=z;if(!goTo(a,clamp(ci(x),0,GN-1),clamp(cj(z),0,GN-1)))a.path=null}if(a.path)along(a,sp,dt);else if(canReach(a,x,z)&&ahead())walkTo(a,x,z,sp,dt);else{a.stk=0;a.wk*=.8}return false}
const nearest=(a,L,R)=>{let b=null,bd=R;for(const o of L){if(o.gone||o.dead||o.hidden)continue;const d=Math.hypot(o.x-a.x,o.z-a.z);if(d<bd){bd=d;b=o}}return b};

/* --- robbers --- */
const thieves=()=>agents.filter(a=>a.kind==='thief'&&!a.gone);
const purse=t=>t.coin?fmt(t.coin)+' coin':fmt(t.q)+' '+GOODS[t.g].n.toLowerCase();
function sendThief(){const L=S.b.filter(b=>okB(b)&&(BLD[b.t].cat==='shop'||b.t==='store'));if(!L.length)return false;const b=pick(L),d=doorOf(b);if(!d)return false;const a=warrior('thief',()=>({fl:F.hood|F.cloak,c:['#2c2622','#1f1b18']})),e=Math.random()<.5;a.x=e?70:-54;a.z=roadZ(a.x);a.hp=2;a.st='sneak';a.shop=b.id;a.sp=1.55;a.off=0;if(!goTo(a,d.i,d.j,d.x,d.z))return false;agents.push(a);return a}
function thiefStep(a,dt){if(a.stun>0){a.stun-=dt;a.act=3;a.wk*=.7;return}
  if(a.st==='sneak'){if(along(a,a.sp,dt)){a.st='pick';a.t=10;const b=byId(a.shop);if(!b){flee(a);return}a.face=bCenter(b);a.seen=1;toast(`A robber is at the ${BLD[b.t].n.toLowerCase()}! Click them to stop it.`,'fire',()=>flyTo(a.x,a.z,22));AUD.bell()}return}
  if(a.st==='pick'){a.wk*=.8;a.act=4;a.ry=turn(a.ry,Math.atan2(a.face[0]-a.x,a.face[1]-a.z),dt*5);a.t-=dt;if(a.t<=0){const gs=Object.keys(GOODS).filter(g=>S.goods[g]>12);if(Math.random()<.55||!gs.length){const c=Math.round(Math.min(S.coin*.06,scale(1.5)));S.coin-=c;a.loot={coin:c}}else{const g=pick(gs),q=Math.round(S.goods[g]*.12);S.goods[g]-=q;a.loot={g,q}}flee(a)}return}
  if(along(a,2.9,dt)){if(a.loot){S.stats.robbed++;toast(`The robber got away with ${purse(a.loot)}.`,'fire');AUD.bad()}a.gone=1}}
function flee(a){a.st='flee';a.act=0;a.fl|=a.loot?F.sack:0;outOfTown(a,a.x>CX?1:-1)}
function hitThief(a){a.seen=1;a.hp--;AUD.place();for(let i=0;i<8;i++)emit(0,a.x,a.y+1,a.z,R1()*2,1,R1()*2,.7,.2,.5,.8,.7,.55);if(a.hp<=0)caught(a,'You');else{a.stun=1.3;say(a,pick(['Oof!','Mercy!','Not the shins!']),1500);if(a.st!=='flee')flee(a)}}
function caught(a,by){if(a.gone)return;a.gone=1;if(sel.agent===a)deselect();const l=a.loot,gaol=countB(S,'gaol'),c=Math.round(scale(.6)*(gaol?2:1));if(l){if(l.coin)S.coin+=l.coin;else S.goods[l.g]+=l.q}S.coin+=c;S.stats.earned+=c;S.renown+=1+S.rank*.5;S.stats.thieves++;AUD.good();pop(a.x,a.y+2,a.z,'+'+fmt(c),'coin');
  toast(`${by} caught the robber${l?' and recovered '+purse(l):''}. ${gaol?'Off to gaol.':'Let go with a warning, for want of a gaol.'} Bounty ${fmt(c)} coin.`,'ren')}
/* guards and soldiers run down any robber they can see */
function chase(a,dt){const T=nearest(a,agents.filter(o=>o.kind==='thief'&&o.seen),24*Math.sqrt(POSTS[S.army.post].watch)+4);if(!T)return false;seek(a,T.x,T.z,a.mount?5.2:3.5,dt);if(Math.hypot(T.x-a.x,T.z-a.z)<1.4)caught(T,a.kind==='guard'?'The guard':'The garrison');return true}
function updateThieves(dt){const E=S.ev;if(S.rank<2||S.t<500)return;if(!E.thief){E.thief=S.t+150+Math.random()*120;return}if(S.t<E.thief||WAR.st||UI.busy())return;
  const safe=S.needs.safe?S.needs.safe.v:Math.min(1,garrisonWatch()/8);E.thief=S.t+(230+Math.random()*220)*(1+safe*.7)*(countB(S,'gaol')?1.4:1)*(S.flags.tomfriend?1.25:1);
  if(S.coin<40)return;const n=S.rank>=7?3:S.rank>=5?2:1;for(let i=0;i<n;i++)setTimeout(()=>sendThief(),i*2500)}

/* --- the garrison on show in peacetime --- */
const showCap=()=>WAR.st?field():[12,20,30][LOOK.q];
function shares(cap){const N=armySize(S),o={};if(!N)return o;const k=Math.min(1,cap/N);for(const t in TROOPS)if(S.army.n[t])o[t]=Math.max(1,Math.floor(S.army.n[t]*k));return o}
function musterPoint(t){const b=S.b.find(b=>b.t===TROOPS[t].at&&b.p>=1)||S.b.find(b=>BLD[b.t].bunk&&b.p>=1),d=b&&doorOf(b);return d?freeSpot(d.x+R1()*6,d.z+R1()*6):freeSpot(CX+R1()*16,CZ+R1()*14)}
function syncTroops(){const want=shares(showCap()),have={};for(const a of agents)if(a.kind==='soldier'&&!a.dead&&!a.gone)(have[a.t]=have[a.t]||[]).push(a);
  for(const t in TROOPS){const L=have[t]||[],n=want[t]||0;while(L.length>n){const a=L.pop();a.gone=1;if(sel.agent===a)deselect()}for(let i=L.length;i<n;i++){const a=troopAgent(t),[x,z]=musterPoint(t);a.x=x;a.z=z;a.st='idle';a.wait=Math.random()*3;agents.push(a)}}}
/* the post you chose: on the east road, along the walls, or out in the streets */
function postSpot(a){const p=S.army.post,R=townR();if(p==='road'){const x=CX+R*.72+R1()*36;return freeSpot(x,roadZ(x)+(Math.random()<.5?-1:1)*(3+Math.random()*16))}
  if(p==='walls'){const L=S.b.filter(b=>b.p>=1&&['wall','pal','gate','watch','bolt'].includes(b.t));if(L.length){const[x,z]=bCenter(pick(L));return freeSpot(x+R1()*8,z+R1()*8)}}return beatSpot()}
/* anywhere a patrol might turn up: a street corner, or somebody's door */
function beatSpot(){const K=Object.keys(S.road).filter(k=>{const i=+k.split(',')[0];return Math.hypot(cellX(i)-CX,cellZ(+k.split(',')[1])-CZ)<townR()});if(K.length&&Math.random()<.5){const[i,j]=pick(K).split(',');return freeSpot(cellX(+i)+R1()*2.4,cellZ(+j)+R1()*2.4)}
  const L=S.b.filter(b=>b.p>=1&&!BLD[b.t].line&&BLD[b.t].cat!=='decor'),d=L.length&&doorOf(pick(L));return d?freeSpot(d.x+R1()*8,d.z+R1()*8):freeSpot(CX+R1()*30,CZ+R1()*30)}
/* the yards round every military building, for drill and standing guard */
function yardSpot(){const L=S.b.filter(b=>b.p>=1&&BLD[b.t].cat==='def'&&!BLD[b.t].line);if(!L.length)return beatSpot();const b=pick(L),[x,z]=bCenter(b),r=Math.max(...BLD[b.t].s)*CELL/2+1.5+Math.random()*4,an=Math.random()*6.283;return freeSpot(x+Math.cos(an)*r,z+Math.sin(an)*r)}
/* of several places, take the one furthest from where every other soldier is or is going */
function quietSpot(a,f){let b=null,bs=-1;const L=agents.filter(o=>o.kind==='soldier'&&o!==a&&o!==a.mate&&!o.dead&&!o.gone);for(let k=0;k<6;k++){const p=f(a);if(!inG(ci(p[0]),cj(p[1])))continue;let m=99;for(const o of L){const q=o.dst||[o.x,o.z];m=Math.min(m,Math.hypot(q[0]-p[0],q[1]-p[1]))}if(m>bs){bs=m;b=p}}return b}
function peaceStep(a,dt){if(chase(a,dt)){a.dst=null;return}const sp=a.mount?2.3:1.35;if(a.path){if(along(a,sp,dt)){a.wait=a.drill?9+Math.random()*9:2.5+Math.random()*6;a.act=0;a.look=Math.random()*6.283}return}
  a.wk*=.85;a.wait-=dt;if(a.drill&&!a.mount)a.act=2;if(a.look!==undefined)a.ry=turn(a.ry,a.look,dt*3);if(a.wait>0||pathBudget<1)return;
  pathBudget--;a.drill=false;a.act=0;const r=Math.random(),town=S.army.post==='town',duty=r<.25?yardSpot:r<(town?1:.6)?beatSpot:postSpot,p=quietSpot(a,duty);if(!p||!goTo(a,ci(p[0]),cj(p[1]),p[0],p[1])){a.wait=2+Math.random()*2;return}
  a.dst=p;a.drill=duty===yardSpot&&Math.random()<.6;
  /* patrols go in twos: bring along whoever is idle close by */
  if(duty===beatSpot&&pathBudget>=1){const m=agents.find(o=>o!==a&&o.kind==='soldier'&&!o.dead&&!o.path&&!o.drill&&!!o.mount===!!a.mount&&Math.hypot(o.x-a.x,o.z-a.z)<7);if(m){const q=freeSpot(p[0]+1.4,p[1]+.8);pathBudget--;if(inG(ci(q[0]),cj(q[1]))&&goTo(m,ci(q[0]),cj(q[1]),q[0],q[1])){m.dst=q;m.act=0;a.mate=m;m.mate=a}}}}

/* --- an attack: warning, fight, reckoning --- */
const foes=()=>agents.filter(a=>a.kind==='raider'&&!a.dead&&!a.gone&&a.st!=='run');
const nextRaid=()=>{S.ev.raid=S.t+850+Math.random()*450};
function warn(goaded){const f=FOES[Math.max(3,S.rank)],host=hostNext();
  if(!goaded&&!host&&S.flags.tomfriend&&Math.random()<.35){nextRaid();toast('Black Tom\'s people turned a raiding party back at the ford.','ren');return}
  plotAttack();WAR.foe=f;WAR.host=host;WAR.str=foeStr(host);WAR.goaded=!!goaded;WAR.st='warn';WAR.t=60+(countB(S,'watch')?20:0)+(countB(S,'bell')?BLD.bell.warn:0);AUD.bell();AUD.horn(0);const toll=Math.round(Math.min(S.coin*.15+30,scale(6)));
  dialog({who:{n:'Sir Josh Wilby',id:'josh',role:'Out of breath'},title:host?'A great host':f.n,text:`"${host?`This is no raid. ${f.n} have raised a great host, bigger than all we have, and it`:f.n+', my lord,'} ${host?'comes':'coming'} from ${sidesText()}. There are ${fmt(heads(roster(WAR.str)))} of them, strength about ${fmt(WAR.str)}. We have ${fmt(armySize(S))} soldiers, strength ${fmt(armyStr())}, and ${fmt(wallStr())} in walls and towers. ${oddsWord(odds(WAR.str))}, I would say. My lookouts count ${foeBrings()} among them. ${host?'They will not be bought off and they will not run early. If they win they will strip half of everything in our stores. ':''}They will be here in ${Math.round(WAR.t)} seconds."`,
    opts:[{l:'Sound the horn',go(){UI.open('army')}},...(goaded||host?[]:[{l:`Pay them ${fmt(toll)} coin to turn back`,cost:{coin:toll},go(){WAR.st='';countAttack();nextRaid();toast('They count it twice and leave whistling.')}}])]})}
function startFight(){const f=WAR.foe;WAR.st='fight';WAR.sacks=null;WAR.fightT=0;WAR.looted=0;WAR.took={coin:0};WAR.max=WAR.str;WAR.cool={volley:0,charge:0};WAR.charge=0;WAR.focus=null;WAR.foes=[];WAR.line=[];WAR.fallen={};AUD.horn(1);AUD.roar(.8);WAR.beat=0;
  if(WAR.col.length)freshColumns();else plotAttack();agents.push(...raiders());clearSiege();planSieges();
  syncTroops();const L=agents.filter(a=>a.kind==='soldier'&&!a.dead&&!a.gone),k={};for(const t in TROOPS)k[t]=S.army.n[t];WAR.ours=0;for(const a of L){enlist(a);k[a.t]--;WAR.ours+=a.hp}WAR.res=k;WAR.resT=2;WAR.ours+=resStr();WAR.oursMax=WAR.ours;WAR.key='';formUp();
  for(const a of agents)if(a.kind==='villager'&&!a.hidden&&a.st!=='home'){a.path=null;a.wait=Math.random()*1.5;a.st='idle'}
  WAR.col.forEach((c,i)=>{const go=()=>flyTo(...colAt(c,linePoint(c)+12,0),62);toast(`${f.n} are at the ${sideOf(c)} edge of the town!`,'fire',go);if(!i)go()})}
/* the strength still waiting behind the field, and how many that is */
const resStr=()=>{let v=0;for(const t in WAR.res)v+=Math.max(0,WAR.res[t])*troopStr(t);return v*armyMul()},resN=()=>{let n=0;for(const t in WAR.res)n+=Math.max(0,WAR.res[t]);return n};
const moreStr=()=>{let v=0;for(const t in WAR.more)v+=WAR.more[t]*FT[t].w;return v*WAR.each},moreN=()=>{let n=0;for(const t in WAR.more)n+=WAR.more[t];return n};
function hurt(a,d,by){a.hp-=d;if(a.hp>0||a.dead)return;a.dead=1;a.hp=0;if(a.men){WAR.fallen[a.t]=(WAR.fallen[a.t]||0)+a.men;a.men=0}a.act=7;a.wk=0;a.path=null;a.fall=30;closeUp(a);if(WAR.focus===a)WAR.focus=null;if(sel.agent===a)deselect();for(let i=0;i<6;i++)emit(0,a.x,a.y+.5,a.z,R1()*2,.7,R1()*2,1,.3,.6,.62,.54,.42)}
/* an arrow does far less than a blade: half of them miss, a shield stops most of the rest, and it takes time to draw another */
const ARROW={hit:.55,k:1.2,shield:.55,cd:1.9};
function strike(a,b,dt,k=1){a.wk*=.7;const far=a.far&&Math.hypot(b.x-a.x,b.z-a.z)>2.6;if(a.far&&!far)k*=.5;if(!far)colOf(a).mel=true;a.act=far?4:2;a.ry=turn(a.ry,Math.atan2(b.x-a.x,b.z-a.z),dt*9);a.cd-=dt;if(a.cd<=0){const c=colOf(a);/* drawn up in line, they loose together */a.cd=far?ranked(c.ph)?ARROW.cd+.1-c.pt%ARROW.cd+Math.random()*.25:ARROW.cd*(.8+Math.random()*.4):.8+Math.random()*.3;k*=(a.kind==='soldier'?WAR.press:WAR.push)||1;const miss=far&&Math.random()>ARROW.hit;if(far)k*=miss?0:ARROW.k*(b.fl&F.shield?ARROW.shield:1);if(b.mount)k*=a.pike||1;if(a.run>.8){k*=b.pike?1.3:3;AUD.clash(near(),1);for(let i=0;i<10;i++)emit(0,b.x,b.y+.5,b.z,R1()*3,1.2,R1()*3,.9,.3,.6,.62,.54,.42)}a.run=0;if(k)hurt(b,(a.kind==='raider'?(WAR.host?HOSTK:1)*DRILLED[Math.max(3,S.rank)]:1)*a.mx*(.4+.6*a.hp/a.mx)*HITK*.95*k,a);if(far){AUD.arrow(near());miss?shoot(a.x,a.y+1.4,a.z,b.x+R1()*2.4,b.y+.05,b.z+R1()*2.4):shoot(a.x,a.y+1.4,a.z,b.x,b.y+1.1,b.z)}else{emit(2,(a.x+b.x)/2,a.y+1.3,(a.z+b.z)/2,R1()*2,1.5,R1()*2,.3,.05,0);if(camDist<90&&Math.random()<.6)AUD.clash(near())}}}
function pickTarget(a){const L=burnable().concat(S.b.filter(b=>b.t==='store'&&okB(b)));let b=null,bd=1e9;for(const o of L){if(o.sacked)continue;const g=doorOf(o);if(!g||!canReach(a,g.x,g.z))continue;const[x,z]=bCenter(o),d=(WAR.goals&&WAR.goals.get(o.id)||0)*Math.min(5,100/WAR.men)+Math.hypot(x-a.x,z-a.z)*(BLD[o.t].cat==='home'?1.35:1)+Math.random()*7;if(d<bd){bd=d;b=o}}return b}
function sack(b){b.siege=0;b.sacked=1;WAR.looted++;const c=Math.round(Math.min(S.coin*.05,scale(1.8)));S.coin-=c;WAR.took.coin+=c;if(burnable().includes(b)){b.fire=100;b.fireT=0;b.well=undefined;staticDirty=true}const[x,z]=bCenter(b);shatter(x,groundY(x,z)+1,z,3,2,3,['#4a3826','#7a5a38','#2a2018'],20);toast(`They broke into the ${BLD[b.t].n.toLowerCase()} and took ${fmt(c)} coin.`,'fire',()=>flyTo(x,z,30))}
/* towers, walls and the castle shoot at anyone inside the bounds */
function towers(dt){WAR.shot-=dt;if(WAR.shot>0)return;WAR.shot=.4;const W=wallStr();if(!W)return;const L=WAR.foes.filter(a=>inReach(a));if(!L.length)return;const T=S.b.filter(b=>okB(b)&&['watch','bolt','treb','gate'].includes(b.t)),b=T.length&&pick(T),f=WAR.focus&&L.includes(WAR.focus)?WAR.focus:b?nearest({x:bCenter(b)[0],z:bCenter(b)[1]},L,1e9):pick(L);hurt(f,W*WALLK*.4);if(b){const[x,z]=bCenter(b),h=Math.min(8,modelFor(b.t,b.l,b.id,0).top*.85);shoot(x,groundY(x,z)+h,z,f.x+R1()*.5,f.y+1,f.z+R1()*.5,b.t==='treb'?3:b.t==='bolt'?2:1)}}
const ORDERS={volley:{n:'Volley',cd:14,d:'Every bow and tower shoots at once'},charge:{n:'Charge',cd:24,d:'Six seconds of double strength, and more for riders'}};
function order(k){if(WAR.st!=='fight'||WAR.cool[k]>0)return;WAR.cool[k]=ORDERS[k].cd;AUD.horn(k==='charge'?1:0);if(k==='charge'){WAR.charge=6;AUD.roar(1);if(WAR.line.some(a=>a.mount))AUD.neigh(1);return}
  const L=WAR.foes.filter(a=>inReach(a)),A=WAR.line.filter(a=>TROOPS[a.t].far);if(!L.length){WAR.cool[k]=2;toast('Nobody is in range yet');return}let p=wallStr()*.02;for(const a of A)p+=a.hp*.12;const c=WAR.focus||pick(L),hit=L.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,16);
  hit.forEach((f,i)=>{for(let k=0;k<4;k++){const s=A.length?pick(A):{x:f.x-14+R1()*4,y:f.y+4,z:f.z-10+R1()*8};shoot(s.x+R1(),s.y+1.4,s.z+R1(),f.x+R1()*.8,f.y+.8,f.z+R1()*.8)}setTimeout(()=>{if(!f.dead)hurt(f,p/hit.length)},700)})}
function hitFoe(a){WAR.focus=a;AUD.place();const n=performance.now();if(n-(WAR.tap||0)<350)return;WAR.tap=n;hurt(a,Math.max(a.mx*(WAR.col.some(c=>c.sap===a)?.3:.08),WAR.max*.002));for(let i=0;i<6;i++)emit(2,a.x,a.y+1.3,a.z,R1()*2,1.5,R1()*2,.35,.05,0)}
/* how loud a thing on the field should be from where the camera hangs */
const near=()=>clamp(1.35-camDist/95,.18,1);
/* drums while an attack is coming and faster while it is on, hooves under any rider, and the drill yard in peacetime */
function warSound(dt){WAR.beat=(WAR.beat||0)-dt;WAR.hoof=(WAR.hoof||0)-dt;WAR.yard=(WAR.yard||0)-dt;AUD.duck(WAR.st==='fight'?.15:WAR.st==='warn'?.4:1);
  if(WAR.st&&WAR.beat<=0){WAR.bn=((WAR.bn||0)+1)%4;const f=WAR.st==='fight';WAR.beat=f?.42:[1.1,.28,.28,1.1][WAR.bn];AUD.drum(f?(WAR.bn?.55:1):.6)}
  if(WAR.hoof<=0){WAR.hoof=.2;let n=0;for(const a of agents)if(a.mount&&!a.dead&&!a.hidden&&a.mount.wk>.4&&Math.hypot(a.x-cam.x,a.z-cam.z)<cam.dist+12)n++;if(n)AUD.hoof(near()*Math.min(1,.35+n*.1),Math.min(3,n))}
  if(WAR.yard<=0){WAR.yard=1.1+Math.random()*.5;if(!WAR.st&&camDist<60&&agents.some(a=>a.drill&&a.act===2&&Math.hypot(a.x-cam.x,a.z-cam.z)<26))AUD.drill(near()*.6)}}
function updateWar(dt){warSound(dt);updateThieves(dt);WAR.syncT-=dt;if(WAR.syncT<=0&&WAR.st!=='fight'){WAR.syncT=1.5;syncTroops();if(WAR.st==='warn')formUp()}if(!WAR.paused)spread(dt);WAR.lit=lerp(WAR.lit,WAR.st==='fight'?1:0,Math.min(1,dt*1.5));if(WAR.st!=='fight')WAR.tl.length=0;
  if(WAR.report&&!UI.busy()){const r=WAR.report;WAR.report=null;dialog(r)}
  if(!WAR.st){if(S.rank<3)return;if(!S.ev.raid){S.ev.raid=S.t+520+Math.random()*200;return}if(S.t>S.ev.raid&&!UI.busy())warn();return}
  if(WAR.st==='warn'){WAR.t-=dt;if(WAR.t<=0)startFight();return}
  if(WAR.st==='ransack'){WAR.t-=dt;if(WAR.t<=0){for(const a of agents)if(a.kind==='raider'&&!a.dead){a.st='run';a.act=0;a.fl|=F.sack;runOff(a)}WAR.st='';WAR.report=WAR.sacks;WAR.sacks=null}return}
  WAR.fightT+=dt*(WAR.col.some(c=>c.ph==='siege')?.3:1);for(const k in WAR.cool)WAR.cool[k]=Math.max(0,WAR.cool[k]-dt);WAR.charge=Math.max(0,WAR.charge-dt);WAR.foes=foes();WAR.line=agents.filter(a=>a.kind==='soldier'&&!a.dead&&a.st==='line');battleTick(dt);towers(dt);
  let f=0;for(const a of WAR.foes)f+=a.hp;{const r=moreStr();WAR.push=f>0?Math.min(4,1+r/f):1;f+=r}WAR.str=f;WAR.ours=WAR.line.reduce((s,a)=>s+a.hp,0);{const r=resStr();WAR.press=WAR.ours>0?Math.min(4,1+r/WAR.ours):1;WAR.ours+=r}
  if(f<=WAR.max*(WAR.host?.2:.33))endFight(true);else if(WAR.looted>=3||WAR.fightT>420)endFight(WAR.looted<1&&(!WAR.host||WAR.ours>=f))}
/* a great host that wins takes half of every good in store, and goes from door to door to do it */
function plunder(){const o=[];for(const g in GOODS){const q=Math.floor(S.goods[g]/2);if(q>0){S.goods[g]-=q;o.push([g,q])}}return o.sort((a,b)=>b[1]-a[1])}
function endFight(won){countAttack();const fell=WAR.men-foes().length-moreN(),fallen=WAR.fallen,ransack=!won&&WAR.host;for(const a of agents){if(a.kind==='raider'&&!a.dead&&ransack){a.st='loot';a.act=0;a.goal=0;a.tg=null;a.path=null}else if(a.kind==='raider'&&!a.dead){a.st='run';a.act=0;runOff(a)}if(a.kind==='soldier'&&a.men){const part=Math.max(0,1-a.hp/a.mx)*.3;fallen[a.t]=(fallen[a.t]||0)+a.men*part;a.men=0;a.st='idle';a.cheer=won&&!a.dead?3+Math.random()*2:0}}
  const heal=.6+(S.b.some(b=>b.t==='infirm'&&okB(b))?BLD.infirm.heal*.7:0),L=[];let lost=0,hurtN=0;for(const t in fallen){const n=Math.min(S.army.n[t],Math.round(fallen[t]*(1-heal)));hurtN+=Math.round(fallen[t]*heal);S.army.n[t]-=n;lost+=n;if(n)L.push(`${n} ${n>1?TROOPS[t].n.toLowerCase():TROOPS[t].one}`)}
  S.stats.lost+=lost;S.b.forEach(b=>{delete b.sacked;delete b.siege});WAR.st='';WAR.focus=null;nextRaid();const list=[];
  if(won){const r=scale((WAR.goaded?6:4)*(WAR.host?2.5:1));S.stats.raids++;S.coin+=r;S.stats.earned+=r;S.renown+=(WAR.host?15:5)*S.rank;addMod('Victory',8,300);AUD.fanfare();AUD.roar(1,1);for(const t in TROOPS)if(TROOPS[t].wins===S.stats.raids)list.push(`That is ${TROOPS[t].wins} attacks driven off. You have earned the right to raise ${TROOPS[t].n.toLowerCase()}.`);list.push(`They dropped ${fmt(r)} coin as they ran.`,`${(WAR.host?15:5)*S.rank} renown for the town.`)}else{addMod('The raid',-8,300);AUD.bad()}
  if(ransack){const P=plunder();if(P.length)list.push(`They took half of everything in your stores: ${P.slice(0,4).map(([g,q])=>fmt(q)+' '+GOODS[g].n.toLowerCase()).join(', ')}${P.length>4?' and more':''}.`)}
  if(WAR.took.coin)list.push(`They carried off ${fmt(WAR.took.coin)} coin from ${WAR.looted} building${WAR.looted>1?'s':''}.`);if(lost)list.push('Lost: '+L.join(', ')+'.');else if(WAR.oursMax)list.push('Not one soldier lost.');if(won)list.push(`${fmt(fell)} of their ${fmt(WAR.men)} fell. The rest ran.`);const holes=S.b.filter(down).length;if(holes)list.push(`The masons are mending ${holes>1?holes+' breaches':'the breach'}. It will take them a minute or so.`);if(hurtN)list.push(`${hurtN} wounded are back on their feet.`);
  WAR.report={who:{n:'Sir Josh Wilby',id:'josh',role:won?'Grinning':'Not grinning'},title:won?WAR.host?'The great host is broken':'Driven off':ransack?'Ransacked':'They broke through',text:won?`"${pick(['Look at them go. One left his boots.','That will be a song by Sunday.','Tidy work. I have seen worse from the King\'s own.'])}"`:`"${pick(['We were too few. Give me more soldiers, or taller towers.','Put the fires out first, my lord. Then we talk about recruiting.'])}"`,list,opts:[{l:won?'Well fought':'We will be ready',go(){}}]};
  if(ransack){WAR.sacks=WAR.report;WAR.report=null;WAR.st='ransack';WAR.t=24;AUD.roar(1);const seeThem=()=>{const a=agents.find(a=>a.st==='loot'&&!a.dead);if(a)flyTo(a.x,a.z,44)};toast('The town has fallen. They are emptying the stores!','fire',seeThem);if(!walkMode)seeThem()}
  UI.dirty();save()}
/* called for each soldier, raider and robber in the crowd loop */
function warStep(a,dt){if(a.dead){a.act=7;a.wk=0;a.fall-=dt;if(a.fall<=0)a.gone=1;a.y=agentY(a.x,a.z);return}if(WAR.paused){a.wk*=.8;return}
  if(a.kind==='thief')thiefStep(a,dt);else if(a.kind==='raider'){if(a.st==='loot')lootStep(a,dt);else if(WAR.st==='fight'||a.st==='run')raiderStep(a,dt);else a.gone=1}else soldierStep(a,dt);
  a.y=agentY(a.x,a.z);const h=a.mount;if(h){const v=Math.min(9,Math.hypot(a.x-h.x,a.z-h.z)/Math.max(dt,.001));h.wk=lerp(h.wk,Math.min(1,v/2.6),Math.min(1,dt*8));h.x=a.x;h.z=a.z;h.y=a.y;h.ry=a.ry;h.ph=a.ph*1.1;a.y+=.74;a.wk=Math.min(a.wk,.02)}}
function clearWar(){clearSiege();WAR.st='';WAR.col=[];AUD.duck(1);WAR.report=null;WAR.focus=null;WAR.syncT=0;shots.length=0}
