/* Haafiz Academy demo portal by Madrasa Desk. Sample data only; changes are kept in this browser. */
(function(){
'use strict';
const KEY='md-haafiz-demo-v1',UKEY='md-haafiz-user-v1';
const S=window.HaafizSeed;
let mem={};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]??null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}},del(k){try{localStorage.removeItem(k)}catch(e){delete mem[k]}}};
function load(){try{const d=JSON.parse(store.get(KEY));if(d&&d.version===1)return d}catch(e){}const d=S.build();store.set(KEY,JSON.stringify(d));return d}
let D=load();
let U=null;try{U=JSON.parse(store.get(UKEY))}catch(e){}
const save=()=>store.set(KEY,JSON.stringify(D));
const saveUser=()=>U?store.set(UKEY,JSON.stringify(U)):store.del(UKEY);

/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TODAY=S.iso(new Date());
const dt=d=>new Date(d+'T12:00:00');
const fmt=(d,o={weekday:'short',day:'numeric',month:'short'})=>dt(d).toLocaleDateString('en-GB',o);
const fmtLong=d=>fmt(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const monthName=m=>new Date(m+'-15T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const money=n=>'₹'+Math.round(n||0).toLocaleString('en-IN');
const thisMonth=TODAY.slice(0,7);
const student=id=>D.students.find(s=>s.id===id);
const cls=id=>D.classes.find(c=>c.id===id);
const prog=id=>D.programmes.find(p=>p.id===id);
const teacher=id=>D.teachers.find(t=>t.id===id);
const fam=id=>D.families.find(f=>f.id===id);
const name=s=>s?s.first+' '+s.last:'';
const initials=s=>(s.first[0]+(s.last[0]||'')).toUpperCase();
const inClass=cid=>D.students.filter(s=>s.classes.includes(cid)).sort((a,b)=>name(a).localeCompare(name(b)));
const inProg=pid=>D.students.filter(s=>s.classes.some(c=>(cls(c)||{}).prog===pid));
const progsOf=s=>[...new Set(s.classes.map(c=>(cls(c)||{}).prog).filter(Boolean))];
const age=s=>{const b=dt(s.dob),n=new Date();let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;return a};
const isHifz=s=>s.classes.some(c=>(cls(c)||{}).prog==='hifz');
const runsOn=(c,d)=>{const w=dt(d).getDay();if(w===0)return false;if(c.id==='c-taj'||/Mon, Wed, Fri/.test(c.days))return[1,3,5].includes(w);return true};
const reg=(d,cid)=>(D.attendance[d]||{})[cid];
const ST={P:['Present','ok'],L:['Late','warn'],A:['Absent','bad'],E:['On leave','info']};
function attStats(sid,cid){const o={P:0,L:0,A:0,E:0,n:0};Object.keys(D.attendance).forEach(d=>{const day=D.attendance[d];Object.keys(day).forEach(c=>{if(cid&&c!==cid)return;const v=day[c][sid];if(v){o[v]++;o.n++}})});o.pct=o.n?Math.round((o.P+o.L)/o.n*100):null;return o}
function famDue(f){return f.children.reduce((a,sid)=>{const s=student(sid);return a+(s?S.feeFor(s,D.classes,D.programmes):0)},0)}
const famPaid=(f,m)=>D.payments.filter(p=>p.family===f.id&&p.month===m).reduce((a,p)=>a+p.amount,0);
const newId=p=>p+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
const prioDays=()=>Object.keys(D.attendance).sort();

/* ---------- toast + modal ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2600)}
const dlg=$('#dlg');
function modal(html){dlg.innerHTML='<div class="dlg-in">'+html+'</div>';if(!dlg.open)dlg.showModal();const f=dlg.querySelector('input:not([type=hidden]),select,textarea');if(f&&matchMedia('(min-width:700px)').matches)f.focus()}
function closeModal(){if(dlg.open)dlg.close()}
dlg.addEventListener('click',e=>{if(e.target===dlg)closeModal()});

/* ---------- shell ---------- */
const NAV={
 office:[['home','Home'],['pupils','Pupils'],['programmes','Programmes and classes'],['registers','Registers'],['lessons','Lessons and practice'],['hifz','Hifz records'],['fees','Fees'],['staff','Staff']],
 teacher:[['home','Today'],['registers','Registers'],['lessons','Lessons and practice'],['mypupils','My pupils'],['hifz','Hifz records']],
 parent:[['home','Overview'],['attendance','Attendance'],['lessons','Lessons and practice'],['hifz','Hifz'],['fees','Fees']]
};
function route(){const h=(location.hash||'#/home').slice(2).split('/');return{view:h[0]||'home',a:h[1]?decodeURIComponent(h[1]):null,b:h[2]?decodeURIComponent(h[2]):null}}
function go(h){if(location.hash==='#/'+h)render();else location.hash='#/'+h}
function me(){if(!U)return null;if(U.role==='teacher')return teacher(U.id);if(U.role==='parent')return fam(U.id);return{name:'Office'}}
function myClasses(){return U&&U.role==='teacher'?D.classes.filter(c=>c.teacher===U.id):D.classes}
function render(){
 const app=$('#app');
 if(!U||!me()){U=null;saveUser();app.innerHTML=viewLogin();document.title='Haafiz Academy portal (demo)';return}
 const r=route();
 let nav=NAV[U.role];
 if(U.role==='teacher'&&!myClasses().some(c=>c.prog==='hifz'))nav=nav.filter(n=>n[0]!=='hifz');
 if(U.role==='parent'&&!me().children.some(id=>isHifz(student(id))))nav=nav.filter(n=>n[0]!=='hifz');
 const active=({pupil:'pupils',mypupils:'mypupils',class:'programmes',programme:'programmes',register:'registers',family:'fees'})[r.view]||r.view;
 const who=U.role==='office'?'Office':U.role==='teacher'?me().name:me().father;
 app.innerHTML=`<header class="top"><div class="brand"><img src="logo-96.png" alt="" width="44" height="44"><div><b>Haafiz Academy</b><span>Portal</span></div></div>
 <div class="who"><span class="role-chip">${esc(U.role==='office'?'Office':U.role==='teacher'?'Teacher':'Parent')}</span>${U.role==='office'?'':`<span class="who-name">${esc(who)}</span>`}<button class="link" data-act="logout">Switch user</button></div></header>
 <nav class="tabs" aria-label="Sections">${nav.map(n=>`<a href="#/${n[0]}" class="${n[0]===active?'on':''}" ${n[0]===active?'aria-current="page"':''}>${esc(n[1])}</a>`).join('')}</nav>
 <main id="main" tabindex="-1">${view(r)}</main>`;
 const t=$('.tabs .on');if(t)t.scrollIntoView({block:'nearest',inline:'center'});
 document.title=($('#main h1')?.textContent||'Portal')+' · Haafiz Academy (demo)';
}
function view(r){
 const role=U.role,v=r.view;
 try{
 if(role==='parent'){return({home:pHome,attendance:pAttendance,lessons:pLessons,hifz:pHifz,fees:pFees}[v]||pHome)(r)}
 const map={home:role==='office'?oHome:tHome,pupils:oPupils,mypupils:tPupils,pupil:vPupil,programmes:oProgrammes,programme:oProgrammes,class:vClass,registers:vRegisters,register:vRegister,lessons:vLessons,hifz:vHifz,fees:oFees,family:vFamily,staff:oStaff};
 if(role==='teacher'&&['pupils','programmes','fees','family','staff'].includes(v))return tHome(r);
 return(map[v]||map.home)(r);
 }catch(e){console.error(e);return`<div class="card"><h1>Something went wrong</h1><p>${esc(e.message)}</p><button class="btn" data-act="reset-ask">Reset the demo</button></div>`}
}

/* ---------- login ---------- */
function viewLogin(){
 return`<div class="login"><img class="login-logo" src="logo.png" alt="Haafiz Academy, Solapur" width="148" height="148"><h1>Haafiz Academy portal</h1>
 <p class="lede">A working demo set up for Haafiz Academy, with sample pupils. Choose who to sign in as.</p>
 <div class="login-grid">
 <button class="login-card" data-act="login" data-role="office"><b>Office</b><span>Pupils, programmes, classes, registers, fees and records</span></button>
 <div class="login-card"><b>Teacher</b><span>Take the register, set lessons and daily practice, record Hifz</span><select id="pick-teacher" aria-label="Choose a teacher">${D.teachers.map(t=>`<option value="${t.id}">${esc(t.name)} · ${esc(t.role)}</option>`).join('')}</select><button class="btn" data-act="login" data-role="teacher">Sign in as this teacher</button></div>
 <div class="login-card"><b>Parent</b><span>See your child’s attendance, lessons, Hifz and fees</span><select id="pick-parent" aria-label="Choose a parent">${D.families.map(f=>`<option value="${f.id}">${esc(f.father)} (${f.children.map(c=>esc(student(c).first)).join(', ')})</option>`).join('')}</select><button class="btn" data-act="login" data-role="parent">Sign in as this parent</button></div>
 </div>
 <p class="small muted">In your real portal everyone has their own username and password, and each parent sees only their own children.</p></div>`;
}

/* ---------- office ---------- */
function oHome(){
 const total=D.students.length;
 const due=D.families.reduce((a,f)=>a+famDue(f),0),paid=D.families.reduce((a,f)=>a+famPaid(f,thisMonth),0);
 const todays=D.classes.filter(c=>runsOn(c,TODAY));
 const taken=todays.filter(c=>reg(TODAY,c.id));
 const recent=D.lessons.slice().sort((a,b)=>b.set.localeCompare(a.set)).slice(0,4);
 return`<div class="hello"><h1>Assalamu alaikum</h1><p>${esc(fmtLong(TODAY))}</p></div>
 <div class="stats"><a class="stat" href="#/pupils"><b>${total}</b><span>Pupils</span></a><a class="stat" href="#/fees"><b>${D.families.length}</b><span>Families</span></a><a class="stat" href="#/staff"><b>${D.teachers.length}</b><span>Teachers</span></a><a class="stat" href="#/fees"><b>${money(paid)}</b><span>of ${money(due)} fees in for ${esc(monthName(thisMonth).split(' ')[0])}</span></a></div>
 <div class="actions"><button class="btn" data-act="pupil-new">Add a pupil</button><a class="btn ghost" href="#/registers">Take a register</a><button class="btn ghost" data-act="lesson-new">Set a lesson</button><button class="btn ghost" data-act="pay-new">Record a payment</button></div>
 <h2>Programmes</h2><div class="prog-grid">${D.programmes.map(p=>`<a class="prog" href="#/programme/${p.id}" style="--c:${p.colour}"><b>${esc(p.name)}</b><span>${inProg(p.id).length} pupils · ${D.classes.filter(c=>c.prog===p.id).length} ${D.classes.filter(c=>c.prog===p.id).length===1?'class':'classes'}</span></a>`).join('')}</div>
 <h2>Today’s registers <span class="count">${taken.length} of ${todays.length} taken</span></h2>
 ${todays.length?`<div class="list">${todays.map(c=>regRow(c,TODAY)).join('')}</div>`:'<p class="muted">No classes today.</p>'}
 <h2>Recently set</h2><div class="list">${recent.map(lessonRow).join('')}</div>`;
}
function regRow(c,d){const r=reg(d,c.id),p=prog(c.prog);const n=inClass(c.id).length;let st;
 if(r){const v=Object.values(r);const pr=v.filter(x=>x==='P'||x==='L').length;st=`<span class="pill ok">Taken · ${pr}/${v.length} in</span>`}else st='<span class="pill">Not taken yet</span>';
 return`<a class="row" href="#/register/${c.id}/${d}"><span class="dot" style="background:${p.colour}"></span><div class="grow"><b>${esc(c.name)}</b><span>${esc(p.short)} · ${esc(c.time)} · ${n} pupils · ${esc(teacher(c.teacher).name)}</span></div>${st}</a>`}
function oPupils(r){
 const q=(r.a||'').toLowerCase(),f=r.b||'all';
 let list=D.students.slice().sort((a,b)=>name(a).localeCompare(name(b)));
 if(f!=='all')list=list.filter(s=>progsOf(s).includes(f));
 if(q)list=list.filter(s=>(name(s)+' '+s.adm+' '+fam(s.family).father).toLowerCase().includes(q));
 return`<div class="head"><h1>Pupils <span class="count">${D.students.length}</span></h1><button class="btn" data-act="pupil-new">Add a pupil</button></div>
 <div class="filters"><input type="search" id="pupil-q" placeholder="Search by name, admission number or parent" value="${esc(r.a||'')}" aria-label="Search pupils">
 <div class="chips">${[['all','All']].concat(D.programmes.map(p=>[p.id,p.short])).map(([id,l])=>`<button class="chip ${f===id?'on':''}" data-act="pupil-filter" data-f="${id}">${esc(l)}</button>`).join('')}</div></div>
 <div class="list">${list.map(pupilRow).join('')||'<p class="muted">No pupils match.</p>'}</div>`;
}
function pupilRow(s){const ps=progsOf(s).map(p=>`<span class="tag" style="--c:${prog(p).colour}">${esc(prog(p).short)}</span>`).join('');
 return`<a class="row" href="#/pupil/${s.id}"><span class="av g-${s.gender}">${esc(initials(s))}</span><div class="grow"><b>${esc(name(s))}</b><span>${esc(s.adm)} · age ${age(s)} · ${esc(fam(s.family).father)}</span><div class="tags">${ps}</div></div><span class="chev" aria-hidden="true">›</span></a>`}
function vPupil(r){
 const s=student(r.a);if(!s)return'<p>Pupil not found.</p>';
 if(U.role==='teacher'&&!s.classes.some(c=>cls(c).teacher===U.id))return'<p>This pupil is not in your classes.</p>';
 const f=fam(s.family),st=attStats(s.id);
 const myLessons=D.lessons.filter(l=>s.classes.includes(l.class)).sort((a,b)=>b.set.localeCompare(a.set)).slice(0,6);
 const office=U.role==='office';
 return`<a class="back" href="#/${office?'pupils':'mypupils'}">‹ Pupils</a>
 <div class="profile"><span class="av big g-${s.gender}">${esc(initials(s))}</span><div><h1>${esc(name(s))}</h1><p>${esc(s.adm)} · age ${age(s)} · ${s.gender==='f'?'Girl':'Boy'}${s.hostel?' · Hostel':''}</p></div>${office?`<button class="btn ghost" data-act="pupil-edit" data-id="${s.id}">Edit</button>`:''}</div>
 <div class="cols">
 <section class="card"><h2>Classes</h2>${s.classes.map(cid=>{const c=cls(cid);return c?`<a class="row tight" href="#/class/${c.id}"><span class="dot" style="background:${prog(c.prog).colour}"></span><div class="grow"><b>${esc(c.name)}</b><span>${esc(prog(c.prog).name)} · ${esc(teacher(c.teacher).name)}</span></div><span class="muted">${attStats(s.id,c.id).pct??'–'}%</span></a>`:''}).join('')}</section>
 <section class="card"><h2>Attendance <span class="count">last 4 weeks</span></h2><div class="big-num">${st.pct??'–'}%</div><p class="muted">${st.P} present · ${st.L} late · ${st.A} absent · ${st.E} on leave</p>${miniCal(s)}</section>
 <section class="card"><h2>Family</h2><p><b>${esc(f.father)}</b> (father)<br>${esc(f.mother)} (mother)<br>${esc(f.phone)}<br>${esc(f.area)}</p>${office?`<a class="link" href="#/family/${f.id}">Family and fees ›</a>`:''}</section>
 <section class="card"><h2>Record</h2><dl class="dl"><dt>Date of birth</dt><dd>${esc(fmt(s.dob,{day:'numeric',month:'long',year:'numeric'}))}</dd><dt>Joined</dt><dd>${esc(fmt(s.joined,{day:'numeric',month:'long',year:'numeric'}))}</dd><dt>Admission no.</dt><dd>${esc(s.adm)}</dd><dt>Notes</dt><dd>${esc(s.notes||'None')}</dd></dl></section>
 </div>
 <section class="card"><h2>Lessons and daily practice</h2>${myLessons.length?myLessons.map(l=>`<div class="row tight"><span class="tag k-${l.type}">${l.type==='lesson'?'Lesson':'Practice'}</span><div class="grow"><b>${esc(l.title)}</b><span>${esc(cls(l.class).name)} · due ${esc(fmt(l.due))}</span></div>${l.done[s.id]?'<span class="pill ok">Done</span>':'<span class="pill">Not yet</span>'}</div>`).join(''):'<p class="muted">Nothing set yet.</p>'}</section>
 ${isHifz(s)?hifzCard(s):''}`;
}
function miniCal(s){const days=prioDays().slice(-24);return`<div class="mcal" aria-label="Attendance by day">${days.map(d=>{const vals=Object.keys(D.attendance[d]||{}).map(c=>D.attendance[d][c][s.id]).filter(Boolean);const v=vals.includes('A')?'A':vals.includes('L')?'L':vals.includes('E')?'E':vals.length?'P':null;return`<span class="mc ${v?ST[v][1]:'none'}" title="${esc(fmt(d))}: ${v?ST[v][0]:'No class'}"></span>`}).join('')}</div><p class="legend"><span class="mc ok"></span>Present <span class="mc warn"></span>Late <span class="mc bad"></span>Absent <span class="mc info"></span>Leave</p>`}
function hifzCard(s){const recs=(D.hifz[s.id]||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));const last=recs[0];
 return`<section class="card"><div class="head"><h2>Hifz record</h2>${U.role!=='parent'?`<button class="btn small" data-act="hifz-new" data-id="${s.id}">Add today’s record</button>`:''}</div>
 ${last?`<div class="hz-now"><div><span>Sabaq</span><b>${esc(last.sabaq)}</b></div><div><span>Sabqi</span><b>${esc(last.sabqi)}</b></div><div><span>Manzil</span><b>${esc(last.manzil)}</b></div></div>`:''}
 <div class="hz-list">${recs.map(h=>`<div class="hz-row"><div class="hz-top"><b>${esc(fmt(h.date))}</b><span class="pill ${h.grade==='Excellent'?'ok':h.grade==='Good'?'info':'warn'}">${esc(h.grade)}</span>${h.mistakes?`<span class="muted small">${h.mistakes} ${h.mistakes===1?'mistake':'mistakes'}</span>`:''}</div><dl class="hz-dl"><dt>Sabaq</dt><dd>${esc(h.sabaq)}</dd><dt>Sabqi</dt><dd>${esc(h.sabqi||'–')}</dd><dt>Manzil</dt><dd>${esc(h.manzil||'–')}</dd></dl>${h.note?`<p class="hz-note">${esc(h.note)}</p>`:''}</div>`).join('')||'<p class="muted">No records yet.</p>'}</div></section>`}
function oProgrammes(r){
 const only=r.view==='programme'?r.a:null;
 const ps=only?D.programmes.filter(p=>p.id===only):D.programmes;
 return`${only?'<a class="back" href="#/programmes">‹ All programmes</a>':''}<div class="head"><h1>${only?esc(prog(only).name):'Programmes and classes'}</h1>${U.role==='office'?`<button class="btn" data-act="class-new" data-prog="${only||''}">Add a class</button>`:''}</div>
 ${only?'':'<p class="muted">Each programme is run separately, with its own classes, teachers, registers, lessons and fees.</p>'}
 ${ps.map(p=>`<section class="card prog-card" style="--c:${p.colour}"><div class="head"><div><h2>${esc(p.name)}</h2><p class="muted">${esc(p.about)}</p></div><span class="fee">${p.fee!=null?money(p.fee)+' a month':'Fee by class'}</span></div>
 ${D.classes.filter(c=>c.prog===p.id).map(c=>`<a class="row tight" href="#/class/${c.id}"><div class="grow"><b>${esc(c.name)}</b><span>${esc(c.days)} · ${esc(c.time)} · ${esc(c.room||'')} · ${esc(teacher(c.teacher).name)}</span></div><span class="muted">${inClass(c.id).length} pupils${c.fee?' · '+money(c.fee):''}</span><span class="chev">›</span></a>`).join('')||'<p class="muted">No classes yet.</p>'}</section>`).join('')}`;
}
function vClass(r){
 const c=cls(r.a);if(!c)return'<p>Class not found.</p>';
 const p=prog(c.prog),kids=inClass(c.id),ls=D.lessons.filter(l=>l.class===c.id).sort((a,b)=>b.set.localeCompare(a.set));
 return`<a class="back" href="#/${U.role==='office'?'programme/'+p.id:'home'}">‹ ${esc(U.role==='office'?p.name:'Today')}</a>
 <div class="head"><div><h1>${esc(c.name)}</h1><p class="muted">${esc(p.name)} · ${esc(c.days)} · ${esc(c.time)} · ${esc(c.room||'')} · ${esc(teacher(c.teacher).name)}</p></div></div>
 <div class="actions"><a class="btn" href="#/register/${c.id}/${TODAY}">Take today’s register</a><button class="btn ghost" data-act="lesson-new" data-class="${c.id}">Set a lesson or practice</button>${U.role==='office'?`<button class="btn ghost" data-act="class-edit" data-id="${c.id}">Edit class</button>`:''}${c.prog==='hifz'?'<a class="btn ghost" href="#/hifz">Hifz records</a>':''}</div>
 <section class="card"><h2>Pupils <span class="count">${kids.length}</span></h2>${kids.map(s=>`<a class="row tight" href="#/pupil/${s.id}"><span class="av g-${s.gender}">${esc(initials(s))}</span><div class="grow"><b>${esc(name(s))}</b><span>${esc(s.adm)}</span></div><span class="muted">${attStats(s.id,c.id).pct??'–'}% attendance</span></a>`).join('')||'<p class="muted">No pupils yet.</p>'}</section>
 <section class="card"><h2>Lessons and practice</h2>${ls.map(lessonRow).join('')||'<p class="muted">Nothing set yet.</p>'}</section>`;
}
function vRegisters(){
 const cs=myClasses();
 const recent=prioDays().filter(d=>d<TODAY).slice(-6).reverse();
 return`<h1>Registers</h1><p class="muted">Tap a class to take or change its register. Parents see the result straight away.</p>
 <h2>Today, ${esc(fmt(TODAY))}</h2>${cs.filter(c=>runsOn(c,TODAY)).map(c=>regRow(c,TODAY)).join('')||'<p class="muted">No classes today.</p>'}
 <h2>Earlier this week</h2>${recent.map(d=>`<h3>${esc(fmt(d))}</h3><div class="list">${cs.filter(c=>runsOn(c,d)).map(c=>regRow(c,d)).join('')}</div>`).join('')}`;
}
function vRegister(r){
 const c=cls(r.a);if(!c)return'<p>Class not found.</p>';const d=r.b||TODAY;
 if(U.role==='teacher'&&c.teacher!==U.id)return'<p>This is not one of your classes.</p>';
 const kids=inClass(c.id),cur=reg(d,c.id)||{};
 const draft=window.__draft&&window.__draft.k===c.id+d?window.__draft.v:Object.assign({},cur);window.__draft={k:c.id+d,v:draft};
 const counts={P:0,L:0,A:0,E:0};kids.forEach(s=>{if(draft[s.id])counts[draft[s.id]]++});
 return`<a class="back" href="#/registers">‹ Registers</a><div class="head"><div><h1>${esc(c.name)}</h1><p class="muted">${esc(prog(c.prog).name)} · ${esc(c.time)} · ${esc(teacher(c.teacher).name)}</p></div>
 <label class="date-pick">Date <input type="date" id="reg-date" value="${d}" max="${TODAY}"></label></div>
 ${!runsOn(c,d)?'<p class="note">This class does not normally run on this day.</p>':''}
 <div class="reg-tools"><button class="btn ghost small" data-act="reg-all">Mark everyone present</button><span class="reg-sum">${counts.P} present · ${counts.L} late · ${counts.A} absent · ${counts.E} leave · ${kids.length-counts.P-counts.L-counts.A-counts.E} not marked</span></div>
 <div class="reg">${kids.map(s=>`<div class="reg-row"><span class="av g-${s.gender}">${esc(initials(s))}</span><b class="grow">${esc(name(s))}</b><div class="seg" role="group" aria-label="${esc(name(s))}">${Object.keys(ST).map(k=>`<button class="seg-b ${draft[s.id]===k?'on '+ST[k][1]:''}" data-act="reg-set" data-s="${s.id}" data-v="${k}" aria-pressed="${draft[s.id]===k}" title="${ST[k][0]}">${k==='E'?'Leave':ST[k][0]}</button>`).join('')}</div></div>`).join('')}</div>
 <div class="savebar"><button class="btn big" data-act="reg-save" data-c="${c.id}" data-d="${d}">${cur&&Object.keys(cur).length?'Update register':'Save register'}</button></div>`;
}
function lessonRow(l){const c=cls(l.class);if(!c)return'';const kids=inClass(c.id);const n=kids.filter(s=>l.done[s.id]).length;
 return`<button class="row" data-act="lesson-open" data-id="${l.id}"><span class="tag k-${l.type}">${l.type==='lesson'?'Lesson':'Practice'}</span><div class="grow"><b>${esc(l.title)}</b><span>${esc(c.name)} · set ${esc(fmt(l.set))} · due ${esc(fmt(l.due))}</span></div><span class="muted">${n}/${kids.length} done</span></button>`}
function vLessons(r){
 const f=r.a||'all';const cs=myClasses();
 let ls=D.lessons.filter(l=>cs.some(c=>c.id===l.class));if(f!=='all')ls=ls.filter(l=>cls(l.class).prog===f);
 ls.sort((a,b)=>b.set.localeCompare(a.set));
 const progs=[...new Set(cs.map(c=>c.prog))];
 return`<div class="head"><h1>Lessons and daily practice</h1><button class="btn" data-act="lesson-new">Set a lesson or practice</button></div>
 <p class="muted">Teachers set Qur’an lessons and daily practice for a class. Parents see them at home and can tick off practice.</p>
 ${progs.length>1?`<div class="chips">${[['all','All']].concat(progs.map(p=>[p,prog(p).short])).map(([id,l])=>`<a class="chip ${f===id?'on':''}" href="#/lessons/${id}">${esc(l)}</a>`).join('')}</div>`:''}
 <div class="list">${ls.map(lessonRow).join('')||'<p class="muted">Nothing set yet.</p>'}</div>`;
}
function vHifz(){
 const cs=myClasses().filter(c=>c.prog==='hifz');
 return`<div class="head"><h1>Hifz records</h1><span class="pill info">Tailored plan feature</span></div>
 <p class="muted">Sabaq, sabqi and manzil for every pupil, every day. Parents see their own child’s record.</p>
 ${cs.map(c=>`<section class="card"><h2>${esc(c.name)} <span class="count">${esc(teacher(c.teacher).name)}</span></h2>${inClass(c.id).map(s=>{const recs=(D.hifz[s.id]||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));const l=recs[0];const todayDone=l&&l.date===TODAY;
 return`<div class="row tight"><a class="grow plain" href="#/pupil/${s.id}"><b>${esc(name(s))}</b><span>${l?'Sabaq '+esc(l.sabaq)+' · '+esc(fmt(l.date)):'No record yet'}</span></a>${l?`<span class="pill ${l.grade==='Excellent'?'ok':l.grade==='Good'?'info':'warn'}">${esc(l.grade)}</span>`:''}<button class="btn small ${todayDone?'ghost':''}" data-act="hifz-new" data-id="${s.id}">${todayDone?'Edit today':'Record today'}</button></div>`}).join('')}</section>`).join('')||'<p class="muted">You don’t teach a Hifz class.</p>'}`;
}
function oFees(r){
 const m=r.a||thisMonth;const months=[...new Set(D.months.concat([thisMonth]))].sort();
 let due=0,paid=0;const rows=D.families.map(f=>{const d=famDue(f),p=famPaid(f,m);due+=d;paid+=p;return{f,d,p,b:d-p}}).sort((a,b)=>b.b-a.b||a.f.name.localeCompare(b.f.name));
 return`<div class="head"><h1>Fees</h1><button class="btn" data-act="pay-new" data-m="${m}">Record a payment</button></div>
 <p class="muted">Family fee records: what each family owes and has paid, month by month. Payments are recorded here; the portal does not take money online.</p>
 <div class="chips">${months.map(x=>`<a class="chip ${x===m?'on':''}" href="#/fees/${x}">${esc(monthName(x))}</a>`).join('')}</div>
 <div class="stats"><div class="stat"><b>${money(due)}</b><span>Due for ${esc(monthName(m))}</span></div><div class="stat"><b>${money(paid)}</b><span>Paid</span></div><div class="stat"><b>${money(due-paid)}</b><span>Still to pay</span></div><div class="stat"><b>${rows.filter(x=>x.b<=0).length}/${rows.length}</b><span>Families paid in full</span></div></div>
 <div class="list">${rows.map(({f,d,p,b})=>`<a class="row" href="#/family/${f.id}"><div class="grow"><b>${esc(f.name)}</b><span>${esc(f.father)} · ${f.children.map(c=>esc(student(c).first)).join(', ')}</span><span>${money(p)} paid of ${money(d)}</span></div><div class="fee-r">${b>0?`<b>${money(b)}</b>`:''}${b<=0?'<span class="pill ok">Paid</span>':p>0?'<span class="pill warn">Part paid</span>':'<span class="pill bad">Not paid</span>'}</div></a>`).join('')}</div>
 <section class="card"><div class="head"><h2>Fee rates</h2><button class="btn small ghost" data-act="rates-edit">Edit rates</button></div><div class="list">${D.programmes.filter(p=>p.fee!=null).map(p=>`<div class="row tight"><div class="grow"><b>${esc(p.name)}</b></div><span>${money(p.fee)} a month</span></div>`).join('')}${D.classes.filter(c=>c.prog==='school').map(c=>`<div class="row tight"><div class="grow"><b>School: ${esc(c.name)}</b></div><span>${money(c.fee)} a month</span></div>`).join('')}</div></section>`;
}
function vFamily(r){
 const f=fam(r.a);if(!f)return'<p>Family not found.</p>';const d=famDue(f);
 const months=[...new Set(D.months.concat([thisMonth]))].sort().reverse();
 return`<a class="back" href="#/fees">‹ Fees</a><div class="head"><div><h1>${esc(f.name)}</h1><p class="muted">${esc(f.father)} and ${esc(f.mother)} · ${esc(f.phone)} · ${esc(f.area)}</p></div><button class="btn" data-act="pay-new" data-f="${f.id}">Record a payment</button></div>
 <section class="card"><h2>Children</h2>${f.children.map(id=>{const s=student(id);return`<a class="row tight" href="#/pupil/${s.id}"><span class="av g-${s.gender}">${esc(initials(s))}</span><div class="grow"><b>${esc(name(s))}</b><span>${progsOf(s).map(p=>esc(prog(p).short)).join(', ')}</span></div><span>${money(S.feeFor(s,D.classes,D.programmes))} a month</span></a>`}).join('')}<div class="row tight total"><b class="grow">Total each month</b><b>${money(d)}</b></div></section>
 <section class="card"><h2>Statement</h2><div class="table-wrap"><table><thead><tr><th>Month</th><th class="num">Due</th><th class="num">Paid</th><th class="num">Balance</th></tr></thead><tbody>${months.map(m=>{const p=famPaid(f,m);return`<tr><td>${esc(monthName(m))}</td><td class="num">${money(d)}</td><td class="num">${money(p)}</td><td class="num">${d-p>0?money(d-p):'–'}</td></tr>`}).join('')}</tbody></table></div>
 <h3>Payments</h3>${D.payments.filter(p=>p.family===f.id).sort((a,b)=>b.date.localeCompare(a.date)).map(p=>`<div class="row tight"><div class="grow"><b>${money(p.amount)}</b><span>${esc(p.mode)} · ${esc(fmt(p.date))} · for ${esc(monthName(p.month))}${p.note?' · '+esc(p.note):''}</span></div></div>`).join('')||'<p class="muted">No payments yet.</p>'}</section>`;
}
function oStaff(){return`<h1>Staff</h1><p class="muted">Each teacher signs in to their own classes only. The office sees everything.</p><div class="list">${D.teachers.map(t=>{const cs=D.classes.filter(c=>c.teacher===t.id);return`<div class="row"><span class="av t">${esc(t.name.split(' ').filter(w=>!/^(Hafiz|Hafiza|Maulana|Aalima|Ustadha|Qari|Mr|Ms)$/.test(w)).map(w=>w[0]).join('').slice(0,2))}</span><div class="grow"><b>${esc(t.name)}</b><span>${esc(t.role)}</span><div class="tags">${cs.map(c=>`<a class="tag" style="--c:${prog(c.prog).colour}" href="#/class/${c.id}">${esc(c.name)}</a>`).join('')}</div></div></div>`}).join('')}</div>`}

