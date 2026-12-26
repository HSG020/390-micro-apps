/* HelmetFit — an e-bike helmet counter. Measure the head, the size is picked from the circumference, and the sale
   only goes through after three fit checks: two fingers above the eyebrows, two fingers under the strap, no wobble
   when shaking the head. Only helmets labelled with the GB 811-2022 standard are stocked. Fictional shop. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SZ=[{s:'S',a:52,b:55},{s:'M',a:55,b:58},{s:'L',a:58,b:61},{s:'XL',a:61,b:64}],PRICE=89;
function seed(){ return {cm:'',sz:null,err:null,stock:{S:2,M:3,L:1,XL:0},log:[{cm:57,s:'M',ok:1},{cm:63,s:'XL',ok:0,why:LL('XL 缺货，登记到货通知','XL out of stock; added to the restock list')}]}; }
var st=PX.store('helmetfit',seed,1),S=st.s; function save(){ st.save(); }
function size(cm){ for(var i=0;i<SZ.length;i++) if(cm>=SZ[i].a&&cm<SZ[i].b) return SZ[i].s; return cm>=64&&cm<=64?'XL':null; }
function head(){ var i=S.sz?['S','M','L','XL'].indexOf(S.sz):-1,r=48+(i<0?1:i)*4; return '<svg viewBox="0 0 300 200" class="qh-svg" role="img" aria-label="'+(S.sz?L('推荐 '+S.sz+' 码','Suggested size '+S.sz):L('还没量头围','Head not measured'))+'"><rect width="300" height="200" fill="#F3E6DA"/><ellipse cx="150" cy="120" rx="50" ry="60" fill="#F5D0B0" stroke="#26180E" stroke-width="2"/>'
 +(S.sz?'<path d="M'+(150-r-4)+' 112 A'+(r+4)+' '+(r+2)+' 0 0 1 '+(150+r+4)+' 112 Z" fill="#EA580C" stroke="#26180E" stroke-width="3"/><line x1="'+(150-r)+'" y1="112" x2="128" y2="172" stroke="#26180E" stroke-width="3"/><line x1="'+(150+r)+'" y1="112" x2="172" y2="172" stroke="#26180E" stroke-width="3"/><text x="150" y="96" font-size="18" font-weight="700" text-anchor="middle" fill="#fff">'+S.sz+'</text>':'<path d="M100 120 Q150 40 200 120" fill="none" stroke="#26180E" stroke-dasharray="5 4" stroke-width="2"/>')
 +'<circle cx="132" cy="128" r="4" fill="#26180E"/><circle cx="168" cy="128" r="4" fill="#26180E"/></svg>'; }
function paint(){
 $('#app').innerHTML=PX.ribbon(L('门店和顾客均为虚构，价格只是模拟','Fictional shop and customers; prices are simulated'))+'<div class="qh-wrap"><header class="qh-h"><h1>HelmetFit</h1><p>'+L('先用软尺量眉上一圈的头围，按头围自动选码；戴上后做三项检查：帽檐在眉毛上两指、下巴带下能塞两指、用力摇头不晃，三项都过才卖。只进标有 GB 811-2022 标准的电动自行车头盔。','Measure around the head just above the brows and the size is picked from the circumference. Then three fit checks: the brim two fingers above the eyebrows, two fingers under the chin strap, no wobble on a hard head shake. Only helmets labelled GB 811-2022 are stocked.')+'</p></header>'
 +'<div class="qh-kpi"><div><b>'+S.log.filter(function(x){ return x.ok; }).length+'</b><span>'+L('已售出','Sold')+'</span></div><div><b>'+Object.keys(S.stock).reduce(function(a,k){ return a+S.stock[k]; },0)+'</b><span>'+L('库存','In stock')+'</span></div><div class="'+(S.stock.XL?'':'bad')+'"><b>'+Object.keys(S.stock).filter(function(k){ return !S.stock[k]; }).join(' ')+'</b><span>'+L('缺货码','Out of stock')+'</span></div></div>'
 +'<div class="qh-main"><section class="qh-card">'+head()+'<ul class="qh-stock">'+SZ.map(function(z){ return '<li class="'+(S.sz===z.s?'on':'')+(S.stock[z.s]?'':' out')+'">'+z.s+' '+z.a+'–'+z.b+'<br>'+L('剩 '+S.stock[z.s],'left '+S.stock[z.s])+'</li>'; }).join('')+'</ul><button class="qh-b o" data-act="restock">'+L('到货：每个码补 2 顶','Restock: +2 of each size')+'</button></section>'
 +'<section class="qh-card"><h2>'+L('量头围试戴','Measure and fit')+'</h2><form id="mf" class="qh-form" novalidate><label>'+L('头围 cm','Head circumference cm')+'<input id="m-c" inputmode="decimal" maxlength="5" value="'+esc(S.cm)+'"></label><button class="qh-b o">'+L('选码','Pick size')+'</button></form>'
 +(S.sz?'<form id="ff" class="qh-form" novalidate><div class="qh-chk"><label><input type="checkbox" id="f-1">'+L('帽檐在眉毛上两指','Brim two fingers above the eyebrows')+'</label><label><input type="checkbox" id="f-2">'+L('下巴带下能塞两指，不更松','Two fingers fit under the strap, no more')+'</label><label><input type="checkbox" id="f-3">'+L('用力摇头不晃动','No wobble on a hard shake')+'</label><label><input type="checkbox" id="f-4">'+L('内衬标签有 GB 811-2022','Liner label shows GB 811-2022')+'</label></div><button class="qh-b">'+L('试戴合格，售出 ¥'+PRICE+'（模拟）','Fit passed — sell ¥'+PRICE+' (simulated)')+'</button></form>':'')+(S.err?'<p class="qh-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('记录','Log')+'</h2>'+(S.log.length?'<ol class="qh-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.ok?'':'bad')+'"><b>'+L('头围 '+x.cm+' cm · '+x.s+' 码','Head '+x.cm+' cm · size '+x.s)+'</b><span>'+(x.ok?L('试戴合格，已售出','Fit passed, sold'):T(x.why))+'</span></li>'; }).join('')+'</ol>':'<p class="qh-note">'+L('还没有记录。','No records yet.')+'</p>')+'</section></div>'
 +'<div class="qh-foot"><button class="qh-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="qh-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='mf'&&id!=='ff') return; e.preventDefault();
 if(id==='mf'){ var v=$('#m-c').value.trim(),cm=+v; S.cm=v;
  if(!v||isNaN(cm)) { S.err=LL('请填头围数字','Enter the circumference as a number'); S.sz=null; }
  else if(cm<52||cm>64){ S.err=LL('头围 52–64 cm 之外，店里没有合适的码','Outside 52–64 cm: no size fits here'); S.sz=null; }
  else { var s=cm>=64?'XL':size(cm); if(!S.stock[s]){ S.log.push({cm:cm,s:s,ok:0,why:LL(s+' 缺货，登记到货通知',s+' out of stock; added to the restock list')}); S.err=LL(s+' 码缺货，不能拿别的码凑合',s+' is out of stock — no fitting a different size'); S.sz=null; } else { S.sz=s; S.err=null; } }
  save(); paint(); return; }
 if(!$('#f-1').checked||!$('#f-2').checked||!$('#f-3').checked) S.err=LL('三项佩戴检查都要过','All three fit checks must pass');
 else if(!$('#f-4').checked) S.err=LL('没有 GB 811-2022 标识的头盔不卖','No GB 811-2022 label, no sale');
 else { S.stock[S.sz]--; S.log.push({cm:+S.cm,s:S.sz,ok:1}); S.sz=null; S.cm=''; S.err=null; PX.toast(L('已售出（模拟）','Sold (simulated)')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='restock'){ Object.keys(S.stock).forEach(function(k){ S.stock[k]+=2; }); S.err=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('头围 cm','Head cm'),L('尺码','Size'),L('结果','Result')]]; S.log.forEach(function(x){ rows.push([x.cm,x.s,x.ok?L('售出','Sold'):T(x.why)]); }); PX.csv('helmetfit-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('库存和记录回到示例。','Stock and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
