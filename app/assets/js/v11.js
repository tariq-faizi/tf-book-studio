/* TF Book Studio 1.1 — model additions: book types, new section types, per-section completion and style,
   body style inheritance, poem pages and their designs, safe migration of 1.0 books, snapshots, text/HTML export, checks. */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L;
function assign(a, b){ if(b) for(var k in b) if(b[k] !== undefined) a[k] = b[k]; return a; }
BS.assign = assign;

/* ---------- book types (the wizard asks for this first) ---------- */
var FRONT_P = ['titlepage','copyright','dedication','toc','preface','about','backcover'];
function ins(g){ BS.GENRES.splice(BS.GENRES.length - 1, 0, g); }
(function(){
  var p = BS.genreOf('poetry');
  p.poem = true; p.design = 'stack'; p.n = 1; p.group = 'poetry';
  p.desc = {ps:'ګډ شعرونه — هر شعر په خپله پاڼه', en:'Mixed poems — one poem per page'};
  BS.genreOf('stories').group = 'story'; BS.genreOf('novel').group = 'story'; BS.genreOf('children').group = 'story';
  var tp = p.titles;
  BS.GENRES.splice(BS.GENRES.indexOf(p) + 1, 0,
    {id:'ghazal', group:'poetry', poem:true, design:'two', name:{ps:'غزلیزه ټولګه', en:'Ghazal collection'}, desc:{ps:'هر غزل په یوه پاڼه، دوه ستنې بیتونه', en:'One ghazal per page, couplets in two columns'}, tpl:'poetry', unit:'poem', n:1, on:FRONT_P, titles:tp},
    {id:'rubai', group:'poetry', poem:true, design:'rubai', name:{ps:'څلوریزې (رباعیات)', en:'Quatrains (rubaiyat)'}, desc:{ps:'هره څلوریزه د پاڼې په منځ کې', en:'Each quatrain centred on its page'}, tpl:'poetry', unit:'poem', n:1, on:FRONT_P, titles:tp},
    {id:'landay', group:'poetry', poem:true, design:'landay', name:{ps:'لنډۍ / ټپې', en:'Landay / tappa'}, desc:{ps:'په هره پاڼه څو لنډۍ، ترمنځ یې ګلکاري', en:'Several landays per page with ornaments between'}, tpl:'poetry', unit:'poem', n:1, on:FRONT_P, titles:tp},
    {id:'freeverse', group:'poetry', poem:true, design:'free', name:{ps:'آزاد شعرونه', en:'Free verse'}, desc:{ps:'آزادې کرښې، د بندونو واټن ساتل کېږي', en:'Free lines, stanza breaks kept'}, tpl:'minimal', unit:'poem', n:1, on:FRONT_P, titles:tp});
  ins({id:'biography', name:{ps:'ژوندلیک', en:'Biography'}, tpl:'memoir', unit:'chapter', n:4, on:['halftitle','titlepage','copyright','dedication','toc','preface','conclusion','references','about','backcover'], titles:BS.genreOf('memoir').titles});
  ins({id:'autobio', name:{ps:'خپل ژوندلیک', en:'Autobiography'}, tpl:'memoir', unit:'chapter', n:4, on:['halftitle','titlepage','copyright','dedication','toc','preface','conclusion','about','backcover'], titles:BS.genreOf('memoir').titles});
  ins({id:'educational', name:{ps:'ښوونیز کتاب', en:'Educational'}, tpl:'textbook', unit:'lesson', n:5, on:['titlepage','copyright','toc','preface','intro','glossary','references','backcover'], titles:BS.genreOf('textbook').titles});
  ins({id:'science', name:{ps:'ساینس', en:'Science'}, tpl:'academic', unit:'chapter', n:5, on:['titlepage','copyright','toc','preface','intro','conclusion','glossary','references','about','backcover'], titles:BS.genreOf('academic').titles});
  ins({id:'business', name:{ps:'سوداګري', en:'Business'}, tpl:'navygold', unit:'chapter', n:5, on:['titlepage','copyright','dedication','toc','intro','conclusion','about','backcover'], titles:BS.genreOf('selfhelp').titles});
  var o = BS.genreOf('other'); o.name = {ps:'خپله خوښه (بل ډول)', en:'Custom (other)'}; o.custom = true;
  BS.genreOf('memoir').name = {ps:'یادښتونه', en:'Memoir'};
  BS.genreOf('academic').name = {ps:'څېړنیز کتاب', en:'Research'};
  BS.genreOf('selfhelp').name = {ps:'عملي لارښود / ځان‌جوړونه', en:'Practical guide / personal development'};
})();
BS.kindName = function(book){ var g = BS.genreOf(book.kind || book.genre); return (g.custom && book.kindName) ? book.kindName : L(g.name); };

/* ---------- new section types ---------- */
BS.SECTIONS.poem = {zone:'body', multi:true, item:true, name:{ps:'شعر', en:'Poem'},
  guide:{ps:'هره مصرع په بېله کرښه ولیکئ یا خپل چمتو شعر دلته پېسټ کړئ. د بندونو ترمنځ یوه تشه کرښه پرېږدئ. بڼه یو ځل وټاکئ — «بل شعر» تڼۍ به راتلونکې پاڼه په همدې بڼه درکړي.', en:'Write each line on its own line, or paste your prepared poem. Leave a blank line between stanzas. Choose the look once — the “Add” button gives you the next page in the same look.'}};
