/* BentoGo — a lunch-box ordering PWA where the app IS the bento box. Tap dishes to fill the four compartments (main, two sides, rice), see price and delivery-fee rules, place the order; switch the phone offline and orders queue until you reconnect. Track the order through the kitchen and courier, rate it and reorder in one tap. Simulated install, payment and delivery; fictional menu. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var MENU=[
 {id:'m1',s:'main',n:LL('照烧鸡腿','Teriyaki chicken'),p:18,k:'🍗',c:'#C8742C'},{id:'m2',s:'main',n:LL('盐烤三文鱼','Salt-grilled salmon'),p:24,k:'🐟',c:'#F08A6A'},{id:'m3',s:'main',n:LL('麻婆豆腐','Mapo tofu'),p:14,k:'🌶',c:'#C9452B'},
 {id:'s1',s:'side',n:LL('玉子烧','Tamagoyaki'),p:5,k:'🥚',c:'#F4D35E'},{id:'s2',s:'side',n:LL('凉拌西兰花','Broccoli salad'),p:4,k:'🥦',c:'#5E9E4B'},{id:'s3',s:'side',n:LL('土豆沙拉','Potato salad'),p:4,k:'🥔',c:'#EADBB0'},{id:'s4',s:'side',n:LL('腌萝卜','Pickled radish'),p:3,k:'🟡',c:'#F2E27A'},
 {id:'s5',s:'side',n:LL('虾仁炒蛋','Shrimp omelette'),p:9,k:'🍤',c:'#EEB28D'},
 {id:'r1',s:'rice',n:LL('白米饭','White rice'),p:2,k:'🍚',c:'#FAF7F0'},{id:'r2',s:'rice',n:LL('杂粮饭','Mixed-grain rice'),p:3,k:'🍙',c:'#BFA27A'}];
var STEPS=[LL('已下单','Placed'),LL('厨房装盒','Packing'),LL('骑手取餐','Picked up'),LL('送达','Delivered')];
function seed(){ return {box:{main:'m1',side1:'s1',side2:null,rice:'r1'},online:1,installed:0,queue:[],orders:[{id:'o1',lines:['m2','s2','s3','r2'],total:35,fee:0,step:3,rate:5,t:'12:06'}],cur:null,coupon:1}; }
var st=PX.store('bentogo',seed,1),S=st.s; function save(){ st.save(); }
function dish(id){ return MENU.filter(function(d){return d.id===id;})[0]; }
function lines(){ return ['main','side1','side2','rice'].map(function(k){return S.box[k];}).filter(Boolean); }
function price(ls){ var sub=ls.reduce(function(a,id){return a+dish(id).p;},0),fee=sub>=35?0:5,off=S.coupon&&sub>=40?8:0; return {sub:sub,fee:fee,off:off,total:sub+fee-off}; }
function now(){ var d=new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function cell(k,x,y,w,h,lab){ var d=S.box[k]&&dish(S.box[k]); return '<g class="bg-c" data-cell="'+k+'" role="button" tabindex="0" aria-label="'+lab+(d?': '+esc(T(d.n)):'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" fill="'+(d?d.c:'#2A1F1A')+'" stroke="#8B2F23" stroke-width="4"/>'+(d?'<text x="'+(x+w/2)+'" y="'+(y+h/2+12)+'" text-anchor="middle" font-size="34">'+d.k+'</text>':'<text x="'+(x+w/2)+'" y="'+(y+h/2+6)+'" text-anchor="middle" font-size="15" fill="#E9D8C8">'+lab+'</text>')+'</g>'; }
function box(){ return '<svg viewBox="0 0 320 210" class="bg-box" aria-label="'+L('便当盒','Bento box')+'"><rect x="4" y="4" width="312" height="202" rx="18" fill="#B23A2A"/>'+cell('main',14,14,170,110,L('主菜','Main'))+cell('rice',14,132,170,64,L('米饭','Rice'))+cell('side1',192,14,114,88,L('小菜一','Side 1'))+cell('side2',192,108,114,88,L('小菜二','Side 2'))+'</svg>'; }
function track(o){ return '<div class="bg-track">'+STEPS.map(function(s,i){return '<span class="'+(i<=o.step?'on':'')+'">'+T(s)+'</span>';}).join('')+'</div>'; }
function paint(){ var ls=lines(),p=price(ls),cur=S.cur&&S.orders.filter(function(o){return o.id===S.cur;})[0];
 $('#app').innerHTML=PX.ribbon(L('演示：菜单虚构，安装、支付和配送都是模拟','Demo: fictional menu; install, payment and delivery simulated'))
 +'<div class="bg-w"><div class="bg-phone"><div class="bg-status"><span>'+now()+'</span><span>'+(S.online?L('● 在线','● Online'):L('○ 离线','○ Offline'))+'</span></div>'
 +'<header><h1>BentoGo</h1>'+(S.installed?'<small>'+L('已安装到桌面','Installed')+'</small>':'<button class="bg-b o" data-act="install">'+L('添加到主屏','Add to home screen')+'</button>')+'</header>'
 +(S.online?'':'<p class="bg-off">'+L('现在离线：菜单来自缓存，下单会先排队，联网后自动发送。','Offline: menu from cache; orders queue and send when you reconnect.')+'</p>')
 +box()+'<p class="bg-hint">'+L('点格子清空，点下面的菜放进对应格子','Tap a compartment to empty it, tap a dish to fill it')+'</p>'
 +'<div class="bg-menu">'+MENU.map(function(d){ var on=ls.indexOf(d.id)>=0; return '<button class="bg-dish'+(on?' on':'')+'" data-dish="'+d.id+'" aria-pressed="'+on+'"><span>'+d.k+'</span><b>'+esc(T(d.n))+'</b><small>'+({main:L('主菜','Main'),side:L('小菜','Side'),rice:L('米饭','Rice')})[d.s]+' · ¥'+d.p+'</small></button>'; }).join('')+'</div>'
 +'<div class="bg-bill"><div><span>'+L('菜品','Dishes')+'</span><b>¥'+p.sub+'</b></div><div><span>'+L('配送费（满 ¥35 免）','Delivery (free over ¥35)')+'</span><b>¥'+p.fee+'</b></div><div><span><label><input type="checkbox" id="cp"'+(S.coupon?' checked':'')+'> '+L('满 40 减 8 券','¥8 off over ¥40')+'</label></span><b>−¥'+p.off+'</b></div><div class="t"><span>'+L('合计','Total')+'</span><b>¥'+p.total+'</b></div></div>'
 +'<button class="bg-b big" data-act="order"'+(S.box.main&&S.box.rice?'':' disabled')+'>'+(S.box.main&&S.box.rice?(S.online?L('下单（模拟支付）','Order (simulated payment)'):L('离线排队下单','Queue order offline')):L('至少要一份主菜和米饭','Needs a main and rice'))+'</button>'
 +(S.queue.length?'<p class="bg-q">'+L('排队中 ','Queued ')+S.queue.length+L(' 单，联网后发送',' order(s), sending when online')+'</p>':'')
 +'</div><aside class="bg-side"><div class="bg-card"><h2>'+L('网络','Network')+'</h2><button class="bg-b o" data-act="net">'+(S.online?L('模拟断网','Go offline'):L('恢复联网','Reconnect'))+'</button></div>'
 +'<div class="bg-card"><h2>'+L('订单','Orders')+'</h2>'+(S.orders.length?S.orders.slice(0,5).map(function(o){ return '<div class="bg-o'+(o.id===S.cur?' cur':'')+'"><div class="bg-oh"><b>'+o.t+'</b><span>'+o.lines.map(function(id){return dish(id).k;}).join('')+'</span><b>¥'+o.total+'</b></div>'+track(o)
 +'<div class="bg-btns">'+(o.step<3?'<button class="bg-b o" data-adv="'+o.id+'">'+L('推进一步','Next step')+'</button>':'<span class="bg-rate" role="group" aria-label="'+L('评分','Rating')+'">'+[1,2,3,4,5].map(function(n){return '<button data-rate="'+o.id+'" data-n="'+n+'" aria-label="'+n+L(' 星',' stars')+'" class="'+(n<=o.rate?'on':'')+'">★</button>';}).join('')+'</span>')+'<button class="bg-b o" data-again="'+o.id+'">'+L('再来一单','Reorder')+'</button></div></div>'; }).join(''):'<p class="bg-hint">'+L('还没有订单，装好便当下一单吧','No orders yet; fill the box and order')+'</p>')+'</div>'
 +'<div class="bg-btns"><button class="bg-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="bg-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div>'; }
function place(o){ S.orders.unshift(o); S.cur=o.id; }
function fill(id){ var d=dish(id); if(d.s==='main') S.box.main=S.box.main===id?null:id; else if(d.s==='rice') S.box.rice=S.box.rice===id?null:id;
 else { if(S.box.side1===id) S.box.side1=null; else if(S.box.side2===id) S.box.side2=null; else if(!S.box.side1) S.box.side1=id; else if(!S.box.side2) S.box.side2=id; else { PX.toast(L('两个小菜格都满了，先点格子清空','Both side compartments are full; tap one to empty it')); return; } } save(); paint(); }
document.addEventListener('change',function(e){ if(e.target.id==='cp'){ S.coupon=e.target.checked?1:0; save(); paint(); } });
document.addEventListener('keydown',function(e){ var c=e.target.closest&&e.target.closest('[data-cell]'); if(c&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); S.box[c.dataset.cell]=null; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var c=ev.target.closest('[data-cell]'); if(c){ S.box[c.dataset.cell]=null; save(); paint(); return; }
 var b=ev.target.closest('[data-dish],[data-act],[data-adv],[data-rate],[data-again]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.dish){ fill(d.dish); return; }
 if(d.adv){ var o=S.orders.filter(function(x){return x.id===d.adv;})[0]; o.step=Math.min(3,o.step+1); if(o.step===3) PX.toast(L('已送达，记得评分','Delivered — rate it')); }
 else if(d.rate){ S.orders.filter(function(x){return x.id===d.rate;})[0].rate=+d.n; PX.toast(L('谢谢评分','Thanks for rating')); }
 else if(d.again){ var g=S.orders.filter(function(x){return x.id===d.again;})[0],mains=g.lines.filter(function(id){return dish(id).s==='main';}),sides=g.lines.filter(function(id){return dish(id).s==='side';}),rice=g.lines.filter(function(id){return dish(id).s==='rice';}); S.box={main:mains[0]||null,side1:sides[0]||null,side2:sides[1]||null,rice:rice[0]||null}; PX.toast(L('已按上次装好盒子','Box refilled from that order')); }
 else if(d.act==='order'){ var ls=lines(),p=price(ls),o={id:PX.uid('o'),lines:ls,total:p.total,fee:p.fee,step:0,rate:0,t:now()}; if(S.online){ place(o); PX.toast(L('下单成功（模拟支付 ¥','Ordered (simulated payment ¥')+p.total+')'); } else { S.queue.push(o); PX.toast(L('已离线排队','Queued offline')); } }
 else if(d.act==='net'){ S.online=S.online?0:1; if(S.online&&S.queue.length){ var n=S.queue.length; S.queue.forEach(place); S.queue=[]; PX.toast(L('已联网，发送了 ','Back online, sent ')+n+L(' 单',' order(s)')); } }
 else if(d.act==='install'){ S.installed=1; PX.toast(L('已添加到主屏（模拟）','Added to home screen (simulated)')); }
 else if(d.act==='csv'){ PX.csv('bentogo-orders.csv',[[L('时间','Time'),L('菜品','Dishes'),L('配送费','Delivery'),L('合计','Total'),L('状态','Status'),L('评分','Rating')]].concat(S.orders.map(function(o){return [o.t,o.lines.map(function(id){return T(dish(id).n);}).join('; '),o.fee,o.total,T(STEPS[o.step]),o.rate||''];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('便当盒、订单和网络状态恢复为示例。','Box, orders and network return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
