/* Book Studio — the section editor */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L, U = BS.ui, h = U.h, icon = U.icon, ib = U.ib, btn = U.btn;

/* poem block: lines = one misra per line, '' = stanza gap */
BS.verseHTML = function(title, lines, layout){
  var out = '<div class="verse '+(layout || 'v-two')+'" contenteditable="false">', i = 0, gap = false, a, b;
  if(title) out += '<div class="vt atom">'+BS.esc(title)+'</div>';
  while(i < lines.length){
    if(!lines[i].trim()){ gap = true; i++; continue; }
    a = lines[i++]; b = '';
    if(i < lines.length && lines[i].trim()) b = lines[i++];
    out += '<div class="bayt atom'+(gap ? ' gap' : '')+'"><span class="m m1">'+BS.esc(a.trim())+'</span><span class="m m2">'+BS.esc(b.trim())+'</span></div>';
    gap = false;
  }
  return out + '</div>';
};
function verseLines(el){
  var lines = [], bs = el.querySelectorAll('.bayt'), i, ms, j;
  for(i=0;i<bs.length;i++){
    if(bs[i].classList.contains('gap') && lines.length) lines.push('');
    ms = bs[i].querySelectorAll('.m'); for(j=0;j<ms.length;j++) if(ms[j].textContent.trim()) lines.push(ms[j].textContent.trim());
  }
  return lines;
}

