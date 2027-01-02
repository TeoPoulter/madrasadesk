// The live call helper: writes down what the other side says, translates it and shows the prepared answer.
// Nothing about any client is in this file. It opens the locked sheets with the share page's key. See README.md.
import {build,entries,instant} from './match.js';
const $=s=>document.querySelector(s);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

/* ---- open the locked call sheets, the same way the share page does ---- */
async function sheets(){const raw=localStorage.getItem('mdk');if(!raw)throw new Error('signin');
 const key=await crypto.subtle.importKey('raw',b64(raw),'AES-GCM',false,['decrypt']);
 const get=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw new Error('missing');return new Uint8Array(await r.arrayBuffer());};
 const k=await get('../log/key.bin');let pk;try{pk=await crypto.subtle.decrypt({name:'AES-GCM',iv:k.slice(0,12)},key,k.slice(12));}catch(e){throw new Error('signin');}
 const priv=await crypto.subtle.importKey('pkcs8',pk,{name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
 const u=await get('../calls/all.bin'),pub=await crypto.subtle.importKey('raw',u.slice(0,65),{name:'ECDH',namedCurve:'P-256'},false,[]);
 const h=await crypto.subtle.importKey('raw',await crypto.subtle.deriveBits({name:'ECDH',public:pub},priv,256),'HKDF',false,['deriveKey']);
 const aes=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(0),info:new TextEncoder().encode('madrasadesk-changelog-v1')},h,{name:'AES-GCM',length:256},false,['decrypt']);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(65,77)},aes,u.slice(77)))).clients;}

/* ---- translation (Google's free endpoint, no key) ---- */
const cache=new Map();
function translate(text,to){const id=to+'|'+text;if(!cache.has(id)){const p=(async()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);
  try{const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl='+(to==='en'?'auto':'en')+'&tl='+to+'&dt=t&dt=rm&q='+encodeURIComponent(text),{signal:c.signal,referrerPolicy:'no-referrer'});
   if(!r.ok)throw new Error('http '+r.status);const parts=(await r.json())[0]||[];
   return{out:parts.map(x=>x[0]||'').join(''),fromRoman:parts.map(x=>x[3]||'').join(' ').trim(),toRoman:parts.map(x=>x[2]||'').join(' ').trim()};}finally{clearTimeout(t);}})();
  p.catch(()=>cache.delete(id));cache.set(id,p);}return cache.get(id);}

/* ---- what is on screen ---- */
let client=null,all=[],find=null,quick=null,shown=null,step=0;
const STATE=(text,cls='')=>{$('#status').textContent=text;$('#dot').className=cls;};
const ext=u=>/^https:\/\/(portal\.)?madrasadesk\.co\.uk\/(?!share\/)/.test(u)?'client-show':'_blank';
const links=(box,list)=>box.replaceChildren(...list.map(([label,who,url])=>{const a=el('a',label+(who?' · '+who:''),'lk');a.href=url;a.target=ext(url);if(a.target==='_blank')a.rel='noopener';return a;}));
async function urdu(text,box,span,still){box.hidden=true;try{const t=await translate(text,'ur');if(!still())return;span.textContent=t.toRoman||t.out;box.hidden=false;}catch(e){}}
// The answers on screen, newest first. The big box is the held one, or else the newest; the rest sit under it.
let cards=[],held=null;
const MAIN=()=>held||cards[0]||null;
// A long answer gets smaller lettering, so the box itself never changes size.
function fit(){const w=$('#words'),say=$('#say');let n=30;say.style.setProperty('--say',n+'px');while(n>20&&w.scrollHeight>w.clientHeight)say.style.setProperty('--say',--n+'px');w.scrollTop=0;}
new ResizeObserver(()=>document.documentElement.style.setProperty('--hh',$('header').offsetHeight+'px')).observe($('header'));
function render(){const x=MAIN(),box=$('#box');
 if(!x){box.hidden=true;shown=null;}
 else if(x!==shown||box.hidden){box.hidden=false;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');shown=x;$('#price').textContent=x.price||'';$('#q').textContent=x.q;$('#say').textContent=x.say;
  $('#tag').textContent=client.client.tags[x.tag]||'';$('#care').textContent=x.care?'Careful: '+x.care:'';links($('#links'),x.links);fit();urdu(x.say,$('#sayur'),$('#sayro'),()=>shown===x);}
 box.classList.toggle('held',!!held);$('#pin').setAttribute('aria-pressed',!!held);$('#pin').textContent=held?'Held (H to let go)':'Hold (H)';
 $('#stack').replaceChildren(...cards.filter(c=>c!==x).slice(0,3).map(c=>{const d=el('article',null,'mini');
  const open=el('button',null,'open');open.append(el('span',c.q,'mq'));if(c.price)open.append(el('strong',c.price));open.append(el('span',c.say,'ms'));
  // Opening a small box moves the hold to it, if something was held.
  open.onclick=()=>{if(held)held=c;cards=[c,...cards.filter(y=>y!==c)];render();};
  const shut=el('button','✕','shut');shut.setAttribute('aria-label','Remove: '+c.q);shut.onclick=()=>drop(c);d.append(open,shut);return d;}));}
