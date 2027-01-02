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
const STEPS=['school','look','people','progs','mur','daily','games','ai','office','send'];

function fresh(){
 const on=ids=>Object.fromEntries(ids.map(i=>[i,true]));
 return {v:2,welcome:'',size:'normal',cards:'lines',bar:'solid',lang:'en',stage:'gate',step:0,name:school?school.name:'',town:school?school.place[0]:'',motto:'',logo:school?school.logo:'',
  theme:'emerald',main:school?school.main:'#0e6b52',accent:school?school.accent:'#c9a24a',head:'Outfit',body:'Inter',ur:'nastaliq',shape:'rounded',menu:'top',paper:'light',
  people:on(school&&school.people?school.people:PEOPLE.map(p=>p[0])),progs:on(school?school.progs:['deeniyat','naazera','tajweed','hifz']),hifz:on(HIFZ.map(h=>h[0])),
  daily:on(DAILY.concat(PARENTSEE).map(d=>d[0])),
  packs:Object.assign({exams:false,staff:false,family:false,mur:false,games:false,whats:false,online:false},school?school.packs:{}),
  games:on(GAMES.map(g=>g[0])),mins:30,from:'06:00',to:'20:00',lesson:true,sets:{islam:true},own:[],
  ai:on([...AI.staff,...AI.pupil,...AI.parent].map(a=>a[0])),certs:on(CERTS.map(c=>c[0])),cur:school?school.feeCur||school.cur:'£',notes:''};
}
const SEED=2; /* raise when a client's starting choices change, so an earlier visit picks them up */
let S=fresh();
S.seed=SEED;
try{const kept=JSON.parse(localStorage.getItem(KEY));if(kept&&(kept.v===2||kept.v===1)){if(school&&kept.seed!==SEED){delete kept.progs;delete kept.people;delete kept.cur;kept.seed=SEED}if(kept.v===1){kept.v=2;kept.sets={islam:true};kept.own=(kept.own||[]).filter(q=>q.length>=3);if(kept.step>4)kept.step=0}S=Object.assign(S,kept)}
 S.menu='top';if(S.paper==='dark')S.paper='light';if(S.bar==='plain')S.bar='solid';}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const ur=()=>S.lang==='ur';
const t=k=>W[k][ur()?1:0];
const L=p=>p[ur()?1:0];
const money=n=>'<bdi dir="ltr">'+SYM+n+'</bdi>';
const month=()=>PRICE.plan+Object.keys(PRICE).filter(k=>k!=='plan'&&S.packs[k]&&!QUOTED.includes(k)).reduce((a,k)=>a+PRICE[k],0);

/* ---------- controls ---------- */
const sw=(group,id,label,sub)=>{const on=group?S[group][id]:S[id];return `<label class="row"><span><b>${esc(label)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span><input type="checkbox" data-sw="${group}|${id}" ${on?'checked':''}><i></i></label>`};
const choice=(key,list,cls='')=>`<div class="chips ${cls}">${list.map(([v,label,style])=>`<button type="button" data-set="${key}" data-val="${esc(v)}" aria-pressed="${String(S[key])===String(v)}" ${style?`style="${style}"`:''}>${esc(label)}</button>`).join('')}</div>`;
const field=(key,label,extra='',max=80)=>`<label class="field"><span>${esc(label)}</span><input data-in="${key}" value="${esc(S[key])}" maxlength="${max}" dir="auto" ${extra}></label>`;
const block=(title,body,cls='')=>`<section class="card ${cls}">${title?`<h3>${esc(title)}</h3>`:''}${body}</section>`;
const pack=(id,title,text,body,extra='')=>`<section class="card pack ${S.packs[id]?'on':''}"><header><div><small class="tag">${t('optional')}</small><h3>${esc(title)}</h3>${text?`<p>${esc(text)}</p>`:''}</div><div class="cost">${QUOTED.includes(id)?`<small>${t('quoted')}</small>`:`<b>${money(PRICE[id])}</b><small>${t('perMonth')}</small>`}${extra?`<small>${extra}</small>`:''}<button type="button" data-pack="${id}" aria-pressed="${S.packs[id]}">${S.packs[id]?'✓ '+t('added'):t('addExtra')}</button></div></header>${body||''}</section>`;

