/* TrayStock — a jewellery shop's stock as velvet display trays. Each compartment is one SKU with pieces shown as dots; at or below its reorder point the compartment rings amber, at zero it greys out. Tap to sell one, +5 to restock; paste CSV (sku,name,tray,qty,price,reorder) to import with line-by-line validation and a preview before applying. Sales log, low-stock list, CSV export. Fictional goods, simulated sales. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var TR=['ring','ear','neck','brace'];
function TN(k){ return {ring:L('戒指盘','Rings'),ear:L('耳饰盘','Earrings'),neck:L('项链盘','Necklaces'),brace:L('手链盘','Bracelets')}[k]; }
function seed(){ function s(id,zh,en,t,q,p,r){ return {sku:id,n:L(zh,en),t:t,q:q,p:p,r:r}; }
 return {items:[s('R-101','素圈银戒','Plain silver band','ring',6,89,3),s('R-102','月光石戒','Moonstone ring','ring',2,168,2),s('R-103','编织戒','Braided ring','ring',0,79,2),s('R-104','开口珍珠戒','Open pearl ring','ring',4,129,2),s('R-105','细链叠戒','Stacking chain ring','ring',9,59,4),s('R-106','方糖戒','Sugar-cube ring','ring',3,99,3),
  s('E-201','小圆耳钉','Tiny stud','ear',12,49,5),s('E-202','流苏耳线','Tassel threaders','ear',3,119,3),s('E-203','珍珠耳夹','Pearl ear cuff','ear',5,89,2),s('E-204','几何耳环','Geometric hoops','ear',1,139,2),s('E-205','星星耳钉','Star studs','ear',7,59,3),s('E-206','贝母耳坠','Shell drops','ear',4,109,2),
  s('N-301','锁骨链','Collarbone chain','neck',8,129,3),s('N-302','字母吊坠','Initial pendant','neck',2,159,3),s('N-303','珍珠短链','Pearl choker','neck',3,219,2),s('N-304','月亮吊坠','Moon pendant','neck',5,149,2),
  s('B-401','红绳手链','Red string bracelet','brace',10,39,4),s('B-402','银珠手链','Silver bead bracelet','brace',4,159,2),s('B-403','编织手绳','Woven cord','brace',2,49,3),s('B-404','月光石手链','Moonstone bracelet','brace',3,199,2)],
  sales:[{sku:'E-201',t:'10:12',p:49},{sku:'B-401',t:'10:40',p:39}],tray:'all',imp:null}; }
var st=PX.store('traystock',seed,1),S=st.s; function save(){ st.save(); }
function now(){ var d=new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function it(s){ return S.items.filter(function(x){return x.sku===s;})[0]; }
function state(x){ return x.q<=0?'out':x.q<=x.r?'low':'ok'; }
function csvRows(text){var rows=[],cells=[],cell='',quoted=false,line=1,start=1;for(var i=0;i<text.length;i++){var ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){cells.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){cells.push(cell);rows.push({cells:cells,line:start});cells=[];cell='';if(ch==='\r'&&text[i+1]==='\n')i++;line++;start=line;}else{cell+=ch;if(ch==='\n')line++;}}if(cell||cells.length){cells.push(cell);rows.push({cells:cells,line:start});}return rows;}
function parse(t){ var lines=csvRows(t),ok=[],bad=[],seen={};
 if(lines.length&&lines[0].cells[0].trim().toLowerCase()==='sku')lines.shift();
 lines.forEach(function(entry){var c=entry.cells.map(function(s){return s.trim();}),n=entry.line;if(c.length===1&&!c[0])return;
  if(c.length<6) return bad.push([n,L('列数不够，需要 6 列','Needs 6 columns')]);
  var o={sku:c[0],n:c[1],t:c[2],q:+c[3],p:+c[4],r:+c[5]};
  if(!/^[A-Z]-\d{3}$/.test(o.sku)) return bad.push([n,L('编号格式应为 R-101','SKU should look like R-101')]);
  if(seen[o.sku]) return bad.push([n,L('编号在这次导入里重复','SKU repeated in this import')]); seen[o.sku]=1;
  if(!o.n) return bad.push([n,L('缺名称','Missing name')]);
  if(TR.indexOf(o.t)<0) return bad.push([n,L('托盘应为 ring/ear/neck/brace','Tray must be ring/ear/neck/brace')]);
  if(!(c[3]!==''&&Number.isFinite(o.q)&&o.q>=0&&o.q%1===0)) return bad.push([n,L('数量必须是非负整数','Qty must be a whole number ≥ 0')]);
  if(!(Number.isFinite(o.p)&&o.p>0)) return bad.push([n,L('价格必须大于 0','Price must be above 0')]);
  if(!(c[5]!==''&&Number.isInteger(o.r)&&o.r>=0)) return bad.push([n,L('补货线必须 ≥ 0','Reorder must be ≥ 0')]);
  o.upd=!!it(o.sku); ok.push(o); });
 return {ok:ok,bad:bad,n:lines.length}; }
var SAMPLE='sku,name,tray,qty,price,reorder\nR-107,Twist ring,ring,5,99,2\nE-202,Tassel threaders,ear,8,119,3\nN-305,Bar necklace,neck,x,139,2\nB-405,Charm bracelet,bangle,3,169,2\nE-207,Hoop mini,ear,6,69,3';
function dots(x){ var n=Math.min(x.q,12),s=''; for(var i=0;i<n;i++) s+='<i></i>'; return s+(x.q>12?'<em>+'+(x.q-12)+'</em>':''); }
function money(v){ return '¥'+v.toLocaleString('en-US'); }
function paint(){ var trays=S.tray==='all'?TR:[S.tray],low=S.items.filter(function(x){return state(x)!=='ok';}),rev=S.sales.reduce(function(a,s){return a+s.p;},0),I=S.imp?parse(S.csvDraft||''):null;
 $('#app').innerHTML=PX.ribbon(L('演示：商品虚构，收款为模拟','Demo: fictional goods; sales are simulated'))
 +'<div class="ts-w"><header><h1>TrayStock</h1><span>'+L('饰品小店进销存：库存就摆在托盘里','Jewellery shop stock, laid out on the trays')+'</span></header>'
 +'<div class="ts-top"><div class="ts-seg" role="tablist">'+['all'].concat(TR).map(function(k){return '<button role="tab" aria-selected="'+(S.tray===k)+'" data-tray="'+k+'">'+(k==='all'?L('全部托盘','All trays'):TN(k))+'</button>';}).join('')+'</div>'
 +'<div class="ts-kpi"><span>'+L('今日售出 ','Sold today ')+'<b>'+S.sales.length+'</b></span><span>'+L('收入 ','Revenue ')+'<b>'+money(rev)+'</b></span><span>'+L('待补货 ','To reorder ')+'<b>'+low.length+'</b></span></div></div>'
 +'<div class="ts-g"><section class="ts-trays">'+trays.map(function(t){ var xs=S.items.filter(function(x){return x.t===t;}); return '<div class="ts-tray"><h2>'+TN(t)+' <small>'+xs.reduce(function(a,x){return a+x.q;},0)+L(' 件',' pcs')+'</small></h2><div class="ts-slots">'+(xs.length?xs.map(function(x){ var s=state(x); return '<div class="ts-slot '+s+'"><button class="ts-sell" data-sell="'+x.sku+'"'+(x.q?'':' disabled')+' aria-label="'+L('卖出一件 ','Sell one ')+HD.esc(x.n)+'"><div class="ts-dots">'+dots(x)+'</div><b>'+HD.esc(x.n)+'</b><small>'+x.sku+' · '+money(x.p)+'</small><span>'+(s==='out'?L('售罄','Sold out'):x.q+L(' 件',' left')+(s==='low'?' · '+L('该补了','reorder'):''))+'</span></button><button class="ts-plus" data-add="'+x.sku+'" aria-label="'+L('补 5 件','Restock 5')+'">+5</button></div>'; }).join(''):'<p class="ts-mute">'+L('这个托盘是空的，用右边的 CSV 导入上架。','This tray is empty—import some via CSV on the right.')+'</p>')+'</div></div>'; }).join('')+'</section>'
 +'<aside class="ts-side"><div class="ts-card"><h3>'+L('CSV 导入','CSV import')+'</h3><p class="ts-mute">'+L('格式：sku,name,tray,qty,price,reorder（tray 为 ring/ear/neck/brace）。已有编号会更新。','Format: sku,name,tray,qty,price,reorder (tray: ring/ear/neck/brace). Existing SKUs are updated.')+'</p><textarea id="tsCsv" rows="6" spellcheck="false"></textarea><div class="ts-btns"><button class="ts-b o" data-act="sample">'+L('填入示例（含错误行）','Fill sample (with bad rows)')+'</button><button class="ts-b" data-act="check">'+L('检查','Check')+'</button></div>'
 +(I?'<div class="ts-prev"><p><b>'+I.ok.length+'</b>'+L(' 行可导入，',' rows OK, ')+'<b class="bad">'+I.bad.length+'</b>'+L(' 行有错',' with errors')+'</p>'+(I.bad.length?'<ul class="ts-bad">'+I.bad.map(function(b){return '<li>'+L('第 '+b[0]+' 行：','Line '+b[0]+': ')+b[1]+'</li>';}).join('')+'</ul>':'')+(I.ok.length?'<ul class="ts-ok">'+I.ok.map(function(o){return '<li>'+(o.upd?L('更新 ','Update '):L('新增 ','New '))+o.sku+' · '+HD.esc(o.n)+' ×'+o.q+'</li>';}).join('')+'</ul>':'')+'<div class="ts-btns"><button class="ts-b" data-act="apply"'+(I.ok.length?'':' disabled')+'>'+L('导入 '+I.ok.length+' 行','Import '+I.ok.length+' rows')+'</button><button class="ts-b o" data-act="cancel">'+L('取消','Cancel')+'</button></div></div>':'')+'</div>'
 +'<div class="ts-card"><h3>'+L('待补货','Reorder list')+'</h3>'+(low.length?'<ul class="ts-low">'+low.map(function(x){return '<li class="'+state(x)+'"><span>'+HD.esc(x.n)+'</span><b>'+x.q+' / '+x.r+'</b></li>';}).join('')+'</ul>':'<p class="ts-mute">'+L('都够卖，没有要补的。','Everything is above its reorder point.')+'</p>')+'</div>'
 +'<div class="ts-card"><h3>'+L('售出记录','Sales log')+'</h3>'+(S.sales.length?'<ul class="ts-log">'+S.sales.slice(0,8).map(function(s){var x=it(s.sku);return '<li>'+s.t+' · '+(x?HD.esc(x.n):s.sku)+' · '+money(s.p)+'</li>';}).join('')+'</ul>':'<p class="ts-mute">'+L('今天还没卖出。点托盘里的格子卖出一件。','No sales yet. Tap a compartment to sell one.')+'</p>')
 +'<div class="ts-btns"><button class="ts-b o" data-act="undo"'+(S.sales.length?'':' disabled')+'>'+L('撤销上一笔','Undo last sale')+'</button><button class="ts-b o" data-act="csv">'+L('导出库存 CSV','Export stock CSV')+'</button><button class="ts-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></aside></div></div>';
 var ta=$('#tsCsv'); if(ta&&S.csvDraft) ta.value=S.csvDraft; }
document.addEventListener('input',function(e){ if(e.target.id==='tsCsv'){ S.csvDraft=e.target.value; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-tray],[data-sell],[data-add],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.tray) S.tray=d.tray;
 else if(d.sell){ var x=it(d.sell); if(x.q<=0){ PX.toast(L('售罄了','Sold out')); return; } x.q--; S.sales.unshift({sku:x.sku,t:now(),p:x.p}); PX.toast(L('卖出 ','Sold ')+x.n+' · '+money(x.p)+(state(x)!=='ok'?L('（该补货了）',' (time to reorder)'):'')); }
 else if(d.add){ it(d.add).q+=5; PX.toast(L('补了 5 件','Restocked 5')); }
 else if(d.act==='sample'){ S.csvDraft=SAMPLE; }
 else if(d.act==='check'){ var t=($('#tsCsv').value||'').trim(); if(!t){ PX.toast(L('先粘贴 CSV 内容','Paste some CSV first')); return; } S.csvDraft=t; S.imp=1; if(!parse(t).n){ PX.toast(L('只有表头，没有数据行','Only a header, no data rows')); S.imp=null; return; } }
 else if(d.act==='apply'){ var n=0; parse(S.csvDraft||'').ok.forEach(function(o){ var x=it(o.sku); if(x){ x.n=o.n; x.t=o.t; x.q=o.q; x.p=o.p; x.r=o.r; } else S.items.push({sku:o.sku,n:o.n,t:o.t,q:o.q,p:o.p,r:o.r}); n++; }); S.imp=null; S.csvDraft=''; PX.toast(L('导入了 '+n+' 行','Imported '+n+' rows')); }
 else if(d.act==='cancel'){ S.imp=null; }
 else if(d.act==='undo'){ var s=S.sales.shift(),x2=it(s.sku); if(x2) x2.q++; PX.toast(L('已撤销，放回托盘','Undone—back on the tray')); }
 else if(d.act==='csv'){ var rows=[['sku','name','tray','qty','price','reorder',L('状态','status')]]; S.items.forEach(function(x){ rows.push([x.sku,x.n,x.t,x.q,x.p,x.r,{ok:L('正常','ok'),low:L('待补','low'),out:L('售罄','out')}[state(x)]]); }); PX.csv('traystock.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('库存、售出和导入都回到示例。','Stock, sales and imports return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
