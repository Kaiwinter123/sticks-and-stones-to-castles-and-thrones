/* ===== HIGH-POLY TO LOW-POLY BAKING =====
   Every surface starts as real dense geometry (individual stones, straws, roof tiles, planks).
   It is photographed from above by an orthographic camera into PBR maps:
   base colour, tangent-space normal, and AO/roughness/metalness. Low-poly buildings wear the result. */
const V3=THREE.Vector3, lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function RNG(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function noise2(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(hash2(i,j),hash2(i+1,j),u),lerp(hash2(i,j+1),hash2(i+1,j+1),u),v)}
const fbm2=(x,y,o=4)=>{let a=.5,s=0,f=1;for(let i=0;i<o;i++){s+=a*noise2(x*f,y*f);f*=2.03;a*=.5}return s};
const COL={};const col=h=>COL[h]||(COL[h]=new THREE.Color(h));

/* triangle soup with colour */
class Soup{constructor(){this.p=[];this.n=[];this.c=[]}
  geo(g,m,c){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,v=new V3(),nm=new THREE.Matrix3().getNormalMatrix(m);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b)}}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g}}
const mat4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
/* rounded, chipped stone: a subdivided box pulled toward a superellipsoid and worn with noise */
function stoneGeo(seed,seg=8,round=.35,worn=.05){const g=new THREE.BoxGeometry(1,1,1,seg,seg,4),p=g.attributes.position,v=new V3(),w=new V3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);w.set(clamp(v.x,-.5+round*.3,.5-round*.3),clamp(v.y,-.5+round*.3,.5-round*.3),clamp(v.z,-.5+round*.5,.5-round*.5));
    const d=v.clone().sub(w);if(d.lengthSq()>1e-9){d.normalize().multiplyScalar(round*.3);v.copy(w).add(d)}
    const k=1+worn*(noise2(v.x*4+seed*9.1+v.z*3,v.y*4+seed*3.7)-.5)*2;p.setXYZ(i,v.x*k,v.y*k,v.z*k)}
  g.computeVertexNormals();return g}
const tint=(hex,r,amt=.12)=>{const c=new THREE.Color(hex);const k=1+(r()-.5)*2*amt;c.r*=k*(1+(r()-.5)*amt*.4);c.g*=k;c.b*=k*(1+(r()-.5)*amt*.4);return c};