/* ---------- teacher ---------- */
function tHome(){
 const t=me(),cs=myClasses();
 const ls=D.lessons.filter(l=>cs.some(c=>c.id===l.class)).sort((a,b)=>b.set.localeCompare(a.set)).slice(0,4);
 return`<div class="hello"><h1>Assalamu alaikum, ${esc(t.name.split(' ').slice(0,2).join(' '))}</h1><p>${esc(fmtLong(TODAY))} · ${esc(t.role)}</p></div>
 <h2>Your classes today</h2>${cs.filter(c=>runsOn(c,TODAY)).map(c=>regRow(c,TODAY)).join('')||'<p class="muted">No classes today.</p>'}
 <div class="actions"><button class="btn" data-act="lesson-new">Set a lesson or practice</button>${cs.some(c=>c.prog==='hifz')?'<a class="btn ghost" href="#/hifz">Record Hifz</a>':''}</div>
 <h2>Your classes</h2>${cs.map(c=>`<a class="row" href="#/class/${c.id}"><span class="dot" style="background:${prog(c.prog).colour}"></span><div class="grow"><b>${esc(c.name)}</b><span>${esc(c.days)} · ${esc(c.time)} · ${inClass(c.id).length} pupils</span></div><span class="chev">›</span></a>`).join('')}
 <h2>Recently set</h2><div class="list">${ls.map(lessonRow).join('')||'<p class="muted">Nothing set yet.</p>'}</div>`;
}
function tPupils(){const cs=myClasses();return`<h1>My pupils</h1>${cs.map(c=>`<section class="card"><h2>${esc(c.name)} <span class="count">${inClass(c.id).length}</span></h2>${inClass(c.id).map(pupilRow).join('')}</section>`).join('')}`}

