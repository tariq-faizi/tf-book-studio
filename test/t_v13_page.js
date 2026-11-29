// Page-side checks for v1.3 (injected by t_v13.js). Each returns true or a description of what went wrong.
window.W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};window.Q=function(s){return document.querySelector(s)};window.QA=function(s){return [].slice.call(document.querySelectorAll(s))};
window.setv=function(e,v){e.value=v;e.dispatchEvent(new Event('input'))};
window.M=function(){return document.getElementById('measure')};
window.poems=function(){return BS.ui.cur.book.sections.filter(function(s){return s.type==='poem'})};
window.openB=function(id){BS.ui.root(BS.ui.dash);BS.ui.openBook(id);return BS.ui.cur.book};
window.eq=function(a,b){return JSON.stringify(a)===JSON.stringify(b)?true:'got '+JSON.stringify(a)+' wanted '+JSON.stringify(b)};
window.newPoetry=function(t){var b=BS.createBook({title:t||'ازموینه',author:'طارق فیضي',lang:'ps',genre:'poetry',page:'A5',target:0});var cur=null;b.sections.forEach(function(s){if(s.type==='poem')cur=s});while(b.sections.filter(function(s){return s.type==='poem'}).length<5){cur=BS.addItem(b,cur,'poem');cur.own=false;cur.style={}}BS.saveBook(b);return openB(b.id)};
window.sig=function(el){ /* geometry + paint of every visible part of a cover (the parts v1.0–v1.2 had) */
  var out=[];[].forEach.call(el.querySelectorAll('*'),function(x){var m=/(^|\s)(cv-(?:bg|dim|pat|deco2|deco|title|sub|orn|author|pub|backtext|bt|ba|img))(\s|$)/.exec(x.className||'');if(!m)return;var r=x.getBoundingClientRect(),c=getComputedStyle(x);if(c.display==='none'||!r.width||!r.height)return;
    out.push([m[2],Math.round(r.left*2),Math.round(r.top*2),Math.round(r.width*2),Math.round(r.height*2),c.color,c.backgroundColor,c.borderTopWidth,c.borderTopColor,c.borderRadius,c.fontSize,c.fontFamily,c.fontWeight,c.lineHeight,/^cv-(bg|img|dim|pat|deco|deco2|orn)$/.test(m[2])?'':c.textAlign,m[2]==='cv-img'?'':c.backgroundImage.length,c.opacity,m[2]==='cv-img'?'':x.textContent].join('|'))});return out.join('\n')};
window.TT={};
/* ---------- migration (RAW = the storage as the old version left it; IDS = its books) ---------- */
TT.mig_version=function(){return eq([BS.VERSION,BS.lib.repair().length>=2],['1.3',true])};
TT.mig_books=function(){var bad=[];IDS.forEach(function(id){var raw=JSON.parse(RAW['bs:b_'+id]),b=openB(id);BS.saveBook(b);
  if(b.sections.length!==raw.sections.length)bad.push('count');b.sections.forEach(function(s,i){var r=raw.sections[i];if(s.id!==r.id||s.type!==r.type||s.title!==r.title||!!s.on!==!!r.on||!!s.done!==!!r.done)bad.push('sec '+i)});
  if(b.backCover)bad.push('backCover made without an edit');if(b.title!==raw.title||b.author!==raw.author)bad.push('title');if(JSON.stringify(b.cover)!==JSON.stringify(raw.cover))bad.push('cover changed')});BS.back();return bad.length?bad.join(','):true};
TT.mig_text=function(){var bad=0,n=0;for(var k in RAW){if(k.indexOf('bs:s_')===0||k.indexOf('bs:h_')===0){n++;if(localStorage.getItem(k)!==RAW[k])bad++}}return n>0&&bad===0?true:'changed '+bad+' of '+n};
TT.mig_paginate=async function(){for(var i=0;i<IDS.length;i++){var b=BS.loadBook(IDS[i]);var r=await BS.paginate(b,{host:M()});if(!(r.count>3))return 'pages '+r.count;var t=r.pages.map(function(x){return x.textContent}).join(' ');if(t.indexOf('undefined')>=0)return 'undefined in text'}return true};
TT.mig_screens=async function(){var b=openB(IDS[0]);await W(100);var n=QA('.plist .pr').length;if(n<5)return 'rows '+n;BS.ui.cur.tab='cover';BS.ui.redraw();await W(150);if(!Q('.cvhost .cover'))return 'no cover';
  Q('.cvstage .chip:nth-child(2)').click();await W(150);if(!Q('.cvhost .cover.is-back'))return 'no back';if(b.backCover)return 'looking at the back made settings';
  BS.ui.cur.tab='preview';BS.ui.redraw();await W(1500);if(QA('.pv .pgwrap').length<4)return 'preview';BS.ui.cur.tab='parts';BS.ui.redraw();return true};
