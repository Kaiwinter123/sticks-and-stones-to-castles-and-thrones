/* ===== PEOPLE AND ANIMALS: one skinned-in-shader crowd, A* paths, daily routines, real purchases ===== */
const F={hood:1,straw:2,coif:4,helm:8,crown:16,jester:32,beard:64,dress:128,basket:256,hair:512,spear:1024,tool:2048,long:4096,cloak:8192,tonsure:16384,sack:32768};
function partGeo(fn){const b=new B(4);fn(b);const P=[],N=[],C=[],V=[],W=[],Q=[];for(const k in b.g){const[sl,px,py,pz,leg,arm,rs,ft]=k.split(':').map(Number),a=b.g[k];for(let i=0;i<a.p.length;i+=3){P.push(a.p[i],a.p[i+1],a.p[i+2]);N.push(a.n[i],a.n[i+1],a.n[i+2]);C.push(a.c[i],a.c[i+1],a.c[i+2]);V.push(px,py,pz);W.push(leg,arm,rs);Q.push(sl,ft)}}
  const g=new THREE.BufferGeometry();const s=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));s('position',P,3);s('normal',N,3);s('color',C,3);s('aPiv',V,3);s('aSw',W,3);s('aSl',Q,2);return g}
const K=(sl,o={})=>[sl,...(o.p||[0,0,0]),o.leg||0,o.arm||0,o.rs||0,o.f||0].join(':');
function humanGeo(){return partGeo(b=>{const W='#ffffff';
  for(const s of[-1,1]){const L={p:[s*.09,.86,0],leg:s};b.lathe(K(2,L),s*.09,.1,0,[[.055,0],[.06,.25],[.075,.45],[.09,.78]],9,W);b.ball(K(4,L),s*.09,.07,.045,.06,.07,.125,'#4a3626',9);b.cyl(K(4,L),s*.09,.08,0,.068,.072,.2,9,'#57402c',0);
    const A={p:[s*.2,1.36,0],arm:-s,rs:s<0?1:.5};b.lathe(K(1,A),s*.235,.98,0,[[.04,0],[.052,.12],[.06,.28],[.075,.38],[.055,.44],[0,.465]],9,W);b.ball(K(0,A),s*.235,.93,.01,.042,.06,.042,W,7)}
  b.lathe(K(1),0,.68,0,[[.205,0],[.18,.12],[.155,.26],[.17,.45],[.2,.62],[.17,.73],[.07,.79]],14,W);b.lathe(K(4),0,.93,0,[[.166,0],[.17,.05]],14,'#4a3220');b.box(K(4),.1,.8,.14,.09,.11,.06,{c:'#6a4a2c'});
  b.lathe(K(1,{f:F.dress}),0,.05,0,[[.32,0],[.27,.25],[.21,.5],[.165,.85]],14,'#e8e8e8');b.lathe(K(4,{f:F.dress}),0,.14,.035,[[.27,0],[.2,.5],[.15,.78]],9,'#e4dcc6',-.75,.75);
  const H=(sl,f)=>K(sl,{f});b.cyl(H(0,0),0,1.42,0,.055,.055,.09,8,W,0);b.ball(H(0,0),0,1.59,.005,.095,.125,.11,W,14);b.ball(H(0,0),0,1.58,.115,.018,.03,.026,'#f2e2d8',6);for(const s of[-1,1]){b.ball(H(4,0),s*.038,1.605,.1,.013,.015,.012,'#1c1510',6);b.ball(H(3,0),s*.038,1.633,.103,.024,.006,.01,W,5);b.ball(H(0,0),s*.095,1.585,0,.016,.03,.02,W,5)}
  b.lathe(H(3,F.hair),0,1.55,-.015,[[.105,-.05],[.112,.04],[.1,.12],[.06,.165],[0,.18]],14,W,.75,5.53);b.ball(H(3,F.hair),0,1.7,.02,.095,.045,.095,W,9);b.lathe(H(3,F.long),0,1.24,-.055,[[.07,0],[.11,.15],[.115,.4]],10,W,1.3,4.98);b.lathe(H(3,F.tonsure),0,1.56,0,[[.112,0],[.118,.06],[.1,.09]],14,W);
  b.lathe(H(3,F.beard),0,1.4,.035,[[.0,0],[.055,.06],[.088,.14],[.09,.17]],10,W,-1.3,1.3);
  b.lathe(H(1,F.hood),0,1.4,-.02,[[.19,-.06],[.13,.03],[.128,.15],[.125,.25],[.08,.34],[0,.38]],14,'#c8c0b8',.75,5.53);b.rod(H(1,F.hood),[0,1.74,-.06],[0,1.6,-.26],.05,'#c8c0b8',7,.015);
  b.lathe(H(4,F.straw),0,1.665,0,[[.25,-.02],[.11,.02],[.1,.1],[.05,.13],[0,.13]],16,'#d6b566');b.lathe(H(4,F.straw),0,1.69,0,[[.114,0],[.112,.03]],14,'#7a3a24');
  b.lathe(H(4,F.coif),0,1.53,-.012,[[.108,-.05],[.116,.05],[.108,.13],[.06,.18],[0,.19]],14,'#ece4d2',.8,5.48);
  b.lathe(H(4,F.helm),0,1.6,0,[[.135,0],[.125,.05],[.1,.13],[.04,.19],[0,.2]],14,'#a9b1b9');b.box(H(4,F.helm),0,1.55,.125,.022,.1,.012,{c:'#a9b1b9'});b.lathe(H(4,F.helm),0,1.36,0,[[.2,0],[.13,.08],[.115,.2]],14,'#7d858d');
  b.lathe(H(4,F.crown),0,1.67,0,[[.108,0],[.115,.06]],14,'#f0bc3c');for(let i=0;i<8;i++){const a=i*.785;b.cyl(H(4,F.crown),Math.sin(a)*.112,1.725,Math.cos(a)*.112,.018,.002,.05,5,'#f0bc3c',0)}
  for(const s of[-1,1]){b.rod(H(s>0?1:2,F.jester),[s*.03,1.68,0],[s*.24,1.74,0],.075,W,8,.02);b.ball(H(4,F.jester),s*.25,1.72,0,.026,.026,.026,'#f0bc3c',6)}b.lathe(H(1,F.jester),0,1.38,0,[[.2,-.02],[.12,.06],[.11,.25],[.09,.32]],12,W,.8,5.48);
  const R={p:[-.2,1.36,0],arm:1,rs:1},Lf={p:[.2,1.36,0],arm:-1,rs:.5};b.lathe(K(4,{...Lf,f:F.basket}),.27,.72,.06,[[.09,0],[.14,.13]],10,'#a8824c');for(let i=0;i<5;i++)b.ball(K(4,{...Lf,f:F.basket}),.27+Math.cos(i*1.3)*.06,.86,.06+Math.sin(i*1.3)*.06,.045,.04,.045,['#c8541e','#d6a75a','#7d9c3e'][i%3],6);
  b.rod(K(4,{...R,f:F.spear}),[-.24,.05,.06],[-.24,2.05,.06],.018,'#6a4a2c');b.cyl(K(4,{...R,f:F.spear}),-.24,2.03,.06,.04,.002,.24,5,'#c0c8d0',0);b.rod(K(4,{...R,f:F.tool}),[-.235,.93,-.05],[-.235,.93,.42],.017,'#7a5a38');b.box(K(4,{...R,f:F.tool}),-.235,.86,.4,.06,.16,.07,{c:'#7d858d'});
  b.lathe(K(1,{f:F.cloak}),0,.3,-.03,[[.3,0],[.25,.4],[.22,.85],[.12,1.12]],12,'#b8b0b0',1.5,4.78);b.ball(K(4,{f:F.sack}),0,1.12,-.27,.2,.26,.17,'#b59f74',9,.12)})}
