// Copies the two data files into prices.js. Run: node build.js
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/data/'+f,'utf8').trim().split('\n').map(l=>l.match(/("[^"]*"|[^,]*)(,|$)/g).slice(0,-1).concat(l.endsWith(',')?['']:[]).map(x=>x.replace(/,$/,'').replace(/"/g,'')));
const cut=(r,n)=>r.slice(0,n),c=rd('components.csv').map(r=>cut(r,10)),a=rd('areas.csv').map(r=>cut(r,6));
const num=r=>r.map((x,i)=>i<2?x:+x),f=__dirname+'/prices.js';
fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/(\/\/ DATA START\n)[\s\S]*?(\s*\/\/ DATA END)/,(_,p,q)=>p+'  const PERIODS = '+JSON.stringify(c[0].slice(2))+';\n  // [what it is, group, $ per MWh in each period]\n  const PARTS = [\n'+c.slice(1,-1).map(r=>'    '+JSON.stringify(num(r))).join(',\n')+'];\n  const PRINTED = '+JSON.stringify(num(c.at(-1)).slice(2))+'; // totals printed in the reports\n  // [PJM zone, area, price and congestion part Jan-Sep 2025, price and congestion part Jan-Sep 2026]\n  const AREAS = [\n'+a.slice(1).map(r=>'    '+JSON.stringify(num(r))).join(',\n')+'];'+q));
console.log(c.length-2,'parts',a.length-1,'areas');
