/* TF Book Studio 1.2 — easier editing, one-tap PDF, live design in the preview, whole-book choices up front,
   the author/poet introduction at the front, a frame per poem, and far fewer words on every screen. */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L, U = BS.ui, h = U.h, icon = U.icon, ib = U.ib, btn = U.btn;
function secById(book, id){ for(var i=0;i<book.sections.length;i++) if(book.sections[i].id === id) return book.sections[i]; return null; }
function poemsOf(book){ return book.sections.filter(function(s){ return s.type === 'poem'; }); }
function itemWord(book, type){ var w = BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps']; return type === 'poem' ? w.poem : (w[book.unit] || w.chapter); }
function bodyItemType(book){ var t = null; book.sections.forEach(function(s){ if(BS.isItem(s)) t = t || s.type; }); return t || (BS.genreOf(book.kind || book.genre).poem ? 'poem' : 'chapter'); }

/* ---------- the author / poet introduction belongs at the front ---------- */
BS.aboutSec = function(book){ for(var i=0;i<book.sections.length;i++) if(book.sections[i].type === 'about') return book.sections[i]; return null; };
/* move it into the front matter: after the title / book-information / dedication pages, before the contents and the text */
BS.authorFirst = function(book){
  var a = BS.aboutSec(book), k, at = -1; if(!a) return false;
  book.sections.splice(book.sections.indexOf(a), 1); a.zone = 'front';
  for(k=0;k<book.sections.length;k++){ var s = book.sections[k]; if(BS.zoneOf(s) === 'front' && /^(halftitle|titlepage|copyright|dedication|ack|epigraph)$/.test(s.type)) at = k; }
  book.sections.splice(at + 1, 0, a); return true;
};
BS.aboutAtBack = function(book){ var a = BS.aboutSec(book); return !!(a && a.on && BS.zoneOf(a) === 'back' && !book.af); };
var create0 = BS.createBook;
BS.createBook = function(o){
  var b = create0(o), a = BS.aboutSec(b), g = BS.genreOf(b.kind || b.genre);
  BS.authorFirst(b); b.af = 1;
  if(a && g.poem){ if(b.lang === 'ps') a.title = 'د شاعر پېژندنه'; else if(b.lang === 'en') a.title = 'About the Poet'; }
  return b;
};

/* ---------- small shared pieces ---------- */
function designStrip(cur, on, ctx){
  if(U.designStrip && ctx) return U.designStrip(cur, on, ctx);
  var box = h('div', {class:'hscroll dzs'});
  BS.POEM_DESIGNS.forEach(function(x){
    box.appendChild(h('button', {class:'tile'+(x.id === cur ? ' on' : ''), 'data-dz':x.id, title:L(x.name), onclick:function(){ mark(x.id); on(x.id); }}, [h('span', {class:'dzi dz-'+x.id+' dm-'+x.mode}, [h('i'), h('i'), h('i'), h('i')]), h('b', {text:L(x.name)})]));
  });
  function mark(id){ Array.prototype.forEach.call(box.children, function(c){ c.classList.toggle('on', c.getAttribute('data-dz') === id); }); }
  box.mark = mark;
  setTimeout(function(){ var o = box.querySelector('.on'); if(o && box.scrollWidth > box.clientWidth) box.scrollLeft = o.offsetLeft - box.clientWidth / 2 + o.offsetWidth / 2; }, 0);
  return box;
}
function designPatch(id){ var d = BS.poemDefaults(id); return {design:d.design, ptitle:d.ptitle, vcenter:d.vcenter, newPage:d.newPage, endOrn:d.endOrn}; }
/* change the look of one poem ('own') or of every poem that has no look of its own ('all') */
BS.setPoemLook = function(book, sec, patch, scope){
  if(scope === 'own'){ BS.setStyle(book, sec, patch, 'own'); return; }
  book.bodyStyle = BS.assign(book.bodyStyle || {}, patch);
  if(sec && sec.own){ Object.keys(patch).forEach(function(k){ if(sec.style) delete sec.style[k]; }); if(!sec.style || !Object.keys(sec.style).length){ sec.style = {}; sec.own = false; } }
};
function pageSelect(book, done){
  var pg = BS.pageOf(book.page);
  return U.select(BS.PAGES.map(function(p){ return [p.id, L(p.name)]; }).concat([[pg.custom ? pg.id : 'CUSTOM', pg.custom ? L(pg.name) : T('خپله اندازه…','Custom size…')]]), book.page, function(v){
    function set(p){ book.page = p.id; book.mt = p.m.t; book.mb = p.m.b; book.mi = p.m.i; book.mo = p.m.o; done(true); }
    if(v === 'CUSTOM' || /^C:/.test(v)) U.customSize(pg).then(function(p){ if(p) set(p); else done(false); }); else set(BS.pageOf(v));
  });
}
/* one sample page in the book's current design */
var SAMPLE = {ps:'ستا د سترګو په تمه ناست یم\nزه د سپرلي په هیله ژوند کوم\nهر سهار دې یاد راته راځي\nهر ماښام دې نوم په ژبه وړم', en:'I wait beside the quiet door\nAnd count the lamps along the street\nThe evening brings your name once more\nThe morning finds me at your feet'};
function samplePage(book){
  var g = BS.genreOf(book.kind || book.genre), ps = book.lang !== 'en', p = document.createElement('div');
  var poem = g.poem || book.sections.some(function(s){ return s.type === 'poem'; });
  p.className = 'page kind-'+(poem ? 'poem' : 'text')+' recto is-first';
  p.innerHTML = '<div class="pframe"></div><div class="phd"></div><div class="pc"><div class="flow"></div></div><div class="pft"><span class="pn">'+BS.num(book, 7)+'</span></div>';
  var flow = p.querySelector('.flow');
  if(poem){
    var sec = {id:'_s', type:'poem', title:ps ? 'د زړه غږ' : 'The Voice', style:{}, own:false}, st = BS.effStyle(book, sec);
    if(BS.poemDesign(st.design).frame) p.classList.add('pp-frame'); if(st.vcenter) p.querySelector('.pc').classList.add('vc');
    BS.poemBlocks(book, sec, BS.assign({_one:true}, st), 1, BS.poemHTML(ps ? SAMPLE.ps : SAMPLE.en)).forEach(function(e){ flow.appendChild(e); });
  } else {
    flow.innerHTML = '<div class="ch-open is-ch"><div class="ch-num">'+BS.num(book, 1)+'</div><div class="ch-kicker">'+BS.esc(BS.unitLabel(book, 'chapter', 1))+'</div><h1 class="ch-title">'+(ps ? 'د سهار رڼا' : 'Morning Light')+'</h1><div class="orn"></div></div>'+
      '<p>'+(ps ? 'کله چې لمر د غره له څوکې راپورته شو، کلی لا په خوب ویده و. یوازې د ویالې غږ اورېدل کېده او د چنار پاڼې ورو ورو خوځېدې.' : 'When the sun rose over the ridge the village was still asleep. Only the stream could be heard, and the plane-tree leaves moved slowly.')+'</p>'+
      '<p>'+(ps ? 'هغه خپل کتاب پرانیست او لومړۍ کرښه یې ولیکله. پوهېده چې اوږده لار ده، خو هره لار له یوه ګام پیلېږي.' : 'She opened her notebook and wrote the first line. The road was long, she knew, but every road begins with one step.')+'</p>';
  }
  return p;
}
function helpModal(title, lines){ U.modal(title, h('ul', {class:'helplist'}, lines.map(function(t){ return h('li', {text:t}); })), [[T('سمه ده','OK'), 'gold']]); }

/* ---------- the "complete" bar: one slim row, no sentences ---------- */
U.doneBar = function(book, sec, o){
  o = o || {};
  var isDone = sec ? !!sec.done : !!book.coverDone, bar = h('div', {class:'donebar slim'+(isDone ? ' on' : '')});
  function next(){
    var nx = BS.nextSection(book, sec);
    if(o.before) o.before();
    if(!nx){ U.toast(T('ټولې برخې بشپړې دي','Every section is complete')); U.back(); return; }
    if(sec){ U.pop(); U.openSection(nx.id); } else U.openSection(nx.id);
  }
  if(isDone){
    bar.appendChild(h('span', {class:'dchip'}, [icon('check'), T('بشپړه','Complete')]));
    bar.appendChild(btn(T('بېرته پرانیزه','Reopen'), 'sm ghost', function(){ if(o.before) o.before(); U.setDone(book, sec, false); U.redraw(); }));
    bar.appendChild(btn(T('بله برخه','Next'), 'sm gold', next, 'chev'));
  } else bar.appendChild(btn(T('بشپړه شوه','Complete'), 'gold grow', function(){ if(o.before) o.before(); U.setDone(book, sec, true); if(o.stay) U.redraw(); else next(); }, 'check'));
  return bar;
};

/* ---------- workspace top bar: help, book settings, more ---------- */
function goals(book){
  var a = book.goalTotal || 0, b = book.goalDaily || 0;
  U.modal(T('د لیکلو موخې','Writing goals'), [
    U.ctl(T('ټول کتاب','Whole book'), U.stepper(a, 0, 500000, 1000, function(v){ return v ? U.num(v) : '—'; }, function(v){ a = v; }), T('کلمې','words')),
    U.ctl(T('هره ورځ','Each day'), U.stepper(b, 0, 10000, 50, function(v){ return v ? U.num(v) : '—'; }, function(v){ b = v; }), T('کلمې','words'))
  ], [[T('خوندي کړه','Save'), 'gold', function(){ book.goalTotal = a; book.goalDaily = b; U.touch(true); U.redraw(); }]]);
}
U.wsActions = function(tab, book){
  if(tab !== 'parts') return [];
  var isPoem = bodyItemType(book) === 'poem';
  return [
    ib('help', T('لارښود','Help'), function(){ helpModal(T('لارښود','Help'), [
      T('برخه پرانیزئ او ولیکئ — پخپله خوندي کېږي.','Open a section and write — it saves by itself.'),
      T('«بشپړه شوه» برخه نښه کوي؛ هر وخت یې بېرته سمولی شئ.','“Complete” marks a section; you can still change it any time.'),
      T('⚙ = د ټول کتاب بنسټیز ټاکنې (ډول، پاڼه، فونټ، چوکاټ، رنګ).','⚙ = the basic choices for the whole book (type, page, font, frame, colours).'),
      T('د هر شعر چوکاټ د شعر په پاڼه کې بدلېږي.','Each poem’s frame is changed on the poem page.'),
      T('په «کتنه» کې پر مخ ټک وکړئ چې هماغه برخه سمه کړئ.','In Preview, tap a page to edit that section.'),
      T('⋮ = نوم بدلول، ځای بدلول، پاکول.','⋮ = rename, move, delete.')]); }),
    ib('gear', T('د کتاب بنسټیز ټاکنې','Book settings'), function(){ U.go(U.bookSetup); }),
    ib('more', T('نور','More'), function(){
      var items = [
        {icon:'pen', label:T('د کتاب معلومات','Book details'), fn:function(){ U.bookDetails(); }},
        {icon:'target', label:T('موخې','Goals'), fn:function(){ goals(book); }},
        {icon:'search', label:T('کتنه (تېروتنې)','Check'), fn:function(){ U.go(U.checksScreen); }}];
      items.push({icon:'upload', label:T('یوځای پېسټ','Bulk paste'), fn:function(){ U.pasteMany(book); }});
      items.push({icon:'plus', label:T('ټوک / برخه','Part divider'), fn:function(){ var s = BS.newSection('part', ''); var at = 0; book.sections.forEach(function(x, i){ if(BS.zoneOf(x) !== 'back') at = i + 1; }); book.sections.splice(at, 0, s); U.touch(true); U.redraw(); }});
      U.menu(book.title || '', items);
    })];
};

/* ---------- the section list ---------- */
function stateIcon(st){ return h('span', {class:'st st-'+st, 'aria-hidden':'true'}, st === 'done' ? icon('check') : null); }
U.sectionsTab = function(sc, book){
  var p = BS.progress(book), itemT = bodyItemType(book), isPoem = itemT === 'poem', nx = BS.nextSection(book, null), allDone = p.total && p.done === p.total;
  var card = h('div', {class:'card progcard slim'}, [
    h('div', {class:'prog'}, [h('div', {class:'grow'}, [h('b', {text:U.num(p.done)+' / '+U.num(p.total)}), h('small', {text:BS.kindName(book)+' · '+U.num(p.words)+' '+T('کلمې','words')})]), h('b', {class:'pct', text:U.num(p.pct)+'%'})]),
    h('div', {class:'bar'}, h('i', {style:'width:'+p.pct+'%'}))]);
  var row = h('div', {class:'btnrow', style:'margin-top:10px'});
  if(nx && nx !== 'cover') row.appendChild(btn(T('دوام','Continue'), allDone ? 'ghost' : 'gold', function(){ U.openSection(nx.id); }, 'pen'));
  row.appendChild(btn(T('PDF جوړ کړه','Make PDF'), (allDone || !nx || nx === 'cover') ? 'gold pdfbtn' : 'ghost pdfbtn', function(){ U.flushBook(); U.exportPdf(); }, 'pdf'));
  card.appendChild(row);
  sc.body.appendChild(card);

  if(BS.aboutAtBack(book)){
    var a = BS.aboutSec(book);
    sc.body.appendChild(h('div', {class:'offer'}, [h('span', {class:'grow', text:T('«'+U.secName(book, a)+'» د کتاب سر ته؟','Move “'+U.secName(book, a)+'” to the front?')}),
      btn(T('سر ته یې یوسه','Move to front'), 'sm gold', function(){ BS.authorFirst(book); book.af = 1; U.touch(true); U.toast(T('د کتاب سر ته ولاړ','Moved to the front')); U.redraw(); }),
      ib('close', T('نه','No'), function(){ book.af = 1; U.touch(true); U.redraw(); })]));
  }

  function rowOf(s, idx, zoneList){
    var st = BS.secState(s);
    var mid = h('button', {class:'mid', onclick:function(){ if(!s.on){ s.on = true; U.touch(true); } U.openSection(s.id); }}, [
      h('b', {text:U.secName(book, s)}), s.words ? h('small', {text:U.num(s.words)+' '+T('کلمې','words')}) : null]);
    var r = h('div', {class:'pr'+(s.on ? '' : ' off')+(s.type === 'part' ? ' part' : '')}, [stateIcon(st), mid]);
    if(!BS.isItem(s) && s.type !== 'part') r.appendChild(U.toggle(s.on, function(v){ s.on = v; U.touch(true); U.redraw(); }));
    r.appendChild(ib('more', T('نور','More'), function(){ secMenu(s, idx, zoneList); }));
    return r;
  }
  function secMenu(s, idx, zoneList){
    var def = BS.SECTIONS[s.type], items = [];
    items.push({icon:'check', label:s.done ? T('نابشپړه','Not complete') : T('بشپړه','Complete'), fn:function(){ U.setDone(book, s, !s.done); U.redraw(); }});
    items.push({icon:'palette', label:T('بڼه','Style'), fn:function(){ U.styleSheet(book, s, function(){ U.redraw(); }); }});
    items.push({icon:'type', label:T('نوم بدل کړه','Rename'), fn:function(){ U.prompt(T('د برخې نوم','Section name'), s.title || '').then(function(v){ if(v == null) return; s.title = v.trim(); U.touch(true); U.redraw(); }); }});
    if(idx > 0) items.push({icon:'up', label:T('پورته','Move up'), fn:function(){ BS.moveSection(book, s, -1); U.touch(true); U.redraw(); }});
    if(idx < zoneList.length - 1) items.push({icon:'down', label:T('ښکته','Move down'), fn:function(){ BS.moveSection(book, s, 1); U.touch(true); U.redraw(); }});
    if(BS.isItem(s)) items.push({icon:'plus', label:T('له دې وروسته نوی '+itemWord(book, s.type),'New '+itemWord(book, s.type)+' after this'), fn:function(){ var n = BS.addItem(book, s); if(n.type === 'poem'){ n.own = false; n.style = {}; } U.touch(true); U.openSection(n.id); }});
    if(BS.zoneOf(s) !== 'body' && s.type !== 'backcover'){
      var z = BS.zoneOf(s) === 'front' ? 'back' : 'front';
      items.push({icon:'list', label:z === 'back' ? T('د کتاب پای ته','To the back of the book') : T('د کتاب سر ته','To the front of the book'), fn:function(){ if(s.type === 'about' && z === 'front') BS.authorFirst(book); else BS.moveToZone(book, s, z); if(s.type === 'about') book.af = 1; U.touch(true); U.redraw(); }});
    }
    if(def.multi || BS.isItem(s) || s.type === 'part') items.push({icon:'trash', danger:true, label:T('پاک یې کړه','Delete'), fn:function(){
      U.confirm(T('دا برخه پاکه شي؟','Delete this section?'), T('«'+U.secName(book, s)+'» او متن یې پاکېږي. بېرته نه راګرځي.','“'+U.secName(book, s)+'” and its text will be removed. This cannot be undone.'), T('هو، پاک یې کړه','Yes, delete'), true).then(function(ok){
        if(!ok) return; BS.dropContent(book, s); book.sections = book.sections.filter(function(x){ return x !== s; }); U.touch(true); U.redraw(); });
    }});
    U.menu(U.secName(book, s), items);
  }
  function addCustom(zone){ U.prompt(T('د نوې برخې نوم','Name of the new section'), '').then(function(v){ if(!v || !v.trim()) return; var s = BS.addSection(book, 'custom', zone, v.trim()); U.touch(true); U.openSection(s.id); }); }
  function group(title, zone, addFn){
    var list = book.sections.filter(function(s){ return BS.zoneOf(s) === zone; });
    var hd = h('h3', {class:'sec withadd'}, [h('span', {text:title}), addFn ? ib('plus', T('برخه زیاته کړه','Add a section'), addFn) : null]);
    sc.body.appendChild(hd);
    var pl = h('div', {class:'plist'});
    if(zone === 'front'){
      var cst = book.coverDone ? 'done' : ((book.cover && book.cover.img) ? 'doing' : 'todo');
      pl.appendChild(h('div', {class:'pr'}, [stateIcon(cst), h('button', {class:'mid', onclick:function(){ U.cur.tab = 'cover'; U.redraw(); }}, [h('b', {text:T('پوښ','Cover')})]),
        ib('check', book.coverDone ? T('نابشپړه','Not complete') : T('بشپړه','Complete'), function(){ U.setDone(book, null, !book.coverDone); U.redraw(); })]));
    }
    list.forEach(function(s, i){ pl.appendChild(rowOf(s, i, list)); });
    sc.body.appendChild(pl);
    return list;
  }
  group(T('د کتاب سر','Front'), 'front', function(){ addCustom('front'); });
  group(isPoem ? T('شعرونه','Poems')+' · '+U.num(poemsOf(book).length) : T('اصلي متن','Main text'), 'body');
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:10px 0 0'}, [
    btn(isPoem ? T('بل شعر','Add poem') : T('بل '+itemWord(book, itemT),'Add '+itemWord(book, itemT)), 'gold addbtn', function(){ var n = BS.addItem(book, null, itemT); if(n.type === 'poem'){ n.own = false; n.style = {}; } U.touch(true); U.openSection(n.id); }, 'plus')]));
  group(T('د کتاب پای','Back'), 'back', function(){ addCustom('back'); });
};

