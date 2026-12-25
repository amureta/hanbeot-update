/* 밍: 폰이 바로 그리는 3D 친구. 뼈대를 움직여 스스로 행동하고, 손으로 잡아 움직일 수 있다 */
function Ming(cv,core,opt){
const meta=core.meta,gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power',preserveDrawingBuffer:!!(opt&&opt.keep)});if(!gl)return null;
const HY=1.90,HS=.93,GZ=meta.gz,B=meta.bones,NB=24,ST=28,S1=Math.sin,C1=Math.cos,PI=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* ---------- 벡터와 회전(사원수 x,y,z,w) ---------- */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1e-9;return[a[0]/l,a[1]/l,a[2]/l]};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qc=a=>[-a[0],-a[1],-a[2],a[3]],qa=(ax,t)=>{const s=S1(t/2);return[ax[0]*s,ax[1]*s,ax[2]*s,C1(t/2)]},qr=(q,v)=>{const u=[q[0],q[1],q[2]],t=mul(cross(u,v),2);return add(add(v,mul(t,q[3])),cross(u,t))},qn=q=>{const l=Math.hypot(...q);return q.map(x=>x/l)},qs=(a,b,t)=>{const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1;return qn(a.map((x,i)=>x*(1-t)+b[i]*t*s))};
const eul=r=>qm(qm(qa([0,1,0],r[1]),qa([1,0,0],r[0])),qa([0,0,1],r[2]));
/* 두 쌍의 방향을 맞추는 회전 */
const basis=(a,b)=>{const x=nrm(a),z=nrm(cross(x,b)),y=cross(z,x);return[x,y,z]};
function m2q(m){const[a,b,c]=m,t=a[0]+b[1]+c[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}return qn(q)}
const toQ=(A,D)=>qm(m2q(D),qc(m2q(A)));
/* ---------- 그리기 준비 ---------- */
const FACE=`const float HY=1.90,HS=.93,KE=1.14,EX=.43,EY=-.155,EZ=.485,ER=.3819,YAW=.16,MW=.185,MY=-.665;
float lup(float u){float t=clamp((u/KE+.225)/.455,0.,1.);return KE*(.02+.178*pow(clamp(sin(3.14159*pow(t,.92)),0.,1.),.62)+.012*t);}
float llo(float u){float t=clamp((u/KE+.225)/.455,0.,1.);return KE*(.02-.140*pow(clamp(sin(3.14159*t),0.,1.),.60)+.012*t);}
uniform float he;float lic(float u){return mix(llo(u)+.004,lup(u)*.62-.02,he);}
vec3 eloc(vec3 p,float s){float x=p.x*s-EX,y=p.y-EY,z=p.z-EZ,c=cos(YAW),q=sin(YAW);return vec3(x*c-z*q,y,x*q+z*c);}`;
const VS=`#version 300 es
precision highp float;layout(location=0)in vec4 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aJ;layout(location=4)in vec4 aW;layout(location=5)in vec4 aX;
uniform vec4 Q[48];uniform mat4 VP,SH;uniform vec3 swg;uniform vec4 sq;uniform float bl,mo,lap;uniform vec2 br;out vec3 vN,vW,vR,vS;out vec4 vC,vX;out float vK;${FACE}
void main(){vec3 P=aP.xyz/6000.;float k=floor(aP.w/1000.);vK=k;
 if(k==3.&&aP.w>3400.){vec3 h=(P-vec3(0,HY,.1))/HS;float s=sign(h.x);vec3 e=eloc(h,s);float r=length(e),v=mix(e.y,lic(e.x)+(e.y-lup(e.x))*.75,bl);float w=sqrt(max(r*r-e.x*e.x-v*v,.0001));float c=cos(YAW),q=sin(YAW);h=vec3(s*(EX+e.x*c+w*q),EY+v,EZ-e.x*q+w*c);P=h*HS+vec3(0,HY,.1);}
 if(k==3.&&aP.w<3400.){float s=sign(P.x);P.y+=br.x*.12+br.y*.14*(abs(P.x)-.40)*1.6;}
 if(mo<1.&&(k==1.||k==4.)){vec3 h=(P-vec3(0,HY,.1))/HS;float q=clamp(1.-h.x*h.x/(MW*MW),0.,1.),up=MY+.055*(1.-q)+.012,lo=MY+.055*(1.-q)-.155*sqrt(q);if(h.z>.4&&h.y<up){float f=h.y>lo?(up-h.y)/max(up-lo,.01):exp(-pow((lo-h.y)/.2,2.));P.y+=HS*(1.-mo)*.120*q*f;}}
 if(swg.z>0.&&(k==2.||k==0.)&&length(P.xz)>.7){float q=max(0.,1.55-P.y);q=q*q*swg.z;P.x+=swg.x*q;P.z+=swg.y*q;P.y+=(abs(swg.x)+abs(swg.y))*q*.25;}
 ivec4 j=ivec4(aJ+.5);vec4 a=Q[j.x*2],r=vec4(0),d=vec4(0);for(int i=0;i<4;i++){vec4 b=Q[j[i]*2];float w=aW[i]*(dot(a,b)<0.?-1.:1.);r+=b*w;d+=Q[j[i]*2+1]*w;}float l=1./length(r);r*=l;d*=l;
 vec3 p=P+2.*cross(r.xyz,cross(r.xyz,P)+r.w*P)+2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz));vec3 n=aN.xyz;n=n+2.*cross(r.xyz,cross(r.xyz,n)+r.w*n);
 p.y=${GZ.toFixed(4)}+sq.w+(p.y-(${GZ.toFixed(4)})-sq.w)*sq.y;p.x=sq.z+(p.x-sq.z)*sq.x;p.z*=sq.x;
 vN=n;vW=p;vR=P;vC=vec4(aC.rgb*aC.rgb,aC.a);vX=aX;vec4 s=SH*vec4(p,1);vS=s.xyz*.5+.5;gl_Position=VP*vec4(p,1);if(k==9.)gl_Position.z-=lap*gl_Position.w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vN,vW,vR,vS;in vec4 vC,vX;in float vK;out vec4 o;uniform sampler2DShadow sm;uniform vec4 gz,pat;uniform float bl,opn,hp,wet;uniform vec3 tm,ta;uniform float sun;${FACE}
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shd(){vec2 e=vec2(1./1024.);float s=0.;for(int i=0;i<4;i++)s+=texture(sm,vec3(vS.xy+e*vec2(float(i&1)*1.6-.8,float(i>>1)*1.6-.8),vS.z-.004));return s*.25;}
vec3 bump(vec3 n,float h,float k){vec3 dx=dFdx(vW),dy=dFdy(vW);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(hx*r1+hy*r2);return normalize(abs(d)*n-k*g);}
vec3 neu(vec3 c){float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04;c-=f;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float n=1.-.0576/(p+.24-.76);c*=n/p;return mix(vec3(n),c,1./(.15*(p-n)+1.));}
const vec3 SK=vec3(.88,.625,.465);
void main(){vec3 n=normalize(vN),V=normalize(vec3(0,.76,30)-vW),al=vC.rgb;float ao=vC.a,k=floor(vK+.5),rf=.8,sp=.03,sss=0.,sh=.18,em=0.,tn=0.;vec3 TT=vec3(0,1,0);vec3 h=(vR-vec3(0,HY,.1))/HS;
 if(k==9.){k=0.;if(pat.x>0.){vec3 b=vec3(vR.x/.78,.95+(vR.y-.95)/.78,vR.z/.78);float m=0.;if(pat.x<1.5)m=smoothstep(.55,.61,1.-abs(mod(b.y*4.4,2.)-1.));else{vec3 p=b*2.4,c=floor(p);float d=9.;for(int i=0;i<8;i++){vec3 g=c+vec3(i&1,(i>>1)&1,i>>2);d=min(d,length(p-g-.28*vec3(h3(g),h3(g+7.1),h3(g+3.7))));}m=1.-smoothstep(.185,.215,d);}al=mix(al,pat.yzw,m);}}
 if(k==0.){float g=ns(vR*vec3(3.1,1.8,3.1)+7.)*.65+ns(vR*7.)*.35;al*=.86+.26*g;vec3 q=abs(vX.xyz)*.25;float st=1.-smoothstep(.008,.016,min(q.x,min(q.y,q.z)));al*=1.-.30*st;n=bump(n,ns(vR*95.),.0022*(1.-wet));if(wet>.5){rf=.36;sp=.05;sh=.12;}}
 if(k==1.||k==5.){sss=1.;rf=.48;sp=.04;sh=.10;al*=vec3(1.03,1.10,1.02);
  if(k==1.){float li=0.;if(opn<.5){float mc=MY+.070*(h.x*h.x)/(MW*MW);li=(1.-smoothstep(.006,.017,abs(h.y-mc)))*clamp((MW*1.03-abs(h.x))/.02,0.,1.)*step(.6,h.z)*.95;li=max(li,.22*exp(-(h.x*h.x/.0121+pow((h.y+.735)/.032,2.)))*step(.6,h.z));al=mix(al,vec3(.55,.13,.10),li);}
   else{li=clamp(vX.x*1.05,0.,1.);al=mix(al,vec3(.20,.028,.024),li);}
   float s=h.x<0.?-1.:1.;vec3 e=eloc(h,s);float r=length(e);float cl=(1.-smoothstep(.02,.075,max(e.y-lup(e.x),llo(e.x)-e.y)))*step(abs(e.x),.31)*step(.05,e.z)*step(r,ER*1.13)*bl;ao=mix(ao,.92,cl);n=normalize(mix(n,normalize(h-vec3(s*EX,EY,EZ)),cl*.85));float rm=(1.-smoothstep(.0,.020,abs(e.y-lup(e.x))))*step(abs(e.x),.2793)*step(.05,e.z)*clamp((ER*1.085-r)/.02,0.,1.)*(1.-bl);al=mix(al,vec3(.10,.035,.025),rm);
   al=mix(al,vec3(.90,.25,.20),hp*.55*exp(-(pow((abs(h.x)-.57)/.24,2.)+pow((h.y+.47)/.15,2.)))*step(.4,h.z));}}
 if(k==2.){float hu=vX.x,hv=(vX.y+1.)*1.5,q=(vX.z+1.)*3.15;vec3 c=vec3(hu*9.,hv*1.1,q*7.);float t=ns(c)*.6+ns(c*vec3(2.1,1.4,1.)+3.)*.4;vec3 b=vec3(.066,.043,.034);al=mix(mix(b*.7,b*1.5,t),b*2.1,clamp((hv-.6)/2.3,0.,1.));n=bump(n,t,.020);rf=.44;sp=.02;sh=.16;vec3 px=dFdx(vW),py=dFdy(vW);TT=px*dFdy(hu)-py*dFdx(hu);TT=length(TT)>1e-7?normalize(TT):vec3(0,1,0);tn=t;}
 if(k==3.){sh=.08;rf=.5;}
 if(k==4.){rf=.3;sp=.05;sh=0.;}
 if(k==6.){rf=.42;sp=.045;}
 if(k==7.){float s=h.x<0.?-1.:1.;vec3 d=h-vec3(s*EX,EY,EZ),e=eloc(h,s);vec2 g=gz.xy+vec2(s*YAW*.35,0);vec3 D=normalize(d),G=vec3(cos(g.y)*sin(g.x),sin(g.y),cos(g.y)*cos(g.x)),U=vec3(-sin(g.y)*sin(g.x),cos(g.y),-sin(g.y)*cos(g.x));float a=acos(clamp(dot(D,G),-1.,1.)),ey=dot(D,U);
  vec3 c=vec3(.003,.002,.002);float w=gz.z;a/=mix(1.,w,step(a,.6));
  c=mix(c,vec3(.004,.006,.014),smoothstep(0.,.235,a));c=mix(c,vec3(.020,.060,.16),smoothstep(.235,.275,a));c=mix(c,vec3(.075,.22,.46),smoothstep(.275,.40,a));c=mix(c,vec3(.13,.34,.62),smoothstep(.40,.52,a));c=mix(c,vec3(.035,.10,.24),smoothstep(.52,.60,a));c=mix(c,vec3(.010,.022,.055),smoothstep(.60,.64,a));c=mix(c,vec3(.62,.60,.62),smoothstep(.64,.675,a));c=mix(c,vec3(.88,.87,.88),smoothstep(.675,.72,a));
  c*=1.18*mix(1.,mix(2.7,.72,clamp((ey+.5)/.95,0.,1.)),clamp((.645-a)/.02,0.,1.));al=c;n=normalize(mix(normalize(vN),D,.5));rf=.12;sp=.03;sh=0.;
  float lid=mix(lup(e.x),lic(e.x),bl),lo=he>.5?mix(llo(e.x)-.02,lic(e.x)-.030,bl):-9.;al*=1.-.34*exp(-max(lid-e.y,0.)/.035);ao=mix(ao,1.,.7);
  vec2 m=d.xy-gz.xy*vec2(.2,.2);float ct=1.-smoothstep(.040,.048,length(m-vec2(-.085,.085)));ct=max(ct,1.-smoothstep(.016,.022,length(m-vec2(.075,-.075))));em=ct;
  if((e.y>lid||e.y<lo)&&bl>.02){em=0.;sss=1.;rf=.48;ao=.92;float dd=e.y>lid?e.y-lid:lo-e.y;al=mix(SK*vec3(1.,.96,.95),vec3(.010,.006,.005),1.-smoothstep(.008,.024,dd));n=normalize(vN);}else if(bl>.85)al=vec3(.010,.006,.005);}
 if(k==8.){rf=.35;sp=.05;ao=1.;sh=.05;}
 vec3 aoc=pow(vec3(max(ao,.02)),vec3(1.15)-.55*al);
 vec3 L=vec3(0);vec3 Ls=normalize(vec3(.75,.95,-.62)),Lk=normalize(vec3(1.3,1.05,1.8)),Lf=normalize(vec3(-1.6,.35,1.2));
 float nl=dot(n,Ls),nk=dot(n,Lk),nf=dot(n,Lf),S=nl>-.2?shd():0.;
 vec3 wk=sss>0.?vec3(.30,.10,.06):vec3(.05);
 vec3 dk=clamp((vec3(nk)+wk)/(1.+wk),0.,1.),df=clamp((vec3(nf)+wk)/(1.+wk),0.,1.),ds=clamp((vec3(nl)+wk*.7)/(1.+wk*.7),0.,1.)*S;
 L+=mix(vec3(.17,.20,.12),vec3(.66,.82,1.)*.74,n.y*.5+.5)*aoc;L+=vec3(1.,.90,.76)*.50*dk*mix(1.,ao,.55);L+=vec3(.70,.86,1.)*.15*df*mix(1.,ao,.6);L+=vec3(1.,.88,.66)*1.38*ds*sun;L+=vec3(.80,.88,1.)*.30*(1.-sun)*max(n.y,0.)*aoc;
 vec3 c=al*L;
 float fr=pow(1.-clamp(dot(n,V),0.,1.),3.);c+=sh*fr*vec3(.62,.78,.95)*aoc*(.35+.65*al/(max(al.r,max(al.g,al.b))+.02));
 if(k==2.){vec3 Hh=normalize(normalize(vec3(.35,1.,.35))+V);float q=dot(normalize(TT+n*(tn-.5)*.5),Hh),z=sqrt(max(1.-q*q,0.));c+=vec3(1.,.93,.84)*(.085*pow(z,34.)+.03*pow(z,9.))*ao*ao*smoothstep(-.2,.5,dot(n,normalize(vec3(.2,1.,.5))))*(.55+.9*tn);float a=clamp(dot(n,normalize(vec3(.1,.9,.55))),0.,1.);c+=vec3(.62,.72,.80)*.045*a*a*ao*(.6+.8*vX.x*0.+.4);}
 float e=2./(rf*rf*rf*rf)-2.,nm=(e+8.)/25.1;vec3 H=normalize(Ls+V);c+=vec3(1.,.9,.7)*1.2*sp*nm*pow(max(dot(n,H),0.),e)*max(nl,0.)*S*sun;H=normalize(Lk+V);c+=vec3(1.,.93,.82)*.42*sp*nm*pow(max(dot(n,H),0.),e)*max(nk,0.)*ao;
 c=mix(c,vec3(1.05),em);c=neu(c);c=pow(clamp(c,0.,1.),vec3(1./2.2))*vec3(1.035,.99,1.);c=c*tm+ta;o=vec4(clamp(c,0.,1.),1);}`;
