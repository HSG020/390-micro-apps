/* DunLadder — quotes, invoices and polite-to-firm chasing drawn as a ladder. Accepted quotes convert into invoices due in 14 days. Each unpaid invoice hangs as a tag on the rung that matches how late it is: not yet due, a friendly nudge (1–7 days), a firm reminder (8–21), a final notice (22–44) and a small-claims letter template (45+). Pick an invoice to record part-payments (more than 0, no more than the balance) and to copy the reminder text written for its rung — nothing is sent. Paid invoices drop to the ground. Skip days, export CSV. Fictional clients. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function seed(){ return {day:60,sel:'v2',err:null,
 qs:[{id:'q1',c:{zh:'青柠设计工作室',en:'Lime Design Studio'},w:{zh:'官网改版',en:'Website refresh'},amt:18000},{id:'q2',c:{zh:'满月烘焙',en:'Full Moon Bakery'},w:{zh:'菜单与包装插画',en:'Menu and packaging art'},amt:6500}],
 inv:[{id:'v1',no:'INV-031',c:{zh:'北岸瑜伽',en:'North Shore Yoga'},amt:8800,due:66,pays:[]},{id:'v2',no:'INV-027',c:{zh:'远山茶舍',en:'Far Hill Teahouse'},amt:12000,due:55,pays:[{d:50,a:4000}]},
  {id:'v3',no:'INV-022',c:{zh:'启明物业',en:'Qiming Property'},amt:23000,due:45,pays:[]},{id:'v4',no:'INV-015',c:{zh:'海风民宿',en:'Seabreeze Inn'},amt:5400,due:30,pays:[]},
  {id:'v5',no:'INV-009',c:{zh:'小象绘本馆',en:'Little Elephant Books'},amt:3200,due:10,pays:[{d:20,a:1000}]},{id:'v6',no:'INV-018',c:{zh:'红砖咖啡',en:'Red Brick Coffee'},amt:7600,due:40,pays:[{d:41,a:7600}]}]}; }
var st=PX.store('dunladder',seed,1),S=st.s; function save(){ st.save(); }
function m(v){ return '¥'+(Math.round(v*100)/100).toLocaleString('en-US',{maximumFractionDigits:2}); }
function bal(v){ return Math.round((v.amt-v.pays.reduce(function(t,p){return t+p.a;},0))*100)/100; }
function late(v){ return S.day-v.due; }
function rung(v){ if(bal(v)<=0) return 5; var d=late(v); return d<=0?0:d<=7?1:d<=21?2:d<=44?3:4; }
function RN(){ return [L('未到期','Not due'),L('友好提醒 1–7 天','Friendly nudge 1–7 d'),L('正式催款 8–21 天','Firm reminder 8–21 d'),L('最后通知 22–44 天','Final notice 22–44 d'),L('小额诉讼函模板 45 天+','Small-claims letter 45+ d'),L('已结清','Paid')]; }
function letter(v){ var r=rung(v),c=tx(v.c),b=m(bal(v)),d=late(v);
 return [L(c+'，您好：发票 '+v.no+' 将在 '+(-d)+' 天后到期，金额 '+b+'，提前说一声，谢谢！','Hi '+c+', just a heads-up that invoice '+v.no+' for '+b+' is due in '+(-d)+' day(s). Thanks!'),
  L(c+'，您好：发票 '+v.no+'（'+b+'）已过期 '+d+' 天，可能是忙忘了，方便时安排一下就好，谢谢！','Hi '+c+', invoice '+v.no+' ('+b+') is '+d+' day(s) past due — probably slipped through. Whenever you can arrange it, thanks!'),
  L(c+'：发票 '+v.no+' 尚有 '+b+' 未付，已逾期 '+d+' 天。请在 7 天内付款，或告知预计付款日期。','Dear '+c+': invoice '+v.no+' has '+b+' outstanding, now '+d+' days overdue. Please pay within 7 days or tell me when payment will be made.'),
  L(c+'：这是关于发票 '+v.no+'（'+b+'，逾期 '+d+' 天）的最后通知。若 14 天内仍未付款，我将按合同条款寻求其他解决途径。','Dear '+c+': this is a final notice for invoice '+v.no+' ('+b+', '+d+' days overdue). If it remains unpaid in 14 days I will pursue the remedies set out in our agreement.'),
  L('【小额诉讼前函模板，仅供参考，非法律意见】致 '+c+'：发票 '+v.no+' 欠款 '+b+'，逾期 '+d+' 天，经多次提醒未付……','[Pre-claim letter template — for reference only, not legal advice] To '+c+': invoice '+v.no+', '+b+' outstanding, '+d+' days overdue despite reminders…'),
  L('发票 '+v.no+' 已结清，无需催款。','Invoice '+v.no+' is paid — nothing to chase.')][r]; }
function errText(){ return {pay:L('收款金额要大于 0，且不能超过未付余额','Payment must be above 0 and no more than the balance')}[S.err]||''; }
function paint(){ var RNa=RN(),v=S.inv.filter(function(x){return x.id===S.sel;})[0],out=S.inv.reduce(function(t,x){return t+Math.max(0,bal(x));},0),od=S.inv.filter(function(x){return rung(x)>=1&&rung(x)<5;}).reduce(function(t,x){return t+bal(x);},0);
 var lad=[4,3,2,1,0].map(function(r){ var tags=S.inv.filter(function(x){return rung(x)===r;}); return '<div class="dl-rung r'+r+'"><span class="dl-rl">'+RNa[r]+'</span><div class="dl-tags">'+(tags.length?tags.map(function(x){ return '<button class="dl-tag'+(x.id===S.sel?' sel':'')+'" data-inv="'+x.id+'"><b>'+x.no+'</b><span>'+PX.esc(tx(x.c))+'</span><span>'+m(bal(x))+'</span></button>'; }).join(''):'<i>—</i>')+'</div></div>'; }).join('');
 var paid=S.inv.filter(function(x){return rung(x)===5;});
 $('#app').innerHTML=PX.ribbon(L('演示：客户虚构，催款文案只复制不发送','Demo: fictional clients; reminders are copied, never sent'))
 +'<div class="dl-w"><header><h1>DunLadder</h1><span>'+L('报价转发票，逾期发票一级级爬上催款梯','Quotes become invoices; late invoices climb the chasing ladder')+'</span><div class="dl-day">'+L('第 '+S.day+' 天','Day '+S.day)+' <button class="dl-b o" data-act="d7">+7 '+L('天','days')+'</button></div></header>'
 +'<div class="dl-tot"><div><span>'+L('未收总额','Outstanding')+'</span><b>'+m(out)+'</b></div><div class="bad"><span>'+L('已逾期','Overdue')+'</span><b>'+m(od)+'</b></div><div><span>'+L('待确认报价','Open quotes')+'</span><b>'+S.qs.length+'</b></div></div>'
 +'<div class="dl-g"><section class="dl-q"><h2>'+L('报价单','Quotes')+'</h2>'+(S.qs.length?S.qs.map(function(q){ return '<div class="dl-qc"><b>'+PX.esc(tx(q.c))+'</b><span>'+PX.esc(tx(q.w))+'</span><strong>'+m(q.amt)+'</strong><button class="dl-b" data-conv="'+q.id+'">'+L('客户已接受 → 开发票','Accepted → invoice')+'</button></div>'; }).join(''):'<p class="dl-empty">'+L('报价都已转成发票。','All quotes have become invoices.')+'</p>')+'</section>'
 +'<section class="dl-lad"><div class="dl-rails">'+lad+'</div><div class="dl-ground"><span>'+L('已结清','Paid')+'</span>'+(paid.length?paid.map(function(x){ return '<button class="dl-tag paid'+(x.id===S.sel?' sel':'')+'" data-inv="'+x.id+'"><b>'+x.no+'</b><span>'+PX.esc(tx(x.c))+'</span></button>'; }).join(''):'<i>—</i>')+'</div></section>'
 +'<section class="dl-card">'+(v?'<h2>'+v.no+' · '+PX.esc(tx(v.c))+'</h2><dl><dt>'+L('金额','Amount')+'</dt><dd>'+m(v.amt)+'</dd><dt>'+L('已收','Received')+'</dt><dd>'+m(v.amt-bal(v))+'</dd><dt>'+L('余额','Balance')+'</dt><dd>'+m(bal(v))+'</dd><dt>'+L('到期','Due')+'</dt><dd>'+L('第 '+v.due+' 天','Day '+v.due)+(late(v)>0&&bal(v)>0?L('（逾期 '+late(v)+' 天）',' ('+late(v)+' d late)'):'')+'</dd></dl>'
  +'<p class="dl-rn r'+rung(v)+'">'+RNa[rung(v)]+'</p><blockquote class="dl-let">'+PX.esc(letter(v))+'</blockquote>'
  +(bal(v)>0?'<div class="dl-pay"><input id="dlA" inputmode="decimal" value="'+bal(v)+'" aria-label="'+L('收款金额','Payment amount')+'"><button class="dl-b" data-act="pay">'+L('记一笔收款','Record payment')+'</button></div>':'')+(S.err?'<p class="dl-err" role="alert">'+errText()+'</p>':'')
  +'<button class="dl-b o" data-act="copy">'+L('复制这段催款文案','Copy this reminder')+'</button>'+(v.pays.length?'<ul class="dl-pl">'+v.pays.map(function(p){ return '<li>'+L('第 '+p.d+' 天收到 ','Day '+p.d+': received ')+m(p.a)+'</li>'; }).join('')+'</ul>':''):'<p class="dl-empty">'+L('点梯子上的一张发票查看。','Tap an invoice on the ladder.')+'</p>')
 +'<div class="dl-btns"><button class="dl-b o" data-act="csv">'+L('导出发票 CSV','Export invoices CSV')+'</button><button class="dl-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-inv],[data-conv],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,v=S.inv.filter(function(x){return x.id===S.sel;})[0];
 if(d.inv){ S.sel=d.inv; S.err=null; }
 else if(d.conv){ var q=S.qs.filter(function(x){return x.id===d.conv;})[0],n=Math.max.apply(null,S.inv.map(function(x){return +x.no.slice(4);}))+1,id=PX.uid('v'); S.inv.push({id:id,no:'INV-'+('00'+n).slice(-3),c:q.c,amt:q.amt,due:S.day+14,pays:[]}); S.qs=S.qs.filter(function(x){return x!==q;}); S.sel=id; PX.toast(L('已开发票，14 天后到期','Invoice raised, due in 14 days')); }
 else if(d.act==='d7') S.day+=7;
 else if(d.act==='pay'){ var raw=$('#dlA').value.trim(),a=Number(raw);if(!/^\d+(?:\.\d{1,2})?$/.test(raw)||!Number.isFinite(a)||a<=0||a>bal(v)) S.err='pay'; else { v.pays.push({d:S.day,a:a}); S.err=null; if(bal(v)<=0) PX.confetti(); } }
 else if(d.act==='copy'){ var t=letter(v); PX.copy(t,function(){PX.toast(L('已复制，未发送任何消息','Copied — nothing was sent'));}); return; }
 else if(d.act==='csv'){ var R=RN(); PX.csv('dunladder-invoices.csv',[[L('发票号','Invoice'),L('客户','Client'),L('金额','Amount'),L('余额','Balance'),L('到期日','Due day'),L('逾期天数','Days late'),L('催款阶段','Stage')]].concat(S.inv.map(function(x){ return [x.no,tx(x.c),x.amt,bal(x),x.due,Math.max(0,late(x)),R[rung(x)]]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('报价、发票、收款和日期回到示例。','Quotes, invoices, payments and day return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
