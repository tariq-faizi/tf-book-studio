/* Book Studio 1.1 — the section-by-section workflow: checklist, completion, per-section style, poem pages, ADD, book information, export */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L, U = BS.ui, h = U.h, icon = U.icon, ib = U.ib, btn = U.btn;

/* ---------- small shared helpers ---------- */
U.fontOpts = function(first){
  var o = first ? [first] : [], fav = BS.settings.favFonts || {}, list = BS.FONTS.slice();
  list.sort(function(a, b){ return (fav[b.id] ? 1 : 0) - (fav[a.id] ? 1 : 0); });
  list.forEach(function(f){ o.push([f.id, (fav[f.id] ? '★ ' : '')+L(f.name)]); });
  return o;
};
U.fontUsed = function(id){
  if(!id) return;
  var r = (BS.settings.recentFonts || []).filter(function(x){ return x !== id; }); r.unshift(id); BS.settings.recentFonts = r.slice(0, 5); BS.saveSettings();
};
U.customSize = function(cur){
  return new Promise(function(res){
    var w = h('input', {class:'t', type:'number', dir:'ltr', min:'70', max:'420', step:'1'}), hh = h('input', {class:'t', type:'number', dir:'ltr', min:'90', max:'600', step:'1'}), done = false;
    w.value = Math.round(cur && cur.w || 140); hh.value = Math.round(cur && cur.h || 200);
    U.modal(T('خپله د پاڼې اندازه','Custom page size'), [
      h('p', {class:'hint', text:T('اندازه په ملي‌متر ولیکئ (له مطبعې یې وپوښتئ). پلنوالی ۷۰–۴۲۰، لوړوالی ۹۰–۶۰۰.','Give the size in millimetres (ask the press). Width 70–420, height 90–600.')}),
      h('label', {class:'f'}, [h('span', {text:T('پلنوالی (mm)','Width (mm)')}), w]), h('label', {class:'f'}, [h('span', {text:T('لوړوالی (mm)','Height (mm)')}), hh])
    ], [[T('لغوه','Cancel'), 'ghost'], [T('سمه ده','OK'), 'gold', function(){
      var a = +w.value, b = +hh.value;
      if(!(a >= 70 && a <= 420 && b >= 90 && b <= 600)){ U.toast(T('اندازه سمه نه ده','That size is out of range')); return false; }
      done = true; res(BS.customPage(a, b));
    }]], {onClose:function(){ if(!done) res(null); }});
  });
};
function secById(book, id){ for(var i=0;i<book.sections.length;i++) if(book.sections[i].id === id) return book.sections[i]; return null; }
function stateIcon(st){ return h('span', {class:'st st-'+st, 'aria-hidden':'true'}, st === 'done' ? icon('check') : null); }
function stateText(st){ return st === 'done' ? T('بشپړه','Complete') : st === 'doing' ? T('روانه','In progress') : st === 'off' ? T('بنده','Off') : T('نه ده پیل شوې','Not started'); }
function itemWord(book, type){ var w = BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps']; return type === 'poem' ? w.poem : (w[book.unit] || w.chapter); }
function bodyItemType(book){
  var t = null; book.sections.forEach(function(s){ if(BS.isItem(s)) t = t || s.type; });
  return t || (BS.genreOf(book.kind || book.genre).poem ? 'poem' : 'chapter');
}
U.secName = function(book, s){
  var def = BS.SECTIONS[s.type], n = BS.numbering(book)[s.id] || 0;
  if(BS.isItem(s) || s.type === 'part'){ var lab = BS.unitLabel(book, s.type, n) || L(def.name), t = s.title || (s.type === 'poem' ? BS.secTitle(book, s, n) : ''); return (t && t !== lab) ? lab+' — '+t : lab; }
  return s.title && s.title !== L(def.name) ? s.title : L(def.name);
};

/* ---------- the "complete" bar: every section (and the cover) is finished by the author's own hand ---------- */
U.setDone = function(book, sec, v){
  if(sec) sec.done = !!v; else book.coverDone = !!v;
  var p = BS.progress(book);
  if(v && p.total && p.done === p.total && book.status !== 'done'){ book.status = 'done'; U.toast(T('ټولې برخې بشپړې شوې — کتاب «بشپړ» نښه شو. مبارک!','Every section is complete — the book is marked finished. Congratulations!')); }
  if(!v && book.status === 'done') book.status = 'draft';
  U.touch(true);
};
U.doneBar = function(book, sec, o){
  o = o || {};
  var isDone = sec ? !!sec.done : !!book.coverDone, bar = h('div', {class:'donebar'+(isDone ? ' on' : '')});
  function next(){
    var nx = BS.nextSection(book, sec);
    if(o.before) o.before();
    if(!nx){ U.toast(T('نوره نابشپړه برخه نشته','No unfinished section is left')); U.back(); return; }
    if(nx === 'cover'){ U.cur.tab = 'cover'; if(U.depth() > 1){ U.back(); } else U.redraw(); return; }
    if(sec){ U.pop(); U.openSection(nx.id); } else U.openSection(nx.id);
  }
  bar.appendChild(h('div', {class:'grow'}, [h('b', {text:isDone ? T('دا برخه بشپړه ده','This section is complete') : T('دا برخه لا بشپړه نه ده','This section is not complete yet')}),
    h('small', {text:isDone ? T('که بیا کار پرې کوئ، بېرته یې پرانیزئ.','Reopen it if you want to work on it again.') : T('کله چې خلاصه شوه، «بشپړه شوه» ووهئ او بلې برخې ته لاړ شئ.','When it is finished, tap “Complete” and move to the next section.')})]));
  if(isDone) bar.appendChild(btn(T('بېرته پرانیزه','Reopen'), 'sm ghost', function(){ if(o.before) o.before(); U.setDone(book, sec, false); U.redraw(); }));
  else bar.appendChild(btn(T('بشپړه شوه','Complete'), 'sm gold', function(){ if(o.before) o.before(); U.setDone(book, sec, true); if(o.stay) U.redraw(); else next(); }, 'check'));
  if(isDone) bar.appendChild(btn(T('بله برخه','Next section'), 'sm gold', next, 'chev'));
  return bar;
};

/* ---------- the ordered checklist of the whole book ---------- */
U.sectionsTab = function(sc, book){
  var p = BS.progress(book), today = BS.todayWords(book), nmap = BS.numbering(book), itemT = bodyItemType(book), isPoem = itemT === 'poem';
  var nx = BS.nextSection(book, null);
  var card = h('div', {class:'card progcard'}, [
    h('div', {class:'prog'}, [h('div', {class:'grow'}, [h('b', {text:U.num(p.done)+' / '+U.num(p.total)+' '+T('برخې بشپړې','sections complete')}), h('small', {text:BS.kindName(book)+' · '+U.num(p.words)+' '+T('کلمې','words')+(p.doing ? ' · '+U.num(p.doing)+' '+T('روانې','in progress') : '')})]), h('b', {class:'pct', text:U.num(p.pct)+'%'})]),
    h('div', {class:'bar'}, h('i', {style:'width:'+p.pct+'%'}))
  ]);
  if(book.goalTotal) add(card, [h('small', {class:'gl', text:T('د کتاب موخه: ','Book goal: ')+U.num(p.words)+' / '+U.num(book.goalTotal)+' '+T('کلمې','words')}), h('div', {class:'bar thin'}, h('i', {style:'width:'+Math.min(100, Math.round(p.words / book.goalTotal * 100))+'%'}))]);
  if(book.goalDaily) add(card, [h('small', {class:'gl', text:T('د نن موخه: ','Today: ')+U.num(today)+' / '+U.num(book.goalDaily)+' '+T('کلمې','words')}), h('div', {class:'bar thin'}, h('i', {style:'width:'+Math.min(100, Math.round(today / book.goalDaily * 100))+'%'}))]);
  var row = h('div', {class:'btnrow', style:'margin-top:10px'});
  if(nx) row.appendChild(btn(T('دوام: ','Continue: ')+(nx === 'cover' ? T('پوښ','Cover') : U.secName(book, nx)), 'gold', function(){ if(nx === 'cover'){ U.cur.tab = 'cover'; U.redraw(); } else U.openSection(nx.id); }, 'pen'));
  row.appendChild(btn(T('موخې','Goals'), 'ghost sm', goals, 'target'));
  row.appendChild(btn(T('کتنه','Check'), 'ghost sm', function(){ U.go(U.checksScreen); }, 'search'));
  card.appendChild(row);
  sc.body.appendChild(card);
  sc.body.appendChild(h('p', {class:'hint', style:'margin:8px 4px', text:T('کتاب برخه په برخه جوړېږي. هره برخه پرانیزئ، خپل متن پکې ولیکئ یا یې کاپي کړئ، بڼه یې وټاکئ او «بشپړه شوه» ووهئ. هېڅ برخه جبري نه ده — بندولی، نوم بدلولی او ځای یې بدلولی شئ.','The book is built section by section. Open a section, write or paste your text, choose its look and tap “Complete”. Nothing is forced — sections can be switched off, renamed and moved.')}));

  function goals(){
    var a = book.goalTotal || 0, b = book.goalDaily || 0;
    U.modal(T('د لیکلو موخې','Writing goals'), [
      U.ctl(T('د ټول کتاب موخه','Whole-book goal'), U.stepper(a, 0, 500000, 1000, function(v){ return v ? U.num(v) : T('نشته','none'); }, function(v){ a = v; }), T('کلمې','words')),
      U.ctl(T('ورځنۍ موخه','Daily goal'), U.stepper(b, 0, 10000, 50, function(v){ return v ? U.num(v) : T('نشته','none'); }, function(v){ b = v; }), T('کلمې په ورځ کې','words a day'))
    ], [[T('خوندي کړه','Save'), 'gold', function(){ book.goalTotal = a; book.goalDaily = b; U.touch(true); U.redraw(); }]]);
  }
  function rowOf(s, idx, zoneList){
    var st = BS.secState(s), def = BS.SECTIONS[s.type];
    var mid = h('button', {class:'mid', onclick:function(){ if(!s.on){ s.on = true; U.touch(true); } U.openSection(s.id); }}, [
      h('b', {text:U.secName(book, s)}),
      h('small', {text:stateText(st)+(s.words ? ' · '+U.num(s.words)+' '+T('کلمې','words') : '')+(s.type === 'toc' ? ' · '+T('پخپله جوړېږي','automatic') : '')+(s.own && BS.isItem(s) ? ' · '+T('ځانګړې بڼه','own look') : '')})]);
    var r = h('div', {class:'pr'+(s.on ? '' : ' off')+(s.type === 'part' ? ' part' : '')}, [stateIcon(st), mid]);
    if(!BS.isItem(s) && s.type !== 'part') r.appendChild(U.toggle(s.on, function(v){ s.on = v; U.touch(true); U.redraw(); }));
    r.appendChild(ib('more', T('نور','More'), function(){ secMenu(s, idx, zoneList); }));
    return r;
  }
  function secMenu(s, idx, zoneList){
    var def = BS.SECTIONS[s.type], items = [];
    items.push({icon:'pen', label:T('پرانیزه','Open'), fn:function(){ if(!s.on){ s.on = true; U.touch(true); } U.openSection(s.id); }});
    items.push({icon:'check', label:s.done ? T('بېرته نابشپړه کړه','Mark as not complete') : T('بشپړه یې نښه کړه','Mark as complete'), fn:function(){ U.setDone(book, s, !s.done); U.redraw(); }});
    items.push({icon:'palette', label:T('د دې برخې بڼه','Style of this section'), fn:function(){ U.styleSheet(book, s, function(){ U.redraw(); }); }});
    items.push({icon:'type', label:T('نوم بدل کړه','Rename'), fn:function(){ U.prompt(T('د برخې نوم','Section name'), s.title || '', {hint:T('تش یې پرېږدئ چې عادي نوم ولري.','Leave empty for the standard name.')}).then(function(v){ if(v == null) return; s.title = v.trim(); U.touch(true); U.redraw(); }); }});
    if(idx > 0) items.push({icon:'up', label:T('پورته یې کړه','Move up'), fn:function(){ BS.moveSection(book, s, -1); U.touch(true); U.redraw(); }});
    if(idx < zoneList.length - 1) items.push({icon:'down', label:T('ښکته یې کړه','Move down'), fn:function(){ BS.moveSection(book, s, 1); U.touch(true); U.redraw(); }});
    if(BS.isItem(s)) items.push({icon:'plus', label:T('له دې وروسته نوی '+itemWord(book, s.type)+' (همدا بڼه)','Add a new '+itemWord(book, s.type)+' after this (same look)'), fn:function(){ var n = BS.addItem(book, s); U.touch(true); U.openSection(n.id); }});
    if(BS.zoneOf(s) !== 'body' && s.type !== 'backcover'){
      var z = BS.zoneOf(s) === 'front' ? 'back' : 'front';
      items.push({icon:'list', label:z === 'back' ? T('د کتاب پای ته یې یوسه','Move to the end of the book') : T('د کتاب سر ته یې یوسه','Move to the front of the book'), fn:function(){ BS.moveToZone(book, s, z); U.touch(true); U.redraw(); }});
    }
    if(def.multi || BS.isItem(s) || s.type === 'part') items.push({icon:'trash', danger:true, label:T('پاک یې کړه','Delete'), fn:function(){
      U.confirm(T('دا برخه پاکه شي؟','Delete this section?'), T('«'+U.secName(book, s)+'» او د هغې ټول متن به پاک شي. دا کار بېرته نه راګرځي.','“'+U.secName(book, s)+'” and all its text will be removed. This cannot be undone.'), T('هو، پاک یې کړه','Yes, delete'), true).then(function(ok){
        if(!ok) return; BS.dropContent(book, s); book.sections = book.sections.filter(function(x){ return x !== s; }); U.touch(true); U.redraw(); });
    }});
    U.menu(U.secName(book, s), items);
  }
  function group(title, zone){
    var list = book.sections.filter(function(s){ return BS.zoneOf(s) === zone; });
    sc.body.appendChild(h('h3', {class:'sec', text:title+' ('+U.num(list.filter(function(s){ return s.on && s.done; }).length)+' / '+U.num(list.filter(function(s){ return s.on; }).length)+')'}));
    var pl = h('div', {class:'plist'});
    if(zone === 'front'){
      var cst = book.coverDone ? 'done' : ((book.cover && (book.cover.img || book.cover.title)) ? 'doing' : 'todo');
      pl.appendChild(h('div', {class:'pr'}, [stateIcon(cst), h('button', {class:'mid', onclick:function(){ U.cur.tab = 'cover'; U.redraw(); }}, [h('b', {text:T('پوښ','Cover')}), h('small', {text:stateText(cst)+' · '+T('انځور، نوم، ډیزاین','image, title, design')})]),
        ib('check', book.coverDone ? T('بېرته نابشپړه کړه','Mark as not complete') : T('بشپړه یې نښه کړه','Mark as complete'), function(){ U.setDone(book, null, !book.coverDone); U.redraw(); })]));
    }
    list.forEach(function(s, i){ pl.appendChild(rowOf(s, i, list)); });
    if(!list.length && zone === 'body') pl.appendChild(h('div', {class:'pr'}, h('div', {class:'mid'}, h('small', {text:T('لا هېڅ نشته — لاندې «زیات کړه» ووهئ.','Nothing yet — tap “Add” below.')}))));
    sc.body.appendChild(pl);
    return list;
  }
  group(T('د کتاب سر','Front of the book'), 'front');
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:8px 0'}, [btn(T('خپله برخه زیاته کړه','Add my own section'), 'ghost sm', function(){ addCustom('front'); }, 'plus')]));
  var body = group(T('اصلي متن','Main body')+' — '+U.num(body_count())+' '+itemWord(book, itemT), 'body');
  function body_count(){ return book.sections.filter(function(s){ return BS.isItem(s); }).length; }
  var addRow = h('div', {class:'btnrow', style:'margin:10px 0'}, [
    btn(isPoem ? T('بل شعر زیات کړه','ADD the next poem') : T('بل '+itemWord(book, itemT)+' زیات کړه','ADD the next '+itemWord(book, itemT)), 'gold', function(){ var n = BS.addItem(book, null, itemT); U.touch(true); U.openSection(n.id); }, 'plus')]);
  if(isPoem) addRow.appendChild(btn(T('یوځای پېسټ','Bulk paste'), 'ghost sm', function(){ U.pasteMany(book); }, 'upload'));
  addRow.appendChild(btn(T('ټوک / برخه','Part divider'), 'ghost sm', function(){ var s = BS.newSection('part', ''); var at = 0; book.sections.forEach(function(x, i){ if(BS.zoneOf(x) !== 'back') at = i + 1; }); book.sections.splice(at, 0, s); U.touch(true); U.redraw(); }, 'plus'));
  sc.body.appendChild(addRow);
  if(body.length){
    sc.body.appendChild(h('div', {class:'card'}, [h('b', {text:isPoem ? T('د ټولو شعرونو ګډه بڼه','The shared look of all poems') : T('د ټولو '+itemWord(book, itemT)+' ګډه بڼه','The shared look of every '+itemWord(book, itemT))}),
      h('p', {class:'hint', style:'margin:4px 0 8px', text:T('هغه بڼه چې لومړي ته یې ورکړئ، ټولو نورو ته پخپله ورکول کېږي — تر پایه. که یوه ته ځانګړې بڼه ورکړئ، یوازې هغه بدلېږي.','The look you give the first one is given to all the others automatically — to the end. If you give one its own look, only that one changes.')}),
      btn(T('ګډه بڼه بدله کړه','Change the shared look'), 'block', function(){ U.styleSheet(book, body.filter(function(s){ return BS.isItem(s); })[0] || body[0], function(){ U.redraw(); }, 'all'); }, 'palette')]));
  }
  group(T('د کتاب پای','Back of the book'), 'back');
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:8px 0 20px'}, [btn(T('خپله برخه زیاته کړه','Add my own section'), 'ghost sm', function(){ addCustom('back'); }, 'plus')]));
  function addCustom(zone){
    U.prompt(T('د نوې برخې نوم','Name of the new section'), '', {hint:T('لکه: د خپرندوی یادښت، مننه، د لیکوال نور آثار…','For example: publisher’s note, thanks, other works by the author…')}).then(function(v){
      if(!v || !v.trim()) return; var s = BS.addSection(book, 'custom', zone, v.trim()); U.touch(true); U.openSection(s.id); });
  }
  function add(e, kids){ kids.forEach(function(k){ if(k) e.appendChild(k); }); }
};

/* ---------- opening a section: each kind has its own screen ---------- */
U.openSection = function(id){
  var book = U.cur.book, s = secById(book, id); if(!s) return;
  BS.settings.last = {book:book.id, sec:id}; BS.saveSettings();
  if(s.type === 'poem') U.go(function(){ U.poemEditor(id); });
  else if(s.type === 'toc') U.go(function(){ U.tocScreen(id); });
  else if(s.type === 'copyright' && !s.noForm) U.go(function(){ U.infoScreen(id); });
  else if(s.type === 'halftitle' || s.type === 'titlepage') U.go(function(){ U.titleScreen(id); });
  else U.go(function(){ U.editor(id); });
};

/* one-page live preview of a single section */
function sectionPreview(book, sec, host, getHTML){
  var token = {}, t = 0;
  function run(){
    token.cancel = true; token = {};
    var my = token, only = {}; only[sec.id] = 1;
    var base = U.pageBase ? U.pageBase(book, sec, run) : null;
    BS.paginate(book, {host:document.getElementById('measure'), only:only, noCover:true, pageBase:base, token:my, getContent:function(s){ return (s === sec && getHTML) ? getHTML() : BS.getContent(book, s); }}).then(function(r){
      if(my.cancel || !host.parentNode) return;
      host.innerHTML = '';
      var W = Math.min(host.clientWidth || 300, 360), n = Math.min(r.pages.length, 3), i;
      for(i=0;i<n;i++) host.appendChild(U.scaled(book, r.pages[i], n > 1 ? Math.floor(W / 2) - 6 : W));
      if(r.pages.length > 1) host.appendChild(h('p', {class:'hint keep', style:'text-align:center;margin:4px 0 0', text:U.num(r.pages.length)+' '+T('مخونه','pages')}));
    }, function(){});
  }
  return {now:run, soon:function(){ clearTimeout(t); t = setTimeout(run, 500); }, stop:function(){ clearTimeout(t); token.cancel = true; }};
}
U.sectionPreview = sectionPreview;

/* ---------- the poem page: title, lines, look, complete, ADD ---------- */
U.poemEditor = function(secId){
  var book = U.cur.book, sec = secById(book, secId); if(!sec){ U.back(); return; }
  var n = BS.numbering(book)[sec.id] || 0, total = book.sections.filter(function(s){ return s.type === 'poem'; }).length, dirty = false, saveT = 0;
  var st = BS.effStyle(book, sec), d = BS.poemDesign(st.design);
  var sc = U.screen({title:(BS.unitLabel(book, 'poem', n) || T('شعر','Poem'))+' / '+U.num(total), sub:L(d.name)+(sec.own ? ' · '+T('ځانګړې بڼه','own look') : ''),
    actions:[ib('palette', T('بڼه','Style'), function(){ flush(); U.styleSheet(book, sec, function(){ U.redraw(); }); }), ib('more', T('نور','More'), more)]});
  var title = h('input', {class:'t', type:'text', dir:book.dir, placeholder:T('د شعر سرلیک (اختیاري)','Poem title (optional)')}); title.value = sec.title || '';
  var ta = h('textarea', {class:'t poemta', dir:book.dir, spellcheck:'false', style:'font-family:'+BS.fontStack(st.font || book.bodyFont), placeholder:d.mode === 'line' ? T('هره کرښه په بېله کرښه ولیکئ.\nتشه کرښه = نوی بند','One line of the poem per line.\nBlank line = new stanza') : T('لومړۍ مصرع\nدویمه مصرع\n\n(هره مصرع په بېله کرښه؛ دوه مصرعې یو بیت دی)','First half-line\nSecond half-line\n\n(one misra per line; two lines make a couplet)')});
  ta.value = BS.poemText(BS.getContent(book, sec));
  var foot = h('input', {class:'t', type:'text', dir:book.dir, placeholder:T('د پای کرښه (اختیاري) — لکه ځای او نېټه','Closing line (optional) — e.g. place and date')}); foot.value = sec.foot || '';
  var info = h('small', {class:'pinfo'}), pvHost = h('div', {class:'secpv'});
  var pv = sectionPreview(book, sec, pvHost, function(){ sec.title = title.value.trim(); sec.foot = foot.value.trim(); return BS.poemHTML(ta.value); });
  function count(){
    var lines = ta.value.split('\n').filter(function(x){ return x.trim(); }).length;
    info.textContent = d.mode === 'pair' ? U.num(Math.ceil(lines / 2))+' '+T('بیتونه','couplets')+' · '+U.num(lines)+' '+T('مصرعې','lines')+(lines % 2 ? ' — '+T('وروستی بیت یوه مصرع لري','the last couplet has one line') : '') : U.num(lines)+' '+T('کرښې','lines');
    info.textContent += dirty ? '' : ' · '+T('خوندي','saved');
  }
  function flush(){
    clearTimeout(saveT); if(!dirty) return;
    var html = BS.poemHTML(ta.value);
    sec.title = title.value.trim(); sec.foot = foot.value.trim(); sec.first = BS.poemFirstLine(html);
    BS.snapshot(book, sec, html);
    BS.setContent(book, sec, html); U.cur.pv = null; BS.saveBook(book); dirty = false; count();
  }
  function changed(){ dirty = true; count(); clearTimeout(saveT); saveT = setTimeout(flush, 900); pv.soon(); }
  [title, ta, foot].forEach(function(e){ e.addEventListener('input', changed); });
  U.leave = function(){ flush(); pv.stop(); }; U._flushEditor = flush;
  function addNext(){
    flush();
    if(!ta.value.trim()){ U.toast(T('لومړی دا شعر ولیکئ یا کاپي کړئ','Write or paste this poem first')); return; }
    var nx = BS.addItem(book, sec); U.touch(true); pv.stop(); U.leave = null;
    U.toast(T('نوې پاڼه — همدا بڼه','New page — same look'));
    U.pop(); U.openSection(nx.id);
  }
  function more(){
    var list = book.sections.filter(function(s){ return s.type === 'poem'; }), i = list.indexOf(sec), items = [];
    if(i > 0) items.push({icon:'up', label:T('مخکینی شعر','Previous poem'), fn:function(){ flush(); pv.stop(); U.pop(); U.openSection(list[i-1].id); }});
    if(i < list.length - 1) items.push({icon:'down', label:T('بل شعر','Next poem'), fn:function(){ flush(); pv.stop(); U.pop(); U.openSection(list[i+1].id); }});
    items.push({icon:'undo', label:T('پخوانۍ نسخې','Earlier versions'), fn:function(){ flush(); U.historySheet(book, sec, function(){ U.redraw(); }); }});
    items.push({icon:'note', label:T('شخصي یادښت (نه چاپېږي)','Private note (not printed)'), fn:function(){ U.prompt(T('شخصي یادښت','Private note'), sec.notes || '', {multi:true}).then(function(v){ if(v != null){ sec.notes = v; U.touch(true); } }); }});
    items.push({icon:'trash', danger:true, label:T('دا شعر پاک کړه','Delete this poem'), fn:function(){
      U.confirm(T('شعر پاک شي؟','Delete this poem?'), T('دا شعر او متن یې به پاک شي. دا کار بېرته نه راګرځي.','This poem and its text will be removed. This cannot be undone.'), T('هو، پاک یې کړه','Yes, delete'), true).then(function(ok){ if(!ok) return; dirty = false; pv.stop(); U.leave = null; BS.dropContent(book, sec); book.sections = book.sections.filter(function(x){ return x !== sec; }); U.touch(true); U.back(); });
    }});
    U.menu(T('شعر','Poem'), items);
  }
  sc.body.appendChild(U.doneBar(book, sec, {before:flush}));
  sc.body.appendChild(h('div', {class:'card'}, [
    h('label', {class:'f'}, [h('span', {text:T('سرلیک','Title')}), title]),
    h('label', {class:'f'}, [h('span', {text:T('د شعر متن — ولیکئ یا خپل چمتو متن دلته کاپي (Paste) کړئ','The poem — type it, or paste your prepared text here')}), ta]), info,
    h('label', {class:'f', style:'margin-top:8px'}, [h('span', {text:T('د پای کرښه','Closing line')}), foot])]));
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:10px 0'}, [
    btn(T('زیات کړه — بل شعر په همدې بڼه','ADD — next poem in the same look'), 'gold block addbtn', addNext, 'plus')]));
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:0 0 10px'}, [
    btn(T('بڼه: ','Look: ')+L(d.name), 'ghost sm', function(){ flush(); U.styleSheet(book, sec, function(){ U.redraw(); }); }, 'palette')]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('دا پاڼه په کتاب کې داسې ښکاري','How this page looks in the book')}));
  sc.body.appendChild(pvHost);
  count(); pv.now();
};

