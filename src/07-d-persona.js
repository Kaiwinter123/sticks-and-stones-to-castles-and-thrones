/* ===== WHO THEY ARE: build, face, age, trade and clothes, all from one seed, so a person always looks the same ===== */
const DYE={undyed:['#b9a88a','#a8967a','#c6b89a','#94866c'],russet:['#7a4a30','#8a5a3c','#6b4632','#5d4433'],madder:['#8a3a2a','#7a2c24','#9a5038','#904238'],weld:['#a3853f','#94793a','#a08a52'],woad:['#4a6a86','#34536f','#5d7f94','#6f8b9b'],green:['#5c6f3c','#6f7f4c','#46583a','#7d8a5c'],walnut:['#54402e','#463728','#65503a'],plum:['#6c4358','#7a4c5c','#59384c'],
  rich:['#7c1420','#1e3a74','#175040','#4c1b56','#7c5216','#123f5a','#5e1a38','#222a52'],hose:['#4c4034','#5b4c3b','#39352f','#6a5a46','#3d4753','#4d5640','#6b4238','#7c6e58'],hide:['#4a3020','#5d3d28','#38261b','#6b4a30','#2c211a'],cloth:['#d9cfb8','#cfc3a8','#e0d8c6','#c5b89c']};
const SKINS=['#d8a583','#cf9874','#e2b797','#c98f6b','#dcae8c','#bd8460','#a8714e','#8a5a3e','#e6c0a2','#c78a68'],HAIRS=['#2e1f15','#3f2a1b','#5a3b24','#7a5230','#99703f','#b98f55','#7c3a1c','#9a4d22','#1a1411','#4c3322'],IRIS=['#5a3d22','#6b4a28','#4a6a7c','#6d8894','#5c7048','#3c2a1a','#7c8a7c'];
/* a trade shows in the clothes, the hands and the back. w: how common, need: a building that gives the work */
const TRADES={
  farm:{w:3,top:['work','tunic'],hat:['straw','straw','','coif'],over:'',dye:['undyed','russet','green','walnut'],boots:.75,dirt:.85,patch:.4,mu:.4,tan:1,tool:'hoe',need:['wheat','barley','veg','sheep','pigs','dairy','orchard','hops']},
  labour:{w:2,top:['work'],hat:['','coif','phryg',''],dye:['undyed','russet','walnut'],boots:.6,dirt:1,patch:.75,mu:.6,tool:'hoe',need:['quarry','clay','mason','iron']},
  wood:{w:1.4,top:['tunic','work'],over:'hoodD',hat:['','phryg'],dye:['green','walnut','russet'],boots:.9,dirt:.6,mu:.7,tool:'axe',need:['wood','saw','lodge']},
  smith:{w:1,top:['work'],over:'bib',leather:1,hat:['coif','',''],dye:['undyed','walnut'],boots:.8,soot:.85,dirt:.35,mu:1,mass:.35,tool:'hammer',need:['smithy','armour','bloom']},
  baker:{w:1,top:['work'],over:'apron',hat:['coif','coif','cap'],dye:['undyed','woad','weld'],mass:.5,dirt:.1,tool:'ladle',need:['bakery','mill','inn','ale']},
  butcher:{w:.8,top:['work'],over:'bib',hat:['coif',''],dye:['madder','undyed'],mass:.55,mu:.6,dirt:.4,tool:'hammer',need:['butcher','tan']},
  craft:{w:1.6,top:['tunic','cote'],over:'jerkin',hat:['phryg','cap','coif','',''],dye:['woad','madder','green','russet','weld'],dirt:.25,tool:'hammer',need:['tailor','weaver','saw','mason','fletch','guild']},
  trader:{w:.9,top:['cote'],over:'hoodD',hat:['chaperon','cap','chaperon'],dye:['woad','madder','plum','green'],fine:1,mass:.45,dirt:.08,tool:'scroll',need:['market','guild','stall']},
  town:{w:3,top:['tunic','cote'],over:['','hoodD','','jerkin'],hat:['','cap','phryg','coif','hood'],dye:['woad','madder','green','russet','weld','plum'],dirt:.35,patch:.15,tool:'broom'},
  poor:{w:1,top:['work','tunic'],over:['','hoodD'],hat:['','hood','coif'],dye:['undyed','walnut','russet'],dirt:1,patch:1,mass:-.75,tool:'broom'},
  rich:{w:0,top:['cote','robe'],over:['cloak','',''],hat:['chaperon','cap','cap'],dye:['rich'],fine:1,dirt:0,tool:'scroll'},
  monk:{w:.35,top:['robe'],over:'hoodD',hat:[''],dye:['walnut'],dirt:.2,tool:'staff',need:['church','shrine','cath','script']}};
