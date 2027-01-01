/* Madrasa Desk website: anonymous, cookieless counts. No names, typed text or addresses are sent with them.
   Also passes a copy of an accepted enquiry to the owner's private list. */
(()=>{'use strict';
const TO=document.currentScript?.dataset.to;if(!TO)return;
const own='md_owner_device';
try{if(location.hash==='#owner-device'){localStorage.setItem(own,'1');history.replaceState(null,'',location.pathname);const n=document.createElement('p');n.setAttribute('role','status');n.style.cssText='position:fixed;z-index:999;left:16px;right:16px;bottom:16px;margin:0;background:#10243a;color:#fff;padding:16px;border-radius:12px;text-align:center';n.textContent='Done. Visits from this device won’t be counted.';document.body.append(n)}}catch(e){}
const q=new URLSearchParams(location.search),tag=(q.get('utm_source')||q.get('ref')||'').toLowerCase();
/* A way into the admin from the owner's own devices only. It is just a link: the admin has its own sign-in. */
try{const nav=document.querySelector('.header nav');if(nav&&localStorage.getItem(own)==='1'){const l=document.createElement('a');l.href=TO+'/admin';l.rel='noopener';l.setAttribute('aria-label','Admin');l.title='Admin';l.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-4px"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';nav.append(l)}}catch(e){}
/* A shared address stays clean and isn't counted as the first source again. */
try{const k=[...q.keys()].filter(x=>/^utm_/i.test(x));if(k.length){k.forEach(x=>q.delete(x));const r=q.toString();history.replaceState(history.state,'',location.pathname+(r?'?'+r:'')+location.hash)}}catch(e){}
const TAGS=[['instagram',/^(ig|insta)/],['tiktok',/^(tt|tiktok)/],['youtube',/^(yt|youtube)/],['facebook',/^(fb|facebook)/],['linkedin',/^(li|linkedin)/],['whatsapp',/^(wa|whatsapp)/],['email',/^(e?mail|newsletter)/],['google',/^google/],['bing',/^bing/],['x',/^(x|twitter)$/]];
const HOSTS=[['google',/(^|\.)google\./],['bing',/bing\.com$/],['instagram',/instagram\.com$/],['tiktok',/tiktok\.com$/],['youtube',/(youtube\.com|youtu\.be)$/],['facebook',/(facebook|fb)\.com$/],['linkedin',/(linkedin\.com|lnkd\.in)$/],['whatsapp',/whatsapp|wa\.me/],['x',/^(t\.co|x\.com|twitter\.com)$/],['email',/(^|\.)mail\.|outlook|zoho/]];
function source(){const u=navigator.userAgent;for(const [s,r] of TAGS)if(r.test(tag))return s;if(tag)return 'other';
 if(/Instagram/.test(u))return 'instagram';if(/TikTok|musical_ly|Bytedance/i.test(u))return 'tiktok';if(/FBAN|FBAV|FB_IAB/.test(u))return 'facebook';if(/LinkedInApp/.test(u))return 'linkedin';
 let h='';try{h=new URL(document.referrer).hostname.replace(/^www\./,'')}catch(e){}
 if(!h||h===location.hostname.replace(/^www\./,''))return 'direct';for(const [s,r] of HOSTS)if(r.test(h))return s;return 'other'}
const get=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}};
let src=get('md_src'),fresh=!src;if(fresh)set('md_src',src=source());
const post=(p,b)=>{try{return fetch(TO+p,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify(b)}).catch(()=>{})}catch(e){}};
/* The enquiry itself is something the visitor chose to send, so it is passed on whatever the counting choice. */
document.addEventListener('md:enquiry',e=>{post('/api/enquiry',{...e.detail,src});send('enquiry_sent')});
let off=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||navigator.webdriver;try{off=off||localStorage.getItem(own)==='1'}catch(e){}
const f=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
const page=f==='index'&&/^\/(index\.html)?$/.test(location.pathname)?'home':/^demo/.test(f)?'demo':f==='service'?'pricing':['extras','trust','about','offer','privacy'].includes(f)?f:f==='integrations'?'extras':
 /india|pakistan|bangladesh|malaysia|singapore|south-africa|nigeria|usa|canada/.test(f)?'countries':/calculator|planner|maker|timetable|tracker|chart|template|form$|register|letters|checklist|lesson-plan/.test(f)?'tools':/^(how-to|choosing|collecting)|guide|description/.test(f)?'guides':/^(madrasa|maktab|quran|online|hifz|islamic)/.test(f)?'settings':'other';
let vid=get('md_vid');if(!/^[a-z0-9]{12}$/.test(vid||'')){vid=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');set('md_vid',vid)}
const dev=/iPad|Tablet/i.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1?'tablet':/Mobi|Android|iPhone/i.test(navigator.userAgent)?'phone':'computer';
const sent=new Set();
function send(e,again){if(off||!again&&sent.has(e))return;sent.add(e);const i=Number(get('md_seq')||0)+1;set('md_seq',i);post('/api/count',{e,s:src,p:page,v:vid,i,d:dev})}
if(off)return;
if(fresh)send('visit');send('view');if(f==='demo'){send('demo_opened');document.querySelector('main')?.addEventListener('click',()=>send('demo_used'),{once:true})}
let shown=0,since=document.hidden?0:performance.now();const tick=()=>{const t=(shown+(since?performance.now()-since:0))/1000;[10,30,60,180].forEach(s=>t>=s&&send('stay_'+s))};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)since=performance.now();else if(since){shown+=performance.now()-since;since=0;tick()}});setInterval(()=>since&&tick(),5000);
const prices=document.querySelector('.plan-grid,.price-table');if(prices&&'IntersectionObserver' in window){let t;const o=new IntersectionObserver(x=>{clearTimeout(t);if(x[0].isIntersecting)t=setTimeout(()=>{send('view_pricing');o.disconnect()},1000)},{threshold:.2});o.observe(prices)}
document.querySelector('#enquiry-form')?.addEventListener('input',()=>send('enquiry_started'),{once:true});
let clicks=0;document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||clicks>20)return;let u;try{u=new URL(a.getAttribute('href'),location.href)}catch(x){return}
 const n=u.pathname.split('/').pop();let k='';if(u.protocol==='mailto:')k='click_email';else if(!/^http/.test(u.protocol))return;else if(u.origin!==location.origin)k=/instagram|linkedin|tiktok|youtube|facebook/.test(u.hostname)?'click_social':'click_outbound';
 else if(u.hash==='#enquire')k='click_enquire';else if(u.hash==='#pricing'||n==='service.html')k='click_pricing';else if(/^demo/.test(n))k='click_demo';else if(/calculator|planner|maker|timetable|tracker|chart|template/.test(n))k='click_tool';else if(/^(how-to|choosing|collecting)|guide/.test(n))k='click_guide';
 if(k){clicks++;send(k,true)}},{capture:true,passive:true});
})();
