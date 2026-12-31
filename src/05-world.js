/* ===== THE VALLEY: terrain, river, sky, matte-painted distance, rule-based scattering ===== */
const scene=new THREE.Scene(), WORLD=560, WATER_Y=-.9, CASTLE={x:8,z:-98}, POND={x:-13,z:27,r:6.2};
const riverX=z=>-80+9*Math.sin(z*.022)+4*Math.sin(z*.051+1);
const roadZ=x=>{const a=Math.abs(x-8);return 8+16*Math.sin((a-182)*.022)*smooth(182,246,a)};
function rampD(x,z){const t=clamp((-56-z)/22);return{t,d:Math.hypot(x-8,z-lerp(-56,-78,t))}}
function H(x,z){const d=Math.hypot(x-8,z-8);let h=(fbm2(x*.03+7,z*.03+3,3)-.45)*.5*smooth(8,50,d)+.05;
  const hill=smooth(172,272,d)*(6+44*fbm2(x*.009+3,z*.009+11,4));const rd=Math.abs(z-roadZ(x));h+=hill*lerp(.12,1,smooth(5,34,rd));
  const c=Math.hypot(x-CASTLE.x,z-CASTLE.z);if(c<44){const top=15;h=lerp(top,h,smooth(21.5,40,c+1.6*(noise2(x*.15,z*.15)-.5)));const R=rampD(x,z);if(z>-79&&z<-54)h=lerp(lerp(.1,top,R.t),h,smooth(2.6,6.5,R.d))}
  const rv=Math.abs(x-riverX(z)+1.5*(noise2(x*.1,z*.1)-.5));h=lerp(-3,h,smooth(4.5,14,rv));const pd=Math.hypot(x-POND.x,z-POND.z)+1.4*(noise2(x*.3,z*.3)-.5);if(pd<12)h=lerp(-2.3,h,smooth(POND.r-3,POND.r+1.6,pd));return h}
const HN=321;let heightTex,heightArr;
function groundY(x,z){const u=clamp((x/WORLD+.5)*(HN-1),0,HN-1.001),v=clamp((z/WORLD+.5)*(HN-1),0,HN-1.001),i=u|0,j=v|0,a=u-i,b=v-j,A=heightArr;return lerp(lerp(A[j*HN+i],A[j*HN+i+1],a),lerp(A[j*HN+HN+i],A[j*HN+HN+i+1],a),b)}
const nearWater=(x,z)=>Math.min(Math.abs(x-riverX(z))-9,Math.hypot(x-POND.x,z-POND.z)-POND.r);
const landOK=(x,z)=>nearWater(x,z)>.4;

/* mask painted per cell: R dirt, G cobble, B soil or built over */
const MASK=GN*10,maskCv=document.createElement('canvas');maskCv.width=maskCv.height=MASK;const maskCx=maskCv.getContext('2d',{willReadFrequently:false});let maskTex;
function paintMask(){const c=maskCx,k=MASK/(GN*CELL);c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,MASK,MASK);c.globalCompositeOperation='lighter';
  const stamp=(x,z,r,colr,hard=.45)=>{const X=(x-GX0)*k,Y=(z-GZ0)*k,R=r*k,g=c.createRadialGradient(X,Y,R*hard,X,Y,R);g.addColorStop(0,`rgba(${colr},1)`);g.addColorStop(1,`rgba(${colr},0)`);c.fillStyle=g;c.fillRect(X-R,Y-R,R*2,R*2)};
  for(const key in S.road){const[i,j]=key.split(',').map(Number),v=S.road[key],x=cellX(i),z=cellZ(j);const cc=v===2?'0,255,0':'235,0,0';stamp(x,z,1.9,cc,.5);if(S.road[(i+1)+','+j])stamp(x+1.5,z,1.8,cc,.5);if(S.road[i+','+(j+1)])stamp(x,z+1.5,1.8,cc,.5)}
  for(const b of S.b){const d=BLD[b.t],[w,h]=dims(b);if(d.line||b.t==='tree'||b.t==='flowers'||b.t==='torch')continue;const f=['wheat','barley','orchard','sheep'].includes(b.t);
    if(f&&b.t!=='wheat'&&b.t!=='barley')continue;for(let a=0;a<w;a++)for(let e=0;e<h;e++)stamp(cellX(b.x+a),cellZ(b.z+e),2.5,f?'0,0,150':'170,0,60',.35)}
  if(maskTex)maskTex.needsUpdate=true}
