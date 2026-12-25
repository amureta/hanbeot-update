/* 두 앱이 함께 쓰는 날짜·일과 계산 */
const HOL={'2026-12-25':'성탄절','2027-01-01':'신정','2027-02-06':'설 연휴','2027-02-07':'설날','2027-02-08':'설 연휴','2027-02-09':'대체공휴일','2027-03-01':'삼일절','2027-05-01':'노동절','2027-05-03':'대체공휴일','2027-05-05':'어린이날','2027-05-13':'부처님 오신 날','2027-06-06':'현충일','2027-07-17':'제헌절','2027-07-19':'대체공휴일','2027-08-15':'광복절','2027-08-16':'대체공휴일','2027-09-14':'추석 연휴','2027-09-15':'추석','2027-09-16':'추석 연휴','2027-10-03':'개천절','2027-10-04':'대체공휴일','2027-10-09':'한글날','2027-10-11':'대체공휴일','2027-12-25':'성탄절','2027-12-27':'대체공휴일'};
const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const day=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return ymd(d)};
const mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m},hm=n=>{n=(n+1440)%1440;return p2(Math.floor(n/60))+':'+p2(n%60)};
const say12=t=>{const[h,m]=t.split(':').map(Number);return(h<12?'오전 ':'오후 ')+(h%12||12)+':'+p2(m)};
const talk=t=>{const[h,m]=t.split(':').map(Number);return(h<12?'오전 ':'오후 ')+(h%12||12)+'시'+(m==30?' 반':m?' '+m+'분':'')};
const has=s=>{const c=s.charCodeAt(s.length-1)-44032;return c>=0&&c<11172&&c%28>0};
const j=(n,a,b)=>n+(has(n)?a:b),ga=n=>has(n)?n+'이가':n+'가',ya=n=>n+(has(n)?'아':'야'),pet=n=>has(n)?n+'이':n;
/* 만 나이가 아니라 학년으로: 태어난 해+7년 3월에 초등학교 입학 */
function stage(birth,now){const[y]=birth.split('-').map(Number),d=now||new Date(),s=d.getFullYear()-(d.getMonth()<2?1:0)-y;
 const b=day(birth),adult=new Date(b.getFullYear()+19,b.getMonth(),b.getDate())<=d;return adult?'성인':s<3?'아기':s<7?'유치원':s<13?'초등':s<16?'중학생':'고등학생'}
/* off: 쉬는 평일(공휴일 포함), sk/ad: 'off'는 그날, 'eve'는 그 전날 */
const onDay=(it,s,off)=>{const w=day(s).getDay(),O=off.includes(s),E=off.includes(plus(s,1)),hit=k=>k=='off'?O:k=='eve'?E:false;
 if(it.from&&s<it.from||it.to&&s>it.to)return false;return(it.days[w]=='1'&&!hit(it.sk))||hit(it.ad)&&!(it.nad&&it.nad[w]=='1')};