/* paste a whole collection: poems separated by *** or three blank lines */
U.pasteMany = function(book){
  var ta = h('textarea', {class:'t poemta', dir:book.dir, style:'min-height:240px', placeholder:T('# د لومړي شعر سرلیک\nلومړۍ مصرع\nدویمه مصرع\n\n***\n\n# د دویم شعر سرلیک\n…','# Title of the first poem\nFirst line\nSecond line\n\n***\n\n# Title of the second poem\n…')}), info = h('p', {class:'hint'});
  ta.addEventListener('input', function(){ var n = BS.splitPoems(ta.value).length; info.textContent = U.num(n)+' '+T('شعرونه وموندل شول','poems found'); });
  U.modal(T('ډېر شعرونه یوځای','Many poems at once'), [
    h('p', {class:'hint', text:T('خپل ټول شعرونه دلته کاپي کړئ. د هرو دوو شعرونو ترمنځ *** (درې ستوري) یا درې تشې کرښې پرېږدئ. که یوه کرښه په # پیل شي، هغه د شعر سرلیک دی. هر شعر به خپله پاڼه ومومي — ټول په ګډه بڼه.','Paste all your poems here. Put *** (three stars) or three blank lines between two poems. A line starting with # is the poem’s title. Every poem gets its own page — all in the shared look.')}),
    btn(T('له TXT فایل څخه','From a TXT file'), 'ghost sm', function(){ BS.native.pickText().then(function(t){ if(t != null){ ta.value = t; ta.dispatchEvent(new Event('input')); } }); }, 'upload'), ta, info
  ], [[T('لغوه','Cancel'), 'ghost'], [T('شعرونه زیات کړه','Add the poems'), 'gold', function(){
    var list = BS.splitPoems(ta.value); if(!list.length){ U.toast(T('شعر ونه موندل شو','No poem found')); return false; }
    var last = null, items = book.sections.filter(function(s){ return s.type === 'poem'; });
    /* an empty first page left by the wizard is filled first */
    var empty = items.filter(function(s){ return !s.words && !s.title; });
    list.forEach(function(p, i){
      var s = empty.shift() || BS.addItem(book, last && last.type === 'poem' ? last : null, 'poem'), html = BS.poemHTML(p.text);
      s.title = p.title || ''; s.first = BS.poemFirstLine(html); BS.setContent(book, s, html); last = s;
    });
    U.touch(true); U.toast(U.num(list.length)+' '+T('شعرونه زیات شول','poems added')); U.redraw();
  }]]);
};