/* the old back cover and front cover look exactly as the old version drew them */
TT.mig_cover_html=function(){var b=BS.loadBook(IDS[0]);var host=document.createElement('div');host.style.cssText='position:absolute;left:0;top:0';document.body.appendChild(host);
  var info={title:b.title,subtitle:b.subtitle,author:b.author,headFont:b.headFont,bodyFont:b.bodyFont,backHTML:'<p>متن</p>'};
  function draw(html){BS.mountCover(host,{},b.page,b.dir,300);host.querySelector('.page').innerHTML=html;return sig(host)}
  var out={front:draw(BS.coverHTML(b.cover,info,false)),back:draw(BS.coverHTML(b.cover,info,true))};
  var o2={};['photo','topblock','minimal','side'].forEach(function(l){var c=BS.clone(b.cover);c.layout=l;c.img='data:image/gif;base64,R0lGODlhAQABAIAAAP8AAP///yH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';o2['f_'+l]=draw(BS.coverHTML(c,info,false));o2['b_'+l]=draw(BS.coverHTML(c,info,true))});
  document.body.removeChild(host);out.more=o2;return out};

/* ---------- 1. cover ---------- */
TT.cover_counts=function(){return eq([BS.COVER_LAYOUTS.length,BS.BACK_LAYOUTS.length,BS.COVER_FRAMES.length,BS.PALETTES.length,BS.ORNS.length],[19,7,8,20,16])};
TT.cover_layouts_render=function(){var b=newPoetry('پوښ'),bad=[],host=document.createElement('div');host.className='cvhost';document.body.appendChild(host);
  BS.COVER_LAYOUTS.forEach(function(l){var c=BS.clone(b.cover);c.layout=l.id;c.title=b.title;c.author=b.author;c.subtitle='لاندې‌سرلیک';BS.mountCover(host,c,'A5','rtl',300);var t=host.querySelector('.cv-title'),a=host.querySelector('.cv-author'),r=host.getBoundingClientRect(),rt=t.getBoundingClientRect(),ra=a.getBoundingClientRect();
    if(!(rt.width>20&&rt.left>=r.left-1&&rt.right<=r.right+1&&rt.top>=r.top&&rt.bottom<=r.bottom))bad.push(l.id+':title');if(!(ra.width>10&&ra.bottom<=r.bottom+1&&ra.top>=r.top))bad.push(l.id+':author');
    if(rt.bottom>ra.top+2&&rt.top<ra.bottom-2)bad.push(l.id+':overlap')});
  document.body.removeChild(host);return bad.length?bad.join(' '):true};
TT.cover_independent=async function(){var b=newPoetry('جلا پوښ');if(!b.backCover)return 'new book has no backCover';
  BS.ui.cur.cvS={side:'back',grp:'lay'};BS.ui.cur.tab='cover';BS.ui.redraw();await W(200);
  var front0=JSON.stringify(b.cover);Q('.tile[data-lay="frame"]').click();await W(150);
  BS.ui.cur.cvS.grp='color';BS.ui.redraw();await W(100);QA('.pal:not(.sug)')[5].click();await W(150);
  if(JSON.stringify(b.cover)!==front0)return 'the front changed when the back was edited';
  if(b.backCover.layout!=='frame')return 'back layout '+b.backCover.layout;var back1=JSON.stringify(b.backCover);
  BS.ui.cur.cvS={side:'front',grp:'lay'};BS.ui.redraw();await W(200);Q('.tile[data-lay="arch"]').click();await W(150);
  BS.ui.cur.cvS.grp='color';BS.ui.redraw();await W(100);QA('.pal')[9].click();await W(150);
  if(b.cover.layout!=='arch')return 'front layout';if(JSON.stringify(b.backCover)!==back1)return 'the back changed when the front was edited';
  BS.ui.flushBook();var r=await BS.paginate(BS.loadBook(b.id),{host:M()});var f=r.pages[0].querySelector('.cover'),k=r.pages[r.pages.length-1].querySelector('.cover');
  return eq([f.className.indexOf('lay-arch')>=0,k.className.indexOf('bl-frame')>=0,f.querySelector('.cv-bg').getAttribute('style')!==k.querySelector('.cv-bg').getAttribute('style')],[true,true,true])};
