// Builds test/fixtures/v12.json with the untouched v1.2 code (test/v12/, unpacked from tf-book-studio-v1.2.apk).
const {open}=require('./cdp.js');const fs=require('fs');
(async()=>{const p=await open(__dirname+'/v12/index.html',360,780);const wait=ms=>new Promise(r=>setTimeout(r,ms));
 await p.ev("localStorage.clear();location.reload()");await wait(1300);
 const ids=await p.ev(`(function(){var G='ډېر ښکلی دی زما د زړه وطن ګرانه\\nپه هر ګام کې یې ږغېږي مینه ځانه\\nطارقه! ته د قلم په ژبه ووایه\\nچې پښتو ده ځلانده ستوري ۍ ئ';
  var b=BS.createBook({title:'د زړه غږ',author:'طارق فیضي',lang:'ps',genre:'ghazal',page:'A5',takhallus:'طارقه',target:0,design:'rule'});
  b.sections.forEach(function(s){if(s.type==='about'){s.on=true;BS.setContent(b,s,'<p>شاعر په ګردېز کې زېږېدلی دی. ډ ړ ږ ښ ګ ڼ ې ۍ ئ</p>');s.done=true;}if(s.type==='preface'){s.on=true;BS.setContent(b,s,'<p>دا زما لومړۍ ټولګه ده.</p>');}});
  var cur=b.sections.filter(function(s){return s.type==='poem'})[0];
  for(var i=1;i<=6;i++){if(i>1)cur=BS.addItem(b,cur);cur.title='غزل '+BS.nativeDigits(i);var h=BS.poemHTML(G+'\\nکرښه '+i+'\\nبله کرښه '+i);cur.first=BS.poemFirstLine(h);BS.setContent(b,cur,h);if(i<=3)cur.done=true;}
  var ps=b.sections.filter(function(s){return s.type==='poem'});BS.setStyle(b,ps[2],{design:'card',ptitle:'band'},'own');BS.setStyle(b,ps[0],{font:'amiri',gap:0.5},'all');
  b.sections.forEach(function(s){if(s.type==='backcover'){s.on=true;BS.setContent(b,s,'<p>د شا پوښ متن: دا ټولګه د زړه غږ دی. ښ ږ ګ ڼ</p>');}});ps[1].foot='ګردېز، ۱۴۰۵';b.cover.dim=30;b.cover.titleSize=110;
  b.coverDone=true;BS.saveBook(b);
  var n=BS.createBook({title:'د غره سیوری',author:'طارق فیضي',lang:'ps',genre:'novel',page:'A5'});n.sections.forEach(function(s){if(s.type==='chapter'){BS.setContent(n,s,'<p>څپرکی متن ښ ګ ڼ.</p>');}if(s.type==='about'){BS.setContent(n,s,'<p>د لیکوال په اړه.</p>');}});BS.saveBook(n);
  return [b.id,n.id,BS.VERSION]})()`);
 const ls=await p.ev("(function(){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o})()");
 fs.writeFileSync(__dirname+'/fixtures/v12.json',JSON.stringify({ghazal:ids[0],novel:ids[1],app:ids[2],ls:ls}));
 console.log('fixture',ids,Object.keys(ls).length,'keys');p.close();})();
