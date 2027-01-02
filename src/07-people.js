/* ===== PEOPLE AND ANIMALS: A* paths, daily routines, real purchases. How people look and move is in 07-a to 07-e; animals in 07-g ===== */
const F={hood:1,straw:2,coif:4,helm:8,crown:16,jester:32,beard:64,dress:128,basket:256,hair:512,spear:1024,tool:2048,long:4096,cloak:8192,tonsure:16384,sack:32768,bow:65536,shield:131072,redcoat:262144,tric:524288,bear:1048576,fade:2097152};
let crowd;const herds={};const agents=[],beasts=[];
const SKIN=['#d9a882','#c8946c','#e6bd9a','#b9835c','#8a5a3c','#dcb090'],TUN=['#d88a2a','#e2b93a','#c9a27a','#4f8a3a','#7fae5a','#2f7a6a','#3a9aa0','#2f62a8','#6a9ad0','#5a4a9a','#8a4a9a','#b85a8a','#d88aa0','#e8dcc0','#8a5a34','#6a7a80','#a84a2a','#394a5a'],LEGC=['#4a3a2a','#5a4c3a','#3a3a34','#6a5a44','#3a4a6a','#4a5a3a','#6a3a4a','#8a7a5a'],HAIR=['#3a2414','#6a4424','#1c140e','#a8783c','#8a3c1c','#9a948a'];
/* every soldier of the town wears the red coat; only knights keep their own arms */
const REDCOAT=F.redcoat|F.hair,SCARLET='#c4161c',BREECH='#ece4cf';
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
const mkCols=(s,t,l,h)=>[s,t,l,h].map(x=>col(x));
function newPerson(kind){const w=Math.random()<.48,child=kind==='villager'&&Math.random()<.13,rich=S.rank>=5&&Math.random()<.3;const a={kind,w,name:pick(w?NAMES_F:NAMES_M)+' '+pick(NAMES_S),s:child?.62+Math.random()*.12:.95+Math.random()*.12,child,ph:Math.random()*6,wk:0,act:0,ry:0,x:0,y:0,z:0,sp:(child?1.7:1.25)+Math.random()*.4,off:(Math.random()-.5)*1.3,path:null,wait:Math.random()*3,st:'idle',mood:0,met:0};
  a.fl=w?F.dress|(Math.random()<.55?F.coif:F.hair|F.long):F.hair|(Math.random()<.4?F.beard:0)|(Math.random()<.25?F.hood:Math.random()<.35?F.straw:0);if(kind==='traveller'){a.fl|=Math.random()<.5?F.sack:F.cloak;if(!w)a.fl|=F.hood}
  a.cols=mkCols(pick(SKIN),rich?pick(['#274a8a','#6a1a5a','#1f6a4a','#d6a02c','#3a2a7a','#0f6a80','#b0407a']):pick(TUN),pick(LEGC),pick(HAIR));return a}
function charAgent(id){const c=CHARS[id],l=c.look,a=newPerson('char');a.id=id;a.name=c.n;a.s=1.04;a.w=!!l.g;a.child=false;a.fl=[F.hair,F.hood,F.straw|F.hair,F.coif,F.helm,F.crown|F.hair,F.jester][l.hat||0]|(l.g?F.dress|F.long:0)|(l.beard?F.beard:0)|(l.robe?F.dress:0)|(l.tonsure?F.tonsure:0)|(id==='king'||id==='isolde'||id==='tom'?F.cloak:0)|(id==='garrick'||id==='marion'?F.tool:0);for(const k of l.f||[])a.fl|=F[k];if(a.fl&F.fade)a.fl&=~F.hair;if(l.s)a.s=l.s;if(l.tonsure)a.fl&=~F.hair;a.cols=mkCols(l.skin||'#d9a882',l.tunic,l.leg,l.hair);a.st='stand';return a}

