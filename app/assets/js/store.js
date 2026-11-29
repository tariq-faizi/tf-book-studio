/* Book Studio — storage, native bridge wrappers, book model. */
(function(){
'use strict';
var BS = window.BS;
var A = window.Android || null;   // Java bridge (absent in a desktop browser / tests)
BS.isAndroid = !!A;

/* ---------- key-value store: files in app storage on Android, localStorage elsewhere ---------- */
var mem = {};
var ls = null; try{ ls = window.localStorage; ls.setItem('__t','1'); ls.removeItem('__t'); }catch(e){ ls = null; }
BS.kv = {
  get: function(k){ if(A) { var v = A.kvGet(k); return v === undefined ? null : v; } if(ls){ return ls.getItem('bs:'+k); } return (k in mem) ? mem[k] : null; },
  set: function(k, v){ if(A) return !!A.kvSet(k, v); if(ls){ try{ ls.setItem('bs:'+k, v); return true; }catch(e){ mem[k]=v; return true; } } mem[k]=v; return true; },
  del: function(k){ if(A) { A.kvDel(k); return; } if(ls) ls.removeItem('bs:'+k); delete mem[k]; },
  keys: function(prefix){
    var out = [], i, k;
    if(A){ try{ return JSON.parse(A.kvKeys(prefix||'')); }catch(e){ return []; } }
    if(ls){ for(i=0;i<ls.length;i++){ k = ls.key(i); if(k.indexOf('bs:'+(prefix||''))===0) out.push(k.slice(3)); } }
    for(k in mem) if(k.indexOf(prefix||'')===0 && out.indexOf(k)<0) out.push(k);
    return out;
  },
  getJSON: function(k, dflt){ var v = BS.kv.get(k); if(v == null || v === '') return dflt; try{ return JSON.parse(v); }catch(e){ return dflt; } },
  setJSON: function(k, o){ return BS.kv.set(k, JSON.stringify(o)); }
};

/* ---------- helpers ---------- */
BS.uid = function(){ return Date.now().toString(36) + Math.floor(Math.random()*1e6).toString(36); };
BS.esc = function(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
BS.textOf = function(html){ var d = document.createElement('template'); d.innerHTML = html || ''; var c = d.content || d; return (c.textContent || '').replace(/\u00a0/g,' '); };
BS.countWords = function(html){ var t = BS.textOf(String(html||'').replace(/<(?!\/?(b|i|u|em|strong|sup|font|a)\b)/gi, ' <')).trim(); if(!t) return 0; return t.split(/\s+/).length; };
BS.today = function(){ var d = new Date(); function p(n){ return n<10?'0'+n:''+n; } return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); };
BS.fmtDate = function(ts){ var d = new Date(ts); function p(n){ return n<10?'0'+n:''+n; } return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate()); };
BS.clone = function(o){ return JSON.parse(JSON.stringify(o)); };

/* remove anything executable from HTML that comes from outside (backups, paste) */
BS.cleanHTML = function(html){
  var t = document.createElement('template'); t.innerHTML = html || '';
  var root = t.content || t, bad = root.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input,button,textarea,select,video,audio,svg,base');
  var i, j, el, at, nm, val;
  for(i=0;i<bad.length;i++) if(bad[i].parentNode) bad[i].parentNode.removeChild(bad[i]);
  var all = root.querySelectorAll('*');
  for(i=0;i<all.length;i++){
    el = all[i]; at = el.attributes;
    for(j=at.length-1;j>=0;j--){
      nm = at[j].name.toLowerCase(); val = at[j].value || '';
      if(nm.indexOf('on')===0) el.removeAttribute(at[j].name);
      else if((nm==='href'||nm==='src'||nm==='xlink:href') && !(nm==='src' && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(val)) && !(nm==='href' && el.tagName==='A' && /^https?:\/\/[^\s"'<>]+$/i.test(val))) el.removeAttribute(at[j].name);
      else if(nm==='style' && /url\s*\(|expression|@import/i.test(val)) el.removeAttribute(at[j].name);
    }
  }
  var w = document.createElement('div'); w.appendChild(root.cloneNode ? root.cloneNode(true) : root); return w.innerHTML;
};

/* ---------- settings + library index ---------- */
BS.settings = BS.kv.getJSON('settings', {lang:'ps', theme:'auto'});
BS.saveSettings = function(){ BS.kv.setJSON('settings', BS.settings); };
BS.uiLang = BS.settings.lang || 'ps';

BS.lib = {
  list: function(){ return BS.kv.getJSON('lib', []); },
  save: function(l){ BS.kv.setJSON('lib', l); },
  touch: function(book, words){
    var l = BS.lib.list(), i, e = null;
    for(i=0;i<l.length;i++) if(l[i].id===book.id) e = l[i];
    if(!e){ e = {id:book.id}; l.unshift(e); }
    e.title = book.title; e.author = book.author; e.updated = book.updated; e.lang = book.lang; e.dir = book.dir;
    if(words != null) e.words = words;
    e.page = book.page; e.cover = BS.coverLite(book);
    e.kind = book.kind || book.genre; e.status = book.status || 'draft';
    if(BS.progress){ var pr = BS.progress(book); e.done = pr.done; e.total = pr.total; }
    var st = (book.stats || {})[BS.today()]; e.day = st ? {d:BS.today(), w:Math.max(0, (st.end||0) - (st.start||0))} : null;
    BS.lib.save(l);
  },
  remove: function(id){ BS.lib.save(BS.lib.list().filter(function(e){ return e.id !== id; })); },
  /* rebuild the index from the stored books if it was lost */
  repair: function(){
    var l = BS.lib.list(), ids = {}, changed = false;
    l.forEach(function(e){ ids[e.id] = 1; });
    BS.kv.keys('b_').forEach(function(k){
      var id = k.slice(2); if(ids[id]) return;
      var b = BS.kv.getJSON(k, null); if(!b || !b.id) return;
      l.push({id:b.id, title:b.title, author:b.author, updated:b.updated||Date.now(), lang:b.lang, dir:b.dir, page:b.page, words:0, cover:BS.coverLite(b)}); changed = true;
    });
    if(changed) BS.lib.save(l);
    return l;
  }
};
/* cover settings small enough for the library index (image replaced by its thumbnail) */
BS.coverLite = function(book){
  var c = BS.clone(book.cover || {}); c.title = book.title; c.subtitle = book.subtitle; c.author = book.author;
  c.headFont = book.headFont; c.bodyFont = book.bodyFont;
  if(c.thumb) c.img = '';
  return c;
};

/* ---------- book model ---------- */
BS.newSection = function(type, title){
  return {id:'s'+BS.uid(), type:type, title:title || '', on:true, notes:'', words:0, font:'', fsAdj:0, done:false, style:{}, own:false};
};
BS.applyTemplate = function(book, tplId, keepCover){
  var t = BS.tplOf(tplId), pg;
  book.template = t.id; book.bodyFont = t.body; book.headFont = t.head; book.fs = t.fs; book.lh = t.lh;
  book.ink = t.ink; book.accent = t.accent; book.accent2 = t.accent2 || t.accent; book.paper = t.paper;
  book.open = t.open; book.orn = t.orn; book.indent = !!t.indent; book.frame = t.frame || 'none'; book.rule = !!t.rule;
  book.align = t.align || 'justify';
  if(!keepCover){
    var old = book.cover || {};
    book.cover = {layout:t.cover.layout, c1:t.cover.c1, c2:t.cover.c2, fg:t.cover.fg, accent:t.cover.accent, pattern:t.cover.pattern,
      bg:(t.cover.c1===t.cover.c2?'color':'gradient'), img:'', thumb:'', dim:45, titleFont:'', titleSize:100, subSize:100, authorSize:100, orn:true,
      publisher: old.publisher || '', back: old.back || ''};
  }
  return book;
};
BS.createBook = function(o){
  var lang = BS.langOf(o.lang), g = BS.genreOf(o.genre), pg = BS.pageOf(o.page), now = Date.now();
  var book = {id:'k'+BS.uid(), v:2, kind:g.id, kindName:o.kindName||'', audience:o.audience||'', desc:o.desc||'', takhallus:o.takhallus||'', info:{}, bodyStyle:{}, coverDone:false, status:'draft', title:o.title || BS.T('بې‌نومه کتاب','Untitled book'), subtitle:o.subtitle||'', author:o.author||'',
    publisher:o.publisher||'', city:o.city||'', year:o.year || String(new Date().getFullYear()),
    lang:lang.id, dir:lang.dir, genre:g.id, unit:g.unit, chapLabel:'ordinal', numerals: lang.native ? 'native' : 'latin',
    page:pg.id, mt:pg.m.t, mb:pg.m.b, mi:pg.m.i, mo:pg.m.o, pn:'center', header:true, parSpace:0,
    goalDaily:300, goalTotal:(o.target != null ? +o.target || 0 : 20000), stats:{}, created:now, updated:now, sections:[]};
  if(/^C:/.test(String(o.page||''))){ book.page = pg.id; }
  BS.applyTemplate(book, o.template || g.tpl);
  if(g.poem){ book.unit = 'poem'; book.bodyStyle = BS.poemDefaults(o.design || g.design); }
  var w = BS.BOOKWORDS[lang.id] || BS.BOOKWORDS.ps, st = BS.SEC_TITLES[lang.id] || BS.SEC_TITLES.ps, i, s;
  BS.FRONT_ORDER.forEach(function(tp){ s = BS.newSection(tp, st[tp] || ''); s.on = g.on.indexOf(tp) >= 0; book.sections.push(s); });
  for(i=1;i<=(o.chapters||g.n);i++) book.sections.push(BS.newSection(g.poem ? 'poem' : 'chapter', ''));
  BS.BACK_ORDER.forEach(function(tp){ s = BS.newSection(tp, st[tp] || ''); s.on = g.on.indexOf(tp) >= 0; book.sections.push(s); });
  return book;
};
BS.fillSugg = function(html, book){ return String(html||'').replace(/\{title\}/g, BS.esc(book.title||'')).replace(/\{author\}/g, BS.esc(book.author||'')).replace(/\{year\}/g, BS.num(book, book.year||'')); };
BS.saveBook = function(book){
  book.updated = Date.now();
  var words = 0; book.sections.forEach(function(s){ if(s.on) words += (s.words||0); });
  /* writing statistics: words at the start of each day */
  var d = BS.today(); book.stats = book.stats || {};
  if(!book.stats[d]){ var ks = Object.keys(book.stats).sort(); if(ks.length > 60) delete book.stats[ks[0]]; book.stats[d] = {start:words, end:words}; }
  book.stats[d].end = words;
  var ok = BS.kv.setJSON('b_'+book.id, book);
  BS.lib.touch(book, words);
  return ok;
};
BS.loadBook = function(id){
  var b = BS.kv.getJSON('b_'+id, null); if(!b) return null;
  if(!b.cover) BS.applyTemplate(b, b.template || 'classic');
  if(!b.stats) b.stats = {};
  return BS.migrate(b);
};
BS.secKey = function(book, sec){ return 's_'+book.id+'_'+sec.id; };
BS.getContent = function(book, sec){ return BS.kv.get(BS.secKey(book, sec)) || ''; };
BS.setContent = function(book, sec, html){ sec.words = BS.countWords(html); return BS.kv.set(BS.secKey(book, sec), html); };
BS.totalWords = function(book){ var w = 0; book.sections.forEach(function(s){ if(s.on) w += (s.words||0); }); return w; };
BS.todayWords = function(book){ var st = (book.stats||{})[BS.today()]; return st ? Math.max(0, BS.totalWords(book) - st.start) : 0; };
BS.deleteBook = function(id){
  BS.kv.keys('s_'+id+'_').forEach(function(k){ BS.kv.del(k); });
  BS.kv.keys('h_'+id+'_').forEach(function(k){ BS.kv.del(k); });
  BS.kv.del('b_'+id); BS.lib.remove(id);
};
/* a book as one portable object (used for backup, duplicate, share) */
BS.packBook = function(id){
  var b = BS.loadBook(id); if(!b) return null;
  var secs = {}; b.sections.forEach(function(s){ secs[s.id] = BS.getContent(b, s); });
  return {format:'bookstudio-book', version:1, app:BS.VERSION, exported:new Date().toISOString(), book:b, sections:secs};
};
BS.unpackBook = function(pack, keepTitle){
  if(!pack || pack.format !== 'bookstudio-book' || !pack.book || !pack.book.sections) throw new Error('bad file');
  var b = BS.clone(pack.book), old = b.id; b.id = 'k'+BS.uid(); b.created = Date.now();
  if(!keepTitle) b.title = b.title;
  b.title = String(b.title||''); b.author = String(b.author||'');
  b.sections = b.sections.filter(function(s){ return s && BS.SECTIONS[s.type]; });
  BS.migrate(b, function(s){ return (pack.sections||{})[s.id] || ''; });
  b.sections.forEach(function(s){
    var html = BS.cleanHTML((pack.sections||{})[s.id] || '');
    s.id = 's'+BS.uid(); s.title = String(s.title||''); s.notes = String(s.notes||'');
    BS.setContent(b, s, html);
  });
  if(b.cover && b.cover.img && !/^data:image\//.test(b.cover.img)) b.cover.img = '';
  if(b.cover && b.cover.thumb && !/^data:image\//.test(b.cover.thumb)) b.cover.thumb = '';
  BS.saveBook(b);
  return b;
};
BS.duplicateBook = function(id){
  var p = BS.packBook(id); if(!p) return null;
  p.book.title = p.book.title + ' — ' + BS.T('کاپي','copy');
  return BS.unpackBook(p, true);
};
BS.packLibrary = function(){
  var books = []; BS.lib.list().forEach(function(e){ var p = BS.packBook(e.id); if(p) books.push(p); });
  return {format:'bookstudio-library', version:1, app:BS.VERSION, exported:new Date().toISOString(), books:books};
};
/* returns number of books added; accepts a single-book or a library backup */
BS.importAny = function(text){
  var o = JSON.parse(text), n = 0;
  if(o.format === 'bookstudio-book'){ BS.unpackBook(o, true); return 1; }
  if(o.format === 'bookstudio-library' && o.books){ o.books.forEach(function(p){ try{ BS.unpackBook(p, true); n++; }catch(e){} }); return n; }
  throw new Error('bad file');
};

/* ---------- native bridge (async results come back through BS.native._cb) ---------- */
var pending = {}, seq = 0;
function wait(){ var id = 'r'+(++seq); var p = new Promise(function(res){ pending[id] = res; }); return {id:id, p:p}; }
BS.native = {
  _cb: function(id, a, b){ var f = pending[id]; if(f){ delete pending[id]; f({ok:!!a, data:b}); } },
  toast: function(m){ if(A) A.toast(m); else BS.toast && BS.toast(m); },
  /* save a text file where the user chooses */
  saveText: function(name, mime, text){
    if(A){ var w = wait(); A.saveText(w.id, name, mime, text); return w.p.then(function(r){ return r.ok; }); }
    try{ var bl = new Blob([text], {type:mime}), a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }catch(e){ return Promise.resolve(false); }
    return Promise.resolve(true);
  },
  /* let the user pick a text file; resolves with its text or null */
  pickText: function(){
    if(A){ var w = wait(); A.pickText(w.id); return w.p.then(function(r){ return r.ok ? A.takePicked() : null; }); }
    return new Promise(function(res){
      var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,.bookstudio,.txt,application/json,text/plain';
      i.onchange = function(){ var f = i.files[0]; if(!f) return res(null); var r = new FileReader(); r.onload = function(){ res(String(r.result)); }; r.onerror = function(){ res(null); }; r.readAsText(f); };
      i.click();
    });
  },
  /* download a file from the allowed public hosts; resolves base64 or null */
  download: function(url){
    if(A){ var w = wait(); A.download(w.id, url); return w.p.then(function(r){ return r.ok ? A.takeDownload(w.id) : null; }); }
    return fetch(url).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(buf){
      var u = new Uint8Array(buf), s = '', i; for(i=0;i<u.length;i+=0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i+0x8000)); return btoa(s);
    }).catch(function(){ return null; });
  },
  /* write the pages currently in #printroot to a PDF file inside the app; resolves {ok, data:errorText} */
  makePdf: function(name, wmm, hmm){
    if(A && A.makePdf){ var w = wait(); A.makePdf(w.id, name, Math.round(wmm/25.4*1000), Math.round(hmm/25.4*1000)); return w.p; }
    return Promise.resolve({ok:false, data:'no-native'});
  },
  savePdf: function(){ if(A){ var w = wait(); A.savePdf(w.id); return w.p.then(function(r){ return r.ok; }); } return Promise.resolve(false); },
  sharePdf: function(){ if(A){ A.sharePdf(); return true; } return false; },
  /* the system print dialog ("Save as PDF" printer) */
  printDialog: function(name, wmm, hmm){ if(A) A.printDialog(name, Math.round(wmm/25.4*1000), Math.round(hmm/25.4*1000)); else window.print(); }
};
})();