function beast(o){return partGeo(b=>{const c=o.c,h=o.leg;for(const x of[-1,1])for(const z of[-1,1]){const P={p:[x*o.w*.6,h,z*o.l*.34],leg:x*z};b.lathe(K(o.sl||4,P),x*o.w*.6,0,z*o.l*.34,[[o.t*.8,0],[o.t*.75,h*.4],[o.t*1.4,h]],7,o.lc||c)}
  b.ball(K(o.sl||4),0,h+o.h*.42,0,o.w,o.h*.5,o.l*.52,c,12,o.lump||.05);const hd={p:[0,h+o.h*.6,o.l*.42],rs:2};if(o.neck)b.rod(K(o.sl||4,hd),[0,h+o.h*.5,o.l*.38],[0,h+o.h*.6+o.neck,o.l*.38+o.neck*.55],o.w*.55,c,8,o.w*.36);
  const hy=h+o.h*.6+(o.neck||0),hz=o.l*.5+(o.neck||0)*.55;b.ball(K(4,hd),0,hy,hz,o.hr*.8,o.hr*.85,o.hr*1.35,o.hc||c,9);b.ball(K(4,hd),0,hy-o.hr*.25,hz+o.hr*1.1,o.hr*.5,o.hr*.45,o.hr*.55,o.nc||o.hc||c,7);for(const s of[-1,1]){b.ball(K(4,hd),s*o.hr*.55,hy+o.hr*.25,hz+o.hr*.75,o.hr*.13,o.hr*.13,o.hr*.1,'#120e0a',5);b.ball(K(4,hd),s*o.hr*.85,hy+o.hr*.6,hz-o.hr*.3,o.hr*.32,o.hr*(o.ear||.2),o.hr*.15,o.hc||c,5)}
  b.rod(K(o.sl||4),[0,h+o.h*.6,-o.l*.48],[0,h+o.h*(o.tail||.3),-o.l*.6],o.tt||.03,o.tc||c,5);o.x&&o.x(b,hd,hy,hz)})}