function pickTrade(a,r){if(a.trade)return a.trade;if(a.kind!=='villager'&&a.kind!=='traveller')return'town';if(a.kind==='traveller')return r()<.3&&S.rank>3?'trader':r()<.2?'poor':r()<.12?'monk':'town';const rich=S.rank>=5&&r()<.015+.02*S.rank;if(rich)return'rich';let t=0;const L=[];
  for(const k in TRADES){const T=TRADES[k];if(!T.w||a.w&&(k==='monk'||k==='smith'||k==='wood'||k==='butcher'))continue;const n=T.need?S.b.reduce((s,b)=>s+(b.p>=1&&T.need.includes(b.t)),0):1;if(!n)continue;const w=T.w*Math.min(2,.6+n*.4);t+=w;L.push([k,t])}const q=r()*t;return(L.find(x=>q<x[1])||['town'])[0]}
const clr=h=>col(h).clone();
const lookSig=a=>a.kind+(a.cols?a.cols[1].getHex()+a.cols[0].getHex():0)+(a.fl&(F.helm|F.crown|F.jester|F.tonsure|F.redcoat|F.tric|F.bear|F.hood|F.straw|F.coif|F.cloak))+(a.child?1:0);
const hashId=s=>{let h=7;for(const c of s)h=Math.imul(h^c.charCodeAt(0),0x9e3779b1)>>>0;return h/4294967296};
/* the named folk, given the faces and builds their lives have left them. f: age mass muscle female, features -1..1 */
const FACES={
  wilf:{age:.95,m:-.35,st:.55,hair:'bald',beard:'longB',nl:.7,nw:.5,ear:.9,top:'cote',over:'hoodD',head:'',tool:'staff',belt:1,ex:.2,mudd:.6},
  marion:{age:.42,m:.1,mu:.7,top:'kirtleW',over:'apron',leather:1,head:'wimple',jaw:.4,fr:.7,ex:.25,tool:'hammer',dirt:.4},
  agnes:{age:.5,m:.75,top:'kirtleW',over:'apron',head:'coif',hair:'bun',ex:.4,ck:.7,dirt:.15,flour:1},
  osric:{age:.55,m:.95,top:'robe',over:'hoodD',overC:'#4a3725',hair:'tonsure',nw:.6,blem:.8,ex:.6,cross:1,rope:1},
  elspeth:{age:.85,m:-.5,st:.4,top:'kirtle',over:'hood',hair:'loose',nl:.8,hk:.7,chin:.5,ex:-.05,tool:'staff',eye:'#6f8f5a'},
  barty:{age:.5,m:1.1,top:'cote',pat:2,trim:'#c89a34',over:'cloak',overC:'#3a1524',head:'chaperon',hatC:'#23344f',beard:'goatB',nw:.4,blem:.5,ex:.45,chain:1,fine:1},
  josh:{age:.24,m:-.05,mu:.55,hair:'fade',jaw:.45,chin:.35,br:.35,ex:.12,stub:.35,top:'coat',tool:'sword'},
  hob:{age:.38,m:-.3,top:'tunic',pat:3,trim:'#d6a529',head:'jester',hatC:'#2f6b4a',nl:.8,mw:.9,ear:.6,ex:.95},
  tom:{age:.4,mu:.5,top:'tunic',over:'hood',beard:'fullB',scar:1,br:.8,hk:.4,ex:-.5,dirt:.8,boots:1,cloak:1},
  garrick:{age:.46,m:.35,mu:1.3,top:'work',over:'bib',leather:1,beard:'fullB',hair:'crop',br:.6,jaw:.7,nw:.5,soot:1,boots:1,ex:.05,tool:'hammer'},
  isolde:{age:.3,m:-.2,top:'gown',pat:2,trim:'#d8b25a',over:'cloak',overC:'#1a2c54',hair:'braid',head:'circlet',ck:.5,lip:.6,ex:.05,fine:1,eye:'#5f86a4'},
  roland:{age:.34,mu:.7,hair:'shag',beard:'mousB',jaw:.5,chin:.4,ex:.3},
  king:{age:.6,m:.35,top:'robe',pat:2,trim:'#d8a83a',over:'cloak',overC:'#5c0f1e',hair:'shag',beard:'fullB',br:.3,hk:.3,chain:1,fine:1,ex:.05},
  joan:{age:.7,m:.2,top:'kirtle',over:'apron',head:'wimple',ex:.3},perkin:{age:0,m:-.3,fr:1,ear:.9,hair:'shag',ex:.7,dirt:.7,patch:1},wat:{age:.5,mu:.5,top:'work',beard:'fullB',head:'straw',boots:1,ex:-.05,tool:'hoe',dirt:.9},
  hugh:{age:.5,m:.7,mu:1.1,top:'work',beard:'fullB',hair:'recede',nw:.6,ex:.6,boots:1,dirt:.8,tool:'hoe'},cecily:{age:.2,m:-.2,top:'kirtle',hair:'braid',fr:.8,ex:.65,lip:.4},bess:{age:1,m:.1,st:.9,top:'kirtle',over:'hoodD',head:'wimple',ex:.45,nl:.6,chin:.5,tool:'staff'},
  ansel:{age:.6,m:-.4,top:'cote',over:'hoodD',head:'phryg',beard:'goatB',nl:.6,ex:.2,boots:1,dirt:.6,patch:1},marjory:{age:.45,m:.3,top:'kirtle',head:'veil',over:'cloak',ck:.6,ex:-.05,keys:1},tobias:{age:.25,mu:.7,top:'work',over:'jerkin',head:'coif',stub:.7,ex:.3,tool:'hammer',dust:1},
  edith:{age:.78,m:-.3,st:.25,top:'kirtle',over:'cloak',head:'veil',cross:1,ex:.15,tool:'staff'}};
