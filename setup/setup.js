'use strict';
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const who=(new URLSearchParams(location.search).get('for')||'').toLowerCase();
const school=Object.prototype.hasOwnProperty.call(SCHOOLS,who)?SCHOOLS[who]:null;
const KEY='md_setup_'+(school?who:'new'),app=$('#app');
const PRICE={plan:69,exams:15,staff:39,family:29,mur:25,games:19,whats:20,online:15};
/* The public pages quote AI per madrasa, so fixed AI prices show only where one has been given. */
const QUOTED=school?[]:['staff','family','mur'],SYM=school?school.cur:'£';
const STEPS=['school','look','people','progs','daily','games','questions','ai','office','send'];

function fresh(){
 const on=ids=>Object.fromEntries(ids.map(i=>[i,true]));
 return {v:1,lang:'en',stage:'gate',step:0,name:school?school.name:'',town:school?school.place[0]:'',motto:'',logo:school?school.logo:'',
  theme:'emerald',main:school?school.main:'#0e6b52',accent:school?school.accent:'#c9a24a',head:'Outfit',body:'Inter',ur:'nastaliq',shape:'rounded',menu:'side',paper:'light',
  people:on(PEOPLE.map(p=>p[0])),progs:on(school?school.progs:['deeniyat','naazera','tajweed','hifz']),hifz:on(HIFZ.map(h=>h[0])),
  daily:on(DAILY.concat(PARENTSEE).map(d=>d[0])),
  packs:Object.assign({exams:false,staff:false,family:false,mur:false,games:false,whats:false,online:false},school?school.packs:{}),
  games:on(GAMES.map(g=>g[0])),mins:30,from:'06:00',to:'20:00',lesson:true,sets:{general:true},own:[],
  ai:on([...AI.staff,...AI.pupil,...AI.parent].map(a=>a[0])),certs:on(CERTS.map(c=>c[0])),cur:school?school.cur:'£',notes:''};
}
let S=fresh();
try{const kept=JSON.parse(localStorage.getItem(KEY));if(kept&&kept.v===1)S=Object.assign(S,kept)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const ur=()=>S.lang==='ur';
const t=k=>W[k][ur()?1:0];
const L=p=>p[ur()?1:0];
const money=n=>'<bdi dir="ltr">'+SYM+n+'</bdi>';
const month=()=>PRICE.plan+Object.keys(PRICE).filter(k=>k!=='plan'&&S.packs[k]&&!QUOTED.includes(k)).reduce((a,k)=>a+PRICE[k],0);

/* ---------- controls ---------- */
const sw=(group,id,label,sub)=>{const on=group?S[group][id]:S[id];return `<label class="row"><span><b>${esc(label)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span><input type="checkbox" data-sw="${group}|${id}" ${on?'checked':''}><i></i></label>`};
const choice=(key,list,cls='')=>`<div class="chips ${cls}">${list.map(([v,label,style])=>`<button type="button" data-set="${key}" data-val="${esc(v)}" aria-pressed="${String(S[key])===String(v)}" ${style?`style="${style}"`:''}>${esc(label)}</button>`).join('')}</div>`;
const field=(key,label,extra='')=>`<label class="field"><span>${esc(label)}</span><input data-in="${key}" value="${esc(S[key])}" maxlength="80" dir="auto" ${extra}></label>`;
const block=(title,body,cls='')=>`<section class="card ${cls}">${title?`<h3>${esc(title)}</h3>`:''}${body}</section>`;
const pack=(id,title,text,body,extra='')=>`<section class="card pack ${S.packs[id]?'on':''}"><header><div><small class="tag">${t('optional')}</small><h3>${esc(title)}</h3>${text?`<p>${esc(text)}</p>`:''}</div><div class="cost">${QUOTED.includes(id)?`<small>${t('quoted')}</small>`:`<b>${money(PRICE[id])}${id==='whats'?'+':''}</b><small>${t('perMonth')}</small>`}${extra?`<small>${extra}</small>`:''}<button type="button" data-pack="${id}" aria-pressed="${S.packs[id]}">${S.packs[id]?'✓ '+t('added'):t('addExtra')}</button></div></header>${body||''}</section>`;

/* ---------- the customising steps ---------- */
const PANEL={
 school:()=>block('',field('name',t('name'))+field('town',t('town'))+field('motto',t('motto'))+
  `<div class="field"><span>${t('logo')}</span><div class="logo-row">${S.logo?`<img src="${esc(S.logo)}" alt="">`:''}<label class="btn ghost">${t('logoPick')}<input type="file" accept="image/*" data-logo></label>${S.logo?`<button type="button" class="link" data-act="nologo">${t('remove')}</button>`:''}</div><small>${t('logoNote')}</small></div>`),
 look:()=>block(t('theme'),`<div class="swatches">${THEMES.map(([id,n,a,b])=>`<button type="button" data-theme="${id}" aria-pressed="${S.theme===id}"><i style="background:linear-gradient(135deg,${a} 62%,${b} 62%)"></i>${esc(L(n))}</button>`).join('')}</div>
   <div class="colours"><label><input type="color" data-colour="main" value="${S.main}"><span>${t('main')}</span></label><label><input type="color" data-colour="accent" value="${S.accent}"><span>${t('accent')}</span></label></div>`)+
  block(t('paper'),choice('paper',['light','cream','dark'].map(v=>[v,t(v)])))+
  block(t('headFont'),choice('head',HEADS.map(([v,n])=>[v,n,`font-family:${v}`]),'fonts'))+
  block(t('bodyFont'),choice('body',BODIES.map(([v,n])=>[v,n,`font-family:${v}`]),'fonts'))+
  block(t('urFont'),choice('ur',URFONTS.map(([v,n])=>[v,L(n),`font-family:${v}`]),'fonts'))+
  block(t('shape'),choice('shape',['rounded','soft','square'].map(v=>[v,t(v)])))+
  block(t('menu'),choice('menu',['side','top'].map(v=>[v,t(v)]))),
 people:()=>block('',PEOPLE.map(([id,n,d])=>sw('people',id,L(n),L(d))).join('')),
 progs:()=>block('',PROGS.map(([id,n])=>sw('progs',id,L(n))).join(''),'two')+(S.progs.hifz?block(t('p_hifz'),HIFZ.map(([id,n])=>sw('hifz',id,L(n))).join('')):''),
 daily:()=>block('',DAILY.map(([id,n])=>sw('daily',id,L(n))).join(''))+block('',PARENTSEE.map(([id,n])=>sw('daily',id,L(n))).join(''))+
  pack('whats',t('whats'),'','',`${t('plusFees')} · ${money(49)} ${t('setupFee')}`),
 games:()=>pack('games',t('packGames'),S.packs.games?'':t('gamesOff'),
  `<div class="bulk"><button type="button" class="link" data-act="allgames">${t('all')}</button><button type="button" class="link" data-act="nogames">${t('none')}</button></div>
  <div class="tiles">${GAMES.map(([id,n,d,a,b,i])=>`<button type="button" class="tile" data-game="${id}" aria-pressed="${!!S.games[id]}" style="--a:${a};--b:${b}"><span class="ico">${i}</span><b dir="ltr">${n}</b><small>${esc(L(d))}</small><em>✓</em></button>`).join('')}</div>`)+
  block('',`<div class="field"><span>${t('minutes')}</span>${choice('mins',[[15,'15'],[30,'30'],[45,'45'],[60,'60'],[0,t('noLimit')]])}</div>
   <div class="pair"><label class="field"><span>${t('from')}</span><input type="time" data-in="from" value="${esc(S.from)}"></label><label class="field"><span>${t('to')}</span><input type="time" data-in="to" value="${esc(S.to)}"></label></div>${sw('','lesson',t('lesson'))}`),
 questions:()=>block(t('ready'),SETS.map(([id,n,q])=>sw('sets',id,L(n),q.length+' '+t('count')+' · '+L(q[0][0]))).join(''))+
  block(t('own'),`<p class="note">${t('ownNote')}</p><ol class="own">${S.own.map((q,i)=>`<li><div><b dir="auto">${esc(q[0])}</b><small dir="auto">✓ ${esc(q[1])} · ✗ ${q.slice(2).map(esc).join(' · ')}</small></div><button type="button" class="link" data-del="${i}">${t('remove')}</button></li>`).join('')}</ol>
   <form class="qform" novalidate><label class="field"><span>${t('question')}</span><input name="q" maxlength="140" dir="auto"></label><label class="field"><span>${t('right')}</span><input name="a" maxlength="60" dir="auto"></label><div class="pair"><label class="field"><span>${t('wrong')} 1</span><input name="b" maxlength="60" dir="auto"></label><label class="field"><span>${t('wrong')} 2</span><input name="c" maxlength="60" dir="auto"></label></div><p class="err" role="status"></p><button class="btn ghost">＋ ${t('addQ')}</button></form>`)+
  `<button type="button" class="btn wide" data-act="quiz">▶ ${t('tryQ')} (${questions().length})</button>`,
 ai:()=>pack('staff',t('aiStaff'),t('packStaff'),AI.staff.map(([id,n,d])=>sw('ai',id,L(n),L(d))).join(''))+
  pack('family',t('aiPupil')+' · '+t('aiParent'),t('familyNote'),`<h4>${t('aiPupil')}</h4>${AI.pupil.map(([id,n,d])=>sw('ai',id,L(n),L(d))).join('')}<h4>${t('aiParent')}</h4>${AI.parent.map(([id,n,d])=>sw('ai',id,L(n),L(d))).join('')}`)+
  pack('mur',t('packMurajaah'),t('murNote')),
 office:()=>block(t('feeOpts'),`<div class="field"><span>${t('feeCur')}</span>${choice('cur',CURS.map(([v,n])=>[v,L(n)]))}</div>`)+
  pack('online',t('online'),'','',`${t('plusFees')} · ${money(99)} ${t('setupFee')}`)+
  pack('exams',t('packExams'),'',CERTS.map(([id,n])=>sw('certs',id,L(n))).join('')),
 send:()=>block(t('summary'),summaryHTML())+block(t('price'),priceHTML())+
  `<button type="button" class="btn wide big" data-act="see">${t('see')} →</button>`+
  block('',`<label class="field"><span>${t('notes')}</span><textarea data-in="notes" maxlength="400" rows="3" dir="auto">${esc(S.notes)}</textarea></label>
   <form class="sendform" novalidate><label class="field"><span>${t('yourName')}</span><input name="name" autocomplete="name" maxlength="100"></label><label class="field"><span>${t('email')}</span><input name="email" type="email" autocomplete="email" maxlength="200" dir="ltr"></label><label class="field"><span>${t('phone')}</span><input name="phone" type="tel" autocomplete="tel" maxlength="40" dir="ltr"></label>
   <div class="field"><span>${t('size')}</span><div class="chips">${SIZES.map(v=>`<label class="radio"><input type="radio" name="size" value="${v}"><span dir="ltr">${v.replace('Under 30','1–29').replace('Over 150','150+')}</span></label>`).join('')}</div></div>
   <label class="trap" aria-hidden="true">Leave this empty<input name="leave_empty" tabindex="-1" autocomplete="off"></label>
   <label class="consent"><input type="checkbox" name="privacy"><span>${t('consent')} <a href="/privacy.html" target="_blank" rel="noopener">${t('privacy')}</a></span></label>
   <p class="err" role="status"></p><button class="btn wide big">${t('send')}</button><button type="button" class="btn ghost wide" data-act="copy">${t('copy')}</button></form>`)+
  `<button type="button" class="link center" data-act="reset">${t('reset')}</button>`
};

const names=(list,group)=>list.filter(x=>S[group][x[0]]).map(x=>L(x[1]));
function summaryHTML(){
 const line=(k,v)=>`<div><dt>${esc(k)}</dt><dd>${v.length?esc(v.join('، ')).replace(/،/g,ur()?'،':','):'—'}</dd></div>`;
 return `<dl class="summary">${line(t('s_people'),names(PEOPLE,'people'))}${line(t('s_progs'),names(PROGS,'progs'))}${line(t('s_games'),S.packs.games?GAMES.filter(g=>S.games[g[0]]).map(g=>g[1]):[])}${line(t('s_questions'),names(SETS,'sets').concat(S.own.length?[t('own')+': '+S.own.length]:[]))}</dl>`;
}
const PACKNAME={exams:'packExams',staff:'packStaff',family:'packFamily',mur:'packMurajaah',games:'packGames',whats:'whats',online:'online'};
const setup=()=>(S.packs.whats?49:0)+(S.packs.online?99:0);
function priceHTML(){
 return `<table class="price"><tr><td>${t('plan')}</td><td>${money(PRICE.plan)}</td></tr>${Object.keys(PACKNAME).filter(k=>S.packs[k]).map(k=>`<tr><td>${t(PACKNAME[k])}</td><td>${QUOTED.includes(k)?t('quoted'):money(PRICE[k])+(k==='whats'?'+':'')}</td></tr>`).join('')}<tr class="tot"><td>${t('total')}</td><td>${money(month())}${S.packs.whats?'+':''} <small>${t('perMonth')}</small></td></tr>${setup()?`<tr><td>${t('oneOff')} <small>${t('plusFees')}</small></td><td>${money(setup())}</td></tr>`:''}</table><p class="note">${t('priceNote')}</p>`;
}

/* ---------- the portal they are designing ---------- */
let view={role:'head',page:'home'};
const roles=()=>{const r=PEOPLE.filter(p=>S.people[p[0]]);return r.length?r:[PEOPLE[0]]};
function pagesFor(role){
 const fam=role==='parent'||role==='pupil',p=['home'];
 if(S.progs.hifz&&['head','mhead','teacher','parent','pupil'].includes(role)&&(role!=='parent'||S.hifz.family))p.push('hifz');
 if(S.packs.games&&(fam||role==='head'||role==='mhead'))p.push('games');
 if((S.packs.staff&&['head','mhead','teacher'].includes(role))||(S.packs.family&&fam))p.push('ai');
 if(S.packs.mur&&(fam||role==='teacher'))p.push('reader');
 if(['head','accounts','office'].includes(role)||(role==='parent'&&S.daily.see_fee))p.push('fees');
 if(S.packs.exams&&role!=='accounts'&&role!=='warden'&&(role!=='parent'||S.daily.see_res))p.push('exams');
 return p;
}
const stat=(n,label)=>`<div class="pstat"><b>${n}</b><span>${esc(label)}</span></div>`;
const card=(title,body)=>`<div class="pcard">${title?`<h5>${esc(title)}</h5>`:''}${body}</div>`;
const li=(a,b,cls='')=>`<div class="pli"><span>${a}</span><em class="${cls}">${b}</em></div>`;
const KIDS=[['Yusuf','یوسف'],['Maryam','مریم'],['Ahmad','احمد']];
function homeBody(role){
 const d=S.daily,notice=d.notices?card(t('notices'),`<p>${t('notice')}</p>`):'';
 if(role==='teacher')return `<div class="pstats">${stat(24,t('pupils'))}${d.register?stat(1,t('toTake')):''}</div>`+card(t('myClass'),KIDS.map((k,i)=>li(esc(L(k)),d.register?(i===2?t('away'):t('present')):'›',i===2?'warn':'ok')).join('')+`<div class="pbtns">${d.register?`<span class="pbtn">${t('register')}</span>`:''}${d.homework?`<span class="pbtn alt">${t('setHw')}</span>`:''}</div>`)+notice;
 if(role==='parent'||role==='pupil'){
  const see=k=>role==='pupil'||d[k];
  return `<div class="pstats">${d.register&&see('see_att')?stat('96%',t('attendance')):''}${d.points?stat(48,t('points')):''}</div>`+card(role==='parent'?t('myChild'):t('today'),(role==='parent'?KIDS.slice(0,2):[KIDS[0]]).map(k=>li(esc(L(k)),S.progs.hifz?t('p_hifz'):L(PROGS[2][1]))).join(''))+
   (see('see_les')?card(t('lastLesson'),li(S.progs.hifz?t('sabaq'):L(PROGS[1][1]),t('good'),'ok')+(d.homework?li(t('homework'),t('again'),'warn'):'')):'')+notice;
 }
 if(role==='accounts')return `<div class="pstats">${stat('<bdi dir="ltr">'+S.cur+'48k</bdi>',t('collected'))}${stat(12,t('owing'))}</div>`+card(t('p_fees'),li(t('receipt')+' 0184',t('paid'),'ok')+li(t('receipt')+' 0185',t('paid'),'ok'));
 if(role==='warden')return `<div class="pstats">${stat(38,t('present'))}${stat(2,t('away'))}</div>`+card(L(PROGS[5][1]),KIDS.map(k=>li(esc(L(k)),t('present'),'ok')).join(''));
 return `<div class="pstats">${stat(214,t('pupils'))}${d.register?stat(3,t('toTake')):''}${stat(Object.values(S.progs).filter(Boolean).length,t('classes'))}${role==='head'?stat(12,t('owing')):''}</div>`+
  card(t('today'),PROGS.filter(p=>S.progs[p[0]]).map((p,i)=>li(esc(L(p[1])),d.register?(92+i%6)+'% '+t('present'):'›','ok')).join('')||`<p>${t('empty')}</p>`)+notice;
}
function pageBody(role,page){
 if(page==='home')return homeBody(role);
 if(page==='hifz'){const h=S.hifz;const rows=['sabaq','sabqi','manzil'].filter(k=>h[k]).map((k,i)=>li(t(k),i===2?t('again'):t('good'),i===2?'warn':'ok')).join('');
  return card(L(KIDS[0]),rows||`<p>${t('empty')}</p>`)+(h.map?card(t('juzMap'),`<div class="juz">${Array.from({length:30},(_,i)=>`<i class="${i<4||i===29?'done':i===4?'now':''}">${i+1}</i>`).join('')}</div>`):'')+(h.plan?card('',`<p>🎯 ${t('goal')}</p>`):'');}
 if(page==='games'){const on=GAMES.filter(g=>S.games[g[0]]);return `<p class="pnote" dir="ltr">${esc(S.from)} – ${esc(S.to)}${S.mins?' · '+S.mins+' min':''}</p><div class="pgames">${on.map(([id,n,d,a,b,i])=>`<button type="button" data-play="${id}" style="--a:${a};--b:${b}"><span>${i}</span><b dir="ltr">${n}</b></button>`).join('')||`<p>${t('empty')}</p>`}</div>`;}
 if(page==='ai'){const kind=role==='parent'?'parent':role==='pupil'?'pupil':'staff';const on=AI[kind].filter(a=>S.ai[a[0]]);return on.map(([id,n,d])=>`<div class="pcard ai"><h5>✦ ${esc(L(n))}</h5><p>${esc(L(d))}</p><span class="pbtn">${t('ask')}</span></div>`).join('')||card('',`<p>${t('empty')}</p>`);}
 if(page==='reader')return card(t('p_reader'),`<p class="arabic" dir="rtl" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p><div class="bar"><i style="width:62%"></i></div><p>${t('murNote')}</p>`);
 if(page==='fees'){const c='<bdi dir="ltr">'+esc(S.cur);return role==='parent'?card(t('p_fees'),li(t('outstanding'),c+'800</bdi>','warn')+li(t('paid'),c+'2,400</bdi>','ok')+(S.packs.online?`<span class="pbtn">${t('payNow')}</span>`:'')):`<div class="pstats">${stat(c+'48k</bdi>',t('collected'))}${stat(12,t('owing'))}</div>`+card(t('p_fees'),KIDS.map((k,i)=>li(esc(L(k)),i?t('paid'):t('outstanding'),i?'ok':'warn')).join(''))}
 if(page==='exams'){const certs=CERTS.filter(c=>S.certs[c[0]]);return card(t('result'),KIDS.slice(0,role==='parent'||role==='pupil'?1:3).map((k,i)=>li(esc(L(k)),t('grade')+' <bdi>'+['A','A+','B+'][i]+'</bdi>','ok')).join('')+`<span class="pbtn">${t('reportCard')}</span>`)+(certs.length?card(t('certs'),certs.map(c=>li(esc(L(c[1])),'⎙')).join('')):'')}
 return '';
}
const ICON={home:'⌂',hifz:'☾',games:'◆',ai:'✦',reader:'❋',fees:'▤',exams:'✎'};
function portalHTML(){
 const R=roles();if(!R.some(r=>r[0]===view.role))view.role=R[0][0];
 const pages=pagesFor(view.role);if(!pages.includes(view.page))view.page='home';
 const role=R.find(r=>r[0]===view.role)||PEOPLE[0];
 const heading=`'${S.head}'`,body=`'${S.body}'`;
 return `<div class="portal menu-${S.menu} shape-${S.shape} paper-${S.paper} ur-${S.ur}" style="--pm:${S.main};--pa:${S.accent};--ph:${ur()?S.ur:heading};--pb:${ur()?S.ur:body};--pink:${ink(S.main)};--aink:${ink(S.accent)}">
  <header>${S.logo?`<img src="${esc(S.logo)}" alt="">`:`<span class="mono">${esc((S.name||'M').trim().charAt(0))}</span>`}<div><b dir="auto">${esc(S.name||t('s_school'))}</b><small dir="auto">${esc(S.motto||S.town)}</small></div><span class="who">${esc(L(role[1]))}</span></header>
  <div class="pbody"><nav>${pages.map(p=>`<button type="button" data-page="${p}" aria-current="${p===view.page}"><i>${ICON[p]}</i><span>${t('p_'+p)}</span></button>`).join('')}</nav><main>${pageBody(view.role,view.page)}</main></div></div>`;
}
/* Black or white, whichever reads better on a colour. */
function ink(hex){const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return (.2126*c[0]+.7152*c[1]+.0722*c[2])>.3?'#14231d':'#fff'}

/* ---------- quiz ---------- */
function questions(){
 const ready=SETS.filter(s=>S.sets[s[0]]).flatMap(s=>s[2].map(q=>[L(q[0]),L(q[1]),L(q[2]),L(q[3])]));
 return S.own.concat(ready);
}
let quiz=null;
function openQuiz(gameId){
 const all=questions();if(!all.length){S.step=STEPS.indexOf('questions');closeOverlay();render();return}
 const mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
 const g=GAMES.find(x=>x[0]===gameId);
 quiz={title:g?g[1]:t('tryQ'),icon:g?g[5]:'❓',i:0,score:0,list:mix(all).slice(0,5).map(q=>({q:q[0],right:q[1],opts:mix(q.slice(1).filter(Boolean))}))};
 drawQuiz();
}
function drawQuiz(){
 let box=$('#quiz');if(!box){box=document.createElement('div');box.id='quiz';box.className='overlay quizwrap';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.append(box)}
 const done=quiz.i>=quiz.list.length,q=quiz.list[quiz.i];
 box.innerHTML=`<div class="quiz"><button type="button" class="x" data-act="closequiz" aria-label="${t('close')}">×</button><p class="qhead"><span>${quiz.icon}</span> <b dir="auto">${esc(quiz.title)}</b></p>${done?`<p class="big-score" dir="ltr">${quiz.score} / ${quiz.list.length}</p><p>${t('score')}</p><button type="button" class="btn" data-act="again">${t('playAgain')}</button>`:`<p class="count" dir="ltr">${quiz.i+1} / ${quiz.list.length}</p><h4 dir="auto">${esc(q.q)}</h4><div class="answers">${q.opts.map(o=>`<button type="button" data-ans="${esc(o)}" dir="auto">${esc(o)}</button>`).join('')}</div><p class="verdict" role="status"></p>`}</div>`;
 (box.querySelector('[data-ans],.btn')||box.querySelector('.x')).focus();
}

/* ---------- screens ---------- */
function setLang(){document.documentElement.lang=S.lang;document.documentElement.dir=ur()?'rtl':'ltr';document.title=t('gateTitle')+' | Madrasa Desk'}
const langBtn=()=>`<button type="button" class="lang" data-act="lang" lang="${ur()?'en':'ur'}">🌐 ${t('lang')}</button>`;
function gate(){
 return `<div class="gate"><div class="gtop"><span class="md"><img src="/assets/mark.svg" alt="">${t('brand')}</span>${langBtn()}</div>
  <div class="gbox">${S.logo?`<img class="seal" src="${esc(S.logo)}" alt="">`:''}<p class="salam">${t('hello')}</p><h1>${t('gateTitle')}</h1><p>${t('gateText')}</p>
  <form class="enter" novalidate><label for="gname">${t('gateLabel')}</label><input id="gname" value="${esc(S.name)}" maxlength="80" dir="auto" autocomplete="organization"><button class="btn gold big">${t('gateGo')} →</button></form><small>${t('gateSmall')}</small></div></div>`;
}
function building(){
 return `<div class="gate"><div class="gbox build"><div class="spinner"></div><h1>${t('building')}</h1><p dir="auto"><b>${esc(S.name)}</b></p><ul>${[1,2,3,4,5].map(i=>`<li style="animation-delay:${(i-1)*.55}s">${t('b'+i)}</li>`).join('')}</ul></div></div>`;
}
function ready(){
 return `<div class="reveal"><div class="gtop dark"><span class="md"><img src="/assets/mark.svg" alt="">${t('brand')}</span>${langBtn()}</div><h1>${t('readyTitle')}</h1><p>${t('readyText')}</p><button type="button" class="btn gold big" data-act="start">${t('startCustom')} →</button><div class="frame big" id="pv">${portalHTML()}</div><p class="note">${t('sampleNote')}</p></div>`;
}
function studio(){
 const id=STEPS[S.step],last=S.step===STEPS.length-1;
 return `<header class="bar-top"><span class="md"><img src="/assets/mark.svg" alt="">${t('brand')}</span><b dir="auto">${esc(S.name)}</b><div>${langBtn()}<button type="button" class="btn gold" data-act="see">${t('see')}</button></div></header>
 <div class="progress"><i style="width:${(S.step+1)/STEPS.length*100}%"></i></div>
 <div class="studio"><nav class="steps">${STEPS.map((s,i)=>`<button type="button" data-step="${i}" aria-current="${i===S.step}"><i>${i+1}</i><span>${t('s_'+s)}</span></button>`).join('')}</nav>
  <main class="panel"><p class="count">${t('step')} <bdi>${S.step+1}</bdi> ${t('of')} <bdi>${STEPS.length}</bdi></p><h2>${t('s_'+id)}</h2><p class="lead">${t('d_'+id)}</p>${PANEL[id]()}
   <div class="nav">${S.step?`<button type="button" class="btn ghost" data-step="${S.step-1}">${t('back')}</button>`:'<span></span>'}${last?'':`<button type="button" class="btn" data-step="${S.step+1}">${S.step===STEPS.length-2?t('finish'):t('next')} →</button>`}</div></main>
  <aside class="side"><p>${t('live')}</p><div class="frame" id="pv">${portalHTML()}</div><p class="cost-line">${t('monthly')}: <b>${money(month())}${S.packs.whats?'+':''}</b></p></aside></div>
 <div class="dock"><span>${t('monthly')} <b>${money(month())}${S.packs.whats?'+':''}</b></span><button type="button" class="btn gold" data-act="see">👁 ${t('preview')}</button></div>`;
}
let shown='';
function render(){
 setLang();
 const y=scrollY,key=S.stage+S.step,act=document.activeElement,mark=act&&app.contains(act)?[...act.attributes].filter(a=>a.name.startsWith('data-')).map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join(''):'';
 app.className='at-'+S.stage;
 app.innerHTML=S.stage==='gate'?gate():S.stage==='building'?building():S.stage==='ready'?ready():studio();
 if(shown!==key){scrollTo(0,0);const n=$('.steps [aria-current="true"]');if(n)n.parentElement.scrollLeft+=n.getBoundingClientRect().left-n.parentElement.getBoundingClientRect().left-16}
 else{scrollTo(0,y);if(mark){const el=$(mark,app);if(el)el.focus({preventScroll:true})}}
 shown=key;save();
 if($('#full'))drawFull();
}
const repaint=()=>{const p=$('#pv');if(p)p.innerHTML=portalHTML();if($('#full'))drawFull()};
function drawFull(){
 let box=$('#full');if(!box){box=document.createElement('div');box.id='full';box.className='overlay full';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.append(box);document.body.classList.add('lock')}
 const html=portalHTML();
 box.innerHTML=`<div class="fbar"><button type="button" class="btn ghost" data-act="closefull">← ${t('keep')}</button>${langBtn()}<button type="button" class="btn gold" data-act="tosend">${t('s_send')}</button></div>
  <div class="roles" aria-label="${t('viewAs')}"><span>${t('viewAs')}:</span>${roles().map(r=>`<button type="button" data-role="${r[0]}" aria-pressed="${r[0]===view.role}">${esc(L(r[1]))}</button>`).join('')}</div>
  <div class="frame full-frame">${html}</div><p class="note">${t('sampleNote')}</p>`;
}
function closeOverlay(){$('#full')?.remove();$('#quiz')?.remove();document.body.classList.remove('lock')}

/* ---------- sending ---------- */
const en=(list,group)=>list.filter(x=>S[group][x[0]]).map(x=>x[1][0]);
const off=(list,group)=>{const o=list.filter(x=>!S[group][x[0]]).map(x=>x[1][0]);return o.length?'all but '+o.join(', '):'all'};
function choices(){
 const theme=THEMES.find(x=>x[0]===S.theme),p=S.packs;
 const lines=[
  'PORTAL DESIGN'+(school?' ('+school.name+')':''),
  'Name: '+S.name+(S.town?', '+S.town:'')+(S.motto?' · '+S.motto:''),
  `Look: ${theme?theme[1][0]:'own colours'} ${S.main} ${S.accent}, ${S.paper}, ${S.head}/${S.body}, Urdu ${S.ur}, ${S.shape} corners, menu ${S.menu}`,
  'Portals: '+en(PEOPLE,'people').join(', '),
  'Classes: '+en(PROGS,'progs').join(', '),
  S.progs.hifz?'Hifz off: '+(HIFZ.filter(x=>!S.hifz[x[0]]).map(x=>x[0]).join(', ')||'none'):'',
  'Daily off: '+(DAILY.concat(PARENTSEE).filter(x=>!S.daily[x[0]]).map(x=>x[0]).join(', ')||'none'),
  'Extras: '+(Object.keys(PACKNAME).filter(k=>p[k]).map(k=>W[PACKNAME[k]][0]+(QUOTED.includes(k)?' (to quote)':' '+SYM+PRICE[k])).join(', ')||'none')+`. Total shown ${SYM}${month()} a month`+(setup()?`, ${SYM}${setup()} one-off setup, plus provider charges`:''),
  p.games?`Games: ${off(GAMES.map(g=>[g[0],[g[1]]]),'games')}; ${S.mins||'no limit'} min, ${S.from}-${S.to}, ${S.lesson?'closed in lessons':'open in lessons'}`:'',
  'Question sets: '+(en(SETS,'sets').join(', ')||'none'),
  p.staff?'Teacher AI: '+off(AI.staff,'ai'):'',
  p.family?'Family AI: '+off(AI.pupil.concat(AI.parent),'ai'):'',
  p.exams?'Certificates: '+off(CERTS,'certs'):'',
  'Fee currency: '+S.cur,
  S.notes.trim()?'Notes: '+S.notes.trim():''
 ].filter(Boolean);
 return {text:lines.join('\n'),own:S.own.map((q,i)=>`Q${i+1}. ${q[0]} | right: ${q[1]} | wrong: ${q.slice(2).join(', ')}`)};
}
const everything=()=>{const c=choices();return c.text+(c.own.length?'\nOwn questions:\n'+c.own.join('\n'):'')};
/* The enquiry box on the website takes 1,500 characters, so questions that don't fit are sent separately. */
function message(head){
 const c=choices(),all=head+c.text;let m=all.slice(0,1500),left=0,cut=all.length>1500;
 c.own.forEach(q=>{if(!left&&m.length+q.length+1<=1500)m+='\n'+q;else left++});
 if(left||cut)m=m.slice(0,1440)+'\n(Some choices did not fit: ask them to send their copy)';
 return {m,cut:cut||left>0};
}
let key,last;const began=Date.now();
async function post(v){const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
 try{const r=await fetch('https://furqaninstitute.co.uk/madrasadesk/enquiry.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v),signal:c.signal});let j=null;try{j=JSON.parse(await r.text())}catch(e){}return {ok:r.ok,j}}finally{clearTimeout(timer)}}
async function send(form){
 const f=Object.fromEntries(new FormData(form)),err=$('.err',form),button=$('button.big',form);
 const email=(f.email||'').trim();
 if(!(f.name||'').trim()||!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)||!f.size||!f.privacy){err.textContent=t('fill');return}
 err.textContent='';button.disabled=true;button.textContent=t('sending');
 const phone=(f.phone||'').trim(),{m,cut}=message(phone?'WhatsApp: '+phone+'\n':'');
 const v={name:f.name.trim(),organisation:S.name||'Not given',email,size:f.size,privacy:'on',website:f.leave_empty||'',message:m};
 const same=JSON.stringify(v);if(same!==last){key=crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));last=same}
 v.requestKey=key;v.elapsed=Math.floor((Date.now()-began)/1000);
 try{
  let a=await post(v);if(!a.j){await new Promise(r=>setTimeout(r,2500));a=await post(v)}
  if(!a.ok||!a.j||typeof a.j.reference!=='string'||!a.j.reference.trim())throw new Error('not confirmed');
  document.dispatchEvent(new CustomEvent('md:enquiry',{detail:{requestKey:key,name:v.name,organisation:v.organisation,email,size:v.size,phone,message:m}}));
  form.innerHTML=`<div class="done" role="status"><span>✓</span><h3>${t('sentTitle')}</h3><p>${t('sentText')}</p>${cut?`<p><b>${t('chosenOwn')}</b></p>`:''}<p dir="ltr">${t('ref')}: ${esc(a.j.reference)}</p><button type="button" class="btn ghost" data-act="copy">${t('copy')}</button></div>`;
 }catch(e){err.textContent=t('fail');button.disabled=false;button.textContent=t('send')}
}
async function copy(btn){
 const text=everything();
 try{await navigator.clipboard.writeText(text)}catch(e){const a=document.createElement('textarea');a.value=text;document.body.append(a);a.select();document.execCommand('copy');a.remove()}
 btn.textContent='✓ '+t('copied');
}

/* ---------- events ---------- */
const ACT={
 lang(){S.lang=ur()?'en':'ur';render();if($('#quiz')){closeOverlay()}},
 start(){S.stage='studio';S.step=0;render()},
 see(){view={role:roles()[0][0],page:'home'};drawFull();scrollTo(0,scrollY);$('#full').scrollTop=0},
 closefull(){closeOverlay()},
 tosend(){closeOverlay();S.stage='studio';S.step=STEPS.length-1;render()},
 nologo(){S.logo='';render()},
 allgames(){GAMES.forEach(g=>S.games[g[0]]=true);render()},
 nogames(){S.games={};render()},
 quiz(){openQuiz()},
 again(){openQuiz()},
 closequiz(){$('#quiz')?.remove()},
 copy(btn){copy(btn)},
 reset(){if(confirm(t('resetAsk'))){const lang=S.lang;S=fresh();S.lang=lang;render()}}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.act){ACT[d.act](b);return}
 if(d.step!==undefined){S.step=+d.step;render();return}
 if(d.set){S[d.set]=d.set==='mins'?+d.val:d.val;render();return}
 if(d.theme){const th=THEMES.find(x=>x[0]===d.theme);S.theme=th[0];S.main=th[2];S.accent=th[3];render();return}
 if(d.pack){S.packs[d.pack]=!S.packs[d.pack];render();return}
 if(d.game){S.games[d.game]=!S.games[d.game];render();return}
 if(d.del!==undefined){S.own.splice(+d.del,1);render();return}
 if(d.page){view.page=d.page;repaint();return}
 if(d.role){view={role:d.role,page:'home'};drawFull();return}
 if(d.play){openQuiz(d.play);return}
 if(d.ans!==undefined){const q=quiz.list[quiz.i],good=d.ans===q.right;if(good)quiz.score++;const box=$('#quiz');$$('[data-ans]',box).forEach(x=>{x.disabled=true;if(x.dataset.ans===q.right)x.classList.add('yes');else if(x===b)x.classList.add('no')});$('.verdict',box).textContent=good?t('correct'):t('notQuite');setTimeout(()=>{if($('#quiz')){quiz.i++;drawQuiz()}},1100)}
});
document.addEventListener('change',e=>{
 const x=e.target;
 if(x.dataset.sw){const [g,id]=x.dataset.sw.split('|');if(g)S[g][id]=x.checked;else S[id]=x.checked;render();return}
 if(x.dataset.logo!==undefined&&x.files[0]){const img=new Image(),url=URL.createObjectURL(x.files[0]);img.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,160/Math.max(img.width,img.height));c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);S.logo=c.toDataURL('image/png');URL.revokeObjectURL(url);render()};img.src=url}
});
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.dataset.in){S[x.dataset.in]=x.value;save();repaint();if(x.dataset.in==='name'){const h=$('.bar-top>b');if(h)h.textContent=x.value}}
 if(x.dataset.colour){S[x.dataset.colour]=x.value;S.theme='own';save();repaint();$$('[data-theme]').forEach(b=>b.setAttribute('aria-pressed','false'))}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 if(f.classList.contains('enter')){const n=$('#gname').value.trim();if(!n){$('#gname').focus();return}S.name=n;S.stage='building';render();setTimeout(()=>{S.stage='ready';render()},matchMedia('(prefers-reduced-motion:reduce)').matches?300:3200)}
 else if(f.classList.contains('qform')){const v=['q','a','b','c'].map(k=>f.elements[k].value.trim());if(!v[0]||!v[1]||!(v[2]||v[3])){$('.err',f).textContent=t('needQ');return}S.own.push(v.filter(Boolean));render();$('.qform [name=q]').focus()}
 else if(f.classList.contains('sendform'))send(f);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#quiz'))$('#quiz').remove();else closeOverlay()}});
if(S.stage==='building')S.stage='ready';
render();
})();
