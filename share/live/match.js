// Picks the prepared question closest to what was just said (already translated into English). No client data here.
const STOP=new Set('a an the is are am was were be been do does did can could will would shall should may might we you i they it our your their us me of to in on at for with and or but if so this that these those there here have has had how what when where which who why about also please any some like want need get got just very really ok okay yes no not as from by let lets tell me say know thing things one them our its it\'s include includes included brother sir keep see one two work system software portal app'.split(' '));
const SYN={holiday:'holiday holidays vacation vacations closed close closing shut eid ramadan ramazan leave-day off',price:'price prices cost costs charge charges charged rate rates amount expensive cheap money pay-us dollar dollars monthly subscription qeemat paisa paise budget',
 discount:'discount discounts reduce reduction lower less concession-us',pupil:'pupil pupils student students child children kid kids boy boys girl girls talib',teacher:'teacher teachers ustad ustaad staff asatiza',parent:'parent parents father mother family families guardian guardians walidain',
 fee:'fee fees tuition receipt receipts unpaid payment payments dues',attendance:'attendance register registers present absent absence absences haazri hazri',hifz:'hifz memorisation memorization memorise memorize sabaq sabaqi sabqi manzil hafiz quran koran recitation',
 exam:'exam exams test tests marks mark result results grade grades paper',certificate:'certificate certificates sanad',card:'card cards id-card badge',report:'report reports printout',backup:'backup backups backed lost loss',safe:'safe safety secure security privacy private protected see access view',
 data:'data records record information',whatsapp:'whatsapp message messages sms text texts',notice:'notice notices announcement announcements announce',language:'language languages urdu hindi marathi english arabic',phone:'phone mobile android iphone tablet computer laptop device devices install download-app',
 ai:'ai artificial intelligence chatbot',branch:'branch branches second another campus location',hostel:'hostel boarding boarder boarders',game:'game games fun play',start:'start starting begin setup set-up soon days ready launch onboard',move:'move moving transfer import old existing previous register-books',
 cancel:'cancel cancellation stop leave quit tied contract commitment notice-period',limit:'limit limits maximum unlimited many',online:'online internet offline',trial:'trial free demo try',zoom:'zoom class-link meet video lesson-link',admission:'admission admissions join joining enrol enroll registration register-new form',
 change:'change changes customise customize custom design own colour color logo name branding',programme:'programme programmes program course courses department departments naazera deeniyat tajweed school'};