function persona(a){const id=a.id,r=RNG(Math.floor((id?hashId(id):a.seed!==undefined?a.seed:a.seed=Math.random())*1e9)),f=(l,h)=>l+(h-l)*r(),g=()=>(r()+r()+r()-1.5)/1.5,pk=L=>L[Math.floor(r()*L.length)],w=!!a.w,X=FACES[id]||{},child=!!a.child||id==='perkin',mil=a.kind==='soldier'||a.kind==='guard'||a.kind==='raider',lord=a.kind==='lord',fl=a.fl;
  const tr=id||mil||lord?null:pickTrade(a,r),T=TRADES[tr]||{};if(tr)a.trade=tr;const get=(k,d)=>X[k]!==undefined?X[k]:d,first=(v,d)=>Array.isArray(v)?pk(v):v===undefined?d:v;
  let age=child?0:mil?f(.12,.55):r()<.17?f(.72,1):f(.08,.62);age=get('age',lord?.3:age);
  const p={trade:tr,w,child,age,m:get('m',child?f(-.4,.1):Math.max(-.95,Math.min(1.15,g()*.85+(T.mass||0)+(mil?-.05:0)))),mu:get('mu',child?0:Math.max(0,(w?.05:.25)+(T.mu||0)*.8+g()*.35+(mil?.45:0))-(age>.7?.25:0)),fe:w?child?.55:1:child?.35:0,
    st:get('st',age>.72?f(.25,.8):T.mu>.5?f(.05,.2):f(0,.12)),h:child?1:f(.945,1.055)*(w&&!id?.955:1)*(age>.75?.965:1),
    face:{nl:get('nl',g()+age*.25-(child?.9:0)),nw:get('nw',g()),jaw:get('jaw',g()+(mil?.2:0)-(child?.5:0)),chin:get('chin',g()-(child?.7:0)),ck:get('ck',g()),br:get('br',g()-(child?.6:0)+(mil?.2:0)),eye:get('es',g()*.6+(w?.35:0)+(child?.9:0)),lip:get('lip',g()+(w?.35:0)-age*.4),mw:get('mw',g()),ear:get('ear',g()+age*.4),fl:get('fl',g()-(child?.7:0)),sp:get('sp',g()),hk:get('hk',g()*.9+(r()<.18?.5:0)-(child?.6:0)),
      fr:get('fr',r()<(child?.5:.2)?f(.4,1):0),stub:get('stub',w||child?0:r()<.6?f(.25,.9):.1),blem:get('blem',f(.05,.55)+(T.tan?.2:0)),scar:get('scar',!w&&!child&&r()<(mil?.22:.06)?1+Math.floor(r()*2):0)},
    ex:get('ex',f(-.1,.3)),sp:f(.92,1.08),gait:r(),tool:get('tool',T.tool||'broom'),seed:r()};
  /* hair, by age, sex and what the trade can put up with */
  const H=w?age>.6?['bun','bun','braid']:child?['braid','long','loose']:['braid','loose','bun','long','braid']:child?['bowl','shag','crop']:age>.65?['bald','bald','recede','shag','crop']:tr==='rich'||tr==='trader'?['bowl','bowl','long','shag']:mil?['crop','shag','bowl','recede']:['crop','shag','bowl','recede','shag','long','bald'];
  p.hair=get('hair',fl&F.tonsure||tr==='monk'?'tonsure':fl&F.fade?'fade':pk(H));if(id&&w&&!X.hair)p.hair='bun';const wantB=id?CHARS[id]&&CHARS[id].look.beard:mil?fl&F.beard||r()<.3:lord?0:r()<(tr==='monk'?.1:.52);p.beard=w||child?'':get('beard',wantB?pk(age>.6?['fullB','longB','fullB','shortB']:tr==='rich'||tr==='trader'?['goatB','shortB','mousB']:['fullB','shortB','shortB','mousB','goatB','fullB']):'');
  /* the coat of arms the game gives them, or dyes of their own */
  const own=a.cols||[],hexC=c=>typeof c==='string'?clr(c):c,keep=id||mil||lord||a.kind==='thief';let hairC=keep?hexC(own[3]||'#3a2414'):clr(pk(HAIRS));if(!id||age>.6){const grey=Math.max(0,(age-.55+g()*.12)/.4);if(!(id&&X.hair==='fade'))hairC=hairC.clone().lerp(clr(id?'#b9b2a6':pk(['#b5aea4','#d2ccc2','#8f8880'])),Math.min(.95,id?grey*.35:grey))}
  const sk=(id||lord?hexC(own[0]):clr(pk(SKINS))).clone();if(T.tan||mil)sk.multiply(clr('#ecd9c6'));if(w&&!T.tan)sk.lerp(clr('#f0cbb0'),.16);sk.multiplyScalar(.86);
  const dy=k=>clr(pk(DYE[k])),main=keep?hexC(own[1]).clone():dy(pk(T.dye||['russet'])),legs=keep?hexC(own[2]).clone():dy('hose');const fine=X.fine||T.fine||tr==='rich',trimC=X.trim?clr(X.trim):fine?clr(pk(['#c9a040','#b88a30','#d8d0b8','#8c1f2c'])):dy(pk(['weld','madder','woad']));
  if(!id&&!mil&&!lord){const h={};main.getHSL(h);main.offsetHSL(0,0,g()*.035)}
  let over=X.over!==undefined?X.over:first(T.over,'')||'';if(over==='cloak'&&weather.k<.2&&!id&&r()<.4)over='';
  {const h={};hairC=hairC.clone();hairC.getHSL(h);hairC.setHSL(h.h,h.s*.78,h.l*.82)}const lea=dy('hide'),overC=X.overC?clr(X.overC):over==='apron'?X.leather?lea.clone():dy('cloth'):/^bib/.test(over)?clr(pk(['#5d3c26','#4a2f1f'])):over==='jerkin'?r()<.6?lea.clone().multiplyScalar(1.25):dy('russet'):over==='cloak'?fine?dy('rich'):dy(pk(['walnut','russet','green'])):dy(pk(['russet','green','woad','madder','walnut']));if((over==='hood'||over==='hoodD'||mil)&&(id||mil)&&!X.overC&&over!=='jerkin')overC.copy(main).multiplyScalar(.8);
  p.parts=['head','eyes'];const P=p.parts,red=fl&F.redcoat,helm=fl&F.helm,noble=fine||id==='isolde';
  p.steel=helm&&(a.kind==='soldier'||id==='roland'||a.role==='knight'||a.role==='lancer'||a.role==='arms');let top=X.top||(red?'coat':w?noble?'gown':T.tool==='broom'||r()<.4?'kirtle':'kirtleW':child?'tunic':first(T.top,'tunic'));if(lord)top=S.rank>=5?'cote':S.rank>=2?'tunic':'work';if(helm)top='cote';if(tr==='rich'&&w)top='gown';if(a.kind==='thief')top='tunic';
  if(helm){over='surcoat';overC.copy(main)}else if(mil&&!red&&!(fl&F.hood)&&!over)over=r()<.6?'jerkin':'';
  P.push(top);p.top=top;P.push(/^(work|kirtleW)$/.test(top)?'arms':'hands');const longS=/kirtle|gown|robe/.test(top);if(!longS||top==='kirtleW')P.push('hose');const boot=mil||lord||r()<get('boots',T.boots===undefined?.25:T.boots);P.push(boot&&!w?'boots':'shoes');
  if(red)P.push('belts','facings','buttons');else if(!longS||tr==='monk'||id==='osric'||id==='king'){P.push('belt','buckle')}else if(w&&r()<.75&&top!=='gown'&&!/apron|bib/.test(over))P.push('belt');if(top!=='coat'&&!helm&&!(fl&F.hood))P.push('collar');
  if(p.steel)P.push('plate');if(X.chain||tr==='rich'&&!w||tr==='trader'&&r()<.5)P.push('chain');if(X.cross||tr==='monk')P.push('cross');if(X.keys||tr==='trader'||w&&!child&&r()<.18)P.push('keys');
  /* heads: a hat, a hood, linen for a married woman, or nothing at all */
  let head=X.head!==undefined?X.head:first(T.hat,'');if(w&&!id)head=child?'':tr==='farm'&&r()<.55?'straw':age>.4||r()<.45?pk(['wimple','veil','coif','wimple']):noble?'circlet':'';if(child&&!w)head=r()<.3?'phryg':'';if(mil||lord||a.kind==='thief')head='';if(X.head===undefined&&!id&&(fl&F.straw)&&T.tan)head='straw';if(lord&&fl&F.straw)head='straw';
  if((over==='apron'||over==='bib')&&/kirtle/.test(top))over+='K';p.over=over;p.head=head;p.lord=lord;p.wrap=over;
  p.flour=X.flour||tr==='baker';p.fine=!!fine;
  const dirt=child?.6:mil&&!red?.6:red?.22:lord?.15:f(.55,1.1)*(T.dirt===undefined?.3:T.dirt),wool=fine?FB.fine:r()<.35?FB.linen:FB.wool;
  p.look={m:p.m,pal:[[sk,FB.skin],[hairC,FB.hair],[main,helm?FB.mail:X.pat===2||noble&&r()<.5?FB.silk:red?FB.fine:wool],[legs,helm&&p.steel?FB.mail:fine||red?FB.fine:FB.wool],[overC,over==='bib'||over==='jerkin'&&r()<.7||over==='apron'&&X.leather?FB.leather:over==='apron'?FB.linen:fine||helm?FB.fine:FB.wool],[red?clr('#171412'):lea,FB.leather],[p.flour?clr('#e6dfd0'):dy('cloth'),FB.linen],[X.hatC?clr(X.hatC):fine?dy('rich'):head==='cap'||head==='phryg'?dy(pk(['madder','russet','woad','green'])):dy('russet'),FB.wool],[clr(p.steel?'#c3c8cc':'#9b9c9a'),FB.steel],[clr('#d9a441'),FB.brass],[clr(pk(['#6f4e31','#7f5c3a','#5a3f29'])),FB.wood],[X.eye?clr(X.eye):clr(pk(IRIS)),FB.eye],[red?clr('#e6dcc0'):trimC,FB.fine],[clr('#191613'),FB.wool],[clr('#e9e3d2'),FB.linen],[clr(pk(['#b99a5c','#a98a4e','#c4a76a'])),FB.straw]],
    trim:X.trim||fine?1:!mil&&r()<.16&&dirt<.6?.8:0,pat:X.pat!==undefined?X.pat:(tr==="rich"||!tr&&noble)&&r()<.6||noble&&r()<.12?2:!mil&&!id&&r()<.09?1:0,dirt:get('dirt',dirt),soot:get('soot',T.soot||0),patch:get('patch',r()<(T.patch||0)?1:0),scalp:p.hair==='bald'?.45:p.hair==='recede'?.4:p.hair==='tonsure'?.3:.85,fade:p.hair==='fade'?1:0};
  if(helm){p.look.pal[2][0]=clr('#8b8f93')}if(p.flour)p.look.pal[4][0].lerp(clr('#efe9dc'),.5);
  const Ls=partsOf(a,p,{prop:''});p.hatOn=Ls.some(n=>/^(cap|phryg|chaperon|straw|tric|bear|nasal|kettle|bascinet|coif|veil|crown)$/.test(n));p.wrapEar=Ls.some(n=>/^(wimple|coif|jester|hood|veil|aventail|bascinet)$/.test(n));p.sig=lookSig(a);return p}
