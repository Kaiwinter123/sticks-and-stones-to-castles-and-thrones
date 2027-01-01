/* ===== ECONOMY SIMULATION (no rendering, runs headless in tools/pace.cjs) ===== */
const CELL=3, GN=118, GX0=-169, GZ0=-169, CX=8, CZ=8;  // build grid: 118x118 cells of 3 m, the green in the middle
const cellX=i=>GX0+(i+.5)*CELL, cellZ=j=>GZ0+(j+.5)*CELL;
let S;
function newState(town){
  const s={v:1,land:2,town:town||'Ashcombe',coin:25,renown:0,rank:1,goods:{},b:[],road:{},pop:2,happy:60,beauty:0,tax:1,up:{},
    q:{done:[],active:[]},flags:{},castle:{stage:0,prog:0,on:false},t:0,clock:.34,mods:[],ach:[],nid:1,favs:[],
    folk:{},stats:{earned:0,sold:0,chop:0,fires:0,raids:0,joust:0,dice:0,favours:0,trades:0,thieves:0,robbed:0,lost:0},ev:{next:300,caravan:0,raid:0,thief:0,att:0,host:3+Math.floor(Math.random()*5)},army:{n:{},tr:{},tp:{},post:'town',rec:0,horse:0},needs:{},shopInfo:{},last:Date.now(),seen:{},first:{},spent:0,keep:{}};
  for(const g in GOODS)s.goods[g]=0; for(const t in TROOPS)s.army.n[t]=s.army.tr[t]=s.army.tp[t]=0; s.goods.wood=30; s.goods.berries=6;
  kingsRoad(s);
  return s;
}
function kingsRoad(s){const row=Math.floor((8-GZ0)/CELL);for(let i=0;i<GN;i++)if(!s.road[i+','+row])s.road[i+','+row]=1}
const countB=(s,t)=>{let n=0;for(const b of s.b)if(b.t===t&&b.p>=1)n++;return n};
const countAll=(s,t)=>{let n=0;for(const b of s.b)if(b.t===t&&!b.ruin)n++;return n};
function upg(k){let v=0;for(const u of UPG)if(S.up[u.id]&&u.f[k])v+=u.f[k];return v+(boost[k]||0)}
let boost={};                                             // lasting bonuses from buildings, refreshed each tick
/* ROOM scales every town's stores alike, whatever its title */
const ROOM=5;
function storeCap(){let c=150;for(const b of S.b)if(b.t==='store'&&b.p>=1)c+=BLD.store.store*Math.pow(2,b.l-1)*(1+(S.rank-1)*.35);return Math.round(c*ROOM*(1+upg('store')))}
function buildCost(t){const d=BLD[t],n=countAll(S,t),o={};
  const k=d.paint||d.line||d.cat==='decor'?1:d.cat==='home'?Math.pow(1.035,n):Math.pow(1.22,n);
  for(const g in d.c)o[g]=Math.ceil(d.c[g]*(g==='coin'?k:Math.min(k,3)));return o}
function maxLevel(t){const d=BLD[t];if(d.lvRank){let m=0;for(const r of d.lvRank)if(S.rank>=r)m++;return m}
  if(d.cat==='decor'||d.max||d.line||t==='gate'||t==='fire'||t==='shrine')return 1;return Math.min(5,2+S.rank-d.rank)}
function upCost(b){const d=BLD[b.t],o={},l=b.l;
  if(b.t==='hut')return [{wood:35,coin:60},{wood:70,stone:50,coin:420},{timber:70,stone:120,coin:6500},{ashlar:110,timber:120,coin:70000}][l-1];
  for(const g in d.c)o[g]=Math.ceil(d.c[g]*(g==='coin'?1.9:1.35)*Math.pow(g==='coin'?3:1.55,l-1));
  if(!o.coin)o.coin=Math.ceil(40*Math.pow(3.2,l-1));return o}