/* ---------- the customising steps ---------- */
const PANEL={
 school:()=>block('',field('name',t('name'))+field('town',t('town'))+field('motto',t('motto'))+field('welcome',t('welcome'),'',140)+
  `<div class="field"><span>${t('logo')}</span><div class="logo-row">${S.logo?`<img src="${esc(S.logo)}" alt="">`:''}<label class="btn ghost">${t('logoPick')}<input type="file" accept="image/*" data-logo></label>${S.logo?`<button type="button" class="link" data-act="nologo">${t('remove')}</button>`:''}</div><small>${t('logoNote')}</small></div>`),
 look:()=>block(t('theme'),`<div class="swatches">${THEMES.map(([id,n,a,b])=>`<button type="button" data-theme="${id}" aria-pressed="${S.theme===id}"><i style="background:linear-gradient(135deg,${a} 62%,${b} 62%)"></i>${esc(L(n))}</button>`).join('')}</div>
   <div class="colours"><label><input type="color" data-colour="main" value="${S.main}"><span>${t('main')}</span></label><label><input type="color" data-colour="accent" value="${S.accent}"><span>${t('accent')}</span></label></div>`)+
  block(t('paper'),choice('paper',['light','cream'].map(v=>[v,t(v)])))+
  block(t('headFont'),choice('head',HEADS.map(([v,n])=>[v,n,`font-family:${v}`]),'fonts'))+
  block(t('bodyFont'),choice('body',BODIES.map(([v,n])=>[v,n,`font-family:${v}`]),'fonts'))+
  block(t('urFont'),choice('ur',URFONTS.map(([v,n])=>[v,L(n),`font-family:${v}`]),'fonts'))+
  block(t('shape'),choice('shape',['rounded','soft','square'].map(v=>[v,t(v)])))+
  block(t('headStyle'),choice('bar',['solid','gradient'].map(v=>[v,t(v)])))+
  block(t('cardStyle'),choice('cards',['lines','shadow','flat'].map(v=>[v,t(v)])))+
  block(t('textSize'),choice('size',['normal','large'].map(v=>[v,t(v)]))),
 people:()=>block('',PEOPLE.map(([id,n,d])=>sw('people',id,L(n),L(d))).join('')),
 progs:()=>`<p class="grow">${esc(school&&school.grow?L(school.grow):t('grow'))}</p>`+block('',PROGS.map(([id,n])=>sw('progs',id,L(n))).join(''),'two')+(S.progs.hifz?block(t('p_hifz'),HIFZ.map(([id,n])=>sw('hifz',id,L(n))).join('')):''),
 daily:()=>block('',DAILY.map(([id,n])=>sw('daily',id,L(n))).join(''))+block('',PARENTSEE.map(([id,n])=>sw('daily',id,L(n))).join(''))+
  pack('whats',t('whats'),t('waText'),waHTML(),`${t('fromPrice')} · ${money(49)} ${t('setupFee')}`),
 games:()=>pack('games',t('packGames'),S.packs.games?'':t('gamesOff'),
  `<div class="bulk"><button type="button" class="link" data-act="allgames">${t('all')}</button><button type="button" class="link" data-act="nogames">${t('none')}</button></div>
  <p class="note">${t('holdTip')}</p><div class="tiles">${GAMES.map(([id,n,d,a,b,i])=>`<div class="gtile"><button type="button" class="tile" data-game="${id}" aria-pressed="${!!S.games[id]}" style="--a:${a};--b:${b};--shot:url(games/${id}.webp)"><span class="ico">${i}</span><b dir="ltr">${n}</b><small>${esc(L(d))}</small><em>✓</em></button><button type="button" class="peek" data-peek="${id}">👁 ${t('peek')}</button></div>`).join('')}</div>`)+
  questionsHTML()+
  block('',`<div class="field"><span>${t('minutes')}</span>${choice('mins',[[15,'15'],[30,'30'],[45,'45'],[60,'60'],[0,t('noLimit')]])}</div>
   <div class="pair"><label class="field"><span>${t('from')}</span><input type="time" data-in="from" value="${esc(S.from)}"></label><label class="field"><span>${t('to')}</span><input type="time" data-in="to" value="${esc(S.to)}"></label></div>${sw('','lesson',t('lesson'))}`),
 ai:()=>`<p class="grow">🌐 ${t('langs')}</p>`+pack('staff',t('aiStaff'),t('packStaff'),AI.staff.map(([id,n,d])=>sw('ai',id,L(n),L(d))).join(''))+
  pack('family',t('aiPupil')+' · '+t('aiParent'),t('familyNote'),`<h4>${t('aiPupil')}</h4>${AI.pupil.map(([id,n,d])=>sw('ai',id,L(n),L(d))).join('')}<h4>${t('aiParent')}</h4>${AI.parent.map(([id,n,d])=>sw('ai',id,L(n),L(d))).join('')}`),
 mur:()=>murHTML(),
 office:()=>block(t('feeOpts'),`<div class="field"><span>${t('feeCur')}</span>${choice('cur',CURS.map(([v,n])=>[v,L(n)]))}</div>`)+
  pack('online',t('online'),t('onlineText'),`<ol class="how">${[1,2,3,4].map(i=>`<li>${t('pay'+i)}</li>`).join('')}</ol><p class="note">${t('payFoot')}</p>`,`${t('plusFees')} · ${money(99)} ${t('setupFee')}`)+
  pack('exams',t('packExams'),'',CERTS.map(([id,n])=>sw('certs',id,L(n))).join('')),
 send:()=>block(t('summary'),summaryHTML())+block(t('price'),priceHTML())+
  `<button type="button" class="btn wide big" data-act="see">${t('see')} →</button>`+
  block('',`<label class="field"><span>${t('notes')}</span><textarea data-in="notes" maxlength="400" rows="3" dir="auto">${esc(S.notes)}</textarea></label>
   <form class="sendform" novalidate><label class="field"><span>${t('yourName')}</span><input name="name" autocomplete="name" maxlength="100"></label><label class="field"><span>${t('email')}</span><input name="email" type="email" autocomplete="email" maxlength="200" dir="ltr"></label><label class="field"><span>${t('phone')}</span><input name="phone" type="tel" autocomplete="tel" maxlength="40" dir="ltr"></label>
   <div class="field"><span>${t('size')}</span><div class="chips">${SIZES.map(v=>`<label class="radio"><input type="radio" name="size" value="${v}" ${school&&school.size===v?'checked':''}><span dir="ltr">${v.replace('Under 30','1–29').replace('Over 150','150+')}</span></label>`).join('')}</div></div>
   <label class="trap" aria-hidden="true">Leave this empty<input name="leave_empty" tabindex="-1" autocomplete="off"></label>
   <label class="consent"><input type="checkbox" name="privacy"><span>${t('consent')} <a href="/privacy.html" target="_blank" rel="noopener">${t('privacy')}</a></span></label>
   <p class="err" role="status"></p><button class="btn wide big">${t('send')}</button><button type="button" class="btn ghost wide" data-act="copy">${t('copy')}</button></form>`)+
  `<button type="button" class="link center" data-act="reset">${t('reset')}</button>`
};