/* ---------- parent ---------- */
function kid(r){const f=me();let id=U.child&&f.children.includes(U.child)?U.child:f.children[0];return student(id)}
function kidSwitch(){const f=me();if(f.children.length<2)return'';const k=kid();return`<div class="kids">${f.children.map(id=>{const s=student(id);return`<button class="kid ${s.id===k.id?'on':''}" data-act="kid" data-id="${s.id}"><span class="av g-${s.gender}">${esc(initials(s))}</span>${esc(s.first)}</button>`}).join('')}</div>`}
function pHome(){
 const f=me(),s=kid(),st=attStats(s.id);
 const ls=D.lessons.filter(l=>s.classes.includes(l.class)&&l.due>=TODAY).sort((a,b)=>a.due.localeCompare(b.due));
 const due=famDue(f),paid=famPaid(f,thisMonth);
 const h=isHifz(s)?(D.hifz[s.id]||[]).slice().sort((a,b)=>b.date.localeCompare(a.date))[0]:null;
 return`<div class="hello"><h1>Assalamu alaikum, ${esc(f.father.split(' ')[0])}</h1><p>${esc(fmtLong(TODAY))}</p></div>${kidSwitch()}
 <section class="card"><h2>${esc(s.first)} today</h2>${s.classes.map(cid=>{const c=cls(cid);if(!runsOn(c,TODAY))return'';const v=(reg(TODAY,cid)||{})[s.id];return`<div class="row tight"><span class="dot" style="background:${prog(c.prog).colour}"></span><div class="grow"><b>${esc(c.name)}</b><span>${esc(c.time)}</span></div>${v?`<span class="pill ${ST[v][1]}">${ST[v][0]}</span>`:'<span class="pill">Register not taken yet</span>'}</div>`}).join('')||'<p class="muted">No classes today.</p>'}</section>
 <div class="stats"><a class="stat" href="#/attendance"><b>${st.pct??'–'}%</b><span>Attendance, last 4 weeks</span></a><a class="stat" href="#/lessons"><b>${ls.length}</b><span>Lessons and practice due</span></a>${h?`<a class="stat" href="#/hifz"><b class="sm">${esc(h.sabaq)}</b><span>Latest sabaq</span></a>`:''}<a class="stat" href="#/fees"><b>${due-paid>0?money(due-paid):'Paid'}</b><span>${due-paid>0?'Still to pay for '+esc(monthName(thisMonth).split(' ')[0]):'Fees for '+esc(monthName(thisMonth).split(' ')[0])}</span></a></div>
 <section class="card"><h2>Due next</h2>${ls.slice(0,4).map(l=>parentLesson(l,s)).join('')||'<p class="muted">Nothing due. Alhamdulillah.</p>'}</section>`;
}
function parentLesson(l,s){const c=cls(l.class);return`<div class="lesson ${l.done[s.id]?'done':''}"><div class="lesson-h"><span class="tag k-${l.type}">${l.type==='lesson'?'Lesson':'Daily practice'}</span><span class="muted">${esc(c.name)} · due ${esc(fmt(l.due))}</span></div><b>${esc(l.title)}</b><p>${esc(l.detail)}</p><button class="btn small ${l.done[s.id]?'ghost':''}" data-act="p-done" data-id="${l.id}">${l.done[s.id]?'Done ✓ (tap to undo)':'Mark as practised at home'}</button></div>`}
function pAttendance(){const s=kid(),st=attStats(s.id);const days=prioDays().slice(-24).reverse();
 return`<h1>Attendance</h1>${kidSwitch()}<div class="stats"><div class="stat"><b>${st.pct??'–'}%</b><span>Last 4 weeks</span></div><div class="stat"><b>${st.P}</b><span>Present</span></div><div class="stat"><b>${st.L}</b><span>Late</span></div><div class="stat"><b>${st.A}</b><span>Absent</span></div></div>
 <section class="card"><h2>${esc(s.first)}, day by day</h2>${miniCal(s)}<div class="list">${days.map(d=>{const items=s.classes.map(cid=>{const v=(reg(d,cid)||{})[s.id];return v?`<span class="pill ${ST[v][1]}">${esc(cls(cid).name.split(' (')[0])}: ${ST[v][0]}</span>`:''}).join('');return items?`<div class="row tight"><b class="w8">${esc(fmt(d))}</b><div class="grow pills">${items}</div></div>`:''}).join('')}</div></section>`}