const canPay=c=>{for(const g in c)if((g==='coin'?S.coin:S.goods[g])<c[g])return false;return true};
function pay(c){for(const g in c)if(g==='coin')S.coin-=c[g];else S.goods[g]-=c[g]}
function gain(r){const cap=storeCap();for(const g in r){if(g==='coin'){S.coin+=r.coin;S.stats.earned+=Math.max(0,r.coin)}else if(g==='ren')S.renown+=r.ren;
  else if(g==='happy')addMod('Goodwill',r.happy,600);else if(g==='flag')S.flags[r.flag]=1;else S.goods[g]=Math.min(Math.max(cap,S.goods[g]),S.goods[g]+r[g])}}
function addMod(label,v,secs,key){S.mods.push({label,v,until:S.t+secs,key})}
const modV=k=>{let v=0;for(const m of S.mods)if((m.key||'happy')===k)v+=m.v;return v};
const jobsOf=b=>(BLD[b.t].w||0)*WLV[b.l-1]*(1-upg('work'));
const okB=b=>b.p>=1&&!b.fire&&!b.dmg;
const flow={}; let incomeEMA=0;
const shopPrice=t=>BLD[t].price*(1+upg('price')+shopMul());
function shopMul(){let m=S.castle.stage*.08;for(const b of S.b)if(BLD[b.t].shopMul&&okB(b))m+=BLD[b.t].shopMul;return m}
/* serve n customers at shop b, returns coin taken */
const avail=g=>Math.max(0,S.goods[g]-(S.keep[g]||0));
function serve(b,n){const d=BLD[b.t];let got=0;const mul=(1+upg('price')+shopMul());
  if(d.sells){let left=n;for(const g of d.sells){if(left<=0)break;const q=Math.min(left,avail(g));if(q>0){S.goods[g]-=q;use(g,q);left-=q;got+=q*GOODS[g].p*1.7*mul}}n-=left}
  else{for(const g in d.use)n=Math.min(n,avail(g)/d.use[g]);if(n>0){for(const g in d.use){S.goods[g]-=n*d.use[g];use(g,n*d.use[g])}got=n*d.price*mul}}
  if(n>0){S.coin+=got;S.stats.earned+=got;S.stats.sold+=n;b.took=(b.took||0)+got;tickIncome+=got}
  return got}