TT.cover_old_book_front_edit_keeps_back=async function(){var b=openB(IDS[0]);var host=document.createElement('div');document.body.appendChild(host);
  function back(){var x=BS.loadBook(b.id);BS.mountCover(host,{},x.page,x.dir,300);host.querySelector('.page').innerHTML=BS.backHTML(x.backCover||BS.backFromFront(x.cover),{title:x.title,author:x.author,headFont:x.headFont,bodyFont:x.bodyFont,backHTML:'<p>متن</p>'});return sig(host)}
  var s0=back();BS.ui.cur.cvS={side:'front',grp:'color'};BS.ui.cur.tab='cover';BS.ui.redraw();await W(200);QA('.pal')[6].click();await W(150);BS.ui.flushBook();var s1=back();document.body.removeChild(host);
  return eq([!!b.backCover,s0===s1],[true,true])};
TT.cover_suggest=async function(){var bad=[];BS.PALETTES.forEach(function(p,i){var s=BS.backSuggest({c1:p[0],c2:p[1],fg:p[2],accent:p[3]});if(s.length!==5)bad.push(i+':n');s.forEach(function(x){if(BS.contrast(x.c1,x.fg)<4.5)bad.push(i+':'+x.id+':'+BS.contrast(x.c1,x.fg).toFixed(1))})});if(bad.length)return bad.join(' ');
  var b=newPoetry('وړاندیز');var before=JSON.stringify(b.backCover);BS.ui.cur.cvS={side:'back',grp:'color'};BS.ui.cur.tab='cover';BS.ui.redraw();await W(200);
  if(QA('.pal.sug').length!==5)return 'suggestions shown '+QA('.pal.sug').length;if(JSON.stringify(b.backCover)!==before)return 'applied without a tap';
  var want=BS.backSuggest(b.cover)[2];Q('.pal.sug[data-sug="paper"]').click();await W(150);return eq([b.backCover.c1,b.backCover.fg,b.backCover.accent],[want.c1,want.fg,want.accent])};
TT.cover_options=async function(){var b=newPoetry('انتخابونه');BS.ui.cur.cvS={side:'front',grp:'text'};BS.ui.cur.tab='cover';BS.ui.redraw();await W(200);
  var c=b.cover;c.layout='classic';c.tpos='bot';c.talign='start';c.apos='top';c.tshadow=true;c.cframe='corners';c.ornTop=true;c.ornId='lotus';c.patOp=40;c.pattern='girih';c.tc='#ff0000';c.img='data:image/gif;base64,R0lGODlhAQABAIAAAP8AAP///yH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';c.ix=20;c.iy=80;c.iz=150;c.iop=60;c.ovt='bottom';c.ovc='#002244';c.fit='contain';
  var host=document.createElement('div');host.className='cvhost';document.body.appendChild(host);var x=BS.clone(c);x.title='نوم';x.author='لیکوال';BS.mountCover(host,x,'A5','rtl',300);
  var cv=host.querySelector('.cover'),t=cv.querySelector('.cv-title').getBoundingClientRect(),a=cv.querySelector('.cv-author').getBoundingClientRect(),im=cv.querySelector('.cv-img i');
  var out=[cv.className.indexOf('tp-bot')>=0,a.top<t.top,!!cv.querySelector('.cv-frame.cf-corners'),cv.querySelectorAll('.cv-orn').length,getComputedStyle(cv.querySelector('.cv-title')).color,getComputedStyle(cv.querySelector('.cv-pat')).opacity,im.style.backgroundPosition,im.style.opacity,im.style.transform,im.style.backgroundSize,cv.querySelector('.cv-dim').style.backgroundImage.indexOf('linear-gradient')>=0];
  document.body.removeChild(host);return eq(out,[true,true,true,2,'rgb(255, 0, 0)','0.4','20% 80%','0.6','scale(1.5)','contain',true])};
