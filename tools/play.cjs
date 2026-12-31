// node tools/play.cjs <outdir> <script.js>  : opens the built game and runs the script with {page,shot,log}
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const out=process.argv[2],scr=process.argv[3],[w,h]=(process.env.VP||'1280x720').split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({bypassCSP:!process.env.CSP,viewport:{width:w,height:h},hasTouch:!!process.env.TOUCH,isMobile:!!process.env.TOUCH});const page=await ctx.newPage();let n=0;
page.on('pageerror',e=>{if(n++<8)console.log('PAGEERROR',(e.stack||e.message).slice(0,500))});page.on('console',m=>{if(['error','warning'].includes(m.type())&&n++<14)console.log(m.type(),m.text().slice(0,900))});
await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname==='game.test')return r.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace(/<\/script><\/body>/,m=>process.env.CSP?m:'\nwindow.__noAdapt=1;window.g=s=>eval(s);</script></body>')});if(u.hostname==='cdn.jsdelivr.net')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(__dirname,'../node_modules/three/build',path.basename(u.pathname)))});if(process.env.FONTS&&/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){const css=u.hostname[6]==='g'&&u.pathname==='/css2',f=path.join(process.env.FONTS,css?'fonts.css':path.basename(u.pathname));if(fs.existsSync(f))return r.fulfill({contentType:css?'text/css':'font/woff2',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)})}return r.abort()});
const t=Date.now(),log=(...a)=>console.log(((Date.now()-t)/1000).toFixed(1)+'s',...a);const shot=async k=>{await page.screenshot({path:`${out}/${k}.png`,timeout:60000});log('shot',k)};
await page.goto('https://game.test/?q='+(process.env.Q||'0'));
try{await page.waitForSelector('#title.ready',{timeout:60000,state:'attached'});log('ready')}catch(e){log('NOT READY',await page.textContent('#ldt').catch(()=>''))}
try{await require(path.resolve(scr))({page,shot,log,ctx})}catch(e){log('FAIL',e.message.slice(0,600));await shot('fail').catch(()=>{})}
await b.close()})();