function pLessons(){const s=kid();const ls=D.lessons.filter(l=>s.classes.includes(l.class)).sort((a,b)=>b.due.localeCompare(a.due));
 return`<h1>Lessons and practice</h1>${kidSwitch()}<p class="muted">What ${esc(s.first)}’s teachers have set. Tick practice when it’s done at home, and the teacher sees it.</p>${ls.map(l=>parentLesson(l,s)).join('')||'<p class="muted">Nothing set yet.</p>'}`}
function pHifz(){const f=me();const ks=f.children.map(student).filter(isHifz);if(!ks.length)return pHome();let s=kid();if(!isHifz(s))s=ks[0];const sw=ks.length>1?`<div class="kids">${ks.map(k=>`<button class="kid ${k.id===s.id?'on':''}" data-act="kid" data-id="${k.id}"><span class="av g-${k.gender}">${esc(initials(k))}</span>${esc(k.first)}</button>`).join('')}</div>`:`<p class="muted">${esc(name(s))}’s daily Hifz record from ${esc(teacher(cls(s.classes.find(c=>cls(c).prog==='hifz')).teacher).name)}.</p>`;return`<h1>Hifz</h1>${sw}${hifzCard(s)}`}
function pFees(){const f=me(),d=famDue(f);const months=[...new Set(D.months.concat([thisMonth]))].sort().reverse();
 return`<h1>Fees</h1><p class="muted">Your family’s fees at Haafiz Academy. Pay at the office as usual; payments are recorded here.</p>
 <section class="card"><h2>Each month</h2>${f.children.map(id=>{const s=student(id);return`<div class="row tight"><div class="grow"><b>${esc(s.first)}</b><span>${progsOf(s).map(p=>esc(prog(p).short)).join(', ')}</span></div><span>${money(S.feeFor(s,D.classes,D.programmes))}</span></div>`}).join('')}<div class="row tight total"><b class="grow">Total</b><b>${money(d)}</b></div></section>
 <section class="card"><h2>Statement</h2><div class="table-wrap"><table><thead><tr><th>Month</th><th class="num">Due</th><th class="num">Paid</th><th></th></tr></thead><tbody>${months.map(m=>{const p=famPaid(f,m);return`<tr><td>${esc(monthName(m))}</td><td class="num">${money(d)}</td><td class="num">${money(p)}</td><td>${p>=d?'<span class="pill ok">Paid</span>':p>0?'<span class="pill warn">'+money(d-p)+' to pay</span>':'<span class="pill bad">'+money(d)+' to pay</span>'}</td></tr>`}).join('')}</tbody></table></div></section>`}

