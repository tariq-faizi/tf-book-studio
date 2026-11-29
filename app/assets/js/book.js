/* Book Studio — the book workspace: parts, design, cover designer, preview and PDF */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L, U = BS.ui, h = U.h, icon = U.icon, ib = U.ib, btn = U.btn;
var saveT = 0;

U.openBook = function(id){
  var b = BS.loadBook(id);
  if(!b){ U.toast(T('کتاب ونه موندل شو','Book not found')); return; }
  U.cur = {book:b, tab:'parts', pv:null};
  BS.settings.last = {book:b.id, sec:(BS.settings.last && BS.settings.last.book === b.id) ? BS.settings.last.sec : null}; BS.saveSettings();
  U.go(U.workspace);
};
/* save soon (debounced) and forget the cached page layout */
U.touch = function(now){
  if(!U.cur) return; U.cur.pv = null;
  clearTimeout(saveT);
  if(now){ BS.saveBook(U.cur.book); return; }
  saveT = setTimeout(function(){ if(U.cur) BS.saveBook(U.cur.book); }, 500);
};
U.flushBook = function(){ if(U.cur){ clearTimeout(saveT); BS.saveBook(U.cur.book); } };

U.workspace = function(){
  var book = U.cur.book, tab = U.cur.tab;
  var tabs = h('div', {class:'tabs'});
  [['parts','list',T('برخې','Sections')], ['design','palette',T('ډیزاین','Design')], ['cover','cover',T('پوښ','Cover')], ['preview','eye',T('کتنه','Preview')], ['export','download',T('صادرول','Export')]].forEach(function(t){
    tabs.appendChild(h('button', {class:t[0] === tab ? 'on' : '', onclick:function(){ U.cur.tab = t[0]; U.redraw(); }}, [icon(t[1]), t[2]]));
  });
  var sc = U.screen({title:book.title, sub:(book.author || '') , tabs:tabs, nopad:tab === 'preview',
    actions:U.wsActions ? U.wsActions(tab, book) : [tab === 'parts' ? ib('pen', T('د کتاب معلومات','Book details'), bookDetails) : null]});
  U.bookDetails = bookDetails;
  U.leave = function(){ U.flushBook(); if(U.cur && U.cur.token) U.cur.token.cancel = true; };
  U.onResize = null;
  if(tab === 'parts') U.sectionsTab(sc, book); else if(tab === 'design') designTab(sc, book); else if(tab === 'cover') (U.coverTab || coverTab)(sc, book); else if(tab === 'export') U.exportTab(sc, book); else (U.previewTab || previewTab)(sc, book);
};
U.bookDetails = bookDetails;