/* --- navigation --- */
const occ=new Int32Array(GN*GN);const ci=x=>Math.floor((x-GX0)/CELL),cj=z=>Math.floor((z-GZ0)/CELL),inG=(i,j)=>i>=0&&j>=0&&i<GN&&j<GN;
let waterCells=null,hillCells=null;
/* how far the town itself reaches. The land a charter grants is far wider, and nobody fights or strolls over empty fields */
const OLDR=[36,44,51,57,62,66,70,74],_tr={n:-1,k:0,r:36};
function townR(){if(_tr.n!==S.b.length||_tr.k!==S.rank||_tr.s!==S){_tr.n=S.b.length;_tr.k=S.rank;_tr.s=S;const mx=RANKS[S.rank-1].r;let r=OLDR[S.rank-1];for(const b of S.b){const[x,z]=bCenter(b);r=Math.max(r,Math.hypot(x-CX,z-CZ)+9)}_tr.r=Math.min(mx,r)}return _tr.r}
/* the last stretch of road out of town: along the street to its edge, then away */
function outOfTown(a,dir,on){const e=clamp(ci(CX+dir*(townR()+10)),0,GN-1);if(!inG(ci(a.x),cj(a.z))||(a.x-cellX(e))*dir>0||!goTo(a,e,roadRow))a.path=[];a.path.push([on||CX+dir*(townR()+40),'road']);a.pi=0}
/* how much the ground rises across a plot */
function steep(x0,z0,x1,z1){let lo=1e9,hi=-1e9;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const y=groundY(lerp(x0,x1,i/4),lerp(z0,z1,j/4));lo=Math.min(lo,y);hi=Math.max(hi,y)}return hi-lo}
/* the castle keeps the top of its mound, the steep sides and the ramp. The gentle ground at the foot is anybody's */
const onMound=(x,z)=>{const d=Math.hypot(x-CASTLE.x,z-CASTLE.z);return d<30||d<46&&steep(x-CELL/2,z-CELL/2,x+CELL/2,z+CELL/2)>.95||rampD(x,z).d<4.6&&z<-54&&z>-82};
function rebuildOcc(){if(!waterCells){waterCells=new Uint8Array(GN*GN);hillCells=new Uint8Array(GN*GN);for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=cellX(i),z=cellZ(j),k=j*GN+i;waterCells[k]=Math.abs(x-riverX(z))<14.6||nearWater(x,z)<1.2?1:0;hillCells[k]=onMound(x,z)?1:0}}
  occ.fill(0);for(const b of S.b){const[w,h]=dims(b);for(let a=0;a<w;a++)for(let e=0;e<h;e++)occ[(b.z+e)*GN+b.x+a]=b.id}}
const byId=id=>S.b.find(b=>b.id===id);
let passable=new Uint8Array(GN*GN);
/* solid is anything built that a body cannot pass. foePass is the same ground as attackers see it, with the gates shut */
const solidC=new Uint8Array(GN*GN),foePass=new Uint8Array(GN*GN),_reg=[null,null];
const down=b=>b.dmg>0&&(!!BLD[b.t].line||b.t==='gate'),isFoe=a=>a.kind==='raider'&&a.st==='march'&&WAR.st==='fight',ground=a=>isFoe(a)?foePass:passable;
const cellK=(x,z)=>clamp(cj(z),0,GN-1)*GN+clamp(ci(x),0,GN-1);
function hit(a,x,z){const i=ci(x),j=cj(z);if(!inG(i,j))return false;const k=j*GN+i;return isFoe(a)?!!occ[k]&&!foePass[k]:!!solidC[k]}
/* which patches of ground join up on foot, for the town and for attackers */
function region(foe){if(_reg[foe])return _reg[foe];const P=foe?foePass:passable,R=new Int32Array(GN*GN),q=new Int32Array(GN*GN);let n=0;for(let s=0;s<GN*GN;s++){if(!P[s]||R[s])continue;R[s]=++n;let h=0,t=0;q[t++]=s;while(h<t){const k=q[h++],i=k%GN;for(const m of[i?k-1:-1,i<GN-1?k+1:-1,k-GN,k+GN])if(m>=0&&m<GN*GN&&P[m]&&!R[m]){R[m]=n;q[t++]=m}}}return _reg[foe]=R}
function canReach(a,x,z){const R=region(isFoe(a)?1:0),p=R[cellK(a.x,a.z)],q=R[cellK(x,z)];return!p||!q||p===q}
function clearLine(a,x,z,P=ground(a)){const dx=x-a.x,dz=z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.6);for(let k=1;k<n;k++){const i=ci(a.x+dx*k/n),j=cj(a.z+dz*k/n);if(inG(i,j)&&!P[j*GN+i])return false}return true}
/* the nearest open cell, for anyone a building has gone up around */
function openCell(a,x=a.x,z=a.z){const i=ci(x),j=cj(z);let b=null,bd=1e9;for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++){const X=cellX(i+u),Z=cellZ(j+v);if(!inG(i+u,j+v)||hit(a,X,Z)||waterCells[(j+v)*GN+i+u])continue;const d=Math.hypot(X-x,Z-z);if(d<bd){bd=d;b=[X,Z]}}return b}
/* every step anybody takes goes through here. They slide along whatever is in the way, and stk counts the paces lost to it */
function move(a,nx,nz){const m=a.mount?.6:.32,dx=nx-a.x,dz=nz-a.z,w=Math.hypot(dx,dz);if(hit(a,a.x,a.z)){const p=openCell(a);if(!p)return;const ex=p[0]-a.x,ez=p[1]-a.z,d=Math.hypot(ex,ez)||1,s=Math.min(d,Math.max(w,.03));a.x+=ex/d*s;a.z+=ez/d*s;return}
  const x0=a.x,z0=a.z;if(dx&&!hit(a,nx+Math.sign(dx)*m,a.z))a.x=nx;if(dz&&!hit(a,a.x,nz+Math.sign(dz)*m))a.z=nz;a.stk=Math.hypot(a.x-x0,a.z-z0)<w*.35?(a.stk||0)+w:0}