/* ---------- forms ---------- */
function field(label,html,hint){return`<label class="f"><span>${label}</span>${html}${hint?`<small>${hint}</small>`:''}</label>`}
function pupilForm(s){
 const isNew=!s;s=s||{first:'',last:'',gender:'m',dob:'',family:'',classes:[],hostel:false,notes:''};
 return`<form data-form="pupil" data-id="${s.id||''}"><h2>${isNew?'Add a pupil':'Edit '+esc(name(s))}</h2>
 <div class="two">${field('First name','<input name="first" required maxlength="40" value="'+esc(s.first)+'" autocomplete="off">')}${field('Surname','<input name="last" required maxlength="40" value="'+esc(s.last)+'" autocomplete="off">')}</div>
 <div class="two">${field('Boy or girl',`<select name="gender"><option value="m" ${s.gender==='m'?'selected':''}>Boy</option><option value="f" ${s.gender==='f'?'selected':''}>Girl</option></select>`)}${field('Date of birth','<input type="date" name="dob" required value="'+esc(s.dob)+'" max="'+TODAY+'">')}</div>
 ${field('Family',`<select name="family" id="fam-pick"><option value="__new" ${isNew?'selected':''}>New family</option>${D.families.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(f=>`<option value="${f.id}" ${s.family===f.id?'selected':''}>${esc(f.name)} · ${esc(f.father)}</option>`).join('')}</select>`)}
 <div id="fam-new" ${isNew?'':'hidden'}><div class="two">${field('Father’s name','<input name="father" maxlength="60">')}${field('Mother’s name','<input name="mother" maxlength="60">')}</div><div class="two">${field('Phone','<input name="phone" maxlength="20" inputmode="tel" placeholder="+91">')}${field('Area','<input name="area" maxlength="60" placeholder="e.g. Ravivar Peth">')}</div></div>
 <fieldset class="f"><legend>Classes</legend>${D.programmes.map(p=>`<div class="cl-group"><b>${esc(p.name)}</b>${D.classes.filter(c=>c.prog===p.id).map(c=>`<label class="check"><input type="checkbox" name="classes" value="${c.id}" ${s.classes.includes(c.id)?'checked':''}> ${esc(c.name)}</label>`).join('')}</div>`).join('')}</fieldset>
 <label class="check"><input type="checkbox" name="hostel" ${s.hostel?'checked':''}> Stays in the hostel</label>
 ${field('Notes','<textarea name="notes" rows="2" maxlength="300">'+esc(s.notes)+'</textarea>','Medical needs, collection arrangements and so on.')}
 <p class="err" hidden></p><div class="dlg-foot"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">${isNew?'Add pupil':'Save changes'}</button></div></form>`;
}
function lessonForm(cid){const cs=myClasses();
 return`<form data-form="lesson"><h2>Set a lesson or practice</h2>
 ${field('Class',`<select name="class" required>${cs.map(c=>`<option value="${c.id}" ${c.id===cid?'selected':''}>${esc(c.name)} · ${esc(prog(c.prog).short)}</option>`).join('')}</select>`)}
 ${field('Type','<select name="type"><option value="practice">Daily practice</option><option value="lesson">Lesson</option></select>')}
 ${field('Title','<input name="title" required maxlength="80" placeholder="e.g. Para 3, ruku 4">')}
 ${field('What to do','<textarea name="detail" rows="3" maxlength="400" placeholder="e.g. Read twice daily from the mushaf with a parent listening."></textarea>')}
 ${field('Due','<input type="date" name="due" required value="'+S.iso(S.addDays(new Date(),2))+'" min="'+TODAY+'">')}
 <p class="err" hidden></p><div class="dlg-foot"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">Set it</button></div></form>`}