function writeLook(D,row,p){const L=p.look,F_=p.face,o=row*LW*4,put=(i,...v)=>{for(let k=0;k<4;k++)D[o+i*4+k]=v[k]||0};L.pal.forEach(([c,t],i)=>put(i,c.r,c.g,c.b,t));put(16,0,p.m,p.mu,p.fe);put(17,p.age,F_.nl,F_.nw,F_.jaw);put(18,F_.chin,F_.ck,F_.br,F_.eye);put(19,F_.lip,F_.mw,F_.ear,F_.fl);put(20,F_.sp,F_.hk,F_.fr,F_.stub);put(21,L.dirt,L.soot,L.patch,p.seed);put(22,L.scalp,L.fade,F_.blem,F_.scar);put(23,L.trim,L.pat,p.hatOn?1:0,p.wrapEar?1:0)}
/* what they have on right now. The flags are the game's own: tools picked up, baskets filled, sacks carried off */
const _parts=[];function partsOf(a,p,m){const fl=a.fl,o=_parts;o.length=0;for(const n of p.parts)o.push(n);let hat='',hide=false;
  if(fl&F.helm){hat=p.steel&&a.t!=='knight'||a.role==='knight'||p.seed<.35?'bascinet':p.seed<.7?'nasal':'kettle';o.push(hat);if(hat!=='nasal'||p.seed>.5)o.push('aventail');hide=true}
  else if(fl&F.tric){o.push('tric');hat='tric'}else if(fl&F.bear){o.push('bear','bearP');hat='bear'}else if(fl&F.crown){o.push('crown');hat='crown'}else if(fl&F.jester){o.push('jester','bells');hide=true}
  else if(p.over==='hood'||fl&F.hood&&a.kind!=='villager'&&!p.head||p.head==='hood'){o.push('hood');hide=true}
  else if(p.head){hat=p.head;o.push(hat);if(hat==='wimple')hide=true;if(hat==='cap'&&p.fine&&p.seed>.4)o.push('feather')}
  if(p.over&&p.over!=='hood')o.push(p.over);if(fl&F.cloak&&p.over!=='cloak'||p.lord&&fl&F.cloak&&p.over!=='cloak')o.push('cloak');if(p.head==='hood'&&p.over==='hoodD')o.splice(o.indexOf('hoodD'),1);
  if(!hide)o.push(p.hair==='bun'&&(hat==='coif'||hat==='veil'||hat==='straw')?'crop':p.hair);
  if(p.beard)o.push(p.beard);
  if(fl&F.spear)o.push('spear');else if(fl&F.tool&&a.act!==4){o.push(a.kind==='soldier'||a.kind==='raider'||a.kind==='thief'?fl&F.long?'bill':a.t==='militia'?'axe':a.kind==='thief'||p.seed<.4&&a.kind==='raider'?'axe':'sword':p.tool)}
  else if(m.prop)o.push(m.prop);else if(p.tool==='staff'&&a.kind==='char')o.push('staff');
  if(fl&F.bow){if(a.t==='xbow'||a.role==='xbow')o.push('crossbow');else o.push('bow','quiver')}if(fl&F.shield)o.push('shield');if(fl&F.basket)o.push('basket');if(fl&F.sack)o.push('sack');if(a.act===3&&a.kind!=='thief')o.push('stool');return o}
