/* ===== FAIR PLAY: makes casual cheating awkward =====
   This loads before the rest of the game. It cannot stop someone who reads the source or runs a debugger:
   everything here is on the player's own machine. Anything that must be trusted, such as a shared score, needs a server.

   Our own copies of the browser functions that are handed the town, or that decide time and chance.
   Swapping the page's versions from the console then changes nothing in here. */
const copyOf=o=>globalThis.Object.freeze(globalThis.Object.defineProperties({},globalThis.Object.getOwnPropertyDescriptors(o)));
const Math=copyOf(globalThis.Math),JSON=copyOf(globalThis.JSON),Object=copyOf(globalThis.Object);
const Date=Object.freeze({now:globalThis.Date.now.bind(globalThis.Date)}),performance=Object.freeze({now:globalThis.performance.now.bind(globalThis.performance)}),requestAnimationFrame=globalThis.requestAnimationFrame.bind(globalThis);
/* Saves are scrambled and carry a checksum, so a save edited by hand no longer opens */
const SEAL='S2.',KEYS=[0x5b1d7c3f,0x2e94a861];
function checksum(b,salt){let h=KEYS[0]^salt,k=KEYS[1]^b.length;for(let i=0;i<b.length;i++){h=Math.imul(h^b[i],0x9e3779b1);h^=h>>>15;k=Math.imul(k^b[i]^(h&255),0x85ebca77);k^=k>>>13}
  h=Math.imul(h^(k>>>7),0xc2b2ae35);k=Math.imul(k^(h>>>11),0x27d4eb2f);return[(h^h>>>16)>>>0,(k^k>>>16)>>>0]}
function scramble(b,salt){let a=(salt^KEYS[1])>>>0;const o=new Uint8Array(b.length);for(let i=0;i<b.length;i++){a=(a+0x6d2b79f5)|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);o[i]=b[i]^((t^t>>>14)&255)}return o}
const hex8=n=>n.toString(16).padStart(8,'0');
function sealSave(text){const b=new TextEncoder().encode(text),salt=Math.floor(Math.random()*4294967296)>>>0,c=scramble(b,salt);let s='';for(let i=0;i<c.length;i+=8192)s+=String.fromCharCode(...c.subarray(i,i+8192));return SEAL+hex8(salt)+checksum(b,salt).map(hex8).join('')+'.'+btoa(s)}
/* gives back the save as an object, or null if it was changed or damaged */
function openSave(x){try{
  if(typeof x!=='string')return oldSave(x);x=x.trim();
  if(!x.startsWith(SEAL))return oldSave(JSON.parse(x[0]==='{'?x:new TextDecoder().decode(Uint8Array.from(atob(x),c=>c.charCodeAt(0)))));
  const m=/^S2\.([0-9a-f]{8})([0-9a-f]{16})\.([A-Za-z0-9+/=]+)$/.exec(x);if(!m)return null;const salt=parseInt(m[1],16)>>>0,b=scramble(Uint8Array.from(atob(m[3]),c=>c.charCodeAt(0)),salt);
  return checksum(b,salt).map(hex8).join('')===m[2]?JSON.parse(new TextDecoder().decode(b)):null}catch(e){return null}}
/* towns saved before 1.13 have no seal. They still open, but with no more coin than their own books say they could have earned */
function oldSave(o){if(!o||typeof o!=='object')return null;const e=o.stats&&o.stats.earned;if(typeof o.coin==='number')o.coin=Math.min(o.coin,5000+1.5*(typeof e==='number'&&e>0?e:0));return o}
