/* Madrasa Desk website: menu, name-and-colour preview, prices in local currency, enquiry form. */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* With large text there may be no room for the button beside the logo and the menu: the menu must always stay. */
const bar=$('.header .in');
if(bar&&$('.menu-btn',bar)){const ask=$(':scope>.button',bar),fitBar=()=>{if(!ask)return;bar.classList.remove('no-ask');const parts=[$('.brand',bar),ask,$('.menu-btn',bar)].filter(x=>x.offsetWidth),gap=parseFloat(getComputedStyle(bar).columnGap)||0;if($('.menu-btn',bar).offsetWidth&&parts.reduce((n,x)=>n+x.scrollWidth,gap*(parts.length-1))>bar.clientWidth+1)bar.classList.add('no-ask')};
 fitBar();if('ResizeObserver' in window)new ResizeObserver(fitBar).observe($('.brand',bar));addEventListener('resize',fitBar)}

/* On paper, every question is open. */
addEventListener('beforeprint',()=>$$('details:not([open])').forEach(d=>{d.open=true;d.dataset.shut='1'}));
addEventListener('afterprint',()=>$$('details[data-shut]').forEach(d=>{d.open=false;delete d.dataset.shut}));

/* Phone menu. Where its button shows, the links sit straight after the button in the page, so Tab and a screen reader go into the menu. */
const h=$('.header'),b=$('.menu-btn');
if(h&&b){const nav=$('nav',h),home=nav.nextElementSibling,order=()=>{const after=!!b.offsetWidth;if(after!==(b.nextElementSibling===nav))after?b.after(nav):home.before(nav)};order();addEventListener('resize',order);const set=o=>{h.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu')};
 b.onclick=()=>set(!h.classList.contains('open'));
 $('nav',h).addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&h.classList.contains('open')){set(false);b.focus()}});
 document.addEventListener('click',e=>{if(!h.contains(e.target))set(false)});}

