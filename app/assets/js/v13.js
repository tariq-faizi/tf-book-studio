/* TF Book Studio 1.3 — model: more ornaments, frames, openings, poem designs and titles, poetry templates,
   more cover layouts, a back cover of its own with palette suggestions, the bulk-paste router, the standard order. */
(function(){
'use strict';
var BS = window.BS, T = BS.T, L = BS.L;
BS.VERSION = '1.4';

/* ---------- ornaments ---------- */
var orn0 = BS.ornSVG;
BS.ornSVG = function(id, color){
  var a = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 24">', z = '</svg>', s = 'fill="none" stroke="'+color+'" stroke-width="1.4" stroke-linecap="round"', f = 'fill="'+color+'"';
  switch(id){
    case 'lotus': return a+'<path '+f+' d="M100 2c4 5 4 13 0 19c-4-6-4-14 0-19z"/><path '+f+' d="M91 8c5 2 8 7 8 13c-6-2-9-7-8-13zM109 8c-5 2-8 7-8 13c6-2 9-7 8-13z"/><path '+s+' d="M24 17h56M120 17h56"/><circle '+f+' cx="18" cy="17" r="1.8"/><circle '+f+' cx="182" cy="17" r="1.8"/>'+z;
    case 'crescent': return a+'<path '+f+' d="M103 3a9 9 0 1 0 0 18a7.2 7.2 0 1 1 0-18z"/><path '+f+' d="M108 8l1.1 2.9 2.9 1.1-2.9 1.1-1.1 2.9-1.1-2.9-2.9-1.1 2.9-1.1z"/><path '+s+' d="M24 12h60M124 12h52"/>'+z;
    case 'knot': return a+'<path '+s+' d="M70 12c6-10 14-10 20 0s14 10 20 0 14-10 20 0M70 12c6 10 14 10 20 0s14-10 20 0 14 10 20 0"/><path '+s+' d="M20 12h44M136 12h44"/>'+z;
    case 'tulip': return a+'<path '+f+' d="M100 22c-7-3-9-10-7-17l3.5 4.5L100 3l3.5 6.5L107 5c2 7 0 14-7 17z"/><path '+s+' d="M26 15h58M116 15h58"/>'+z;
    case 'rosette': return a+'<path '+f+' d="M100 3l9 9-9 9-9-9z"/><path '+s+' d="M93.5 5.500h13v13h-13z"/><path '+f+' d="M76 9l3 3-3 3-3-3zM124 9l3 3-3 3-3-3z"/><path '+s+' d="M22 12h46M132 12h46"/>'+z;
    case 'vine': return a+'<path '+s+' d="M95 12c-8-10-18-8-22 0s-14 10-22 0-14-8-20 0M105 12c8-10 18-8 22 0s14 10 22 0 14-8 20 0"/><circle '+f+' cx="100" cy="12" r="3"/>'+z;
    case 'tri': return a+'<path '+f+' d="M100 5l7 7-7 7-7-7zM82 8l4 4-4 4-4-4zM118 8l4 4-4 4-4-4zM68 10l2 2-2 2-2-2zM132 10l2 2-2 2-2-2z"/>'+z;
    case 'bracket': return a+'<path '+s+' d="M84 4c-6 3-6 13 0 16M116 4c6 3 6 13 0 16"/><path '+f+' d="M100 7l5 5-5 5-5-5z"/><path '+s+' d="M30 12h44M126 12h44"/>'+z;
    default: return orn0(id, color);
  }
};
(function(){
  var none = BS.ORNS.pop();
  BS.ORNS.push({id:'lotus', name:{ps:'نیلوفر', en:'Lotus'}}, {id:'tulip', name:{ps:'غاټول', en:'Tulip'}}, {id:'crescent', name:{ps:'میاشت', en:'Crescent'}},
    {id:'rosette', name:{ps:'اته‌ګوټی', en:'Rosette'}}, {id:'knot', name:{ps:'غوټه', en:'Knot'}}, {id:'vine', name:{ps:'تاک', en:'Vine'}},
    {id:'tri', name:{ps:'درې الماس', en:'Three diamonds'}}, {id:'bracket', name:{ps:'قوس', en:'Brackets'}}, none);
})();

/* ---------- page frames (one list for every screen) ---------- */
BS.FRAMES = [
  {id:'none', name:{ps:'هېڅ', en:'None'}}, {id:'single', name:{ps:'یوه کرښه', en:'Single'}}, {id:'double', name:{ps:'دوه کرښې', en:'Double'}},
  {id:'round', name:{ps:'ټکي‌دار', en:'Dashed'}}, {id:'corners', name:{ps:'ګوټونه', en:'Corners'}}, {id:'tworule', name:{ps:'پاس او لاندې', en:'Top and bottom'}},
  {id:'ornate', name:{ps:'ښکلی', en:'Ornate'}}, {id:'thick', name:{ps:'پنډ', en:'Thick'}}
];

/* ---------- chapter openings ---------- */
BS.OPENS.push({id:'twoline', name:{ps:'دوه کرښې', en:'Two rules'}}, {id:'ribbon', name:{ps:'پټۍ', en:'Ribbon'}}, {id:'capsule', name:{ps:'کپسول', en:'Capsule'}},
  {id:'corner', name:{ps:'ګوټ', en:'Corner'}}, {id:'circle', name:{ps:'ګرده شمېره', en:'Number in circle'}});

/* ---------- poem page designs ---------- */
BS.POEM_DESIGNS.push(
  {id:'dot2',    mode:'pair', name:{ps:'دوه ستنې — منځ الماس', en:'Two columns — centre diamond'}, d:{ptitle:'orn'}},
  {id:'lined',   mode:'pair', name:{ps:'دوه ستنې — لاندې ټکي', en:'Two columns — dotted rules'}, d:{ptitle:'twoline'}},
  {id:'zebra',   mode:'pair', name:{ps:'دوه ستنې — یو په منځ کې سیوری', en:'Two columns — shaded rows'}, d:{ptitle:'capsule'}},
  {id:'tint',    mode:'pair', name:{ps:'دوه ستنې — رنګه تخته', en:'Two columns — tinted panel'}, d:{ptitle:'plain'}},
  {id:'double',  mode:'pair', frame:true, name:{ps:'دوه ستنې — ښکلی چوکاټ', en:'Two columns — ornate frame'}, d:{ptitle:'orn', vcenter:false}},
  {id:'thin',    mode:'pair', frame:true, name:{ps:'دوه ستنې — نری چوکاټ', en:'Two columns — thin frame'}, d:{ptitle:'ribbon', vcenter:false}},
  {id:'arch',    mode:'pair', frame:true, name:{ps:'محراب', en:'Arch'}, d:{ptitle:'plain', vcenter:true}},
  {id:'corners', mode:'pair', frame:true, name:{ps:'ګوټونه', en:'Corners'}, d:{ptitle:'ornate', vcenter:true}},
  {id:'lead',    mode:'pair', name:{ps:'مطلع غټه', en:'Large first couplet'}, d:{ptitle:'plain'}},
  {id:'brace',   mode:'pair', name:{ps:'منځني — لنډه کرښه', en:'Centred — short rule'}, d:{ptitle:'big'}},
  {id:'outline', mode:'pair', name:{ps:'بیت په چوکاټ کې', en:'Outlined couplets'}, d:{ptitle:'capsule'}},
  {id:'qbox',    mode:'quat', name:{ps:'څلوریزه — چوکاټ', en:'Quatrain — boxed'}, d:{ptitle:'plain', vcenter:true, newPage:true}},
  {id:'qside',   mode:'quat', name:{ps:'څلوریزه — څنګ کرښې', en:'Quatrain — side rules'}, d:{ptitle:'plain', vcenter:true, newPage:true}},
  {id:'qorn',    mode:'quat', needOrn:true, name:{ps:'بندونه — ترمنځ ګلکاري', en:'Stanzas with ornaments'}, d:{ptitle:'orn', vcenter:false}},
  {id:'fcenter', mode:'line', name:{ps:'آزاد — منځنی', en:'Free verse — centred'}, d:{ptitle:'plain'}},
  {id:'fend',    mode:'line', name:{ps:'آزاد — دننه', en:'Free verse — indented'}, d:{ptitle:'start'}}
);
BS.POEM_TITLES.push({id:'ribbon', name:{ps:'پټۍ', en:'Ribbon'}}, {id:'capsule', name:{ps:'کپسول', en:'Capsule'}}, {id:'twoline', name:{ps:'دوه کرښې', en:'Two rules'}},
  {id:'dots', name:{ps:'دوه ټکي', en:'Two dots'}}, {id:'big', name:{ps:'غټ', en:'Large'}}, {id:'start', name:{ps:'له پیله', en:'From the start'}});

/* ---------- poetry templates ---------- */
(function(){
  var at = 0; BS.TEMPLATES.forEach(function(t, i){ if(t.id === 'poetry') at = i + 1; });
  BS.tplOf('poetry').poem = true;
  var add = [
    {id:'diwan', poem:true, pd:'double', name:{ps:'دېوان', en:'Divan'}, desc:{ps:'کلاسیک دېوان، سور او طلايي', en:'Classic divan, maroon and gold'},
     body:'amiri', head:'nastaliq', fs:13, lh:2, ink:'#231a16', accent:'#7a1f2b', accent2:'#b8902f', paper:'#fffaf0', open:'ornate', orn:'lotus', indent:false, frame:'none', rule:false, align:'center',
     cover:{layout:'arch', c1:'#5a1220', c2:'#2b0810', fg:'#f6e7c1', accent:'#d4af37', pattern:'girih'}},
    {id:'ghazalzar', poem:true, pd:'two', name:{ps:'زرین غزل', en:'Golden ghazal'}, desc:{ps:'شین‌آبي او طلايي، ګوټونه', en:'Teal and gold, corner frame'},
     body:'schz', head:'amiri', fs:13, lh:2.05, ink:'#16232a', accent:'#0f4c5c', accent2:'#c9a24b', paper:'#fffdf8', open:'twoline', orn:'rosette', indent:false, frame:'corners', rule:false, align:'center',
     cover:{layout:'corners', c1:'#0f4c5c', c2:'#07262e', fg:'#f7ecd0', accent:'#d9b25f', pattern:'diamonds'}},
    {id:'bahar', poem:true, pd:'stack', name:{ps:'پسرلی', en:'Spring'}, desc:{ps:'شین او ګلابي، غاټول', en:'Green and rose, tulip ornament'},
     body:'naskh', head:'lateef', fs:13, lh:2.05, ink:'#1f2a1f', accent:'#2f6b3f', accent2:'#c2557a', paper:'#fbfdf7', open:'centered', orn:'tulip', indent:false, frame:'none', rule:false, align:'center',
     cover:{layout:'circle', c1:'#e9f1df', c2:'#cfe0bf', fg:'#24452c', accent:'#c2557a', pattern:'none'}},
    {id:'shab', poem:true, pd:'divider', name:{ps:'د شپې اسمان', en:'Night sky'}, desc:{ps:'تور نیلي، ستوري او میاشت', en:'Midnight blue, stars and crescent'},
     body:'schz', head:'vazir', fs:12.5, lh:2.05, ink:'#1a2233', accent:'#1b2a55', accent2:'#8a7a3a', paper:'#fdfdfb', open:'capsule', orn:'crescent', indent:false, frame:'none', rule:false, align:'center',
     cover:{layout:'plaque', c1:'#0d1730', c2:'#1b2a55', fg:'#eef1fb', accent:'#e2c77a', pattern:'stars'}},
    {id:'gulab', poem:true, pd:'lead', name:{ps:'ګلاب', en:'Rose'}, desc:{ps:'ګلابي او خړ، نرم زینت', en:'Rose and warm grey, soft ornament'},
     body:'lateef', head:'nastaliq', fs:13.5, lh:2, ink:'#2b2226', accent:'#9b2c4e', accent2:'#c98a9b', paper:'#fffafb', open:'ornate', orn:'vine', indent:false, frame:'none', rule:false, align:'center',
     cover:{layout:'stripe', c1:'#7d2140', c2:'#4a1226', fg:'#fdeef2', accent:'#f0c2cf', pattern:'none'}},
    {id:'sada', poem:true, pd:'brace', name:{ps:'ساده شعر', en:'Plain verse'}, desc:{ps:'سپین، آرام، عصري', en:'White, calm, modern'},
     body:'vazir', head:'vazir', fs:11.5, lh:2.15, ink:'#222222', accent:'#222222', accent2:'#b3541e', paper:'#ffffff', open:'minimal', orn:'line', indent:false, frame:'none', rule:false, align:'center',
     cover:{layout:'minimal', c1:'#faf8f3', c2:'#faf8f3', fg:'#1c1c1c', accent:'#b3541e', pattern:'none'}},
    {id:'zarin', poem:true, pd:'arch', name:{ps:'زرین محراب', en:'Golden arch'}, desc:{ps:'شین او طلايي، محراب چوکاټ', en:'Green and gold, arch frame'},
     body:'amiri', head:'kufi', fs:12.5, lh:2, ink:'#17251b', accent:'#14532d', accent2:'#b8902f', paper:'#fffef8', open:'ribbon', orn:'knot', indent:false, frame:'none', rule:false, align:'center',
     cover:{layout:'border', c1:'#0f3d24', c2:'#082414', fg:'#f5e6b8', accent:'#d4af37', pattern:'girih'}},
    {id:'kohsar', poem:true, pd:'lined', name:{ps:'غرنی', en:'Highland'}, desc:{ps:'خړ نیلي او نارنجي، پټۍ سرلیک', en:'Slate blue and amber, ribbon titles'},
     body:'naskh', head:'estedad', fs:12, lh:2.05, ink:'#1f2730', accent:'#33475b', accent2:'#c9772e', paper:'#ffffff', open:'corner', orn:'tri', indent:false, frame:'none', rule:false, align:'center',
     cover:{layout:'base', c1:'#33475b', c2:'#1d2a37', fg:'#f4f1ea', accent:'#e8a04f', pattern:'lines'}}
  ];
  Array.prototype.splice.apply(BS.TEMPLATES, [at, 0].concat(add));
})();

/* ---------- cover layouts ---------- */
(function(){
  var free = {classic:1, frame:1, side:1, minimal:1};
  BS.COVER_LAYOUTS.forEach(function(l){ if(free[l.id]) l.free = true; });
  BS.COVER_LAYOUTS.push(
    {id:'arch', free:true, name:{ps:'محراب', en:'Arch'}}, {id:'corners', free:true, name:{ps:'ګوټونه', en:'Corners'}},
    {id:'border', free:true, name:{ps:'پنډه حاشیه', en:'Thick border'}}, {id:'stripe', free:true, name:{ps:'پاس او لاندې کرښې', en:'Top and bottom rules'}},
    {id:'dband', free:true, name:{ps:'دوه پټۍ', en:'Two bands'}}, {id:'base', name:{ps:'لاندې پټۍ', en:'Base band'}},
    {id:'diag', name:{ps:'کږه برخه', en:'Diagonal'}}, {id:'plaque', name:{ps:'تخته', en:'Plaque'}},
    {id:'window', name:{ps:'کړکۍ انځور', en:'Picture window'}}, {id:'circle', name:{ps:'ګرد انځور', en:'Round picture'}},
    {id:'column', free:true, name:{ps:'ستون', en:'Column'}});
  BS.coverLayout = function(id){ for(var i=0;i<BS.COVER_LAYOUTS.length;i++) if(BS.COVER_LAYOUTS[i].id === id) return BS.COVER_LAYOUTS[i]; return BS.COVER_LAYOUTS[0]; };
  BS.BACK_LAYOUTS = [
    {id:'panel', name:{ps:'تخته', en:'Panel'}}, {id:'plain', name:{ps:'ساده', en:'Plain'}}, {id:'frame', name:{ps:'چوکاټ', en:'Framed'}},
    {id:'band', name:{ps:'پاس پټۍ', en:'Top band'}}, {id:'base', name:{ps:'لاندې پټۍ', en:'Base band'}}, {id:'quote', name:{ps:'وینا', en:'Quotation'}},
    {id:'photo', name:{ps:'ګرد انځور', en:'Round picture'}}];
  BS.COVER_FRAMES = [
    {id:'none', name:{ps:'هېڅ', en:'None'}}, {id:'line', name:{ps:'یوه کرښه', en:'Single'}}, {id:'double', name:{ps:'دوه کرښې', en:'Double'}},
    {id:'corners', name:{ps:'ګوټونه', en:'Corners'}}, {id:'round', name:{ps:'ګرد ګوټونه', en:'Rounded'}}, {id:'dash', name:{ps:'ټکي‌دار', en:'Dashed'}},
    {id:'thick', name:{ps:'پنډ', en:'Thick'}}, {id:'arch', name:{ps:'محراب', en:'Arch'}}];
  BS.PALETTES.push(['#0d1730','#1b2a55','#eef1fb','#e2c77a'], ['#7d2140','#4a1226','#fdeef2','#f0c2cf'], ['#e9f1df','#cfe0bf','#24452c','#c2557a'],
    ['#33475b','#1d2a37','#f4f1ea','#e8a04f'], ['#faf8f3','#efe9da','#1c1c1c','#9b2c4e'], ['#3b2f2a','#1f1815','#f3e9d8','#c9a24b'],
    ['#0f4c5c','#07262e','#f7ecd0','#d9b25f'], ['#5c5470','#352f44','#faf0e6','#dbd8e3']);
})();

/* ---------- colours: mixing, contrast, and palette suggestions for the back from the front ---------- */
function rgb(hex){ var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()), n = m ? parseInt(m[1], 16) : 0; return [n >> 16, (n >> 8) & 255, n & 255]; }
function hex(c){ return '#'+c.map(function(v){ v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '')+v.toString(16); }).join(''); }
BS.mix = function(a, b, t){ var x = rgb(a), y = rgb(b); return hex([x[0] + (y[0]-x[0])*t, x[1] + (y[1]-x[1])*t, x[2] + (y[2]-x[2])*t]); };
function lum(h){ var c = rgb(h).map(function(v){ v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]; }
BS.contrast = function(a, b){ var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function readable(bg, want, alt){ if(BS.contrast(bg, want) >= 4.5) return want; if(alt && BS.contrast(bg, alt) >= 4.5) return alt; return BS.contrast(bg, '#000000') >= BS.contrast(bg, '#ffffff') ? (BS.contrast(bg, '#1c1c1c') >= 4.5 ? '#1c1c1c' : '#000000') : '#ffffff'; }
/* five back palettes that go with a front cover; every one keeps the text readable (contrast ≥ 4.5) */
BS.backSuggest = function(front){
  front = front || {};
  var c1 = front.c1 || '#0b2545', c2 = front.c2 || c1, fg = front.fg || '#ffffff', ac = front.accent || '#c9a24b', out = [];
  function add(id, name, b1, b2, a){ var f = readable(b1, fg, c1); out.push({id:id, name:name, c1:b1, c2:b2, bg:b1 === b2 ? 'color' : 'gradient', fg:f, accent:BS.contrast(b1, a) >= 1.6 ? a : f}); }
  add('same', {ps:'همرنګ', en:'Same'}, c1, c2, ac);
  add('deep', {ps:'تیاره', en:'Deeper'}, BS.mix(c1, '#000000', 0.42), BS.mix(c2, '#000000', 0.55), ac);
  add('paper', {ps:'روښانه', en:'Light'}, BS.mix(c1, '#ffffff', lum(c1) > 0.5 ? 0.5 : 0.93), BS.mix(c1, '#ffffff', lum(c1) > 0.5 ? 0.3 : 0.86), lum(c1) > 0.5 ? ac : c1);
  add('accent', {ps:'ځلانده', en:'Accent'}, ac, BS.mix(ac, '#000000', 0.18), c1);
  add('second', {ps:'دویم رنګ', en:'Second'}, c2 !== c1 ? c2 : BS.mix(c1, ac, 0.22), c2 !== c1 ? BS.mix(c2, '#000000', 0.25) : BS.mix(c1, ac, 0.1), ac);
  return out;
};
/* the back gets settings of its own. For a book made before 1.3 they start as an exact copy of what was printed, so nothing changes by itself. */
BS.ensureBack = function(book){
  if(!book.backCover){ book.backCover = BS.backFromFront(book.cover || {}); book.backCover.box = true; }
  return book.backCover;
};
var create0 = BS.createBook;
BS.createBook = function(o){
  var b = create0(o), c = b.cover || {};
  b.backCover = {layout:'panel', c1:c.c1, c2:c.c2, bg:c.bg, fg:c.fg, accent:c.accent, pattern:c.pattern, img:'', thumb:'', box:true};
  var t = BS.tplOf(b.template);
  if(t.pd && BS.genreOf(b.kind || b.genre).poem && !o.design && BS.genreOf(b.kind || b.genre).design === 'stack') b.bodyStyle = BS.poemDefaults(t.pd);
  return b;
};
var lite0 = BS.coverLite;
BS.coverLite = function(book){ return lite0(book); };

/* ---------- the standard order of a printed book ---------- */
var FRONT_RANK = {halftitle:1, titlepage:2, copyright:3, dedication:4, ack:5, epigraph:6, about:7, toc:8, foreword:9, preface:10, intro:11};
var BACK_RANK = {conclusion:1, appendix:2, glossary:3, references:4, about:5, backcover:99};
function ranked(list, rank){
  var last = 0, keyed = list.map(function(s, i){ var r = rank[s.type]; if(r == null) r = last + 0.01 * (i + 1); else last = r; return {s:s, r:r, i:i}; });
  keyed.sort(function(a, b){ return a.r - b.r || a.i - b.i; });
  return keyed.map(function(x){ return x.s; });
}
BS.standardSections = function(book){
  var f = [], m = [], k = [];
  book.sections.forEach(function(s){ var z = BS.zoneOf(s); (z === 'front' ? f : z === 'back' ? k : m).push(s); });
  return ranked(f, FRONT_RANK).concat(m, ranked(k, BACK_RANK));
};
BS.isStandardOrder = function(book){ var st = BS.standardSections(book); return book.sections.every(function(s, i){ return s === st[i]; }); };
BS.standardOrder = function(book){ book.sections = BS.standardSections(book); return book; };

/* ---------- bulk paste: one long text, split and routed by marker lines ----------
   ***            between two poems / chapters (--- and === work too, or three empty lines)
   # title        the title of the next poem / chapter
   ### سریزه      everything below goes to that section (### شعرونه / ### متن returns to the poems / chapters) */
function norm(s){ return String(s || '').replace(/[\u0640\u200c\u200d:：]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
var ITEMS = {};
['شعرونه','شعر','غزلونه','غزل','متن','اصلي متن','څپرکي','څپرکی','کیسې','کیسه','poems','poem','text','chapters','chapter','stories','body'].forEach(function(w){ ITEMS[norm(w)] = 1; });
var ALIAS = {};
(function(){
  function a(type, list){ list.forEach(function(w){ ALIAS[norm(w)] = type; }); }
  a('preface', ['سریزه','preface','پیشگفتار','پیش لفظ']); a('intro', ['مقدمه','introduction','intro']); a('dedication', ['ډالۍ','اهدا','dedication','انتساب']);
  a('ack', ['مننلیک','مننه','acknowledgements','thanks','سپاس']); a('foreword', ['تقریظ','foreword','تقديم']); a('epigraph', ['زرینه وینا','وینا','epigraph']);
  a('about', ['د شاعر پېژندنه','د لیکوال پېژندنه','پېژندنه','پیژندنه','د شاعر پیژندنه','د لیکوال پیژندنه','ژوندلیک','about the author','about the poet','about']);
  a('conclusion', ['پایله','conclusion','وروستۍ خبره']); a('backcover', ['شا پوښ','شاپوښ','شاتنۍ پښتۍ','د شا پوښ','back cover','back']);
  a('copyright', ['د کتاب معلومات','پېژندپاڼه','book information','copyright']); a('glossary', ['وییپانګه','glossary']); a('references', ['اخځلیکونه','سرچینې','references']); a('appendix', ['ضمیمه','appendix']);
})();
BS.NO_TEXT = {toc:1, halftitle:1, titlepage:1, part:1};
function findTarget(book, name){
  var n = norm(name), i, s;
  if(ITEMS[n]) return {items:true};
  for(i=0;i<book.sections.length;i++){ s = book.sections[i]; if(!BS.isItem(s) && s.title && norm(s.title) === n) return {sec:s}; }
  var type = ALIAS[n];
  if(!type){ for(var t in BS.SECTIONS){ var nm = BS.SECTIONS[t].name; if(norm(nm.ps) === n || norm(nm.en) === n){ type = t; break; } } }
  if(!type){ for(var l in BS.SEC_TITLES){ for(var t2 in BS.SEC_TITLES[l]) if(BS.SEC_TITLES[l][t2] && norm(BS.SEC_TITLES[l][t2]) === n){ type = t2; break; } if(type) break; } }
  if(type === 'poem' || type === 'chapter') return {items:true};
  if(type){ for(i=0;i<book.sections.length;i++) if(book.sections[i].type === type) return {sec:book.sections[i]}; return {type:type}; }
  return {type:'custom'};
}
function linesHTML(text){ return String(text || '').replace(/\r/g, '').split('\n').map(function(l){ return l.trim(); }).filter(function(l){ return l; }).map(function(l){ return '<p>'+BS.esc(l)+'</p>'; }).join(''); }
/* returns the plan: [{kind:'sec'|'item', name, title, text, lines, sec, type, state:'new'|'fill'|'has'|'skip'}] */
BS.parseBulk = function(text, book, opt){
  opt = opt || {};
  var lines = String(text || '').replace(/\r/g, '').split('\n'), groups = [], cur = {items:true, name:'', buf:[]}, seenItems = false, plan = [];
  lines.forEach(function(l){
    var m = /^\s*#{3,}\s*([^#\s].*?)\s*#*\s*$/.exec(l);
    if(m){ groups.push(cur); var t = findTarget(book, m[1]); cur = {name:m[1].trim(), buf:[], items:!!t.items, sec:t.sec || null, type:t.type || null}; }
    else cur.buf.push(l);
  });
  groups.push(cur);
  var poemBook = BS.genreOf(book.kind || book.genre).poem || book.sections.some(function(s){ return s.type === 'poem'; });
  var itemType = poemBook ? 'poem' : 'chapter', w = BS.BOOKWORDS[BS.uiLang === 'en' ? 'en' : 'ps'], itemName = itemType === 'poem' ? w.poem : (w[book.unit] || w.chapter), n = 0;
  groups.forEach(function(g){
    var body = g.buf.join('\n');
    if(!body.trim()) return;
    if(g.items){
      BS.splitPoems(body).forEach(function(p){
        var title = p.title, tx = p.text;
        if(!title && opt.firstTitle){ var ls = tx.split('\n'); if(ls.length > 1){ title = ls.shift().trim(); tx = ls.join('\n').replace(/^\s*\n/, ''); } }
        if(!tx.trim()) return;
        n++; seenItems = true;
        plan.push({kind:'item', type:itemType, name:itemName+' '+n, title:title, text:tx, lines:tx.split('\n').filter(function(x){ return x.trim(); }).length, state:'new'});
      });
    } else {
      var s = g.sec, type = s ? s.type : g.type, tx = body.replace(/^\s*\n+/, '').replace(/\s+$/, '');
      var item = {kind:'sec', sec:s, type:type, name:s ? (s.title || L(BS.SECTIONS[s.type].name)) : (type === 'custom' ? g.name : L(BS.SECTIONS[type].name)), title:type === 'custom' && !s ? g.name : '', text:tx,
        lines:tx.split('\n').filter(function(x){ return x.trim(); }).length, zone:seenItems ? 'back' : 'front'};
      if(BS.NO_TEXT[type]) item.state = 'skip';
      else if(!s) item.state = 'new';
      else item.state = (s.words > 0 || BS.textOf(BS.getContent(book, s)).trim()) ? 'has' : 'fill';
      plan.push(item);
    }
  });
  return plan;
};
/* mode for sections that already have text: 'append' (default, nothing is lost) or 'replace' (the old text goes to "earlier versions" first) */
BS.applyBulk = function(book, plan, mode){
  var res = {items:0, secs:0, skipped:0, replaced:0, appended:0}, last = null;
  var itemType = null; plan.forEach(function(p){ if(p.kind === 'item') itemType = p.type; });
  var empty = itemType ? book.sections.filter(function(s){ return s.type === itemType && !s.words && !s.title && !BS.textOf(BS.getContent(book, s)).trim(); }) : [];
  book.sections.forEach(function(s){ if(s.type === itemType && empty.indexOf(s) < 0) last = s; });
  plan.forEach(function(p){
    if(p.state === 'skip'){ res.skipped++; return; }
    if(p.kind === 'item'){
      var s = empty.shift() || BS.addItem(book, last, p.type), html = p.type === 'poem' ? BS.poemHTML(p.text) : linesHTML(p.text);
      if(s.type === 'poem'){ s.own = false; s.style = {}; s.first = BS.poemFirstLine(html); }
      s.title = p.title || ''; s.on = true; BS.setContent(book, s, html); last = s; res.items++;
    } else {
      var sec = p.sec, h2 = linesHTML(p.text);
      if(!sec){ sec = BS.addSection(book, p.type, p.type === 'custom' ? p.zone : null, p.type === 'custom' ? p.title : undefined); }
      if(p.state === 'has'){
        var old = BS.getContent(book, sec);
        if(mode === 'replace'){ BS.snapshot(book, sec, old, true); res.replaced++; }
        else { h2 = old + h2; res.appended++; }
      }
      sec.on = true; BS.setContent(book, sec, h2); res.secs++;
    }
  });
  return res;
};
})();