/* the road bends a little inside its row of cells, so where a house stands hard against it, keep to the crown */
const roadLeg=(a,x,z)=>hit(a,x,z)?cellZ(roadRow):z;
function rebuildPass(){for(let k=0;k<GN*GN;k++)passable[k]=(occ[k]||waterCells[k]||hillCells[k])?0:1;for(let i=0;i<GN;i++)if(!occ[roadRow*GN+i])passable[roadRow*GN+i]=1;for(const b of S.b)if(BLD[b.t].pass||down(b))passable[b.z*GN+b.x]=1;for(let k=0;k<GN*GN;k++)solidC[k]=occ[k]&&!passable[k]?1:0;foePass.set(passable);for(const b of S.b)if(b.t==='gate'&&b.p>=1&&!down(b))foePass[b.z*GN+b.x]=0;else if(b.ruin&&b.bre){const[w,h]=dims(b);for(let u=0;u<w;u++)for(let v=0;v<h;v++)foePass[(b.z+v)*GN+b.x+u]=1}_reg[0]=_reg[1]=null}
const _shut=new Uint8Array(GN*GN),_g=new Float32Array(GN*GN),_from=new Int32Array(GN*GN);
function findPath(si,sj,ti,tj,P=passable){if(!inG(si,sj)||!inG(ti,tj))return null;{const R=region(P===foePass?1:0),p=R[sj*GN+si],q=R[tj*GN+ti];if(p&&q&&p!==q)return null}_g.fill(1e9);_from.fill(-1);_shut.fill(0);const heap=[],push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=heap.length)break;if(a+1<heap.length&&heap[a+1][0]<heap[a][0])a++;if(heap[i][0]<=heap[a][0])break;[heap[i],heap[a]]=[heap[a],heap[i]];i=a}}return t};
  const s=sj*GN+si,t=tj*GN+ti;_g[s]=0;push(s,0);while(heap.length){const[,k]=pop();if(_shut[k])continue;_shut[k]=1;if(k===t){const p=[];let q=k;while(q!==s&&q>=0){p.push([cellX(q%GN),cellZ(q/GN|0)]);q=_from[q]}return p.reverse()}const i=k%GN,j=k/GN|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=i+a,y=j+b;if(!inG(x,y))continue;const m=y*GN+x;if(!P[m]&&m!==t)continue;if(a&&b&&(!P[j*GN+x]||!P[y*GN+i]))continue;const r=S.road[x+','+y],c=_g[k]+(a&&b?1.42:1)*(r===2?.75:r?1:2.3);if(c<_g[m]){_g[m]=c;_from[m]=k;push(m,c+Math.hypot(x-ti,y-tj)*.75)}}}return null}
function bCenter(b){const[w,h]=dims(b);return[GX0+(b.x+w/2)*CELL,GZ0+(b.z+h/2)*CELL]}
function doorOf(b){const[x,z]=bCenter(b),d=BLD[b.t].s[1]*CELL/2+1.0,a=b.r*Math.PI/2;let i=ci(x+Math.sin(a)*d),j=cj(z+Math.cos(a)*d);if(inG(i,j)&&passable[j*GN+i])return{i,j,x:x+Math.sin(a)*d,z:z+Math.cos(a)*d,ry:a+Math.PI};
  const[w,h]=dims(b);let best=null,bd=1e9;for(let e=-1;e<=h;e++)for(let c=-1;c<=w;c++){if(c>=0&&c<w&&e>=0&&e<h)continue;const q=b.x+c,r=b.z+e;if(!inG(q,r)||!passable[r*GN+q])continue;const D=Math.hypot(q-i,r-j);if(D<bd){bd=D;best={i:q,j:r,x:cellX(q),z:cellZ(r),ry:Math.atan2(x-cellX(q),z-cellZ(r))}}}return best}
