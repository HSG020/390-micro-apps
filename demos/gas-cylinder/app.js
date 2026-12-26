/* CylinderCheck — an LPG delivery slip for restaurants. A kitchen without a vaporiser may only take a single-valve
   (gas-phase) cylinder; the cylinder's inspection must still be in date; the regulator goes on the gas valve, the
   hose is checked, and a soap-water test must show no bubbles before the delivery is signed off. Fictional
   supplier and shops. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TODAY=PX.today();
var SHOP=[{n:LL('川味小馆（无气化装置）','Sichuan Bistro (no vaporiser)'),vap:0},{n:LL('老街烧烤（无气化装置）','Old Street BBQ (no vaporiser)'),vap:0},{n:LL('中心食堂（有气化装置）','Central Canteen (with vaporiser)'),vap:1}];
function seed(){ return {err:null,leak:0,log:[{no:'LPG-1186',s:0,t:1,ok:1},{no:'LPG-0937',s:1,t:2,ok:0,why:LL('无气化装置不能送双嘴瓶','Two-valve cylinder sent to a kitchen without a vaporiser')}]}; }
var st=PX.store('cylindercheck',seed,1),S=st.s; function save(){ st.save(); }
function vd(b){ if(!/^\d{4}-\d{2}-\d{2}$/.test(b)) return false; var d=new Date(b+'T00:00:00Z'); return !isNaN(d)&&d.toISOString().slice(0,10)===b; }
function cyl(two,leak){ return '<svg viewBox="0 0 260 220" class="zq-svg" role="img" aria-label="'+(two?L('双嘴瓶','Two-valve cylinder'):L('单嘴瓶','Single-valve cylinder'))+'"><rect width="260" height="220" fill="#E4EEF0"/><rect x="80" y="60" width="100" height="140" rx="40" fill="#0E7490" stroke="#0D2329" stroke-width="3"/><rect x="104" y="30" width="52" height="30" rx="6" fill="#94A3B8" stroke="#0D2329" stroke-width="2"/><rect x="120" y="14" width="20" height="18" fill="#0D2329"/><text x="130" y="140" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">LPG</text>'
 +'<rect x="140" y="18" width="40" height="10" fill="#475569"/><text x="196" y="28" font-size="14" fill="#0D2329">'+L('气相','gas')+'</text>'+(two?'<rect x="80" y="18" width="40" height="10" fill="#DC2626"/><text x="20" y="28" font-size="14" fill="#DC2626">'+L('液相','liquid')+'</text>':'')
 +(leak?'<circle cx="186" cy="12" r="6" fill="none" stroke="#0D2329"/><circle cx="198" cy="6" r="4" fill="none" stroke="#0D2329"/><circle cx="176" cy="4" r="3" fill="none" stroke="#0D2329"/>':'')+'</svg>'; }
function paint(){ var bad=S.log.filter(function(x){ return !x.ok; }).length;
 $('#app').innerHTML=PX.ribbon(L('燃气公司和商户均为虚构，仅演示配送检查流程','Fictional supplier and shops; a demo of the delivery checks only'))+'<div class="zq-wrap"><header class="zq-h"><h1>CylinderCheck</h1><p>'+L('送气到餐馆先对单：没有气化装置的厨房只能用单嘴瓶（只有气相阀）；钢瓶要在检验有效期内；调压器只接气相阀、软管无老化，最后用肥皂水试漏，没有气泡才能签收。','Check before handing over: a kitchen without a vaporiser may only take a single-valve cylinder (gas valve only); the cylinder must be within its inspection date; the regulator goes on the gas valve, the hose is sound, and a soap-water test must show no bubbles before sign-off.')+'</p></header>'
 +'<div class="zq-kpi"><div><b>'+S.log.filter(function(x){ return x.ok; }).length+'</b><span>'+L('签收','Signed off')+'</span></div><div class="'+(bad?'bad':'')+'"><b>'+bad+'</b><span>'+L('拦下','Stopped')+'</span></div><div><b>'+TODAY+'</b><span>'+L('今天','Today')+'</span></div></div>'
 +'<div class="zq-main"><section class="zq-card" id="pv">'+cyl(S.two,S.leak)+'<div class="zq-row"><button class="zq-b o" data-act="leak">'+L(S.leak?'拧紧接口，再试':'模拟接口漏气',S.leak?'Tighten and retest':'Simulate a leaking joint')+'</button></div></section>'
 +'<section class="zq-card"><h2>'+L('送气单','Delivery slip')+'</h2><form id="gf" class="zq-form" novalidate><label>'+L('商户','Shop')+'<select id="g-s">'+SHOP.map(function(s,i){ return '<option value="'+i+'">'+T(s.n)+'</option>'; }).join('')+'</select></label><div class="zq-two"><label>'+L('钢瓶','Cylinder')+'<select id="g-t"><option value="1">'+L('单嘴瓶（气相阀）','Single valve (gas)')+'</option><option value="2"'+(S.two?' selected':'')+'>'+L('双嘴瓶（气相 + 液相）','Two valves (gas + liquid)')+'</option></select></label><label>'+L('下次检验日期','Next inspection due')+'<input id="g-d" placeholder="2027-05-01" maxlength="10"></label></div>'
 +'<div class="zq-chk"><label><input type="checkbox" id="g-r">'+L('调压器接在气相阀上','Regulator on the gas valve')+'</label><label><input type="checkbox" id="g-h">'+L('软管无裂纹、无老化','Hose free of cracks and wear')+'</label><label><input type="checkbox" id="g-w">'+L('已用肥皂水涂接口试漏','Soap water applied to the joints')+'</label></div><button class="zq-b">'+L('核对并签收','Check and sign off')+'</button></form>'+(S.err?'<p class="zq-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('配送记录','Deliveries')+'</h2>'+(S.log.length?'<ol class="zq-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.ok?'':'bad')+'"><b>'+x.no+' · '+T(SHOP[x.s].n)+'</b><span>'+(x.ok?L((x.t===2?'双嘴瓶':'单嘴瓶')+' · 试漏无气泡，已签收',(x.t===2?'Two-valve':'Single-valve')+' · no bubbles, signed off'):L('拦下：','Stopped: ')+T(x.why))+'</span></li>'; }).join('')+'</ol>':'<p class="zq-note">'+L('还没有配送记录。','No deliveries yet.')+'</p>')+'</section></div>'
 +'<div class="zq-foot"><button class="zq-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="zq-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('change',function(e){ if(e.target.id==='g-t'){ S.two=e.target.value==='2'?1:0; save(); $('#pv svg').outerHTML=cyl(S.two,S.leak); } });
document.addEventListener('submit',function(e){ if(e.target.id!=='gf') return; e.preventDefault(); var s=+$('#g-s').value,t=+$('#g-t').value,d=$('#g-d').value.trim(),no='LPG-'+(1200+S.log.length),stop=null;
 if(!vd(d)){ S.err=LL('下次检验日期格式是 年-月-日','Inspection date must be YYYY-MM-DD'); save(); paint(); return; }
 if(!$('#g-r').checked||!$('#g-h').checked||!$('#g-w').checked){ S.err=LL('调压器、软管、试漏三项都要做','Regulator, hose and soap test all need doing'); save(); paint(); return; }
 if(t===2&&!SHOP[s].vap) stop=LL('无气化装置不能送双嘴瓶','Two-valve cylinder sent to a kitchen without a vaporiser');
 else if(d<=TODAY) stop=LL('钢瓶检验已过期（'+d+'），换瓶','Cylinder inspection expired ('+d+'); swap it');
 else if(S.leak) stop=LL('试漏有气泡，关阀、拧紧后重试','Bubbles in the soap test; close the valve, tighten and retest');
 if(stop){ S.log.push({no:no,s:s,t:t,ok:0,why:stop}); S.err=stop; PX.toast(L('已拦下','Stopped')); }
 else { S.log.push({no:no,s:s,t:t,ok:1}); S.err=null; PX.toast(L('已签收','Signed off')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='leak'){ S.leak=S.leak?0:1; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('单号','No.'),L('商户','Shop'),L('钢瓶','Cylinder'),L('结果','Result')]]; S.log.forEach(function(x){ rows.push([x.no,T(SHOP[x.s].n),x.t===2?L('双嘴瓶','Two-valve'):L('单嘴瓶','Single-valve'),x.ok?L('签收','Signed off'):T(x.why)]); }); PX.csv('cylindercheck-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('配送记录回到示例。','Deliveries return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