const ANIMALS={
  sheep:{c:'#ede4d2',w:.27,l:.95,h:.62,leg:.32,t:.035,hr:.13,hc:'#3a322c',lc:'#3a322c',lump:.22,sp:.45,snd:'baa'},
  pig:{c:'#d99a84',w:.26,l:1.05,h:.55,leg:.22,t:.045,hr:.16,nc:'#c47a68',ear:.45,sp:.5,snd:'oink'},
  cow:{c:'#7a4a2c',w:.4,l:1.9,h:.95,leg:.62,t:.06,hr:.22,neck:.12,nc:'#d8b8a0',sp:.45,x:(b,hd,y,z)=>{for(const s of[-1,1])b.rod(K(4,hd),[s*.14,y+.15,z-.05],[s*.34,y+.34,z],.03,'#e8dcc0',6,.006)}},
  horse:{c:'#6a4228',w:.33,l:1.75,h:.85,leg:.85,t:.05,hr:.17,neck:.55,ear:.4,tail:-.1,tt:.07,tc:'#1c130c',sp:1,x:(b,hd,y,z)=>{for(let i=0;i<7;i++)b.ball(K(4,hd),0,y+.12-i*.1,z-.16-i*.06,.05,.11,.1,'#1c130c',6)}},
  dog:{c:'#a07a4c',w:.13,l:.62,h:.32,leg:.3,t:.025,hr:.1,neck:.1,ear:.45,tail:1.2,sp:2.2},
  hen:{c:'#b8602c',w:.11,l:.3,h:.26,leg:.12,t:.012,lc:'#d6a030',hr:.055,neck:.09,tail:1.2,tt:.05,sp:.8,x:(b,hd,y,z)=>{b.ball(K(4,hd),0,y+.06,z,.012,.04,.045,'#c8281c',5);b.cyl(K(4,hd),0,y-.01,z+.08,.015,.002,.03,4,'#e0a030',0)}},
  deer:{c:'#9a6a40',w:.22,l:1.2,h:.55,leg:.7,t:.03,hr:.12,neck:.42,ear:.5,tail:.8,sp:1.4,x:(b,hd,y,z)=>{for(const s of[-1,1]){b.rod(K(4,hd),[s*.05,y+.08,z-.05],[s*.24,y+.5,z-.12],.018,'#c8b08c',5);b.rod(K(4,hd),[s*.16,y+.3,z-.09],[s*.12,y+.52,z+.08],.014,'#c8b08c',5)}}}
};
class Crowd{constructor(geo,cap){this.cap=cap;const g=this.g=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);this.at={};for(const[n,k]of[['iPos',4],['iAn',4],['iC0',3],['iC1',3],['iC2',3],['iC3',4]]){const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*k),k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);this.at[n]=a}g.instanceCount=0;
    const vtx=`attribute vec3 aPiv,aSw,iC0,iC1,iC2;attribute vec2 aSl;attribute vec4 iPos,iAn,iC3;uniform float uTime;
      vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
      float ang(){float ph=iAn.x,wk=iAn.y,ac=iAn.z;float a=aSw.x*sin(ph)*wk*.75+aSw.y*sin(ph)*wk*.65;float t=uTime*1.+ph;
        if(aSw.z>1.5){a+=ac>5.5?1.05+.1*sin(t*3.):.06*sin(t*1.3);}else if(aSw.z>.1){float R=step(.9,aSw.z);if(ac>.5&&ac<1.5)a+=R*(-2.5+.35*sin(t*9.));else if(ac>1.5&&ac<2.5)a+=R*(-1.35+1.*sin(t*6.5))+(1.-R)*-.5;else if(ac>2.5&&ac<3.5)a-=.65;else if(ac>3.5&&ac<4.5)a+=R*(-1.35+.12*sin(t*5.));else if(ac>4.5&&ac<5.5)a+=-2.75+.3*sin(t*8.+aSw.z);else a+=.035*sin(t*1.7);}
        if(ac>2.5&&ac<3.5)a-=abs(aSw.x)*1.45;return a;}
      vec3 pose(vec3 p){int ft=int(aSl.y+.5),fl=int(iC3.w+.5);if(ft>0&&(ft&fl)==0)return vec3(0.);float a=ang();if(a!=0.)p=rx(p-aPiv,a)+aPiv;p.y+=abs(cos(iAn.x))*iAn.y*.045;if(iAn.z>2.5&&iAn.z<3.5)p.y-=.42;p*=iAn.w;float c=cos(iPos.w),s=sin(iPos.w);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+iPos.xyz;}
      vec3 nrm(vec3 n){float a=ang();n=rx(n,a);float c=cos(iPos.w),s=sin(iPos.w);return vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);}\n`;
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uTime=U.time;s.vertexShader=vtx+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=nrm(normal);').replace('#include <begin_vertex>','vec3 transformed=pose(position);').replace('#include <color_vertex>','#include <color_vertex>\nfloat sl=aSl.x;vColor.rgb*=sl<.5?iC0:sl<1.5?iC1:sl<2.5?iC2:sl<3.5?iC3.rgb:vec3(1.);')};
    const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>{s.uniforms.uTime=U.time;s.vertexShader=vtx+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=pose(position);')};
    this.m=new THREE.Mesh(g,m);this.m.customDepthMaterial=d;this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;this.n=0}
  begin(){this.n=0}
  add(a){if(this.n>=this.cap)return;const i=this.n++,A=this.at;A.iPos.setXYZW(i,a.x,a.y,a.z,a.ry);A.iAn.setXYZW(i,a.ph||0,a.wk||0,a.act||0,a.s||1);const c=a.cols;A.iC0.setXYZ(i,c[0].r,c[0].g,c[0].b);A.iC1.setXYZ(i,c[1].r,c[1].g,c[1].b);A.iC2.setXYZ(i,c[2].r,c[2].g,c[2].b);A.iC3.setXYZW(i,c[3].r,c[3].g,c[3].b,a.fl||0)}
  end(){this.g.instanceCount=this.n;for(const k in this.at)this.at[k].needsUpdate=true}}
