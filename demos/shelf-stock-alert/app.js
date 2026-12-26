/* ShelfWatch — a corner shop's low-stock alerts drawn as a planogram: every product sits on its shelf as a row of facings equal to the stock you counted, empty slots up to the shelf capacity are dashed, and the shelf tag turns red under the minimum; tap a product to count it (−/+), set minimum and order-up-to level; the reorder strip writes one chat message per supplier with quantities to order (copy or TXT — nothing is sent); CSV of the count. Shop, suppliers and products are fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SUP={s1:['Ahmed Wholesale','+60 12-000 1101'],s2:['Lim Drinks','+60 12-000 2202'],s3:['Fresh Daily','+60 12-000 3303']};
function seed(){ var P=[['p1',0,'矿泉水 500ml','Water 500ml','#7FC4E8',11,8,6,16,'s2',1.2],['p2',0,'可乐罐','Cola can','#D7372F',11,5,6,14,'s2',2.5],['p3',0,'冰红茶','Iced tea','#C98A2B',11,9,4,12,'s2',2.8],
 ['p4',1,'方便面','Instant noodles','#F2C230',14,3,6,14,'s1',1.8],['p5',1,'薯片','Potato chips','#3F7FD6',16,6,4,10,'s1',3.9],['p6',1,'饼干','Biscuits','#B07A4A',14,7,3,8,'s1',2.6],
 ['p7',2,'洗衣粉','Detergent','#5BB98C',20,2,2,6,'s1',9.9],['p8',2,'纸巾','Tissue pack','#E8E2D8',18,4,3,8,'s1',4.5],['p9',2,'电池 AA','AA batteries','#2E2E2E',10,1,3,8,'s1',6.9],
 ['p10',3,'面包','Bread loaf','#E2A55D',18,2,4,8,'s3',3.5],['p11',3,'鸡蛋(10)','Eggs (10)','#F4E3C1',16,5,3,8,'s3',6.2],['p12',3,'牛奶 1L','Milk 1L','#F7F7F2',14,0,3,8,'s3',6.8]];
 return {sel:'p4',ps:P.map(function(x){return {id:x[0],t:x[1],zh:x[2],en:x[3],c:x[4],w:x[5],q:x[6],mn:x[7],mx:x[8],s:x[9],pr:x[10]};}),at:''}; }
var st=PX.store('shelfwatch',seed,1),S=st.s; function save(){ st.save(); }
var TIER=[LL('饮料','Drinks'),LL('零食','Snacks'),LL('日用','Household'),LL('鲜食','Fresh')];
function low(p){ return p.q<p.mn; } function ord(p){ return low(p)?p.mx-p.q:0; }
function nm(p){ return L(p.zh,p.en); }
function msg(sk){ var it=S.ps.filter(function(p){return p.s===sk&&ord(p)>0;}); if(!it.length) return ''; return L('您好 '+SUP[sk][0]+'，我是 Kedai Mawar（演示）。下次送货请补：','Hi '+SUP[sk][0]+', this is Kedai Mawar (demo). Please bring on the next delivery:')+'\n'+it.map(function(p){return '• '+nm(p)+' × '+ord(p);}).join('\n')+'\n'+L('预估 RM ','Est. RM ')+it.reduce(function(a,p){return a+ord(p)*p.pr;},0).toFixed(2)+'（≈¥'+Math.round(it.reduce(function(a,p){return a+ord(p)*p.pr;},0)*1.6)+'）\n'+L('谢谢！','Thanks!'); }
function paint(){ var p=S.ps.filter(function(x){return x.id===S.sel;})[0], nl=S.ps.filter(low).length;
 $('#app').innerHTML=PX.ribbon(L('店铺、供应商、电话与价格均为虚构；补货消息只生成文本，不会发送','Fictional shop, suppliers, numbers and prices; reorder messages are text only and never sent'))+'<div class="sh-w"><div class="sh-h"><h1>ShelfWatch</h1><span>'+L('玫瑰小卖部 · 货架盘点','Kedai Mawar · shelf count')+'</span><span style="flex:1"></span><span class="sh-k'+(nl?' r':'')+'">'+L('低于下限 '+nl+' 个','Below minimum: '+nl)+'</span><span class="sh-k">'+(S.at?L('上次盘点 ','Last count ')+S.at:L('今天还没盘点','Not counted today'))+'</span></div>'
 +'<div class="sh-u">'+[0,1,2,3].map(function(t){ return '<div class="sh-t"><span style="position:absolute;left:0;top:2px;font-size:14px;color:#5A4528">'+esc(T(TIER[t]))+'</span>'+S.ps.filter(function(x){return x.t===t;}).map(function(x){ var f='',cap=Math.max(x.mx,x.q); for(var i=0;i<cap;i++) f+=i<x.q?'<i style="width:'+Math.max(8,Math.round(x.w*.8))+'px;height:'+(40+x.w)+'px;background:'+x.c+'"></i>':(i<x.mn?'<span class="gap"></span>':''); return '<div class="sh-p'+(x.id===S.sel?' on':'')+'" role="button" tabindex="0" aria-label="'+esc(L('选择商品：','Select product: ')+nm(x))+'" aria-pressed="'+(S.sel===x.id)+'" data-p="'+x.id+'"><div class="sh-fc">'+f+'</div><div class="sh-tg'+(low(x)?' r':'')+'">'+esc(nm(x))+' · '+x.q+'</div></div>'; }).join('')+'</div>'; }).join('')+'</div>'
 +'<div class="sh-sd"><h2>'+esc(nm(p))+'</h2><small>'+esc(SUP[p.s][0])+' · RM '+p.pr.toFixed(2)+'</small><div class="sh-ct"><button data-act="dec" aria-label="-1">−</button><b>'+p.q+'</b><button data-act="inc" aria-label="+1">+</button></div><label>'+L('下限（低于就提醒）','Minimum (alert below)')+'<br><input id="mn" type="number" min="0" value="'+p.mn+'"></label><label>'+L('补到','Order up to')+'<br><input id="mx" type="number" min="1" value="'+p.mx+'"></label><div class="sh-row"><button class="sh-b o" data-act="lv">'+L('保存上下限','Save levels')+'</button></div><p style="font-size:14px;color:#4B5651">'+(low(p)?L('需要补 '+ord(p)+' 件','Order '+ord(p)):L('库存充足','Stock is fine'))+'</p><div class="sh-row"><button class="sh-b" data-act="done">'+L('完成盘点','Finish count')+'</button><button class="sh-b o" data-act="csv">CSV</button><button class="sh-b o" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div>'
 +'<div class="sh-ms">'+(Object.keys(SUP).filter(function(k){return msg(k);}).map(function(k){ return '<div><h3>'+esc(SUP[k][0])+' <small>'+esc(SUP[k][1])+'</small></h3><div class="sh-bub" data-noi18n>'+esc(msg(k))+'</div><div class="sh-row"><button class="sh-b o" data-cp="'+k+'">'+L('复制','Copy')+'</button><button class="sh-b o" data-tx="'+k+'">TXT</button></div></div>'; }).join('')||'<p>'+L('没有需要补货的商品 🎉','Nothing to reorder 🎉')+'</p>')+'</div></div>'; }
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=e.target.closest('[data-p],[data-act],[data-cp],[data-tx]'); if(!t) return; var d=t.dataset,p=S.ps.filter(function(x){return x.id===S.sel;})[0];
 if(d.p) S.sel=d.p;
 else if(d.act==='inc'){ if(p.q>=99){ PX.toast(L('最多 99','Max 99')); return; } p.q++; }
 else if(d.act==='dec'){ if(p.q<=0){ PX.toast(L('已经是 0','Already 0')); return; } p.q--; }
 else if(d.act==='lv'){ var mn=+$('#mn').value, mx=+$('#mx').value; if(!(mn>=0)||!(mx>=1)||mn!==Math.round(mn)||mx!==Math.round(mx)){ PX.toast(L('请输入整数','Whole numbers only')); return; } if(mx<=mn){ PX.toast(L('“补到”必须大于下限','Order-up-to must exceed the minimum')); return; } if(mx>30){ PX.toast(L('货架最多放 30 件','The shelf holds at most 30')); return; } p.mn=mn; p.mx=mx;  PX.toast(L('已保存','Saved')); }
 else if(d.act==='done'){ S.at=new Date().toTimeString().slice(0,5); PX.toast(L('盘点完成，低于下限 '+S.ps.filter(low).length+' 个','Count done: '+S.ps.filter(low).length+' below minimum')); }
 else if(d.cp){PX.copy(msg(d.cp),function(){PX.toast(L('已复制，自己粘贴到聊天里发送','Copied — paste it into your chat yourself'));});return;}
 else if(d.tx){ HD.download('reorder-'+SUP[d.tx][0].split(' ')[0].toLowerCase()+'.txt',msg(d.tx)+'\n\n'+L('（演示文本，未发送）','(demo text, not sent)')+'\n','text/plain'); return; }
 else if(d.act==='csv'){ PX.csv('shelfwatch-count.csv',[['shelf','product_zh','product_en','on_hand','minimum','order_up_to','to_order','supplier','unit_rm']].concat(S.ps.map(function(x){return [T(TIER[x.t]),x.zh,x.en,x.q,x.mn,x.mx,ord(x),SUP[x.s][0],x.pr.toFixed(2)];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('盘点数会恢复。','Counts will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
document.addEventListener('keydown',function(e){
 if(e.key!=='Enter'&&e.key!==' ')return;
 var target=e.target;if(!target.matches||!target.matches('[data-p][role="button"]'))return;
 e.preventDefault();if(e.repeat)return;
 var attrs=['p'],key=attrs.filter(function(a){return target.hasAttribute('data-'+a);})[0],value=target.getAttribute('data-'+key);
 target.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
 if(PX.isModalOpen&&PX.isModalOpen())return;

 var next=Array.from(document.querySelectorAll('[data-'+key+']')).filter(function(n){return n.getAttribute('data-'+key)===value;})[0];if(next)next.focus();
});
HD.onLang(paint); paint();
})();
