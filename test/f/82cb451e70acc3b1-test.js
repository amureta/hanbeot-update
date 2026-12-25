/* ---- 시험판에만 들어가는 것: 보호자 폰 없이 켜지게 하고, 시간과 날씨를 바꿔 보게 한다 ---- */
let toff=null;Object.defineProperty(window,'__now',{configurable:true,get:()=>toff==null?0:Date.now()+toff});
const T_AT=[['일어날 시간','2026-12-28T07:00'],['아침 먹기','2026-12-28T07:21'],['이 닦기','2026-12-28T07:51'],['유치원 갈 시간','2026-12-28T09:00'],['할 일 없는 낮','2026-12-28T11:30'],['저녁 먹기','2026-12-28T18:30'],['잘 준비','2026-12-28T20:31'],['잠자기','2026-12-28T21:01'],['학교 갈 시간 (입학 뒤)','2027-03-02T08:20']];
let tFps=0;{let n=0,t0=performance.now();const f=t=>{n++;if(t-t0>2000){tFps=Math.round(n/(t-t0)*1000);n=0;t0=t}if(!document.hidden||1)requestAnimationFrame(f)};requestAnimationFrame(f)}
let tErr='';window.addEventListener('error',e=>{tErr=(e.message||'')+' '+(e.lineno||'');const b=$('#tt');if(b)b.style.background='#a62c0f'});
const tClose=()=>{$('#ts').hidden=true;$('#tt').hidden=false};
/* 처음 켤 때 폰에 있는 순한 앱 몇 개를 내 앱에 넣어 둔다 */
function tApps(){try{return JSON.parse(call('apps')||'[]')}catch(e){return[]}}
if(!S.tapps){const L=tApps(),W_=['com.sec.android.app.popupcalculator','com.sec.android.app.clockpackage','com.google.android.apps.youtube.kids','com.samsung.android.app.notes'];S.apps=W_.map(p=>L.find(x=>pkg(x[1])==p)).filter(Boolean);S.tapps=1;save()}
function tRing(min){const d=new Date(Date.now()+min*6e4),t=p2(d.getHours())+':'+p2(d.getMinutes());S.cfg.items=S.cfg.items.filter(i=>!i.id.startsWith('waket'));S.cfg.items.push({id:'waket'+t.replace(':',''),n:'일어나기',t,days:'1111111',ring:1,cos:'wake',say:'좋은 아침! 일어날 시간이야!'});S.done={};save();arm();return t}
function tDraw(){const on_=(a,b)=>a===b?'class="on"':'',lim=S.tlim||0,w=!W||W.d!=ymd(NOW())?0:W.rain?1:W.snow?2:0,t=NOW();
 $('#ts').innerHTML=`<div class="tb"><b>시험 메뉴</b><button id="tx">닫기</button></div>${tErr?`<p class="te">오류: ${esc(tErr)}<br>이 화면을 찍어서 보내 주세요.</p>`:''}
 <h4>시간 바꿔 보기</h4><p>지금 한벗의 시간: ${t.getMonth()+1}월 ${t.getDate()}일 ${say12(p2(t.getHours())+':'+p2(t.getMinutes()))}</p><div class="tg"><button data-ta="-1" ${on_(toff,null)}>진짜 지금 시간</button>${T_AT.map(([n],i)=>`<button data-ta="${i}" ${toff!=null&&S.tat==i?'class="on"':''}>${n}</button>`).join('')}</div>
 <h4>날씨 바꿔 보기</h4><div class="tg">${['맑음','비'].map((n,i)=>`<button data-tw="${i}" ${on_(w,i)}>${n}</button>`).join('')}</div>
 <h4>바로 해 보기</h4><div class="tg"><button data-tx="ring">1분 뒤 깨우기 알람</button><button data-tx="hungry">배터리 15%</button><button data-tx="in">용돈 1,000원 받기</button><button data-tx="out">삼성페이 500원 쓴 척</button></div>
 <h4>${esc(S.friend)}의 행동 보기</h4><div class="tg g3">${T_ACT.map(([k,n])=>`<button data-tc="${k}">${n}</button>`).join('')}</div>
 <h4>내 앱</h4><p>${S.apps.length?esc(S.apps.map(x=>x[0].trim()).join(', ')):'아직 고른 앱이 없어요'}</p><div class="tg"><button data-tx="pick">앱 고르기</button><button data-tx="need">허용 다시 보기</button></div>
 <p>하루에 쓰는 시간 (고른 앱 모두)</p><div class="tg g3">${[['제한 없음',0],['1~2분 뒤 끝',1],['30분',30]].map(([n,m])=>`<button data-tl="${m}" ${on_(lim,m)}>${n}</button>`).join('')}</div>
 <h4>알아 두기</h4><p>권한 해제 숫자는 <b>123456</b>이에요.<br>전화는 ‘전화’에서 엄마, 아빠 번호를 등록하면 진짜로 걸려요.<br><b>119와 112도 진짜로 이어져요.</b> 번호가 나오면 초록 전화 버튼은 누르지 마세요.</p><p>버전: ${esc(ver())}<br>그림: ${Stage.flat?'미리 그린 그림':'3D, 1초에 '+tFps+'장'}</p><div class="tg"><button data-tx="reset">처음부터 다시</button></div>`;
 on('#tx',tClose);
 on('[data-ta]',e=>{const i=+e.dataset.ta;toff=i<0?null:new Date(T_AT[i][1]+':00').getTime()-Date.now();S.tat=i;S.done={};ticks={};if(W)W=S.w=null;save();tClose();home()});
 on('[data-tw]',e=>{const i=+e.dataset.tw;W=S.w=i?{at:+NOW(),d:ymd(NOW()),rain:i==1,snow:i==2,t:i==2?-2:7,p:[90,10],lo:[i==2?-5:6,5]}:null;save();tClose();home()});
 on('[data-tc]',e=>{tClose();toff=null;home();const P=Stage.P;if(!P)return;const k=e.dataset.tc;P.setLoop(null);P.start(k);if(P.A[k].d>90)setTimeout(()=>{if(P.act==k&&!P.loop)P.go('wave')},9000)});
 on('[data-tl]',e=>{const m=+e.dataset.tl;S.tlim=m;S.limits={};if(m)for(const x of S.apps){const u=Math.max(0,call('usedMin',x[1])||0);S.limits[pkg(x[1])]=m==1?u+2:u+m}save();rules();if(m&&missing().some(x=>x[0]=='usage'||x[0]=='float')){tClose();go('need')}else tDraw()});
 on('[data-tx]',e=>{const k=e.dataset.tx;if(k=='pick')return tPick();if(k=='need'){tClose();return go('need')}
  if(k=='reset'){if(!e.dataset.sure){e.dataset.sure=1;e.textContent='정말? 한 번 더';return}try{localStorage.removeItem(KEY)}catch(x){}clearTimeout(kT);call('keep','');return location.reload()}
  tClose();toff=null;home();if(k=='ring'){const t=tRing(1);talkBub(`${say12(t)}에 깨워 줄게!<br><small>화면을 끄고 기다려 봐</small>`)}
  if(k=='hungry'){bat={p:16,c:0};bs=0;power(15,0)}
  if(k=='in'){const n=takeMon([{id:mid(),t:Date.now(),k:'in',a:1000,m:'예시 용돈',s:'p'}]);talkBub(`용돈 ${won(n)}을 받았어!<br>남은 돈은 ${won(mBal(S.mon.L).v)}이야.`);hop()}
  if(k=='out'){mAdd(S.mon.L,{id:mid(),t:Date.now(),k:'out',a:500,m:'삼성페이',s:'w'});save();talkBub(`${won(500)} 썼구나!<br>남은 용돈은 ${won(mBal(S.mon.L).v)}이야.`)}})}