BS.SECTIONS.chapter.item = true;
BS.SECTIONS.ack = {zone:'front', order:5, name:{ps:'مننلیک', en:'Acknowledgements'},
  guide:{ps:'له هغو کسانو او ادارو مننه چې د کتاب په لیکلو، سمون یا چاپ کې یې مرسته کړې ده. لنډ او له زړه وي.', en:'Thanks to the people and organisations who helped with writing, editing or printing the book. Keep it short and sincere.'},
  sugg:{ps:['<p>له خپلې کورنۍ څخه مننه کوم چې تل یې زما ملاتړ کړی دی.</p><p>له ښاغلي … څخه مننه چې مسوده یې ولوسته او ګټورې مشورې یې راکړې.</p>'], en:['<p>I thank my family, who have always stood by me.</p><p>My thanks to … who read the manuscript and gave valuable advice.</p>']}};
BS.SECTIONS.custom = {zone:'front', multi:true, name:{ps:'خپله برخه', en:'Custom section'},
  guide:{ps:'دا ستاسو خپله برخه ده: هر نوم ورکولی شئ او هر متن پکې لیکلی شئ — لکه «د خپرندوی یادښت»، «د ژباړن خبرې» یا بل څه.', en:'A section of your own: give it any name and write anything in it — a publisher’s note, a translator’s word, or anything else.'}};
BS.FRONT_ORDER = ['halftitle','titlepage','copyright','dedication','ack','epigraph','toc','foreword','preface','intro'];
['ps','fa','ar','ur','en'].forEach(function(l){ BS.SEC_TITLES[l].ack = {ps:'مننلیک', fa:'سپاسگزاری', ar:'شكر وتقدير', ur:'اظہارِ تشکر', en:'Acknowledgements'}[l]; BS.SEC_TITLES[l].custom = ''; BS.SEC_TITLES[l].poem = ''; });
BS.SECTIONS.copyright.name = {ps:'د کتاب معلومات (پېژندپاڼه)', en:'Book information page'};
BS.SECTIONS.copyright.guide = {ps:'د کتاب رسمي معلومات: نوم، لیکوال، خپرندوی/مطبعه، د چاپ کال او وار، شمېر، ISBN (اختیاري) او د حقوقو یادښت. خانې ډکې کړئ — پاڼه پخپله جوړېږي. تشې خانې نه چاپېږي.', en:'The book’s official record: title, author, publisher/press, year and edition, print run, ISBN (optional) and the rights notice. Fill in the fields — the page builds itself. Empty fields are not printed.'};
BS.zoneOf = function(s){ return s.zone || BS.SECTIONS[s.type].zone; };
BS.isItem = function(s){ return !!BS.SECTIONS[s.type].item; };

/* ---------- poem page designs ---------- */
/* mode: pair = couplets of two lines; quat = a whole stanza kept together; line = single lines */
BS.POEM_DESIGNS = [
  {id:'two',     mode:'pair', name:{ps:'دوه ستنې — کلاسیک غزل', en:'Two columns — classic ghazal'}, d:{ptitle:'orn'}},
  {id:'just',    mode:'pair', name:{ps:'دوه ستنې — برابرې کش شوې', en:'Two columns — stretched even'}, d:{ptitle:'orn'}},
  {id:'rule',    mode:'pair', name:{ps:'دوه ستنې — منځنۍ کرښه', en:'Two columns — centre rule'}, d:{ptitle:'under'}},
  {id:'numbered',mode:'pair', name:{ps:'شمېرل شوي بیتونه', en:'Numbered couplets'}, d:{ptitle:'side'}},
  {id:'stack',   mode:'pair', name:{ps:'منځني بیتونه — لاندې‌باندې', en:'Centred couplets — stacked'}, d:{ptitle:'orn'}},
  {id:'divider', mode:'pair', name:{ps:'منځني بیتونه — ترمنځ ګلکاري', en:'Centred couplets with ornaments'}, d:{ptitle:'plain'}},
  {id:'step',    mode:'pair', name:{ps:'پوړۍ مصرعې', en:'Stepped lines'}, d:{ptitle:'side'}},
  {id:'zig',     mode:'pair', name:{ps:'دوه خواوې — ښي او کیڼ', en:'Diagonal — right and left'}, d:{ptitle:'plain'}},
  {id:'card',    mode:'pair', name:{ps:'بیت په کارت کې', en:'Couplet cards'}, d:{ptitle:'band'}},
  {id:'frame',   mode:'pair', frame:true, name:{ps:'چوکاټ شوې پاڼه', en:'Framed page'}, d:{ptitle:'ornate', vcenter:true}},
  {id:'ornate',  mode:'pair', name:{ps:'ګلدار سرلیک او پای', en:'Ornamented header and end'}, d:{ptitle:'ornate', endOrn:true}},
  {id:'rubai',   mode:'quat', name:{ps:'څلوریزه (رباعي)', en:'Quatrain (rubai)'}, d:{ptitle:'plain', vcenter:true, newPage:true}},
  {id:'landay',  mode:'quat', name:{ps:'لنډۍ / ټپه', en:'Landay / tappa'}, d:{ptitle:'plain', vcenter:false}},
  {id:'side',    mode:'line', name:{ps:'عصري — څنګ کرښه', en:'Modern — side rule'}, d:{ptitle:'side'}},
  {id:'free',    mode:'line', name:{ps:'آزاد شعر', en:'Free verse'}, d:{ptitle:'plain'}}
];
BS.poemDesign = function(id){ for(var i=0;i<BS.POEM_DESIGNS.length;i++) if(BS.POEM_DESIGNS[i].id === id) return BS.POEM_DESIGNS[i]; return BS.POEM_DESIGNS[0]; };
BS.POEM_TITLES = [
  {id:'plain', name:{ps:'ساده منځنی', en:'Plain centred'}}, {id:'orn', name:{ps:'لاندې ګلکاري', en:'Ornament below'}},
  {id:'ornate', name:{ps:'پورته او لاندې ګلکاري', en:'Ornament above and below'}}, {id:'band', name:{ps:'رنګین پټی', en:'Colour band'}},
  {id:'side', name:{ps:'څنګ کرښه', en:'Side rule'}}, {id:'under', name:{ps:'لاندې کرښه', en:'Underlined'}},
  {id:'box', name:{ps:'چوکاټ', en:'Boxed'}}, {id:'num', name:{ps:'لویه شمېره او سرلیک', en:'Big number and title'}}
];
BS.poemDefaults = function(design){
  var d = BS.poemDesign(design), st = {design:d.id, ptitle:'orn', takh:false, gap:0.35, vcenter:false, newPage:true, endOrn:false};
  return assign(st, d.d);
};