/* ---------- table of contents: automatic ---------- */
U.tocScreen = function(secId){
  var book = U.cur.book, sec = secById(book, secId); if(!sec){ U.back(); return; }
  U.leave = null;
  var sc = U.screen({title:T('لړلیک','Table of contents'), sub:T('پخپله جوړېږي','Built automatically'), actions:[ib('palette', T('بڼه','Style'), function(){ U.styleSheet(book, sec, function(){ U.redraw(); }); })]});
  sc.body.appendChild(U.doneBar(book, sec));
  var title = U.field(T('د لړلیک سرلیک','Heading of the contents page'), sec.title, function(v){ sec.title = v.trim(); U.touch(); pv.soon(); }, {ph:L(BS.SECTIONS.toc.name)});
  var hasPoems = book.sections.some(function(s){ return s.type === 'poem'; });
  sc.body.appendChild(h('div', {class:'card'}, [
    h('p', {class:'hint', text:T('لړلیک پخپله ستاسو د برخو له نومونو او د مخونو له شمېرو جوړېږي. هر ځل چې کتاب بدل شي، دا هم نوی کېږي — تاسو هېڅ شی په لاس نه لیکئ.','The contents page is built from your section names and their page numbers. It is rebuilt whenever the book changes — you type nothing by hand.')}), title,
    hasPoems ? U.ctl(T('شعرونه په لړلیک کې','Poems in contents'), U.toggle(book.tocPoems !== false, function(v){ book.tocPoems = v; U.touch(true); pv.soon(); })) : null]));
  var host = h('div', {class:'secpv'}), pv = sectionPreview(book, sec, host, null);
  /* the contents needs the whole book to know the page numbers */
  pv.now = pv.soon = function(){
    host.innerHTML = ''; host.appendChild(h('p', {class:'hint keep', style:'text-align:center', text:T('لړلیک چمتو کېږي…','Preparing the contents…')}));
    U.paginateCur().then(function(r){
      if(!host.parentNode) return; host.innerHTML = '';
      var pages = r.pages.filter(function(p){ return p._sec && p._sec.type === 'toc'; }), W = Math.min(host.clientWidth || 300, 360);
      pages.slice(0, 4).forEach(function(p){ host.appendChild(U.scaled(book, p.cloneNode(true), pages.length > 1 ? Math.floor(W / 2) - 6 : W)); });
      host.appendChild(h('p', {class:'hint keep', style:'text-align:center;margin:4px 0 0', text:U.num(r.toc.length)+' '+T('کرښې','entries')+' · '+U.num(pages.length)+' '+T('مخونه','pages')}));
    }, function(){});
  };
  sc.body.appendChild(h('h3', {class:'sec', text:T('اوسنی لړلیک','The contents as it stands')})); sc.body.appendChild(host);
  pv.now();
};

