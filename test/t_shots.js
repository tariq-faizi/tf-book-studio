// Screenshots of the main 1.1 screens (phone size) + a 30-poem ghazal collection PDF.
const {open}=require('./cdp.js');const out=process.argv[2]||'/tmp/bs11/shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const p=await open(__dirname+'/../app/assets/index.html',400,820);const wait=ms=>new Promise(r=>setTimeout(r,ms));
 await p.ev("localStorage.clear();location.reload()");await wait(1300);
 await p.ev(`(function(){var G='ډېر ښکلی دی زما د زړه وطن ګرانه\\nپه هر ګام کې یې ږغېږي مینه ځانه\\nڅوک چې ووايي چې ځه له دې ښاره\\nزه به ووایم چې نه ځم له خپل کوره\\nد غرونو سیوري ته ناست یم ښه په ارام\\nد ویالې غږ راته وايي ژوند دی خوږ\\nړوند هم ویني د دې خاورې ښکلا ټوله\\nڼه ده دا مینه چې ورکېږي له زړه\\nطارقه! ته د قلم په ژبه ووایه\\nچې پښتو ژبه ده ځلانده ستوري';
  var b=BS.createBook({title:'د زړه غږ',subtitle:'غزلیزه ټولګه',author:'طارق فیضي',lang:'ps',genre:'ghazal',page:'A5',takhallus:'طارقه',target:5000});b.info.press='د ګردېز مطبعه';b.info.edition='لومړی';b.info.printRun='1000';b.publisher='کتاب سټیډیو';b.city='ګردېز';b.info.rights=BS.RIGHTS.ps;
  b.sections.forEach(function(s){if(s.type==='preface'){s.on=true;BS.setContent(b,s,'<p>دا زما د غزلونو لومړۍ ټولګه ده. په دې کې هغه شعرونه راغلي چې ما په تېرو څو کلونو کې لیکلي دي.</p><p>هیله ده چې لوستونکو ته خوند ورکړي.</p>');s.done=true}if(s.type==='dedication'){BS.setContent(b,s,'<p>خپل پلار ته، چې لومړی شعر یې راوښود.</p>');s.done=true}if(s.type==='titlepage'||s.type==='copyright')s.done=true});
  b.coverDone=true;var cur=b.sections.filter(function(s){return s.type==='poem'})[0];BS.setStyle(b,cur,{takh:true},'all');
  for(var i=1;i<=30;i++){if(i>1)cur=BS.addItem(b,cur);cur.title='غزل '+BS.nativeDigits(i);var h=BS.poemHTML(G);cur.first=BS.poemFirstLine(h);BS.setContent(b,cur,h);if(i<=12)cur.done=true;}
  var ps=b.sections.filter(function(s){return s.type==='poem'});BS.setStyle(b,ps[4],{design:'frame',ptitle:'ornate',vcenter:true},'own');
  BS.saveBook(b);window.G=b.id;var n=BS.createBook({title:'د غره سیوری',author:'طارق فیضي',lang:'ps',genre:'novel',page:'A5'});n.status='done';BS.saveBook(n);BS.ui.root(BS.ui.dash)})()`);
 await wait(500);await p.shot(out+'/01-home.png');
 await p.ev("BS.ui.root(BS.ui.library)");await wait(400);await p.shot(out+'/02-mybooks.png');
 await p.ev("BS.ui.go(BS.ui.wizard)");await wait(300);await p.shot(out+'/03-wizard-type.png');
 await p.ev("BS.ui._wiz.genre='ghazal';BS.ui._wiz.title='د زړه غږ';BS.ui._wiz.step=3;BS.ui.redraw()");await wait(400);await p.shot(out+'/04-wizard-look.png');
 await p.ev("BS.back();BS.ui.openBook(G)");await wait(400);await p.shot(out+'/05-sections.png');
 await p.ev("(function(){var b=BS.ui.cur.book;BS.ui.openSection(b.sections.filter(function(s){return s.type==='poem'})[12].id)})()");await wait(1500);await p.shot(out+'/06-poem-page.png');console.log('scrollWidth',await p.ev('document.documentElement.scrollWidth+"/"+document.querySelector(".body").scrollWidth'));await p.ev('document.querySelector(".body").scrollTop=520');await wait(300);await p.shot(out+'/06b-poem-page-lower.png');
 await p.ev("(function(){var b=BS.ui.cur.book;BS.ui.styleSheet(b,b.sections.filter(function(s){return s.type==='poem'})[12])})()");await wait(400);await p.shot(out+'/07-poem-style.png');
 await p.ev("BS.back();BS.back();(function(){var b=BS.ui.cur.book;BS.ui.openSection(b.sections.filter(function(s){return s.type==='copyright'})[0].id)})()");await wait(1200);await p.shot(out+'/08-book-info.png');
 await p.ev("BS.back();(function(){var b=BS.ui.cur.book;BS.ui.openSection(b.sections.filter(function(s){return s.type==='preface'})[0].id)})()");await wait(600);await p.shot(out+'/09-preface-editor.png');
 await p.ev("BS.back();(function(){var b=BS.ui.cur.book;BS.ui.openSection(b.sections.filter(function(s){return s.type==='toc'})[0].id)})()");await wait(2500);await p.shot(out+'/10-toc.png');
 await p.ev("BS.back();BS.ui.cur.tab='export';BS.ui.redraw()");await wait(300);await p.shot(out+'/11-export.png');
 await p.ev("BS.ui.root(BS.ui.templatesScreen)");await wait(400);await p.shot(out+'/12-templates.png');
 await p.ev("BS.ui.root(BS.ui.fontsScreen)");await wait(600);await p.shot(out+'/13-fonts.png');
 await p.ev("BS.ui.root(BS.ui.settingsScreen)");await wait(300);await p.shot(out+'/14-settings.png');
 await p.ev("BS.settings.lang='en';BS.settings.theme='dark';BS.ui.applyChrome();BS.ui.openBook(G)");await wait(400);await p.shot(out+'/15-sections-en-dark.png');
 await p.ev("BS.settings.lang='ps';BS.settings.theme='light';BS.ui.applyChrome()");
 const r=await p.ev("(async function(){var b=BS.loadBook(G);var r=await BS.paginate(b,{host:document.getElementById('measure')});BS.printMount(b,r.pages);return r.count})()");
 await p.pdf(out+'/ghazal-collection.pdf',148,210);console.log('pdf pages',r,'| console errors:',p.logs.join(' | ')||'none');p.close();})();
