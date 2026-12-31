/* ===== THE HUMAN FIGURE: a real skeleton, sculpted heads and hands, and a wardrobe =====
   Every part is modelled as a solid (a distance function in metres) and turned into a mesh at three levels of detail.
   All parts share one rest pose, arms held out a little, so any garment fits any body. +x is the person's left, +z is forward. */
const BONES='hips spine chest neck head clL clR uaL uaR faL faR haL haR fiL fiR thL thR shL shR ftL ftR ckU ckD prR prL'.split(' '),BI={};BONES.forEach((b,i)=>BI[b]=i);
const ARM=[.574,-.819],HY=1.645,SHY=1.398;                                        // direction of the resting left arm; height of the eyes
const REST=(()=>{const R={hips:[0,.95,0],spine:[0,1.06,0],chest:[0,1.22,-.01],neck:[0,1.475,-.025],head:[0,1.555,-.012],ckU:[0,1.42,-.1],ckD:[0,1.02,-.17]};
  for(const[s,k]of[['L',1],['R',-1]]){const at=l=>[k*(.176+ARM[0]*l),SHY+ARM[1]*l,-.015];R['cl'+s]=[k*.025,1.43,-.005];R['ua'+s]=at(0);R['fa'+s]=at(.285);R['ha'+s]=at(.535);R['fi'+s]=at(.62);R['pr'+s]=at(.60);R['th'+s]=[k*.092,.92,0];R['sh'+s]=[k*.098,.49,.005];R['ft'+s]=[k*.1,.085,-.02]}
  return BONES.map(b=>R[b])})();
/* --- solids --- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,a,b,c)=>{const p=x/a,q=y/b,r=z/c,k=Math.sqrt(p*p+q*q+r*r),p2=p/a,q2=q/b,r2=r/c;return k<1e-4?-Math.min(a,b,c):k*(k-1)/Math.sqrt(p2*p2+q2*q2+r2*r2)};
const cone=(x,y,z,a,b,c,ra,d,e,f,rb)=>{const u=d-a,v=e-b,w=f-c,X=x-a,Y=y-b,Z=z-c,t=Math.max(0,Math.min(1,(X*u+Y*v+Z*w)/(u*u+v*v+w*w)));return Math.hypot(X-u*t,Y-v*t,Z-w*t)-(ra+(rb-ra)*t)};
const st=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const table=T=>{const n=T[0].length-1;return(y,o)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const a=T[i],b=T[i+1];let t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));t=t*t*(3-2*t);for(let k=0;k<n;k++)o[k]=a[k+1]+(b[k+1]-a[k+1])*t;return o}};
/* cheap smooth noise for folds and locks of hair */
const wob=(x,y,z)=>Math.sin(x*1.7+y*2.3+1.3)*Math.sin(y*1.9-z*2.1+.4)*.6+Math.sin(x*3.9-z*3.1+y*1.1)*.4;