U.editor = function(secId){
  var book = U.cur.book, sec = null;
  book.sections.forEach(function(s){ if(s.id === secId) sec = s; });
  if(!sec){ U.back(); return; }
  var def = BS.SECTIONS[sec.type], nmap = BS.numbering(book), n = nmap[sec.id] || 0;
  var isBody = BS.zoneOf(sec) === 'body', kicker = isBody ? BS.unitLabel(book, sec.type, n) : '';
  var words = h('small', {text:''}), saveT = 0, dirty = false, range = null, startToday = BS.todayWords(book);

  var doneB = ib('check', T('بشپړه','Complete'), function(){ doneToggle(); });
  var app = document.getElementById('app'); app.innerHTML = '';
  var top = h('div', {class:'top'}, [ib('back', T('شاته','Back'), U.back, true), h('div', {class:'tt'}, [h('b', {text:L(def.name)+(kicker ? ' — '+kicker : '')}), words]),
    ib('help', T('لارښوونه او وړاندیزونه','Guide and suggestions'), function(){ flush(); U.guide(sec, function(html){ ed.focus(); restore(); insertHTML(html); }); }),
    ib('palette', T('د دې برخې بڼه','Style of this section'), function(){ flush(); U.styleSheet(book, sec, function(){ applyFont(); }); }),
    doneB, ib('more', T('نور','More'), moreMenu)]);
  function doneToggle(){ flush(); U.setDone(book, sec, !sec.done); doneB.classList.toggle('on', !!sec.done); drawFoot(); if(sec.done) U.toast(T('بشپړ شو','Marked complete')); }
  doneB.classList.toggle('on', !!sec.done);
  var paper = h('div'); BS.styleBook(paper, book, 'edpaper');
  var title = h('input', {class:'edtitle', type:'text', dir:'auto', placeholder:isBody ? T('د '+L(def.name)+' سرلیک','Title of this '+L(def.name).toLowerCase()) : L(def.name)});
  title.value = sec.title || '';
  var ed = h('div', {class:'ed', contenteditable:'true', spellcheck:'false', 'data-ph':T('دلته لیکل پیل کړئ…','Start writing here…')});
  ed.innerHTML = BS.cleanHTML(BS.getContent(book, sec));
  applyFont();
  if(kicker) paper.appendChild(h('div', {class:'edkick', text:kicker}));
  if(sec.type !== 'dedication' && sec.type !== 'epigraph' && sec.type !== 'backcover' && sec.type !== 'copyright') paper.appendChild(U.titleRow ? U.titleRow(book, sec, title, function(){ U.touch(true); }, true) : title);
  if(sec.type === 'copyright' && !sec.noForm) paper.appendChild(h('p', {class:'hint', style:'font-family:"BS Vazirmatn",sans-serif;font-size:12.5px', text:T('دا متن د کتاب د معلوماتو له جدول وروسته چاپېږي.','This text is printed after the book-information lines.')}));
  paper.appendChild(ed);
  var foot = h('div', {class:'edfoot'});
  function drawFoot(){
    foot.innerHTML = '';
    foot.appendChild(U.doneBar(book, sec, {before:function(){ flush(); document.body.classList.remove('focus'); }}));
    if(BS.isItem(sec)) foot.appendChild(btn(T('زیات کړه — بل '+unitWord()+' په همدې بڼه','ADD — next '+unitWord()+' in the same look'), 'gold block addbtn', function(){
      flush(); var nx = BS.addItem(book, sec); U.touch(true); U.toast(T('نوی '+unitWord()+' — همدا بڼه','New '+unitWord()+' — same look')); var lv = U.leave; U.leave = null; if(lv) lv(); U.pop(); U.openSection(nx.id); }, 'plus'));
  }
  function unitWord(){ var w = BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps']; return w[book.unit] || w.chapter; }
  var wrap = h('div', {class:'edwrap'}, [paper, foot]);
  var tb = h('div', {class:'tb'});
  app.appendChild(top); app.appendChild(wrap); app.appendChild(tb);

  function applyFont(){ BS.applySecStyle(paper, book, BS.effStyle(book, sec)); paper.classList.add('edpaper'); }
  function count(){ var w = BS.countWords(ed.innerHTML); words.textContent = (dirty ? '… '+T('خوندي کېږي','saving') : '✓ '+T('خوندي','saved'))+' · '+U.num(w)+' '+T('کلمې','words'); words.className = 'savest'+(dirty ? ' dirty' : ''); return w; }
  function flush(){
    clearTimeout(saveT);
    if(!dirty) return;
    var html = BS.cleanHTML(ed.innerHTML); if(!BS.textOf(html).trim() && !/<(img|hr|figure)/i.test(html)) html = '';
    BS.snapshot(book, sec, html);
    BS.setContent(book, sec, html); sec.title = title.value.trim(); U.cur.pv = null; BS.saveBook(book);
    dirty = false; count();
    var now = BS.todayWords(book);
    if(book.goalDaily && startToday < book.goalDaily && now >= book.goalDaily){ startToday = now; U.toast(T('د نن ورځې موخه پوره شوه — آفرین!','Today’s writing goal reached — well done!')); }
  }
  function changed(){ dirty = true; count(); clearTimeout(saveT); saveT = setTimeout(flush, 900); }
  U.leave = flush; U._flushEditor = flush;
  ed.addEventListener('input', changed); title.addEventListener('input', changed);
  ed.addEventListener('blur', function(){ setTimeout(flush, 50); });
  count(); drawFoot();

  /* selection memory (dialogs and toolbar taps steal the focus) */
  function remember(){ var s = window.getSelection(); if(s.rangeCount && ed.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); }
  function restore(){
    remember();
    var s = window.getSelection();
    if(!range || !ed.contains(range.startContainer)){ range = document.createRange(); range.selectNodeContents(ed); range.collapse(false); }
    s.removeAllRanges(); s.addRange(range);
  }
  document.addEventListener('selectionchange', remember);
  var prevLeave = U.leave; U.leave = function(){ document.removeEventListener('selectionchange', remember); prevLeave(); };
  function cmd(c, v){ ed.focus(); restore(); try{ document.execCommand(c, false, v == null ? null : v); }catch(e){} remember(); changed(); }
  function insertHTML(html){ ed.focus(); restore(); try{ document.execCommand('insertHTML', false, html); }catch(e){ ed.insertAdjacentHTML('beforeend', html); } remember(); changed(); }
  function insertBlock(html){
    ed.focus(); restore();
    var s = window.getSelection(), node = s.rangeCount ? s.getRangeAt(0).startContainer : null, blk = null;
    while(node && node !== ed){ if(node.parentNode === ed) blk = node; node = node.parentNode; }
    var t = document.createElement('div'); t.innerHTML = html + '<p><br></p>';
    var ref = blk && blk.nodeType === 1 ? blk.nextSibling : null, last = null;
    while(t.firstChild){ last = t.firstChild; if(blk && blk.nodeType === 1) ed.insertBefore(last, ref); else ed.appendChild(last); }
    if(last){ var r = document.createRange(); r.selectNodeContents(last); r.collapse(true); s.removeAllRanges(); s.addRange(r); range = r.cloneRange(); try{ last.scrollIntoView(false); }catch(e){} }
    changed();
  }
  try{ document.execCommand('defaultParagraphSeparator', false, 'p'); document.execCommand('styleWithCSS', false, false); }catch(e){}

  ed.addEventListener('paste', function(e){
    var cd = e.clipboardData; if(!cd) return;
    e.preventDefault();
    var txt = cd.getData('text/plain') || '', parts = txt.replace(/\r/g, '').split(/\n+/).filter(function(x){ return x.trim(); });
    if(parts.length <= 1) document.execCommand('insertText', false, txt.replace(/\n/g, ' '));
    else document.execCommand('insertHTML', false, parts.map(function(p){ return '<p>'+BS.esc(p)+'</p>'; }).join(''));
    changed();
  });

  /* taps on special blocks */
  ed.addEventListener('click', function(e){
    var t = e.target, v = null, fig = null, fn = null, x, tbl = null;
    for(x = t; x && x !== ed; x = x.parentNode){ if(x.nodeType !== 1) continue; if(x.tagName === 'TABLE') tbl = x; if(x.classList.contains('verse')) v = x; if(x.tagName === 'FIGURE') fig = x; if(x.tagName === 'SUP' && x.classList.contains('fn')) fn = x; if(x.tagName === 'HR') fig = fig || x; }
    if(fn){ U.prompt(T('لمن‌لیک','Footnote'), fn.getAttribute('data-note') || '', {multi:true, hint:T('متن تش پرېږدئ که غواړئ لمن‌لیک پاک شي.','Leave the text empty to delete the footnote.')}).then(function(val){ if(val == null) return; if(val.trim()) fn.setAttribute('data-note', val.trim()); else fn.parentNode.removeChild(fn); changed(); }); }
    else if(tbl) tableDialog(tbl);
    else if(v) verseDialog(v);
    else if(fig && fig.tagName === 'FIGURE') imageMenu(fig);
    else if(fig) U.menu(fig.classList.contains('pagebreak') ? T('د پاڼې ماتول','Page break') : T('ګلکاري','Ornament'), [{icon:'trash', danger:true, label:T('لرې یې کړه','Remove'), fn:function(){ fig.parentNode.removeChild(fig); changed(); }}]);
  });

  function verseDialog(el){
    var ta = h('textarea', {class:'t', dir:book.dir, style:'min-height:190px;font-family:'+BS.fontStack(book.bodyFont)+';font-size:17px;line-height:2', placeholder:T('لومړۍ مصرع\nدویمه مصرع\n\n(تشه کرښه = نوی بند)','First line\nSecond line\n\n(blank line = new stanza)')});
    var ti = h('input', {class:'t', type:'text', dir:book.dir, placeholder:T('د شعر سرلیک (اختیاري)','Poem title (optional)')}), layout = 'v-two';
    if(el){ ta.value = verseLines(el).join('\n'); var vt = el.querySelector('.vt'); ti.value = vt ? vt.textContent : ''; ['v-two','v-just','v-stack','v-step'].forEach(function(c){ if(el.classList.contains(c)) layout = c; }); }
    var chips = U.chips([['v-two', T('دوه ستنې (غزل)','Two columns (ghazal)')], ['v-just', T('دوه ستنې — کش شوې','Two columns — stretched')], ['v-stack', T('منځ کې لاندې‌باندې','Centred, stacked')], ['v-step', T('پوړۍ (آزاد شعر)','Stepped (free verse)')]], layout, function(v){ layout = v; });
    U.modal(el ? T('شعر سم کړه','Edit the poem') : T('شعر ورګډ کړه','Insert a poem'), [
      h('p', {class:'hint', text:T('هره مصرع په بېله کرښه ولیکئ. دوه مصرعې یو بیت جوړوي. د بندونو ترمنځ یوه تشه کرښه پرېږدئ.','Write each half-line (misra) on its own line. Two lines make one couplet. Leave a blank line between stanzas.')}),
      h('label', {class:'f'}, [h('span', {text:T('سرلیک','Title')}), ti]), h('label', {class:'f'}, [h('span', {text:T('مصرعې','Lines')}), ta]), h('label', {class:'f'}, [h('span', {text:T('بڼه','Layout')}), chips])
    ], [el ? [T('پاک یې کړه','Delete'), 'danger', function(){ el.parentNode.removeChild(el); changed(); }] : [T('لغوه','Cancel'), 'ghost'],
        [T('سمه ده','OK'), 'gold', function(){
          var lines = ta.value.replace(/\r/g, '').split('\n');
          if(!lines.join('').trim()){ U.toast(T('لومړی مصرعې ولیکئ','Write the lines first')); return false; }
          var html = BS.verseHTML(ti.value.trim(), lines, layout);
          if(el){ var t = document.createElement('div'); t.innerHTML = html; el.parentNode.replaceChild(t.firstChild, el); changed(); } else insertBlock(html);
        }]]);
  }
  function curBlock(){ restore(); var s2 = window.getSelection(), node = s2.rangeCount ? s2.getRangeAt(0).startContainer : null, blk = null; while(node && node !== ed){ if(node.parentNode === ed) blk = node; node = node.parentNode; } return blk && blk.nodeType === 1 ? blk : null; }
  function indent(d){
    var b = curBlock(); if(!b){ U.toast(T('لومړی په پاراګراف کې ټک وکړئ','Tap inside a paragraph first')); return; }
    var lv = b.classList.contains('ind3') ? 3 : b.classList.contains('ind2') ? 2 : b.classList.contains('ind1') ? 1 : 0, nv = Math.max(0, Math.min(3, lv + d));
    b.classList.remove('ind1'); b.classList.remove('ind2'); b.classList.remove('ind3'); if(nv) b.classList.add('ind'+nv); changed();
  }
  function tableDialog(el){
    var rows = [], ta = h('textarea', {class:'t', dir:book.dir, style:'min-height:170px', placeholder:T('نوم | عمر | ښار\nاحمد | ۲۵ | ګردېز\nمحمود | ۳۰ | کابل','Name | Age | City\nAhmad | 25 | Gardez\nMahmud | 30 | Kabul')});
    if(el){ Array.prototype.forEach.call(el.querySelectorAll('tr'), function(tr){ rows.push(Array.prototype.map.call(tr.children, function(td){ return td.textContent.trim(); }).join(' | ')); }); ta.value = rows.join('\n'); }
    U.modal(el ? T('جدول سم کړه','Edit the table') : T('جدول ورګډ کړه','Insert a table'), [h('p', {class:'hint', text:T('هر قطار په بېله کرښه ولیکئ او خانې په | (ولاړه کرښه) بېلې کړئ. لومړی قطار سرلیک دی.','One row per line; separate the cells with | (vertical bar). The first row is the heading row.')}), ta],
      [el ? [T('پاک یې کړه','Delete'), 'danger', function(){ el.parentNode.removeChild(el); changed(); }] : [T('لغوه','Cancel'), 'ghost'], [T('سمه ده','OK'), 'gold', function(){
        var lines = ta.value.replace(/\r/g, '').split('\n').filter(function(x){ return x.trim(); }); if(!lines.length){ U.toast(T('لومړی قطارونه ولیکئ','Write the rows first')); return false; }
        var cols = 0, data = lines.map(function(l){ var c = l.split('|').map(function(x){ return x.trim(); }); cols = Math.max(cols, c.length); return c; });
        var html = '<table class="tbl atom" contenteditable="false"><tbody>'+data.map(function(r){ var o = '<tr>'; for(var k=0;k<cols;k++) o += '<td>'+BS.esc(r[k] || '')+'</td>'; return o+'</tr>'; }).join('')+'</tbody></table>';
        if(el){ var t = document.createElement('div'); t.innerHTML = html; el.parentNode.replaceChild(t.firstChild, el); changed(); } else insertBlock(html);
      }]]);
  }
  function imageMenu(fig){
    function size(c){ return function(){ ['w40','w55','w70','w85','w100'].forEach(function(x){ fig.classList.remove(x); }); fig.classList.add(c); changed(); }; }
    U.menu(T('انځور','Picture'), [
      {icon:'image', label:T('کوچنی (۴۰٪)','Small (40%)'), fn:size('w40')}, {icon:'image', label:T('منځنی (۷۰٪)','Medium (70%)'), fn:size('w70')}, {icon:'image', label:T('ټول پلنوالی','Full width'), fn:size('w100')},
      {icon:'type', label:T('د انځور لاندې لیک','Caption'), fn:function(){ var fc = fig.querySelector('figcaption'); U.prompt(T('د انځور لاندې لیک','Caption'), fc ? fc.textContent : '').then(function(v){ if(v == null) return; if(!v.trim()){ if(fc) fig.removeChild(fc); } else { if(!fc){ fc = document.createElement('figcaption'); fig.appendChild(fc); } fc.textContent = v.trim(); } changed(); }); }},
      {icon:'trash', danger:true, label:T('انځور لرې کړه','Remove picture'), fn:function(){ fig.parentNode.removeChild(fig); changed(); }}
    ]);
  }
  function findReplace(){
    var f = h('input', {class:'t', type:'text', dir:'auto'}), r = h('input', {class:'t', type:'text', dir:'auto'}), info = h('p', {class:'hint'}), m;
    function nodes(){ var w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT, null, false), a = [], x; while((x = w.nextNode())) a.push(x); return a; }
    function countOf(q){ var c = 0; nodes().forEach(function(t){ c += t.data.split(q).length - 1; }); return c; }
    m = U.modal(T('لټون او بدلول','Find and replace'), [h('label', {class:'f'}, [h('span', {text:T('ولټوه','Find')}), f]), h('label', {class:'f'}, [h('span', {text:T('پر ځای یې ولیکه','Replace with')}), r]), info,
      h('div', {class:'btnrow'}, [
        btn(T('وشمېره','Count'), 'ghost', function(){ var q = f.value; if(!q) return; info.textContent = U.num(countOf(q))+' '+T('ځله وموندل شو (په دې برخه کې)','found (in this part)'); }),
        btn(T('لومړی وښیه','Show first'), 'ghost', function(){
          var q = f.value; if(!q) return; var c = countOf(q); if(!c){ info.textContent = T('ونه موندل شو','Not found'); return; }
          m.close(); var list = nodes(), i, k;
          for(i=0;i<list.length;i++){ k = list[i].data.indexOf(q); if(k >= 0){ var rg = document.createRange(); rg.setStart(list[i], k); rg.setEnd(list[i], k + q.length); var s = window.getSelection(); s.removeAllRanges(); s.addRange(rg); try{ (list[i].parentNode).scrollIntoView(false); }catch(e){} break; } }
          U.toast(U.num(c)+' '+T('ځله وموندل شو','found'));
        }),
        btn(T('ټول بدل کړه','Replace all'), 'gold', function(){
          var q = f.value; if(!q) return; var c = countOf(q); if(!c){ info.textContent = T('ونه موندل شو','Not found'); return; }
          nodes().forEach(function(t){ if(t.data.indexOf(q) >= 0) t.data = t.data.split(q).join(r.value); });
          changed(); flush(); m.close(); U.toast(U.num(c)+' '+T('ځایه بدل شو','replaced'));
        })])]);
  }
  function moreMenu(){
    U.menu(U.secName(book, sec), [
      {icon:'search', label:T('لټون او بدلول','Find and replace'), fn:findReplace},
      {icon:'note', label:T('شخصي یادښت (نه چاپېږي)','Private note (not printed)'), fn:function(){ U.prompt(T('شخصي یادښت','Private note'), sec.notes || '', {multi:true, hint:T('نظرونه، هغه څه چې باید اضافه شي، سرچینې… دا په کتاب کې نه چاپېږي.','Ideas, things to add, sources… Never printed in the book.')}).then(function(v){ if(v != null){ sec.notes = v; dirty = true; flush(); BS.saveBook(book); } }); }},
      {icon:'list', label:T('سرلیکونه','Outline'), fn:outline},
      {icon:'undo', label:T('پخوانۍ نسخې','Earlier versions'), fn:function(){ flush(); U.historySheet(book, sec, function(){ ed.innerHTML = BS.cleanHTML(BS.getContent(book, sec)); count(); }); }},
      {icon:'eye', label:document.body.classList.contains('focus') ? T('له تمرکز حالته ووځه','Leave focus mode') : T('د تمرکز حالت (ټوله پرده)','Focus mode (full screen)'), fn:function(){ document.body.classList.toggle('focus'); }},
      {icon:'upload', label:T('له TXT فایل څخه','From a TXT file'), fn:function(){ BS.native.pickText().then(function(t){ if(t == null) return; var parts = String(t).replace(/\r/g, '').split(/\n+/).filter(function(x){ return x.trim(); }); if(!parts.length) return; insertBlock(parts.map(function(p){ return '<p>'+BS.esc(p)+'</p>'; }).join('')); U.toast(U.num(parts.length)+' '+T('پاراګرافه راوړل شول','paragraphs brought in')); }); }}
    ]);
  }
  function outline(){
    var hs = ed.querySelectorAll('h2,h3'), items = [];
    Array.prototype.forEach.call(hs, function(x){ if(x.textContent.trim()) items.push({icon:x.tagName === 'H2' ? 'type' : 'chev', label:(x.tagName === 'H3' ? '— ' : '')+x.textContent.trim().slice(0, 60), fn:function(){ try{ x.scrollIntoView(true); }catch(e){} }}); });
    if(!items.length){ U.toast(T('په دې برخه کې لا سرلیک نشته','This section has no headings yet')); return; }
    U.menu(T('جوړښت','Outline'), items);
  }
  var prevLeave2 = U.leave; U.leave = function(){ document.body.classList.remove('focus'); prevLeave2(); };

  /* toolbar */
  function tbtn(content, title, fn, cls){
    var b = h('button', {title:title, 'aria-label':title, class:cls || ''});
    if(typeof content === 'string') b.innerHTML = content; else b.appendChild(content);
    b.addEventListener('mousedown', function(e){ e.preventDefault(); });
    b.addEventListener('click', function(e){ e.preventDefault(); fn(); });
    tb.appendChild(b); return b;
  }
  function sp(){ tb.appendChild(h('i', {class:'sp'})); }
  var rtl = book.dir === 'rtl';
  /* 1.2: text size of this section, right here */
  function sizeBy(dv){ flush(); var cur = +(BS.effStyle(book, sec).fsAdj || 0), v = Math.max(-6, Math.min(8, +(cur + dv).toFixed(1))); BS.setStyle(book, sec, {fsAdj:v}, (BS.isItem(sec) && !sec.own) ? 'default' : 'own'); U.touch(true); applyFont(); U.toast(U.num(+(book.fs + v).toFixed(1))+' pt'); }
  tbtn('A−', T('لیک کوچنی کړه','Smaller text'), function(){ sizeBy(-0.5); }, 'txt');
  tbtn('A+', T('لیک لوی کړه','Larger text'), function(){ sizeBy(0.5); }, 'txt');
  sp();
  tbtn('<b>B</b>', T('غټ','Bold'), function(){ cmd('bold'); });
  tbtn('<i style="font-family:serif">I</i>', T('کوږ','Italic'), function(){ cmd('italic'); });
  tbtn('<u>U</u>', T('لاندې کرښه','Underline'), function(){ cmd('underline'); });
  tbtn('<s>S</s>', T('کرښه پرې','Strikethrough'), function(){ cmd('strikeThrough'); });
  tbtn('<span style="color:#b3261e;font-weight:700">A</span>', T('د لیک رنګ','Text colour'), function(){ remember(); U.pickColor(T('د لیک رنګ','Text colour'), '#b3261e').then(function(c){ if(c) cmd('foreColor', c); }); });
  tbtn('<span style="background:#fff3a3;color:#17202e;padding:0 5px;border-radius:3px">A</span>', T('روښانه کول','Highlight'), function(){ remember(); U.menu(T('روښانه کول','Highlight'), [
    {icon:'star', label:T('ژېړ','Yellow'), fn:function(){ cmd('hiliteColor', '#fff3a3'); }}, {icon:'star', label:T('شین','Green'), fn:function(){ cmd('hiliteColor', '#cdebc5'); }}, {icon:'star', label:T('ګلابي','Pink'), fn:function(){ cmd('hiliteColor', '#f9cfd6'); }},
    {icon:'close', label:T('روښانتیا لرې کړه','Remove the highlight'), fn:function(){ cmd('hiliteColor', 'transparent'); }}]); });
  sp();
  tbtn(T('سرلیک','Heading'), T('لوی سرلیک','Heading'), function(){ cmd('formatBlock', 'h2'); }, 'txt');
  tbtn(T('واړه سرلیک','Subheading'), T('واړه سرلیک','Subheading'), function(){ cmd('formatBlock', 'h3'); }, 'txt');
  tbtn(T('متن','Text'), T('عادي متن','Normal text'), function(){ cmd('formatBlock', 'p'); }, 'txt');
  sp();
  tbtn(icon('quote'), T('وینا','Quote'), function(){ cmd('formatBlock', 'blockquote'); });
  tbtn(icon('ul'), T('ټکي‌دار لېست','Bulleted list'), function(){ cmd('insertUnorderedList'); });
  tbtn(icon('ol'), T('شمېر لرونکی لېست','Numbered list'), function(){ cmd('insertOrderedList'); });
  sp();
  tbtn(icon(rtl ? 'al_e' : 'al_s'), T('پیل ته','Align to start'), function(){ cmd(rtl ? 'justifyRight' : 'justifyLeft'); });
  tbtn(icon('al_c'), T('منځ','Centre'), function(){ cmd('justifyCenter'); });
  tbtn(icon(rtl ? 'al_s' : 'al_e'), T('پای ته','Align to end'), function(){ cmd(rtl ? 'justifyLeft' : 'justifyRight'); });
  tbtn(icon('al_j'), T('دواړه خواوې','Justify'), function(){ cmd('justifyFull'); });
  tbtn(T('دننه ⇥','Indent'), T('پاراګراف دننه کړه','Indent the paragraph'), function(){ indent(1); }, 'txt');
  tbtn(T('بهر ⇤','Outdent'), T('پاراګراف بهر کړه','Outdent the paragraph'), function(){ indent(-1); }, 'txt');
  sp();
  tbtn(T('شعر','Poem'), T('شعر / بیتونه','Poem / couplets'), function(){ remember(); verseDialog(null); }, 'txt');
  tbtn(icon('image'), T('انځور','Picture'), function(){ remember(); U.pickImage(1400, 0.82).then(function(d){ if(!d) return; insertBlock('<figure class="img w70 atom" contenteditable="false"><img src="'+d+'" alt=""></figure>'); }); });
  tbtn(T('لمن‌لیک','Footnote'), T('لمن‌لیک','Footnote'), function(){ remember(); U.prompt(T('لمن‌لیک','Footnote'), '', {multi:true, hint:T('دا متن به د همدې پاڼې په پای کې له شمېرې سره چاپ شي.','This text is printed at the foot of the same page, with a number.')}).then(function(v){ if(v && v.trim()) insertHTML('<sup class="fn" contenteditable="false" data-note="'+BS.esc(v.trim())+'">*</sup>&#8203;'); }); }, 'txt');
  tbtn(T('لینک','Link'), T('لینک','Link'), function(){ remember(); var sel = String(window.getSelection()); U.prompt(T('د لینک پته','Link address'), 'https://', {hint:T('یوازې http:// یا https:// پتې منل کېږي. لومړی هغه متن وټاکئ چې لینک پرې وي.','Only http:// or https:// addresses are accepted. Select the text for the link first.')}).then(function(v){
    if(!v) return; v = v.trim(); if(!/^https?:\/\/[^\s"'<>]+$/i.test(v)){ U.toast(T('پته سمه نه ده','That address is not valid')); return; }
    if(sel) cmd('createLink', v); else insertHTML('<a href="'+BS.esc(v)+'">'+BS.esc(v)+'</a>&#8203;'); }); }, 'txt');
  tbtn(T('جدول','Table'), T('ساده جدول','Simple table'), function(){ remember(); tableDialog(null); }, 'txt');
  tbtn(T('سرچینه','Source'), T('سرچینه / اخځ','Citation'), function(){ remember(); U.prompt(T('سرچینه','Citation'), '', {multi:true, hint:T('لکه: لیکوال، د کتاب نوم، خپرندوی، کال، مخ. دا د پاڼې په پای کې د لمن‌لیک په توګه چاپېږي.','For example: author, title, publisher, year, page. It is printed as a footnote at the foot of the page.')}).then(function(v){ if(v && v.trim()) insertHTML('<sup class="fn" contenteditable="false" data-note="'+BS.esc(v.trim())+'">*</sup>&#8203;'); }); }, 'txt');
  tbtn(icon('orn'), T('ګلکاري (د برخو بېلوونکی)','Ornament (scene break)'), function(){ insertBlock('<hr class="orn">'); });
  tbtn(icon('brk'), T('نوې پاڼه','Page break'), function(){ insertBlock('<hr class="pagebreak" data-l="'+T('نوې پاڼه','new page')+'">'); });
  sp();
  tbtn(icon('undo'), T('بېرته','Undo'), function(){ cmd('undo'); });
  tbtn(icon('redo'), T('بیا','Redo'), function(){ cmd('redo'); });

  if(!ed.textContent.trim() && !ed.querySelector('img')) setTimeout(function(){ try{ ed.focus(); }catch(e){} }, 60);
};
document.addEventListener('visibilitychange', function(){ if(document.hidden){ try{ if(U._flushEditor) U._flushEditor(); if(U.flushBook) U.flushBook(); }catch(e){} } });
window.addEventListener('pagehide', function(){ try{ if(U._flushEditor) U._flushEditor(); }catch(e){} });
})();
