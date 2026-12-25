/* 제한 풀기: 보호자 폰이 만든 숫자를 아이 폰이 인터넷 없이 확인한다. 두 폰이 연결할 때 나눈 값(link)과 지금 시각으로 만든다 */
const SHK=[],SHH=[];(()=>{const f=x=>(x-Math.floor(x))*4294967296|0;let n=2;while(SHK.length<64){let p=true;for(let i=2;i*i<=n;i++)if(n%i==0){p=false;break}if(p){if(SHH.length<8)SHH.push(f(Math.sqrt(n)));SHK.push(f(Math.cbrt(n)))}n++}})();
function sha(s){const b=[...new TextEncoder().encode(s)],l=b.length*8;b.push(128);while(b.length%64!=56)b.push(0);for(let i=7;i>=0;i--)b.push(i>3?0:l>>>i*8&255);const H=SHH.slice(),w=[],r=(x,n)=>x>>>n|x<<32-n;
 for(let o=0;o<b.length;o+=64){for(let i=0;i<16;i++)w[i]=b[o+i*4]<<24|b[o+i*4+1]<<16|b[o+i*4+2]<<8|b[o+i*4+3];for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(r(x,7)^r(x,18)^x>>>3)+w[i-7]+(r(y,17)^r(y,19)^y>>>10)|0}
  let[a,B,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t=h+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+SHK[i]+w[i]|0,u=(r(a,2)^r(a,13)^r(a,22))+(a&B^a&c^B&c)|0;h=g;g=f;f=e;e=d+t|0;d=c;c=B;B=a;a=t+u|0}[a,B,c,d,e,f,g,h].forEach((v,i)=>H[i]=H[i]+v|0)}
 return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('')}
const FREE=[10,30,60],win=t=>Math.floor(t/60000),num6=(link,w,m)=>String(parseInt(sha('hanbeot|'+link+'|'+w+'|'+m).slice(0,12),16)%1000000).padStart(6,'0');
const makeCode=(link,m,t)=>num6(link,win(t),m);
/* 만든 뒤 10분 동안만 맞고, 한 번 쓴 숫자와 그보다 먼저 만든 숫자는 다시 쓸 수 없다 */
function checkCode(link,code,t,last){for(let w=win(t)+2;w>=win(t)-10&&w>(last||0);w--)for(const m of FREE)if(num6(link,w,m)==code)return{m,w};return null}
const pwHash=(link,pw)=>{let h=pw;for(let i=0;i<2000;i++)h=sha(link+h);return h};