/* ---------- the poem page: write at once; frame and size right here; ADD and Complete always in reach ---------- */
U.poemEditor = function(secId){
  var book = U.cur.book, sec = secById(book, secId); if(!sec){ U.back(); return; }
  var list = poemsOf(book), n = list.indexOf(sec) + 1, dirty = false, saveT = 0;
  var st = BS.effStyle(book, sec), d = BS.poemDesign(st.design), scope = U._poemScope === 'all' ? 'all' : 'own';
  var state = h('small', {class:'savest'}), doneB = ib('check', T('بشپړه','Complete'), toggleDone);
  var sc = U.screen({title:(BS.unitLabel(book, 'poem', BS.numbering(book)[sec.id] || n) || T('شعر','Poem'))+' / '+U.num(list.length), actions:[ib('palette', T('چوکاټ او اندازه','Frame and size'), function(){ sc.body.scrollTop = Math.max(0, lookRow.offsetTop - 8); }), doneB, ib('more', T('نور','More'), more)]});
  sc.top.querySelector('.tt').appendChild(state);
  var title = h('input', {class:'t ptitle', type:'text', dir:book.dir, placeholder:T('سرلیک','Title'), 'aria-label':T('سرلیک','Title')}); title.value = sec.title || '';
  var ta = h('textarea', {class:'t poemta', dir:book.dir, spellcheck:'false', 'aria-label':T('شعر','Poem'), placeholder:T('لومړۍ مصرع\nدویمه مصرع','First line\nSecond line')});
  ta.value = BS.poemText(BS.getContent(book, sec));
  var foot = h('input', {class:'t pfoot', type:'text', dir:book.dir, placeholder:T('ځای او نېټه','Place and date'), 'aria-label':T('د پای کرښه','Closing line')}); foot.value = sec.foot || '';
  var pvHost = h('div', {class:'secpv'});
  var pv = U.sectionPreview(book, sec, pvHost, function(){ sec.title = title.value.trim(); sec.foot = foot.value.trim(); return BS.poemHTML(ta.value); });
  function taFont(){ ta.style.fontFamily = BS.fontStack(st.font || book.bodyFont); }
  function grow(){ ta.style.height = 'auto'; ta.style.height = Math.max(190, ta.scrollHeight + 4)+'px'; }
  function show(){
    var lines = ta.value.split('\n').filter(function(x){ return x.trim(); }).length;
    state.textContent = (dirty ? '… ' : '✓ ')+(dirty ? T('خوندي کېږي','saving') : T('خوندي','saved'))+' · '+U.num(lines)+' '+T('کرښې','lines');
    state.className = 'savest'+(dirty ? ' dirty' : '');
    doneB.classList.toggle('on', !!sec.done);
  }
  function flush(){
    clearTimeout(saveT); if(!dirty) return;
    var html = BS.poemHTML(ta.value);
    sec.title = title.value.trim(); sec.foot = foot.value.trim(); sec.first = BS.poemFirstLine(html);
    BS.snapshot(book, sec, html);
    BS.setContent(book, sec, html); U.cur.pv = null; BS.saveBook(book); dirty = false; show();
  }
  function changed(){ dirty = true; show(); clearTimeout(saveT); saveT = setTimeout(flush, 900); pv.soon(); if(strip && strip.soon) strip.soon(); }
  [title, ta, foot].forEach(function(e){ e.addEventListener('input', changed); });
  ta.addEventListener('input', grow);
  U.leave = function(){ flush(); pv.stop(); }; U._flushEditor = flush;
  function go(id){ flush(); pv.stop(); U.leave = null; U.pop(); U.openSection(id); }
  function addNext(){
    flush();
    if(!ta.value.trim()){ U.toast(T('لومړی دا شعر ولیکئ','Write this poem first')); ta.focus(); return; }
    var nx = BS.addItem(book, sec); nx.own = false; nx.style = {};       // the next page follows the book's look, not this poem's own frame
    U.touch(true); go(nx.id);
  }
  function toggleDone(){
    flush(); U.setDone(book, sec, !sec.done); show(); drawBar();
    if(sec.done) U.toast(T('بشپړ شو','Marked complete'));
  }
  function more(){
    var i = list.indexOf(sec), items = [];
    if(i > 0) items.push({icon:'up', label:T('مخکینی شعر','Previous poem'), fn:function(){ go(list[i-1].id); }});
    if(i < list.length - 1) items.push({icon:'down', label:T('بل شعر','Next poem'), fn:function(){ go(list[i+1].id); }});
    items.push({icon:'palette', label:T('نورې بڼې','More style'), fn:function(){ flush(); U.styleSheet(book, sec, function(){ U.redraw(); }); }});
    items.push({icon:'undo', label:T('پخوانۍ نسخې','Earlier versions'), fn:function(){ flush(); U.historySheet(book, sec, function(){ U.redraw(); }); }});
    items.push({icon:'note', label:T('شخصي یادښت','Private note'), fn:function(){ U.prompt(T('شخصي یادښت','Private note'), sec.notes || '', {multi:true}).then(function(v){ if(v != null){ sec.notes = v; U.touch(true); } }); }});
    items.push({icon:'trash', danger:true, label:T('دا شعر پاک کړه','Delete this poem'), fn:function(){
      U.confirm(T('شعر پاک شي؟','Delete this poem?'), T('دا شعر او متن یې پاکېږي. بېرته نه راګرځي.','This poem and its text will be removed. This cannot be undone.'), T('هو، پاک یې کړه','Yes, delete'), true).then(function(ok){ if(!ok) return; dirty = false; pv.stop(); U.leave = null; BS.dropContent(book, sec); book.sections = book.sections.filter(function(x){ return x !== sec; }); U.touch(true); U.back(); });
    }});
    U.menu(T('شعر','Poem'), items);
  }
  /* frame + size, in place */
  function look(patch){
    flush(); BS.setPoemLook(book, sec, patch, scope); U.touch(true);
    st = BS.effStyle(book, sec); d = BS.poemDesign(st.design); strip.mark(st.design); taFont(); sizeB.textContent = sizeText(); ownB.style.display = sec.own ? '' : 'none'; pv.now(); if(strip.soon && !patch.design) strip.soon();
  }
  function sizeText(){ return U.num(+(book.fs + (+st.fsAdj || 0)).toFixed(1)); }
  var strip = designStrip(st.design, function(id){ look(designPatch(id)); }, {book:book, sec:sec, scope:function(){ return scope; }, html:function(){ sec.title = title.value.trim(); sec.foot = foot.value.trim(); return BS.poemHTML(ta.value); }});
  var sizeB = h('b', {text:sizeText()});
  function size(dv){ var v = Math.max(-6, Math.min(8, +((+st.fsAdj || 0) + dv).toFixed(1))); look({fsAdj:v}); }
  var ownB = ib('undo', T('د کتاب بڼې ته بېرته','Back to the book’s look'), function(){ flush(); BS.resetStyle(book, sec); U.touch(true); st = BS.effStyle(book, sec); d = BS.poemDesign(st.design); strip.mark(st.design); taFont(); sizeB.textContent = sizeText(); ownB.style.display = 'none'; pv.now(); });
  ownB.style.display = sec.own ? '' : 'none';
  var lookRow = h('div', {class:'lookrow'}, [h('b', {class:'lk', text:T('چوکاټ','Frame')}),
    U.chips([['own', T('دا شعر','This poem')], ['all', T('ټول','All')]], scope, function(v){ scope = v; U._poemScope = v; }),
    h('span', {class:'grow'}), ownB,
    h('div', {class:'step sz', title:T('د لیک اندازه','Text size')}, [h('button', {text:'A−', 'aria-label':T('کوچنی','Smaller'), onclick:function(){ size(-0.5); }}), sizeB, h('button', {text:'A+', 'aria-label':T('لوی','Larger'), onclick:function(){ size(0.5); }})])]);
  sc.body.classList.add('withbar');
  sc.body.appendChild(U.titleRow ? U.titleRow(book, sec, title, function(){ U.touch(true); pv.now(); if(strip.soon) strip.soon(); }) : title); sc.body.appendChild(ta); sc.body.appendChild(foot);
  sc.body.appendChild(lookRow); sc.body.appendChild(strip); sc.body.appendChild(pvHost);
  var bar = h('div', {class:'actbar'});
  function drawBar(){
    bar.innerHTML = '';
    bar.appendChild(btn(T('بل شعر','Add poem'), 'gold addnext', addNext, 'plus'));
    bar.appendChild(btn(sec.done ? T('بشپړ ✓','Complete ✓') : T('بشپړ','Complete'), sec.done ? 'ghost done' : 'ghost', toggleDone, sec.done ? null : 'check'));
  }
  drawBar(); sc.rel.appendChild(bar);
  taFont(); show(); grow(); pv.now();
  if(!ta.value.trim()) setTimeout(function(){ try{ ta.focus(); }catch(e){} }, 60);
};

