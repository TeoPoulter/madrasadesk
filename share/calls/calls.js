// "Client calls" on the share page: pick a client, see their whole call sheet. Nothing about any client is in this file:
// the words, links and pictures are locked in all.bin, which opens only after signing in. See README.md.
// Shared by every page. Text is always set as text, never as HTML.
function h(tag,props={},...kids){const e=document.createElement(tag);
 for(const [k,v] of Object.entries(props||{})){if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(k==='style')e.style.cssText=v;else e.setAttribute(k,v===true?'':v);}
 e.append(...kids.flat(3).filter(x=>x!=null&&x!==false));return e;}
// Fills an element, skipping anything empty.
const put=(e,...kids)=>e.replaceChildren(...kids.flat(4).filter(x=>x!=null&&x!==false&&x!==''));

function sheet({L,client:c},shot,top){
 // Screens to show share one tab, so the tab shared on the call keeps up. No noopener there, because it would force a new tab.
 const ext=u=>/^https:\/\/(portal\.)?madrasadesk\.co\.uk\/(?!share\/)/.test(u)?{target:'client-show'}:{target:'_blank',rel:'noopener'};
 const TAG=c.tags,P=c.pitch;
 const link=k=>h('a',{href:L[k][2],...ext(L[k][2])},L[k][0],L[k][1]?h('small',{},L[k][1]):null);
 const links=ks=>h('div',{class:'lk'},ks.map(k=>link(k)));
 const rows=list=>h('dl',{class:'rows'},list.map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},b))));
 const warn=list=>h('ul',{class:'warn'},list.map(([a,b])=>h('li',{},h('b',{},a),b)));
 const part=(id,t,sub,...k)=>h('section',{class:'part',id},h('h2',{},t),sub?h('p',{class:'soft'},sub):null,k);
 const BTN={meet:'Join the call',principal:'Open their portal',page:'Their page'};
 const btn=(k,t,main)=>h('a',{class:'btn'+(main?' main':''),href:L[k][2],...ext(L[k][2])},t);

 // Countdown to the call.
 const count=h('div',{class:'count'});
 function tick(){const m=Math.round((new Date(c.when)-Date.now())/6e4);
  put(count,m>1439?Math.floor(m/1440)+' d '+Math.floor(m%1440/60)+' h':m>59?Math.floor(m/60)+' h '+m%60+' min':m>0?m+' min':m>-45?'On now':'Call time passed',m>0?h('small',{},'until the call'):null);}
 tick();const beat=setInterval(()=>count.isConnected?tick():clearInterval(beat),20000);
 const hero=h('div',{class:'hero'},h('div',{},h('div',{class:'who'},h('img',{src:shot(c.logo),alt:''}),h('div',{},h('h1',{},c.name),h('p',{},c.line)),count),
  h('div',{class:'go'},c.quick.map(k=>btn(k,BTN[k]||L[k][0],k==='meet'))),
  h('dl',{class:'fact'},c.facts.map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},b))))));
 const jump=h('nav',{class:'jump','aria-label':'On this page'},h('div',{},h('button',{type:'button',class:'sw',onclick:top},h('img',{src:shot(c.logo),alt:''}),'Switch client'),[P&&['pitch','Our pitch'],['run','Run the call'],['ask','If they ask'],['prices','Prices'],['about','About them'],['links','All links'],['after','After the call']].filter(Boolean).map(([i,t])=>h('button',{type:'button',onclick:e=>e.currentTarget.getRootNode().getElementById(i).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},t))));

 // Questions, with search and one filter.
 let group='All';const found=h('div',{'aria-live':'polite'}),box=h('input',{type:'search',id:'find',placeholder:c.find,'aria-label':'Search the questions',oninput:()=>draw()});
 const pills=h('div',{class:'pills'},['All',...c.asks.map(a=>a[0])].map(g=>h('button',{type:'button','aria-pressed':String(g===group),onclick:e=>{group=g;for(const b of pills.children)b.setAttribute('aria-pressed',String(b===e.currentTarget));draw();}},g)));
 const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'ʿ]/g,'');
 function draw(){const w=plain(box.value).split(/\s+/).filter(Boolean);
  const hit=c.asks.filter(([g])=>group==='All'||g===group).map(([g,qs])=>[g,qs.filter(x=>{const t=plain([g,x.q,x.say,x.price,x.care,...x.links.map(k=>L[k][0])].join(' '));return w.every(y=>t.includes(y));})]).filter(x=>x[1].length);
  put(found,hit.length?hit.map(([g,qs])=>h('div',{class:'grp'},h('h3',{},g),h('div',{class:'qs'},qs.map(x=>h('details',{class:'q',open:w.length>0||innerWidth>820},h('summary',{},x.q),h('div',{},h('p',{},x.say),h('span',{class:'tag '+(TAG[x.tag].startsWith('Extra')?'add':x.tag)},TAG[x.tag]+(x.price?': '+x.price:'')),x.care?h('p',{class:'care'},x.care):null,links(x.links))))))):h('p',{class:'empty'},'Nothing matches. Try one word, or say: “I’ll check and confirm it in writing today.”'));}
 draw();

 // The pitch, laid out as a receipt, above everything else.
 const row=(a,b,cls)=>h('div',{class:cls},h('dt',{},a),h('dd',{},b));
 const pitch=P?h('section',{class:'pitch',id:'pitch','aria-label':'Our pitch'},h('h2',{},'Our pitch'),h('p',{class:'say'},P.say),
  h('div',{class:'bill'},h('h3',{},c.name),
   h('ul',{},P.lines.map(([a,b,price,tag])=>h('li',{},h('div',{},h('b',{},a),h('span',{},b),h('em',{},tag)),h('strong',{},price)))),
   h('dl',{},row('Total a month',P.total,'sum'),P.under.map(([a,b])=>row(a,b))),
   P.note?h('p',{class:'flag'},P.note):null,
   P.extra?.length?h('dl',{class:'more'},P.extra.map(([a,price,b])=>h('div',{},h('dt',{},a,h('small',{},b)),h('dd',{},price)))):null)):null;
 const out=h('div',{},
  part('before','Before you start',null,warn(c.before)),
  part('run','Run the call',c.runNote,h('ol',{class:'steps'},c.run.map((r,i)=>h('li',{},h('a',{class:'pic',href:L[r.links[0]][2],...ext(L[r.links[0]][2]),tabindex:'-1','aria-hidden':'true'},h('img',{src:shot(r.shot),alt:'',loading:'lazy',width:960,height:600})),h('div',{class:'in'},h('h3',{},(i+1)+'. '+r.t,h('span',{},r.m+' min')),h('p',{},r.say),links(r.links)))))),
  part('ask','If they ask this, show them that',null,h('div',{class:'find'},box),pills,found),
  part('prices','Prices',null,h('div',{class:'price'},c.prices.map(([t,list,note])=>h('div',{class:'card'},h('h3',{},t),h('dl',{},list.map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},b)))),h('p',{class:'soft small'},note)))),warn(c.priceNotes)),
  part('about','About them',null,h('div',{class:'pair'},h('div',{},h('h3',{},'The academy'),rows(c.about)),h('div',{},h('h3',{},'So far'),rows(c.story)),h('div',{},h('h3',{},'Ask them'),h('ul',{class:'ask'},c.askThem.map(x=>h('li',{},x)))),h('div',{},h('h3',{},'Lines in Urdu'),h('ul',{class:'ur'},c.urdu.map(([a,b])=>h('li',{},h('b',{lang:'ur-Latn'},b),h('span',{class:'soft'},a))))))),
  part('links','All links','Each portal link signs you in as the person beside it.',h('div',{class:'hub'},c.hub.map(([t,ks])=>h('div',{},h('h3',{},t),links(ks))))),
  part('after','After the call',null,h('div',{class:'price'},c.after.map(([t,s,ks])=>h('div',{class:'card'},h('h3',{},t),h('p',{class:'soft',style:'margin:8px 0 14px'},s),links(ks))))));
 return [pitch,hero,jump,out].filter(Boolean);
}

