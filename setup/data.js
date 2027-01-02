/* Words and choices for the portal designer. Every pair is [English, Urdu]. */
'use strict';
const SCHOOLS={
 haafiz:{name:'Haafiz Academy',place:['Solapur','شولاپور'],cur:'$',logo:'/clients/haafiz/logo-96.png',main:'#0e6b52',accent:'#c9a24a',progs:['school','deeniyat','naazera','tajweed','hifz','hostel'],packs:{exams:true}}
};

const W={
 brand:['Madrasa Desk','مدرسہ ڈیسک'],
 lang:['اردو','English'],
 hello:['Assalamu alaikum','السلام علیکم'],
 gateTitle:['Design your own portal','اپنا پورٹل خود ڈیزائن کریں'],
 gateText:['Choose how it looks, who uses it and what is inside. We then set it up for you.','اس کی شکل، استعمال کرنے والے اور اس کے اندر کی چیزیں آپ چنیں۔ پھر ہم اسے آپ کے لیے تیار کر دیں گے۔'],
 gateLabel:['Type your madrasa’s name','اپنے مدرسے کا نام لکھیں'],
 gateGo:['Build my portal','میرا پورٹل بنائیں'],
 gateSmall:['No password needed. Your choices are saved on this device.','کسی پاس ورڈ کی ضرورت نہیں۔ آپ کی پسند اسی فون یا کمپیوٹر پر محفوظ رہتی ہے۔'],
 building:['Building your portal','آپ کا پورٹل بن رہا ہے'],
 b1:['Putting your name on every page','ہر صفحے پر آپ کا نام'],
 b2:['Making a page for each person','ہر فرد کے لیے الگ صفحہ'],
 b3:['Setting up Hifz and classes','حفظ اور کلاسیں'],
 b4:['Adding games and question sets','کھیل اور سوالات'],
 b5:['Finishing the look','آخری سجاوٹ'],
 readyTitle:['This is your portal','یہ ہے آپ کا پورٹل'],
 readyText:['It is ready to shape. Change anything you like, in any order.','اب اسے اپنی مرضی کا بنائیں۔ جو چاہیں، جس ترتیب میں چاہیں بدلیں۔'],
 startCustom:['Start customising','تبدیلیاں شروع کریں'],
 see:['See my portal','میرا پورٹل دیکھیں'],
 preview:['Preview','جھلک'],
 live:['Live preview','تبدیلی فوراً دیکھیں'],
 monthly:['Monthly','ماہانہ'],
 back:['Back','پیچھے'],
 next:['Next','آگے'],
 finish:['Finish','مکمل کریں'],
 keep:['Keep editing','تبدیلی جاری رکھیں'],
 viewAs:['See it as','کس کی نظر سے دیکھیں'],
 sampleNote:['Sample names and numbers. Your real pupils are added only when we set up your portal.','یہ نام اور اعداد صرف نمونہ ہیں۔ اصل طلبہ پورٹل تیار ہوتے وقت شامل کیے جائیں گے۔ یہ اردو جھلک ہے، اس وقت اصل پورٹل انگریزی میں ہے۔'],
 step:['Step','مرحلہ'],
 of:['of','از'],
 s_school:['Your madrasa','آپ کا مدرسہ'],
 s_look:['Colours and fonts','رنگ اور لکھائی'],
 s_people:['Who gets a portal','کس کس کا پورٹل'],
 s_progs:['Classes and Hifz','کلاسیں اور حفظ'],
 s_daily:['Daily work and parents','روزمرہ کام اور والدین'],
 s_games:['Games','کھیل'],
 s_questions:['Game questions','کھیل کے سوالات'],
 s_ai:['AI tools','اے آئی (AI) کے اوزار'],
 s_office:['Fees, exams and certificates','فیس، امتحان اور اسناد'],
 s_send:['Finish and send','مکمل کر کے بھیجیں'],
 d_school:['The name, town and logo shown on every page.','نام، شہر اور لوگو جو ہر صفحے پر نظر آئیں گے۔'],
 d_look:['The whole portal changes as you tap.','آپ کے چھوتے ہی پورا پورٹل بدل جاتا ہے۔'],
 d_people:['Each person signs in and sees only their own page.','ہر شخص لاگ اِن کر کے صرف اپنا صفحہ دیکھتا ہے۔'],
 d_progs:['What you teach, and what is recorded for Hifz.','آپ کیا پڑھاتے ہیں، اور حفظ میں کیا درج ہوتا ہے۔'],
 d_daily:['What teachers record and what parents can see.','استاد کیا درج کریں اور والدین کیا دیکھیں۔'],
 d_games:['Which games pupils may play, and when.','طلبہ کون سے کھیل کھیلیں، اور کب۔'],
 d_questions:['Pick ready sets, or write your own questions.','تیار سیٹ چنیں، یا اپنے سوالات خود لکھیں۔'],
 d_ai:['Help for teachers, pupils and parents. Each pack is optional.','اساتذہ، طلبہ اور والدین کے لیے مدد۔ ہر پیک اختیاری ہے۔'],
 d_office:['The office side of the portal.','پورٹل کا دفتری حصہ۔'],
 d_send:['Check your portal, then send us your choices.','اپنا پورٹل دیکھیں، پھر اپنی پسند ہمیں بھیجیں۔'],
 name:['Madrasa name','مدرسے کا نام'],
 town:['Town or city','شہر'],
 motto:['A short line under the name (optional)','نام کے نیچے ایک مختصر جملہ (اختیاری)'],
 logo:['Your logo','آپ کا لوگو'],
 logoPick:['Choose a picture','تصویر چنیں'],
 logoNote:['The logo stays on this device. Send us the file on WhatsApp when we set up.','لوگو اسی فون پر رہتا ہے۔ تیاری کے وقت فائل واٹس ایپ پر بھیج دیں۔'],
 remove:['Remove','ہٹائیں'],
 theme:['Colour set','رنگوں کا مجموعہ'],
 main:['Main colour','بنیادی رنگ'],
 accent:['Second colour','دوسرا رنگ'],
 headFont:['Heading font (English)','سرخی کی لکھائی (انگریزی)'],
 bodyFont:['Reading font (English)','عام لکھائی (انگریزی)'],
 urFont:['Urdu writing style','اردو کا خط'],
 shape:['Corners','کونے'],
 rounded:['Rounded','گول'],soft:['Gently rounded','ہلکے گول'],square:['Square','سیدھے'],
 menu:['Menu','مینو'],
 side:['At the side','ایک طرف'],top:['Across the top','اوپر'],
 paper:['Background','پس منظر'],
 light:['White','سفید'],cream:['Cream','کریم'],dark:['Dark','گہرا'],
 addExtra:['Add','شامل کریں'],
 added:['Added','شامل ہے'],
 optional:['Optional extra','اختیاری اضافہ'],
 perMonth:['a month','ماہانہ'],
 included:['Included in your plan','آپ کے پلان میں شامل'],
 all:['All on','سب چالو'],none:['All off','سب بند'],
 minutes:['Minutes a day for each pupil','ہر طالب علم کے لیے روزانہ منٹ'],
 noLimit:['No limit','کوئی حد نہیں'],
 from:['Games open from','کھیل کھلنے کا وقت'],
 to:['Games close at','کھیل بند ہونے کا وقت'],
 lesson:['Close games during a pupil’s lesson','سبق کے وقت کھیل بند رہیں'],
 gamesOff:['Add the games pack to switch games on for pupils.','طلبہ کے لیے کھیل چالو کرنے کے لیے گیمز پیک شامل کریں۔'],
 ready:['Ready-made sets','تیار سیٹ'],
 own:['Your own questions','آپ کے اپنے سوالات'],
 ownNote:['Choosing your own question sets is new. Today the games use built-in questions. We will confirm in writing when your sets can be added.','اپنے سوالات کے سیٹ چننا ایک نئی سہولت ہے۔ فی الحال کھیلوں میں پہلے سے موجود سوالات ہیں۔ آپ کے سیٹ کب شامل ہو سکیں گے، ہم تحریری طور پر بتائیں گے۔'],
 question:['Question','سوال'],right:['Right answer','صحیح جواب'],wrong:['Wrong answer','غلط جواب'],
 addQ:['Add this question','یہ سوال شامل کریں'],
 needQ:['Write the question, the right answer and at least one wrong answer.','سوال، صحیح جواب اور کم از کم ایک غلط جواب لکھیں۔'],
 tryQ:['Try these questions','یہ سوالات آزمائیں'],
 count:['questions','سوالات'],
 aiStaff:['AI for teachers','اساتذہ کے لیے AI'],
 aiPupil:['AI for pupils','طلبہ کے لیے AI'],
 aiParent:['AI for parents','والدین کے لیے AI'],
 packStaff:['Staff AI','اسٹاف AI'],
 packFamily:['Family AI','فیملی AI'],
 packMurajaah:['Murājaʿah','مراجعہ'],
 packExams:['Exams and certificates','امتحان اور اسناد'],
 packGames:['Games','کھیل'],
 familyNote:['Family AI covers both pupils and parents for one price.','فیملی AI میں طلبہ اور والدین دونوں ایک ہی قیمت میں شامل ہیں۔'],
 murNote:['A Qur’an reader that follows the pupil’s recitation, Hifz revision games and tajweed practice.','قرآن ریڈر جو طالب علم کی تلاوت کے ساتھ چلتا ہے، حفظ دہرائی کے کھیل اور تجوید کی مشق۔'],
 feeCur:['Fees are shown in','فیس کس کرنسی میں'],
 feeOpts:['Fees','فیس'],
 online:['Parents pay by card online','والدین کارڈ سے آن لائن ادائیگی کریں'],
 whats:['WhatsApp messages to parents','والدین کو واٹس ایپ پیغامات'],
 plusFees:['plus the provider’s charges','علاوہ فراہم کنندہ کے چارجز'],
 setupFee:['setup','سیٹ اپ'],
 oneOff:['One-off setup','ایک بار کا سیٹ اپ'],quoted:['Quoted for you','قیمت الگ بتائی جائے گی'],
 certs:['Certificates','اسناد'],
 notes:['Anything else you would like? (please no pupil names)','کچھ اور چاہیے؟ (براہِ کرم طلبہ کے نام نہ لکھیں)'],
 summary:['Your portal at a glance','آپ کا پورٹل ایک نظر میں'],
 price:['Your monthly price','آپ کی ماہانہ قیمت'],
 plan:['Tailored plan','ٹیلرڈ پلان'],
 total:['Total','کل'],
 priceNote:['Nothing is paid or started from this page. We confirm everything with you in writing first.','اس صفحے سے کوئی ادائیگی یا سروس شروع نہیں ہوتی۔ پہلے ہم آپ سے تحریری تصدیق کریں گے۔'],
 yourName:['Your name','آپ کا نام'],
 email:['Your email','آپ کا ای میل'],
 phone:['WhatsApp number (optional)','واٹس ایپ نمبر (اختیاری)'],
 size:['How many pupils?','کتنے طلبہ ہیں؟'],
 consent:['I’ve read the privacy notice. Please contact me about this.','میں نے رازداری کا نوٹس پڑھ لیا ہے۔ اس بارے میں مجھ سے رابطہ کریں۔'],
 privacy:['Privacy notice','رازداری کا نوٹس'],
 send:['Send my choices to Madrasa Desk','میری پسند مدرسہ ڈیسک کو بھیجیں'],
 sending:['Sending…','بھیجا جا رہا ہے…'],
 sentTitle:['JazakAllah khair. We have your choices.','جزاک اللہ خیر۔ آپ کی پسند ہمیں مل گئی۔'],
 sentText:['We’ll be in touch from hello@madrasadesk.co.uk. You can still change things and send again.','ہم hello@madrasadesk.co.uk سے رابطہ کریں گے۔ آپ اب بھی تبدیلی کر کے دوبارہ بھیج سکتے ہیں۔'],
 ref:['Reference','حوالہ'],
 fail:['We couldn’t send it. Your choices are still saved here. Try again, or copy them and send them to us on WhatsApp.','بھیجا نہیں جا سکا۔ آپ کی پسند یہاں محفوظ ہے۔ دوبارہ کوشش کریں، یا کاپی کر کے واٹس ایپ پر بھیج دیں۔'],
 fill:['Please fill in your name, a working email, the number of pupils and tick the box.','براہِ کرم نام، درست ای میل، طلبہ کی تعداد لکھیں اور خانے پر نشان لگائیں۔'],
 copy:['Copy my choices','میری پسند کاپی کریں'],
 copied:['Copied','کاپی ہو گیا'],
 reset:['Start again','دوبارہ شروع کریں'],
 resetAsk:['Clear every choice and start again?','تمام پسند مٹا کر دوبارہ شروع کریں؟'],
 chosenOwn:['Your choices were too long to send in full. Please use “Copy my choices” and send them on WhatsApp too.','آپ کی پسند پوری بھیجنے کے لیے زیادہ لمبی تھی۔ “میری پسند کاپی کریں” دبا کر واٹس ایپ پر بھی بھیج دیں۔'],
 /* words inside the portal preview */
 p_home:['Home','ہوم'],p_hifz:['Hifz','حفظ'],p_games:['Games','کھیل'],p_ai:['AI tools','AI اوزار'],p_fees:['Fees','فیس'],p_exams:['Exams','امتحان'],p_reader:['Murājaʿah','مراجعہ'],
 today:['Today','آج'],pupils:['Pupils','طلبہ'],present:['Present','حاضر'],away:['Away','غیر حاضر'],classes:['Classes','کلاسیں'],
 toTake:['Registers to take','باقی حاضریاں'],collected:['Fees this month','اس ماہ کی فیس'],owing:['Families with dues','بقایا والے گھرانے'],
 myClass:['My class','میری کلاس'],register:['Take the register','حاضری لگائیں'],setHw:['Set homework','ہوم ورک دیں'],
 myChild:['My children','میرے بچے'],attendance:['Attendance','حاضری'],homework:['Homework','ہوم ورک'],points:['Points','پوائنٹس'],lastLesson:['Last lesson','پچھلا سبق'],
 notices:['Notices','اعلانات'],notice:['Parents’ meeting on Sunday at 11am','اتوار صبح 11 بجے والدین کی میٹنگ'],
 sabaq:['Sabaq (new lesson)','سبق'],sabqi:['Sabqi (recent)','سبقی'],manzil:['Manzil (revision)','منزل'],juzMap:['30 juz map','30 پاروں کا نقشہ'],goal:['On track to finish juz 5 in March','پانچواں پارہ مارچ میں مکمل ہونے کی رفتار پر'],
 good:['Good','اچھا'],again:['Practise','دہرائیں'],
 play:['Play','کھیلیں'],score:['Score','اسکور'],playAgain:['Play again','پھر کھیلیں'],correct:['Correct!','صحیح!'],notQuite:['Not quite','درست نہیں'],close:['Close','بند کریں'],
 sample:['Sample','نمونہ'],
 outstanding:['Due','باقی'],paid:['Paid','ادا شدہ'],payNow:['Pay by card','کارڈ سے ادا کریں'],receipt:['Receipt','رسید'],
 result:['Half-yearly result','ششماہی نتیجہ'],grade:['Grade','گریڈ'],reportCard:['Report card','رپورٹ کارڈ'],certificate:['Certificate','سند'],
 ask:['Ask','پوچھیں'],
 empty:['Nothing is switched on for this page yet.','اس صفحے پر ابھی کچھ چالو نہیں۔']
};