let crowd;const herds={};const agents=[],beasts=[];
const SKIN=['#d9a882','#c8946c','#e6bd9a','#b9835c','#8a5a3c','#dcb090'],TUN=['#8a3a2c','#5a6a3c','#3f5a7a','#8a7040','#6a4a5a','#a8844c','#4a6a62','#7a5a3a','#9a5a34','#c0a878'],LEGC=['#4a3a2a','#5a4c3a','#3a3a34','#6a5a44'],HAIR=['#3a2414','#6a4424','#1c140e','#a8783c','#8a3c1c','#9a948a'];
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
const mkCols=(s,t,l,h)=>[s,t,l,h].map(x=>col(x));
function newPerson(kind){const w=Math.random()<.48,child=kind==='villager'&&Math.random()<.13,rich=S.rank>=5&&Math.random()<.3;const a={kind,w,name:pick(w?NAMES_F:NAMES_M)+' '+pick(NAMES_S),s:child?.62+Math.random()*.12:.95+Math.random()*.12,child,ph:Math.random()*6,wk:0,act:0,ry:0,x:0,y:0,z:0,sp:(child?1.7:1.25)+Math.random()*.4,off:(Math.random()-.5)*1.3,path:null,wait:Math.random()*3,st:'idle',mood:0,met:0};
  a.fl=w?F.dress|(Math.random()<.55?F.coif:F.hair|F.long):F.hair|(Math.random()<.4?F.beard:0)|(Math.random()<.25?F.hood:Math.random()<.35?F.straw:0);if(kind==='traveller'){a.fl|=Math.random()<.5?F.sack:F.cloak;if(!w)a.fl|=F.hood}
  a.cols=mkCols(pick(SKIN),rich?pick(['#a8261c','#274a8a','#6a1730','#2d5a38','#c8942c']):pick(TUN),pick(LEGC),pick(HAIR));return a}
function charAgent(id){const c=CHARS[id],l=c.look,a=newPerson('char');a.id=id;a.name=c.n;a.s=1.04;a.w=!!l.g;a.child=false;a.fl=[F.hair,F.hood,F.straw|F.hair,F.coif,F.helm,F.crown|F.hair,F.jester][l.hat||0]|(l.g?F.dress|F.long:0)|(l.beard?F.beard:0)|(l.robe?F.dress:0)|(l.tonsure?F.tonsure:0)|(id==='king'||id==='isolde'||id==='tom'?F.cloak:0)|(id==='garrick'||id==='marion'?F.tool:0);if(l.tonsure)a.fl&=~F.hair;a.cols=mkCols('#d9a882',l.tunic,l.leg,l.hair);a.st='stand';return a}

/* --- navigation --- */
const occ=new Int32Array(GN*GN);const ci=x=>Math.floor((x-GX0)/CELL),cj=z=>Math.floor((z-GZ0)/CELL),inG=(i,j)=>i>=0&&j>=0&&i<GN&&j<GN;
let waterCells=null;
function rebuildOcc(){if(!waterCells){waterCells=new Uint8Array(GN*GN);for(let j=0;j<GN;j++)for(let i=0;i<GN;i++)waterCells[j*GN+i]=nearWater(cellX(i),cellZ(j))<1.2?1:0}
  occ.fill(0);for(const b of S.b){const[w,h]=dims(b);for(let a=0;a<w;a++)for(let e=0;e<h;e++)occ[(b.z+e)*GN+b.x+a]=b.id}}
const byId=id=>S.b.find(b=>b.id===id);
let passable=new Uint8Array(GN*GN);
function rebuildPass(){for(let k=0;k<GN*GN;k++)passable[k]=(occ[k]||waterCells[k])?0:1;for(const b of S.b)if(BLD[b.t].pass)passable[b.z*GN+b.x]=1}
const _g=new Float32Array(GN*GN),_from=new Int32Array(GN*GN);
function findPath(si,sj,ti,tj){if(!inG(si,sj)||!inG(ti,tj))return null;_g.fill(1e9);_from.fill(-1);const heap=[],push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=heap.length)break;if(a+1<heap.length&&heap[a+1][0]<heap[a][0])a++;if(heap[i][0]<=heap[a][0])break;[heap[i],heap[a]]=[heap[a],heap[i]];i=a}}return t};
  const s=sj*GN+si,t=tj*GN+ti;_g[s]=0;push(s,0);let n=0;while(heap.length&&n++<2200){const[,k]=pop();if(k===t){const p=[];let q=k;while(q!==s&&q>=0){p.push([cellX(q%GN),cellZ(q/GN|0)]);q=_from[q]}return p.reverse()}const i=k%GN,j=k/GN|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=i+a,y=j+b;if(!inG(x,y))continue;const m=y*GN+x;if(!passable[m]&&m!==t)continue;if(a&&b&&(!passable[j*GN+x]||!passable[y*GN+i]))continue;const r=S.road[x+','+y],c=_g[k]+(a&&b?1.42:1)*(r===2?.75:r?1:2.3);if(c<_g[m]){_g[m]=c;_from[m]=k;push(m,c+Math.hypot(x-ti,y-tj)*.75)}}}return null}
function bCenter(b){const[w,h]=dims(b);return[GX0+(b.x+w/2)*CELL,GZ0+(b.z+h/2)*CELL]}
function doorOf(b){const[x,z]=bCenter(b),d=BLD[b.t].s[1]*CELL/2+1.0,a=b.r*Math.PI/2;let i=ci(x+Math.sin(a)*d),j=cj(z+Math.cos(a)*d);if(inG(i,j)&&passable[j*GN+i])return{i,j,x:x+Math.sin(a)*d,z:z+Math.cos(a)*d,ry:a+Math.PI};
  const[w,h]=dims(b);let best=null,bd=1e9;for(let e=-1;e<=h;e++)for(let c=-1;c<=w;c++){if(c>=0&&c<w&&e>=0&&e<h)continue;const q=b.x+c,r=b.z+e;if(!inG(q,r)||!passable[r*GN+q])continue;const D=Math.hypot(q-i,r-j);if(D<bd){bd=D;best={i:q,j:r,x:cellX(q),z:cellZ(r),ry:Math.atan2(x-cellX(q),z-cellZ(r))}}}return best}
