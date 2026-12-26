/* JarCounter — corner-shop counter drawn as a row of glass jars. Jar fill = stock vs target, red line = reorder point. Tap a jar to drop one into the tray, pay cash (change computed), hold/resume an order, restock to target, write off a damaged unit, close the day with a cash count. Simulated payment, fictional goods. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {items:[
 {id:'a',n:LL('大白兔奶糖','White Rabbit candy'),k:'🍬',p:1,q:46,t:60,r:15,c:'#F6E7B0'},
 {id:'b',n:LL('辣条','Spicy gluten strips'),k:'🌶',p:2.5,q:9,t:40,r:10,c:'#F2A07B'},
 {id:'c',n:LL('冰红茶','Iced black tea'),k:'🧃',p:3.5,q:22,t:30,r:8,c:'#D98E5C'},
 {id:'d',n:LL('泡泡糖','Bubble gum'),k:'🫧',p:0.5,q:0,t:80,r:20,c:'#F7B7D2'},
 {id:'e',n:LL('卤蛋','Braised egg'),k:'🥚',p:2,q:14,t:24,r:6,c:'#C9A46A'},
 {id:'f',n:LL('方便面','Instant noodles'),k:'🍜',p:4.5,q:31,t:36,r:8,c:'#F4D35E'}],
 tray:{},held:null,sales:[{id:'s1',t:'08:12',lines:[['c',2],['e',1]],total:9,paid:10},{id:'s2',t:'09:40',lines:[['f',1],['a',5]],total:9.5,paid:20}],log:[],float:100}; }
var st=PX.store('jarcounter',seed,1),S=st.s; function save(){ st.save(); }
function it(id){ return S.items.filter(function(x){return x.id===id;})[0]; }
function money(v){ return '¥'+(Math.round(v*100)/100).toFixed(2); }
function trayTotal(){ var s=0; for(var k in S.tray) s+=it(k).p*S.tray[k]; return Math.round(s*100)/100; }
function trayN(){ var n=0; for(var k in S.tray) n+=S.tray[k]; return n; }
function now(){ var d=new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function jar(i){ var f=Math.max(0,Math.min(1,i.q/i.t)),h=120*f,ry=150-120*(i.r/i.t),low=i.q<=i.r;
 return '<button class="cc-jar'+(low?' low':'')+(i.q?'':' out')+'" data-add="'+i.id+'" aria-label="'+esc(T(i.n))+' '+money(i.p)+', '+L('库存 ','stock ')+i.q+'"><svg viewBox="0 0 100 170" aria-hidden="true"><rect x="22" y="6" width="56" height="14" rx="4" fill="#B5413A"/><path d="M18 24 H82 Q90 24 90 34 V156 Q90 164 82 164 H18 Q10 164 10 156 V34 Q10 24 18 24Z" fill="#ffffff55" stroke="#ffffffaa" stroke-width="2"/><rect x="13" y="'+(160-h)+'" width="74" height="'+h+'" rx="6" fill="'+i.c+'"/><line x1="10" y1="'+ry+'" x2="90" y2="'+ry+'" stroke="#E23B3B" stroke-width="2" stroke-dasharray="5 3"/><text x="50" y="96" text-anchor="middle" font-size="30">'+i.k+'</text><path d="M24 34 V140" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/></svg><b>'+esc(T(i.n))+'</b><span>'+money(i.p)+' · '+(i.q?L('剩 ','left ')+i.q:L('售罄','sold out'))+'</span></button>'; }
function paint(){ var tot=trayTotal(),day=S.sales.reduce(function(a,s){return a+s.total;},0);
 var lows=S.items.filter(function(i){return i.q<=i.r;});
 $('#app').innerHTML=PX.ribbon(L('演示：商品与流水虚构，收款为模拟','Demo: fictional goods and sales, payment simulated'))
 +'<div class="cc-w"><header><h1>JarCounter</h1><span>'+L('小卖部玻璃罐柜台 · 点罐子拿货','Corner-shop jar counter · tap a jar to sell')+'</span></header>'
 +'<div class="cc-g"><section><div class="cc-shelf">'+S.items.map(jar).join('')+'</div><p class="cc-key">'+L('罐里高度 = 库存 / 目标库存，红虚线 = 补货线','Fill = stock vs target, red dashes = reorder line')+'</p>'
 +'<div class="cc-card"><h2>'+L('补货与报损','Restock & write-off')+'</h2>'+(lows.length?'<p class="cc-warn">'+L('低于补货线：','Below reorder line: ')+lows.map(function(i){return esc(T(i.n));}).join(L('、',', '))+'</p>':'<p class="cc-mute">'+L('所有商品都在补货线以上','Everything is above its reorder line')+'</p>')
 +'<div class="cc-tbl">'+S.items.map(function(i){ return '<div class="cc-row"><span>'+i.k+' '+esc(T(i.n))+'</span><span>'+i.q+' / '+i.t+'</span><button class="cc-b o" data-rs="'+i.id+'"'+(i.q>=i.t?' disabled':'')+'>'+L('补到 ','Top up to ')+i.t+'</button><button class="cc-b o" data-wo="'+i.id+'"'+(i.q?'':' disabled')+'>'+L('报损 1','Write off 1')+'</button></div>'; }).join('')+'</div>'
 +(S.log.length?'<ul class="cc-log">'+S.log.slice(0,5).map(function(g){return '<li>'+g.t+' · '+esc(T(g.m))+'</li>';}).join('')+'</ul>':'')+'</div></section>'
 +'<aside class="cc-side"><div class="cc-tray"><h2>'+L('托盘','Tray')+' <small>'+trayN()+L(' 件',' items')+'</small></h2>'
 +(trayN()?Object.keys(S.tray).map(function(k){ var i=it(k); return '<div class="cc-line"><span>'+i.k+' '+esc(T(i.n))+'</span><button class="cc-q" data-dec="'+k+'" aria-label="'+L('减一','Remove one')+'">−</button><b>'+S.tray[k]+'</b><button class="cc-q" data-add="'+k+'" aria-label="'+L('加一','Add one')+'">+</button><em>'+money(i.p*S.tray[k])+'</em></div>'; }).join(''):'<p class="cc-empty">'+L('托盘是空的。点左边的罐子拿货。','The tray is empty. Tap a jar to add goods.')+'</p>')
 +'<div class="cc-sum"><span>'+L('合计','Total')+'</span><b>'+money(tot)+'</b></div>'
 +'<form id="pay" class="cc-pay"><label>'+L('收现金','Cash received')+'<input name="cash" type="number" min="0" step="0.5" inputmode="decimal" placeholder="'+(tot?Math.ceil(tot):'0')+'"></label><button class="cc-b"'+(trayN()?'':' disabled')+'>'+L('收款找零','Take cash')+'</button></form>'
 +'<div class="cc-btns">'+[5,10,20,50].map(function(v){return '<button class="cc-b o" data-cash="'+v+'"'+(trayN()?'':' disabled')+'>¥'+v+'</button>';}).join('')+'</div>'
 +'<div class="cc-btns"><button class="cc-b o" data-act="hold"'+(trayN()||S.held?'':' disabled')+'>'+(S.held?L('取回挂单','Resume held order'):L('挂单','Hold order'))+'</button><button class="cc-b o" data-act="clear"'+(trayN()?'':' disabled')+'>'+L('清空托盘','Clear tray')+'</button></div></div>'
 +'<div class="cc-card"><h2>'+L('今日流水','Today’s sales')+'</h2><div class="cc-sum"><span>'+S.sales.length+L(' 单',' sales')+'</span><b>'+money(day)+'</b></div>'
 +(S.sales.length?'<ul class="cc-log">'+S.sales.slice(0,6).map(function(s){return '<li>'+s.t+' · '+s.lines.map(function(l){return it(l[0]).k+'×'+l[1];}).join(' ')+' · '+money(s.total)+'</li>';}).join('')+'</ul>':'<p class="cc-mute">'+L('还没有卖出','No sales yet')+'</p>')
 +'<div class="cc-btns"><button class="cc-b o" data-act="close">'+L('日结点钞','Close the day')+'</button><button class="cc-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="cc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></aside></div></div>'; }
function pay(cash){ var tot=trayTotal(); if(!trayN()){ PX.toast(L('托盘是空的','The tray is empty')); return; }
 if(Object.keys(S.tray).some(function(k){ return !it(k)||S.tray[k]>it(k).q; })){ PX.toast(L('库存已变动，请调整托盘数量','Stock has changed — adjust the tray quantities')); return; }
 if(!Number.isFinite(cash)||!(cash>=tot)){ PX.toast(L('现金不够，还差 ','Not enough cash, short by ')+money(tot-(cash||0))); return; }
 var lines=Object.keys(S.tray).map(function(k){ it(k).q-=S.tray[k]; return [k,S.tray[k]]; });
 S.sales.unshift({id:PX.uid('s'),t:now(),lines:lines,total:tot,paid:cash}); S.tray={}; save(); paint();
 PX.modal(L('收款完成（模拟）','Paid (simulated)'),'<p class="cc-big">'+L('找零 ','Change ')+money(cash-tot)+'</p><p>'+L('收 ','Received ')+money(cash)+' · '+L('应收 ','Due ')+money(tot)+'</p>'); }
document.addEventListener('submit',function(e){ if(e.target.id!=='pay') return; e.preventDefault(); var v=e.target.cash.value; pay(v===''?NaN:+v); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-add],[data-dec],[data-rs],[data-wo],[data-cash],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.add){ var i=it(d.add),inTray=S.tray[d.add]||0; if(inTray>=i.q){ PX.toast(i.q?L('库存只剩 ','Only ')+i.q+L(' 件',' left'):L('售罄了，先补货','Sold out, restock first')); return; } S.tray[d.add]=inTray+1; }
 else if(d.dec){ S.tray[d.dec]--; if(S.tray[d.dec]<=0) delete S.tray[d.dec]; }
 else if(d.rs){ var r=it(d.rs),n=r.t-r.q; r.q=r.t; S.log.unshift({t:now(),m:PX.both(function(){return L('补货 ','Restocked ')+T(r.n)+' +'+n;})}); PX.toast(L('已补货','Restocked')); }
 else if(d.wo){ var w=it(d.wo); w.q--; if(S.tray[d.wo]>w.q){ S.tray[d.wo]=w.q; if(!w.q) delete S.tray[d.wo]; } S.log.unshift({t:now(),m:PX.both(function(){return L('报损 ','Wrote off ')+T(w.n)+' −1';})}); }
 else if(d.cash){ pay(+d.cash); return; }
 else if(d.act==='hold'){ if(S.held){ if(trayN()){ PX.toast(L('先结掉当前托盘','Finish the current tray first')); return; } S.tray=S.held; S.held=null; } else { S.held=S.tray; S.tray={}; PX.toast(L('已挂单','Order held')); } }
 else if(d.act==='clear') S.tray={};
 else if(d.act==='close'){ var cash=S.sales.reduce(function(a,s){return a+s.total;},0); PX.modal(L('日结点钞','Close of day'),'<p>'+L('备用金 ','Float ')+money(S.float)+'</p><p>'+L('现金收入 ','Cash sales ')+money(cash)+'</p><p class="cc-big">'+L('钱箱应有 ','Drawer should hold ')+money(S.float+cash)+'</p><p>'+L('请数一下钱箱再核对。','Count the drawer and compare.')+'</p>'); return; }
 else if(d.act==='csv'){ PX.csv('jarcounter.csv',[[L('时间','Time'),L('商品','Items'),L('合计','Total'),L('收款','Paid'),L('找零','Change')]].concat(S.sales.map(function(s){return [s.t,s.lines.map(function(l){return T(it(l[0]).n)+'×'+l[1];}).join('; '),s.total,s.paid,Math.round((s.paid-s.total)*100)/100];})).concat([[],[L('商品','Item'),L('单价','Price'),L('库存','Stock'),L('目标','Target'),L('补货线','Reorder')]]).concat(S.items.map(function(i){return [T(i.n),i.p,i.q,i.t,i.r];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('库存、托盘和流水恢复为示例。','Stock, tray and sales return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
