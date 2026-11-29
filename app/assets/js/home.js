/* Book Studio 1.1 — Home, My Books, type-first wizard, Templates, Fonts, Settings */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L, U = BS.ui, h = U.h, icon = U.icon, ib = U.ib, btn = U.btn;
var PASHTO = 'ډ ړ ږ ښ ګ ڼ ی ې ۍ ئ';
BS.registerUserTemplates();

/* ---------- the five main places, always one tap away ---------- */
function mainTabs(cur){
  var t = h('div', {class:'tabs main'});
  [['home','book',T('کور','Home'), function(){ return U.dash; }], ['books','list',T('زما کتابونه','My books'), function(){ return U.library; }], ['tpl','palette',T('قالبونه','Templates'), function(){ return U.templatesScreen; }],
   ['fonts','type',T('فونټونه','Fonts'), function(){ return U.fontsScreen; }], ['set','gear',T('تنظیمات','Settings'), function(){ return U.settingsScreen; }]].forEach(function(x){
    t.appendChild(h('button', {class:x[0] === cur ? 'on' : '', 'aria-label':x[2], onclick:function(){ if(x[0] !== cur) U.root(x[3]()); }}, [icon(x[1]), h('span', {text:x[2]})]));
  });
  return t;
}
U.root = function(fn){ while(U.depth() > 0) U.pop(); U.go(fn); };
U.home = function(){ U.root(U.dash); };
function openAt(id, tab){ U.openBook(id); if(U.cur && tab){ U.cur.tab = tab; U.redraw(); } }
function pickBook(title, tab){
  var list = BS.lib.repair().slice().sort(function(a, b){ return (b.updated||0) - (a.updated||0); });
  if(!list.length){ U.toast(T('لومړی یو کتاب جوړ کړئ','Create a book first')); U.go(U.wizard); return; }
  if(list.length === 1){ openAt(list[0].id, tab); return; }
  U.menu(title, list.slice(0, 12).map(function(e){ return {icon:'book', label:e.title || T('بې‌نومه','Untitled'), fn:function(){ openAt(e.id, tab); }}; }));
}
function stats(list){
  var s = {books:list.length, words:0, done:0, draft:0, today:0}, d = BS.today();
  list.forEach(function(e){ s.words += e.words || 0; if(e.status === 'done') s.done++; else s.draft++; if(e.day && e.day.d === d) s.today += e.day.w || 0; });
  return s;
}

/* ---------- Home ---------- */
U.dash = function(){
  U.leave = null;
  var list = BS.lib.repair().slice().sort(function(a, b){ return (b.updated||0) - (a.updated||0); });
  var sc = U.screen({title:'TF Book Studio', back:false, tabs:mainTabs('home')});
  if(!list.length){
    sc.body.appendChild(h('div', {class:'empty'}, [h('div', {class:'mark'}, icon('book')), h('h2', {text:T('ښه راغلاست!','Welcome!')}),
      btn(T('نوی کتاب پیل کړه','Start a new book'), 'gold block', function(){ U.go(U.wizard); }, 'plus'),
      btn(T('نمونه‌يي کتاب وګوره','Open the sample book'), 'ghost block', function(){ var b = BS.createSample(); U.toast(T('نمونه‌يي کتاب جوړ شو','Sample book added')); U.openBook(b.id); }, 'book'),
      btn(T('بېک‌اپ راوړه','Restore backup'), 'ghost block', U.importFile, 'upload')]));
    return;
  }
  var last = list[0], lastSec = null, st = stats(list);
  if(BS.settings.last){ list.forEach(function(e){ if(e.id === BS.settings.last.book) last = e; }); }
  var cv = h('div', {class:'cv'}); try{ BS.mountCover(cv, last.cover || {}, last.page, last.dir, 74); }catch(e){}
  var pct = last.total ? Math.round((last.done || 0) / last.total * 100) : 0;
  sc.body.appendChild(h('div', {class:'card cont'}, [cv, h('div', {class:'grow'}, [
    h('small', {text:T('لیکل دوام ورکړه','Continue writing')}), h('b', {text:last.title || T('بې‌نومه','Untitled')}),
    h('small', {text:(last.total ? U.num(last.done || 0)+' / '+U.num(last.total)+' '+T('برخې بشپړې','sections complete')+' · ' : '')+U.num(last.words || 0)+' '+T('کلمې','words')}),
    h('div', {class:'bar dk'}, h('i', {style:'width:'+pct+'%'})),
    btn(T('پرانیزه','Open'), 'gold sm', function(){
      U.openBook(last.id);
      var l = BS.settings.last; if(l && l.book === last.id && l.sec && U.cur && U.cur.book.sections.some(function(s){ return s.id === l.sec && s.on; })) U.openSection(l.sec);
    }, 'pen')])]));
  sc.body.appendChild(h('div', {class:'statrow'}, [
    h('div', {}, [h('b', {text:U.num(st.books)}), h('small', {text:T('کتابونه','books')})]),
    h('div', {}, [h('b', {text:U.num(st.words)}), h('small', {text:T('ټولې کلمې','words in all')})]),
    h('div', {}, [h('b', {text:U.num(st.today)}), h('small', {text:T('نن لیکل شوې','written today')})]),
    h('div', {}, [h('b', {text:U.num(st.done)+' / '+U.num(st.draft)}), h('small', {text:T('بشپړ / مسودې','finished / drafts')})])]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('سټوډیو','Studio')}));
  var tiles = h('div', {class:'tiles nav'});
  [['plus', T('نوی کتاب','New book'), T('ډول وټاکه او پیل یې کړه','choose the type and begin'), function(){ U.go(U.wizard); }],
   ['pen', T('د لیکلو سټوډیو','Writing studio'), T('برخه په برخه','section by section'), function(){ pickBook(T('کوم کتاب؟','Which book?'), 'parts'); }],
   ['cover', T('د پوښ سټوډیو','Cover studio'), T('انځور، نوم، ډیزاین','image, title, design'), function(){ pickBook(T('کوم کتاب؟','Which book?'), 'cover'); }],
   ['download', T('د صادرولو مرکز','Export centre'), T('PDF، TXT، HTML، بېک‌اپ','PDF, TXT, HTML, backup'), function(){ pickBook(T('کوم کتاب؟','Which book?'), 'export'); }]].forEach(function(x){
    tiles.appendChild(h('button', {class:'tile', onclick:x[3]}, [icon(x[0]), h('b', {text:x[1]})]));
  });
  sc.body.appendChild(tiles);
  sc.body.appendChild(h('h3', {class:'sec', text:T('وروستي کتابونه','Recent books')}));
  var pl = h('div', {class:'plist'});
  list.slice(0, 5).forEach(function(e){
    pl.appendChild(h('div', {class:'pr'}, [h('span', {class:'st st-'+(e.status === 'done' ? 'done' : 'doing')}, e.status === 'done' ? icon('check') : null), h('button', {class:'mid', onclick:function(){ U.openBook(e.id); }}, [h('b', {text:e.title || T('بې‌نومه','Untitled')}),
      h('small', {text:(e.status === 'done' ? T('بشپړ','Finished') : T('مسوده','Draft'))+' · '+L(BS.genreOf(e.kind).name)+' · '+U.num(BS.fmtDate(e.updated || Date.now()))})])]));
  });
  sc.body.appendChild(pl);
  if(list.length > 5) sc.body.appendChild(h('div', {class:'btnrow', style:'margin-top:8px'}, [btn(T('ټول کتابونه','All books'), 'ghost sm', function(){ U.root(U.library); }, 'list')]));
};