const FD=`#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(1);}`;
const VG=`#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform mat4 VP,SH;uniform vec4 gs;out vec3 vS;out vec2 p;void main(){vec3 w=vec3(a.x*4.4,${GZ.toFixed(4)},a.y*3.4-.4);p=w.xz;vec4 s=SH*vec4(w,1);vS=s.xyz*.5+.5;gl_Position=VP*vec4(w,1);}`;
const FG=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vS;in vec2 p;uniform sampler2DShadow sm;uniform vec4 gs,f1,f2;out vec4 o;float bb(vec4 f){vec2 d=(p-f.xy-vec2(0,.12))/vec2(.62,.80)/(1.+f.z*.35);return exp(-dot(d,d)*1.7)*max(0.,1.-f.z*.42);}
void main(){float s=0.;for(int i=0;i<9;i++)s+=texture(sm,vec3(vS.xy+vec2(float(i%3)-1.,float(i/3)-1.)*3.2/1024.,vS.z-.002));s=(1.-s/9.)*gs.x;vec2 e=abs(p/vec2(4.2,3.1));s*=1.-smoothstep(.7,1.,max(e.x,e.y));float a=1.-(1.-s*.42)*(1.-bb(f1)*.62)*(1.-bb(f2)*.62);o=vec4(vec3(.015,.035,.01)*a,a);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}}
const PM=prog(VS,FS),PD=prog(VS,FD),PG=prog(VG,FG);
function vao(vb,ib){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);const T=[[0,4,gl.SHORT,false,0],[1,4,gl.BYTE,true,8],[2,4,gl.UNSIGNED_BYTE,true,12],[3,4,gl.UNSIGNED_BYTE,false,16],[4,4,gl.UNSIGNED_BYTE,true,20],[5,4,gl.BYTE,true,24]];for(const[i,n,t,m,o]of T){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,m,ST,o)}const q=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ib,gl.STATIC_DRAW);gl.bindVertexArray(null);return{v,b,q,n:ib.length}}
const mk=p=>Object.assign(vao(p.vb,p.ix),{sec:p.meta.sec,p});
const body=mk(core);let hairM=null,fitM=null;
/* 옷을 바꾸면 바지·신발 색과 팔의 그늘을, 머리를 바꾸면 얼굴의 그늘을 고쳐 쓴다 */
function shade_(list,tail){let o=0;for(const i of list){const[,a,n]=meta.parts[i];let v=0;for(let q=0;q<n;q++){v=v+tail[o+q]&255;core.vb[(a+q)*ST+15]=Math.round(v*255/63)}o+=n}}
const PI_=k=>meta.parts.map((x,i)=>x[0]==k?i:-1).filter(i=>i>=0);
const recolor=(k,c)=>{for(const i of PI_(k)){const[,a,n]=meta.parts[i],v=c.map(x=>Math.round(Math.sqrt(x)*255));for(let q=0;q<n;q++){const o=(a+q)*ST;core.vb[o+12]=v[0];core.vb[o+13]=v[1];core.vb[o+14]=v[2]}}};
const reload=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,body.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,core.vb)};
/* 모자에 눌린 머리 */
function press(p){const vb=p.vb.slice(),d=new DataView(vb.buffer),H=(a)=>{a=Math.abs(a);return a<60?24-6*a/60:a<110?18-10*(a-60)/50:8-6*(a-110)/70};for(let i=0;i<p.meta.nv;i++){const o=i*ST;if(d.getInt16(o+6,true)!=2000)continue;const x=d.getInt16(o,true)/6000/HS,y=(d.getInt16(o+2,true)/6000-HY)/HS-.42,z=((d.getInt16(o+4,true)/6000-.1)/HS+.10)/1.02,r=Math.hypot(x,y,z),az=Math.atan2(x,z)*180/PI,el=Math.asin(clamp(y/r,-1,1))*180/PI,w=clamp((el-H(az)+7)/8,0,1),k=r>1?1+(r-1)*Math.min(1,.285/.42):r,q=(r*(1-w)+k*w)/r;d.setInt16(o,x*q*HS*6000,true);d.setInt16(o+2,((y*q+.42)*HS+HY)*6000,true);d.setInt16(o+4,((z*q*1.02-.10)*HS+.1)*6000,true)}return vb}
const drop=m=>{if(m){gl.deleteVertexArray(m.v);gl.deleteBuffer(m.b);gl.deleteBuffer(m.q)}};
function wear(hair,fit){if(hair&&(hair!==(hairM&&hairM.p)||fit&&!!fit.meta.cap!=!!(fitM&&fitM.p.meta.cap))){drop(hairM);const c=(fit||fitM&&fitM.p||{meta:{}}).meta.cap;hairM=Object.assign(vao(c?press(hair):hair.vb,hair.ix),{p:hair});const h=PI_('head');shade_(h,hair.tail)}
 if(fit&&fit!==(fitM&&fitM.p)){drop(fitM);fitM=mk(fit);recolor('pants',fit.meta.pants);recolor('boot',fit.meta.boot);shade_([...PI_('hands'),...PI_('pants')],fit.tail)}reload()}