/* --- the head, in head space: origin between the eyes' height and the ears --- */
const cranium=(X,y,z)=>smin(ell(X,y-.033,z+.012,.076,.093,.097),ell(X,y+.036,z-.018,.0595,.08,.066),.034);
function headSolid(x,y,z){const X=Math.abs(x);let d=cranium(X,y,z);
  if(d>.09&&y>-.1)return d;
  d=smin(d,cone(X,y,z,.056,-.045,-.006,.0125,.03,-.093,.052,.0125),.03);d=smin(d,ell(X,y+.1,z-.071,.021,.0155,.0165),.022);
  d=smin(d,ell(X-.0445,y+.016,z-.054,.024,.019,.025),.032);d=smin(d,cone(X,y,z,.007,.0235,.0865,.0065,.046,.0215,.066,.0065),.017);
  d=smax(d,-ell(X-.0315,y-.0045,z-.1035,.0205,.0115,.0205),.014);
  d=smin(d,cone(X,y,z,0,.017,.0855,.0055,0,-.028,.1055,.0078),.013);d=smin(d,Math.hypot(X,y+.0325,z-.1065)-.0095,.008);d=smin(d,ell(X-.0112,y+.0372,z-.0965,.0062,.0066,.0095),.006);
  if(z>.05&&y<-.02){d=smax(d,-(Math.hypot(X-.0062,y+.0445,z-.1)-.0032),.003);d=smin(d,ell(X,y+.064,z-.074,.029,.02,.0165),.018);
    d=smin(d,cone(X,y,z,.003,-.0578,.0932,.0042,.0225,-.0637,.0815,.0018),.005);d=smin(d,cone(X,y,z,0,-.0708,.0915,.0052,.0195,-.0668,.082,.0018),.006);d=smax(d,-cone(X,y,z,0,-.0641,.1005,.0024,.025,-.0648,.0855,.0014),.003);d=smax(d,-(Math.hypot(X*.6,y+.0835,z-.099)-.0085),.012)}
  /* ears: a shell with a rim and a hollow, set back and turned out */
  if(X>.05){const u=(X-.0785)*.88-(-(z+.014))*.47,w=(X-.0785)*.47+(z+.014)*.88,v=y+.003-w*-.18;let e=ell(u,v,w,.0075,.0305,.0185);e=smax(e,-ell(u-.0085,v-.002,w-.002,.0062,.0205,.0105),.004);d=smin(d,e,.005)}
  return d}
const NECK=(x,y,z)=>{const X=Math.abs(x);let d=cone(X,y,z,0,-.075,-.026,.05,0,-.2,-.034,.054);d=smin(d,cone(X,y,z,.045,-.06,-.035,.012,.014,-.19,.012,.012),.02);d=smin(d,cone(X,y,z,0,-.165,-.05,.035,.12,-.222,-.03,.036),.05);return smin(d,ell(X,y+.3,z+.005,.155,.12,.088),.04)};
const headNeck=(x,y,z)=>{const Y=y-HY;let d=headSolid(x,Y,z);if(Y<-.02)d=smin(d,NECK(x,Y,z),.022);return Math.max(d,1.375-y)};

/* --- hair: the skull grown outward where hair grows, and drawn under the skin where it does not, so there is no edge --- */
const HAIRLINE=table([[-.12,-.078],[-.05,-.07],[-.012,-.03],[.012,.004],[.03,-.004],[.046,.052],[.066,.074],[.1,.081]]),_t1=[0],_t4=[0,0,0,0];
const locks=(x,y,z,f=1)=>{const a=Math.atan2(x,z+.01);return Math.sin(a*19*f+wob(x*30,y*22,z*30)*2.2)*.5+Math.sin(a*43*f+y*60)*.28+wob(x*42,y*30,z*42)*.35};
const HAIR_STYLE={
  crop:{t:.0085,m:.0022},recede:{t:.0085,m:.0022,back:.034},shag:{t:.021,m:.007,low:-.05,fr:-.012},bowl:{t:.0205,m:.0028,low:.03,fr:-.034,cut:-.034},
  long:{t:.0165,m:.0045,low:-.05,fr:.004,fall:.2},loose:{t:.0155,m:.0045,low:-.05,fr:.006,fall:.31},bun:{t:.0115,m:.0026,low:0,fr:.004,bun:1},braid:{t:.0115,m:.0026,low:0,fr:.004,braid:1},
  bald:{t:.0115,m:.0045,low:-.02,top:.044},tonsure:{t:.0165,m:.0035,low:.012,hole:1,fr:-.012},fade:{t:.0125,m:.0042,only:.052}};