const dims=b=>{const s=BLD[b.t].s;return b.r%2?[s[1],s[0]]:s};

let terrain,water,sky,matte=[],grassMats=[],skyU,matteU={tint:{value:new THREE.Color(1,1,1)},fog:{value:new THREE.Color()}};
function buildTerrain(Q){
  heightArr=new Float32Array(HN*HN);const half=new Uint16Array(HN*HN);for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const y=H((i/(HN-1)-.5)*WORLD,(j/(HN-1)-.5)*WORLD);heightArr[j*HN+i]=y;half[j*HN+i]=THREE.DataUtils.toHalfFloat(y)}
  heightTex=new THREE.DataTexture(half,HN,HN,THREE.RedFormat,THREE.HalfFloatType);heightTex.magFilter=heightTex.minFilter=THREE.LinearFilter;heightTex.needsUpdate=true;
  maskTex=new THREE.CanvasTexture(maskCv);maskTex.flipY=false;maskTex.colorSpace=THREE.NoColorSpace;
  const g=new THREE.PlaneGeometry(WORLD,WORLD,HN-1,HN-1);g.rotateX(-Math.PI/2);const p=g.attributes.position,sp=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++)p.setY(i,heightArr[i]);g.computeVertexNormals();const n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const out=Math.abs(x-8)>GN*CELL/2-1?1:0;let d=out*(1-smooth(1.8,4,Math.abs(z-roadZ(x))));const w=nearWater(x,z);d=Math.max(d,(1-smooth(-1,2.4,w))*.9);const R=rampD(x,z);if(z<-55&&z>-82)d=Math.max(d,1-smooth(1.4,3.4,R.d));if(Math.hypot(x-CASTLE.x,z-CASTLE.z)<17)d=Math.max(d,.55);sp[i*2]=d;sp[i*2+1]=smooth(.86,.62,n.getY(i))}
  g.setAttribute('aSplat',new THREE.BufferAttribute(sp,2));
  const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:{value:TEX.grass.map},tGn:{value:TEX.grass.normalMap},tD:{value:TEX.dirt.map},tDn:{value:TEX.dirt.normalMap},tC:{value:TEX.cobble.map},tCn:{value:TEX.cobble.normalMap},tS:{value:TEX.soil.map},tR:{value:TEX.crag.map},tRn:{value:TEX.crag.normalMap},tM:{value:maskTex},uRing:U.ring,uWet:U.wet});
    s.vertexShader='attribute vec2 aSplat;varying vec2 vSp;varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSp=aSplat;vWp=position;');
    s.fragmentShader='varying vec2 vSp;varying vec3 vWp;uniform sampler2D tG,tGn,tD,tDn,tC,tCn,tS,tR,tRn,tM;uniform vec4 uRing;uniform float uWet;vec3 gN;float gR;\n'+NOISE+s.fragmentShader
    .replace('#include <map_fragment>',`vec2 w=vec2(vWp.x,-vWp.z);vec2 wob=vec2(vn(w*.9),vn(w*.9+40.))-.5+(vec2(vn(w*3.),vn(w*3.+9.))-.5)*.5;vec2 mu=(vWp.xz+wob*1.1-vec2(${GX0}.))/${GN*CELL}.;
      vec3 mk=(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.)?texture2D(tM,mu).rgb:vec3(0.);float macro=vn(w*.035)*.6+vn(w*.11)*.4;
      float dirt=clamp(smoothstep(.25,.6,max(mk.r,vSp.x+wob.x*.25)),0.,1.),cob=smoothstep(.35,.6,mk.g),soil=smoothstep(.2,.7,mk.b)*(1.-dirt),rk=smoothstep(.2,.7,vSp.y+wob.y*.2);
      vec3 an=abs(normalize(cross(dFdx(vWp),dFdy(vWp))));vec2 rw=vec2(an.x>an.z?vWp.z:vWp.x,vWp.y)/7.;vec3 g1=texture2D(tG,w/5.).rgb,g2=texture2D(tG,w.yx/13.+.3).rgb;vec3 gc=mix(g1,g2,.4)*mix(vec3(1.05,1.16,.78),vec3(.74,1.02,.66),macro)*1.6;float bare=smoothstep(.72,.86,vn(w*.24+7.))*.4;
      vec3 dc=texture2D(tD,w/4.).rgb*vec3(1.12,1.12,1.02)*mix(1.25,.85,macro);gc=mix(gc,dc,bare);vec3 c=gc;c=mix(c,texture2D(tS,w/2.).rgb,soil*.8);c=mix(c,dc,dirt);c=mix(c,texture2D(tC,w/2.4).rgb*1.15,cob);c=mix(c,texture2D(tR,rw).rgb*1.1,rk*(1.-dirt));
      c*=mix(1.,.62,uWet*(.4+.6*max(dirt,cob)));
      if(uRing.w>0.){float rd=length(vWp.xz-uRing.xy),e=abs(rd-uRing.z);c=mix(c,vec3(.95,.72,.25),uRing.w*(1.-smoothstep(.1,.35,e))*step(.45,fract(atan(vWp.z-uRing.y,vWp.x-uRing.x)*uRing.z*.16)));c*=1.-uRing.w*.35*step(uRing.z,rd);}
      diffuseColor.rgb=c;vec3 n=mix(texture2D(tGn,w/5.).xyz,texture2D(tDn,w/4.).xyz,dirt);n=mix(n,texture2D(tCn,w/2.4).xyz,cob);n=mix(n,texture2D(tRn,rw).xyz,rk*.8);gN=n*2.-1.;gR=mix(mix(.96,.72,cob),mix(.55,.28,cob),uWet*smoothstep(.4,.7,vn(w*.5)+dirt*.2));`)
    .replace('#include <normal_fragment_maps>','vec3 wn=normalize(inverseTransformDirection(normal,viewMatrix)+vec3(gN.x,0.,-gN.y)*.75);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')};
  terrain=new THREE.Mesh(g,m);terrain.receiveShadow=true;scene.add(terrain);
  // water: shore depth read from the height texture, flowing normals, IBL reflections
  const wm=new THREE.MeshStandardMaterial({color:'#2c4a45',roughness:.09,metalness:.0,transparent:true,depthWrite:false});
  wm.onBeforeCompile=s=>{Object.assign(s.uniforms,{tH:{value:heightTex},uTime:U.time,uWet:U.wet});s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vWp;uniform sampler2D tH;uniform float uTime,uWet;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>',`float dep=${WATER_Y}-texture2D(tH,vWp.xz/${WORLD}.+.5).r;float riv=step(vWp.x,-45.);float fl=uTime*mix(.12,.9,riv);
      float foam=smoothstep(.32,.0,dep+.12*(vn(vWp.xz*2.+vec2(0.,-fl*1.3))-.5))*.6*smoothstep(.35,.65,vn(vWp.xz*vec2(3.,1.6)+vec2(0.,-fl*1.6)));diffuseColor.rgb=mix(vec3(.1,.17,.13),vec3(.018,.06,.065),smoothstep(0.,1.6,dep));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),foam);diffuseColor.a=max(smoothstep(-.02,.8,dep)*.9,foam);`)
     .replace('#include <normal_fragment_maps>',`vec2 q=vWp.xz+vec2(0.,-fl);float e=.12;float h0=vn(q*1.3)+.5*vn(q*3.1+uTime*.5)+.25*vn(q*7.+uTime),hx=vn((q+vec2(e,0.))*1.3)+.5*vn((q+vec2(e,0.))*3.1+uTime*.5)+.25*vn((q+vec2(e,0.))*7.+uTime),hz=vn((q+vec2(0.,e))*1.3)+.5*vn((q+vec2(0.,e))*3.1+uTime*.5)+.25*vn((q+vec2(0.,e))*7.+uTime);
      vec3 rn=vec3(0.);if(uWet>.05){vec2 rc=floor(vWp.xz*1.6),rf=fract(vWp.xz*1.6)-.5;float rp=fract(uTime*1.3+hh(rc)),rl=length(rf);rn.xz=normalize(rf+.001)*sin((rl-rp*.5)*40.)*smoothstep(.08,.0,abs(rl-rp*.5))*(1.-rp)*uWet;}
      normal=normalize((viewMatrix*vec4(normalize(vec3((h0-hx)*.55,1.,(h0-hz)*.55)+rn*.6),0.)).xyz);`)};
  water=new THREE.Mesh(new THREE.PlaneGeometry(WORLD,WORLD).rotateX(-Math.PI/2),wm);water.position.y=WATER_Y;water.receiveShadow=true;water.renderOrder=1;scene.add(water);
  // the bridge that carries the King's road
  const b=new B(5),L=26;for(let k=0;k<13;k++){const x=-L/2+(k+.5)*2,y=1.1*Math.cos(x/L*3)+.15;b.box('rubble',x,y-.4,0,2.06,.55,4.2,{rz:-Math.sin(x/L*3)*.12});for(const s of[-1,1])b.box('rubble',x,y,s*2,2.06,.95,.35,{rz:-Math.sin(x/L*3)*.12})}for(const x of[-6.4,0,6.4]){b.box('rubble',x,-4,0,1.6,4.6,4.8);b.lathe('rubble',x,-4,2.4,[[.8,0],[.8,3.6],[.05,4.4]],8);b.lathe('rubble',x,-4,-2.4,[[.8,0],[.8,3.6],[.05,4.4]],8)}
  mergeInto([{model:b.build(),x:riverX(8),y:.1,z:roadZ(riverX(8)),ry:0}]).forEach(m=>scene.add(m));
}
const bridgeY=x=>{const q=x-riverX(8);return Math.abs(q)<13?.3+1.1*Math.cos(q/26*3):null};
U.ring={value:new THREE.Vector4(8,8,20,0)};U.wet={value:0};
const NOISE=`float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n`;

/* ---- grass and wildflowers: instances wrap round the camera and obey the mask ---- */
const UF={value:new THREE.Vector2()};
function buildGrass(count){grassMats.forEach(m=>{scene.remove(m);m.geometry.dispose()});grassMats=[];if(!count)return;const LG=92;
  const make=(n,geo,flower)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',geo.attributes.position);g.setAttribute('normal',geo.attributes.normal);g.setAttribute('color',geo.attributes.color);g.instanceCount=n;const o=new Float32Array(n*4),r=RNG(flower?5:9);for(let i=0;i<n;i++){o[i*4]=r()*LG;o[i*4+1]=r()*LG;o[i*4+2]=r()*6.28;o[i*4+3]=r()}g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tH:{value:heightTex},tM:{value:maskTex},uF:UF,uTime:U.time,uWind:U.wind});
      s.vertexShader='attribute vec4 aO;uniform sampler2D tH,tM;uniform vec2 uF;uniform float uTime,uWind;varying float vR;\n'+NOISE+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(normal.x*.35,1.,normal.z*.35));').replace('#include <begin_vertex>',`
        vec2 c=uF+mod(aO.xy-uF,${LG}.)-${LG/2}.;vec2 mu=(c-vec2(${GX0}.))/${GN*CELL}.;vec3 mk=(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.)?texture2D(tM,mu).rgb:vec3(0.);float gy=texture2D(tH,c/${WORLD}.*${(HN-1)/HN}+.5).r;
        float dd=length(c-uF)/${LG/2}.;float k=(1.-smoothstep(.12,.3,mk.r+mk.g+mk.b))*(1.-smoothstep(.75,1.,dd))*step(${WATER_Y+.35},gy);float zone=vn(c*vec2(1.,-1.)*.13+3.);k*=${flower?'step(.56,zone)':'(.55+.75*zone)'};if(gy<14.&&abs(c.y-(8.))<2.2&&(mu.x<0.||mu.x>1.))k=0.;
        float cs=cos(aO.z),sn=sin(aO.z);vec3 transformed=vec3(position.x*cs-position.z*sn,position.y*(.7+aO.w*.7),position.x*sn+position.z*cs)*k;float ww=position.y*position.y;transformed.x+=ww*uWind*(.35*sin(uTime*1.6+c.x*.35+c.y*.2)+.12*sin(uTime*5.+c.x*2.));transformed+=vec3(c.x,gy-.03,c.y);vR=aO.w;`)
       .replace('#include <color_vertex>',`#include <color_vertex>\nfloat mac=vn(vec2(aO.x,-aO.y)*.035);${flower?'if(color.r>.9)vColor.rgb=aO.w<.3?vec3(.75,.06,.04):aO.w<.6?vec3(.9,.85,.7):aO.w<.8?vec3(.85,.6,.08):vec3(.35,.2,.7);':'vColor.rgb*=mix(vec3(1.2,1.12,.7),vec3(.8,1.,.65),aO.w);'}`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
    const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=true;scene.add(me);grassMats.push(me)};
  const s=new Soup(),r=RNG(3);const tri=(a,b,c,ca,cc)=>{s.p.push(...a,...b,...c);const n=[Math.sin(a[0]*9),.4,Math.cos(a[2]*9)];s.n.push(...n,...n,...n);s.c.push(...ca,...ca,...cc)};
  const blade=(x,z,h,w,a)=>{const dx=Math.cos(a)*w,dz=Math.sin(a)*w,lx=Math.sin(a)*h*.35,lz=-Math.cos(a)*h*.35,c0=[.075,.14,.022],c1=[.15,.25,.045],c2=[.33,.43,.11];const p1=[x-dx,0,z-dz],p2=[x+dx,0,z+dz],m1=[x-dx*.7+lx*.4,h*.55,z-dz*.7+lz*.4],m2=[x+dx*.7+lx*.4,h*.55,z+dz*.7+lz*.4],t=[x+lx,h,z+lz];tri(p1,p2,m2,c0,c1);tri(p1,m2,m1,c0,c1);tri(m1,m2,t,c1,c2)};
  for(let i=0;i<9;i++)blade((r()-.5)*.5,(r()-.5)*.5,.22+r()*.26,.018,r()*6.28);make(count,s.build());
  const f=new Soup();for(let i=0;i<4;i++){const x=(r()-.5)*.5,z=(r()-.5)*.5,h=.3+r()*.2;f.p.push(x-.01,0,z,x+.01,0,z,x,h,z);f.n.push(0,1,0,0,1,0,0,1,0);f.c.push(.1,.2,.04,.1,.2,.04,.1,.2,.04);for(let k=0;k<5;k++){const a=k*1.257,b2=a+.9;f.p.push(x,h,z,x+Math.cos(a)*.055,h+.02,z+Math.sin(a)*.055,x+Math.cos(b2)*.055,h+.02,z+Math.sin(b2)*.055);f.n.push(0,1,0,0,1,0,0,1,0);f.c.push(1,1,1,1,1,1,1,1,1)}}make(count/9|0,f.build(),1)}

