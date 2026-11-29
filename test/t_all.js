const {open}=require('./cdp.js');
(async()=>{const p=await open(__dirname+'/render_test.html',1400,1000);
 const tpls=await p.ev('BS.TEMPLATES.filter(function(t){return !t.needs}).map(function(t){return t.id})');
 const lays=await p.ev('BS.COVER_LAYOUTS.map(function(t){return t.id})');
 const pages=['A5','B5','6x9','A4','POCKET'];let bad=0,i=0;
 for(const t of tpls){const pg=pages[i%5],lay=lays[i%lays.length];i++;
  const r=await p.ev('run('+JSON.stringify({tpl:t,page:pg,layout:lay})+')');
  if(r.over.length)bad++;console.log(t,pg,lay,r.count,r.ms+'ms',JSON.stringify(r.over),r.toc.slice(1,3).join(' '));
  if(process.argv[2]){await p.ev('run('+JSON.stringify({tpl:t,page:pg,layout:lay,print:true})+')');const d=await p.ev('(function(){var b=BS.pageOf("'+pg+'");return [b.w,b.h]})()');await p.pdf('/tmp/bs-test/tpl_'+t+'.pdf',d[0],d[1]);}}
 console.log('templates',tpls.length,'bad',bad,p.logs.join('|'));p.close();})();