function goTo(a,i,j,fx,fz){const si=clamp(ci(a.x),0,GN-1),sj=clamp(cj(a.z),0,GN-1);const p=findPath(si,sj,i,j);if(!p)return false;const lat=a.off;p.forEach((q,k)=>{if(k<p.length-1){q[0]+=lat*.8;q[1]+=lat*.8}});if(fx!==undefined)p.push([fx,fz]);a.path=p;a.pi=0;return true}
const roadRow=cj(8);
const EXITW=-52,EXITE=74;let pathBudget=0;
function agentCap(){return[52,84,124][LOOK.q]}
function targetCounts(){const cap=agentCap();return{v:Math.min(Math.floor(S.pop),Math.round(cap*.66)),t:Math.min(Math.round(3+RANKS[S.rank-1].trav*.14*(1-TOD.night*.8)),Math.round(cap*.34)),g:Math.min(6,S.b.filter(b=>b.t==='watch'&&b.p>=1).length*2+(S.castle.stage?1:0))}}
const say=(a,t,ms=3400)=>{if(!a||a.hidden)return;a.say=t;a.sayT=ms/1000};
const LINES={noStock:['Nothing left? Again?','Bare shelves! I walked a mile.','I will try tomorrow, then.','Not a crumb to be had.'],bought:['A fair price, that.','Lovely. God keep you.','This will do nicely.','Worth every penny.','Mother will be pleased.'],hello:['Good day, my lord!','God give you good morrow.','A fine town this is becoming.','Mind the mud, my lord.','Morning! Or is it noon?'],
  night:['Dark roads tonight.','Off to bed with me.','Did you hear an owl?'],rain:['Typical English summer.','My hat! My good hat!','Good for the barley, I suppose.'],hungry:['When will there be more food for sale?','My belly thinks my throat is cut.'],thirsty:['The well line goes round the church.','We need more clean water.'],faith:['A town needs somewhere to pray.'],unsafe:['I heard outlaws in the wood last night.'],ale:['A man could die of thirst here. The good kind of thirst.'],clothes:['These hose have more holes than hose.'],beauty:['Could do with a few flowers, this place.'],happy:['I would not live anywhere else.','I wrote to my cousin. She is coming too!','Best town in the shire, I say.'],tax:['Taxes again? I have but the one goat.']};
function thought(a){if(a.kind==='traveller')return pick(['I am bound for London, but this road has better pies.','I heard of '+S.town+' two counties away.','Is there an inn? My feet have resigned.','You have quite the stall there.']);
  if(weather.k>.5&&Math.random()<.5)return pick(LINES.rain);if(TOD.night>.6)return pick(LINES.night);const N=S.needs,low=Object.keys(N).filter(k=>N[k].v<.6);if(S.tax===2&&Math.random()<.4)return pick(LINES.tax);if(low.length&&Math.random()<.75)return pick(LINES[{food:'hungry',water:'thirsty',faith:'faith',safe:'unsafe',ale:'ale',clothes:'clothes',beauty:'beauty'}[pick(low)]]);return S.happy>75?pick(LINES.happy):pick(LINES.hello)}
function decide(a){const night=TOD.night>.55;a.act=0;if(a.fl&F.basket&&a.st!=='toshop')a.fl&=~F.basket;
  if(a.kind==='traveller'){if(!a.met&&Math.random()<.85){const s=pickShop();a.met=1;if(s&&toShop(a,s))return}a.st='leave';const e=a.dir>0?GN-1:0;if(goTo(a,e,roadRow)){a.path.push([a.dir>0?205:-205,'road']);}else a.gone=1;return}
  if(a.kind==='guard'){const w=pick(S.b.filter(b=>b.t==='watch'||b.t==='gate'||b.t==='market'||b.t==='wall'))||S.b[0];if(w){const d=doorOf(w);if(d&&goTo(a,d.i,d.j)){a.st='patrol';a.next=4+Math.random()*6;return}}a.wait=5;return}
  if(night&&!(Math.random()<.16)){const h=byId(a.home);const d=h&&doorOf(h);if(d&&goTo(a,d.i,d.j,d.x,d.z)){a.st='home';return}a.st='idle';a.wait=8;return}
  const r=Math.random();if(night||r<.12){const f=pick(S.b.filter(b=>(b.t==='fire'||b.t==='ale'||b.t==='inn'||b.t==='market')&&b.p>=1));if(f){const[x,z]=bCenter(f),an=Math.random()*6.28,R=f.t==='fire'?1.7:0;const d=f.t==='fire'?{i:ci(x+Math.cos(an)*3),j:cj(z+Math.sin(an)*3),x:x+Math.cos(an)*R,z:z+Math.sin(an)*R}:doorOf(f);if(d&&inG(d.i,d.j)&&goTo(a,d.i,d.j,d.x+(R?0:a.off*1.4),d.z+(R?0:Math.random()))){a.st=R?'sit':'rest';a.face=[x,z];return}}}
  if(r<.52){const s=pickShop();if(s&&toShop(a,s))return}
  if(r<.78&&!a.child){const w=pick(S.b.filter(b=>BLD[b.t].w&&b.p>=1));if(w){const d=doorOf(w);if(d&&goTo(a,d.i,d.j,d.x+a.off,d.z)){a.st='work';a.face=bCenter(w);return}}}
  const un=S.b.filter(b=>b.p<1);if(un.length&&!a.child&&r<.95){const w=pick(un),d=doorOf(w);if(d&&goTo(a,d.i,d.j,d.x+a.off,d.z)){a.st='work';a.face=bCenter(w);return}}
  const R=RANKS[S.rank-1].r*.8;for(let k=0;k<5;k++){const i=ci(CX+(Math.random()-.5)*2*R),j=cj(CZ+(Math.random()-.5)*2*R);if(inG(i,j)&&passable[j*GN+i]&&goTo(a,i,j)){a.st='wander';return}}a.wait=3}