const dayItems=(cfg,s)=>cfg.items.filter(i=>onDay(i,s,cfg.off)).sort((a,b)=>mins(a.t)-mins(b.t));
/* 평일(월~금)인 쉬는 날만 */
function offDays(P){const o=new Set(Object.keys(HOL).concat(P.off||[]));for(const x of P.on||[])o.delete(x);return[...o].sort()}
const HOW={bus:['차 타고','곧 차가 와. 내려가자!'],adult:['어른과 걸어서','어른 손 잡고 가자!'],car:['보호자 차','차 타러 가자. 안전벨트 꼭 매!'],alone:['혼자 걸어서','아는 길로 천천히 가자!'],etc:['직접 쓰기','출발하자!']};
function build(P){const I=[],add=(id,n,t,days,o)=>I.push(Object.assign({id,n,t,days},o));
 const w=P.wake,b=P.bed;
 if(w.diff){add('wake','일어나기',w.t,'0111110',{sk:'off',ring:1,cos:'wake',say:'좋은 아침! 일어날 시간이야!'});add('wake2','일어나기',w.t2,'1000001',{ad:'off',nad:'1000001',ring:1,cos:'wake',say:'좋은 아침! 오늘은 쉬는 날이야!'})}
 else add('wake','일어나기',w.t,'1111111',{ring:1,cos:'wake',say:'좋은 아침! 일어날 시간이야!'});
 const bed=(id,t,days,o)=>{if(b.prep)add(id+'p','잘 준비',hm(mins(t)-30),days,Object.assign({cos:'sleep',say:'이 닦고 내일 가방을 싸자!',pack:1},o));add(id,'잠자기',t,days,Object.assign({cos:'sleep',say:'이제 잘 시간이야. 잘 자!'},o))};
 if(b.diff){bed('bed',b.t,'1111100',{sk:'eve'});bed('bed2',b.t2,'0000011',{ad:'eve',nad:'0000011'})}else bed('bed',b.t,'1111111',{});
 const go=(id,G,n,cos,o)=>{for(const x of[1,2,3,4,5]){const t=(G.per&&G.outs&&G.outs[x])||G.out;const k=I.find(i=>i.id.startsWith(id)&&i.t0==t);if(k){k.days=k.days.slice(0,x)+'1'+k.days.slice(x+1);continue}
  const d='0000000';const h=G.how||{k:'adult'};const tt=h.k=='bus'&&h.t?hm(mins(h.t)-(h.pre||10)):t;add(id+x,n,tt,d.slice(0,x)+'1'+d.slice(x+1),Object.assign({t0:t,sk:'off',cos,go:1,bring:G.bring||[],say:h.say||HOW[h.k][1]},o))}};
 if(P.kinder&&P.kinder.where!='안 다녀요')go('kin',P.kinder,P.kinder.where+' 가기','kinder',{to:plus(P.school.from,-1)});
 if(P.school)go('sch',P.school,'학교 가기','bag',{from:P.school.from});
 for(const a of P.acts||[]){const h=a.how||{k:'adult'};add('act'+a.id,a.n+' 가기',hm(mins(a.s)-(a.pre||0)),a.days,{sk:a.rest?'':'off',cos:a.cos,go:1,bring:a.bring||[],say:h.say||HOW[h.k][1]})}
 for(const x of P.extra||[])if(x.aft!=null&&w.diff){add('ex'+x.id,x.n,hm(mins(w.t)+x.aft),'0111110',{cos:x.cos,say:x.say||'',sk:'off'});add('ex'+x.id+'w',x.n,hm(mins(w.t2)+x.aft),'1000001',{cos:x.cos,say:x.say||'',ad:'off',nad:'1000001'})}else add('ex'+x.id,x.n,x.aft!=null?hm(mins(w.t)+x.aft):x.t,x.days||'1111111',{cos:x.cos||'none',say:x.say||'',sk:x.rest===0?'off':''});
 for(const i of I)delete i.t0;return I.sort((a,b)=>mins(a.t)-mins(b.t))}
/* 앱 주소를 짧게(QR을 줄인다) / 다시 길게 */
const shortC=c=>{const[p,a]=c.split('/');return a&&a.startsWith(p+'.')?p+'/'+a.slice(p.length):c},longC=c=>{const[p,a]=c.split('/');return a&&a[0]=='.'?p+'/'+p+a:c},pkg=c=>c.split('/')[0];
const LIM=[0,10,20,30,40,60,90,120,180],limT=m=>m?(m<60?m+'분':m%60?Math.floor(m/60)+'시간 '+(m%60==30?'반':m%60+'분'):m/60+'시간'):'제한 없음';
/* ---- 용돈 장부: 두 폰이 같은 규칙으로 합친다 ----
   {id,t,k:'in'|'out'|'back'|'set',a,b:남은 돈,m,s,al} s: p 보호자가 적음, c 아이가 적음, b 보호자 폰의 은행 알림, k 아이 폰의 은행 알림, w 삼성월렛 알림 */
