/* 배경의 그림체와 시간에 맞춰 친구 그림도 바꾼다. 한 번 만든 그림은 앱을 쓰는 동안 다시 쓴다 */
const ART={},TINT={night:[.50,.55,.78,4,7,18],rain:[.82,.86,.90,0,1,3]};
function art(name,style,sc,done){const src='img/'+name+'.png',t=TINT[sc],k=name+style+sc;if(ART[k])return done(ART[k]);if(style=='real'&&!t)return done(ART[k]=src);
 const im=new Image();im.onload=()=>{try{done(ART[k]=paintArt(im,style,t,sc))}catch(e){done(src)}};im.onerror=()=>done(src);im.src=call('img',src)||src}
function paintArt(im,style,t,sc){const px=style=='pixel',R_=im.naturalHeight/im.naturalWidth,W=px?44:Math.min(im.naturalWidth,style=='real'?720:432),H=Math.round(W*R_),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
 if(px){const m=document.createElement('canvas');m.width=W*4;m.height=H*4;const y=m.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(im,0,0,W*4,H*4);x.drawImage(m,0,0,W,H)}else x.drawImage(im,0,0,W,H);
 const D=x.getImageData(0,0,W,H),d=D.data,N=W*H,sat=(i,s)=>{const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;for(let q=0;q<3;q++)d[i+q]=l+(d[i+q]-l)*s};
 if(t)for(let i=0;i<N*4;i+=4)if(d[i+3]){const g=sc=='night'?.62:sc=='rain'?.80:1;for(let q=0;q<3;q++)d[i+q]=d[i+q]*t[q]*g+t[q+3]*g}
 if(px)for(let i=0;i<N*4;i+=4){sat(i,1.15);for(let q=0;q<3;q++)d[i+q]=Math.round(d[i+q]/17)*17;d[i+3]=d[i+3]>120?255:0}
 if(style=='water'||style=='oil'||style=='pencil'){
  const lum=new Float32Array(N);for(let i=0;i<N;i++)lum[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
  if(style!='pencil')smear(d,W,H,style=='oil'?4:2);
  let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,GW=20,GH=26,g=Array.from({length:GW*GH},rnd),st=new Float32Array(W*4).map(rnd);
  for(let y=1;y<H-1;y++)for(let X=1;X<W-1;X++){const i=y*W+X,p=i*4;if(d[p+3]<8)continue;const e=Math.min(1,(Math.abs(lum[i+1]-lum[i-1])+Math.abs(lum[i+W]-lum[i-W]))/ (style=='pencil'?70:110)),in_=d[p+3]>240&&d[p-1]>240&&d[p+7]>240&&d[p-W*4+3]>240&&d[p+W*4+3]>240?e:0;
   if(style=='water'){const u=X/W*(GW-2),v=y/H*(GH-2),a=u|0,b=v|0,f=u-a,h=v-b,n=(g[b*GW+a]*(1-f)+g[b*GW+a+1]*f)*(1-h)+(g[b*GW+GW+a]*(1-f)+g[b*GW+GW+a+1]*f)*h,w=.05+n*.22,r=(rnd()-.5)*9;sat(p,1.12);d[p]=(d[p]*1.05*(1-w)+255*w)*(1-in_*.30)+r;d[p+1]=(d[p+1]*1.05*(1-w)+252*w)*(1-in_*.30)+r;d[p+2]=(d[p+2]*1.05*(1-w)+246*w)*(1-in_*.30)+r}
   else if(style=='oil'){const r=(st[(X+y)%st.length]-st[(X+y+1)%st.length])*11+(st[(X*2+y)%st.length]-.5)*5;sat(p,1.2);for(let q=0;q<3;q++)d[p+q]+=r}
   else{const h=st[(X+y)%st.length]*.6+st[(X*3+y*3+7)%st.length]*.4,w=.10+h*.30;for(let q=0;q<3;q++)d[p+q]=((d[p+q]*.90+26)*(1-w)+252*w)*(1-in_*.42)}}}
 x.putImageData(D,0,0);return c.toDataURL(px?'image/png':'image/webp',.92)}
/* 붓으로 문지른 느낌: 네 귀퉁이 가운데 가장 고른 쪽의 색을 쓴다 */
function smear(d,W,H,R){const S=W+1,T=[0,1,2,3,4,5].map(()=>new Float64Array(S*(H+1)));for(let y=0;y<H;y++){const s=[0,0,0,0,0,0];for(let x=0;x<W;x++){const p=(y*W+x)*4,a=d[p+3]/255,l=d[p]*.3+d[p+1]*.59+d[p+2]*.11;s[0]+=a;s[1]+=d[p]*a;s[2]+=d[p+1]*a;s[3]+=d[p+2]*a;s[4]+=l*a;s[5]+=l*l*a;const o=(y+1)*S+x+1;for(let k=0;k<6;k++)T[k][o]=T[k][o-S]+s[k]}}
 const o=new Uint8ClampedArray(d.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(y*W+x)*4;if(!d[p+3])continue;let bv=1e9,b0=0,b1=0,b2=0;for(let q=0;q<4;q++){const x0=q&1?x:Math.max(0,x-R),x1=q&1?Math.min(W-1,x+R):x,y0=q&2?y:Math.max(0,y-R),y1=q&2?Math.min(H-1,y+R):y,A=y0*S+x0,B=y0*S+x1+1,C=(y1+1)*S+x0,E=(y1+1)*S+x1+1,f=t=>t[E]-t[B]-t[C]+t[A],n=f(T[0]);if(n<.5)continue;const m=f(T[4])/n,v=f(T[5])/n-m*m;if(v<bv){bv=v;b0=f(T[1])/n;b1=f(T[2])/n;b2=f(T[3])/n}}o[p]=b0;o[p+1]=b1;o[p+2]=b2;o[p+3]=d[p+3]}d.set(o)}
