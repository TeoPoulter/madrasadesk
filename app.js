const form=document.querySelector('#enquiry-form');
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}})},{threshold:.08});
 document.querySelectorAll('.steps article,.role-grid article,.story,.price-card,.contact-next li').forEach(el=>{el.classList.add('reveal-ready');observer.observe(el)});
}
if(form){
 const started=Date.now();
 // A receipt identifies the first saved payload for a given key. Keep unchanged
 // retries idempotent while letting a corrected enquiry reach the team.
 let previousPayload, key;
 const details = ['name','organisation','message'].map(name=>form.elements.namedItem(name));
 function validateText(field){
  field.setCustomValidity(field.value && !field.value.trim() ? 'Please enter more than spaces.' : '');
 }
 details.forEach(field=>field.addEventListener('input',()=>validateText(field)));
 form.addEventListener('submit',async e=>{
 e.preventDefault();if(form.getAttribute('aria-busy')==='true'||form.querySelector('.form-success'))return;details.forEach(validateText);if(form._showInvalidStep)form._showInvalidStep();if(!form.reportValidity())return;
 const status=document.querySelector('#form-status'),button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Sending…';status.className='';status.textContent='Saving your enquiry securely…';
 let controls=[];
 try{const fields=new FormData(form),values=Object.fromEntries(fields);const interests=fields.getAll('interest');delete values.interest;
 for(const field of details)values[field.name]=values[field.name].trim();
 if(values.package){values.message='Setup: '+values.package+'\n\n'+values.message;delete values.package;}
 if(interests.length)values.message='Interested in: '+interests.join(', ')+'.\n\n'+values.message;
 if(values.discovery)values.message='Found us via: '+values.discovery+'\n\n'+values.message;delete values.discovery;
 const payload=JSON.stringify(values);
 if(payload!==previousPayload){
  key=crypto.randomUUID();
  previousPayload=payload;
 }
 values.requestKey=key;values.elapsed=Math.floor((Date.now()-started)/1000);
 controls=[...form.elements].filter(control=>!control.disabled);
 form.setAttribute('aria-busy','true');
 controls.forEach(control=>control.disabled=true);
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),15000);
 let result;
 try{
  const response=await fetch('https://furqaninstitute.co.uk/madrasadesk/enquiry.php',{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values),signal:controller.signal
  });
  result=await response.json();
  if(!response.ok||typeof result?.reference!=='string'||!result.reference.trim()){
   const reason=!response.ok&&typeof result?.message==='string'?result.message:'';
   throw new Error(reason);
  }
 }finally{
  clearTimeout(timeout);
 }
 const success=document.createElement('div');success.className='form-success';success.tabIndex=-1;success.setAttribute('role','status');
 const icon=document.createElement('span');icon.className='success-icon';icon.textContent='✓';icon.setAttribute('aria-hidden','true');
 const title=document.createElement('h3');title.textContent='JazakAllah khair.';
 const body=document.createElement('p');body.textContent='We’ve received your enquiry and will contact you to arrange a personal walkthrough.';
 const ref=document.createElement('p');ref.className='receipt';ref.textContent='Your reference: '+result.reference;
 success.append(icon,title,body,ref);
 const previousHeight=form.getBoundingClientRect().height;form.style.minHeight=previousHeight+'px';
 if(form.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)await form.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'}).finished.catch(()=>{});
 form.replaceChildren(success);form.removeAttribute('aria-busy');success.focus({preventScroll:true});
 success.scrollIntoView({block:'center',behavior:'instant'});
 if(success.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)success.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
 }catch(err){
  form.removeAttribute('aria-busy');
  controls.forEach(control=>control.disabled=false);
  status.className='error';
  const fallback='We couldn’t confirm your request. Retry with the same details to avoid a duplicate. If you change your answers, we’ll treat it as a new request.';
  status.textContent=(err.name==='Error'&&err.message?err.message:fallback)+' ';
  const email=document.createElement('a');
  email.href='mailto:hello@madrasadesk.co.uk?subject=Madrasa%20Desk%20demo%20enquiry';
  email.textContent='Email Madrasa Desk';
  status.append(email);
  button.disabled=false;button.textContent='Request a demo ↗';status.focus({preventScroll:true});
  status.scrollIntoView({block:'center',behavior:'instant'});
 }
})}

document.querySelectorAll('[data-plan]').forEach(link=>link.addEventListener('click',()=>{const choice=document.querySelector('select[name=package]');if(choice)choice.value=link.dataset.plan;}));