/* ---------- 2. contents ---------- */
TT.toc_edit=async function(){var b=newPoetry('لړلیک');var ps=poems();ps.slice(0,4).forEach(function(s,i){s.title='شعر '+(i+1);BS.setContent(b,s,BS.poemHTML('یوه مصرع\nبله مصرع'))});var toc=b.sections.filter(function(s){return s.type==='toc'})[0];toc.on=true;BS.saveBook(b);
  BS.ui.openSection(toc.id);await W(700);var rows=QA('.tocrow');if(rows.length<4)return 'rows '+rows.length;
  var e0=BS.tocEntries(b),order=e0.map(function(x){return x.id}).join(),inBook=b.sections.filter(function(s){return e0.some(function(x){return x.id===s.id})}).map(function(s){return s.id}).join();if(order!==inBook)return 'order differs from the book';
  b.tocEdit[ps[0].id]={t:'زما نوی نوم'};b.tocEdit[ps[1].id]={hide:true};b.tocStyle.leader='dash';b.tocStyle.count=true;BS.ui.touch(true);
  var r=await BS.paginate(b,{host:M()});var tp=r.pages.filter(function(p){return p._sec&&p._sec.type==='toc'})[0],txt=tp.textContent;
  if(txt.indexOf('زما نوی نوم')<0)return 'reworded line missing';if(txt.indexOf('شعر 2')>=0)return 'hidden line printed';if(!tp.querySelector('.toc-row.ld-dash'))return 'leader style';if(!tp.querySelector('.tk'))return 'no counter';
  var p1=r.starts[ps[0].id];var row=tp.querySelector('.toc-row[data-sid="'+ps[0].id+'"] .tn').textContent;if(row!==BS.num(b,p1))return 'page number '+row+' vs '+p1;
  /* re-pagination after the book grows: the edits stay, the page number follows */
  var pf=b.sections.filter(function(s){return s.type==='preface'})[0];pf.on=true;var long='';for(var i=0;i<60;i++)long+='<p>دا د سریزې اوږد متن دی چې څو مخونه ډکوي او د شعرونو مخونه مخکې وړي. ښ ږ ګ ڼ ټ ډ ړ</p>';BS.setContent(b,pf,long);BS.ui.touch(true);
  var r2=await BS.paginate(b,{host:M()});var tp2=r2.pages.filter(function(p){return p._sec&&p._sec.type==='toc'})[0];var row2=tp2.querySelector('.toc-row[data-sid="'+ps[0].id+'"]');
  if(!(r2.starts[ps[0].id]>p1))return 'pages did not move';if(row2.querySelector('.tn').textContent!==BS.num(b,r2.starts[ps[0].id]))return 'number not updated';if(row2.textContent.indexOf('زما نوی نوم')<0)return 'edit lost';if(tp2.textContent.indexOf('شعر 2')>=0)return 'hidden came back';
  BS.ui.flushBook();var b3=BS.loadBook(b.id);if(!(b3.tocEdit[ps[0].id]&&b3.tocEdit[ps[0].id].t==='زما نوی نوم'))return 'not saved';
  BS.ui.redraw();await W(500);var off=QA('.tocrow.off').length;if(off!==1)return 'off rows '+off;
  Q('.tocreset').click();await W(150);var yes=QA('.modal .mf .btn');yes[yes.length-1].click();await W(200);
  return eq([Object.keys(BS.ui.cur.book.tocEdit).length,BS.tocEntries(BS.ui.cur.book).filter(function(x){return x.custom||x.hide}).length],[0,0])};
/* ---------- 3. book information ---------- */
TT.info_top=async function(){var b=newPoetry('معلومات');var s=b.sections.filter(function(x){return x.type==='copyright'})[0];s.on=true;b.info={press:'ګردېز مطبعه'};b.publisher='خپرندوی';BS.saveBook(b);
  async function pos(){var r=await BS.paginate(b,{host:M()});var p=r.pages.filter(function(x){return x._sec&&x._sec.type==='copyright'})[0];M().appendChild(r.root);r.root.appendChild(p);var pc=p.querySelector('.pc').getBoundingClientRect(),f=p.querySelector('.flow').getBoundingClientRect();var o=[Math.round(f.top-pc.top),Math.round(pc.bottom-f.bottom)];M().removeChild(r.root);return o}
  var top=await pos();s.vpos='mid';var mid=await pos();s.vpos='bot';var bot=await pos();delete s.vpos;
  if(!(top[0]<=2&&top[1]>50))return 'top '+top;if(!(Math.abs(mid[0]-mid[1])<=3))return 'mid '+mid;if(!(bot[1]<=5&&bot[0]>50))return 'bot '+bot;
  BS.ui.openSection(s.id);await W(300);var chips=QA('.ctl .chips .chip');var on=chips.filter(function(c){return c.classList.contains('on')})[0];return eq([on&&on.textContent],['پاس'])};
/* ---------- 4. bulk paste ---------- */
window.BULK='### سریزه\nدا د سریزې لومړۍ کرښه ده.\nدا دویمه کرښه ده.\n\n### ډالۍ\nخپلې مور ته\n\n### شعرونه\n# لومړی غزل\nمصرع یو\nمصرع دوه\n***\n# دویم غزل\nمصرع درې\nمصرع څلور\n***\nبې سرلیکه شعر\nبله کرښه\n\n### د شاعر پېژندنه\nشاعر په ګردېز کې زېږېدلی.\n\n### لړلیک\nدا نه منل کېږي\n\n### زما ځانګړې برخه\nد نوې برخې متن';
TT.bulk_parse=function(){var b=newPoetry('پېسټ');var pl=BS.parseBulk(BULK,b,{});
  return eq(pl.map(function(p){return [p.kind,p.type,p.state,p.title||'',p.lines]}),[['sec','preface','fill','',2],['sec','dedication','fill','',1],['item','poem','new','لومړی غزل',2],['item','poem','new','دویم غزل',2],['item','poem','new','',2],['sec','about','fill','',1],['sec','toc','skip','',1],['sec','custom','new','زما ځانګړې برخه',1]])};