function goTo(a,i,j,fx,fz){const si=clamp(ci(a.x),0,GN-1),sj=clamp(cj(a.z),0,GN-1);const p=findPath(si,sj,i,j,ground(a));if(!p)return false;const lat=clamp(a.off,-.9,.9);while(p.length&&hit(a,...p[p.length-1]))p.pop();p.forEach((q,k)=>{if(k<p.length-1){q[0]+=lat*.8;q[1]+=lat*.8}});if(fx!==undefined&&!hit(a,fx,fz))p.push([fx,fz]);a.stk=0;a.path=p;a.pi=0;return true}
const roadRow=cj(8);
let pathBudget=0;
function agentCap(){return[52,84,124][LOOK.q]}
function targetCounts(){const cap=agentCap();return{v:Math.min(Math.floor(S.pop),Math.round(cap*.66)),t:Math.min(Math.round(3+RANKS[S.rank-1].trav*.14*(1-TOD.night*.8)),Math.round(cap*.34)),g:Math.min(6,S.b.filter(b=>b.t==='watch'&&b.p>=1).length*2+(S.castle.stage?1:0))}}
const say=(a,t,ms=3400)=>{if(!a||a.hidden)return;a.say=t;a.sayT=ms/1000};
const LINES={noStock:['Nothing left? Again?','Bare shelves! I walked a mile.','I will try tomorrow, then.','Not a crumb to be had.'],bought:['A fair price, that.','Lovely. God keep you.','This will do nicely.','Worth every penny.','Mother will be pleased.'],hello:['Good day, my lord!','God give you good morrow.','A fine town this is becoming.','Mind the mud, my lord.','Morning! Or is it noon?'],
  night:['Dark roads tonight.','Off to bed with me.','Did you hear an owl?'],rain:['Typical English summer.','My hat! My good hat!','Good for the barley, I suppose.'],hungry:['When will there be more food for sale?','My belly thinks my throat is cut.'],thirsty:['The well line goes round the church.','We need more clean water.'],faith:['A town needs somewhere to pray.'],unsafe:['I heard outlaws in the wood last night.'],ale:['A man could die of thirst here. The good kind of thirst.'],clothes:['These hose have more holes than hose.'],beauty:['Could do with a few flowers, this place.'],happy:['I would not live anywhere else.','I wrote to my cousin. She is coming too!','Best town in the shire, I say.'],tax:['Taxes again? I have but the one goat.']};
function thought(a){if(a.kind==='traveller')return pick(['I am bound for London, but this road has better pies.','I heard of '+S.town+' two counties away.','Is there an inn? My feet have resigned.','You have quite the stall there.']);
  if(weather.k>.5&&Math.random()<.5)return pick(LINES.rain);if(TOD.night>.6)return pick(LINES.night);const N=S.needs,low=Object.keys(N).filter(k=>N[k].v<.6);if(S.tax===2&&Math.random()<.4)return pick(LINES.tax);if(low.length&&Math.random()<.75)return pick(LINES[{food:'hungry',water:'thirsty',faith:'faith',safe:'unsafe',ale:'ale',clothes:'clothes',beauty:'beauty'}[pick(low)]]);return S.happy>75?pick(LINES.happy):pick(LINES.hello)}
function decide(a){const war=atArms(),night=TOD.night>.55||war;a.act=0;if(a.fl&F.basket&&a.st!=='toshop')a.fl&=~F.basket;
  if(a.kind==='traveller'){if(!a.met&&Math.random()<.85){const s=pickShop();a.met=1;if(s&&toShop(a,s))return}a.st='leave';outOfTown(a,a.dir,a.dir*205);return}
  if(a.kind==='guard'){const w=pick(S.b.filter(b=>b.t==='watch'||b.t==='gate'||b.t==='market'||b.t==='wall'))||S.b[0];if(w){const d=doorOf(w);if(d&&goTo(a,d.i,d.j)){a.st='patrol';a.next=4+Math.random()*6;return}}a.wait=5;return}
  if(night&&(war||Math.random()>=.16)){const h=byId(a.home);const d=h&&doorOf(h);if(d&&goTo(a,d.i,d.j,d.x,d.z)){a.st='home';return}a.st='idle';a.wait=8;return}
  const r=Math.random();if(night||r<.12){const f=pick(S.b.filter(b=>(b.t==='fire'||b.t==='ale'||b.t==='inn'||b.t==='market')&&b.p>=1));if(f){const[x,z]=bCenter(f),an=Math.random()*6.28,R=f.t==='fire'?1.9/Math.max(Math.abs(Math.cos(an)),Math.abs(Math.sin(an))):0;const d=f.t==='fire'?{i:ci(x+Math.cos(an)*3),j:cj(z+Math.sin(an)*3),x:x+Math.cos(an)*R,z:z+Math.sin(an)*R}:doorOf(f);if(d&&inG(d.i,d.j)&&goTo(a,d.i,d.j,d.x+(R?0:a.off*1.4),d.z+(R?0:Math.random()))){a.st=R?'sit':'rest';a.face=[x,z];return}}}
  if(r<.52){const s=pickShop();if(s&&toShop(a,s))return}
  if(r<.78&&!a.child){const w=pick(S.b.filter(b=>BLD[b.t].w&&b.p>=1));if(w){const d=doorOf(w);if(d&&goTo(a,d.i,d.j,d.x+a.off,d.z)){a.st='work';a.face=bCenter(w);return}}}
  const un=S.b.filter(b=>b.p<1&&!b.ruin);if(un.length&&!a.child&&r<.95){const w=pick(un),d=doorOf(w);if(d&&goTo(a,d.i,d.j,d.x+a.off,d.z)){a.st='work';a.face=bCenter(w);return}}
  const R=Math.min(townR()*.8,14+S.b.length);for(let k=0;k<5;k++){const i=ci(CX+(Math.random()-.5)*2*R),j=cj(CZ+(Math.random()-.5)*2*R);if(inG(i,j)&&passable[j*GN+i]&&goTo(a,i,j)){a.st='wander';return}}a.wait=3}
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
  default:a.st='idle';a.wait=2+Math.random()*5}}
