/* MoveMeter — the quote is built line by line from an itemised inventory: volume decides how many trucks, plus floors without
   a lift and carry distance. Once the customer signs, the fixed price can only go down. On moving day an extra charge
   is accepted only for something that was not in the inventory, and only after the customer approves it. Fictional company. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CAP=15,TRUCK=480,M3=20,FLOOR=30,DIS=50;
function seed(){ return {err:null,xerr:null,draft:null,xd:null,signed:false,floors:3,
 it:[{id:'a',n:LL('双人床（需拆装）','Double bed (dismantle)'),v:2.5,dis:true},{id:'b',n:LL('三人沙发','Three-seat sofa'),v:2.2,dis:false},{id:'c',n:LL('纸箱 ×30','Boxes ×30'),v:3,dis:false},{id:'d',n:LL('冰箱','Fridge'),v:1.2,dis:false}],
 ex:[]}; }
var st=PX.store('movemeter',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function vol(){ return Math.round(S.it.reduce(function(a,x){ return a+x.v; },0)*10)/10; }
function trucks(){ return Math.max(1,Math.ceil(vol()/CAP)); }
function lines(){ var v=vol(); return [[LL(trucks()+' 辆车 × ¥'+TRUCK,trucks()+(trucks()>1?' trucks':' truck')+' × ¥'+TRUCK),trucks()*TRUCK],[LL(v+' 方 × ¥'+M3,v+' m³ × ¥'+M3),Math.round(v*M3)],[LL('无电梯 '+S.floors+' 层 × ¥'+FLOOR,S.floors+' floors without lift × ¥'+FLOOR),S.floors*FLOOR],[LL('拆装 '+S.it.filter(function(x){ return x.dis; }).length+' 件 × ¥'+DIS,'Dismantling '+S.it.filter(function(x){ return x.dis; }).length+' × ¥'+DIS),S.it.filter(function(x){ return x.dis; }).length*DIS]]; }
function quote(){ return lines().reduce(function(a,x){ return a+x[1]; },0); }
function extra(){ return S.ex.filter(function(x){ return x.ok; }).reduce(function(a,x){ return a+x.amt; },0); }
function meter(){ var q=S.signed?S.q:quote(),tot=q+extra();
 return '<svg viewBox="0 0 400 200" class="dd-svg" role="img" aria-label="'+L('计价器 ¥'+tot,'Meter ¥'+tot)+'"><rect x="20" y="20" width="360" height="160" rx="20" fill="#16302C"/><rect x="44" y="46" width="312" height="80" rx="10" fill="#0B1F1C"/><text x="340" y="106" text-anchor="end" font-size="52" font-family="monospace" font-weight="700" fill="#5EEAD4">¥'+tot+'</text>'
 +'<rect x="44" y="140" width="'+Math.min(312,trucks()*104-8)+'" height="24" rx="6" fill="#0F766E"/>'+'<circle cx="370" cy="36" r="8" fill="'+(S.signed?'#F59E0B':'#5EEAD4')+'"/></svg>'; }
function paint(){ var dr=S.draft||{},xd=S.xd||{};
 $('#app').innerHTML=PX.ribbon(L('搬家公司与价格为虚构示例','The moving company and prices are fictional'))+'<div class="dd-wrap"><header class="dd-h"><h1>MoveMeter</h1><p>'+L('报价按物品清单一行行算：总方数决定几辆车，再加无电梯楼层和拆装。顾客签字后是一口价，只减不加；搬家当天要加钱，只能是清单里没有的东西，而且要顾客当场同意。','The quote is built line by line from the inventory: total volume decides the number of trucks, plus floors without a lift and dismantling. After the customer signs it is a fixed price that can only go down; on moving day, extra charges only apply to things missing from the inventory, and only with the customer\'s approval.')+'</p></header>'
 +'<div class="dd-kpi"><div><b>'+vol()+' m³</b><span>'+L('总方数','Total volume')+'</span></div><div><b>'+trucks()+'</b><span>'+L('车数','Trucks')+'</span></div><div><b>'+(S.signed?L('已签','Signed'):L('未签','Not signed'))+'</b><span>'+L('一口价','Fixed price')+'</span></div></div>'
 +'<div class="dd-main"><section class="dd-card">'+meter()+'<ul class="dd-list">'+(S.signed?'<li><b>'+L('签字一口价','Signed fixed price')+'</b><span>¥'+S.q+'</span></li>':lines().map(function(x){ return '<li><b>'+T(x[0])+'</b><span>¥'+x[1]+'</span></li>'; }).join(''))+S.ex.map(function(x){ return '<li class="'+(x.ok?'':'bad')+'"><b>'+esc(tx(x.n))+'</b><span>'+(x.ok?'+¥'+x.amt:L('拒绝 · ','Refused · ')+T(x.why))+'</span></li>'; }).join('')+'</ul>'
 +(S.signed?'':'<div class="dd-row"><label class="dd-fl">'+L('无电梯楼层','Floors without lift')+'<select id="fl">'+[0,1,2,3,4,5,6].map(function(n){ return '<option'+(n===S.floors?' selected':'')+'>'+n+'</option>'; }).join('')+'</select></label><button class="dd-b" data-act="sign">'+L('顾客签字确认 ¥'+quote(),'Customer signs ¥'+quote())+'</button></div>')+'</section>'
 +'<section class="dd-card">'+(S.signed?'<h2>'+L('搬家当天加价','Moving-day extra')+'</h2><form id="xf" class="dd-form" novalidate><label>'+L('加什么','What for')+'<input id="x-n" maxlength="20" value="'+esc(xd.n||'')+'"></label><div class="dd-two"><label>'+L('金额 ¥','Amount ¥')+'<input id="x-a" inputmode="numeric" value="'+esc(xd.a||'')+'"></label><label>'+L('清单里有吗','In the inventory?')+'<select id="x-i"><option value="0">'+L('没有，新增物品','No, new item')+'</option><option value="1"'+(xd.i==='1'?' selected':'')+'>'+L('有，已在清单','Yes, already listed')+'</option></select></label></div><label class="dd-chk"><input type="checkbox" id="x-c"'+(xd.c?' checked':'')+'> '+L('顾客当场同意','Customer approves on the spot')+'</label><button class="dd-b">'+L('提交加价','Submit extra')+'</button></form>'+(S.xerr?'<p class="dd-err" role="alert">'+T(S.xerr)+'</p>':'')
 :'<h2>'+L('物品清单','Inventory')+'</h2><form id="if" class="dd-form" novalidate><label>'+L('物品','Item')+'<input id="i-n" maxlength="20" value="'+esc(dr.n||'')+'"></label><div class="dd-two"><label>'+L('体积 m³','Volume m³')+'<input id="i-v" inputmode="decimal" value="'+esc(dr.v||'')+'"></label><label class="dd-chk"><input type="checkbox" id="i-d"'+(dr.d?' checked':'')+'> '+L('需拆装','Needs dismantling')+'</label></div><button class="dd-b">'+L('加入清单','Add to inventory')+'</button></form>'+(S.err?'<p class="dd-err" role="alert">'+T(S.err)+'</p>':''))
 +(S.it.length?'<ol class="dd-log">'+S.it.map(function(x){ return '<li><b>'+esc(tx(x.n))+'</b><span>'+x.v+' m³'+(x.dis?' · '+L('拆装','dismantle'):'')+'</span>'+(S.signed?'':'<button class="dd-lk" data-del="'+x.id+'">'+L('删除','Delete')+'</button>')+'</li>'; }).join('')+'</ol>':'<p class="dd-note">'+L('清单是空的。','The inventory is empty.')+'</p>')+'</section></div>'
 +'<div class="dd-foot"><button class="dd-b o" data-act="csv">'+L('导出报价单 CSV','Export quote CSV')+'</button><button class="dd-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='if'&&id!=='xf') return; e.preventDefault();
 if(id==='if'){ var n=$('#i-n').value.trim(),vs=$('#i-v').value.trim(),v=+vs,d=$('#i-d').checked; S.draft={n:n,v:vs,d:d};
  if(n.length<2) S.err=LL('写一下物品名','Enter the item');
  else if(!vs||!Number.isFinite(v)||v<0.1||v>20||Math.abs(v*10-Math.round(v*10))>1e-9) S.err=LL('体积填 0.1–20 m³，按 0.1 一档','Volume must be 0.1–20 m³ in 0.1 steps');
  else if(S.it.length>=20) S.err=LL('清单最多 20 项','Up to 20 items');
  else { S.it.push({id:PX.uid(),n:n,v:Math.round(v*10)/10,dis:d}); S.err=null; S.draft=null; }
 } else { var xn=$('#x-n').value.trim(),as=$('#x-a').value.trim(),a=+as,inl=$('#x-i').value==='1',c=$('#x-c').checked,why=null; S.xd={n:xn,a:as,i:inl?'1':'0',c:c};
  if(xn.length<2||!as||!Number.isFinite(a)||a<1||a>5000||Math.abs(a*100-Math.round(a*100))>1e-7){ S.xerr=LL('写清加什么，金额 1–5000','Describe the extra and enter ¥1–5000'); save(); paint(); return; }
  var same=function(n){return String(n).trim().toLowerCase()===xn.trim().toLowerCase();};
  if(inl||S.it.some(function(x){return typeof x.n==='string'?same(x.n):same(x.n.zh)||same(x.n.en);})) why=LL('清单里已有，一口价已包含','Already in the inventory — covered by the fixed price');
  else if(S.ex.some(function(x){return x.ok&&same(tx(x.n));})) why=LL('该新增项目已计费，不能重复加价','This extra is already charged; no duplicate fee');
  else if(!c) why=LL('顾客没同意','Customer did not approve');
  S.ex.push({n:xn,amt:a,ok:!why,why:why}); S.xerr=why; if(!why){ S.xd=null; PX.toast(L('已加入','Added')); } }
 save(); paint(); });
document.addEventListener('change',function(e){ if(e.target.id==='fl'){ S.floors=+e.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.del){ S.it=S.it.filter(function(x){ return x.id!==d.del; }); save(); paint(); return; }
 if(d.act==='sign'){ if(!S.it.length){ S.err=LL('清单是空的，先加物品','The inventory is empty — add items first'); save(); paint(); return; } var q=quote(); PX.confirm(L('签字确认 ¥'+q+'？','Sign for ¥'+q+'?'),L('签字后是一口价，只减不加。','After signing the price is fixed and can only go down.'),L('签字','Sign'),function(){ S.signed=true; S.q=q; S.err=null; save(); paint(); }); return; }
 if(d.act==='csv'){ var rows=[[L('项目','Line'),L('金额','Amount'),L('备注','Note')]]; lines().forEach(function(x){ rows.push([T(x[0]),x[1],'']); }); S.ex.forEach(function(x){ rows.push([tx(x.n),x.ok?x.amt:0,x.ok?L('当天加价','Moving-day extra'):T(x.why)]); }); rows.push([L('合计','Total'),(S.signed?S.q:quote())+extra(),S.signed?L('已签一口价','Signed fixed price'):'']); PX.csv('movemeter-quote.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('清单和报价回到示例。','Inventory and quote return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.xerr=null; paint(); }); paint();
})();
