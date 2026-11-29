/* Book Studio — interface core: helpers, navigation, library, new-book wizard, settings, online extras */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L;
var U = BS.ui = {};

/* ---------- tiny DOM helpers ---------- */
function h(tag, a, kids){
  var e = document.createElement(tag), k;
  if(a) for(k in a){
    if(a[k] == null || a[k] === false) continue;
    if(k === 'class') e.className = a[k];
    else if(k === 'text') e.textContent = a[k];
    else if(k === 'html') e.innerHTML = a[k];
    else if(k === 'style') e.style.cssText = a[k];
    else if(k.slice(0,2) === 'on') e.addEventListener(k.slice(2), a[k]);
    else if(k === 'value') e.value = a[k];
    else e.setAttribute(k, a[k]);
  }
  if(kids != null) add(e, kids);
  return e;
}
function add(e, kids){
  if(kids == null || kids === false) return e;
  if(Array.isArray(kids)){ kids.forEach(function(c){ add(e, c); }); return e; }
  e.appendChild(typeof kids === 'object' ? kids : document.createTextNode(String(kids)));
  return e;
}
var ICONS = {
  back:'M15 5l-7 7 7 7', plus:'M12 5v14M5 12h14', more:'M12 5.5v.01M12 12v.01M12 18.5v.01', gear:'M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  book:'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V19.5', eye:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.2a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6z',
  pen:'M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3', palette:'M12 3.5a8.5 8.5 0 100 17c1.5 0 2-1 1.6-2-.5-1.4.3-2.5 1.9-2.5H17a3.5 3.5 0 003.5-3.5c0-5-3.8-9-8.5-9zM7.5 12v.01M9.5 8v.01M14 7v.01M17 10.5v.01',
  image:'M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 3-3 5 5M9 9.3v.01', trash:'M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7M10 10.5v6M14 10.5v6', copy:'M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9',
  up:'M12 19V5M6 11l6-6 6 6', down:'M12 5v14M6 13l6 6 6-6', check:'M5 12.5l4.5 4.5L19 7.5', close:'M6 6l12 12M18 6L6 18', search:'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L20 20',
  note:'M6 4h12v16H6zM9 8.5h6M9 12h6M9 15.5h3.5', help:'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17zM9.6 9.5a2.5 2.5 0 114 2c-.9.7-1.6 1.2-1.6 2.5M12 17v.01',
  download:'M12 4v11M7 10.5l5 5 5-5M5 19.5h14', upload:'M12 15.5v-11M7 9l5-5 5 5M5 19.5h14', share:'M7 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM17 7.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM17 21.500a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM9.200 8.8l5.6-2.600M9.200 11.200l5.6 6.300',
  cloud:'M7 18.500h10a4 4 0 00.5-8 6 6 0 00-11.500 1.500A3.300 3.300 0 007 18.500z', pdf:'M6 3.500h8l4 4V20.500H6zM14 3.500v4h4M9 13h6M9 16.500h6', print:'M7 8.500V4h10v4.500M7 17H4.500V8.500h15V17H17M7 14h10v6H7z',
  list:'M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4.500 6.500v.01M4.500 12v.01M4.500 17.500v.01', cover:'M6 3.500h12v17H6zM9 8h6M10 11h4', target:'M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12v.01',
  moon:'M19.500 14.500A8 8 0 019.500 4.500a8 8 0 1010 10z', quote:'M5 16.500c0-5 1.500-8 5-9M13.500 16.500c0-5 1.500-8 5-9M5 16.500h3.500V13H5zM13.500 16.500H17V13h-3.500z',
  ul:'M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500v.01M4.500 12v.01M4.500 17.500v.01', ol:'M10 6.500h10M10 12h10M10 17.500h10M4 5l1.500-.5v4M4 15h2l-2 3h2.300',
  al_s:'M4 6h16M4 10.500h10M4 15h16M4 19.500h10', al_c:'M4 6h16M7 10.500h10M4 15h16M7 19.500h10', al_j:'M4 6h16M4 10.500h16M4 15h16M4 19.500h16', al_e:'M4 6h16M10 10.500h10M4 15h16M10 19.500h10',
  undo:'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 010 11H9', redo:'M16 5l4 4-4 4M20 9H10a5.500 5.500 0 000 11h5', verse:'M4 6.500h6.500M13.500 6.500H20M4 12h6.500M13.500 12H20M4 17.500h6.500M13.500 17.500H20',
  brk:'M4 12h3M10.500 12h3M17 12h3M7 4v4.500h10V4M7 20v-4.500h10V20', orn:'M12 7l5 5-5 5-5-5zM2.500 12H5M19 12h2.500', fn:'M5 19.500L9.500 6h1L15 19.500M6.700 15h6.600M18 5v6M16 6.500L18 5', star:'M12 4l2.300 5 5.500.600-4.100 3.700 1.200 5.400L12 16l-4.900 2.700 1.200-5.400-4.100-3.700 5.500-.600z',
  type:'M5 7V5h14v2M12 5v14M9.500 19h5', lang:'M4 6h9M8.500 4v2M6 6c.500 3 2.500 5.500 5.500 7M11.500 6c-.500 3-3 6-6.500 7.500M13 20l3.500-8.500L20 20M14.300 17h4.400', sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  info:'M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM12 11v5.500M12 7.500v.01', chev:'M14.500 6l-6 6 6 6'
};
function icon(n, cls){ return h('span', {style:'display:inline-flex', html:'<svg class="ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24"><path d="'+(ICONS[n]||'')+'"/></svg>'}).firstChild; }
function ib(n, title, fn, flip){ var b = h('button', {class:'ib', title:title, 'aria-label':title, onclick:fn}); b.appendChild(icon(n, flip ? 'flip' : '')); return b; }
function btn(label, cls, fn, ic){ var b = h('button', {class:'btn '+(cls||''), onclick:fn}); if(ic) b.appendChild(icon(ic)); b.appendChild(document.createTextNode(label)); return b; }
U.h = h; U.icon = icon; U.ib = ib; U.btn = btn;
U.num = function(n){ return BS.uiLang === 'en' ? String(n) : BS.nativeDigits(n); };

