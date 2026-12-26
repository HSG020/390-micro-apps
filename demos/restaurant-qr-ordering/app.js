/* EmberSkewer — QR table ordering for a charcoal skewer bar, with the kitchen drawn as a grill grate. Pick a table (as if scanned), add skewers, send the order; each skewer lies on the grate with a doneness bar that advances with the clock; done skewers move to the pass, then served. Kitchen can mark items sold out (ordering is blocked), tables check out (simulated payment). CSV. Fictional menu. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function MENU(){ return {lamb:[L('羊肉串','Lamb skewer'),6,8],beef:[L('牛肉串','Beef skewer'),7,8],wing:[L('鸡翅','Chicken wing'),9,10],shii:[L('香菇','Shiitake'),4,5],corn:[L('玉米','Sweet corn'),5,6],tofu:[L('豆腐皮','Tofu skin'),3,4],leek:[L('韭菜','Chives'),3,3],squid:[L('鱿鱼','Squid'),12,7]}; }
function seed(){ return {table:3,cart:{},out:{squid:1},clock:0,orders:[{id:'o1',t:5,items:{lamb:4,wing:2},at:-6},{id:'o2',t:2,items:{beef:3,corn:1},at:-2}],sk:[],paid:[],seq:3}; }
var st=PX.store('emberskewer',seed,1),S=st.s; function save(){ st.save(); }
function build(){ if(S.sk.length||!S.orders.length) return; S.orders.forEach(spread); }
function spread(o){ var M=MENU(); Object.keys(o.items).forEach(function(k){ for(var i=0;i<o.items[k];i++) S.sk.push({id:PX.uid('k'),o:o.id,t:o.t,k:k,start:o.at,st:'grill'}); }); }
function prog(s){ var need=MENU()[s.k][2]; return Math.max(0,Math.min(1,(S.clock-s.start)/need)); }
function tick(n){ S.clock+=n; S.sk.forEach(function(s){ if(s.st==='grill'&&prog(s)>=1) s.st='pass'; }); }
function money(v){ return '¥'+v; }
function bill(t){ var M=MENU(); return S.orders.filter(function(o){return o.t===t&&S.paid.indexOf(o.id)<0;}).reduce(function(a,o){ return a+Object.keys(o.items).reduce(function(b,k){return b+M[k][1]*o.items[k];},0); },0); }
function paint(){ build(); var M=MENU(),cartN=Object.keys(S.cart).reduce(function(a,k){return a+S.cart[k];},0),cartV=Object.keys(S.cart).reduce(function(a,k){return a+S.cart[k]*M[k][1];},0),G=S.sk.filter(function(s){return s.st==='grill';}),P=S.sk.filter(function(s){return s.st==='pass';});
 $('#app').innerHTML=PX.ribbon(L('演示：扫码与付款为模拟，菜单虚构','Demo: QR scan and payment are simulated; fictional menu'))
 +'<div class="es-w"><header><h1>EmberSkewer</h1><span>'+L('炭语烧烤：桌上扫码点串，后厨看炉子','Charcoal skewer bar: order from the table, watch the grill')+'</span><em>'+L('营业第 ','Service minute ')+S.clock+L(' 分钟','')+'</em></header><div class="es-g">'
 +'<section class="es-phone"><div class="es-tbl"><span>'+L('桌号（扫码模拟）','Table (simulated scan)')+'</span><div>'+[1,2,3,4,5,6,7,8].map(function(t){return '<button data-t="'+t+'" class="'+(S.table===t?'on':'')+'">'+t+'</button>';}).join('')+'</div></div>'
 +'<ul class="es-menu">'+Object.keys(M).map(function(k){var q=S.cart[k]||0,o=S.out[k];return '<li class="'+(o?'out':'')+'"><span><b>'+M[k][0]+'</b><small>'+money(M[k][1])+L(' / 串',' each')+(o?' · '+L('售罄','sold out'):'')+'</small></span><div><button data-dec="'+k+'"'+(q?'':' disabled')+' aria-label="−">−</button><i>'+q+'</i><button data-inc="'+k+'"'+(o?' disabled':'')+' aria-label="+">+</button></div></li>';}).join('')+'</ul>'
 +'<div class="es-cart"><span>'+L(cartN+' 串 · ',cartN+' items · ')+money(cartV)+'</span><button class="es-b" data-act="send"'+(cartN?'':' disabled')+'>'+L('下单给后厨','Send to kitchen')+'</button></div>'+(cartN?'':'<p class="es-mute">'+L('还没点。点「+」加串。','Nothing yet—tap + to add.')+'</p>')
 +'<div class="es-bill"><span>'+L(S.table+' 号桌待付 ','Table '+S.table+' to pay ')+'<b>'+money(bill(S.table))+'</b></span><button class="es-b o" data-act="pay"'+(bill(S.table)?'':' disabled')+'>'+L('结账（模拟）','Check out (simulated)')+'</button></div></section>'
 +'<section class="es-kitchen"><div class="es-khead"><h2>'+L('炭炉','The grill')+' <small>'+G.length+L(' 串在烤',' cooking')+'</small></h2><div><button class="es-b o" data-act="t1">+1 '+L('分钟','min')+'</button><button class="es-b o" data-act="t3">+3 '+L('分钟','min')+'</button></div></div>'
 +'<div class="es-grate">'+(G.length?G.map(function(s){var p=prog(s);return '<div class="es-sk" style="--p:'+(p*100).toFixed(0)+'%"><i class="es-stick"></i><b>'+M[s.k][0]+'</b><small>'+L(s.t+' 号桌','T'+s.t)+' · '+Math.round(p*100)+'%</small></div>';}).join(''):'<p class="es-empty">'+L('炉子空着。等客人下单。','The grill is empty—waiting for orders.')+'</p>')+'</div>'
 +'<h3>'+L('出餐口','The pass')+' <small>'+P.length+'</small></h3><div class="es-pass">'+(P.length?[1,2,3,4,5,6,7,8].filter(function(t){return P.some(function(s){return s.t===t;});}).map(function(t){var xs=P.filter(function(s){return s.t===t;});return '<div class="es-plate"><b>'+L(t+' 号桌',T(t))+'</b><span>'+summ(xs)+'</span><button class="es-b" data-serve="'+t+'">'+L('上桌','Serve')+'</button></div>';}).join(''):'<p class="es-mute">'+L('还没有烤好的。','Nothing ready yet.')+'</p>')+'</div>'
 +'<h3>'+L('沽清','Sold out')+'</h3><div class="es-out">'+Object.keys(M).map(function(k){return '<button data-out="'+k+'" aria-pressed="'+!!S.out[k]+'">'+M[k][0]+'</button>';}).join('')+'</div>'
 +'<div class="es-btns"><button class="es-b o" data-act="csv">'+L('导出订单 CSV','Export orders CSV')+'</button><button class="es-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function T(t){ return 'Table '+t; }
function summ(xs){ var M=MENU(),c={}; xs.forEach(function(s){c[s.k]=(c[s.k]||0)+1;}); return Object.keys(c).map(function(k){return M[k][0]+' ×'+c[k];}).join('、'); }
var timer=setInterval(function(){ if(document.hidden) return; tick(1); save(); paint(); },20000);
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-t],[data-inc],[data-dec],[data-out],[data-serve],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,M=MENU();
 if(d.t) S.table=+d.t;
 else if(d.inc){ if(S.out[d.inc]){ PX.toast(L('这个卖完了','Sold out')); return; } if((S.cart[d.inc]||0)>=30){ PX.toast(L('一次最多 30 串','Up to 30 per item')); return; } S.cart[d.inc]=(S.cart[d.inc]||0)+1; }
 else if(d.dec){ S.cart[d.dec]--; if(!S.cart[d.dec]) delete S.cart[d.dec]; }
 else if(d.out){ S.out[d.out]=!S.out[d.out]; if(S.out[d.out]&&S.cart[d.out]){ delete S.cart[d.out]; PX.toast(L('已从购物车移除 ','Removed from cart: ')+M[d.out][0]); } }
 else if(d.serve){ S.sk.forEach(function(s){ if(s.st==='pass'&&s.t===+d.serve) s.st='served'; }); PX.toast(L('已上桌','Served')); }
 else if(d.act==='send'){ var o={id:'o'+(S.seq++),t:S.table,items:S.cart,at:S.clock}; S.orders.push(o); spread(o); S.cart={}; PX.toast(L('后厨收到 '+S.table+' 号桌的单','Kitchen got table '+S.table+'’s order')); }
 else if(d.act==='t1') tick(1); else if(d.act==='t3') tick(3);
 else if(d.act==='pay'){ var v=bill(S.table); PX.confirm(L('结账 '+money(v)+'？','Check out '+money(v)+'?'),L('模拟收款，不会真的扣钱。','Simulated payment; no money moves.'),L('收款','Take payment'),function(){ S.orders.forEach(function(o){ if(o.t===S.table&&S.paid.indexOf(o.id)<0) S.paid.push(o.id); }); save(); paint(); PX.toast(L('已结账','Paid')); }); return; }
 else if(d.act==='csv'){ var rows=[[L('订单','Order'),L('桌号','Table'),L('菜品','Item'),L('数量','Qty'),L('单价','Price'),L('已结账','Paid')]]; S.orders.forEach(function(o){ Object.keys(o.items).forEach(function(k){ rows.push([o.id,o.t,M[k][0],o.items[k],M[k][1],S.paid.indexOf(o.id)>=0?L('是','yes'):'']); }); }); PX.csv('emberskewer-orders.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('订单、炉子和沽清回到示例。','Orders, grill and sold-out list return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