const hairSolid=k=>{const o=HAIR_STYLE[k];return(x,yy,z)=>{const y=yy-HY,X=Math.abs(x);let base=cranium(X,y,z);HAIRLINE(z,_t1);let line=_t1[0]+(z>.035?(o.fr||0)+(o.back||0)*(.45+Math.min(1,X/.045)):z<.012?(o.low||0):0);
  let m=st(-.004,z>.02?.036:.022,y-line+wob(x*60,y*50,z*50)*.004);if(o.top!==undefined)m*=st(o.top+.012,o.top-.008,y+z*.25);if(o.hole)m*=1-st(.052,.046,Math.hypot(x,z+.028))*st(.06,.08,y);if(o.only!==undefined)m*=st(o.only-.026,o.only+.026,y+z*.12);
  const quiff=o.only!==undefined?1+.55*st(-.03,.08,z):1;let d=base-(o.t*quiff+o.m*locks(x,y,z))*m+(1-m)*.0075;
  if(o.fall){const L=-o.fall,e=ell(X,y+.02-L*.45,z+.056,.088,-L*.62+.03,.05)-o.m*1.5*locks(x,y,z)-.002;d=smin(d,smax(e,z-.028+Math.max(0,-y)*.12,.02),.018)}
  if(o.bun)d=smin(d,ell(X,y-.022,z+.118,.042,.036,.03)-.003*Math.sin(Math.atan2(x,y-.022)*3+Math.hypot(x,y-.022)*260),.01);
  if(o.braid){const a=(cone(X,y,z,.07,-.03,-.03,.017,.088,-.15,.03,.0155)),b=cone(X,y,z,.088,-.15,.03,.0155,.078,-.32,.082,.009),w=.0042*Math.sin(y*210+(X-.08)*160);d=smin(d,smin(a,b,.01)-w,.012)}
  if(o.cut!==undefined)d=smax(d,o.cut-y,.006);return d}};
const beardSolid=k=>(x,yy,z)=>{const y=yy-HY,X=Math.abs(x),T={full:.0135,long:.0135,short:.006,goat:.009,mous:0}[k];let d=9;
  if(T){let base=smin(cranium(X,y,z),cone(X,y,z,.056,-.045,-.006,.0125,.03,-.093,.052,.0125),.03);base=smin(base,ell(X,y+.1,z-.071,.021,.0155,.0165),.022);base=smin(base,ell(X,y+.064,z-.074,.029,.02,.0165),.018);
    const line=-.034-.026*st(.03,.075,z)+(z<.02?.03:0);let m=st(-.004,.014,line-y+wob(x*70,y*60,z*60)*.004)*st(-.02,.004,z);m*=st(.82,1.3,Math.hypot(X/.0265,(y+.066)/.0105));if(k==='goat')m*=st(.032,.022,X);m*=st(-.145,-.12,y+(k==='long'?.1:0));
    d=base-(T+.0032*locks(x,y,z,1.4))*m+(1-m)*.007;
    if(k==='long')d=smin(d,smax(ell(X,y+.145,z-.062,.041-.1*Math.max(0,-y-.14),.085,.026)-.004*locks(x,y,z,1.3),y+.082,.012),.015);if(k==='full')d=smin(d,ell(X,y+.115,z-.066,.036,.024,.022)-.003*locks(x,y,z,1.3),.014)}
  if(k!=='short'||1){const s=k==='mous'?1.12:1;d=smin(d,Math.min(cone(X,y,z,.002,-.0525,.0955,.0052*s,.021,-.0585,.0865,.0046*s),cone(X,y,z,.021,-.0585,.0865,.0046*s,.032,-.0705,.073,.002))-.0013*locks(x*2,y,z,2),.004)}return d};

/* --- hands: palm, four fingers with a natural curl, thumb --- */
const armFrame=(x,y,z)=>{const X=Math.abs(x)-.176,Y=y-SHY;return[X*ARM[0]+Y*ARM[1],X*-ARM[1]+Y*ARM[0],z+.015]};       // along, outward, forward
function handSolid(x,y,z){const[s,q,w]=armFrame(x,y,z),a=s-.535;if(a>.25||a<-.16)return Math.max(a-.22,-a-.16)+.01;let d=cone(s,q,w*1.0,.40,0,0,.036,.545,0,0,.026);d=smin(d,ell(a-.052,q+.002,w-.002,.052,.0165,.042),.018);
  for(let i=0;i<4;i++){const f=(1.45-i)*.0205,l=[.066,.077,.072,.055][i],b=.088-Math.abs(i-1.3)*.005,c1=-.006,c2=-.022;d=smin(d,smin(cone(a,q,w,b,0,f*.92,.0092,b+l*.52,c1,f*1.02,.0082),cone(a,q,w,b+l*.52,c1,f*1.02,.0082,b+l*.98,c2,f*1.0,.0066),.004),.006)}
  d=smin(d,smin(cone(a,q,w,.022,-.004,.026,.0135,.058,-.014,.052,.0098),cone(a,q,w,.058,-.014,.052,.0098,.088,-.022,.058,.0078),.005),.012);return d}
