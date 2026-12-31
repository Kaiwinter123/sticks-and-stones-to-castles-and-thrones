// node tools/play.cjs <outdir> tools/fairplay.cjs : the easy ways to cheat must not work, and honest saves must
module.exports=async({page,log})=>{const e=s=>page.evaluate(s=>{try{return g(s)}catch(x){return 'ERR '+x.message}},s);let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;log(v?'ok  ':'FAIL',n,x)};
const go=async()=>{await e("LOOK.volumetric=LOOK.ao=LOOK.bloom=LOOK.shadows=LOOK.grass=0;pxScale=.3;resize();$('#go').click()");await page.waitForTimeout(500);await e('closeModal(1)')};const again=async()=>{await page.reload();await page.waitForSelector('#title.ready',{timeout:60000,state:'attached'})};
const paste=c=>page.evaluate(c=>{g("UI.open('look')");document.querySelector('#ldS').click();document.querySelector('#svT').value=c;document.querySelector('#ldS').click()},c);
await go();ok('town is out of reach of the console',await page.evaluate("typeof S+typeof pay+typeof GOODS")==='undefinedundefinedundefined');
// built-ins swapped from the console
await page.evaluate(()=>{window._o=[JSON.stringify,Math.random,Date.now,Object.keys];JSON.stringify=function(o){if(o&&o.goods)window.__got=o;return _o[0].apply(JSON,arguments)};Object.keys=function(o){if(o&&o.goods)window.__got=o;return _o[3](o)};Math.random=()=>{window.__r=1;return .99};Date.now=()=>_o[2]()+3e7});
await e('S.coin=500;save(1);simTick(.25,live)');ok('swapped built-ins never see the town',await page.evaluate("!window.__got"));ok('swapped clock is ignored',await e('Date.now()<globalThis.Date.now()-1e7'));ok('swapped luck is ignored',await e('Math.random()!==.99'));
await page.evaluate(()=>{[JSON.stringify,Math.random,Date.now,Object.keys]=_o});
// buttons edited with inspect element
await e("S.rank=3;S.b.push({id:900,t:'market',x:22,z:22,r:0,l:1,p:1});townChanged();caravan.on=1;caravan.st='stay';caravan.t=99;caravan.x=20;caravan.deal={};for(const g in GOODS)caravan.deal[g]=1;S.goods.wood=20;S.coin=100;UI.open('trade')");
let r=await page.evaluate(()=>{const b=document.querySelector('[data-s="wood"]');b.dataset.p='1e9';b.setAttribute('data-n','1e9');b.click();return g('S.coin')});ok('edited sell price',r<1000,r);
r=await page.evaluate(()=>{g("S.coin=0;UI.page()");const b=document.querySelector('[data-y="wood"]');b.dataset.p='-1e9';b.click();return g('S.coin')});ok('edited buy price',r===0,r);
r=await page.evaluate(()=>{g("UI.open('ledger')");const b=document.querySelector('[data-t="2"]');b.dataset.t='1e6';b.click();return g('S.tax')});ok('edited tax',r<=2,r);
r=await page.evaluate(()=>{g("S.rank=2;S.renown=1e6;S.coin=1e9;UI.open('guild')");let n=0;for(const b of document.querySelectorAll('[data-u]')){b.disabled=false}const L=[...document.querySelectorAll('[data-u]')].filter(b=>/^At /.test(b.querySelector('.cs').textContent)).map(b=>b.dataset.u);for(const u of L)document.querySelector(`[data-u="${u}"]`).onclick();return[L.length,L.filter(u=>g('S.up')[u]).length]});ok('greyed-out guild secret',r[0]>0&&r[1]===0,r.join());
// old buttons fired again
r=await page.evaluate(()=>{g("closeModal(1);S.coin=0;dialog({text:'x',opts:[{l:'Take it',go(){S.coin+=10}}]})");const b=document.querySelector('#modal [data-i]');for(let i=0;i<50;i++)b.onclick();return g('S.coin')});ok('reward button fired 50 times',r===10,r);
r=await page.evaluate(()=>{g("S.coin=0;selectB(S.b.find(b=>b.id===900))");const b=document.querySelector('#pD'),n=g('S.b.length');b.onclick();for(let i=0;i<20;i++)b.onclick();return[g('S.coin')<=g('BLD.market.c.coin||0'),n-g('S.b.length')]});ok('demolish fired 20 times',r[0]&&r[1]===1,r.join());
ok('errand cannot pay twice',await e("(()=>{const q=QUESTS.find(q=>q.r&&q.r.coin&&!(q.g&&q.g.have));S.coin=0;S.q.done=[];finishQuest(q);const a=S.coin;finishQuest(q);return S.coin===a&&a>0})()"));
// saves
await e("closeModal(1);loadState(newState('Ærling 城'));S.coin=1234;S.goods.wood=7;save(1)");const raw=await page.evaluate(()=>localStorage.getItem('sticks-to-castles-1'));ok('save cannot be read',!/coin/.test(raw)&&!/coin/.test(Buffer.from(raw.split('.')[2],'base64').toString('latin1')));
ok('honest code opens',await e(`(()=>{const o=openSave(sealSave(pack()));return Math.abs(o.coin-S.coin)<.001&&o.town==='Ærling 城'})()`));
r=await e("(()=>{const c=sealSave(pack());let n=0;for(let i=3;i<c.length;i+=Math.ceil(c.length/300)){const x=c[i]==='1'?'2':'1',o=openSave(c.slice(0,i)+x+c.slice(i+1));if(o&&c[i]!==x)n++}return n})()");ok('300 one-letter edits all refused',r===0,r);
await e("S.coin=50");await paste(raw.slice(0,60)+(raw[60]==='A'?'B':'A')+raw.slice(61));ok('edited code refused in the game',await e("S.coin<200&&/changed/.test($('#toasts').innerText)"));await paste(raw);ok('good code loads in the game',await e("Math.abs(S.coin-1234)<40&&S.town==='Ærling 城'"));
const old=await e("(()=>{const o=JSON.parse(pack());o.town='Oldham';o.coin=9e14;o.stats.earned=20000;return JSON.stringify(o)})()");await paste(Buffer.from(old).toString('base64'));r=await e('Math.round(S.coin)');ok('old code opens, stuffed purse trimmed',r>30000&&r<40000&&await e("S.town==='Oldham'"),r);
// across a reload: the old plain save, then a damaged one
await page.evaluate(o=>{g('save=()=>{}')},0).catch(()=>{});await page.addInitScript(o=>{if(sessionStorage.n==='1')localStorage.setItem('sticks-to-castles-1',o);if(sessionStorage.n==='2')localStorage.setItem('sticks-to-castles-1','S2.junk');sessionStorage.n=+(sessionStorage.n||0)+1},JSON.stringify({...JSON.parse(old),coin:900}));
await page.evaluate(()=>sessionStorage.n='1');await again();ok('old town survives the update',await e("S.town==='Oldham'&&S.coin>=900&&S.coin<1100"),await e('S.coin'));await go();await again();ok('damaged save falls back to the spare',await e("S.town==='Oldham'"),await e('S.town'));
log(bad?bad+' FAILED':'ALL PASS')};
