/* ===== THE CROWD: who is drawn, how finely, and who notices whom ===== */
const CROWD=700;let blobs=null;const _fr=new THREE.Frustum(),_fm=new THREE.Matrix4(),_fs=new THREE.Sphere(new V3(),1.6),_bm=new THREE.Matrix4();
/* a soft dark patch where feet meet the ground, so nobody floats when the sun is behind a cloud */
function initBlobs(){const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.45,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
  blobs=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),CROWD);blobs.frustumCulled=false;blobs.count=0;blobs.renderOrder=1;scene.add(blobs)}
/* neighbours: people look at whoever is near, and two with nothing to do will stop and talk */
let seeT=0;function notice(L,dt){seeT-=dt;if(seeT>0)return;seeT=.5;for(const a of L){const e=crowd.who.get(a);if(!e)continue;let b=null,bd=20;if(a.kind!=='soldier'||WAR.st!=='fight')for(const o of L){if(o===a||o.dead)continue;const d=(o.x-a.x)*(o.x-a.x)+(o.z-a.z)*(o.z-a.z);if(d<bd){bd=d;b=o}}e.m.near=b;
    const free=q=>(q.kind==='villager'||q.kind==='traveller')&&q.st==='idle'&&!q.act&&!q.path&&!q.talk&&!q.child&&(q.wk||0)<.1;e.m.mate=b&&bd<7&&free(a)&&free(b)&&WAR.st!=='fight'?b:null}
  for(const a of L){const m=(crowd.who.get(a)||{}).m;if(!m)continue;const o=m.mate&&crowd.who.get(m.mate);if(!o||o.m.mate!==a){m.conv=0;continue}const turnOf=Math.floor(U.time.value/3.4+(a.x+m.mate.x)*.7)&1;m.conv=(a.x+a.z>m.mate.x+m.mate.z)===!!turnOf?1:0;m.facing=1}}
function drawCast(dt){const L=[],p=camera.position,q=[.6,1,1.3][LOOK.q],n0=[2,4,7][LOOK.q],n1=[8,16,28][LOOK.q];_fr.setFromProjectionMatrix(_fm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const a of agents){if(a.hidden||a.kind==='lord'&&!walkMode)continue;const d=Math.hypot(a.x-p.x,a.y+1-p.y,a.z-p.z);_fs.center.set(a.x,a.y+1,a.z);a._d=d;if(d>26&&!_fr.intersectsSphere(_fs)||d>260)continue;L.push(a)}L.sort((a,b)=>a._d-b._d);if(L.length>crowd.cap)L.length=crowd.cap;notice(L,dt);
  crowd.begin();let i=0;for(const a of L){const d=a._d/q,lod=d<5.6&&i<n0?0:d<13&&i<n1?1:d<34?2:d<(i<50?60:20)||i<30?3:4;const e=crowd.add(a,lod,dt);i++;
    /* standing talk: turn toward the other. Only while the game has nothing for them to do */
    if(e&&e.m.mate&&a.st==='idle'&&!a.path&&!a.act&&dt)a.ry=turn(a.ry,Math.atan2(e.m.mate.x-a.x,e.m.mate.z-a.z),dt*2.2);
    if(d<60){const s=(a.s||1)*(a.mount&&!a.dead?0:a.act===7?1.9:1.05)*(1.15-Math.min(.3,Math.max(0,a.y-groundY(a.x,a.z))));_bm.makeScale(s,1,s).setPosition(a.x,a.y+.035,a.z);blobs.setMatrixAt(blobN++,_bm)}}
  crowd.end();blobs.count=blobN;blobs.instanceMatrix.needsUpdate=true;blobN=0}
let blobN=0;