/* 간단한 물건 만들기: 점 목록을 같은 모양으로 담는다 */
function Geo(){const P=[],I=[];return{v(p,n,c,k,j,x){P.push([p,n,c,k,j,x||[0,0,0]]);return P.length-1},f(...a){I.push(...a)},
 ball(c,r,col,j,k=8,N=14,M=20){const b=P.length;for(let i=0;i<=N;i++)for(let q=0;q<M;q++){const a=PI*i/N,f=2*PI*q/M,n=[S1(a)*C1(f),C1(a),S1(a)*S1(f)];this.v([c[0]+n[0]*r[0],c[1]+n[1]*r[1],c[2]+n[2]*r[2]],nrm([n[0]/r[0],n[1]/r[1],n[2]/r[2]]),col,k,j)}for(let i=0;i<N;i++)for(let q=0;q<M;q++){const a=b+i*M+q,d=b+i*M+(q+1)%M;this.f(a,d,a+M,d,d+M,a+M)}},
 rod(a,b_,r0,r1,col,j,k=8,M=12){const T=nrm(sub(b_,a)),u=nrm(cross(T,Math.abs(T[1])<.9?[0,1,0]:[1,0,0])),w=cross(T,u),b=P.length;for(const[p,r]of[[a,r0],[b_,r1]])for(let q=0;q<M;q++){const f=2*PI*q/M,n=add(mul(u,C1(f)),mul(w,S1(f)));this.v(add(p,mul(n,r)),n,col,k,j)}for(let q=0;q<M;q++){const d=(q+1)%M;this.f(b+q,b+d,b+M+q,b+d,b+M+d,b+M+q)}this.ball(a,[r0,r0,r0],col,j,k,6,10);this.ball(b_,[r1,r1,r1],col,j,k,6,10)},
 done(){const b=new ArrayBuffer(P.length*ST),d=new DataView(b);P.forEach((p,i)=>{const o=i*ST;for(let q=0;q<3;q++){d.setInt16(o+q*2,Math.round(p[0][q]*6000),true);d.setInt8(o+8+q,Math.round(p[1][q]*127));d.setUint8(o+12+q,Math.round(Math.sqrt(p[2][q])*255));d.setInt8(o+24+q,0)}d.setInt16(o+6,p[3]*1000,true);d.setUint8(o+15,p[2][3]==null?255:p[2][3]);d.setUint8(o+16,p[4]);d.setUint8(o+20,255)});return vao(new Uint8Array(b),new Uint16Array(I))}}}
