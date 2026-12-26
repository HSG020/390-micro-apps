/* OneChute — small-shop orders arrive down three chutes (WhatsApp, Instagram DMs, walk-in counter) and land in one numbered queue. Each drop gets an order ID; a drop from the same customer (phone or handle) with the same items as an open order is held in the duplicate tray instead, where you merge it or keep both. Confirming an order takes the stock (refused with a clear message if there isn't enough); then pack and ship it. "Next message" plays scripted incoming messages, including a repeat and an out-of-stock order; you can also key in a counter order. Stock panel, undo-free confirm dialogs, CSV of orders. All customers and messages are fictional; nothing is connected to WhatsApp or Instagram and no payment is taken. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var CH={wa:{zh:'WhatsApp',en:'WhatsApp'},ig:{zh:'Instagram 私信',en:'Instagram DM'},walk:{zh:'到店',en:'Walk-in'}};
var PR={tote:{n:{zh:'帆布袋',en:'Canvas tote'},p:68},mug:{n:{zh:'手绘杯',en:'Hand-painted mug'},p:88},card:{n:{zh:'明信片套装',en:'Postcard set'},p:35},cand:{n:{zh:'香薰蜡烛',en:'Scented candle'},p:120}};
var FEED=[
 {ch:'wa',who:'+852 6123 4567',nm:{zh:'陈太',en:'Mrs Chan'},it:{mug:2},msg:{zh:'你好，要两只手绘杯，周六来拿',en:'Hi, two mugs please, I’ll collect Saturday'}},
 {ch:'ig',who:'@lily.reads',nm:{zh:'Lily',en:'Lily'},it:{card:3,tote:1},msg:{zh:'明信片三套 + 帆布袋一个，可以寄吗？',en:'3 postcard sets + 1 tote, can you post them?'}},
 {ch:'wa',who:'+852 6123 4567',nm:{zh:'陈太',en:'Mrs Chan'},it:{mug:2},msg:{zh:'（又发了一次）两只杯子哦',en:'(sent again) two mugs ok'}},
 {ch:'ig',who:'@kenji_home',nm:{zh:'Kenji',en:'Kenji'},it:{cand:4},msg:{zh:'蜡烛要 4 个，送朋友',en:'4 candles please, they’re gifts'}},
 {ch:'wa',who:'+852 9888 1020',nm:{zh:'阿杰',en:'Jay'},it:{tote:2,card:1},msg:{zh:'两个袋子一套明信片',en:'Two totes and a postcard set'}}];
function seed(){ return {n:3,step:0,err:null,stock:{tote:6,mug:5,card:12,cand:3},dup:[],o:[
 {id:'OC-001',ch:'walk',who:'—',nm:{zh:'到店顾客',en:'Counter customer'},it:{card:2},s:'shipped'},
 {id:'OC-002',ch:'ig',who:'@mei.studio',nm:{zh:'Mei',en:'Mei'},it:{tote:1,mug:1},s:'confirmed'},
 {id:'OC-003',ch:'wa',who:'+852 5550 3141',nm:{zh:'黄先生',en:'Mr Wong'},it:{cand:1},s:'new'}]}; }
var st=PX.store('onechute',seed,1),S=st.s; function save(){ st.save(); }
function itemsTxt(it){ return Object.keys(it).map(function(k){ return tx(PR[k].n)+' ×'+it[k]; }).join(L('，',', ')); }
function total(it){ return Object.keys(it).reduce(function(a,k){ return a+PR[k].p*it[k]; },0); }
function same(a,b){ var ka=Object.keys(a).sort(),kb=Object.keys(b).sort(); return ka.join()===kb.join()&&ka.every(function(k){return a[k]===b[k];}); }
function SN(s){ return {new:L('待确认','New'),confirmed:L('已确认','Confirmed'),packed:L('已打包','Packed'),shipped:L('已发出','Shipped')}[s]; }
var NEXT={new:'confirmed',confirmed:'packed',packed:'shipped'};
function errText(){ if(!S.err) return ''; if(S.err.c==='stock') return L('库存不够：','Not enough stock: ')+tx(PR[S.err.k].n)+L(' 只剩 ',' has only ')+S.stock[S.err.k]+L('，这单要 ',', this order needs ')+S.err.n; return {qty:L('至少选一件商品，每项数量为 0–999 的整数','Pick at least one item; each quantity must be a whole number from 0 to 999'),name:L('请填写顾客称呼','Enter the customer’s name')}[S.err.c]||''; }
function drop(f){ var open=S.o.filter(function(o){ return o.s!=='shipped'&&o.who===f.who&&f.who!=='—'&&same(o.it,f.it); })[0];
 if(open){ S.dup.push({id:PX.uid(),f:f,of:open.id}); PX.toast(L('疑似重复，已放进待核对','Looks like a repeat; held for review')); return; }
 S.n++; var id='OC-'+String(S.n).padStart(3,'0'); S.o.push({id:id,ch:f.ch,who:f.who,nm:f.nm,it:f.it,s:'new',msg:f.msg}); PX.toast(L('新订单 ','New order ')+id); }
function paint(){ var by={}; Object.keys(CH).forEach(function(k){by[k]=0;}); S.o.forEach(function(o){by[o.ch]++;}); var nf=FEED[S.step];
 var chutes='<div class="oc-chutes">'+Object.keys(CH).map(function(k){ var last=nf&&nf.ch===k; return '<div class="oc-chute '+k+'"><b>'+tx(CH[k])+'</b><span>'+L(by[k]+' 单',by[k]+' orders')+'</span>'+(last?'<p class="oc-msg">“'+PX.esc(tx(nf.msg))+'”</p>':'')+'</div>'; }).join('')+'</div>';
 var q=S.o.slice().reverse().map(function(o){ return '<li class="oc-o '+o.s+'"><div class="oc-id"><b>'+o.id+'</b><span class="oc-tag '+o.ch+'">'+tx(CH[o.ch])+'</span></div><div class="oc-body"><b>'+PX.esc(tx(o.nm))+'</b> <small>'+PX.esc(o.who)+'</small><p>'+itemsTxt(o.it)+' · ¥'+total(o.it)+'</p></div><div class="oc-step"><span>'+SN(o.s)+'</span>'+(NEXT[o.s]?'<button class="oc-b" data-adv="'+o.id+'">'+({new:L('确认（扣库存）','Confirm (takes stock)'),confirmed:L('打包','Pack'),packed:L('发出','Ship')})[o.s]+'</button>':'')+(o.s==='new'?'<button class="oc-b o" data-cancel="'+o.id+'">'+L('取消','Cancel')+'</button>':'')+'</div></li>'; }).join('');
 var dup=S.dup.length?S.dup.map(function(d){ return '<li class="oc-dup"><p><b>'+PX.esc(tx(d.f.nm))+'</b> · '+tx(CH[d.f.ch])+'<br>'+itemsTxt(d.f.it)+'</p><p class="oc-mut">'+L('和 '+d.of+' 一模一样','Same as '+d.of)+'</p><div class="oc-btns"><button class="oc-b" data-merge="'+d.id+'">'+L('合并（丢弃重复）','Merge (drop repeat)')+'</button><button class="oc-b o" data-keep="'+d.id+'">'+L('确实是两单','It’s really two orders')+'</button></div></li>'; }).join(''):'<li class="oc-mut">'+L('没有待核对的重复单。','No repeats waiting for review.')+'</li>';
 $('#app').innerHTML=PX.ribbon(L('演示：顾客和消息虚构，未连接 WhatsApp / Instagram，不会收款','Demo: fictional customers and messages; not connected to WhatsApp or Instagram, no payment taken'))
 +'<div class="oc-w"><header><h1>OneChute</h1><span>'+L('三个滑道的订单落进同一条队列，重复的先拦下','Orders from three chutes land in one queue; repeats are held back')+'</span><button class="oc-b" data-act="next"'+(nf?'':' disabled')+'>'+(nf?L('下一条消息 ('+(FEED.length-S.step)+')','Next message ('+(FEED.length-S.step)+')'):L('示例消息已放完','No more sample messages'))+'</button></header>'+chutes
 +'<div class="oc-g"><section class="oc-q"><h2>'+L('统一队列','One queue')+'</h2>'+(S.err?'<p class="oc-err" role="alert">'+errText()+'</p>':'')+(S.o.length?'<ul>'+q+'</ul>':'<p class="oc-mut">'+L('队列是空的。点“下一条消息”或录一张到店单。','The queue is empty. Press “Next message” or key in a counter order.')+'</p>')+'</section>'
 +'<aside class="oc-side"><h2>'+L('待核对的重复单','Repeats on hold')+' <span class="oc-n">'+S.dup.length+'</span></h2><ul>'+dup+'</ul><h2>'+L('库存','Stock')+'</h2><table class="oc-st">'+Object.keys(PR).map(function(k){ return '<tr class="'+(S.stock[k]<=2?'lo':'')+'"><td>'+tx(PR[k].n)+'</td><td>¥'+PR[k].p+'</td><td><b>'+S.stock[k]+'</b></td></tr>'; }).join('')+'</table>'
 +'<h2>'+L('录一张到店单','Key in a counter order')+'</h2><input id="wN" maxlength="16" placeholder="'+L('顾客称呼','Customer name')+'"><div class="oc-wi">'+Object.keys(PR).map(function(k){ return '<label>'+tx(PR[k].n)+'<input data-wk="'+k+'" inputmode="numeric" value="0"></label>'; }).join('')+'</div><button class="oc-b" data-act="walk">'+L('放进队列','Add to queue')+'</button>'
 +'<div class="oc-btns"><button class="oc-b o" data-act="csv">'+L('导出订单 CSV','Export orders CSV')+'</button><button class="oc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-adv],[data-cancel],[data-merge],[data-keep]'); if(!b||b.disabled) return; var d=b.dataset; S.err=null;
 function O(id){ return S.o.filter(function(x){return x.id===id;})[0]; }
 if(d.adv){ var o=O(d.adv); if(o.s==='new'){ var bad=Object.keys(o.it).filter(function(k){return S.stock[k]<o.it[k];})[0]; if(bad){ S.err={c:'stock',k:bad,n:o.it[bad]}; save(); paint(); return; } Object.keys(o.it).forEach(function(k){ S.stock[k]-=o.it[k]; }); } o.s=NEXT[o.s]; if(o.s==='shipped') PX.toast(o.id+L(' 已发出',' shipped')); }
 else if(d.cancel){ var oc=O(d.cancel); PX.confirm(L('取消 '+oc.id+'？','Cancel '+oc.id+'?'),itemsTxt(oc.it),L('取消订单','Cancel order'),function(){ S.o=S.o.filter(function(x){return x!==oc;}); save(); paint(); },true); return; }
 else if(d.merge){var pending=S.dup.filter(function(x){return x.id===d.merge;})[0];S.dup=S.dup.filter(function(x){return x.id!==d.merge;});if(!O(pending.of)){drop(pending.f);PX.toast(L('原单已取消，消息已重新入队','Original cancelled; message returned to the queue'));}else PX.toast(L('已合并，重复消息丢弃','Merged; repeat dropped'));}
 else if(d.keep){ var dp=S.dup.filter(function(x){return x.id===d.keep;})[0]; S.dup=S.dup.filter(function(x){return x!==dp;}); S.n++; S.o.push({id:'OC-'+String(S.n).padStart(3,'0'),ch:dp.f.ch,who:dp.f.who,nm:dp.f.nm,it:dp.f.it,s:'new'}); }
 else if(d.act==='next'){ drop(FEED[S.step]); S.step++; }
 else if(d.act==='walk'){ var nm=$('#wN').value.trim(),it={},ok=true; document.querySelectorAll('[data-wk]').forEach(function(i){ var v=i.value.trim(); if(!/^\d+$/.test(v)||!Number.isSafeInteger(+v)||+v>999) ok=false; else if(+v>0) it[i.dataset.wk]=+v; }); if(!nm) S.err={c:'name'}; else if(!ok||!Object.keys(it).length) S.err={c:'qty'}; else drop({ch:'walk',who:'—',nm:nm,it:it}); }
 else if(d.act==='csv'){ PX.csv('onechute-orders.csv',[[L('订单号','Order'),L('渠道','Channel'),L('顾客','Customer'),L('联系方式','Contact'),L('商品','Items'),L('金额','Amount'),L('状态','Status')]].concat(S.o.map(function(o){ return [o.id,tx(CH[o.ch]),tx(o.nm),o.who,itemsTxt(o.it),total(o.it),SN(o.s)]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('队列、库存和示例消息全部回到开始。','Queue, stock and sample messages go back to the start.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