function bookDetails(){
  var book = U.cur.book, w = BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps'], g = BS.genreOf(book.kind || book.genre);
  var ideas = (g.titles && g.titles[book.lang === 'en' ? 'en' : 'ps']) || [];
  U.modal(T('د کتاب معلومات','Book details'), [
    U.field(T('د کتاب نوم','Book title'), book.title, function(v){ book.title = v; U.touch(); }),
    ideas.length ? h('div', {style:'margin:-6px 0 12px'}, [h('small', {class:'hint', text:T('د سرلیک بېلګې:','Title patterns:')}), h('div', {class:'chips'}, ideas.map(function(t){ return h('span', {class:'chip', text:t}); }))]) : null,
    U.field(T('لاندې‌سرلیک','Subtitle'), book.subtitle, function(v){ book.subtitle = v; U.touch(); }),
    U.field(T('لیکوال','Author'), book.author, function(v){ book.author = v; U.touch(); }),
    U.field(T('خپرندوی','Publisher'), book.publisher, function(v){ book.publisher = v; U.touch(); }),
    U.field(T('ښار','City'), book.city, function(v){ book.city = v; U.touch(); }),
    U.field(T('د چاپ کال','Year'), book.year, function(v){ book.year = v; U.touch(); }, {dir:'ltr'}),
    h('label', {class:'f'}, [h('span', {text:T('د کتاب ډول','Type of book')}), U.select(BS.GENRES.map(function(x){ return [x.id, L(x.name)]; }), book.kind || book.genre, function(v){ book.kind = v; book.genre = v; U.touch(); })]),
    U.field(T('د ډول نوم (که «خپله خوښه» وي)','Name of the type (for “Custom”)'), book.kindName, function(v){ book.kindName = v; U.touch(); }),
    U.field(T('تخلص (په مقطع کې روښانه کېږي)','Pen-name / takhallus (highlighted in the last couplet)'), book.takhallus, function(v){ book.takhallus = v.trim(); U.touch(); }),
    U.field(T('لوستونکي څوک دي؟','Who are the readers?'), book.audience, function(v){ book.audience = v; U.touch(); }),
    U.field(T('د کتاب لنډه پېژندنه','Short description'), book.desc, function(v){ book.desc = v; U.touch(); }, {multi:true}),
    h('div', {class:'card'}, [
      U.ctl(T('شعرونه په لړلیک کې','Poems in the table of contents'), U.toggle(book.tocPoems !== false, function(v){ book.tocPoems = v; U.touch(); })),
      U.ctl(T('د کتاب ژبه','Book language'), U.select(BS.LANGS.map(function(l){ return [l.id, L(l.name)]; }), book.lang, function(v){ var l = BS.langOf(v); book.lang = l.id; book.dir = l.dir; book.numerals = l.native ? 'native' : 'latin'; U.touch(); })),
      U.ctl(T('د څپرکي نوم','Chapters are called'), U.select([['chapter', w.chapter], ['story', w.story], ['lesson', w.lesson], ['poem', w.poem], ['part', w.part]], book.unit, function(v){ book.unit = v; U.touch(); })),
      U.ctl(T('د څپرکي لیبل','Chapter label'), U.select([['ordinal', T('لومړی څپرکی','Chapter One')], ['number', T('څپرکی ۱','Chapter 1')], ['none', T('بې لیبله','No label')]], book.chapLabel, function(v){ book.chapLabel = v; U.touch(); })),
      U.ctl(T('شمېرې','Numerals'), U.select([['native','۱۲۳'], ['latin','123']], book.numerals, function(v){ book.numerals = v; U.touch(); }))])
  ], [[T('سمه ده','Done'), 'gold']], {onClose:function(){ U.flushBook(); U.redraw(); }});
}
/* guidance + suggestions for a section; `insert` is given by the editor */
U.guide = function(s, insert){
  var def = BS.SECTIONS[s.type], book = U.cur.book, body = [h('div', {class:'guide', text:L(def.guide)})], m;
  var sg = def.sugg ? (def.sugg[book.lang === 'en' ? 'en' : 'ps'] || def.sugg.ps || []) : [];
  if(sg.length){
    body.push(h('h3', {class:'sec', text:T('وړاندیزونه او بېلګې','Suggestions and examples')}));
    sg.forEach(function(x){
      var html = BS.fillSugg(x, book), box = h('div', {class:'sugg', dir:book.dir, html:html});
      box.appendChild(h('div', {dir:BS.uiLang === 'en' ? 'ltr' : 'rtl'}, btn(T('دا په متن کې کېږده','Put this in the text'), 'sm gold', function(){
        m.close();
        if(insert) insert(html);
        else { var cur = BS.getContent(book, s); BS.setContent(book, s, cur + html); s.on = true; U.touch(true); U.toast(T('کېښودل شو — اوس یې سم کړئ','Inserted — now make it yours')); U.openSection(s.id); }
      })));
      body.push(box);
    });
  }
  if(def.auto) body.push(h('p', {class:'hint', text:T('دا پاڼه لیکلو ته اړتیا نه لري. یوازې یې چالان یا بنده کړئ.','This page needs no writing. Just switch it on or off.')}));
  m = U.modal(L(def.name), body);
};