/* ---------- preview: the book as it will print, with the design controls right there ---------- */
U.previewTab = function(sc, book){
  var body = sc.body, pv = h('div', {class:'pv'}), bar = h('div', {class:'pvbar'}), panel = h('div', {class:'pvpanel'}), busy = h('i', {class:'pvbusy'});
  var S = U.cur.pvp || (U.cur.pvp = {open:false, grp:'font'}), t = 0, last = null;
  body.appendChild(pv); sc.rel.appendChild(panel); sc.rel.appendChild(bar); sc.rel.appendChild(busy);
  var hasPoems = book.sections.some(function(s){ return s.type === 'poem' && s.on; });
  function show(r){
    last = r; pv.innerHTML = ''; busy.classList.remove('on');
    var sz = BS.pageSizePx(book), width = Math.min(sz.w, window.innerWidth - 28);
    r.pages.forEach(function(p, i){
      var w = U.scaled(book, p, width);
      w.classList.add('tap');
      w.addEventListener('click', function(){
        U.cur.pvScroll = body.scrollTop;
        if(i === 0 && !p._sec){ U.cur.tab = 'cover'; U.redraw(); return; }
        if(p._sec && secById(book, p._sec.id)) U.openSection(p._sec.id);
      });
      pv.appendChild(w);
      pv.appendChild(h('div', {class:'pgn', text:(i === 0 ? T('پوښ','Cover') : String(i)) + ' / ' + (r.count - 1)}));
    });
    if(U.cur.pvScroll) body.scrollTop = U.cur.pvScroll;
  }
  function run(){
    var token = U.cur.token = {cancel:false};
    if(!last && !U.cur.pv){ pv.innerHTML = ''; pv.appendChild(h('div', {class:'loading'}, [h('div', {text:'…'})])); }
    busy.classList.add('on');
    U.flushBook();
    U.paginateCur(null, token).then(function(r){ if(!token.cancel && U.cur && U.cur.tab === 'preview' && pv.parentNode) show(r); }, function(e){
      if(token.cancel) return; busy.classList.remove('on'); pv.innerHTML = ''; pv.appendChild(h('div', {class:'loading', text:T('کتنه جوړه نه شوه: ','Preview failed: ')+(e && e.message || e)}));
    });
  }
  function changed(){ U.touch(); U.cur.pvScroll = body.scrollTop; if(U.cur.token) U.cur.token.cancel = true; busy.classList.add('on'); clearTimeout(t); t = setTimeout(run, 350); }
  function ch(fn){ return function(v){ fn(v); changed(); }; }
  function mm(v){ return U.num(v); }
  function drawPanel(){
    panel.innerHTML = ''; panel.classList.toggle('open', S.open); pv.classList.toggle('lift', S.open);
    if(!S.open) return;
    var groups = [['font', T('فونټ','Font')], ['size', T('اندازه','Size')], ['tpl', T('قالب','Template')], ['color', T('رنګ','Colours')]];
    if(hasPoems) groups.push(['poem', T('چوکاټ','Frame')]);
    groups.push(['orn', T('ګلکاري','Ornaments')], ['page', T('پاڼه','Page')], ['marg', T('حاشیې','Margins')]);
    var tabs = h('div', {class:'pvtabs'});
    groups.forEach(function(g){ tabs.appendChild(h('button', {class:'chip'+(g[0] === S.grp ? ' on' : ''), text:g[1], onclick:function(){ S.grp = g[0]; drawPanel(); }})); });
    tabs.appendChild(h('span', {class:'grow'})); tabs.appendChild(ib('close', T('تړل','Close'), function(){ S.open = false; drawPanel(); drawBar(); }));
    panel.appendChild(tabs);
    var box = h('div', {class:'pvbox'}); panel.appendChild(box);
    function cd(label, key){ return h('div', {class:'cdot'}, [U.colorDot(label, function(){ return book[key] || '#000000'; }, function(c){ book[key] = c; changed(); }), h('small', {text:label})]); }
    if(S.grp === 'font'){
      box.appendChild(U.ctl(T('متن','Text'), U.select(U.fontOpts(), book.bodyFont, ch(function(v){ book.bodyFont = v; U.fontUsed(v); }))));
      box.appendChild(U.ctl(T('سرلیکونه','Headings'), U.select(U.fontOpts(), book.headFont, ch(function(v){ book.headFont = v; U.fontUsed(v); }))));
    } else if(S.grp === 'size'){
      box.appendChild(U.ctl(T('د لیک اندازه','Text size'), U.stepper(book.fs, 8, 20, 0.5, function(v){ return U.num(v)+' pt'; }, ch(function(v){ book.fs = v; }))));
      box.appendChild(U.ctl(T('د کرښو واټن','Line spacing'), U.stepper(book.lh, 1.2, 2.8, 0.05, U.num, ch(function(v){ book.lh = v; }))));
    } else if(S.grp === 'tpl'){
      box.appendChild(U.templateTiles(book.template, {title:book.title, author:book.author, dir:book.dir, page:book.page}, function(id){ BS.applyTemplate(book, id, true); changed(); drawPanel(); }, true));
    } else if(S.grp === 'color'){
      box.appendChild(h('div', {class:'cdots'}, [cd(T('سرلیک','Headings'), 'accent'), cd(T('ګلکاري','Ornament'), 'accent2'), cd(T('متن','Text'), 'ink'), cd(T('کاغذ','Paper'), 'paper')]));
    } else if(S.grp === 'poem'){
      var cur = (book.bodyStyle || {}).design || BS.genreOf(book.kind || book.genre).design || 'two';
      box.appendChild(designStrip(cur, function(id){ BS.setPoemLook(book, null, designPatch(id), 'all'); changed(); }, {book:book, sec:null, scope:function(){ return 'all'; }}));
    } else if(S.grp === 'orn'){
      box.appendChild(U.ctl(T('ګلکاري','Ornament'), U.select(BS.ORNS.map(function(o){ return [o.id, L(o.name)]; }), book.orn, ch(function(v){ book.orn = v; }))));
      box.appendChild(U.ctl(T('د پاڼې چوکاټ','Page frame'), U.select(BS.FRAMES.map(function(f){ return [f.id, L(f.name)]; }), book.frame || 'none', ch(function(v){ book.frame = v; }))));
      box.appendChild(U.ctl(T('د څپرکي پیل','Chapter opening'), U.select(BS.OPENS.map(function(o){ return [o.id, L(o.name)]; }), book.open, ch(function(v){ book.open = v; }))));
    } else if(S.grp === 'page'){
      box.appendChild(U.ctl(T('د پاڼې اندازه','Page size'), pageSelect(book, function(ok){ if(ok) changed(); drawPanel(); })));
      box.appendChild(U.ctl(T('د مخ شمېره','Page numbers'), U.select([['center', T('منځ','Centre')], ['outer', T('بهر خوا','Outer corner')], ['none', T('نشته','None')]], book.pn || 'center', ch(function(v){ book.pn = v; }))));
      box.appendChild(U.ctl(T('د پاڼې سر لیک','Running header'), U.toggle(book.header !== false, ch(function(v){ book.header = v; }))));
    } else {
      box.appendChild(U.ctl(T('پورته','Top'), U.stepper(book.mt, 8, 45, 1, mm, ch(function(v){ book.mt = v; }))));
      box.appendChild(U.ctl(T('لاندې','Bottom'), U.stepper(book.mb, 8, 45, 1, mm, ch(function(v){ book.mb = v; }))));
      box.appendChild(U.ctl(T('دننه','Inner'), U.stepper(book.mi, 8, 45, 1, mm, ch(function(v){ book.mi = v; }))));
      box.appendChild(U.ctl(T('بهر','Outer'), U.stepper(book.mo, 8, 45, 1, mm, ch(function(v){ book.mo = v; }))));
    }
  }
  function drawBar(){
    bar.innerHTML = '';
    bar.appendChild(btn(T('PDF جوړ کړه','Make PDF'), 'gold pdfbtn', function(){ clearTimeout(t); U.flushBook(); U.exportPdf(); }, 'pdf'));
    bar.appendChild(btn(T('ډیزاین','Design'), S.open ? 'dsgbtn on' : 'ghost dsgbtn', function(){ S.open = !S.open; drawPanel(); drawBar(); }, 'palette'));
    bar.appendChild(ib('list', T('لړلیک','Contents'), function(){
      if(!last) return;
      U.menu(T('لړلیک','Contents'), last.toc.map(function(x){ return {icon:'chev', label:x.title+'  ·  '+BS.num(book, x.page), fn:function(){ var el = pv.querySelectorAll('.pgwrap')[x.page]; if(el) body.scrollTop = el.offsetTop - 8; }}; }));
    }));
  }
  var lv = U.leave; U.leave = function(){ clearTimeout(t); if(lv) lv(); };
  drawBar(); drawPanel();
  if(U.cur.pv) show(U.cur.pv); else run();
};