const armSkin=(x,y,z)=>{const[s,q,w]=armFrame(x,y,z);let d=cone(s,q,w,.2,0,0,.046,.33,0,.004,.043);d=smin(d,cone(s,q,w,.33,0,.004,.043,.545,0,0,.0262),.03);return Math.max(smin(d,handSolid(x,y,z),.01),.2-s)};

/* --- legs and feet --- */
const LEG=(x,y,z,g=0)=>{const X=Math.abs(x);let d=cone(X,y,z,.09,.9,.002,.086+g,.097,.53,.008,.056+g);d=smin(d,cone(X,y,z,.097,.5,.012,.053+g,.099,.37,-.004,.055+g),.03);d=smin(d,cone(X,y,z,.099,.37,-.004,.055+g,.1,.1,-.02,.036+g),.03);d=smin(d,ell(X-.096,y-.5,z-.032,.038,.042,.03),.02);return d};
const hoseSolid=(x,y,z)=>{const X=Math.abs(x),k=st(.62,.5,y)*st(.43,.49,y);let d=LEG(x,y,z,.006)-.0024*Math.sin(y*150+wob(x*30,y*20,z*30)*3)*k-.0012*wob(x*50,y*26,z*50);return smin(d,ell(X,y-.93,z,.16,.12,.11),.03)};
const FOOT=(x,y,z,g=0)=>{const X=Math.abs(x)-.1,t=st(-.06,.17,z);let d=ell(X-.004*t,y-.036-.016*(1-t),z-.05,.041+g,.036+g,.135+g);d=smin(d,ell(X,y-.04,z+.045,.033+g,.04+g,.036+g),.03);d=smin(d,cone(X,y,z,0,.05,-.02,.038+g,0,.14,-.022,.04+g),.035);return d};
const shoeSolid=(x,y,z)=>{const X=Math.abs(x)-.1,wr=.0016*Math.sin(z*160+X*50)*st(.02,.07,z)*st(.13,.09,z);let d=smax(FOOT(x,y,z,.005)-wr,y-.135-.02*st(-.02,-.07,z),.006);d=smin(d,smax(ell(X,y-.012,z-.048,.045,.03,.143),y-.013,.004),.003);return Math.max(d,-y)};
const bootSolid=(x,y,z)=>{const X=Math.abs(x)-.1;let d=smin(FOOT(x,y,z,.007),cone(X,y,z,0,.09,-.018,.05,0,.4,-.004,.073),.04);d-=.0035*Math.sin(y*95+wob(x*20,y*12,z*20)*2.6)*st(.36,.2,y)*st(.05,.11,y);d=smax(d,y-.4,.006);d=smin(d,smax(cone(X,y,z,0,.36,-.004,.077,0,.415,-.003,.079),Math.abs(y-.385)-.026,.006),.004);d=smin(d,smax(ell(X,y-.014,z-.048,.047,.032,.146),y-.017,.004),.003);return Math.max(d,-y)};

/* --- cloth: one bodice and skirt profile, cut and folded in many ways ---
   o.hem height of the hem, o.flare how wide, o.sl sleeve length along the arm, o.sr sleeve width at the cuff, o.n folds round the skirt */