function pickShop(){const s=S.b.filter(b=>BLD[b.t].cat==='shop'&&okB(b));if(!s.length)return null;let best=null,bv=-1;for(const b of s){const v=((b.pend||0)*(b.rate||.1)+.3)*Math.random()/(1+(b.q||0));if(v>bv){bv=v;best=b}}return best}
function toShop(a,s){const d=doorOf(s);if(!d||!goTo(a,d.i,d.j,d.x+Math.cos(d.ry)*a.off*1.1,d.z-Math.sin(d.ry)*a.off*1.1))return false;a.st='toshop';a.shop=s.id;a.face=bCenter(s);s.q=(s.q||0)+1;return true}
function arrive(a){a.path=null;switch(a.st){
  case'toshop':a.st='buying';a.wait=1.6+Math.random()*1.8;a.act=4;break;
  case'home':a.hidden=1;a.st='asleep';a.wait=6;break;
  case'work':a.act=2;a.wait=6+Math.random()*10;a.st='idle';a.fl|=F.tool;break;
  case'sit':a.act=3;a.wait=14+Math.random()*16;a.st='idle';break;
  case'rest':a.act=Math.random()<.4?5:0;a.wait=8+Math.random()*10;a.st='idle';break;
  case'patrol':a.wait=a.next;a.st='idle';break;
  case'leave':a.gone=1;break;
  case'raid':a.act=2;a.wait=99;a.st='raiding';break;
  default:a.st='idle';a.wait=2+Math.random()*5}}
function buyNow(a){const s=byId(a.shop);a.act=0;if(s){s.q=Math.max(0,(s.q||1)-1);const n=Math.max(.6,s.pend||0);s.pend=0;const got=okB(s)?serve(s,n):0;s.ok=got>0?1:0;if(got>0){a.fl|=F.basket;const[x,z]=bCenter(s);popCoin(a.x,a.y+2.1,a.z,got);if(Math.random()<.12)say(a,pick(LINES.bought));if(camDist<60)AUD.coin()}else if(Math.random()<.5){say(a,pick(LINES.noStock))}}a.st='idle';a.wait=.4}
function spawnTraveller(){const a=newPerson('traveller');a.dir=Math.random()<.5?1:-1;a.x=a.dir>0?-205:205;a.z=roadZ(a.x);a.st='enter';a.path=[[a.dir>0?GX0+1:GX0+GN*CELL-1,'road']];a.pi=0;agents.push(a)}
function agentY(x,z){const b=Math.abs(z-8)<7?bridgeY(x):null;return b!==null&&b>groundY(x,z)?b+.02:groundY(x,z)}
function updatePeople(dt){const T=targetCounts();let v=0,t=0,g=0;for(const a of agents){if(a.kind==='villager')v++;else if(a.kind==='traveller')t++;else if(a.kind==='guard')g++}
  if(v<T.v&&Math.random()<dt*(4+(T.v-v)*.4)){const homes=S.b.filter(b=>b.t==='hut'&&b.p>=1),h=pick(homes)||null,a=newPerson('villager');if(h){const d=doorOf(h);a.home=h.id;if(d){a.x=d.x;a.z=d.z}}else{const an=Math.random()*6.28;a.x=CX+Math.cos(an)*4;a.z=CZ+Math.sin(an)*4}agents.push(a)}
  if(t<T.t&&Math.random()<dt*1.2)spawnTraveller();if(g<T.g){const a=newPerson('guard');a.w=false;a.child=false;a.s=1.05;a.fl=F.helm|F.spear|(Math.random()<.5?F.beard:0);a.cols=mkCols(pick(SKIN),'#a8261c','#4a4a4e',pick(HAIR));const w=S.b.find(b=>b.t==='watch');const d=w&&doorOf(w);a.x=d?d.x:CX;a.z=d?d.z:CZ;agents.push(a)}
  if(v>T.v+2){const i=agents.findIndex(a=>a.kind==='villager'&&(a.hidden||a.st==='idle')&&a!==sel.agent);if(i>=0)agents.splice(i,1)}
  for(const id in CHARS)if(CHARS[id].rank<=S.rank&&!agents.some(a=>a.id===id)){const a=charAgent(id);placeChar(a);agents.push(a)}
  pathBudget=Math.min(3,pathBudget+dt*24);
  for(let k=agents.length-1;k>=0;k--){const a=agents[k];if(a.gone){agents.splice(k,1);continue}if(a.kind==='lord'){lordStep(a,dt);continue}
    if(a.sayT>0){a.sayT-=dt;if(a.sayT<=0)a.say=null}
    if(a.talk){a.wk=0;a.act=a.talk>1?1:0;const dx=camera.position.x-a.x,dz=camera.position.z-a.z;a.ry=turn(a.ry,Math.atan2(dx,dz),dt*6);continue}
    if(a.kind==='char'){a.homeT=(a.homeT||0)-dt;if(a.homeT<=0){a.homeT=20;placeChar(a,1)}if(!a.path){a.wait-=dt;if(a.wait<=0){a.wait=5+Math.random()*9;a.act=a.act?0:(a.fl&F.tool?2:Math.random()<.4?1:0);if(a.act===1)a.wait=2}a.wk*=.8}}
    if(a.path&&!a.path[a.pi])arrive(a);
    else if(a.path){const p=a.path[a.pi];const tz=p[1]==='road'?roadZ(a.x+(p[0]>a.x?2:-2))+a.off*.6:p[1],tx=p[1]==='road'?a.x+Math.sign(p[0]-a.x)*2:p[0];const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);const near=p[1]==='road'?Math.abs(p[0]-a.x)<1.2:d<.45;if(near){a.pi++;if(a.pi>=a.path.length)arrive(a)}else{const sp=a.sp*(a.st==='raid'?1.9:1)*(weather.k>.5?1.25:1);a.x+=dx/d*sp*dt;a.z+=dz/d*sp*dt;a.ry=turn(a.ry,Math.atan2(dx,dz),dt*7);a.ph+=sp*dt*4.4/a.s;a.wk=lerp(a.wk,1,.15);a.act=0}}
    else if(a.kind!=='char'){a.wk*=.85;a.wait-=dt;if(a.face&&a.act){a.ry=turn(a.ry,Math.atan2(a.face[0]-a.x,a.face[1]-a.z),dt*5)}
      if(a.act===2&&a.kind==='villager'&&Math.random()<dt*.5&&camDist<45)AUD.hammer(a);
      if(a.wait<=0){if(a.st==='buying')buyNow(a);else if(a.st==='asleep'){if(TOD.night<.4&&Math.random()<.4){a.hidden=0;a.st='idle';a.wait=Math.random()*2}else a.wait=3}else if(a.st==='raiding'||a.st==='raid'){}else if(pathBudget>=1){pathBudget--;a.fl&=~F.tool;if(a.kind==='traveller'&&a.st==='enter')a.st='idle';decide(a)}else a.wait=.2}}
    a.y=agentY(a.x,a.z)}
  updateBeasts(dt)}