let tickIncome=0; const tickFlow={};
function use(g,q){tickFlow[g]=(tickFlow[g]||0)-q}
function make(g,q){tickFlow[g]=(tickFlow[g]||0)+q}
function onBuilt(b){const d=BLD[b.t];if(d.cat!=='decor'&&!S.first[b.t]){S.first[b.t]=1;S.renown+=d.rank*2;b.isFirst=1}else if(d.cat!=='decor'&&!d.line)S.renown+=.15*d.rank}
let staff=1,jobsTotal=0,popCap=0;
function simTick(dt,live){
  S.t+=dt; tickIncome=0; for(const g in tickFlow)tickFlow[g]=0;
  if(S.mods.length)S.mods=S.mods.filter(m=>m.until>S.t);
  const cap=storeCap(), buildK=1+upg('build')+(S.flags.foresters?.1:0);
  let cfaith=0,water=0,safe=0,beauty=0; jobsTotal=0; popCap=2; const bo={};
  const types={};
  for(const b of S.b){const d=BLD[b.t];
    /* a burned-out shell counts for nothing until somebody clears it away */
    if(b.ruin)continue;
    if(b.p<1){b.p=Math.min(1,b.p+dt*buildK/(d.time||1));if(b.p>=1){onBuilt(b);if(live)live.built(b)}continue}
    if(b.upg){b.upT-=dt*buildK;if(b.upT<=0){b.l++;b.upg=0;S.renown+=.4*S.rank;if(live)live.built(b,1)}}
    if(b.dmg&&!(live&&atArms())){b.dmg-=dt;if(b.dmg<=0){b.dmg=0;if(live)live.built(b,1)}}
    beauty+=d.beauty||0; if(d.cap)popCap+=d.cap[b.l-1];
    if(!okB(b))continue;
    jobsTotal+=jobsOf(b); if(d.faith)cfaith+=d.faith*LV[b.l-1]; if(d.water)water+=d.water*LV[b.l-1]; if(d.safe)safe+=d.safe*LV[b.l-1];
    if(d.boost)for(const k in d.boost)bo[k]=d.boost[k];
    if(d.cat==='shop'){(types[b.t]=types[b.t]||[]).push(b)}
  }
  boost=bo; armyTick(dt,live);
  let cob=0;for(const k in S.road)if(S.road[k]===2)cob++; beauty+=Math.min(40,cob*.12); S.beauty=beauty;
  staff=Math.min(1,(S.pop+2)/Math.max(1,jobsTotal));
  const hf=.75+.5*S.happy/100, eff=staff*hf;
  // production
  for(const b of S.b){const d=BLD[b.t];if(!d.out||!okB(b))continue;
    const k=LV[b.l-1]*eff*dt/60*(1+upg(d.cat)+modV(d.cat)); let r=1;
    if(d.in)for(const g in d.in)r=Math.min(r,S.goods[g]/(d.in[g]*k));
    for(const g in d.out){const amt=d.out[g]*k*(1+upg('out_'+g)+(g==='wood'&&S.flags.foresters?.25:0));r=Math.min(r,Math.max(0,cap-S.goods[g])/amt)}
    r=Math.max(0,Math.min(1,r)); b.run=r*staff;
    if(r>0){if(d.in)for(const g in d.in){S.goods[g]-=d.in[g]*k*r;use(g,d.in[g]*k*r)}
      for(const g in d.out){const a=d.out[g]*k*r*(1+upg('out_'+g)+(g==='wood'&&S.flags.foresters?.25:0));S.goods[g]+=a;make(g,a)}}
  }
  // shops
  const trav=RANKS[S.rank-1].trav*(1+upg('trav')+modV('trav'))*(countB(S,'market')?1.25:1);
  const people=S.pop*(.45+S.happy/100*.75)+trav, dm=1+upg('dem');
  const met={food:0,ale:0,clothes:0};
  S.shopInfo={};
  for(const t in types){const d=BLD[t];let tc=0;for(const b of types[t])tc+=d.sc*LV[b.l-1]*staff;
    const dem=people*d.dem*dm;let served=0;
    for(const b of types[t]){const c=d.sc*LV[b.l-1]*staff, rate=Math.min(c,dem*c/Math.max(tc,.01));b.rate=rate;
      const n=rate*dt/60;let ok=1;
      if(live){b.pend=(b.pend||0)+n;const lim=rate*22/60+.5;if(b.pend>lim){const m=b.pend;b.pend=0;const got=serve(b,m);b.ok=got>0?1:0}ok=b.ok===undefined?1:b.ok}
      else{const got=serve(b,n);ok=got>0?1:0;b.ok=ok}
      served+=rate*ok}
    S.shopInfo[t]={dem,cap:tc,served};
    const ful=served/Math.max(1,dem);
    if(d.food||t==='stall')met.food+=ful*(t==='stall'?.45:t==='inn'?.35:.5); if(d.ale)met.ale+=ful*(t==='inn'?.6:.8); if(d.clothes)met.clothes+=ful;
  }
  // needs and mood
  const p=Math.max(4,S.pop), N={};
  N.food={w:22,v:Math.min(1,met.food),l:'Food on sale'}; N.water={w:14,v:Math.min(1,water/p),l:'Clean water'};
  N.beauty={w:10,v:Math.min(1,beauty/(4+p*.09)),l:'Beauty'};
  if(S.rank>=2)N.faith={w:12,v:Math.min(1,cfaith/p),l:'Faith'};
  if(S.rank>=3)N.ale={w:10,v:Math.min(1,met.ale),l:'Ale and cheer'};
  if(S.rank>=4)N.safe={w:12,v:Math.min(1,(safe+garrisonWatch()*6)/p),l:'Safety'};
  if(S.rank>=5)N.clothes={w:10,v:Math.min(1,met.clothes),l:'Good clothes'};
  let a=0,w=0;for(const k in N){a+=N[k].w*N[k].v;w+=N[k].w}
  S.needs=N; const target=Math.max(5,Math.min(100,32+62*a/w+[10,0,-14][S.tax]+modV('happy')+standing()*6));
  S.happy+=(target-S.happy)*Math.min(1,dt/25);
  // population
  if(S.pop<popCap&&S.happy>42)S.pop=Math.min(popCap,S.pop+dt*(.06+S.pop*.0011)*(S.happy/60));
  else if(S.pop>popCap)S.pop=Math.max(popCap,S.pop-dt*.3); else if(S.happy<28&&S.pop>4)S.pop-=dt*.03*S.pop/20;
  const tax=S.pop*[0,.32,.7][S.tax]*(1+(S.rank-1)*.35)*dt/60; S.coin+=tax;S.stats.earned+=tax;tickIncome+=tax;
  if(S.happy>50)S.renown+=(S.happy-50)/50*.16*S.rank*dt/60;
  // castle works
  const C=S.castle; if(C.on){C.prog+=dt*buildK/STAGES[C.stage+1].time;if(C.prog>=1){C.stage++;C.prog=0;C.on=false;if(live)live.castle(C.stage)}}
  const k=Math.min(1,dt/30); incomeEMA+=(tickIncome*60/dt-incomeEMA)*k;
  for(const g in GOODS)flow[g]=(flow[g]||0)+(((tickFlow[g]||0)*60/dt)-(flow[g]||0))*k;
}
/* --- the army --- */
const armySize=s=>{let n=0;for(const t in s.army.n)n+=s.army.n[t];return n};
const inTraining=()=>{let n=0;for(const t in S.army.tr)n+=S.army.tr[t];return n};
function bunks(){let n=S.castle.stage*10;for(const b of S.b)if(BLD[b.t].bunk&&b.p>=1&&!b.fire)n+=Math.round(BLD[b.t].bunk*LV[b.l-1]**.8);return n}
const troopStr=t=>TROOPS[t].str*(1+upg('army')+(TROOPS[t].far?upg('archer')+(S.army.post==='walls'?.25:0):0));
/* everything that lifts the whole army at once */
const armyMul=()=>POSTS[S.army.post].str*(1+.02*S.army.n.banner);
function armyStr(){let v=0;for(const t in TROOPS)v+=S.army.n[t]*troopStr(t);return v*armyMul()}
const ridersN=s=>{let n=0;for(const t in TROOPS)if(TROOPS[t].horse)n+=s.army.n[t];return n};
const knightsN=s=>s.army.n.knight+s.army.n.banner;
/* recruits and horses arrive slowly and wait in the building that finds them */
function poolSum(t,p){let n=0;for(const b of S.b)if(b.t===t&&okB(b))n+=LV[b.l-1]**p;return n}
const poolCap=t=>Math.round(BLD[t].hold*poolSum(t,.8));
const poolRate=t=>BLD[t].rate*poolSum(t,.7)*(t==='office'?.4+S.happy/100:1);
function poolTick(dt){const A=S.army,rc=poolCap('office'),hc=poolCap('stud');if(rc&&A.rec<rc)A.rec=Math.min(rc,A.rec+poolRate('office')*dt/60);
  if(hc&&A.horse<hc){const eat=BLD.stud.in.barley*poolSum('stud',.7)*dt/60,k=Math.min(1,S.goods.barley/eat);if(k>0){S.goods.barley-=eat*k;use('barley',eat*k);A.horse=Math.min(hc,A.horse+poolRate('stud')*k*dt/60)}}}
