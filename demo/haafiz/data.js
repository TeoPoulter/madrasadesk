/* Haafiz Academy demo portal: sample data (made-up pupils, families and teachers).
   Everything is generated relative to today's date so the demo always looks current. */
(function(){
'use strict';
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

const PROGRAMMES=[
 {id:'deen',name:'Shob-e-Deeniyat',short:'Deeniyat',about:'Islamic studies: aqeedah, fiqh, duas, seerah and akhlaq',colour:'#0e7a5f',fee:300},
 {id:'naz',name:'Shob-e-Naazera',short:'Naazera',about:'Reading the Qur’an from the mushaf, from Qaidah onwards',colour:'#1f6f9a',fee:300},
 {id:'taj',name:'Shob-e-Tajweed',short:'Tajweed',about:'Rules of recitation, makharij and fluency',colour:'#7a4a00',fee:400},
 {id:'hifz',name:'Shob-e-Hifz',short:'Hifz',about:'Memorising the Qur’an: sabaq, sabqi and manzil every day',colour:'#8a2f5a',fee:1000},
 {id:'school',name:'School education',short:'School',about:'English-medium school, Nursery to Std 10',colour:'#3d4f8a',fee:null}
];

const TEACHERS=[
 {id:'t1',name:'Hafiz Abdul Kareem',role:'Hifz teacher (boys)'},
 {id:'t2',name:'Hafiza Nusrat Begum',role:'Hifz teacher (girls)'},
 {id:'t3',name:'Maulana Salman Nadwi',role:'Deeniyat teacher (boys)'},
 {id:'t4',name:'Aalima Rubina Shaikh',role:'Deeniyat teacher (girls)'},
 {id:'t5',name:'Ustadha Shabana Pathan',role:'Naazera teacher'},
 {id:'t6',name:'Qari Imran Ansari',role:'Tajweed teacher'},
 {id:'t7',name:'Ms Farheen Bagwan',role:'Class teacher, Std 3'},
 {id:'t8',name:'Mr Javed Inamdar',role:'Class teacher, Std 5'},
 {id:'t9',name:'Mr Asif Mulla',role:'Class teacher, Std 8'}
];

const CLASSES=[
 {id:'c-deen-b',prog:'deen',name:'Deeniyat Boys',teacher:'t3',days:'Mon–Sat',time:'5:00–6:30pm',room:'Room 4'},
 {id:'c-deen-g',prog:'deen',name:'Deeniyat Girls',teacher:'t4',days:'Mon–Sat',time:'5:00–6:30pm',room:'Room 6'},
 {id:'c-naz-a',prog:'naz',name:'Naazera A (Qaidah to Para 1)',teacher:'t5',days:'Mon–Sat',time:'4:00–5:00pm',room:'Room 2'},
 {id:'c-naz-b',prog:'naz',name:'Naazera B (Para 2 onwards)',teacher:'t5',days:'Mon–Sat',time:'6:30–7:30pm',room:'Room 2'},
 {id:'c-taj',prog:'taj',name:'Tajweed',teacher:'t6',days:'Mon, Wed, Fri',time:'7:00–8:00pm',room:'Masjid hall'},
 {id:'c-hifz-b',prog:'hifz',name:'Hifz Boys',teacher:'t1',days:'Mon–Sat',time:'6:00–8:30am and 4:00–6:00pm',room:'Hifz room'},
 {id:'c-hifz-g',prog:'hifz',name:'Hifz Girls',teacher:'t2',days:'Mon–Sat',time:'6:30–8:30am and 4:00–6:00pm',room:'Girls’ hostel hall'},
 {id:'c-std3',prog:'school',name:'Std 3',teacher:'t7',days:'Mon–Sat',time:'8:45am–1:30pm',room:'Class 3',fee:1500},
 {id:'c-std5',prog:'school',name:'Std 5',teacher:'t8',days:'Mon–Sat',time:'8:45am–1:30pm',room:'Class 5',fee:1700},
 {id:'c-std8',prog:'school',name:'Std 8',teacher:'t9',days:'Mon–Sat',time:'8:45am–1:45pm',room:'Class 8',fee:2000}
];

// families: [surname, father, mother, area, children:[name, gender, age, classes]]
const FAM=[
 ['Shaikh','Abdul Rashid Shaikh','Shabnam Shaikh','Ravivar Peth',[['Mohammed Ayaan','m',8,['c-std3','c-naz-a','c-deen-b']],['Aisha','f',11,['c-std5','c-naz-b','c-deen-g']]]],
 ['Pathan','Imran Khan Pathan','Rukhsar Pathan','Shastri Nagar',[['Arham','m',12,['c-hifz-b']],['Maryam','f',9,['c-std3','c-naz-a','c-deen-g']]]],
 ['Bagwan','Salim Bagwan','Nasreen Bagwan','Bhavani Peth',[['Zaid','m',13,['c-std8','c-taj','c-deen-b']],['Fatima','f',10,['c-std5','c-naz-b','c-deen-g']],['Hamid','m',7,['c-std3','c-naz-a']]]],
 ['Mulla','Rafiq Mulla','Shaheen Mulla','Mangalwar Peth',[['Rehan','m',11,['c-std5','c-naz-b','c-deen-b']]]],
 ['Inamdar','Arif Inamdar','Tabassum Inamdar','Vijapur Road',[['Hafsa','f',12,['c-hifz-g']],['Faizan','m',9,['c-std3','c-naz-a','c-deen-b']]]],
 ['Sayyed','Nadeem Sayyed','Farzana Sayyed','Ravivar Peth',[['Umar','m',14,['c-std8','c-taj']],['Khadija','f',8,['c-std3','c-naz-a','c-deen-g']]]],
 ['Qureshi','Javed Qureshi','Asma Qureshi','Kumtha Naka',[['Hamza','m',13,['c-hifz-b']]]],
 ['Ansari','Iqbal Ansari','Rubina Ansari','Shastri Nagar',[['Saad','m',10,['c-std5','c-naz-b','c-deen-b']],['Sumayya','f',13,['c-std8','c-taj','c-deen-g']]]],
 ['Momin','Yusuf Momin','Nikhat Momin','Bhavani Peth',[['Mehvish','f',11,['c-hifz-g']],['Abdullah','m',7,['c-std3','c-naz-a']]]],
 ['Kazi','Zameer Kazi','Shagufta Kazi','Mangalwar Peth',[['Ibrahim','m',12,['c-hifz-b']],['Alfiya','f',10,['c-std5','c-naz-b','c-deen-g']]]],
 ['Tamboli','Anwar Tamboli','Parveen Tamboli','Vijapur Road',[['Iqra','f',9,['c-std3','c-naz-a','c-deen-g']]]],
 ['Attar','Mushtaq Attar','Yasmin Attar','Ravivar Peth',[['Huzaifa','m',11,['c-hifz-b']],['Areeba','f',13,['c-std8','c-taj','c-deen-g']]]],
 ['Mujawar','Shakeel Mujawar','Rehana Mujawar','Kumtha Naka',[['Talha','m',10,['c-std5','c-naz-b','c-deen-b']],['Nida','f',12,['c-hifz-g']]]],
 ['Patel','Asif Patel','Noorjahan Patel','Shastri Nagar',[['Zayan','m',8,['c-std3','c-naz-a','c-deen-b']],['Sana','f',14,['c-std8','c-taj']]]],
 ['Bhaldar','Sajid Bhaldar','Shahida Bhaldar','Bhavani Peth',[['Ammar','m',13,['c-std8','c-taj','c-deen-b']]]],
 ['Shikalgar','Rashid Shikalgar','Najma Shikalgar','Mangalwar Peth',[['Ruqayya','f',11,['c-std5','c-naz-b','c-deen-g']],['Yahya','m',12,['c-hifz-b']]]],
 ['Jamadar','Altaf Jamadar','Kausar Jamadar','Vijapur Road',[['Zoya','f',8,['c-std3','c-naz-a','c-deen-g']],['Bilal','m',10,['c-std5','c-naz-b','c-deen-b']]]],
 ['Maniyar','Haroon Maniyar','Saira Maniyar','Ravivar Peth',[['Hiba','f',13,['c-hifz-g']]]]
];

const SURAHS=[['Al-Baqarah',286],['Aal-Imran',200],['Al-Mulk',30],['Al-Qalam',52],['Al-Haqqah',52],['Al-Maarij',44],['Nuh',28],['Al-Jinn',28],['Al-Muzzammil',20],['Al-Muddaththir',56],['Al-Qiyamah',40],['Al-Insan',31],['Al-Mursalat',50],['An-Naba',40],['An-Naziat',46]];

function build(){
 const today=new Date();today.setHours(12,0,0,0);
 const R=rng(20261228);
 const pick=a=>a[Math.floor(R()*a.length)];
 const families=[],students=[];
 let adm=1;
 FAM.forEach((f,fi)=>{
  const fid='f'+(fi+1);
  const phone='+91 90000 '+String(10100+fi*37).slice(0,5);
  const fam={id:fid,name:f[0]+' family',father:f[1],mother:f[2],phone,area:f[3]+', Solapur',children:[]};
  f[4].forEach(c=>{
   const sid='s'+adm;
   const dob=new Date(today.getFullYear()-c[2],Math.floor(R()*12),1+Math.floor(R()*27));
   const joined=addDays(today,-Math.floor(120+R()*1100));
   students.push({id:sid,first:c[0],last:f[0],gender:c[1],dob:iso(dob),family:fid,classes:c[3].slice(),adm:'HA-'+joined.getFullYear()+'-'+String(adm).padStart(3,'0'),joined:iso(joined),notes:'',hostel:c[3].some(x=>x.startsWith('c-hifz'))&&R()<.5});
   fam.children.push(sid);adm++;
  });
  families.push(fam);
 });

 // school days: Mon–Sat, last 4 weeks up to yesterday
 const days=[];for(let i=28;i>=1;i--){const d=addDays(today,-i);if(d.getDay()!==0)days.push(iso(d))}
 const attendance={};
 days.forEach(d=>{attendance[d]={};CLASSES.forEach(cl=>{
  const dow=new Date(d+'T12:00').getDay();
  if(cl.id==='c-taj'&&![1,3,5].includes(dow))return;
  const reg={};students.filter(s=>s.classes.includes(cl.id)).forEach(s=>{const r=R();reg[s.id]=r<.86?'P':r<.92?'L':r<.97?'A':'E'});
  attendance[d][cl.id]=reg;})});
 // today: Hifz Boys morning register already taken
 const t=iso(today);attendance[t]={};
 if(today.getDay()!==0){const reg={};students.filter(s=>s.classes.includes('c-hifz-b')).forEach((s,i)=>reg[s.id]=i===2?'L':'P');attendance[t]['c-hifz-b']=reg}

 // lessons and daily practice
 const L=[
  ['c-deen-b','lesson','Dua before and after eating','Learn both duas with meaning. We will test on Thursday.',-3,3],
  ['c-deen-b','practice','Kalimah Tayyibah and its meaning','Say it 5 times after Maghrib and explain the meaning to a parent.',-1,1],
  ['c-deen-g','lesson','Wudu: the faraid and sunan','Revise the four faraid of wudu from page 12 of the Deeniyat book.',-4,2],
  ['c-deen-g','practice','Seerah: the Hijrah','Read pages 30–31 and tell the story at home in your own words.',-1,2],
  ['c-naz-a','practice','Qaidah lesson 14: harakat','Read lesson 14 aloud twice daily with a parent listening.',-2,1],
  ['c-naz-a','lesson','Huroof with sukoon','New lesson: page 18. Practise each line three times.',0,2],
  ['c-naz-b','practice','Para 3, ruku 2 and 3','Read twice daily from the mushaf. Mark any words you find hard.',-2,1],
  ['c-naz-b','lesson','Stopping signs (waqf)','Learn the five common waqf signs on page 4 of the guide.',-5,0],
  ['c-taj','lesson','Ikhfa: 15 letters','Learn the 15 letters of ikhfa and one example of each.',-3,2],
  ['c-taj','practice','Surah Al-Mulk 1–10 with ghunnah','Recite daily, holding the ghunnah for two counts.',-1,3],
  ['c-hifz-b','practice','Revise yesterday’s sabaq before Fajr','Read the new portion five times before coming to the morning class.',0,1],
  ['c-hifz-g','practice','Manzil: Juz 30 in two days','Read half of Juz 30 each evening to a parent.',-1,2],
  ['c-std3','lesson','Maths: subtraction with borrowing','Workbook page 41, questions 1–12.',-1,2],
  ['c-std3','practice','English: reading log','Read for 15 minutes and write the book title in the log.',0,1],
  ['c-std5','lesson','Science: parts of a plant','Draw and label a flowering plant in your science notebook.',-2,2],
  ['c-std5','practice','Marathi: poem recitation','Learn the first two stanzas of the poem on page 22.',-1,3],
  ['c-std8','lesson','Maths: linear equations','Exercise 4.2, questions 1–10. Show working.',-2,2],
  ['c-std8','practice','English: essay plan','Plan a 250-word essay on “My city, Solapur”.',-1,4]
 ];
 const lessons=L.map((l,i)=>{let set=addDays(today,l[4]);if(set.getDay()===0)set=addDays(set,-1);let due=addDays(set,l[5]||1);if(due.getDay()===0)due=addDays(due,1);const done={};
  students.filter(s=>s.classes.includes(l[0])).forEach(s=>{if(l[4]<0&&R()<.62)done[s.id]=true});
  return{id:'l'+(i+1),class:l[0],type:l[1],title:l[2],detail:l[3],set:iso(set),due:iso(due),done,by:CLASSES.find(c=>c.id===l[0]).teacher}});

 // hifz records: last 8 school days for each hifz pupil
 const hifz={};const grades=['Excellent','Excellent','Good','Good','Good','Needs revision'];
 students.filter(s=>s.classes.some(c=>c.startsWith('c-hifz'))).forEach((s,si)=>{
  let [sur,max]=SURAHS[si%SURAHS.length];let ay=1+Math.floor(R()*Math.max(1,max-40));
  const juzNow=26+(si%4);const recs=[];
  days.slice(-8).forEach((d,di)=>{const n=3+Math.floor(R()*4);const to=Math.min(max,ay+n);
   recs.push({date:d,sabaq:sur+' '+ay+'–'+to,sabqi:'Juz '+juzNow+', pages '+(1+di)+'–'+(3+di),manzil:'Juz '+(30-(di%5)),grade:pick(grades),mistakes:Math.floor(R()*4),by:s.classes.includes('c-hifz-b')?'t1':'t2'});
   ay=to>=max?1:to+1;});
  hifz[s.id]=recs;});

 // fees: monthly dues per family for the last 3 months
 const months=[];for(let i=2;i>=0;i--){const d=new Date(today.getFullYear(),today.getMonth()-i,1);months.push(d.getFullYear()+'-'+pad(d.getMonth()+1))}
 const payments=[];
 families.forEach((f,fi)=>{months.forEach((m,mi)=>{const due=familyDue(f,students);let paid;
  const r=R();if(mi<2)paid=r<.9?due:r<.96?Math.round(due/2/100)*100:0;else paid=r<.55?due:r<.7?Math.round(due/2/100)*100:0;
  if(paid>0)payments.push({id:'p'+payments.length,family:f.id,month:m,amount:paid,mode:pick(['Cash','UPI','UPI','Bank transfer']),date:m+'-'+pad(Math.min(28,3+Math.floor(R()*12))),note:''});
 })});

 return{version:1,created:iso(today),programmes:PROGRAMMES,teachers:TEACHERS,classes:CLASSES,families,students,attendance,lessons,hifz,months,payments};
}
function feeFor(s,classes,programmes){let t=0;const seen={};s.classes.forEach(cid=>{const c=classes.find(x=>x.id===cid);if(!c)return;if(c.prog==='school')t+=c.fee||0;else if(!seen[c.prog]){seen[c.prog]=1;t+=(programmes.find(p=>p.id===c.prog)||{}).fee||0}});return t}
function familyDue(f,students){return f.children.reduce((a,sid)=>{const s=students.find(x=>x.id===sid);return a+(s?feeFor(s,CLASSES,PROGRAMMES):0)},0)}

window.HaafizSeed={build,feeFor,iso,addDays};
})();