/* ---------- My Books: search, sort, filter ---------- */
U.library = function(){
  U.leave = null;
  var f = U._lib || (U._lib = {q:'', sort:'updated', filter:'all'});
  var all = BS.lib.repair().slice();
  var sc = U.screen({title:T('زما کتابونه','My books'), sub:U.num(all.length)+' '+T('کتابونه','books'), back:false, tabs:mainTabs('books'), actions:[ib('upload', T('له بېک‌اپ څخه راوړه','Restore from a backup'), U.importFile)]});
  var q = h('input', {class:'t', type:'search', dir:'auto', placeholder:T('د کتاب نوم یا لیکوال ولټوه…','Search by title or author…')}); q.value = f.q;
  var host = h('div');
  q.addEventListener('input', function(){ f.q = q.value; draw(); });
  sc.body.appendChild(q);
  sc.body.appendChild(h('div', {class:'filt'}, [
    U.chips([['all', T('ټول','All')], ['draft', T('مسودې','Drafts')], ['done', T('بشپړ','Finished')]], f.filter, function(v){ f.filter = v; draw(); }),
    U.select([['updated', T('وروستی بدلون','Last changed')], ['title', T('نوم','Title')], ['words', T('د کلمو شمېر','Word count')], ['progress', T('پرمختګ','Progress')]], f.sort, function(v){ f.sort = v; draw(); })]));
  sc.body.appendChild(host);
  function draw(){
    var ql = f.q.trim().toLowerCase();
    var list = all.filter(function(e){ if(f.filter === 'done' && e.status !== 'done') return false; if(f.filter === 'draft' && e.status === 'done') return false;
      return !ql || String(e.title || '').toLowerCase().indexOf(ql) >= 0 || String(e.author || '').toLowerCase().indexOf(ql) >= 0; });
    list.sort(function(a, b){
      if(f.sort === 'title') return String(a.title || '').localeCompare(String(b.title || ''));
      if(f.sort === 'words') return (b.words || 0) - (a.words || 0);
      if(f.sort === 'progress') return ((b.done || 0) / (b.total || 1)) - ((a.done || 0) / (a.total || 1));
      return (b.updated || 0) - (a.updated || 0); });
    host.innerHTML = '';
    if(!list.length){ host.appendChild(h('div', {class:'card'}, h('p', {class:'hint keep', style:'margin:0', text:all.length ? T('هېڅ کتاب ونه موندل شو.','No book matches.') : T('لا هېڅ کتاب نشته — لاندې «نوی کتاب» ووهئ.','No books yet — tap “New book” below.')}))); return; }
    var grid = h('div', {class:'grid'}), cw = Math.min(150, Math.floor((Math.min(window.innerWidth, 560) - 28) / 2) - 44);
    list.forEach(function(e){
      var cv = h('div', {class:'cv'}); try{ BS.mountCover(cv, e.cover || {}, e.page, e.dir, cw); }catch(er){}
      var card = h('div', {class:'in'}, [ib('more', T('نور','More'), function(ev){ ev.stopPropagation(); bookMenu(e); }), cv,
        h('div', {class:'meta'}, [h('b', {text:e.title || T('بې‌نومه','Untitled')}), h('small', {text:(e.author || '—')}),
          h('small', {text:(e.status === 'done' ? T('بشپړ','Finished') : (e.total ? U.num(e.done || 0)+'/'+U.num(e.total) : T('مسوده','Draft')))+' · '+U.num(e.words || 0)+' '+T('کلمې','words')})])]);
      card.firstChild.classList.add('more');
      card.addEventListener('click', function(){ U.openBook(e.id); });
      grid.appendChild(h('div', {class:'bk'}, card));
    });
    host.appendChild(grid);
  }
  draw();
  sc.rel.appendChild(h('button', {class:'fab', onclick:function(){ U.go(U.wizard); }}, [icon('plus'), T('نوی کتاب','New book')]));
};
function bookMenu(e){
  U.menu(e.title || '', [
    {icon:'pen', label:T('پرانیزه','Open'), fn:function(){ U.openBook(e.id); }},
    {icon:'check', label:e.status === 'done' ? T('بېرته مسوده یې کړه','Mark as a draft again') : T('بشپړ یې نښه کړه','Mark as finished'), fn:function(){ var b = BS.loadBook(e.id); if(!b) return; b.status = e.status === 'done' ? 'draft' : 'done'; BS.saveBook(b); U.redraw(); }},
    {icon:'copy', label:T('کاپي جوړه کړه','Duplicate'), fn:function(){ BS.duplicateBook(e.id); U.toast(T('کاپي جوړه شوه','Duplicated')); U.redraw(); }},
    {icon:'download', label:T('د دې کتاب بېک‌اپ فایل','Back up this book to a file'), fn:function(){ U.exportBook(e.id); }},
    {icon:'trash', danger:true, label:T('کتاب پاک کړه','Delete book'), fn:function(){
      U.confirm(T('کتاب پاک شي؟','Delete this book?'), T('«'+(e.title||'')+'» به له دې تلیفون څخه د تل لپاره پاک شي. دا کار بېرته نه راګرځي. که مو بېک‌اپ نه وي اخیستی، لومړی یې واخلئ.','“'+(e.title||'')+'” will be removed from this phone for good. This cannot be undone — take a backup first if you have not.'), T('هو، پاک یې کړه','Yes, delete'), true)
        .then(function(ok){ if(ok){ BS.deleteBook(e.id); if(BS.settings.last && BS.settings.last.book === e.id){ BS.settings.last = null; BS.saveSettings(); } U.toast(T('پاک شو','Deleted')); U.redraw(); } });
    }}
  ]);
}