const eyes=(()=>{const g=Geo(),R=.3819*.975,N=22,M=36;for(const s of[1,-1]){const b=[];for(let i=0;i<=N;i++){b[i]=[];for(let q=0;q<M;q++){const a=1.25*i/N,f=2*PI*q/M,n=[S1(a)*C1(f),S1(a)*S1(f),C1(a)],y=s*.16,d=[n[0]*C1(y)+n[2]*S1(y),n[1],n[2]*C1(y)-n[0]*S1(y)];b[i][q]=g.v([(s*.43+d[0]*R)*HS,HY+(-.155+d[1]*R)*HS,.1+(.485+d[2]*R)*HS],d,[.8,.8,.8,205],7,B.indexOf('head'))}}for(let i=0;i<N;i++)for(let q=0;q<M;q++){const d=(q+1)%M;g.f(b[i][q],b[i+1][q],b[i][d],b[i][d],b[i+1][q],b[i+1][d])}}return g.done()})();
const PV=meta.piv,lin=h=>[1,3,5].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2),BP=20,WL=21,WR=22;
const props={};
{let g=Geo();const y=lin('#ffb21f'),d=lin('#3b2a20');for(const[s,j]of[[1,WL],[-1,WR]])for(const[cx,cz,rx,rz,c]of[[.17,.09,.17,.13,y],[.13,-.10,.12,.10,lin('#ff7f2a')]]){const n=20,b=g.v([s*.01,0,cz*.4],[0,1,0],c,8,j);for(let i=0;i<=n;i++){const a=2*PI*i/n;g.v([s*(cx+rx*C1(a)),0,cz+rz*S1(a)],[0,1,0],i%1?d:c,8,j)}for(let i=1;i<=n;i++)g.f(b,b+i,b+i+1,b,b+i+1,b+i)}g.rod([0,0,-.12],[0,0,.13],.022,.028,d,BP);g.ball([0,.01,.17],[.034,.034,.034],d,BP);g.rod([0,.02,.18],[.06,.10,.27],.006,.006,d,BP,8,6);g.rod([0,.02,.18],[-.06,.10,.27],.006,.006,d,BP,8,6);props.fly=g.done();
 g=Geo();g.rod([0,-.42,0],[0,.34,0],.040,.034,lin('#2f9e8f'),BP);g.rod([0,.34,0],[0,.62,0],.034,.042,lin('#f4f6f8'),BP);for(let i=0;i<4;i++)g.ball([0,.40+i*.065,.075],[.036,.036,.055],lin(i%2?'#ffffff':'#8fd3ff'),BP,8,6,10);g.ball([0,.50,.135],[.03,.12,.03],lin('#ffffff'),BP,8,8,10);props.brush=g.done();
 g=Geo();g.rod([0,-.40,0],[0,.34,0],.034,.026,lin('#c9ced6'),BP);g.ball([0,.47,.01],[.095,.14,.035],lin('#d8dce3'),BP);g.ball([0,.47,.045],[.075,.10,.05],lin('#fffaf0'),BP);props.spoon=g.done();
 g=Geo();{const c=lin('#f3efe6'),n=28,R=[[.10,-.20],[.24,-.16],[.36,-.04],[.41,.10],[.385,.11],[.33,.0],[.0,-.02]],b=[];R.forEach(([r,y],i)=>{b[i]=[];const a=R[Math.max(0,i-1)],e=R[Math.min(R.length-1,i+1)],nx=e[1]-a[1],ny=-(e[0]-a[0]);for(let q=0;q<n;q++){const f=2*PI*q/n;b[i][q]=g.v([r*C1(f),y,r*S1(f)],nrm([nx*C1(f),ny,nx*S1(f)]),i==2||i==3?lin('#ff8a5c'):c,8,WL)}});for(let i=0;i<R.length-1;i++)for(let q=0;q<n;q++){const d=(q+1)%n;g.f(b[i][q],b[i+1][q],b[i][d],b[i][d],b[i+1][q],b[i+1][d],b[i][q],b[i][d],b[i+1][q],b[i][d],b[i+1][d],b[i+1][q])}g.ball([0,.05,0],[.32,.09,.32],lin('#fffaf0'),WL)}props.bowl=g.done();
 g=Geo();{const M_=64,K_=10,R0=2.75,top=4.55,c=lin('#e5533c');g.rod([0,-.62,0],[0,top,0],.036,.030,lin('#d9d3cb'),BP);g.rod([0,-.70,0],[0,-.22,0],.062,.062,lin('#7a4a2a'),BP);g.rod([0,top,0],[0,top+.20,0],.04,.02,lin('#d9d3cb'),BP);
  const pt=(t,f)=>{const q=Math.abs(S1(f*4)),r=R0*t*(1-.055*q*t);return[r*C1(f),top-1.18*Math.pow(t,2.1)+.10*q*t*t-.02,r*S1(f)]};
  for(const s of[1,-1]){const b=[];for(let i=0;i<K_;i++){b[i]=[];for(let q=0;q<M_;q++){const t=Math.max(.004,i/(K_-1)),f=2*PI*q/M_,p=pt(t,f),u=sub(pt(Math.min(1,t+.02),f),pt(Math.max(.002,t-.02),f)),v=sub(pt(t,f+.03),pt(t,f-.03));let n=nrm(cross(v,u));if(n[1]<0)n=mul(n,-1);const k=s>0?1:.42;b[i][q]=g.v([p[0],p[1]-(s>0?0:.03),p[2]],mul(n,s),[c[0]*k,c[1]*k,c[2]*k,s>0?255:150],6,BP)}}for(let i=0;i<K_-1;i++)for(let q=0;q<M_;q++){const d=(q+1)%M_,A=[b[i][q],b[i][d],b[i+1][q],b[i][d],b[i+1][d],b[i+1][q]];if(s>0)g.f(...A);else g.f(A[0],A[2],A[1],A[3],A[5],A[4])}}}props.umb=g.done()}
{const g=Geo(),box=(c,r,col)=>{for(const[a,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const u=(a+1)%3,w=(a+2)%3,n=[0,0,0];n[a]=s;const v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const p=c.slice();p[a]+=s*r[a];p[u]+=i*r[u];p[w]+=j*r[w];return g.v(p,n,col,8,BP)});s>0?g.f(v[0],v[1],v[2],v[0],v[2],v[3]):g.f(v[0],v[2],v[1],v[0],v[3],v[2])}};const c=lin('#2f8f5b'),w=lin('#fffaf0');box([-.31,-.03,0],[.31,.022,.40],c);box([.31,-.03,0],[.31,.022,.40],c);box([-.30,.02,0],[.285,.035,.37],w);box([.30,.02,0],[.285,.035,.37],w);for(const s of[-1,1])for(let i=0;i<5;i++)box([s*.30,.057,-.24+i*.12],[.20,.002,.014],lin('#8a93a8'));props.book=g.done()}
/* 바닥과 그림자 지도 */
const gv=gl.createVertexArray();gl.bindVertexArray(gv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
const st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
function sunMat(cx,cy){const z=nrm([.75,.95,-.62]),x=nrm(cross([0,1,0],z)),y=cross(z,x),r=5.2,c=[cx,cy-1.1,0],d=a=>-dot(a,c);return new Float32Array([x[0]/r,y[0]/r,-z[0]/9,0,x[1]/r,y[1]/r,-z[1]/9,0,x[2]/r,y[2]/r,-z[2]/9,0,d(x)/r,d(y)/r,-d(z)/9,1])}
/* ---------- 화면 자리 ---------- */
const view={W:1,H:1,s:1,fx:0,fy:0,K:87};let VP=new Float32Array(16);
function place(W,H,s,fx,fy,dpr){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);Object.assign(view,{W,H,s,fx,fy,K:87.1*s});const K=view.K,hy=fy-447*s,a=2*fx/W-1,b=1-2*hy/H,n=20,f=40;
 // 화면 x = fx + K·x/w, w=(30-z)/30
 VP=new Float32Array([2*K/W,0,0,0, 0,2*K/H,0,0, -a/30,-b/30,-(f+n)/(30*(f-n)),-1/30, a,b-2*K/H*.76,((f+n)*30-2*f*n)/(30*(f-n)),1])}
