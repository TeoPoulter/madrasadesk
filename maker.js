/* Shared by the free makers. Everything stays in this browser: nothing is sent anywhere. */
var Maker=(function(){'use strict';
var P='md_maker_'+location.pathname.split('/').pop().replace('.html',''),CL='md_class_list';
var get=function(k){try{return localStorage.getItem(k)}catch(e){return null}},put=function(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del=function(k){try{localStorage.removeItem(k)}catch(e){}};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var nice=function(v){var m=v.split(':'),h=+m[0];return (h%12||12)+(m[1]=='00'?'':':'+m[1])+(h<12?'am':'pm')};
var day=function(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v);return m?+m[3]+' '+'JanFebMarAprMayJunJulAugSepOctNovDec'.substr(m[2]*3-3,3)+' '+m[1]:v};
var DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
/* A list of names, one on each line, without the numbers, dots and dashes that come with a pasted list. */
var tidy=function(s){return String(s).split(/\n/).map(function(x){return x.replace(/^\s*(?:[\d\u0660-\u0669\u06F0-\u06F9]{1,3}\s*[.):\-\u2013]\s*|[-\u2013\u2014\u2022\u00b7*]\s*)/,'').replace(/[\s,;\u060c]+$/,'').trim()}).filter(Boolean)};
/* Says what is missing under a box, and goes to it. The words go once something is typed there. */
var ask=function(at,words){var m=document.getElementById('mk-need');if(!m){m=document.createElement('p');m.id='mk-need';m.setAttribute('role','alert')}at.after(m);m.textContent=words;at.focus();at.addEventListener('input',function(){m.textContent=''},{once:true})};
/* A row of boxes for each class or lesson, kept as JSON in a hidden field. */
function rows(box,field,cols,word,blank,change){
 var read=function(){try{var a=JSON.parse(field.value);return Array.isArray(a)?a:[]}catch(e){return []}};
 var write=function(a){field.value=JSON.stringify(a);field.dispatchEvent(new Event('change',{bubbles:true}));change(a)};
 /* What was there before a row was removed, or the list was started again. */
 var gone=null,open=-1,brief=function(r){return cols.filter(function(c,i){return i&&(c.t==='days'?(r.days||[]).length:r[c.k])}).slice(0,3).map(function(c){return c.t==='days'?r.days.join(' '):c.t==='time'?nice(r[c.k]):c.t==='date'?day(r[c.k]):r[c.k]}).join(', ').replace(/(\d{4}), (\d{1,2} \w{3} \d{4})/,'$1 to $2').replace(/([ap]m), (\d[\d:]*[ap]m)/,'$1 to $2')};
 var timed=cols.some(function(c){return c.k=='from'&&c.t=='time'}),late=function(r){return timed&&r.from&&r.to&&r.to<=r.from?'This finishes before it starts. Please check am and pm.':''};
 /* The same teacher or room in two classes whose times overlap on a shared day: say so, and allow it. */
 var same=function(x,y){var n=function(v){return String(v||'').trim().replace(/\s+/g,' ').toLowerCase()};return n(x)&&n(x)===n(y)&&!/^(tbc|tba|[-–—?]+)$/.test(n(x))},end=function(r){return r.to||r.from+'~'};
 var clash=function(r,a){if(!timed||!r.from||late(r))return '';var out=[],said={};a.forEach(function(o){if(o===r||!o.from||late(o)||!(r.from<end(o)&&o.from<end(r)))return;
  var d=DAYS.filter(function(x){return (r.days||[]).indexOf(x)>=0&&(o.days||[]).indexOf(x)>=0});if(!d.length)return;var w=(o.name||'').trim()||'another class',at=' at this time'+(d.length<r.days.length?' on '+d.join(', ').replace(/, (\w+)$/,' and $1'):'')+'.';
  if(!said.t&&same(r.teacher,o.teacher))out.push(said.t=r.teacher.trim()+' is already teaching '+w+at);if(!said.r&&same(r.room,o.room))out.push(said.r=r.room.trim()+' is already used by '+w+at)});return out.join(' ')};
 /* A class with a name and no days can't be on the timetable, so say so. */
 var idle=function(r){return cols.some(function(c){return c.t==='days'})&&(r.name||'').trim()&&!(r.days||[]).length?'No days chosen, so it isn’t on the timetable.':''},note=function(r,a){return [idle(r),clash(r,a)].filter(Boolean).join(' ')};
 function draw(){var a=read();box.innerHTML='<div class="mk-top"><button type="button" class="mk-add">+ Add a '+esc(word.toLowerCase())+'</button>'+(a.length?'<button type="button" class="mk-blank">Start with a blank one</button>':'')+'</div>'+(gone?'<p class="mk-gone" role="status">'+gone.say+' <button type="button" class="mk-undo">Undo</button></p>':'')+'<div class="mk-rows">'+a.map(function(r,i){var n=esc(r[cols[0].k]&&typeof r[cols[0].k]==='string'&&r[cols[0].k]||word+' '+(i+1));
  if(i!==open)return '<button type="button" class="mk-fold" data-open="'+i+'"><span><b>'+n+'</b><small>'+esc(brief(r))+'</small>'+(late(r)||note(r,a)?'<small class="mk-warn">'+esc([late(r),note(r,a)].filter(Boolean).join(' '))+'</small>':'')+'</span><i>Edit</i></button>';
  return '<div class="mk-row" role="group" aria-label="'+esc(word)+' '+(i+1)+'">'+cols.map(function(c){var id=c.k+'-'+i,v=r[c.k];
   if(c.t==='days')return '<fieldset class="full"><legend>'+c.l+'</legend><div class="mk-days">'+DAYS.map(function(d){return '<button type="button" data-i="'+i+'" data-day="'+d+'" aria-pressed="'+((v||[]).indexOf(d)>=0)+'">'+d+'</button>'}).join('')+'</div></fieldset>';
   if(c.t==='long')return '<div class="'+(c.w||'')+'"><label for="'+id+'">'+c.l+'</label><textarea id="'+id+'" data-i="'+i+'" data-k="'+c.k+'" rows="2" autocomplete="off">'+esc(v)+'</textarea></div>';
   return '<div class="'+(c.w||'')+'"><label for="'+id+'">'+c.l+'</label><input id="'+id+'" data-i="'+i+'" data-k="'+c.k+'" type="'+(c.t||'text')+'" value="'+esc(v)+'" placeholder="'+esc(c.p||'')+'" autocomplete="off"></div>'+(timed&&c.k=='to'?'<p class="full mk-warn" role="alert">'+late(r)+'</p>':'')}).join('')+
  (timed?'<p class="full mk-warn mk-clash" role="status">'+esc(note(r,a))+'</p>':'')+'<div class="full mk-end"><button type="button" class="mk-ok">Done</button><button type="button" class="mk-del" data-i="'+i+'">Remove '+n+'</button></div></div>'}).join('')+'</div>'}
 var warn=function(r,a){[['.mk-warn',late(r)],['.mk-clash',note(r,a)]].forEach(function(x){var w=box.querySelector('.mk-row '+x[0]);if(w&&w.textContent!==x[1])w.textContent=x[1]})};
 /* Once something new is typed after clearing the list, the old list can't come back over it. */
 var kept=function(){if(!gone||gone.row)return;gone=null;var n=box.querySelector('.mk-gone');if(n)n.remove()};
 box.addEventListener('input',function(e){var t=e.target;if(!t.dataset.k)return;kept();var a=read();a[+t.dataset.i][t.dataset.k]=t.value;write(a);warn(a[+t.dataset.i],a)});
 box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=read();
  if(b.dataset.day){kept();var r=a[+b.dataset.i],l=r.days||[],k=l.indexOf(b.dataset.day);k<0?l.push(b.dataset.day):l.splice(k,1);r.days=l;b.setAttribute('aria-pressed',k<0);write(a);warn(r,a)}
  else if(b.dataset.open){open=+b.dataset.open;draw();box.querySelector('.mk-row input').focus()}
  else if(b.className==='mk-ok'){var w=open;open=-1;draw();var q=box.querySelector('[data-open="'+w+'"]');if(q)q.focus()}
  else if(b.className==='mk-undo'){var g=gone;gone=null;open=-1;if(g.row)a.splice(Math.min(g.at,a.length),0,g.row);else a=g.was;write(a);draw();box.querySelector('.mk-add').focus()}
  else if(b.className==='mk-blank'){gone={was:a,say:'Your list is cleared.'};open=0;write([blank({})]);draw();box.querySelector('.mk-row input').focus()}
  else if(b.className==='mk-del'){gone={at:+b.dataset.i,say:'Removed.'};gone.row=a.splice(+b.dataset.i,1)[0];open=-1;write(a);draw();box.querySelector('.mk-add').focus()}
  else if(b.className==='mk-add'){gone=null;a.push(blank(a[a.length-1]||{}));open=a.length-1;write(a);draw();box.querySelector('.mk-row input').focus()}});
 field.addEventListener('mk-load',function(){open=-1;gone=null;draw();change(read())});
 draw();change(read())}