/* ================= DESIGN ================= */
function scaled(book, pageHTML, width){
  var sz = BS.pageSizePx(book), s = width / sz.w;
  var wrap = h('div', {class:'pgwrap', style:'width:'+width+'px;height:'+(sz.h*s)+'px'}), b = h('div');
  BS.styleBook(b, book, typeof pageHTML === 'string' ? '' : 'pages'); b.style.transform = 'scale('+s+')'; b.style.width = sz.w+'px'; b.style.height = sz.h+'px';
  if(typeof pageHTML === 'string') b.innerHTML = pageHTML; else b.appendChild(pageHTML);
  wrap.appendChild(b); wrap._book = b;
  return wrap;
}
U.scaled = scaled;
function sampleHTML(book){
  var ps = book.lang !== 'en', w = BS.BOOKWORDS[book.lang] || BS.BOOKWORDS.ps;
  var t = ps ? 'د سهار رڼا' : 'Morning Light', p1 = ps ? 'کله چې لمر د غره له څوکې راپورته شو، کلی لا په خوب ویده و. یوازې د ویالې غږ اورېدل کېده او د چنار پاڼې ورو ورو خوځېدې.' : 'When the sun rose over the ridge the village was still asleep. Only the stream could be heard, and the plane-tree leaves moved slowly.';
  var p2 = ps ? 'هغه خپل کتاب پرانیست او لومړۍ کرښه یې ولیکله. پوهېده چې اوږده لار ده، خو هره لار له یوه ګام پیلېږي.' : 'She opened her notebook and wrote the first line. The road was long, she knew, but every road begins with one step.';
  return '<div class="page kind-text recto is-first"><div class="pframe"></div><div class="phd"></div><div class="pc"><div class="flow">'+
    '<div class="ch-open is-ch"><div class="ch-num">'+BS.num(book, 1)+'</div><div class="ch-kicker">'+BS.esc(BS.unitLabel(book, 'chapter', 1))+'</div><h1 class="ch-title">'+t+'</h1><div class="orn"></div></div>'+
    '<p>'+p1+'</p><p>'+p2+'</p><hr class="orn"><h2>'+(ps ? 'لومړی ګام' : 'The first step')+'</h2><p>'+p1+'</p></div></div><div class="pft"><span class="pn">'+BS.num(book, 12)+'</span></div></div>';
}
function fontOpts(first){ return U.fontOpts(first); }
function designTab(sc, book){
  var stage = h('div', {class:'sticky'}), wrap;
  function refresh(){ stage.innerHTML = ''; wrap = scaled(book, sampleHTML(book), Math.min(150, window.innerWidth - 120)); stage.appendChild(wrap); }
  function ch(fn){ return function(v){ fn(v); U.touch(); refresh(); }; }
  refresh(); sc.body.appendChild(stage);

  sc.body.appendChild(h('h3', {class:'sec', text:T('قالبونه','Templates')+' ('+U.num(BS.TEMPLATES.length)+')'}));
  sc.body.appendChild(U.templateTiles(book.template, {title:book.title, author:book.author, dir:book.dir, page:book.page}, function(id){
    var t = BS.tplOf(id);
    U.menu(L(t.name)+' — '+L(t.desc), [
      {icon:'check', label:T('پاڼې او پوښ','Pages and cover'), fn:function(){ BS.applyTemplate(book, id, false); U.touch(true); U.redraw(); }},
      {icon:'note', label:T('یوازې پاڼې','Pages only'), fn:function(){ BS.applyTemplate(book, id, true); U.touch(true); U.redraw(); }}
    ]);
  }, true));
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:2px 0 4px'}, [btn(T('زما قالب یې کړه','Save as my template'), 'ghost sm', function(){
    U.prompt(T('د قالب نوم','Template name'), book.title ? T('د «'+book.title+'» قالب','“'+book.title+'” design') : '').then(function(v){ if(v && v.trim()){ BS.saveUserTemplate(book, v.trim()); U.toast(T('قالب خوندي شو — په «قالبونه» کې یې ومومئ','Template saved — find it under Templates')); U.redraw(); } });
  }, 'star')]));
  sc.body.appendChild(h('p', {class:'hint', style:'margin:0 4px', text:T('دا د ټول کتاب عمومي ډیزاین دی. هره برخه خپله ځانګړې بڼه هم لرلی شي — د برخې دننه «بڼه» تڼۍ.','This is the overall design of the book. Every section can also have its own look — the “Style” button inside the section.')}));

  sc.body.appendChild(h('h3', {class:'sec', text:T('فونټ او متن','Fonts and text')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    U.ctl(T('د متن فونټ','Body font'), U.select(fontOpts(), book.bodyFont, ch(function(v){ book.bodyFont = v; U.fontUsed(v); }))),
    U.ctl(T('د سرلیکونو فونټ','Heading font'), U.select(fontOpts(), book.headFont, ch(function(v){ book.headFont = v; U.fontUsed(v); }))),
    U.ctl(T('د لیک اندازه','Text size'), U.stepper(book.fs, 8, 20, 0.5, function(v){ return U.num(v)+' pt'; }, ch(function(v){ book.fs = v; }))),
    U.ctl(T('د کرښو واټن','Line spacing'), U.stepper(book.lh, 1.2, 2.8, 0.05, U.num, ch(function(v){ book.lh = v; }))),
    U.ctl(T('د متن سمون','Text alignment'), U.select([['justify', T('دواړه خواوې برابر','Justified')], ['start', T('یوه خوا','Start-aligned')], ['center', T('منځ','Centred')]], book.align || 'justify', ch(function(v){ book.align = v; }))),
    U.ctl(T('د پراګراف پیل','Paragraph start'), U.select([['1', T('دننه تللې لومړۍ کرښه','Indented first line')], ['0', T('د پراګرافونو ترمنځ واټن','Space between paragraphs')]], book.indent ? '1' : '0', ch(function(v){ book.indent = v === '1'; })))
  ]));

  var pg = BS.pageOf(book.page);
  function mm(v){ return U.num(v)+' mm'; }
  sc.body.appendChild(h('h3', {class:'sec', text:T('پاڼه','Page')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    U.ctl(T('د پاڼې اندازه','Page size'), U.select(BS.PAGES.map(function(p){ return [p.id, L(p.name)]; }).concat([[pg.custom ? pg.id : 'CUSTOM', pg.custom ? L(pg.name) : T('خپله اندازه…','Custom size…')]]), book.page, function(v){
      function set(p){ book.page = p.id; book.mt = p.m.t; book.mb = p.m.b; book.mi = p.m.i; book.mo = p.m.o; U.touch(true); U.redraw(); }
      if(v === 'CUSTOM' || /^C:/.test(v)) U.customSize(pg).then(function(p){ if(p) set(p); else U.redraw(); }); else set(BS.pageOf(v));
    })),
    U.ctl(T('پورتنۍ حاشیه','Top margin'), U.stepper(book.mt, 8, 45, 1, mm, ch(function(v){ book.mt = v; }))),
    U.ctl(T('لاندینۍ حاشیه','Bottom margin'), U.stepper(book.mb, 8, 45, 1, mm, ch(function(v){ book.mb = v; }))),
    U.ctl(T('دننه حاشیه','Inner margin'), U.stepper(book.mi, 8, 45, 1, mm, ch(function(v){ book.mi = v; })), T('د شیرازې خوا','binding side')),
    U.ctl(T('بهر حاشیه','Outer margin'), U.stepper(book.mo, 8, 45, 1, mm, ch(function(v){ book.mo = v; }))),
    U.ctl(T('د مخ شمېره','Page numbers'), U.select([['center', T('لاندې منځ','Bottom centre')], ['outer', T('لاندې بهر خوا','Bottom outer corner')], ['none', T('بې شمېرې','None')]], book.pn || 'center', ch(function(v){ book.pn = v; }))),
    U.ctl(T('د پاڼې سر لیک','Running header'), U.toggle(book.header !== false, ch(function(v){ book.header = v; })), T('د کتاب او څپرکي نوم د پاڼې په سر کې','book and chapter name at the top')),
    U.ctl(T('د سر لیک لاندې کرښه','Rule under header'), U.toggle(!!book.rule, ch(function(v){ book.rule = v; }))),
    U.ctl(T('د پاڼې چوکاټ','Page frame'), U.select(BS.FRAMES.map(function(f){ return [f.id, L(f.name)]; }), book.frame || 'none', ch(function(v){ book.frame = v; })))
  ]));

  sc.body.appendChild(h('h3', {class:'sec', text:T('د څپرکي پیل او ګلکاري','Chapter opening and ornaments')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    U.ctl(T('د څپرکي د پیل بڼه','Chapter opening style'), U.select(BS.OPENS.map(function(o){ return [o.id, L(o.name)]; }), book.open, ch(function(v){ book.open = v; }))),
    U.ctl(T('ګلکاري','Ornament'), U.select(BS.ORNS.map(function(o){ return [o.id, L(o.name)]; }), book.orn, ch(function(v){ book.orn = v; })))
  ]));

  sc.body.appendChild(h('h3', {class:'sec', text:T('رنګونه','Colours')}));
  function cd(label, key){ return U.ctl(label, U.colorDot(label, function(){ return book[key] || '#000000'; }, function(c){ book[key] = c; U.touch(); refresh(); })); }
  sc.body.appendChild(h('div', {class:'card'}, [cd(T('د سرلیکونو رنګ','Heading colour'), 'accent'), cd(T('د ګلکارۍ رنګ','Ornament colour'), 'accent2'), cd(T('د متن رنګ','Text colour'), 'ink'), cd(T('د کاغذ رنګ','Paper colour'), 'paper'),
    h('p', {class:'hint', style:'margin:8px 0 0', text:T('د چاپ لپاره سپین کاغذ او تور متن غوره دی.','For printing, white paper and black text are best.')})]));
}