const turn=(a,b,k)=>{let d=(b-a)%6.28318;if(d>Math.PI)d-=6.28318;if(d<-Math.PI)d+=6.28318;return a+d*Math.min(1,k)};
function charSpot(id){const at=CHARS[id].at;let b=S.b.find(b=>b.t===at&&b.p>=1);const n=Object.keys(CHARS).indexOf(id);if(at==='castle')return{x:8+(id==='king'?-2.2:2.2),z:-51};if(at==='edge'){const R=RANKS[S.rank-1].r*.86;for(let k=0;k<20;k++){const an=-2.4+k*.13,x=CX+Math.cos(an)*R,z=CZ+Math.sin(an)*R,i=ci(x),j=cj(z);if(inG(i,j)&&passable[j*GN+i])return{x,z}}}
  if(b){const d=doorOf(b);if(d)return{x:d.x+Math.cos(b.r*1.571)*1.7,z:d.z-Math.sin(b.r*1.571)*1.7}}const f=S.b.find(b=>b.t==='fire'),c=f?bCenter(f):[CX,CZ-3];const an=n*1.9+.6;return{x:c[0]+Math.cos(an)*3.1,z:c[1]+Math.sin(an)*3.1}}
function placeChar(a,walk){const s=charSpot(a.id);if(Math.hypot(s.x-a.x,s.z-a.z)<1.6)return;if(walk&&goTo(a,ci(s.x),cj(s.z),s.x,s.z)){return}a.x=s.x;a.z=s.z}
/* animals live inside their pens; hens, a dog and deer roam */
let beastSig='';
function syncBeasts(){const sig=S.b.filter(b=>['sheep','pigs','hut'].includes(b.t)&&b.p>=1).map(b=>b.id+':'+b.l).join()+S.rank;if(sig===beastSig)return;beastSig=sig;beasts.length=0;const add=(t,x,z,box,tint)=>{const o=ANIMALS[t];beasts.push({t,x,z,y:0,ry:Math.random()*6,ph:Math.random()*6,wk:0,act:0,s:.9+Math.random()*.2,box,wait:Math.random()*5,sp:o.sp,cols:mkCols('#fff','#fff','#fff','#fff'),fl:0})};
  let hens=0;for(const b of S.b){if(b.p<1)continue;const[x,z]=bCenter(b);if(b.t==='sheep')for(let i=0;i<4+b.l*2;i++)add('sheep',x+(Math.random()-.5)*7,z+(Math.random()-.5)*7,[x-4.6,z-4.6,x+4.6,z+4.6]);if(b.t==='pigs')for(let i=0;i<3+b.l*2;i++)add('pig',x+(Math.random()-.5)*4,z+(Math.random()-.5)*4,[x-3.4,z-3.4,x+3.4,z+3.4]);if(b.t==='hut'&&hens<14&&b.id%2){const d=doorOf(b);if(d)for(let i=0;i<2;i++){hens++;add('hen',d.x,d.z,[d.x-2,d.z-2,d.x+2,d.z+2])}}}
  if(S.rank>=2)add('dog',CX,CZ+2,[CX-14,CZ-4,CX+14,CZ+4]);if(S.rank>=3)for(let i=0;i<3;i++)add('cow',55+i*3,-30-i*4,[46,-46,70,-20]);for(let i=0;i<5;i++)add('deer',-45+Math.random()*10,60+Math.random()*10,[-60,50,-24,84])}
