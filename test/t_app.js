const {open}=require('./cdp.js');const fs=require('fs');
(async()=>{const W=+(process.argv[2]||400),H=+(process.argv[3]||820);
 const p=await open(__dirname+'/../app/assets/index.html',W,H);
 await p.send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:2,mobile:true});
 const steps=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
 for(const s of steps){ try{ if(s.js){const r=await p.ev(s.js); if(s.log) console.log(s.log, JSON.stringify(r));} if(s.wait) await new Promise(r=>setTimeout(r,s.wait)); if(s.shot) await p.shot('/tmp/bs-test/'+s.shot+'.png'); }catch(e){console.log('STEP FAIL',s.js||s.shot,e.message.slice(0,400));} }
 console.log('LOGS',p.logs.join('\n'));p.close();})();
