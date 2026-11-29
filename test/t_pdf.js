// Renders the bundled Pashto sample book through the app's own pagination + print mounting, then prints to PDF with headless Chrome.
const {open}=require('./cdp.js');
(async()=>{const p=await open(__dirname+'/../app/assets/index.html',400,820);
 await p.ev("localStorage.clear();location.reload()");await new Promise(r=>setTimeout(r,1200));
 const r=await p.ev("(async function(){var b=BS.createSample();BS.ui.openBook(b.id);var r=await BS.ui.paginateCur();BS.printMount(b,r.pages);return {pages:r.count,toc:r.toc.map(function(t){return t.title+' = '+t.page})}})()");
 console.log(JSON.stringify(r));await p.pdf(process.argv[2],148,210);console.log('console errors:',p.logs.join('|')||'none');p.close();})();