/* ---- trees and rocks scattered by rule: spacing, slope, moisture, distance to roads and water ---- */
const trees=[],rocks=[];let treeMeshes=[],rockMesh;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
function scatter(){const r=RNG(77),grid={};const okay=(x,z,d)=>{const i=Math.floor(x/4),j=Math.floor(z/4);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const t of grid[(i+a)+','+(j+b)]||[])if(Math.hypot(t.x-x,t.z-z)<d)return false;return true};
  const add=t=>{trees.push(t);(grid[Math.floor(t.x/4)+','+Math.floor(t.z/4)]=grid[Math.floor(t.x/4)+','+Math.floor(t.z/4)]||[]).push(t)};
  for(const[x,z]of[[-9,-3],[-5,-7],[-1.5,-10],[2.5,-7.5],[7,-11],[12,-8.5],[17,-11],[21,-6],[25,-9.5],[-13,1],[-12,-9],[29,-3],[27,1.5],[-14,17],[-10,21],[24,19],[28,23],[4,23],[9,26]])add({x,z,s:.8+r()*.45,v:r()<.6?0:1,ry:r()*6.28,hp:3,g:1,far:false,inG:true});
  for(let k=0;k<20000&&trees.length<1550;k++){const nr=k<5200,x=nr?8+(r()-.5)*210:(r()-.5)*520,z=nr?8+(r()-.5)*210:(r()-.5)*520,d=Math.hypot(x-8,z-8),inG=x>GX0&&x<GX0+GN*CELL&&z>GZ0&&z<GZ0+GN*CELL;if(d<11||Math.abs(z-roadZ(x))<5||nearWater(x,z)<1.5||Math.hypot(x-CASTLE.x,z-CASTLE.z)<30||rampD(x,z).d<6)continue;
    const den=fbm2(x*.022+5,z*.022+9,3)+smooth(60,130,d)*.22-.06;if(den<.4+r()*.2)continue;if(nr&&trees.length>560){k=5200;continue}const far=d>112;if(!okay(x,z,far?4.4:3.2))continue;const wet=nearWater(x,z)<12;
    add({x,z,s:(.75+r()*.6)*(far?1.25:1),v:far?3:wet?2:r()<.62?0:1,ry:r()*6.28,hp:3,g:1,far,inG})}
  for(let k=0;k<1200&&rocks.length<90;k++){const x=(r()-.5)*190+8,z=(r()-.5)*190+8,d=Math.hypot(x-8,z-8);if(d<9||Math.abs(z-roadZ(x))<4||nearWater(x,z)<.5||!okay(x,z,2)||Math.hypot(x-CASTLE.x,z-CASTLE.z)<22)continue;if(k>24&&noise2(x*.07,z*.07)<.6&&rocks.length>8&&d>24)continue;rocks.push({x,z,s:.45+r()*.7,ry:r()*6,hp:6,g:1})}
  const mk=(seed,h,s,n,c,wide=1,bk)=>{const b=new B(seed),R=b.r;b.lathe('bark',0,-.5,0,[[.42*s,0],[.26*s,.7],[.19*s,h*.4],[.08*s,h*.75]],8,bk);for(let i=0;i<4;i++){const a=i*1.6+R();b.rod('bark',[0,h*(.35+i*.07),0],[Math.cos(a)*h*.22*wide,h*(.6+i*.05),Math.sin(a)*h*.22*wide],.09*s,bk,5,.03)}
    const cl=[];for(let i=0;i<7;i++){const a=i*2.4;cl.push(new V3(Math.cos(a)*h*.19*wide*(i?1:0),h*(.62+.24*(i%3)/2+(i?0:.1)),Math.sin(a)*h*.19*wide*(i?1:0)))}for(let i=0;i<n;i++){const C=cl[i%7],a=R()*6.28,u=R()*2-1,q=Math.sqrt(1-u*u),rad=h*.17*(.75+.35*R());leafCard(b,new V3(C.x+Math.cos(a)*q*rad*wide,C.y+u*rad*.8,C.z+Math.sin(a)*q*rad*wide),new V3(0,h*.6,0),h*.125*(1+.4*R()),c)}return b.build()};
  const kinds=[mk(1,6.2,1,130,'#ffffff',1.15),mk(2,6.8,.8,110,'#f2ffd8',.95),mk(3,6.4,.6,95,'#ffffc8',.8,'#ffffff'),mk(4,6.5,.9,34,'#e6f2c8',1.1)];
  treeMeshes=kinds.map((k,v)=>{const L=trees.filter(t=>t.v===v);L.forEach((t,i)=>t.i=i);return mergeInto([{model:k,x:0,y:0,z:0,ry:0}]).map(m=>{const im=new THREE.InstancedMesh(m.geometry,m.material,Math.max(1,L.length));im.castShadow=v<3;im.receiveShadow=true;im.frustumCulled=false;const c=new THREE.Color();L.forEach((t,i)=>{const q=hash2(t.x,t.z);c.setRGB(.85+.35*q,.9+.2*hash2(t.z,t.x),.75+.2*q);if(m.material===MAT.leaf)im.setColorAt(i,c);else im.setColorAt(i,WHITE)});scene.add(im);return im})});
  trees.forEach(t=>setTree(t));const rb=new B(8);rock(rb,0,0,0,1);const rg=mergeInto([{model:rb.build(),x:0,y:0,z:0,ry:0}])[0];rockMesh=new THREE.InstancedMesh(rg.geometry,MAT.crag,rocks.length);rockMesh.castShadow=rockMesh.receiveShadow=true;rockMesh.frustumCulled=false;rocks.forEach((t,i)=>{t.i=i;setRock(t)});scene.add(rockMesh)}
