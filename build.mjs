// Joins src/*.js into one self-contained index.html (three.js loads from a CDN).
// node build.mjs                    -> index.html, locked down with a Content Security Policy
// node build.mjs --hosted out.html  -> for hosts that add scripts and a policy of their own (claude.ai)
import fs from 'fs';import crypto from 'crypto';
const hosted=process.argv[2]==='--hosted',out=hosted?process.argv[3]:'index.html',hash=(a,d)=>a+'-'+crypto.createHash(a).update(d).digest('base64');
const src=fs.readdirSync('src').filter(f=>/^\d.*\.js$/.test(f)&&!f.startsWith('00')).sort().map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n');
const siege=fs.readFileSync('src/00-siege.js','utf8');                 // painted before three.js arrives, so it is a script of its own
if(/<\/script/i.test(src+siege))throw new Error('closing script tag in source');
// the browser refuses three.js if the CDN ever serves anything but these exact files
const V='0.180.0',cdn=`https://cdn.jsdelivr.net/npm/three@${V}/build/`;
if(JSON.parse(fs.readFileSync('node_modules/three/package.json')).version!==V)throw new Error('run npm install: three '+V+' is needed');
const integrity={};for(const f of['three.module.min.js','three.core.min.js'])integrity[cdn+f]=hash('sha384',fs.readFileSync('node_modules/three/build/'+f));
const map=JSON.stringify({imports:{three:cdn+'three.module.min.js'},integrity});
let html=fs.readFileSync('src/index.template.html','utf8').replace('/*IMPORTMAP*/',()=>map).replace('/*SIEGE*/',()=>siege).replace('/*SRC*/',()=>src);
// only our own inline scripts and three.js may run; the page may not send data anywhere
const inline=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>`'${hash('sha256',m[1])}'`);
const csp=["default-src 'none'",`script-src ${inline.join(' ')} ${cdn}`,"style-src 'unsafe-inline' https://fonts.googleapis.com","font-src https://fonts.gstatic.com","img-src 'self' data:","connect-src 'none'","base-uri 'none'","form-action 'none'"].join('; ');
html=html.replace('<!--CSP-->',()=>hosted?'':`<meta http-equiv="Content-Security-Policy" content="${csp}">`);
fs.writeFileSync(out,html);console.log(out,(fs.statSync(out).size/1024).toFixed(0)+' KB');
