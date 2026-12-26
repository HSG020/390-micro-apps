/* ShoeBox — a catch-up bookkeeping quote drawn as a shoebox of receipts split into one compartment per year. For each year, set roughly how many receipts, how many bank/card accounts, how many months of statements are missing and whether there was payroll; the receipt pile grows and the hours estimate updates. Choose your hourly rate; years switched off drop out; four or more years get a multi-year discount. The quote shows a low–high range and the working, and exports as CSV. Fictional client; estimates only. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var YRS=[2021,2022,2023,2024,2025];
function seed(){ return {rate:180,client:null,y:{2021:{on:0,r:150,a:1,m:3,p:0},2022:{on:1,r:320,a:2,m:2,p:0},2023:{on:1,r:540,a:2,m:0,p:1},2024:{on:1,r:610,a:3,m:5,p:1},2025:{on:1,r:280,a:3,m:1,p:1}},sel:2024,err:null}; }
// Shared legacy slots can hold a different demo. Copy only a complete own
// archive; prefer the new key, then legacy main, then newest matching backup.
// The legacy main slot and all recovery files are left byte-for-byte unchanged.
function isLegacyCleanupQuote(o){
 function obj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
 function integer(v,min,max){return Number.isSafeInteger(v)&&v>=min&&v<=max;}
 function flag(v){return v===0||v===1;}
 return obj(o)&&Number.isFinite(o.rate)&&o.rate>=50&&o.rate<=2000&&(o.client===null||typeof o.client==='string')&&YRS.indexOf(o.sel)>=0
  &&(o.err===null||['r','a','m','rate','none'].indexOf(o.err)>=0)&&obj(o.y)&&YRS.every(function(year){var y=o.y[year];return obj(y)&&flag(y.on)&&integer(y.r,0,5000)&&integer(y.a,0,20)&&integer(y.m,0,12)&&flag(y.p);});
}
try{if(localStorage.getItem('px_shoebox-cleanup-quote_v1')===null){
 var legacyKey='px_shoebox_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyCleanupQuote(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_shoebox-cleanup-quote_v1',raw);
}}catch(ignore){}
var st=PX.store('shoebox-cleanup-quote',seed,1),S=st.s; function save(){ st.save(); }
function hours(y){ return 2+y.r*.02+y.a*1.5+y.m*.5+(y.p?4:0); }
function client(){ return S.client!=null?S.client:L('林记花店（示例）','Lin’s Florist (sample)'); }
function calc(){ var on=YRS.filter(function(k){return S.y[k].on;}),h=on.reduce(function(t,k){return t+hours(S.y[k]);},0),disc=on.length>=4?.1:0,mid=h*S.rate*(1-disc); return {on:on,h:h,disc:disc,mid:mid,lo:mid*.85,hi:mid*1.15}; }
function errText(){ return {r:L('收据数量要在 0 到 5000 之间','Receipts must be 0 to 5000'),a:L('账户数要在 0 到 20 之间','Accounts must be 0 to 20'),m:L('缺失月份要在 0 到 12 之间','Missing months must be 0 to 12'),rate:L('时薪要在 50 到 2000 之间','Hourly rate must be 50 to 2000'),none:L('至少要选一个年份','Pick at least one year')}[S.err]||''; }
function money(v){ return '¥'+Math.round(v).toLocaleString('en-US'); }
function paint(){ var Q=calc(),y=S.y[S.sel];
 var box=YRS.map(function(k){ var o=S.y[k],n=Math.min(14,Math.ceil(o.r/50)),pile=''; for(var i=0;i<n;i++) pile+='<i style="--i:'+i+';--r:'+((i*37)%7-3)+'deg"></i>'; return '<button class="sx-cell'+(o.on?'':' off')+(S.sel===k?' sel':'')+'" data-sel="'+k+'"><span class="sx-tab">'+k+'</span><span class="sx-pile">'+pile+'</span><span class="sx-h">'+(o.on?hours(o).toFixed(1)+L(' 小时',' h'):L('不含','excluded'))+'</span></button>'; }).join('');
 $('#app').innerHTML=PX.ribbon(L('演示：客户虚构，报价仅为估算','Demo: fictional client; the quote is an estimate only'))
 +'<div class="sx-w"><header><h1>ShoeBox</h1><span>'+L('多年乱账清理报价：一只鞋盒，按年份分格','Catch-up bookkeeping quotes: one shoebox, a compartment per year')+'</span></header><div class="sx-g">'
 +'<section class="sx-boxwrap"><label class="sx-client">'+L('客户','Client')+'<input id="sxC" value="'+PX.esc(client())+'"></label><div class="sx-lid" aria-hidden="true">'+PX.esc(client())+'</div><div class="sx-box">'+box+'</div><p class="sx-hint">'+L('点一格调整这一年的情况。','Tap a compartment to adjust that year.')+'</p></section>'
 +'<section class="sx-edit"><h2>'+S.sel+L(' 年',' ')+'<label class="sx-on"><input type="checkbox" id="sxOn"'+(y.on?' checked':'')+'> '+L('计入报价','Include in quote')+'</label></h2>'
 +'<label>'+L('收据大约多少张','About how many receipts')+' <b>'+y.r+'</b><input type="range" min="0" max="1500" step="10" value="'+y.r+'" data-k="r"></label>'
 +'<label>'+L('银行卡 / 账户数','Bank & card accounts')+'<input type="number" min="0" max="20" value="'+y.a+'" data-k="a"></label>'
 +'<label>'+L('缺几个月的对账单','Months of statements missing')+'<input type="number" min="0" max="12" value="'+y.m+'" data-k="m"></label>'
 +'<label class="sx-chk"><input type="checkbox" data-k="p"'+(y.p?' checked':'')+'> '+L('这一年有发工资','Ran payroll this year')+'</label>'
 +'<p class="sx-work">'+L('这一年：基础 2 + 收据 ','This year: base 2 + receipts ')+(y.r*.02).toFixed(1)+L(' + 账户 ',' + accounts ')+(y.a*1.5).toFixed(1)+L(' + 补单 ',' + missing ')+(y.m*.5).toFixed(1)+(y.p?L(' + 工资 4',' + payroll 4'):'')+' = <b>'+hours(y).toFixed(1)+L(' 小时',' h')+'</b></p>'+(S.err?'<p class="sx-err" role="alert">'+errText()+'</p>':'')+'</section>'
 +'<section class="sx-quote"><h2>'+L('报价单','Quote')+'</h2><label>'+L('时薪 ¥','Hourly rate ¥')+'<input id="sxR" type="number" min="50" max="2000" value="'+S.rate+'"></label>'
 +(Q.on.length?'<table><tbody>'+Q.on.map(function(k){return '<tr><td>'+k+'</td><td>'+hours(S.y[k]).toFixed(1)+L(' 小时',' h')+'</td><td>'+money(hours(S.y[k])*S.rate)+'</td></tr>';}).join('')+(Q.disc?'<tr class="disc"><td colspan="2">'+L('多年打包 9 折','Multi-year discount 10%')+'</td><td>−'+money(Q.h*S.rate*Q.disc)+'</td></tr>':'')+'</tbody></table><p class="sx-range">'+money(Q.lo)+' – '+money(Q.hi)+'</p><p class="sx-mid">'+L('中间值 ','Midpoint ')+money(Q.mid)+L('，共 ',' · ')+Q.h.toFixed(1)+L(' 小时',' h total')+'</p>':'<p class="sx-empty">'+L('还没选年份。点一格，勾上「计入报价」。','No years selected. Tap a compartment and tick “Include”.')+'</p>')
 +'<p class="sx-fine">'+L('区间按 ±15% 估，实际以看到单据后为准。','Range is ±15%; final price depends on the actual paperwork.')+'</p><div class="sx-btns"><button class="sx-b" data-act="csv"'+(Q.on.length?'':' disabled')+'>'+L('导出报价 CSV','Export quote CSV')+'</button><button class="sx-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('input',function(e){ var t=e.target; if(t.dataset.k==='r'){ var b=t.parentNode.querySelector('b'); if(b) b.textContent=t.value; } });
document.addEventListener('change',function(e){ var t=e.target,k=t.dataset.k,y=S.y[S.sel];
 if(t.id==='sxC'){ S.client=t.value.trim()||null; }
 else if(t.id==='sxOn'){ if(!t.checked&&calc().on.length===1&&y.on){ S.err='none'; } else { y.on=t.checked?1:0; S.err=null; } }
 else if(t.id==='sxR'){ var v=parseFloat(t.value); if(isNaN(v)||v<50||v>2000) S.err='rate'; else { S.rate=v; S.err=null; } }
 else if(k==='p'){ y.p=t.checked?1:0; }
 else if(k==='r'){ y.r=+t.value; S.err=null; save(); paint(); var r=document.querySelector('[data-k=r]'); r&&r.focus(); return; }
 else if(k==='a'||k==='m'){ var n=Number(t.value),max=k==='a'?20:12; if(t.value.trim()===''||!Number.isInteger(n)||n<0||n>max) S.err=k; else { y[k]=n; S.err=null; } }
 else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-sel],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.sel){ S.sel=+d.sel; S.err=null; }
 else if(d.act==='csv'){ var Q=calc(); PX.csv('shoebox-quote.csv',[[L('客户','Client'),client()],[],[L('年份','Year'),L('收据','Receipts'),L('账户','Accounts'),L('缺失月份','Missing months'),L('工资','Payroll'),L('小时','Hours'),L('金额','Amount')]].concat(Q.on.map(function(k){ var y=S.y[k]; return [k,y.r,y.a,y.m,y.p?L('是','yes'):'',hours(y).toFixed(1),Math.round(hours(y)*S.rate)]; })).concat([[],[L('时薪','Rate'),S.rate],[L('折扣','Discount'),Q.disc?'10%':'0'],[L('中间值','Midpoint'),Math.round(Q.mid)],[L('区间','Range'),Math.round(Q.lo)+'–'+Math.round(Q.hi)]])); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('鞋盒和报价回到示例。','The shoebox and quote return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