/* ---------- half title / title page: built from the book's details ---------- */
U.titleScreen = function(secId){
  var book = U.cur.book, sec = secById(book, secId); if(!sec){ U.back(); return; }
  U.leave = null;
  var def = BS.SECTIONS[sec.type], host = h('div', {class:'secpv'}), pv = sectionPreview(book, sec, host, null);
  var sc = U.screen({title:L(def.name), sub:T('د کتاب له معلوماتو جوړېږي','Built from the book details'), actions:[ib('palette', T('بڼه','Style'), function(){ U.styleSheet(book, sec, function(){ U.redraw(); }); })]});
  function f(label, key, o){ return U.field(label, book[key], function(v){ book[key] = v; U.touch(); pv.soon(); }, o); }
  sc.body.appendChild(U.doneBar(book, sec));
  sc.body.appendChild(h('div', {class:'card'}, [def.guide ? h('p', {class:'hint', text:L(def.guide)}) : null,
    f(T('د کتاب نوم','Book title'), 'title'), sec.type === 'titlepage' ? f(T('لاندې‌سرلیک','Subtitle'), 'subtitle') : null, sec.type === 'titlepage' ? f(T('د لیکوال نوم','Author name'), 'author') : null,
    sec.type === 'titlepage' ? f(T('خپرندوی','Publisher'), 'publisher') : null, sec.type === 'titlepage' ? f(T('ښار','City'), 'city') : null, sec.type === 'titlepage' ? f(T('د چاپ کال','Year'), 'year', {dir:'ltr'}) : null]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('دا پاڼه په کتاب کې داسې ښکاري','How this page looks in the book')})); sc.body.appendChild(host);
  pv.now();
};