/* what has to be true before anyone of this kind can be trained at all */
function troopNeeds(t){const d=TROOPS[t],L=[],best=b=>Math.max(0,...S.b.filter(x=>x.t===b&&x.p>=1).map(x=>x.l));
  if(S.rank<d.rank)L.push({l:`Become a ${RANKS[d.rank-1].n.toLowerCase()}`,ok:false});
  L.push({l:d.lv?`${BLD[d.at].n} at level ${d.lv}`:BLD[d.at].n,ok:best(d.at)>=(d.lv||1),go:S.rank>=BLD[d.at].rank?d.at:''});
  if(d.also)L.push({l:BLD[d.also].n,ok:best(d.also)>0,go:S.rank>=BLD[d.also].rank?d.also:''});
  if(d.wins)L.push({l:`Drive off ${d.wins} attacks (${Math.min(d.wins,S.stats.raids)} so far)`,ok:S.stats.raids>=d.wins});return L}
const wages=()=>{let v=0;for(const t in TROOPS)v+=S.army.n[t]*TROOPS[t].pay;return v*(1-upg('wage'))};
const garrisonWatch=()=>armySize(S)*POSTS[S.army.post].watch*.5;
function recruit(t,n){n=Math.floor(+n)||0;const d=TROOPS[t],A=S.army,miss=troopNeeds(t).find(x=>!x.ok),pr=d.from&&TROOPS[d.from];if(miss)return'First: '+miss.l.toLowerCase();
  if(d.max){n=Math.min(n,d.max-A.n[t]-A.tr[t]);if(n<1)return`You already have ${d.max}, and they are proud`}
  if(pr){n=Math.min(n,A.n[d.from]);if(n<1)return`You need a ${pr.one} to promote`}else{n=Math.min(n,bunks()-armySize(S)-inTraining());if(n<1)return'Your army is at its max size. Build or improve a military building';if(d.rec){n=Math.min(n,Math.floor(A.rec));if(n<1)return'No recruits waiting. More will sign up soon'}}
  const h=d.horse&&!(pr&&pr.horse);if(h){n=Math.min(n,Math.floor(A.horse));if(n<1)return'No horses ready. The horse farm breeds them slowly'}
  const c={};for(;n>0;n--){for(const g in d.c)c[g]=d.c[g]*n;if(canPay(c))break}if(n<1)return'You cannot afford that';
  pay(c);if(pr)A.n[d.from]-=n;else if(d.rec)A.rec-=n;if(h)A.horse-=n;A.tr[t]+=n;return''}