function hifzForm(sid){const s=student(sid);const recs=(D.hifz[sid]||[]);const t=recs.find(h=>h.date===TODAY);const last=recs.slice().sort((a,b)=>b.date.localeCompare(a.date))[0]||{};const v=t||{};
 return`<form data-form="hifz" data-id="${sid}"><h2>Hifz record: ${esc(name(s))}</h2><p class="muted">${esc(fmtLong(TODAY))}${last.sabaq&&!t?' · last sabaq '+esc(last.sabaq):''}</p>
 ${field('Sabaq (new lesson)','<input name="sabaq" required maxlength="60" value="'+esc(v.sabaq||'')+'" placeholder="e.g. Al-Mulk 11–16">')}
 ${field('Sabqi (recent revision)','<input name="sabqi" maxlength="60" value="'+esc(v.sabqi||last.sabqi||'')+'" placeholder="e.g. Juz 29, pages 3–5">')}
 ${field('Manzil (older revision)','<input name="manzil" maxlength="60" value="'+esc(v.manzil||last.manzil||'')+'" placeholder="e.g. Juz 30">')}
 <div class="two">${field('Result',`<select name="grade">${['Excellent','Good','Needs revision'].map(g=>`<option ${v.grade===g?'selected':''}>${g}</option>`).join('')}</select>`)}${field('Mistakes','<input type="number" name="mistakes" min="0" max="50" value="'+(v.mistakes??0)+'">')}</div>
 ${field('Note for parents','<input name="note" maxlength="120" value="'+esc(v.note||'')+'" placeholder="Optional">')}
 <p class="err" hidden></p><div class="dlg-foot"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">Save record</button></div></form>`}