/* ---------- book information / copyright page: a form, printed only where filled ---------- */
U.infoScreen = function(secId){
  var book = U.cur.book, sec = secById(book, secId); if(!sec){ U.back(); return; }
  U.leave = null;
  if(!book.info) book.info = {};
  var host = h('div', {class:'secpv'}), pv = sectionPreview(book, sec, host, null);
  var sc = U.screen({title:L(BS.SECTIONS.copyright.name), sub:T('د چاپ کال، لیکوال، خپرندوی، مطبعه…','Print year, author, publisher, press…'), actions:[ib('palette', T('بڼه','Style'), function(){ U.styleSheet(book, sec, function(){ U.redraw(); }); })]});
  sc.body.appendChild(U.doneBar(book, sec));
  var card = h('div', {class:'card'}, [h('p', {class:'hint', text:T('یوازې هغه څه ډک کړئ چې لرئ یې — تشې کرښې نه چاپېږي. ISBN اختیاري دی.','Fill in only what you have — empty lines are not printed. The ISBN is optional.')})]);
  BS.INFO_FIELDS.forEach(function(fd){
    var k = fd[0], top = fd[2] === 'book';
    card.appendChild(U.field(L(fd[1]), BS.infoValue(book, k), function(v){ if(top) book[k] = v; else book.info[k] = v; U.touch(); pv.soon(); }, {multi:k === 'rights', dir:(k === 'isbn' || k === 'year') ? 'ltr' : null}));
    if(k === 'rights') card.appendChild(btn(T('د حقوقو عادي متن کېږده','Use the standard rights text'), 'ghost sm', function(){ book.info.rights = BS.RIGHTS[book.lang === 'en' ? 'en' : 'ps'] || BS.RIGHTS.ps; U.touch(true); U.redraw(); }));
  });
  card.appendChild(U.ctl(T('ځای','Position'), U.chips([['top', T('پاس','Top')], ['mid', T('منځ','Middle')], ['bot', T('لاندې','Bottom')]], sec.vpos || 'top', function(v){ sec.vpos = v; U.touch(true); pv.now(); })));
  sc.body.appendChild(card);
  sc.body.appendChild(h('div', {class:'btnrow', style:'margin:10px 0'}, [btn(sec.words ? T('اضافي متن سم کړه','Edit the extra text') : T('اضافي متن ولیکه (اختیاري)','Add extra text (optional)'), 'ghost', function(){ U.go(function(){ U.editor(sec.id); }); }, 'pen')]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('دا پاڼه په کتاب کې داسې ښکاري','How this page looks in the book')})); sc.body.appendChild(host);
  pv.now();
};