/* Long lists are open on wide screens and folded on phones. Without this script everything simply shows. */
const mobs=$$('details.mob'),narrow=matchMedia('(max-width:620px)');
if(mobs.length){const set=()=>mobs.forEach(d=>d.open=!narrow.matches);set();narrow.addEventListener('change',set);
 addEventListener('beforeprint',()=>mobs.forEach(d=>d.open=true));addEventListener('afterprint',set);
 const jump=()=>{let t;try{t=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch(e){}if(t){const m=t.closest('details.mob');if(m)m.open=true;t.scrollIntoView()}};
 if(narrow.matches)jump()}

/* Who it's for */
const fb=$('.for-b');if(fb){const show=o=>fb.setAttribute('aria-expanded',o);fb.onclick=()=>show(fb.getAttribute('aria-expanded')!=='true');
 document.addEventListener('click',e=>{if(!e.target.closest('.for'))show(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fb.getAttribute('aria-expanded')==='true'){show(false);fb.focus()}})}

/* The visitor's design: kept in this tab only, shared with the sample lesson and offered with the enquiry. */
const KEY='md_design';
const read=()=>{try{return JSON.parse(sessionStorage.getItem(KEY))||{}}catch(e){return {}}};
const save=d=>{try{sessionStorage.setItem(KEY,JSON.stringify({...read(),...d}))}catch(e){}};
const ink=hex=>{const v=hex.slice(1).match(/../g).map(x=>{const c=parseInt(x,16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});return v[0]*.2126+v[1]*.7152+v[2]*.0722>.215?'#10243a':'#ffffff'};
function paint(d){const n=(d.name||'').trim();
 $$('[data-bn]').forEach(e=>e.textContent=n||'Noor Academy');$$('[data-bi]').forEach(e=>e.textContent=((n||'N').match(/[\p{L}\p{N}]/u)||['M'])[0].toUpperCase());
 if(/^#[0-9a-f]{6}$/i.test(d.colour||'')){const s=document.documentElement.style;s.setProperty('--p',d.colour);s.setProperty('--pt',ink(d.colour));$$('.dot').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===d.colour))}}
const start=read();paint(start);
const name=$('#bname');if(name){name.value=start.name||'';name.oninput=()=>{save({name:name.value.trim()});paint(read());bring()}}
$$('.dot').forEach(x=>x.onclick=()=>{save({colour:x.dataset.c});paint(read())});

/* Same numbers in the visitor's currency. ?cur=gbp|usd|eur overrides and is remembered. */
const SYM={gbp:'£',usd:'$',eur:'€'},LBL={gbp:'£ GBP',usd:'$ USD',eur:'€ EUR'};
const EZ=/^Europe\/(Dublin|Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Helsinki|Athens|Luxembourg|Monaco|Malta|Bratislava|Ljubljana|Tallinn|Riga|Vilnius|Zagreb|Nicosia|Sofia|Andorra|San_Marino|Vatican|Busingen)$|^Atlantic\/(Madeira|Canary|Azores)$/;
const GB=/^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)$/;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
/* A page about one country says what people there pay, so its prices start in that currency, unless the visitor has chosen one. */
const HERE=document.body.dataset.cur;
function detect(){const q=(new URLSearchParams(location.search).get('cur')||'').toLowerCase();if(SYM[q]){put('md_cur',q);return q}
 const s=get('md_cur');if(SYM[s])return s;if(SYM[HERE])return HERE;let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 if(GB.test(tz))return 'gbp';if(EZ.test(tz))return 'eur';return tz?'usd':'gbp'}
const nodes=[];(function walk(n){if(n.nodeType===3){if(/£\s?\d/.test(n.nodeValue))nodes.push([n,n.nodeValue]);return}
 if(/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|SELECT)$/.test(n.nodeName)||(n.hasAttribute&&n.hasAttribute('data-gbp')))return;for(let c=n.firstChild;c;c=c.nextSibling)walk(c)})(document.body);
let cur='gbp';
const PDF={'data-offer-pdf':['madrasa-desk-setup-offer','Setup offer'],'data-committee-pdf':['madrasa-desk-committee-guide','For your committee']};
function money(c){cur=c;nodes.forEach(([n,t])=>n.nodeValue=t.replace(/£(?=\s?\d)/g,SYM[c]));
 $$('.cur-switch button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cur===c));
 for(const k in PDF)$$('['+k+']').forEach(a=>{const s=c==='gbp'?'':'-'+c;a.href='assets/'+PDF[k][0]+s+'.pdf';a.download='Madrasa Desk - '+PDF[k][1]+(s?' ('+c.toUpperCase()+')':'')+'.pdf'});
 document.dispatchEvent(new Event('md:money'))}
const found=detect(),anchor=$('.plan-grid,.price-table,.xgrid');
/* UK visitors see pounds with no extra control; everyone else can switch. */
if(anchor&&nodes.length&&found!=='gbp'||anchor&&get('md_cur')){const w=document.createElement('div');w.className='cur-switch';w.setAttribute('role','group');w.setAttribute('aria-label','Show prices in');
 w.innerHTML='<span>Prices in</span>'+Object.keys(LBL).map(k=>`<button type="button" data-cur="${k}">${LBL[k]}</button>`).join('');
 w.onclick=e=>{const x=e.target.closest('button');if(x){put('md_cur',x.dataset.cur);money(x.dataset.cur)}};
 const at=anchor.closest('.tscroll')||anchor;at.parentNode.insertBefore(w,at)}
money(found);

/* Enquiry form */
const form=$('#enquiry-form');
function bring(){const el=$('#bring');if(!el)return;const d=read(),plan=form.elements.package.value,parts=[];
 if(plan&&plan!=='Not sure yet')parts.push(plan+' plan');
 if(d.name||d.tried)parts.push('your design'+(d.name?' for '+d.name:''));
 el.hidden=!parts.length;el.textContent=parts.length?'We’ll include: '+parts.join(' and ')+'. ':'';
 if(parts.length){const x=document.createElement('button');x.type='button';x.textContent='Remove';x.onclick=()=>{form.elements.package.value='Not sure yet';form.dataset.plain='1';el.hidden=true};el.append(x)}}
/* Small helps on every enquiry form. Nothing here is required. */
const MAIL=['gmail.com','hotmail.com','hotmail.co.uk','outlook.com','yahoo.com','yahoo.co.uk','icloud.com','live.co.uk'],OTHER=['ymail.com','email.com','mail.com','live.com'];
/* True when two addresses differ by one wrong, missing, extra or swapped letter. */
function near(a,b){let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)}
function slip(email){const v=email.trim(),at=v.lastIndexOf('@'),d=v.slice(at+1).toLowerCase();if(at<1||MAIL.includes(d)||OTHER.includes(d))return '';const g=MAIL.find(x=>near(d,x));return g?v.slice(0,at+1)+g:''}
const FIT={'Under 30':'Teaching on your own? The Teacher plan is £15 a month. With other teachers, Madrasa is £35 a month.','30–75':'The Madrasa plan is £35 a month, for up to 150 pupils and 10 staff.','76–150':'The Madrasa plan is £35 a month, for up to 150 pupils and 10 staff.','Over 150':'The Madrasa plan is £35 a month for 150 pupils, then £10 a month for each extra 100.'};
/* Two optional questions, so the call starts in the right place. "Before Ramadan" goes away a fortnight before it is expected. */
const RAMADAN=Date.UTC(2027,0,25);
function extras(){const box=$('details.opt',form),when=$('input[name=when]',form);if(!box||!when)return;
 const at=when.closest('fieldset'),starts=['As soon as we can'].concat(Date.now()<RAMADAN?['Before Ramadan']:[],['Later this year','Just looking']),sees=['Registers','Homework','Hifz records','What parents see','Fee records','New families joining'];
 const f=document.createElement('fieldset');f.innerHTML='<legend>When would you like to start? <small>(optional)</small></legend><div class="chips two">'+starts.map(x=>`<label><input type="radio" name="start" value="${x}"><span>${x}</span></label>`).join('')+'</div>';
 const g=document.createElement('fieldset');g.innerHTML='<legend>What should we show you first? <small>(optional, pick any)</small></legend><div class="chips two">'+sees.map(x=>`<label><input type="checkbox" data-see="${x}"><span>${x}</span></label>`).join('')+'</div><input type="hidden" name="see">';
 at.after(f,g);const title=$('summary',box);if(title)title.textContent='Add your number, a good time or what you’d like to see (optional)';
 g.addEventListener('change',()=>{form.elements.see.value=$$('[data-see]:checked',g).map(x=>x.dataset.see).join(', ')})}
/* Near the end of a box, say how much room is left. Something pasted that doesn't fit is cut short by the browser, so say that too. */
function room(el){const most=el.maxLength;if(!(most>0))return;const p=document.createElement('p');p.className='help';p.hidden=true;p.setAttribute('role','status');el.after(p);let cut=false;
 el.addEventListener('paste',e=>{const t=(e.clipboardData||{getData:()=>''}).getData('text').replace(/\r\n/g,'\n');cut=el.value.length-(el.selectionEnd-el.selectionStart)+t.length>most});
 el.addEventListener('input',()=>{const left=most-el.value.length;p.textContent=cut?'That was too long, so the end was left out. There is room for '+most+' characters.':left<=100?left+(left===1?' character':' characters')+' left.':'';p.hidden=!p.textContent;cut=false})}
function helps(){
 const line=(el,cls)=>{const p=document.createElement('p');p.className='help '+cls;p.hidden=true;el.after(p);return p};
 /* A mistyped address means our reply never arrives, so ask. The visitor decides. */
 const mail=form.elements.email,tip=line(mail.closest('label'),'fix');tip.setAttribute('role','status');
 mail.addEventListener('input',()=>{tip.hidden=true});
 /* Shown once any tap in progress has finished, so the form never moves under a finger. */
 let held=false,wait;addEventListener('pointerdown',()=>{held=true},true);['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{held=false},true));
 const reveal=()=>{clearTimeout(wait);wait=setTimeout(()=>{if(held)return reveal();tip.hidden=!slip(mail.value)},300)};
 mail.addEventListener('change',()=>{const s=slip(mail.value);if(!s){tip.hidden=true;return}const b=document.createElement('button');b.type='button';b.textContent=s+'?';b.onclick=()=>{mail.value=s;tip.hidden=true;mail.focus()};tip.replaceChildren('Did you mean ',b);reveal()});
 $$('textarea[maxlength]',form).forEach(room);
 /* A number we couldn't ring back: ask, and never stop the form. */
 const ring=form.elements.phone;if(ring){const q=document.createElement('p');q.className='help fix';q.hidden=true;q.setAttribute('role','status');(ring.closest('label')||ring).after(q);q.textContent='Is this number complete? We’d need it to ring you back.';ring.addEventListener('input',()=>{q.hidden=true});ring.addEventListener('change',()=>{const v=ring.value.trim();q.hidden=!v||(v.match(/\p{Nd}/gu)||[]).length>=7})}
 /* The plan that size usually means, from the prices on service.html. */
 const size=$('input[name=size]',form);
 if(size){const fit=line(size.closest('.chips'),'fits');fit.setAttribute('role','status');const show=()=>{const x=$('input[name=size]:checked',form);fit.textContent=(x&&FIT[x.value]||'').replace(/£/g,SYM[cur]);fit.hidden=!fit.textContent};form.addEventListener('change',e=>{if(e.target.name==='size')show()});document.addEventListener('md:money',show)}
 /* Call times are UK times on most pages: say what 6pm is where the visitor is. */
 const when=$$('input[name=when]',form);
 if(when.length&&!when.some(x=>/local time/.test(x.value)))try{const zone=Intl.DateTimeFormat().resolvedOptions().timeZone,clock=z=>new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',hour12:false}).format(six),six=new Date();
  six.setUTCHours(18,0,0,0);six.setUTCHours(36-parseInt(clock('Europe/London'),10));
  if(zone&&clock(zone)!=='18:00'){const here=line(when[0].closest('.chips'),'here'),day=z=>new Intl.DateTimeFormat('en-GB',{timeZone:z,day:'numeric'}).format(six);here.textContent='6pm in the UK is '+new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'numeric',minute:'2-digit',hour12:true}).format(six).replace(':00','').replace(/\s/,'').replace(/^(0|12)am$/,'midnight').replace(/^(0|12)pm$/,'midday')+(day(zone)!==day('Europe/London')&&clock(zone)!=='00:00'&&clock(zone)!=='24:00'?' the next day':'')+' where you are. If that doesn’t suit, choose “Another time”.';here.hidden=false}}catch(e){}
 const ease=line($('button[type=submit]',form),'ease');ease.textContent='No payment and no obligation. If it isn’t right for you, we’ll say so.';ease.hidden=false}
/* If sending fails, the visitor can email the same answers in one tap. */
function byEmail(){const v=Object.fromEntries(new FormData(form)),body=['Assalamu alaikum,','','Please contact me about a 15-minute call.','','Name: '+v.name,'Madrasa: '+v.organisation,'Pupils: '+v.size.replace('Under 30','Up to 30').replace('30–75','31–75')];
 if(v.package&&v.package!=='Not sure yet')body.push('Plan: '+v.package);if(v.phone)body.push('Phone or WhatsApp: '+v.phone);if(v.when)body.push('Best time: '+v.when);if(v.start)body.push('Would like to start: '+v.start);if(v.see)body.push('Please show us first: '+v.see);if(v.message)body.push('',v.message);
 const a=document.createElement('a');a.href='mailto:hello@madrasadesk.co.uk?subject='+encodeURIComponent('Madrasa Desk call')+'&body='+encodeURIComponent(body.join('\r\n'));a.textContent='Email your answers instead';return a}
/* Answers stay in this tab until the form is sent, so a refresh doesn't lose them. */
const HELD='md_enquiry',SKIP=['leave_empty','package','privacy'];let sent=false;
function recall(){let v={};try{v=JSON.parse(sessionStorage.getItem(HELD))||{}}catch(e){}
 for(const k in v){const el=form.elements[k];if(SKIP.includes(k)||!el||typeof v[k]!=='string')continue;el.value=v[k]}
 const seen=(v.see||'').split(', ');$$('[data-see]',form).forEach(x=>{x.checked=seen.includes(x.dataset.see)});
 if(['phone','when','start','see','message','discovery'].some(k=>v[k])){const d=$('details.opt',form);if(d)d.open=true}
 const keep=()=>{if(sent)return;try{const o=Object.fromEntries(new FormData(form));SKIP.forEach(k=>delete o[k]);sessionStorage.setItem(HELD,JSON.stringify(o))}catch(e){}};form.addEventListener('input',keep);form.addEventListener('change',keep)}
/* Spaces alone are not a name, and an address needs an ending such as .com. */
function tidy(){['name','organisation'].forEach(k=>{const x=form.elements[k];x.value=x.value.trim()});const m=form.elements.email,v=m.value.trim();m.setCustomValidity(/^[^@]+@[^@]+$/.test(v)&&!/\.[^\s.@]{2,}$/.test(v)?'Please add the end of the address, such as .com or .co.uk.':'')}
/* The call time and the start are optional, so a second tap clears them. */
function unpick(){form.elements.email.addEventListener('input',e=>e.target.setCustomValidity(''));const last={};['when','start'].forEach(n=>{last[n]=$('input[name='+n+']:checked',form)});form.addEventListener('click',e=>{const x=e.target;if(!(x.name in last))return;if(x===last[x.name]){x.checked=false;last[x.name]=null;x.dispatchEvent(new Event('change',{bubbles:true}))}else last[x.name]=x})}
if(form){
 const began=Date.now(),status=$('#form-status'),button=$('button[type=submit]',form),plan=new URLSearchParams(location.search).get('plan');
 if(['Teacher','Madrasa','Tailored'].includes(plan))form.elements.package.value=plan;
 $$('[data-plan]').forEach(a=>a.addEventListener('click',()=>{form.elements.package.value=a.dataset.plan;delete form.dataset.plain;bring()}));
 if(start.name&&!form.elements.organisation.value)form.elements.organisation.value=start.name;
 extras();recall();bring();addEventListener('pageshow',bring);
 helps();
 unpick();
 const UNSURE='We couldn’t confirm your enquiry. Your answers are still here. Please try again, or email hello@madrasadesk.co.uk.';
 /* An unchanged retry keeps its key, so nothing is saved twice; corrected details get a new one. */
 let key,last;
 async function send(values){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
  try{const r=await fetch('https://furqaninstitute.co.uk/madrasadesk/enquiry.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values),signal:c.signal});
   let result=null;try{result=JSON.parse(await r.text())}catch(e){if(e.name!=='SyntaxError')throw e}return {ok:r.ok,result}}finally{clearTimeout(t)}}
 form.addEventListener('submit',async e=>{e.preventDefault();if(button.disabled)return;tidy();if(!form.reportValidity())return;
  button.disabled=true;button.textContent='Sending…';status.className='';status.textContent='';
  try{const v=Object.fromEntries(new FormData(form)),d=read(),notes=[];
   /* The spam trap has a name browsers never fill in by themselves; the server knows it as "website". */
   v.website=v.leave_empty||'';delete v.leave_empty;
   if(form.dataset.offer)notes.push('Offer: '+form.dataset.offer);
   if(v.package)notes.push('Plan: '+v.package);
   if(v.phone.trim())notes.push('Phone or WhatsApp: '+v.phone.trim());
   if(v.when)notes.push('Best time for a call: '+v.when+(/local time/.test(v.when)?'':' (UK time)'));
   if(v.start)notes.push('Would like to start: '+v.start);
   if(v.see)notes.push('Show first: '+v.see);
   if(!/^\/(index\.html)?$/.test(location.pathname))notes.push('Sent from: '+location.pathname);
   if(v.discovery)notes.push('Found us via: '+v.discovery);
   if(cur!=='gbp')notes.push('Prices shown in: '+cur.toUpperCase());
   if(!form.dataset.plain&&(d.name||d.tried))notes.push('Their design: '+[d.name,d.colour,d.layout&&d.layout+' layout',d.mode==='solo'?'one teacher':d.mode==='team'?'a team':'',d.features&&d.features.length&&'features: '+d.features.join(', ')].filter(Boolean).join(', '));
   const phone=v.phone.trim();delete v.package;delete v.phone;delete v.when;delete v.start;delete v.see;delete v.discovery;
   v.message=notes.join('\n')+'\n\n'+(v.message.trim()||'(No message added.)');
   const details=JSON.stringify(v);if(details!==last){key=crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));last=details}
   v.requestKey=key;v.elapsed=Math.floor((Date.now()-began)/1000);
   let a;try{a=await send(v)}catch(e){if(e.name==='AbortError')throw e;a={ok:false,result:null}}
   /* The server sometimes answers with a holding page or drops the connection: ask once more with the same key. */
   if(!a.result){await new Promise(r=>setTimeout(r,2500));a=await send(v)}
   const r=a.result;
   if(!a.ok||!r||typeof r.reference!=='string'||!r.reference.trim())throw Object.assign(new Error(!a.ok&&r&&typeof r.message==='string'&&r.message||UNSURE),{shown:true});
   /* A copy for our own enquiry list, once the main receiver has it. */
   document.dispatchEvent(new CustomEvent('md:enquiry',{detail:{requestKey:v.requestKey,name:v.name,organisation:v.organisation,email:v.email,size:v.size,phone,message:v.message}}));
   const ok=document.createElement('div');ok.className='form-success';ok.tabIndex=-1;ok.setAttribute('role','status');
   ok.innerHTML='<span class="success-icon" aria-hidden="true">✓</span><h3>JazakAllah khair. We have your request.</h3><p>We’ll reply to <strong class="to"></strong> from hello@madrasadesk.co.uk to agree a time for your walkthrough. If you don’t see it, please check your junk folder. If that address isn’t right, <a class="wrong">email us</a> with the right one.</p><p>There’s nothing to prepare. If you know your class times and roughly how many pupils and teachers you have, that helps us show you the right thing.</p><p>While you wait, you can <a href="demo.html">try a sample lesson</a> or <a href="service.html">see what each plan includes</a>. Deciding with others? <a href="https://wa.me/?text=Assalamu%20alaikum.%20Prices%20and%20what%20each%20plan%20includes%2C%20for%20our%20committee%3A%20https%3A//madrasadesk.co.uk/service.html" target="_blank" rel="noopener">Send the prices to your committee on WhatsApp</a>.</p><p class="receipt"></p>';
   $('.to',ok).textContent=v.email;$('.to',ok).style.overflowWrap='anywhere';$('.wrong',ok).href='mailto:hello@madrasadesk.co.uk?subject='+encodeURIComponent('Corrected email address, reference '+r.reference);
   $('.receipt',ok).textContent='Your reference: '+r.reference;
   sent=true;try{sessionStorage.removeItem(HELD)}catch(e){}
   form.replaceChildren(ok);ok.focus({preventScroll:true});ok.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});
  }catch(err){status.className='error';status.replaceChildren((err.shown?err.message:UNSURE)+' ',byEmail());button.disabled=false;button.textContent='Ask for a call';status.focus()}
 });
}
/* The film loads only when asked for; phones get the upright one. Without this script the link opens the film. */
$$('.watch').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();const v=document.createElement('video'),up=matchMedia('(max-width:620px)').matches;
 v.controls=v.muted=v.playsInline=v.autoplay=true;v.width=up?720:1440;v.height=up?1080:810;v.setAttribute('aria-label',a.dataset.label||'The real portal: one whole lesson, no sound');v.src=up?a.dataset.phone:a.getAttribute('href');a.replaceWith(v);v.focus();const p=v.play();p&&p.catch(()=>{})}));
/* Sample clips play only while in view, and never for people who prefer less motion. */
$$('video[data-play-in-view]').forEach(v=>{if(calm||!('IntersectionObserver' in window)){v.controls=true;return}
 new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){v.preload='auto';const p=v.play();p&&p.catch(()=>v.controls=true)}else v.pause()}),{threshold:.35}).observe(v)});
})();
