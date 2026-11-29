// v1.3 checks in headless Chrome at phone size (360x780). Page-side checks live in t_v13_page.js.
// node t_v13.js            -> all checks, including the migrations from v1.0, v1.1 and v1.2 storage
const {open}=require('./cdp.js');const fs=require('fs');const path=require('path');
const PAGE=fs.readFileSync(__dirname+'/t_v13_page.js','utf8');
const FX={'1.0':JSON.parse(fs.readFileSync(__dirname+'/fixtures/v10.json','utf8')),'1.1':JSON.parse(fs.readFileSync(__dirname+'/fixtures/v11.json','utf8')),'1.2':JSON.parse(fs.readFileSync(__dirname+'/fixtures/v12.json','utf8'))};
const OLD={'1.0':null,'1.1':__dirname+'/v11/index.html','1.2':__dirname+'/v12/index.html'};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let pass=0,fail=0;const say=(ok,name,r)=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' -> '+String(typeof r==='string'?r:JSON.stringify(r)).slice(0,600)));};
 const p=await open(__dirname+'/../app/assets/index.html',360,780);
 const run=async(name,arg)=>{let r;try{r=await p.ev('TT.'+name+'('+(arg?JSON.stringify(arg):'')+')');}catch(e){r='EXC '+e.message.slice(0,500);}return r;};
 const T=async(name,label,arg)=>{const r=await run(name,arg);say(r===true,label,r);return r;};
 const load=async(ls,ids)=>{await p.ev("localStorage.clear();var o="+JSON.stringify(ls)+";for(var k in o)localStorage.setItem(k,o[k]);window.name='';location.reload()");await wait(1400);await p.ev(PAGE+";window.RAW="+JSON.stringify(ls)+";window.IDS="+JSON.stringify(ids));};
 // ---- migrations
 for(const v of ['1.0','1.1','1.2']){const f=FX[v];const ids=Object.keys(f.ls).filter(k=>k.indexOf('bs:b_')===0).map(k=>k.slice(5));
  // what the old version itself drew for the covers (v1.1 / v1.2 code is kept untouched under test/)
  let ref=null;if(OLD[v]){const q=await open(OLD[v],360,780);await q.ev("localStorage.clear();var o="+JSON.stringify(f.ls)+";for(var k in o)localStorage.setItem(k,o[k]);window.name='';location.reload()");await wait(1400);
   await q.ev(PAGE+";window.RAW={};window.IDS="+JSON.stringify(ids)+";if(!BS.backHTML){BS.backHTML=function(){return ''};BS.backFromFront=function(){return {}}}");ref=await q.ev('TT.mig_cover_html()');q.close();}
  await load(f.ls,ids);
  await T('mig_version','['+v+' → 1.3] app is 1.3 and the old library is listed');
  await T('mig_books','['+v+' → 1.3] every book opens: same sections, order, titles, flags; cover settings untouched; no back settings invented');
  await T('mig_text','['+v+' → 1.3] every text and history key is byte-identical after opening and saving every book');
  await T('mig_paginate','['+v+' → 1.3] every book paginates');
  await T('mig_screens','['+v+' → 1.3] section list, cover (front and back) and preview draw; looking at the back changes nothing');
  if(ref){const now=await p.ev('TT.mig_cover_html()');let bad=[];if(now.front!==ref.front)bad.push('front');if(now.back!==ref.back)bad.push('back');for(const k in ref.more)if(now.more[k]!==ref.more[k])bad.push(k);
   say(!bad.length,'['+v+' → 1.3] front and back cover are drawn exactly as v'+v+' drew them (geometry, colours, fonts of every element; 4 more layouts with a picture)',bad.join(','));}
  if(v==='1.2') await T('cover_old_book_front_edit_keeps_back','[1.2 → 1.3] editing the FRONT of an old book leaves its back cover exactly as it was (the back gets its own settings first)');
 }
 await p.ev("localStorage.clear();window.name='';location.reload()");await wait(1400);await p.ev(PAGE+";window.RAW={};window.IDS=[]");
 // ---- 1 cover
 await T('cover_counts','1. counts: 19 front layouts, 7 back layouts, 8 cover frames, 20 palettes, 16 ornaments');
 await T('cover_layouts_render','1. all 19 front layouts: title and author inside the cover, not overlapping');
 await T('cover_independent','1. front and back are independent: editing one never changes the other; both print as designed');
 await T('cover_suggest','1. back palettes are suggested from the front (5, all readable, contrast ≥ 4.5 for all 20 palettes), applied only on a tap');
 await T('cover_options','1. title place/alignment, author place, shadow, frame, ornaments, pattern strength, title colour, picture position/zoom/opacity/fit, overlay');
 // ---- 2 contents
 await T('toc_edit','2. contents: order follows the book; reword and hide lines; leaders and counters; edits and page numbers survive re-pagination; saved; reset to automatic');
 // ---- 3 info
 await T('info_top','3. book-information text starts at the top by default; middle and bottom still available');
 // ---- 4 bulk paste
 await T('bulk_parse','4. bulk text is split by ### / *** / # and routed (sections, poems, new section; contents page refused)');
 await T('bulk_first_title','4. option: first line becomes the title');
 await T('bulk_ui','4. bulk-paste button on the section list → preview of the split → nothing written before Apply → applied to the right places');
 await T('bulk_never_overwrites','4. existing text: asks first; Cancel changes nothing; Add below keeps both; Replace keeps the old text in Earlier versions');
 await T('bulk_chapters','4. prose books: chapters and sections are routed the same way');
 // ---- 5/8 designs
 await T('design_counts','5/8. counts: 31 poem designs, 14 poem title styles, 13 openings, 8 page frames, 23 offline templates (9 for poetry)');
 await T('designs_render','5. all 31 poem designs typeset a poem with title and place/date line inside the page');
 await T('templates_apply','8. every poetry template creates a book that paginates, with its cover layout, poem design and offline fonts');
 await T('ornaments_frames','5. every ornament is valid SVG');
 // ---- 6
 await T('order_steps','6. the section list is numbered in print order: front cover first, back cover last; the printed order matches');
 await T('order_standard','6. sections out of book order: a one-tap offer arranges them; never by itself; no text lost');
 const ids=['two','arch','corners','double','lined','zebra','lead','qbox','fend','frame','card','numbered'];
 const w=await run('wysiwyg',ids);let wbad=[];if(typeof w!=='object'||!w)wbad.push(String(w));else for(const k in w){if(String(w[k]).indexOf('same')!==0)wbad.push(k+': '+w[k]);}
 say(!wbad.length,'6. WYSIWYG: design tile = poem-page preview = book preview, byte-identical page markup, for '+ids.length+' designs',wbad.join(' ; '));
 if(typeof w==='object'&&w)for(const k in w)console.log('     '+k+': '+w[k]);
 await T('wysiwyg_tiles_are_pages','6. the design chooser on the poem page shows real pages of THIS poem, with the same page number as its preview');
 // ---- 7
 await T('title_toggle','7. poem title: visible while writing; printed by default; one tap hides it from the page only (still in the contents; other poems unaffected; saved)');
 await T('title_toggle_section','7. section title: the same switch in the section editor');
 // ---- 9
 await T('no_overflow_360','9. no screen is wider than 360px: list, 10 cover groups, contents, bulk paste, poem page, English');
 console.log('RESULT pass',pass,'fail',fail,'| console errors:',p.logs.join(' | ')||'none');p.close();process.exit(fail?1:0);})();
