/* Book Studio — static data: languages, genres, page sizes, fonts, section types (with guidance), templates. */
(function(){
'use strict';
var BS = window.BS = window.BS || {};

BS.VERSION = '1.4';

/* ---------- tiny i18n: T(pashto, english) ---------- */
BS.uiLang = 'ps';
BS.T = function(ps, en){ return BS.uiLang === 'en' ? (en === undefined ? ps : en) : ps; };
BS.L = function(o){ if(o == null) return ''; if(typeof o === 'string') return o; return o[BS.uiLang] || o.ps || o.en || ''; };

/* ---------- book languages ---------- */
BS.LANGS = [
  {id:'ps', name:{ps:'پښتو', en:'Pashto'}, dir:'rtl', native:true},
  {id:'fa', name:{ps:'دري / فارسي', en:'Dari / Persian'}, dir:'rtl', native:true},
  {id:'ar', name:{ps:'عربي', en:'Arabic'}, dir:'rtl', native:true},
  {id:'ur', name:{ps:'اردو', en:'Urdu'}, dir:'rtl', native:true},
  {id:'en', name:{ps:'انګلیسي', en:'English'}, dir:'ltr', native:false}
];
BS.langOf = function(id){ for(var i=0;i<BS.LANGS.length;i++) if(BS.LANGS[i].id===id) return BS.LANGS[i]; return BS.LANGS[0]; };

/* words printed inside the book, per book language */
BS.BOOKWORDS = {
  ps:{chapter:'څپرکی', part:'برخه', toc:'لړلیک', by:'لیکوال', poem:'شعر', story:'کیسه', lesson:'لوست', page:'مخ',
      ord:['لومړی','دویم','درېیم','څلورم','پنځم','شپږم','اووم','اتم','نهم','لسم','یوولسم','دوولسم','دیارلسم','څوارلسم','پنځلسم','شپاړسم','اوولسم','اتلسم','نولسم','شلم'], ordAfter:true},
  fa:{chapter:'فصل', part:'بخش', toc:'فهرست مطالب', by:'نویسنده', poem:'شعر', story:'داستان', lesson:'درس', page:'صفحه',
      ord:['اول','دوم','سوم','چهارم','پنجم','ششم','هفتم','هشتم','نهم','دهم','یازدهم','دوازدهم','سیزدهم','چهاردهم','پانزدهم','شانزدهم','هفدهم','هجدهم','نوزدهم','بیستم'], ordAfter:false},
  ar:{chapter:'الفصل', part:'الجزء', toc:'المحتويات', by:'المؤلف', poem:'قصيدة', story:'قصة', lesson:'الدرس', page:'صفحة',
      ord:['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'], ordAfter:false},
  ur:{chapter:'باب', part:'حصہ', toc:'فہرست', by:'مصنف', poem:'نظم', story:'کہانی', lesson:'سبق', page:'صفحہ',
      ord:['پہلا','دوسرا','تیسرا','چوتھا','پانچواں','چھٹا','ساتواں','آٹھواں','نواں','دسواں'], ordAfter:true},
  en:{chapter:'Chapter', part:'Part', toc:'Contents', by:'by', poem:'Poem', story:'Story', lesson:'Lesson', page:'Page',
      ord:['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'], ordAfter:false}
};
BS.nativeDigits = function(s){ return String(s).replace(/[0-9]/g, function(d){ return '۰۱۲۳۴۵۶۷۸۹'.charAt(+d); }); };
BS.num = function(book, n){ return (book.numerals === 'latin' || book.lang === 'en') ? String(n) : BS.nativeDigits(n); };
/* label printed above a chapter title, e.g. «لومړی څپرکی» / "Chapter One" */
BS.PS_ORD_F = ['لومړۍ','دویمه','درېیمه','څلورمه','پنځمه','شپږمه','اوومه','اتمه','نهمه','لسمه','یوولسمه','دوولسمه','دیارلسمه','څوارلسمه','پنځلسمه','شپاړسمه','اوولسمه','اتلسمه','نولسمه','شلمه'];
BS.unitLabel = function(book, kind, n){
  var w = BS.BOOKWORDS[book.lang] || BS.BOOKWORDS.ps;
  var unit = kind === 'part' ? 'part' : (kind === 'poem' ? 'poem' : (book.unit || 'chapter'));
  var word = w[unit] || w.chapter;
  var mode = book.chapLabel || 'ordinal';
  if(mode === 'none') return '';
  if(mode === 'ordinal'){
    if(book.lang === 'ps' && n <= 20){ return ((unit === 'part' || unit === 'story') ? BS.PS_ORD_F[n-1] : w.ord[n-1]) + ' ' + word; }
    if(book.lang === 'en' && n <= w.ord.length) return word + ' ' + w.ord[n-1];
    if(book.lang === 'fa' && n <= w.ord.length) return word + ' ' + w.ord[n-1];
    if(book.lang === 'ar' && unit === 'chapter' && n <= w.ord.length) return word + ' ' + w.ord[n-1];
  }
  return word + ' ' + BS.num(book, n);
};

/* ---------- page sizes (mm) ---------- */
BS.PAGES = [
  {id:'A5', w:148, h:210, name:{ps:'A5 — عام کتاب (۱۴٫۸ × ۲۱ سم)', en:'A5 — standard book (148 × 210 mm)'}, m:{t:20,b:21,i:19,o:16}},
  {id:'B5', w:176, h:250, name:{ps:'B5 — لوی کتاب (۱۷٫۶ × ۲۵ سم)', en:'B5 — large book (176 × 250 mm)'}, m:{t:23,b:24,i:22,o:19}},
  {id:'6x9', w:152.4, h:228.6, name:{ps:'۶×۹ انچه — نړیوال معیار', en:'6 × 9 in — trade standard'}, m:{t:21,b:22,i:20,o:17}},
  {id:'A4', w:210, h:297, name:{ps:'A4 — لویه پاڼه (۲۱ × ۲۹٫۷ سم)', en:'A4 — large sheet (210 × 297 mm)'}, m:{t:26,b:27,i:25,o:22}},
  {id:'POCKET', w:110, h:178, name:{ps:'جیبي (۱۱ × ۱۷٫۸ سم)', en:'Pocket (110 × 178 mm)'}, m:{t:15,b:16,i:14,o:12}},
  {id:'LETTER', w:215.9, h:279.4, name:{ps:'Letter — امریکايي پاڼه (۲۱٫۶ × ۲۷٫۹ سم)', en:'US Letter (8.5 × 11 in)'}, m:{t:25,b:26,i:25,o:22}}
];
/* a custom size is stored in the id itself: "C:140x200" (millimetres) */
BS.customPage = function(w, h){
  w = Math.min(420, Math.max(70, Math.round(+w || 148))); h = Math.min(600, Math.max(90, Math.round(+h || 210)));
  var k = Math.min(w / 148, h / 210);
  return {id:'C:'+w+'x'+h, w:w, h:h, custom:true, name:{ps:'خپله اندازه ('+w+' × '+h+' mm)', en:'Custom ('+w+' × '+h+' mm)'}, m:{t:Math.round(20*k), b:Math.round(21*k), i:Math.round(19*k), o:Math.round(16*k)}};
};
BS.pageOf = function(id){
  var m = /^C:(\d+)x(\d+)$/.exec(String(id || ''));
  if(m) return BS.customPage(+m[1], +m[2]);
  for(var i=0;i<BS.PAGES.length;i++) if(BS.PAGES[i].id===id) return BS.PAGES[i]; return BS.PAGES[0];
};

/* ---------- fonts ----------
   scale: optical size correction so every font looks the same size at "12pt";
   lh: line-height multiplier (Nastaliq needs much more room). All verified to contain the full Pashto alphabet. */
BS.FONTS = [
  {id:'naskh',  css:'"BS Naskh"',        name:{ps:'نسخ — نوټو', en:'Noto Naskh Arabic'}, rtl:true, scale:1,    lh:1,    sample:'پښتو ښکلې ژبه ده'},
  {id:'amiri',  css:'"BS Amiri"',        name:{ps:'امیري — کلاسیک نسخ', en:'Amiri (classic Naskh)'}, rtl:true, scale:1.08, lh:0.98, sample:'پښتو ښکلې ژبه ده'},
  {id:'schz',   css:'"BS Scheherazade"', name:{ps:'شهرزاد — دودیز', en:'Scheherazade New'}, rtl:true, scale:1.14, lh:1.02, sample:'پښتو ښکلې ژبه ده'},
  {id:'lateef', css:'"BS Lateef"',       name:{ps:'لطیف — نرم نسخ', en:'Lateef'}, rtl:true, scale:1.36, lh:0.9, sample:'پښتو ښکلې ژبه ده'},
  {id:'vazir',  css:'"BS Vazirmatn"',    name:{ps:'وزیرمتن — عصري', en:'Vazirmatn (modern)'}, rtl:true, scale:0.95, lh:1.02, sample:'پښتو ښکلې ژبه ده'},
  {id:'estedad',css:'"BS Estedad"',      name:{ps:'استعداد — عصري ساده', en:'Estedad (modern sans)'}, rtl:true, scale:0.95, lh:1.02, sample:'پښتو ښکلې ژبه ده'},
  {id:'nastaliq',css:'"BS Nastaliq"',    name:{ps:'نستعلیق', en:'Noto Nastaliq'}, rtl:true, scale:0.92, lh:1.42, sample:'پښتو ښکلې ژبه ده'},
  {id:'kufi',   css:'"BS Kufi"',         name:{ps:'کوفي — سرلیکونو ته', en:'Noto Kufi (headings)'}, rtl:true, scale:0.88, lh:1.05, sample:'پښتو ښکلې ژبه ده'},
  {id:'lora',   css:'"BS Lora"',         name:{ps:'لورا — لاتیني سېریف', en:'Lora (Latin serif)'}, rtl:false, scale:1, lh:0.86, sample:'The art of the book'},
  {id:'playfair',css:'"BS Playfair"',    name:{ps:'پلېفېر — لاتیني سرلیک', en:'Playfair Display (Latin)'}, rtl:false, scale:1, lh:0.86, sample:'The art of the book'}
];
/* extra fonts that can be downloaded once (needs internet) and are then kept on the phone */
BS.ONLINE_FONTS = [
  {id:'harmattan', css:'"BS Harmattan"', name:{ps:'هرمټان — روښانه نسخ', en:'Harmattan'}, rtl:true, scale:1.2, lh:0.95, kb:1130, online:true,
   files:[{w:'400', p:'harmattan/Harmattan-Regular.ttf'},{w:'700', p:'harmattan/Harmattan-Bold.ttf'}]},
  {id:'notosans', css:'"BS NotoSansArabic"', name:{ps:'نوټو سانس — پاک عصري', en:'Noto Sans Arabic'}, rtl:true, scale:0.95, lh:1.02, kb:825, online:true,
   files:[{w:'100 900', p:'notosansarabic/NotoSansArabic%5Bwdth%2Cwght%5D.ttf'}]},
  {id:'plex', css:'"BS Plex"', name:{ps:'پلېکس — تخنیکي', en:'IBM Plex Sans Arabic'}, rtl:true, scale:0.95, lh:1.02, kb:470, online:true,
   files:[{w:'400', p:'ibmplexsansarabic/IBMPlexSansArabic-Regular.ttf'},{w:'700', p:'ibmplexsansarabic/IBMPlexSansArabic-Bold.ttf'}]},
  {id:'kufam', css:'"BS Kufam"', name:{ps:'کوفام — هندسي کوفي', en:'Kufam'}, rtl:true, scale:0.9, lh:1.05, kb:420, online:true,
   files:[{w:'400 900', p:'kufam/Kufam%5Bwght%5D.ttf'}]},
  {id:'mada', css:'"BS Mada"', name:{ps:'مدا — ساده او لوستونکی', en:'Mada'}, rtl:true, scale:0.98, lh:1, kb:180, online:true,
   files:[{w:'200 900', p:'mada/Mada%5Bwght%5D.ttf'}]},
  {id:'garamond', css:'"BS Garamond"', name:{ps:'ګارامونډ — لاتیني کلاسیک', en:'EB Garamond (Latin)'}, rtl:false, scale:1.06, lh:0.84, kb:830, online:true,
   files:[{w:'400 800', p:'ebgaramond/EBGaramond%5Bwght%5D.ttf'}]}
];
BS.FONT_CDN = ['https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/', 'https://raw.githubusercontent.com/google/fonts/main/ofl/'];
BS.fontOf = function(id){
  var i; for(i=0;i<BS.FONTS.length;i++) if(BS.FONTS[i].id===id) return BS.FONTS[i];
  for(i=0;i<BS.ONLINE_FONTS.length;i++) if(BS.ONLINE_FONTS[i].id===id) return BS.ONLINE_FONTS[i];
  return BS.FONTS[0];
};
/* css stack: chosen font first, then a sensible partner for the other script */
BS.fontStack = function(id){
  var f = BS.fontOf(id);
  return f.rtl ? (f.css + ',"BS Naskh","BS Lora",serif') : (f.css + ',"BS Naskh",serif');
};

/* ---------- genres ---------- */
BS.GENRES = [
  {id:'novel',    name:{ps:'ناول', en:'Novel'}, tpl:'novel', unit:'chapter', n:3, on:['halftitle','titlepage','copyright','dedication','toc','about','backcover'],
   titles:{ps:['د … سیوری','وروستی …','کله چې … راستون شو','د … هغه شپه','… او نور هېڅ'], en:['The Shadow of …','The Last …','When … Returned','That Night in …','… and Nothing Else']}},
  {id:'stories',  name:{ps:'لنډې کیسې', en:'Short stories'}, tpl:'stories', unit:'story', n:4, on:['titlepage','copyright','dedication','toc','preface','about','backcover'],
   titles:{ps:['د … کیسې','… او نورې کیسې','له … څخه کیسې','اووه کیسې، یوه شپه','هغه څه چې ونه ویل شول'], en:['Tales of …','… and Other Stories','Stories from …','Seven Tales, One Night','What Was Left Unsaid']}},
  {id:'poetry',   name:{ps:'شعري ټولګه', en:'Poetry collection'}, tpl:'poetry', unit:'poem', n:5, on:['titlepage','copyright','dedication','epigraph','toc','preface','about','backcover'],
   titles:{ps:['د زړه غږ','د … څاڅکي','ماته هنداره','د سپوږمۍ لاندې','… او زه'], en:['Voice of the Heart','Drops of …','The Broken Mirror','Under the Moon','… and I']}},
  {id:'memoir',   name:{ps:'یادښتونه / ژوندلیک', en:'Memoir / biography'}, tpl:'memoir', unit:'chapter', n:4, on:['halftitle','titlepage','copyright','dedication','toc','preface','conclusion','about','backcover'],
   titles:{ps:['زما د ژوند پاڼې','له … تر …','هغه ورځې','یو ژوند، ډېرې کیسې','د … په لور'], en:['Pages of My Life','From … to …','Those Days','One Life, Many Stories','Towards …']}},
  {id:'religious',name:{ps:'دیني کتاب', en:'Religious'}, tpl:'religious', unit:'chapter', n:4, on:['titlepage','copyright','toc','preface','intro','conclusion','references','about','backcover'],
   titles:{ps:['د … لارښود','د … فضیلتونه','څلوېښت …','د ایمان رڼا','… په اسانه ژبه'], en:['A Guide to …','The Virtues of …','Forty …','The Light of Faith','… in Simple Words']}},
  {id:'academic', name:{ps:'علمي / څېړنیز', en:'Academic / research'}, tpl:'academic', unit:'chapter', n:5, on:['titlepage','copyright','toc','foreword','preface','intro','conclusion','appendix','glossary','references','about','backcover'],
   titles:{ps:['د … اساسات','… : تیوري او عمل','په … کې څېړنه','د … لنډه پېژندنه','… : یوه تحلیلي کتنه'], en:['Foundations of …','…: Theory and Practice','A Study of …','A Short Introduction to …','…: An Analytical Review']}},
  {id:'textbook', name:{ps:'درسي کتاب', en:'Textbook'}, tpl:'textbook', unit:'lesson', n:6, on:['titlepage','copyright','toc','preface','glossary','references','backcover'],
   titles:{ps:['… د پیل کوونکو لپاره','اسانه …','… ګام په ګام','د … لومړی کتاب','… په ۳۰ لوستونو کې'], en:['… for Beginners','… Made Easy','… Step by Step','A First Book of …','… in 30 Lessons']}},
  {id:'children', name:{ps:'د ماشومانو کتاب', en:'Children’s book'}, tpl:'children', unit:'story', n:4, on:['titlepage','copyright','dedication','toc','backcover'],
   titles:{ps:['وړوکی … او لوی خوب','د … ملګري','هوښیار …','د ځنګل کیسې','… چېرته لاړ؟'], en:['Little … and the Big Dream','The Friends of …','Clever …','Tales of the Forest','Where Did … Go?']}},
  {id:'history',  name:{ps:'تاریخ', en:'History'}, tpl:'history', unit:'chapter', n:5, on:['halftitle','titlepage','copyright','toc','preface','intro','conclusion','references','about','backcover'],
   titles:{ps:['د … تاریخ','… : له پیله تر نن','د … هېر شوي کلونه','… د تاریخ په هنداره کې','د … لنډ تاریخ'], en:['A History of …','…: From the Beginning to Today','The Forgotten Years of …','… in the Mirror of History','A Short History of …']}},
  {id:'selfhelp', name:{ps:'لارښود / ځان‌جوړونه', en:'Guide / self-help'}, tpl:'navygold', unit:'chapter', n:5, on:['titlepage','copyright','dedication','toc','intro','conclusion','about','backcover'],
   titles:{ps:['د … هنر','… څنګه؟','اووه ګامونه تر …','بریالی …','له صفر څخه تر …'], en:['The Art of …','How to …','Seven Steps to …','The Successful …','From Zero to …']}},
  {id:'essays',   name:{ps:'مقالې او لیکنې', en:'Essays'}, tpl:'journal', unit:'chapter', n:5, on:['titlepage','copyright','toc','preface','about','backcover'],
   titles:{ps:['فکرونه او خبرې','د … په اړه','زما لیکنې','… او ټولنه','څو خبرې'], en:['Thoughts and Words','On …','Collected Writings','… and Society','A Few Words']}},
  {id:'other',    name:{ps:'بل ډول', en:'Other'}, tpl:'classic', unit:'chapter', n:3, on:['titlepage','copyright','toc','preface','about','backcover'],
   titles:{ps:['د … کتاب','… : یوه کتنه','زما …','د … په اړه','… لنډ لارښود'], en:['The Book of …','…: An Overview','My …','About …','A Short Guide to …']}}
];
BS.genreOf = function(id){ for(var i=0;i<BS.GENRES.length;i++) if(BS.GENRES[i].id===id) return BS.GENRES[i]; return BS.GENRES[BS.GENRES.length-1]; };

BS.TITLE_TIPS = {
  ps:['لنډ سرلیک په یاد پاتې کېږي: له ۲ تر ۵ کلمو ښه دی.','سرلیک باید د کتاب اصلي خبره یا احساس ورسوي.','که سرلیک لنډ وي، لاندې‌سرلیک (subtitle) دې تشریح ورکړي.','سرلیک په لوړ غږ ووایه؛ که اسانه وویل شي، ښه دی.','مخکې له وروستۍ پرېکړې وګوره چې بل کتاب دا نوم نه لري.'],
  en:['Short titles are remembered: 2–5 words work best.','The title should carry the book’s main idea or feeling.','If the title is short, let the subtitle explain it.','Say the title aloud; if it is easy to say, it is good.','Before you decide, check that no other book has the same name.']
};

/* ---------- section types ---------- */
/* zone: front | body | back ; multi: user may add several ; display: laid out as a centred single page */
BS.SECTIONS = {
  halftitle:{zone:'front', order:1, auto:true, display:true, name:{ps:'لنډ سرلیک پاڼه', en:'Half title'},
    guide:{ps:'د کتاب لومړۍ ورقه ده چې یوازې د کتاب نوم پرې لیکل کېږي — بې له لیکوال او نورو معلوماتو. دا پاڼه پخپله له سرلیک څخه جوړېږي.', en:'The very first leaf: only the book’s title, without author or other details. It is generated from your title automatically.'}},
  titlepage:{zone:'front', order:2, auto:true, display:true, name:{ps:'د سرلیک پاڼه', en:'Title page'},
    guide:{ps:'بشپړ سرلیک، لاندې‌سرلیک، د لیکوال نوم، او لاندې خپرندوی، ښار او کال. دا پاڼه پخپله جوړېږي؛ معلومات یې د «کتاب معلومات» کې بدلولی شې.', en:'Full title, subtitle, author, and at the foot the publisher, city and year. Generated automatically from the book details.'}},
  copyright:{zone:'front', order:3, name:{ps:'د کتاب پېژندنه او حقوق', en:'Copyright page'},
    guide:{ps:'د کتاب رسمي پېژندنه: نوم، لیکوال، خپرندوی، د چاپ کال او وار، شمېر، ډیزاین، او د حقوقو یادښت. په کوچنیو تورو د پاڼې په ښکته برخه کې راځي.', en:'The book’s official record: title, author, publisher, year and edition, print run, design, and the rights notice. Set small, at the foot of the page.'},
    sugg:{ps:['<p><b>د کتاب نوم:</b> {title}</p><p><b>لیکوال:</b> {author}</p><p><b>خپرندوی:</b> …</p><p><b>د چاپ کال:</b> {year}</p><p><b>د چاپ وار:</b> لومړی</p><p><b>چاپ شمېر:</b> ۱۰۰۰ ټوکه</p><p><b>ډیزاین او کمپوز:</b> …</p><p>د دې کتاب ټول حقوق له لیکوال سره خوندي دي. د لیکوال له لیکلي اجازې پرته یې چاپول، کاپي کول او خپرول منع دي.</p>'],
          en:['<p><b>Title:</b> {title}</p><p><b>Author:</b> {author}</p><p><b>Publisher:</b> …</p><p><b>Year:</b> {year}</p><p><b>Edition:</b> First</p><p><b>Design and layout:</b> …</p><p>Copyright © {year} {author}. All rights reserved. No part of this book may be reproduced or shared in any form without the written permission of the author.</p>']}},
  dedication:{zone:'front', order:4, display:true, name:{ps:'ډالۍ (اهدا)', en:'Dedication'},
    guide:{ps:'یوه لنډه، له زړه راوتلې کرښه چې کتاب چاته ډالۍ کوې. له یوې تر دریو کرښو ډېره مه لیکه.', en:'A short, heartfelt line naming who the book is for. Keep it to one to three lines.'},
    sugg:{ps:['<p>خپلې مهربانې مور او پلار ته،<br>چې ما ته یې لیک او لوست راوښود.</p>','<p>هغو ځوانانو ته<br>چې د قلم په زور خپل سبا جوړوي.</p>','<p>خپل هېواد او د هغه زغمناکو خلکو ته.</p>','<p>خپلو ښوونکو ته، چې د پوهې ډېوه یې زما په لاس کې راکړه.</p>'],
          en:['<p>For my mother and father,<br>who taught me to read and to write.</p>','<p>For the young,<br>who build their tomorrow with a pen.</p>','<p>To my teachers, who placed the lamp of knowledge in my hand.</p>']}},
  epigraph:{zone:'front', order:5, display:true, name:{ps:'زرینه وینا (اپیګراف)', en:'Epigraph'},
    guide:{ps:'یو لنډ بیت، متل یا وینا چې د کتاب روح څرګندوي. د ویونکي نوم لاندې ولیکه. یوازې هغه وینا وکاروه چې سرچینه یې درته معلومه وي.', en:'A short verse, proverb or quotation that sets the tone of the book. Put the speaker’s name beneath it. Only use a quotation whose source you know.'},
    sugg:{ps:['<p>«دلته خپله خوښه وینا یا بیت ولیکه.»</p><p>— د ویونکي نوم</p>'], en:['<p>“Write your chosen quotation or verse here.”</p><p>— Name of the speaker</p>']}},
  toc:{zone:'front', order:6, auto:true, name:{ps:'لړلیک', en:'Table of contents'},
    guide:{ps:'لړلیک پخپله جوړېږي: د هر څپرکي نوم او د مخ شمېره د PDF جوړولو پر وخت په سمه توګه لیکل کېږي. ته یې لاسي مه لیکه.', en:'Generated automatically: every chapter title and its correct page number are written when the pages are built. You never type it by hand.'}},
  foreword:{zone:'front', order:7, name:{ps:'تقریظ', en:'Foreword'},
    guide:{ps:'تقریظ بل څوک لیکي — یو پېژندل شوی لیکوال، استاد یا متخصص — چې کتاب او لیکوال لوستونکو ته ورپېژني. په پای کې د هغه نوم، دنده او نېټه راځي.', en:'Written by someone else — a known writer, teacher or expert — who introduces the book and its author. It ends with their name, position and date.'},
    sugg:{ps:['<p>د دې کتاب مسوده مې ولوسته…</p><p>(د تقریظ لیکوونکي لیکنه دلته راځي.)</p><p style="text-align:left">په درنښت<br>نوم او دنده<br>نېټه</p>'], en:['<p>I have read the manuscript of this book…</p><p>(The foreword writer’s text goes here.)</p><p style="text-align:right">With respect,<br>Name and position<br>Date</p>']}},
  preface:{zone:'front', order:8, name:{ps:'سریزه', en:'Preface'},
    guide:{ps:'سریزه لیکوال پخپله لیکي: ولې مې دا کتاب ولیکه، څنګه ولیکل شو، چا مرسته وکړه. لنډه، صادقانه او شخصي وي. په پای کې نوم، ځای او نېټه.', en:'Written by the author: why I wrote this book, how it came to be, who helped. Short, honest and personal. End with name, place and date.'},
    sugg:{ps:['<p><b>ولې مې دا کتاب ولیکه؟</b> …</p><p><b>دا کتاب چاته دی؟</b> …</p><p><b>څنګه ولیکل شو؟</b> …</p><p><b>مننه:</b> له … څخه مننه کوم چې …</p><p style="text-align:left">{author}<br>ښار، {year}</p>'],
          en:['<p><b>Why did I write this book?</b> …</p><p><b>Who is it for?</b> …</p><p><b>How was it written?</b> …</p><p><b>Thanks:</b> I am grateful to … who …</p><p style="text-align:right">{author}<br>City, {year}</p>']}},
  intro:{zone:'front', order:9, name:{ps:'مقدمه', en:'Introduction'},
    guide:{ps:'مقدمه د کتاب د موضوع دروازه ده: موضوع څه ده، ولې مهمه ده، کتاب څنګه ترتیب شوی او لوستونکی به څه زده کړي. له سریزې سره توپیر لري — سریزه د لیکوال خبره ده، مقدمه د موضوع.', en:'The doorway into the subject: what the topic is, why it matters, how the book is organised, and what the reader will gain. Unlike the preface, it is about the subject, not the author.'},
    sugg:{ps:['<p><b>موضوع:</b> دا کتاب د … په اړه دی.</p><p><b>اهمیت:</b> دا موضوع ځکه مهمه ده چې …</p><p><b>د کتاب جوړښت:</b> په لومړي څپرکي کې …، په دویم کې …، او په پای کې …</p><p><b>لوستونکی به څه ترلاسه کړي:</b> …</p>'],
          en:['<p><b>The subject:</b> This book is about …</p><p><b>Why it matters:</b> …</p><p><b>How the book is organised:</b> Chapter one …, chapter two …, and finally …</p><p><b>What the reader will gain:</b> …</p>']}},
  part:{zone:'body', multi:true, display:true, name:{ps:'برخه', en:'Part'},
    guide:{ps:'لوی کتابونه په برخو وېشل کېږي؛ هره برخه څو څپرکي لري. د برخې سرلیک په یوه ځانګړې پاڼه راځي. لاندې یې لنډه تشریح هم لیکلی شې.', en:'Long books are divided into parts, each holding several chapters. A part title gets a page of its own; you may add a short line beneath it.'}},
  chapter:{zone:'body', multi:true, name:{ps:'څپرکی', en:'Chapter'},
    guide:{ps:'هر څپرکی یوه بشپړه خبره لري. په یوه کش کوونکې کرښه یې پیل کړه، پراګرافونه لنډ وساته (۳–۶ جملې)، او په داسې خبره یې پای ته ورسوه چې لوستونکی بل څپرکي ته وهڅوي.', en:'Each chapter carries one complete idea. Open with a line that pulls the reader in, keep paragraphs short (3–6 sentences), and close in a way that leads to the next chapter.'},
    sugg:{ps:['<p>(د څپرکي پیل: یوه پوښتنه، یوه صحنه یا یوه حیرانوونکې خبره.)</p><p>(اصلي برخه: خپله خبره په ترتیب سره ووایه.)</p><p>(پای: لنډیز یا د راتلونکي څپرکي لپاره تلوسه.)</p>'],
          en:['<p>(Opening: a question, a scene, or a surprising statement.)</p><p>(Body: tell your point in order.)</p><p>(Close: a summary, or a hook for the next chapter.)</p>']}},
  conclusion:{zone:'back', order:1, name:{ps:'پایله', en:'Conclusion'},
    guide:{ps:'د کتاب اصلي ټکي په لنډه توګه بیا یاد کړه، وروستۍ پیغام ورکړه، او که غواړې لوستونکي ته یو عملي ګام وروښیه. نوې موضوع مه پیلوه.', en:'Briefly gather the main points, give your final message, and, if you wish, one practical next step. Do not start a new topic here.'},
    sugg:{ps:['<p>په دې کتاب کې مو ولیدل چې …</p><p>تر ټولو مهمه خبره دا ده چې …</p><p>هیله ده چې لوستونکی …</p>'], en:['<p>In this book we have seen that …</p><p>The most important point is …</p><p>My hope is that the reader …</p>']}},
  appendix:{zone:'back', order:2, multi:true, name:{ps:'ضمیمه', en:'Appendix'},
    guide:{ps:'هغه اضافي مواد چې په متن کې ځای نه لري خو ګټور دي: جدولونه، اسناد، نقشې، فورمې یا اوږدې بېلګې.', en:'Extra material that is useful but does not fit in the main text: tables, documents, maps, forms or long examples.'}},
  glossary:{zone:'back', order:3, name:{ps:'وییپانګه', en:'Glossary'},
    guide:{ps:'د کتاب ځانګړې یا سختې اصطلاحګانې د الفبا په ترتیب، هره یوه له لنډې مانا سره. اصطلاح غټه (Bold) ولیکه.', en:'The book’s special or difficult terms in alphabetical order, each with a short meaning. Put the term in bold.'},
    sugg:{ps:['<p><b>اصطلاح:</b> د هغې لنډه مانا.</p><p><b>بله اصطلاح:</b> د هغې لنډه مانا.</p>'], en:['<p><b>Term:</b> its short meaning.</p><p><b>Another term:</b> its short meaning.</p>']}},
  references:{zone:'back', order:4, name:{ps:'اخځلیکونه', en:'References'},
    guide:{ps:'هغه کتابونه، مقالې او وېبپاڼې چې ګټه دې ترې اخیستې. یو ډول بڼه وساته: لیکوال، د اثر نوم، خپرندوی، ځای، کال. د الفبا په ترتیب یې ولیکه.', en:'The books, articles and websites you used. Keep one format: author, title, publisher, place, year. List them alphabetically.'},
    sugg:{ps:['<ol><li>د لیکوال نوم. <i>د کتاب نوم</i>. خپرندوی، ښار، کال.</li><li>د لیکوال نوم. «د مقالې نوم». د مجلې نوم، ګڼه، کال، مخونه.</li></ol>'], en:['<ol><li>Author. <i>Title of the Book</i>. Publisher, City, Year.</li><li>Author. “Title of the Article.” Journal, issue, year, pages.</li></ol>']}},
  about:{zone:'back', order:5, name:{ps:'د لیکوال پېژندنه', en:'About the author'},
    guide:{ps:'په دریم شخص لنډه پېژندنه (۵۰–۱۵۰ کلمې): چېرته زېږېدلی، زده کړې، دنده، نور آثار او د اړیکې لاره. انځور هم ورسره ایښودلی شې.', en:'A short third-person biography (50–150 words): birthplace, education, work, other books and how to reach the author. You may add a photo.'},
    sugg:{ps:['<p>{author} په … کال په … کې زېږېدلی دی. لومړنۍ زده کړې یې په … او لوړې زده کړې یې په … کې کړې دي. اوس مهال په … بوخت دی. «{title}» یې … اثر دی.</p><p>اړیکه: …</p>'],
          en:['<p>{author} was born in … in …. He studied at … and now works as …. “{title}” is his … book.</p><p>Contact: …</p>']}},
  backcover:{zone:'back', order:6, display:true, name:{ps:'د شا پوښ لیکنه', en:'Back cover text'},
    guide:{ps:'د کتاب شاته لنډه، کش کوونکې لیکنه (۸۰–۱۵۰ کلمې) چې لوستونکی اخیستلو ته وهڅوي: کتاب د څه په اړه دی، چاته دی او څه ګټه لري. کیسه مه افشا کوه.', en:'A short, inviting text for the back of the book (80–150 words) that makes a reader want it: what it is about, who it is for and what it gives. Never give the ending away.'},
    sugg:{ps:['<p>دا کتاب تاسو ته … درښيي.</p><p>په دې کتاب کې به ولولئ:</p><ul><li>…</li><li>…</li><li>…</li></ul><p>که غواړئ چې …، دا کتاب ستاسو لپاره دی.</p>'], en:['<p>This book shows you …</p><p>Inside you will find:</p><ul><li>…</li><li>…</li><li>…</li></ul><p>If you want to …, this book is for you.</p>']}}
};
BS.FRONT_ORDER = ['halftitle','titlepage','copyright','dedication','epigraph','toc','foreword','preface','intro'];
BS.BACK_ORDER = ['conclusion','appendix','glossary','references','about','backcover'];
BS.secName = function(type){ return BS.L(BS.SECTIONS[type].name); };
/* default printed title of a section, in the BOOK language */
BS.SEC_TITLES = {
  ps:{copyright:'د کتاب پېژندنه', dedication:'ډالۍ', epigraph:'', toc:'لړلیک', foreword:'تقریظ', preface:'سریزه', intro:'مقدمه', conclusion:'پایله', appendix:'ضمیمه', glossary:'وییپانګه', references:'اخځلیکونه', about:'د لیکوال پېژندنه', backcover:''},
  fa:{copyright:'شناسنامهٔ کتاب', dedication:'اهدا', epigraph:'', toc:'فهرست مطالب', foreword:'تقریظ', preface:'پیشگفتار', intro:'مقدمه', conclusion:'نتیجه', appendix:'ضمیمه', glossary:'واژه‌نامه', references:'منابع', about:'دربارهٔ نویسنده', backcover:''},
  ar:{copyright:'بيانات الكتاب', dedication:'إهداء', epigraph:'', toc:'المحتويات', foreword:'تقديم', preface:'تمهيد', intro:'مقدمة', conclusion:'خاتمة', appendix:'ملحق', glossary:'المصطلحات', references:'المراجع', about:'عن المؤلف', backcover:''},
  ur:{copyright:'کتاب کی تفصیل', dedication:'انتساب', epigraph:'', toc:'فہرست', foreword:'تقریظ', preface:'پیش لفظ', intro:'مقدمہ', conclusion:'اختتامیہ', appendix:'ضمیمہ', glossary:'فرہنگ', references:'حوالہ جات', about:'مصنف کا تعارف', backcover:''},
  en:{copyright:'Copyright', dedication:'Dedication', epigraph:'', toc:'Contents', foreword:'Foreword', preface:'Preface', intro:'Introduction', conclusion:'Conclusion', appendix:'Appendix', glossary:'Glossary', references:'References', about:'About the Author', backcover:''}
};

/* ---------- templates ----------
   open: chapter-opening style; orn: ornament id; frame: page border style */
BS.OPENS = [
  {id:'centered', name:{ps:'منځنی — کلاسیک', en:'Centred — classic'}},
  {id:'bignum',   name:{ps:'لویه شمېره', en:'Big number'}},
  {id:'banner',   name:{ps:'رنګین پټی', en:'Colour band'}},
  {id:'siderule', name:{ps:'څنګ کرښه', en:'Side rule'}},
  {id:'boxed',    name:{ps:'چوکاټ', en:'Boxed'}},
  {id:'underline',name:{ps:'لاندې کرښه', en:'Underlined'}},
  {id:'ornate',   name:{ps:'ګلدار', en:'Ornamental'}},
  {id:'minimal',  name:{ps:'ساده', en:'Minimal'}}
];
BS.ORNS = [
  {id:'diamonds', name:{ps:'الماسونه', en:'Diamonds'}}, {id:'flourish', name:{ps:'ګل‌کرښه', en:'Flourish'}},
  {id:'star', name:{ps:'ستوری', en:'Star'}}, {id:'dots', name:{ps:'ټکي', en:'Dots'}},
  {id:'wave', name:{ps:'څپه', en:'Wave'}}, {id:'leaf', name:{ps:'پاڼه', en:'Leaf'}},
  {id:'line', name:{ps:'نرۍ کرښه', en:'Thin rule'}}, {id:'none', name:{ps:'هېڅ', en:'None'}}
];
BS.TEMPLATES = [
  {id:'classic', name:{ps:'کلاسیک', en:'Classic'}, desc:{ps:'دودیز ادبي کتاب، تور لیک، منځني سرلیکونه', en:'Traditional literary book, black ink, centred headings'},
   body:'amiri', head:'amiri', fs:12, lh:1.85, ink:'#1a1a1a', accent:'#7a1f1f', paper:'#ffffff', open:'centered', orn:'flourish', indent:true, frame:'none', rule:true,
   cover:{layout:'frame', c1:'#5b1414', c2:'#2e0808', fg:'#f3e3b3', accent:'#d9b25f', pattern:'none'}},
  {id:'navygold', name:{ps:'عصري نیلي‌طلايي', en:'Modern navy & gold'}, desc:{ps:'پاک عصري ډیزاین، نیلي سرلیکونه او طلايي کرښې', en:'Clean modern design, navy headings with gold rules'},
   body:'naskh', head:'vazir', fs:11.5, lh:1.95, ink:'#16202e', accent:'#0b2545', accent2:'#c9a24b', paper:'#ffffff', open:'siderule', orn:'diamonds', indent:false, frame:'none', rule:true,
   cover:{layout:'band', c1:'#0b2545', c2:'#13315c', fg:'#f4e3b1', accent:'#c9a24b', pattern:'girih'}},
  {id:'minimal', name:{ps:'ساده', en:'Minimal'}, desc:{ps:'ډېره سپینه فضا، نرۍ کرښې، هېڅ زینت نه', en:'Generous white space, hairlines, no ornament'},
   body:'vazir', head:'vazir', fs:10.5, lh:2, ink:'#222222', accent:'#222222', paper:'#ffffff', open:'minimal', orn:'none', indent:false, frame:'none', rule:false,
   cover:{layout:'minimal', c1:'#f4f1ea', c2:'#f4f1ea', fg:'#1c1c1c', accent:'#b3541e', pattern:'none'}},
  {id:'poetry', name:{ps:'شعري ټولګه', en:'Poetry'}, desc:{ps:'نستعلیق سرلیکونه، منځنۍ بیتونه، نرم زینت', en:'Nastaliq headings, centred verse, gentle ornament'},
   body:'schz', head:'nastaliq', fs:13, lh:2.05, ink:'#22201c', accent:'#7b3f61', paper:'#fffdf8', open:'ornate', orn:'leaf', indent:false, frame:'none', rule:false, align:'center',
   cover:{layout:'medallion', c1:'#4a1f3d', c2:'#22101f', fg:'#f6e6c8', accent:'#d7a86e', pattern:'stars'}},
  {id:'novel', name:{ps:'ناول', en:'Novel'}, desc:{ps:'اوږد متن ته آرام لیک، لویې د څپرکو شمېرې', en:'Comfortable long-reading text, big chapter numerals'},
   body:'naskh', head:'amiri', fs:11.5, lh:1.9, ink:'#1c1c1c', accent:'#30475e', paper:'#fffefb', open:'bignum', orn:'dots', indent:true, frame:'none', rule:false,
   cover:{layout:'photo', c1:'#1f2f3f', c2:'#0d1620', fg:'#ffffff', accent:'#e0b973', pattern:'none'}},
  {id:'academic', name:{ps:'علمي', en:'Academic'}, desc:{ps:'څېړنیز کتاب، شمېرل شوي سرلیکونه، روښانه جوړښت', en:'Research book, clear structure, underlined headings'},
   body:'naskh', head:'estedad', fs:11, lh:1.85, ink:'#111111', accent:'#1d3557', paper:'#ffffff', open:'underline', orn:'line', indent:true, frame:'none', rule:true, page:'B5',
   cover:{layout:'topblock', c1:'#1d3557', c2:'#274c77', fg:'#ffffff', accent:'#e9c46a', pattern:'lines'}},
  {id:'children', name:{ps:'د ماشومانو', en:'Children'}, desc:{ps:'لوی لیک، روښانه رنګونه، خوښ ډیزاین', en:'Large type, bright colours, cheerful design'},
   body:'vazir', head:'vazir', fs:15, lh:2.1, ink:'#22313f', accent:'#e76f51', accent2:'#2a9d8f', paper:'#fffdf5', open:'banner', orn:'star', indent:false, frame:'round', rule:false, align:'start',
   cover:{layout:'classic', c1:'#ffb703', c2:'#fb8500', fg:'#1d3557', accent:'#ffffff', pattern:'dots'}},
  {id:'religious', name:{ps:'دیني', en:'Religious'}, desc:{ps:'شین او طلايي، چوکاټ لرونکې پاڼې، درنه بڼه', en:'Green and gold, framed pages, dignified look'},
   body:'schz', head:'amiri', fs:12.5, lh:1.95, ink:'#14251a', accent:'#14532d', accent2:'#b8902f', paper:'#fffef9', open:'ornate', orn:'star', indent:true, frame:'double', rule:true,
   cover:{layout:'frame', c1:'#0f3d24', c2:'#082414', fg:'#f5e6b8', accent:'#d4af37', pattern:'girih'}},
  {id:'memoir', name:{ps:'یادښتونه', en:'Memoir'}, desc:{ps:'تود رنګونه، شخصي او آرام احساس', en:'Warm tones, a personal and calm feel'},
   body:'lateef', head:'lateef', fs:12, lh:1.9, ink:'#2b211a', accent:'#8a4b2a', paper:'#fdf9f1', open:'centered', orn:'wave', indent:true, frame:'none', rule:false,
   cover:{layout:'side', c1:'#efe4d0', c2:'#e2d2b4', fg:'#3a2a1c', accent:'#8a4b2a', pattern:'none'}},
  {id:'history', name:{ps:'تاریخ', en:'History'}, desc:{ps:'درنه بڼه، چوکاټ شوي سرلیکونه، سور بخن رنګ', en:'Formal look, boxed headings, deep maroon'},
   body:'amiri', head:'kufi', fs:11.5, lh:1.85, ink:'#1a1614', accent:'#6b2d2d', accent2:'#a8823a', paper:'#fffdf8', open:'boxed', orn:'diamonds', indent:true, frame:'none', rule:true,
   cover:{layout:'topblock', c1:'#4a1f1f', c2:'#2a1010', fg:'#f1e2c0', accent:'#c29a52', pattern:'diamonds'}},
  {id:'textbook', name:{ps:'درسي', en:'Textbook'}, desc:{ps:'روښانه آبي، لوستو ته ترتیب، څرګند سرلیکونه', en:'Clear blue, organised for lessons, strong headings'},
   body:'vazir', head:'estedad', fs:11.5, lh:1.95, ink:'#16222e', accent:'#0f5c8c', accent2:'#f4a261', paper:'#ffffff', open:'banner', orn:'line', indent:false, frame:'none', rule:true, page:'B5', align:'start',
   cover:{layout:'side', c1:'#0f5c8c', c2:'#0a3d5e', fg:'#ffffff', accent:'#f4a261', pattern:'lines'}},
  {id:'stories', name:{ps:'لنډې کیسې', en:'Short stories'}, desc:{ps:'شین‌آبي رنګ، سپک او روان', en:'Teal accent, light and flowing'},
   body:'naskh', head:'estedad', fs:11.5, lh:1.9, ink:'#1b2326', accent:'#1f6f78', paper:'#ffffff', open:'underline', orn:'wave', indent:true, frame:'none', rule:false,
   cover:{layout:'classic', c1:'#1f6f78', c2:'#0e3b40', fg:'#f2f7f5', accent:'#f2c57c', pattern:'waves'}},
  {id:'royal', name:{ps:'شاهي', en:'Royal'}, desc:{ps:'ارغواني او طلايي، کوفي سرلیکونه، ګلدار پیلونه', en:'Purple and gold, Kufi headings, ornate openings'},
   body:'amiri', head:'kufi', fs:12, lh:1.9, ink:'#1d1826', accent:'#4b2a6b', accent2:'#c9a24b', paper:'#fffefb', open:'ornate', orn:'flourish', indent:true, frame:'single', rule:true,
   cover:{layout:'medallion', c1:'#2f1a47', c2:'#170c26', fg:'#f3e3b3', accent:'#c9a24b', pattern:'girih'}},
  {id:'journal', name:{ps:'مقالې', en:'Essays'}, desc:{ps:'خړ عصري، څنګ کرښه، ژورنالي بڼه', en:'Modern grey, side rule, editorial feel'},
   body:'estedad', head:'estedad', fs:10.5, lh:2, ink:'#23272b', accent:'#3d4a55', accent2:'#d1495b', paper:'#ffffff', open:'siderule', orn:'line', indent:false, frame:'none', rule:true,
   cover:{layout:'minimal', c1:'#23272b', c2:'#23272b', fg:'#f5f5f2', accent:'#d1495b', pattern:'none'}},
  {id:'english', name:{ps:'انګلیسي کلاسیک', en:'English classic'}, desc:{ps:'د لاتیني لیک لپاره: لورا او پلېفېر', en:'For Latin script: Lora with Playfair headings'},
   body:'lora', head:'playfair', fs:11, lh:1.6, ink:'#1a1a1a', accent:'#1f3a5f', paper:'#ffffff', open:'centered', orn:'flourish', indent:true, frame:'none', rule:true,
   cover:{layout:'frame', c1:'#1f3a5f', c2:'#0f1f33', fg:'#f4ecd8', accent:'#c9a24b', pattern:'none'}},
  /* --- need a downloadable font (online extras) --- */
  {id:'harmony', name:{ps:'هرمټان', en:'Harmattan'}, desc:{ps:'روښانه او پراخ نسخ — آنلاین فونټ', en:'Open, airy Naskh — online font'}, needs:'harmattan',
   body:'harmattan', head:'harmattan', fs:12, lh:1.9, ink:'#1b1b1b', accent:'#9c4221', paper:'#ffffff', open:'centered', orn:'dots', indent:true, frame:'none', rule:false,
   cover:{layout:'band', c1:'#9c4221', c2:'#6b2a12', fg:'#fff5e6', accent:'#f6c177', pattern:'dots'}},
  {id:'technical', name:{ps:'تخنیکي', en:'Technical'}, desc:{ps:'د کمپیوټر او تخنیکي کتابونو لپاره — آنلاین فونټ', en:'For computing and technical books — online font'}, needs:'plex',
   body:'plex', head:'plex', fs:10.5, lh:1.95, ink:'#161616', accent:'#0f62fe', paper:'#ffffff', open:'underline', orn:'line', indent:false, frame:'none', rule:true, page:'B5', align:'start',
   cover:{layout:'side', c1:'#161616', c2:'#262626', fg:'#ffffff', accent:'#0f62fe', pattern:'lines'}},
  {id:'geometric', name:{ps:'هندسي', en:'Geometric'}, desc:{ps:'هندسي کوفي سرلیکونه — آنلاین فونټ', en:'Geometric Kufi headings — online font'}, needs:'kufam',
   body:'naskh', head:'kufam', fs:11.5, lh:1.9, ink:'#1c1c1c', accent:'#0d6e6e', accent2:'#ff8c42', paper:'#ffffff', open:'boxed', orn:'diamonds', indent:false, frame:'none', rule:true,
   cover:{layout:'topblock', c1:'#0d6e6e', c2:'#084545', fg:'#ffffff', accent:'#ff8c42', pattern:'diamonds'}},
  {id:'clean', name:{ps:'پاک', en:'Clean'}, desc:{ps:'ډېر پاک او عصري لیک — آنلاین فونټ', en:'Very clean modern type — online font'}, needs:'notosans',
   body:'notosans', head:'notosans', fs:10.5, lh:2, ink:'#202124', accent:'#1a73e8', paper:'#ffffff', open:'minimal', orn:'none', indent:false, frame:'none', rule:false,
   cover:{layout:'minimal', c1:'#ffffff', c2:'#ffffff', fg:'#202124', accent:'#1a73e8', pattern:'none'}}
];
BS.tplOf = function(id){ for(var i=0;i<BS.TEMPLATES.length;i++) if(BS.TEMPLATES[i].id===id) return BS.TEMPLATES[i]; return BS.TEMPLATES[0]; };

BS.COVER_LAYOUTS = [
  {id:'classic', name:{ps:'کلاسیک منځنی', en:'Classic centred'}},
  {id:'frame', name:{ps:'چوکاټ', en:'Framed'}},
  {id:'band', name:{ps:'منځنی پټی', en:'Centre band'}},
  {id:'topblock', name:{ps:'دوه رنګه', en:'Two-tone'}},
  {id:'side', name:{ps:'څنګ پټی', en:'Side strip'}},
  {id:'photo', name:{ps:'بشپړ انځور', en:'Full photo'}},
  {id:'medallion', name:{ps:'مډال', en:'Medallion'}},
  {id:'minimal', name:{ps:'ساده', en:'Minimal'}}
];
BS.PATTERNS = [
  {id:'none', name:{ps:'هېڅ', en:'None'}}, {id:'girih', name:{ps:'اسلامي هندسي', en:'Geometric star'}},
  {id:'stars', name:{ps:'ستوري', en:'Stars'}}, {id:'dots', name:{ps:'ټکي', en:'Dots'}},
  {id:'lines', name:{ps:'کرښې', en:'Lines'}}, {id:'diamonds', name:{ps:'الماس', en:'Diamonds'}},
  {id:'waves', name:{ps:'څپې', en:'Waves'}}, {id:'grid', name:{ps:'جال', en:'Grid'}}
];
BS.PALETTES = [
  ['#0b2545','#13315c','#f4e3b1','#c9a24b'], ['#5b1414','#2e0808','#f3e3b3','#d9b25f'], ['#0f3d24','#082414','#f5e6b8','#d4af37'],
  ['#2f1a47','#170c26','#f3e3b3','#c9a24b'], ['#1f6f78','#0e3b40','#f2f7f5','#f2c57c'], ['#23272b','#101214','#f5f5f2','#d1495b'],
  ['#f4f1ea','#e9e2d0','#1c1c1c','#b3541e'], ['#ffb703','#fb8500','#1d3557','#ffffff'], ['#1d3557','#274c77','#ffffff','#e9c46a'],
  ['#efe4d0','#e2d2b4','#3a2a1c','#8a4b2a'], ['#7b2d26','#3d1512','#fbe9d0','#e0a458'], ['#ffffff','#f2f2f2','#202124','#1a73e8']
];
})();