/* ---------- new book: the TYPE comes first ---------- */
U.wizard = function(){
  var d = U._wiz || (U._wiz = {step:0, title:'', subtitle:'', author:BS.settings.author || '', lang:BS.settings.defLang || 'ps', genre:'', kindName:'', takhallus:'', audience:'', desc:'', target:0, page:BS.settings.defPage || 'A5', template:'', design:''});
  var titles = [T('د کتاب ډول','Type of book'), T('د کتاب پېژندنه','About the book'), T('د پاڼې اندازه','Page size'), T('بڼه','Look')];
  var sc = U.screen({title:T('نوی کتاب','New book'), sub:U.num(d.step+1)+' / '+U.num(4)+' — '+titles[d.step]});
  U.leave = function(){ U._wiz = null; };
  var st = h('div', {class:'steps'}); [0,1,2,3].forEach(function(i){ st.appendChild(h('i', {class:i <= d.step ? 'on' : ''})); }); sc.body.appendChild(st);
  var g = d.genre ? BS.genreOf(d.genre) : null, w = BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps'];
  function tile(x){ return h('button', {class:'tile'+(x.id === d.genre ? ' on' : ''), onclick:function(){ d.genre = x.id; d.template = ''; d.design = ''; if(!d.target) d.targetAuto = true; U.redraw(); }}, [h('b', {text:L(x.name)}), h('small', {text:x.desc ? L(x.desc) : (U.num(x.n)+' × '+(w[x.unit] || ''))})]); }
  function grp(title, f){ var list = BS.GENRES.filter(f); if(!list.length) return; sc.body.appendChild(h('h3', {class:'sec', text:title})); var t = h('div', {class:'tiles'}); list.forEach(function(x){ t.appendChild(tile(x)); }); sc.body.appendChild(t); }
  if(d.step === 0){
    sc.body.appendChild(h('p', {class:'hint', text:T('لومړی د کتاب ډول وټاکئ. ډول د کتاب برخې او د اصلي متن بڼه ټاکي — د شعر ټولګه د هر شعر لپاره خپله پاڼه لري، ناول څپرکي لري. هر څه وروسته بدلولی شئ.','First choose the type of book. The type decides the sections and the look of the main text — a poetry collection gets a page per poem, a novel gets chapters. Everything can be changed later.')}));
    grp(T('شعر','Poetry'), function(x){ return x.group === 'poetry'; });
    grp(T('کیسه او ناول','Stories and novels'), function(x){ return x.group === 'story'; });
    grp(T('نور ډولونه','Other types'), function(x){ return !x.group; });
  } else if(d.step === 1){
    var ideas = (g.titles && (g.titles[d.lang === 'en' ? 'en' : 'ps'])) || [];
    sc.body.appendChild(h('div', {class:'card'}, [
      U.field(T('د کتاب نوم','Book title'), d.title, function(v){ d.title = v; }, {ph:T('لکه: د زړه غږ','e.g. The Voice of the Heart')}),
      g.custom ? U.field(T('د کتاب ډول په خپلو ټکو','The type in your own words'), d.kindName, function(v){ d.kindName = v; }, {ph:T('لکه: سفرنامه، لیکونه، مقالې','e.g. travelogue, letters, essays')}) : null,
      U.field(T('لاندې‌سرلیک (اختیاري)','Subtitle (optional)'), d.subtitle, function(v){ d.subtitle = v; }),
      U.field(T('د لیکوال نوم','Author name'), d.author, function(v){ d.author = v; }),
      g.poem ? U.field(T('تخلص (اختیاري)','Pen-name / takhallus (optional)'), d.takhallus, function(v){ d.takhallus = v; }, {ph:T('په مقطع کې روښانه کېږي','highlighted in the last couplet')}) : null,
      h('label', {class:'f'}, [h('span', {text:T('د کتاب ژبه','Language of the book')}), U.select(BS.LANGS.map(function(l){ return [l.id, L(l.name)]; }), d.lang, function(v){ d.lang = v; })]),
      U.field(T('لوستونکي څوک دي؟ (اختیاري)','Who are the readers? (optional)'), d.audience, function(v){ d.audience = v; }, {ph:T('لکه: ځوانان، زده‌کوونکي، ټول','e.g. young people, students, everyone')}),
      U.field(T('د کتاب لنډه پېژندنه (اختیاري)','Short description (optional)'), d.desc, function(v){ d.desc = v; }, {multi:true}),
      U.ctl(T('د کلمو موخه','Target word count'), U.stepper(d.target || 0, 0, 500000, 1000, function(v){ return v ? U.num(v) : T('نشته','none'); }, function(v){ d.target = v; }), T('اختیاري — وروسته یې بدلولی شئ','optional — can be changed later'))]));
    if(ideas.length) sc.body.appendChild(h('div', {class:'card'}, [h('b', {text:T('د سرلیک بېلګې (ټک پرې وکړه)','Title patterns (tap to use)')}), h('div', {class:'chips', style:'margin-top:6px'}, ideas.map(function(t){ return h('button', {class:'chip', text:t, onclick:function(){ d.title = t; U.redraw(); }}); }))]));
    sc.body.appendChild(h('div', {class:'guide'}, [h('b', {text:T('د ښه سرلیک لارښوونې','Tips for a good title')}), h('ul', {style:'margin:4px 0 0;padding-inline-start:18px'}, (BS.TITLE_TIPS[BS.uiLang] || BS.TITLE_TIPS.ps).map(function(t){ return h('li', {text:t}); }))]));
  } else if(d.step === 2){
    sc.body.appendChild(h('p', {class:'hint', text:T('که کتاب چاپېږي، له مطبعې وپوښتئ. A5 د ډېرو کتابونو عامه اندازه ده.','If the book will be printed, ask the press. A5 is the usual size for most books.')}));
    var pl = h('div', {class:'tiles'});
    BS.PAGES.forEach(function(p){ pl.appendChild(h('button', {class:'tile'+(p.id === d.page ? ' on' : ''), style:'width:calc(100% - 10px)', onclick:function(){ d.page = p.id; U.redraw(); }}, [h('b', {text:L(p.name)})])); });
    var cp = /^C:/.test(d.page) ? BS.pageOf(d.page) : null;
    pl.appendChild(h('button', {class:'tile'+(cp ? ' on' : ''), style:'width:calc(100% - 10px)', onclick:function(){ U.customSize(cp).then(function(p){ if(p){ d.page = p.id; U.redraw(); } }); }}, [h('b', {text:cp ? L(cp.name) : T('خپله اندازه…','Custom size…')})]));
    sc.body.appendChild(pl);
  } else {
    if(!d.template) d.template = g.tpl;
    if(g.poem){
      if(!d.design) d.design = g.design;
      sc.body.appendChild(h('h3', {class:'sec', text:T('ډیزاین','Design')+' ('+U.num(BS.POEM_DESIGNS.length)+')'}));
      sc.body.appendChild(h('p', {class:'hint', text:T('دا به د ټولو شعرونو ګډه بڼه وي. هر شعر چې زیاتوئ، همدا بڼه پخپله اخلي. وروسته یې ټوله یا د یوه شعر لپاره بدلولی شئ.','This becomes the shared look of all poems. Every poem you add takes it automatically. Later you can change it for all, or for one poem only.')}));
      var dz = h('div', {class:'tiles dz'});
      BS.POEM_DESIGNS.forEach(function(x){ dz.appendChild(h('button', {class:'tile'+(x.id === d.design ? ' on' : ''), onclick:function(){ d.design = x.id; U.redraw(); }}, [h('span', {class:'dzi dz-'+x.id+' dm-'+x.mode}, [h('i'), h('i'), h('i'), h('i')]), h('b', {text:L(x.name)})])); });
      sc.body.appendChild(dz);
    }
    sc.body.appendChild(h('h3', {class:'sec', text:T('قالب','Template')}));
    sc.body.appendChild(h('p', {class:'hint', text:T('قالب د کتاب فونټ، رنګونه، د برخو پیل او پوښ ټاکي. وروسته یې هر وخت بدلولی شئ.','A template sets fonts, colours, section openings and the cover. You can change it any time.')}));
    sc.body.appendChild(U.templateTiles(d.template, {title:d.title || T('د کتاب نوم','Book title'), author:d.author, dir:BS.langOf(d.lang).dir, page:d.page}, function(id){ d.template = id; U.redraw(); }));
  }
  var nav = h('div', {class:'btnrow', style:'margin-top:16px'});
  if(d.step > 0) nav.appendChild(btn(T('شاته','Back'), 'ghost', function(){ d.step--; U.redraw(); }));
  nav.appendChild(btn(d.step < 3 ? T('بل ګام','Next') : T('کتاب جوړ کړه','Create the book'), 'gold', function(){
    if(d.step === 0 && !d.genre){ U.toast(T('لومړی د کتاب ډول وټاکئ','Choose the type of book first')); return; }
    if(d.step === 1 && !d.title.trim()){ U.toast(T('د کتاب نوم ولیکئ (وروسته یې بدلولی شئ)','Enter a title (you can change it later)')); return; }
    if(d.step < 3){ d.step++; U.redraw(); return; }
    var b = BS.createBook({title:d.title.trim(), subtitle:d.subtitle.trim(), author:d.author.trim(), lang:d.lang, genre:d.genre, page:d.page, template:d.template, design:d.design, kindName:d.kindName.trim(), takhallus:d.takhallus.trim(), audience:d.audience.trim(), desc:d.desc.trim(), target:d.target || 0});
    BS.saveBook(b);
    if(d.author.trim()){ BS.settings.author = d.author.trim(); BS.saveSettings(); }
    U._wiz = null; U.leave = null; U.pop();
    U.toast(T('کتاب جوړ شو — له پوښ یې پیل کړئ','Book created — begin with the cover'));
    U.openBook(b.id);
  }));
  sc.body.appendChild(nav);
};

