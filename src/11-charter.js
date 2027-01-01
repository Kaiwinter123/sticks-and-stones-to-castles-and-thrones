/* ===== CHARTERS =====
   What the next title asks for, how to get each part of it, and what it unlocks.
   The card at the top left, the Charter page and the unlock scene all read from here. */
const catName=k=>CATS.find(c=>c[0]===k)[1];
const unlocksAt=r=>Object.values(BLD).filter(b=>b.rank===r);
function unlockExtras(r){const L=[`Your land grows from ${RANKS[r-2].r} to ${RANKS[r-1].r} paces from the green.`],h=BLD.hut.lvRank.indexOf(r),c=STAGES.find(c=>c.rank===r);
  if(h>0)L.push(`Dwellings can grow into a ${BLD.hut.lvNames[h].toLowerCase()}, with room for ${BLD.hut.cap[h]}.`);
  const men=Object.keys(TROOPS).filter(t=>TROOPS[t].rank===r).map(t=>TROOPS[t].n.toLowerCase());if(men.length)L.push(`Soldiers to work toward: ${men.join(', ')}.`);
  if(c)L.push(`The castle can become a ${c.n.toLowerCase()}.`);L.push('Most older buildings can be improved one level further.');return L}
const seenNew=new Set();
/* new: opened by the current title, and neither built nor looked at yet */
/* open to you, and not one of them standing or going up in this town */
const unbuilt=d=>d.rank<=S.rank&&!d.paint&&!countAll(S,d.id),unbuiltIn=c=>Object.values(BLD).filter(d=>d.cat===c&&unbuilt(d)).length;
const isNew=d=>S.rank>1&&d.rank===S.rank&&!S.first[d.id]&&!seenNew.has(d.id)&&!countAll(S,d.id);
const newIn=c=>Object.values(BLD).filter(d=>d.cat===c&&isNew(d)).length;
function showShelf(cat,id){closeModal(1);if(build)cancelBuild();UI.cat=cat;UI.shelf(true);const c=id&&$(`#cards [data-b="${id}"]`);if(c){c.classList.add('want');c.scrollIntoView({block:'nearest',inline:'center'})}else $('#cards').scrollLeft=0;
  const t=$('#tabs .on');if(t)t.scrollIntoView({block:'nearest',inline:'nearest'})}