/* ---------- styles: every section keeps its own; body items inherit the collection's default ---------- */
BS.STYLE_KEYS = ['font','headFont','fsAdj','lhAdj','align','open','orn','indent','accent','design','ptitle','takh','gap','vcenter','newPage','endOrn'];
BS.effStyle = function(book, sec){
  var st = {};
  if(BS.isItem(sec)){
    if(sec.type === 'poem') assign(st, BS.poemDefaults((book.bodyStyle || {}).design || BS.genreOf(book.kind || book.genre).design || 'two'));
    assign(st, book.bodyStyle);
    if(sec.own) assign(st, sec.style);
  } else assign(st, sec.style);
  return st;
};
/* scope: 'default' = the collection's default (all items that are not overridden follow), 'own' = this section only */
BS.setStyle = function(book, sec, patch, scope){
  if(BS.isItem(sec) && scope !== 'own'){ book.bodyStyle = assign(book.bodyStyle || {}, patch); }
  else { sec.style = assign(sec.style || {}, patch); if(BS.isItem(sec)) sec.own = true; }
};
BS.resetStyle = function(book, sec){ sec.style = {}; sec.own = false; };
/* make an item's own look the default again for every item */
BS.applyStyleToItems = function(book, sec){
  book.bodyStyle = BS.clone(BS.effStyle(book, sec));
  book.sections.forEach(function(s){ if(BS.isItem(s)){ s.style = {}; s.own = false; } });
};
BS.applyStyleToAll = function(book, sec){
  var st = BS.effStyle(book, sec), txt = {}; ['font','headFont','fsAdj','lhAdj','align','orn','indent','accent'].forEach(function(k){ if(st[k] !== undefined) txt[k] = st[k]; });
  if(BS.isItem(sec)) BS.applyStyleToItems(book, sec);
  else assign(book.bodyStyle = book.bodyStyle || {}, txt);
  book.sections.forEach(function(s){ if(!BS.isItem(s)) s.style = assign(BS.clone(txt), s.type === sec.type ? st : null); });
};
/* a new body item right after `after` (or at the end of the body), in the same style */
BS.addItem = function(book, after, type){
  var last = null, i, at;
  book.sections.forEach(function(s){ if(BS.zoneOf(s) === 'body' && BS.isItem(s)) last = s; });
  var ref = (after && BS.zoneOf(after) === 'body') ? after : last;
  var s = BS.newSection(type || (ref && BS.isItem(ref) ? ref.type : (BS.genreOf(book.kind || book.genre).poem ? 'poem' : 'chapter')), '');
  if(ref && BS.isItem(ref) && ref.own && ref.type === s.type){ s.own = true; s.style = BS.clone(ref.style || {}); }   // an overridden page hands its look on
  if(ref) at = book.sections.indexOf(ref) + 1;
  else { at = 0; for(i=0;i<book.sections.length;i++){ if(BS.zoneOf(book.sections[i]) === 'front') at = i + 1; } for(i=0;i<book.sections.length;i++){ if(BS.zoneOf(book.sections[i]) === 'body') at = i + 1; } }
  book.sections.splice(at, 0, s);
  return s;
};
BS.addSection = function(book, type, zone, title){
  var def = BS.SECTIONS[type], st = BS.SEC_TITLES[book.lang] || BS.SEC_TITLES.ps, s = BS.newSection(type, title != null ? title : (st[type] || '')), at = -1, i;
  zone = zone || def.zone; if(zone !== def.zone) s.zone = zone;
  for(i=0;i<book.sections.length;i++) if(BS.zoneOf(book.sections[i]) === zone) at = i;
  if(at < 0){ if(zone === 'front') at = -1; else { at = book.sections.length - 1; if(zone === 'body'){ at = -1; for(i=0;i<book.sections.length;i++) if(BS.zoneOf(book.sections[i]) === 'front') at = i; } } }
  if(zone === 'back'){ for(i=0;i<book.sections.length;i++) if(book.sections[i].type === 'backcover' && type !== 'backcover'){ at = i - 1; } }
  book.sections.splice(at + 1, 0, s);
  return s;
};
BS.moveSection = function(book, sec, d){
  var i = book.sections.indexOf(sec), j = i + d;
  if(i < 0 || j < 0 || j >= book.sections.length || BS.zoneOf(book.sections[j]) !== BS.zoneOf(sec)) return false;
  book.sections.splice(i, 1); book.sections.splice(j, 0, sec); return true;
};
BS.moveToZone = function(book, sec, zone){
  var i = book.sections.indexOf(sec), at = -1, k; if(i < 0) return;
  book.sections.splice(i, 1);
  if(zone === BS.SECTIONS[sec.type].zone) delete sec.zone; else sec.zone = zone;
  for(k=0;k<book.sections.length;k++){ var z = BS.zoneOf(book.sections[k]); if(z === zone || (zone === 'back' && z !== 'back') || (zone === 'front' && false)) at = k; }
  if(zone === 'front'){ at = -1; for(k=0;k<book.sections.length;k++) if(BS.zoneOf(book.sections[k]) === 'front') at = k; }
  if(zone === 'back'){ for(k=0;k<book.sections.length;k++) if(book.sections[k].type === 'backcover'){ at = k - 1; } }
  book.sections.splice(at + 1, 0, sec);
};