const proj=p=>{const w=(30-p[2])/30;return[view.fx+view.K*p[0]/w,view.fy-447*view.s-view.K*(p[1]-.76)/w]},unproj=(x,y,z)=>{const w=(30-z)/30;return[(x-view.fx)*w/view.K,.76-(y-view.fy+447*view.s)*w/view.K,z]};
/* ---------- 뼈대 ---------- */
const arm0=s=>{const S=PV['up'+s],E=PV['fo'+s],W=PV['ha'+s],u=nrm(sub(E,S)),f=nrm(sub(W,E)),n=nrm(cross(u,f)),k=sub(PV['k5'+s],PV['k2'+s]),h=nrm(sub(PV['fi'+s],W)),pn=nrm(cross(k,h));return{S,E,W,u,f,n,a:len(sub(E,S)),b:len(sub(W,E)),h,k:nrm(k),pn:mul(pn,s=='L'?1:-1)}},leg0=s=>{const S=PV['th'+s],E=PV['sh'+s],W=PV['ft'+s],u=nrm(sub(E,S)),f=nrm(sub(W,E));return{S,E,W,u,f,n:nrm(cross(u,f)),a:len(sub(E,S)),b:len(sub(W,E))}};
const A0={L:arm0('L'),R:arm0('R')},G0={L:leg0('L'),R:leg0('R')};
function ik(R,S,T,pole){let d=sub(T,S),l=len(d),m=(R.a+R.b)*.9985;const over=Math.max(0,l-m);l=clamp(l,Math.abs(R.a-R.b)+.12,m);const D=nrm(d);let p=sub(pole,mul(D,dot(pole,D)));p=nrm(p);const x=(R.a*R.a-R.b*R.b+l*l)/(2*l),y=Math.sqrt(Math.max(R.a*R.a-x*x,1e-6)),E=add(S,add(mul(D,x),mul(p,y))),W=add(S,mul(D,l)),u=nrm(sub(E,S)),f=nrm(sub(W,E)),n=nrm(cross(p,D));return{E,W,u,f,n,over,D,qu:toQ(basis(R.u,R.n),basis(u,n)),qf:toQ(basis(R.f,R.n),basis(f,n))}}
/* 자세 하나: 숫자만 모아 둔다. 팔은 손이 갈 곳, 다리는 발이 디딜 곳으로 정한다(가슴/몸 기준) */
const REST=()=>({hip:[0,0,0],hr:[0,0,0],sp:[0,0,0],ch:[0,0,0],hd:[0,0,0],hL:[1.00,-1.40,.36],hR:[-1.00,-1.40,.36],pL:[.55,.05,-1],pR:[-.55,.05,-1],oL:[0,-.55],oR:[0,-.55],aL:[0,0,-1,0,0,0,1],aR:[0,0,-1,0,0,0,1],cL:[.42],cR:[.42],fL:[.405,0,.02],fR:[-.405,0,.02],tL:[0,0],tR:[0,0],kL:[.10],kR:[-.10],lk:[0,0],bl:[0],he:[0],br:[0,0],pu:[1],mo:[0],hp:[0],sq:[1]});
const FAST={hL:1,hR:1,oL:1,oR:1,aL:1,aR:1,cL:1,cR:1,fL:1.3,fR:1.3,tL:1.2,tR:1.2,lk:1.6,bl:3,he:2,br:1.2,pu:.6,mo:3,sq:1.6,hd:.75,hip:.9};
const pose=REST(),vel=REST();for(const k in vel)vel[k]=vel[k].map(()=>0);
const root={x:0,y:0,yaw:0,vx:0,vy:0,vyaw:0,rz:0,vrz:0};let Qf=new Float32Array(NB*8),J={},mt={},propQ=[0,0,0,1],propT=[0,-99,0];
const put=(i,q,t)=>{const o=i*8,R=root.Q,r=qm(R,q),p=add(qr(R,t),root.T);Qf.set(r,o);Qf.set([.5*(p[0]*r[3]+p[1]*r[2]-p[2]*r[1]),.5*(-p[0]*r[2]+p[1]*r[3]+p[2]*r[0]),.5*(p[0]*r[1]-p[1]*r[0]+p[2]*r[3]),-.5*(p[0]*r[0]+p[1]*r[1]+p[2]*r[2])],o+4)};
const bone=(par,c,r,d)=>{const q=qm(par.q,r);return{q,t:add(qr(par.q,sub(add(c,d||[0,0,0]),qr(r,c))),par.t)}},at=(b,p)=>add(qr(b.q,p),b.t),I0={q:[0,0,0,1],t:[0,0,0]};
function solve(){const p=pose;root.Q=qm(qa([0,0,1],root.rz),qa([0,1,0],root.yaw));const piv=[0,root.rz?1.2:0,0];root.T=add([root.x,root.y,0],sub(piv,qr(qa([0,0,1],root.rz),piv)));
 const hips=bone(I0,PV.hips,eul(p.hr),p.hip),sp=bone(hips,PV.spine,eul(p.sp)),ch=bone(sp,PV.chest,eul(p.ch)),hd=bone(ch,PV.head,eul(p.hd));put(0,hips.q,hips.t);put(1,sp.q,sp.t);put(2,ch.q,ch.t);put(3,hd.q,hd.t);J={head:at(hd,[0,1.95,.1]),chest:at(ch,[0,-.1,.1]),ch,hd,hips};
 for(const s of['L','R']){const g=s=='L'?1:-1,A=A0[s],T0=p['h'+s],T=at(ch,T0),up=clamp((T0[1]-.1)/2,0,1),fo=clamp(T0[2]*.10,-.1,.22),cl=bone(ch,PV['clav'+s],qm(qa([0,0,1],g*(up*.42-.05)),qa([0,1,0],-g*fo))),S=at(cl,A.S),R=ik(A,S,T,qr(ch.q,p['p'+s])),b=s=='L'?4:9;
  put(b,cl.q,cl.t);put(b+1,R.qu,sub(S,qr(R.qu,A.S)));put(b+2,R.qf,sub(R.E,qr(R.qf,A.E)));
  let hq=qm(qa(qr(R.qf,A.f),p['o'+s][1]*g),qm(qa(qr(R.qf,A.k),p['o'+s][0]*g),R.qf));const a=p['a'+s];if(a[0]>.01){const H=qr(ch.q,[a[1],a[2],a[3]]),N=qr(ch.q,[a[4],a[5],a[6]]);if(len(cross(H,N))>.05)hq=qs(hq,toQ(basis(A.h,A.pn),basis(H,N)),clamp(a[0],0,1))}
  const ht=sub(R.W,qr(hq,A.W)),fc=PV['fi'+s],cq=qm(hq,qa(A.k,p['c'+s][0]*g)),ft=sub(add(qr(hq,fc),ht),qr(cq,fc));put(b+3,hq,ht);put(b+4,cq,ft);J['h'+s]=add(qr(hq,mix3(A.W,fc,.8)),ht);J['w'+s]=R.W;J['o'+s]=R.over;J['q'+s]=hq;J['t'+s]=ht;J['s'+s]=S;
  const G=G0[s],HJ=at(hips,G.S),F=p['f'+s],AT=[F[0],G.W[1]+F[1],G.W[2]+F[2]],L=ik(G,HJ,AT,[p['k'+s][0]+.0,0,1]),q=s=='L'?14:17;put(q,L.qu,sub(HJ,qr(L.qu,G.S)));put(q+1,L.qf,sub(L.E,qr(L.qf,G.E)));const tq=qm(qa([0,1,0],g*.10+p['t'+s][1]),qa([1,0,0],p['t'+s][0]));put(q+2,tq,sub(L.W,qr(tq,G.W)));J['f'+s]=L.W}
}
const mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const wor=p=>add(qr(root.Q,p),root.T),inv=p=>qr(qc(root.Q),sub(p,root.T));
/* ---------- 그리기 ---------- */
let tint=[1,1,1,0,0,0],shade=1,prop=null,sun=1,swing=[0,0],style='';
function draw(){const sh=sunMat(root.x*.6,root.y*.7),pr=[];if(prop)for(const n of prop)pr.push(props[n]);
 const flat=clamp(root.y,0,3),sqv=pose.sq[0],SQ=[1+(1-sqv)*.55,sqv,root.x,root.y],open=pose.mo[0]>.08;
 const go=(P,main)=>{gl.useProgram(P.p);const u=P.u;gl.uniform4fv(u.Q,Qf);gl.uniformMatrix4fv(u.VP,false,main?VP:sh);if(u.SH)gl.uniformMatrix4fv(u.SH,false,sh);gl.uniform4fv(u.sq,SQ);gl.uniform1f(u.bl,clamp(pose.bl[0],0,1));gl.uniform1f(u.he,pose.he[0]>.5?1:0);gl.uniform2fv(u.br,pose.br);gl.uniform1f(u.lap,main?clamp((-pose.hip[1]-.6)/1.2,0,1)*.045:0);gl.uniform1f(u.mo,open?clamp(pose.mo[0],.12,1):1);const sw=hairM&&hairM.p.meta.sway||0;gl.uniform3f(u.swg,swing[0],swing[1],0);
  if(main){gl.uniform1i(u.sm,0);gl.uniform4f(u.gz,pose.lk[0],pose.lk[1],pose.pu[0],0);gl.uniform1f(u.opn,open?1:0);gl.uniform1f(u.hp,pose.hp[0]);gl.uniform3fv(u.tm,tint.slice(0,3));gl.uniform3fv(u.ta,tint.slice(3));gl.uniform1f(u.sun,sun);const f=fitM?fitM.p.meta:{pat:[0,0,0,0],wet:0};gl.uniform4fv(u.pat,f.pat);gl.uniform1f(u.wet,f.wet)}
  gl.bindVertexArray(body.v);for(const k of['b',open?'h1':'h0']){const[a,n]=meta.sec[k];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,a*2)}if(fitM){gl.bindVertexArray(fitM.v);gl.drawElements(gl.TRIANGLES,fitM.n,gl.UNSIGNED_SHORT,0)}if(hairM){gl.uniform3f(u.swg,swing[0],swing[1],sw);gl.bindVertexArray(hairM.v);gl.drawElements(gl.TRIANGLES,hairM.n,gl.UNSIGNED_SHORT,0);gl.uniform3f(u.swg,0,0,0)}
  if(main){gl.bindVertexArray(eyes.v);gl.drawElements(gl.TRIANGLES,eyes.n,gl.UNSIGNED_SHORT,0)}for(const q of pr){gl.bindVertexArray(q.v);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_SHORT,0)}};
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2);go(PD,false);gl.disable(gl.POLYGON_OFFSET_FILL);
 const post=style?target():null;gl.bindFramebuffer(gl.FRAMEBUFFER,post);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,st);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.useProgram(PG.p);gl.uniformMatrix4fv(PG.u.VP,false,VP);gl.uniformMatrix4fv(PG.u.SH,false,sh);gl.uniform1i(PG.u.sm,0);gl.uniform4f(PG.u.gs,shade*(.35+.65*sun),0,0,0);const a=wor(J.fL),b=wor(J.fR),y0=GZ+.40;gl.uniform4f(PG.u.f1,a[0],a[2],clamp(a[1]-y0,0,2.4),0);gl.uniform4f(PG.u.f2,b[0],b[2],clamp(b[1]-y0,0,2.4),0);gl.bindVertexArray(gv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);go(PM,true);if(post)finish();gl.bindVertexArray(null)}