/* ---------- the whole book's basic choices, in one place (at the start, and later behind the gear) ---------- */
function setupInto(sc, book, isNew, redraw){
  var g = BS.genreOf(book.kind || book.genre), stage = h('div', {class:'sticky setupstage'}), poem = g.poem || book.sections.some(function(s){ return s.type === 'poem'; });
  function refresh(){ stage.innerHTML = ''; try{ stage.appendChild(U.scaled(book, samplePage(book), 132)); }catch(e){} }
  function save(){ if(!isNew) U.touch(); }
  function ch(fn){ return function(v){ fn(v); save(); refresh(); }; }
  refresh(); sc.body.appendChild(stage);
  var tf = U.field(T('د کتاب نوم','Book title'), book.title, function(v){ book.title = v; save(); });
  tf.input.id = 'setup-title';
  sc.body.appendChild(h('div', {class:'card'}, [tf,
    U.field(T('لیکوال','Author'), book.author, function(v){ book.author = v; save(); }),
    isNew ? null : h('label', {class:'f', style:'margin:0'}, [h('span', {text:T('ډول','Type')}), U.select(BS.GENRES.map(function(x){ return [x.id, L(x.name)]; }), book.kind || book.genre, function(v){ book.kind = v; book.genre = v; save(); })])]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('قالب','Template')}));
  sc.body.appendChild(U.templateTiles(book.template, {title:book.title || T('د کتاب نوم','Book title'), author:book.author, dir:book.dir, page:book.page}, function(id){ BS.applyTemplate(book, id, !isNew); save(); redraw(); }, true));
  if(poem){
    sc.body.appendChild(h('h3', {class:'sec', text:T('د شعر چوکاټ','Poem frame')}));
    sc.body.appendChild(designStrip((book.bodyStyle || {}).design || g.design || 'two', function(id){ if(isNew) book.bodyStyle = BS.poemDefaults(id); else BS.setPoemLook(book, null, designPatch(id), 'all'); save(); refresh(); }));
  }
  function cd(label, key){ return h('div', {class:'cdot'}, [U.colorDot(label, function(){ return book[key] || '#000000'; }, function(c){ book[key] = c; save(); refresh(); }), h('small', {text:label})]); }
  sc.body.appendChild(h('div', {class:'card', style:'margin-top:12px'}, [
    U.ctl(T('د پاڼې اندازه','Page size'), pageSelect(book, function(ok){ if(ok) save(); redraw(); })),
    U.ctl(T('فونټ','Font'), U.select(U.fontOpts(), book.bodyFont, ch(function(v){ book.bodyFont = v; U.fontUsed(v); }))),
    U.ctl(T('د لیک اندازه','Text size'), U.stepper(book.fs, 8, 20, 0.5, function(v){ return U.num(v)+' pt'; }, ch(function(v){ book.fs = v; }))),
    h('div', {class:'cdots'}, [cd(T('سرلیک','Headings'), 'accent'), cd(T('ګلکاري','Ornament'), 'accent2'), cd(T('متن','Text'), 'ink'), cd(T('کاغذ','Paper'), 'paper')])]));
}
U.bookSetup = function(){
  var book = U.cur.book;
  var sc = U.screen({title:T('د کتاب بنسټیز ټاکنې','Book settings'), actions:[ib('pen', T('نور معلومات','More details'), function(){ U.bookDetails(); })]});
  U.leave = function(){ U.flushBook(); };
  setupInto(sc, book, false, function(){ U.redraw(); });
};