/* ---------- toast ---------- */
var toastT = 0;
BS.toast = U.toast = function(m){
  var t = document.getElementById('toast'); t.textContent = m; t.className = 'toast show';
  clearTimeout(toastT); toastT = setTimeout(function(){ t.className = 'toast'; }, 2600);
};

/* ---------- modals ---------- */
var modals = [];
U.modal = function(title, body, buttons, opt){
  opt = opt || {};
  var wrap = h('div', {class:'modal-wrap'}), m = h('div', {class:'modal'}), api;
  function close(){ var i = modals.indexOf(api); if(i >= 0) modals.splice(i, 1); if(wrap.parentNode) wrap.parentNode.removeChild(wrap); if(opt.onClose) opt.onClose(); }
  api = {close:close, el:m, body:null};
  var mh = h('div', {class:'mh'}, [h('span', {text:title||''})]); mh.appendChild(ib('close', T('تړل','Close'), close));
  var mb = h('div', {class:'mb'}, body); api.body = mb;
  add(m, [mh, mb]);
  if(buttons && buttons.length){ var mf = h('div', {class:'mf'}); buttons.forEach(function(b){ mf.appendChild(btn(b[0], b[1]||'', function(){ if(b[2]) { if(b[2](api) === false) return; } close(); })); }); m.appendChild(mf); }
  wrap.appendChild(m);
  wrap.addEventListener('click', function(e){ if(e.target === wrap && !opt.sticky) close(); });
  document.body.appendChild(wrap); modals.push(api);
  return api;
};
U.confirm = function(title, text, yes, danger){
  return new Promise(function(res){
    var done = false;
    U.modal(title, h('p', {class:'hint', style:'font-size:14.5px;color:var(--tx)', text:text}), [[T('نه','Cancel'), 'ghost'], [yes || T('هو','Yes'), danger ? 'danger' : 'gold', function(){ done = true; res(true); }]], {onClose:function(){ if(!done) res(false); }});
  });
};
U.prompt = function(title, value, o){
  o = o || {};
  return new Promise(function(res){
    var done = false, inp = o.multi ? h('textarea', {class:'t', dir:'auto', placeholder:o.ph||''}) : h('input', {class:'t', type:'text', dir:'auto', placeholder:o.ph||''});
    inp.value = value || '';
    var body = [o.hint ? h('p', {class:'hint', text:o.hint}) : null, inp];
    U.modal(title, body, [[T('لغوه','Cancel'), 'ghost'], [o.ok || T('سمه ده','OK'), 'gold', function(){ done = true; res(inp.value); }]], {onClose:function(){ if(!done) res(null); }});
    setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 150);
  });
};
U.menu = function(title, items){
  var box = h('div', {class:'menu'}), m;
  items.forEach(function(it){ if(!it) return; var b = h('button', {class:it.danger ? 'danger' : '', onclick:function(){ m.close(); it.fn(); }}); b.appendChild(icon(it.icon || 'chev')); b.appendChild(document.createTextNode(it.label)); box.appendChild(b); });
  m = U.modal(title, box);
  return m;
};
var COLORS = ['#000000','#1a1a1a','#3a3a3a','#6b7280','#9ca3af','#e5e7eb','#f5f5f4','#ffffff','#0b1f3a','#0b2545','#13315c','#1d4e89','#2563eb','#60a5fa','#0f766e','#14b8a6','#0f3d24','#166534','#16a34a','#84cc16','#5b1414','#7a1f1f','#b91c1c','#ef4444','#7c2d12','#c2410c','#f97316','#fbbf24','#c9a24b','#d4af37','#e2c377','#f4e3b1','#3b0764','#6d28d9','#a855f7','#db2777','#4a2c2a','#78350f','#a16207','#fdf6e3','#fffdf7','#faf3e0','#f3e9d2','#ede0c8'];
U.pickColor = function(title, cur){
  return new Promise(function(res){
    var done = false, m, sw = h('div', {class:'swatches'}), hex = h('input', {class:'t', type:'text', dir:'ltr', value:cur || '#000000', maxlength:'7'});
    COLORS.forEach(function(c){ sw.appendChild(h('button', {class:'dot', style:'background:'+c+(c === cur ? ';border-color:var(--gold);border-width:3px' : ''), onclick:function(){ done = true; m.close(); res(c); }})); });
    m = U.modal(title, [sw, h('label', {class:'f', style:'margin-top:12px'}, [h('span', {text:T('یا د رنګ کوډ (لکه ‎#0b2545)','Or a colour code (e.g. #0b2545)')}), hex])],
      [[T('لغوه','Cancel'), 'ghost'], [T('دا کوډ وکاروه','Use this code'), 'gold', function(){ var v = hex.value.trim(); if(!/^#[0-9a-fA-F]{6}$/.test(v) && !/^#[0-9a-fA-F]{3}$/.test(v)){ U.toast(T('د رنګ کوډ سم نه دی','Not a valid colour code')); return false; } done = true; res(v); }]], {onClose:function(){ if(!done) res(null); }});
  });
};

/* ---------- small form controls ---------- */
U.field = function(label, value, on, o){
  o = o || {};
  var i = o.multi ? h('textarea', {class:'t', dir:'auto', placeholder:o.ph||''}) : h('input', {class:'t', type:o.type||'text', dir:o.dir||'auto', placeholder:o.ph||''});
  i.value = value == null ? '' : value;
  i.addEventListener('input', function(){ on(i.value); });
  var l = h('label', {class:'f'}, [h('span', {text:label}), i]); l.input = i; return l;
};
U.select = function(opts, value, on){
  var s = h('select', {class:'t'});
  opts.forEach(function(o){ var op = h('option', {value:o[0], text:o[1]}); if(String(o[0]) === String(value)) op.selected = true; s.appendChild(op); });
  s.addEventListener('change', function(){ on(s.value); });
  return s;
};
U.ctl = function(label, control, sub){ return h('div', {class:'ctl'}, [h('div', {class:'lb'}, [label, sub ? h('small', {text:sub}) : null]), control]); };
U.stepper = function(value, min, max, step, fmt, on){
  var v = value, b = h('b'), dec = (String(step).split('.')[1] || '').length;
  function show(){ b.textContent = fmt ? fmt(v) : v; }
  function ch(d){ v = Math.min(max, Math.max(min, +(v + d).toFixed(dec))); show(); on(v); }
  show();
  return h('div', {class:'step'}, [h('button', {text:'−', onclick:function(){ ch(-step); }}), b, h('button', {text:'+', onclick:function(){ ch(step); }})]);
};
U.toggle = function(value, on){ var s = h('button', {class:'sw'+(value ? ' on' : ''), role:'switch'}); s.addEventListener('click', function(e){ e.stopPropagation(); value = !value; s.className = 'sw'+(value ? ' on' : ''); on(value); }); return s; };
U.chips = function(opts, value, on){
  var box = h('div', {class:'chips'});
  opts.forEach(function(o){ var c = h('button', {class:'chip'+(o[0] === value ? ' on' : ''), text:o[1], onclick:function(){ Array.prototype.forEach.call(box.children, function(x){ x.classList.remove('on'); }); c.classList.add('on'); on(o[0]); }}); box.appendChild(c); });
  return box;
};
U.colorDot = function(title, get, set){
  var d = h('button', {class:'dot', style:'background:'+get()});
  d.addEventListener('click', function(){ U.pickColor(title, get()).then(function(c){ if(c){ set(c); d.style.background = c; } }); });
  return d;
};
/* pick an image from the gallery, downscale it, resolve a JPEG data URL (or null) */
U.pickImage = function(maxPx, q){
  return new Promise(function(res){
    var i = h('input', {type:'file', accept:'image/*', style:'position:fixed;left:-9999px'}), done = false;
    document.body.appendChild(i);
    function fin(v){ if(done) return; done = true; if(i.parentNode) i.parentNode.removeChild(i); res(v); }
    i.addEventListener('change', function(){
      var f = i.files && i.files[0]; if(!f) return fin(null);
      var r = new FileReader();
      r.onload = function(){ U.shrink(String(r.result), maxPx, q).then(fin); };
      r.onerror = function(){ fin(null); };
      r.readAsDataURL(f);
    });
    i.click();
    setTimeout(function(){ if(!i.files || !i.files.length) { /* still waiting for the user; keep the element */ } }, 500);
  });
};
U.shrink = function(dataUrl, maxPx, q){
  return new Promise(function(res){
    var im = new Image();
    im.onload = function(){
      var w = im.naturalWidth, hh = im.naturalHeight, s = Math.min(1, maxPx / Math.max(w, hh));
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w*s)); c.height = Math.max(1, Math.round(hh*s));
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      try{ res(c.toDataURL('image/jpeg', q || 0.82)); }catch(e){ res(null); }
    };
    im.onerror = function(){ res(null); };
    im.src = dataUrl;
  });
};

/* ---------- navigation ---------- */
var stack = [];
U.go = function(fn){ stack.push(fn); fn(); };
U.replace = function(fn){ stack[stack.length-1] = fn; fn(); };
U.redraw = function(){ if(stack.length) stack[stack.length-1](); };
U.home = function(){ stack = []; U.go(U.library); };
U.pop = function(){ stack.pop(); };
U.depth = function(){ return stack.length; };
U.leave = null;                                   // a screen may set this to run before it is left (e.g. flush autosave)
BS.back = function(){
  if(modals.length){ modals[modals.length-1].close(); return true; }
  if(U.leave){ var f = U.leave; U.leave = null; f(); }
  if(stack.length > 1){ stack.pop(); stack[stack.length-1](); return true; }
  return false;
};
U.back = function(){ if(!BS.back() && BS.isAndroid && window.Android.exit) window.Android.exit(); };
U.screen = function(o){
  var app = document.getElementById('app'); app.innerHTML = '';
  var top = h('div', {class:'top'});
  if(o.back !== false && stack.length > 1) top.appendChild(ib('back', T('شاته','Back'), U.back, true)); else top.appendChild(h('span', {style:'width:8px'}));
  top.appendChild(h('div', {class:'tt'}, [h('b', {text:o.title||''}), o.sub ? h('small', {text:o.sub}) : null]));
  (o.actions || []).forEach(function(a){ if(a) top.appendChild(a); });
  var body = h('div', {class:'body'+(o.nopad ? ' nopad' : '')});
  var rel = h('div', {class:'rel'}, [body]);
  add(app, [top, rel]);
  if(o.tabs) app.appendChild(o.tabs);
  return {top:top, body:body, rel:rel, app:app};
};
U.applyChrome = function(){
  BS.uiLang = BS.settings.lang === 'en' ? 'en' : 'ps';
  document.documentElement.setAttribute('dir', BS.uiLang === 'en' ? 'ltr' : 'rtl');
  document.documentElement.setAttribute('lang', BS.uiLang);
  var dark = BS.settings.theme === 'dark' || (BS.settings.theme !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.classList.toggle('dark', !!dark);
};
U.safeName = function(s){ return String(s || 'book').replace(/[\\\/:*?"<>|\n\r\t]+/g, ' ').trim().slice(0, 60) || 'book'; };

/* ---------- library ---------- */
U.library = function(){
  U.leave = null;
  var list = BS.lib.repair().slice().sort(function(a, b){ return (b.updated||0) - (a.updated||0); });
  var sc = U.screen({title:'TF Book Studio', sub:T('کتاب سټوډیو — خپل کتاب په خپله خوښه ولیکه','Write your book, your way'), back:false,
    actions:[ib('cloud', T('آنلاین اضافي','Online extras'), function(){ U.go(U.online); }), ib('gear', T('تنظیمات','Settings'), function(){ U.go(U.settingsScreen); })]});
  if(!list.length){
    var em = h('div', {class:'empty'}, [h('div', {class:'mark'}, icon('book')), h('h2', {text:T('ښه راغلاست!','Welcome!')}),
      h('p', {text:T('دلته به ستاسو کتابونه وي. یو نوی کتاب پیل کړئ، یا لومړی نمونه‌يي کتاب وګورئ چې سټوډیو څه کولی شي.','Your books will live here. Start a new book, or open the sample book first to see what the studio can do.')}),
      btn(T('نوی کتاب پیل کړه','Start a new book'), 'gold block', function(){ U.go(U.wizard); }, 'plus'),
      btn(T('نمونه‌يي کتاب وګوره','Open the sample book'), 'ghost block', function(){ var b = BS.createSample(); U.toast(T('نمونه‌يي کتاب جوړ شو','Sample book added')); U.openBook(b.id); }, 'book'),
      btn(T('بېک‌اپ راوړه','Restore backup'), 'ghost block', U.importFile, 'upload')]);
    sc.body.appendChild(em);
    return;
  }
  sc.body.appendChild(h('h3', {class:'sec', text:T('زما کتابونه','My books')+' ('+U.num(list.length)+')'}));
  var grid = h('div', {class:'grid'});
  var cw = Math.min(150, Math.floor((Math.min(window.innerWidth, 560) - 28) / 2) - 44);
  list.forEach(function(e){
    var cv = h('div', {class:'cv'});
    try{ BS.mountCover(cv, e.cover || {}, e.page, e.dir, cw); }catch(er){}
    var card = h('div', {class:'in'}, [
      ib('more', T('نور','More'), function(ev){ ev.stopPropagation(); bookMenu(e); }),
      cv, h('div', {class:'meta'}, [h('b', {text:e.title || T('بې‌نومه','Untitled')}), h('small', {text:(e.author || '—')}), h('small', {text:U.num(e.words||0)+' '+T('کلمې','words')+' · '+U.num(BS.fmtDate(e.updated||Date.now()))})])]);
    card.firstChild.classList.add('more');
    card.addEventListener('click', function(){ U.openBook(e.id); });
    grid.appendChild(h('div', {class:'bk'}, card));
  });
  sc.body.appendChild(grid);
  var fab = h('button', {class:'fab', onclick:function(){ U.go(U.wizard); }}, [icon('plus'), T('نوی کتاب','New book')]);
  sc.rel.appendChild(fab);
};
function bookMenu(e){
  U.menu(e.title || '', [
    {icon:'pen', label:T('پرانیزه','Open'), fn:function(){ U.openBook(e.id); }},
    {icon:'copy', label:T('کاپي جوړه کړه','Duplicate'), fn:function(){ BS.duplicateBook(e.id); U.toast(T('کاپي جوړه شوه','Duplicated')); U.redraw(); }},
    {icon:'download', label:T('د دې کتاب بېک‌اپ فایل','Back up this book to a file'), fn:function(){ U.exportBook(e.id); }},
    {icon:'trash', danger:true, label:T('کتاب پاک کړه','Delete book'), fn:function(){
      U.confirm(T('کتاب پاک شي؟','Delete this book?'), T('«'+(e.title||'')+'» به له دې تلیفون څخه د تل لپاره پاک شي. دا کار بېرته نه راګرځي. که مو بېک‌اپ نه وي اخیستی، لومړی یې واخلئ.','“'+(e.title||'')+'” will be removed from this phone for good. This cannot be undone — take a backup first if you have not.'), T('هو، پاک یې کړه','Yes, delete'), true)
        .then(function(ok){ if(ok){ BS.deleteBook(e.id); U.toast(T('پاک شو','Deleted')); U.redraw(); } });
    }}
  ]);
}
U.exportBook = function(id){
  var p = BS.packBook(id); if(!p) return;
  BS.native.saveText(U.safeName(p.book.title)+'.bookstudio.json', 'application/json', JSON.stringify(p)).then(function(ok){ U.toast(ok ? T('بېک‌اپ خوندي شو','Backup saved') : T('بېک‌اپ خوندي نه شو','Backup was not saved')); });
};
U.exportLibrary = function(){
  var p = BS.packLibrary();
  if(!p.books.length){ U.toast(T('کتابتون تش دی','The library is empty')); return; }
  BS.native.saveText('book-studio-library-'+BS.today()+'.bookstudio.json', 'application/json', JSON.stringify(p)).then(function(ok){ U.toast(ok ? T('د ټول کتابتون بېک‌اپ خوندي شو','Library backup saved') : T('بېک‌اپ خوندي نه شو','Backup was not saved')); });
};
U.importFile = function(){
  BS.native.pickText().then(function(txt){
    if(txt == null) return;
    try{ var n = BS.importAny(txt); U.toast(U.num(n)+' '+T('کتاب راوړل شو','book(s) restored')); U.home(); }
    catch(e){ U.toast(T('دا فایل د TF Book Studio بېک‌اپ نه دی','This file is not a TF Book Studio backup')); }
  });
};

/* ---------- new-book wizard ---------- */
U.wizard = function(){
  var d = U._wiz || (U._wiz = {step:0, title:'', subtitle:'', author:BS.settings.author || '', lang:'ps', genre:'novel', page:'A5', template:''});
  var titles = [T('د کتاب پېژندنه','About the book'), T('ژانر','Genre'), T('د پاڼې اندازه','Page size'), T('قالب','Template')];
  var sc = U.screen({title:T('نوی کتاب','New book'), sub:U.num(d.step+1)+' / '+U.num(4)+' — '+titles[d.step]});
  U.leave = function(){ U._wiz = null; };
  var st = h('div', {class:'steps'}); [0,1,2,3].forEach(function(i){ st.appendChild(h('i', {class:i <= d.step ? 'on' : ''})); }); sc.body.appendChild(st);
  var g = BS.genreOf(d.genre);
  if(d.step === 0){
    var tf = U.field(T('د کتاب نوم','Book title'), d.title, function(v){ d.title = v; }, {ph:T('لکه: د غره سیوری','e.g. The Shadow of the Mountain')});
    sc.body.appendChild(h('div', {class:'card'}, [tf,
      U.field(T('لاندې‌سرلیک (اختیاري)','Subtitle (optional)'), d.subtitle, function(v){ d.subtitle = v; }),
      U.field(T('د لیکوال نوم','Author name'), d.author, function(v){ d.author = v; }),
      h('label', {class:'f'}, [h('span', {text:T('د کتاب ژبه','Language of the book')}), U.select(BS.LANGS.map(function(l){ return [l.id, L(l.name)]; }), d.lang, function(v){ d.lang = v; })])]));
    sc.body.appendChild(h('div', {class:'guide'}, [h('b', {text:T('د ښه سرلیک لارښوونې','Tips for a good title')}), h('ul', {style:'margin:4px 0 0;padding-inline-start:18px'}, (BS.TITLE_TIPS[BS.uiLang] || BS.TITLE_TIPS.ps).map(function(t){ return h('li', {text:t}); }))]));
  } else if(d.step === 1){
    sc.body.appendChild(h('p', {class:'hint', text:T('ژانر وټاکئ؛ سټوډیو به د هغه مطابق برخې، څپرکي او قالب درته چمتو کړي. هر څه وروسته بدلولی شئ.','Choose a genre; the studio prepares matching parts, chapters and a template. Everything can be changed later.')}));
    var tiles = h('div', {class:'tiles'});
    BS.GENRES.forEach(function(x){ tiles.appendChild(h('button', {class:'tile'+(x.id === d.genre ? ' on' : ''), onclick:function(){ d.genre = x.id; d.template = ''; U.redraw(); }}, [h('b', {text:L(x.name)}), h('small', {text:U.num(x.n)+' × '+(BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps'][x.unit] || '')})])); });
    sc.body.appendChild(tiles);
    var ideas = (g.titles && (g.titles[d.lang === 'en' ? 'en' : 'ps'])) || [];
    if(ideas.length) sc.body.appendChild(h('div', {class:'card', style:'margin-top:12px'}, [h('b', {text:T('د سرلیک بېلګې (ټک پرې وکړه)','Title patterns (tap to use)')}), h('div', {class:'chips', style:'margin-top:6px'}, ideas.map(function(t){ return h('button', {class:'chip', text:t, onclick:function(){ d.title = t; U.toast(T('سرلیک کېښودل شو — بیا یې سم کړه','Title set — edit it next')); }}); }))]));
  } else if(d.step === 2){
    sc.body.appendChild(h('p', {class:'hint', text:T('که کتاب چاپېږي، له مطبعې وپوښتئ. A5 د ډېرو کتابونو عامه اندازه ده.','If the book will be printed, ask the press. A5 is the usual size for most books.')}));
    var pl = h('div', {class:'tiles'});
    BS.PAGES.forEach(function(p){ pl.appendChild(h('button', {class:'tile'+(p.id === d.page ? ' on' : ''), style:'width:calc(100% - 10px)', onclick:function(){ d.page = p.id; U.redraw(); }}, [h('b', {text:L(p.name)})])); });
    sc.body.appendChild(pl);
  } else {
    if(!d.template) d.template = g.tpl;
    sc.body.appendChild(h('p', {class:'hint', text:T('قالب د کتاب فونټ، رنګونه، د څپرکي پیل او پوښ ټاکي. وروسته یې هر وخت بدلولی شئ.','A template sets fonts, colours, chapter openings and the cover. You can change it any time.')}));
    sc.body.appendChild(U.templateTiles(d.template, {title:d.title || T('د کتاب نوم','Book title'), author:d.author, dir:BS.langOf(d.lang).dir, page:d.page}, function(id){ d.template = id; U.redraw(); }));
  }
  var nav = h('div', {class:'btnrow', style:'margin-top:16px'});
  if(d.step > 0) nav.appendChild(btn(T('شاته','Back'), 'ghost', function(){ d.step--; U.redraw(); }));
  nav.appendChild(btn(d.step < 3 ? T('بل ګام','Next') : T('کتاب جوړ کړه','Create the book'), 'gold', function(){
    if(d.step === 0 && !d.title.trim()){ U.toast(T('لومړی د کتاب نوم ولیکئ (وروسته یې بدلولی شئ)','Enter a title first (you can change it later)')); return; }
    if(d.step < 3){ d.step++; U.redraw(); return; }
    var b = BS.createBook({title:d.title.trim(), subtitle:d.subtitle.trim(), author:d.author.trim(), lang:d.lang, genre:d.genre, page:d.page, template:d.template});
    BS.saveBook(b);
    if(d.author.trim()){ BS.settings.author = d.author.trim(); BS.saveSettings(); }
    U._wiz = null; U.leave = null; stack.pop();
    U.toast(T('کتاب جوړ شو — اوس لیکل پیل کړئ','Book created — start writing'));
    U.openBook(b.id);
  }));
  sc.body.appendChild(nav);
};
/* template gallery tiles with a real mini cover */
U.templateTiles = function(cur, info, on, horizontal){
  var box = h('div', {class:horizontal ? 'hscroll' : 'tiles'});
  BS.TEMPLATES.forEach(function(t){
    var locked = t.needs && !BS.fontInstalled(t.needs);
    var cv = h('div', {class:'cv'}), c = {};
    for(var k in t.cover) c[k] = t.cover[k];
    c.bg = (c.c1 === c.c2) ? 'color' : 'gradient'; c.title = info.title; c.author = info.author; c.headFont = locked ? 'naskh' : t.head; c.bodyFont = locked ? 'naskh' : t.body;
    try{ BS.mountCover(cv, c, info.page, info.dir, 78); }catch(e){}
    var tile = h('button', {class:'tile t3'+(t.id === cur ? ' on' : ''), onclick:function(){
      if(locked){ U.toast(T('دا قالب آنلاین فونټ ته اړتیا لري — له «آنلاین اضافي» څخه یې راښکته کړئ','This template needs an online font — get it from “Online extras”')); return; }
      on(t.id);
    }}, [cv, h('b', {text:L(t.name)}), locked ? h('span', {class:'lock', text:T('آنلاین','online')}) : null]);
    box.appendChild(tile);
  });
  return box;
};

/* ---------- settings ---------- */
U.settingsScreen = function(){
  U.leave = null;
  var sc = U.screen({title:T('تنظیمات','Settings')});
  sc.body.appendChild(h('div', {class:'card'}, [
    U.ctl(T('د اپلیکېشن ژبه','App language'), U.select([['ps','پښتو'],['en','English']], BS.settings.lang || 'ps', function(v){ BS.settings.lang = v; BS.saveSettings(); U.applyChrome(); U.redraw(); })),
    U.ctl(T('بڼه','Appearance'), U.select([['auto', T('د تلیفون مطابق','Follow the phone')], ['light', T('روښانه','Light')], ['dark', T('تیاره','Dark')]], BS.settings.theme || 'auto', function(v){ BS.settings.theme = v; BS.saveSettings(); U.applyChrome(); }))
  ]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('بېک‌اپ او بېرته راوړل','Backup and restore')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    h('p', {class:'hint', text:T('ستاسو کتابونه یوازې په دې تلیفون کې خوندي دي. کله ناکله بېک‌اپ فایل واخلئ او په بل ځای (لکه Google Drive یا کمپیوټر) کې یې وساتئ. که اپلیکېشن له تلیفون څخه لرې شي (Uninstall)، کتابونه هم ورسره پاکېږي.','Your books are stored only on this phone. Take a backup file now and then and keep it elsewhere (Google Drive, a computer). If the app is uninstalled, the books are erased with it.')}),
    btn(T('د ټول کتابتون بېک‌اپ','Back up the whole library'), 'block', U.exportLibrary, 'download'),
    btn(T('له فایل څخه بېرته راوړل','Restore from a file'), 'ghost block', U.importFile, 'upload')
  ]));
  sc.body.appendChild(h('h3', {class:'sec', text:T('نور','More')}));
  sc.body.appendChild(h('div', {class:'card'}, [
    btn(T('نمونه‌يي کتاب اضافه کړه','Add the sample book'), 'ghost block', function(){ BS.createSample(); U.toast(T('نمونه‌يي کتاب اضافه شو','Sample book added')); U.home(); }, 'book'),
    btn(T('آنلاین اضافي (فونټونه او انځورونه)','Online extras (fonts and photos)'), 'ghost block', function(){ U.go(U.online); }, 'cloud'),
    btn(T('د اپ په اړه','About'), 'ghost block', U.about, 'info')
  ]));
};
U.about = function(){
  var rows = BS.FONTS.map(function(f){ return '<div>'+BS.esc(L(f.name))+' — SIL Open Font License 1.1</div>'; }).join('');
  U.modal(T('د TF Book Studio په اړه','About TF Book Studio'), [
    h('p', {html:'<b>TF Book Studio</b> '+BS.VERSION+'<br>'+T('د کتاب لیکلو، ډیزاین او PDF جوړولو بشپړه سټوډیو. بې له انټرنېټه کار کوي.','A complete studio for writing, designing and exporting books to PDF. Works without internet.')}),
    h('p', {class:'hint keep', text:T('ټول کتابونه یوازې ستاسو په تلیفون کې ساتل کېږي؛ هېڅ شی هېچېرته نه لېږل کېږي. انټرنېټ یوازې هغه وخت کارول کېږي چې تاسو پخپله له «آنلاین اضافي» څخه فونټ یا انځور راښکته کوئ.','All books stay on your phone; nothing is sent anywhere. Internet is used only when you yourself download a font or photo from “Online extras”.')}),
    h('h3', {class:'sec', text:T('فونټونه او جوازونه','Fonts and licences')}), h('div', {class:'lic', html:rows})
  ]);
};

/* ---------- online extras: fonts from a public CDN, cached on the phone ---------- */
BS.fontInstalled = function(id){ return (BS.kv.getJSON('of_installed', []) || []).indexOf(id) >= 0; };
function b64buf(b64){ var s = atob(b64), n = s.length, u = new Uint8Array(n), i; for(i=0;i<n;i++) u[i] = s.charCodeAt(i); return u.buffer; }
BS.registerFont = function(f){
  if(!window.FontFace || !document.fonts) return Promise.reject(new Error('no FontFace'));
  var fam = f.css.replace(/"/g, '');
  return Promise.all(f.files.map(function(file){
    var b64 = BS.kv.get('of_'+f.id+'_'+file.w.replace(/\s/g, '-')); if(!b64) throw new Error('missing');
    var ff = new FontFace(fam, b64buf(b64), {weight:file.w});
    return ff.load().then(function(x){ document.fonts.add(x); });
  })).then(function(){ if(BS.FONTS.indexOf(f) < 0) BS.FONTS.push(f); });
};
BS.loadOnlineFonts = function(){
  var ids = BS.kv.getJSON('of_installed', []) || [];
  return Promise.all(BS.ONLINE_FONTS.filter(function(f){ return ids.indexOf(f.id) >= 0; }).map(function(f){ return BS.registerFont(f).catch(function(){}); }));
};
BS.installFont = function(f){
  var chain = Promise.resolve();
  f.files.forEach(function(file){
    chain = chain.then(function(){
      return BS.native.download(BS.FONT_CDN[0] + file.p).then(function(b){ return b || BS.native.download(BS.FONT_CDN[1] + file.p); }).then(function(b64){
        if(!b64 || b64.length < 20000) throw new Error('download');
        var head = atob(b64.slice(0, 8));
        if(!(head.charCodeAt(0) === 0 && head.charCodeAt(1) === 1 && head.charCodeAt(2) === 0 && head.charCodeAt(3) === 0) && head.slice(0,4) !== 'OTTO' && head.slice(0,4) !== 'true') throw new Error('not a font');
        if(!BS.kv.set('of_'+f.id+'_'+file.w.replace(/\s/g, '-'), b64)) throw new Error('store');
      });
    });
  });
  return chain.then(function(){ return BS.registerFont(f); }).then(function(){
    var ids = BS.kv.getJSON('of_installed', []) || []; if(ids.indexOf(f.id) < 0) ids.push(f.id); BS.kv.setJSON('of_installed', ids);
  });
};
BS.removeFont = function(f){
  var ids = (BS.kv.getJSON('of_installed', []) || []).filter(function(x){ return x !== f.id; }); BS.kv.setJSON('of_installed', ids);
  f.files.forEach(function(file){ BS.kv.del('of_'+f.id+'_'+file.w.replace(/\s/g, '-')); });
  var i = BS.FONTS.indexOf(f); if(i >= 0) BS.FONTS.splice(i, 1);
};
U.online = function(){
  U.leave = null;
  var sc = U.screen({title:T('آنلاین اضافي','Online extras'), sub:navigator.onLine === false ? T('اوس انټرنېټ نشته','No internet right now') : T('انټرنېټ ته اړتیا لري','Needs internet')});
  sc.body.appendChild(h('div', {class:'guide', text:T('سټوډیو بې له انټرنېټه بشپړ کار کوي. دلته یوازې اضافي شیان دي: نور ښکلي فونټونه چې یو ځل راښکته او په تلیفون کې ساتل کېږي، او ورسره تړلي اضافي قالبونه. فونټونه د Google Fonts له عامه زېرمې څخه راځي او ټول آزاد جواز (OFL) لري.','The studio is complete without internet. These are extras only: more fonts, downloaded once and kept on the phone, and the extra templates that use them. Fonts come from the public Google Fonts repository and are all open-licence (OFL).')}));
  sc.body.appendChild(h('h3', {class:'sec', text:T('اضافي فونټونه','Extra fonts')}));
  var card = h('div', {class:'card'});
  BS.ONLINE_FONTS.forEach(function(f){
    var inst = BS.fontInstalled(f.id), act = h('div');
    var tpls = BS.TEMPLATES.filter(function(t){ return t.needs === f.id; }).map(function(t){ return L(t.name); });
    function draw(){
      act.innerHTML = '';
      if(inst) add(act, [h('span', {style:'color:var(--ok);font-weight:700;font-size:13px;margin:0 8px', text:T('نصب دی','Installed')}), ib('trash', T('لرې کړه','Remove'), function(){ BS.removeFont(f); inst = false; U.redraw(); })]);
      else act.appendChild(btn(T('راښکته کړه','Download'), 'sm gold', function(ev){
        var b = ev.currentTarget; b.disabled = true; b.textContent = T('راښکته کېږي…','Downloading…');
        BS.installFont(f).then(function(){ U.toast(T('فونټ نصب شو','Font installed')); U.redraw(); }, function(){ U.toast(T('راښکته نه شو — انټرنېټ وګورئ','Download failed — check the internet')); b.disabled = false; b.textContent = T('راښکته کړه','Download'); });
      }));
    }
    draw();
    card.appendChild(h('div', {class:'fontrow'}, [h('div', {class:'grow'}, [h('b', {text:L(f.name)}), h('small', {text:'≈ '+U.num(f.kb)+' KB'+(tpls.length ? ' · '+T('قالب: ','template: ')+tpls.join('، ') : '')}),
      inst ? h('div', {class:'fsample', style:'font-family:'+f.css, text:f.rtl ? 'پښتو ښکلې ژبه ده — ډ ړ ږ ښ ګ ڼ ې ۍ ئ' : 'The quick brown fox — Book Studio'}) : null]), act]));
  });
  sc.body.appendChild(card);
  sc.body.appendChild(h('h3', {class:'sec', text:T('د پوښ لپاره آنلاین انځورونه','Online photos for covers')}));
  sc.body.appendChild(h('div', {class:'card'}, h('p', {class:'hint keep', style:'margin:0', text:T('د پوښ په ډیزاینر کې «آنلاین انځور» تڼۍ شته. انځورونه د Lorem Picsum له عامه زېرمې څخه راځي (د Unsplash آزاد انځورونه) او ټاکل شوی انځور په کتاب کې ساتل کېږي.','The cover designer has an “Online photo” button. Photos come from the public Lorem Picsum service (free Unsplash photos); the one you pick is stored inside the book.')})));
  sc.body.appendChild(h('h3', {class:'sec', text:T('د قالبونو آنلاین ګالري','Online template gallery')}));
  sc.body.appendChild(h('div', {class:'card'}, [h('b', {text:T('لا نشته','Not available yet')}), h('p', {class:'hint keep', style:'margin:6px 0 0', text:T('د نویو قالبونو آنلاین ګالري یو سرور ته اړتیا لري چې قالبونه پرې کېښودل شي. دا اپلیکېشن هېڅ سرور نه لري، نو دا برخه اوس تشه ده. ټول '+BS.nativeDigits(BS.TEMPLATES.length)+' قالبونه همدا اوس په اپلیکېشن کې دننه دي.','A gallery of new templates needs a server to host them. This app has no server, so this area is empty for now. All '+BS.TEMPLATES.length+' templates are already inside the app.')})]));
};

/* ---------- start ---------- */
U.start = function(){
  U.applyChrome();
  BS.loadOnlineFonts().then(function(){}, function(){});
  U.home();
  window.addEventListener('resize', function(){ if(U.onResize) U.onResize(); });
};
})();
