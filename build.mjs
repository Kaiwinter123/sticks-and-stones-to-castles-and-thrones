// Joins src/*.js into one self-contained index.html (three.js loads from a CDN).
import fs from 'fs';
const src=fs.readdirSync('src').filter(f=>/^\d.*\.js$/.test(f)).sort().map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n');
if(/<\/script/i.test(src))throw new Error('closing script tag in source');
fs.writeFileSync('index.html',fs.readFileSync('src/index.template.html','utf8').replace('/*SRC*/',()=>src));
console.log('index.html',(fs.statSync('index.html').size/1024).toFixed(0)+' KB');