function buyNow(a){const s=byId(a.shop);a.act=0;if(s){s.q=Math.max(0,(s.q||1)-1);const n=Math.max(.6,s.pend||0);s.pend=0;const got=okB(s)?serve(s,n):0;s.ok=got>0?1:0;if(got>0){a.fl|=F.basket;const[x,z]=bCenter(s);popCoin(a.x,a.y+2.1,a.z,got);if(Math.random()<.12)say(a,pick(LINES.bought));if(camDist<60)AUD.coin()}else if(Math.random()<.5){say(a,pick(LINES.noStock))}}a.st='idle';a.wait=.4}
function spawnTraveller(){const a=newPerson('traveller');a.dir=Math.random()<.5?1:-1;a.x=a.dir>0?-205:205;a.z=roadZ(a.x);a.st='enter';a.path=[[CX-a.dir*(townR()+6),'road']];a.pi=0;agents.push(a)}
function agentY(x,z){const b=Math.abs(z-8)<7?bridgeY(x):null;return b!==null&&b>groundY(x,z)?b+.02:groundY(x,z)}
function updatePeople(dt){const T=targetCounts();let v=0,t=0,g=0;for(const a of agents){if(a.kind==='villager')v++;else if(a.kind==='traveller')t++;else if(a.kind==='guard')g++}
  if(v<T.v&&Math.random()<dt*(4+(T.v-v)*.4)){const homes=S.b.filter(b=>b.t==='hut'&&b.p>=1),h=pick(homes)||null,a=newPerson('villager');if(h){const d=doorOf(h);a.home=h.id;if(d){a.x=d.x;a.z=d.z}}else{const an=Math.random()*6.28;a.x=CX+Math.cos(an)*4;a.z=CZ+Math.sin(an)*4}agents.push(a)}
  if(t<T.t&&!atArms()&&Math.random()<dt*1.2)spawnTraveller();if(g<T.g){const a=newPerson('guard');a.w=false;a.child=false;a.s=1.05;a.fl=REDCOAT|F.tric|F.spear|(Math.random()<.5?F.beard:0);a.cols=mkCols(pick(SKIN),SCARLET,BREECH,pick(HAIR));const w=S.b.find(b=>b.t==='watch');const d=w&&doorOf(w);a.x=d?d.x:CX;a.z=d?d.z:CZ;agents.push(a)}
  if(v>T.v+2){const i=agents.findIndex(a=>a.kind==='villager'&&(a.hidden||a.st==='idle')&&a!==sel.agent);if(i>=0)agents.splice(i,1)}
  for(const id in CHARS)if(CHARS[id].rank<=S.rank&&!(CHARS[id].folk&&onRoad(CHARS[id].folk))&&!agents.some(a=>a.id===id)){const a=charAgent(id);CHARS[id].folk?folkArrive(a):placeChar(a);agents.push(a)}
  pathBudget=Math.min(3,pathBudget+dt*(WAR.st?50:24));
  for(let k=agents.length-1;k>=0;k--){const a=agents[k];if(a.gone){agents.splice(k,1);continue}if(a.kind==='lord'){lordStep(a,dt);continue}
    if(!a.path&&!a.hidden&&!a.dead&&hit(a,a.x,a.z))move(a,a.x+2*dt,a.z);
    if(a.sayT>0){a.sayT-=dt;if(a.sayT<=0)a.say=null}
    if(a.talk){a.wk=0;a.act=a.talk>1?1:0;const dx=camera.position.x-a.x,dz=camera.position.z-a.z;a.ry=turn(a.ry,Math.atan2(dx,dz),dt*6);continue}
    if(a.kind==='soldier'||a.kind==='raider'||a.kind==='thief'){warStep(a,dt);continue}if(a.kind==='guard'&&chase(a,dt)){a.path=null;a.st='idle';a.wait=1;a.y=agentY(a.x,a.z);continue}
    if(a.kind==='char'&&!(CHARS[a.id].folk&&folkTravel(a))){a.homeT=(a.homeT||0)-dt;if(a.homeT<=0){a.homeT=20;placeChar(a,1)}if(!a.path){a.wait-=dt;if(a.wait<=0){a.wait=5+Math.random()*9;a.act=a.act?0:(a.fl&F.tool?2:Math.random()<.4?1:0);if(a.act===1)a.wait=2}a.wk*=.8}}
    if(a.path&&!a.path[a.pi])arrive(a);
    else if(a.path){const p=a.path[a.pi];const tx=p[1]==='road'?a.x+Math.sign(p[0]-a.x)*2:p[0],tz=p[1]==='road'?roadLeg(a,tx,roadZ(tx)+a.off*.6):p[1];const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);const near=p[1]==='road'?Math.abs(p[0]-a.x)<1.2:d<.45;if(near||a.stk>1.5){a.stk=0;a.pi++;if(a.pi>=a.path.length)arrive(a)}else{const sp=a.sp*(weather.k>.5?1.25:1);move(a,a.x+dx/d*sp*dt,a.z+dz/d*sp*dt);a.ry=turn(a.ry,Math.atan2(dx,dz),dt*7);a.ph+=sp*dt*4.4/a.s;a.wk=lerp(a.wk,1,.15);a.act=0}}
    else if(a.kind!=='char'){a.wk*=.85;a.wait-=dt;if(a.face&&a.act){a.ry=turn(a.ry,Math.atan2(a.face[0]-a.x,a.face[1]-a.z),dt*5)}
      if(a.act===2&&a.kind==='villager'&&Math.random()<dt*.5&&camDist<45)AUD.hammer(a);
      if(a.wait<=0){if(a.st==='buying')buyNow(a);else if(a.st==='asleep'){if(TOD.night<.4&&!atArms()&&Math.random()<.4){a.hidden=0;a.st='idle';a.wait=Math.random()*2}else a.wait=3}else if(pathBudget>=1){pathBudget--;a.fl&=~F.tool;if(a.kind==='traveller'&&a.st==='enter')a.st='idle';decide(a)}else a.wait=.2}}
    a.y=agentY(a.x,a.z)}
  updateBeasts(dt)}