TT.bulk_first_title=function(){var b=BS.ui.cur.book;var pl=BS.parseBulk('لومړی سرلیک\nکرښه یو\nکرښه دوه\n***\n# نښه شوی\nکرښه',b,{firstTitle:true});return eq(pl.map(function(p){return [p.title,p.lines]}),[['لومړی سرلیک',2],['نښه شوی',1]])};
TT.bulk_ui=async function(){var b=BS.ui.cur.book,n0=poems().length;if(!Q('.bulkbtn'))return 'no bulk button on the section list';Q('.bulkbtn').click();await W(200);
  var ta=Q('textarea.bulkta');if(!ta)return 'no screen';setv(ta,BULK);await W(450);var rows=QA('.bulklist .pr');if(rows.length!==8)return 'preview rows '+rows.length;
  if(QA('.bktag.t-skip').length!==1||QA('.bktag.t-new').length!==4||QA('.bktag.t-fill').length!==3)return 'tags';
  var pf=b.sections.filter(function(s){return s.type==='preface'})[0];if(BS.getContent(b,pf))return 'written before Apply';
  Q('.applybtn').click();await W(300);if(Q('.modal'))return 'asked although nothing had text';
  var ps=poems(),txt=function(t){return BS.textOf(BS.getContent(b,b.sections.filter(function(s){return s.type===t})[0]))};
  var cu=b.sections.filter(function(s){return s.type==='custom'})[0];
  return eq([ps.filter(function(s){return s.words>0}).length,ps.filter(function(s){return s.title==='لومړی غزل'}).length,txt('preface').indexOf('دویمه کرښه')>=0,txt('dedication'),txt('about').indexOf('ګردېز')>=0,txt('toc'),cu&&cu.title,cu&&BS.zoneOf(cu),!!Q('.plist')],[3,1,true,'خپلې مور ته',true,'','زما ځانګړې برخه','back',true])};
TT.bulk_never_overwrites=async function(){var b=BS.ui.cur.book,pf=b.sections.filter(function(s){return s.type==='preface'})[0],old=BS.getContent(b,pf),wr=function(){return poems().filter(function(s){return s.words>0}).length},n0=wr(),c0=poems().length;
  BS.ui.bulkPaste(b);await W(200);setv(Q('textarea.bulkta'),'### سریزه\nنوې سریزه\n\n### شعرونه\nنوی شعر\nکرښه');await W(450);if(QA('.bktag.t-has').length!==1)return 'not flagged';
  Q('.applybtn').click();await W(250);if(!Q('.modal'))return 'no confirmation';if(BS.getContent(b,pf)!==old)return 'changed before the choice';
  var bt=QA('.modal .mf .btn');if(bt.length!==3)return 'buttons '+bt.length;bt[0].click();await W(200);if(BS.getContent(b,pf)!==old||wr()!==n0||poems().length!==c0)return 'cancel changed something';
  Q('.applybtn').click();await W(250);QA('.modal .mf .btn')[1].click();await W(300);var t=BS.textOf(BS.getContent(b,pf));if(!(t.indexOf('دویمه کرښه')>=0&&t.indexOf('نوې سریزه')>=0))return 'append lost text';if(wr()!==n0+1)return 'poem not added';
  BS.ui.bulkPaste(b);await W(200);setv(Q('textarea.bulkta'),'### سریزه\nبشپړه نوې سریزه');await W(450);Q('.applybtn').click();await W(250);QA('.modal .mf .btn')[2].click();await W(300);
  var t2=BS.textOf(BS.getContent(b,pf)),sn=BS.snapshots(b,pf);return eq([t2,sn.length>0&&BS.textOf(sn[0].html).indexOf('دویمه کرښه')>=0],['بشپړه نوې سریزه',true])};
TT.bulk_chapters=function(){var b=BS.createBook({title:'ناول',author:'ط',lang:'ps',genre:'novel',page:'A5'});BS.saveBook(b);var pl=BS.parseBulk('### سریزه\nس\n### متن\n# لومړی څپرکی\nپاراګراف یو\nپاراګراف دوه\n***\n# دویم څپرکی\nمتن',b,{});var r=BS.applyBulk(b,pl);var ch=b.sections.filter(function(s){return s.type==='chapter'&&s.words>0});
  return eq([r.items,r.secs,ch.length,ch[0].title,BS.getContent(b,ch[0])],[2,1,2,'لومړی څپرکی','<p>پاراګراف یو</p><p>پاراګراف دوه</p>'])};
