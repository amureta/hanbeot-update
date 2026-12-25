/* 친구 모습: 아이가 고른 머리와 옷 + 할 일에 맞는 옷. 그림은 img/p 에 미리 그려 둔 것을 쓴다 */
const BASE={hair:'base',top:'hood'};
const HAIRS=[['base','기본 머리'],['short','짧은 머리'],['spike','뾰족 머리'],['curl','곱슬머리'],['long','긴 머리'],['twin','양갈래']],TOPS=[['hood','후드티'],['stripe','줄무늬'],['star','별 티셔츠']];
const COS={none:{t:'평소 옷'},wake:{t:'잠옷',f:'pj'},sleep:{t:'잠옷',f:'pj'},kinder:{t:'유치원 옷',f:'kinder'},rain:{t:'비옷과 우산',f:'rain'}};
/* 아직 그리지 않은 옷(도복, 앞치마 등)은 평소 옷으로 나온다 */
const cosT=c=>(COS[c]||COS.none).t;
const hairOf=l=>HAIRS.some(x=>x[0]==(l||{}).hair)?l.hair:'base',topOf=l=>TOPS.some(x=>x[0]==(l||{}).top)?l.top:'hood';
const fit=(l,c)=>(COS[c]||COS.none).f||topOf(l);