/* ---------- Templates ---------- */
U.templatesScreen = function(){
  U.leave = null;
  var sc = U.screen({title:T('قالبونه','Templates'), sub:U.num(BS.TEMPLATES.length)+' '+T('قالبونه','templates'), back:false, tabs:mainTabs('tpl')});
  var mine = BS.TEMPLATES.filter(function(t){ return t.user; }), built = BS.TEMPLATES.filter(function(t){ return !t.user; });
  function row(t){
    var locked = t.needs && !BS.fontInstalled(t.needs), cv = h('div', {class:'cv'}), c = {}, k;
    for(k in t.cover) c[k] = t.cover[k];
    c.bg = (c.c1 === c.c2) ? 'color' : 'gradient'; c.title = T('د کتاب نوم','Book title'); c.author = T('لیکوال','Author'); c.headFont = locked ? 'naskh' : t.head; c.bodyFont = locked ? 'naskh' : t.body;
    try{ BS.mountCover(cv, c, 'A5', BS.uiLang === 'en' ? 'ltr' : 'rtl', 54); }catch(e){}
    return h('div', {class:'pr tplrow'}, [cv, h('button', {class:'mid', onclick:function(){ menu(t, locked); }}, [h('b', {text:L(t.name)}), h('small', {text:L(t.desc)+(locked ? ' · '+T('آنلاین فونټ ته اړتیا لري','needs an online font') : '')}),
      h('small', {text:L(BS.fontOf(t.body).name)+' · '+U.num(t.fs)+'pt'})]), ib('more', T('نور','More'), function(){ menu(t, locked); })]);
  }
  function menu(t, locked){
    var items = [];
    if(!locked) items.push({icon:'check', label:T('په یوه کتاب یې ولګوه','Use it on a book'), fn:function(){
      var list = BS.lib.list(); if(!list.length){ U.toast(T('لومړی یو کتاب جوړ کړئ','Create a book first')); return; }
      U.menu(T('په کوم کتاب؟','On which book?'), list.slice(0, 12).map(function(e){ return {icon:'book', label:e.title || '', fn:function(){
        U.confirm(T('قالب ولګول شي؟','Apply the template?'), T('د «'+(e.title || '')+'» د پاڼو ډیزاین به بدل شي. پوښ او متن نه بدلېږي.','The page design of “'+(e.title || '')+'” will change. The cover and the text stay as they are.'), T('هو','Yes')).then(function(ok){ if(!ok) return; var b = BS.loadBook(e.id); BS.applyTemplate(b, t.id, true); BS.saveBook(b); U.toast(T('قالب ولګول شو','Template applied')); }); }}; }));
    }});
    if(!locked) items.push({icon:'copy', label:T('کاپي یې کړه (زما قالب)','Duplicate (as my template)'), fn:function(){ U.prompt(T('د نوي قالب نوم','Name of the new template'), L(t.name)+' — '+T('زما','mine')).then(function(v){ if(v && v.trim()){ BS.duplicateUserTemplate(t.id, v.trim()); U.redraw(); } }); }});
    if(t.user){
      items.push({icon:'type', label:T('نوم بدل کړه','Rename'), fn:function(){ U.prompt(T('د قالب نوم','Template name'), L(t.name)).then(function(v){ if(v && v.trim()){ BS.updateUserTemplate(t.id, function(x){ x.name = {ps:v.trim(), en:v.trim()}; }); U.redraw(); } }); }});
      items.push({icon:'pen', label:T('فونټ او اندازه','Font and size'), fn:function(){ custom(t); }});
      items.push({icon:'trash', danger:true, label:T('پاک یې کړه','Delete'), fn:function(){ U.confirm(T('قالب پاک شي؟','Delete this template?'), T('هغه کتابونه چې دا قالب یې اخیستی، خپل ډیزاین ساتي.','Books that already took this template keep their design.'), T('هو، پاک یې کړه','Yes, delete'), true).then(function(ok){ if(ok){ BS.deleteUserTemplate(t.id); U.redraw(); } }); }});
    }
    U.menu(L(t.name), items);
  }
  function custom(t){
    var v = {body:t.body, head:t.head, fs:t.fs, lh:t.lh, accent:t.accent};
    U.modal(L(t.name), [h('div', {class:'card'}, [
      U.ctl(T('د متن فونټ','Body font'), U.select(U.fontOpts(), v.body, function(x){ v.body = x; })),
      U.ctl(T('د سرلیکونو فونټ','Heading font'), U.select(U.fontOpts(), v.head, function(x){ v.head = x; })),
      U.ctl(T('د لیک اندازه','Text size'), U.stepper(v.fs, 9, 18, 0.5, function(x){ return U.num(x)+' pt'; }, function(x){ v.fs = x; })),
      U.ctl(T('د کرښو واټن','Line spacing'), U.stepper(v.lh, 1.3, 2.6, 0.05, function(x){ return U.num(Math.round(x * 100) / 100); }, function(x){ v.lh = Math.round(x * 100) / 100; }))])],
      [[T('لغوه','Cancel'), 'ghost'], [T('خوندي کړه','Save'), 'gold', function(){ BS.updateUserTemplate(t.id, function(x){ x.body = v.body; x.head = v.head; x.fs = v.fs; x.lh = v.lh; }); U.redraw(); }]]);
  }
  sc.body.appendChild(h('h3', {class:'sec', text:T('زما قالبونه','My templates')+' ('+U.num(mine.length)+')'}));
  if(mine.length){ var a = h('div', {class:'plist'}); mine.forEach(function(t){ a.appendChild(row(t)); }); sc.body.appendChild(a); }
  else sc.body.appendChild(h('div', {class:'card'}, h('p', {class:'hint keep', style:'margin:0', text:T('لا نشته. د یوه کتاب په «ډیزاین» کې «اوسنی ډیزاین د زما قالب په توګه خوندي کړه» ووهئ، یا لاندې یو قالب کاپي کړئ.','None yet. In a book’s Design tab tap “Save this design as my template”, or duplicate one below.')})));
  sc.body.appendChild(h('h3', {class:'sec', text:T('د سټوډیو قالبونه','Studio templates')+' ('+U.num(built.length)+')'}));
  var b = h('div', {class:'plist'}); built.forEach(function(t){ b.appendChild(row(t)); }); sc.body.appendChild(b);
  sc.body.appendChild(h('p', {class:'hint', style:'margin:10px 4px 20px', text:T('ټول قالبونه په اپلیکېشن کې دننه دي او بې له انټرنېټه کار کوي. آنلاین ګالري نشته، ځکه سرور ته اړتیا لري.','All templates are inside the app and work without internet. There is no online gallery, because that needs a server.')}));
};

