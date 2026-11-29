// Side-by-side for looking at: design tile (chooser) | poem-page preview | book preview | PDF, for 8 poem designs.
const {open}=require('./cdp.js');const fs=require('fs');const out=process.argv[2]||__dirname+'/evidence/v1.3';fs.mkdirSync(out,{recursive:true});
(async()=>{const p=await open(__dirname+'/../app/assets/index.html',1340,900);const wait=ms=>new Promise(r=>setTimeout(r,ms));
 await p.ev("localStorage.clear();location.reload()");await wait(1300);
 const info=await p.ev(`(async function(){var G='ډېر ښکلی دی زما د زړه وطن ګرانه\\nپه هر ګام کې یې ږغېږي مینه ځانه\\nڅوک چې ووايي چې ځه له دې ښاره\\nزه به ووایم چې نه ځم له خپل کوره\\nد غرونو سیوري ته ناست یم ښه په ارام\\nد ویالې غږ راته وايي ژوند دی خوږ\\nړوند هم ویني د دې خاورې ښکلا ټوله\\nڼه ده دا مینه چې ورکېږي له زړه';
  var b=BS.createBook({title:'د زړه غږ',subtitle:'غزلیزه ټولګه',author:'طارق فیضي',lang:'ps',genre:'ghazal',page:'A5',template:'poetry',target:0});
  b.sections.forEach(function(s){if(s.type==='preface'){s.on=true;BS.setContent(b,s,'<p>سریزه.</p>')}});
  var cur=b.sections.filter(function(s){return s.type==='poem'})[0];var D=['two','arch','corners','double','zebra','qbox','lead','card'];
  for(var i=1;i<=8;i++){if(i>1)cur=BS.addItem(b,cur);cur.title='غزل '+BS.nativeDigits(i);cur.foot='ګردېز، ۱۴۰۵';BS.setContent(b,cur,BS.poemHTML(G));var d=BS.poemDefaults(D[i-1]);BS.setPoemLook(b,cur,{design:D[i-1],ptitle:d.ptitle,vcenter:d.vcenter,newPage:d.newPage,endOrn:d.endOrn},'own');}
  BS.saveBook(b);BS.ui.root(BS.ui.dash);BS.ui.openBook(b.id);var full=await BS.ui.paginateCur();
  var g=document.createElement('div');g.id='gal';g.style.cssText='position:absolute;left:0;top:0;width:1340px;background:#ddd;z-index:99999;display:flex;flex-wrap:wrap;gap:10px;padding:10px;direction:ltr';
  var ps=b.sections.filter(function(s){return s.type==='poem'}),pagesOf=[];
  function cell(label,node){var c=document.createElement('div');c.style.cssText='width:156px;font:11px sans-serif;text-align:center;color:#000';c.appendChild(node);var l=document.createElement('div');l.textContent=label;c.appendChild(l);g.appendChild(c)}
  for(var i=0;i<8;i++){var s=ps[i];var t=await BS.designPage(b,s,D[i],'own',null);cell(D[i]+' · chooser',BS.ui.scaled(t.book,t.page,156));
    var only={};only[s.id]=1;var one=await BS.paginate(b,{host:document.getElementById('measure'),only:only,noCover:true,pageBase:BS.ui.pageBase(b,s)});cell(D[i]+' · poem preview',BS.ui.scaled(b,one.pages[0],156));
    var idx=-1;full.pages.forEach(function(pg,k){if(idx<0&&pg._sec&&pg._sec.id===s.id)idx=k});pagesOf.push(idx);cell(D[i]+' · book preview p'+(idx+1),BS.ui.scaled(b,full.pages[idx].cloneNode(true),156));
    var ph=document.createElement('div');ph.style.cssText='width:156px;height:221px;background:#fff';ph.className='pdfslot';cell(D[i]+' · PDF p'+(idx+1),ph)}
  document.body.appendChild(g);document.getElementById('app').style.display='none';document.body.style.overflow='visible';document.documentElement.style.overflow='visible';document.body.style.height='auto';
  var slots=[].map.call(document.querySelectorAll('.pdfslot'),function(x){var r=x.getBoundingClientRect();return [Math.round(r.left+scrollX),Math.round(r.top+scrollY)]});
  return {pages:pagesOf,slots:slots,count:full.count}})()`);
 await wait(800);await p.shot('/tmp/bs13/wys-base.png',true);
 await p.ev("(async function(){document.getElementById('gal').remove();document.getElementById('app').style.display='';document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.height='';var b=BS.ui.cur.book;BS.ui.cur.pv=null;var r=await BS.ui.paginateCur();BS.printMount(b,r.pages)})()");
 await p.pdf(out+'/wysiwyg-book.pdf',148,210);fs.writeFileSync('/tmp/bs13/wys.json',JSON.stringify(info));console.log(JSON.stringify(info));p.close();})();