function showCastle(){closeModal(1);UI.shelf(false);sel.castle=true;flyTo(CASTLE.x,CASTLE.z+8,62);UI.panel()}
const minutes=m=>m<1.5?'about a minute':m<90?`about ${Math.round(m)} minutes`:`about ${Math.round(m/60)} hours`;
/* each step: what, how far along, how to do it, and a button that takes you there. wait means it is already coming */
function charterSteps(){const nx=RANKS[S.rank];if(!nx)return[];const cap=storeCap(),out=[];
  const add=(o)=>{o.ok=Math.floor(o.v+1e-6)>=o.m;if(o.ok){o.how='Done';o.go=null;o.wait=false}out.push(o)};
  for(const t in nx.need){const d=BLD[t],have=countB(S,t),m=nx.need[t],under=countAll(S,t)-have;
    add({k:t,l:`Build ${m>1?m+' × ':'a '}${d.n.toLowerCase()}`.replace(/ a ([aeiou])/,' an $1'),v:have,m,wait:have+under>=m,how:have+under>=m?'The builders are at work on it.':`${canPay(buildCost(t))?'You can afford one now':'Gather what it costs'}. It is under ${catName(d.cat)}.`,cost:have+under>=m?null:buildCost(t),go:['Show me',()=>showShelf(d.cat,t)]})}
  const room=Math.floor(popCap-S.pop);
  add({k:'pop',l:`Have ${fmt(nx.pop)} villagers`,v:S.pop,m:nx.pop,wait:popCap>=nx.pop&&S.happy>42,how:S.happy<=42?'Nobody will move in while the mood is this low. The Ledger shows what folk are missing.':popCap>=nx.pop?'There are beds enough. More people are on their way.':`${room<1?'Every bed is taken':'You have '+room+' free bed'+(room>1?'s':'')}. You need beds for ${fmt(Math.ceil(nx.pop-popCap))} more. Build dwellings, or click one to improve it.`,go:S.happy<=42?['Open Ledger',()=>UI.open('ledger')]:['Show me',()=>showShelf('home','hut')]});
  if(nx.castle){const C=S.castle;add({k:'castle',l:`Raise the castle to a ${STAGES[nx.castle].n.toLowerCase()}`,v:C.stage,m:nx.castle,wait:!!C.on,how:C.on?`Work is under way, ${Math.floor(C.prog*100)}% done.`:'Click the castle hill north of the town and begin the works.',cost:C.on?null:STAGES[C.stage+1]&&STAGES[C.stage+1].c,go:['Show me',showCastle]})}
  for(const g in nx.c)if(g!=='coin'){const m=nx.c[g],v=S.goods[g],n=GOODS[g].n.toLowerCase(),mk=Object.values(BLD).find(b=>b.out&&b.out[g]),f=flow[g]||0;let how,go,wait=false;
    if(cap<m){how=`Your stores only hold ${fmt(cap)}. Build a storehouse, or click one to improve it.`;go=['Show me',()=>showShelf('civic','store')]}
    else if(mk&&!countAll(S,mk.id)){how=(g==='wood'?'Click trees to fell them, or build a woodcutter':`Made by the ${mk.n.toLowerCase()}. It is under ${catName(mk.cat)}`)+'.';go=['Show me',()=>showShelf(mk.cat,mk.id)]}
    else if(f>.3){how=`${fmt(f)} more every minute. Ready in ${minutes((m-v)/f)}.`;wait=true;go=null}
    else{how='It is being used or sold as fast as it is made. Build more, or keep some back in the Ledger.';go=['Open Ledger',()=>UI.open('ledger')]}
    add({k:g,l:`Save ${fmt(m)} ${n}`,v,m,wait,how,go,pay:1})}
  if(nx.c.coin){const m=nx.c.coin,i=incomeEMA;add({k:'coin',l:`Save ${fmt(m)} coin`,v:S.coin,m,wait:i>.5,how:i>.5?`${fmt(i)} more every minute. Ready in ${minutes((m-S.coin)/i)}.`:'Open shops and keep them stocked. Travellers on the road will buy.',go:i>.5?null:['Show me',()=>showShelf('shop')],pay:1})}
  add({k:'ren',l:`Earn ${fmt(nx.ren)} renown`,v:S.renown+(S.spent||0),m:nx.ren,how:'Finish errands, raise a kind of building you have never built, and keep folk content.',go:['See who needs you',()=>UI.open('people')]});
  return out}
const nextStep=L=>L.find(x=>!x.ok&&!x.wait)||L.find(x=>!x.ok);
const stepsPct=L=>L.length?Math.floor(L.reduce((a,x)=>a+(x.ok?1:Math.min(1,x.v/x.m)),0)/L.length*100):100;
const pictures=L=>`<div class="pics">${L.map(d=>`<span title="${esc(d.d)}"><img src="${THUMB[d.id]||''}" alt="">${d.n}</span>`).join('')}</div>`;
/* the card at the top left. Text is set in place, never rebuilt, so a click cannot be lost halfway */
const put=(q,t)=>{const e=$(q);if(e.textContent!==t)e.textContent=t};
function charterCard(){const e=$('#up'),nx=RANKS[S.rank];e.hidden=!nx;if(!nx)return;const L=charterSteps(),n=L.filter(x=>x.ok).length,rd=rankReady(),s=nextStep(L),name=nx.n.toLowerCase();
  e.classList.toggle('rd',rd);put('#upN',rd?`Become a ${name}`:`Next title: ${nx.n}`);put('#upC',rd?'Everything is ready. Click to claim your charter.':`${n} of ${L.length} steps done`);put('#upS',rd||!s?'':s.l);put('#upV',rd||!s?'':s.m>1?`${fmt(Math.min(s.v,s.m))} / ${fmt(s.m)}`:s.wait?'under way':'');$('#upB').style.width=stepsPct(L)+'%';
  /* say so when a step is finished. A freshly loaded town, or a new title, starts the list again quietly */
  const now=new Set(L.filter(x=>x.ok&&!x.pay).map(x=>x.k)),W=charterCard;if(W.s!==S||W.r!==S.rank){W.s=S;W.r=S.rank;W.done=now;W.rd=rd;return}
  for(const x of L)if(now.has(x.k)&&!W.done.has(x.k)){W.done.add(x.k);if(!rd)toast(`Step done: ${x.l.toLowerCase()}. ${n} of ${L.length} for ${name}.`,'ren',()=>UI.open('town'))}
  if(rd&&!W.rd){W.rd=true;AUD.fanfare();toast(`You are ready to become a ${name}`,'ren',()=>UI.open('town'))}else if(!rd)W.rd=false}
