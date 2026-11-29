// Renders every poem design with real Pashto: screenshot + PDF.
const {open}=require('./cdp.js');
(async()=>{const out=process.argv[2]||'/tmp/bs11/poems';const p=await open(__dirname+'/poem_test.html',1800,1300);
 console.log(JSON.stringify(await p.ev("run({})")));await new Promise(r=>setTimeout(r,500));await p.shot(out+'.png',true);
 console.log(JSON.stringify(await p.ev("run({print:true})")));await p.pdf(out+'.pdf',148,210);
 console.log('console errors:',p.logs.join('|')||'none');p.close();})();