const setSize=id=>id==='islam'?BANK.all.length:id==='words'?BANK.words.length:id==='letters'?BANK.letters.length:BANK.sets[id].length;
const num=n=>'<bdi dir="ltr">'+n.toLocaleString('en-GB')+'</bdi>';
function questionsHTML(){
 const ready=SETS.map(([id,n,d])=>`<div class="set ${S.sets[id]?'on':''}">${sw('sets',id,L(n),L(d))}<p><span>${num(setSize(id))} ${t('count')}</span><button type="button" class="link" data-browse="${id}">${t('seeAll')}</button></p></div>`).join('');
 const own=S.own.map((q,i)=>`<li><div><b dir="auto">${esc(q[0])}</b><small dir="auto">✓ ${esc(q[1])} · ✗ ${q.slice(2).map(esc).join(' · ')}</small></div><button type="button" class="link" data-del="${i}">${t('remove')}</button></li>`).join('');
 const chips=(key,list)=>`<div class="chips small">${list.map(([v,l])=>`<button type="button" data-ai="${key}" data-val="${v}" aria-pressed="${String(ai[key])===String(v)}">${l}</button>`).join('')}</div>`;
 const writer=school&&school.ai?`<div class="aiw"><small class="tag">${t('aiTag')}</small><h4>✦ ${t('aiWrite')}</h4>
   <label class="field"><span>${t('aiTopic')}</span><textarea data-aitopic rows="2" maxlength="200" dir="auto" placeholder="${esc(t('aiTopicEg'))}">${esc(ai.topic)}</textarea></label>
   ${chips('level',['easy','medium','hard'].map(v=>[v,t(v)]))}${chips('count',[5,10,15].map(v=>[v,v]))}${chips('lang',[['en','English'],['ur','اردو'],['hi','हिन्दी']])}
   <button type="button" class="btn wide" data-act="write" ${ai.busy?'disabled':''}>${ai.busy?t('aiBusy'):'✦ '+t('aiGo')}</button><p class="err" role="status">${ai.err?t(ai.err):''}</p>
   ${ai.list.length?`<ol class="sugg">${ai.list.map((q,i)=>`<li><label><input type="checkbox" data-pick="${i}" ${q.on?'checked':''}><span dir="auto"><b>${esc(q.q[0])}</b><small>✓ ${esc(q.q[1])} · ✗ ${q.q.slice(2).map(esc).join(' · ')}</small></span></label></li>`).join('')}</ol><p class="note">${t('aiCheck')}</p><button type="button" class="btn wide" data-act="addpicked">＋ ${t('aiAdd')}</button>`:''}</div>`:'';
 return `<section class="card qsec"><h3>${t('qTitle')}</h3><p class="lead">${t('qLead')}${ur()?' '+t('qEnglish'):''}</p><h4>${t('ready')}</h4><div class="sets">${ready}</div>
  ${writer}<h4>${t('own')}</h4><p class="note">${t('ownNote')}</p>${S.own.length>=4?sw('sets','ours',t('oursOnly'),''):''}<ol class="own">${own}</ol>
  <form class="qform" novalidate><label class="field"><span>${t('question')}</span><input name="q" maxlength="120" dir="auto"></label><label class="field"><span>${t('right')}</span><input name="a" maxlength="40" dir="auto"></label><div class="pair three">${['b','c','d'].map((k,i)=>`<label class="field"><span>${t('wrong')} ${i+1}</span><input name="${k}" maxlength="40" dir="auto"></label>`).join('')}</div><p class="err" role="status"></p><button class="btn ghost">＋ ${t('addQ')}</button></form>
  <button type="button" class="btn wide" data-act="quiz">▶ ${t('tryQ')}</button></section>`;
}
const SAY=['What’s next?','Say that again','Where am I?','Was that right?','Go to Sūrah Yā-Sīn','Test me from a random point'];
function murHTML(){
 const on=S.packs.mur;
 return `<section class="mur ${on?'on':''}"><div class="murtop"><small class="tag">${t('optional')} · ${t('packMurajaah')}</small><h3>${t('murHead')}</h3><p>${t('murLead')}</p>
   <div class="shots"><figure><img src="img/zayd.webp" alt="Zayd" loading="lazy" width="390" height="640"><figcaption>Zayd</figcaption></figure><figure><img src="img/reader.webp" alt="${t('packMurajaah')}" loading="lazy" width="390" height="640"><figcaption>${t('packMurajaah')}</figcaption></figure></div></div>
  <div class="murin"><h4>${t('zaydH')}</h4><ul class="feat">${[1,2,3,4,5].map(i=>`<li>${t('zayd'+i)}</li>`).join('')}</ul>
   <h4>${t('sayH')}</h4><div class="say" dir="ltr">${SAY.map(v=>`<span>“${v}”</span>`).join('')}</div>
   <h4>${t('readerH')}</h4><ul class="feat">${[1,2,3,4,5].map(i=>`<li>${t('reader'+i)}</li>`).join('')}</ul><p class="grow">🌐 ${t('zaydLang')}</p><p class="note">${t('murFoot')}</p>
   <div class="murbuy">${QUOTED.includes('mur')?`<span><b>${t('quoted')}</b></span>`:`<span><b>${money(PRICE.mur)}</b> ${t('perMonth')}</span>`}<button type="button" class="btn ${on?'':'gold'} big" data-pack="mur" aria-pressed="${on}">${on?'✓ '+t('added'):'＋ '+t('addExtra')}</button></div></div></section>`;
}
const WA=[['🕘',1,n=>`Assalamu alaikum from ${n}. Yusuf was marked absent from Hifz today, Tuesday. If you were not expecting this, please call the office.`],
 ['📖',2,n=>`Assalamu alaikum from ${n}. Today’s homework for Hifz: Surah Al-Mulk, ayahs 1 to 5. Please check it is done before the next class.`],
 ['🧾',3,n=>`Assalamu alaikum from ${n}. A gentle reminder that ${S.cur}800 in fees is still to be paid. You can pay at the office, and please keep your receipt. JazakAllahu khairan.`],
 ['🎓',4,n=>`${n}: Maryam’s half-yearly result is ready. Total 462 of 500, grade A+, 2nd in class. Open the report card in the portal.`],
 ['📣',5,n=>`${n}: Parents’ meeting on Sunday at 11am, in shaa Allah. All families are welcome.`]];