/* ---------- Fonts ---------- */
U.fontsScreen = function(){
  U.leave = null;
  var fav = BS.settings.favFonts || (BS.settings.favFonts = {}), recent = BS.settings.recentFonts || [];
  var sc = U.screen({title:T('فونټونه','Fonts'), sub:U.num(BS.FONTS.length)+' '+T('فونټونه په تلیفون کې','fonts on the phone'), back:false, tabs:mainTabs('fonts'), actions:[ib('cloud', T('آنلاین اضافي فونټونه','Extra online fonts'), function(){ U.go(U.online); })]});
  var sample = U._fontSample || '';
  var inp = U.field(T('خپله بېلګه ولیکئ','Type your own sample'), sample, function(v){ U._fontSample = v; Array.prototype.forEach.call(document.querySelectorAll('.fsample.live'), function(e){ e.textContent = v || e.getAttribute('data-d'); }); }, {ph:T('خپل متن دلته…','Your text here…')});
  sc.body.appendChild(h('div', {class:'card'}, [inp, h('p', {class:'hint', style:'margin:6px 0 0', text:T('★ خوښ فونټونه د فونټ په هر لېست کې لومړي راځي. ټول فونټونه آزاد جواز (SIL OFL 1.1) لري او د پښتو ځانګړي توري پکې ازمویل شوي.','★ Favourite fonts come first in every font list. All fonts are open-licence (SIL OFL 1.1) and were checked for the Pashto letters.')})]));
  if(recent.length) sc.body.appendChild(h('p', {class:'hint', style:'margin:0 4px 8px', text:T('وروستي کارول شوي: ','Recently used: ')+recent.map(function(id){ return L(BS.fontOf(id).name); }).join('، ')}));
  var list = BS.FONTS.slice().sort(function(a, b){ return (fav[b.id] ? 1 : 0) - (fav[a.id] ? 1 : 0); }), card = h('div', {class:'card'});
  list.forEach(function(f){
    var def = f.rtl ? 'پښتو ښکلې ژبه ده — '+PASHTO : 'The art of the book — 0123456789';
    var star = h('button', {class:'ib star'+(fav[f.id] ? ' on' : ''), 'aria-label':T('خوښ','Favourite'), 'aria-pressed':fav[f.id] ? 'true' : 'false', onclick:function(){ if(fav[f.id]) delete fav[f.id]; else fav[f.id] = 1; BS.saveSettings(); U.redraw(); }}, icon('star'));
    card.appendChild(h('div', {class:'fontrow'}, [h('div', {class:'grow'}, [h('b', {text:L(f.name)}),
      h('small', {text:(f.rtl ? T('پښتو، دري، عربي','Pashto, Dari, Arabic') : T('لاتیني (انګلیسي)','Latin (English)'))+' · '+(f.online ? T('آنلاین نصب شوی','installed online') : T('په اپلیکېشن کې دننه','built in'))+' · SIL OFL 1.1'}),
      h('div', {class:'fsample live', 'data-d':def, style:'font-family:'+f.css, dir:f.rtl ? 'rtl' : 'ltr', text:sample || def})]), star]));
  });
  sc.body.appendChild(card);
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:4px 0 20px'}, [btn(T('آنلاین فونټونه','Online fonts'), 'ghost', function(){ U.go(U.online); }, 'cloud')]));
};