/* Rows stretch to fill the sheet, and the letters get bigger when there are fewer of them. */
function fit(){document.querySelectorAll('.sheet').forEach(function(s){var land=/landscape/.test(s.dataset.page||''),n=s.querySelectorAll('table:not(.tg) tbody tr').length,room=land?(s.classList.contains('qg')?96:118):212;if(!n)return;var key=s.querySelector('.qkey');if(key)room-=Math.ceil(key.children.length/4)*5+6;
 var extra=0;if(s.classList.contains('qg'))s.querySelectorAll('td.nm').forEach(function(d){extra+=(Math.ceil((d.textContent.length||1)/24)-1)*5});room-=extra;if(land&&s.querySelector('.nts'))room-=16;
 var most=land?20:20,h=Math.max(5.9,Math.min(most,room/n));s.style.setProperty('--ph',h+'mm');s.style.setProperty('--pf',(h>=11?14:h>=8.5?12.5:11)+'pt')})}
addEventListener('beforeprint',fit);
document.addEventListener('DOMContentLoaded',function(){var form=document.querySelector('form.calc');if(!form)return;
 var els=[].slice.call(form.querySelectorAll('input[id],select[id],textarea[id]')).filter(function(e){return e.type!=='file'&&!e.dataset.k});
 var first={};els.forEach(function(e){first[e.id]=e.value});
 var tell=function(e){['input','change'].forEach(function(n){e.dispatchEvent(new Event(n,{bubbles:true}))});e.dispatchEvent(new Event('mk-load'))};
 var names=form.querySelector('#names,#pp'),note=document.createElement('p');note.className='mk-saved';note.hidden=true;
 note.innerHTML='<span></span><button type="button" class="mk-clear">Clear and start again</button>';form.after(note);
 var clear=note.lastChild,was=null,say=function(t){note.hidden=false;was=null;note.firstChild.textContent=t;clear.textContent='Clear and start again'};
 /* Puts saved answers into the boxes. */
 var fill=function(v){busy=true;els.forEach(function(e){if(typeof v[e.id]==='string')e.value=v[e.id]});els.forEach(tell);busy=false};
 var busy=true,saved=null;try{saved=JSON.parse(get(P)||'null')}catch(e){}
 if(saved){els.forEach(function(e){if(typeof saved[e.id]==='string'&&!(e.placeholder&&/^Ustadh/.test(e.placeholder)&&saved[e.id]===e.placeholder))e.value=saved[e.id]});els.forEach(tell);say('Your last entries are back. They are saved on this device only.')}
 var cls=get(CL);
 if(names&&cls&&!saved&&cls!==names.value){var u=document.createElement('button');u.type='button';u.className='mk-add';u.textContent='Use my class list ('+cls.split('\n').length+' names)';u.onclick=function(){names.value=cls;tell(names);keep({isTrusted:true,target:names});u.remove()};names.after(u)}
 busy=false;
 var keep=function(e){if(busy||!e.isTrusted&&e.target.type!=='hidden')return;var v={};els.forEach(function(x){if(!('today' in x.dataset&&x.value===first[x.id]))v[x.id]=x.value});if(put(P,JSON.stringify(v)))say('Saved on this device only.');
  if(names&&e.target===names){var l=tidy(names.value);if(l.length>1)put(CL,l.join('\n'))}};
 form.addEventListener('input',keep);form.addEventListener('change',keep);
 clear.onclick=function(){if(was){var w=was;fill(w.v);if(w.p)put(P,w.p);if(w.c)put(CL,w.c);say('Your entries are back.');return}
  var old={p:get(P),c:names?get(CL):null,v:{}};els.forEach(function(e){old.v[e.id]=e.value});form.querySelectorAll('.mk-set').forEach(function(x){x.remove()});busy=true;del(P);if(names)del(CL);els.forEach(function(e){e.value=first[e.id]});els.forEach(tell);busy=false;say('Cleared.');was=old;clear.textContent='Undo'};
 /* The same page open in another tab: take its changes, so this tab can't save an older copy over them. */
 addEventListener('storage',function(e){if(e.key!==P)return;var v=null;try{v=JSON.parse(e.newValue||'null')}catch(x){}fill(v?Object.assign({},first,v):first);if(v)say('Updated from your other tab. Saved on this device only.');else note.hidden=true});
 /* Long lists print in batches, and a number outside the range is changed in its box, with a word about it. */
 var page0=location.pathname.split('/').pop().replace('.html',''),most=page0=='class-khatm-planner'?200:60;
 ['names','pp','ls'].forEach(function(i){var t=form.querySelector('textarea#'+i);if(!t)return;var m=document.createElement('p');m.className='mk-warn';m.setAttribute('role','status');t.after(m);
  var count=function(){var n=(i=='ls'?t.value.split('\n').filter(function(x){return x.trim()}):tidy(t.value)).length,top=i=='ls'?40:most,w=i=='ls'?'lessons':'names';m.textContent=n<=top?'':page0=='class-khatm-planner'?'This planner shares a khatm between up to '+top+' names. The last '+(n-top)+(n-top==1?' is':' are')+' not in this plan.':top+' of your '+n+' '+w+' fit in one go. '+(i=='ls'?'Put the rest on a second chart.':'Print these, then paste the rest as a second batch.')};t.addEventListener('input',count);t.addEventListener('change',count);count()});
 form.addEventListener('change',function(e){var t=e.target;if(t.type!='number'||t.value===''||!e.isTrusted)return;var v=+t.value,to=t.max!==''&&v>+t.max?t.max:t.min!==''&&v<+t.min?t.min:null,old=t.parentNode.querySelector('.mk-warn');if(old)old.remove();if(to===null)return;
  t.value=to;var m=document.createElement('p');m.className='mk-warn mk-set';m.setAttribute('role','status');m.textContent='Changed to '+to+', the '+(v>+to?'most':'least')+' this can work with.';t.after(m);t.dispatchEvent(new Event('input',{bubbles:true}));keep({isTrusted:true,target:t})});
 /* Names typed on one line with commas between them: offer to put each on its own line. */
 if(names){var cm=document.createElement('button');cm.type='button';cm.className='mk-add';cm.hidden=true;cm.textContent='Put each name on its own line';names.after(cm);
  var many=function(){cm.hidden=!names.value.split('\n').some(function(x){return x.split(/[,;\u060c]/).filter(function(y){return y.trim()}).length>1})};
  cm.onclick=function(){names.value=names.value.split(/[\n,;\u060c]/).map(function(x){return x.trim()}).filter(Boolean).join('\n');tell(names);keep({isTrusted:true,target:names});names.focus()};names.addEventListener('input',many);names.addEventListener('change',many);many()}
 /* A year typed as 26 means 2026. Checked on leaving the box, because the year passes through 2, 20 and 202 while it is typed. */
 var held=false;addEventListener('pointerdown',function(){held=true},true);['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){held=false},true)});
 /* The words wait until the finger or mouse is up, so the button being pressed doesn't move away. */
 var later=function(t,w){setTimeout(function(){if(held)return later(t,w);var box=t.parentNode;if(!t.isConnected||!box)return;[].forEach.call(box.querySelectorAll('.mk-year'),function(x){x.remove()});if(w)t.after(w)},200)};
 form.addEventListener('focusout',function(e){var t=e.target;if(t.type!='date')return;var m=/^(\d{4})(-\d\d-\d\d)$/.exec(t.value);if(!m||+m[1]>=1950&&+m[1]<2100)return later(t);
  var w=document.createElement('p');w.className='mk-warn mk-set mk-year';w.setAttribute('role','status');if(+m[1]<100){t.value='20'+m[1].slice(2)+m[2];w.textContent='Changed the year to '+t.value.slice(0,4)+'.';t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));keep({isTrusted:true,target:t})}else w.textContent='Please check the year.';later(t,w)});
 /* Nothing to print yet: say so, and go to the box that needs filling. */
 var page=location.pathname.split('/').pop().replace('.html',''),need={'class-khatm-planner':['#names','Add your pupils first.',function(){return names.value.trim()}],'manzil-revision-planner':['#juz','Add the juz first.',function(){return document.querySelector('#s-body tr')}],'qaidah-progress-chart':['#ls','Add your lessons first.',function(){return document.getElementById('ls').value.trim()}],'madrasah-timetable-maker':['','Add a class with its name and days first.',function(){return document.querySelector('.tb')}],'madrasah-lesson-plan':['','Add what you’ll teach first.',function(){return document.querySelector('#s-body tbody tr')}],'madrasah-syllabus-template':['','Add what each level learns first.',function(){return document.querySelector('#s-body tbody tr')}]}[page];
 if(need)document.addEventListener('click',function(e){var b=e.target.closest('#pr,#prd');if(!b||need[2]())return;e.preventDefault();e.stopPropagation();
  var at=need[0]?document.querySelector(need[0]):document.querySelector('.mk-row input');if(!at){var o=document.querySelector('.mk-fold')||document.querySelector('.mk-top .mk-add');o.click();at=document.querySelector('.mk-row input')}
  ask(at,need[1])},true);
 var pr=document.getElementById('pr'),sheet=document.querySelector('.sheet,.certs,.sheets');
 if(pr&&sheet){var bar=document.createElement('div');bar.className='mk-bar';bar.setAttribute('role','group');bar.setAttribute('aria-label','Your sheet');bar.innerHTML='<button type="button">See it</button><button type="button" class="go">Print or save as PDF</button>';
  bar.children[0].onclick=function(){sheet.scrollIntoView({block:'start',behavior:'smooth'})};bar.lastChild.onclick=function(){pr.click()};var add=document.querySelector('.mk-top .mk-add');if(add){var w=document.createElement('button');w.type='button';w.textContent=add.textContent.replace(/ a /,' ');w.onclick=function(){document.querySelector('.mk-top .mk-add').click()};bar.prepend(w);bar.lastChild.textContent='Print or PDF'}document.body.append(bar);document.body.classList.add('has-mk');
  if('IntersectionObserver' in window){var seen={};var io=new IntersectionObserver(function(l){l.forEach(function(x){seen[x.target.tagName]=x.isIntersecting});bar.hidden=!!seen.FOOTER||!!seen.ASIDE});var f=document.querySelector('footer'),a=document.querySelector('aside.end');if(f)io.observe(f);if(a)io.observe(a)}}
});
return {rows:rows,names:tidy,ask:ask,esc:esc,DAYS:DAYS,fit:fit}})();