function tPick(){const L=tApps(),has_=c=>S.apps.some(x=>x[1]==c),A_=L.map((x,i)=>[x,i]).sort((a,b)=>has_(b[0][1])-has_(a[0][1])||a[1]-b[1]).map(x=>x[0]);$('#ts').innerHTML=`<div class="tb"><b>앱 고르기 (12개까지)</b><button id="tx">다 골랐어요</button></div><div class="tl">${A_.map((x,i)=>`<button data-i="${i}" ${has_(x[1])?'class="on"':''}>${esc(x[0].trim())}</button>`).join('')||'<p>앱을 찾지 못했어요.</p>'}</div>`;$('#ts').scrollTop=0;
 on('[data-i]',e=>{const x=A_[+e.dataset.i],q=S.apps.findIndex(y=>y[1]==x[1]);if(q>=0)S.apps.splice(q,1);else if(S.apps.length<12)S.apps.push(x);e.classList.toggle('on',has_(x[1]));save()});on('#tx',()=>{S.tlim=0;S.limits={};save();rules();tDraw();$('#ts').scrollTop=0})}
{const b=document.createElement('button');b.id='tt';b.textContent='시험';b.onclick=()=>{call('stop');b.hidden=true;$('#ts').hidden=false;tDraw();$('#ts').scrollTop=0};const s=document.createElement('div');s.id='ts';s.hidden=true;document.body.append(b,s)}
const tBack=back;back=function(){if(!$('#ts').hidden){tClose();return true}return tBack()};
