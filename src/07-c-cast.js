/* ===== DRAWING PEOPLE: one material, one draw per part and level of detail, however many wear it =====
   Two small textures hold everything that differs between people. uB: a row of bone matrices, rewritten each frame.
   uL: a row of colours, fabrics and features, written once when a person first appears. */
const NB=BONES.length,BW=NB*3+4,LW=24;
/* what a slot is made of */
const FB={wool:0,linen:1,fine:2,silk:3,leather:4,steel:5,mail:6,hair:7,skin:8,wood:9,brass:10,straw:11,fur:12,eye:13,russet:14};
let noiseT;function clothNoise(){if(noiseT)return noiseT;const n=256,d=new Uint8Array(n*n*4),r=RNG(77),mk=c=>{const g=new Float32Array(c*c);for(let i=0;i<g.length;i++)g[i]=r();return(x,y)=>{const u=x/n*c,v=y/n*c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),w=(p,q)=>g[((q%c+c)%c)*c+(p%c+c)%c];return lerp(lerp(w(i,j),w(i+1,j),s),lerp(w(i,j+1),w(i+1,j+1),s),t)}};
  const a=[4,8,16,32,64].map(mk),f=[128,256].map(mk),s=[mk(256),mk(128),mk(64)];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;let v=0,A=.5;for(const g of a){v+=g(x,y)*A;A*=.5}d[k]=v*255/.97;d[k+1]=(f[0](x,y)*.5+f[1](x,y)*.5)*255;d[k+2]=(s[0](x,(y/16)%n)*.45+s[1](x,(y/20)%n)*.35+s[2](x,(y/28)%n)*.2)*255;d[k+3]=a[2](x,y)*255}
  noiseT=new THREE.DataTexture(d,n,n);noiseT.wrapS=noiseT.wrapT=THREE.RepeatWrapping;noiseT.magFilter=THREE.LinearFilter;noiseT.minFilter=THREE.LinearMipmapLinearFilter;noiseT.generateMipmaps=true;noiseT.anisotropy=4;noiseT.needsUpdate=true;return noiseT}