function setTree(t,lean=0,ax=0){const k=t.dead?0:t.s*t.g;_e.set(lean*Math.cos(ax),t.ry,lean*Math.sin(ax));_m.compose(new V3(t.x,groundY(t.x,t.z),t.z),_q.setFromEuler(_e),new V3(k,k,k));for(const m of treeMeshes[t.v]){m.setMatrixAt(t.i,_m);m.instanceMatrix.needsUpdate=true}}
function setRock(t){const k=t.dead?0:t.s*t.g;_e.set(0,t.ry,0);_m.compose(new V3(t.x,groundY(t.x,t.z)-.1,t.z),_q.setFromEuler(_e),new V3(k,k,k));rockMesh.setMatrixAt(t.i,_m);rockMesh.instanceMatrix.needsUpdate=true}
/* clear nature under anything built */
function clearNature(){const occ=new Set();for(const b of S.b){const[w,h]=dims(b);for(let a=-0;a<w;a++)for(let e=0;e<h;e++)occ.add((b.x+a)+','+(b.z+e))}for(const k in S.road)occ.add(k);
  const chk=(t,f)=>{const c=Math.floor((t.x-GX0)/CELL)+','+Math.floor((t.z-GZ0)/CELL),d=occ.has(c);if(d!==!!t.dead){t.dead=d;f(t)}};trees.forEach(t=>chk(t,t=>setTree(t)));rocks.forEach(t=>chk(t,setRock))}