function payForm(fid,m){
 return`<form data-form="pay"><h2>Record a payment</h2>
 ${field('Family',`<select name="family" required id="pay-fam">${D.families.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(f=>`<option value="${f.id}" ${f.id===fid?'selected':''}>${esc(f.name)} · ${esc(f.father)}</option>`).join('')}</select>`)}
 <div class="two">${field('For month',`<select name="month">${[...new Set(D.months.concat([thisMonth]))].sort().reverse().map(x=>`<option value="${x}" ${x===(m||thisMonth)?'selected':''}>${esc(monthName(x))}</option>`).join('')}</select>`)}${field('Amount (₹)','<input type="number" name="amount" required min="1" max="200000" step="1" id="pay-amt">')}</div>
 <div class="two">${field('Paid by','<select name="mode"><option>Cash</option><option>UPI</option><option>Bank transfer</option><option>Cheque</option></select>')}${field('Date','<input type="date" name="date" required value="'+TODAY+'" max="'+TODAY+'">')}</div>
 ${field('Note','<input name="note" maxlength="80" placeholder="Optional, e.g. receipt number">')}
 <p class="hint" id="pay-hint"></p><p class="err" hidden></p><div class="dlg-foot"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">Save payment</button></div></form>`}
function classForm(c,pid){const isNew=!c;c=c||{prog:pid||'deen',name:'',teacher:'t1',days:'Mon–Sat',time:'',room:'',fee:''};
 return`<form data-form="class" data-id="${c.id||''}"><h2>${isNew?'Add a class':'Edit '+esc(c.name)}</h2>
 ${field('Programme',`<select name="prog">${D.programmes.map(p=>`<option value="${p.id}" ${p.id===c.prog?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`)}
 ${field('Class name','<input name="name" required maxlength="60" value="'+esc(c.name)+'" placeholder="e.g. Naazera C">')}
 ${field('Teacher',`<select name="teacher">${D.teachers.map(t=>`<option value="${t.id}" ${t.id===c.teacher?'selected':''}>${esc(t.name)}</option>`).join('')}</select>`)}
 <div class="two">${field('Days','<input name="days" maxlength="40" value="'+esc(c.days)+'">')}${field('Time','<input name="time" maxlength="40" value="'+esc(c.time)+'" placeholder="e.g. 5:00–6:30pm">')}</div>
 <div class="two">${field('Room','<input name="room" maxlength="40" value="'+esc(c.room||'')+'">')}${field('Monthly fee (school classes)','<input type="number" name="fee" min="0" max="100000" value="'+esc(c.fee||'')+'">')}</div>
 <p class="err" hidden></p><div class="dlg-foot"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">${isNew?'Add class':'Save'}</button></div></form>`}
function ratesForm(){return`<form data-form="rates"><h2>Fee rates (₹ a month)</h2>${D.programmes.filter(p=>p.fee!=null).map(p=>field(esc(p.name),`<input type="number" name="p_${p.id}" min="0" max="100000" value="${p.fee}">`)).join('')}${D.classes.filter(c=>c.prog==='school').map(c=>field('School: '+esc(c.name),`<input type="number" name="c_${c.id}" min="0" max="100000" value="${c.fee||0}">`)).join('')}<div class="dlg-foot"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">Save rates</button></div></form>`}
function lessonModal(id){const l=D.lessons.find(x=>x.id===id);if(!l)return;const c=cls(l.class),kids=inClass(c.id);const can=U.role==='office'||c.teacher===U.id;
 modal(`<h2>${esc(l.title)}</h2><p class="muted">${l.type==='lesson'?'Lesson':'Daily practice'} · ${esc(c.name)} · set ${esc(fmt(l.set))} by ${esc(teacher(l.by).name)} · due ${esc(fmt(l.due))}</p><p>${esc(l.detail)}</p>
 <h3>Who has done it <span class="count">${kids.filter(s=>l.done[s.id]).length}/${kids.length}</span></h3><div class="done-list">${kids.map(s=>`<label class="check"><input type="checkbox" data-act="l-tick" data-l="${l.id}" data-s="${s.id}" ${l.done[s.id]?'checked':''} ${can?'':'disabled'}> ${esc(name(s))}</label>`).join('')}</div>
 <div class="dlg-foot">${can?`<button class="btn ghost danger" data-act="lesson-del" data-id="${l.id}">Delete</button>`:''}<button class="btn" data-act="close">Done</button></div>`)}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(b.tagName==='INPUT')return;
 switch(a){
 case'login':{const role=b.dataset.role;U={role};if(role==='teacher')U.id=$('#pick-teacher').value;if(role==='parent')U.id=$('#pick-parent').value;saveUser();location.hash='#/home';render();window.scrollTo(0,0);break}
 case'logout':U=null;saveUser();location.hash='';render();break;
 case'close':closeModal();break;
 case'pupil-new':modal(pupilForm());break;
 case'pupil-edit':modal(pupilForm(student(b.dataset.id)));break;
 case'pupil-filter':go('pupils/'+encodeURIComponent($('#pupil-q').value)+'/'+b.dataset.f);break;
 case'lesson-new':modal(lessonForm(b.dataset.class));break;
 case'lesson-open':lessonModal(b.dataset.id);break;
 case'lesson-del':{D.lessons=D.lessons.filter(l=>l.id!==b.dataset.id);save();closeModal();render();toast('Deleted');break}
 case'hifz-new':modal(hifzForm(b.dataset.id));break;
 case'pay-new':modal(payForm(b.dataset.f,b.dataset.m));payHint();break;
 case'class-new':modal(classForm(null,b.dataset.prog));break;
 case'class-edit':modal(classForm(cls(b.dataset.id)));break;
 case'rates-edit':modal(ratesForm());break;
 case'reg-set':{const dft=window.__draft.v;dft[b.dataset.s]=b.dataset.v;keepScroll(render);break}
 case'reg-all':{const r=route();inClass(r.a).forEach(s=>{if(!window.__draft.v[s.id]||window.__draft.v[s.id]==='A')window.__draft.v[s.id]='P'});keepScroll(render);break}
 case'reg-save':{const c=b.dataset.c,d=b.dataset.d,dft=window.__draft.v;const kids=inClass(c);const missing=kids.filter(s=>!dft[s.id]).length;
  if(missing){toast(missing+' '+(missing===1?'pupil is':'pupils are')+' not marked yet');break}
  D.attendance[d]=D.attendance[d]||{};D.attendance[d][c]=Object.assign({},dft);save();window.__draft=null;go('registers');toast('Register saved. Parents can see it now.');break}
 case'kid':U.child=b.dataset.id;saveUser();render();break;
 case'p-done':{const l=D.lessons.find(x=>x.id===b.dataset.id),s=kid();if(l.done[s.id])delete l.done[s.id];else l.done[s.id]=true;save();keepScroll(render);toast(l.done[s.id]?'Marked as done. The teacher can see it.':'Unmarked');break}
 case'reset-ask':modal(`<h2>Reset the demo?</h2><p>This puts the sample pupils, registers, lessons, Hifz records and fees back as they started, on this device.</p><div class="dlg-foot"><button class="btn ghost" data-act="close">Cancel</button><button class="btn danger" data-act="reset">Reset</button></div>`);break;
 case'reset':store.del(KEY);D=load();closeModal();U=null;saveUser();location.hash='';render();toast('Demo reset');break;
 }
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.act==='l-tick'){const l=D.lessons.find(x=>x.id===t.dataset.l);if(t.checked)l.done[t.dataset.s]=true;else delete l.done[t.dataset.s];save();render();lessonModal(l.id);return}
 if(t.id==='fam-pick'){$('#fam-new').hidden=t.value!=='__new';return}
 if(t.id==='reg-date'){window.__draft=null;const r=route();go('register/'+r.a+'/'+t.value);return}
 if(t.id==='pay-fam'||t.name==='month')payHint();
});
document.addEventListener('input',e=>{if(e.target.id==='pupil-q'){clearTimeout(window.__qt);window.__qt=setTimeout(()=>{const r=route();const pos=e.target.selectionStart;history.replaceState(null,'','#/pupils/'+encodeURIComponent(e.target.value)+'/'+(r.b||'all'));render();const q=$('#pupil-q');if(q){q.focus();q.setSelectionRange(pos,pos)}},200)}});
function payHint(){const f=fam($('#pay-fam')?.value);if(!f)return;const m=$('[data-form=pay] [name=month]').value;const d=famDue(f),p=famPaid(f,m);$('#pay-hint').textContent=`${monthName(m)}: ${money(d)} due, ${money(p)} paid, ${money(Math.max(0,d-p))} to pay.`;const a=$('#pay-amt');if(a&&!a.value)a.value=Math.max(0,d-p)||''}
function keepScroll(fn){const y=window.scrollY;fn();window.scrollTo(0,y)}
document.addEventListener('submit',e=>{
 const fm=e.target.closest('form[data-form]');if(!fm)return;e.preventDefault();
 const F=new FormData(fm),g=k=>(F.get(k)||'').toString().trim();const err=m=>{const p=fm.querySelector('.err');p.textContent=m;p.hidden=false};
 const kind=fm.dataset.form;
 if(kind==='pupil'){
  const classes=F.getAll('classes');if(!g('first')||!g('last'))return err('Please add a first name and surname.');if(!g('dob'))return err('Please add a date of birth.');if(!classes.length)return err('Choose at least one class.');
  let fid=g('family');
  if(fid==='__new'){if(!g('father')&&!g('mother'))return err('Please add a parent’s name for the new family.');fid=newId('f');D.families.push({id:fid,name:g('last')+' family',father:g('father')||g('mother'),mother:g('mother')||'',phone:g('phone')||'',area:g('area')?g('area')+', Solapur':'Solapur',children:[]})}
  let s=fm.dataset.id?student(fm.dataset.id):null;
  if(!s){const n=D.students.length+1;s={id:newId('s'),adm:'HA-'+TODAY.slice(0,4)+'-'+String(n).padStart(3,'0'),joined:TODAY};D.students.push(s)}
  else if(s.family!==fid){const old=fam(s.family);if(old)old.children=old.children.filter(c=>c!==s.id)}
  Object.assign(s,{first:g('first'),last:g('last'),gender:g('gender'),dob:g('dob'),family:fid,classes,hostel:F.get('hostel')==='on',notes:g('notes')});
  const f=fam(fid);if(!f.children.includes(s.id))f.children.push(s.id);
  save();closeModal();go('pupil/'+s.id);toast(fm.dataset.id?'Saved':'Pupil added. They’re on their class registers now.');return}
 if(kind==='lesson'){if(!g('title'))return err('Please add a title.');if(g('due')<TODAY)return err('The due date can’t be in the past.');const c=cls(g('class'));
  D.lessons.push({id:newId('l'),class:c.id,type:g('type'),title:g('title'),detail:g('detail'),set:TODAY,due:g('due'),done:{},by:U.role==='teacher'?U.id:c.teacher});save();closeModal();render();toast('Set. Parents in '+c.name+' can see it now.');return}
 if(kind==='hifz'){if(!g('sabaq'))return err('Please add the sabaq.');const sid=fm.dataset.id;const list=D.hifz[sid]=D.hifz[sid]||[];const s=student(sid);
  const rec={date:TODAY,sabaq:g('sabaq'),sabqi:g('sabqi'),manzil:g('manzil'),grade:g('grade'),mistakes:Math.max(0,parseInt(g('mistakes')||'0',10)||0),note:g('note'),by:U.role==='teacher'?U.id:cls(s.classes.find(c=>cls(c).prog==='hifz')).teacher};
  const i=list.findIndex(h=>h.date===TODAY);if(i>=0)list[i]=rec;else list.push(rec);save();closeModal();render();toast('Hifz record saved for '+s.first);return}
 if(kind==='pay'){const amt=parseInt(g('amount'),10);if(!(amt>0))return err('Please enter an amount.');if(g('date')>TODAY)return err('The date can’t be in the future.');
  D.payments.push({id:newId('p'),family:g('family'),month:g('month'),amount:amt,mode:g('mode'),date:g('date'),note:g('note')});if(!D.months.includes(g('month')))D.months.push(g('month'));save();closeModal();render();toast(money(amt)+' recorded for the '+fam(g('family')).name);return}
 if(kind==='class'){if(!g('name'))return err('Please add a class name.');let c=fm.dataset.id?cls(fm.dataset.id):null;if(!c){c={id:newId('c')};D.classes.push(c)}
  Object.assign(c,{prog:g('prog'),name:g('name'),teacher:g('teacher'),days:g('days')||'Mon–Sat',time:g('time'),room:g('room'),fee:g('prog')==='school'?(parseInt(g('fee'),10)||0):undefined});save();closeModal();go('class/'+c.id);toast('Class saved');return}
 if(kind==='rates'){D.programmes.forEach(p=>{if(p.fee!=null){const v=parseInt(g('p_'+p.id),10);if(v>=0)p.fee=v}});D.classes.filter(c=>c.prog==='school').forEach(c=>{const v=parseInt(g('c_'+c.id),10);if(v>=0)c.fee=v});save();closeModal();render();toast('Fee rates saved');return}
});
window.addEventListener('hashchange',()=>{if(route().view!=='register')window.__draft=null;render();const m=$('#main');if(m)m.focus({preventScroll:true});window.scrollTo(0,0)});
render();
})();