const THEMES=[
 ['emerald',['Emerald','زمردی'],'#0e6b52','#c9a24a'],
 ['navy',['Navy','نیلا گہرا'],'#17355f','#c8a45a'],
 ['maroon',['Maroon','عنابی'],'#7a2338','#d3a94f'],
 ['teal',['Teal','فیروزی'],'#0b6b75','#e0a43b'],
 ['plum',['Plum','جامنی'],'#513a74','#d9a441'],
 ['sand',['Sand','صحرائی'],'#7a5b2e','#1f6f5c'],
 ['sky',['Sky','آسمانی'],'#1f6fb2','#f2a93b'],
 ['charcoal',['Charcoal','سرمئی گہرا'],'#27323a','#6fbf9b']
];
const HEADS=[['Outfit','Outfit'],['Lora','Lora'],['Merriweather','Merriweather'],['Poppins','Poppins']];
const BODIES=[['Inter','Inter'],['Poppins','Poppins'],['Lora','Lora']];
const URFONTS=[['nastaliq',['Nastaliq','نستعلیق']],['naskh',['Naskh','نسخ']]];

const PEOPLE=[
 ['head',['Principal','پرنسپل'],['The whole madrasa: registers, fees, notices and reports','پورا مدرسہ: حاضری، فیس، اعلانات اور رپورٹیں']],
 ['mhead',['Madrasa head','ناظمِ مدرسہ'],['Every madrasa class, results and certificates','مدرسے کی تمام کلاسیں، نتائج اور اسناد']],
 ['office',['Office','دفتر'],['Admissions, pupil records and ID cards','داخلے، طلبہ کا ریکارڈ اور شناختی کارڈ']],
 ['accounts',['Accountant','محاسب'],['Fees, receipts and who still owes','فیس، رسیدیں اور بقایا جات']],
 ['teacher',['Teachers','اساتذہ'],['Their own classes: register, lessons, homework','اپنی کلاسیں: حاضری، سبق، ہوم ورک']],
 ['warden',['Hostel warden','ہاسٹل وارڈن'],['Night roll call and leave passes','رات کی حاضری اور چھٹی کے پاس']],
 ['parent',['Parents','والدین'],['Only their own children','صرف اپنے بچے']],
 ['pupil',['Pupils','طلبہ'],['Their lesson, practice, points and games','اپنا سبق، مشق، پوائنٹس اور کھیل']]
];
const PROGS=[
 ['school',['School classes','اسکول کی کلاسیں']],['deeniyat',['Deeniyat','دینیات']],['naazera',['Naazera','ناظرہ']],
 ['tajweed',['Tajweed','تجوید']],['hifz',['Hifz','حفظ']],['hostel',['Hostel','ہاسٹل']]
];
const HIFZ=[
 ['sabaq',['Record sabaq (new lesson)','سبق درج کریں']],
 ['sabqi',['Record sabqi (recent lessons)','سبقی درج کریں']],
 ['manzil',['Record manzil (revision)','منزل درج کریں']],
 ['map',['30 juz progress map','30 پاروں کا نقشہ']],
 ['plan',['Daily plan and goal date','روزانہ کا منصوبہ اور تکمیل کی تاریخ']],
 ['monthly',['Monthly Hifz report to print','ماہانہ حفظ رپورٹ']],
 ['family',['Parents see the Hifz record','والدین حفظ کا ریکارڈ دیکھیں']]
];
const DAILY=[
 ['register',['Attendance registers','حاضری کا رجسٹر']],['homework',['Homework','ہوم ورک']],['points',['Points for effort and manners','محنت اور اخلاق کے پوائنٹس']],
 ['notices',['Notices to families','گھروں کو اعلانات']],['absence',['Parents can say a child won’t be in','والدین غیر حاضری کی اطلاع دے سکیں']],
 ['calendar',['Term calendar and holidays','تعلیمی کیلنڈر اور چھٹیاں']],['admissions',['Online admission form','آن لائن داخلہ فارم']]
];
const PARENTSEE=[
 ['see_att',['Parents see attendance','والدین حاضری دیکھیں']],['see_les',['Parents see lessons and homework','والدین سبق اور ہوم ورک دیکھیں']],
 ['see_res',['Parents see exam results','والدین امتحان کے نتائج دیکھیں']],['see_fee',['Parents see fees and receipts','والدین فیس اور رسیدیں دیکھیں']]
];
/* The 17 games already in the portal: id, name, [what it is], tile colours */
const GAMES=[
 ['rahhal','Rahhal',['Endless runner','دوڑ کا کھیل'],'#ffd98a','#c8651f','🏃'],
 ['ribaat','Ribaat',['Tower defence','قلعے کا دفاع'],'#f2c879','#a8642a','🏰'],
 ['sibaq','Sibaq',['Obstacle race','رکاوٹوں کی دوڑ'],'#bfe9ff','#2a6fc0','🏁'],
 ['sayyad','Sayyad',['Fishing','مچھلی پکڑنا'],'#4fb8f2','#163f8a','🎣'],
 ['qafila','Qafila',['Caravan arena','قافلہ'],'#ffe3a6','#b8803c','🐪'],
 ['ubur','Ubur',['Crossing','پار کرنا'],'#bff07a','#2f7f3a','🐸'],
 ['manara','Manara',['Minaret tower','مینار بنائیں'],'#ffd9a6','#7b4f8e','🕌'],
 ['nuzul','Nuzul',['Drop the pearl','موتی گرائیں'],'#bfefff','#2a5a9a','⚪'],
 ['barq','Barq',['Swipe and slice','تیز ہاتھ'],'#3c5bc4','#101a4a','⚡'],
 ['hudhud','Hudhud',['Tap to fly','اُڑان'],'#9fe0f6','#1f7aa8','🐦'],
 ['labinah','Labinah',['Word blocks','لفظی بلاک'],'#3aa08a','#0f3f36','🧱'],
 ['word-fort','Word Fort',['Qur’an words','قرآنی الفاظ'],'#1d5470','#061620','📖'],
 ['kalimah','Kalimah',['Word puzzle','لفظ بوجھیں'],'#2c3a33','#121213','🔤'],
 ['pearl-dive','Pearl Dive',['Daily questions','روزانہ سوالات'],'#1f7fa6','#04142a','🤿'],
 ['link-up','Link Up',['Daily groups','گروہ بنائیں'],'#5a594e','#2b2a25','🔗'],
 ['the-climb','The Climb',['Quiz ladder','سوالوں کی سیڑھی'],'#3a3fbf','#0b0d3a','🧗'],
 ['daily-grid','Daily Grid',['Daily crossword','معمہ'],'#4a90d9','#1f3f73','▦']
];
/* Each question: [question, right, wrong, wrong] */
const SETS=[
 ['general',['Islamic general knowledge','اسلامی معلومات'],[
  [['How many pillars does Islam have?','اسلام کے کتنے ارکان ہیں؟'],['Five','پانچ'],['Four','چار'],['Seven','سات']],
  [['Which is the month of fasting?','روزوں کا مہینہ کون سا ہے؟'],['Ramadan','رمضان'],['Rajab','رجب'],['Safar','صفر']],
  [['Which is the first month of the Islamic year?','اسلامی سال کا پہلا مہینہ کون سا ہے؟'],['Muharram','محرم'],['Shawwal','شوال'],['Ramadan','رمضان']],
  [['Towards which building do Muslims pray?','مسلمان کس کی طرف رخ کر کے نماز پڑھتے ہیں؟'],['The Kaʿbah','کعبہ'],['Masjid an-Nabawi','مسجدِ نبوی'],['Masjid al-Aqsa','مسجدِ اقصیٰ']],
  [['In which month is Hajj?','حج کس مہینے میں ہوتا ہے؟'],['Dhul Hijjah','ذوالحجہ'],['Muharram','محرم'],['Shaʿban','شعبان']]]],
 ['seerah',['Seerah','سیرت'],[
  [['In which city was the Prophet ﷺ born?','نبی ﷺ کس شہر میں پیدا ہوئے؟'],['Makkah','مکہ'],['Madinah','مدینہ'],['Taʾif','طائف']],
  [['Where did the Prophet ﷺ migrate to?','نبی ﷺ نے کہاں ہجرت فرمائی؟'],['Madinah','مدینہ'],['Yemen','یمن'],['Egypt','مصر']],
  [['Who was the mother of the Prophet ﷺ?','نبی ﷺ کی والدہ کا نام کیا تھا؟'],['Aminah','آمنہ'],['Halimah','حلیمہ'],['Khadijah','خدیجہ']],
  [['In which cave did the first revelation come?','پہلی وحی کس غار میں آئی؟'],['Hira','حرا'],['Thawr','ثور'],['Uhud','اُحد']]]],
 ['prophets',['Stories of the Prophets','انبیاء کے قصے'],[
  [['Which Prophet built the ark?','کشتی کس نبی نے بنائی؟'],['Nuh','نوح علیہ السلام'],['Musa','موسیٰ علیہ السلام'],['Yunus','یونس علیہ السلام']],
  [['Which Prophet was swallowed by a great fish?','کس نبی کو مچھلی نے نگل لیا تھا؟'],['Yunus','یونس علیہ السلام'],['Yusuf','یوسف علیہ السلام'],['Ayyub','ایوب علیہ السلام']],
  [['Who was the first Prophet?','سب سے پہلے نبی کون تھے؟'],['Adam','آدم علیہ السلام'],['Nuh','نوح علیہ السلام'],['Ibrahim','ابراہیم علیہ السلام']],
  [['Which Prophet rebuilt the Kaʿbah with his son Ismaʿil?','کس نبی نے اپنے بیٹے اسماعیل کے ساتھ کعبہ تعمیر کیا؟'],['Ibrahim','ابراہیم علیہ السلام'],['Dawud','داؤد علیہ السلام'],['Zakariyya','زکریا علیہ السلام']]]],
 ['salah',['Salah and wudu','نماز اور وضو'],[
  [['How many daily prayers are obligatory?','دن میں کتنی نمازیں فرض ہیں؟'],['Five','پانچ'],['Three','تین'],['Six','چھ']],
  [['What do we do before salah?','نماز سے پہلے کیا کرتے ہیں؟'],['Wudu','وضو'],['Sleep','سوتے ہیں'],['Eat','کھانا کھاتے ہیں']],
  [['How many rakʿahs are fard in Fajr?','فجر میں کتنی رکعت فرض ہیں؟'],['Two','دو'],['Three','تین'],['Four','چار']],
  [['Which prayer is prayed just after sunset?','سورج ڈوبنے کے فوراً بعد کون سی نماز ہوتی ہے؟'],['Maghrib','مغرب'],['ʿAsr','عصر'],['ʿIsha','عشاء']]]],
 ['manners',['Duʿas and manners','دعائیں اور آداب'],[
  [['What do we say before eating?','کھانے سے پہلے کیا کہتے ہیں؟'],['Bismillah','بسم اللہ'],['Alhamdulillah','الحمد للہ'],['SubhanAllah','سبحان اللہ']],
  [['What do we say after sneezing?','چھینک آنے پر کیا کہتے ہیں؟'],['Alhamdulillah','الحمد للہ'],['Bismillah','بسم اللہ'],['Astaghfirullah','استغفر اللہ']],
  [['How do we greet a Muslim?','مسلمان کو سلام کیسے کرتے ہیں؟'],['Assalamu alaikum','السلام علیکم'],['Good night','شب بخیر'],['Goodbye','خدا حافظ']],
  [['What do we say when we plan to do something?','کسی کام کا ارادہ کریں تو کیا کہتے ہیں؟'],['In shaa Allah','ان شاء اللہ'],['Ma shaa Allah','ما شاء اللہ'],['Ameen','آمین']]]],
 ['arabic',['Arabic words','عربی الفاظ'],[
  [['What does “بَاب” mean?','عربی لفظ “بَاب” کا کیا مطلب ہے؟'],['Door','دروازہ'],['Window','کھڑکی'],['Wall','دیوار']],
  [['What does “مَاء” mean?','عربی لفظ “مَاء” کا کیا مطلب ہے؟'],['Water','پانی'],['Fire','آگ'],['Bread','روٹی']],
  [['What does “بَيْت” mean?','عربی لفظ “بَيْت” کا کیا مطلب ہے؟'],['House','گھر'],['Tree','درخت'],['Road','راستہ']],
  [['What does “شَمْس” mean?','عربی لفظ “شَمْس” کا کیا مطلب ہے؟'],['Sun','سورج'],['Moon','چاند'],['Star','ستارہ']]]],
 ['maths',['Maths','ریاضی'],[
  [['7 × 8','7 × 8'],['56','56'],['54','54'],['64','64']],
  [['45 + 38','45 + 38'],['83','83'],['73','73'],['85','85']],
  [['100 − 64','100 − 64'],['36','36'],['46','46'],['34','34']],
  [['72 ÷ 9','72 ÷ 9'],['8','8'],['7','7'],['9','9']]]],
 ['english',['English words','انگریزی الفاظ'],[
  [['The opposite of “big”','“big” کا الٹ'],['small','small'],['tall','tall'],['long','long']],
  [['More than one “child”','“child” کی جمع'],['children','children'],['childs','childs'],['childes','childes']],
  [['The opposite of “early”','“early” کا الٹ'],['late','late'],['soon','soon'],['fast','fast']],
  [['Which word is a colour?','ان میں رنگ کون سا ہے؟'],['green','green'],['chair','chair'],['run','run']]]]
];
const AI={
 staff:[
  ['brief',['Weekly briefing','ہفتہ وار خلاصہ'],['What happened this week and who needs attention','اس ہفتے کیا ہوا اور کس پر توجہ چاہیے']],
  ['reports',['Reports for parents in four languages','والدین کے لیے چار زبانوں میں رپورٹ'],['Written from the lesson records, for the teacher to check','سبق کے ریکارڈ سے تیار، استاد جانچ لے']],
  ['marking',['Marking help','جانچ میں مدد'],['Suggests marks and comments','نمبر اور تبصرے تجویز کرتا ہے']],
  ['sheets',['Worksheets and revision plans','ورک شیٹ اور دہرائی کا منصوبہ'],['Made for the class in seconds','چند لمحوں میں کلاس کے لیے']],
  ['hifzplan',['Hifz planning','حفظ کی منصوبہ بندی'],['Who is on track and who is slipping','کون ٹھیک رفتار پر ہے اور کون پیچھے']],
  ['letters',['Letters and fee reminders','خطوط اور فیس کی یاد دہانی'],['Drafts you approve before they go','بھیجنے سے پہلے آپ منظور کریں']],
  ['askstaff',['Ask AI about your records','اپنے ریکارڈ سے متعلق AI سے پوچھیں'],['Ask in English, Urdu or Hindi','انگریزی، اردو یا ہندی میں پوچھیں']]],
 pupil:[
  ['helper',['Study helper','مطالعے میں مددگار'],['Explains, and helps the pupil work it out','سمجھاتا ہے اور خود حل کرنے میں مدد دیتا ہے']],
  ['quiz',['A quiz for every homework','ہر ہوم ورک کا کوئز'],['Quiz and flashcards made from the homework','ہوم ورک سے کوئز اور فلیش کارڈ']]],
 parent:[
  ['askchild',['Ask about my child','اپنے بچے کے بارے میں پوچھیں'],['Answers only about their own child','صرف اپنے بچے کے بارے میں جواب']],
  ['summary',['How the week went, in plain words','ہفتے کا حال، سادہ الفاظ میں'],['A short summary for the family','گھر والوں کے لیے مختصر خلاصہ']]]
};
const CERTS=[
 ['c_hifz',['Hifz completion','تکمیلِ حفظ']],['c_naazera',['Naazera and Tajweed','ناظرہ اور تجوید']],['c_bona',['Bonafide and leaving','تصدیق نامہ اور ترکِ مدرسہ']],
 ['c_merit',['Merit and attendance','امتیاز اور حاضری']],['c_id',['Pupil ID cards','طلبہ کے شناختی کارڈ']]
];
const CURS=[['₹',['Rupees ₹','روپے ₹']],['$',['Dollars $','ڈالر $']],['£',['Pounds £','پاؤنڈ £']],['€',['Euros €','یورو €']]];
const SIZES=['Under 30','30–75','76–150','Over 150'];