/* ---------- completion and progress ---------- */
BS.dropContent = function(book, s){ BS.kv.del(BS.secKey(book, s)); BS.kv.del('h_'+book.id+'_'+s.id); };
BS.secState = function(s){ if(!s.on) return 'off'; if(s.done) return 'done'; return (s.words > 0) ? 'doing' : 'todo'; };
BS.progress = function(book){
  var total = 1, done = book.coverDone ? 1 : 0, doing = 0;
  book.sections.forEach(function(s){ if(!s.on) return; total++; if(s.done) done++; else if(s.words > 0) doing++; });
  return {total:total, done:done, doing:doing, pct:Math.round(done / total * 100), words:BS.totalWords(book), goal:book.goalTotal || 0};
};
BS.nextSection = function(book, after){
  var list = book.sections.filter(function(s){ return s.on; }), i = after ? list.indexOf(after) : -1, k;
  for(k=i+1;k<list.length;k++) if(!list[k].done) return list[k];
  for(k=0;k<=i && k<list.length;k++) if(!list[k].done && list[k] !== after) return list[k];
  return null;
};

/* ---------- migration: a 1.0 book gains the 1.1 fields; nothing is removed and no content key is touched ---------- */
BS.migrate = function(b, getC){
  if(!b || !b.sections) return b;
  if(!b.info) b.info = {};
  if(!b.bodyStyle) b.bodyStyle = {};
  if(!b.kind) b.kind = b.genre || 'other';
  if(!b.status) b.status = 'draft';
  if((b.v || 1) < 2){
    b.sections.forEach(function(s){
      if(!s.style){ s.style = {}; if(s.font) s.style.font = s.font; if(s.fsAdj) s.style.fsAdj = s.fsAdj; }
      if(BS.SECTIONS[s.type] && BS.SECTIONS[s.type].item && (s.font || s.fsAdj)) s.own = true;       // a chapter that had its own font keeps it
      if(s.done == null) s.done = false;
      s.own = !!s.own;
      if(s.type === 'copyright'){ var c = ''; try{ c = getC ? getC(s) : BS.getContent(b, s); }catch(e){} if((s.words || 0) > 0 || BS.textOf(c).trim()) s.noForm = true; }   // keep the page exactly as it was written in 1.0
    });
    b.v = 2;
  }
  b.sections.forEach(function(s){ if(!s.style) s.style = {}; });
  return b;
};