/* tiling noise: a sum of cosines at whole-number frequencies */
const waves=(r,lo,hi,n)=>{const w=[];for(let i=0;i<n;i++){const a=r()*6.283,f=lo+r()*(hi-lo);w.push([Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),r()*6.283])}return(x,y)=>{let s=0;for(const q of w)s+=Math.cos(q[0]*x+q[1]*y+q[2]);return s/Math.sqrt(n)}};
const BAKES={
  rubble:{t:2.2,rough:.9,grain:2,bg:'#6f675a',f(s,r,W){const rows=8;let y=-1;for(let j=0;j<rows;j++){const h=2/rows;let x=-1+r()*.2;const end=x+2;while(x<end-.02){let w=.2+r()*.32;if(end-(x+w)<.17)w=end-x;
      const g=stoneGeo(r()*99,7,.75,.14),c=tint(['#a59a86','#8f8778','#b5a88f','#9a8b74','#857f76'][r()*5|0],r,.16);W(g,x+w/2,y+h/2,0,0,0,(r()-.5)*.08,w*.97,h*.96,.22+r()*.12,c);x+=w}y+=h}}},
  ashlar:{t:3,rough:.82,grain:2,bg:'#a79c86',f(s,r,W){const rows=6;for(let j=0;j<rows;j++){const n=4,off=j%2*.25;for(let i=0;i<n;i++){const g=stoneGeo(r()*99,8,.2,.035),c=tint(['#cfc3a8','#c4b799','#d6cbb2','#bdb096'][r()*4|0],r,.08);
      W(g,-1+(i+.5+off)*.5,-1+(j+.5)/3,0,0,0,0,.49,.324,.2+r()*.03,c)}}}},
  cobble:{t:2.4,rough:.72,grain:2,bg:'#4a4238',f(s,r,W){const n=9;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const g=new THREE.IcosahedronGeometry(.5,3),q=2/n;const c=tint(['#8b857b','#7a756e','#968c7c','#6e6a66'][r()*4|0],r,.18);
      W(g,-1+(i+.5+(j%2)*.5+(r()-.5)*.25)*q,-1+(j+.5+(r()-.5)*.25)*q,0,0,0,r()*3,q*(1.02+r()*.12),q*(.9+r()*.12),.2+r()*.08,c)}}},
  thatch:{t:1.8,rough:.96,grain:3,bg:'#5f4a24',f(s,r,W){const g=new THREE.CylinderGeometry(.5,.4,1,5,1,true);for(let k=0;k<3600;k++){const c=tint(['#b8964f','#a5813f','#c9a861','#8f6f36','#9c8a5c'][r()*5|0],r,.2);
      W(g,r()*2-1,r()*2-1,r()*.16,(r()-.5)*.1,0,(r()-.5)*.22,.014,.4+r()*.4,.014,c)}}},
  hay:{t:1.6,rough:.97,grain:3,bg:'#8a6d2e',f(s,r,W){const g=new THREE.CylinderGeometry(.5,.4,1,5,1,true);for(let k=0;k<2600;k++){const c=tint(['#d8b75c','#c9a24a','#e2c97a','#b08a3c'][r()*4|0],r,.18);
      W(g,r()*2-1,r()*2-1,r()*.2,(r()-.5)*.4,0,r()*3.14,.013,.3+r()*.4,.013,c)}}},
  tile:{t:1.6,rough:.8,grain:2,bg:'#4a2417',f(s,r,W){const n=10,rows=9;for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const g=new THREE.CylinderGeometry(.5,.5,1,12,3,false,-1.1,2.2);const c=tint(['#a4583c','#935036','#b06a48','#85472f','#a0694a'][r()*5|0],r,.2);
      W(g,-1+(i+.5+(j%2)*.5)*2/n,-1+(j+.5)*2/rows,-.02+r()*.02,-.13,0,(r()-.5)*.04,2/n*1.08,2/rows*1.35,.16,c)}}},
  slate:{t:1.6,rough:.62,grain:2,bg:'#23272c',f(s,r,W){const n=9,rows=10;for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const g=stoneGeo(r()*99,5,.1,.03);const c=tint(['#5d6872','#4f5a66','#6a727a','#58606e'][r()*4|0],r,.16);
      W(g,-1+(i+.5+(j%2)*.5)*2/n,-1+(j+.5)*2/rows,r()*.02,-.16,0,(r()-.5)*.03,2/n*.97,2/rows*1.3,.05,c)}}},
  plank:{t:2,rough:.86,grain:1,bg:'#2c1e12',f(s,r,W){const n=8;for(let i=0;i<n;i++){const g=stoneGeo(r()*99,8,.1,.02);const c=tint(['#8a6742','#7a5a38','#97744d','#6f5133'][r()*4|0],r,.14);
      W(g,-1+(i+.5)*2/n,0,r()*.02,0,(r()-.5)*.05,0,2/n*.95,2.04,.1,c);const nail=new THREE.SphereGeometry(.5,6,5);for(const y of[-.8,.2])W(nail,-1+(i+.5)*2/n,y,.06,0,0,0,.028,.028,.02,col('#2a2622'))}}},
  beam:{t:1.2,rough:.88,grain:1,bg:'#6b4d32',f(s,r,W){for(let i=0;i<4;i++){const g=stoneGeo(r()*99,10,.05,.03);W(g,-1+(i+.5)*.5,0,r()*.01,0,(r()-.5)*.08,0,.505,2.1,.1,tint('#7d5c3d',r,.1))}}},
  plaster:{t:2.6,rough:.95,grain:2,bg:'#d9cba8',f(s,r,W){const g=new THREE.PlaneGeometry(2,2,90,90),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),a=x*Math.PI,b=y*Math.PI;
      p.setZ(i,.05*noise2(Math.cos(a)*2+Math.cos(b)*2+9,Math.sin(a)*2+Math.sin(b)*3+9)+.025*noise2(Math.cos(a)*7+5,Math.sin(b)*7+Math.sin(a)*4+20)+.012*noise2(Math.cos(a)*19+Math.sin(b)*17+40,Math.cos(b)*19+40))}g.computeVertexNormals();s.geo(g,mat4(0,0,0),col('#e2d5b4'))}},
  wattle:{t:1.3,rough:.94,grain:3,bg:'#2f2214',f(s,r,W){const n=6;for(let i=0;i<n;i++)W(new THREE.CylinderGeometry(.5,.5,1,8,1),-1+(i+.5)*2/n,0,0,0,0,0,.09,2.05,.09,tint('#6b4e30',r,.1));
      const rows=22;for(let j=0;j<rows;j++){const pts=[];for(let k=0;k<=48;k++){const x=-1.05+k/48*2.1;pts.push(new V3(x,(hash2(k,j)-.5)*.008,Math.cos((x+1)*Math.PI*n/2)*.085*(j%2?1:-1)))}
        W(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),70,.044,6),0,-1+(j+.5)*2/rows,0,0,0,0,1,1,1,tint(['#8d6b43','#7c5c38','#a07d50','#6d5031'][r()*4|0],r,.15),1)}}},
  dirt:{t:4,rough:.98,grain:2,bg:'#6e5a3e',f(s,r,W){const tN=waves(r,1,4,16),tF=waves(r,6,14,20);const g=new THREE.PlaneGeometry(2,2,80,80),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)*Math.PI,b=p.getY(i)*Math.PI;p.setZ(i,.055*tN(a,b)+.02*tF(a,b))}g.computeVertexNormals();s.geo(g,mat4(0,0,0),col('#7d684a'));
      for(let k=0;k<110;k++){const q=.012+r()*.035;W(new THREE.IcosahedronGeometry(.5,1),r()*2-1,r()*2-1,.05,0,0,r()*3,q*1.3,q,q,tint('#83745a',r,.2))}}},
  soil:{t:2,rough:1,grain:2,bg:'#3b2a1a',f(s,r,W){const g=new THREE.PlaneGeometry(2,2,60,60),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,.12*Math.cos(y*Math.PI*3)+.05*noise2(Math.cos(p.getX(i)*Math.PI)*7+20,y*9+50))}g.computeVertexNormals();s.geo(g,mat4(0,0,0),col('#523a24'));
      for(let k=0;k<260;k++){const q=.03+r()*.05;W(new THREE.IcosahedronGeometry(.5,1),r()*2-1,r()*2-1,.08,0,0,r()*3,q*1.3,q,q,tint('#5d4329',r,.2))}}},
  grass:{t:5,rough:.97,grain:0,bg:'#43551f',f(s,r,W){const g=new THREE.ConeGeometry(.5,1,3,1,true);for(let k=0;k<5200;k++){const a=r()*6.28,t=.5+r()*.5,c=tint(['#6d8534','#5b742c','#7f923f','#4d6627','#8d9a4b'][r()*5|0],r,.18);
      W(g,r()*2-1,r()*2-1,r()*.1,Math.cos(a)*1.0,Math.sin(a)*1.0,a,.016,.14*t+.05,.01,c)}}},
  bark:{t:1.2,rough:.96,grain:1,bg:'#2d2318',f(s,r,W){for(let k=0;k<90;k++){const g=stoneGeo(r()*99,5,.5,.2);W(g,r()*2-1,r()*2-1,0,0,0,(r()-.5)*.2,.12+r()*.1,.4+r()*.4,.12+r()*.08,tint('#6a5540',r,.16))}}},
  crag:{t:4,rough:.93,grain:2,bg:'#4f4a42',f(s,r,W){for(let pass=0;pass<3;pass++)for(let k=0;k<[26,34,46][pass];k++){const g=stoneGeo(r()*99,6,.06,.09),q=[1,.62,.34][pass]*(.7+r()*.6);W(g,r()*2-1,r()*2-1,-.16+pass*.05,(r()-.5)*.7,(r()-.5)*.9,-.22+(r()-.5)*.5,q*1.15,q*.5,.32,tint(['#8f8a7e','#7f7a70','#9a9384','#878071'][r()*4|0],r,.12))}
      for(let k=0;k<26;k++){const q=.03+r()*.07;W(new THREE.IcosahedronGeometry(.5,1),r()*2-1,r()*2-1,.03,0,0,r()*3,q*1.5,q,q*.6,tint('#7c8052',r,.2))}}},
  leaf:{t:1,rough:.78,grain:0,alpha:1,res:256,f(s,r,W){const sh=new THREE.Shape();sh.moveTo(0,-.5);sh.bezierCurveTo(.45,-.25,.35,.3,0,.5);sh.bezierCurveTo(-.35,.3,-.45,-.25,0,-.5);const g=new THREE.ShapeGeometry(sh,5);
      for(let k=0;k<120;k++){const a=r()*6.28,d=Math.sqrt(r())*.8,q=.2+r()*.15;W(g,Math.cos(a)*d,Math.sin(a)*d,r()*.3,(r()-.5)*1.1,(r()-.5)*1.1,a+1.57+(r()-.5),q*.8,q*1.3,1,tint(['#6f8a35','#5a7a2e','#86993f','#4b6a29'][r()*4|0],r,.2),1)}}},
  wheat:{t:1,rough:.9,grain:0,alpha:1,res:256,f(s,r,W){const st=new THREE.CylinderGeometry(.5,.5,1,4,1,true),ear=new THREE.SphereGeometry(.5,6,5);for(let k=0;k<30;k++){const x=r()*1.9-.95,h=1.35+r()*.45,l=(r()-.5)*.16,c=tint('#cfa94a',r,.15);W(st,x-Math.sin(l)*h/2,-1+h/2,r()*.2,0,0,l,.02,h,.02,c,1);
      for(let e=0;e<8;e++)W(ear,x-Math.sin(l)*(h+e*.03)+(e%2?.016:-.016),-1+h-.12+e*.034,.2+r()*.1,0,0,l+(e%2?-.4:.4),.034,.075,.03,tint('#dcb75a',r,.15),1)}}},
  cloth:{t:.5,rough:.92,grain:0,bg:'#8a8a8a',res:128,f(s,r,W){const g=new THREE.CapsuleGeometry(.5,.6,3,6);const n=16;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=(i+j)%2;W(g,-1+(i+.5)*2/n,-1+(j+.5)*2/n,v*.01,0,0,v?0:1.5708,.11,.085,.05,tint('#ffffff',r,.05))}}}
};
const TEX={};
function bakeAll(renderer,quality,onStep){
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,10);cam.position.z=5;const scene=new THREE.Scene();
  const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uMode:{value:0},uGrain:{value:0},uRough:{value:1},uSeed:{value:0}},vertexColors:true,
    vertexShader:`varying vec3 vN,vP,vC;void main(){vN=normalize(normal);vP=position;vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vN,vP,vC;uniform float uMode,uGrain,uRough,uSeed;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(h(a),h(vec2(b.x,a.y)),f.x),mix(h(vec2(a.x,b.y)),h(b),f.x),f.y);}
    float grain(vec2 p){if(uGrain<.5)return .5;if(uGrain<1.5)return n(p*vec2(40.,2.),vec2(80.,4.))*.6+n(p*vec2(90.,5.),vec2(180.,10.))*.4;
      if(uGrain<2.5)return n(p*12.,vec2(24.))*.4+n(p*32.,vec2(64.))*.35+n(p*80.,vec2(160.))*.25;return n(p*vec2(60.,8.),vec2(120.,16.));}
    void main(){vec2 p=vP.xy+1.;float g=grain(p);vec3 N=normalize(vN);if(N.z<0.)N=-N;
      if(uMode<.5){float e=clamp(vP.z*2.2+.72,.45,1.12);gl_FragColor=vec4(vC*(.72+.56*g)*e,1.);}
      else if(uMode<1.5){float e=.004;vec2 d=vec2(grain(p+vec2(e,0.))-g,grain(p+vec2(0.,e))-g);N=normalize(N-vec3(d*1.6,0.));gl_FragColor=vec4(N*.5+.5,1.);}
      else{float ao=clamp(.35+vP.z*3.5+N.z*.45,.25,1.);gl_FragColor=vec4(ao,clamp(uRough+(g-.5)*.25,.05,1.),0.,1.);}}`});
  const old=renderer.getRenderTarget(),oc=new THREE.Color();renderer.getClearColor(oc);const oa=renderer.getClearAlpha();
  const names=Object.keys(BAKES);let tris=0,i=0;
  const step=()=>{const k=names[i++],B=BAKES[k],s=new Soup(),r=RNG(i*7919);
    const W=(g,x,y,z,rx,ry,rz,sx,sy,sz,c,noWrap)=>{const R=Math.max(sx,sy)*.75;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if((a||b)&&(noWrap||x+a*2-R>1||x+a*2+R<-1||y+b*2-R>1||y+b*2+R<-1))continue;s.geo(g,mat4(x+a*2,y+b*2,z,rx,ry,rz,sx,sy,sz),c)}};
    B.f(s,r,W);const geo=s.build();tris+=s.p.length/9;const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh);
    const res=B.res||(quality>1?1024:512),out={t:B.t};mat.uniforms.uGrain.value=B.grain;mat.uniforms.uRough.value=B.rough;
    ['map','normalMap','orm'].forEach((nm,m)=>{const rt=new THREE.WebGLRenderTarget(res,res,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,colorSpace:m?THREE.NoColorSpace:THREE.SRGBColorSpace,samples:B.alpha?0:4,anisotropy:8});
      mat.uniforms.uMode.value=m;const c=m===1?'#8080ff':m===2?'#66ff00':B.bg||'#5a7030';renderer.setRenderTarget(rt);const cc=new THREE.Color();if(m)cc.set(c).convertLinearToSRGB();else cc.set(c);renderer.setClearColor(cc,B.alpha&&!m?0:1);renderer.clear();renderer.render(scene,cam);out[nm]=rt.texture});
    TEX[k]=out;scene.remove(mesh);geo.dispose();if(onStep)onStep(i/names.length,k);return i<names.length};
  return new Promise(res=>{const go=()=>{const t=performance.now();let more=true;while(more&&performance.now()-t<30)more=step();if(more)setTimeout(go,0);else{renderer.setRenderTarget(old);renderer.setClearColor(oc,oa);res(Math.round(tris))}};go()});
}
/* ---- PBR material library ---- */
const MAT={}, U={time:{value:0},night:{value:0},grow:{value:.7},wind:{value:1},snowless:{value:0}};
function makeMaterials(){
  const std=(k,tex,o={})=>{const T=TEX[tex],rep=1/(o.t||T.t);const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:1,metalness:0},o.m||{}));
    if(T){const mk=x=>{const c=x.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(rep,rep);c.needsUpdate=false;return c};
      m.map=T.map;m.normalMap=T.normalMap;m.roughnessMap=T.orm;m.aoMap=T.orm;m.aoMapIntensity=.9;m.normalScale.set(o.n||1,o.n||1);m.userData.rep=rep}
    m.name=k;MAT[k]=m;return m};
  std('rubble','rubble',{n:1.2});std('ashlar','ashlar');std('cobble','cobble',{n:1.2});std('thatch','thatch',{n:1.1});std('hay','hay');std('tile','tile',{n:1.2});std('slate','slate');
  std('plank','plank');std('beam','beam');std('plaster','plaster',{n:.9});std('wattle','wattle',{n:1.2});std('dirt','dirt');std('soil','soil');std('bark','bark');std('crag','crag',{n:1.3});std('cloth','cloth',{n:.5,m:{side:THREE.DoubleSide}});
  std('leaf','leaf',{m:{alphaTest:.4,side:THREE.DoubleSide}});std('wheat','wheat',{m:{alphaTest:.35,side:THREE.DoubleSide}});
  const pl=(k,o)=>{MAT[k]=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true},o));MAT[k].name=k};
  pl('paint',{roughness:.85});pl('iron',{roughness:.42,metalness:.9});pl('gold',{roughness:.28,metalness:1});
  pl('glow',{roughness:.3,metalness:0,emissive:'#ff9a3c',emissiveIntensity:0});pl('stained',{roughness:.25,emissive:'#ffffff',emissiveIntensity:0});
  pl('pool',{roughness:.06,metalness:.1});
  MAT.stained.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor.rgb;')};
  const wind=(m,crop)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));s.uniforms.uTime=U.time;s.uniforms.uGrow=U.grow;s.uniforms.uWind=U.wind;
    s.vertexShader='uniform float uTime,uGrow,uWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 wp=modelMatrix*vec4(position,1.);
    #ifdef USE_INSTANCING
    wp=modelMatrix*instanceMatrix*vec4(position,1.);
    #endif
    ${crop?`transformed.y-=uv.y*1.15*(1.-uGrow);transformed.x+=uv.y*uWind*.12*sin(uTime*1.7+wp.x*.5+wp.z*.3);`
      :`float sw=uWind*.05*(sin(uTime*1.6+wp.x*.4+wp.z*.6)+.5*sin(uTime*4.1+wp.x*2.));transformed.x+=sw*smoothstep(1.,5.,position.y);transformed.z+=sw*.6*smoothstep(1.,5.,position.y);`}`)}};
  wind(MAT.wheat,1);wind(MAT.leaf,0);
}