const waHTML=()=>{const n=S.name||'Your madrasa';return `<div class="wa">${WA.map(([i,k,text])=>`<figure><figcaption><span>${i}</span>${t('wa'+k)}</figcaption><blockquote dir="ltr">${esc(text(n))}<time>✓✓</time></blockquote></figure>`).join('')}</div><p class="note">${t('waNote')} ${t('useWhats')}</p>`};
const names=(list,group)=>list.filter(x=>S[group][x[0]]).map(x=>L(x[1]));
function summaryHTML(){
 const line=(k,v)=>`<div><dt>${esc(k)}</dt><dd>${v.length?esc(v.join('، ')).replace(/،/g,ur()?'،':','):'—'}</dd></div>`;
 return `<dl class="summary">${line(t('s_people'),names(PEOPLE,'people'))}${line(t('s_progs'),names(PROGS,'progs'))}${line(t('s_games'),S.packs.games?GAMES.filter(g=>S.games[g[0]]).map(g=>g[1]):[])}${line(t('s_questions'),names(SETS,'sets').concat(S.own.length?[t('own')+': '+S.own.length+(S.sets.ours?' ('+t('oursOnly')+')':'')]:[]))}</dl>`;
}
const PACKNAME={exams:'packExams',staff:'packStaff',family:'packFamily',mur:'packMurajaah',games:'packGames',whats:'whats',online:'online'};
const setup=()=>(S.packs.whats?49:0)+(S.packs.online?99:0);
function priceHTML(){
 const on=Object.keys(PACKNAME).filter(k=>S.packs[k]),free=(school&&school.firstFree)||[];
 const row=(a,b,small)=>`<tr><td>${a}${small?` <small>${small}</small>`:''}</td><td>${b}</td></tr>`;
 const once=[[S.packs.whats,'whats',49],[S.packs.online,'online',99]].filter(x=>x[0]);
 const usage=[S.packs.whats&&t('useWhats'),S.packs.online&&t('useCard')].filter(Boolean);
 return `<h4 class="ph">${t('monthlyH')}</h4><table class="price">${row(t('plan'),money(PRICE.plan))}${on.map(k=>row(t(PACKNAME[k]),QUOTED.includes(k)?t('quoted'):money(PRICE[k]),[k==='whats'?t('fromPrice'):'',free.includes(k)?t('firstFree'):''].filter(Boolean).join(' · '))).join('')}<tr class="tot"><td>${t('monthTotal')}</td><td>${money(month())}</td></tr></table>
  ${once.length||school?`<h4 class="ph">${t('onceH')}</h4><table class="price">${school?row(t('portalSetup'),t('free')):''}${once.map(x=>row(t(PACKNAME[x[1]]),money(x[2]))).join('')}<tr class="tot"><td>${t('onceTotal')}</td><td>${money(setup())}</td></tr></table>`:''}
  ${usage.length?`<h4 class="ph">${t('usageH')}</h4><ul class="usage">${usage.map(u=>`<li>${u}</li>`).join('')}</ul>`:''}<p class="note">${t('priceNote')}</p>`;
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
function homeInner(role){
 const d=S.daily,notice=d.notices?card(t('notices'),`<p>${t('notice')}</p>`):'';
 if(role==='teacher')return `<div class="pstats">${stat(school&&school.pupils||24,t('pupils'))}${d.register?stat(1,t('toTake')):''}</div>`+card(t('myClass'),KIDS.map((k,i)=>li(esc(L(k)),d.register?(i===2?t('away'):t('present')):'›',i===2?'warn':'ok')).join('')+`<div class="pbtns">${d.register?`<span class="pbtn">${t('register')}</span>`:''}${d.homework?`<span class="pbtn alt">${t('setHw')}</span>`:''}</div>`)+notice;
 if(role==='parent'||role==='pupil'){
  const see=k=>role==='pupil'||d[k];
  return `<div class="pstats">${d.register&&see('see_att')?stat('96%',t('attendance')):''}${d.points?stat(48,t('points')):''}</div>`+card(role==='parent'?t('myChild'):t('today'),(role==='parent'?KIDS.slice(0,2):[KIDS[0]]).map(k=>li(esc(L(k)),S.progs.hifz?t('p_hifz'):L(PROGS[2][1]))).join(''))+
   (see('see_les')?card(t('lastLesson'),li(S.progs.hifz?t('sabaq'):L(PROGS[1][1]),t('good'),'ok')+(d.homework?li(t('homework'),t('again'),'warn'):'')):'')+notice;
 }
 if(role==='accounts')return `<div class="pstats">${stat('<bdi dir="ltr">'+S.cur+'48k</bdi>',t('collected'))}${stat(school&&school.pupils<60?4:12,t('owing'))}</div>`+card(t('p_fees'),li(t('receipt')+' 0184',t('paid'),'ok')+li(t('receipt')+' 0185',t('paid'),'ok'));
 if(role==='warden')return `<div class="pstats">${stat(38,t('present'))}${stat(2,t('away'))}</div>`+card(L(PROGS[5][1]),KIDS.map(k=>li(esc(L(k)),t('present'),'ok')).join(''));
 return `<div class="pstats">${stat(school&&school.pupils||214,t('pupils'))}${d.register?stat(school&&school.pupils<60?1:3,t('toTake')):''}${stat(Object.values(S.progs).filter(Boolean).length,t('classes'))}${role==='head'?stat(school&&school.pupils<60?4:12,t('owing')):''}</div>`+
  card(t('today'),PROGS.filter(p=>S.progs[p[0]]).map((p,i)=>li(esc(L(p[1])),d.register?(92+i%6)+'% '+t('present'):'›','ok')).join('')||`<p>${t('empty')}</p>`)+notice;
}
function homeBody(role){return (S.welcome.trim()?`<div class="pcard hello"><p dir="auto">${esc(S.welcome.trim())}</p></div>`:'')+homeInner(role)}
function pageBody(role,page){
 if(page==='home')return homeBody(role);
 if(page==='hifz'){const h=S.hifz;const rows=['sabaq','sabqi','manzil'].filter(k=>h[k]).map((k,i)=>li(t(k),i===2?t('again'):t('good'),i===2?'warn':'ok')).join('');
  return card(L(KIDS[0]),rows||`<p>${t('empty')}</p>`)+(h.map?card(t('juzMap'),`<div class="juz">${Array.from({length:30},(_,i)=>`<i class="${i<4||i===29?'done':i===4?'now':''}">${i+1}</i>`).join('')}</div>`):'')+(h.plan?card('',`<p>🎯 ${t('goal')}</p>`):'');}
 if(page==='games'){const on=GAMES.filter(g=>S.games[g[0]]);return `<p class="pnote" dir="ltr">${esc(S.from)} – ${esc(S.to)}${S.mins?' · '+S.mins+' min':''}</p><div class="pgames">${on.map(([id,n,d,a,b,i])=>`<button type="button" data-play="${id}" style="--a:${a};--b:${b}"><span>${i}</span><b dir="ltr">${n}</b></button>`).join('')||`<p>${t('empty')}</p>`}</div>`;}
 if(page==='ai'){const kind=role==='parent'?'parent':role==='pupil'?'pupil':'staff';const on=AI[kind].filter(a=>S.ai[a[0]]);return on.map(([id,n,d])=>`<div class="pcard ai"><h5>✦ ${esc(L(n))}</h5><p>${esc(L(d))}</p><span class="pbtn">${t('ask')}</span></div>`).join('')||card('',`<p>${t('empty')}</p>`);}
 if(page==='reader')return card(t('p_reader'),`<p class="arabic" dir="rtl" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p><div class="bar"><i style="width:62%"></i></div><p>${t('murNote')}</p>`);
 if(page==='fees'){const c='<bdi dir="ltr">'+esc(S.cur);return role==='parent'?card(t('p_fees'),li(t('outstanding'),c+'800</bdi>','warn')+li(t('paid'),c+'2,400</bdi>','ok')+(S.packs.online?`<span class="pbtn">${t('payNow')}</span>`:'')):`<div class="pstats">${stat(c+'48k</bdi>',t('collected'))}${stat(school&&school.pupils<60?4:12,t('owing'))}</div>`+card(t('p_fees'),KIDS.map((k,i)=>li(esc(L(k)),i?t('paid'):t('outstanding'),i?'ok':'warn')).join(''))}
 if(page==='exams'){const certs=CERTS.filter(c=>S.certs[c[0]]);return card(t('result'),KIDS.slice(0,role==='parent'||role==='pupil'?1:3).map((k,i)=>li(esc(L(k)),t('grade')+' <bdi>'+['A','A+','B+'][i]+'</bdi>','ok')).join('')+`<span class="pbtn">${t('reportCard')}</span>`)+(certs.length?card(t('certs'),certs.map(c=>li(esc(L(c[1])),'⎙')).join('')):'')}
 return '';
}
const ICON={home:'⌂',hifz:'☾',games:'◆',ai:'✦',reader:'❋',fees:'▤',exams:'✎'};
function portalHTML(){
 const R=roles();if(!R.some(r=>r[0]===view.role))view.role=R[0][0];
 const pages=pagesFor(view.role);if(!pages.includes(view.page))view.page='home';
 const role=R.find(r=>r[0]===view.role)||PEOPLE[0];
 const heading=`'${S.head}'`,body=`'${S.body}'`;
 return `<div class="portal menu-${S.menu} shape-${S.shape} paper-${S.paper} ur-${S.ur} bar-${S.bar} cards-${S.cards} size-${S.size}" style="--pm:${S.main};--pa:${S.accent};--ph:${ur()?S.ur:heading};--pb:${ur()?S.ur:body};--pink:${ink(S.main)};--aink:${ink(S.accent)}">
  <header>${S.logo?`<img src="${esc(S.logo)}" alt="">`:`<span class="mono">${esc((S.name||'M').trim().charAt(0))}</span>`}<div><b dir="auto">${esc(S.name||t('s_school'))}</b><small dir="auto">${esc(S.motto||S.town)}</small></div><span class="who">${esc(L(role[1]))}</span></header>
  <div class="pbody"><nav>${pages.map(p=>`<button type="button" data-page="${p}" aria-current="${p===view.page}"><i>${ICON[p]}</i><span>${t('p_'+p)}</span></button>`).join('')}</nav><main>${pageBody(view.role,view.page)}</main></div></div>`;
}
/* Black or white, whichever reads better on a colour. */
function ink(hex){const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return (.2126*c[0]+.7152*c[1]+.0722*c[2])>.3?'#14231d':'#fff'}

/* ---------- quiz ---------- */
const mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const some=(a,n)=>mix(a).slice(0,n);
/* Items of one ready-made set, as [question, right, wrong, wrong, wrong]. */
function setItems(id,list){
 if(id==='islam')return list||BANK.all;
 if(id==='words'||id==='letters'){const all=BANK[id],names=all.map(w=>w[1]);return all.map(([a,m])=>[id==='words'?'What does '+a+' mean?':'Which letter is this? '+a,m,...some(names.filter(x=>x!==m),3)])}
 return BANK.sets[id].map(i=>BANK.all[i]);
}
function questions(){
 if(S.sets.ours&&S.own.length>=4)return S.own;
 let on=SETS.filter(s=>S.sets[s[0]]).map(s=>s[0]);if(!on.length&&!S.own.length)on=['islam'];
 return S.own.concat(on.flatMap(id=>setItems(id)));
}
let quiz=null;
function openQuiz(gameId){
 const all=questions();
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
const inKey='md_setup_in_'+who;
const signedIn=()=>{if(!school||!school.login)return true;try{return !!sessionStorage.getItem(inKey)}catch(e){return memory!==''}};
let memory='';
const passNow=()=>{try{return sessionStorage.getItem(inKey)||memory}catch(e){return memory}};
/* Slow on purpose, so the fingerprint in data.js is costly to guess from. */
async function hash(v){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(v),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('md-setup-'+who),iterations:600000},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
let typing=null;
function typeName(){
 const el=$('#guser');if(!el||typing)return;const name=school.login.user;
 if(el.dataset.done||matchMedia('(prefers-reduced-motion:reduce)').matches){el.value=name;return}
 let i=0;el.value='';typing=setInterval(()=>{const f=$('#guser');if(!f){clearInterval(typing);typing=null;return}f.value=name.slice(0,++i);if(i>=name.length){clearInterval(typing);typing=null;typed=true;f.parentElement.classList.add('ok');$('#gpass')?.focus({preventScroll:true})}},95);
}
let typed=false;
function login(){
 return `<div class="gate"><div class="gtop"><span class="md"><img src="/assets/mark.svg" alt="">${t('brand')}</span>${langBtn()}</div>
  <div class="gbox">${S.logo?`<img class="seal float" src="${esc(S.logo)}" alt="">`:''}<p class="salam">${t('hello')}</p><h1>${t('loginTitle')}</h1><p>${t('loginText')}</p>
  <form class="enter login" novalidate><label for="guser">${t('username')}</label><div class="uname ${typed?'ok':''}"><input id="guser" readonly dir="ltr" value="${typed?esc(school.login.user):''}" ${typed?'data-done="1"':''} autocomplete="username" aria-label="${t('username')}: ${esc(school.login.user)}"><i>✓</i></div>
  <label for="gpass">${t('password')}</label><div class="pw"><input id="gpass" type="password" dir="ltr" maxlength="60" autocomplete="current-password" autocapitalize="off"><button type="button" data-act="showpass">${t('showPass')}</button></div><p class="err" role="status"></p><button class="btn gold big">${t('logIn')} →</button></form></div></div>`;
}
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
  <aside class="side"><p>${t('live')}</p><div class="frame" id="pv">${portalHTML()}</div><p class="cost-line">${t('monthly')}: <b>${money(month())}</b></p></aside></div>
 <div class="dock"><span>${t('monthly')} <b>${money(month())}</b></span><button type="button" class="btn gold" data-act="see">👁 ${t('preview')}</button></div>`;
}
let shown='';
function render(){
 setLang();
 const y=scrollY,key=S.stage+S.step,act=document.activeElement,mark=act&&app.contains(act)?[...act.attributes].filter(a=>a.name.startsWith('data-')).map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join(''):'';
 app.className='at-'+S.stage;
 app.innerHTML=!signedIn()?login():S.stage==='gate'?gate():S.stage==='building'?building():S.stage==='ready'?ready():studio();
 if(shown!==key){scrollTo(0,0);const n=$('.steps [aria-current="true"]');if(n)n.parentElement.scrollLeft+=n.getBoundingClientRect().left-n.parentElement.getBoundingClientRect().left-16}
 else{scrollTo(0,y);if(mark){const el=$(mark,app);if(el)el.focus({preventScroll:true})}}
 shown=key;save();
 if(!signedIn())typeName();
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
function overlay(id,cls,html){let box=$('#'+id);if(!box){box=document.createElement('div');box.id=id;box.className='overlay '+cls;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.append(box)}box.innerHTML=html;document.body.classList.add('lock');return box}
const unlock=()=>{if(!$('#full')&&!$('#game')&&!$('#browse'))document.body.classList.remove('lock')};
const shut=id=>{$('#'+id)?.remove();unlock()};
function peek(id){
 const g=GAMES.find(x=>x[0]===id),on=!!S.games[id];
 const box=overlay('game','quizwrap',`<div class="quiz gview"><button type="button" class="x" data-act="closegame" aria-label="${t('close')}">×</button><p class="qhead"><span>${g[5]}</span> <b dir="ltr">${g[1]}</b></p><img src="games/${id}.webp" alt="${g[1]}" width="360" height="590"><p dir="auto">${esc(L(HOW[id]))}</p><p class="note">${OWNBANK.includes(id)?t('ownPuzzles'):t('usesSets')}</p><button type="button" class="btn ${on?'ghost':''} wide" data-toggle="${id}">${on?t('switchOff'):'✓ '+t('switchOn')}</button></div>`);
 $('.x',box).focus();
}
let browse={id:'',n:40,find:''};
function drawBrowse(){
 const s=SETS.find(x=>x[0]===browse.id),f=browse.find.trim().toLowerCase(),all=setItems(s[0]).filter(q=>!f||(q[0]+' '+q[1]).toLowerCase().includes(f));
 $('#blist').innerHTML=all.slice(0,browse.n).map(q=>`<li><b dir="auto">${esc(q[0])}</b><small dir="auto">✓ ${esc(q[1])}</small></li>`).join('')+(all.length>browse.n?`<li class="more"><button type="button" class="btn ghost wide" data-act="morequestions">${t('more')} (${num(all.length-browse.n)})</button></li>`:'');
}
function openBrowse(id){
 browse={id,n:40,find:''};const s=SETS.find(x=>x[0]===id);
 const box=overlay('browse','quizwrap',`<div class="quiz bview"><button type="button" class="x" data-act="closebrowse" aria-label="${t('close')}">×</button><p class="qhead"><b>${esc(L(s[1]))}</b></p><p class="note">${num(setSize(id))} ${t('count')}</p><input type="search" data-find placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}"><ol id="blist"></ol></div>`);
 drawBrowse();$('.x',box).focus();
}
/* The AI question writer. The request carries the sign-in password, which the portal checks before it writes anything. */
const ai={topic:'',level:'medium',count:10,lang:'en',busy:false,err:'',list:[]};
async function write(){
 if(ai.busy)return;if(!ai.topic.trim()){ai.err='aiNeed';render();return}
 if(!passNow()){ai.err='aiSign';render();return}
 ai.busy=true;ai.err='';render();
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),150000);
 try{
  const r=await fetch(school.ai,{method:'POST',body:new URLSearchParams({pass:passNow(),topic:ai.topic.trim(),level:ai.level,count:ai.count,lang:ai.lang}),signal:c.signal});
  const j=await r.json(),why={busy:'aiBusyWait',password:'aiSign',none:'aiNone'}[j.error];if(why){ai.err=why;return}
  if(!Array.isArray(j.questions)||!j.questions.length)throw new Error('none');
  ai.list=j.questions.filter(q=>Array.isArray(q)&&q.length===5&&q.every(x=>typeof x==='string')).map(q=>({q,on:true}));if(!ai.list.length)throw new Error('none');
 }catch(e){ai.err='aiFail'}finally{clearTimeout(timer);ai.busy=false;render()}
}
function closeOverlay(){$('#game')?.remove();$('#browse')?.remove();$('#full')?.remove();$('#quiz')?.remove();document.body.classList.remove('lock')}