/* ---------- 그림체: 수채화·유화·색연필·픽셀 ---------- */
let T_=null,PP=null;const FP=`#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 px;uniform float u,k;out vec4 o;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float lu(vec4 c){return dot(c.rgb,vec3(.3,.59,.11))/max(c.a,.01);}vec4 g(vec2 p){return texture(t,p/px);}
vec4 kuw(vec2 p,float r){vec4 b=vec4(0);float bv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q&1,q>>1)*2.-1.;vec4 m=vec4(0);float a=0.,e=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec4 c=g(p+s*vec2(i,j)*r);float l=lu(c)*c.a;m+=c;a+=l;e+=l*l;}m/=16.;a/=16.;float v=e/16.-a*a;if(v<bv){bv=v;b=m;}}return b;}
void main(){vec2 p=gl_FragCoord.xy;vec4 c;
 if(k==4.){float z=10.*u;vec2 q=(floor(p/z)+.5)*z;c=vec4(0);for(int i=0;i<9;i++)c+=g(q+vec2(i%3-1,i/3-1)*z*.3);c/=9.;if(c.a<.5){o=vec4(0);return;}c.rgb/=c.a;float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=floor(mix(vec3(l),c.rgb,1.15)*15.+.5)/15.;o=vec4(clamp(c.rgb,0.,1.),1);return;}
 float d=1.4*u;vec4 r=g(p);float ed=min(1.,(abs(lu(g(p+vec2(d,0)))-lu(g(p-vec2(d,0))))+abs(lu(g(p+vec2(0,d)))-lu(g(p-vec2(0,d)))))/(k==3.?.27:.43)),in_=step(.94,min(r.a,min(min(g(p+vec2(d*1.5,0)).a,g(p-vec2(d*1.5,0)).a),min(g(p+vec2(0,d*1.5)).a,g(p-vec2(0,d*1.5)).a))));ed*=in_;
 c=k==3.?r:kuw(p,(k==2.?1.35:.85)*u);if(c.a<.01){o=vec4(0);return;}vec3 a=c.rgb/c.a;float l=dot(a,vec3(.3,.59,.11));vec2 w=p/u;
 if(k==1.){a=mix(vec3(l),a,1.12)*1.05;float q=.05+.22*n2(w/36.);a=mix(a,vec3(1.,.988,.965),q)*(1.-ed*.30)+(h(floor(w))-.5)*.035;}
 if(k==2.){a=mix(vec3(l),a,1.2);float s=n2(vec2((w.x+w.y)*.5,(w.x-w.y)*.06));a+=(s-.5)*.07;}
 if(k==3.){float s=n2(vec2((w.x+w.y)*.42,(w.x-w.y)*.05))*.6+n2(vec2((w.x+w.y)*.9+9.,(w.x-w.y)*.09))*.4,q=.08+.34*s;a=mix(a*.90+.10,vec3(1.,.988,.965),q)*(1.-ed*.42);}
 o=vec4(clamp(a,0.,1.)*c.a,c.a);}`,VQ=`#version 300 es
layout(location=0)in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
function target(){const W=cv.width,H=cv.height;if(!T_||T_.W!=W||T_.H!=H){if(T_){gl.deleteFramebuffer(T_.f);gl.deleteFramebuffer(T_.g);gl.deleteRenderbuffer(T_.c);gl.deleteRenderbuffer(T_.d);gl.deleteTexture(T_.t)}const f=gl.createFramebuffer(),g=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),t=gl.createTexture();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,g);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.activeTexture(gl.TEXTURE0);T_={W,H,f,g,c,d,t}}return T_.f}
function finish(){const W=cv.width,H=cv.height;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T_.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T_.g);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);PP=PP||prog(VQ,FP);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(PP.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T_.t);gl.uniform1i(PP.u.t,1);gl.uniform2f(PP.u.px,W,H);gl.uniform1f(PP.u.u,W/view.W*view.s*1.0);gl.uniform1f(PP.u.k,{water:1,oil:2,pencil:3,pixel:4}[style]||1);gl.bindVertexArray(gv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.activeTexture(gl.TEXTURE0)}
return{gl,view,place,proj,unproj,REST,FAST,pose,vel,root,solve,draw,wor,inv,at,get J(){return J},put,PV,A0,G0,GZ,qr,qm,qa,qc,qs,eul,add,sub,mul,len,nrm,cross,dot,toQ,basis,mix,mix3,clamp,ss,set tint(t){tint=t},set shade(s){shade=s},set sun(s){sun=s},set style(s){style=s=='real'?'':s},swing,wear,get hair(){return hairM&&hairM.p},get fit(){return fitM&&fitM.p},set prop(p){prop=p},get prop(){return prop},BP,WL,WR}}

/* ---------- 모형 읽기: 앞의 값과의 차이로 적어 둔 것을 되돌린다 ---------- */
const MODEL={};
const loadModel=(()=>{const got={};const script=(n,dir)=>new Promise((ok,no)=>{if(MODEL[n])return ok();const e=document.createElement('script');e.src=dir+n+'.js';e.onload=()=>MODEL[n]?ok():no(Error(n));e.onerror=()=>no(Error(n));document.head.append(e)});
 async function read(n,dir){await script(n,dir);const[meta,b64]=MODEL[n];delete MODEL[n];const b=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),r=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),nv=meta.nv,nt=meta.nt,ST=28,vb=new Uint8Array(nv*ST),d=new DataView(vb.buffer);let o=0;
  const z=q=>(q>>>1)^-(q&1);
  for(let c=0;c<3;c++){let a=0;for(let i=0;i<nv;i++){a+=z(r[o+i]|r[o+nv+i]<<8);d.setInt16(i*ST+c*2,a*3,true)}o+=2*nv}
  const w8=f=>{let a=0;for(let i=0;i<nv;i++){a=a+r[o+i]&255;f(i,a)}o+=nv},s8=a=>a<<24>>24;
  w8((i,a)=>d.setInt16(i*ST+6,(a>>1)*1000+(a&1)*500,true));
  const ox=new Int16Array(nv),oy=new Int16Array(nv);for(const O of[ox,oy])w8((i,a)=>O[i]=s8(a));
  for(let i=0;i<nv;i++){let x=ox[i]/127,y=oy[i]/127,q=1-Math.abs(x)-Math.abs(y);if(q<0){const u=x;x=(1-Math.abs(y))*(u<0?-1:1);y=(1-Math.abs(u))*(y<0?-1:1)}const l=127/Math.hypot(x,y,q);d.setInt8(i*ST+8,Math.round(x*l));d.setInt8(i*ST+9,Math.round(y*l));d.setInt8(i*ST+10,Math.round(q*l))}
  for(let c=0;c<3;c++)w8((i,a)=>vb[i*ST+12+c]=Math.round(a*255/127));w8((i,a)=>vb[i*ST+15]=Math.round(a*255/63));
  for(let c=0;c<4;c++)w8((i,a)=>vb[i*ST+16+c]=a);for(let c=1;c<4;c++)w8((i,a)=>vb[i*ST+20+c]=Math.round(a*255/31));for(let i=0;i<nv;i++)vb[i*ST+20]=255-vb[i*ST+21]-vb[i*ST+22]-vb[i*ST+23];
  for(let c=0;c<4;c++)w8((i,a)=>d.setInt8(i*ST+24+c,Math.round(s8(a)*127/63)));
  const ix=new Uint16Array(nt*3);let hi=0;for(let i=0;i<nt;i++)for(let c=0;c<3;c++){const v=hi-(r[o+c*2*nt+i]|r[o+(c*2+1)*nt+i]<<8);ix[i*3+c]=v;if(v==hi)hi++}o+=6*nt;
  const tail=r.slice(o);
  return{meta,vb,ix,tail}}
 return(n,dir)=>got[n]||(got[n]=read(n,dir||'m/').catch(e=>{delete got[n];throw e}))})();