// A looser match never takes over the big box: it goes underneath, and fills the big box only when that is empty.
function offer(x){if(cards.includes(x))return;const main=MAIN();cards=(main?[main,x,...cards.filter(c=>c!==main)]:[x,...cards]).slice(0,6);render();}
// Within one stretch of speech each subject comes up once, so a long sentence can't keep swapping the big box.
// Each stretch has its own list, which its translation carries too, so closing or opening a box mid-sentence sticks.
let said=new Set();
function fresh(list,seen){const n=list.filter(x=>!seen.has(x));n.forEach(x=>seen.add(x));return n;}
// Puts these at the front. Hearing the same words again doesn't shuffle or flash them.
function push(list){if(!list.length)return;const front=cards.slice(0,list.length);if(list.every(x=>x===held||front.includes(x))){mark(false);return;}
 cards=[...list,...cards.filter(c=>!list.includes(c))].slice(0,6);if(held&&!cards.includes(held))cards.push(held);render();}
function drop(x){cards=cards.filter(c=>c!==x);if(held===x)held=null;render();}
function clearCards(){said=new Set();cards=[];held=null;render();}
function hold(){held=held?null:MAIN();if(held)mark(false);render();}
function answer(x,others=[]){push([x]);alts(others);}
function alts(list){$('#alts').replaceChildren(...list.filter(x=>x!==shown).slice(0,3).map(x=>{const b=el('button',x.q);b.onclick=()=>{if(held)held=x;cards=[x,...cards.filter(c=>c!==x)].slice(0,6);render();alts(list);};return b;}));}
$('#unsure').onclick=()=>answer({q:'Nothing prepared for this one',say:'That’s a good question. I’ll check it and confirm it in writing today, in sha Allah.',tag:'',care:'',links:[]});
$('#pin').onclick=hold;
addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='h'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;e.preventDefault();hold();});
function match(english,final,raw='',now=english,seen=said){if(!find)return;const got=find(english),top=quick(raw+' '+now),list=got.map(x=>x.e),strong=got.length&&got[0].strong;
 if(top.length){push(fresh(top,seen));alts(list);return;}
 if(strong){offer(got[0].e);mark(shown!==got[0].e);alts(list);}
 else if(final){if(english.split(/\s+/).length>=4)mark(true);if(got.length)alts(list);}}
// An answer left over from an earlier question says so, but stays as easy to read.
function mark(old){if(!shown||(old&&held))return;$('#q').textContent=(old?'Earlier: ':'')+shown.q;}
function showStep(){const r=client.client.run[step];$('#stepname').textContent='Step '+(step+1)+' of '+client.client.run.length+': '+r.t;$('#step').textContent=r.say;
 links($('#steplinks'),r.links.map(k=>client.L[k]));const at=step,c=client;urdu(r.say,$('#stepur'),$('#stepur span'),()=>step===at&&client===c);}
$('#prev').onclick=()=>{step=Math.max(0,step-1);showStep();};$('#next').onclick=()=>{step=Math.min(client.client.run.length-1,step+1);showStep();};
function choose(c){client=c;const list=entries(c);find=build(list);quick=instant(list);clearCards();step=0;
 for(const b of $('#clients').children)b.setAttribute('aria-pressed',b.dataset.id===c.id);
 $('#q').textContent='The answer appears here when they ask something.';for(const s of ['#say','#tag','#care'])$(s).textContent='';$('#sayur').hidden=true;$('#links').replaceChildren();$('#alts').replaceChildren();
 $('#lang').value=/India/.test(c.client.line)?'ur-IN':'ur-PK';
 $('#lines').replaceChildren(...(c.client.urdu||[]).map(([en,ro])=>{const d=el('div',null,'ur-say');d.append(el('small',en),el('span',ro));return d;}));
 showStep();if(listening){rec&&rec.abort();}}