/* ---------- per-section style: this one only / the shared look / explicit apply-to-all ---------- */
U.styleSheet = function(book, sec, onDone, forceScope){
  var item = BS.isItem(sec), poem = sec.type === 'poem', scope = forceScope || (item ? (sec.own ? 'own' : 'all') : 'own'), changed = false, box = h('div'), m;
  var word = itemWord(book, sec.type);
  function set(patch){ BS.setStyle(book, sec, patch, item ? scope : 'own'); if(patch.font) U.fontUsed(patch.font); if(patch.headFont) U.fontUsed(patch.headFont); changed = true; U.cur.pv = null; BS.saveBook(book); draw(); }
  function draw(){
    var st = BS.effStyle(book, sec), d = BS.poemDesign(st.design), kids = [];
    if(item && !forceScope){
      kids.push(h('label', {class:'f'}, [h('span', {text:T('دا بدلون د چا لپاره دی؟','Who is this change for?')}), U.chips([['all', T('ټول '+(poem ? 'شعرونه' : word)+' (ګډه بڼه)','Every '+word+' (shared look)')], ['own', T('یوازې دا یو','Only this one')]], scope, function(v){
        scope = v; if(v === 'own' && !sec.own){ BS.setStyle(book, sec, {}, 'own'); changed = true; BS.saveBook(book); } draw(); })]));
      kids.push(h('p', {class:'hint', text:scope === 'all' ? T('هر بدلون پر ټولو هغو '+(poem ? 'شعرونو' : word)+' لګېږي چې ځانګړې بڼه نه لري — زاړه او نوي دواړه.','Every change applies to all '+word+'s without a look of their own — existing and new ones alike.') : T('دا یو له ګډې بڼې بېل دی. نور هېڅ نه بدلېږي.','This one is separate from the shared look. Nothing else changes.')}));
      if(sec.own) kids.push(h('div', {class:'btnrow', style:'margin-bottom:8px'}, [
        btn(T('بېرته ګډې بڼې ته','Back to the shared look'), 'ghost sm', function(){ BS.resetStyle(book, sec); scope = 'all'; changed = true; BS.saveBook(book); U.toast(T('ځانګړې بڼه لرې شوه','Own look removed')); draw(); }, 'undo'),
        btn(T('دا بڼه ټولو ته ورکړه','Give this look to all'), 'ghost sm', function(){ U.confirm(T('ټولو ته ورکړل شي؟','Give it to all?'), T('د دې یو بڼه به د ټولو '+(poem ? 'شعرونو' : word)+' ګډه بڼه شي.','This one’s look becomes the shared look of every '+word+'.'), T('هو','Yes')).then(function(ok){ if(!ok) return; BS.applyStyleToItems(book, sec); scope = 'all'; changed = true; BS.saveBook(book); draw(); }); }, 'check')]));
    } else if(forceScope){
      kids.push(h('p', {class:'hint', text:T('دا ګډه بڼه ده: پر ټولو هغو '+(poem ? 'شعرونو' : word)+' لګېږي چې ځانګړې بڼه نه لري.','This is the shared look: it applies to every '+word+' without a look of its own.')}));
    } else {
      kids.push(h('p', {class:'hint', text:T('دا بڼه یوازې د همدې برخې ده او همداسې پاتې کېږي. نورې برخې نه بدلېږي.','This look belongs to this section only and stays with it. Other sections do not change.')}));
    }
    if(poem){
      var tiles = h('div', {class:'tiles dz'});
      if(U.designStrip) tiles = U.designStrip(d.id, function(id){ var p = BS.poemDefaults(id); set({design:id, ptitle:p.ptitle, vcenter:p.vcenter, newPage:p.newPage, endOrn:p.endOrn}); }, {book:book, sec:sec, grid:true, scope:function(){ return item ? scope : 'own'; }});
      else BS.POEM_DESIGNS.forEach(function(x){ tiles.appendChild(h('button', {class:'tile'+(x.id === d.id ? ' on' : ''), onclick:function(){ var p = BS.poemDefaults(x.id); set({design:x.id, ptitle:p.ptitle, vcenter:p.vcenter, newPage:p.newPage, endOrn:p.endOrn}); }}, [h('span', {class:'dzi dz-'+x.id+' dm-'+x.mode}, [h('i'), h('i'), h('i'), h('i')]), h('b', {text:L(x.name)})])); });
      kids.push(h('label', {class:'f'}, [h('span', {text:T('ډیزاین','Design')+' ('+U.num(BS.POEM_DESIGNS.length)+')'}), tiles]));
      kids.push(h('div', {class:'card'}, [
        U.ctl(T('د سرلیک بڼه','Title style'), U.select(BS.POEM_TITLES.map(function(x){ return [x.id, L(x.name)]; }), st.ptitle, function(v){ set({ptitle:v}); })),
        U.ctl(T('د بیتونو واټن','Couplet spacing'), U.stepper(st.gap == null ? 0.35 : st.gap, 0, 2, 0.05, function(v){ return U.num(Math.round(v * 100) / 100); }, function(v){ set({gap:Math.round(v * 100) / 100}); })),
        U.ctl(T('تخلص روښانه','Highlight takhallus'), U.toggle(!!st.takh, function(v){ set({takh:v}); }), book.takhallus ? book.takhallus : T('تخلص د کتاب په معلوماتو کې ولیکئ','set the pen-name in the book details')),
        U.ctl(T('د پاڼې په منځ کې','Centre on page'), U.toggle(!!st.vcenter, function(v){ set({vcenter:v}); })),
        U.ctl(T('هر شعر په نوې پاڼه','Each poem on a new page'), U.toggle(st.newPage !== false, function(v){ set({newPage:v}); }), T('که بند وي، لنډ شعرونه په یوه پاڼه کې راځي','off = short poems share a page')),
        U.ctl(T('د شعر په پای کې ګلکاري','Ornament at the end of the poem'), U.toggle(!!st.endOrn, function(v){ set({endOrn:v}); }))]));
    } else {
      kids.push(h('div', {class:'card'}, [
        U.ctl(T('د برخې د پیل بڼه','Opening style'), U.select([['', T('د کتاب په څېر','Same as the book')]].concat(BS.OPENS.map(function(o){ return [o.id, L(o.name)]; })), st.open || '', function(v){ set({open:v}); })),
        U.ctl(T('د متن برابرول','Text alignment'), U.select([['', T('د کتاب په څېر','Same as the book')], ['justify', T('دواړه خواوې','Justified')], ['start', T('پیل ته','To the start')], ['center', T('منځ','Centred')]], st.align || '', function(v){ set({align:v}); })),
        U.ctl(T('لومړۍ کرښه دننه','First-line indent'), U.select([['', T('د کتاب په څېر','Same as the book')], ['1', T('هو','Yes')], ['0', T('نه','No')]], st.indent == null || st.indent === '' ? '' : String(+st.indent), function(v){ set({indent:v === '' ? '' : +v}); }))]));
    }
    if(!BS.NO_TEXT || !BS.NO_TEXT[sec.type] || sec.type === 'part') kids.push(h('div', {class:'card'}, [U.ctl(T('سرلیک چاپ شي','Print the title'), U.toggle(!sec.hideTitle, function(v){ sec.hideTitle = !v; changed = true; U.cur.pv = null; BS.saveBook(book); }))]));
    kids.push(h('div', {class:'card'}, [
      U.ctl(T('د متن فونټ','Text font'), U.select(U.fontOpts(['', T('د کتاب فونټ','Book font')]), st.font || '', function(v){ set({font:v}); })),
      U.ctl(T('د سرلیک فونټ','Heading font'), U.select(U.fontOpts(['', T('د کتاب فونټ','Book font')]), st.headFont || '', function(v){ set({headFont:v}); })),
      U.ctl(T('د لیک اندازه','Text size'), U.stepper(+st.fsAdj || 0, -4, 8, 0.5, function(v){ return (v > 0 ? '+' : '')+U.num(v)+' pt'; }, function(v){ set({fsAdj:v}); }), T('د کتاب د اندازې په پرتله','relative to the book size')),
      U.ctl(T('د کرښو واټن','Line spacing'), U.stepper(+st.lhAdj || 0, -0.6, 1.2, 0.05, function(v){ return (v > 0 ? '+' : '')+U.num(Math.round(v * 100) / 100); }, function(v){ set({lhAdj:Math.round(v * 100) / 100}); })),
      U.ctl(T('ګلکاري','Ornament'), U.select([['', T('د کتاب په څېر','Same as the book')]].concat(BS.ORNS.filter(function(o){ return o.id !== 'none'; }).map(function(o){ return [o.id, L(o.name)]; })), st.orn || '', function(v){ set({orn:v}); })),
      U.ctl(T('د سرلیک رنګ','Heading colour'), h('div', {style:'display:flex;gap:8px;align-items:center'}, [
        h('button', {class:'dot', style:'background:'+(st.accent || book.accent), 'aria-label':T('رنګ وټاکه','Pick a colour'), onclick:function(){ U.pickColor(T('د سرلیک رنګ','Heading colour'), st.accent || book.accent).then(function(c){ if(c) set({accent:c}); }); }}),
        st.accent ? btn(T('د کتاب رنګ','Book colour'), 'ghost sm', function(){ set({accent:''}); }) : null]))]));
    if(!item) kids.push(h('div', {class:'btnrow'}, [
      btn(T('عادي بڼې ته یې وګرځوه','Reset to the book’s look'), 'ghost sm', function(){ sec.style = {}; changed = true; U.cur.pv = null; BS.saveBook(book); draw(); }, 'undo'),
      btn(T('ټولو ته یې ورکړه','Apply to all'), 'ghost sm', function(){
        U.confirm(T('ټولو برخو ته ورکړل شي؟','Apply to all sections?'), T('د دې برخې فونټ، اندازه، برابرول او ګلکاري به ټولو نورو برخو ته ورکړل شي. د نورو برخو اوسنۍ ځانګړې بڼې به بدلې شي.','This section’s font, size, alignment and ornament will be given to every other section. Their current own looks will be replaced.'), T('هو، ټولو ته','Yes, to all')).then(function(ok){ if(!ok) return; BS.applyStyleToAll(book, sec); changed = true; U.cur.pv = null; BS.saveBook(book); U.toast(T('ټولو برخو ته ورکړل شوه','Applied to all sections')); }); }, 'check')]));
    box.innerHTML = ''; kids.forEach(function(k){ if(k) box.appendChild(k); });
  }
  draw();
  m = U.modal(poem ? T('د شعر بڼه','Poem style') : T('د برخې بڼه','Section style')+' — '+U.secName(book, sec), box, [[T('سمه ده','Done'), 'gold']], {onClose:function(){ if(changed && onDone) onDone(); }});
};