/* ---------- 5/8. designs and templates ---------- */
TT.design_counts=function(){var ids={},dup=0;BS.POEM_DESIGNS.forEach(function(d){if(ids[d.id])dup++;ids[d.id]=1});var pt=BS.TEMPLATES.filter(function(t){return t.poem&&!t.needs&&!t.user}).length,off=BS.TEMPLATES.filter(function(t){return !t.needs&&!t.user}).length;
  return eq([BS.POEM_DESIGNS.length,dup,BS.POEM_TITLES.length,BS.OPENS.length,BS.FRAMES.length,off,pt],[31,0,14,13,8,23,9])};
TT.designs_render=async function(){var b=newPoetry('ډیزاینونه'),s=poems()[0],bad=[];s.title='د زړه غږ';s.foot='ګردېز، ۱۴۰۵';BS.setContent(b,s,BS.poemHTML('ستا د سترګو په تمه ناست یم\nزه د سپرلي په هیله ژوند کوم\nهر سهار دې یاد راته راځي\nهر ماښام دې نوم په ژبه وړم\n\nد زړه خبره مې چا ته ونه کړه\nخو ستا په نوم مې ټول عمر تېر کړ\nطارقه ته د قلم په ژبه ووایه\nچې پښتو ده ځلانده ستوري'));
  for(var i=0;i<BS.POEM_DESIGNS.length;i++){var d=BS.POEM_DESIGNS[i];var r=await BS.designPage(b,s,d.id,'all',null);var p=r.page;M().appendChild(r.book&&p.parentNode?p.parentNode:p);
    var host=BS.ui.scaled(r.book,p,400);document.body.appendChild(host);var pr=p.getBoundingClientRect(),over=0,els=p.querySelectorAll('.pm');if(!els.length)bad.push(d.id+':empty');
    [].forEach.call(els,function(e){var q=e.getBoundingClientRect();if(q.left<pr.left-1||q.right>pr.right+1||q.bottom>pr.bottom+1)over++});if(over)bad.push(d.id+':overflow'+over);
    if(p.textContent.indexOf('د زړه غږ')<0)bad.push(d.id+':title');if(p.textContent.indexOf('ګردېز')<0&&r.pages.length<2)bad.push(d.id+':foot');document.body.removeChild(host)}
  return bad.length?bad.join(' '):true};
TT.templates_apply=async function(){var bad=[];var list=BS.TEMPLATES.filter(function(t){return t.poem&&!t.user});for(var i=0;i<list.length;i++){var t=list[i];var b=BS.createBook({title:'قالب',author:'ط',lang:'ps',genre:'poetry',page:'A5',template:t.id,target:0});
  var s=b.sections.filter(function(x){return x.type==='poem'})[0];s.title='سرلیک';BS.setContent(b,s,BS.poemHTML('یوه مصرع ده\nبله مصرع ده\nدرېیمه مصرع\nڅلورمه مصرع'));
  if(!BS.fontOf(t.body)||BS.fontOf(t.body).id!==t.body||BS.fontOf(t.head).id!==t.head)bad.push(t.id+':font');if(!b.backCover)bad.push(t.id+':back');
  var r=await BS.paginate(b,{host:M()});if(r.count<4)bad.push(t.id+':pages');if(t.pd&&b.bodyStyle.design!==t.pd)bad.push(t.id+':design '+b.bodyStyle.design);if(r.pages[0].querySelector('.cover').className.indexOf('lay-'+t.cover.layout)<0)bad.push(t.id+':cover');BS.dropBook&&0}
  return bad.length?bad.join(' '):true};
TT.ornaments_frames=function(){var bad=[];BS.ORNS.forEach(function(o){if(o.id==='none')return;var s=BS.ornSVG(o.id,'#123456');var d=new DOMParser().parseFromString(s,'image/svg+xml');if(d.querySelector('parsererror')||!d.documentElement.childNodes.length)bad.push(o.id)});return bad.length?bad.join(' '):true};
/* ---------- 6. order + WYSIWYG ---------- */
TT.order_steps=async function(){var b=newPoetry('ترتیب');b.sections.forEach(function(s){if(!BS.isItem(s))s.on=true});BS.ui.touch(true);BS.ui.redraw();await W(150);
  var rows=QA('.plist .pr'),types=rows.map(function(r){return r.getAttribute('data-type')}),nums=rows.map(function(r){var n=r.querySelector('.sn');return n?n.textContent:''});
  var want=['cover','halftitle','titlepage','copyright','dedication','ack','epigraph','about','toc','foreword','preface','intro'];
  if(types.slice(0,12).join()!==want.join())return 'front order '+types.slice(0,12).join();if(types[types.length-1]!=='backcover')return 'last is '+types[types.length-1];
  if(nums[0]!=='۱'||nums[1]!=='۲'||nums[nums.length-1]!==BS.nativeDigits(rows.length))return 'numbers '+nums.join(',');
  var r=await BS.paginate(b,{host:M()});var seq=[];r.pages.forEach(function(p){var t=p._sec?p._sec.type:'cover';if(seq[seq.length-1]!==t)seq.push(t)});var shown=types.filter(function(t,i){return i===0||types[i-1]!==t});
  var printed=seq.filter(function(t){return t!=='cover'&&t!=='backcover'}),listed=shown.filter(function(t){return t!=='cover'&&t!=='backcover'});
  /* every printed section type appears in the list in the same order */
  var li=0,ok=true;printed.forEach(function(t){var k=listed.indexOf(t,li);if(k<0)ok=false;else li=k});return ok?true:'print order '+printed.join()+' | list '+listed.join()};
