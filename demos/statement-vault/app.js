/* VaultRead — income verification from a bank statement (for a rental or loan application) as a bank vault: pick one of three sample statements (fictional; no upload, so no real data is handled), "Read statement" simulates PDF+AI extraction; six safe-deposit boxes hold the six months — turn the combination dial to open one and see its ledger; analysis finds recurring salary, average monthly income, rent-to-income ratio against the rent you enter, overdraft days and large unexplained deposits (flagged for a question, not a rejection); account number masked; export summary TXT and transactions CSV. AI extraction is simulated; all statements are fictional. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var MO=['2026-04','2026-05','2026-06','2026-07','2026-08','2026-09'];
function gen(k){ var o=[], r=function(i,j){ return ((i*9301+j*49297+k*233)%233280)/233280; };
 MO.forEach(function(m,i){ var sal=k===2?(i%2?0:9800+Math.round(r(i,1)*3000)):(k===1?12500:8600);
  if(sal) o.push({d:m+'-25',t:k===2?'Freelance client transfer':'Salary · Northwind Ltd',a:sal});
  o.push({d:m+'-03',t:'Rent · Oakview Apartments',a:-(k===1?4200:3600)}); o.push({d:m+'-10',t:'Groceries · FreshMart',a:-Math.round(900+r(i,2)*600)}); o.push({d:m+'-15',t:'Utilities',a:-Math.round(300+r(i,3)*200)});
  if(k===0&&i===3) o.push({d:m+'-18',t:'Cash deposit',a:20000}); if(k===2&&i===4) o.push({d:m+'-28',t:'Overdraft fee',a:-35,od:3}); if(k===1&&i===5) o.push({d:m+'-12',t:'Bonus · Northwind Ltd',a:6000}); });
 return o; }
var SAM=[['Mira Chen · ****4821',0],['Jonas Feld · ****1097',1],['Ada Ruiz · ****7730',2]];
function seed(){ return {s:0,read:0,mo:0,rent:4000}; }
var st=PX.store('vaultread',seed,1),S=st.s; function save(){ st.save(); }
function tx(){ return gen(SAM[S.s][1]); }
function an(){ var T=tx(), inc=MO.map(function(m){return T.filter(function(x){return x.d.indexOf(m)===0&&x.a>0;}).reduce(function(a,x){return a+x.a;},0);}), avg=inc.reduce(function(a,b){return a+b;},0)/6;
 var sal=T.filter(function(x){return /Salary/.test(x.t);}).length, big=T.filter(function(x){return x.a>0&&!/Salary|Freelance|Bonus/.test(x.t)&&x.a>avg*0.8;}), od=T.reduce(function(a,x){return a+(x.od||0);},0), zero=inc.filter(function(v){return v===0;}).length;
 return {inc:inc,avg:avg,sal:sal,big:big,od:od,zero:zero,ratio:S.rent/avg}; }
function flagged(t,A){return A.big.some(function(x){return x.d===t.d&&x.t===t.t&&x.a===t.a;});}
function money(v){ return '¥'+Math.round(v).toLocaleString(); }
function paint(){ var A=S.read?an():null, T=tx(), m=MO[S.mo];
 $('#app').innerHTML=PX.ribbon(L('流水为虚构样本，不支持上传真实文件；PDF 解析与 AI 识别为模拟','Fictional sample statements, no real uploads; PDF parsing and AI extraction are simulated'))+'<div class="sv-w"><div class="sv-hd"><h1>VAULTREAD</h1><span style="font-size:14px">'+L('银行流水收入核验 · 租房/贷款申请','Bank-statement income check · rental or loan application')+'</span></div>'
 +'<div class="sv-main"><div><div class="sv-door"><div class="sv-dial" style="transform:rotate('+(S.mo*60)+'deg)"></div></div><div class="sv-dk"><button class="sv-k" data-act="l" aria-label="'+L('上个月','Previous month')+'">⟲</button><button class="sv-k" data-act="r" aria-label="'+L('下个月','Next month')+'">⟳</button></div>'
 +'<div class="sv-plate">'+L('申请人样本','Applicant sample')+'<select id="sm">'+SAM.map(function(x,i){return '<option value="'+i+'"'+(i===S.s?' selected':'')+'>'+x[0]+'</option>';}).join('')+'</select><div style="margin-top:8px"><button class="sv-b" data-act="read" style="background:#1C2126;color:#E3C677">'+L('读取流水（模拟）','Read statement (simulated)')+'</button></div></div></div>'
 +'<div><div class="sv-boxes">'+MO.map(function(x,i){ var f=A&&(A.inc[i]===0||T.some(function(t){return t.d.indexOf(x)===0&&(t.od||flagged(t,A));})); return '<button class="sv-bx'+(i===S.mo?' on':'')+(f?' fl':'')+'" data-m="'+i+'">'+x.slice(5)+L('月','')+'<i></i></button>';}).join('')+'</div>'
 +(S.read?'<div class="sv-led"><b>'+m+'</b><table><tr><th>'+L('日期','Date')+'</th><th>'+L('摘要','Description')+'</th><th>'+L('金额','Amount')+'</th></tr>'+T.filter(function(x){return x.d.indexOf(m)===0;}).sort(function(a,b){return a.d<b.d?-1:1;}).map(function(x){ var f=x.od||flagged(x,A); return '<tr class="'+(f?'fl':'')+'"><td>'+x.d.slice(5)+'</td><td data-noi18n>'+esc(x.t)+'</td><td class="'+(x.a>0?'in':'out')+'">'+(x.a>0?'+':'')+money(x.a).replace('¥-','-¥')+'</td></tr>';}).join('')+'</table></div>'
  +'<div class="sv-slip"><div class="g"><div>'+L('月均收入','Avg monthly income')+'<b>'+money(A.avg)+'</b></div><div>'+L('工资入账','Salary credits')+'<b>'+A.sal+'/6</b></div><div>'+L('房租','Rent')+' <input id="rent" type="number" value="'+S.rent+'"></div><div>'+L('房租收入比','Rent-to-income')+'<b style="color:'+(A.ratio>0.4?'#B3261E':'#1E6B3A')+'">'+(A.ratio*100).toFixed(0)+'%</b></div></div>'
  +(A.big.length?A.big.map(function(x){return '<div class="sv-fl">⚠ '+L('大额无说明入账 ','Large unexplained deposit ')+x.d+' '+money(x.a)+L('：请申请人说明来源（不是拒绝理由）',': ask the applicant (not a reason to reject)')+'</div>';}).join(''):'')+(A.od?'<div class="sv-fl">⚠ '+L('透支 '+A.od+' 天','Overdrawn '+A.od+' day(s)')+'</div>':'')+(A.zero?'<div class="sv-fl">⚠ '+L(A.zero+' 个月没有收入，收入不稳定',A.zero+' month(s) with no income — irregular')+'</div>':'')+(A.ratio>0.4?'<div class="sv-fl">⚠ '+L('房租超过月收入 40%','Rent above 40% of income')+'</div>':'')+(!A.big.length&&!A.od&&!A.zero&&A.ratio<=0.4?'<div style="color:#1E6B3A">✓ '+L('收入稳定，房租在合理范围','Stable income; rent within range')+'</div>':'')
  +'<div><button class="sv-b" data-act="txt">'+L('核验摘要 TXT','Summary TXT')+'</button><button class="sv-b o" data-act="csv" style="color:#1C2126;border-color:#1C2126">CSV</button><button class="sv-b o" data-act="reset" style="color:#1C2126;border-color:#1C2126">'+L('恢复演示','Restore demo')+'</button></div></div>'
 :'<div class="sv-led">'+L('保险箱还锁着。选一份样本，点「读取流水（模拟）」。','The boxes are still locked. Pick a sample and press “Read statement (simulated)”.')+'</div>')+'</div></div></div>'; }
document.addEventListener('change',function(e){ if(e.target.id==='sm'){ S.s=+e.target.value; S.read=0; S.mo=0; save(); paint(); } if(e.target.id==='rent'){ var v=+e.target.value; if(!e.target.value.trim()||!Number.isFinite(v)||!(v>=0&&v<=100000)){ PX.toast(L('房租 0–100000','Rent 0–100,000')); e.target.value=S.rent; return; } S.rent=v; save(); paint(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-m]'); if(!b) return; var d=b.dataset;
 if(d.m!=null) S.mo=+d.m;
 else if(d.act==='l') S.mo=(S.mo+5)%6; else if(d.act==='r') S.mo=(S.mo+1)%6;
 else if(d.act==='read'){ S.read=1; PX.toast(L('已识别 '+tx().length+' 条交易（模拟）','Extracted '+tx().length+' transactions (simulated)')); }
 else if(d.act==='txt'){ var A=an(); HD.download('vaultread-summary.txt',[L('VaultRead 收入核验摘要（演示）','VaultRead income summary (demo)'),SAM[S.s][0],'',L('月均收入 ','Avg monthly income ')+money(A.avg),L('工资入账 ','Salary credits ')+A.sal+'/6',L('房租收入比 ','Rent-to-income ')+(A.ratio*100).toFixed(0)+'%',L('透支天数 ','Overdraft days ')+A.od,L('无收入月份 ','Months without income ')+A.zero,L('大额无说明入账 ','Unexplained large deposits ')+A.big.length,'',L('说明：仅供人工复核参考，不能作为唯一决定依据；样本数据虚构。','Note: for human review only, never the sole basis for a decision; fictional sample.')].join('\n')+'\n','text/plain'); return; }
 else if(d.act==='csv'){ PX.csv('vaultread-transactions.csv',[['date','description','amount_cny']].concat(tx().map(function(x){return [x.d,x.t,x.a];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('样本与房租会恢复。','Sample and rent will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(paint); paint();
})();