/* ---------- earlier versions of a section (snapshots) ---------- */
U.historySheet = function(book, sec, onRestore){
  var list = BS.snapshots(book, sec), box = h('div');
  if(!list.length) box.appendChild(h('p', {class:'hint', text:T('لا هېڅ پخوانۍ نسخه نشته. کله چې لیکئ، سټوډیو هر څو دقیقې وروسته یوه نسخه ساتي (تر ۶ پورې).','No earlier version yet. While you write, the studio keeps a version every few minutes (up to 6).')}));
  list.forEach(function(sn, i){
    box.appendChild(h('div', {class:'fontrow'}, [h('div', {class:'grow'}, [h('b', {text:U.num(BS.fmtDate(sn.t))+' · '+new Date(sn.t).toTimeString().slice(0, 5)}), h('small', {text:U.num(sn.words || 0)+' '+T('کلمې','words')+' — '+BS.textOf(sn.html).slice(0, 70)})]),
      btn(T('بېرته یې راوړه','Restore'), 'sm ghost', function(){ U.confirm(T('دا نسخه بېرته راشي؟','Restore this version?'), T('اوسنی متن به لومړی د یوې نسخې په توګه وساتل شي، بیا به دا زړه نسخه د هغه ځای ونیسي.','The current text is first kept as a version, then this older version takes its place.'), T('هو','Yes')).then(function(ok){ if(!ok) return; BS.restoreSnapshot(book, sec, i); if(sec.type === 'poem') sec.first = BS.poemFirstLine(BS.getContent(book, sec)); U.cur.pv = null; BS.saveBook(book); m.close(); U.toast(T('بېرته راوړل شوه','Restored')); if(onRestore) onRestore(); }); })]));
  });
  var m = U.modal(T('پخوانۍ نسخې','Earlier versions'), box, [[T('وتړه','Close'), 'ghost']]);
};