TT.order_standard=async function(){var b=BS.ui.cur.book,f=b.sections.filter(function(s){return BS.zoneOf(s)==='front'});var toc=f.filter(function(s){return s.type==='toc'})[0];b.sections.splice(b.sections.indexOf(toc),1);b.sections.splice(1,0,toc);var texts={};b.sections.forEach(function(s){texts[s.id]=BS.getContent(b,s)});
  BS.ui.touch(true);BS.ui.redraw();await W(150);if(BS.isStandardOrder(b))return 'not detected';var of=Q('.offer.stdorder');if(!of)return 'no offer';var before=b.sections.map(function(s){return s.id}).join();
  await W(50);if(b.sections.map(function(s){return s.id}).join()!==before)return 'moved without a tap';of.querySelector('.btn').click();await W(200);
  var ok=BS.isStandardOrder(b)&&b.sections.every(function(s){return BS.getContent(b,s)===texts[s.id]})&&b.sections.length===Object.keys(texts).length;return ok&&!Q('.offer.stdorder')?true:'not arranged'};
/* the same poem page from four places: design tile, poem-page preview, book preview, print mount */
TT.wysiwyg=async function(ids){var b=newPoetry('یو شان'),ps=poems(),out={};ps.forEach(function(s,i){s.title='غزل '+(i+1);s.foot='ګردېز، ۱۴۰۵';BS.setContent(b,s,BS.poemHTML('ستا د سترګو په تمه ناست یم\nزه د سپرلي په هیله ژوند کوم\nهر سهار دې یاد راته راځي\nهر ماښام دې نوم په ژبه وړم\nد زړه خبره مې چا ته ونه کړه\nخو ستا په نوم مې ټول عمر تېر کړ'))});
  b.sections.forEach(function(s){if(s.type==='preface'){s.on=true;BS.setContent(b,s,'<p>سریزه</p>')}});BS.saveBook(b);var sec=ps[1];
  function norm(p){var c=p.cloneNode(true);return c.className.replace(/\s+/g,' ').trim()+' || '+c.innerHTML}
  for(var i=0;i<ids.length;i++){var id=ids[i];
    BS.ui.cur.pv=null;var full0=await BS.ui.paginateCur();                       // the app knows the page numbers
    var tile=await BS.designPage(b,sec,id,'own',null);                            // what the chooser draws
    BS.setPoemLook(b,sec,{design:tile.book.sections.filter(function(s){return s.id===sec.id})[0].style.design,ptitle:BS.poemDefaults(id).ptitle,vcenter:BS.poemDefaults(id).vcenter,newPage:BS.poemDefaults(id).newPage,endOrn:BS.poemDefaults(id).endOrn},'own');BS.saveBook(b);
    BS.ui.cur.pv=null;var full=await BS.ui.paginateCur();var bp=full.pages.filter(function(p){return p._sec&&p._sec.id===sec.id})[0];
    var only={};only[sec.id]=1;var one=await BS.paginate(b,{host:M(),only:only,noCover:true,pageBase:BS.ui.pageBase(b,sec)});
    var a=norm(tile.page),c=norm(one.pages[0]),d=norm(bp);
    var pn=bp.querySelector('.pn')?bp.querySelector('.pn').textContent:'';
    out[id]=(a===d&&c===d)?('same · page '+pn+' · '+(bp.className.indexOf('recto')>=0?'recto':'verso')+' · title '+(bp.textContent.indexOf('غزل 2')>=0)+' · foot '+(bp.textContent.indexOf('ګردېز')>=0)):('DIFF tile='+(a===d)+' preview='+(c===d))}
  return out};