/* ---------- new book: 1) type  2) everything else on one screen ---------- */
U.wizard = function(){
  var d = U._wiz || (U._wiz = {step:0, lang:BS.settings.defLang || 'ps', genre:'', book:null});
  U.leave = function(){ U._wiz = null; };
  var sc;
  if(d.step === 0 || !d.book){
    d.step = 0;
    sc = U.screen({title:T('نوی کتاب','New book'), sub:T('ډول','Type')});
    var pick = function(x){
      var keep = d.book;
      d.genre = x.id;
      d.book = BS.createBook({title:keep ? keep.title : '', author:keep ? keep.author : (BS.settings.author || ''), lang:d.lang, genre:x.id, page:BS.settings.defPage || 'A5', target:0});
      if(!keep) d.book.title = '';
      d.step = 1; U.redraw();
    };
    sc.body.appendChild(h('div', {class:'ctl langctl'}, [h('div', {class:'lb', text:T('د کتاب ژبه','Language')}), U.select(BS.LANGS.map(function(l){ return [l.id, L(l.name)]; }), d.lang, function(v){ d.lang = v; })]));
    var grp = function(title, f){ var list = BS.GENRES.filter(f); if(!list.length) return; sc.body.appendChild(h('h3', {class:'sec', text:title})); var t = h('div', {class:'tiles types'}); list.forEach(function(x){ t.appendChild(h('button', {class:'tile'+(x.id === d.genre ? ' on' : ''), 'data-genre':x.id, onclick:function(){ pick(x); }}, [h('b', {text:L(x.name)})])); }); sc.body.appendChild(t); };
    grp(T('شعر','Poetry'), function(x){ return x.group === 'poetry'; });
    grp(T('کیسه او ناول','Stories and novels'), function(x){ return x.group === 'story'; });
    grp(T('نور','Other'), function(x){ return !x.group; });
    return;
  }
  var book = d.book;
  sc = U.screen({title:T('نوی کتاب','New book'), sub:L(BS.genreOf(d.genre).name), back:false});
  sc.top.insertBefore(ib('back', T('شاته','Back'), function(){ d.step = 0; U.redraw(); }, true), sc.top.firstChild);
  sc.body.classList.add('withbar');
  setupInto(sc, book, true, function(){ U.redraw(); });
  var bar = h('div', {class:'actbar'}, [btn(T('کتاب جوړ کړه','Create the book'), 'gold createbtn', function(){
    var ti = document.getElementById('setup-title');
    if(!String(book.title || '').trim()){ U.toast(T('د کتاب نوم ولیکئ','Enter the book title')); if(ti) ti.focus(); return; }
    book.title = book.title.trim(); book.author = String(book.author || '').trim();
    BS.saveBook(book);
    if(book.author){ BS.settings.author = book.author; BS.saveSettings(); }
    U._wiz = null; U.leave = null; U.pop();
    U.openBook(book.id);
  }, 'check')]);
  sc.rel.appendChild(bar);
};

