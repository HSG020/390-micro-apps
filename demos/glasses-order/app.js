/* LensSlip — an optician's order slip. Each order carries the prescription (right/left sphere, PD). The lab marks it made,
   then QC measures the finished pair: sphere within ±0.12 D (±0.18 D above 6 D) and optical-centre distance within 2.0 mm of
   the PD (demo simplification), or it goes back for rework with the reason logged. Only passed pairs can be collected, after
   the customer has tried them on. Fictional shop and customers; not an eye test. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var STL={lab:LL('待加工','At the lab'),qc:LL('待质检','Awaiting QC'),ready:LL('可取镜','Ready'),done:LL('已取','Collected')};
function seed(){ return {err:null,qerr:null,draft:null,sel:'o2',
 orders:[{id:'o1',n:LL('孙先生','Mr Sun'),r:-2.5,l:-2.75,pd:64,s:'ready',m:{r:-2.5,l:-2.75,oc:64.5}},{id:'o2',n:LL('小林（学生）','Lin (student)'),r:-4.5,l:-4.25,pd:60,s:'qc'},{id:'o3',n:LL('周阿姨','Mrs Zhou'),r:1.5,l:1.75,pd:62,s:'lab'}],
 log:[{n:LL('孙先生','Mr Sun'),ok:false,why:LL('光学中心距 66.5，与瞳距差 2.5 mm','Optical centres 66.5, 2.5 mm off the PD')},{n:LL('孙先生','Mr Sun'),ok:true}]}; }
var st=PX.store('lensslip',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function sg(v){ return (v>0?'+':'')+(+v).toFixed(2); }
function tol(v){ return Math.abs(v)>6?0.18:0.12; }
function cur(){ return S.orders.filter(function(o){ return o.id===S.sel; })[0]; }
function specs(o){ var m=o&&o.m,c=m?(m.oc-o.pd)*3:0; return '<svg viewBox="0 0 400 170" class="qo-svg" role="img" aria-label="'+L('眼镜光学中心示意','Optical-centre diagram')+'"><rect width="400" height="170" fill="#EEF0FB"/><path d="M182 70 Q200 56 218 70" stroke="#1E1B3A" stroke-width="5" fill="none"/><line x1="20" y1="60" x2="60" y2="66" stroke="#1E1B3A" stroke-width="5"/><line x1="380" y1="60" x2="340" y2="66" stroke="#1E1B3A" stroke-width="5"/><rect x="60" y="56" width="122" height="78" rx="30" fill="#fff" stroke="#1E1B3A" stroke-width="5"/><rect x="218" y="56" width="122" height="78" rx="30" fill="#fff" stroke="#1E1B3A" stroke-width="5"/>'
 +'<circle cx="121" cy="95" r="7" fill="none" stroke="#4338CA" stroke-width="3"/><circle cx="279" cy="95" r="7" fill="none" stroke="#4338CA" stroke-width="3"/>'+(m?'<circle cx="'+(121-c/2)+'" cy="95" r="4" fill="'+(Math.abs(m.oc-o.pd)>2?'#DC2626':'#16A34A')+'"/><circle cx="'+(279+c/2)+'" cy="95" r="4" fill="'+(Math.abs(m.oc-o.pd)>2?'#DC2626':'#16A34A')+'"/>':'')+'<text x="200" y="160" font-size="14" text-anchor="middle" fill="#1E1B3A">'+(o?L('瞳距 ','PD ')+o.pd+' mm'+(m?L(' · 光学中心距 ',' · centres ')+m.oc+' mm':''):'')+'</text></svg>'; }
function paint(){ var dr=S.draft||{},o=cur(),bad=S.log.filter(function(x){ return !x.ok; }).length;
 $('#app').innerHTML=PX.ribbon(L('眼镜店和顾客为虚构示例，不是验光或诊断','A fictional shop and customers; not an eye test or diagnosis'))+'<div class="qo-wrap"><header class="qo-h"><h1>LensSlip</h1><p>'+L('每张配镜单写清右眼、左眼度数和瞳距。加工好后先质检：度数偏差在 ±0.12D 内（6D 以上 ±0.18D），光学中心距与瞳距相差不超过 2.0 mm（演示用简化标准），不合格退回重做并记录原因；只有质检过的才能取镜，取镜前让顾客试戴确认。','Each slip records right and left sphere and the PD. Finished pairs go through QC first: sphere within ±0.12 D (±0.18 D above 6 D) and optical centres within 2.0 mm of the PD (a demo simplification), or they go back for rework with the reason logged. Only passed pairs can be collected, after the customer tries them on.')+'</p></header>'
 +'<div class="qo-kpi"><div><b>'+S.orders.filter(function(x){ return x.s!=='done'; }).length+'</b><span>'+L('在办','Open slips')+'</span></div><div><b>'+S.orders.filter(function(x){ return x.s==='ready'; }).length+'</b><span>'+L('可取镜','Ready')+'</span></div><div class="'+(bad?'bad':'')+'"><b>'+bad+'</b><span>'+L('质检退回','Sent back')+'</span></div></div>'
 +'<div class="qo-main"><section class="qo-card"><div class="qo-tabs">'+S.orders.map(function(x){ return '<button class="qo-tab'+(x.id===S.sel?' on':'')+(x.s==='done'?' done':'')+'" data-sel="'+x.id+'">'+esc(tx(x.n))+' · '+T(STL[x.s])+'</button>'; }).join('')+'</div>'
 +(o?specs(o)+'<h2>'+esc(tx(o.n))+' <span class="qo-st">'+T(STL[o.s])+'</span></h2><p class="qo-note">'+L('右 ','R ')+sg(o.r)+' D · '+L('左 ','L ')+sg(o.l)+' D · '+L('瞳距 ','PD ')+o.pd+' mm</p>'
  +(o.s==='lab'?'<button class="qo-b" data-act="made">'+L('加工完成，送质检','Made — send to QC')+'</button>':'')
  +(o.s==='qc'?'<form id="qf" class="qo-form" novalidate><div class="qo-three"><label>'+L('实测右','Measured R')+'<input id="q-r" inputmode="decimal" maxlength="6"></label><label>'+L('实测左','Measured L')+'<input id="q-l" inputmode="decimal" maxlength="6"></label><label>'+L('光学中心距 mm','Centres mm')+'<input id="q-c" inputmode="decimal" maxlength="5"></label></div><button class="qo-b">'+L('质检','Run QC')+'</button></form>':'')
  +(o.s==='ready'?'<form id="tf" class="qo-form" novalidate><label class="qo-chk"><input type="checkbox" id="t-w"> '+L('顾客试戴，看远看近都清楚、不晕','Customer tried them on: clear near and far, no dizziness')+'</label><button class="qo-b">'+L('交给顾客','Hand over')+'</button></form>':'')
  +(S.qerr?'<p class="qo-err" role="alert">'+T(S.qerr)+'</p>':''):'<p class="qo-note">'+L('还没有配镜单。','No slips yet.')+'</p>')+'</section>'
 +'<section class="qo-card"><h2>'+L('开一张配镜单','New slip')+'</h2><form id="of" class="qo-form" novalidate><label>'+L('顾客称呼','Customer')+'<input id="o-n" maxlength="12" value="'+esc(dr.n||'')+'"></label><div class="qo-three"><label>'+L('右眼球镜 D','Right sphere D')+'<input id="o-r" inputmode="decimal" maxlength="6" placeholder="-2.25" value="'+esc(dr.r||'')+'"></label><label>'+L('左眼球镜 D','Left sphere D')+'<input id="o-l" inputmode="decimal" maxlength="6" placeholder="-2.50" value="'+esc(dr.l||'')+'"></label><label>'+L('瞳距 mm','PD mm')+'<input id="o-p" inputmode="numeric" maxlength="3" placeholder="62" value="'+esc(dr.p||'')+'"></label></div><button class="qo-b">'+L('开单','Create slip')+'</button></form>'+(S.err?'<p class="qo-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('质检记录','QC log')+'</h2>'+(S.log.length?'<ol class="qo-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.ok?'':'bad')+'"><b>'+esc(tx(x.n))+' · '+(x.ok?L('合格','Passed'):L('退回重做','Sent back'))+'</b>'+(x.ok?'':'<span>'+esc(tx(x.why))+'</span>')+'</li>'; }).join('')+'</ol>':'<p class="qo-note">'+L('还没有质检记录。','No QC yet.')+'</p>')+'</section></div>'
 +'<div class="qo-foot"><button class="qo-b o" data-act="csv">'+L('导出配镜单 CSV','Export slips CSV')+'</button><button class="qo-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function num(v){ v=String(v).trim(); return /^[+-]?\d+(\.\d+)?$/.test(v)?+v:NaN; }
function quarter(v){ return Math.abs(v*4-Math.round(v*4))<1e-9; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(['of','qf','tf'].indexOf(id)<0) return; e.preventDefault(); var o=cur();
 if(id==='of'){ var n=$('#o-n').value.trim(),r=$('#o-r').value,l=$('#o-l').value,p=$('#o-p').value; S.draft={n:n,r:r,l:l,p:p}; var R=num(r),Lf=num(l),P=num(p);
  if(n.length<1) S.err=LL('写一下顾客称呼','Enter the customer name');
  else if(isNaN(R)||isNaN(Lf)||!quarter(R)||!quarter(Lf)||Math.abs(R)>12||Math.abs(Lf)>12) S.err=LL('度数按 0.25 一档填，范围 ±12','Sphere in 0.25 steps, within ±12');
  else if(isNaN(P)||P<50||P>76) S.err=LL('瞳距一般在 50–76 mm','PD is usually 50–76 mm');
  else { var nid=PX.uid(); S.orders.push({id:nid,n:n,r:R,l:Lf,pd:P,s:'lab'}); S.sel=nid; S.err=null; S.draft=null; PX.toast(L('已开单','Slip created')); } }
 else if(id==='qf'){ var mr=num($('#q-r').value),ml=num($('#q-l').value),mc=num($('#q-c').value);
  if(isNaN(mr)||isNaN(ml)||isNaN(mc)) S.qerr=LL('三个实测值都要填数字','Enter all three measurements as numbers');
  else { var wz=[],we=[],dr_=Math.abs(mr-o.r).toFixed(2),dl_=Math.abs(ml-o.l).toFixed(2),dc_=Math.abs(mc-o.pd).toFixed(1); if(Math.abs(mr-o.r)>tol(o.r)+1e-9){ wz.push('右眼差 '+dr_+'D'); we.push('right off by '+dr_+' D'); } if(Math.abs(ml-o.l)>tol(o.l)+1e-9){ wz.push('左眼差 '+dl_+'D'); we.push('left off by '+dl_+' D'); } if(Math.abs(mc-o.pd)>2){ wz.push('光学中心距与瞳距差 '+dc_+' mm'); we.push('centres '+dc_+' mm off the PD'); }
   o.m={r:mr,l:ml,oc:mc}; S.qerr=null;
   if(wz.length){ S.log.push({n:o.n,ok:false,why:LL(wz.join('；'),we.join('; ').replace(/^./,function(c){ return c.toUpperCase(); }))}); o.s='lab'; S.qerr=LL('不合格，已退回重做','Failed QC; sent back for rework'); }
   else { S.log.push({n:o.n,ok:true}); o.s='ready'; PX.toast(L('质检合格','QC passed')); } } }
 else { if(!$('#t-w').checked) S.qerr=LL('先让顾客试戴确认','Have the customer try them on first'); else { o.s='done'; S.qerr=null; PX.toast(L('已交给顾客','Handed over')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-sel]'); if(!b) return; var d=b.dataset;
 if(d.sel){ S.sel=d.sel; S.qerr=null; save(); paint(); return; }
 if(d.act==='made'){ var o=cur(); o.s='qc'; S.qerr=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('顾客','Customer'),L('右','R'),L('左','L'),L('瞳距','PD'),L('状态','Status'),L('实测光学中心距','Measured centres')]]; S.orders.forEach(function(x){ rows.push([tx(x.n),sg(x.r),sg(x.l),x.pd,T(STL[x.s]),x.m?x.m.oc:'']); }); PX.csv('lensslip-orders.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('配镜单和质检记录回到示例。','Slips and QC log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.qerr=null; paint(); }); paint();
})();