TT.wysiwyg_tiles_are_pages=async function(){var b=BS.ui.cur.book,sec=poems()[1];BS.ui.cur.tab='parts';BS.ui.redraw();BS.ui.openSection(sec.id);await W(2600);
  var tiles=QA('.dzs.real .tile');if(tiles.length!==BS.POEM_DESIGNS.length)return 'tiles '+tiles.length;var drawn=tiles.filter(function(t){return t.querySelector('.dzp .page')});if(drawn.length<3)return 'drawn '+drawn.length;
  var t=drawn[0].querySelector('.page');if(t.textContent.indexOf('غزل 2')<0||t.textContent.indexOf('ګردېز')<0)return 'the tile does not show this poem';
  if(!Q('.secpv .page'))return 'no page preview';var pn=Q('.secpv .page .pn'),tn=t.querySelector('.pn');return eq([pn&&pn.textContent,!!Q('.dzs.real .tile.on')],[tn&&tn.textContent,true])};
/* ---------- 7. title: in sight, printed or not ---------- */
TT.title_toggle=async function(){var b=BS.ui.cur.book,sec=poems()[1];var row=Q('.trow');if(!row)return 'no title row in the poem page';var inp=row.querySelector('input.ptitle');if(!inp||inp.value!=='غزل 2')return 'title not shown';
  var r=inp.getBoundingClientRect();if(!(r.height>=40&&r.top<300))return 'title not in sight';if(sec.hideTitle)return 'default is hidden';
  var r1=await BS.paginate(b,{host:M()});var p1=r1.pages.filter(function(p){return p._sec&&p._sec.id===sec.id})[0];if(!p1.querySelector('.pm-title'))return 'title not printed by default';
  row.querySelector('.tprint').click();await W(300);if(!sec.hideTitle)return 'switch did nothing';
  var r2=await BS.paginate(b,{host:M()});var p2=r2.pages.filter(function(p){return p._sec&&p._sec.id===sec.id})[0];if(p2.querySelector('.pm-title'))return 'title still printed';
  var tocHas=r2.toc.some(function(x){return x.id===sec.id&&x.title.indexOf('غزل 2')>=0});var other=r2.pages.filter(function(p){return p._sec&&p._sec.id===poems()[0].id})[0];
  BS.ui.flushBook();var saved=BS.loadBook(b.id).sections.filter(function(s){return s.id===sec.id})[0].hideTitle===true;
  row.querySelector('.tprint').click();await W(200);return eq([tocHas,!!other.querySelector('.pm-title'),saved,!!sec.hideTitle],[true,true,true,false])};
TT.title_toggle_section=async function(){var b=BS.ui.cur.book;BS.back();var pf=b.sections.filter(function(s){return s.type==='preface'})[0];pf.title='سریزه';BS.ui.openSection(pf.id);await W(300);
  var row=Q('.trow.inpaper');if(!row)return 'no title row in the section editor';var r1=await BS.paginate(b,{host:M()});var p1=r1.pages.filter(function(p){return p._sec&&p._sec.id===pf.id})[0];if(!p1.querySelector('.ch-title'))return 'heading not printed by default';
  row.querySelector('.tprint').click();await W(200);var r2=await BS.paginate(b,{host:M()});var p2=r2.pages.filter(function(p){return p._sec&&p._sec.id===pf.id})[0];
  var out=[pf.hideTitle===true,!!p2.querySelector('.ch-title'),p2.textContent.indexOf('سریزه')>=0];row.querySelector('.tprint').click();await W(100);BS.back();return eq(out,[true,false,true])};
/* ---------- 9. general ---------- */
TT.no_overflow_360=async function(){var b=BS.ui.cur.book,bad=[];function chk(name){var w=document.documentElement.scrollWidth;if(w>360)bad.push(name+':'+w);QA('#app .body').forEach(function(x){if(x.scrollWidth>x.clientWidth+1)bad.push(name+':body'+x.scrollWidth)})}
  BS.ui.cur.tab='parts';BS.ui.redraw();await W(100);chk('list');
  for(var s of ['front','back'])for(var g of ['lay','text','color','img','deco']){BS.ui.cur.cvS={side:s,grp:g};BS.ui.cur.tab='cover';BS.ui.redraw();await W(120);chk(s+'/'+g)}
  BS.ui.cur.tab='parts';BS.ui.redraw();var toc=b.sections.filter(function(x){return x.type==='toc'})[0];BS.ui.openSection(toc.id);await W(400);chk('toc');BS.back();
  BS.ui.bulkPaste(b);await W(150);setv(Q('textarea.bulkta'),BULK);await W(400);chk('bulk');BS.back();
  BS.ui.openSection(poems()[0].id);await W(500);chk('poem');BS.back();
  BS.settings.lang='en';BS.ui.applyChrome();BS.ui.redraw();await W(100);chk('en-list');BS.ui.cur.cvS={side:'back',grp:'color'};BS.ui.cur.tab='cover';BS.ui.redraw();await W(120);chk('en-back');BS.ui.cur.tab='parts';BS.settings.lang='ps';BS.ui.applyChrome();BS.ui.redraw();
  return bad.length?bad.join(' '):true};
