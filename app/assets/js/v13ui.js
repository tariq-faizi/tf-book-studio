/* TF Book Studio 1.3 — screens: front and back cover designers, the contents editor, bulk paste with a split preview,
   the numbered section list in print order, real page thumbnails for the poem designs, the title print switch. */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L, U = BS.ui, h = U.h, icon = U.icon, ib = U.ib, btn = U.btn;
function secById(book, id){ for(var i=0;i<book.sections.length;i++) if(book.sections[i].id === id) return book.sections[i]; return null; }
function secOf(book, type){ for(var i=0;i<book.sections.length;i++) if(book.sections[i].type === type) return book.sections[i]; return null; }
function itemWord(book, type){ var w = BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps']; return type === 'poem' ? w.poem : (w[book.unit] || w.chapter); }
function bodyItemType(book){ var t = null; book.sections.forEach(function(s){ if(BS.isItem(s)) t = t || s.type; }); return t || (BS.genreOf(book.kind || book.genre).poem ? 'poem' : 'chapter'); }
function pct(v){ return U.num(v)+'%'; }
function help(title, lines){ U.modal(title, h('ul', {class:'helplist'}, lines.map(function(t){ return h('li', {text:t}); })), [[T('سمه ده','OK'), 'gold']]); }

/* ================= the real page number of a section (so a one-section preview matches the book) ================= */
U.pageBase = function(book, sec, rerun){
  if(!U.cur || U.cur.book !== book) return null;
  var st = U.cur.starts;
  if(st && st[sec.id] != null) return st[sec.id];
  var tried = U.cur._stTried || (U.cur._stTried = {});
  if(sec.on && !tried[sec.id]){
    tried[sec.id] = 1;
    U.paginateCur().then(function(r){ if(r && r.starts && r.starts[sec.id] != null && rerun) rerun(); }, function(){});
  }
  return null;
};

/* ================= poem designs shown as real pages ================= */
var SAMPLE = {ps:'ستا د سترګو په تمه ناست یم\nزه د سپرلي په هیله ژوند کوم\nهر سهار دې یاد راته راځي\nهر ماښام دې نوم په ژبه وړم\nد زړه خبره مې چا ته ونه کړه\nخو ستا په نوم مې ټول عمر تېر کړ', en:'I wait beside the quiet door\nAnd count the lamps along the street\nThe evening brings your name once more\nThe morning keeps it soft and sweet\nI told my secret to no one\nAnd yet the whole year sang of you'};
/* one poem, typeset by the same engine as the preview and the PDF, in the given design. Resolves to {page, book}. */
BS.designPage = function(book, sec, designId, scope, html){
  var d = BS.poemDefaults(designId), patch = {design:d.design, ptitle:d.ptitle, vcenter:d.vcenter, newPage:d.newPage, endOrn:d.endOrn};
  var src = sec, fake = false;
  if(!src) book.sections.forEach(function(s){ if(!src && s.type === 'poem' && s.on && s.words > 0) src = s; });
  if(!src){ src = BS.newSection('poem', ''); src.id = '_dz'; fake = true; }
  var b2 = BS.assign({}, book); b2.bodyStyle = BS.assign({}, book.bodyStyle || {});
  var s2 = BS.assign({}, src); s2.style = BS.assign({}, src.style || {}); s2.on = true;
  b2.sections = fake ? book.sections.concat([s2]) : book.sections.map(function(s){ return s === src ? s2 : s; });
  if(fake){ var at = 0; b2.sections.forEach(function(s, i){ if(BS.zoneOf(s) !== 'back' && s !== s2) at = i + 1; }); b2.sections.splice(b2.sections.indexOf(s2), 1); b2.sections.splice(at, 0, s2); }
  BS.setPoemLook(b2, s2, patch, scope === 'own' ? 'own' : 'all');
  var content = html != null ? html : (fake ? '' : BS.getContent(book, src));
  if(!BS.textOf(content).trim()){ content = BS.poemHTML(book.lang === 'en' ? SAMPLE.en : SAMPLE.ps); if(!s2.title) s2.title = book.lang === 'en' ? 'The Voice' : 'د زړه غږ'; }
  var only = {}; only[s2.id] = 1;
  var base = (U.cur && U.cur.book === book && U.cur.starts && U.cur.starts[s2.id] != null) ? U.cur.starts[s2.id] : null;
  return BS.paginate(b2, {host:document.getElementById('measure'), only:only, noCover:true, pageBase:base, getContent:function(s){ return s === s2 ? content : BS.getContent(book, s); }})
    .then(function(r){ return {page:r.pages[0], book:b2, pages:r.pages}; });
};
var queue = Promise.resolve();
U.designStrip = function(cur, on, ctx){
  var book = ctx.book, sz = BS.pageSizePx(book), W = ctx.grid ? 90 : 78, H = Math.round(W * sz.h / sz.w);
  var box = h('div', {class:ctx.grid ? 'tiles dz real' : 'hscroll dzs real'}), tiles = [], stamp = 1, t = 0, t2 = 0;
  BS.POEM_DESIGNS.forEach(function(x){
    var ph = h('span', {class:'dzp', style:'width:'+W+'px;height:'+H+'px'});
    var el = h('button', {class:'tile'+(x.id === cur ? ' on' : ''), 'data-dz':x.id, title:L(x.name), onclick:function(){ mark(x.id); on(x.id); }}, [ph, h('b', {text:L(x.name)})]);
    tiles.push({id:x.id, el:el, ph:ph, done:0, busy:0}); box.appendChild(el);
  });
  function mark(id){ tiles.forEach(function(x){ x.el.classList.toggle('on', x.id === id); }); }
  function near(x){
    if(ctx.grid) return true;
    var r = x.el.getBoundingClientRect(), b = box.getBoundingClientRect();
    return r.right > b.left - 170 && r.left < b.right + 170;
  }
  function render(){
    if(!document.body.contains(box)) return;
    var my = stamp, html = ctx.html ? ctx.html() : null, scope = ctx.scope ? ctx.scope() : 'all';
    tiles.forEach(function(x){
      if(x.done === my || x.busy === my || !near(x)) return;
      x.busy = my;
      queue = queue.then(function(){
        if(my !== stamp || !document.body.contains(box)) return;
        return BS.designPage(book, ctx.sec, x.id, scope, html).then(function(r){
          if(my !== stamp || !r.page) return;
          x.ph.innerHTML = ''; x.ph.appendChild(U.scaled(r.book, r.page, W)); x.done = my;
        });
      }).then(null, function(){});
    });
  }
  box.addEventListener('scroll', function(){ clearTimeout(t2); t2 = setTimeout(render, 120); });
  box.mark = mark;
  box.soon = function(){ stamp++; clearTimeout(t); t = setTimeout(render, 1100); };
  box.now = function(){ stamp++; render(); };
  setTimeout(function(){ var o = box.querySelector('.on'); if(!ctx.grid && o && box.scrollWidth > box.clientWidth) box.scrollLeft = o.offsetLeft - box.clientWidth / 2 + o.offsetWidth / 2; render(); }, 40);
  return box;
};

/* ================= the title of a section: always in sight, printed or not as the author chooses ================= */
U.titleRow = function(book, sec, input, onChange, inPaper){
  var b = h('button', {class:'tprint', type:'button'});
  function draw(){
    var onp = !sec.hideTitle; b.className = 'tprint'+(onp ? ' on' : ''); b.innerHTML = ''; b.appendChild(icon(onp ? 'eye' : 'close')); b.appendChild(document.createTextNode(onp ? T('چاپېږي','Printed') : T('نه چاپېږي','Not printed')));
    b.setAttribute('aria-pressed', onp ? 'true' : 'false'); b.title = T('سرلیک په پاڼه کې چاپ شي؟','Print the title on the page?');
    input.classList.toggle('noprint', !onp);
  }
  b.addEventListener('click', function(){ sec.hideTitle = !sec.hideTitle; if(!sec.hideTitle) delete sec.hideTitle; draw(); if(onChange) onChange(); });
  draw();
  return h('div', {class:'trow'+(inPaper ? ' inpaper' : '')}, [h('small', {class:'tlab', text:T('سرلیک','Title')}), h('div', {class:'tline'}, [input, b])]);
};

/* ================= the section list: numbered in the order of the printed book ================= */
U.sectionsTab = function(sc, book){
  var p = BS.progress(book), itemT = bodyItemType(book), isPoem = itemT === 'poem', nx = BS.nextSection(book, null), allDone = p.total && p.done === p.total, step = 0;
  var card = h('div', {class:'card progcard slim'}, [
    h('div', {class:'prog'}, [h('div', {class:'grow'}, [h('b', {text:U.num(p.done)+' / '+U.num(p.total)}), h('small', {text:BS.kindName(book)+' · '+U.num(p.words)+' '+T('کلمې','words')})]), h('b', {class:'pct', text:U.num(p.pct)+'%'})]),
    h('div', {class:'bar'}, h('i', {style:'width:'+p.pct+'%'}))]);
  var row = h('div', {class:'btnrow', style:'margin-top:10px'});
  if(nx && nx !== 'cover') row.appendChild(btn(T('دوام','Continue'), allDone ? 'ghost' : 'gold', function(){ U.openSection(nx.id); }, 'pen'));
  row.appendChild(btn(T('PDF','PDF'), (allDone || !nx || nx === 'cover') ? 'gold pdfbtn' : 'ghost pdfbtn', function(){ U.flushBook(); U.exportPdf(); }, 'pdf'));
  row.appendChild(btn(T('یوځای پېسټ','Bulk paste'), 'ghost bulkbtn', function(){ U.bulkPaste(book); }, 'upload'));
  card.appendChild(row); sc.body.appendChild(card);

  if(BS.aboutAtBack(book)){
    var a = BS.aboutSec(book);
    sc.body.appendChild(h('div', {class:'offer'}, [h('span', {class:'grow', text:T('«'+U.secName(book, a)+'» د کتاب سر ته؟','Move “'+U.secName(book, a)+'” to the front?')}),
      btn(T('هو','Yes'), 'sm gold', function(){ BS.authorFirst(book); book.af = 1; U.touch(true); U.redraw(); }),
      ib('close', T('نه','No'), function(){ book.af = 1; U.touch(true); U.redraw(); })]));
  } else if(!BS.isStandardOrder(book) && !book.so){
    sc.body.appendChild(h('div', {class:'offer stdorder'}, [h('span', {class:'grow', text:T('برخې د چاپي کتاب په ترتیب؟','Put the sections in book order?')}),
      btn(T('ترتیب کړه','Arrange'), 'sm gold', function(){ BS.standardOrder(book); U.touch(true); U.toast(T('ترتیب شوې','Arranged')); U.redraw(); }),
      ib('close', T('نه','No'), function(){ book.so = 1; U.touch(true); U.redraw(); })]));
  }
  function badge(st, on){
    var e = h('span', {class:'st st-'+st+(on ? ' stn' : ''), 'aria-hidden':'true'});
    if(st === 'done') e.appendChild(icon('check')); else if(on) e.appendChild(h('i', {class:'sn', text:U.num(++step)}));
    if(st === 'done' && on) step++;
    return e;
  }
  function openBack(){ U.cur.cvS = {side:'back', grp:'text'}; U.cur.tab = 'cover'; U.redraw(); }
  function rowOf(s, idx, zoneList){
    var st = BS.secState(s), isBack = s.type === 'backcover';
    var mid = h('button', {class:'mid', onclick:function(){ if(!s.on){ s.on = true; U.touch(true); } if(isBack) openBack(); else U.openSection(s.id); }}, [
      h('b', {text:isBack ? T('شا پوښ','Back cover') : U.secName(book, s)}), s.words ? h('small', {text:U.num(s.words)+' '+T('کلمې','words')+(s.hideTitle ? ' · '+T('بې سرلیکه','no title') : '')}) : (s.hideTitle ? h('small', {text:T('بې سرلیکه','no title')}) : null)]);
    var r = h('div', {class:'pr'+(s.on ? '' : ' off')+(s.type === 'part' ? ' part' : ''), 'data-sec':s.id, 'data-type':s.type}, [badge(st, s.on), mid]);
    if(!BS.isItem(s) && s.type !== 'part') r.appendChild(U.toggle(s.on, function(v){ s.on = v; U.touch(true); U.redraw(); }));
    r.appendChild(ib('more', T('نور','More'), function(){ secMenu(s, idx, zoneList); }));
    return r;
  }
  function secMenu(s, idx, zoneList){
    var def = BS.SECTIONS[s.type], items = [];
    items.push({icon:'check', label:s.done ? T('نابشپړه','Not complete') : T('بشپړه','Complete'), fn:function(){ U.setDone(book, s, !s.done); U.redraw(); }});
    if(s.type !== 'backcover') items.push({icon:'palette', label:T('بڼه','Style'), fn:function(){ U.styleSheet(book, s, function(){ U.redraw(); }); }});
    items.push({icon:'type', label:T('نوم','Rename'), fn:function(){ U.prompt(T('د برخې نوم','Section name'), s.title || '').then(function(v){ if(v == null) return; s.title = v.trim(); U.touch(true); U.redraw(); }); }});
    if(!BS.NO_TEXT[s.type] && s.type !== 'backcover' && s.type !== 'copyright' && s.type !== 'dedication' && s.type !== 'epigraph') items.push({icon:s.hideTitle ? 'eye' : 'close', label:s.hideTitle ? T('سرلیک چاپ شي','Print the title') : T('سرلیک مه چاپوه','Do not print the title'), fn:function(){ if(s.hideTitle) delete s.hideTitle; else s.hideTitle = true; U.touch(true); U.redraw(); }});
    if(idx > 0) items.push({icon:'up', label:T('پورته','Move up'), fn:function(){ BS.moveSection(book, s, -1); U.touch(true); U.redraw(); }});
    if(idx < zoneList.length - 1 && s.type !== 'backcover') items.push({icon:'down', label:T('ښکته','Move down'), fn:function(){ BS.moveSection(book, s, 1); U.touch(true); U.redraw(); }});
    if(BS.isItem(s)) items.push({icon:'plus', label:T('له دې وروسته نوی '+itemWord(book, s.type),'New '+itemWord(book, s.type)+' after this'), fn:function(){ var n = BS.addItem(book, s); if(n.type === 'poem'){ n.own = false; n.style = {}; } U.touch(true); U.openSection(n.id); }});
    if(BS.zoneOf(s) !== 'body' && s.type !== 'backcover'){
      var z = BS.zoneOf(s) === 'front' ? 'back' : 'front';
      items.push({icon:'list', label:z === 'back' ? T('د کتاب پای ته','To the back') : T('د کتاب سر ته','To the front'), fn:function(){ if(s.type === 'about' && z === 'front') BS.authorFirst(book); else BS.moveToZone(book, s, z); if(s.type === 'about') book.af = 1; U.touch(true); U.redraw(); }});
    }
    if(def.multi || BS.isItem(s) || s.type === 'part') items.push({icon:'trash', danger:true, label:T('پاک یې کړه','Delete'), fn:function(){
      U.confirm(T('دا برخه پاکه شي؟','Delete this section?'), T('«'+U.secName(book, s)+'» او متن یې پاکېږي. بېرته نه راګرځي.','“'+U.secName(book, s)+'” and its text will be removed. This cannot be undone.'), T('هو، پاک یې کړه','Yes, delete'), true).then(function(ok){
        if(!ok) return; BS.dropContent(book, s); book.sections = book.sections.filter(function(x){ return x !== s; }); if(book.tocEdit) delete book.tocEdit[s.id]; U.touch(true); U.redraw(); });
    }});
    U.menu(U.secName(book, s), items);
  }
  function addCustom(zone){ U.prompt(T('د نوې برخې نوم','Name of the new section'), '').then(function(v){ if(!v || !v.trim()) return; var s = BS.addSection(book, 'custom', zone, v.trim()); U.touch(true); U.openSection(s.id); }); }
  function group(title, zone, addFn){
    var list = book.sections.filter(function(s){ return BS.zoneOf(s) === zone; });
    sc.body.appendChild(h('h3', {class:'sec withadd'}, [h('span', {text:title}), addFn ? ib('plus', T('برخه زیاته کړه','Add a section'), addFn) : null]));
    var pl = h('div', {class:'plist'});
    if(zone === 'front'){
      var cst = book.coverDone ? 'done' : ((book.cover && book.cover.img) ? 'doing' : 'todo');
      pl.appendChild(h('div', {class:'pr', 'data-type':'cover'}, [badge(cst, true), h('button', {class:'mid', onclick:function(){ U.cur.cvS = {side:'front', grp:'lay'}; U.cur.tab = 'cover'; U.redraw(); }}, [h('b', {text:T('مخ پوښ','Front cover')})]),
        ib('check', book.coverDone ? T('نابشپړه','Not complete') : T('بشپړه','Complete'), function(){ U.setDone(book, null, !book.coverDone); U.redraw(); })]));
    }
    list.forEach(function(s, i){ pl.appendChild(rowOf(s, i, list)); });
    sc.body.appendChild(pl);
  }
  group(T('د کتاب سر','Front'), 'front', function(){ addCustom('front'); });
  group(isPoem ? T('شعرونه','Poems')+' · '+U.num(book.sections.filter(function(s){ return s.type === 'poem'; }).length) : T('اصلي متن','Main text'), 'body');
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:10px 0 0'}, [
    btn(isPoem ? T('بل شعر','Add poem') : T('بل '+itemWord(book, itemT),'Add '+itemWord(book, itemT)), 'gold addbtn', function(){ var n = BS.addItem(book, null, itemT); if(n.type === 'poem'){ n.own = false; n.style = {}; } U.touch(true); U.openSection(n.id); }, 'plus')]));
  group(T('د کتاب پای','Back'), 'back', function(){ addCustom('back'); });
};

