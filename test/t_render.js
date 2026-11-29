const {open}=require('./cdp.js');
(async()=>{const o=JSON.parse(process.argv[2]||'{}');const out=process.argv[3]||'/tmp/bs-test/sample';
 const p=await open(__dirname+'/render_test.html',1400,1000);
 try{o.print=true;const r=await p.ev('run('+JSON.stringify(o)+')');console.log(JSON.stringify(r));
 const pg=await p.ev('(function(){var b=BS.pageOf('+JSON.stringify(o.page||'A5')+');return [b.w,b.h]})()');
 await p.pdf(out+'.pdf',pg[0],pg[1]);}catch(e){console.log('FAIL',e.message)}
 console.log(p.logs.join('\n'));p.close();})();
