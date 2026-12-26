/* ChangeSlip — renovation change orders as a carbon-copy triplicate pad. The top (white) sheet is the order being written: room, add/remove items with qty × unit price, photo note (simulated), reason; the pink (client) and yellow (site) copies show underneath, offset like real carbonless paper. Client signs on a canvas; signed orders are locked and stamped; running contract total = base + approved changes; export CSV. All data fictional. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var BASE=86000;
function seed(){ return {orders:[
 {id:'CO-001',room:'kitchen',reason:L('业主想把吊柜加高到顶','Client wants wall cabinets to the ceiling'),items:[{n:L('吊柜加高 30cm','Raise wall cabinets 30cm'),q:3.2,u:680,add:1},{n:L('取消原装饰线','Drop original trim'),q:1,u:420,add:0}],sig:'Zhou',at:'2026-10-14',state:'signed'},
 {id:'CO-002',room:'bath',reason:L('拆除后发现防水层老化','Old waterproofing found after demolition'),items:[{n:L('卫生间防水重做','Redo bathroom waterproofing'),q:6.5,u:160,add:1},{n:L('闭水试验 48h','48h flood test'),q:1,u:0,add:1}],sig:'',at:'2026-10-19',state:'draft'}],cur:1}; }
var st=PX.store('changeslip',seed,1),S=st.s; function save(){ st.save(); }
var ROOM=function(k){ return {kitchen:L('厨房','Kitchen'),bath:L('卫生间','Bathroom'),living:L('客厅','Living room'),bed:L('卧室','Bedroom')}[k]; };
function lineValue(i){return (i.add?1:-1)*Math.round((i.q*i.u+Number.EPSILON)*100)/100;}
function sum(o){return o.items.reduce(function(a,i){return a+Math.round(lineValue(i)*100);},0)/100;}
function money(n){ return (n<0?'−':'')+L('¥','¥')+Math.abs(Math.round(n*100)/100).toLocaleString(undefined,{minimumFractionDigits:Number.isInteger(Math.round(n*100)/100)?0:2,maximumFractionDigits:2}); }
function approved(){ return S.orders.filter(function(o){return o.state==='signed';}).reduce(function(a,o){return a+sum(o);},0); }
function cur(){ return S.orders[S.cur]; }
function sheet(o,copy){ var lock=o.state!=='draft'||copy;
 return '<div class="cs-sheet '+(copy||'top')+'"><div class="cs-hd"><b>'+L('装修变更单','CHANGE ORDER')+'</b><span>No. '+esc(o.id)+'</span><span class="cs-cp">'+(copy==='pink'?L('业主联','CLIENT COPY'):copy==='yel'?L('工地联','SITE COPY'):L('存根联','OFFICE'))+'</span></div>'
 +'<div class="cs-row"><label>'+L('位置','Room')+'</label>'+(lock?'<span>'+ROOM(o.room)+'</span>':'<select data-f="room">'+['kitchen','bath','living','bed'].map(function(k){return '<option value="'+k+'"'+(k===o.room?' selected':'')+'>'+ROOM(k)+'</option>';}).join('')+'</select>')+'<label>'+L('日期','Date')+'</label><span>'+esc(o.at)+'</span></div>'
 +'<div class="cs-row"><label>'+L('原因','Reason')+'</label>'+(lock?'<span data-noi18n>'+esc(o.reason)+'</span>':'<input data-f="reason" data-noi18n value="'+esc(o.reason)+'" maxlength="60">')+'</div>'
 +(!copy?'<p class="cs-table-hint">'+L('左右滑动可编辑单价并查看小计','Scroll sideways to edit unit prices and view line totals')+'</p>':'')
 +'<div class="cs-table-scroll"'+(!copy?' role="region" tabindex="0" aria-label="'+L('增减项明细（可横向滚动）','Change order lines (scroll horizontally)')+'"':'')+'><table class="cs-t"><thead><tr><th>'+L('增/减','+/−')+'</th><th>'+L('项目','Item')+'</th><th>'+L('数量','Qty')+'</th><th>'+L('单价','Unit')+'</th><th>'+L('小计','Line')+'</th>'+(lock?'':'<th></th>')+'</tr></thead><tbody>'
 +(o.items.length?o.items.map(function(it,i){ var line=lineValue(it); return '<tr><td>'+(lock?(it.add?'＋':'－'):'<button class="cs-pm'+(it.add?'':' neg')+'" data-tg="'+i+'">'+(it.add?'＋':'－')+'</button>')+'</td><td>'+(lock?'<span data-noi18n>'+esc(it.n)+'</span>':'<input data-i="'+i+'" data-k="n" data-noi18n value="'+esc(it.n)+'">')+'</td><td>'+(lock?it.q:'<input type="number" min="0" step="0.01" data-i="'+i+'" data-k="q" value="'+it.q+'">')+'</td><td>'+(lock?it.u:'<input type="number" min="0" step="0.01" data-i="'+i+'" data-k="u" value="'+it.u+'">')+'</td><td class="'+(line<0?'neg':'')+'">'+money(line)+'</td>'+(lock?'':'<td><button class="cs-x" data-del="'+i+'" aria-label="'+L('删除','Delete')+'">×</button></td>')+'</tr>'; }).join(''):'<tr><td colspan="6" class="cs-empty">'+L('还没有项目，点「加一行」开始','No lines yet — tap “Add line”')+'</td></tr>')
 +'</tbody></table></div>'
 +'<div class="cs-tot">'+L('本单合计 ','This order ')+'<b class="'+(sum(o)<0?'neg':'')+'">'+money(sum(o))+'</b></div>'
 +(o.signature?signatureMarkup(o):'')+(o.state==='signed'?'<div class="cs-stamp">'+L('业主已签 ','SIGNED ')+esc(o.sig)+'</div>':o.state==='void'?'<div class="cs-stamp void">'+L('已作废','VOID')+'</div>':'')+'</div>'; }
function paint(){ var o=cur();
 $('#app').innerHTML=PX.ribbon(L('签名与拍照为浏览器内模拟，不上传','Signature & photo are simulated locally, nothing uploaded'))
 +'<div class="cs-w"><header class="cs-top"><div><h1>ChangeSlip</h1><span>'+L('装修增项 / 减项变更单 · 三联复写','Renovation change orders · carbonless triplicate')+'</span></div>'
 +'<div class="cs-sum"><div><small>'+L('原合同','Base contract')+'</small><b>'+money(BASE)+'</b></div><div><small>'+L('已签变更','Signed changes')+'</small><b class="'+(approved()<0?'neg':'')+'">'+money(approved())+'</b></div><div><small>'+L('当前总价','Current total')+'</small><b>'+money(BASE+approved())+'</b></div></div></header>'
 +'<div class="cs-g"><aside class="cs-pad"><div class="cs-spine">'+L('单据簿','ORDER BOOK')+'</div>'+S.orders.map(function(x,i){ return '<button class="cs-tab'+(i===S.cur?' on':'')+' '+x.state+'" data-pick="'+i+'"><b>'+esc(x.id)+'</b><span>'+ROOM(x.room)+' · '+money(sum(x))+'</span><em>'+({draft:L('草稿','Draft'),signed:L('已签','Signed'),void:L('作废','Void')})[x.state]+'</em></button>'; }).join('')+'<button class="cs-new" data-act="new">＋ '+L('新变更单','New order')+'</button></aside>'
 +'<main class="cs-stack">'+(o?sheet(o,'yel')+sheet(o,'pink')+sheet(o,''):'<div class="cs-sheet top cs-empty">'+L('单据簿是空的，点「新变更单」','The book is empty — create a new order')+'</div>')+'</main>'
 +'<aside class="cs-act">'+(o&&o.state==='draft'?'<button class="cs-b" data-act="add">'+L('加一行','Add line')+'</button><button class="cs-b o" data-act="photo">'+L('附现场照片（模拟）','Attach site photo (sim)')+'</button>'+(o.photo?'<div class="cs-ph">📷 '+esc(o.photo)+'</div>':'')
   +'<div class="cs-sigbox"><b>'+L('业主签字','Client signature')+'</b><canvas id="sig" width="300" height="110" aria-label="'+L('签名区','Signature pad')+'"></canvas><input id="sn" placeholder="'+L('签字人姓名','Signer name')+'" maxlength="16"><label class="cs-ck"><input type="checkbox" id="ok"> '+L('我已核对增减项与金额','I have checked the lines and amounts')+'</label><button class="cs-b" data-act="sign">'+L('签字确认并锁定','Sign & lock')+'</button><button class="cs-b o" data-act="clr">'+L('清除签名','Clear')+'</button></div>'
   :o&&o.state==='signed'?'<p class="cs-note">'+L('已签单据不能修改。需要调整请新开一张变更单，或作废后重开。','Signed orders are locked. Open a new order, or void and redo.')+'</p><button class="cs-b o" data-act="void">'+L('作废此单','Void this order')+'</button>':'')
 +'<button class="cs-b o" data-act="csv">'+L('导出全部 CSV','Export all CSV')+'</button><button class="cs-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></aside></div></div>';
 pad(); }
var dirty=false,signature=[];
function signatureMarkup(o){return '<svg class="cs-signature" viewBox="0 0 300 110" role="img" aria-label="'+L('已保存的手写签名','Saved handwritten signature')+'">'+o.signature.map(function(stroke){return '<polyline points="'+stroke.map(function(p){return p[0]+','+p[1];}).join(' ')+'" fill="none" stroke="#1d2a6b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';}).join('')+'</svg>';}
function pad(){var c=$('#sig');if(!c)return;var x=c.getContext('2d'),down=false,pointer=null,stroke=null;dirty=false;signature=[];x.lineWidth=2.2;x.lineCap='round';x.strokeStyle='#1d2a6b';
 function p(e){var r=c.getBoundingClientRect();return [+(Math.max(0,Math.min(300,(e.clientX-r.left)*300/(r.width||300)))).toFixed(2),+(Math.max(0,Math.min(110,(e.clientY-r.top)*110/(r.height||110)))).toFixed(2)];}
 c.onpointerdown=function(e){if(down||e.button!==0||e.isPrimary===false)return;down=true;pointer=e.pointerId;try{c.setPointerCapture(pointer);}catch(e){}var point=p(e);stroke=[point];signature.push(stroke);x.beginPath();x.moveTo(point[0],point[1]);};
 c.onpointermove=function(e){if(!down||e.pointerId!==pointer)return;var point=p(e),prev=stroke[stroke.length-1];if(Math.hypot(point[0]-prev[0],point[1]-prev[1])<=1)return;stroke.push(point);x.lineTo(point[0],point[1]);x.stroke();dirty=true;};
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=function(e){if(e.pointerId===pointer){down=false;pointer=null;}};
}
document.addEventListener('input',function(e){ var o=cur(); if(!o||o.state!=='draft') return; var t=e.target;
 if(t.dataset.f){ o[t.dataset.f]=t.value; save(); if(t.tagName==='SELECT') paint(); return; }
 if(t.dataset.k){ var it=o.items[+t.dataset.i];if(t.dataset.k!=='n'){var v=+t.value;if(t.value.trim()===''||!Number.isFinite(v)||v<0){t.setCustomValidity(L('须为非负数字','Enter a non-negative number'));return;}t.setCustomValidity('');}it[t.dataset.k]=t.dataset.k==='n'?t.value:+t.value; save(); if(t.dataset.k!=='n'){ var tr=t.closest('tr'); var line=lineValue(it); tr.children[4].textContent=money(line); document.querySelectorAll('.cs-tot b').forEach(function(b){ b.textContent=money(sum(o)); }); } } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-pick],[data-tg],[data-del]'); if(!b) return; var d=b.dataset,o=cur();
 if(d.pick!=null){ S.cur=+d.pick; }
 else if(d.tg!=null){ o.items[+d.tg].add=o.items[+d.tg].add?0:1; }
 else if(d.del!=null){ o.items.splice(+d.del,1); }
 else if(d.act==='add'){ if(o.items.length>=12){ PX.toast(L('一张单最多 12 行，请分单','Max 12 lines per order — split it')); return; } o.items.push({n:L('新项目','New item'),q:1,u:0,add:1}); }
 else if(d.act==='new'){ var n=S.orders.length+1; S.orders.push({id:'CO-'+String(n).padStart(3,'0'),room:'living',reason:'',items:[],sig:'',at:PX.today(),state:'draft'}); S.cur=S.orders.length-1; }
 else if(d.act==='photo'){ o.photo=L('现场照片_','site_photo_')+new Date().toTimeString().slice(0,5).replace(':','')+'.jpg'; PX.toast(L('已附照片（模拟，不上传）','Photo attached (simulated, not uploaded)')); }
 else if(d.act==='clr'){ pad(); var c=$('#sig'); c.getContext('2d').clearRect(0,0,c.width,c.height); return; }
 else if(d.act==='sign'){ var nm=($('#sn').value||'').trim();
  if(document.querySelector('.cs-sheet.top input:invalid')||!Number.isFinite(sum(o))){PX.toast(L('请修正无效数量或单价','Correct the invalid quantity or price'));return;}if(!o.items.length){ PX.toast(L('至少要有一行项目','Add at least one line')); return; }
  if(!o.reason.trim()){ PX.toast(L('请写变更原因','Please write the reason')); return; }
  if(o.items.some(function(i){return !i.n.trim()||i.q<=0;})){ PX.toast(L('有项目名称为空或数量为 0','A line has no name or zero qty')); return; }
  if(!dirty){ PX.toast(L('请在签名区手写签名','Please sign in the pad')); return; }
  if(!nm){ PX.toast(L('请填写签字人姓名','Enter the signer name')); return; }
  if(!$('#ok').checked){ PX.toast(L('请先勾选已核对','Tick the check box first')); return; }
  o.sig=nm;o.signature=signature.filter(function(s){return s.length>1;}).map(function(s){return s.map(function(p){return p.slice();});}); o.state='signed'; o.at=PX.today(); save(); paint(); PX.toast(L('已签字锁定，三联已生成','Signed and locked — all three copies issued')); return; }
 else if(d.act==='void'){ PX.confirm(L('作废 '+o.id+'？','Void '+o.id+'?'),L('作废后金额不再计入总价，单据保留可查。','Its amount leaves the total; the record is kept.'),L('作废','Void'),function(){ o.state='void'; save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('单号','Order'),L('状态','State'),L('位置','Room'),L('原因','Reason'),L('增减','+/-'),L('项目','Item'),L('数量','Qty'),L('单价','Unit'),L('小计','Line'),L('签字人','Signer'),L('日期','Date')]]; S.orders.forEach(function(x){ x.items.forEach(function(i){ rows.push([x.id,x.state,ROOM(x.room),x.reason,i.add?'+':'-',i.n,i.q,i.u,lineValue(i),x.sig,x.at]); }); }); if(rows.length<2){ PX.toast(L('没有可导出的项目','Nothing to export')); return; } PX.csv('changeslip-orders.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('所有变更单会恢复为示例。','All orders return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_changeslip_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
