'use strict';
const initialRecords = [
 {
  "date": "2026-12-23",
  "child": "조이",
  "author": "엄마",
  "text": "공원에서 돗자리 깔고 간식 먹었다. 딸기는 자기 손으로만 먹겠다고 해서 옷이 온통 빨갛게 됐다. 돌아오는 길에는 유모차에서 곧장 잠들었다.",
  "photos": [
   "park",
   "stroller",
   "flower"
  ],
  "badges": [
   "food"
  ]
 },
 {
  "date": "2026-12-23",
  "child": "또이",
  "author": "아빠",
  "text": "태동이 어제보다 세졌다. 책 읽어 주는 목소리를 듣는 것 같다.",
  "photos": [],
  "badges": [
   "prenatal"
  ]
 },
 {
  "date": "2026-12-22",
  "child": "조이",
  "author": "아빠",
  "text": "블록을 네 칸이나 쌓았다. 무너지니까 박수를 쳤다.",
  "photos": [
   "blocks"
  ],
  "badges": [
   "first"
  ]
 },
 {
  "date": "2026-12-21",
  "child": "조이",
  "author": "엄마",
  "text": "첫눈. 장갑을 자꾸 벗어서 손이 빨개졌는데도 안 들어가겠다고 버텼다.",
  "photos": [
   "snow"
  ],
  "badges": []
 },
 {
  "date": "2026-12-20",
  "child": "조이",
  "author": "엄마",
  "text": "",
  "photos": [
   "bath"
  ],
  "badges": []
 },
 {
  "date": "2026-12-18",
  "child": "또이",
  "author": "엄마",
  "text": "병원 다녀온 날. 잘 크고 있다고 한다.",
  "photos": [],
  "badges": [
   "prenatal",
   "hosp"
  ]
 },
 {
  "date": "2026-12-17",
  "child": "조이",
  "author": "아빠",
  "text": "그림책을 끝까지 앉아서 들었다. 같은 책을 세 번.",
  "photos": [
   "book"
  ],
  "badges": [
   "sleep"
  ]
 },
 {
  "date": "2026-12-15",
  "child": "조이",
  "author": "엄마",
  "text": "호박죽 한 그릇을 다 비웠다.",
  "photos": [
   "food"
  ],
  "badges": [
   "food"
  ]
 },
 {
  "date": "2026-12-13",
  "child": "조이",
  "author": "아빠",
  "text": "",
  "photos": [
   "prints"
  ],
  "badges": []
 },
 {
  "date": "2026-12-10",
  "child": "조이",
  "author": "엄마",
  "text": "비 와서 하루 종일 창밖만 봤다. 곰 인형도 나란히 앉혀 두고.",
  "photos": [
   "rain"
  ],
  "badges": []
 },
 {
  "date": "2026-12-06",
  "child": "또이",
  "author": "아빠",
  "text": "양말이 손가락보다 조금 크다.",
  "photos": [
   "socks"
  ],
  "badges": []
 },
 {
  "date": "2026-12-02",
  "child": "조이",
  "author": "엄마",
  "text": "잠투정이 길었던 밤. 안고 거실을 열 바퀴쯤 돌았다.",
  "photos": [],
  "badges": [
   "sleep"
  ]
 },
 {
  "date": "2026-11-29",
  "child": "조이",
  "author": "아빠",
  "text": "바다를 처음 봤다. 파도가 오면 뒤로 물러났다가 다시 쫓아갔다.",
  "photos": [
   "sea"
  ],
  "badges": [
   "first"
  ]
 },
 {
  "date": "2026-11-24",
  "child": "조이",
  "author": "엄마",
  "text": "케이크 초를 불 줄 알게 됐다.",
  "photos": [
   "cake"
  ],
  "badges": []
 },
 {
  "date": "2026-11-20",
  "child": "또이",
  "author": "엄마",
  "text": "모빌을 달았다.",
  "photos": [
   "mobile"
  ],
  "badges": []
 },
 {
  "date": "2026-11-15",
  "child": "조이",
  "author": "엄마",
  "text": "꽃집 앞에서 한참 서 있었다.",
  "photos": [
   "flower"
  ],
  "badges": []
 },
 {
  "date": "2026-11-09",
  "child": "조이",
  "author": "아빠",
  "text": "낙엽 밟는 소리가 좋은지 같은 길을 계속 왔다 갔다 했다.",
  "photos": [
   "stroller"
  ],
  "badges": []
 }
];
const paths={heart:'M12 20.5C8.8 18 2.3 13.7 3 8.5 3.5 3.4 9 3.1 12.2 7.2 15.3 2.8 21 4.1 21.1 8.9 21.5 13.5 15.8 18.4 12 20.5Z',speech:'M5 4.8Q12 3.1 19 5.2C23 8 21.3 15.8 18 17Q13 18.2 8.5 16.9L4 20l.6-5C1.5 12.1 2 7 5 4.8Z',plus:'M12 5v14M5 12h14',feed:'M5 3h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4 18h16M4 21.5h10',more:'M5 12h.01M12 12h.01M19 12h.01',home:'m4 10 8-6 8 6v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM9 20v-6h6v6',back:'m15 18-6-6 6-6',arrow:'m9 18 6-6-6-6',cards:'M3 4h7v7H3ZM14 4h7v7h-7ZM3 15h7v6H3ZM14 15h7v6h-7Z',calendar:'M6.5 5h11a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM8 3v4M16 3v4M4 10h16M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01',search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Zm-1 5.5 4 4',settings:'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm4 3 1 .6a1.7 1.7 0 1 1-2.4 2.4l-.6-1a7.5 7.5 0 0 1-2.6 1.1v1.2a1.7 1.7 0 1 1-3.4 0v-1.2a7.5 7.5 0 0 1-2.6-1.1l-.6 1A1.7 1.7 0 1 1 5.4 15l1-.6a7.5 7.5 0 0 1 0-6.8l-1-.6a1.7 1.7 0 1 1 2.4-2.4l.6 1a7.5 7.5 0 0 1 2.6-1.1V3.3a1.7 1.7 0 1 1 3.4 0v1.2a7.5 7.5 0 0 1 2.6 1.1l.6-1A1.7 1.7 0 1 1 20 7l-1 .6a7.5 7.5 0 0 1 0 6.8Z',palette:'M12 3C6 2.6 2.7 7 3.1 12.3 3.5 18 8 21.6 12.3 21c3-.4-.8-4.2 1.8-5.1 2.3-.8 6.5 1 7-3.4C21.7 7.5 17 3.1 12 3ZM7 10h.1M10 6.8h.1M15 7.5h.1M17.7 11h.1',star:'m12 2 3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',photo:'M4 4h16v16H4ZM4 16l5-5 4 4 3-3 4 4M9 8h.01',stack:'M7 3h14v14M3 7h14v14H3Z'};
const icon=(name,fill=false)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="${fill?'currentColor':'none'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||paths.cards}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photoNames=['park','stroller','flower','blocks','snow','bath','book','food','prints','rain','socks','sea','cake','mobile'];
const photoLabels=['공원에서 보낸 오후','유모차 산책','함께 본 꽃','쌓아 올린 블록','첫눈 온 날','목욕 시간','좋아하는 그림책','오늘의 간식','작은 발자국','비 오는 창가','또이의 양말','처음 만난 바다','생일 케이크','기다리는 모빌'];
const photo=(key)=>`photos/${key}.jpg`;
const alt=key=>photoLabels[photoNames.indexOf(key)]||'오늘의 사진';
const records=initialRecords.map((r,i)=>({...r,id:i,likes:i===0?1:0,comments:i===0?[{author:'아빠',text:'다음에는 나도 같이 가자.'},{author:'엄마',text:'조이가 정말 좋아했어.'},{author:'아빠',text:'사진도 잘 나왔다.'}]:[],doodle:i===1}));
let seq=records.length;
for(let m=11;m>=8;m--)for(let n=0;n<12;n++){
 const source=initialRecords[(n+m)%initialRecords.length]; const key=photoNames[(seq*5+2)%14];
 records.push({...source,id:seq++,date:`2026-${String(m).padStart(2,'0')}-${String(27-n*2).padStart(2,'0')}`,photos:n%5===1?[]:n%6===0?[key,photoNames[(photoNames.indexOf(key)+3)%14]]:[key],likes:n%3,comments:[],doodle:n%11===1});
}
records.sort((a,b)=>b.date.localeCompare(a.date)||a.id-b.id);
// 같은 줄에서 반복 사진이 붙지 않도록 순서를 정돈한다.
let previousPhoto='';for(const r of records){if(r.photos.length){if(r.photos[0]===previousPhoto)r.photos[0]=photoNames[(photoNames.indexOf(previousPhoto)+1)%14];previousPhoto=r.photos[0];}else previousPhoto='';}
const memoryRecord={id:seq++,date:'2025-12-23',child:'조이',author:'엄마',text:'뒤집기 성공한 날. 몇 번이나 다시 해 보더니 활짝 웃었다.',photos:['prints'],badges:['first'],likes:1,comments:[]};records.push(memoryRecord);
const labels={a:['오늘 표지','오늘 한 장에서 시작하는 기록'],b:['바로 피드','열자마자 만나는 오늘의 순간'],c:['두 아이','각자의 하루를 나란히 모으기']};
const params=new URLSearchParams(location.search); const design=['a','b','c'].includes(params.get('d'))?params.get('d'):null;
let selected=design||'a',look=params.get('look')==='drawing'?'drawing':'modern',theme=params.get('theme')==='dark'?'dark':'light';
const validScreens=['home','feed','find','calendar','write','post','search'];const starting=validScreens.includes(params.get('s'))?params.get('s'):'home';
const states={};const root=document.getElementById('designs');
if(design)document.body.classList.add('single');
for(const id of ['a','b','c']){states[id]={id,screen:starting,child:id==='b'?'조이':'함께',author:'모두',month:12,query:'',post:records[0].id,returnScreen:'find',returnScroll:0,liked:new Set(),expanded:new Set(),allComments:new Set(),draft:'',writeChild:'조이',attachments:[],draw:false,day:'2026-12-23',sheet:null};root.insertAdjacentHTML('beforeend',`<section class="direction ${id===selected?'chosen':''}" data-direction="${id}"><div class="phone ${id}" id="phone-${id}" aria-label="${labels[id][0]}"></div><footer class="caption"><strong>${id.toUpperCase()} · ${labels[id][0]}</strong><p>${labels[id][1]}</p></footer></section>`);}
function btn(action,label,name,cls='',extra=''){return `<button class="${cls}" data-action="${action}" aria-label="${label}" ${extra}>${icon(name)}</button>`;}
function avatar(child,author=''){return `<span class="avatar ${child==='또이'?'toi':''}"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 14h.01M23 14h.01M11 21q5 5 10 0M12 5q4-5 8 0"/></svg>${author?`<i class="author-dot ${author==='아빠'?'dad':''}"></i>`:''}</span>`;}
function doodle(){return '<svg class="doodle" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.6" aria-label="아빠가 그린 웃는 얼굴" role="img"><path d="M95 59c0 23-13 39-35 38S24 81 25 59s12-36 34-36 36 14 36 36ZM46 53h.1M73 53h.1M45 72q15 17 30-1"/></svg>';}
function authors(s){return `<div class="authors" aria-label="쓴 사람">${['모두','엄마','아빠'].map(a=>`<button data-action="author" data-value="${a}" class="${s.author===a?'selected ':''}${a==='엄마'?'mom':a==='아빠'?'dad':''}" aria-pressed="${s.author===a}">${a}</button>`).join('')}</div>`;}
function kidFilter(s){return `<div class="filter-row"><div class="kid-filter" aria-label="아이">${['함께','조이','또이'].map(k=>`<button data-action="child" data-value="${k}" class="${s.child===k?'selected':''}" aria-pressed="${s.child===k}">${k}</button>`).join('')}</div>${authors(s)}</div>`;}
function filtered(s){return records.filter(r=>r.date.startsWith('2026-')&&(s.child==='함께'||r.child===s.child)&&(s.author==='모두'||r.author===s.author)&&(!s.query||r.text.includes(s.query)));}
function card(r,s){const liked=s.liked.has(r.id),count=r.likes+(liked?1:0),expanded=s.expanded.has(r.id),isText=!r.photos.length;return `<article class="record ${r.child==='또이'?'toi':''}" data-record="${r.id}"><header class="record-head">${avatar(r.child,r.author)}<div class="who"><span class="childname">${r.child}</span><span class="author ${r.author==='엄마'?'mom':'dad'}">${r.author}</span><span class="time">${s.id==='b'?'· '+(r.date==='2026-12-23'?'오늘':r.date.slice(5).replace('-','월 ')+'일')+' ':''}오전 ${r.author==='엄마'?'10:20':'11:21'}</span>${r.id<2?'<i class="news" aria-label="새 글"></i>':''}</div>${r.author==='엄마'?btn('more','내 기록 더 보기','more','more',`data-record="${r.id}"`):''}</header>${r.photos.length?`<div class="photos" data-record="${r.id}" aria-label="기록 사진">${r.photos.map((p,i)=>`<img src="${photo(p)}" alt="${alt(p)} ${i+1}번째" ${r.id>3?'loading="lazy"':''} draggable="false">`).join('')}</div>${r.photos.length>1?`<div class="dots" aria-hidden="true">${r.photos.map((_,i)=>`<i class="${i===0?'on':''}"></i>`).join('')}</div>`:''}`:`<div class="text-only">${r.doodle?doodle():''}<p class="prose ${expanded?'':'clamped'}">${esc(r.text)}</p></div>`}<div class="actions"><button data-action="like" data-record="${r.id}" class="${liked?'liked':''}" aria-pressed="${liked}" aria-label="하트 ${count}개, 누르기">${icon('heart',liked)}${count||''}</button><button data-action="comments" data-record="${r.id}" aria-label="댓글 ${r.comments.length}개, 보기">${icon('speech')}${r.comments.length||''}</button><span class="badge">${(r.badges||[]).map(x=>({food:'수유·이유식',prenatal:'산전검진',first:'처음',sleep:'잠',hosp:'병원'}[x]||'성장')).join(' · ')}</span></div>${!isText&&r.text?`<p class="prose ${expanded?'':'clamped'}">${esc(r.text)}</p>`:''}${r.text.length>65?`<button class="expand" data-action="expand" data-record="${r.id}">${expanded?'접기':'더 보기'}</button>`:''}${(s.allComments.has(r.id)?r.comments:r.comments.slice(-1)).map(c=>`<p class="comment"><strong class="${c.author==='엄마'?'mom':'dad'}">${c.author}</strong> ${esc(c.text)}</p>`).join('')}${r.comments.length>2&&!s.allComments.has(r.id)?`<button class="expand" data-action="comments" data-record="${r.id}">댓글 ${r.comments.length}개 모두 보기</button>`:''}</article>`;}
function feed(s){let list=filtered({...s,child:'함께',query:''}),last='',html='';if(s.id==='b')html+=`<div class="bar top-feed"><h2>육아 기록</h2>${btn('settings','설정','settings')}${authors(s)}</div><div class="children">${['조이','또이'].map(k=>`<button class="child-link" data-action="profile" data-value="${k}"><span class="today-ring ${k==='또이'?'dad-ring':''}">${avatar(k)}</span><span class="meta"><strong>${k}</strong><small>${k==='조이'?'D+620':'D-75'}</small></span></button>`).join('')}</div>`;else if(s.id==='c')html+=`<div class="feed-title">${authors(s)}</div>`;else html+='<div class="bar"><h2>피드</h2></div>';
 if(!list.length)return html+(s.id==="a"?`<div class="datehead"><span>12월 23일 수요일</span>${authors(s)}</div>`:"")+`<p class="empty">${s.author==='모두'?'아직 기록이 없어요':s.author+'가 쓴 글이 아직 없어요'}</p>`;
 list.slice(0,18).forEach((r,i)=>{if(r.date!==last&&s.id!=='b'){html+=`<div class="datehead"><span>${dateLabel(r.date)}</span>${s.id==='a'?authors(s):''}</div>`;last=r.date;}html+=card(r,s);if(r.date==='2026-12-23'&&list[i+1]?.date!=='2026-12-23')html+=`<button class="memory" data-action="memory">${icon('feed')}<span>1년 전 오늘 · 뒤집기 성공한 날</span>${icon('arrow')}</button>`;});return html;}
function dateLabel(date){const d=new Date(date+'T12:00:00');return `${d.getMonth()+1}월 ${d.getDate()}일 ${['일','월','화','수','목','금','토'][d.getDay()]}요일`;}
function home(s){if(s.id==='b')return feed(s);if(s.id==='a')return `<section class="cover"><img src="${photo('park')}" alt="${alt('park')}"><div class="cover-top"><span class="date-number">23</span><span>12월 수요일</span>${btn('settings','설정','settings','round')}</div><div class="cover-bottom"><h2>조이 D+620</h2><p>공원에서 돗자리 깔고 간식 먹었다.<br>딸기는 꼭 자기 손으로.</p><div class="second">또이 · 태동이 어제보다 세졌다…</div></div></section><section id="feed-${s.id}">${feed(s)}</section>`;return `<div class="split-date">12월 23일 수요일</div><div class="kid-panels">${['조이','또이'].map((k,i)=>`<section class="kid-panel" data-action="profile" data-value="${k}" tabindex="0" role="button" aria-label="${k} 기록 찾기"><img src="${photo(i?'socks':'park')}" alt="${alt(i?'socks':'park')}"><div class="panel-label"><strong>${k}</strong><p>${i?'75일 전':'620일'}</p></div>${btn('write-child',k+' 오늘 쓰기','plus','round',`data-value="${k}"`)}</section>`).join('')}</div>`;}
function tile(r,s,monthLabel=''){let text=esc(r.text);if(s.query)text=text.split(esc(s.query)).join(`<strong>${esc(s.query)}</strong>`);return `<button class="tile ${r.photos.length?'':`text-tile ${r.child==='또이'?'toi':''}`}" data-action="post" data-record="${r.id}" aria-label="${r.date}, ${r.child}, ${r.author}, ${esc(r.text||'사진 기록')}">${r.photos.length?`<img src="${photo(r.photos[0])}" alt="${alt(r.photos[0])}" loading="lazy">${r.photos.length>1?`<span class="stack">${icon('stack')}</span>`:''}`:`${r.doodle?doodle():`<span class="tile-text">${text}</span>`}<small>${Number(r.date.slice(5,7))}.${Number(r.date.slice(8))} <span class="${r.author==='엄마'?'mom':'dad'}">${r.author}</span></small>`}${monthLabel?`<span class="tile-month">${monthLabel}월</span>`:''}</button>`;}
function findHeader(s){if(s.id==='b'){const k=s.child==='또이'?'또이':'조이',other=k==='조이'?'또이':'조이';const own=records.filter(r=>r.child===k);return `<div class="bar"><h2>찾기</h2>${btn('search','글 검색','search','round')}</div><div class="profile"><button data-action="profile" data-value="${k}" aria-label="${k} 기록">${avatar(k)}</button><div class="profile-info"><h2>${k}</h2><small>기록 ${own.length} · 사진 ${own.reduce((n,r)=>n+r.photos.length,0)}</small></div><button class="other" data-action="profile" data-value="${other}" aria-label="${other}로 전환">${avatar(other)}<br><small>${other}</small></button></div><div class="author-row">${authors(s)}</div><div class="view-tabs">${btn('find','사진 보기','cards',s.screen!=='calendar'?'selected':'')}${btn('calendar','달력 보기','calendar',s.screen==='calendar'?'selected':'')}</div>`;}return `<div class="find-head"><h1>${s.id==='a'?`<span class="visible-month">${s.month}월</span><small>2026</small>`:'찾기'}</h1>${btn('search','글 검색','search','round')}${btn(s.screen==='calendar'?'find':'calendar',s.screen==='calendar'?'사진 보기':'달력 보기',s.screen==='calendar'?'cards':'calendar','round')}</div>${kidFilter(s)}`;}
function monthStrip(s){return `<div class="month-strip">${[12,11,10,9,8].map(m=>`<button data-action="month" data-value="${m}" class="${s.month===m?'selected':''}" aria-label="${m}월로">${m}</button>`).join('')}</div>`;}
function find(s){const list=filtered(s);let html=s.screen==='search'?`<div class="search-line">${btn('find','찾기로','back','round')}<input aria-label="기록 글 검색" placeholder="기억나는 말을 찾아보세요" value="${esc(s.query)}" data-search></div>${kidFilter(s)}`:findHeader(s);if(s.id==='c'&&s.screen!=='search')html+=monthStrip(s);if(!list.length)return html+'<p class="empty">찾은 기록이 없어요</p>';if(s.screen==='search')return html+`<div class="grid">${list.map(r=>tile(r,s)).join('')}</div>`;if(s.id==='b'){let last='';return html+`<div class="grid">${list.map(r=>{const m=Number(r.date.slice(5,7));const label=m!==last?m:'';last=m;return tile(r,s,label);}).join('')}</div>`;}return html+[12,11,10,9,8].map(m=>{let group=list.filter(r=>Number(r.date.slice(5,7))===m);return group.length?`<section class="month-section" data-month="${m}"><h2 class="month-title">${m}월</h2><div class="grid ${s.id==='c'?'month-grid':''}">${group.map(r=>tile(r,s)).join('')}</div></section>`:'';}).join('');}
function calendar(s){const list=filtered({...s,query:''}),month=s.month,first=new Date(2026,month-1,1).getDay(),days=new Date(2026,month,0).getDate();let html=findHeader(s)+`<div class="calendar-head">${btn('prev-month','이전 달','back')}<h2>2026년 ${month}월</h2>${btn('next-month','다음 달','arrow')}</div><div class="week">${['일','월','화','수','목','금','토'].map(x=>`<span>${x}</span>`).join('')}</div><div class="calendar-grid">${'<span></span>'.repeat(first)}`;for(let n=1;n<=days;n++){const date=`2026-${String(month).padStart(2,'0')}-${String(n).padStart(2,'0')}`,day=list.filter(r=>r.date===date),img=day.find(r=>r.photos.length)?.photos[0];html+=`<button class="day ${img?'has-photo':day.length?'has-text'+(day[0].child==='또이'?' toi':''):''} ${s.day===date?'today':''}" data-action="day" data-value="${date}" aria-label="${month}월 ${n}일, 기록 ${day.length}개">${img?`<img src="${photo(img)}" alt="">`:''}<span>${n}</span></button>`;}const day=list.filter(r=>r.date===s.day);return html+`</div><div class="day-list"><h2>${dateLabel(s.day)}</h2>${day.length?day.map(r=>`<button data-action="post" data-record="${r.id}"><strong>${r.child}</strong> <span class="${r.author==='엄마'?'mom':'dad'}">${r.author}</span><p>${esc(r.text||'사진으로 남긴 하루')}</p></button>`).join(''):'<p class="muted">아직 기록이 없어요</p>'}</div>`;}
function write(s){return `<div class="bar write-top">${btn('cancel-write','뒤로','back','round')}<div class="kid-filter">${['조이','또이'].map(k=>`<button data-action="write-kid" data-value="${k}" class="${s.writeChild===k?'selected':''}">${k}</button>`).join('')}</div><button class="publish" data-action="publish">게시</button></div><div class="write-date">12월 23일 수요일</div><div class="attachments"><button class="add-photo" data-action="add-photo">${icon('plus')}<span>사진</span></button>${s.attachments.map(k=>`<img src="${photo(k)}" alt="${alt(k)}">`).join('')}${s.draw?doodle():''}</div><div class="editor"><textarea aria-label="오늘의 기록" placeholder="오늘 ${s.writeChild}는…" data-draft>${esc(s.draft)}</textarea>${s.badge?'<small class="muted">성장</small>':''}</div><div class="tools"><button data-action="add-photo">${icon('photo')}사진</button><button data-action="badge">${icon('star')}배지</button><button data-action="draw">${icon('palette')}그림</button><small role="status">임시 저장됨</small></div>`;}
function nav(s){return `<nav class="nav" aria-label="주 메뉴">${s.id==='c'?btn('home','홈','home',s.screen==='home'?'active':''):''}${btn('feed','피드','feed',s.screen==='feed'||s.id==='b'&&s.screen==='home'?'active':'')}${btn('write','새 기록 쓰기','plus','create')}${btn('find','찾기','cards',['find','calendar','search','post'].includes(s.screen)?'active':'')}</nav>`;}
function render(s,scroll=0){const el=document.getElementById('phone-'+s.id);el.className=`phone ${s.id} ${look} ${theme} ${s.screen==='home'&&s.id==='a'?'covering':''}`;let html='';switch(s.screen){case'home':html=home(s);break;case'feed':html=feed(s);break;case'find':case'search':html=find(s);break;case'calendar':html=calendar(s);break;case'write':html=write(s);break;case'post':{let r=records.find(x=>x.id===s.post)||records[0];html=`<div class="bar">${btn('back-post','찾기로','back','round')}<span class="muted">${dateLabel(r.date)}</span></div>${card(r,s)}`;break;}case'settings':html=`<div class="bar">${btn('home','처음으로','back','round')}<h2>설정</h2></div><div class="settings-page"><h2>우리 가족의 기록</h2><button data-action="change-theme">화면 테마 · ${themeLabel()}</button><button data-action="home">조이 · 또이</button></div>`;}
el.innerHTML=`<div class="status" aria-hidden="true">9:41</div><div class="viewport">${html}</div>${s.screen==='write'?'':nav(s)}${s.id==='a'&&s.screen==='find'?`<div class="rail" aria-label="달 바로 가기">${[12,11,10,9,8].map(m=>`<button data-action="month" data-value="${m}" aria-label="${m}월로">${m}</button>`).join('')}</div>`:''}`;const viewport=el.querySelector('.viewport');viewport.scrollTop=scroll;
viewport.addEventListener('scroll',()=>{el.classList.add('scrolling');clearTimeout(s.scrollTimer);s.scrollTimer=setTimeout(()=>el.classList.remove('scrolling'),1200);if(s.screen==='home'&&s.id==='a')el.classList.toggle('covering',viewport.scrollTop<650);if(['find'].includes(s.screen)&&s.id!=='b'){const sections=[...viewport.querySelectorAll('.month-section')];const active=sections.filter(x=>x.getBoundingClientRect().top<=viewport.getBoundingClientRect().top+260).pop();if(active){s.month=Number(active.dataset.month);const label=el.querySelector('.visible-month');if(label)label.textContent=s.month+'월';el.querySelectorAll('.month-strip button').forEach(b=>b.classList.toggle('selected',Number(b.dataset.value)===s.month));}}},{passive:true});
el.querySelectorAll('.photos').forEach(p=>{p.addEventListener('scroll',()=>{const i=Math.round(p.scrollLeft/p.clientWidth);p.nextElementSibling?.matches('.dots')&&p.nextElementSibling.querySelectorAll('i').forEach((dot,j)=>dot.classList.toggle('on',i===j));},{passive:true});p.addEventListener('dblclick',()=>like(s,Number(p.dataset.record),true));});
const search=el.querySelector('[data-search]');if(search)search.addEventListener('input',e=>{const caret=e.target.selectionStart;s.query=e.target.value;render(s);const next=el.querySelector('[data-search]');next.focus();next.setSelectionRange(caret,caret);});const draft=el.querySelector('[data-draft]');if(draft)draft.addEventListener('input',e=>{s.draft=e.target.value;saveDraft(s);});if(s.sheet)showSheet(s);}
function saveDraft(s){try{localStorage.setItem('육아기록-초안-'+s.id,JSON.stringify({draft:s.draft,writeChild:s.writeChild,attachments:s.attachments,draw:s.draw,badge:s.badge}));}catch{}}
function scrollOf(s){return document.querySelector('#phone-'+s.id+' .viewport').scrollTop;}
function go(s,screen){s.sheet=null;if(screen==='write'){s.beforeWrite=s.screen;}s.screen=screen;if(!['search','post'].includes(screen))s.query='';render(s);}
function like(s,id,onlyOn=false){if(s.liked.has(id)&&!onlyOn)s.liked.delete(id);else s.liked.add(id);const el=document.querySelector(`#phone-${s.id} [data-record="${id}"] .actions button`);const r=records.find(r=>r.id===id);if(el){const n=r.likes+(s.liked.has(id)?1:0);el.classList.toggle('liked',s.liked.has(id));el.setAttribute('aria-pressed',s.liked.has(id));el.setAttribute('aria-label',`하트 ${n}개, 누르기`);el.innerHTML=icon('heart',s.liked.has(id))+(n||'');}}
function showSheet(s){const el=document.getElementById('phone-'+s.id);el.querySelector('.sheet')?.remove();let content='';if(s.sheet==='photos')content=`<div class="grid">${photoNames.map(k=>`<button class="tile" data-action="pick-photo" data-value="${k}" aria-label="${alt(k)} 선택"><img src="${photo(k)}" alt="${alt(k)}"></button>`).join('')}</div>`;else if(s.sheet==='comments')content=`<p class="muted">첫 마음을 남겨 보세요</p><input data-comment-input aria-label="댓글 입력" placeholder="댓글 쓰기"><button data-action="send-comment">남기기</button>`;else content='<button data-action="edit-post">기록 수정</button><button data-action="close-sheet">닫기</button>';el.insertAdjacentHTML('beforeend',`<section class="sheet" role="dialog" aria-label="${s.sheet==='photos'?'사진 선택':s.sheet==='comments'?'댓글':'기록 메뉴'}"><div class="bar"><h2>${s.sheet==='photos'?'사진 고르기':s.sheet==='comments'?'댓글':'내 기록'}</h2>${btn('close-sheet','닫기','back')}</div>${content}</section>`);}
function jumpMonth(s,m){s.month=m;const el=document.getElementById('phone-'+s.id),v=el.querySelector('.viewport'),section=el.querySelector(`[data-month="${m}"]`);if(section)v.scrollTo({top:section.offsetTop-v.offsetTop-(s.id==='c'?44:0),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
root.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const host=b.closest('.phone'),s=states[host.id.slice(-1)],action=b.dataset.action,value=b.dataset.value,id=Number(b.dataset.record),scroll=scrollOf(s);switch(action){case'home':case'find':case'calendar':case'search':case'settings':go(s,action);break;case'feed':if(s.id==='a'){s.screen='home';render(s);const v=host.querySelector('.viewport');v.scrollTop=host.querySelector('.cover').offsetHeight;}else go(s,'feed');break;case'write':go(s,'write');break;case'write-child':s.writeChild=value;go(s,'write');break;case'cancel-write':go(s,s.beforeWrite||'home');break;case'profile':s.child=value;go(s,'find');break;case'child':s.child=value;render(s);break;case'author':s.author=value;render(s,s.screen==='home'&&s.id==='a'?host.querySelector('.cover').offsetHeight:0);break;case'post':s.returnScreen=s.screen;s.returnScroll=scroll;s.post=id;go(s,'post');break;case'back-post':s.screen=s.returnScreen;render(s,s.returnScroll);break;case'like':like(s,id);break;case'expand':s.expanded.has(id)?s.expanded.delete(id):s.expanded.add(id);updateCard(s,id);break;case'comments':{const r=records.find(r=>r.id===id);if(r.comments.length){s.allComments.add(id);updateCard(s,id);}else{s.sheet='comments';s.editId=id;showSheet(s);}break;}case'send-comment':{const input=host.querySelector('[data-comment-input]');if(input.value.trim()){records.find(r=>r.id===s.editId).comments.push({author:'엄마',text:input.value.trim()});s.sheet=null;render(s,scroll);}break;}case'more':s.sheet='more';s.editId=id;showSheet(s);break;case'close-sheet':s.sheet=null;host.querySelector('.sheet')?.remove();break;case'edit-post':{const r=records.find(r=>r.id===s.editId);s.draft=r.text;s.writeChild=r.child;s.attachments=[...r.photos];s.draw=!!r.doodle;s.editing=r.id;go(s,'write');break;}case'memory':s.post=memoryRecord.id;s.returnScreen=s.screen;s.returnScroll=scroll;go(s,'post');break;case'month':jumpMonth(s,Number(value));break;case'prev-month':case'next-month':s.month=Math.min(12,Math.max(8,s.month+(action==='prev-month'?-1:1)));s.day=`2026-${String(s.month).padStart(2,'0')}-01`;render(s);break;case'day':s.day=value;render(s,scroll);break;case'write-kid':s.writeChild=value;saveDraft(s);render(s,scroll);break;case'add-photo':s.sheet='photos';showSheet(s);break;case'pick-photo':s.attachments.push(value);s.sheet=null;saveDraft(s);render(s,scroll);break;case'draw':s.draw=true;saveDraft(s);render(s,scroll);break;case'badge':s.badge=!s.badge;saveDraft(s);render(s,scroll);break;case'publish':if(!s.draft.trim()&&!s.attachments.length&&!s.draw){host.querySelector('textarea').focus();break;}if(s.editing!==undefined){const r=records.find(r=>r.id===s.editing);Object.assign(r,{text:s.draft,photos:[...s.attachments],child:s.writeChild,doodle:s.draw});s.editing=undefined;}else records.unshift({id:seq++,date:'2026-12-23',child:s.writeChild,author:'엄마',text:s.draft,photos:[...s.attachments],doodle:s.draw,badges:s.badge?['growth']:[],likes:0,comments:[]});s.draft='';s.attachments=[];s.draw=false;s.child='함께';s.author='모두';saveDraft(s);go(s,'feed');break;case'change-theme':cycleTheme();break;}});
root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.kid-panel')){e.preventDefault();e.target.click();}});
function updateCard(s,id){const el=document.querySelector(`#phone-${s.id} article[data-record="${id}"]`);if(!el)return;const position=el.querySelector('.photos')?.scrollLeft||0;el.outerHTML=card(records.find(r=>r.id===id),s);const next=document.querySelector(`#phone-${s.id} article[data-record="${id}"] .photos`);if(next){next.scrollLeft=position;next.addEventListener('dblclick',()=>like(s,id,true));next.addEventListener('scroll',()=>{const index=Math.round(next.scrollLeft/next.clientWidth);next.nextElementSibling?.querySelectorAll('i').forEach((dot,i)=>dot.classList.toggle('on',i===index));},{passive:true});}}
const railPointer=e=>{if(e.buttons!==1)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.rail button');if(target)jumpMonth(states[target.closest('.phone').id.slice(-1)],Number(target.dataset.value));};root.addEventListener('pointermove',railPointer);
function themeLabel(){return `${look==='modern'?'모던':'그림'} ${theme==='light'?'낮':'밤'}`;}
function applyTheme(){document.getElementById('theme').value=look+'-'+theme;document.getElementById('cycle-theme').textContent=themeLabel();for(const s of Object.values(states))render(s,scrollOf(s)||0);}
function cycleTheme(){const choices=['modern-light','modern-dark','drawing-light','drawing-dark'];[look,theme]=choices[(choices.indexOf(look+'-'+theme)+1)%4].split('-');applyTheme();}
document.getElementById('theme').addEventListener('change',e=>{[look,theme]=e.target.value.split('-');applyTheme();});document.getElementById('cycle-theme').addEventListener('click',cycleTheme);document.getElementById('screen').value=starting;document.getElementById('screen').addEventListener('change',e=>{for(const s of Object.values(states))go(s,e.target.value);});document.querySelectorAll('[data-design]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.design;document.querySelectorAll('.direction').forEach(el=>el.classList.toggle('chosen',el.dataset.direction===selected));document.querySelectorAll('[data-design]').forEach(el=>{el.classList.toggle('selected',el.dataset.design===selected);el.setAttribute('aria-pressed',el.dataset.design===selected);});}));
for(const s of Object.values(states)){try{const saved=JSON.parse(localStorage.getItem('육아기록-초안-'+s.id)||'null');if(saved)Object.assign(s,saved);}catch{}render(s);}
document.querySelector(`[data-design="${selected}"]`).classList.add('selected');document.getElementById('theme').value=look+'-'+theme;document.getElementById('cycle-theme').textContent=themeLabel();