/* ================= COVER ================= */
function coverTab(sc, book){
  var c = book.cover, stage = h('div', {class:'sticky'}), host = h('div', {class:'cvhost'});
  stage.appendChild(host); sc.body.appendChild(stage);
  sc.body.appendChild(U.doneBar(book, null));
  function refresh(){ var x = BS.coverLite(book); x.img = c.img || ''; BS.mountCover(host, x, book.page, book.dir, Math.min(150, window.innerWidth - 120)); }
  function ch(fn){ return function(v){ fn(v); U.touch(); refresh(); }; }
  refresh();

  sc.body.appendChild(h('h3', {class:'sec', text:T('بڼه (Layout)','Layout')}));
  sc.body.appendChild(U.chips(BS.COVER_LAYOUTS.map(function(l){ return [l.id, L(l.name)]; }), c.layout, ch(function(v){ c.layout = v; })));

  sc.body.appendChild(h('h3', {class:'sec', text:T('متن','Text')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    U.field(T('د کتاب نوم','Title'), book.title, ch(function(v){ book.title = v; })),
    U.field(T('لاندې‌سرلیک','Subtitle'), book.subtitle, ch(function(v){ book.subtitle = v; })),
    U.field(T('لیکوال','Author'), book.author, ch(function(v){ book.author = v; })),
    U.field(T('لاندینۍ کرښه (خپرندوی / کال)','Bottom line (publisher / year)'), c.publisher, ch(function(v){ c.publisher = v; })),
    U.ctl(T('د سرلیک فونټ','Title font'), U.select(fontOpts(['', T('د کتاب د سرلیکونو فونټ','Same as headings')]), c.titleFont || '', ch(function(v){ c.titleFont = v; }))),
    U.ctl(T('د سرلیک اندازه','Title size'), U.stepper(c.titleSize || 100, 50, 180, 5, function(v){ return U.num(v)+'%'; }, ch(function(v){ c.titleSize = v; }))),
    U.ctl(T('د لاندې‌سرلیک اندازه','Subtitle size'), U.stepper(c.subSize || 100, 50, 180, 5, function(v){ return U.num(v)+'%'; }, ch(function(v){ c.subSize = v; }))),
    U.ctl(T('د لیکوال د نوم اندازه','Author size'), U.stepper(c.authorSize || 100, 50, 180, 5, function(v){ return U.num(v)+'%'; }, ch(function(v){ c.authorSize = v; }))),
    U.ctl(T('د سرلیک لاندې ګلکاري','Ornament under title'), U.toggle(c.orn !== false, ch(function(v){ c.orn = v; })))
  ]));

  sc.body.appendChild(h('h3', {class:'sec', text:T('رنګونه','Colours')}));
  var pals = h('div', {style:'margin:-4px -4px 8px'});
  BS.PALETTES.forEach(function(p){ pals.appendChild(h('button', {class:'pal', onclick:function(){ c.c1 = p[0]; c.c2 = p[1]; c.fg = p[2]; c.accent = p[3]; U.touch(); U.redraw(); }}, p.map(function(x){ return h('i', {style:'background:'+x}); }))); });
  function cd(label, key){ return U.ctl(label, U.colorDot(label, function(){ return c[key] || '#000000'; }, function(v){ c[key] = v; U.touch(); refresh(); })); }
  sc.body.appendChild(h('div', {class:'card'}, [pals,
    U.ctl(T('شالید','Background'), U.select([['color', T('یو رنګ','One colour')], ['gradient', T('دوه رنګه (ګراډینټ)','Two-colour gradient')]], c.bg || 'color', ch(function(v){ c.bg = v; }))),
    cd(T('لومړی رنګ','First colour'), 'c1'), cd(T('دویم رنګ','Second colour'), 'c2'), cd(T('د لیک رنګ','Text colour'), 'fg'), cd(T('ځلانده رنګ (کرښې، ګلکاري)','Accent (lines, ornaments)'), 'accent'),
    U.ctl(T('نقش','Pattern'), U.select(BS.PATTERNS.map(function(p){ return [p.id, L(p.name)]; }), c.pattern || 'none', ch(function(v){ c.pattern = v; })))
  ]));

  sc.body.appendChild(h('h3', {class:'sec', text:T('انځور','Picture')}));
  function setImg(data){
    if(!data){ U.toast(T('انځور ونه لوستل شو','Could not read the picture')); return; }
    U.shrink(data, 360, 0.72).then(function(th){ c.img = data; c.thumb = th || ''; U.touch(true); U.redraw(); });
  }
  sc.body.appendChild(h('div', {class:'card'}, [
    h('div', {class:'btnrow'}, [
      btn(T('له ګالري څخه','From gallery'), '', function(){ U.pickImage(1500, 0.85).then(function(d){ if(d) setImg(d); }); }, 'image'),
      btn(T('آنلاین انځور','Online photo'), 'ghost', function(){ onlinePhotos(setImg); }, 'cloud'),
      c.img ? btn(T('انځور لرې کړه','Remove picture'), 'ghost', function(){ c.img = ''; c.thumb = ''; U.touch(true); U.redraw(); }, 'trash') : null]),
    c.img ? U.ctl(T('د انځور تیاره‌والی','Darken the picture'), U.stepper(c.dim == null ? 45 : c.dim, 0, 90, 5, function(v){ return U.num(v)+'%'; }, ch(function(v){ c.dim = v; })), T('چې لیک ښه ولوستل شي','so the text stays readable')) : null,
    h('p', {class:'hint', style:'margin:8px 0 0', text:T('انځور د پوښ ټوله شالید نیسي. د «بشپړ انځور» بڼه ورسره ډېره ښه ښکاري.','The picture fills the cover background. The “Full photo” layout suits it best.')})
  ]));

  sc.body.appendChild(h('h3', {class:'sec', text:T('شا پوښ','Back cover')}));
  var bc = null; book.sections.forEach(function(s){ if(s.type === 'backcover') bc = s; });
  if(bc) sc.body.appendChild(h('div', {class:'card'}, [h('p', {class:'hint', style:'margin:0 0 4px', text:T('د شا پوښ لنډ متن لوستونکی کتاب اخیستو ته هڅوي.','The short text on the back cover invites the reader to pick the book up.')}),
    btn(bc.words ? T('د شا پوښ متن سم کړه','Edit the back-cover text') : T('د شا پوښ متن ولیکه','Write the back-cover text'), 'block', function(){ bc.on = true; U.touch(true); U.openSection(bc.id); }, 'pen')]));
}
function b64text(b){ try{ return decodeURIComponent(escape(atob(b))); }catch(e){ return ''; } }
U.onlinePhotos = function(done){ return onlinePhotos(done); };
function onlinePhotos(done){
  var grid = h('div', {class:'photos'}), note = h('p', {class:'hint', text:T('انځورونه راځي…','Loading photos…')}), m, page = 1 + Math.floor(Math.random() * 30);
  function load(){
    grid.innerHTML = ''; note.textContent = T('انځورونه راځي…','Loading photos…');
    BS.native.download('https://picsum.photos/v2/list?page='+page+'&limit=12').then(function(b){
      var list = []; try{ list = JSON.parse(b64text(b || '')); }catch(e){}
      if(!list.length){ note.textContent = T('انځورونه رانغلل — انټرنېټ وګورئ.','Could not load photos — check the internet.'); return; }
      note.textContent = T('یو انځور وټاکئ. (سرچینه: Lorem Picsum / Unsplash، آزاد انځورونه)','Pick a photo. (Source: Lorem Picsum / Unsplash, free photos)');
      list.forEach(function(p){
        var id = String(p.id).replace(/[^0-9]/g, ''); if(!id) return;
        grid.appendChild(h('button', {style:'background-image:url(https://picsum.photos/id/'+id+'/200/300)', title:String(p.author||''), onclick:function(){
          note.textContent = T('انځور راښکته کېږي…','Downloading the photo…');
          BS.native.download('https://picsum.photos/id/'+id+'/1000/1500').then(function(b64){
            if(!b64){ note.textContent = T('راښکته نه شو.','Download failed.'); return; }
            m.close(); U.shrink('data:image/jpeg;base64,'+b64, 1500, 0.85).then(done);
          });
        }}));
      });
    });
  }
  m = U.modal(T('آنلاین انځورونه','Online photos'), [note, grid], [[T('نور انځورونه','More photos'), 'ghost', function(){ page = 1 + Math.floor(Math.random() * 30); load(); return false; }]]);
  load();
}