const won=n=>(n||0).toLocaleString('ko-KR')+'원',mIds=l=>[l.id,...(l.al||[])],mid=()=>Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
function mAdd(L,x){const ids=mIds(x),both=(a,b)=>[...a].some(c=>b.includes(c)),win=(a,b)=>both(a,'bkw')&&both(b,'bkw')?6e5:both(a,'p')||both(b,'p')?1728e5:108e5;
 const join=l=>{l.al=[...new Set([...mIds(l),...ids])].filter(i=>i!=l.id);l.s=[...new Set(l.s+x.s)].join('');if(x.b!=null&&(l.b==null||x.t>l.t)){l.b=x.b;l.t=x.t}return 0};
 const same=L.find(l=>mIds(l).some(i=>ids.includes(i)));if(same)return join(same);
 if(x.k!='set'){const c=L.filter(l=>l.k==x.k&&l.a==x.a&&!both(l.s,x.s)&&Math.abs(l.t-x.t)<win(l.s,x.s)).sort((a,b)=>Math.abs(a.t-x.t)-Math.abs(b.t-x.t))[0];if(c)return join(c)}
 L.push(Object.assign({},x));L.sort((a,b)=>a.t-b.t);if(L.length>150){const n=L.length-149,o=L[n-1],v=mBal(L.slice(0,n)).v;L.splice(0,n);if(v!=null)L.unshift({id:'base',t:o.t+1,k:'set',a:v,s:'-',h:1})}return 1}
const mBal=L=>{let v=null,at=0;for(const l of L){v=l.k=='set'?l.a:l.b!=null?l.b:l.k=='out'?(v==null?null:Math.max(0,v-l.a)):(v||0)+l.a;at=l.t}return{v,at}};
const mSend=L=>(L||[]).filter(l=>!l.h).slice(-25),mSign={in:'+',back:'+',out:'-',set:'='},mName=l=>l.m||{in:'들어온 돈',out:'쓴 돈',back:'결제 취소',set:'잔액 맞춤'}[l.k];
const pack=P=>({v:3,k:'cfg',link:P.link,name:P.name,rev:Date.now(),items:build(P),off:offDays(P),guards:P.guards.map(g=>({call:g.call,num:g.num,u:!g.role||g.role=='all'?1:0})),pw:P.pw||'',ph:P.ph||{},mon:{on:P.mOn?1:0,list:mSend(P.led)},home:P.places&&P.places.find(x=>x.k=='집'&&x.lat!=null)||null,places:(P.places||[]).filter(x=>x.lat!=null).map(x=>({n:x.n,k:x.k,lat:x.lat,lng:x.lng})),rate:P.rate||.95,nag:P.nag==null?2:P.nag,menu:P.menu||{sms:1,cam:1,pic:1}});
/* 먹기 → 먹을 시간, 가기 → 갈 시간 */
const whenN=n=>{if(n.endsWith('준비'))return n+'할 시간';if(n.length>1&&n.endsWith('기')){const c=n.charCodeAt(n.length-2)-44032;if(c>=0&&c<11172)return c%28?n.slice(0,-1)+'을 시간':n.slice(0,-2)+String.fromCharCode(44032+c+8)+' 시간'}return n+' 시간'};
/* 성을 뺀 부르는 이름: 홍길동 → 길동. 두 글자 이름은 성인지 알 수 없어 그대로 둔다 */
const SUR='김이박최정강조윤장임한오서신권황안송류유홍전고문손양배백허남심노하곽성차주우구민진나지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예봉경사부';
const given=n=>{n=(n||'').trim();if(/^[가-힣]\s+[가-힣]{1,3}$/.test(n))return n.replace(/^\S+\s+/,'');if(!/^[가-힣]{3,4}$/.test(n)||n.endsWith('이'))return n;if(n.length==4)return/^(남궁|황보|제갈|선우|독고|사공|서문)/.test(n)?n.slice(2):n;return SUR.includes(n[0])?n.slice(1):n};
