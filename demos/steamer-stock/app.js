/* SteamStack — a breakfast shop's steamer tower. Each tier is one item; the suggested batch comes from the average
   of the last three same-weekday sales. Staff steam a tray, sell pieces, and at closing the leftovers turn into a
   loss rate against the 5–10% healthy band. Fictional shop and numbers; no POS is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,TRAY=12;
function seed(){ return {err:null,draft:null,closed:false,
 it:[{id:'i1',n:LL('鲜肉包','Pork bun'),h:[62,58,66],st:48,sold:39},{id:'i2',n:LL('菜包','Veg bun'),h:[30,26,28],st:36,sold:20},{id:'i3',n:LL('烧卖','Shumai'),h:[44,40,47],st:36,sold:33},{id:'i4',n:LL('豆沙包','Red-bean bun'),h:[14,18,12],st:24,sold:9}],
 log:[{k:'steam',i:'i1',q:12,t:LL('06:20','06:20')},{k:'sell',i:'i3',q:6,t:LL('07:05','07:05')},{k:'steam',i:'i2',q:12,t:LL('07:10','07:10')}]}; }
var st=PX.store('steamstack',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function it(id){ return S.it.filter(function(x){ return x.id===id; })[0]; }
function sug(x){ var a=(x.h.reduce(function(s,v){ return s+v; },0)/x.h.length); return Math.ceil(a/TRAY)*TRAY; }
function left(x){ return x.st-x.sold; }
function loss(){ var a=0,b=0; S.it.forEach(function(x){ a+=left(x); b+=x.st; }); return b?a/b*100:0; }
function now(){ var d=new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function tier(x,i){ var l=left(x),tr=Math.ceil(x.st/TRAY),sg=sug(x),gap=sg-x.st;
 return '<div class="zl-tier" style="--d:'+i+'"><div class="zl-lid"></div><div class="zl-body"><div class="zl-name"><b>'+esc(tx(x.n))+'</b><small>'+L(tr+' 笼 · 剩 '+l+' 个',tr+' trays · '+l+' left')+'</small></div><div class="zl-dots" aria-hidden="true">'+Array.from({length:Math.min(l,24)}).map(function(){ return '<i></i>'; }).join('')+'</div><div class="zl-act">'+(S.closed?'':'<button class="zl-b s" data-st="'+x.id+'">'+L('再蒸一笼','Steam a tray')+'</button><button class="zl-b" data-sell="'+x.id+'"'+(l?'':' disabled')+'>'+L('卖出 1','Sell 1')+'</button>')+'</div></div><div class="zl-sug '+(gap>0?'up':gap<0?'over':'')+'">'+L('建议 '+sg+' 个','Suggest '+sg)+(gap>0?L('，还差 '+gap,', '+gap+' short'):gap<0?L('，多蒸 '+(-gap),', '+(-gap)+' over'):'')+'</div></div>'; }
function paint(){ var dr=S.draft||{},ls=loss(),band=ls<=10?(ls<5?'lo':'ok'):'hi';
 $('#app').innerHTML=PX.ribbon(L('店铺与销量为虚构示例；没有连接收银','Shop and sales are fictional; no POS is connected'))+'<div class="zl-wrap"><header class="zl-h"><h1>SteamStack</h1><p>'+L('早餐店最怕两件事：七点半包子卖空，九点半一笼笼剩下。按最近三个同星期几的销量建议蒸多少，打烊时算出损耗率','A breakfast shop fears two things: buns gone by 7:30, and whole trays left at 9:30. Batches are suggested from the last three same-weekday sales, and closing works out the loss rate')+'</p></header>'
 +'<div class="zl-kpi"><div><b>'+S.it.reduce(function(a,x){ return a+x.st; },0)+'</b><span>'+L('今天已蒸','Steamed today')+'</span></div><div><b>'+S.it.reduce(function(a,x){ return a+x.sold; },0)+'</b><span>'+L('已卖','Sold')+'</span></div><div><b>'+S.it.reduce(function(a,x){ return a+left(x); },0)+'</b><span>'+L('还在笼里','Still in the steamer')+'</span></div><div class="'+band+'"><b>'+ls.toFixed(1)+'%</b><span>'+(S.closed?L('今日损耗率','Today\'s loss rate'):L('笼里剩余占比','Share still unsold'))+'</span></div></div>'
 +'<div class="zl-main"><section class="zl-stack"><div class="zl-steam" aria-hidden="true"><i></i><i></i><i></i></div>'+(S.it.length?S.it.map(tier).join(''):'<p class="zl-empty">'+L('笼屉是空的，先加一种点心。','The steamer is empty — add an item first.')+'</p>')+'<div class="zl-pot"></div></section>'
 +'<div class="zl-side"><section class="zl-card zl-band"><h2>'+L('损耗刻度','Loss gauge')+'</h2><div class="zl-meter"><span class="z1"></span><span class="z2"></span><span class="z3"></span><i style="left:'+Math.min(100,ls*2)+'%"></i></div><div class="zl-ml"><span style="left:0">0%</span><span style="left:10%">5%</span><span style="left:20%">10%</span><span style="right:0">50%</span></div><p class="zl-note">'+(!S.closed?L('营业中：打烊结算后剩下的才算损耗。','Open: only what is left at closing counts as loss.'):band==='hi'?L('超过 10%：明天同一天少蒸一笼试试。','Above 10%: try one tray fewer on this weekday next week.'):band==='ok'?L('5–10% 是健康区间。','5–10% is the healthy band.'):L('低于 5%：可能有人没买到。','Below 5%: some customers may have missed out.'))+'</p>'+(S.closed?'<p class="zl-closed">'+L('已打烊，今天的数已锁定。','Closed — today\'s numbers are locked.')+'</p>':'<button class="zl-b o" data-act="close">'+L('打烊结算','Close for the day')+'</button>')+'</section>'
 +'<section class="zl-card"><h2>'+L('加一种点心','Add an item')+'</h2><form id="af" class="zl-form" novalidate><label>'+L('名称','Name')+'<input id="a-n" maxlength="12" value="'+esc(dr.n||'')+'"></label><label>'+L('最近三个同星期几卖了多少（逗号分隔）','Sold on the last three same weekdays (comma-separated)')+'<input id="a-h" maxlength="20" value="'+esc(dr.h||'')+'" placeholder="20, 24, 18"></label><button class="zl-b s">'+L('放上一层笼屉','Add a tier')+'</button></form>'+(S.err?'<p class="zl-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div></div>'
 +'<section class="zl-card"><h2>'+L('今天的记录','Today\'s log')+'</h2>'+(S.log.length?'<ul class="zl-list">'+S.log.slice(-10).reverse().map(function(l){ var x=it(l.i); return '<li><small>'+esc(tx(l.t))+'</small><b>'+(x?esc(tx(x.n)):'—')+'</b><span>'+(l.k==='steam'?L('蒸了 '+l.q+' 个','steamed '+l.q):l.k==='sell'?L('卖出 '+l.q,'sold '+l.q):L('打烊剩 '+l.q,'left at close: '+l.q))+'</span></li>'; }).join('')+'</ul>':'<p class="zl-empty">'+L('今天还没开蒸。','Nothing steamed yet today.')+'</p>')+'</section>'
 +'<div class="zl-foot"><button class="zl-b o" data-act="csv">'+L('导出今日 CSV','Export today CSV')+'</button><button class="zl-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='af') return; e.preventDefault(); var n=$('#a-n').value.trim(),h=$('#a-h').value.trim(); S.draft={n:n,h:h};
 var nums=h.split(/[,，\s]+/).filter(Boolean).map(Number);
 if(S.closed) S.err=LL('已打烊，今天不能再改','Closed — today is locked');
 else if(n.length<1) S.err=LL('写一下点心名','Name the item');
 else if(S.it.some(function(x){ return tx(x.n)===n; })) S.err=LL('已经有这一层了','That item already has a tier');
 else if(S.it.length>=6) S.err=LL('笼屉最多叠 6 层','The steamer stacks up to 6 tiers');
 else if(nums.length!==3||nums.some(function(v){ return !(v>=0&&v<=500&&v===Math.floor(v)); })) S.err=LL('填三个 0–500 的整数','Enter three whole numbers from 0 to 500');
 else { S.it.push({id:PX.uid('i'),n:n,h:nums,st:0,sold:0}); S.err=null; S.draft=null; PX.toast(L('加好了，建议 '+sug(S.it[S.it.length-1])+' 个','Added — suggest '+sug(S.it[S.it.length-1]))); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-st],[data-sell],[data-act]'); if(!b) return; var d=b.dataset; if(S.closed&&(d.st||d.sell||d.act==='close')) return;
 if(d.st){ var x=it(d.st); x.st+=TRAY; S.log.push({k:'steam',i:x.id,q:TRAY,t:now()}); save(); paint(); return; }
 if(d.sell){ var y=it(d.sell); if(left(y)<1) return; y.sold++; var last=S.log[S.log.length-1]; if(last&&last.k==='sell'&&last.i===y.id) last.q++; else S.log.push({k:'sell',i:y.id,q:1,t:now()}); save(); paint(); return; }
 if(d.act==='close'){ PX.confirm(L('现在打烊？','Close now?'),L('剩下的会记为损耗，今天不能再改。','Leftovers count as loss and today is locked.'),L('打烊','Close'),function(){ S.closed=true; S.it.forEach(function(x){ if(left(x)) S.log.push({k:'left',i:x.id,q:left(x),t:now()}); }); save(); paint(); }); return; }
 if(d.act==='csv'){ var rows=[[L('点心','Item'),L('建议','Suggested'),L('已蒸','Steamed'),L('已卖','Sold'),L('剩余','Left'),L('剩余率','Leftover rate')]]; S.it.forEach(function(x){ rows.push([tx(x.n),sug(x),x.st,x.sold,left(x),x.st?(left(x)/x.st*100).toFixed(1)+'%':'']); }); PX.csv('steamstack-today.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('点心和记录回到示例。','Items and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.draft=null; paint(); }); paint();
})();