const TORSO=table([[.8,.166,.118,-.002],[.93,.168,.122,-.004],[1.03,.15,.108,0],[1.13,.154,.11,.003],[1.24,.17,.12,.003],[1.33,.176,.117,-.006],[1.41,.146,.09,-.016],[1.465,.088,.07,-.024],[1.51,.064,.062,-.026]]);
function clothSolid(o){const g=o.g||.012,hem=o.hem,fl=o.flare,n=o.n||9,amp=o.amp===undefined?.02:o.amp,sl=o.sl===undefined?.535:o.sl,sr=o.sr||.043,waist=o.waist===undefined?1.02:o.waist,neck=o.neck||0;
  return(x,y,z)=>{if(y<hem-.05)return hem-y;TORSO(Math.max(.86,y),_t4);let w=_t4[0]+g,D=_t4[1]+g,c=_t4[2];const X=Math.abs(x);
    let blouse=o.loose?o.loose*(.5+.5*Math.sin(Math.max(0,Math.min(1,(y-waist)/.2))*3.1416*1.0))*st(waist-.01,waist+.05,y)*st(1.36,1.15,y):0;w+=blouse;D+=blouse*.8;
    const down=Math.max(0,waist-.05-y),a=Math.atan2(x/w,(z-c)/D);if(down>0){const f=down/(waist-.05-hem);w+=fl*f*(1-.25*f)+.004;D+=fl*.82*f*(1-.2*f)+.004;const am=amp*st(0,.55,f);const ph=a*n+wob(x*3,y*1.2,z*3)*.8+down*.35;const s=Math.sin(ph)+.35*Math.sin(ph*2.03+1);w+=s*am;D+=s*am}
    let d=(Math.hypot(x/w,(z-c)/D)-1)*Math.min(w,D)*.92;
    if(y>1&&!o.flat){d-=.0032*Math.sin((y*1.0+X*.9)*62+wob(x*9,y*9,z*9)*3)*st(1.0,1.06,y)*st(1.4,1.22,y)*(o.taut?.45:1);d-=.0045*st(.06,0,Math.abs(y-waist-.03))*Math.max(0,Math.sin(a*15+wob(x*12,0,z*12)*2))}
    d=smin(d,cone(X,y,z,.028,1.448,-.032,.048+g,.17,1.394,-.018,.05+g),.035);if(o.bust)d=smin(d,ell(X-.068,y-1.262,z-.088,.062,.056,.044)-g*.5,.05);
    if(sl>0){const[s,q,W]=armFrame(x,y,z),t=Math.max(0,Math.min(1,s/.535)),r0=.0585+g*.5;let r=t<.53?lerp(r0,.05+g*.4,t/.53):lerp(.05+g*.4,sr,(t-.53)/.47);const el=st(.1,0,Math.abs(s-.3)),cu=st(.16,0,Math.abs(s-sl+.05));
      const drop=o.wide?st(.25,.52,s)*o.wide:0;let e=Math.hypot(q+drop*.55,W*(1-.12*(drop>0)),Math.min(0,s))-r-drop*.5;e*=.94;e-=(.0044*el+.0032*cu+.0008)*Math.sin(s*(o.wide?60:104)+Math.atan2(q,W)*1.5+wob(x*8,y*8,z*8)*2.2);e=smax(e,s-sl,.004);d=smin(d,e,.045);}
    else d=smax(d,X-.172-Math.max(0,1.3-y)*.6,.012);
    if(neck){d=smax(d,-(ell(x,y-1.53,z-.045-neck*.2,.062+neck*.5,.055+neck,.09)),.01)}else d=smax(d,y-(1.492+(z+.02)*-.12),.004);
    if(o.open)d=smax(d,-(Math.max(X-(.012+o.open*st(1.0,hem,y)),-z,y-.99)),.008);if(o.vent)d=smax(d,-Math.max(X-.006-.02*st(.9,hem,y),z,y-.8),.006);
    d=smax(d,hem+(o.rag?.012*wob(x*40,2,z*40):0)-y,.004);return d}}