/* ================= table of contents: every line can be reworded or hidden; page numbers stay automatic ================= */
U.tocScreen = function(secId){
  var book = U.cur.book, sec = secById(book, secId); if(!sec){ U.back(); return; }
  U.leave = null;
  var ts = book.tocStyle || (book.tocStyle = {}), ed = book.tocEdit || (book.tocEdit = {});
  var sc = U.screen({title:T('لړلیک','Contents'), actions:[ib('palette', T('بڼه','Style'), function(){ U.styleSheet(book, sec, function(){ U.redraw(); }); })]});
  var host = h('div', {class:'secpv'}), tm = 0, list = h('div', {class:'plist toclist'}), count = h('span');
  function changed(){ U.touch(true); clearTimeout(tm); tm = setTimeout(show, 350); }
  function show(){
    if(!host.parentNode) return;
    U.paginateCur().then(function(r){
      if(!host.parentNode) return; host.innerHTML = '';
      var pages = r.pages.filter(function(p){ return p._sec && p._sec.type === 'toc'; }), W = Math.min(host.clientWidth || 300, 360);
      pages.slice(0, 4).forEach(function(p){ host.appendChild(U.scaled(book, p.cloneNode(true), pages.length > 1 ? Math.floor(W / 2) - 6 : W)); });
      var pg = {}; r.toc.forEach(function(x){ pg[x.id] = x.page; });
      Array.prototype.forEach.call(list.querySelectorAll('.tpg'), function(e){ var n = pg[e.getAttribute('data-id')]; e.textContent = n != null ? BS.num(book, n) : ''; });
    }, function(){});
  }
  function clean(id){ var e = ed[id]; if(e && !e.hide && !String(e.t || '').trim()) delete ed[id]; }
  function drawList(){
    list.innerHTML = '';
    var all = BS.tocEntries(book), shown = 0;
    all.forEach(function(x){
      if(!x.hide) shown++;
      var mid = h('button', {class:'mid', onclick:function(){
        U.prompt(T('د لړلیک کرښه','Contents line'), x.custom ? x.title : '', {ph:x.auto, hint:T('تش = د برخې خپل نوم','Empty = the section’s own name')}).then(function(v){
          if(v == null) return; var e = ed[x.id] || (ed[x.id] = {}); e.t = v.trim(); clean(x.id); changed(); drawList(); });
      }}, [h('b', {text:x.title}), x.custom ? h('small', {text:T('اصلي: ','Was: ')+x.auto}) : null]);
      list.appendChild(h('div', {class:'pr tocrow lv-'+x.type+(x.hide ? ' off' : ''), 'data-id':x.id}, [
        U.toggle(!x.hide, function(v){ var e = ed[x.id] || (ed[x.id] = {}); e.hide = !v; if(v) delete e.hide; clean(x.id); changed(); drawList(); }),
        mid, h('span', {class:'tpg', 'data-id':x.id}),
        x.custom ? ib('undo', T('اصلي نوم','Original name'), function(){ if(ed[x.id]){ delete ed[x.id].t; clean(x.id); } changed(); drawList(); }) : ib('pen', T('سمول','Edit'), function(){ mid.click(); })]));
    });
    count.textContent = U.num(shown)+' / '+U.num(all.length);
    if(!all.length) list.appendChild(h('p', {class:'hint', style:'margin:12px', text:T('لا برخه نشته','No sections yet')}));
  }
  var hasPoems = book.sections.some(function(s){ return s.type === 'poem'; });
  sc.body.appendChild(U.field(T('سرلیک','Heading'), sec.title, function(v){ sec.title = v.trim(); changed(); }, {ph:L(BS.SECTIONS.toc.name)}));
  sc.body.appendChild(h('div', {class:'card'}, [
    U.ctl(T('ټکي','Leaders'), U.chips([['', T('ټکي','Dots')], ['dash', T('لنډې کرښې','Dashes')], ['line', T('کرښه','Line')], ['none', T('هېڅ','None')]], ts.leader || '', function(v){ ts.leader = v; changed(); })),
    U.ctl(T('د مخ شمېرې','Page numbers'), U.toggle(ts.nums !== false, function(v){ ts.nums = v; changed(); })),
    U.ctl(T('پرله‌پسې شمېره','Numbered lines'), U.toggle(!!ts.count, function(v){ ts.count = v; changed(); })),
    U.ctl(T('اندازه','Size'), U.stepper(ts.fs || 0, -3, 6, 1, function(v){ return (v > 0 ? '+' : '')+U.num(v); }, function(v){ ts.fs = v; changed(); })),
    U.ctl(T('د کرښو واټن','Line gap'), U.stepper(ts.sp == null ? 0.2 : ts.sp, 0, 1.2, 0.1, function(v){ return U.num(Math.round(v * 10) / 10); }, function(v){ ts.sp = Math.round(v * 10) / 10; changed(); })),
    hasPoems ? U.ctl(T('شعرونه','Poems'), U.toggle(book.tocPoems !== false, function(v){ book.tocPoems = v; changed(); drawList(); })) : null]));
  sc.body.appendChild(h('h3', {class:'sec withadd'}, [h('span', {}, [document.createTextNode(T('کرښې','Lines')+' · '), count]),
    btn(T('اتومات','Automatic'), 'ghost sm tocreset', function(){
      if(!Object.keys(ed).length){ U.toast(T('لړلیک اتومات دی','The contents is automatic')); return; }
      U.confirm(T('بېرته اتومات؟','Back to automatic?'), T('ستاسو سم کړي نومونه او پټې کرښې لرې کېږي.','Your reworded and hidden lines are cleared.'), T('هو','Yes')).then(function(ok){ if(!ok) return; book.tocEdit = {}; ed = book.tocEdit; changed(); drawList(); });
    }, 'undo')]));
  sc.body.appendChild(list);
  sc.body.appendChild(h('h3', {class:'sec', text:T('کتنه','Preview')})); sc.body.appendChild(host);
  sc.body.appendChild(U.doneBar(book, sec));
  drawList(); show();
};