function updateBeasts(dt){syncBeasts();for(const a of beasts){a.wait-=dt;if(a.tx!==undefined){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(d<.3){a.tx=undefined;a.wait=2+Math.random()*9;a.act=Math.random()<.7?6:0}else{a.x+=dx/d*a.sp*dt;a.z+=dz/d*a.sp*dt;a.ry=turn(a.ry,Math.atan2(dx,dz),dt*4);a.ph+=a.sp*dt*7;a.wk=lerp(a.wk,.8,.1);a.act=0}}else{a.wk*=.9;if(a.wait<=0){const B0=a.box,x=lerp(B0[0],B0[2],Math.random()),z=lerp(B0[1],B0[3],Math.random());if(a.t==='sheep'||a.t==='pig'||(inG(ci(x),cj(z))?passable[cj(z)*GN+ci(x)]:nearWater(x,z)>2)){a.tx=x;a.tz=z}else a.wait=.5;if(Math.random()<.05&&camDist<40)AUD.animal(a.t,a)}}a.y=groundY(a.x,a.z)}}
function drawPeople(){crowd.begin();const fx=camera.position;for(const a of agents)if(!a.hidden&&!(a.kind==='lord'&&!walkMode))crowd.add(a);crowd.end();for(const k in herds)herds[k].begin();for(const a of beasts)herds[a.t].add(a);if(caravan.on)for(const h of caravan.horses)herds.horse.add(h);for(const k in herds)herds[k].end()}
function initPeople(){crowd=new Crowd(humanGeo(),220);scene.add(crowd.m);const caps={sheep:90,pig:70,cow:6,horse:6,dog:4,hen:20,deer:8};for(const k in ANIMALS){herds[k]=new Crowd(beast(ANIMALS[k]),caps[k]);scene.add(herds[k].m)}}
/* --- the player's own figure --- */
let walkMode=false,lord=null;const keys={};
function lordStep(a,dt){if(!walkMode)return;let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,mz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+stick.y;const l=Math.hypot(mx,mz);if(l>.1){mx/=Math.max(1,l);mz/=Math.max(1,l);const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw),dx=mx*c+mz*s,dz=-mx*s+mz*c,sp=keys.shift?7:4;const nx=a.x+dx*sp*dt,nz=a.z+dz*sp*dt;const ok=(x,z)=>{const i=ci(x),j=cj(z);if(inG(i,j))return passable[j*GN+i]||S.road[i+','+j];return Math.hypot(x-8,z-8)<190&&(nearWater(x,z)>.3||bridgeY(x)!==null&&Math.abs(z-roadZ(x))<2)};if(ok(nx,a.z)||!ok(a.x,a.z))a.x=nx;if(ok(a.x,nz)||!ok(a.x,a.z))a.z=nz;a.ry=turn(a.ry,Math.atan2(dx,dz),dt*10);a.ph+=sp*dt*3.6;a.wk=lerp(a.wk,1.1,.2);a.act=0}else a.wk*=.8;a.y=agentY(a.x,a.z)}
/* --- merchant caravan --- */
const caravan={on:false,horses:[],x:0,st:'',mesh:null};
function buildCaravan(){const b=new B(3);b.box('plank',0,.7,0,1.7,.12,3);for(const s of[-1,1]){b.box('plank',s*.85,.75,0,.07,.55,3);for(const z of[-.95,.95])wheel(b,s*.98,.55,z,.55,Math.PI/2);b.rod('beam',[s*.4,.75,1.5],[s*.35,.85,3.4],.05)}b.grid('cloth',12,8,(u,v)=>{const a=(u-.5)*3.3;return new V3(Math.sin(a)*.98,1.25+Math.cos(a)*1.05+.04*Math.sin(v*18),(v-.5)*3)},3.2,3,'#e8dcc0');b.sack(.4,.8,1.2);b.barrel(-.35,.8,1.25,.8);b.box('beam',0,1.1,1.55,1.5,.1,.4);const g=new THREE.Group();mergeInto([{model:b.build(),x:0,y:0,z:0,ry:0}]).forEach(m=>g.add(m));scene.add(g);g.visible=false;caravan.mesh=g;caravan.horses=[{x:0,z:0,y:0,ry:0,ph:0,wk:0,act:0,s:1,cols:mkCols('#fff','#fff','#fff','#fff')}];caravan.man=newPerson('x')}
function updateCaravan(dt){const C=caravan;if(!C.on)return;const stop=CX+4.5;if(C.st==='in'){C.x-=2.6*dt;if(C.x<=stop){C.st='stay';C.t=170;toast('A merchant caravan has stopped on the King\'s road.','trade');AUD.bell()}}else if(C.st==='stay'){C.t-=dt;if(C.t<=0)C.st='out'}else{C.x-=2.6*dt;if(C.x<-200){C.on=false;C.mesh.visible=false;S.ev.caravan=S.t+260+Math.random()*160;return}}const mv=C.st!=='stay',z=roadZ(C.x)+(Math.abs(C.x-8)<60?.9:0),y=agentY(C.x,z);C.mesh.visible=true;C.mesh.position.set(C.x,y,z);C.mesh.rotation.y=-Math.PI/2;const h=C.horses[0];h.x=C.x-3.1;h.z=z;h.y=agentY(h.x,z);h.ry=-Math.PI/2;h.wk=lerp(h.wk,mv?.7:0,.1);h.ph+=mv?dt*8:0;h.act=mv?0:6}