/* ---- digital set extension: painted distance on two parallax cylinders ---- */
function paintMatte(layer){const W=4096,Hh=512,cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const c=cv.getContext('2d'),r=RNG(layer*31+4);
  const ridge=(base,amp,f,seed)=>x=>{const a=x/W*6.28318;return base-amp*(fbm2(Math.cos(a)*f+seed,Math.sin(a)*f+seed,4)-.3)*2};
  const band=(fn,top,bot)=>{const g=c.createLinearGradient(0,60,0,Hh);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.beginPath();c.moveTo(0,Hh);for(let x=0;x<=W;x+=4)c.lineTo(x,fn(x));c.lineTo(W,Hh);c.fill()};
  const treeline=(fn,colr,d,h)=>{c.fillStyle=colr;for(let x=0;x<W;x+=d){if(noise2(x*.006,layer*9)<.42)continue;const y=fn(x),s=h*(.6+r()*.8);c.beginPath();c.ellipse(x,y-s*.3,s*.75,s,0,0,7);c.fill()}};
  const castle=(x,y,s,colr)=>{c.fillStyle=colr;c.fillRect(x-30*s,y-30*s,60*s,42*s);for(const[a,h,w]of[[-34,52,12],[-12,78,14],[14,60,12],[34,48,11]]){c.fillRect(x+a*s-w*s/2,y-h*s,w*s,(h+14)*s);c.beginPath();c.moveTo(x+(a-w*.65)*s,y-h*s);c.lineTo(x+a*s,y-(h+22)*s);c.lineTo(x+(a+w*.65)*s,y-h*s);c.fill()}for(let i=-28;i<28;i+=7)c.fillRect(x+i*s,y-34*s,4*s,5*s)};
  const kirk=(x,y,s,colr)=>{c.fillStyle=colr;c.fillRect(x,y-14*s,30*s,18*s);c.beginPath();c.moveTo(x-2*s,y-14*s);c.lineTo(x+15*s,y-25*s);c.lineTo(x+32*s,y-14*s);c.fill();c.fillRect(x-9*s,y-30*s,11*s,34*s);c.beginPath();c.moveTo(x-11*s,y-30*s);c.lineTo(x-3.5*s,y-58*s);c.lineTo(x+4*s,y-30*s);c.fill()};
  if(layer===0){const a=ridge(210,130,1.3,3),b=ridge(270,110,2.1,17),d=ridge(330,80,3.2,41);band(a,'#9fb2c4','#b9c6cc');castle(W*.71,a(W*.71)+4,1.1,'#8fa2b5');band(b,'#8ba2ae','#adbcbc');castle(W*.18,b(W*.18)+6,.9,'#7f95a2');treeline(b,'#85a0a4',14,8);band(d,'#7f9a94','#a3b5a4');treeline(d,'#6f8c80',12,11)}
  else{const a=ridge(300,70,3.4,7),b=ridge(370,60,5,23);band(a,'#7f9c78','#8ea878');
    for(let k=0;k<260;k++){const x=r()*W,y=a(x)+12+r()*70,w=40+r()*120,h=8+r()*16;c.fillStyle=['#b3a25c','#8fa55a','#a8b56a','#7a9455','#c4b06a'][r()*5|0];c.globalAlpha=.55;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+(r()-.5)*10);c.lineTo(x+w+14,y+h);c.lineTo(x-10,y+h);c.fill();c.globalAlpha=1}treeline(a,'#5d7d5a',10,12);kirk(W*.42,a(W*.42)+5,1,'#7b8a80');kirk(W*.9,a(W*.9)+5,.9,'#7b8a80');for(let i=0;i<9;i++){const x=W*.42+50+i*22;c.fillStyle='#8a7f66';c.fillRect(x,a(x)-6,12,9);c.fillStyle='#8a5a44';c.beginPath();c.moveTo(x-2,a(x)-6);c.lineTo(x+6,a(x)-13);c.lineTo(x+14,a(x)-6);c.fill()}
    band(b,'#5f8050','#6a8a50');treeline(b,'#486a42',8,16);treeline(x=>b(x)+22,'#52743f',9,15)}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t}