/* --- turning a solid into a mesh: surface nets, then each vertex is slid onto the true surface --- */
function sculpt(f,lo,hi,c){const nx=Math.ceil((hi[0]-lo[0])/c)+1,ny=Math.ceil((hi[1]-lo[1])/c)+1,nz=Math.ceil((hi[2]-lo[2])/c)+1,V=new Float32Array(nx*ny*nz),B0=4,far=c*B0*.95;
  for(let k=0;k<nz;k+=B0)for(let j=0;j<ny;j+=B0)for(let i=0;i<nx;i+=B0){const m=f(lo[0]+(i+1.5)*c,lo[1]+(j+1.5)*c,lo[2]+(k+1.5)*c),skip=Math.abs(m)>far*1.35;for(let r=k;r<Math.min(nz,k+B0);r++)for(let q=j;q<Math.min(ny,j+B0);q++)for(let p=i;p<Math.min(nx,i+B0);p++)V[(r*ny+q)*nx+p]=skip?m:f(lo[0]+p*c,lo[1]+q*c,lo[2]+r*c)}
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],at=(i,j,k)=>(k*ny+j)*nx+i,E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=at(i,j,k),v=[V[o],V[o+1],V[o+nx],V[o+nx+1],V[o+nx*ny],V[o+nx*ny+1],V[o+nx*ny+nx],V[o+nx*ny+nx+1]];let n=0;for(const q of v)n+=q<0;if(!n||n===8)continue;let x=0,y=0,z=0,m=0;
    for(const[a,b]of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;m++}
    id[o]=P.length/3;P.push(lo[0]+(i+x/m)*c,lo[1]+(j+y/m)*c,lo[2]+(k+z/m)*c)}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=at(i,j,k),a=V[o]<0;const quad=(p,q,r,s,fl)=>{if(p<0||q<0||r<0||s<0)return;fl?I.push(p,r,q,p,s,r):I.push(p,q,r,p,r,s)};
    if(a!==V[o+1]<0)quad(id[o],id[o-nx],id[o-nx-nx*ny],id[o-nx*ny],!a);if(a!==V[o+nx]<0)quad(id[o],id[o-nx*ny],id[o-1-nx*ny],id[o-1],!a);if(a!==V[o+nx*ny]<0)quad(id[o],id[o-1],id[o-1-nx],id[o-nx],!a)}
  const N=new Float32Array(P.length),A=new Float32Array(P.length/3),e=Math.min(.002,c*.3),G=(x,y,z,o,h)=>{o[0]=f(x+h,y,z)-f(x-h,y,z);o[1]=f(x,y+h,z)-f(x,y-h,z);o[2]=f(x,y,z+h)-f(x,y,z-h);const l=Math.hypot(...o)||1;o[0]/=l;o[1]/=l;o[2]/=l;return l/(2*h)},g=[0,0,0];
  for(let i=0;i<A.length;i++){const q=i*3;for(let r=0;r<2;r++){const d=f(P[q],P[q+1],P[q+2]),l=Math.max(.35,G(P[q],P[q+1],P[q+2],g,e)),m=Math.max(-c*.7,Math.min(c*.7,d/l));P[q]-=g[0]*m;P[q+1]-=g[1]*m;P[q+2]-=g[2]*m}
    G(P[q],P[q+1],P[q+2],g,Math.max(e,c*.35));N[q]=g[0];N[q+1]=g[1];N[q+2]=g[2];let ao=0;for(const h of[.012,.032])ao+=Math.max(0,Math.min(1,f(P[q]+g[0]*h,P[q+1]+g[1]*h,P[q+2]+g[2]*h)/h));A[i]=ao/2}
  return{P,N,A,I}}