const turn=(a,b,k)=>{let d=(b-a)%6.28318;if(d>Math.PI)d-=6.28318;if(d<-Math.PI)d+=6.28318;return a+d*Math.min(1,k)};
function charSpot(id){const s=charSpot0(id),a={kind:'char'};if(!hit(a,s.x,s.z))return s;const p=openCell(a,s.x,s.z);return p?{x:p[0],z:p[1]}:s}
function charSpot0(id){const at=CHARS[id].at;let b=S.b.find(b=>b.t===at&&b.p>=1);const n=Object.keys(CHARS).indexOf(id);if(at==='castle')return{x:8+(id==='king'?-2.2:2.2),z:-51};if(at==='edge'){const R=townR()*.86;for(let k=0;k<20;k++){const an=-2.4+k*.13,x=CX+Math.cos(an)*R,z=CZ+Math.sin(an)*R,i=ci(x),j=cj(z);if(inG(i,j)&&passable[j*GN+i])return{x,z}}}
  if(b){const d=doorOf(b);if(d)return{x:d.x+Math.cos(b.r*1.571)*1.7,z:d.z-Math.sin(b.r*1.571)*1.7}}const f=S.b.find(b=>b.t==='fire'),c=f?bCenter(f):[CX,CZ-3];const an=n*1.9+.6;return{x:c[0]+Math.cos(an)*3.1,z:c[1]+Math.sin(an)*3.1}}