/* ================= PREVIEW + PDF ================= */
function previewTab(sc, book){
  var body = sc.body, pvbar = h('div', {class:'pvbar'});
  var pv = h('div', {class:'pv'}); body.appendChild(pv);
  function show(r){
    pv.innerHTML = '';
    var sz = BS.pageSizePx(book), width = Math.min(sz.w, window.innerWidth - 28);
    r.pages.forEach(function(p, i){
      pv.appendChild(scaled(book, p, width));
      pv.appendChild(h('div', {class:'pgn', text:(i === 0 ? T('پوښ','Cover') : String(i)) + ' / ' + (r.count - 1)}));
      if(i % 40 === 39 && i < r.pages.length - 1){ /* long books: the rest of the pages are added without blocking the screen */ }
    });
    pvbar.innerHTML = '';
    pvbar.appendChild(btn(T('PDF جوړ کړه','Make PDF'), 'gold', function(){ U.exportPdf(); }, 'pdf'));
    pvbar.appendChild(btn(T('لړلیک','Contents'), 'ghost', function(){
      U.menu(T('لړلیک','Contents')+' — '+U.num(r.count)+' '+T('مخونه','pages'), r.toc.map(function(t){ return {icon:'chev', label:t.title+'  ·  '+BS.num(book, t.page), fn:function(){ var el = pv.querySelectorAll('.pgwrap')[t.page]; if(el) body.scrollTop = el.offsetTop - 8; }}; }));
    }, 'list'));
    sc.rel.appendChild(pvbar);
  }
  if(U.cur.pv){ show(U.cur.pv); return; }
  var bar = h('i', {style:'width:0%'}), ld = h('div', {class:'loading'}, [h('div', {text:T('کتاب په پاڼو وېشل کېږي…','Laying the book out into pages…')}), h('div', {class:'bar'}, bar)]);
  pv.appendChild(ld);
  U.flushBook();
  var token = U.cur.token = {cancel:false};
  U.paginateCur(function(d, t){ bar.style.width = Math.round(d/t*100)+'%'; }, token).then(function(r){ if(!token.cancel && U.cur && U.cur.tab === 'preview') show(r); }, function(e){
    if(token.cancel) return; pv.innerHTML = ''; pv.appendChild(h('div', {class:'loading', text:T('کتنه جوړه نه شوه: ','Preview failed: ')+(e && e.message || e)}));
  });
}
U.paginateCur = function(onProgress, token){
  var book = U.cur.book;
  if(U.cur.pv) return Promise.resolve(U.cur.pv);
  return BS.paginate(book, {host:document.getElementById('measure'), onProgress:onProgress, token:token}).then(function(r){ if(U.cur && U.cur.book === book){ U.cur.pv = r; U.cur.starts = r.starts; } return r; });
};
/* o: {book (a styled copy for presets), only, noCover, name} — default is the whole book as designed */
U.exportPdf = function(o){
  o = o || {};
  var book = o.book || U.cur.book, sz = BS.pageSizePx(book), name = U.safeName(o.name || book.title);
  var job = (o.book || o.only || o.noCover) ? BS.paginate(book, {host:document.getElementById('measure'), only:o.only, noCover:o.noCover}) : U.paginateCur();
  job.then(function(r){
    var homes = [];
    function mount(){ homes = r.pages.map(function(p){ return p.parentNode; }); BS.printMount(book, r.pages); }
    function unmount(){ r.pages.forEach(function(p, i){ if(homes[i]) homes[i].appendChild(p); }); var pr = document.getElementById('printroot'); if(pr) pr.innerHTML = ''; }
    function viaDialog(){
      mount();
      BS.native.printDialog(name, sz.wmm, sz.hmm);
      if(BS.isAndroid) U.modal(T('د چاپ کړکۍ','Print window'), h('p', {class:'hint', style:'font-size:14px;color:var(--tx)', text:T('د تلیفون د چاپ کړکۍ پرانیستل شوه. هلته «Save as PDF» وټاکئ، د کاغذ اندازه وګورئ او خوندي یې کړئ. کله چې خلاص شوئ، دا وتړئ.','The phone’s print window has opened. Choose “Save as PDF” there, check the paper size and save. Close this when you are done.')}), [[T('خلاص شوم','Done'), 'gold']], {sticky:true, onClose:unmount});
      else setTimeout(unmount, 1500);
    }
    if(!BS.isAndroid){ viaDialog(); return; }
    var wait = U.modal(T('PDF جوړېږي…','Making the PDF…'), h('p', {class:'hint', text:U.num(r.count)+' '+T('مخونه — لږ صبر وکړئ.','pages — one moment.')}), null, {sticky:true});
    mount();
    setTimeout(function(){
      BS.native.makePdf(name, sz.wmm, sz.hmm).then(function(res){
        unmount(); wait.close();
        if(res.ok){
          U.modal(T('PDF چمتو دی','The PDF is ready'), [h('p', {class:'hint', style:'font-size:14px;color:var(--tx)', text:name+'.pdf — '+U.num(r.count)+' '+T('مخونه','pages')}),
            btn(T('خوندي کړه','Save'), 'gold block', function(){ BS.native.savePdf().then(function(ok){ U.toast(ok ? T('PDF خوندي شو','PDF saved') : T('خوندي نه شو','Not saved')); }); }, 'download'),
            btn(T('شریک یې کړه','Share'), 'block', function(){ BS.native.sharePdf(); }, 'share'),
            btn(T('د چاپ کړکۍ','Print window'), 'ghost block', viaDialog, 'print')]);
        } else {
          U.modal(T('مستقیم PDF جوړ نه شو','Direct PDF did not work'), [h('p', {class:'hint', style:'font-size:14px;color:var(--tx)', text:T('په دې تلیفون کې مستقیمه لار کار ونه کړ. د تلیفون د چاپ کړکۍ له لارې یې «Save as PDF» کړئ.','The direct route did not work on this phone. Use the phone’s print window and choose “Save as PDF”.')}), h('p', {class:'lic', dir:'ltr', text:String(res.data || '')}),
            btn(T('د چاپ کړکۍ پرانیزه','Open the print window'), 'gold block', viaDialog, 'print')]);
        }
      });
    }, 250);
  }, function(e){ U.toast(T('کتاب چمتو نه شو: ','Could not prepare the book: ')+(e && e.message || e)); });
};
})();