/* --- which bones move a point. Two smooth blends at every joint; skirts follow both legs --- */
/* how far a point belongs to the sleeve and not the body beside it */
const armSide=(X,y)=>{const u=st(1.2,1.36,y),t=lerp(.216,.15,u)+Math.max(0,.95-y)*.62,w=lerp(.013,.06,u);return st(t-w,t+w,X)};
const _w=new Float32Array(BONES.length);
function rig(x,y,z,mode){_w.fill(0);const L=x>=0,sd=L?0:1,X=Math.abs(x),b=(n,v)=>{_w[BI[n]]+=v},two=(n,v)=>{_w[BI[n]+sd]+=v};
  if(mode==='head'){const h=st(-.155,-.085,y-HY+z*.55),n=st(-.235,-.17,y-HY)*(1-h);b('head',h);b('neck',n);b('chest',1-h-n);return}
  if(mode==='hat'){b('head',1);return}
  const[s,q]=armFrame(x,y,z);let A=mode==='arm'?1:st(-.055,.065,s)*armSide(X,y);
  if(A>0){const e=st(-.04,.04,s-.285),h=st(-.022,.018,s-.535),f=st(-.004,.028,s-.62);two('uaL',A*(1-e));two('faL',A*e*(1-h));two('haL',A*h*(1-f));two('fiL',A*f)}
  const T=1-A;if(T<=0)return;
  if(y<.97){const cloth=mode==='skirt',k=cloth?st(.99,.76,y)*.88:st(1.0,.86,y),lr=st(cloth?-.13:-.025,cloth?.13:.025,x),kn=cloth?st(.56,.16,y)*.62:st(.545,.435,y),an=cloth?0:st(.125,.075,y);b('hips',T*(1-k));
    b('thL',T*k*lr*(1-kn));b('thR',T*k*(1-lr)*(1-kn));b('shL',T*k*lr*kn*(1-an));b('shR',T*k*(1-lr)*kn*(1-an));b('ftL',T*k*lr*an);b('ftR',T*k*(1-lr)*an);return}
  const h=st(1.09,.99,y),c=st(1.14,1.27,y),cl=st(.05,.16,X)*st(1.27,1.42,y)*.7,n=st(1.47,1.515,y);b('hips',T*h);b('spine',T*(1-h)*(1-c));b('chest',T*(1-h)*c*(1-cl)*(1-n));two('clL',T*(1-h)*c*cl*(1-n));b('neck',T*(1-h)*c*n)}
function fourBones(I,W){const L=[];for(let i=0;i<_w.length;i++)if(_w[i]>.004)L.push([_w[i],i]);L.sort((a,b)=>b[0]-a[0]);let t=0;for(let i=0;i<4;i++)t+=L[i]?L[i][0]:0;for(let i=0;i<4;i++){I.push(L[i]?L[i][1]:0);W.push(L[i]?L[i][0]/t:0)}}

/* --- colour slots: a garment names a slot, a person decides what the slot is made of --- */
const SL={skin:0,hair:1,main:2,legs:3,over:4,leather:5,linen:6,hat:7,steel:8,brass:9,wood:10,eye:11,trim:12,black:13,white:14,straw:15};
/* kinds of body a point belongs to, for weight, build and faces */
const KD={prop:0,torso:1,arm:2.25,leg:3,head:4};
const PART={};                                                          // name -> [geometry for near, middle and far]
const partDef=[];
const CUT={};
/* s slot or function, seam distance to the nearest edge of the cloth, loose how freely it swings */
const solid=(n,f,lo,hi,c,o)=>partDef.push({n,f,lo,hi,c,...o});
const armS=(x,y,z)=>armFrame(x,y,z)[0];
const hemSeam=(hem,sl)=>(x,y,z)=>{const s=armS(x,y,z),q=0;return Math.min(y-hem,sl>0&&s>.1&&armSide(Math.abs(x),y)>.5?Math.max(0,sl-s):9,1.495-y>0&&Math.abs(x)<.1?1.495-y:9)};
const sewn=(n,o,x={})=>solid(n,CUT[n]=clothSolid(o),[-.62,o.hem-.03,-.34],[.62,1.53,.34],x.c||.0135,{rig:'skirt',s:SL.main,seam:hemSeam(o.hem,o.sl===undefined?.535:o.sl),loose:(X,y)=>st(.95,o.hem,y)*Math.min(1,(1-o.hem)*1.2),kind:(x,y,z)=>1+st(.02,.1,armS(x,y,z))*armSide(Math.abs(x),y),...x});