/* ---------- poems: stored as one <p> per line, an empty <p> between stanzas ---------- */
BS.poemHTML = function(text){
  var lines = String(text || '').replace(/\r/g, '').split('\n'), out = [], i, l, blank = true;
  for(i=0;i<lines.length;i++){ l = lines[i].replace(/\s+$/,'').replace(/^\s+/,''); if(!l){ if(!blank) out.push('<p><br></p>'); blank = true; } else { out.push('<p>'+BS.esc(l)+'</p>'); blank = false; } }
  while(out.length && out[out.length-1] === '<p><br></p>') out.pop();
  return out.join('');
};
BS.poemLines = function(html){
  var t = document.createElement('div'); t.innerHTML = html || ''; var out = [], n, tx;
  for(n = t.firstChild; n; n = n.nextSibling){
    if(n.nodeType === 3){ tx = n.data.trim(); if(tx) out.push(tx); continue; }
    if(n.nodeType !== 1) continue;
    if(n.classList && n.classList.contains('verse')){ var ms = n.querySelectorAll('.vt,.bayt'), j, k, mm; for(j=0;j<ms.length;j++){ if(ms[j].classList.contains('gap') && out.length) out.push(''); mm = ms[j].querySelectorAll('.m'); for(k=0;k<mm.length;k++) if(mm[k].textContent.trim()) out.push(mm[k].textContent.trim()); } continue; }
    var parts = n.innerHTML.split(/<br\s*\/?>/i), any = false;
    parts.forEach(function(p){ var x = BS.textOf(p).trim(); if(x){ out.push(x); any = true; } });
    if(!any && out.length && out[out.length-1] !== '') out.push('');
  }
  while(out.length && out[out.length-1] === '') out.pop();
  return out;
};
BS.poemText = function(html){ return BS.poemLines(html).join('\n'); };
BS.poemFirstLine = function(html){ var l = BS.poemLines(html); for(var i=0;i<l.length;i++) if(l[i]) return l[i]; return ''; };
/* split a long pasted text into poems: a line of *** / --- / ### (or three blank lines) separates poems; "# title" names one */
BS.splitPoems = function(text){
  var chunks = String(text || '').replace(/\r/g, '').split(/\n[ \t]*(?:\*{3,}|-{3,}|#{3,}|={3,})[ \t]*\n|\n[ \t]*\n[ \t]*\n[ \t]*\n+/), out = [];
  chunks.forEach(function(c){
    var lines = c.split('\n'), title = '';
    while(lines.length && !lines[0].trim()) lines.shift();
    if(lines.length && /^\s*#\s*\S/.test(lines[0])) title = lines.shift().replace(/^\s*#\s*/, '').trim();
    var body = lines.join('\n').trim(); if(body) out.push({title:title, text:body});
  });
  return out;
};

/* ---------- the structured book-information page ---------- */
BS.INFO_FIELDS = [
  ['title',   {ps:'د کتاب نوم', en:'Title'}, 'book'], ['author', {ps:'لیکوال', en:'Author'}, 'book'],
  ['translator', {ps:'ژباړن', en:'Translator'}], ['editor', {ps:'سمونګر / اېډېټر', en:'Editor'}],
  ['publisher', {ps:'خپرندوی', en:'Publisher'}, 'book'], ['press', {ps:'مطبعه (چاپځی)', en:'Printing press'}],
  ['city', {ps:'د چاپ ځای', en:'Place of printing'}, 'book'], ['year', {ps:'د چاپ کال', en:'Year of printing'}, 'book'],
  ['edition', {ps:'د چاپ وار', en:'Edition'}], ['printRun', {ps:'چاپ شمېر', en:'Print run'}],
  ['designer', {ps:'ډیزاین او کمپوز', en:'Design and layout'}], ['coverBy', {ps:'د پوښ ډیزاین', en:'Cover design'}],
  ['isbn', {ps:'ISBN (اختیاري)', en:'ISBN (optional)'}], ['price', {ps:'بیه', en:'Price'}],
  ['contact', {ps:'د اړیکې پته', en:'Contact'}], ['rights', {ps:'د حقوقو یادښت', en:'Rights notice'}, 'long']
];
var INFO_BOOK = {ps:{title:'د کتاب نوم', author:'لیکوال', translator:'ژباړن', editor:'سمونګر', publisher:'خپرندوی', press:'مطبعه', city:'د چاپ ځای', year:'د چاپ کال', edition:'د چاپ وار', printRun:'چاپ شمېر', designer:'ډیزاین او کمپوز', coverBy:'د پوښ ډیزاین', isbn:'ISBN', price:'بیه', contact:'اړیکه'},
  fa:{title:'نام کتاب', author:'نویسنده', translator:'مترجم', editor:'ویراستار', publisher:'ناشر', press:'چاپخانه', city:'محل چاپ', year:'سال چاپ', edition:'نوبت چاپ', printRun:'شمارگان', designer:'طرح و صفحه‌آرایی', coverBy:'طرح جلد', isbn:'شابک', price:'بها', contact:'تماس'},
  en:{title:'Title', author:'Author', translator:'Translator', editor:'Editor', publisher:'Publisher', press:'Printed by', city:'Place', year:'Year', edition:'Edition', printRun:'Print run', designer:'Design and layout', coverBy:'Cover design', isbn:'ISBN', price:'Price', contact:'Contact'}};
BS.infoValue = function(book, key){ return (key === 'title' || key === 'author' || key === 'publisher' || key === 'city' || key === 'year') ? (book[key] || '') : ((book.info || {})[key] || ''); };
BS.infoHTML = function(book){
  var w = INFO_BOOK[book.lang] || (book.dir === 'ltr' ? INFO_BOOK.en : INFO_BOOK.ps), h = '';
  BS.INFO_FIELDS.forEach(function(f){
    var k = f[0], v = String(BS.infoValue(book, k) || '').trim(); if(!v || k === 'rights') return;
    if(k === 'year' || k === 'printRun') v = BS.num(book, v);
    h += '<p class="inf"><b>'+BS.esc(w[k] || k)+':</b> '+BS.esc(v)+'</p>';
  });
  var r = String((book.info || {}).rights || '').trim();
  if(r) h += '<p class="inf inf-rights">'+BS.esc(r)+'</p>';
  return h;
};
BS.RIGHTS = {ps:'د دې کتاب ټول حقوق له لیکوال سره خوندي دي. د لیکوال له لیکلي اجازې پرته یې چاپول، کاپي کول او خپرول منع دي.', en:'All rights reserved. No part of this book may be reproduced or shared in any form without the written permission of the author.'};

/* ---------- earlier versions of a section (kept on the phone only) ---------- */
BS.snapKey = function(book, sec){ return 'h_'+book.id+'_'+sec.id; };
BS.snapshots = function(book, sec){ return BS.kv.getJSON(BS.snapKey(book, sec), []) || []; };
BS.snapshot = function(book, sec, html, force){
  html = html == null ? BS.getContent(book, sec) : html;
  if(!BS.textOf(html).trim()) return false;
  var l = BS.snapshots(book, sec), last = l[0], now = Date.now();
  if(last && last.html === html) return false;
  if(!force && last && now - last.t < 10 * 60000) return false;
  l.unshift({t:now, words:BS.countWords(html), title:sec.title || '', html:html});
  while(l.length > 6) l.pop();
  return BS.kv.setJSON(BS.snapKey(book, sec), l);
};
BS.restoreSnapshot = function(book, sec, idx){
  var l = BS.snapshots(book, sec), s = l[idx]; if(!s) return false;
  BS.snapshot(book, sec, null, true);
  BS.setContent(book, sec, s.html); BS.saveBook(book); return true;
};

/* ---------- plain-text and HTML export (real files, no layout) ---------- */
function exportList(book, only){ return book.sections.filter(function(s){ return s.on && (!only || only[s.id]); }); }
function htmlToText(html){
  var t = document.createElement('div'); t.innerHTML = html || ''; var out = [];
  function walk(n, pre){
    for(var c = n.firstChild; c; c = c.nextSibling){
      if(c.nodeType === 3) continue;
      if(c.nodeType !== 1) continue;
      var tag = c.tagName;
      if(c.classList.contains('verse')){ BS.poemLines(c.outerHTML).forEach(function(x){ out.push(x); }); out.push(''); }
      else if(tag === 'UL' || tag === 'OL'){ var i = 0; Array.prototype.forEach.call(c.children, function(li){ i++; out.push((tag === 'OL' ? i+'. ' : '• ')+li.textContent.trim()); }); out.push(''); }
      else if(tag === 'TABLE'){ Array.prototype.forEach.call(c.querySelectorAll('tr'), function(tr){ out.push(Array.prototype.map.call(tr.children, function(td){ return td.textContent.trim(); }).join(' | ')); }); out.push(''); }
      else if(tag === 'HR'){ out.push(c.classList.contains('pagebreak') ? '' : '* * *'); out.push(''); }
      else if(tag === 'FIGURE'){ var fc = c.querySelector('figcaption'); if(fc) out.push('['+fc.textContent.trim()+']'); }
      else { var fn = []; Array.prototype.forEach.call(c.querySelectorAll('sup.fn'), function(s, i){ fn.push('  ['+(i+1)+'] '+(s.getAttribute('data-note') || '')); s.textContent = '['+(i+1)+']'; });
        var tx = c.textContent.replace(/\u200b/g, '').trim(); if(tx){ out.push((tag === 'H2' ? '## ' : tag === 'H3' ? '### ' : '')+tx); fn.forEach(function(x){ out.push(x); }); out.push(''); } }
    }
  }
  walk(t); return out.join('\n');
}
BS.exportText = function(book, o){
  o = o || {}; var nmap = BS.numbering(book), out = [], nl = '\n';
  out.push(book.title || ''); if(book.subtitle) out.push(book.subtitle); if(book.author) out.push(book.author); out.push(''); out.push('');
  exportList(book, o.only).forEach(function(s){
    var def = BS.SECTIONS[s.type], c = BS.getContent(book, s), n = nmap[s.id] || 0;
    if(def.auto) return;
    var title = s.title || BS.secTitle(book, s, n), lab = (s.type === 'chapter' || s.type === 'part') ? BS.unitLabel(book, s.type, n) : '';
    if(s.type === 'copyright'){ out.push('— '+(title || L(def.name))+' —'); if(!s.noForm) out.push(BS.textOf(BS.infoHTML(book).replace(/<\/p>/g, '</p>\n')).trim()); if(c) out.push(htmlToText(c)); out.push(''); return; }
    if(s.type === 'poem'){ if(s.title) out.push('# '+s.title); out.push(BS.poemText(c)); if(s.foot) out.push(s.foot); out.push(''); out.push('* * *'); out.push(''); return; }
    if(s.type === 'dedication' || s.type === 'epigraph' || s.type === 'backcover'){ out.push('— '+L(def.name)+' —'); out.push(htmlToText(c)); out.push(''); return; }
    out.push('# '+(lab && s.title ? lab+' — '+s.title : (title || lab))); out.push('');
    out.push(htmlToText(c)); out.push('');
  });
  return out.join(nl).replace(/\n{4,}/g, '\n\n\n');
};
BS.exportHTML = function(book, o){
  o = o || {}; var nmap = BS.numbering(book), bf = BS.fontOf(book.bodyFont), body = '';
  body += '<header><h1>'+BS.esc(book.title || '')+'</h1>'+(book.subtitle ? '<p class="sub">'+BS.esc(book.subtitle)+'</p>' : '')+(book.author ? '<p class="by">'+BS.esc(book.author)+'</p>' : '')+'</header>\n';
  exportList(book, o.only).forEach(function(s){
    var def = BS.SECTIONS[s.type], c = BS.cleanHTML(BS.getContent(book, s)), n = nmap[s.id] || 0;
    if(def.auto) return;
    c = c.replace(/<sup class="fn"[^>]*data-note="([^"]*)"[^>]*>[^<]*<\/sup>/g, function(m, note){ return '<small class="fn"> ['+note+'] </small>'; }).replace(/ contenteditable="false"/g, '');
    var title = s.title || BS.secTitle(book, s, n), lab = (s.type === 'chapter' || s.type === 'part') ? BS.unitLabel(book, s.type, n) : '';
    body += '<section class="s-'+s.type+'">';
    if(s.type === 'copyright'){ body += (s.noForm ? '' : BS.infoHTML(book)) + c; }
    else if(s.type === 'poem'){ body += (s.title ? '<h2>'+BS.esc(s.title)+'</h2>' : '') + '<div class="poem">'+BS.poemLines(c).map(function(l){ return l ? '<div>'+BS.esc(l)+'</div>' : '<div class="gap"></div>'; }).join('')+'</div>'+(s.foot ? '<p class="foot">'+BS.esc(s.foot)+'</p>' : ''); }
    else if(s.type === 'dedication' || s.type === 'epigraph' || s.type === 'backcover'){ body += '<div class="center">'+c+'</div>'; }
    else body += (lab && s.title ? '<p class="kick">'+BS.esc(lab)+'</p>' : '')+'<h2>'+BS.esc(title || lab)+'</h2>'+c;
    body += '</section>\n';
  });
  var css = 'body{max-width:42em;margin:2em auto;padding:0 1.2em;font-family:'+(bf.rtl ? '"Noto Naskh Arabic","Amiri","Scheherazade New",serif' : 'Georgia,serif')+';font-size:1.15em;line-height:2;color:'+(book.ink || '#1a1a1a')+'}'+
    'header{text-align:center;margin:3em 0 4em}h1{font-size:2.2em;color:'+(book.accent || '#0b2545')+';margin:0}h2{color:'+(book.accent || '#0b2545')+';margin:2.2em 0 .8em}.sub{font-size:1.2em}.by{font-weight:bold;margin-top:1.5em}.kick{color:'+(book.accent2 || '#c9a24b')+';font-weight:bold;margin:2.2em 0 -2em}'+
    'p{margin:0 0 .8em;text-align:justify}section{margin-bottom:3em}.center,.poem{text-align:center}.poem div{margin:.15em 0}.poem .gap{height:1.2em}.foot{text-align:end;font-size:.9em}hr{border:0;border-top:1px solid #bbb;width:30%;margin:2em auto}'+
    'img{max-width:100%;height:auto}figure{text-align:center;margin:1.5em 0}blockquote{border-inline-start:4px solid '+(book.accent2 || '#c9a24b')+';margin:1em 1.5em;padding:0 1em}table{border-collapse:collapse;width:100%;margin:1em 0}td,th{border:1px solid #888;padding:.3em .6em}.fn{color:#555}.inf{text-align:start;margin:0 0 .3em}';
  return '<!doctype html>\n<html lang="'+BS.esc(book.lang || 'ps')+'" dir="'+(book.dir || 'rtl')+'">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>'+BS.esc(book.title || '')+'</title>\n<meta name="author" content="'+BS.esc(book.author || '')+'">\n<meta name="generator" content="TF Book Studio '+BS.VERSION+'">\n<style>'+css+'</style>\n</head>\n<body>\n'+body+'</body>\n</html>\n';
};

/* ---------- editorial checks: suggestions only, nothing is changed ---------- */
BS.checkBook = function(book){
  var out = [], nmap = BS.numbering(book);
  function add(sev, sec, ps, en){ out.push({sev:sev, sec:sec ? sec.id : null, where:sec ? (sec.title || BS.secTitle(book, sec, nmap[sec.id] || 0) || L(BS.SECTIONS[sec.type].name)) : '', text:T(ps, en)}); }
  if(!String(book.title || '').trim()) add('high', null, 'کتاب نوم نه لري.', 'The book has no title.');
  if(!String(book.author || '').trim()) add('high', null, 'د لیکوال نوم نه دی لیکل شوی.', 'The author name is missing.');
  if(!book.coverDone) add('low', null, 'پوښ لا «بشپړه» نه ده نښه شوې.', 'The cover is not marked complete yet.');
  book.sections.forEach(function(s){
    if(!s.on) return; var def = BS.SECTIONS[s.type]; if(def.auto) return;
    var c = BS.getContent(book, s), tx = BS.textOf(c);
    if(s.type === 'copyright'){ if(!s.noForm && !BS.infoHTML(book).replace(/<[^>]+>/g, '').trim() && !tx.trim()) add('mid', s, 'د کتاب د معلوماتو پاڼه تشه ده.', 'The book-information page is empty.'); }
    else if(!tx.trim() && !/<img/i.test(c)){ if(s.type === 'part') return; add('mid', s, 'دا برخه چالان ده خو تشه ده — یا یې ولیکئ یا یې بنده کړئ.', 'This section is switched on but empty — write it or switch it off.'); return; }
    if(!s.done) add('low', s, 'لا «بشپړه» نه ده نښه شوې.', 'Not marked complete yet.');
    if(/[^\s]  +[^\s]/.test(tx.replace(/\n/g, ' '))) add('low', s, 'دوه یا ډېرې پرله‌پسې تشې (space) پکې شته.', 'Contains double spaces.');
    var m = /(^|\s)([^\s\d.,،؛:!?؟«»()]{2,})\s+\2(?=\s|$|[.,،؛:!?؟])/.exec(tx.replace(/\n/g, ' . ')); if(m) add('low', s, 'یوه کلمه دوه ځله پرله‌پسې راغلې: «'+m[2]+' '+m[2]+'»', 'A word is repeated twice in a row: “'+m[2]+' '+m[2]+'”.');
    if((tx.split('«').length - 1) !== (tx.split('»').length - 1)) add('low', s, 'د «» نښو شمېر برابر نه دی (یوه خلاصه پاتې ده).', 'Opening and closing «» marks do not match.');
    if((tx.split('(').length - 1) !== (tx.split(')').length - 1)) add('low', s, 'د () قوسونو شمېر برابر نه دی.', 'Opening and closing brackets do not match.');
    if(s.type === 'poem'){ var d = BS.poemDesign(BS.effStyle(book, s).design); if(d.mode === 'pair'){ var odd = false, cnt = 0; BS.poemLines(c).concat(['']).forEach(function(l){ if(l) cnt++; else { if(cnt % 2) odd = true; cnt = 0; } }); if(odd) add('low', s, 'په یوه بند کې د مصرعو شمېر طاق دی — یوه مصرع بې جوړې پاتې ده.', 'A stanza has an odd number of lines — one line has no pair.'); } }
    else { var t = document.createElement('div'); t.innerHTML = c; var long = 0; Array.prototype.forEach.call(t.querySelectorAll('p'), function(p){ if(BS.countWords(p.innerHTML) > 220) long++; }); if(long) add('low', s, U_num(long)+' ډېر اوږد پراګراف (له ۲۲۰ کلمو ډېر) — وېشل یې لوستل اسانوي.', long+' very long paragraph(s) (over 220 words) — splitting them helps the reader.'); }
  });
  return out;
};
function U_num(n){ return BS.uiLang === 'en' ? String(n) : BS.nativeDigits(n); }

/* ---------- my templates (saved designs) ---------- */
BS.userTemplates = function(){ return BS.kv.getJSON('tpl_user', []) || []; };
BS.registerUserTemplates = function(){
  BS.TEMPLATES = BS.TEMPLATES.filter(function(t){ return !t.user; });
  BS.userTemplates().forEach(function(t){ t.user = true; BS.TEMPLATES.push(t); });
};
BS.saveUserTemplate = function(book, name){
  var c = book.cover || {}, t = {id:'u'+BS.uid(), user:true, name:{ps:name, en:name}, desc:{ps:'زما قالب', en:'My template'},
    body:book.bodyFont, head:book.headFont, fs:book.fs, lh:book.lh, ink:book.ink, accent:book.accent, accent2:book.accent2, paper:book.paper, open:book.open, orn:book.orn, indent:!!book.indent, frame:book.frame || 'none', rule:!!book.rule, align:book.align || 'justify',
    bodyStyle:BS.clone(book.bodyStyle || {}),
    cover:{layout:c.layout, c1:c.c1, c2:c.c2, fg:c.fg, accent:c.accent, pattern:c.pattern || 'none'}};
  var l = BS.userTemplates(); l.push(t); BS.kv.setJSON('tpl_user', l); BS.registerUserTemplates(); return t;
};
BS.updateUserTemplate = function(id, fn){ var l = BS.userTemplates(); l.forEach(function(t){ if(t.id === id) fn(t); }); BS.kv.setJSON('tpl_user', l); BS.registerUserTemplates(); };
BS.deleteUserTemplate = function(id){ BS.kv.setJSON('tpl_user', BS.userTemplates().filter(function(t){ return t.id !== id; })); BS.registerUserTemplates(); };
BS.duplicateUserTemplate = function(id, name){ var src = BS.tplOf(id), t = BS.clone(src); t.id = 'u'+BS.uid(); t.user = true; delete t.needs; t.name = {ps:name, en:name}; t.desc = {ps:'زما قالب', en:'My template'}; if(src.needs){ t.needs = src.needs; } var l = BS.userTemplates(); l.push(t); BS.kv.setJSON('tpl_user', l); BS.registerUserTemplates(); return t; };
var applyTpl0 = BS.applyTemplate;
BS.applyTemplate = function(book, tplId, keepCover){ var t = BS.tplOf(tplId); applyTpl0(book, tplId, keepCover); if(t.user && t.bodyStyle && Object.keys(t.bodyStyle).length) book.bodyStyle = BS.clone(t.bodyStyle); return book; };
try{ BS.registerUserTemplates(); }catch(e){}

/* ---------- storage figures ---------- */
BS.storageInfo = function(){
  var books = BS.lib.list().length, secs = 0, bytes = 0, snaps = 0;
  BS.kv.keys('').forEach(function(k){ var v = BS.kv.get(k) || ''; bytes += v.length; if(k.indexOf('s_') === 0) secs++; if(k.indexOf('h_') === 0) snaps++; });
  return {books:books, sections:secs, snaps:snaps, bytes:bytes};
};
})();
