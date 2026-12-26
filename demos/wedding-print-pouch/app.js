/* ProofPouch — one-off wedding photo delivery for a part-time photographer, no monthly subscription. Each booking is a photo-lab print envelope: the couple, the date, a one-off package, the deposit and the balance. Move each envelope through Shot → Culled → Edited → Delivered; delivery is held until the balance is paid. Delivered galleries stay open for 30 days and can be extended once for a one-off fee. New bookings need both names, a date and a deposit of at least 30%. Skip days, export CSV. Fictional couples; payments simulated. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var PK={half:{fee:3800,n:{zh:'半天纪实',en:'Half-day story'}},full:{fee:6800,n:{zh:'全天跟拍',en:'Full-day coverage'}},elope:{fee:2200,n:{zh:'小型登记照',en:'Elopement / registry'}}},EXT=300;
function seed(){ var e=function(id,a,b,d,pk,paid,step,del,ext){return {id:id,a:a,b:b,d:d,pk:pk,paid:paid,step:step,del:del,ext:ext};};
 return {day:100,sel:'e2',err:null,es:[
  e('e1',{zh:'林森',en:'Lin Sen'},{zh:'苏晴',en:'Su Qing'},62,'full',6800,3,70,0),
  e('e2',{zh:'周屿',en:'Zhou Yu'},{zh:'许诺',en:'Xu Nuo'},88,'half',1200,2,null,0),
  e('e3',{zh:'陈默',en:'Chen Mo'},{zh:'白露',en:'Bai Lu'},95,'elope',2200,1,null,0),
  e('e4',{zh:'王一',en:'Wang Yi'},{zh:'赵青',en:'Zhao Qing'},130,'full',2100,-1,null,0)]}; }
var st=PX.store('proofpouch',seed,1),S=st.s; function save(){ st.save(); }
function m(v){ return '¥'+Number(v).toLocaleString('en-US',{maximumFractionDigits:2}); }
function fee(e){ return PK[e.pk].fee+(e.ext?EXT:0); }
function bal(e){ return fee(e)-e.paid; }
function gLeft(e){ return e.del==null?null:(e.until!=null?e.until:e.del+30+(e.ext?30:0))-S.day; }
function STEPS(){ return [L('已拍摄','Shot'),L('已初选','Culled'),L('已精修','Edited'),L('已交付','Delivered')]; }
function errText(){ return {name:L('两位新人的名字都要填','Both names are required'),date:L('婚礼日期要是今天之后的天数','Wedding day must be after today'),dep:L('定金至少是套餐价的 30%，且不超过全款','Deposit must be at least 30% of the package and no more than the full fee'),hold:L('尾款还没结清，先收尾款再交付','Balance unpaid — collect it before delivering'),notyet:L('婚礼还没到，不能标记已拍摄','The wedding hasn’t happened yet — can’t mark it shot')}[S.err]||''; }
function paint(){ var SN=STEPS(),e=S.es.filter(function(x){return x.id===S.sel;})[0],booked=S.es.reduce(function(t,x){return t+fee(x);},0),got=S.es.reduce(function(t,x){return t+x.paid;},0);
 var env=S.es.length?S.es.map(function(x){ var g=gLeft(x); return '<button class="pp-env'+(x.id===S.sel?' sel':'')+(x.step===3?' done':'')+'" data-env="'+x.id+'"><span class="pp-lab">'+L('冲印袋','PRINTS')+'</span><b>'+PX.esc(tx(x.a))+' & '+PX.esc(tx(x.b))+'</b><span>'+L('第 '+x.d+' 天','Day '+x.d)+' · '+tx(PK[x.pk].n)+'</span><span class="pp-strip">'+SN.map(function(s,i){return '<i class="'+(i<=x.step?'on':'')+'"></i>';}).join('')+'</span>'+(bal(x)>0?'<span class="pp-due">'+L('尾款 ','Balance ')+m(bal(x))+'</span>':'<span class="pp-ok">'+L('已结清','Paid in full')+'</span>')+(g!=null?'<span class="pp-gl'+(g<=0?' x':'')+'">'+(g<=0?L('相册已关闭','Gallery closed'):L('相册还开 '+g+' 天','Gallery open '+g+' d'))+'</span>':'')+'</button>'; }).join(''):'<p class="pp-empty">'+L('还没有订单。','No bookings yet.')+'</p>';
 var card='';
 if(e){ var g=gLeft(e); card='<section class="pp-card"><h2>'+PX.esc(tx(e.a))+' & '+PX.esc(tx(e.b))+'</h2><dl><dt>'+L('婚礼日','Wedding day')+'</dt><dd>'+L('第 '+e.d+' 天','Day '+e.d)+(e.d>S.day?L('（还有 '+(e.d-S.day)+' 天）',' (in '+(e.d-S.day)+' d)'):'')+'</dd><dt>'+L('套餐（一次性）','Package (one-off)')+'</dt><dd>'+tx(PK[e.pk].n)+' '+m(PK[e.pk].fee)+'</dd>'+(e.ext?'<dt>'+L('相册延期','Gallery extension')+'</dt><dd>'+m(EXT)+'</dd>':'')+'<dt>'+L('已收','Received')+'</dt><dd>'+m(e.paid)+'</dd><dt>'+L('尾款','Balance')+'</dt><dd>'+m(bal(e))+'</dd></dl>'
  +'<ol class="pp-steps">'+SN.map(function(s,i){ return '<li class="'+(i<=e.step?'on':'')+(i===e.step+1?' next':'')+'">'+s+'</li>'; }).join('')+'</ol>'+(S.err?'<p class="pp-err" role="alert">'+errText()+'</p>':'')
  +'<div class="pp-btns">'+(e.step<3?'<button class="pp-b" data-act="step">'+L('推进到「','Move to “')+SN[e.step+1]+L('」','”')+'</button>':'')+(bal(e)>0?'<button class="pp-b o" data-act="pay">'+L('收尾款 ','Collect balance ')+m(bal(e))+L('（模拟）',' (simulated)')+'</button>':'')+(e.step===3&&!e.ext?'<button class="pp-b o" data-act="ext">'+L('相册延期 30 天 +','Extend gallery 30 d +')+m(EXT)+'</button>':'')+'</div>'
  +(g!=null?'<p class="pp-note">'+(g<=0?L('相册已于 '+(-g)+' 天前关闭。','Gallery closed '+(-g)+' day(s) ago.'):L('相册链接还开放 '+g+' 天。','Gallery link stays open '+g+' more day(s).'))+'</p>':'')+'<p class="pp-note">'+L('一次性收费：没有月费，交付后不再续费。','One-off pricing: no monthly fee, nothing recurring after delivery.')+'</p></section>'; }
 $('#app').innerHTML=PX.ribbon(L('演示：新人虚构，付款为模拟','Demo: fictional couples; payments are simulated'))
 +'<div class="pp-w"><header><h1>ProofPouch</h1><span>'+L('兼职婚礼摄影的低频交付：一单一个冲印袋，一次性收费，不搞订阅','Low-volume wedding delivery for a part-time photographer: one print envelope per job, one-off fees, no subscription')+'</span><div class="pp-day">'+L('第 '+S.day+' 天','Day '+S.day)+' <button class="pp-b o" data-act="d7">+7 '+L('天','days')+'</button></div></header>'
 +'<div class="pp-sum"><div><span>'+L('订单总额','Booked')+'</span><b>'+m(booked)+'</b></div><div><span>'+L('已收','Received')+'</span><b>'+m(got)+'</b></div><div><span>'+L('待收尾款','Balances due')+'</span><b>'+m(booked-got)+'</b></div></div>'
 +'<div class="pp-g"><section class="pp-box">'+env+'</section><div class="pp-side">'+card
 +'<section class="pp-add"><h2>'+L('新订单','New booking')+'</h2><div class="pp-row"><label>'+L('新人 A','Partner A')+'<input id="ppA" maxlength="10"></label><label>'+L('新人 B','Partner B')+'<input id="ppB" maxlength="10"></label></div><div class="pp-row"><label>'+L('婚礼日（第几天）','Wedding day (day no.)')+'<input id="ppD" inputmode="numeric" value="'+(S.day+60)+'"></label><label>'+L('套餐','Package')+'<select id="ppK">'+Object.keys(PK).map(function(k){return '<option value="'+k+'">'+tx(PK[k].n)+' '+m(PK[k].fee)+'</option>';}).join('')+'</select></label><label>'+L('定金','Deposit')+'<input id="ppP" inputmode="numeric" value="1200"></label></div><button class="pp-b" data-act="add">'+L('装一个新冲印袋','Make a new envelope')+'</button></section>'
 +'<div class="pp-btns"><button class="pp-b o" data-act="csv">'+L('导出订单 CSV','Export bookings CSV')+'</button><button class="pp-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-env],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,e=S.es.filter(function(x){return x.id===S.sel;})[0];
 if(d.env){ S.sel=d.env; S.err=null; }
 else if(d.act==='d7') S.day+=7;
 else if(d.act==='step'){ if(e.step===-1&&e.d>S.day) S.err='notyet'; else if(e.step===2&&bal(e)>0) S.err='hold'; else { e.step++; S.err=null; if(e.step===3){ e.del=S.day; PX.confetti(); } } }
 else if(d.act==='pay'){ e.paid=fee(e); S.err=null; PX.toast(L('尾款已收（模拟）','Balance collected (simulated)')); }
 else if(d.act==='ext'){ e.until=Math.max(S.day,e.del+30)+30;e.ext=1; PX.toast(L('相册延期 30 天，尾款 +¥'+EXT,'Gallery extended 30 days, +¥'+EXT+' due')); }
 else if(d.act==='add'){ var A=$('#ppA').value.trim(),B=$('#ppB').value.trim(),D=/^\d+$/.test($('#ppD').value.trim())?Number($('#ppD').value):NaN,K=$('#ppK').value,P=Number($('#ppP').value);
  if(!A||!B) S.err='name'; else if(!Number.isSafeInteger(D)||!(D>S.day)||D>1000000) S.err='date'; else if(!Number.isFinite(P)||Math.abs(P*100-Math.round(P*100))>1e-7||!(P>=PK[K].fee*.3&&P<=PK[K].fee)) S.err='dep';
  else { var id=PX.uid('e'); S.es.push({id:id,a:A,b:B,d:D,pk:K,paid:P,step:-1,del:null,ext:0}); S.sel=id; S.err=null; PX.toast(L('已收定金 ¥'+P+'（模拟）','Deposit ¥'+P+' received (simulated)')); } }
 else if(d.act==='csv'){ var SN=STEPS(); PX.csv('proofpouch-bookings.csv',[[L('新人','Couple'),L('婚礼日','Wedding day'),L('套餐','Package'),L('总价','Total'),L('已收','Received'),L('尾款','Balance'),L('进度','Stage')]].concat(S.es.map(function(x){ return [tx(x.a)+' & '+tx(x.b),x.d,tx(PK[x.pk].n),fee(x),x.paid,bal(x),x.step<0?L('待拍摄','Upcoming'):SN[x.step]]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('订单和日期回到示例。','Bookings and day return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