function dismiss(t,n){n=Math.min(n,S.army.n[t]);S.army.n[t]-=n;if(TROOPS[t].horse)S.army.horse=Math.min(Math.max(S.army.horse,poolCap('stud')),S.army.horse+n);return n}
let owed=0;
function armyTick(dt,live){const A=S.army;let any=false;poolTick(dt);for(const t in TROOPS){if(A.tr[t]>0){let k=0;for(const b of S.b)if(b.t===TROOPS[t].at&&okB(b))k+=LV[b.l-1]**.6;A.tp[t]+=dt*k/TROOPS[t].time;while(A.tp[t]>=1&&A.tr[t]>0){A.tp[t]--;A.tr[t]--;A.n[t]++;any=true}if(!A.tr[t])A.tp[t]=0}}
  const w=wages()*dt/60;if(w>0){if(S.coin>=w){S.coin-=w;tickIncome-=w;owed=0}else{S.coin=0;owed+=dt;if(owed>25){owed=0;const L=Object.keys(TROOPS).filter(t=>A.n[t]>0).sort((a,b)=>(TROOPS[b].oath||0)-(TROOPS[a].oath||0)||TROOPS[a].pay-TROOPS[b].pay),t=L.pop();if(t){A.n[t]--;if(live)live.desert(t)}}}}
  if(any&&live)live.trained()}