/* ---------- Settings ---------- */
U.settingsScreen = function(){
  U.leave = null;
  var sc = U.screen({title:T('تنظیمات','Settings'), back:false, tabs:mainTabs('set')}), si = BS.storageInfo();
  sc.body.appendChild(h('div', {class:'card'}, [
    U.ctl(T('د اپلیکېشن ژبه','App language'), U.select([['ps','پښتو'],['en','English']], BS.settings.lang || 'ps', function(v){ BS.settings.lang = v; BS.saveSettings(); U.applyChrome(); U.redraw(); })),
    U.ctl(T('بڼه','Appearance'), U.select([['auto', T('د تلیفون مطابق','Follow the phone')], ['light', T('روښانه','Light')], ['dark', T('تیاره','Dark')]], BS.settings.theme || 'auto', function(v){ BS.settings.theme = v; BS.saveSettings(); U.applyChrome(); }))]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('د نوي کتاب لپاره','For new books')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    U.field(T('د لیکوال نوم','Author name'), BS.settings.author || '', function(v){ BS.settings.author = v.trim(); BS.saveSettings(); }),
    U.ctl(T('د کتاب ژبه','Book language'), U.select(BS.LANGS.map(function(l){ return [l.id, L(l.name)]; }), BS.settings.defLang || 'ps', function(v){ BS.settings.defLang = v; BS.saveSettings(); })),
    U.ctl(T('د پاڼې اندازه','Page size'), U.select(BS.PAGES.map(function(p){ return [p.id, L(p.name)]; }), BS.settings.defPage || 'A5', function(v){ BS.settings.defPage = v; BS.saveSettings(); }))]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('بېک‌اپ او بېرته راوړل','Backup and restore')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    h('p', {class:'hint keep', text:T('ستاسو کتابونه یوازې په دې تلیفون کې خوندي دي. کله ناکله بېک‌اپ فایل واخلئ او په بل ځای (لکه Google Drive یا کمپیوټر) کې یې وساتئ. که اپلیکېشن له تلیفون څخه لرې شي (Uninstall)، کتابونه هم ورسره پاکېږي. نوې نسخه تل د زړې له پاسه نصب کړئ — هېڅکله لومړی Uninstall مه کوئ.','Your books are stored only on this phone. Take a backup file now and then and keep it elsewhere (Google Drive, a computer). If the app is uninstalled, the books are erased with it. Always install a new version over the old one — never uninstall first.')}),
    btn(T('د ټول کتابتون بېک‌اپ','Back up the whole library'), 'block', U.exportLibrary, 'download'),
    btn(T('له فایل څخه بېرته راوړل','Restore from a file'), 'ghost block', U.importFile, 'upload')]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('زېرمه','Storage')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    h('p', {class:'hint keep', style:'margin:0', text:U.num(si.books)+' '+T('کتابونه','books')+' · '+U.num(si.sections)+' '+T('برخې له متن سره','sections with text')+' · '+U.num(si.snaps)+' '+T('برخې پخوانۍ نسخې لري','sections with earlier versions')+' · ≈ '+U.num(Math.max(1, Math.round(si.bytes / 1024)))+' KB'})]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('نور','More')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    btn(T('لارښود: کتاب څنګه جوړېږي','Help: how a book is built'), 'ghost block', U.help, 'help'),
    btn(T('محرمیت','Privacy'), 'ghost block', U.privacy, 'info'),
    btn(T('نمونه‌يي کتاب اضافه کړه','Add the sample book'), 'ghost block', function(){ BS.createSample(); U.toast(T('نمونه‌يي کتاب اضافه شو','Sample book added')); U.root(U.library); }, 'book'),
    btn(T('آنلاین اضافي (فونټونه او انځورونه)','Online extras (fonts and photos)'), 'ghost block', function(){ U.go(U.online); }, 'cloud'),
    btn(T('د اپ په اړه','About'), 'ghost block', U.about, 'info')]));
  sc.body.appendChild(h('p', {class:'hint keep', style:'text-align:center;margin:6px 0 20px', text:'TF Book Studio '+BS.VERSION}));
};
U.help = function(){
  var steps = [
    [T('د کتاب ډول وټاکئ','Choose the type of book'), T('«نوی کتاب» ووهئ او لومړی ډول وټاکئ: د شعرونو ټولګه، غزلیزه ټولګه، د کیسو ټولګه، ناول… ډول د کتاب برخې او د متن بڼه چمتو کوي.','Tap “New book” and first choose the type: poetry collection, ghazal collection, story collection, novel… The type prepares the sections and the look of the text.')],
    [T('برخې یوه یوه بشپړې کړئ','Complete the sections one by one'), T('په «برخې» کې ټولې برخې په ترتیب ولاړې دي: پوښ، د سرلیک پاڼه، د کتاب معلومات، ډالۍ، سریزه… هره یوه پرانیزئ، بشپړه یې کړئ او «بشپړه شوه» ووهئ. سټوډیو مو بلې برخې ته بیايي.','Under “Sections” everything stands in order: cover, title page, book information, dedication, preface… Open each, finish it and tap “Complete”. The studio takes you to the next one.')],
    [T('خپل متن ولیکئ یا کاپي کړئ','Type or paste your own text'), T('په هره برخه کې خپل چمتو متن کاپي (Paste) کولی شئ، یا یې همدلته لیکلی شئ. د شعرونو لپاره «ډېر شعرونه یوځای کاپي کړه» هم شته.','In every section you can paste your prepared text or write it right there. For poems there is also “Paste many poems at once”.')],
    [T('هره برخه خپله بڼه لري','Every section has its own look'), T('د برخې دننه د رنګ‌پلیټ تڼۍ ووهئ: فونټ، اندازه، برابرول، ګلکاري. دا بڼه یوازې د همدې برخې ده او ورسره پاتې کېږي.','Inside a section tap the palette button: font, size, alignment, ornament. That look belongs to that section only and stays with it.')],
    [T('«زیات کړه» — بله پاڼه په همدې بڼه','“ADD” — the next page in the same look'), T('کله چې لومړی شعر (یا څپرکی) بشپړ شو، «زیات کړه» ووهئ. نوې پاڼه کټ مټ په همغه بڼه راځي — تر پایه. که یوه ته ځانګړې بڼه ورکړئ، یوازې هغه بدلېږي.','When the first poem (or chapter) is finished, tap “ADD”. The new page arrives in exactly the same look — to the end. If you give one its own look, only that one changes.')],
    [T('کتنه او PDF','Preview and PDF'), T('په «کتنه» کې ټول کتاب مخ په مخ وګورئ. په «صادرول» کې PDF، TXT، HTML او د بېک‌اپ فایل جوړ کړئ.','Under “Preview” see the whole book page by page. Under “Export” make the PDF, TXT, HTML and the backup file.')]];
  U.modal(T('کتاب څنګه جوړېږي','How a book is built'), steps.map(function(s, i){ return h('div', {class:'helpstep'}, [h('span', {text:U.num(i + 1)}), h('div', {}, [h('b', {text:s[0]}), h('p', {text:s[1]})])]); }), [[T('پوه شوم','Got it'), 'gold']]);
};
U.privacy = function(){
  U.modal(T('محرمیت','Privacy'), [
    h('p', {text:T('ستاسو ټول کتابونه، متنونه، انځورونه او تنظیمات یوازې په همدې تلیفون کې ساتل کېږي. اپلیکېشن هېڅ حساب، هېڅ سرور او هېڅ اعلان نه لري او ستاسو هېڅ معلومات هېچېرته نه لېږي.','All your books, texts, pictures and settings are kept on this phone only. The app has no account, no server and no adverts, and sends none of your information anywhere.')}),
    h('p', {text:T('انټرنېټ یوازې په دوو حالتونو کې کارول کېږي، او یوازې هغه وخت چې تاسو پخپله تڼۍ ووهئ: (۱) د اضافي فونټ راښکته کول د Google Fonts له عامه زېرمې څخه؛ (۲) د پوښ لپاره د آنلاین انځور راوړل له Lorem Picsum څخه. په دې وخت کې هغه سایټونه — لکه هر بل سایټ — ستاسو د انټرنېټ پته (IP) ویني.','Internet is used in two cases only, and only when you tap the button yourself: (1) downloading an extra font from the public Google Fonts repository; (2) fetching an online photo for a cover from Lorem Picsum. At that moment those sites — like any website — see your internet (IP) address.')}),
    h('p', {text:T('فایلونه (PDF، TXT، HTML، بېک‌اپ) یوازې هلته خوندي کېږي چې تاسو یې وټاکئ. که اپلیکېشن Uninstall شي، کتابونه هم پاکېږي — له دې مخکې بېک‌اپ واخلئ.','Files (PDF, TXT, HTML, backup) are saved only where you choose. If the app is uninstalled the books are erased too — take a backup before that.')}),
    h('p', {class:'hint keep', text:T('دا اپلیکېشن یوازې یوه اجازه لري: انټرنېټ (د پورتنیو دوو کارونو لپاره).','This app has a single permission: Internet (for the two uses above).')})
  ], [[T('وتړه','Close'), 'gold']]);
};
U.about = function(){
  var rows = BS.FONTS.map(function(f){ return '<div>'+BS.esc(L(f.name))+' — SIL Open Font License 1.1</div>'; }).join('');
  U.modal(T('د TF Book Studio په اړه','About TF Book Studio'), [
    h('p', {html:'<b>TF Book Studio</b> '+BS.VERSION+'<br>'+T('د کتاب لیکلو، ډیزاین او PDF جوړولو سټوډیو. برخه په برخه، بې له انټرنېټه.','A studio for writing, designing and exporting books to PDF. Section by section, without internet.')}),
    h('p', {class:'hint keep', text:T('په دې نسخه کې نشته: د AI لیکلو مرستیال (خوندي سرور او پیسه‌يي حساب ته اړتیا لري)، د قالبونو آنلاین ګالري او کلاوډ سینک (سرور ته اړتیا لري)، EPUB او DOCX.','Not in this version: an AI writing assistant (needs a secure server and a paid account), an online template gallery and cloud sync (need a server), EPUB and DOCX.')}),
    h('h3', {class:'sec', text:T('فونټونه او جوازونه','Fonts and licences')}), h('div', {class:'lic', html:rows})
  ]);
};

/* backup files and plain text both arrive through the same picker */
U.importFile = function(){
  BS.native.pickText().then(function(txt){
    if(txt == null) return;
    try{ var n = BS.importAny(txt); U.toast(U.num(n)+' '+T('کتاب راوړل شو','book(s) restored')); U.root(U.library); }
    catch(e){ U.toast(T('دا فایل د TF Book Studio بېک‌اپ نه دی','This file is not a TF Book Studio backup')); }
  });
};
})();