function placeChar(a,walk){const s=charSpot(a.id);if(Math.hypot(s.x-a.x,s.z-a.z)<1.6)return;if(walk&&goTo(a,ci(s.x),cj(s.z),s.x,s.z)){return}a.x=s.x;a.z=s.z}
/* animals live inside their pens; hens, a dog and deer roam */
let beastSig='';
/* the sheds and troughs inside each yard, in the yard's own frame: x, z, width, depth */
const SHEDS={sheep:[[-3,-3.4,4,2.6],[2.5,-3.8,2.2,.6]],pigs:[[-1.6,-2.3,4,2.6],[2.8,-1.6,.6,2]],stud:[[0,-3.6,9.6,3.4]],dairy:[[-2.6,-2,4.8,3.4],[-3,.35,4,.8],[4.6,-2.6,1.8,.6]]};
const YARD={sheep:[-4.8,-4.8,4.8,4.8],pigs:[-3.4,-3.4,3.4,3.4],stud:[-4.4,-1,4.4,4.6],dairy:[-4.6,-3.2,4.8,3.2]};
const turned=(b,x,z)=>{const[X,Z]=bCenter(b),c=Math.cos(b.r*Math.PI/2),s=Math.sin(b.r*Math.PI/2);return[X+x*c+z*s,Z-x*s+z*c]};
/* a yard as rectangles on the ground: where its animals may go and what stands in it */
function yardOf(b){const R=(x0,z0,x1,z1)=>{const p=turned(b,x0,z0),q=turned(b,x1,z1);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]};return{box:R(...YARD[b.t]),sheds:SHEDS[b.t].map(([x,z,w,d])=>R(x-w/2-.55,z-d/2-.55,x+w/2+.55,z+d/2+.55))}}
const inShed=(a,x,z)=>a.sheds.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]);
function beastCan(a,x,z){if(a.sheds)return!inShed(a,x,z);return!hit(a,x,z)&&(inG(ci(x),cj(z))?!waterCells[cellK(x,z)]:nearWater(x,z)>2)}
function syncBeasts(){const sig=S.b.filter(b=>['sheep','pigs','dairy','hut','stud'].includes(b.t)&&b.p>=1).map(b=>b.id+':'+b.l+b.r).join()+S.b.length+'r'+S.rank+'h'+Math.min(8,Math.floor(S.army.horse));if(sig===beastSig)return;beastSig=sig;beasts.length=0;const add=(t,x,z,box,sheds)=>{const o=ANIMALS[t];if(sheds)for(let k=0;k<30&&(!k||inShed({sheds},x,z));k++){x=lerp(box[0],box[2],Math.random());z=lerp(box[1],box[3],Math.random())}beasts.push({t,sheds,x,z,y:0,ry:Math.random()*6,ph:Math.random()*6,wk:0,act:0,s:.9+Math.random()*.2,box,wait:Math.random()*5,sp:o.sp,cols:mkCols('#fff','#fff','#fff','#fff'),fl:0})};
  let hens=0;for(const b of S.b){if(b.p<1)continue;const Y=YARD[b.t]&&yardOf(b),pen=(t,n)=>{for(let i=0;i<n;i++)add(t,0,0,Y.box,Y.sheds)};if(b.t==='sheep')pen('sheep',4+b.l*2);if(b.t==='pigs')pen('pig',3+b.l*2);if(b.t==='stud')pen('horse',2+Math.min(5,Math.floor(S.army.horse)));if(b.t==='dairy')pen('cow',2+(b.l>2));if(b.t==='hut'&&hens<14&&b.id%2){const d=doorOf(b);if(d)for(let i=0;i<2;i++){hens++;add('hen',d.x,d.z,[d.x-2,d.z-2,d.x+2,d.z+2])}}}
  if(S.rank>=2)add('dog',CX,CZ+2,[CX-14,CZ-4,CX+14,CZ+4]);if(S.rank>=3&&S.rank<5)for(let i=0;i<3;i++)add('cow',55+i*3,-30-i*4,[46,-46,70,-20]);for(let i=0;i<5;i++)add('deer',-45+Math.random()*10,60+Math.random()*10,[-60,50,-24,84])}