/* word of a strong town travels: a bigger army draws a bigger enemy. The title sets the least they will ever bring */
const might=()=>armyStr()+wallStr()*.55;
function foeRange(){const[a,b]=FOES[Math.max(3,S.rank)].s,p=might(),w=Math.min(.12,S.stats.raids*.01);return[Math.round(Math.max(a,p*(.88+w))),Math.round(Math.max(b,p*(1.04+w)))]}
/* one attack in every seven is a great host, a little stronger than the town it marches on */
const HOSTS=7,hostNext=()=>S.ev.att+1===S.ev.host;
function countAttack(){S.ev.att++;if(S.ev.att>=HOSTS){S.ev.att=0;S.ev.host=1+Math.floor(Math.random()*HOSTS)}}
function foeStr(host){const[a,b]=foeRange();if(host)return Math.round(Math.max(FOES[Math.max(3,S.rank)].s[1],might()*(1.1+Math.random()*.1)));return Math.round((a+(b-a)*Math.random())*(S.flags.tomfoe?1.06:1))}
/* how a fight is likely to go: 1 is even */
const odds=str=>(armyStr()+wallStr()*.55)/Math.max(1,str);
const oddsWord=o=>o>1.7?'You should win easily':o>1.15?'You should hold':o>.85?'It could go either way':o>.45?'You will probably lose':'You will be overrun';
const wallStr=()=>defence()*POSTS[S.army.post].wall;
function defence(){let d=S.castle.stage?STAGES[S.castle.stage].def:0;for(const b of S.b)if(BLD[b.t].def&&okB(b))d+=BLD[b.t].def*(b.l||1);if(S.flags.tomguard)d*=1.3;return Math.round(d)}
/* ranks */
function rankReq(){const r=RANKS[S.rank];if(!r)return null;const o=[];
  o.push({l:`${r.pop} villagers`,v:S.pop,m:r.pop}); o.push({l:`${r.ren} renown`,v:S.renown+(S.spent||0),m:r.ren});
  for(const t in r.need)o.push({l:(r.need[t]>1?r.need[t]+' × ':'')+BLD[t].n,v:countB(S,t),m:r.need[t]});
  if(r.castle)o.push({l:'Castle: '+STAGES[r.castle].n,v:S.castle.stage,m:r.castle}); return o}
const rankReady=()=>{const q=rankReq();return q&&q.every(x=>Math.floor(x.v+1e-6)>=x.m)&&canPay(RANKS[S.rank].c)};
function rankUp(){pay(RANKS[S.rank].c);S.rank++}
/* quests */
/* standing: how far the valley's own folk have come to trust you, 0 to 1 */
function standing(){let n=0;for(const k in S.folk)n+=S.folk[k].t;return Math.min(1,n/1000)}
function goalList(q){const g=q.g||{},o=[];
  for(const t in g.b||{})o.push([(g.b[t]>1?g.b[t]+' × ':'Build ')+BLD[t].n,countB(S,t),g.b[t]]);
  for(const t in g.lv||{})o.push([`${g.lv[t][1]} ${(BLD[t].lvNames||[])[g.lv[t][0]-1]||BLD[t].n} or better`,S.b.filter(b=>b.t===t&&b.l>=g.lv[t][0]).length,g.lv[t][1]]);
  for(const t in g.have||{})o.push([`Bring ${g.have[t]} ${GOODS[t].n.toLowerCase()}`,S.goods[t],g.have[t]]);
  if(g.pop)o.push(['Villagers',S.pop,g.pop]); if(g.happy)o.push(['Mood',S.happy,g.happy]); if(g.castle)o.push(['Raise '+STAGES[g.castle].n,S.castle.stage,g.castle]);
  if(g.army)o.push(['Soldiers',armySize(S),g.army]); if(g.thief)o.push(['Robbers caught',S.stats.thieves,g.thief]); if(g.raid)o.push(['Attacks driven off',S.stats.raids,g.raid]);
  if(g.riders)o.push(['Riders',ridersN(S),g.riders]);if(g.knights)o.push(['Knights',knightsN(S),g.knights]);
  if(g.road)o.push(['Lengths of cobbled street',Object.values(S.road).filter(v=>v===2).length,g.road]);
  if(g.chop)o.push(['Fell trees',S.stats.chop,g.chop]); return o}
const questReady=q=>!q.choice&&goalList(q).every(x=>Math.floor(x[1]+1e-6)>=x[2]);
function questOpen(id){return QUESTS.filter(q=>q.who===id&&q.rank<=S.rank&&!S.q.done.includes(q.id))[0]}
function finishQuest(q,c){if(S.q.done.includes(q.id))return;if(q.g&&q.g.have)pay(q.g.have);if(c&&c.cost)pay(c.cost);gain(c?c.r:q.r);S.q.done.push(q.id);S.q.active=S.q.active.filter(x=>x!==q.id)}
