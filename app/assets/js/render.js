/* Book Studio — rendering: book styling, ornaments, cover, and the paginator that lays the book out into real pages. */
(function(){
'use strict';
var BS = window.BS;
var MM = 96/25.4;
BS.MM = MM;

function svgUrl(svg){ return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")'; }

/* ---------- ornaments (drawn as SVG so they never depend on a font) ---------- */
BS.ornSVG = function(id, color){
  var a = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 24">', z = '</svg>', s = 'fill="none" stroke="'+color+'" stroke-width="1.4" stroke-linecap="round"', f = 'fill="'+color+'"';
  switch(id){
    case 'diamonds': return a+'<path '+f+' d="M100 3l9 9-9 9-9-9z"/><path '+f+' d="M74 8l4 4-4 4-4-4zM126 8l4 4-4 4-4-4z"/><path '+s+' d="M20 12h42M138 12h42"/>'+z;
    case 'flourish': return a+'<path '+s+' d="M12 12h56c8 0 10-8 18-8s8 8 0 8M188 12h-56c-8 0-10-8-18-8s-8 8 0 8"/><path '+f+' d="M100 6l6 6-6 6-6-6z"/>'+z;
    case 'star': return a+'<path '+f+' d="M100 1l3.2 7.3 7.4-2.9-2.9 7.4 7.3 3.2-7.3 3.2 0 0-7.7-3-7.7 3 0 0-7.3-3.2 7.3-3.2-2.9-7.4 7.4 2.9z" transform="translate(0 -1) scale(1 0.92) translate(0 2)"/><path '+s+' d="M24 12h54M122 12h54"/><circle '+f+' cx="18" cy="12" r="2"/><circle '+f+' cx="182" cy="12" r="2"/>'+z;
    case 'dots': return a+'<circle '+f+' cx="84" cy="12" r="2.6"/><circle '+f+' cx="100" cy="12" r="2.6"/><circle '+f+' cx="116" cy="12" r="2.6"/>'+z;
    case 'wave': return a+'<path '+s+' d="M40 12q7.5-9 15 0t15 0 15 0 15 0 15 0 15 0 15 0 15 0"/>'+z;
    case 'leaf': return a+'<path '+f+' d="M96 12c-10-9-22-9-30 0 8 9 20 9 30 0zM104 12c10-9 22-9 30 0-8 9-20 9-30 0z"/><circle '+f+' cx="100" cy="12" r="2.2"/><path '+s+' d="M22 12h36M142 12h36"/>'+z;
    case 'line': return a+'<path '+s+' d="M70 12h60"/>'+z;
    default: return a+z;
  }
};
/* ---------- cover patterns (tiles) ---------- */
BS.patternCSS = function(id, color){
  var s = 'fill="none" stroke="'+color+'" stroke-width="1"', f = 'fill="'+color+'"', svg, size;
  switch(id){
    case 'girih': size = 64; svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><path '+s+' d="M18 18h28v28H18zM32 12.2L51.8 32 32 51.8 12.2 32zM0 32h12.2M51.8 32H64M32 0v12.2M32 51.8V64M0 0l18 18M64 0L46 18M0 64l18-18M64 64L46 46"/></svg>'; break;
    case 'stars': size = 56; svg = '<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56"><path '+f+' d="M14 6l1.6 6.4L22 14l-6.4 1.6L14 22l-1.6-6.4L6 14l6.4-1.6zM42 34l1.2 4.8L48 40l-4.8 1.2L42 46l-1.2-4.8L36 40l4.8-1.2z"/></svg>'; break;
    case 'dots': size = 26; svg = '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26"><circle '+f+' cx="6" cy="6" r="1.8"/><circle '+f+' cx="19" cy="19" r="1.8"/></svg>'; break;
    case 'lines': size = 22; svg = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22"><path '+s+' d="M-2 24L24-2M-13 24L24-13M9 24L24 9"/></svg>'; break;
    case 'diamonds': size = 40; svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><path '+s+' d="M20 0l20 20-20 20L0 20z"/><path '+f+' d="M20 16l4 4-4 4-4-4z"/></svg>'; break;
    case 'waves': size = 60; svg = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="24" viewBox="0 0 60 24"><path '+s+' d="M0 12q7.5-10 15 0t15 0 15 0 15 0"/></svg>'; break;
    case 'grid': size = 30; svg = '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30"><path '+s+' d="M30 0H0v30"/></svg>'; break;
    default: return 'none';
  }
  return svgUrl(svg);
};

/* ---------- apply a book's design to a wrapper element (CSS variables) ---------- */
BS.styleBook = function(el, book, extraClass){
  var pg = BS.pageOf(book.page), bf = BS.fontOf(book.bodyFont), hf = BS.fontOf(book.headFont), st = el.style;
  var bare = /measuring|printing|pages/.test(extraClass || '');      // real pages carry their own section style on .pc
  el.className = 'book'+(bare ? '' : ' open-'+(book.open||'centered')+(book.indent?' indent':' noindent'))+' frame-'+(book.frame||'none')+(book.rule?' rule':'')+' pn-'+(book.pn||'center')+(extraClass?' '+extraClass:'');
  el.setAttribute('dir', book.dir || 'rtl'); el.setAttribute('lang', book.lang || 'ps');
  st.setProperty('--pw', pg.w+'mm'); st.setProperty('--ph', pg.h+'mm');
  st.setProperty('--mt', (book.mt||pg.m.t)+'mm'); st.setProperty('--mb', (book.mb||pg.m.b)+'mm');
  st.setProperty('--mi', (book.mi||pg.m.i)+'mm'); st.setProperty('--mo', (book.mo||pg.m.o)+'mm');
  st.setProperty('--fs', (book.fs*bf.scale).toFixed(2)+'pt'); st.setProperty('--lh', (book.lh*bf.lh).toFixed(3));
  st.setProperty('--hs', hf.scale); st.setProperty('--hlh', (1.55*hf.lh).toFixed(3));
  st.setProperty('--bf', BS.fontStack(book.bodyFont)); st.setProperty('--hf', BS.fontStack(book.headFont));
  st.setProperty('--ink', book.ink||'#1a1a1a'); st.setProperty('--accent', book.accent||'#0b2545'); st.setProperty('--accent2', book.accent2||book.accent||'#c9a24b');
  st.setProperty('--paper', book.paper||'#fff'); st.setProperty('--ps', (book.parSpace||0)+'em');
  st.setProperty('--align', book.align === 'start' ? 'start' : (book.align === 'center' ? 'center' : 'justify'));
  st.setProperty('--orn', svgUrl(BS.ornSVG(book.orn||'none', book.accent2||book.accent||'#888')));
  return el;
};
/* a section's own style, applied to a page content box (or to the editor paper) */
BS.applySecStyle = function(el, book, st){
  st = st || {};
  var cl = el.className.split(/\s+/).filter(function(c){ return c && c.indexOf('open-') !== 0 && c !== 'indent' && c !== 'noindent'; });
  cl.push('open-'+(st.open || book.open || 'centered')); cl.push((st.indent != null ? !!+st.indent : !!book.indent) ? 'indent' : 'noindent');
  el.className = cl.join(' ');
  var x = el.style, f;
  if(st.font || st.fsAdj || st.lhAdj){ f = BS.fontOf(st.font || book.bodyFont); x.setProperty('--bf', BS.fontStack(st.font || book.bodyFont)); x.setProperty('--fs', ((book.fs + (+st.fsAdj || 0)) * f.scale).toFixed(2)+'pt'); x.setProperty('--lh', ((book.lh + (+st.lhAdj || 0)) * f.lh).toFixed(3)); }
  else { x.removeProperty('--bf'); x.removeProperty('--fs'); x.removeProperty('--lh'); }
  if(st.headFont){ f = BS.fontOf(st.headFont); x.setProperty('--hf', BS.fontStack(st.headFont)); x.setProperty('--hs', f.scale); x.setProperty('--hlh', (1.55*f.lh).toFixed(3)); } else { x.removeProperty('--hf'); x.removeProperty('--hs'); x.removeProperty('--hlh'); }
  if(st.align) x.setProperty('--align', st.align === 'start' ? 'start' : (st.align === 'center' ? 'center' : 'justify')); else x.removeProperty('--align');
  if(st.accent) x.setProperty('--accent', st.accent); else x.removeProperty('--accent');
  if(st.orn) x.setProperty('--orn', svgUrl(BS.ornSVG(st.orn, book.accent2 || book.accent || '#888'))); else x.removeProperty('--orn');
  return el;
};
/* the blocks of one poem page, in the chosen design. Every block carries its own classes and font, so poems of different looks can share a page. */
BS.poemBlocks = function(book, sec, st, n, html){
  var d = BS.poemDesign(st.design), lines = BS.poemLines(html), out = [], f = BS.fontOf(st.font || book.bodyFont);
  var css = 'font-family:'+BS.fontStack(st.font || book.bodyFont).replace(/"/g, "'")+';font-size:'+((book.fs + (+st.fsAdj || 0)) * f.scale * (st._scale || 1)).toFixed(2)+'pt;line-height:'+((book.lh + (+st.lhAdj || 0)) * f.lh).toFixed(3)+';--pg:'+(st.gap == null ? 0.35 : +st.gap)+'em';
  if(st.accent) css += ';--accent:'+st.accent;
  var ornId = st.orn || book.orn;
  if((!ornId || ornId === 'none') && (d.needOrn || /^(divider|landay|ornate|frame)$/.test(d.id))) ornId = 'dots';
  if(ornId && ornId !== 'none' && (st.orn || ornId !== book.orn)) css += ';--orn:'+svgUrl(BS.ornSVG(ornId, book.accent2 || book.accent || '#888'));
  function mk(cls, inner){ var e = document.createElement('div'); e.className = 'pm pd-'+d.id+' '+cls; e.setAttribute('style', css); e.innerHTML = inner; out.push(e); return e; }
  var tk = String(book.takhallus || '').trim();
  function tx(s, maq){ var e = BS.esc(s); if(maq && tk){ e = e.split(BS.esc(tk)).join('<span class="takh">'+BS.esc(tk)+'</span>'); } return e; }
  if(!sec.hideTitle && (sec.title || st.ptitle === 'num')){
    mk('pm-title atom keepnext pt-'+(st.ptitle || 'orn'), (st.ptitle === 'num' && n ? '<div class="ptn">'+BS.num(book, n)+'</div>' : '')+'<div class="ptt">'+BS.esc(sec.title || '')+'</div><div class="pto"></div>');
  }
  var stanzas = [[]]; lines.forEach(function(l){ if(l === '') { if(stanzas[stanzas.length-1].length) stanzas.push([]); } else stanzas[stanzas.length-1].push(l); });
  stanzas = stanzas.filter(function(x){ return x.length; });
  var num = 0, lastPair = null;
  stanzas.forEach(function(sz, si){
    var i, e, gap = si > 0 ? ' gap' : '';
    if(d.mode === 'quat'){
      e = mk('quat atom'+gap, sz.map(function(l, k){ return '<div class="ql ql'+(k+1)+'">'+tx(l, st.takh && si === stanzas.length-1 && k >= sz.length-2)+'</div>'; }).join('')+'<div class="qo"></div>');
      if(st.takh && si === stanzas.length-1 && stanzas.length > 1) e.classList.add('maqta');
    } else if(d.mode === 'line'){
      sz.forEach(function(l, k){ e = mk('vl atom'+(k === 0 ? gap : ''), tx(l, st.takh && si === stanzas.length-1)); lastPair = e; });
    } else {
      for(i=0;i<sz.length;i+=2){
        num++;
        var single = i + 1 >= sz.length;
        e = mk('bayt atom c'+(num % 2)+(st._one ? ' one' : '')+(i === 0 ? gap : '')+(single ? ' single' : ''), (d.id === 'numbered' ? '<span class="bn">'+BS.num(book, num)+'</span>' : '')+'<span class="m m1">'+BS.esc(sz[i])+'</span>'+(single ? '' : '<span class="m m2">'+BS.esc(sz[i+1])+'</span>'));
        e._l = [sz[i], single ? '' : sz[i+1]]; lastPair = e;
      }
    }
  });
  if(lastPair && d.mode !== 'quat'){
    lastPair.classList.add('last');
    if(st.takh){ lastPair.classList.add('maqta'); if(lastPair._l && tk){ var ms = lastPair.querySelectorAll('.m'); for(var q=0;q<ms.length;q++) ms[q].innerHTML = tx(lastPair._l[q], true); } }
  }
  if(sec.foot) mk('pm-foot atom', BS.esc(sec.foot));
  if(st.endOrn) mk('pm-end atom', '');
  if(!out.length) mk('vl atom', '&nbsp;');
  return out;
};
BS.pageSizePx = function(book){ var pg = BS.pageOf(book.page); return {w:pg.w*MM, h:pg.h*MM, wmm:pg.w, hmm:pg.h}; };

/* ---------- cover ---------- */
function rgba(hex, a){
  var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if(!m){ m = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(String(hex || '').trim()); if(m) m = [0, m[1]+m[1]+m[2]+m[2]+m[3]+m[3]]; }
  var n = m ? parseInt(m[1], 16) : 0; return 'rgba('+(n >> 16)+','+((n >> 8) & 255)+','+(n & 255)+','+(+a).toFixed(3)+')';
}
BS.rgba = rgba;
/* picture + overlay layers of a cover (front or back). Without the 1.3 options the 1.2 look is kept exactly. */
function imgLayer(c, img){
  if(!img) return '';
  var ix = c.ix == null ? 50 : +c.ix, iy = c.iy == null ? 50 : +c.iy, iz = (+c.iz || 100) / 100, iop = (c.iop == null ? 100 : +c.iop) / 100;
  var s = 'background-image:url('+img+')';
  if(c.fit === 'contain') s += ';background-size:contain;background-repeat:no-repeat';
  if(ix !== 50 || iy !== 50) s += ';background-position:'+ix+'% '+iy+'%';
  if(iz !== 1) s += ';transform:scale('+iz.toFixed(2)+');transform-origin:'+ix+'% '+iy+'%';
  if(iop !== 1) s += ';opacity:'+iop.toFixed(2);
  var d = (c.dim == null ? 45 : +c.dim) / 100, ov = c.ovc || '#000000', t = c.ovt || '', ds = '';
  if(t === 'bottom') ds = 'opacity:1;background:linear-gradient(to bottom,'+rgba(ov, 0)+' 25%,'+rgba(ov, Math.min(1, d * 1.7))+' 100%)';
  else if(t === 'top') ds = 'opacity:1;background:linear-gradient(to top,'+rgba(ov, 0)+' 25%,'+rgba(ov, Math.min(1, d * 1.7))+' 100%)';
  else if(t === 'photo') ds = 'opacity:1;background:linear-gradient(to bottom,rgba(0,0,0,.42) 0%,rgba(0,0,0,.08) 34%,rgba(0,0,0,.82) 100%)';
  else if(t === 'flat' || c.ovc) ds = 'opacity:'+d.toFixed(2)+';background:'+ov;
  return '<div class="cv-img"><i style="'+s+'"></i></div><div class="cv-dim"'+(ds ? ' style="'+ds+'"' : '')+'></div>';
}
function patLayer(c, ac){
  if(!c.pattern || c.pattern === 'none') return '';
  return '<div class="cv-pat" style="background-image:'+BS.patternCSS(c.pattern, ac).replace(/"/g,"'")+(c.patOp != null ? ';opacity:'+(+c.patOp / 100).toFixed(2) : '')+'"></div>';
}
function ornDiv(id, ac){ return '<div class="cv-orn" style="background-image:'+svgUrl(BS.ornSVG(id || 'diamonds', ac)).replace(/"/g,"'")+'"></div>'; }
/* FRONT cover. c = the cover settings; info = title, subtitle, author, fonts. (back === true: the 1.0–1.2 back built from the front) */
BS.coverHTML = function(c, info, back){
  c = c || {};
  if(back) return BS.backHTML(BS.backFromFront(c), info);
  var fg = c.fg || '#fff', ac = c.accent || '#c9a24b', c1 = c.c1 || '#0b2545', c2 = c.c2 || c1;
  var bg = c.bg === 'gradient' ? 'linear-gradient(160deg,'+c1+','+c2+')' : c1;
  var tf = BS.fontStack(c.titleFont || info.headFont || 'naskh'), bf = BS.fontStack(info.bodyFont || 'naskh');
  var img = c.img || c.thumb || '';
  var st = '--c1:'+c1+';--c2:'+c2+';--fg:'+fg+';--ca:'+ac+';--tf:'+tf.replace(/"/g,"'")+';--cbf:'+bf.replace(/"/g,"'")+';--ts:'+((c.titleSize||100)/100)+';--ss:'+((c.subSize||100)/100)+';--as:'+((c.authorSize||100)/100)+';--dim:'+((c.dim==null?45:c.dim)/100)+';';
  if(c.tc) st += '--tc:'+c.tc+';'; if(c.ac2) st += '--ac2:'+c.ac2+';';
  var apos = c.apos || 'bot';
  var h = '<div class="cover lay-'+(c.layout||'classic')+(img?' has-img':'')+(c.tpos?' tp-'+c.tpos:'')+(c.talign?' ta-'+c.talign:'')+(c.tshadow?' tsh':'')+(apos !== 'bot'?' ap-'+apos:'')+'" style="'+st+'">';
  h += '<div class="cv-bg" style="background:'+bg+'"></div>';
  h += imgLayer(c, img) + patLayer(c, ac);
  h += '<div class="cv-deco"></div><div class="cv-deco2"></div>';
  if(c.cframe && c.cframe !== 'none') h += '<div class="cv-frame cf-'+c.cframe+'"></div>';
  var orn = (c.orn === false) ? '' : ornDiv(c.ornId, ac);
  var author = '<div class="cv-author">'+BS.esc(info.author||'')+'</div>';
  var head = '<div class="cv-head">'+(c.ornTop ? ornDiv(c.ornId, ac) : '')+'<div class="cv-title">'+BS.esc(info.title||'')+'</div>'+orn+(info.subtitle?'<div class="cv-sub">'+BS.esc(info.subtitle)+'</div>':'')+(apos === 'under' ? author : '')+'</div>';
  var foot = '<div class="cv-foot">'+(apos === 'under' ? '' : author)+(c.publisher?'<div class="cv-pub">'+BS.esc(c.publisher)+'</div>':'')+'</div>';
  h += '<div class="cv-body">'+(apos === 'top' ? foot + head : head + foot)+'</div>';
  return h + '</div>';
};
/* the back cover as 1.0–1.2 drew it: the front's colours, picture and pattern behind a text panel */
BS.backFromFront = function(c){
  c = c || {};
  return {layout:'panel', c1:c.c1, c2:c.c2, bg:c.bg, fg:c.fg, accent:c.accent, pattern:c.pattern, img:c.img || '', thumb:c.thumb || '', dim:c.dim,
    ovt:c.layout === 'photo' ? 'photo' : '', titleFont:c.titleFont || ''};
};
/* BACK cover, designed on its own. bc = back settings; info = title, author, fonts, backHTML (the back text) */
BS.backHTML = function(bc, info){
  bc = bc || {};
  var fg = bc.fg || '#fff', ac = bc.accent || '#c9a24b', c1 = bc.c1 || '#0b2545', c2 = bc.c2 || c1, lay = bc.layout || 'panel';
  var bg = bc.bg === 'gradient' ? 'linear-gradient(160deg,'+c1+','+c2+')' : c1;
  var tf = BS.fontStack(bc.titleFont || info.headFont || 'naskh'), bf = BS.fontStack(info.bodyFont || 'naskh');
  var img = bc.img || bc.thumb || '', inPhoto = lay === 'photo';
  var st = '--c1:'+c1+';--c2:'+c2+';--fg:'+fg+';--ca:'+ac+';--tf:'+tf.replace(/"/g,"'")+';--cbf:'+bf.replace(/"/g,"'")+';--dim:'+((bc.dim==null?45:bc.dim)/100)+';';
  if(bc.txtSize) st += '--bs:'+(bc.txtSize / 100)+';';
  var box = bc.box !== false && lay !== 'plain' && lay !== 'quote';
  var h = '<div class="cover is-back lay-back bl-'+lay+(img && !inPhoto ? ' has-img' : '')+(box ? '' : ' nobox')+(bc.txtAlign ? ' bt-'+bc.txtAlign : '')+'" style="'+st+'">';
  h += '<div class="cv-bg" style="background:'+bg+'"></div>';
  if(!inPhoto) h += imgLayer(bc, img);
  h += patLayer(bc, ac);
  h += '<div class="cv-bdeco"></div>';
  if(bc.cframe && bc.cframe !== 'none') h += '<div class="cv-frame cf-'+bc.cframe+'"></div>';
  var ts = '';
  if(box && (bc.boxC || bc.boxOp != null)) ts += 'background:'+rgba(bc.boxC || '#ffffff', (bc.boxOp == null ? 93 : bc.boxOp) / 100)+';';
  if(bc.txtC) ts += 'color:'+bc.txtC+';';
  var showT = bc.showTitle !== false, showA = bc.showAuthor !== false, ornId = bc.ornId || 'diamonds';
  h += '<div class="cv-back">';
  if(inPhoto) h += '<div class="cv-bphoto">'+(img ? '<i style="background-image:url('+img+')'+((bc.ix != null || bc.iy != null) ? ';background-position:'+(bc.ix == null ? 50 : bc.ix)+'% '+(bc.iy == null ? 50 : bc.iy)+'%' : '')+'"></i>' : '')+'</div>';
  if(lay === 'band') h += '<div class="cv-bhead">'+BS.esc(info.title||'')+'</div>';
  if(lay === 'quote' || bc.ornTop) h += ornDiv(ornId, ac);
  h += info.backHTML ? '<div class="cv-backtext"'+(ts ? ' style="'+ts+'"' : '')+'>'+info.backHTML+'</div>' : '';
  if(lay === 'quote') h += ornDiv(ornId, ac);
  h += '<div class="cv-backfoot">'+(showT && lay !== 'band' ? '<div class="cv-bt">'+BS.esc(info.title||'')+'</div>' : '')+(showA ? '<div class="cv-ba">'+BS.esc(info.author||'')+'</div>' : '')+(bc.line ? '<div class="cv-bl">'+BS.esc(bc.line)+'</div>' : '')+'</div></div>';
  return h + '</div>';
};
/* a scaled, non-interactive cover (library cards, designer preview). c = cover settings incl. title/author */
BS.mountCover = function(host, c, pageId, dir, widthPx){
  var pg = BS.pageOf(pageId || 'A5'), s = widthPx / (pg.w*MM);
  host.innerHTML = '';
  host.style.width = widthPx+'px'; host.style.height = (pg.h*MM*s)+'px';
  var b = document.createElement('div'); b.className = 'book covershell'; b.setAttribute('dir', dir || 'rtl');
  b.style.setProperty('--pw', pg.w+'mm'); b.style.setProperty('--ph', pg.h+'mm');
  b.style.transform = 'scale('+s+')';
  b.innerHTML = '<div class="page kind-cover">'+BS.coverHTML(c, c, false)+'</div>';
  host.appendChild(b);
};

/* ---------- helpers for the paginator ---------- */
function tick(){ return new Promise(function(r){ setTimeout(r, 0); }); }
var SPLIT_TAGS = {P:1,DIV:1,BLOCKQUOTE:1,UL:1,OL:1,LI:1,B:1,I:1,U:1,EM:1,STRONG:1,SPAN:1,FONT:1,A:1,S:1,STRIKE:1,SMALL:1,MARK:1};
function canSplit(n){ return n.nodeType === 1 && SPLIT_TAGS[n.tagName] && !n.classList.contains('atom'); }
function isHeading(n){ return n && n.nodeType === 1 && (n.tagName === 'H2' || n.tagName === 'H3' || n.tagName === 'H4' || n.classList.contains('keepnext')); }

/* turn stored section HTML into a clean list of block nodes */
BS.blocksOf = function(html){
  var t = document.createElement('div'); t.innerHTML = html || '';
  var out = [], p = null, n, next;
  var BLOCK = {P:1,DIV:1,H1:1,H2:1,H3:1,H4:1,BLOCKQUOTE:1,UL:1,OL:1,FIGURE:1,HR:1,TABLE:1,PRE:1};
  for(n = t.firstChild; n; n = next){
    next = n.nextSibling;
    if(n.nodeType === 1 && BLOCK[n.tagName]){ p = null; if(n.tagName === 'H1'){ var h = document.createElement('h2'); h.innerHTML = n.innerHTML; n = h; } out.push(n); }
    else if(n.nodeType === 3 && !n.data.trim() && !p){ /* skip whitespace between blocks */ }
    else if(n.nodeType === 1 && n.tagName === 'BR' && !p){ /* stray break */ }
    else { if(!p){ p = document.createElement('p'); out.push(p); } p.appendChild(n); }
  }
  /* drop empty trailing paragraphs */
  while(out.length){ var l = out[out.length-1]; if(l.tagName === 'P' && !l.textContent.trim() && !l.querySelector('img')) out.pop(); else break; }
  return out;
};

BS.secTitle = function(book, sec, n){
  if(sec.title) return sec.title;
  if(sec.type === 'poem'){ var fl = sec.first || ''; if(fl){ var ws = fl.split(/\s+/); return ws.length > 6 ? ws.slice(0, 6).join(' ')+' …' : fl; } return BS.unitLabel(book, 'poem', n) || (BS.BOOKWORDS[book.lang]||BS.BOOKWORDS.ps).poem; }
  if(sec.type === 'chapter' || sec.type === 'part') return BS.unitLabel(book, sec.type, n) || (BS.BOOKWORDS[book.lang]||BS.BOOKWORDS.ps)[sec.type];
  var st = BS.SEC_TITLES[book.lang] || BS.SEC_TITLES.ps; return st[sec.type] || '';
};
/* numbering of chapters and parts among the sections that are switched on */
BS.numbering = function(book){
  var map = {}, c = 0, p = 0, m = 0;
  book.sections.forEach(function(s){ if(!s.on) return; if(s.type === 'chapter') map[s.id] = ++c; else if(s.type === 'part') map[s.id] = ++p; else if(s.type === 'poem') map[s.id] = ++m; });
  return map;
};
var TOC_TYPES = {foreword:1,preface:1,intro:1,part:1,chapter:1,poem:1,ack:1,custom:1,conclusion:1,appendix:1,glossary:1,references:1,about:1};
BS.TOC_TYPES = TOC_TYPES;

/* the lines of the contents page, in book order. The author may reword or hide a line (book.tocEdit); page numbers stay automatic. */
BS.tocEntries = function(book){
  var nmap = BS.numbering(book), ed = book.tocEdit || {}, out = [];
  book.sections.forEach(function(s){
    if(!s.on || !TOC_TYPES[s.type]) return;
    if(s.type === 'poem' && book.tocPoems === false) return;
    var n = nmap[s.id] || 0, t = s.title, lab = '';
    if(s.type === 'chapter' || s.type === 'part'){ lab = BS.unitLabel(book, s.type, n); if(!t){ t = lab; lab = ''; } }
    if(!t) t = BS.secTitle(book, s, n);
    var e = ed[s.id] || {}, custom = String(e.t || '').trim();
    if(!t && !custom) return;
    out.push({id:s.id, type:s.type, auto:t, lab:s.type === 'part' ? lab : '', title:custom || t, custom:!!custom, hide:!!e.hide});
  });
  return out;
};
BS.fontsReady = function(book){
  if(!document.fonts || !document.fonts.load) return Promise.resolve();
  var ids = {}, list = [];
  [book.bodyFont, book.headFont, (book.cover||{}).titleFont, (book.backCover||{}).titleFont].forEach(function(f){ if(f) ids[f] = 1; });
  book.sections.forEach(function(s){ if(s.font) ids[s.font] = 1; if(s.style){ if(s.style.font) ids[s.style.font] = 1; if(s.style.headFont) ids[s.style.headFont] = 1; } });
  if(book.bodyStyle){ if(book.bodyStyle.font) ids[book.bodyStyle.font] = 1; if(book.bodyStyle.headFont) ids[book.bodyStyle.headFont] = 1; }
  Object.keys(ids).forEach(function(id){ var f = BS.fontOf(id); list.push(document.fonts.load('400 16px '+f.css, 'پښتو Aa')); list.push(document.fonts.load('700 16px '+f.css, 'پښتو Aa')); });
  list.push(document.fonts.load('400 16px "BS Naskh"', 'پښتو')); list.push(document.fonts.load('400 16px "BS Lora"', 'Aa'));
  return Promise.all(list).then(function(){ return document.fonts.ready; }).catch(function(){});
};

/* ---------- the paginator ----------
   Lays the whole book into fixed-size pages. Returns {root, pages, count, toc}.
   opt: host (element in the document used for measuring), onProgress(done,total), token {cancel}, getContent(sec) */
BS.paginate = async function(book, opt){
  opt = opt || {};
  var getC = opt.getContent || function(s){ return BS.getContent(book, s); };
  var host = opt.host, token = opt.token || {};
  await BS.fontsReady(book);
  var root = document.createElement('div'); BS.styleBook(root, book, 'measuring');
  host.appendChild(root);
  var pages = [], cur = null, flow = null, notes = null, H = 0, fnBase = 0, starts = {}, nmap = BS.numbering(book), off = opt.pageBase != null ? Math.max(1, +opt.pageBase || 1) : (opt.noCover ? 1 : 0);
  var words = BS.BOOKWORDS[book.lang] || BS.BOOKWORDS.ps;

  var MISRA_FLOOR = 0.62;
  /* the smallest ratio (available width / natural width) over the misras of these couplet blocks; 1 = everything fits */
  function misraFactor(blocks){
    var f = 1, rg = document.createRange();
    blocks.forEach(function(b){ if(!b.classList || !b.classList.contains('bayt')) return; var ms = b.querySelectorAll('.m'), i, w, a;
      for(i=0;i<ms.length;i++){ rg.selectNodeContents(ms[i]); w = rg.getBoundingClientRect().width; a = ms[i].getBoundingClientRect().width; if(w > a + 0.5 && w > 0) f = Math.min(f, a / w); } });
    return f;
  }
  function closePage(){ if(cur){ fnBase += flow ? flow.querySelectorAll('sup.fn').length : 0; if(cur.parentNode) root.removeChild(cur); cur = null; } }
  function newPage(kind, sec, cont){
    closePage();
    var p = document.createElement('div'), n = pages.length + off;     // n = 0 is the cover
    p.className = 'page kind-'+(kind||'text')+((n % 2) ? ' recto' : ' verso')+(cont ? ' is-cont' : ' is-first');
    p.innerHTML = '<div class="pframe"></div><div class="phd"></div><div class="pc"><div class="flow"></div><div class="notes"></div></div><div class="pft"></div>';
    p._kind = kind || 'text'; p._sec = sec || null; p._cont = !!cont;
    root.appendChild(p); pages.push(p); cur = p;
    flow = p.querySelector('.flow'); notes = p.querySelector('.notes');
    var est = sec ? BS.effStyle(book, sec) : {};
    BS.applySecStyle(p.querySelector('.pc'), book, est);
    if(kind === 'copyright') p.classList.add('vp-'+((sec && sec.vpos) || 'top'));
    if(kind === 'poem'){ var pdz = BS.poemDesign(est.design); p.classList.add('pz-'+pdz.id); if(pdz.frame){ p.classList.add('pp-frame'); p.classList.add('ppf-'+pdz.id); } if(est.vcenter) p.querySelector('.pc').classList.add('vc'); }
    H = p.querySelector('.pc').clientHeight - 3;
    return p;
  }
  function fits(){
    var fns = flow.querySelectorAll('sup.fn'), i, h = '';
    if(fns.length){
      for(i=0;i<fns.length;i++){ var num = BS.num(book, fnBase+i+1); fns[i].textContent = num; h += '<div class="note"><span class="nn">'+num+'</span>'+BS.esc(fns[i].getAttribute('data-note')||'')+'</div>'; }
      notes.innerHTML = h; notes.style.display = 'block';
    } else if(notes.firstChild){ notes.innerHTML = ''; notes.style.display = 'none'; }
    return flow.offsetHeight + (fns.length ? notes.offsetHeight : 0) <= H;
  }
  /* split `node` so that as much as fits stays in `hostEl`; returns the remainder, `node` itself when nothing fitted */
  function split(node, hostEl){
    var shell = node.cloneNode(false), kids = Array.prototype.slice.call(node.childNodes), i, k, placed = false;
    hostEl.appendChild(shell);
    function finish(idx, firstRest){
      if(!placed){ hostEl.removeChild(shell); fits(); return node; }
      var rest = node.cloneNode(false), j, lis = 0;
      rest.classList.add('cont'); shell.classList.add('split-head');
      if(firstRest){ if(firstRest.nodeType === 3) firstRest.data = firstRest.data.replace(/^\s+/, ''); rest.appendChild(firstRest); }
      for(j=idx+1;j<kids.length;j++) rest.appendChild(kids[j].cloneNode(true));
      if(node.tagName === 'OL'){ for(j=0;j<idx;j++) if(kids[j].nodeType === 1 && kids[j].tagName === 'LI') lis++; rest.setAttribute('start', (parseInt(node.getAttribute('start'),10)||1) + lis); }
      if(node.tagName === 'UL' || node.tagName === 'OL'){ rest.classList.remove('cont'); }
      return rest;
    }
    for(i=0;i<kids.length;i++){
      k = kids[i];
      if(k.nodeType === 3){
        var tn = document.createTextNode(k.data); shell.appendChild(tn);
        if(fits()){ if(k.data.trim()) placed = true; continue; }
        var tok = k.data.split(/(\s+)/), lo = 0, hi = tok.length, mid;
        while(lo < hi){ mid = (lo+hi+1) >> 1; tn.data = tok.slice(0, mid).join(''); if(fits()) lo = mid; else hi = mid-1; }
        tn.data = tok.slice(0, lo).join('');
        if(!tn.data.trim()){ shell.removeChild(tn); lo = 0; } else placed = true;
        return finish(i, document.createTextNode(tok.slice(lo).join('')));
      } else if(k.nodeType === 1){
        var c = k.cloneNode(true); shell.appendChild(c);
        if(fits()){ placed = true; continue; }
        shell.removeChild(c);
        if(canSplit(k)){ var r = split(k, shell); if(r !== k) placed = true; return finish(i, r === k ? k.cloneNode(true) : r); }
        return finish(i, k.cloneNode(true));
      }
    }
    if(!placed){ hostEl.removeChild(shell); return node; }
    return null;
  }
  function nextPageCarry(){
    var carry = null, last = flow.lastElementChild;
    if(isHeading(last) && last.previousElementSibling){ carry = last; flow.removeChild(last); }
    newPage(cur._kind, cur._sec, true);
    if(carry) flow.appendChild(carry);
  }
  function place(node){
    if(node.nodeType !== 1) return;
    if(node.classList.contains('pagebreak')){ if(flow.firstChild) newPage(cur._kind, cur._sec, true); return; }
    flow.appendChild(node);
    if(fits()) return;
    flow.removeChild(node);
    var rest = canSplit(node) ? split(node, flow) : node;
    if(rest === node){                                               // nothing of it fits on this page
      if(flow.firstChild){ nextPageCarry(); place(node); }
      else { flow.appendChild(node); fits(); }                       // empty page and still too big: place it anyway
    } else if(rest){ newPage(cur._kind, cur._sec, true); place(rest); }
  }
  function fullPage(kind, html, sec){ var p = newPage(kind, sec); p.querySelector('.pc').outerHTML = html; flow = null; notes = null; closePage(); return p; }
  function dispPage(kind, html, sec){ var p = newPage(kind, sec); flow.innerHTML = html; return p; }
  function openBlock(sec){
    var n = nmap[sec.id] || 0, kicker = '', title = sec.title || '';
    if(sec.hideTitle){ var e0 = document.createElement('div'); e0.className = 'ch-open ch-none atom'; return e0; }
    if(sec.type === 'chapter'){ kicker = BS.unitLabel(book, 'chapter', n); if(!title){ title = kicker || words.chapter; kicker = ''; } }
    else if(!title) title = BS.secTitle(book, sec, n);
    var d = document.createElement('div'); d.className = 'ch-open atom' + (sec.type === 'chapter' ? ' is-ch' : ' is-sec');
    d.innerHTML = (sec.type === 'chapter' && n ? '<div class="ch-num">'+BS.num(book, n)+'</div>' : '') + (kicker ? '<div class="ch-kicker">'+BS.esc(kicker)+'</div>' : '') + '<h1 class="ch-title">'+BS.esc(title)+'</h1><div class="orn"></div>';
    return d;
  }
  async function flowBlocks(blocks){
    for(var i=0;i<blocks.length;i++){ place(blocks[i]); if(i % 30 === 29){ await tick(); if(token.cancel) throw new Error('cancelled'); } }
  }

  var allOn = book.sections.filter(function(s){ return s.on; }), secs = opt.only ? allOn.filter(function(s){ return opt.only[s.id]; }) : allOn, done = 0, total = secs.length + 1, i, sec, html;
  var info = {title:book.title, subtitle:book.subtitle, author:book.author, headFont:book.headFont, bodyFont:book.bodyFont};

  try{
    /* front cover */
    if(!opt.noCover) fullPage('cover', BS.coverHTML(book.cover, info, false));
    if(opt.onProgress) opt.onProgress(++done, total);

    for(i=0;i<secs.length;i++){
      sec = secs[i];
      if(token.cancel) throw new Error('cancelled');
      fnBase = 0;
      var T = sec.type, firstIdx = pages.length;
      if(T === 'halftitle'){
        dispPage('display', '<div class="disp disp-half"><div class="d-title">'+BS.esc(book.title)+'</div></div>', sec);
      } else if(T === 'titlepage'){
        var foot = [book.publisher, book.city, book.year ? BS.num(book, book.year) : ''].filter(function(x){ return x; }).map(BS.esc).join(' <span class="sep">•</span> ');
        dispPage('display', '<div class="disp disp-title"><div class="d-main"><div class="d-title">'+BS.esc(book.title)+'</div><div class="orn"></div>'+(book.subtitle?'<div class="d-sub">'+BS.esc(book.subtitle)+'</div>':'')+'<div class="d-author">'+BS.esc(book.author)+'</div></div><div class="d-foot">'+foot+'</div></div>', sec);
      } else if(T === 'toc'){
        newPage('text', sec); flow.appendChild(openBlock(sec));
        var rows = [], tst = book.tocStyle || {}, tk = 0;
        BS.tocEntries(book).forEach(function(x){
          if(x.hide) return;
          var r = document.createElement('div'); tk++;
          r.className = 'toc-row atom lvl-'+x.type+(tst.leader ? ' ld-'+tst.leader : '')+(tst.nums === false ? ' nonum' : ''); r.setAttribute('data-sid', x.id);
          if(tst.fs) r.style.fontSize = (1 + tst.fs * 0.05).toFixed(2)+'em';
          if(tst.sp != null) r.style.margin = (+tst.sp).toFixed(2)+'em 0';
          r.innerHTML = '<span class="tt">'+(tst.count ? '<span class="tk">'+BS.num(book, tk)+'. </span>' : '')+(x.lab && !x.custom ? '<span class="tl">'+BS.esc(x.lab)+' — </span>' : '')+BS.esc(x.title)+'</span><span class="td"></span><span class="tn">'+BS.num(book, 888)+'</span>';
          rows.push(r);
        });
        await flowBlocks(rows);
      } else if(T === 'part'){
        html = BS.cleanHTML(getC(sec));
        dispPage('display', '<div class="disp disp-part"><div class="d-kicker">'+BS.esc(sec.title ? BS.unitLabel(book,'part',nmap[sec.id]||0) : '')+'</div><div class="d-title">'+BS.esc(BS.secTitle(book, sec, nmap[sec.id]||0))+'</div><div class="orn"></div><div class="d-body">'+html+'</div></div>', sec);
      } else if(T === 'dedication' || T === 'epigraph'){
        html = BS.cleanHTML(getC(sec));
        var dp = dispPage('display', '<div class="disp disp-'+T+'"><div class="d-body">'+html+'</div></div>', sec);
        if(flow.scrollHeight > H + 6){                              // too long for a centred page: flow it as normal text
          pages.pop(); closePage(); newPage('text', sec); flow.appendChild(openBlock(sec)); await flowBlocks(BS.blocksOf(html));
        }
      } else if(T === 'backcover'){
        html = BS.cleanHTML(getC(sec));
        var binfo = {title:book.title, author:book.author, headFont:book.headFont, bodyFont:book.bodyFont, backHTML:html};
        fullPage('cover', BS.backHTML(book.backCover || BS.backFromFront(book.cover), binfo), sec);
      } else if(T === 'copyright'){
        newPage('copyright', sec); await flowBlocks(BS.blocksOf((sec.noForm ? '' : BS.infoHTML(book)) + BS.cleanHTML(getC(sec))));
      } else if(T === 'poem'){
        var pst = BS.effStyle(book, sec), pb = BS.poemBlocks(book, sec, pst, nmap[sec.id] || 0, BS.cleanHTML(getC(sec)));
        var pairMode = BS.poemDesign(pst.design).mode === 'pair' && pst.fit1 !== false, phtml = BS.cleanHTML(getC(sec)), pn = nmap[sec.id] || 0;
        if(pst.newPage === false && cur && cur._kind === 'poem' && flow && flow.firstChild){
          pb[0].classList.add('pm-next'); cur._sec = sec;
          place(pb[0]); firstIdx = pages.length - 1;
          await flowBlocks(pb.slice(1));
          if(pairMode){   /* 1.2: keep each misra on one line — shrink this poem's couplets in place when that is enough */
            var bl = pb.filter(function(e){ return e.classList.contains('bayt') && e.parentNode; });
            bl.forEach(function(e){ e.classList.add('one'); });
            var fq = misraFactor(bl);
            if(fq < MISRA_FLOOR) bl.forEach(function(e){ e.classList.remove('one'); });
            else if(fq < 1) bl.forEach(function(e){ e.style.fontSize = (parseFloat(e.style.fontSize) * fq * 0.985).toFixed(2)+'pt'; });
          }
        } else {
          var startLen = pages.length, base = 1, one = false, pi;
          if(pairMode){   /* 1.2: a trial layout with unbroken lines tells how much smaller the poem must be set so no misra wraps */
            var tp = BS.poemBlocks(book, sec, BS.assign(BS.assign({}, pst), {_one:true}), pn, phtml);
            newPage('poem', sec); tp.forEach(function(e){ flow.appendChild(e); });
            var f1 = misraFactor(tp); closePage(); pages.length = startLen;
            if(f1 >= MISRA_FLOOR){ one = true; base = f1 < 1 ? f1 * 0.985 : 1; }
          }
          function build(sc){ var s2 = BS.assign({}, pst); if(one) s2._one = true; if(base * sc !== 1) s2._scale = base * sc; return BS.poemBlocks(book, sec, s2, pn, phtml); }
          /* one poem, one page: if it is only a little too long, set it slightly smaller instead of spilling a few lines over */
          var scales = pst.fit === false ? [1] : [1, 0.94, 0.88, 0.82, 0.76], si;
          for(si=0;si<scales.length;si++){
            pb = build(scales[si]);
            newPage('poem', sec);
            for(pi=0;pi<pb.length;pi++) place(pb[pi]);
            if(pages.length === startLen + 1) break;
            if(si === scales.length - 1){ if(scales.length > 1){ closePage(); pages.length = startLen; pb = build(1); newPage('poem', sec); for(pi=0;pi<pb.length;pi++) place(pb[pi]); } break; }
            closePage(); pages.length = startLen;
          }
          firstIdx = startLen;
        }
      } else {
        newPage('text', sec); flow.appendChild(openBlock(sec));
        await flowBlocks(BS.blocksOf(BS.cleanHTML(getC(sec))));
      }
      starts[sec.id] = firstIdx + off;
      if(opt.onProgress) opt.onProgress(++done, total);
      await tick();
    }
    closePage();
  } catch(e){ if(root.parentNode) root.parentNode.removeChild(root); throw e; }

  /* page numbers, running heads, table of contents numbers */
  var toc = [];
  pages.forEach(function(p, idx){
    var k = p._kind, hd = p.querySelector('.phd'), ft = p.querySelector('.pft');
    p.setAttribute('data-n', idx);
    idx += off;
    if(k === 'cover' || k === 'display' || k === 'copyright' || !hd || !ft) return;
    ft.innerHTML = '<span class="pn">'+BS.num(book, idx)+'</span>';
    if(book.header !== false && p._cont){
      var n = nmap[p._sec.id] || 0, st = BS.secTitle(book, p._sec, n);
      hd.innerHTML = '<span class="ht">'+BS.esc((idx % 2) ? st : book.title)+'</span>';
    }
  });
  BS.tocEntries(book).forEach(function(x){ if(!x.hide && starts[x.id] != null) toc.push({id:x.id, type:x.type, title:x.title, page:starts[x.id]}); });
  pages.forEach(function(p){
    var rows = p.querySelectorAll('.toc-row'), j, sid;
    for(j=0;j<rows.length;j++){ sid = rows[j].getAttribute('data-sid'); rows[j].querySelector('.tn').textContent = starts[sid] != null ? BS.num(book, starts[sid]) : ''; }
  });
  root.classList.remove('measuring');
  if(root.parentNode) root.parentNode.removeChild(root);
  return {root:root, pages:pages, count:pages.length, toc:toc, starts:starts, off:off};
};

/* ---------- print mounting: put real-size pages where @media print can see them ---------- */
BS.printMount = function(book, pages){
  var pr = document.getElementById('printroot'), pg = BS.pageOf(book.page), st = document.getElementById('pagecss');
  if(!st){ st = document.createElement('style'); st.id = 'pagecss'; document.head.appendChild(st); }
  st.textContent = '@page{size:'+pg.w+'mm '+pg.h+'mm;margin:0}';
  pr.innerHTML = '';
  var b = document.createElement('div'); BS.styleBook(b, book, 'printing');
  pages.forEach(function(p){ p._home = p.parentNode; b.appendChild(p); });
  pr.appendChild(b);
};
BS.printUnmount = function(pages){
  pages.forEach(function(p){ if(p._home){ p._home.appendChild(p); p._home = null; } });
  var pr = document.getElementById('printroot'); if(pr) pr.innerHTML = '';
};
})();