/* ================= bulk paste: one long text → the right sections, with a preview before anything is written ================= */
U.pasteMany = function(book){ U.bulkPaste(book); };
U.bulkPaste = function(book){
  book = book || U.cur.book;
  if(!U.cur.bulk) U.cur.bulk = {text:'', first:false};
  U.go(function(){ bulkScreen(book); });
};
function bulkScreen(book){
  var S = U.cur.bulk || (U.cur.bulk = {text:'', first:false}), isPoem = bodyItemType(book) === 'poem', word = itemWord(book, bodyItemType(book)), tm = 0;
  U.leave = function(){ clearTimeout(tm); };
  var sc = U.screen({title:T('یوځای پېسټ','Bulk paste'), actions:[ib('help', T('لارښود','Help'), function(){ help(T('نښې','Markers'), [
    T('*** = بل '+word,'*** = next '+word), T('# = د '+word+' سرلیک','# = title of the '+word), T('### سریزه = لاندې متن «سریزه» ته ځي','### Preface = the text below goes to “Preface”'),
    T('### '+(isPoem ? 'شعرونه' : 'متن')+' = بېرته '+(isPoem ? 'شعرونو' : 'اصلي متن')+' ته','### '+(isPoem ? 'Poems' : 'Text')+' = back to the '+(isPoem ? 'poems' : 'main text')),
    T('له پلي کولو مخکې ویش وګورئ. پخوانی متن بې پوښتنې نه بدلېږي.','Check the split before applying. Existing text is never replaced without asking.')]); })]});
  var ta = h('textarea', {class:'t poemta bulkta', dir:book.dir, spellcheck:'false', placeholder:isPoem ? T('### سریزه\nد سریزې متن…\n\n### شعرونه\n# د لومړي شعر سرلیک\nلومړۍ مصرع\nدویمه مصرع\n***\n# د دویم شعر سرلیک\n…','### Preface\nPreface text…\n\n### Poems\n# Title of the first poem\nFirst line\nSecond line\n***\n# Title of the second poem\n…') : T('### سریزه\nد سریزې متن…\n\n### متن\n# د لومړي څپرکي سرلیک\nمتن…\n***\n# د دویم څپرکي سرلیک\n…','### Preface\nPreface text…\n\n### Text\n# Title of the first chapter\nText…\n***\n# Title of the second chapter\n…')});
  ta.value = S.text;
  var list = h('div', {class:'plist bulklist'}), head = h('span'), apply = btn(T('پلي کړه','Apply'), 'gold applybtn', doApply, 'check');
  function ins(tok, own){
    var v = ta.value, a = ta.selectionStart == null ? v.length : ta.selectionStart, before = v.slice(0, a), after = v.slice(ta.selectionEnd == null ? a : ta.selectionEnd);
    var pre = (before && !/\n$/.test(before)) ? '\n' : '', post = own ? '\n' : '';
    ta.value = before + pre + tok + post + after; var at = (before + pre + tok + post).length;
    try{ ta.focus(); ta.setSelectionRange(at, at); }catch(e){}
    changed();
  }
  function secMenu(){
    var items = [{icon:'list', label:isPoem ? T('شعرونه','Poems') : T('متن','Text'), fn:function(){ ins('### '+(isPoem ? T('شعرونه','Poems') : T('متن','Text')), true); }}];
    book.sections.forEach(function(s){ if(BS.isItem(s) || BS.NO_TEXT[s.type]) return; var nm = s.type === 'backcover' ? T('شا پوښ','Back cover') : U.secName(book, s); items.push({icon:'chev', label:nm, fn:function(){ ins('### '+nm, true); }}); });
    items.push({icon:'plus', label:T('نوې برخه…','New section…'), fn:function(){ U.prompt(T('د نوې برخې نوم','Name of the new section'), '').then(function(v){ if(v && v.trim()) ins('### '+v.trim(), true); }); }});
    U.menu(T('برخه','Section'), items);
  }
  var TAG = {'new':[T('نوی','New'), 'new'], fill:[T('ډکېږي','Fills'), 'fill'], has:[T('متن لري','Has text'), 'has'], skip:[T('نه منل کېږي','Not accepted'), 'skip']};
  function plan(){ return BS.parseBulk(ta.value, book, {firstTitle:S.first}); }
  function draw(){
    var pl = plan(), items = 0, secs = 0; list.innerHTML = '';
    pl.forEach(function(p){
      if(p.kind === 'item') items++; else if(p.state !== 'skip') secs++;
      var first = p.text.split('\n').filter(function(x){ return x.trim(); })[0] || '';
      list.appendChild(h('div', {class:'pr bkr bk-'+p.kind+' bs-'+p.state}, [h('span', {class:'bktag t-'+TAG[p.state][1], text:TAG[p.state][0]}),
        h('div', {class:'mid'}, [h('b', {text:p.kind === 'item' ? (p.title || first) : p.name}), h('small', {text:(p.kind === 'item' ? p.name : first)+' · '+U.num(p.lines)+' '+T('کرښې','lines')})])]));
    });
    head.textContent = T('ویش','Split')+' · '+U.num(items)+' '+word+(secs ? ' · '+U.num(secs)+' '+T('برخې','sections') : '');
    if(!pl.length) list.appendChild(h('p', {class:'hint', style:'margin:12px', text:T('متن دلته پېسټ کړئ','Paste your text above')}));
    apply.disabled = !pl.some(function(p){ return p.state !== 'skip'; });
  }
  function changed(){ S.text = ta.value; clearTimeout(tm); tm = setTimeout(draw, 250); }
  ta.addEventListener('input', changed);
  function run(pl, mode){
    var r = BS.applyBulk(book, pl, mode);
    U.cur.bulk = null; U.touch(true);
    U.toast(U.num(r.items)+' '+word+(r.secs ? ' · '+U.num(r.secs)+' '+T('برخې','sections') : '')+' — '+T('زیات شول','added'));
    U.back();
  }
  function doApply(){
    clearTimeout(tm); var pl = plan(), has = pl.filter(function(p){ return p.state === 'has'; });
    if(!pl.some(function(p){ return p.state !== 'skip'; })){ U.toast(T('متن ونه موندل شو','No text found')); return; }
    if(!has.length){ run(pl); return; }
    U.modal(T('دا برخې متن لري','These sections already have text'), [h('ul', {class:'helplist'}, has.map(function(p){ return h('li', {text:p.name}); })),
      h('p', {class:'hint', text:T('«بدل کړه» زوړ متن په «پخوانۍ نسخې» کې ساتي.','“Replace” keeps the old text under “Earlier versions”.')})],
      [[T('لغوه','Cancel'), 'ghost'], [T('ورزیات کړه','Add below'), 'gold', function(){ run(pl, 'append'); }], [T('بدل کړه','Replace'), 'danger', function(){ run(pl, 'replace'); }]]);
  }
  sc.body.classList.add('withbar');
  sc.body.appendChild(h('div', {class:'tokrow'}, [
    h('button', {class:'chip tok', text:'*** '+T('بل '+word,'next '+word), onclick:function(){ ins('***', true); }}),
    h('button', {class:'chip tok', text:'# '+T('سرلیک','title'), onclick:function(){ ins('# ', false); }}),
    h('button', {class:'chip tok', text:'### '+T('برخه','section'), onclick:secMenu}),
    h('button', {class:'chip tok', text:'TXT', title:T('له فایل څخه','From a file'), onclick:function(){ BS.native.pickText().then(function(t){ if(t != null){ ta.value = t; changed(); } }); }})]));
  sc.body.appendChild(ta);
  sc.body.appendChild(h('div', {class:'card', style:'margin-top:8px'}, [U.ctl(T('لومړۍ کرښه سرلیک دی','First line is the title'), U.toggle(S.first, function(v){ S.first = v; draw(); }))]));
  sc.body.appendChild(h('h3', {class:'sec'}, [head])); sc.body.appendChild(list);
  var bar = h('div', {class:'actbar'}); bar.appendChild(apply); sc.rel.appendChild(bar);
  draw();
}