/* ---------- editorial checks: suggestions only ---------- */
U.checksScreen = function(){
  var book = U.cur.book; U.leave = null;
  var list = BS.checkBook(book), sc = U.screen({title:T('د کتاب کتنه','Book check'), sub:U.num(list.length)+' '+T('وړاندیزونه','suggestions')});
  sc.body.appendChild(h('div', {class:'guide', text:T('دا یوازې وړاندیزونه دي. سټوډیو ستاسو متن پخپله نه بدلوي؛ پرېکړه ستاسو ده.','These are suggestions only. The studio never changes your text by itself; the decision is yours.')}));
  if(!list.length) sc.body.appendChild(h('div', {class:'card'}, h('b', {text:T('هېڅ ستونزه ونه موندل شوه.','Nothing to report.')})));
  var pl = h('div', {class:'plist'});
  list.forEach(function(c){
    pl.appendChild(h('div', {class:'pr'}, [h('span', {class:'st st-'+(c.sev === 'high' ? 'warn' : c.sev === 'mid' ? 'doing' : 'todo')}), h('button', {class:'mid', onclick:function(){ if(c.sec) U.openSection(c.sec); else if(c.sev === 'low'){ U.cur.tab = 'cover'; U.back(); } else U.bookDetails(); }}, [h('b', {text:c.text}), c.sec && secById(book, c.sec) ? h('small', {text:U.secName(book, secById(book, c.sec))}) : null])]));
  });
  sc.body.appendChild(pl);
};

/* ---------- export centre (inside the book) ---------- */
U.exportTab = function(sc, book){
  var o = U.cur.exp || (U.cur.exp = {scope:'all', cover:true, preset:'design', only:{}});
  var on = book.sections.filter(function(s){ return s.on; });
  function onlyMap(){ if(o.scope === 'all') return null; var m = {}; on.forEach(function(s){ if(o.only[s.id]) m[s.id] = 1; }); return m; }
  function preset(){
    if(o.preset === 'design') return null;
    var b = BS.clone(book); b.id = book.id;
    if(o.preset === 'print'){ b.mi = Math.max(b.mi, (b.mo || 15) + 6); b.paper = '#ffffff'; }
    if(o.preset === 'manuscript'){ b.fs = Math.max(b.fs, 13); b.lh = Math.max(b.lh, 2.3); b.frame = 'none'; b.paper = '#ffffff'; b.indent = true; }
    return b;
  }
  sc.body.appendChild(h('h3', {class:'sec', text:T('PDF','PDF')}));
  var selCard = null;
  if(o.scope === 'some'){
    selCard = h('div', {class:'plist', style:'margin:8px 0'});
    on.forEach(function(s){ selCard.appendChild(h('div', {class:'pr'}, [h('div', {class:'mid'}, [h('b', {text:U.secName(book, s)})]), U.toggle(!!o.only[s.id], function(v){ o.only[s.id] = v; })])); });
  }
  sc.body.appendChild(h('div', {class:'card'}, [
    h('label', {class:'f'}, [h('span', {text:T('څه شی صادر شي؟','What to export?')}), U.chips([['all', T('ټول کتاب','The whole book')], ['some', T('ټاکلې برخې','Selected sections')]], o.scope, function(v){ o.scope = v; if(v === 'some' && !Object.keys(o.only).length) on.forEach(function(s){ o.only[s.id] = true; }); U.redraw(); })]),
    selCard,
    U.ctl(T('له پوښ سره','Include the cover'), U.toggle(o.cover, function(v){ o.cover = v; })),
    h('label', {class:'f'}, [h('span', {text:T('بڼه','Preset')}), U.chips([['design', T('لکه څنګه چې ډیزاین شوی','As designed (reader)')], ['print', T('د چاپ لپاره','For print')], ['manuscript', T('مسوده','Manuscript')]], o.preset, function(v){ o.preset = v; U.redraw(); })]),
    h('p', {class:'hint', text:o.preset === 'print' ? T('سپین کاغذ او د شیرازې خوا ته پراخه حاشیه. د پاڼې اندازه او نورې حاشیې همغه دي چې په «ډیزاین» کې مو ټاکلې.','White paper and a wider margin on the binding side. Page size and the other margins are the ones chosen under Design.') : o.preset === 'manuscript' ? T('لوی لیک او پراخ کرښیز واټن — د کتنې او سمون لپاره.','Larger type and wide line spacing — for reviewing and correcting.') : T('کټ مټ هغسې چې په «کتنه» کې یې وینئ.','Exactly what you see under Preview.')}),
    btn(T('PDF جوړ کړه','Make the PDF'), 'gold block', function(){
      var only = onlyMap(); if(only && !Object.keys(only).length){ U.toast(T('لږ تر لږه یوه برخه وټاکئ','Choose at least one section')); return; }
      U.flushBook(); U.exportPdf({book:preset(), only:only, noCover:!o.cover});
    }, 'pdf')]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('نور فایلونه','Other files')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    h('p', {class:'hint', text:T('ساده متن (TXT) یوازې ستاسو لیکنه لري. ویب‌پاڼه (HTML) په هر براوزر او Word کې پرانیستل کېږي. د بېک‌اپ فایل ټول کتاب له ډیزاین سره ساتي.','Plain text (TXT) holds your writing only. A web page (HTML) opens in any browser and in Word. The backup file keeps the whole book with its design.')}),
    btn(T('ساده متن (TXT)','Plain text (TXT)'), 'block', function(){ U.flushBook(); BS.native.saveText(U.safeName(book.title)+'.txt', 'text/plain', BS.exportText(book, {only:onlyMap()})).then(function(ok){ U.toast(ok ? T('TXT خوندي شو','TXT saved') : T('خوندي نه شو','Not saved')); }); }, 'download'),
    btn(T('ویب‌پاڼه (HTML)','Web page (HTML)'), 'block', function(){ U.flushBook(); BS.native.saveText(U.safeName(book.title)+'.html', 'text/html', BS.exportHTML(book, {only:onlyMap()})).then(function(ok){ U.toast(ok ? T('HTML خوندي شو','HTML saved') : T('خوندي نه شو','Not saved')); }); }, 'download'),
    btn(T('د دې کتاب بېک‌اپ فایل','Backup file of this book'), 'ghost block', function(){ U.flushBook(); U.exportBook(book.id); }, 'download')]));
  sc.body.appendChild(h('p', {class:'hint', style:'margin:10px 4px 24px', text:T('EPUB او DOCX په دې نسخه کې نشته.','EPUB and DOCX are not in this version.')}));
};
})();
