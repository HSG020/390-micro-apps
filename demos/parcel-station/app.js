/* ParcelShelf — a community parcel station. Check-in records the last four digits of the tracking number and the phone,
   puts the parcel on a free slot (shelves A–C, 5 slots each) and issues a pick-up code. Pick-up needs the code and the
   phone ending. Days 1–3 are free; from day 4 the posted fee is ¥0.5 a day, capped at ¥3 (simulated), and nothing is
   charged that is not on the board. Parcels left 7 days are returned to the sender. Fictional station. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var FREE=3,RATE=0.5,CAP=3,RET=7,ROWS=['A','B','C'];
function seed(){ return {day:12,err:null,perr:null,draft:null,n:1031,
 p:[{c:'A-2-1027',tr:'8831',ph:'4410',d:11},{c:'B-4-1028',tr:'2290',ph:'7713',d:7},{c:'C-1-1030',tr:'6602',ph:'0915',d:4}],
 log:[{c:'A-1-1025',ph:'5521',d:9,out:10,fee:0,r:'ok'},{c:'B-2-1020',ph:'3308',d:3,out:10,fee:0,r:'ret'}]}; }
var st=PX.store('parcelshelf',seed,1),S=st.s; function save(){ st.save(); }
function slot(c){ return c.split('-').slice(0,2).join('-'); }
function freeSlot(){ for(var r=0;r<3;r++) for(var k=1;k<=5;k++){ var s=ROWS[r]+'-'+k; if(!S.p.some(function(x){ return slot(x.c)===s; })) return s; } return null; }
function fee(x){ var over=S.day-x.d-FREE+1; return over>0?Math.min(CAP,over*RATE):0; }
function shelf(){ var h='<svg viewBox="0 0 400 200" class="wp-svg" role="img" aria-label="'+L('货架 '+S.p.length+' / 15 件','Shelf: '+S.p.length+' of 15')+'"><rect width="400" height="200" fill="#F5E9DC"/>';
 ROWS.forEach(function(r,i){ var y=20+i*60; h+='<rect x="20" y="'+(y+46)+'" width="360" height="6" fill="#2A1C12"/><text x="8" y="'+(y+36)+'" font-size="15" font-weight="700" fill="#2A1C12">'+r+'</text>';
  for(var k=1;k<=5;k++){ var x=40+(k-1)*68,p=S.p.filter(function(z){ return slot(z.c)===r+'-'+k; })[0];
   if(p){ var age=S.day-p.d; h+='<rect x="'+x+'" y="'+(y+8)+'" width="56" height="38" rx="4" fill="'+(age>=RET?'#DC2626':age>=FREE?'#F59E0B':'#C08457')+'"/><text x="'+(x+28)+'" y="'+(y+32)+'" font-size="14" text-anchor="middle" fill="#fff">'+p.c.split('-')[2]+'</text>'; }
   else h+='<rect x="'+x+'" y="'+(y+8)+'" width="56" height="38" rx="4" fill="none" stroke="#C9B8A6" stroke-dasharray="4 3"/>'; } });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},late=S.p.filter(function(x){ return S.day-x.d>=RET; }).length;
 $('#app').innerHTML=PX.ribbon(L('驿站为虚构示例，保管费只是模拟、不收真钱','A fictional station; storage fees are simulated, no money is taken'))+'<div class="wp-wrap"><header class="wp-h"><h1>ParcelShelf</h1><p>'+L('入库时登记运单后四位和手机后四位，自动放到空货位并生成取件码；取件要报取件码和手机尾号。前 3 天免费，第 4 天起按价目牌每天 ¥0.5、最多 ¥3（模拟），价目牌外一分不收；放满 7 天退回寄件人。','Check-in records the last four of the tracking number and phone, places the parcel on a free slot and issues a pick-up code; pick-up needs the code and phone ending. Days 1–3 are free; from day 4 the posted fee is ¥0.5 a day up to ¥3 (simulated), with nothing beyond the board; after 7 days the parcel goes back to the sender.')+'</p></header>'
 +'<div class="wp-kpi"><div><b>'+S.p.length+' / 15</b><span>'+L('在架','On the shelf')+'</span></div><div><b>'+S.p.filter(function(x){ return fee(x)>0; }).length+'</b><span>'+L('已超免费期','Past free days')+'</span></div><div class="'+(late?'bad':'')+'"><b>'+late+'</b><span>'+L('满 7 天待退回','Due for return')+'</span></div></div>'
 +'<div class="wp-main"><section class="wp-card">'+shelf()+'<p class="wp-board">'+L('价目牌：前 3 天免费 · 之后 ¥0.5/天 · 封顶 ¥3 · 满 7 天退回','Price board: 3 days free · then ¥0.5/day · max ¥3 · returned after 7 days')+'</p><div class="wp-row"><b>'+L('第 '+S.day+' 天','Day '+S.day)+'</b><button class="wp-b o" data-act="day">'+L('过一天','Next day')+'</button><button class="wp-b o" data-act="ret"'+(late?'':' disabled')+'>'+L('退回满 7 天的','Return 7-day parcels')+'</button></div>'
 +'<h2>'+L('取件','Pick-up')+'</h2><form id="pf" class="wp-form" novalidate><div class="wp-two"><label>'+L('取件码','Pick-up code')+'<input id="p-c" maxlength="9" placeholder="A-2-1027"></label><label>'+L('手机后四位','Last 4 phone digits')+'<input id="p-p" inputmode="numeric" maxlength="4"></label></div><button class="wp-b">'+L('核对取件','Verify and hand over')+'</button></form>'+(S.perr?'<p class="wp-err" role="alert">'+T(S.perr)+'</p>':'')
 +'<h2>'+L('在架包裹','On the shelf')+'</h2>'+(S.p.length?'<ul class="wp-list">'+S.p.map(function(x){ var a=S.day-x.d; return '<li class="'+(a>=RET?'bad':'')+'"><b>'+x.c+'</b><span>'+L('运单尾号 '+x.tr+' · 放了 '+a+' 天 · '+(fee(x)?'保管费 ¥'+fee(x).toFixed(1):'免费'),'tracking …'+x.tr+' · '+a+(a===1?' day':' days')+' · '+(fee(x)?'fee ¥'+fee(x).toFixed(1):'free'))+'</span></li>'; }).join('')+'</ul>':'<p class="wp-note">'+L('货架空了。','The shelf is empty.')+'</p>')+'</section>'
 +'<section class="wp-card"><h2>'+L('入库','Check in')+'</h2><form id="cf" class="wp-form" novalidate><div class="wp-two"><label>'+L('运单后四位','Last 4 of tracking')+'<input id="c-t" maxlength="4" value="'+esc(dr.t||'')+'"></label><label>'+L('收件手机后四位','Recipient phone last 4')+'<input id="c-p" inputmode="numeric" maxlength="4" value="'+esc(dr.p||'')+'"></label></div><button class="wp-b">'+L('上架','Put on shelf')+'</button></form>'+(S.err?'<p class="wp-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('出库记录','Out log')+'</h2>'+(S.log.length?'<ol class="wp-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.r==='ret'?'bad':'')+'"><b>'+x.c+' · '+(x.r==='ret'?L('退回寄件人','Returned to sender'):L('已取','Picked up'))+'</b><span>'+L('第 '+x.d+' 天入库，第 '+x.out+' 天出库'+(x.r==='ok'?' · '+(x.fee?'保管费 ¥'+x.fee.toFixed(1)+'（模拟）':'免费'):''),'in day '+x.d+', out day '+x.out+(x.r==='ok'?' · '+(x.fee?'fee ¥'+x.fee.toFixed(1)+' (simulated)':'free'):''))+'</span></li>'; }).join('')+'</ol>':'<p class="wp-note">'+L('还没有出库记录。','No parcels out yet.')+'</p>')+'</section></div>'
 +'<div class="wp-foot"><button class="wp-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="wp-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='cf'&&id!=='pf') return; e.preventDefault();
 if(id==='cf'){ var t=$('#c-t').value.trim(),p=$('#c-p').value.trim(),s=freeSlot(); S.draft={t:t,p:p};
  if(!/^\d{4}$/.test(t)) S.err=LL('运单后四位要 4 个数字','Enter four tracking digits');
  else if(!/^\d{4}$/.test(p)) S.err=LL('手机后四位要 4 个数字','Enter four phone digits');
  else if(S.p.some(function(x){ return x.tr===t&&x.ph===p; })) S.err=LL('这个包裹已经在架上','That parcel is already on the shelf');
  else if(!s) S.err=LL('货架满了，先处理在架包裹','The shelf is full');
  else { S.n++; var c=s+'-'+S.n; S.p.push({c:c,tr:t,ph:p,d:S.day}); S.err=null; S.draft=null; PX.toast(L('取件码 '+c,'Pick-up code '+c)); } }
 else { var c2=$('#p-c').value.trim().toUpperCase(),p2=$('#p-p').value.trim(),x=S.p.filter(function(z){ return z.c===c2; })[0];
  if(!x) S.perr=LL('没有这个取件码','No parcel with that code');
  else if(x.ph!==p2) S.perr=LL('手机尾号对不上，不能交给你','Phone ending does not match; cannot hand over');
  else if(S.day-x.d>=RET) S.perr=LL('包裹已满 7 天，待退回寄件人，不能取件','This parcel is due for return after 7 days and cannot be collected');
  else { var f=fee(x); S.p=S.p.filter(function(z){ return z!==x; }); S.log.push({c:x.c,ph:x.ph,d:x.d,out:S.day,fee:f,r:'ok'}); S.perr=null; PX.toast(f?L('收保管费 ¥'+f.toFixed(1)+'（模拟）','Fee ¥'+f.toFixed(1)+' (simulated)'):L('免费取走','Collected free')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.act==='day'){ S.day++; save(); paint(); return; }
 if(d.act==='ret'){ S.p.filter(function(x){ return S.day-x.d>=RET; }).forEach(function(x){ S.log.push({c:x.c,ph:x.ph,d:x.d,out:S.day,fee:0,r:'ret'}); }); S.p=S.p.filter(function(x){ return S.day-x.d<RET; }); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('取件码','Code'),L('手机尾号','Phone'),L('入库天','In day'),L('出库天','Out day'),L('结果','Result'),L('保管费（模拟）','Fee (simulated)')]]; S.log.forEach(function(x){ rows.push([x.c,x.ph,x.d,x.out,x.r==='ret'?L('退回','Returned'):L('已取','Picked up'),x.fee.toFixed(1)]); }); PX.csv('parcelshelf-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('货架和记录回到示例。','The shelf and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.perr=null; paint(); }); paint();
})();