// Motion enhances the page; content remains available without it.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduceMotion.matches && 'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');reveal.unobserve(e.target)}}),{threshold:.12});
 document.querySelectorAll('[data-reveal]').forEach(el=>{el.classList.add('reveal-ready');reveal.observe(el)});
 const stage=document.querySelector('[data-depth]');
 if(stage){let queued=false;const update=()=>{const y=stage.getBoundingClientRect().top;stage.style.setProperty('--tilt',Math.max(0,Math.min(7,y/100))+'deg');queued=false};addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});update()}
}
document.querySelectorAll('[data-colour]').forEach(button=>button.addEventListener('click',()=>{const colors={blue:'#416aa0',green:'#34735f',purple:'#765aa3'};const card=document.querySelector('.identity-card');card.style.setProperty('--accent',colors[button.dataset.colour]);card.dataset.theme=button.dataset.colour;document.querySelectorAll('[data-colour]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))})}));

// Progressive enquiry: the same fields and endpoint, with answers retained between steps.
if(form){
 const steps=[...form.querySelectorAll('.enquiry-step')],back=form.querySelector('#enquiry-back'),next=form.querySelector('#enquiry-next'),submit=form.querySelector('[type=submit]');let step=0;
 const labels=['You','Your teaching','Your priorities','Contact'];
 // Topic shortcuts only add editable text. Keep custom requests intact.
 const topics=form.querySelector('.demo-topics'),message=form.elements.namedItem('message');
 if(topics){
  const buttons=[...topics.querySelectorAll('[data-request]')];
  function updateTopics(){
   for(const button of buttons){
    const text=button.dataset.request;
    button.disabled=message.value.includes(text)||message.value.trimEnd().length+text.length+(message.value.trimEnd()?1:0)>message.maxLength;
   }
  }
  for(const button of buttons)button.addEventListener('click',()=>{
   const before=message.value.trimEnd();
   message.value=(before?before+' ':'')+button.dataset.request;
   message.dispatchEvent(new Event('input',{bubbles:true}));
   message.focus();
  });
  message.addEventListener('input',updateTopics);
  window.addEventListener('pageshow',updateTopics);
  updateTopics();
  topics.hidden=false;
 }
 function validCurrent(){return [...steps[step].querySelectorAll('input,textarea,select')].every(el=>el.reportValidity())}
 function showStep(focus=true){
  steps.forEach((el,i)=>el.hidden=i!==step);back.disabled=step===0;next.hidden=step===3;submit.hidden=step!==3;
  form.querySelector('#enquiry-step-label').textContent=labels[step];const track=form.querySelector('.enquiry-track');track.setAttribute('aria-valuenow',step+1);track.firstElementChild.style.width=((step+1)*25)+'%';
  if(focus){
   const heading=steps[step].querySelector('h4');
   heading.focus({preventScroll:true});
   const top=(document.querySelector('.header')?.getBoundingClientRect().height||0)+12;
   const y=heading.getBoundingClientRect().top;
   if(y<top||y>innerHeight-180)window.scrollBy({top:y-top,behavior:'instant'});
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)steps[step].animate([{opacity:0,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});}
 }
 function sizeSteps(){form.style.setProperty('--step-height','0px');const heights=steps.map(el=>{const hidden=el.hidden;el.hidden=false;const height=el.scrollHeight;el.hidden=hidden;return height});form.style.setProperty('--step-height',(Math.ceil(Math.max(...heights))+2)+'px');}
 sizeSteps();addEventListener('resize',sizeSteps);document.fonts?.ready.then(sizeSteps);

 form._showInvalidStep=()=>{const invalid=steps.findIndex(el=>[...el.querySelectorAll('input,textarea,select')].some(f=>!f.checkValidity()));if(invalid>=0){step=invalid;showStep()}};
 back.onclick=()=>{if(step>0){step--;showStep()}};next.onclick=()=>{if(validCurrent()){step++;showStep()}};
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&step<3){e.preventDefault();next.click()}});
 form.noValidate=true;form.classList.add('enquiry-enhanced');form.querySelector('.enquiry-progress').hidden=false;form.querySelector('.enquiry-controls').hidden=false;showStep(false);
 const query=new URLSearchParams(location.search),plan=query.get('plan');
 if(['Teacher','Madrasa','Tailored'].includes(plan)){
  form.querySelector('[name=package]').value=plan;
  // Only fixed options can transfer from the calculator. All remain editable.
  const band=new Map([['small','Under 30'],['thirty','30–75'],['medium','30–75'],['upper','76–150'],['large','Over 150']]).get(query.get('pupils'));
  if(band&&!form.querySelector('[name=size]:checked')){
   const radio=[...form.querySelectorAll('[name=size]')].find(el=>el.value===band);
   if(radio)radio.checked=true;
  }
  const staff=new Map([['solo','One teacher needs access.'],['team','We need access for 2–10 staff.'],['large','We need access for more than 10 staff.']]).get(query.get('staff'));
  const scope=new Map([['standard','Please show me the standard portal.'],['office','Please show me fee records and staff roles.'],['custom','I’d like to discuss custom work.']]).get(query.get('scope'));
  if(!message.value&&(staff||scope)){
   message.value=[staff,scope].filter(Boolean).join(' ');
   message.dispatchEvent(new Event('input',{bubbles:true}));
  }
 }
}

// Small, genuine brand controls lead into the complete portal designer.
const brandName=document.querySelector('#brand-preview-name'),brandColour=document.querySelector('#brand-preview-colour'),brandLayout=document.querySelector('#brand-preview-layout'),brandCard=document.querySelector('.identity-card');
if(brandName){brandName.addEventListener('input',()=>{document.querySelector('#identity-name').textContent=brandName.value.trim()||'Your madrasa';document.querySelector('.identity-mark').textContent=(brandName.value.trim()||'M').slice(0,1).toUpperCase()});brandColour.addEventListener('input',()=>{brandCard.style.setProperty('--accent',brandColour.value);document.querySelectorAll('[data-colour]').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false')})});brandLayout.addEventListener('change',()=>brandCard.dataset.layout=brandLayout.value);document.querySelectorAll('[data-colour]').forEach(b=>b.addEventListener('click',()=>{brandColour.value={blue:'#416aa0',green:'#34735f',purple:'#765aa3'}[b.dataset.colour]}));}

// Keep native disclosure semantics while animating both opening and closing.
document.querySelectorAll('#questions details').forEach(details=>{
 const summary=details.querySelector('summary');let animation=null,targetOpen=details.open;
 summary.addEventListener('click',event=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  event.preventDefault();const from=details.getBoundingClientRect().height;targetOpen=!targetOpen;
  if(animation){animation.onfinish=null;animation.cancel();}
  details.style.height='';details.style.overflow='hidden';details.open=targetOpen;
  const to=details.getBoundingClientRect().height;details.open=true;
  animation=details.animate([{height:from+'px'},{height:to+'px'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
  animation.onfinish=()=>{details.open=targetOpen;details.style.height='';details.style.overflow='';animation=null;};
 });
});