const when=d=>{const day=x=>new Date(x).toLocaleDateString('en-CA',{timeZone:'Europe/London'}),t=new Date(d),at=t.toLocaleTimeString('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit'}),n=Math.round((Date.parse(day(t))-Date.parse(day(Date.now())))/864e5);
 return (n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':t.toLocaleDateString('en-GB',{timeZone:'Europe/London',weekday:'short',day:'numeric',month:'short'}))+', '+at+' UK'};

// open: unlocks a file with the signed-in key. at: the client named in the address. go: called when another is chosen.
export async function mount(host,{open,at,go}){
 const css=await (await fetch(new URL('./calls.css',import.meta.url))).text(),r=await fetch(new URL('./all.bin',import.meta.url),{cache:'no-cache'});if(!r.ok)throw new Error('missing');
 const data=JSON.parse(new TextDecoder().decode(await open(new Uint8Array(await r.arrayBuffer())))),all=data.clients,shot=n=>data.pics[n];
 const root=host.shadowRoot||host.attachShadow({mode:'open'}),pick=h('ul',{class:'pick','aria-label':'Choose a client'}),box=h('div',{'aria-live':'off'}),style=h('style',{},css);
 root.replaceChildren(style,pick,box);
 const bar=document.querySelector('header.top'),under=()=>host.style.setProperty('--under',bar.offsetHeight-1+'px');under();new ResizeObserver(under).observe(bar);
 // Soonest call first, then the ones already had, newest first.
 const late=x=>Date.parse(x.client.when)+36e5<Date.now();all.sort((a,b)=>late(a)-late(b)||(late(a)?-1:1)*(Date.parse(a.client.when)-Date.parse(b.client.when)));
 let now='';const top=()=>{scrollTo({top:0});pick.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})};
 function show(id){const x=all.find(y=>y.id===id)||all[0];if(!x||x.id===now)return;now=x.id;for(const b of pick.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===now));put(box,sheet(x,shot,top));}
 put(pick,all.map(x=>h('li',{},h('button',{type:'button','data-id':x.id,'aria-pressed':'false',onclick:()=>{show(x.id);go(x.id);}},h('img',{src:shot(x.client.logo),alt:''}),h('b',{},x.client.name),h('span',{},when(x.client.when))))));
 show(at);return show;}