$('#more').onclick=()=>{const m=$('#drawer');m.hidden=!m.hidden;$('#more').setAttribute('aria-pressed',!m.hidden);if(!m.hidden)m.scrollIntoView({behavior:'smooth'});};
$('#close').onclick=()=>drop(MAIN());
$('#type').addEventListener('keydown',async e=>{if(e.key!=='Enter')return;const v=e.target.value.trim();if(!v)return;let en=v;try{en=(await translate(v,'en')).out||v;}catch(_){}
 const got=find(en+' '+v);if(got.length){held=null;render();answer(got[0].e,got.map(x=>x.e));}else $('#unsure').click();e.target.select();});

/* ---- hearing ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,listening=false,track=null,stream=null,mine=false,seq=0,matched=0,prev='',fails=0,audio=null,ctx=null;
// Chrome before it could listen to a chosen track ignores the argument and uses the microphone, so check first.
function canTakeTrack(){const f=document.createElement('iframe');f.hidden=true;document.body.append(f);
 try{const R=f.contentWindow.SpeechRecognition||f.contentWindow.webkitSpeechRecognition;if(!R)return false;const r=new R();try{r.start(0);r.abort();return false;}catch(e){return e.name==='TypeError';}}finally{f.remove();}}
function pop(raw,final){const seen=said;if(quick)push(fresh(quick(raw),seen));if(final)said=new Set();return seen;}
async function heard(text,final,seen){const n=++seq;
 try{const t=await translate(text,'en');if(n<matched&&!final)return;
  if(n>=matched){matched=n;$('#en').textContent=t.out;$('#ro').textContent=t.fromRoman.toLowerCase()===t.out.toLowerCase()?'':t.fromRoman;if($('#ur').textContent.toLowerCase()===t.out.toLowerCase())$('#ur').textContent='';
   // A question is often split by a pause, so a short piece is matched together with the one before it.
   match(final&&t.out.split(/\s+/).length<5?prev+' '+t.out:t.out,final,text,t.out,seen);}
  if(final){prev=t.out;const li=el('li',t.out);li.append(el('small',t.fromRoman||text));$('#log').prepend(li);while($('#log').children.length>60)$('#log').lastChild.remove();}
 }catch(e){$('#en').textContent='(Translation didn’t load. Ask Mu’izz.)';$('#ro').textContent='';}}
let busy=false,waiting=null;
async function partial(text,seen){waiting=[text,seen];if(busy)return;busy=true;while(waiting){const [t,s]=waiting;waiting=null;await heard(t,false,s);await new Promise(r=>setTimeout(r,300));}busy=false;}
function run(){if(!listening)return;const r=new SR();rec=r;r.lang=$('#lang').value;r.continuous=true;r.interimResults=true;
 r.onresult=ev=>{if(r!==rec)return;if(mine){r.skip=ev.results.length;return;}fails=0;let mid='';for(let i=Math.max(ev.resultIndex,r.skip||0);i<ev.results.length;i++){const x=ev.results[i];if(x.isFinal){const t=x[0].transcript.trim();if(t){waiting=null;$('#ur').textContent=t;heard(t,true,pop(t,true));}}else mid+=x[0].transcript;}
  mid=mid.trim();if(mid){$('#ur').textContent=mid;partial(mid,pop(mid));}};
 r.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted')return;fails++;
  if(['not-allowed','service-not-allowed','language-not-supported','audio-capture'].includes(e.error)){stop();STATE('Can’t listen ('+e.error+'). Type instead.','bad');}else STATE('Trouble hearing ('+e.error+'), trying again','bad');};
 r.onstart=()=>{if(r===rec)STATE(track?'Listening to them':'Listening on the microphone','on');};
 r.onend=()=>{if(r===rec&&listening)setTimeout(()=>{if(r===rec)run();},fails>3?3000:150);};
 try{track?r.start(track):r.start();}catch(e){stop();STATE('Couldn’t start listening. Press the button again.','bad');}}
function meter(s){try{ctx=new AudioContext();const a=ctx.createAnalyser();a.fftSize=512;ctx.createMediaStreamSource(s).connect(a);const d=new Uint8Array(a.fftSize),bar=$('#meter i');$('#meter').hidden=false;
  const draw=()=>{if(!ctx||ctx.state==='closed')return;a.getByteTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v-128));bar.style.width=Math.min(100,m*1.6)+'%';setTimeout(draw,90);};draw();}catch(e){}}
function stop(){talking(false);listening=false;const r=rec;rec=null;try{r&&r.abort();}catch(e){}stream&&stream.getTracks().forEach(t=>t.stop());stream=null;track=null;
 if(audio){audio.pause();audio=null;}ctx&&ctx.close();ctx=null;$('#meter').hidden=true;$('#mine').hidden=true;$('#stop').hidden=true;$('#tab').hidden=$('#mic').hidden=false;STATE('Not listening');}
function start(){listening=true;fails=0;$('#stop').hidden=false;$('#tab').hidden=$('#mic').hidden=true;$('#en').textContent='Listening…';$('#hint').hidden=true;$('#ro').textContent=$('#ur').textContent='';run();}
$('#stop').onclick=stop;$('#lang').onchange=e=>{e.target.blur();rec&&rec.abort();};
$('#mic').onclick=()=>{if(!SR)return STATE('This browser can’t listen. Use Chrome.','bad');stop();$('#mine').hidden=false;start();};
$('#tab').onclick=async()=>{if(!SR||!navigator.mediaDevices?.getDisplayMedia)return STATE('Use Chrome on the laptop for this.','bad');stop();
 if(!canTakeTrack())return STATE('This Chrome is too old to hear the tab. Update it, or use the microphone.','bad');
 let s;try{const o={video:true,audio:{suppressLocalAudioPlayback:false},selfBrowserSurface:'exclude',systemAudio:'include'};
  if(window.CaptureController){const c=new CaptureController();o.controller=c;s=await navigator.mediaDevices.getDisplayMedia(o);try{c.setFocusBehavior('no-focus-change');}catch(e){}}else s=await navigator.mediaDevices.getDisplayMedia(o);}
 catch(e){return STATE('No tab was chosen.','bad');}
 const a=s.getAudioTracks()[0];if(!a){s.getTracks().forEach(t=>t.stop());return STATE('No sound shared. Try again with “Also share tab audio” on.','bad');}
 stream=s;track=a;a.onended=()=>{stop();STATE('Tab sharing stopped.','bad');};meter(s);start();};
// A recording stands in for the call, to try the whole thing before it.
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';stop();if(!SR||!canTakeTrack())return STATE('This Chrome can’t play a recording into the listener.','bad');
 audio=new Audio(URL.createObjectURL(f));await new Promise((ok,no)=>{audio.oncanplay=ok;audio.onerror=no;});const s=audio.captureStream();await audio.play();stream=s;track=s.getAudioTracks()[0];meter(s);start();};
const talking=on=>{mine=on;$('#mine').setAttribute('aria-pressed',on);};
addEventListener('keydown',e=>{if(e.code==='Space'&&!$('#mine').hidden&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();talking(true);}});
addEventListener('keyup',e=>{if(e.code==='Space'&&!$('#mine').hidden&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();setTimeout(()=>talking(false),700);}});
addEventListener('blur',()=>talking(false));
$('#mine').onclick=()=>talking(!mine);
addEventListener('beforeunload',e=>{if(listening)e.preventDefault();});

(async()=>{try{all=await sheets();}catch(e){$('#gate').hidden=false;if(e.message!=='signin')$('#gatemsg').textContent='The call sheets didn’t load. Refresh to try again.';return;}
 $('#app').hidden=false;const late=c=>Date.parse(c.client.when)+36e5<Date.now();all.sort((a,b)=>late(a)-late(b)||Date.parse(a.client.when)-Date.parse(b.client.when));
 $('#clients').replaceChildren(...all.map(c=>{const b=el('button',c.client.name);b.dataset.id=c.id;b.onclick=()=>choose(c);return b;}));
 const want=location.hash.slice(1);choose(all.find(c=>c.id===want)||all[0]);})();