const VS_CAST=`attribute vec4 aK,aI,aW;attribute float aA,iRow;uniform highp sampler2D uB,uL;uniform float uTime,uFine;
  float gs(vec3 d,float r){return exp(-dot(d,d)/(r*r));}float hump(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
  vec4 L_(int i){return texelFetch(uL,ivec2(i,int(iRow+.5)),0);}vec4 B_(int i){return texelFetch(uB,ivec2(i,int(iRow+.5)),0);}
  /* bodies and faces: every person bends the same sculpture their own way */
  vec3 shape(vec3 p,vec3 n,float kd,vec4 A,vec4 B,vec4 C,vec4 D,vec4 E,vec4 X,vec4 T){float m=A.y,mu=A.z,fe=A.w;
    if(kd>3.5&&p.y>1.35){vec3 h=p-vec3(0.,${HY},0.);float s=h.x<0.?-1.:1.;h.x*=s;
      if(kd<4.5){float nk=smoothstep(-.09,-.14,h.y);h.xz*=1.+nk*(.13*mu+.16*m-.13*fe);h.z+=nk*.0;}
      float low=smoothstep(.0,-.075,h.y)*(1.-smoothstep(-.12,-.17,h.y));
      h.x*=1.+low*(B.w*.17-.1*fe+.1*max(m,0.))+hump(h.y,-.02,.04)*smoothstep(.0,.07,h.z)*(C.y*.075-.03*B.x);
      h.y+=min(0.,h.y)*D.w*.13*smoothstep(-.14,-.10,h.y);
      vec3 q=h;h.z+=gs(q-vec3(0.,-.03,.107),.021)*(B.y*.0085-.002*fe);h.y+=gs(q-vec3(0.,-.035,.107),.02)*(-B.y*.005+.002*fe);h.x+=q.x*gs(q-vec3(.008,-.036,.1),.017)*(B.z*.55-.12*fe);
      h.z+=gs(q-vec3(0.,-.002,.095),.014)*(E.y*.0065-.0016*fe);h.z+=gs(q-vec3(0.,-.1,.074),.026)*(C.x*.009+.003*mu-.004*fe);h.y-=gs(q-vec3(0.,-.105,.07),.03)*C.x*.005;
      h.z+=gs(q-vec3(.03,.024,.082),.022)*(C.z*.0045-.0035*fe+.002*mu);h.xz+=gs(q-vec3(.05,-.045,.055),.03)*vec2(1.,.6)*(m*.0085-B.x*.0055);
      h.yz+=gs(q-vec3(.0,-.115,.03),.036)*max(m+B.x*.35,0.)*vec2(-.011,.006);h.x+=gs(q-vec3(.0315,.002,.08),.022)*E.x*.003;
      h.y+=gs(q-vec3(.012,-.057,.09),.0085)*(D.x*.0011+.0008*fe);h.y-=gs(q-vec3(.01,-.072,.09),.0095)*(D.x*.0016+.0011*fe);h.z+=gs(q-vec3(.0,-.065,.092),.016)*(D.x*.0022+.0012*fe-.0026*B.x);h.x+=gs(q-vec3(.026,-.064,.08),.013)*D.y*.0045;
      h.x+=gs(q-vec3(.085,-.0,-.015),.024)*D.z*.007;if(T.w>.5&&aK.x<.5)h.x=min(h.x,.0745);if(T.z>.5&&aK.x>.5&&aK.x<1.5)h*=vec3(1.,1.,1.)-vec3(.13,.13,.13)*(T.w>.5?smoothstep(-.09,-.02,h.y):smoothstep(.035,.075,h.y+h.z*.1));h.x+=gs(q-vec3(.05,-.045,.052),.026)*fe*.0052;h.xz-=gs(q-vec3(.044,-.088,.03),.034)*fe*vec2(.0066,.0);h.x-=gs(q-vec3(.0,-.107,.078),.024)*q.x*.32*fe;h.z-=gs(q-vec3(.03,.027,.082),.024)*fe*.0016;h.z+=gs(q-vec3(.0,-.064,.092),.013)*fe*.0016;h.z+=gs(q-vec3(.036,-.045,.075),.02)*fe*.0022;h.y-=gs(q-vec3(.08,-.03,-.01),.018)*B.x*.007;
      /* expression */
      float cor=gs(q-vec3(.027,-.065,.08),.0145);h.x+=cor*X.y*.0042;h.y+=cor*X.y*.0058;h.z-=cor*X.y*.0016;h.yz+=gs(q-vec3(.043,-.026,.068),.02)*max(X.y,0.)*vec2(.0032,.0026);
      h.y+=gs(q-vec3(.034,.028,.08),.017)*X.z*.0055;h.y-=gs(q-vec3(.01,.026,.09),.011)*max(-X.z,0.)*.004;h.x-=gs(q-vec3(.012,.026,.09),.011)*max(-X.z,0.)*.0025;
      float jw=smoothstep(-.0645,-.0665,q.y)*smoothstep(-.17,-.12,q.y)*smoothstep(-.02,.05,q.z);h.y-=jw*X.w*.0125*smoothstep(.055,.01,q.x*.8);h.z-=jw*X.w*.004;h.y+=gs(q-vec3(.0,-.057,.092),.012)*X.w*.0014;
      h.x*=s;p=h+vec3(0.,${HY},0.);}
    else if(kd<=2.||kd>2.5){float ar=kd>2.5?0.:clamp(kd-1.,0.,1.);vec3 p0=p;float y=p.y;if(abs(p.x)<.4&&y>.6&&y<1.5){float r=1.+m*(.24*hump(y,1.06,.17)+.12*hump(y,1.31,.13)+.13*hump(y,.9,.14))+mu*.05*hump(y,1.33,.13);p.xz*=vec2(r,mix(r,1.,.3));
        p.x*=1.-fe*.09*hump(y,1.07,.09)+fe*.055*hump(y,.92,.12)-fe*.05*hump(y,1.38,.1);p.z+=max(m,0.)*.075*hump(y,1.05,.15)*smoothstep(-.02,.11,p.z)*(1.-.5*smoothstep(.05,.2,abs(p.x)));p.z+=mu*.012*hump(y,1.32,.09)*smoothstep(.0,.08,p.z);}
      if(ar>0.)p=mix(p,p0+n*(m*.0085+mu*.0075-fe*.0045)*smoothstep(.62,.45,abs(p0.x)),ar);if(kd>2.5)p+=n*(m*.011+mu*.004-fe*.002)*smoothstep(.1,.4,y);}
    else if(kd>2.)p+=n*(m*.0085+mu*.0075-fe*.0045)*smoothstep(.62,.45,abs(p.x));
    return p;}
  varying vec3 vR,vRn;varying float vSeam,vAo;flat varying float vRow,vSlot,vKd;
  vec3 cPos,cNor;
  void figure(bool wantN){vec4 A=L_(16),B=L_(17),C=L_(18),D=L_(19),E=L_(20),T=L_(23),X=B_(${NB*3});float kd=aK.w;vec3 p=position,n=normal;
    if(kd>4.5){float s=p.x<0.?-1.:1.;vec3 e=vec3(s*${.0312},${HY+.0015},.0752),r=(p-e)*(1.+C.w*.11);vec4 G=B_(${NB*3+1});float an=kd<5.5?0.:kd<6.5?(-.03+.04*A.w-B.x*.13-X.x*.62+G.y*.35+X.z*.06):(X.x*.05+max(X.y,0.)*.1-B.x*.05+G.y*.2);
      float c=cos(-an),q=sin(-an);r=vec3(r.x,r.y*c-r.z*q,r.y*q+r.z*c);n=vec3(n.x,n.y*c-n.z*q,n.y*q+n.z*c);p=e+r;p.x+=s*E.x*.003;}
    else{vec3 o=shape(p,n,kd,A,B,C,D,E,X,T);if(wantN&&uFine>.5){vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);float h=.0016;vec3 u=shape(p+t*h,n,kd,A,B,C,D,E,X,T)-o,v=shape(p+b*h,n,kd,A,B,C,D,E,X,T)-o;vec3 nn=cross(u,v);if(dot(nn,nn)>0.)n=normalize(nn)*sign(dot(nn,n)+1e-9);}p=o;}
    vec4 a0=vec4(0.),a1=vec4(0.),a2=vec4(0.);for(int i=0;i<4;i++){float w=aW[i];if(w>.002){int k=int(aI[i]+.5)*3;a0+=B_(k)*w;a1+=B_(k+1)*w;a2+=B_(k+2)*w;}}
    float wt=aW.x+aW.y+aW.z+aW.w;a0/=wt;a1/=wt;a2/=wt;vec4 P=vec4(p,1.);cPos=vec3(dot(a0,P),dot(a1,P),dot(a2,P));cNor=normalize(vec3(dot(a0.xyz,n),dot(a1.xyz,n),dot(a2.xyz,n)));
    if(aK.z>.001){vec4 G=B_(${NB*3+1}),W=B_(${NB*3+2});float l=aK.z;float f=sin(G.z*2.+p.x*9.+p.y*5.)*G.w+sin(uTime*2.3+cPos.x*1.1+cPos.z*.8+p.x*7.)*W.z;cPos.xz+=W.xy*l+vec2(f,f*.6)*l*.05;cPos.y+=dot(W.xy,W.xy)*l*.25;}
    vR=p;vRn=normal;vSeam=aK.y;vAo=aA;vRow=iRow;vSlot=aK.x;vKd=kd;vR=position;}
`;
const FS_CAST=`uniform highp sampler2D uL;uniform sampler2D uN;uniform float uWet,uMail,uFur,uTime;varying vec3 vR,vRn;varying float vSeam,vAo;flat varying float vRow,vSlot,vKd;
  uniform highp sampler2D uB;float hgt,rgh,mtl,shn,skn;vec3 alb;
  vec4 Lk(int i){return texelFetch(uL,ivec2(i,int(vRow+.5)),0);}
  vec4 tri(vec3 p,float s){vec3 w=pow(abs(vRn),vec3(4.));w/=w.x+w.y+w.z;return texture2D(uN,p.zy*s)*w.x+texture2D(uN,p.xz*s)*w.y+texture2D(uN,p.xy*s)*w.z;}
  float ln(float d,float w){return 1.-smoothstep(0.,w,abs(d));}float g3(vec3 d,float r){return exp(-dot(d,d)/(r*r));}
  /* over and under: threads that show when you stand close */
  float weave(vec2 q){vec2 c=floor(q),f=fract(q)-.5;float o=mod(c.x+c.y,2.);return mix((1.-4.*f.x*f.x)*(1.-.5*abs(f.y)),(1.-4.*f.y*f.y)*(1.-.5*abs(f.x)),o);}
  void person(float dist){vec4 pal=Lk(int(vSlot+.5)),A=Lk(16),B=Lk(17),C=Lk(18),E=Lk(20),F=Lk(21),H=Lk(22),T=Lk(23);float ty=pal.a;if(uMail>.5)ty=6.;if(uFur>.5)ty=12.;float px=length(fwidth(vR)),near=1.-smoothstep(.0009,.0026,px),mid=1.-smoothstep(9.,34.,dist);
    vec3 p=vR,sd=vec3(F.w*7.1,F.w*3.7,F.w*5.3);vec4 n1=tri(p+sd,2.2),n2=tri(p+sd,9.);alb=pal.rgb;hgt=0.;rgh=.92;mtl=0.;shn=0.;skn=0.;vec2 wq=(abs(vRn.x)>abs(vRn.z)?p.zy:p.xy);
    bool body=ty<4.5||ty>13.5;
    if(vKd>4.5&&vKd<5.5){vec3 e=vec3(p.x<0.?-.0312:.0312,${HY+.0015},.0752),d=normalize(p-e);vec4 G=texelFetch(uB,ivec2(${NB*3+1},int(vRow+.5)),0);vec3 g=normalize(vec3(G.x,G.y,1.));float a=acos(clamp(dot(d,g),-1.,1.));
      vec3 sc=mix(vec3(.50,.465,.43),vec3(.55,.36,.31),smoothstep(.45,1.1,abs(d.x)));float ir=smoothstep(.50,.46,a);float sp=texture2D(uN,vec2(atan(d.y-g.y,d.x-g.x)*.8,a*.3)).b;vec3 ic=pal.rgb*(.55+.9*sp)*mix(1.5,.35,smoothstep(.22,.48,a));alb=mix(sc,ic,ir);alb*=1.-smoothstep(.215,.185,a)*.97;alb*=.45+.55*smoothstep(.55,.05,d.y);rgh=.09;return;}
    if(ty>7.5&&ty<8.5){skn=1.;rgh=.56;vec3 h=p-vec3(0.,${HY},0.);float X=abs(h.x),age=B.x;alb*=.93+.14*n1.r;alb=mix(alb,alb*vec3(1.05,.86,.8),smoothstep(.5,.75,n2.r)*.35+H.z*.25*n1.a);
      if(vKd>3.5&&h.y>-.16){float fr=smoothstep(.0,.05,h.z);
        float red=g3(vec3(X,h.yz)-vec3(.045,-.028,.066),.024)*(.55+H.z)+g3(vec3(X,h.yz)-vec3(0.,-.034,.112),.014)*(.6+H.z*1.3)+smoothstep(.074,.09,X)*.55;alb=mix(alb,alb*vec3(1.08,.74,.68),clamp(red,0.,1.)*.32);
        float sock=g3(vec3(X,h.yz)-vec3(.031,-.004,.084),.0175);alb*=1.-sock*vec3(.15,.24,.21)*(1.+age*.6)*(1.-.5*A.w);
        float lip=smoothstep(.0315,.026,X+abs(h.y+.064)*.4)*smoothstep(.0125,.0085,abs(h.y+.0642+.0025*cos(X*150.)*step(h.y,-.064)))*smoothstep(.07,.078,h.z);alb=mix(alb,alb*mix(vec3(.88,.56,.52),vec3(.9,.42,.40),A.w),lip*.68);rgh-=lip*.16;
        float slit=smoothstep(.0021,.0006,abs(h.y+.0645+X*.012))*smoothstep(.0285,.024,X)*smoothstep(.07,.08,h.z);alb*=1.-slit*.86;
        alb*=1.-.85*smoothstep(.0042,.002,length(vec2(X-.0064,h.y+.0445)))*step(.085,h.z);
        float st=texture2D(uN,vec2(h.x*9.+h.y*3.,h.y*2.)).b,by=.0235+.0065*sin(clamp(X-.008,0.,.045)*62.)-X*.02,bw=mix(.0052,.0021,smoothstep(.02,.052,X))*(1.+C.z*.35-A.w*.32);float brow=smoothstep(bw,bw*.35,abs(h.y-by))*smoothstep(.006,.011,X)*smoothstep(.055,.046,X)*smoothstep(.05,.06,h.z);vec3 hc=Lk(1).rgb;alb=mix(alb,hc*.75,brow*(.55+.6*st)*.92);hgt+=brow*st*.0006;
        float jaw=smoothstep(-.036,-.052,h.y+smoothstep(.03,.0,h.z)*-.03)*smoothstep(-.15,-.115,h.y)*smoothstep(-.012,.012,h.z)*(1.-lip);jaw=max(jaw,g3(vec3(X*.55,h.yz)-vec3(.0,-.0525,.094),.011));float dots=texture2D(uN,p.xy*14.+p.z*7.).g;alb=mix(alb,mix(alb*.72,hc,.35),jaw*E.w*(.35+.75*smoothstep(.35,.65,dots)));
        float fz=smoothstep(.6,.7,texture2D(uN,h.xy*27.+F.w).a*.75+texture2D(uN,h.xy*5.).r*.3)*fr;alb=mix(alb,alb*vec3(.72,.52,.4),fz*E.z*smoothstep(-.06,-.02,h.y)*smoothstep(.06,.03,h.y));
        float sp=smoothstep(.70,.76,texture2D(uN,p.xy*9.+F.w*3.).a)*age;alb=mix(alb,alb*vec3(.74,.58,.46),sp*.55);
        /* lines that come with years, and with weather */
        float wr=0.;wr+=sin(h.y*620.+sin(h.x*70.)*1.2+n2.r*3.)*smoothstep(.036,.05,h.y)*smoothstep(.085,.066,h.y)*smoothstep(.055,.03,X)*fr;wr-=ln((h.y+.03)*.62+(X-.024)*.78-.0,.0032)*smoothstep(-.068,-.055,h.y)*smoothstep(-.022,-.034,h.y)*2.2*fr;
        float cf=smoothstep(.046,.052,X)*smoothstep(.07,.06,X)*smoothstep(.024,.012,abs(h.y-.001));wr+=sin(atan(h.y-.001,X-.04)*22.)*cf*.6;wr-=ln(h.y+.0165+(X-.03)*(X-.03)*-7.,.0022)*smoothstep(.052,.044,X)*smoothstep(.01,.018,X)*1.6*fr;
        float ag=smoothstep(.22,1.,age);hgt+=wr*.0009*ag;alb*=1.+min(0.,wr)*.085*ag*(1.-.35*A.w);
        if(H.w>.5){vec2 a=vec2(.03,-.012)*(H.w<1.5?1.:-1.)*vec2(1.,1.),q=h.xy-a;float s=ln(q.x*.86+q.y*.5+sin(q.y*120.)*.0008,.0021)*smoothstep(.027,.02,abs(q.y*.86-q.x*.5))*fr;alb=mix(alb,vec3(.72,.48,.42)*1.05,s*.7);hgt-=s*.0008;}
        float L=h.z>.03?mix(.0,.078,smoothstep(.03,.062,h.z)):mix(-.07,.0,smoothstep(-.06,.012,h.z));float sc=smoothstep(L-.003,L+.015,h.y+(n2.r-.5)*.02);if(H.y>.5)sc*=smoothstep(-.055,.062,h.y);alb=mix(alb,hc*.8,sc*H.x*(.72+.3*dots));}
      else{alb=mix(alb,alb*vec3(1.02,.8,.74),.25+.3*n2.r);float s=length(vec2(abs(p.x)-.176,p.y-1.398));hgt+=sin(s*900.)*.00012*smoothstep(.6,.62,s);alb*=1.-F.x*.38*smoothstep(.35,.75,n2.r+smoothstep(.5,.7,s)*.25);alb=mix(alb,vec3(.05,.045,.04),F.y*.55*smoothstep(.3,.7,n1.r));}
      alb=mix(alb,alb*vec3(.55,.46,.38),F.x*.42*smoothstep(.52,.78,n1.r));alb=mix(alb,vec3(.045,.04,.037),F.y*.6*smoothstep(.45,.72,n1.r));hgt+=(n2.g-.5)*.00022*near+(n2.r-.5)*.0004*age;rgh+=(n2.g-.5)*.14+age*.08-H.z*.05;
      if(vKd>5.5){alb*=vec3(.84,.76,.76);if(vSeam<.0022&&vKd<6.5)alb*=.22;}}
    else if(ty>6.5&&ty<7.5){vec3 h=p-vec3(0.,${HY},0.);float a=atan(h.x,h.z+.01);float s=texture2D(uN,vec2(a*1.1+h.y*.35,h.y*1.3+h.z*.5)).b,s2=texture2D(uN,vec2(a*3.1+h.y*.8,h.y*2.+h.z)).b;alb*=.42+.62*s+.5*s2*mid;alb=mix(alb,alb*1.5+.02,smoothstep(.62,.8,s)*.35);hgt=(s*.6+s2*.4)*.0022;rgh=.62-.12*s;shn=.35;}
    else if(ty>4.5&&ty<5.5){mtl=.92;rgh=.36+.26*n1.r;alb*=.72+.4*n1.r;float rust=smoothstep(.62,.8,n2.r+F.x*.12);alb=mix(alb,vec3(.23,.12,.07),rust*.45*F.x);mtl-=rust*.5*F.x;hgt=(n1.r-.5)*.0018+(n2.g-.5)*.0002;alb*=mix(.55,1.,smoothstep(.0,.006,vSeam));}
    else if(ty>5.5&&ty<6.5){mtl=.75;rgh=.56;vec2 q=wq*vec2(105.,120.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float r=length(f*vec2(1.,1.15));float ring=smoothstep(.17,.1,abs(r-.32));ring=mix(.55,ring,1.-smoothstep(.2,.5,px*115.));float bnd=.5+.5*sin(p.y*330.+n1.r*2.);alb=pal.rgb*(.16+.5*ring+.12*bnd)*(.75+.4*n1.r);hgt=ring*.0014;shn=0.;}
    else if(ty>8.5&&ty<9.5){float g=texture2D(uN,vec2(p.x*6.+p.z*6.,p.y*.7)).b;alb*=.6+.65*g;hgt=g*.0009;rgh=.72;}
    else if(ty>9.5&&ty<10.5){mtl=1.;rgh=.3+.25*n2.r;alb*=.78+.4*n1.r;}
    else if(ty>10.5&&ty<11.5){float w=weave(vec2(atan(p.x,p.z)*22.,(p.y+length(p.xz)*.7)*120.));float g=texture2D(uN,vec2(atan(p.x,p.z)*3.,p.y*2.)).b;alb*=.5+.4*w+.4*g;hgt=w*.0016;rgh=.8;}
    else if(ty>11.5&&ty<12.5){float s=n2.g*.6+n2.r*.6;alb*=.4+.9*s;hgt=s*.004;rgh=.95;shn=.6;}
    if(body){float coarse=ty<.5||ty>13.5?1.:0.,lin=ty>.5&&ty<1.5?1.:0.,fine=ty>1.5&&ty<2.5?1.:0.,silk=ty>2.5&&ty<3.5?1.:0.,lea=ty>3.5&&ty<4.5?1.:0.;
      if(lea>.5){float cr=texture2D(uN,wq*7.+sd.xy).r;alb*=.62+.55*n1.r+.18*cr;alb=mix(alb,alb*1.6+.03,smoothstep(.62,.8,n2.r)*.4);hgt=cr*.0016+n2.g*.0003;rgh=.52+.25*n1.r;}
      else{float k=coarse*640.+lin*820.+(fine+silk)*1100.;float w=weave(wq*k);w=mix(.6,w,1.-smoothstep(.22,.55,k*px));float slub=texture2D(uN,vec2(wq.x*2.,wq.y*26.)).a;
        if(vSlot>1.5&&vSlot<2.5){if(T.y>.5&&T.y<1.5){float s=smoothstep(.45,.5,abs(fract(atan(p.x,p.z)*4.8)-.5)*2.);alb=mix(alb,Lk(12).rgb,s*.8);}else if(T.y>1.5&&T.y<2.5){vec2 q=wq*vec2(9.,7.);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float d=smoothstep(.34,.3,f.x+f.y*.9)-smoothstep(.2,.16,f.x+f.y*.9)+smoothstep(.1,.06,length(f));alb=mix(alb,mix(alb*1.7,Lk(12).rgb,.5),clamp(d,0.,1.)*.62*mid);}else if(T.y>2.5)alb=p.x>0.?alb:Lk(12).rgb;}
        alb*=mix(.78,.92,fine+silk)+(.36*n1.r+.14*n2.r+.1*slub)*mix(1.,.45,fine+silk);alb*=.92+.12*w;hgt=w*(coarse*.0009+lin*.0005+.0003)*(1.-smoothstep(.12,.34,k*px))+(n1.r-.5)*.0022+(n2.r-.5)*.0014*(coarse+lin);rgh=mix(.96,.5,silk)-.12*fine;shn=coarse*.55+lin*.18+fine*1.1+silk*.6;
        /* wide, soft creases wherever cloth hangs or bunches */
        float cr=texture2D(uN,vec2(wq.x*2.6+wq.y*.9,wq.y*1.1)+sd.xy).a;cr=mix(cr,texture2D(uN,vec2(wq.x*3.4,wq.y*.42)+sd.xy).a*1.35,smoothstep(1.,.88,p.y));hgt+=cr*.0055*mid;
        /* patches on the clothes of the poor: another cloth, sewn on by hand */
        if(F.z>.5&&vKd<3.5){for(int i=0;i<3;i++){float fi=float(i);vec2 c=vec2(sin(F.w*31.+fi*2.4)*.13,.55+fract(F.w*17.+fi*.37)*.75),q=(p.xy-c)*mat2(.94,.34,-.34,.94);float b=max(abs(q.x)-.034,abs(q.y)-.028);if(b<.0&&(i==1?p.z<0.:p.z>0.)){alb=mix(alb,mix(alb*vec3(.55,.6,.72),vec3(.33,.27,.2),.55),smoothstep(0.,-.003,b));hgt+=.0016;float s=ln(b+.005,.0016)*step(.5,fract((q.x+q.y)*90.));alb=mix(alb,vec3(.6,.55,.44),s*near);}}}
      }
      /* hems: a turned edge, a run of stitches, and a woven band for those who can pay */
      float e=vSeam;if(e<.19){hgt+=smoothstep(.014,.010,e)*.0016;alb*=1.-.3*ln(e-.0125,.0022)*mid;float s=ln(e-.0088,.0013)*step(.42,fract((p.x+p.z*.8+p.y*.6)*(lea>.5?95.:120.)));alb=mix(alb,mix(alb*1.7+.05,vec3(.62,.56,.44),.35),s*near*.8);
        if(T.x>.5&&(vSlot>1.5&&vSlot<2.5||vSlot>3.5&&vSlot<4.5)&&lea<.5){float b=smoothstep(.034,.032,e)*smoothstep(.0,.002,e);vec2 q=vec2((p.x+p.z*.9)*62.,e*62.);float d=abs(fract(q.x)-.5)+abs(q.y-1.02)*.55;vec3 tc=Lk(12).rgb;alb=mix(alb,mix(tc*.55,tc*1.25,smoothstep(.42,.34,d)),b*T.x);rgh=mix(rgh,.45,b*.7);hgt+=b*.0014+b*smoothstep(.42,.34,d)*.0008;}}
      /* mud from the road up, soot from the forge down, sweat where cloth sits close */
      float up=smoothstep(.62,.02,p.y+(n1.r-.5)*.5);alb=mix(alb,vec3(.115,.083,.052)*(.7+.6*n2.r),clamp(up*F.x*1.25,0.,.88));alb=mix(alb,alb*vec3(.62,.55,.46),F.x*.5*smoothstep(.5,.7,n1.r));alb=mix(alb,vec3(.028,.026,.025),F.y*smoothstep(.36,.68,n1.r+.12*smoothstep(1.4,.9,p.y))*.85);rgh=mix(rgh,.97,clamp(up*F.x,0.,1.)*.6);
      /* looking up a sleeve or under a hem: dark */
      if(vKd<3.&&vSeam<.03){float in1=max(smoothstep(.7,.92,-vRn.y),smoothstep(.8,.95,abs(vRn.x)*.574-vRn.y*.819)*step(.2,abs(p.x)));alb*=1.-.9*in1*step(p.y,1.38);}
      float wet=uWet*(1.-.4*silk);alb*=1.-.45*wet;rgh=mix(rgh,.38,wet*.75);}
    else if(ty<12.5&&ty>4.5){if(ty>6.5&&ty<8.5)rgh=mix(rgh,.28,uWet*.7);else rgh=mix(rgh,.2,uWet*.4);if(ty>8.5||ty<6.5){alb*=1.-.3*F.x*smoothstep(.45,.75,n1.r);}}
    /* the leather and boot soles closest to the road */
    if(vSlot>4.5&&vSlot<5.5&&p.y<.45){float up=smoothstep(.3,.0,p.y+(n1.r-.5)*.24);alb=mix(alb,vec3(.13,.095,.06)*(.7+.6*n2.r),clamp(up*(F.x*1.3+.03),0.,.92));rgh=mix(rgh,.98,up*.7);}
    /* the picture is graded rich and warm, which turns a face to brick unless skin starts out paler */
    if(skn>.5){float g=dot(alb,vec3(.3,.59,.11));alb=mix(vec3(g)*vec3(1.05,1.,.93),alb,.76)*1.22;}
    alb*=mix(mix(.36,.74+.1*A.w,skn),1.,smoothstep(.05,.95,vAo));rgh=clamp(rgh,.06,1.);}
`;
let castMat;const castMats=[];
function castMaterial(uB,uL,fine,o={}){const uni=s=>{s.uniforms.uB={value:uB};s.uniforms.uL={value:uL};s.uniforms.uN={value:clothNoise()};s.uniforms.uTime=U.time;s.uniforms.uFine={value:fine};s.uniforms.uWet=U.wet;s.uniforms.uMail={value:o.mail?1:0};s.uniforms.uFur={value:o.fur?1:0}};
  const m=new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide});m.customProgramCacheKey=()=>'cast';m.onBeforeCompile=s=>{uni(s);s.vertexShader=VS_CAST+s.vertexShader.replace('#include <beginnormal_vertex>','figure(true);vec3 objectNormal=cNor;').replace('#include <begin_vertex>','vec3 transformed=cPos;');
    s.fragmentShader=FS_CAST+s.fragmentShader.replace('#include <color_fragment>','person(length(vViewPosition));diffuseColor.rgb=alb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mtl;')
      .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2);vec3 nn=normalize(abs(det)*normal-gr);normal=normalize(mix(normal,nn,.85));}`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
        {vec3 l=directionalLights[0].direction;float nl=dot(normal,l),nv=clamp(dot(normal,geometryViewDir),0.,1.);
        /* light bleeds a little way through skin, and catches the nap of wool */
        reflectedLight.directDiffuse+=skn*alb*vec3(.62,.2,.1)*directionalLights[0].color*(smoothstep(-.32,.35,nl)-smoothstep(0.,.75,nl))*.1*mix(.4,1.,vAo);
        float rm=pow(1.-nv,3.5);reflectedLight.indirectDiffuse+=shn*alb*rm*(iblIrradiance+irradiance)*.55;reflectedLight.directDiffuse+=shn*alb*rm*directionalLights[0].color*max(0.,nl*.5+.25)*.1;}
      #endif`)};
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});d.customProgramCacheKey=()=>'castD';d.onBeforeCompile=s=>{uni(s);s.vertexShader=VS_CAST+s.vertexShader.replace('#include <begin_vertex>','figure(false);vec3 transformed=cPos;')};return[m,d]}
const NOSH=new Set(['eyes','head','collar','belt','buckle','buttons','belts','facings','keys','cross','chain','bells','circlet','feather']),TINY=new Set(['collar','buckle','buttons','keys','cross','bells','circlet']);
/* a cast is a group of people drawn together: the town is one, a portrait is another */
class Cast{constructor(cap){this.cap=cap;const tex=(w)=>{const t=new THREE.DataTexture(new Float32Array(w*cap*4),w,cap,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t};this.tB=tex(BW);this.tL=tex(LW);this.free=[];for(let i=cap-1;i>=0;i--)this.free.push(i);this.who=new Map();this.stamp=0;this.root=new THREE.Group();this.parts={};
    const kit=o=>[1,1,0,0,0].map(f=>castMaterial(this.tB,this.tL,f,o));this.mats=[kit({}),kit({mail:1}),kit({fur:1})];for(const n in PART){this.parts[n]=[];for(let l=0;l<5;l++)this.fit(n,l)}casts.push(this)}
  fit(n,l){const geo=PART[n][l];if(!geo)return;const g=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);if(geo.index)g.setIndex(geo.index);const a=new THREE.InstancedBufferAttribute(new Float32Array(this.cap),1);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iRow',a);g.instanceCount=0;const[mt,dp]=this.mats[geo.userData.mail?1:geo.userData.fur?2:0][l],m=new THREE.Mesh(g,mt);m.customDepthMaterial=dp;m.castShadow=!NOSH.has(n);m.receiveShadow=true;m.frustumCulled=false;m.visible=false;this.root.add(m);this.parts[n][l]={m,g,a,n:0}}
  begin(){this.stamp++;for(const n in this.parts)for(const p of this.parts[n])if(p)p.n=0}
  /* where someone is close enough to matter they are worked out every frame; far off, every second one */
  add(a,lod,dt,still){let e=this.who.get(a);if(!e){if(!this.free.length)return;e={row:this.free.pop(),per:persona(a),m:newMotion(a),acc:0};this.who.set(a,e);this.write(e)}const fresh=e.at===undefined||e.at<this.stamp-1;e.at=this.stamp;
    if(e.per.sig!==lookSig(a)){e.per=persona(a);this.write(e)}
    e.acc+=dt;if(fresh||lod<2||(lod>3?(this.stamp+e.row)%3===0:(this.stamp+e.row)&1)){animate(this.tB.image.data,e.row,a,e.per,e.m,e.acc,Math.min(3,lod),still);e.acc=0}
    for(const n of partsOf(a,e.per,e.m)){if(lod>1&&(TINY.has(n)||lod>2&&n==='eyes'))continue;const L=this.parts[n];if(!L)continue;const p=L[lod]||L[1];if(p&&p.n<this.cap)p.a.array[p.n++]=e.row}return e}
  write(e){writeLook(this.tL.image.data,e.row,e.per);this.tL.needsUpdate=true}
  end(){for(const[a,e]of this.who)if(e.at!==this.stamp){if(this.stamp-e.at>2){this.free.push(e.row);this.who.delete(a)}}this.tB.needsUpdate=true;for(const n in this.parts)for(const p of this.parts[n])if(p){p.m.visible=p.n>0;if(p.n){p.g.instanceCount=p.n;p.a.clearUpdateRanges();p.a.addUpdateRange(0,p.n);p.a.needsUpdate=true}}}}