const CANON=new Map();for(const [k,v] of Object.entries(SYN))for(const w of v.split(' '))CANON.set(w,k);
const stem=w=>CANON.get(w)||(w.length>4?CANON.get(w.replace(/(ing|ed|es|s)$/,''))||w.replace(/(ing|ed|s)$/,''):w);
export function words(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'ʿʻ]/g,'').replace(/how much[^?.]{0,40}?\bfees?\b|your (monthly )?fees?\b|how much|how many dollars|set[- ]?up (fee|cost|charge)s?/g,' price ').split(/[^a-z0-9$]+/).filter(w=>w&&!STOP.has(w)).map(stem);}
export function build(entries){
 const docs=entries.map(e=>{const w=new Map();const add=(s,n)=>{for(const t of words(s))w.set(t,Math.max(w.get(t)||0,n));};add(e.care,.25);add(e.say,.6);add(e.group,.8);add(e.keys,3);add(e.q,3);return{e,w};});
 const df=new Map();for(const d of docs)for(const t of d.w.keys())df.set(t,(df.get(t)||0)+1);
 const idf=t=>Math.log(1+docs.length/(df.get(t)||docs.length));
 // Best matches first. strong: safe to show on its own.
 return text=>{const q=[...new Set(words(text))];if(!q.length)return[];
  return docs.map(d=>{let s=0,head=0;for(const t of q){const n=d.w.get(t);if(n){s+=n*idf(t);if(n===3)head+=idf(t);}}
   const title=[...d.w].filter(([,n])=>n===3).map(([t])=>t),cover=title.filter(t=>q.includes(t)).length/(title.length||1);
   s+=head/Math.sqrt(title.length||1)+3*cover;return{e:d.e,score:s,strong:(head>=1.6&&s>=5&&cover>=.3)||(cover>=.65&&s>=3.5)};}).filter(x=>x.score>2).sort((a,b)=>b.score-a.score).slice(0,4);};
}
// The prepared questions for one client, plus the price ones the sheet holds outside its question list.
export function entries({L,client:c}){const out=[];
 for(const [group,qs] of c.asks)for(const x of qs)out.push({...x,group,keys:'',links:x.links.map(k=>L[k])});
 const p=c.prices[0];if(p)out.unshift({q:'How much is it?',group:'Price and growing',keys:'price',say:p[1].map(([a,b])=>a+': '+b+' a month').join('. ')+'. '+(p[2]||''),tag:'offer',care:c.priceNotes&&c.priceNotes[0]?c.priceNotes[0].join(' '):'',links:[]});
 return out;}

// Instant topics: words heard (Urdu, Hindi or English) that point straight at one prepared question, found by its wording.
// This runs on the raw speech, so the box is up before the translation is back. The first that fits wins; price is last.
const TOPICS=[
 [/whats ?app|واٹس|वाट्स|व्हाट्स|वॉट्स/i,/whatsapp/i],
 [/holiday|vacation|\beid\b|ramadan|ramzan|چھٹی(?! (جماعت|کلاس))|چھٹیوں|چھٹیاں|تعطیل|छुट्टी|छुट्टियों|छुट्टियां/i,/holiday/i],
 [/discount|ڈسکاؤنٹ|رعایت|डिस्काउंट|रियायत/i,/give us a discount/i],
 [/back ?up|بیک ?اپ|बैकअप|बैक अप/i,/backed up|back ?up/i],
 [/\bbranch|برانچ|شاخ|ब्रांच|शाखा/i,/branch/i],
 [/certificate|سرٹیفکیٹ|سرٹیفیکیٹ|सर्टिफिकेट/i,/certificate/i],
 [/hostel|ہاسٹل|ہوسٹل|हॉस्टल|होस्टल/i,/hostel/i],
 [/\bgames?\b|گیم|गेम/i,/anything fun|\bgames?\b/i],
 [/tajweed|تجوید|तजवीद/i,/tajweed/i],
 [/\ba\.?i\b|artificial|آرٹیفیشل|(^|\s)(اے ?آئی|एआई|ए आई)(?=\s|$|[،۔؟?.,।])/i,/do you have ai|just ask it a question/i],
 [/online (fee|payment|pay)|pay (fees? )?online|آن ?لائن (فیس|ادائیگی|پیمنٹ)|فیس آن ?لائن|ऑनलाइन (फीस|पेमेंट)|फीस ऑनलाइन/i,/pay online|pay by card/i],
 [/\bapp\b|ایپ|ऐप|एप\b/i,/is there an app/i],
 [/\bhifz\b|\bsabaq|\bsabq|memori[sz]|(hifz|health|hafiz) tracking|حفظ|سبق|हिफ़?ज़?|हिफ्ज़|सबक/i,/how does a teacher record hifz|how is hifz/i],
 [/progress|falling behind|پروگریس|پیش ?رفت|कमज़ोर|کمزور|प्रोग्रेस|प्रगति/i,/see a pupil.s progress|monthly progress/i],
 [/\bid ?cards?\b|شناختی کارڈ|آئی ?ڈی کارڈ|आईडी कार्ड|आई डी कार्ड/i,/id cards/i],
 [/\bexams?\b|امتحان|इम्तिहान|परीक्षा|एग्ज़ाम|एग्जाम/i,/which exams|tests and report/i],
 [/report ?cards?|رپورٹ کارڈ|मार्कशीट|रिपोर्ट कार्ड|مارک ?شیٹ/i,/report cards carry|tests and report/i],
 [/receipt|رسید|रसीद/i,/are receipts|hasn.t paid/i],
 [/unpaid|not paid|haven.t paid|بقایا|बकाया/i,/hasn.t paid/i],
];
const PRICE=/how much(?! (time|notice|longer|work|data))|price|\bcost|(?<!in )\bcharge|قیمت|خرچ|پیسے|پیسہ|کتنے (کا|کی|میں)|کتنا (ہوگا|ہو گا|لگے)|कीमत|क़ीमत|पैसे|खर्च|कितने (का|की|में)|कितना (होगा|लगेगा)/i;
export function instant(list){
 const found=TOPICS.map(([heard,title])=>[heard,list.find(e=>title.test(e.q))]),price=list.find(e=>e.q==='How much is it?');
 // Every subject in what was said, each once. The price sheet only when no subject was named.
 return text=>{const hits=[...new Set(found.filter(([heard,e])=>e&&heard.test(text)).map(([,e])=>e))];return hits.length?hits:PRICE.test(text)&&price?[price]:[];};
}