/* ---------- sending ---------- */
const en=(list,group)=>list.filter(x=>S[group][x[0]]).map(x=>x[1][0]);
const off=(list,group)=>{const o=list.filter(x=>!S[group][x[0]]).map(x=>x[1][0]);return o.length?'all but '+o.join(', '):'all'};
function choices(){
 const theme=THEMES.find(x=>x[0]===S.theme),p=S.packs;
 const lines=[
  'PORTAL DESIGN'+(school?' ('+school.name+')':''),
  'Name: '+S.name+(S.town?', '+S.town:'')+(S.motto?' · '+S.motto:''),
  `Look: ${theme?theme[1][0]:'own colours'} ${S.main} ${S.accent}, ${S.paper}, ${S.head}/${S.body}, Urdu ${S.ur}, ${S.shape} corners, top bar ${S.bar}, boxes ${S.cards}, text ${S.size}`,
  S.welcome.trim()?'Welcome message: '+S.welcome.trim():'',
  'Portals: '+en(PEOPLE,'people').join(', '),
  'Classes: '+en(PROGS,'progs').join(', '),
  S.progs.hifz?'Hifz off: '+(HIFZ.filter(x=>!S.hifz[x[0]]).map(x=>x[0]).join(', ')||'none'):'',
  'Daily off: '+(DAILY.concat(PARENTSEE).filter(x=>!S.daily[x[0]]).map(x=>x[0]).join(', ')||'none'),
  'Extras: '+(Object.keys(PACKNAME).filter(k=>p[k]).map(k=>W[PACKNAME[k]][0]+(QUOTED.includes(k)?' (to quote)':' '+SYM+PRICE[k])).join(', ')||'none')+`. Total shown ${SYM}${month()} a month`+(setup()?`, ${SYM}${setup()} one-off setup, plus provider charges`:''),
  p.games?`Games: ${off(GAMES.map(g=>[g[0],[g[1]]]),'games')}; ${S.mins||'no limit'} min, ${S.from}-${S.to}, ${S.lesson?'closed in lessons':'open in lessons'}`:'',
  'Question sets: '+(S.sets.ours&&S.own.length>=4?'only our own':en(SETS,'sets').join(', ')||'all'),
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
 write(){write()},
 addpicked(){ai.list.filter(q=>q.on).forEach(q=>{if(S.own.length<100&&!S.own.some(o=>o[0]===q.q[0]))S.own.push(q.q)});ai.list=[];render()},
 showpass(b){const i=$('#gpass');i.type=i.type==='password'?'text':'password';i.focus()},
 closegame(){shut('game')},
 closebrowse(){shut('browse')},
 morequestions(){browse.n+=60;drawBrowse()},
 closequiz(){$('#quiz')?.remove()},
 copy(btn){copy(btn)},
 reset(){if(confirm(t('resetAsk'))){const lang=S.lang;S=fresh();S.seed=SEED;S.lang=lang;render()}}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(held){held=false;if(d.game){e.preventDefault();return}}
 if(d.peek){peek(d.peek);return}
 if(d.toggle){S.games[d.toggle]=!S.games[d.toggle];shut('game');render();return}
 if(d.browse){openBrowse(d.browse);return}
 if(d.ai){ai[d.ai]=d.ai==='count'?+d.val:d.val;render();return}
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
/* Holding a game shows it, without switching it. */
let hold=null,held=false;
const drop=()=>{clearTimeout(hold);hold=null};
document.addEventListener('pointerdown',e=>{held=false;const b=e.target.closest('[data-game]');if(!b)return;const x=e.clientX,y=e.clientY;drop();hold=setTimeout(()=>{held=true;peek(b.dataset.game)},480);
 const move=m=>{if(Math.abs(m.clientX-x)+Math.abs(m.clientY-y)>12)drop()};const end=()=>{drop();document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',end);document.removeEventListener('pointercancel',end)};
 document.addEventListener('pointermove',move);document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)});
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-game]'))e.preventDefault()});
document.addEventListener('change',e=>{
 const x=e.target;
 if(x.dataset.pick!==undefined){ai.list[+x.dataset.pick].on=x.checked;return}
 if(x.dataset.sw){const [g,id]=x.dataset.sw.split('|');if(g)S[g][id]=x.checked;else S[id]=x.checked;render();return}
 if(x.dataset.logo!==undefined&&x.files[0]){const img=new Image(),url=URL.createObjectURL(x.files[0]);img.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,160/Math.max(img.width,img.height));c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);S.logo=c.toDataURL('image/png');URL.revokeObjectURL(url);render()};img.src=url}
});
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.dataset.aitopic!==undefined){ai.topic=x.value;return}
 if(x.dataset.find!==undefined){browse.find=x.value;browse.n=40;drawBrowse();return}
 if(x.dataset.in){S[x.dataset.in]=x.value;save();repaint();if(x.dataset.in==='name'){const h=$('.bar-top>b');if(h)h.textContent=x.value}}
 if(x.dataset.colour){S[x.dataset.colour]=x.value;S.theme='own';save();repaint();$$('[data-theme]').forEach(b=>b.setAttribute('aria-pressed','false'))}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 if(f.classList.contains('login')){const v=$('#gpass').value.trim().toLowerCase();if(!v){$('#gpass').focus();return}
  hash(v).then(h=>{if(h!==school.login.pass){$('.err',f).textContent=t('badPass');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');$('#gpass').select();return}
   memory=v;try{sessionStorage.setItem(inKey,v)}catch(e){}
   const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,gate=f.closest('.gate'),btn=$('button.gold',f);
   btn.innerHTML='✓ '+t('signedIn');btn.classList.add('ok');f.classList.add('done-in');$('.err',f).textContent='';
   const leave=(el,then)=>{el.classList.add('leaving');setTimeout(then,calm?0:550)};
   setTimeout(()=>leave(gate,()=>{
    if(S.stage!=='gate'){render();return}
    S.stage='building';render();setTimeout(()=>leave($('.gate'),()=>{S.stage='ready';render()}),calm?300:3200)}),calm?0:800)});return}
 if(f.classList.contains('enter')){const n=$('#gname').value.trim();if(!n){$('#gname').focus();return}S.name=n;S.stage='building';render();setTimeout(()=>{S.stage='ready';render()},matchMedia('(prefers-reduced-motion:reduce)').matches?300:3200)}
 else if(f.classList.contains('qform')){const v=['q','a','b','c','d'].map(k=>f.elements[k].value.trim());if(v.some(x=>!x)||new Set(v.slice(1).map(x=>x.toLowerCase())).size<4||S.own.length>=100){$('.err',f).textContent=t('needQ');return}S.own.push(v);render();$('.qform [name=q]').focus()}
 else if(f.classList.contains('sendform'))send(f);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#quiz'))$('#quiz').remove();else if($('#game'))shut('game');else if($('#browse'))shut('browse');else closeOverlay()}});
if(S.stage==='building')S.stage='ready';
render();
})();