/* ================= cover: the front and the back, each designed on its own ================= */
function mountHTML(host, html, book, w){ BS.mountCover(host, {}, book.page, book.dir, w); host.querySelector('.page').innerHTML = html; }
function frontInfo(book, c, small){ var x = BS.coverLite(book); BS.assign(x, c); x.title = book.title; x.subtitle = book.subtitle; x.author = book.author; x.headFont = book.headFont; x.bodyFont = book.bodyFont; x.img = small ? (c.thumb || c.img || '') : (c.img || c.thumb || ''); return x; }
function backInfo(book, placeholder){
  var s = secOf(book, 'backcover'), html = s ? BS.cleanHTML(BS.getContent(book, s)) : '';
  if(!BS.textOf(html).trim()) html = placeholder ? '<p style="opacity:.55">'+BS.esc(book.lang === 'en' ? 'The back-cover text appears here: a few inviting lines about the book and its author.' : 'دلته د شا پوښ متن راځي: د کتاب او لیکوال په اړه څو لنډې او زړه‌راښکونکې کرښې.')+'</p>' : '';
  return {title:book.title, author:book.author, headFont:book.headFont, bodyFont:book.bodyFont, backHTML:html};
}
U.coverTab = function(sc, book){
  var S = U.cur.cvS || (U.cur.cvS = {side:'front', grp:'lay'}), back = S.side === 'back', c = book.cover;
  var bcv = book.backCover || BS.backFromFront(c);                   // what the back shows now
  function bc(){ return BS.ensureBack(book); }                        // the back's own settings (made on the first change)
  var stage = h('div', {class:'sticky cvstage'}), host = h('div', {class:'cvhost'});
  var W = Math.min(150, window.innerWidth - 120);
  function refresh(){
    if(back){ var b = book.backCover || BS.backFromFront(book.cover); var bi = BS.assign({}, b); bi.img = b.img || b.thumb || ''; mountHTML(host, BS.backHTML(bi, backInfo(book, true)), book, W); }
    else BS.mountCover(host, frontInfo(book, c), book.page, book.dir, W);
  }
  function tgt(){ if(back) return bc(); BS.ensureBack(book); return c; }   // a change to the front never moves the back
  function ch(fn){ return function(v){ fn(tgt(), v); U.touch(); refresh(); }; }
  function chR(fn){ return function(v){ fn(tgt(), v); U.touch(); U.redraw(); }; }
  var o = back ? bcv : c;
  stage.appendChild(host);
  stage.appendChild(U.chips([['front', T('مخ پوښ','Front')], ['back', T('شا پوښ','Back')]], S.side, function(v){ S.side = v; S.grp = 'lay'; U.redraw(); }));
  sc.body.appendChild(stage); refresh();
  var groups = [['lay', T('بڼه','Layout')], ['text', T('متن','Text')], ['color', T('رنګ','Colours')], ['img', T('انځور','Picture')], ['deco', T('زینت','Decoration')]];
  var tabs = h('div', {class:'cvtabs'});
  groups.forEach(function(g){ tabs.appendChild(h('button', {class:'chip'+(g[0] === S.grp ? ' on' : ''), 'data-g':g[0], text:g[1], onclick:function(){ S.grp = g[0]; U.cur.cvScroll = 0; U.redraw(); }})); });
  sc.body.appendChild(tabs);
  var box = h('div', {class:'cvbox'}); sc.body.appendChild(box);
  function card(kids){ var k = h('div', {class:'card'}, kids); box.appendChild(k); return k; }
  function dot(label, key, def, redraw){ return U.ctl(label, U.colorDot(label, function(){ return (back ? (book.backCover || bcv) : c)[key] || def || '#000000'; }, function(v){ tgt()[key] = v; U.touch(); if(redraw) U.redraw(); else refresh(); })); }
  function pals(list, each){ var w = h('div', {class:'palrow'}); list.forEach(function(p){ w.appendChild(each(p)); }); return w; }
  function setPal(t, p){ t.c1 = p[0]; t.c2 = p[1]; t.fg = p[2]; t.accent = p[3]; t.bg = p[0] === p[1] ? 'color' : 'gradient'; delete t.tc; delete t.ac2; }
  function setImg(data){
    if(!data){ U.toast(T('انځور ونه لوستل شو','Could not read the picture')); return; }
    U.shrink(data, 360, 0.72).then(function(th){ var t = tgt(); t.img = data; t.thumb = th || ''; U.touch(true); U.redraw(); });
  }
  function imgCard(hint){
    var kids = [h('div', {class:'btnrow'}, [
      btn(T('ګالري','Gallery'), '', function(){ U.pickImage(1500, 0.85).then(function(d){ if(d) setImg(d); }); }, 'image'),
      btn(T('آنلاین','Online'), 'ghost', function(){ U.onlinePhotos(setImg); }, 'cloud'),
      (o.img || o.thumb) ? btn(T('لرې کړه','Remove'), 'ghost', function(){ var t = tgt(); t.img = ''; t.thumb = ''; U.touch(true); U.redraw(); }, 'trash') : null])];
    if(o.img || o.thumb){
      var round = back && (o.layout === 'photo');
      if(!round) kids.push(U.ctl(T('ډول','Fit'), U.chips([['', T('ډک','Fill')], ['contain', T('بشپړ','Whole')]], o.fit || '', ch(function(t, v){ t.fit = v; }))));
      kids.push(U.ctl(T('افقي ځای','Left–right'), U.stepper(o.ix == null ? 50 : o.ix, 0, 100, 5, pct, ch(function(t, v){ t.ix = v; }))));
      kids.push(U.ctl(T('عمودي ځای','Up–down'), U.stepper(o.iy == null ? 50 : o.iy, 0, 100, 5, pct, ch(function(t, v){ t.iy = v; }))));
      if(!round){
        kids.push(U.ctl(T('زوم','Zoom'), U.stepper(o.iz || 100, 100, 300, 10, pct, ch(function(t, v){ t.iz = v; }))));
        kids.push(U.ctl(T('روښانتیا','Opacity'), U.stepper(o.iop == null ? 100 : o.iop, 10, 100, 5, pct, ch(function(t, v){ t.iop = v; }))));
        kids.push(U.ctl(T('پرده','Overlay'), U.select([['', T('ټول','Whole')], ['bottom', T('لاندې','Bottom')], ['top', T('پاس','Top')]], (o.ovt === 'photo' ? '' : o.ovt) || '', ch(function(t, v){ t.ovt = v; if(!v && !t.ovc) t.ovc = '#000000'; }))));
        kids.push(U.ctl(T('د پردې قوت','Overlay strength'), U.stepper(o.dim == null ? 45 : o.dim, 0, 90, 5, pct, ch(function(t, v){ t.dim = v; }))));
        kids.push(dot(T('د پردې رنګ','Overlay colour'), 'ovc', '#000000'));
      }
    } else if(hint) kids.push(h('p', {class:'hint', style:'margin:8px 0 0', text:hint}));
    return card(kids);
  }
  function tiles(list, cur, html, pick){
    var w = h('div', {class:'tiles cvl'});
    list.forEach(function(l){
      var cv = h('div', {class:'cv'}); try{ html(cv, l); }catch(e){}
      w.appendChild(h('button', {class:'tile t3'+(l.id === cur ? ' on' : ''), 'data-lay':l.id, onclick:function(){ pick(l.id); }}, [cv, h('b', {text:L(l.name)})]));
    });
    box.appendChild(w);
  }
  var ornOpts = BS.ORNS.filter(function(x){ return x.id !== 'none'; }).map(function(x){ return [x.id, L(x.name)]; });
  var patOpts = BS.PATTERNS.map(function(p){ return [p.id, L(p.name)]; }), frOpts = BS.COVER_FRAMES.map(function(f){ return [f.id, L(f.name)]; });
  function bgSel(){ return U.ctl(T('شالید','Background'), U.chips([['color', T('یو رنګ','One colour')], ['gradient', T('دوه رنګه','Two colours')]], o.bg || 'color', ch(function(t, v){ t.bg = v; }))); }

  if(!back){
    if(S.grp === 'lay'){
      tiles(BS.COVER_LAYOUTS, c.layout || 'classic', function(cv, l){ var x = frontInfo(book, c, true); x.layout = l.id; BS.mountCover(cv, x, book.page, book.dir, 78); }, chR(function(t, v){ t.layout = v; }));
    } else if(S.grp === 'text'){
      var free = BS.coverLayout(c.layout || 'classic').free;
      card([
        U.field(T('نوم','Title'), book.title, function(v){ book.title = v; U.touch(); refresh(); }),
        U.field(T('لاندې‌سرلیک','Subtitle'), book.subtitle, function(v){ book.subtitle = v; U.touch(); refresh(); }),
        U.field(T('لیکوال','Author'), book.author, function(v){ book.author = v; U.touch(); refresh(); }),
        U.field(T('لاندینۍ کرښه','Bottom line'), c.publisher, ch(function(t, v){ t.publisher = v; }), {ph:T('خپرندوی / کال','Publisher / year')})]);
      card([
        U.ctl(T('د نوم فونټ','Title font'), U.select(U.fontOpts(['', T('د کتاب','Book font')]), c.titleFont || '', ch(function(t, v){ t.titleFont = v; }))),
        U.ctl(T('د نوم اندازه','Title size'), U.stepper(c.titleSize || 100, 50, 200, 5, pct, ch(function(t, v){ t.titleSize = v; }))),
        U.ctl(T('د لاندې‌سرلیک اندازه','Subtitle size'), U.stepper(c.subSize || 100, 50, 200, 5, pct, ch(function(t, v){ t.subSize = v; }))),
        U.ctl(T('د لیکوال اندازه','Author size'), U.stepper(c.authorSize || 100, 50, 200, 5, pct, ch(function(t, v){ t.authorSize = v; }))),
        free ? U.ctl(T('د نوم ځای','Title place'), U.chips([['', T('پاس','Top')], ['mid', T('منځ','Middle')], ['bot', T('لاندې','Bottom')]], c.tpos || '', ch(function(t, v){ t.tpos = v; }))) : null,
        U.ctl(T('برابرول','Alignment'), U.chips([['', T('اتومات','Auto')], ['start', T('پیل','Start')], ['center', T('منځ','Centre')], ['end', T('پای','End')]], c.talign || '', ch(function(t, v){ t.talign = v; }))),
        U.ctl(T('د لیکوال ځای','Author place'), U.chips([['bot', T('لاندې','Bottom')], ['under', T('تر نوم لاندې','Under title')], ['top', T('پاس','Top')]], c.apos || 'bot', ch(function(t, v){ t.apos = v; }))),
        U.ctl(T('سیوری','Shadow'), U.toggle(!!c.tshadow, ch(function(t, v){ t.tshadow = v; })))]);
    } else if(S.grp === 'color'){
      card([pals(BS.PALETTES, function(p){ return h('button', {class:'pal', onclick:function(){ setPal(tgt(), p); U.touch(); U.redraw(); }}, p.map(function(x){ return h('i', {style:'background:'+x}); })); }),
        bgSel(), dot(T('لومړی رنګ','First colour'), 'c1'), dot(T('دویم رنګ','Second colour'), 'c2'), dot(T('لیک','Text'), 'fg'), dot(T('ځلا','Accent'), 'accent'),
        dot(T('د نوم رنګ','Title colour'), 'tc', c.fg, true), dot(T('د لیکوال رنګ','Author colour'), 'ac2', c.fg, true),
        (c.tc || c.ac2) ? btn(T('د متن رنګ: اتومات','Text colour: auto'), 'ghost sm', function(){ var t = tgt(); delete t.tc; delete t.ac2; U.touch(); U.redraw(); }, 'undo') : null]);
    } else if(S.grp === 'img'){
      imgCard(T('«بشپړ انځور»، «کړکۍ انځور» او «ګرد انځور» بڼې له انځور سره ښې ښکاري.','The “Full photo”, “Picture window” and “Round picture” layouts suit a picture best.'));
    } else {
      card([
        U.ctl(T('چوکاټ','Frame'), U.select(frOpts, c.cframe || 'none', ch(function(t, v){ t.cframe = v; }))),
        U.ctl(T('ګلکاري','Ornament'), U.select(ornOpts, c.ornId || 'diamonds', ch(function(t, v){ t.ornId = v; }))),
        U.ctl(T('تر نوم لاندې','Under the title'), U.toggle(c.orn !== false, ch(function(t, v){ t.orn = v; }))),
        U.ctl(T('له نوم پاس','Above the title'), U.toggle(!!c.ornTop, ch(function(t, v){ t.ornTop = v; }))),
        U.ctl(T('نقش','Pattern'), U.select(patOpts, c.pattern || 'none', ch(function(t, v){ t.pattern = v; }))),
        U.ctl(T('د نقش قوت','Pattern strength'), U.stepper(c.patOp == null ? 22 : c.patOp, 5, 70, 5, pct, ch(function(t, v){ t.patOp = v; })))]);
    }
  } else {
    var bsec = secOf(book, 'backcover');
    if(S.grp === 'lay'){
      tiles(BS.BACK_LAYOUTS, o.layout || 'panel', function(cv, l){ var x = BS.assign({}, book.backCover || BS.backFromFront(book.cover)); x.layout = l.id; x.img = x.thumb || x.img || ''; mountHTML(cv, BS.backHTML(x, backInfo(book, true)), book, 78); }, chR(function(t, v){ t.layout = v; }));
    } else if(S.grp === 'text'){
      card([
        btn(bsec && bsec.words ? T('متن سم کړه','Edit the text') : T('متن ولیکه','Write the text'), 'block gold', function(){ if(!bsec) bsec = BS.addSection(book, 'backcover'); bsec.on = true; U.touch(true); U.go(function(){ U.editor(bsec.id); }); }, 'pen'),
        U.ctl(T('شا پوښ چاپ شي','Print the back cover'), U.toggle(!!(bsec && bsec.on), function(v){ if(!bsec) bsec = BS.addSection(book, 'backcover'); bsec.on = v; U.touch(true); }))]);
      card([
        U.ctl(T('د متن اندازه','Text size'), U.stepper(o.txtSize || 100, 60, 180, 5, pct, ch(function(t, v){ t.txtSize = v; }))),
        U.ctl(T('برابرول','Alignment'), U.chips([['', T('دواړه خواوې','Justified')], ['start', T('پیل','Start')], ['center', T('منځ','Centre')]], o.txtAlign || '', ch(function(t, v){ t.txtAlign = v; }))),
        U.ctl(T('د کتاب نوم','Book title'), U.toggle(o.showTitle !== false, ch(function(t, v){ t.showTitle = v; }))),
        U.ctl(T('لیکوال','Author'), U.toggle(o.showAuthor !== false, ch(function(t, v){ t.showAuthor = v; }))),
        U.field(T('لاندینۍ کرښه','Bottom line'), o.line || '', ch(function(t, v){ t.line = v; }), {ph:T('خپرندوی / بیه / ISBN','Publisher / price / ISBN')})]);
    } else if(S.grp === 'color'){
      var sug = BS.backSuggest(c);
      card([h('small', {class:'paltitle', text:T('وړاندیز — له مخ پوښ سره سم','Suggested — to go with the front')}),
        pals(sug, function(p){ return h('button', {class:'pal sug', 'data-sug':p.id, title:L(p.name), onclick:function(){ var t = bc(); t.c1 = p.c1; t.c2 = p.c2; t.bg = p.bg; t.fg = p.fg; t.accent = p.accent; U.touch(); U.redraw(); }}, [p.c1, p.c2, p.fg, p.accent].map(function(x){ return h('i', {style:'background:'+x}); })); }),
        h('small', {class:'paltitle', text:T('نور رنګونه','More colours')}),
        pals(BS.PALETTES, function(p){ return h('button', {class:'pal', onclick:function(){ setPal(bc(), p); U.touch(); U.redraw(); }}, p.map(function(x){ return h('i', {style:'background:'+x}); })); }),
        bgSel(), dot(T('لومړی رنګ','First colour'), 'c1'), dot(T('دویم رنګ','Second colour'), 'c2'), dot(T('لیک','Text'), 'fg'), dot(T('ځلا','Accent'), 'accent')]);
      if(o.layout !== 'plain' && o.layout !== 'quote') card([
        U.ctl(T('د متن تخته','Text panel'), U.toggle(o.box !== false, chR(function(t, v){ t.box = v; }))),
        o.box !== false ? dot(T('د تختې رنګ','Panel colour'), 'boxC', '#ffffff') : null,
        o.box !== false ? U.ctl(T('د تختې روښانتیا','Panel opacity'), U.stepper(o.boxOp == null ? 93 : o.boxOp, 0, 100, 5, pct, ch(function(t, v){ t.boxOp = v; }))) : null,
        o.box !== false ? dot(T('د متن رنګ','Text colour'), 'txtC', '#20242b') : null]);
    } else if(S.grp === 'img'){
      imgCard(T('د شا پوښ انځور له مخ پوښ څخه جلا دی.','The back has its own picture, separate from the front.'));
    } else {
      card([
        U.ctl(T('چوکاټ','Frame'), U.select(frOpts, o.cframe || 'none', ch(function(t, v){ t.cframe = v; }))),
        U.ctl(T('ګلکاري','Ornament'), U.select(ornOpts, o.ornId || 'diamonds', ch(function(t, v){ t.ornId = v; }))),
        U.ctl(T('له متن پاس','Above the text'), U.toggle(!!o.ornTop || o.layout === 'quote', ch(function(t, v){ t.ornTop = v; }))),
        U.ctl(T('نقش','Pattern'), U.select(patOpts, o.pattern || 'none', ch(function(t, v){ t.pattern = v; }))),
        U.ctl(T('د نقش قوت','Pattern strength'), U.stepper(o.patOp == null ? 22 : o.patOp, 5, 70, 5, pct, ch(function(t, v){ t.patOp = v; })))]);
    }
  }
  sc.body.appendChild(U.doneBar(book, null));
};
})();
