/* NookMart — a Telegram Mini App storefront + merchant console. Everything is simulated in the browser:
   no Telegram bot token, no real payment, fictional products. Store key "nookmart". */
(function(){
'use strict';
var L=PX.L, LL=PX.LL, T=PX.T, esc=PX.esc, ic=PX.ic;
var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
var CATS=[['all','全部','All'],['coffee','咖啡豆','Coffee'],['tea','茶','Tea'],['gear','器具','Gear'],['gift','礼盒','Gifts']];
function P(id,cat,zh,en,price,stock,emo,hue,dz,de,vars){ return {id:id,cat:cat,name:LL(zh,en),price:price,stock:stock,emo:emo,hue:hue,desc:LL(dz,de),vars:vars||null,on:true,sold:0}; }
function seed(){ return {
  prods:[P('p1','coffee','云南日晒 · 中烘','Yunnan Natural · Medium',68,24,'☕',28,'莓果、红糖尾韵，适合手冲。250g。','Berry and brown-sugar finish, great for pour-over. 250g.',[LL('整豆','Whole bean'),LL('手冲粉','Pour-over grind'),LL('意式粉','Espresso grind')]),
   P('p2','coffee','埃塞俄比亚 · 浅烘','Ethiopia Washed · Light',88,12,'🌸',340,'茉莉花香、柑橘酸质。250g。','Jasmine and citrus acidity. 250g.',[LL('整豆','Whole bean'),LL('手冲粉','Pour-over grind')]),
   P('p3','coffee','每日拼配 · 深烘','Daily Blend · Dark',49,40,'🌰',20,'坚果巧克力，加奶很稳。500g。','Nutty chocolate, great with milk. 500g.',[LL('整豆','Whole bean'),LL('意式粉','Espresso grind')]),
   P('p4','tea','武夷岩茶 · 肉桂','Wuyi Rock Tea',96,8,'🍂',30,'焙火香、桂皮感。100g 罐装。','Roasty, cinnamon notes. 100g tin.'),
   P('p5','tea','冷泡乌龙 · 12 袋','Cold-brew Oolong ×12',39,60,'🧊',190,'冷水 6 小时，清甜不苦。','6 hours in cold water, sweet not bitter.'),
   P('p6','gear','手冲壶 · 600ml','Gooseneck Kettle 600ml',159,5,'🫖',210,'细嘴控流，304 不锈钢。','Fine spout, stainless steel.'),
   P('p7','gear','滤杯套装','Dripper Set',79,0,'🔻',0,'陶瓷滤杯 + 100 张滤纸。','Ceramic dripper + 100 filters.'),
   P('p8','gift','新年礼盒','New Year Gift Box',199,15,'🎁',350,'两款豆 + 冷泡乌龙 + 贺卡。','Two coffees + oolong + card.')],
  cart:{}, wallet:{bal:120,log:[{t:Date.now()-86400000*3,a:200,n:LL('充值（模拟）','Top-up (simulated)')},{t:Date.now()-86400000*2,a:-80,n:LL('订单 #1031','Order #1031')}]},
  orders:[{id:1031,items:[{pid:'p3',v:0,q:1},{pid:'p5',v:null,q:1}],total:88,ship:0,pay:'wallet',status:'done',name:'Leo',phone:'138****0021',addr:LL('上海市徐汇区 · 示例路 18 号','18 Sample Rd, Shanghai'),t:Date.now()-86400000*2},
          {id:1032,items:[{pid:'p1',v:1,q:2}],total:136,ship:0,pay:'card',status:'paid',name:'Mia',phone:'139****7712',addr:LL('杭州市西湖区 · 演示街 6 号','6 Demo St, Hangzhou'),t:Date.now()-3600000*5}],
  chat:[{me:0,t:Date.now()-86400000*2,txt:LL('欢迎来到 NookMart ☕ 点下方按钮打开小店。','Welcome to NookMart ☕ Tap below to open the shop.'),btn:1}],
  dark:false, nextId:1033 }; }
var st=PX.store('nookmart',seed,2), S=st.s; function save(){ st.save(); }
var prod=function(id){ return S.prods.filter(function(p){return p.id===id;})[0]; };
var money=function(n){ return '¥'+(Math.round(n*100)/100).toLocaleString(HD.locale()); };
function tile(p,big){ return '<div class="tm-img'+(big?' big':'')+'" style="--h:'+p.hue+'"><span>'+p.emo+'</span></div>'; }
function cartLines(){ return Object.keys(S.cart).map(function(k){ var x=k.split('|'), p=prod(x[0]); return p?{k:k,p:p,v:x[1]==='-'?null:+x[1],q:S.cart[k]}:null; }).filter(Boolean); }
function cartSum(){ return cartLines().reduce(function(a,l){return a+l.p.price*l.q;},0); }
function cartN(){ return cartLines().reduce(function(a,l){return a+l.q;},0); }
var SHIP=[['std',LL('顺丰标快','Standard courier'),0,LL('满 99 包邮，否则 ¥10','Free over ¥99, else ¥10')],['exp',LL('同城闪送','Same-day'),18,LL('2 小时内送达（演示）','Within 2 h (demo)')],['pick',LL('到店自提','Pick up in store'),0,LL('示例门店 · 营业至 21:00','Sample store · until 21:00')]];
function shipFee(k,sum){ if(k==='std') return sum>=99?0:10; if(k==='exp') return 18; return 0; }
/* ---------- mini app state ---------- */
var A={open:false,view:'home',cat:'all',pid:null,vsel:0,q:'',ship:'std',pay:'wallet',form:{name:'',phone:'',addr:''},err:{},busy:false,sheet:null};
var M={tab:'orders',filter:'all'};
var stack=[];
function go(v,o){ stack.push(A.view); A.view=v; if(o) for(var k in o) A[k]=o[k]; paintApp(); var b=$('.ma-body'); if(b) b.scrollTop=0; }
function back(){ if(A.sheet){ A.sheet=null; paintApp(); return; } if(stack.length){ A.view=stack.pop(); paintApp(); } else closeApp(); }
function openApp(v){ A.open=true; A.view=v||'home'; stack=[]; paint(); }
function closeApp(){ A.open=false; A.sheet=null; paint(); }
/* ---------- views inside the mini app ---------- */
var V={};
V.home=function(){ var list=S.prods.filter(function(p){ return p.on&&(A.cat==='all'||p.cat===A.cat)&&(!A.q||T(p.name).toLowerCase().indexOf(A.q.toLowerCase())>-1); });
  return '<div class="ma-hero"><div><b>NookMart</b><span>'+L('精品咖啡与茶 · 示例小店','Specialty coffee & tea · sample shop')+'</span></div><button class="ma-wal" data-go="wallet">'+ic('wallet')+money(S.wallet.bal)+'</button></div>'+
  '<div class="ma-search">'+ic('search')+'<input id="maq" placeholder="'+L('搜索商品','Search products')+'" value="'+esc(A.q)+'"></div>'+
  '<div class="ma-cats">'+CATS.map(function(c){return '<button data-cat="'+c[0]+'" class="'+(A.cat===c[0]?'on':'')+'">'+L(c[1],c[2])+'</button>';}).join('')+'</div>'+
  (list.length?'<div class="ma-grid">'+list.map(function(p){ var inC=Object.keys(S.cart).filter(function(k){return k.indexOf(p.id+'|')===0;}).reduce(function(a,k){return a+S.cart[k];},0);
    return '<div class="ma-card'+(p.stock<=0?' out':'')+'" data-item="'+p.id+'">'+tile(p)+(inC?'<i class="ma-badge">'+inC+'</i>':'')+'<div class="mc-t">'+esc(p.name)+'</div><div class="mc-p"><b>'+money(p.price)+'</b>'+(p.stock<=0?'<span class="soldout">'+L('售罄','Sold out')+'</span>':'<button class="mc-add" data-quick="'+p.id+'" aria-label="add">'+(p.vars?L('选规格','Options'):'+')+'</button>')+'</div></div>'; }).join('')+'</div>':'<div class="ma-empty">'+L('没有找到相关商品','No products found')+'</div>'); };
V.item=function(){ var p=prod(A.pid); if(!p) return ''; 
  return tile(p,true)+'<div class="ma-sec"><h2>'+esc(p.name)+'</h2><div class="ma-price">'+money(p.price)+'<span>'+(p.stock>0?(p.stock<=5?L('仅剩 ','Only ')+p.stock+L(' 件',' left'):L('有货','In stock')):L('已售罄','Sold out'))+'</span></div><p class="ma-desc">'+esc(p.desc)+'</p></div>'+
  (p.vars?'<div class="ma-sec"><div class="ma-lab">'+L('规格','Option')+'</div><div class="ma-vars">'+p.vars.map(function(v,i){return '<button data-var="'+i+'" class="'+(A.vsel===i?'on':'')+'">'+esc(v)+'</button>';}).join('')+'</div></div>':'')+
  '<div class="ma-sec ma-list"><div>'+ic('truck')+'<span>'+L('满 ¥99 包邮 · 48 小时内发货','Free shipping over ¥99 · ships in 48 h')+'</span></div><div>'+ic('shield')+'<span>'+L('7 天无理由退换（演示文案）','7-day returns (demo copy)')+'</span></div></div>'; };
V.cart=function(){ var ls=cartLines(); if(!ls.length) return '<div class="ma-empty big"><div class="em">🛒</div><b>'+L('购物车是空的','Your cart is empty')+'</b><button class="ma-link" data-home>'+L('去逛逛','Browse products')+'</button></div>';
  var sum=cartSum(), fee=shipFee('std',sum);
  return '<div class="ma-sec"><h2>'+L('购物车','Cart')+'</h2></div><div class="ma-group">'+ls.map(function(l){ return '<div class="ma-line">'+tile(l.p)+'<div class="grow"><b>'+esc(l.p.name)+'</b><small>'+(l.v!=null&&l.p.vars?esc(l.p.vars[l.v]):'')+'</small><span>'+money(l.p.price)+'</span></div><div class="ma-step"><button data-dec="'+l.k+'" aria-label="-">−</button><b>'+l.q+'</b><button data-inc="'+l.k+'" aria-label="+">+</button></div></div>'; }).join('')+'</div>'+
  '<div class="ma-group ma-sum"><div><span>'+L('商品小计','Subtotal')+'</span><b>'+money(sum)+'</b></div><div><span>'+L('运费（标快）','Shipping (standard)')+'</span><b>'+(fee?money(fee):L('免运费','Free'))+'</b></div>'+(sum<99?'<div class="ma-tip">'+L('再买 ','Add ')+money(99-sum)+L(' 即可包邮',' more for free shipping')+'</div>':'')+'</div>'; };
V.checkout=function(){ var sum=cartSum(), fee=shipFee(A.ship,sum), tot=sum+fee, f=A.form, e=A.err;
  var fi=function(k,lab,ph,type){ return '<label class="ma-in'+(e[k]?' bad':'')+'"><span>'+lab+'</span><input data-f="'+k+'" type="'+(type||'text')+'" value="'+esc(f[k])+'" placeholder="'+ph+'">'+(e[k]?'<em>'+e[k]+'</em>':'')+'</label>'; };
  return '<div class="ma-sec"><h2>'+L('确认订单','Checkout')+'</h2></div><div class="ma-cap">'+L('收货信息','Delivery details')+'</div><div class="ma-group">'+fi('name',L('收货人','Name'),L('例如：小林','e.g. Lin'))+fi('phone',L('手机号','Phone'),'13800000000','tel')+(A.ship==='pick'?'':fi('addr',L('地址','Address'),L('城市 + 街道门牌','City, street, number')))+'</div>'+
  '<div class="ma-cap">'+L('配送方式','Delivery')+'</div><div class="ma-group">'+SHIP.map(function(s){ return '<label class="ma-radio"><input type="radio" name="ship" value="'+s[0]+'" '+(A.ship===s[0]?'checked':'')+'><span class="grow"><b>'+esc(s[1])+'</b><small>'+esc(s[3])+'</small></span><em>'+(shipFee(s[0],sum)?money(shipFee(s[0],sum)):L('免费','Free'))+'</em></label>'; }).join('')+'</div>'+
  '<div class="ma-cap">'+L('支付方式（模拟）','Payment (simulated)')+'</div><div class="ma-group">'+[['wallet',L('店铺钱包','Shop wallet'),L('余额 ','Balance ')+money(S.wallet.bal)+(S.wallet.bal<tot?L(' · 不足',' · insufficient'):'')],['card',L('银行卡（模拟）','Card (simulated)'),L('演示环境不会真的扣款','No real charge in this demo')]].map(function(p){ return '<label class="ma-radio"><input type="radio" name="pay" value="'+p[0]+'" '+(A.pay===p[0]?'checked':'')+'><span class="grow"><b>'+p[1]+'</b><small>'+p[2]+'</small></span></label>'; }).join('')+'</div>'+
  '<div class="ma-group ma-sum"><div><span>'+L('商品','Items')+'</span><b>'+money(sum)+'</b></div><div><span>'+L('运费','Shipping')+'</span><b>'+(fee?money(fee):L('免费','Free'))+'</b></div><div class="tot"><span>'+L('合计','Total')+'</span><b>'+money(tot)+'</b></div></div>'; };
V.wallet=function(){ return '<div class="ma-walcard"><small>'+L('店铺钱包余额','Shop wallet balance')+'</small><b>'+money(S.wallet.bal)+'</b><span>'+L('仅限本店消费 · 演示数据','Store credit only · demo data')+'</span><div class="ma-topups">'+[50,100,200].map(function(a){return '<button data-top="'+a+'">+ '+money(a)+'</button>';}).join('')+'</div></div><div class="ma-cap">'+L('流水','Activity')+'</div><div class="ma-group">'+S.wallet.log.slice().reverse().map(function(x){ return '<div class="ma-row"><span class="grow"><b>'+esc(x.n)+'</b><small>'+PX.date(x.t,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</small></span><b class="'+(x.a>0?'pos':'')+'">'+(x.a>0?'+':'−')+money(Math.abs(x.a))+'</b></div>'; }).join('')+'</div><p class="ma-note">'+L('充值为模拟操作，不产生任何真实支付。','Top-ups are simulated; nothing is charged.')+'</p>'; };
V.orders=function(){ var mine=S.orders.slice().reverse(); return '<div class="ma-sec"><h2>'+L('我的订单','My orders')+'</h2></div>'+(mine.length?'<div class="ma-group">'+mine.map(function(o){ return '<div class="ma-row"><span class="grow"><b>#'+o.id+' · '+o.items.map(function(i){var p=prod(i.pid);return p?p.emo:'';}).join(' ')+'</b><small>'+PX.date(o.t,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+stTxt(o.status)+'</small></span><b>'+money(o.total)+'</b></div>'; }).join('')+'</div>':'<div class="ma-empty">'+L('还没有订单','No orders yet')+'</div>'); };
V.done=function(){ var o=S.orders[S.orders.length-1]; return '<div class="ma-done"><div class="ck">'+ic('check')+'</div><h2>'+L('支付成功','Payment complete')+'</h2><p>'+L('订单 #','Order #')+o.id+' · '+money(o.total)+'</p><p class="ma-note">'+L('订单通知已发送到聊天（模拟）。商家发货后你会收到消息。','A receipt was posted to the chat (simulated). You’ll get a message when it ships.')+'</p></div>'; };
function stTxt(s){ return {paid:L('待发货','To ship'),shipped:L('已发货','Shipped'),done:L('已完成','Completed'),refund:L('已退款','Refunded')}[s]||s; }
var TITLES={home:['NookMart','NookMart'],item:['商品详情','Product'],cart:['购物车','Cart'],checkout:['确认订单','Checkout'],wallet:['钱包','Wallet'],orders:['我的订单','My orders'],done:['完成','Done']};
function mainBtn(){ var n=cartN(), sum=cartSum();
  if(A.view==='home'||A.view==='orders') return n?{t:L('查看购物车 · ','View cart · ')+n+L(' 件',' items')+' · '+money(sum),a:'cart'}:null;
  if(A.view==='item'){ var p=prod(A.pid); return p&&p.stock>0?{t:L('加入购物车 · ','Add to cart · ')+money(p.price),a:'add'}:{t:L('已售罄','Sold out'),a:null,dis:1}; }
  if(A.view==='cart') return n?{t:L('去结算 · ','Checkout · ')+money(sum+shipFee('std',sum)),a:'checkout'}:null;
  if(A.view==='checkout'){ var tot=sum+shipFee(A.ship,sum); return {t:A.busy?L('支付处理中…','Processing…'):L('支付 ','Pay ')+money(tot),a:A.busy?null:'pay',busy:A.busy}; }
  if(A.view==='done') return {t:L('返回聊天','Back to chat'),a:'close'};
  return null; }
function appHTML(){ var mb=mainBtn(), t=TITLES[A.view]||TITLES.home, n=cartN();
  return '<div class="ma'+(A.open?' on':'')+'" role="dialog" aria-label="Mini App"><div class="ma-head"><button class="ma-hb" data-'+(A.view==='home'&&!stack.length?'close':'back')+'>'+(A.view==='home'&&!stack.length?L('关闭','Close'):'‹ '+L('返回','Back'))+'</button><div class="ma-ht"><b>'+L(t[0],t[1])+'</b><small>'+L('小程序','mini app')+'</small></div><button class="ma-hb r" data-go="'+(A.view==='orders'?'home':'orders')+'" aria-label="orders">'+(A.view==='orders'?ic('home'):ic('list'))+'</button></div>'+
   '<div class="ma-body'+(mb?' mb':'')+'">'+V[A.view]()+'</div>'+(A.view==='home'&&n?'':'')+
   (mb?'<button class="ma-main'+(mb.dis?' dis':'')+(mb.busy?' busy':'')+'" '+(mb.a?'data-main="'+mb.a+'"':'disabled')+'>'+(mb.busy?'<i class="spin"></i>':'')+mb.t+'</button>':'')+'</div>'; }
/* ---------- telegram chat ---------- */
function chatHTML(){ return '<div class="tg-chat"><div class="tg-ch"><span class="tg-back">‹</span><div class="tg-av">N</div><div class="grow"><b>NookMart Bot</b><small>'+L('机器人','bot')+'</small></div>'+'<span class="tg-dots">⋯</span>'+'</div><div class="tg-msgs" id="msgs">'+
  '<div class="tg-day">'+L('演示对话','Demo conversation')+'</div>'+S.chat.map(function(m){ return '<div class="tg-m '+(m.me?'me':'')+'"><div class="tg-b">'+esc(m.txt).replace(/\n/g,'<br>')+'<i>'+PX.time(m.t)+(m.me?' ✓✓':'')+'</i></div>'+(m.btn?'<button class="tg-ib" data-open="'+(m.btn===2?'orders':'home')+'">'+(m.btn===2?L('查看订单','View order'):'🛍 '+L('打开小店','Open shop'))+'</button>':'')+'</div>'; }).join('')+'</div>'+
  '<div class="tg-in"><button class="tg-menu" data-open="home">'+ic('grid')+L('小店','Shop')+'</button><input id="tgtxt" placeholder="'+L('发消息…（试试：订单 / 营业时间）','Message… (try: order / hours)')+'"><button class="tg-send" data-send aria-label="send">'+ic('send')+'</button></div></div>'; }
function botSay(txt,btn){ S.chat.push({me:0,t:Date.now(),txt:txt,btn:btn||0}); save(); }
function reply(q){ q=q.toLowerCase(); if(/订单|order/.test(q)){ var o=S.orders[S.orders.length-1]; return o?[LL('最近订单 #'+o.id+'：'+stTxt(o.status)+'，合计 '+money(o.total)+'。','Latest order #'+o.id+': '+stTxt(o.status)+', total '+money(o.total)+'.'),2]:[LL('你还没有订单。','You have no orders yet.'),1]; }
  if(/营业|时间|hour|open/.test(q)) return [LL('线上 24 小时接单，示例门店每天 10:00–21:00。','Online orders 24/7; the sample store is open 10:00–21:00.'),0];
  if(/退|refund|return/.test(q)) return [LL('7 天内可申请退换，在订单里联系客服即可（演示）。','Returns within 7 days — contact us from the order (demo).'),0];
  return [LL('我是演示机器人，可以回答：订单、营业时间、退换货。也可以直接打开小店。','I’m a demo bot. Ask about: order, hours, returns — or open the shop.'),1]; }
/* ---------- merchant console ---------- */
function consoleHTML(){ var paid=S.orders.filter(function(o){return o.status==='paid';}).length, rev=S.orders.filter(function(o){return o.status!=='refund';}).reduce(function(a,o){return a+o.total;},0), low=S.prods.filter(function(p){return p.stock<=5;}).length;
  var tabs=[['orders',L('订单','Orders'),paid],['prods',L('商品与库存','Products'),low],['bot',L('机器人设置','Bot setup'),0]];
  var body='';
  if(M.tab==='orders'){ var list=S.orders.slice().reverse().filter(function(o){return M.filter==='all'||o.status===M.filter;});
    body='<div class="mc-filters">'+[['all',L('全部','All')],['paid',L('待发货','To ship')],['shipped',L('已发货','Shipped')],['done',L('已完成','Done')]].map(function(f){return '<button data-mf="'+f[0]+'" class="'+(M.filter===f[0]?'on':'')+'">'+f[1]+'</button>';}).join('')+'<span class="grow"></span><button class="mc-ghost" data-csv>'+ic('dl')+'CSV</button></div>'+
    (list.length?list.map(function(o){ return '<div class="mc-ord"><div class="mo-h"><b>#'+o.id+'</b><span class="st st-'+o.status+'">'+stTxt(o.status)+'</span><span class="grow"></span><b>'+money(o.total)+'</b></div><div class="mo-i">'+o.items.map(function(i){var p=prod(i.pid);return p?esc(p.name)+(i.v!=null&&p.vars?' ('+esc(p.vars[i.v])+')':'')+' ×'+i.q:'';}).join('，')+'</div><div class="mo-m">'+esc(o.name)+' · '+esc(o.phone)+' · '+esc(o.addr)+' · '+(o.pay==='wallet'?L('钱包','wallet'):L('卡（模拟）','card (sim)'))+'</div>'+(o.status==='paid'?'<div class="mo-a"><button class="mc-pri" data-ship="'+o.id+'">'+L('标记发货并通知买家','Mark shipped & notify')+'</button><button class="mc-ghost" data-refund="'+o.id+'">'+L('退款','Refund')+'</button></div>':o.status==='shipped'?'<div class="mo-a"><button class="mc-ghost" data-done="'+o.id+'">'+L('确认完成','Mark completed')+'</button></div>':'')+'</div>'; }).join(''):'<div class="mc-empty">'+L('这个状态下没有订单','No orders in this state')+'</div>');
  } else if(M.tab==='prods'){ body='<div class="mc-prods">'+S.prods.map(function(p){ return '<div class="mc-prod">'+tile(p)+'<div class="grow"><b>'+esc(p.name)+'</b><small>'+money(p.price)+' · '+L('已售 ','sold ')+p.sold+'</small></div><label class="mc-stock'+(p.stock<=5?' low':'')+'"><span>'+L('库存','Stock')+'</span><input type="number" min="0" max="999" value="'+p.stock+'" data-stock="'+p.id+'"></label><button class="tgl '+(p.on?'on':'')+'" data-onoff="'+p.id+'" aria-label="'+L('上架','Listed')+'"></button></div>'; }).join('')+'</div>';
  } else body='<div class="mc-bot"><div class="mc-kv"><span>'+L('机器人','Bot')+'</span><b>@nookmart_demo_bot</b></div><div class="mc-kv"><span>'+L('菜单按钮','Menu button')+'</span><b>'+L('小店 → Mini App','Shop → Mini App')+'</b></div><div class="mc-kv"><span>'+L('通知','Notifications')+'</span><b>'+L('支付成功 / 发货 / 退款','Paid / shipped / refunded')+'</b></div><div class="mc-kv"><span>'+L('主题','Theme')+'</span><b><button class="mc-ghost" data-dark>'+(S.dark?L('切到浅色','Use light'):L('切到深色','Use dark'))+'</button></b></div><p>'+L('演示说明：真实上线需要在 BotFather 创建机器人、配置 Web App 地址与支付提供方；本页全部在浏览器内模拟，不连接 Telegram。','Demo note: going live needs a BotFather bot, a Web App URL and a payment provider. This page simulates everything locally and never contacts Telegram.')+'</p><button class="mc-ghost" data-reset>'+L('重置演示数据','Reset demo data')+'</button></div>';
  return '<section class="mc"><header class="mc-top"><div><small>'+L('商家后台','Merchant console')+'</small><h1>NookMart</h1></div><div class="mc-kpis"><div><b>'+money(rev)+'</b><span>'+L('累计销售额','Sales')+'</span></div><div><b>'+paid+'</b><span>'+L('待发货','To ship')+'</span></div><div><b>'+S.orders.length+'</b><span>'+L('订单','Orders')+'</span></div></div></header>'+
   '<nav class="mc-tabs">'+tabs.map(function(t){return '<button data-mt="'+t[0]+'" class="'+(M.tab===t[0]?'on':'')+'">'+t[1]+(t[2]?'<i>'+t[2]+'</i>':'')+'</button>';}).join('')+'</nav><div class="mc-body">'+body+'</div></section>'; }
/* ---------- layout ---------- */
var MV=matchMedia('(max-width:900px)'), mob=function(){return MV.matches;}, mPane='phone';
function paint(){ document.body.classList.toggle('tg-dark',!!S.dark);
  $('#app').innerHTML=PX.ribbon(L('不连接 Telegram，支付与钱包均为模拟','Not connected to Telegram; payments & wallet simulated'))+
   '<div class="tgx-wrap"><div class="tgx-intro"><span class="tgx-logo">'+ic('send')+'</span><div><b>NookMart</b><span>'+L('Telegram Mini App 商店 · 左边是买家手机，右边是商家后台，实时联动','Telegram Mini App store · buyer’s phone on the left, merchant console on the right, live-linked')+'</span></div></div>'+
   '<div class="tgx-seg"><button data-pane="phone" class="'+(mPane==='phone'?'on':'')+'">'+L('买家手机','Buyer phone')+'</button><button data-pane="console" class="'+(mPane==='console'?'on':'')+'">'+L('商家后台','Merchant')+'</button></div>'+
   '<div class="tgx-grid pane-'+mPane+'"><div class="phone"><div class="ph-notch"></div><div class="ph-screen">'+chatHTML()+appHTML()+'</div></div>'+consoleHTML()+'</div></div>';
  var m=$('#msgs'); if(m) m.scrollTop=m.scrollHeight; }
function paintApp(){ var el=$('.ma'); if(!el){ paint(); return; } var tmp=document.createElement('div'); tmp.innerHTML=appHTML(); el.replaceWith(tmp.firstChild); }
function paintConsole(){ var el=$('.mc'); if(el){ var tmp=document.createElement('div'); tmp.innerHTML=consoleHTML(); el.replaceWith(tmp.firstChild); } }
function addToCart(pid,v){ var p=prod(pid); if(!p||!p.on){PX.toast(L('商品已下架','Item unlisted'));return false;} var k=pid+'|'+(p.vars?v:'-'); var have=cartLines().filter(function(l){return l.p.id===pid;}).reduce(function(a,l){return a+l.q;},0); if(have>=p.stock){ PX.toast(L('库存不足','Not enough stock')); return false; } S.cart[k]=(S.cart[k]||0)+1; save(); haptic(); return true; }
function haptic(){ try{ if(navigator.vibrate) navigator.vibrate(12); }catch(e){} }
function validate(){ var f=A.form, e={}; if(f.name.trim().length<1) e.name=L('请填写收货人','Enter a name'); if(!/^1\d{10}$/.test(f.phone.replace(/\s/g,''))) e.phone=L('请输入 11 位手机号','Enter an 11-digit phone'); if(A.ship!=='pick'&&f.addr.trim().length<6) e.addr=L('地址太短','Address too short'); A.err=e; return !Object.keys(e).length; }
var paymentTimer=null,paymentToken=0;
function stockReady(items){var totals={};items.forEach(function(l){totals[l.pid]=(totals[l.pid]||0)+l.q;});return items.length>0&&Object.keys(totals).every(function(id){var p=prod(id);return p&&p.on&&Number.isInteger(totals[id])&&totals[id]>0&&p.stock>=totals[id];});}
function pay(){ if(A.busy)return; if(!validate()){paintApp();PX.toast(L('请检查收货信息','Please check your details'));return;}
 var lines=cartLines().map(function(l){return {k:l.k,pid:l.p.id,v:l.v,q:l.q,price:l.p.price};}),ship=A.ship,method=A.pay,form=Object.assign({},A.form),sum=lines.reduce(function(a,l){return a+l.price*l.q;},0),fee=shipFee(ship,sum),tot=sum+fee;
 if(!stockReady(lines)){PX.toast(L('商品已下架或库存不足，请修改购物车','Items are unlisted or short of stock; update your cart'));return;}
 if(method==='wallet'&&S.wallet.bal<tot){PX.toast(L('钱包余额不足，可先充值或改用银行卡','Wallet balance too low — top up or use card'));return;}
 var token=++paymentToken;A.busy=true;paintApp();paymentTimer=setTimeout(function(){
  if(token!==paymentToken)return;A.busy=false;
  if(!stockReady(lines)||(method==='wallet'&&S.wallet.bal<tot)){paint();PX.toast(L('库存或余额已变化，未扣款，请重试','Stock or balance changed; no charge, please retry'));return;}
  var id=S.nextId++;lines.forEach(function(l){var p=prod(l.pid);p.stock-=l.q;p.sold+=l.q;});
  var o={id:id,items:lines.map(function(l){return {pid:l.pid,v:l.v,q:l.q};}),total:tot,ship:fee,pay:method,status:'paid',name:form.name.trim(),phone:form.phone.replace(/\s/g,'').replace(/(\d{3})\d{4}(\d{4})/,'$1****$2'),addr:ship==='pick'?L('到店自提','Store pickup'):form.addr.trim(),t:Date.now()};
  S.orders.push(o);if(method==='wallet'){S.wallet.bal-=tot;S.wallet.log.push({t:Date.now(),a:-tot,n:L('订单 #','Order #')+id});}
  lines.forEach(function(l){S.cart[l.k]=Math.max(0,(S.cart[l.k]||0)-l.q);if(!S.cart[l.k])delete S.cart[l.k];});
  botSay(LL('✅ 已收到付款\n订单 #'+id+' · '+money(tot)+'\n我们会在 48 小时内发货。','✅ Payment received\nOrder #'+id+' · '+money(tot)+'\nWe’ll ship within48hours.'),2);save();stack=[];A.view='done';paint();
 },900);
}
document.addEventListener('click',function(e){ var t=e.target.closest('button,[data-item],label.ma-radio'); if(!t) return; var d=t.dataset;
  if(A.busy&&!d.mt&&!d.mf&&!d.pane){PX.toast(L('支付处理中，请稍候','Payment processing; please wait'));return;}
  if(d.pane){ mPane=d.pane; paint(); return; }
  if(d.open){ openApp(d.open); return; }
  if(d.close!=null){ closeApp(); return; }
  if(d.back!=null){ back(); return; }
  if(d.home!=null){ stack=[]; A.view='home'; paintApp(); return; }
  if(d.go){ go(d.go); return; }
  if(d.cat){ A.cat=d.cat; paintApp(); return; }
  if(d.quick){ e.stopPropagation(); var p=prod(d.quick); if(p.vars){ go('item',{pid:p.id,vsel:0}); return; } if(addToCart(p.id)) { paintApp(); PX.toast(L('已加入购物车','Added to cart')); } return; }
  if(d.item){ if(prod(d.item).stock<=0&&!e.target.closest('.mc-t')){} go('item',{pid:d.item,vsel:0}); return; }
  if(d['var']!=null){ A.vsel=+d['var']; paintApp(); return; }
  if(d.inc){ var x=d.inc.split('|'); var have=cartLines().filter(function(l){return l.p.id===x[0];}).reduce(function(a,l){return a+l.q;},0); if(have>=prod(x[0]).stock) PX.toast(L('库存不足','Not enough stock')); else { S.cart[d.inc]++; save(); } paintApp(); return; }
  if(d.dec){ S.cart[d.dec]--; if(S.cart[d.dec]<=0) delete S.cart[d.dec]; save(); paintApp(); return; }
  if(d.top){ var a=+d.top; S.wallet.bal+=a; S.wallet.log.push({t:Date.now(),a:a,n:L('充值（模拟）','Top-up (simulated)')}); save(); paintApp(); PX.toast(L('已充值 ','Topped up ')+money(a)+L('（模拟）',' (simulated)')); return; }
  if(d.main){ var m=d.main; if(m==='cart') go('cart'); else if(m==='add'){ if(addToCart(A.pid,A.vsel)){ PX.toast(L('已加入购物车','Added to cart')); paintApp(); } } else if(m==='checkout'){ A.err={}; go('checkout'); } else if(m==='pay') pay(); else if(m==='close') closeApp(); return; }
  if(d.send!=null){ var inp=$('#tgtxt'), v=inp.value.trim(); if(!v) return; S.chat.push({me:1,t:Date.now(),txt:v}); var r=reply(v); save(); paint(); setTimeout(function(){ botSay(r[0],r[1]); paint(); },600); return; }
  if(d.mt){ M.tab=d.mt; paintConsole(); return; }
  if(d.mf){ M.filter=d.mf; paintConsole(); return; }
  if(d.ship){ var o=S.orders.filter(function(x){return x.id===+d.ship;})[0]; o.status='shipped'; botSay(L('📦 订单 #'+o.id+' 已发货\n快递单号 SF'+(1000000+o.id*37)+'（演示）','📦 Order #'+o.id+' has shipped\nTracking SF'+(1000000+o.id*37)+' (demo)'),2); save(); paint(); PX.toast(L('已通知买家','Buyer notified')); return; }
  if(d.done){ S.orders.filter(function(x){return x.id===+d.done;})[0].status='done'; save(); paintConsole(); return; }
  if(d.refund){ var ro=S.orders.filter(function(x){return x.id===+d.refund;})[0]; PX.confirm(L('退款订单 #','Refund order #')+ro.id+'?',L('金额退回买家（模拟），库存会加回。','Amount returns to the buyer (simulated); stock is restored.'),L('退款','Refund'),function(){ if(S.orders.indexOf(ro)<0||ro.status!=='paid')return;ro.status='refund'; ro.items.forEach(function(i){ var p=prod(i.pid); if(p){ p.stock+=i.q; p.sold=Math.max(0,p.sold-i.q);} }); if(ro.pay==='wallet'){ S.wallet.bal+=ro.total; S.wallet.log.push({t:Date.now(),a:ro.total,n:L('退款 #','Refund #')+ro.id}); } botSay(L('↩️ 订单 #'+ro.id+' 已退款 '+money(ro.total)+'（模拟）','↩️ Order #'+ro.id+' refunded '+money(ro.total)+' (simulated)')); save(); paint(); },true); return; }
  if(d.onoff){ var pp=prod(d.onoff); pp.on=!pp.on; save(); paint(); return; }
  if(d.dark!=null){ S.dark=!S.dark; save(); paint(); return; }
  if(d.csv!=null){ PX.csv('nookmart-orders.csv',[['id','status','total','pay','name','items','time']].concat(S.orders.map(function(o){return [o.id,o.status,o.total,o.pay,o.name,o.items.map(function(i){var p=prod(i.pid);return (p?T(p.name):i.pid)+'x'+i.q;}).join('; '),new Date(o.t).toISOString()];}))); return; }
  if(d.reset!=null){ PX.confirm(L('重置演示数据？','Reset demo data?'),L('商品、订单、聊天和钱包会恢复初始状态。','Products, orders, chat and wallet go back to the start.'),L('重置','Reset'),function(){clearTimeout(paymentTimer);paymentToken++;A.busy=false;S=st.reset(); A.open=false; paint(); },true); return; }
});
document.addEventListener('change',function(e){ var t=e.target; if(A.busy&&(t.name==='ship'||t.name==='pay')){paintApp();return;}if(t.name==='ship'){ A.ship=t.value; paintApp(); } else if(t.name==='pay'){ A.pay=t.value; paintApp(); } else if(t.dataset.stock){ var v=+t.value; if(isNaN(v)||v<0||v>999){ t.value=prod(t.dataset.stock).stock; PX.toast(L('库存需在 0–999','Stock must be 0–999')); return; } prod(t.dataset.stock).stock=Math.round(v); save(); paint(); } });
document.addEventListener('input',function(e){ var t=e.target; if(t.id==='maq'){ A.q=t.value; var pos=t.selectionStart; paintApp(); var n=$('#maq'); if(n){ n.focus(); n.setSelectionRange(pos,pos); } } else if(t.dataset.f){ if(A.busy){t.value=A.form[t.dataset.f]||'';return;} A.form[t.dataset.f]=t.value; if(A.err[t.dataset.f]){ delete A.err[t.dataset.f]; } } });
document.addEventListener('keydown',function(e){ if(e.key==='Enter'&&e.target.id==='tgtxt'){ var b=$('[data-send]'); if(b) b.click(); } if(e.key==='Escape'&&A.open) back(); });
HD.onLang(paint);
if(S.cart==null) S.cart={};
paint();
})();