/* ---------- export: one button first; the options are there but folded away ---------- */
U.exportTab = function(sc, book){
  var o = U.cur.exp || (U.cur.exp = {scope:'all', cover:true, preset:'design', only:{}, open:false});
  var on = book.sections.filter(function(s){ return s.on; });
  function onlyMap(){ if(o.scope === 'all') return null; var m = {}; on.forEach(function(s){ if(o.only[s.id]) m[s.id] = 1; }); return m; }
  function preset(){
    if(o.preset === 'design') return null;
    var b = BS.clone(book); b.id = book.id;
    if(o.preset === 'print'){ b.mi = Math.max(b.mi, (b.mo || 15) + 6); b.paper = '#ffffff'; }
    if(o.preset === 'manuscript'){ b.fs = Math.max(b.fs, 13); b.lh = Math.max(b.lh, 2.3); b.frame = 'none'; b.paper = '#ffffff'; b.indent = true; }
    return b;
  }
  var plain = o.scope === 'all' && o.cover && o.preset === 'design';
  var card = h('div', {class:'card'}, [btn(T('PDF جوړ کړه','Make PDF'), 'gold block addbtn pdfbtn', function(){
    var only = onlyMap(); if(only && !Object.keys(only).length){ U.toast(T('لږ تر لږه یوه برخه وټاکئ','Choose at least one section')); return; }
    U.flushBook(); if(plain) U.exportPdf(); else U.exportPdf({book:preset(), only:only, noCover:!o.cover});
  }, 'pdf'),
    h('button', {class:'fold'+(o.open ? ' on' : ''), onclick:function(){ o.open = !o.open; U.redraw(); }}, [T('اختیارونه','Options'), icon('chev')])]);
  if(o.open){
    card.appendChild(U.chips([['all', T('ټول کتاب','Whole book')], ['some', T('ټاکلې برخې','Selected sections')]], o.scope, function(v){ o.scope = v; if(v === 'some' && !Object.keys(o.only).length) on.forEach(function(s){ o.only[s.id] = true; }); U.redraw(); }));
    if(o.scope === 'some'){ var sel = h('div', {class:'plist', style:'margin:8px 0'}); on.forEach(function(s){ sel.appendChild(h('div', {class:'pr'}, [h('div', {class:'mid'}, [h('b', {text:U.secName(book, s)})]), U.toggle(!!o.only[s.id], function(v){ o.only[s.id] = v; })])); }); card.appendChild(sel); }
    card.appendChild(U.ctl(T('له پوښ سره','With the cover'), U.toggle(o.cover, function(v){ o.cover = v; U.redraw(); })));
    card.appendChild(U.chips([['design', T('لکه کتنه','As previewed')], ['print', T('د چاپ لپاره','For print')], ['manuscript', T('مسوده','Manuscript')]], o.preset, function(v){ o.preset = v; U.redraw(); }));
  }
  sc.body.appendChild(card);
  sc.body.appendChild(h('h3', {class:'sec', text:T('نور فایلونه','Other files')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    btn('TXT', 'block', function(){ U.flushBook(); BS.native.saveText(U.safeName(book.title)+'.txt', 'text/plain', BS.exportText(book, {only:onlyMap()})).then(function(ok){ U.toast(ok ? T('TXT خوندي شو','TXT saved') : T('خوندي نه شو','Not saved')); }); }, 'download'),
    btn('HTML', 'block', function(){ U.flushBook(); BS.native.saveText(U.safeName(book.title)+'.html', 'text/html', BS.exportHTML(book, {only:onlyMap()})).then(function(ok){ U.toast(ok ? T('HTML خوندي شو','HTML saved') : T('خوندي نه شو','Not saved')); }); }, 'download'),
    btn(T('بېک‌اپ فایل','Backup file'), 'ghost block', function(){ U.flushBook(); U.exportBook(book.id); }, 'download')]));
};
})();