function charterPage(e){const r=RANKS[S.rank-1],nx=RANKS[S.rank],L=charterSteps(),rd=rankReady(),n=L.filter(x=>x.ok).length,left=L.length-n,nm=nx&&nx.n.toLowerCase();
  const later=RANKS.map((x,i)=>i+1).filter(i=>i>S.rank+1&&unlocksAt(i).length);
  e.innerHTML=`<h1>${esc(S.town)}</h1><p class="role">${r.n}. You are its ${r.t.toLowerCase()}.</p>
  <ol class="path" aria-label="Titles">${RANKS.map((x,i)=>`<li class="${i<S.rank?'on':''} ${i===S.rank-1?'now':''} ${i===S.rank?'nx':''}" ${i===S.rank-1?'aria-current="step"':''}><i></i>${x.n}</li>`).join('')}</ol>
  ${nx?`<section class="goal"><h2>Next: ${nm}</h2><div class="barr big"><i style="width:${stepsPct(L)}%"></i></div><p><b>${n} of ${L.length} steps done.</b> ${rd?'The King will hear you.':`Finish the rest, then claim your charter here.`}</p>
  <button class="btn pri wide" id="rk" ${rd?'':'disabled'}><span>${rd?`Become a ${nm}`:`${left} step${left===1?'':'s'} to go`}</span><span class="cs">${priceTag(nx.c)}</span></button></section>
  <h2>How to get there</h2><ol class="steps">${L.map((x,i)=>`<li class="${x.ok?'ok':x.wait?'wait':''}"><b>${esc(x.l)}</b><em>${x.ok?'Done':x.m>1?`${fmt(Math.min(x.v,x.m))} / ${fmt(x.m)}`:x.wait?'Under way':'To do'}</em>${x.ok?'':`${x.m>1?`<div class="barr"><i style="width:${Math.min(100,x.v/x.m*100)}%"></i></div>`:''}<p>${esc(x.how)}</p>${x.cost||x.go?`<div class="do"><span class="cs">${x.cost?priceTag(x.cost):''}</span>${x.go?`<button class="btn sm" data-step="${i}">${x.go[0]}</button>`:''}</div>`:''}`}</li>`).join('')}</ol>
  <h2>What you unlock as a ${nm}</h2>${unlocksAt(S.rank+1).length?pictures(unlocksAt(S.rank+1)):''}<ul>${unlockExtras(S.rank+1).map(t=>`<li>${t}</li>`).join('')}</ul>`:'<h2>The royal seat</h2><p>There is no higher charter. Finish the castle, please your people and build as you like.</p>'}
  ${later.length?`<h2>Further down the road</h2><dl class="later">${later.map(i=>`<dt>${RANKS[i-1].n}</dt><dd>${unlocksAt(i).map(b=>b.n).join(', ')}</dd>`).join('')}</dl>`:''}`;
  const b=$('#rk');if(b)b.onclick=()=>{closeModal(1);doRankUp()};e.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{AUD.click();L[+b.dataset.step].go[1]()})}
/* the moment a title is won: every new building, with its picture */
function unlockScene(){const r=RANKS[S.rank-1],nu=unlocksAt(S.rank),n=nu.filter(b=>b.cat!=='decor').length,cat=CATS.map(c=>c[0]).sort((a,b)=>newIn(b)-newIn(a))[0];
  dialog({wide:1,who:{n:`${S.town}, ${r.n.toLowerCase()}`,role:'You are now '+r.t,crest:1},title:nu.length?`${nu.length} new things to build`:'The highest title in the land',text:r.txt,pics:nu,list:unlockExtras(S.rank),opts:[...(nu.length?[{l:'Show me the new buildings',go(){showShelf(cat)}}]:[]),{l:nu.length?'Later':'Onward',go(){}}]})}
/* the whole game in a few lines, shown once when a town is started and kept in Settings */
function aimCard(then){S.seen.aim=1;const go=()=>{then&&then()};dialog({who:{crest:1,n:'The aim of the game',role:'It takes ten hours or so. No hurry.'},text:'Turn one campfire into the royal seat of England, and finish the King\'s castle.',
  list:['Build homes, farms and shops, and earn coin.','Follow the card at the top left to earn titles and unlock buildings.','Raise an army, from farm hands to knights, and beat off attackers.','Click fires to throw water, and robbers to stop them.','Walk your own streets, befriend villagers, joust and play dice.'],
  opts:[{l:'Begin',go}],close:go})}
