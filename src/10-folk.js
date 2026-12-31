/* ===== VALLEY FOLK: TRUST, WISHES AND SMALL TALK ===== */
const TRUST=[[100,'Like family'],[65,'A friend'],[35,'Good company'],[1,'Acquainted'],[0,'A stranger']],WISH_AT=[1,35,65];
const folkOf=id=>S.folk[id]||(S.folk[id]={t:0,c:0,g:0,w:0});
const trustWord=t=>TRUST.find(x=>t>=x[0])[1];
const addTrust=(id,n)=>{const f=folkOf(id);f.t=Math.min(100,f.t+n)};
const wishOf=f=>{const s=folkOf(f.id);return s.w<3&&s.t>=WISH_AT[s.w]?f.wishes[s.w]:null};
const wishDone=w=>goalList(w).every(x=>Math.floor(x[1]+1e-6)>=x[2]);
const readied=()=>FOLK.filter(f=>S.folk[f.id]&&S.folk[f.id].w>=3);
const giftSize=()=>5+5*S.rank;
/* traders and travellers are on the road about a third of the time once you know them */
const onRoad=f=>f.kind!=='Villager'&&!!S.folk[f.id]&&S.folk[f.id].t>0&&(Math.floor(S.t/420)+FOLK.indexOf(f))%3===0;
/* a quiet mark, seen only from nearby: someone new to greet, or a wish you can see to */
function folkMark(a){const f=CHARS[a.id].folk;if(a.st==='leave'||camDist>58)return'';if(!folkOf(f.id).t)return'<b class="qm">!</b>';const w=wishOf(f);return w&&wishDone(w)?'<b class="qm rd">?</b>':''}
function folkTravel(a){const f=CHARS[a.id].folk,away=onRoad(f);
  if(a.st==='leave'){if(!a.path)a.gone=1;return true}
  if(away&&!a.talk){a.st='leave';a.act=0;if(!goTo(a,GN-1,roadRow))a.path=[];a.path.push([96,'road']);a.pi=0;return true}return false}
function folkArrive(a){if(folkOf(a.id).t&&CHARS[a.id].folk.kind!=='Villager'&&started){a.x=66;a.z=roadZ(66);const s=charSpot(a.id);if(goTo(a,ci(s.x),cj(s.z),s.x,s.z))return}placeChar(a)}
function talkFolk(a,listen){const f=CHARS[a.id].folk,s=folkOf(f.id),done=()=>{a.talk=0;sel.agent=null;UI.dirty()};
  const who=()=>({n:f.n,id:f.id,role:f.role+'. '+trustWord(s.t)});
  const say=(text,opts,o={})=>dialog({who:who(),text:'"'+text+'"',opts,close:done,...o});
  if(!s.t){const w=who();addTrust(f.id,10);s.c=S.t+120;dialog({who:w,text:'"'+f.meet+'"',opts:[{l:'Good to meet you',go:done}],close:done});return}
  const wish=wishOf(f),ready=wish&&wishDone(wish);
  if(S.t>=s.c){addTrust(f.id,3);s.c=S.t+150}
  if(ready&&!listen){say(wish.t,[{l:wish.g.have?'Here you are':'It is done',go(){if(wish.g.have){if(!canPay(wish.g.have))return done();pay(wish.g.have)}s.w++;addTrust(f.id,15);const r={ren:1+S.rank*s.w,happy:3};gain(r);AUD.good();setTimeout(()=>say(wish.e,[{l:'It was no trouble',go:done}],{reward:r}),60)}},{l:'Not just yet',go:done}],{title:wish.n,goals:goalList(wish)});return}
  const n=giftSize(),g=GOODS[f.gift].n.toLowerCase(),gift=S.t>=s.g&&s.t<100?[{l:`Share ${n} ${g}`,cost:{[f.gift]:n},go(){s.g=S.t+280;addTrust(f.id,6);AUD.good();setTimeout(()=>say(f.thanks,[{l:'You are welcome',go:done}]),60)}}]:[];
  const tier=s.t>=65?2:s.t>=35?1:0,kin=s.t>=100&&s.w>=3,pool=kin?[...f.lines[2],f.end]:f.lines[tier];
  if(wish&&!listen){say(wish.t,[{l:'I will see to it',go:done},{l:'Sit a while',go(){setTimeout(()=>talkFolk(a,1),40)}},...gift],{title:wish.n,goals:goalList(wish)});return}
  let line=pick(pool);if(kin&&!s.told){s.told=1;line=f.end}else for(let k=0;k<6&&line===a.lastLine;k++)line=pick(pool);a.lastLine=line;
  say(line,[{l:'Sit a while',go(){setTimeout(()=>talkFolk(a,1),40)}},...gift,{l:'Farewell',go:done}])}