function buildSky(){
  skyU={sun:{value:new V3(0,1,0)},moon:{value:new V3(0,1,0)},zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},sc:{value:new THREE.Color()},night:U.night,time:U.time,cloud:{value:.45},gnd:{value:new THREE.Color('#4a4a2c')},flash:{value:0}};
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:NOISE+`varying vec3 d;uniform vec3 sun,moon,zen,hor,sc,gnd;uniform float night,time,cloud,flash;float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.;a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);float sd=max(dot(v,sun),0.);vec3 c=mix(hor,zen,pow(y,.42));c+=sc*(pow(sd,6.)*.16*(1.-y)+pow(sd,60.)*.35)*(1.-night*.9);
      c+=sc*smoothstep(.99935,.9997,sd)*22.*(1.-night);
      if(v.y>.015){vec2 p=v.xz/(v.y+.14)*1.25+time*.006;float f=fb(p*1.1),g=fb(p*1.1+sun.xz*.16);float k=smoothstep(1.-cloud*.95-.1,1.12-cloud*.35,f+.18);float lit=clamp(.62+(f-g)*3.2,0.,1.4);vec3 cc=mix(mix(zen,hor,.55)*.75,(sc*.55+hor*.75),lit)+sc*pow(sd,10.)*.5;c=mix(c,cc,k*smoothstep(.015,.16,v.y)*.92);
        vec2 sp=v.xz/(v.y+.3)*70.;float st=step(.9965,hh(floor(sp)))*smoothstep(.5,.1,length(fract(sp)-.5));c+=vec3(.9,.95,1.1)*st*night*(1.-k)*(.6+.4*sin(time*3.+hh(floor(sp))*50.));}
      float md=dot(v,moon);c+=night*(vec3(1.,.97,.86)*smoothstep(.99955,.9997,md)*(2.2-vn(v.xy*260.)*.9)+vec3(.35,.45,.7)*pow(max(md,0.),180.)*.6);c+=flash*vec3(.7,.8,1.)*(1.-y);
      if(v.y<0.)c=mix(hor,gnd*dot(hor,vec3(.4)),smoothstep(0.,-.18,v.y));gl_FragColor=vec4(c,1.);}`});
  sky=new THREE.Mesh(new THREE.SphereGeometry(900,48,24),m);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
  [[640,185,-32,0],[430,118,-20,1]].forEach(([R,h,y,l],i)=>{const g=new THREE.CylinderGeometry(R,R,h,64,1,true),mm=new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:{t:{value:paintMatte(l)},tint:matteU.tint,fog:matteU.fog,k:{value:l?.22:.5}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec3 tint,fog;uniform float k;void main(){vec4 c=texture2D(t,u);if(c.a<.02)discard;gl_FragColor=vec4(mix(c.rgb*tint,fog,k*(1.-u.y*.5)),c.a);}'});const me=new THREE.Mesh(g,mm);me.position.set(8,y+h/2,8);me.renderOrder=-9+i;me.frustumCulled=false;scene.add(me);matte.push(me)})}