function updateBeasts(dt){syncBeasts();for(const a of beasts){a.wait-=dt;if(a.tx!==undefined){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);const nx=a.x+dx/(d||1)*a.sp*dt,nz=a.z+dz/(d||1)*a.sp*dt,nose=d?a.t==='hen'?.2:.7:0,bad=!a.sheds&&hit(a,a.x,a.z);if(bad){const p=openCell(a);if(p){a.x=p[0];a.z=p[1]}a.tx=undefined}else if(d<.3||!beastCan(a,nx+dx/d*nose,nz+dz/d*nose)&&beastCan(a,a.x,a.z)){a.tx=undefined;a.wait=d<.3?2:Math.random()*.6;a.act=0;if(d<.3)a.wait=2+Math.random()*9;a.act=Math.random()<.7?6:0}else{a.x=nx;a.z=nz;a.ry=turn(a.ry,Math.atan2(dx,dz),dt*4);a.ph+=a.sp*dt*7;a.wk=lerp(a.wk,.8,.1);a.act=0}}else{a.wk*=.9;if(a.wait<=0){const B0=a.box,x=lerp(B0[0],B0[2],Math.random()),z=lerp(B0[1],B0[3],Math.random());if(beastCan(a,x,z)){a.tx=x;a.tz=z}else a.wait=.5;if(Math.random()<.05&&camDist<40)AUD.animal(a.t,a)}}a.y=groundY(a.x,a.z)}}
function drawPeople(dt=0){drawCast(dt);for(const k in herds)herds[k].begin();for(const a of beasts)herds[a.t].add(a);if(caravan.on)for(const h of caravan.horses)herds.horse.add(h);for(const a of agents)if(a.mount&&!a.dead&&!a.hidden)herds.horse.add(a.mount);for(const k in herds)herds[k].end()}
function initPeople(){crowd=new Cast(CROWD);scene.add(crowd.root);initBlobs();const caps={sheep:90,pig:70,cow:24,horse:190,dog:4,hen:20,deer:8};for(const k in ANIMALS){herds[k]=new Herd(k,caps[k]);scene.add(herds[k].root)}}
/* --- the player's own figure --- */
let walkMode=false,lord=null;const keys={};
function lordStep(a,dt){if(!walkMode)return;let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,mz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+stick.y;const l=Math.hypot(mx,mz);if(l>.1){mx/=Math.max(1,l);mz/=Math.max(1,l);const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw),dx=mx*c+mz*s,dz=-mx*s+mz*c,sp=keys.shift?7:4;const nx=a.x+dx*sp*dt,nz=a.z+dz*sp*dt;const g=.35,ok=(x,z)=>{const i=ci(x),j=cj(z);if(inG(i,j))return passable[j*GN+i]||S.road[i+','+j]&&!solidC[j*GN+i];return Math.hypot(x-8,z-8)<210&&(nearWater(x,z)>.3||bridgeY(x)!==null&&Math.abs(z-roadZ(x))<2)};const free=ok(a.x,a.z);if(ok(nx+Math.sign(dx)*g,a.z)||!free)a.x=nx;if(ok(a.x,nz+Math.sign(dz)*g)||!free)a.z=nz;a.ry=turn(a.ry,Math.atan2(dx,dz),dt*10);a.ph+=sp*dt*3.6;a.wk=lerp(a.wk,1.1,.2);a.act=0}else a.wk*=.8;a.y=agentY(a.x,a.z)}
/* --- merchant caravan --- */
const caravan={on:false,horses:[],x:0,st:'',mesh:null};
function buildCaravan(){const b=new B(3);b.box('plank',0,.7,0,1.7,.12,3);for(const s of[-1,1]){b.box('plank',s*.85,.75,0,.07,.55,3);for(const z of[-.95,.95])wheel(b,s*.98,.55,z,.55,Math.PI/2);b.rod('beam',[s*.4,.75,1.5],[s*.35,.85,3.4],.05)}b.grid('cloth',12,8,(u,v)=>{const a=(u-.5)*3.3;return new V3(Math.sin(a)*.98,1.25+Math.cos(a)*1.05+.04*Math.sin(v*18),(v-.5)*3)},3.2,3,'#e8dcc0');b.sack(.4,.8,1.2);b.barrel(-.35,.8,1.25,.8);b.box('beam',0,1.1,1.55,1.5,.1,.4);const g=new THREE.Group();mergeInto([{model:b.build(),x:0,y:0,z:0,ry:0}]).forEach(m=>g.add(m));scene.add(g);g.visible=false;caravan.mesh=g;caravan.horses=[{tack:0,x:0,z:0,y:0,ry:0,ph:0,wk:0,act:0,s:1,cols:mkCols('#fff','#fff','#fff','#fff')}];caravan.man=newPerson('x')}
function updateCaravan(dt){const C=caravan;if(!C.on)return;const stop=CX+4.5;if(C.st==='in'){C.x-=2.6*dt;if(C.x<=stop){C.st='stay';C.t=170;toast('A merchant caravan has stopped on the King\'s road.','trade');AUD.bell()}}else if(C.st==='stay'){C.t-=dt;if(C.t<=0)C.st='out'}else{C.x-=2.6*dt;if(C.x<-200){C.on=false;C.mesh.visible=false;S.ev.caravan=S.t+260+Math.random()*160;return}}const mv=C.st!=='stay',z=roadZ(C.x)+(Math.abs(C.x-8)<60?.9:0),y=agentY(C.x,z);C.mesh.visible=true;C.mesh.position.set(C.x,y,z);C.mesh.rotation.y=-Math.PI/2;const h=C.horses[0];h.x=C.x-3.1;h.z=z;h.y=agentY(h.x,z);h.ry=-Math.PI/2;h.wk=lerp(h.wk,mv?.7:0,.1);h.ph+=mv?dt*8:0;h.act=mv?0:6}
