/* ChargeShed — a residential e-bike charging shed with 8 sockets. Plugging in records the flat, battery type and two safety
   checks (original charger, no swelling or modification); failures are refused and logged. Every socket cuts off after 8 hours,
   a heat alarm cuts every socket at once, and the fee (¥0.5/hour, simulated) is settled on unplugging. Fictional estate. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var N=8,MAX=8,RATE=0.5;
var BT={li:LL('锂电','Lithium'),pb:LL('铅酸','Lead-acid')};
function seed(){ return {h:19,err:null,draft:null,alarm:false,
 on:[{k:2,f:'3-602',b:'li',t:13},{k:5,f:'7-101',b:'pb',t:17}],
 log:[{k:1,f:'2-301',b:'li',t:8,e:12,r:'ok'},{k:0,f:'5-502',b:'li',t:9,e:9,r:'ref',why:LL('电池鼓包','Swollen battery')}]}; }
var st=PX.store('chargeshed',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function hh(h){ return (h%24<10?'0':'')+(h%24)+':00'; }
function used(k){ return S.on.some(function(x){ return x.k===k; }); }
function fee(x,e){ return Math.max(0,e-x.t)*RATE; }
function shed(){ var h='<svg viewBox="0 0 400 210" class="qc-svg" role="img" aria-label="'+L('充电棚 '+S.on.length+' 个插座在充','Shed: '+S.on.length+' sockets charging')+'"><rect width="400" height="210" fill="'+(S.alarm?'#FDECEC':'#E6F0EE')+'"/><path d="M10 40 L200 8 L390 40 Z" fill="#14302C"/><rect x="20" y="40" width="360" height="12" fill="#2C4A45"/>';
 for(var k=1;k<=N;k++){ var x=28+(k-1)*45,o=S.on.filter(function(z){ return z.k===k; })[0];
  h+='<rect x="'+x+'" y="70" width="36" height="46" rx="6" fill="#fff" stroke="#14302C" stroke-width="2"/><text x="'+(x+18)+'" y="98" font-size="15" text-anchor="middle" fill="#14302C">'+k+'</text><circle cx="'+(x+18)+'" cy="80" r="4" fill="'+(o?'#0F766E':'#CBD5D3')+'"/>';
  if(o) h+='<rect x="'+(x+4)+'" y="140" width="28" height="44" rx="5" fill="'+(o.b==='li'?'#0F766E':'#64748B')+'"/><line x1="'+(x+18)+'" y1="116" x2="'+(x+18)+'" y2="140" stroke="#14302C" stroke-width="2"/>'; }
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},ref=S.log.filter(function(x){ return x.r==='ref'; }).length;
 $('#app').innerHTML=PX.ribbon(L('小区为虚构示例，充电费只是模拟、不收真钱','A fictional estate; charging fees are simulated, no money is taken'))+'<div class="qc-wrap"><header class="qc-h"><h1>ChargeShed</h1><p>'+L('小区充电棚 8 个插座。插电前登记楼号房号和电池类型，确认用原装充电器、电池没有鼓包改装，不合格当场拒充并记录；每个插座充满 8 小时自动断电，温度报警一键全部断电；拔电时按 ¥0.5/小时结算（模拟）。','Eight sockets in the estate charging shed. Before plugging in, record the flat and battery type and confirm an original charger and no swelling or modification; anything else is refused and logged. Each socket cuts off after 8 hours, a heat alarm cuts every socket at once, and unplugging settles ¥0.5 an hour (simulated).')+'</p></header>'
 +'<div class="qc-kpi"><div><b>'+S.on.length+' / '+N+'</b><span>'+L('在充','Charging')+'</span></div><div><b>'+S.log.filter(function(x){ return x.r!=='ref'; }).length+'</b><span>'+L('已结算','Settled')+'</span></div><div class="'+(ref?'bad':'')+'"><b>'+ref+'</b><span>'+L('拒充','Refused')+'</span></div></div>'
 +'<div class="qc-main"><section class="qc-card">'+shed()+'<div class="qc-row"><b class="qc-clock">'+L('现在 ','Now ')+hh(S.h)+'</b><button class="qc-b o" data-act="hr">'+L('过 1 小时','Plus 1 hour')+'</button><button class="qc-b o" data-act="h4">'+L('过 4 小时','Plus 4 hours')+'</button><button class="qc-b warn" data-act="alarm">'+L('温度报警','Heat alarm')+'</button></div>'+(S.alarm?'<p class="qc-flags" role="alert">'+L('温度报警：已全部断电，查明原因后再开放。','Heat alarm: every socket is off until the cause is found.')+' <button class="qc-lk" data-act="clear">'+L('解除报警','Clear alarm')+'</button></p>':'')
 +'<h2>'+L('在充','Charging now')+'</h2>'+(S.on.length?'<ul class="qc-list">'+S.on.map(function(x){ var d=S.h-x.t; return '<li><b>'+L(x.k+' 号插座','Socket '+x.k)+' · '+esc(x.f)+' · '+T(BT[x.b])+'</b><span>'+L('已充 '+d+' 小时，'+(MAX-d)+' 小时后自动断电','charging '+d+(d===1?' hour':' hours')+', cuts off in '+(MAX-d))+'</span><button class="qc-b o" data-off="'+x.k+'">'+L('拔电结算','Unplug and settle')+'</button></li>'; }).join('')+'</ul>':'<p class="qc-note">'+L('现在没有车在充。','Nothing is charging.')+'</p>')+'</section>'
 +'<section class="qc-card"><h2>'+L('插电登记','Plug in')+'</h2><form id="pf" class="qc-form" novalidate><div class="qc-two"><label>'+L('楼号-房号','Block-flat')+'<input id="p-f" maxlength="8" placeholder="3-602" value="'+esc(dr.f||'')+'"></label><label>'+L('电池','Battery')+'<select id="p-b"><option value="li"'+(dr.b==='li'?' selected':'')+'>'+T(BT.li)+'</option><option value="pb"'+(dr.b==='pb'?' selected':'')+'>'+T(BT.pb)+'</option></select></label></div><label class="qc-chk"><input type="checkbox" id="p-c"'+(dr.c?' checked':'')+'> '+L('原装或合格充电器','Original or certified charger')+'</label><label class="qc-chk"><input type="checkbox" id="p-s"'+(dr.s?' checked':'')+'> '+L('电池无鼓包、无改装','Battery not swollen or modified')+'</label><button class="qc-b">'+L('插电','Plug in')+'</button></form>'+(S.err?'<p class="qc-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('记录','Log')+'</h2>'+(S.log.length?'<ol class="qc-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.r==='ref'?'bad':'')+'"><b>'+esc(x.f)+' · '+T(BT[x.b])+'</b><span>'+(x.r==='ref'?L('拒充：','Refused: ')+esc(tx(x.why)):L(hh(x.t)+'–'+hh(x.e)+(x.r==='cut'?' 自动断电':x.r==='alarm'?' 报警断电':'')+' · ¥'+fee(x,x.e).toFixed(1)+'（模拟）',hh(x.t)+'–'+hh(x.e)+(x.r==='cut'?' auto cut-off':x.r==='alarm'?' alarm cut-off':'')+' · ¥'+fee(x,x.e).toFixed(1)+' (simulated)'))+'</span></li>'; }).join('')+'</ol>':'<p class="qc-note">'+L('还没有记录。','No log yet.')+'</p>')+'</section></div>'
 +'<div class="qc-foot"><button class="qc-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="qc-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function off(x,r){ S.on=S.on.filter(function(z){ return z!==x; }); S.log.push({k:x.k,f:x.f,b:x.b,t:x.t,e:r==='cut'?x.t+MAX:S.h,r:r}); }
document.addEventListener('submit',function(e){ if(e.target.id!=='pf') return; e.preventDefault();
 var f=$('#p-f').value.trim(),b=$('#p-b').value,c=$('#p-c').checked,s=$('#p-s').checked,k=0; for(var i=1;i<=N;i++) if(!used(i)){ k=i; break; } S.draft={f:f,b:b,c:c,s:s};
 if(!/^\d{1,2}-\d{3,4}$/.test(f)) S.err=LL('楼号房号写成 3-602 这样','Write block-flat like 3-602');
 else if(S.alarm) S.err=LL('报警未解除，暂停充电','Charging is paused until the alarm is cleared');
 else if(S.on.some(function(x){ return x.f===f; })) S.err=LL(f+' 已经有一辆在充',f+' already has a bike charging');
 else if(!c||!s){ S.log.push({k:0,f:f,b:b,t:S.h,e:S.h,r:'ref',why:!c?LL('非原装充电器','Non-original charger'):LL('电池鼓包或改装','Swollen or modified battery')}); S.err=LL('不符合安全要求，已拒充并记录','Fails the safety checks; refused and logged'); }
 else if(!k) S.err=LL('8 个插座都在用','All 8 sockets are in use');
 else { S.on.push({k:k,f:f,b:b,t:S.h}); S.err=null; S.draft=null; PX.toast(L('已插 '+k+' 号插座','Plugged into socket '+k)); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-off]'); if(!b) return; var d=b.dataset;
 if(d.off){ var x=S.on.filter(function(z){ return z.k===+d.off; })[0]; off(x,'ok'); PX.toast(L('结算 ¥'+fee(x,S.h).toFixed(1)+'（模拟）','Settled ¥'+fee(x,S.h).toFixed(1)+' (simulated)')); save(); paint(); return; }
 if(d.act==='hr'||d.act==='h4'){ S.h+=d.act==='hr'?1:4; var c=S.on.filter(function(x){ return S.h-x.t>=MAX; }); c.forEach(function(x){ off(x,'cut'); }); if(c.length) PX.toast(L(c.length+' 个插座满 8 小时自动断电',c.length+' socket(s) cut off at 8 hours')); save(); paint(); return; }
 if(d.act==='alarm'){ PX.confirm(L('触发温度报警？','Trigger the heat alarm?'),L('所有插座立即断电。','Every socket is switched off at once.'),L('全部断电','Cut all power'),function(){ S.on.slice().forEach(function(x){ off(x,'alarm'); }); S.alarm=true; save(); paint(); },true); return; }
 if(d.act==='clear'){ S.alarm=false; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('房号','Flat'),L('电池','Battery'),L('开始','Start'),L('结束','End'),L('结果','Result'),L('费用（模拟）','Fee (simulated)')]]; S.log.forEach(function(x){ rows.push([x.f,T(BT[x.b]),hh(x.t),hh(x.e),x.r==='ref'?L('拒充：','Refused: ')+tx(x.why):x.r==='cut'?L('自动断电','Auto cut-off'):x.r==='alarm'?L('报警断电','Alarm cut-off'):L('拔电','Unplugged'),x.r==='ref'?'':fee(x,x.e).toFixed(1)]); }); PX.csv('chargeshed-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('插座和记录回到示例。','Sockets and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
