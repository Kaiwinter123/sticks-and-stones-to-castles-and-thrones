// Headless pacing check: a bot plays the economy and reports when each rank is reached.
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../src/01-data.js','utf8')+fs.readFileSync(__dirname+'/../src/02-sim.js','utf8');
const ACT=+process.argv[2]||6, V=process.argv[3];
eval(src+`;S=newState();(${bot})(${ACT},${!!V})`);
function bot(ACT,V){
  const pl=t=>{const c=buildCost(t);if(!canPay(c))return false;pay(c);S.b.push({id:S.nid++,t,l:1,p:0});return true};
  const up=b=>{if(b.upg||b.p<1||b.l>=maxLevel(b.t))return false;const c=upCost(b);if(!canPay(c))return false;pay(c);b.upg=1;b.upT=BLD[b.t].time*1.5*b.l;return true};
  let next=0,want=null,wsince=0,last=0;const log=[];
  const improve=(t,force)=>{const c=buildCost(t);const ex=S.b.filter(b=>b.t===t);const u=ex.filter(b=>!b.upg&&b.p>=1&&b.l<maxLevel(t)).sort((a,b)=>a.l-b.l)[0];
    const pend=ex.some(b=>b.upg||b.p<1);if(pend)return null;
    const full=ex.length&&areaUsed()+BLD[t].s[0]*BLD[t].s[1]*1.4>Math.min(1300,Math.PI*RANKS[S.rank-1].r**2/9*(force?.9:.72));if(full&&!u)return null;if(u&&(full||(ex.length>=1)&&(upCost(u).coin||0)<(c.coin||0)*3.2+50))return{b:u,c:upCost(u)};if(BLD[t].max&&ex.length)return u?{b:u,c:upCost(u)}:null;return{t,c}};
  const producers=g=>Object.keys(BLD).find(t=>BLD[t].out&&BLD[t].out[g]);
  const areaUsed=()=>S.b.reduce((a,b)=>a+(BLD[b.t].line?1:(BLD[b.t].s[0]+.6)*(BLD[b.t].s[1]+.6)),0);
  function choose(){const x=choose0();if(!x||canPay(x.c))return x;const cap=storeCap();
    for(const g in x.c)if(g!=='coin'){if(x.c[g]>cap){const y=improve('store');if(y&&canPay(y.c))return y}
      if(S.goods[g]<x.c[g]&&(flow[g]||0)<x.c[g]/12){let t=producers(g);for(let k=0;k<2;k++)if(BLD[t].in&&countAll(S,t))for(const i in BLD[t].in)if(S.goods[i]<cap*.04){t=producers(i);break}
        const y=improve(t,1);if(y&&canPay(y.c))return y}}
    if(want===(x.t||x.b)){if(sinceW++>40){sinceW=0;return choose0(1)}}else{want=x.t||x.b;sinceW=0}return x}
  let sinceW=0;const T0=Date.now();
  function choose0(skip){
    const tries=[];const cap=storeCap();const R=RANKS[S.rank];
    const need=(t,n=1)=>{if(BLD[t].rank<=S.rank&&countAll(S,t)<n)tries.push({t,c:buildCost(t)})};
    if(S.rank==1){need('forager');need('stall');need('hut',2);need('wood');need('veg');need('well')}
    if(S.rank>=2){need('quarry');need('shrine')}
    if(tries.length)return tries[0];
    const goal=(R?R.pop:2200)*1.15;if((S.pop>popCap*.93)&&(staff<1||popCap<goal)&&(S.b.length%3||S.goods.wood>60||S.rank<2)){const x=S.b.filter(b=>b.t==='hut'&&b.p>=1&&!b.upg&&b.l<maxLevel('hut')).sort((a,b)=>a.l-b.l)[0];
      const n=S.b.filter(b=>b.t==='hut'&&(b.p<1||b.upg)).length;if(n<3){const hc=buildCost('hut');const y=x&&(countAll(S,'hut')>=8+S.rank*5)?{b:x,c:upCost(x)}:countAll(S,'hut')<70&&areaUsed()<Math.min(1300,Math.PI*RANKS[S.rank-1].r**2/9*.72)?{t:'hut',c:hc}:x?{b:x,c:upCost(x)}:null;if(y)return y}}
    if(staff<.85&&S.pop<popCap-2)return null;
    if(!skip){if(S.needs.water&&S.needs.water.v<.8){const y=improve(S.rank>=6?'fountain':'well',1);if(y)return y}
    if(S.needs.faith&&S.needs.faith.v<.8){const y=S.rank>=3?improve('church',1):{t:'shrine',c:buildCost('shrine')};if(y)return y}
    if(S.needs.safe&&S.needs.safe.v<.8){const y=improve('watch',1);if(y)return y}
    if(S.needs.beauty.v<.8)return{t:S.rank>=6?'statue':S.rank>=3?'banner':'flowers',c:buildCost(S.rank>=6?'statue':S.rank>=3?'banner':'flowers')}}
    const shops=Object.keys(BLD).filter(t=>BLD[t].cat==='shop'&&BLD[t].rank<=S.rank);
    // inputs lacking
    const needg={};for(const t of shops){if(!countAll(S,t)||!S.shopInfo[t])continue;const d=BLD[t];if(d.use)for(const g in d.use)if(S.goods[g]<cap*.04)needg[g]=1;if(d.sells&&d.sells.every(g=>S.goods[g]<3))needg[['fish','veg','berries'][Math.random()*3|0]]=1}
    for(const g in R?R.c:{})if(g!=='coin'&&S.goods[g]<R.c[g]&&flow[g]<R.c[g]/25)needg[g]=1;
    const CS=STAGES[S.castle.stage+1];if(CS&&CS.rank<=S.rank)for(const g in CS.c)if(g!=='coin'&&S.goods[g]<CS.c[g]&&flow[g]<CS.c[g]/30)needg[g]=1;
    for(const g of ['wood','stone','timber'])if(S.goods[g]<cap*.05)needg[g]=1;
    for(const g in needg){let t=producers(g);if(BLD[t].rank>S.rank)continue;const d=BLD[t];if(d.in&&countAll(S,t))for(const i in d.in)if(S.goods[i]<cap*.04){t=producers(i)}const x=improve(t,1);if(x){tries.push(x);}}
    for(const t of shops){const i=S.shopInfo[t];if(!countAll(S,t)||(i&&i.cap<i.dem*.9)){const x=improve(t);if(x)tries.push(x)}}
    if(R)for(const t in R.need)if(countAll(S,t)<R.need[t])tries.push({t,c:buildCost(t)});
    // storage for anything too large
    let big=0;for(const x of tries.concat(R?[{c:R.c}]:[],CS&&CS.rank<=S.rank?[{c:CS.c}]:[]))for(const g in x.c)if(g!=='coin')big=Math.max(big,x.c[g]);
    if(big>cap){const x=improve('store');if(x)return x}
    const f=tries.filter(x=>Object.keys(x.c).every(g=>g==='coin'||x.c[g]<=cap)&&(x.c.coin||0)<Math.max(200,incomeEMA*(R&&R.need[x.t]?60:14)));
    if(V&&S.rank==6&&!f[0]&&!globalThis.dbg){globalThis.dbg=(globalThis.dbg||0)+1;console.log('DBG',JSON.stringify(tries),cap,incomeEMA)}
    f.sort((a,b)=>(a.c.coin||0)-(b.c.coin||0));return f[0]}
  for(let sec=0;sec<3600*30;sec+=2){if(sec%200==0&&Date.now()-T0>45000){console.log('wall clock limit at',(sec/3600).toFixed(1)+'h',Object.entries(S.b.reduce((a,b)=>(a[b.t]=(a[b.t]||0)+1,a),{})).join(' '));break}simTick(2,null);
    if(S.rank<=2&&sec%4==0){if(S.goods.wood<60){S.goods.wood+=3;S.stats.chop++}else S.goods.stone+=1}
    if(sec>=next){next=sec+ACT;
      for(const id in CHARS){const q=questOpen(id);if(q&&CHARS[id].rank<=S.rank){if(q.choice)finishQuest(q,q.choice.find(c=>canPay(c.cost||{}))||q.choice[2]||q.choice[0]);else if(questReady(q))finishQuest(q)}}
      for(const u of UPG)if(!S.up[u.id]&&u.rank<=S.rank&&S.renown-u.ren>=0&&S.coin>u.c*1.5){S.renown-=u.ren;S.spent=(S.spent||0)+u.ren;S.coin-=u.c;S.up[u.id]=1;break}
      const CS=STAGES[S.castle.stage+1];if(CS&&!S.castle.on&&CS.rank<=S.rank&&canPay(CS.c)){pay(CS.c);S.castle.on=true}
      if(rankReady()){rankUp();log.push([S.rank,sec/3600]);console.log(RANKS[S.rank-1].n.padEnd(15),(sec/3600).toFixed(2)+'h','(+'+((sec-last)/60).toFixed(0)+'m)','pop',S.pop|0,'inc/min',incomeEMA|0,'happy',S.happy|0,'ren',S.renown+(S.spent||0),'b',S.b.length,'cells',areaUsed()|0,'cap',storeCap());last=sec}
      if(S.castle.stage>=5){console.log('ROYAL CASTLE',(sec/3600).toFixed(2)+'h','inc',incomeEMA|0,'pop',S.pop|0,'quests',S.q.done.length+'/'+QUESTS.length,'cells',areaUsed()|0,'b',S.b.length);return}
      S.keep={};const RR=RANKS[S.rank];for(const o of [RR&&RR.c,CS&&CS.rank<=S.rank&&!S.castle.on&&CS.c])if(o)for(const g in o)if(g!=='coin'&&(!RR||S.pop>RR.pop*.8))S.keep[g]=Math.max(S.keep[g]||0,Math.min(o[g],storeCap()));
      const x=choose();if(x&&canPay(x.c)){if(x.t)pl(x.t);else up(x.b)}
      if(V&&sec%600<ACT)console.log((sec/60|0)+'m','r'+S.rank,'coin',S.coin|0,'inc',incomeEMA|0,'pop',(S.pop|0)+'/'+popCap,'staff',staff.toFixed(2),'hap',S.happy|0,'ren',S.renown|0,'want',x?(x.t||('+'+x.b.t))+JSON.stringify(x.c):'-','cap',storeCap(), rankReq()?rankReq().filter(q=>q.v<q.m).map(q=>q.l).join('; '):'',Object.entries(S.goods).map(([k,v])=>k+':'+(v|0)).join(' '))
    }}
  console.log('NOT FINISHED rank',S.rank,'coin',S.coin|0,'inc',incomeEMA|0,'castle',S.castle.stage,rankReq()&&rankReq().filter(q=>q.v<q.m).map(q=>q.l),S.goods);
}
