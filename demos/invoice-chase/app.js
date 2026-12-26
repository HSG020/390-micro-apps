/* ChaseMeter — freelance invoice chasing drawn as a row of thermometers. The longer an invoice is overdue, the higher the mercury climbs through polite → firm → final notice. Pick one to get a matching reminder you can copy (never sent), log that you sent it, record part or full payment, add an optional late fee, and export CSV. A demo calendar moves days forward. Fictional clients and amounts. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var STAGES=[{k:'soon',max:0,c:'#4C9A6A',n:LL('未到期','Not due')},{k:'polite',max:7,c:'#E0A100',n:LL('礼貌提醒','Polite')},{k:'firm',max:21,c:'#E06A1E',n:LL('正式催款','Firm')},{k:'final',max:35,c:'#C0392B',n:LL('最后通知','Final notice')},{k:'beyond',max:1e9,c:'#7B1E1E',n:LL('考虑走程序','Escalate')}];
function seed(){ return {today:0,sel:'i2',fee:0,inv:[
 {id:'i1',no:'INV-031',cl:LL('青柚设计工作室','Pomelo Design Studio'),amt:4800,paid:0,due:-3,log:[]},
 {id:'i2',no:'INV-028',cl:LL('北岸咖啡','North Bank Coffee'),amt:2600,paid:0,due:-12,log:[{d:-5,m:'polite'}]},
 {id:'i3',no:'INV-024',cl:LL('拾光婚礼','Glow Weddings'),amt:9200,paid:3000,due:-26,log:[{d:-18,m:'polite'},{d:-9,m:'firm'}]},
 {id:'i4',no:'INV-035',cl:LL('小林家具','Kobayashi Furniture'),amt:1500,paid:0,due:6,log:[]},
 {id:'i5',no:'INV-019',cl:LL('野径户外','Wild Trail Outdoor'),amt:3300,paid:0,due:-41,log:[{d:-30,m:'polite'},{d:-20,m:'firm'},{d:-8,m:'final'}]}]}; }
var st=PX.store('chasemeter',seed,1),S=st.s; function save(){ st.save(); }
function over(i){ return S.today-i.due; }
function stage(i){ var o=over(i); if(owed(i).total<=0) return null; for(var k=0;k<STAGES.length;k++) if(o<=STAGES[k].max) return STAGES[k]; }
function owed(i){var base=Math.max(0,Math.round((i.amt-i.paid)*100)/100),months=Math.floor(Math.max(0,over(i))/30),f=S.fee?Math.round(((i.feeBalance||0)+base*.015*Math.max(0,months-(i.feeAsOf||0)))*100)/100:0;return {base:base,fee:f,total:Math.round((base+f)*100)/100};}
function payment(i,v){var w=owed(i),fee=Math.min(v,w.fee);i.feeBalance=Math.round((w.fee-fee)*100)/100;i.feeAsOf=Math.floor(Math.max(0,over(i))/30);i.paidFee=Math.round(((i.paidFee||0)+fee)*100)/100;i.paid=Math.min(i.amt,Math.round((i.paid+v-fee)*100)/100);i.log.push({d:S.today,m:'pay',v:v});}
function money(v){ return '¥'+v.toLocaleString('en-US',{maximumFractionDigits:2}); }
function day(d){ var x=new Date(2026,9,20+d); return (x.getMonth()+1)+'/'+x.getDate(); }
function msg(i){ var s=stage(i),o=over(i),c=T(i.cl),w=owed(i);
 if(!s) return L('这张已经结清，不需要催。','This invoice is paid — nothing to chase.');
 var t={soon:L(c+' 你好，'+i.no+' 将于 '+day(i.due)+' 到期，金额 '+money(w.base)+'。如有问题随时告诉我，谢谢！','Hi '+c+', a heads-up that '+i.no+' for '+money(w.base)+' is due on '+day(i.due)+'. Let me know if anything is unclear. Thanks!'),
  polite:L(c+' 你好，'+i.no+'（'+money(w.base)+'）已过期 '+o+' 天，可能是邮件被漏看了。方便的话请安排付款，或告诉我预计时间。谢谢！',
   'Hi '+c+', '+i.no+' ('+money(w.base)+') is now '+o+' days past due — it may have slipped through. Could you arrange payment or let me know when to expect it? Thanks!'),
  firm:L(c+' 你好，'+i.no+' 已逾期 '+o+' 天，未付金额 '+money(w.total)+'。请在 7 天内（'+day(S.today+7)+' 前）付款。如有争议，请写明具体问题。',
   'Hello '+c+', '+i.no+' is '+o+' days overdue with '+money(w.total)+' outstanding. Please pay within 7 days (by '+day(S.today+7)+'). If anything is disputed, please tell me exactly what.'),
  final:L(c+'：最后通知。'+i.no+' 已逾期 '+o+' 天，未付 '+money(w.total)+'。若 '+day(S.today+7)+' 前仍未收到款项或回复，我将暂停后续工作，并按合同条款处理。',
   c+': final notice. '+i.no+' is '+o+' days overdue with '+money(w.total)+' unpaid. If I have no payment or reply by '+day(S.today+7)+', I will pause further work and proceed under our contract terms.'),
  beyond:L('已逾期 '+o+' 天、多次催款未果。建议整理合同、交付记录和催款记录，咨询当地小额诉讼或调解渠道（本演示不提供法律意见）。',
   o+' days overdue after several reminders. Gather the contract, delivery proof and reminder log and look into local small-claims or mediation (this demo is not legal advice).')};
 return t[s.k]; }
function thermo(i){ var s=stage(i),o=Math.max(0,over(i)),h=s?Math.min(150,12+o*3.4):0,on=i.id===S.sel;
 return '<button class="ch-th'+(on?' on':'')+'" data-sel="'+i.id+'" aria-pressed="'+on+'" aria-label="'+esc(i.no)+' '+esc(T(i.cl))+', '+(s?T(s.n):L('已结清','Paid'))+'"><svg viewBox="0 0 70 220" aria-hidden="true"><rect x="25" y="10" width="20" height="170" rx="10" fill="#fff" stroke="#9AA3AA" stroke-width="2"/>'
 +[0,7,21,35].map(function(d){var y=174-Math.min(150,12+d*3.4);return '<line x1="47" y1="'+y+'" x2="56" y2="'+y+'" stroke="#9AA3AA"/>';}).join('')
 +'<rect x="30" y="'+(176-h)+'" width="10" height="'+h+'" rx="5" fill="'+(s?s.c:'#BFC6CC')+'"/><circle cx="35" cy="196" r="18" fill="'+(s?s.c:'#BFC6CC')+'" stroke="#9AA3AA" stroke-width="2"/>'+(s?'':'<path d="M27 196 L33 202 L44 189" stroke="#fff" stroke-width="4" fill="none"/>')+'</svg><b>'+esc(i.no)+'</b><small>'+esc(T(i.cl))+'</small><em style="color:'+(s?s.c:'#4C9A6A')+'">'+(s?(over(i)>0?over(i)+L(' 天',' d'):L('还有 ','in ')+(-over(i))+L(' 天',' d')):L('已结清','Paid'))+'</em></button>'; }
function paint(){ var i=S.inv.filter(function(x){return x.id===S.sel;})[0],tot=S.inv.reduce(function(a,x){return a+owed(x).total;},0);
 $('#app').innerHTML=PX.ribbon(L('演示：客户与金额虚构，提醒只供复制，不会发送','Demo: fictional clients and amounts; reminders are for copying, never sent'))
 +'<div class="ch-w"><header><h1>ChaseMeter</h1><span>'+L('自由职业催款温度计：礼貌 → 正式 → 最后通知','Freelance invoice thermometer: polite → firm → final')+'</span></header>'
 +'<div class="ch-bar"><span>'+L('今天 ','Today ')+'<b>'+day(S.today)+'</b></span><button class="ch-b o" data-act="d1">+1 '+L('天','day')+'</button><button class="ch-b o" data-act="d7">+7 '+L('天','days')+'</button><label><input type="checkbox" id="fee"'+(S.fee?' checked':'')+'> '+L('按合同加收逾期费 1.5%/月','Late fee 1.5%/month per contract')+'</label><span>'+L('未收合计 ','Outstanding ')+'<b>'+money(Math.round(tot*100)/100)+'</b></span></div>'
 +'<div class="ch-legend">'+STAGES.map(function(s){return '<span><i style="background:'+s.c+'"></i>'+T(s.n)+'</span>';}).join('')+'</div>'
 +'<div class="ch-rack">'+(S.inv.length?S.inv.map(thermo).join(''):'<p class="ch-empty">'+L('没有发票。下面加一张。','No invoices. Add one below.')+'</p>')+'</div>'
 +'<div class="ch-g"><section class="ch-card">'+(i?(function(){ var s=stage(i),w=owed(i); return '<h2>'+esc(i.no)+' · '+esc(T(i.cl))+'</h2><p class="ch-st" style="background:'+(s?s.c:'#4C9A6A')+'">'+(s?T(s.n):L('已结清','Paid'))+'</p><div class="ch-nums"><div><small>'+L('金额','Amount')+'</small><b>'+money(i.amt)+'</b></div><div><small>'+L('已收','Paid')+'</small><b>'+money(i.paid+(i.paidFee||0))+'</b></div><div><small>'+L('逾期费','Late fee')+'</small><b>'+money(w.fee)+'</b></div><div><small>'+L('应收','Due now')+'</small><b>'+money(w.total)+'</b></div></div>'
  +'<label class="ch-msg">'+L('建议的提醒（可编辑后复制）','Suggested reminder (edit, then copy)')+'<textarea id="mt" rows="5">'+esc(msg(i))+'</textarea></label><div class="ch-btns"><button class="ch-b" data-act="copy">'+L('复制文字','Copy text')+'</button>'+(s&&s.k!=='beyond'&&s.k!=='soon'?'<button class="ch-b o" data-act="log">'+L('记一笔：我已发出','Log: I sent it')+'</button>':'')+'</div>'
  +(owed(i).total>0?'<form id="pay" class="ch-btns"><input name="v" type="number" min="1" step="1" placeholder="'+L('收到金额','Amount received')+'" aria-label="'+L('收到金额','Amount received')+'"><button class="ch-b o">'+L('记录收款','Record payment')+'</button><button type="button" class="ch-b o" data-act="full">'+L('全部结清','Paid in full')+'</button></form>':'')
  +'<h3>'+L('催款记录','Chase log')+'</h3>'+(i.log.length?'<ul class="ch-log">'+i.log.map(function(g){return '<li>'+day(g.d)+' · '+(g.m==='pay'?L('收款 ','Payment ')+money(g.v):T(STAGES.filter(function(s){return s.k===g.m;})[0].n))+'</li>';}).join('')+'</ul>':'<p class="ch-mute">'+L('还没有催过','No reminders logged yet')+'</p>')
  +'<button class="ch-b o" data-del="'+i.id+'">'+L('删除这张发票','Delete invoice')+'</button>'; })():'<p class="ch-empty">'+L('点上面的温度计看一张发票','Tap a thermometer to open an invoice')+'</p>')+'</section>'
 +'<aside class="ch-card"><h2>'+L('新发票','New invoice')+'</h2><form id="ni" class="ch-form"><label>'+L('编号','Number')+'<input name="no" maxlength="16" placeholder="INV-036"></label><label>'+L('客户','Client')+'<input name="cl" maxlength="30"></label><label>'+L('金额 ¥','Amount ¥')+'<input name="amt" type="number" min="1" step="1"></label><label>'+L('距到期天数（负数=已过期）','Days until due (negative = overdue)')+'<input name="due" type="number" step="1" value="14"></label><button class="ch-b">'+L('挂上去','Hang it up')+'</button></form>'
 +'<div class="ch-btns"><button class="ch-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ch-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
function cur(){ return S.inv.filter(function(x){return x.id===S.sel;})[0]; }
document.addEventListener('change',function(e){ if(e.target.id==='fee'){ S.fee=e.target.checked?1:0; save(); paint(); } });
document.addEventListener('submit',function(e){ var f=e.target;
 if(f.id==='pay'){ e.preventDefault(); var i=cur(),v=+f.v.value; if(!(v>0)){ PX.toast(L('输入收到的金额','Enter the amount received')); return; } if(v>owed(i).total){ PX.toast(L('超过未付金额 ','More than the unpaid ')+money(owed(i).total)); return; } payment(i,v); save(); paint(); PX.toast(owed(i).total<=0?L('已结清','Paid in full'):L('已记录部分收款','Part payment recorded')); }
 else if(f.id==='ni'){ e.preventDefault(); var no=f.no.value.trim(),cl=f.cl.value.trim(),amt=+f.amt.value,du=f.due.value===''?NaN:+f.due.value;
  if(!no||!cl||!(amt>0)||isNaN(du)){ PX.toast(L('编号、客户、金额、到期都要填','Fill number, client, amount and due')); return; } if(S.inv.some(function(x){return x.no===no;})){ PX.toast(L('编号重复了','That number already exists')); return; }
  var n={id:PX.uid('i'),no:no,cl:cl,amt:amt,paid:0,due:S.today+Math.round(du),log:[]}; S.inv.push(n); S.sel=n.id; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-sel],[data-act],[data-del]'); if(!b) return; var d=b.dataset,i=cur();
 if(d.sel) S.sel=d.sel;
 else if(d.act==='d1') S.today++; else if(d.act==='d7') S.today+=7;
 else if(d.act==='copy'){ var t=$('#mt').value; (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ PX.toast(L('已复制，自己粘贴发送','Copied — paste and send it yourself')); },function(){ $('#mt').select(); PX.toast(L('已选中文字，按 Ctrl+C 复制','Text selected — press Ctrl+C')); }); return; }
 else if(d.act==='log'){ i.log.push({d:S.today,m:stage(i).k}); PX.toast(L('已记下','Logged')); }
 else if(d.act==='full'){ var r=owed(i).total; payment(i,r); PX.toast(L('已结清','Paid in full')); }
 else if(d.del){ PX.confirm(L('删除发票？','Delete invoice?'),esc(i.no),L('删除','Delete'),function(){ S.inv=S.inv.filter(function(x){return x.id!==i.id;}); S.sel=S.inv[0]&&S.inv[0].id; save(); paint(); },true); return; }
 else if(d.act==='csv'){ PX.csv('chasemeter.csv',[[L('编号','Number'),L('客户','Client'),L('金额','Amount'),L('已收','Paid'),L('到期','Due'),L('逾期天数','Days overdue'),L('阶段','Stage'),L('逾期费','Late fee'),L('提醒次数','Reminders')]].concat(S.inv.map(function(x){var s=stage(x);return [x.no,T(x.cl),x.amt,x.paid+(x.paidFee||0),day(x.due),Math.max(0,over(x)),s?T(s.n):L('已结清','Paid'),owed(x).fee,x.log.filter(function(g){return g.m!=='pay';}).length];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('发票、日期和记录恢复为示例。','Invoices, date and logs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
