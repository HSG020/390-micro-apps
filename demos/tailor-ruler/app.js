/* FitTape — an alteration slip. Each line records the body measurement, what the garment measures now, and the target.
   Targets tighter than body + minimum ease, or let-outs beyond the seam allowance, are refused. The customer confirms the
   slip before cutting; at the fitting, a result more than 1 cm off target is marked for free rework. Fictional shop. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var P={w:{n:LL('腰围','Waist'),ease:2,seam:3},h:{n:LL('臀围','Hip'),ease:4,seam:3},l:{n:LL('裤长/裙长','Length'),ease:0,seam:4},s:{n:LL('袖长','Sleeve'),ease:0,seam:2}};
function seed(){ return {err:null,draft:null,ferr:null,ok:false,cust:LL('林女士 · 西装半裙','Ms Lin · suit skirt'),
 ln:[{id:'a',p:'w',body:80,now:86,tgt:82,res:null},{id:'b',p:'l',body:0,now:62,tgt:58,res:null}]}; }
var st=PX.store('fittape',seed,1),S=st.s; function save(){ st.save(); }
function ln(id){ return S.ln.filter(function(x){ return x.id===id; })[0]; }
function off(x){ return x.res==null?null:Math.round(Math.abs(x.res-x.tgt)*1000000)/1000000; }
function tape(){ var h='<svg viewBox="0 0 400 220" class="jc-svg" role="img" aria-label="'+L('软尺','Tape measure')+'"><circle cx="54" cy="110" r="44" fill="#9D174D"/><circle cx="54" cy="110" r="16" fill="#FBF5F2"/><rect x="92" y="88" width="300" height="44" fill="#FDE68A" stroke="#2A1E24" stroke-width="2"/>';
 for(var i=0;i<=30;i++){ var x=96+i*9.6; h+='<line x1="'+x+'" y1="88" x2="'+x+'" y2="'+(i%5?100:110)+'" stroke="#2A1E24" stroke-width="2"/>'; }
 var w=S.ln.filter(function(x){ return x.p==='w'; })[0]; if(w){ var sc=function(v){ return 96+Math.max(0,Math.min(30,v-(w.body-10)))*9.6; }; h+='<rect x="'+(sc(w.body)-3)+'" y="70" width="6" height="80" fill="#2563EB"/><rect x="'+(sc(w.tgt)-3)+'" y="70" width="6" height="80" fill="#16A34A"/>'+(w.res!=null?'<rect x="'+(sc(w.res)-3)+'" y="70" width="6" height="80" fill="'+(off(w)>1?'#DC2626':'#9D174D')+'"/>':''); }
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},rw=S.ln.filter(function(x){ return off(x)>1; }).length,w=S.ln.filter(function(x){ return x.p==='w'; })[0];
 $('#app').innerHTML=PX.ribbon(L('顾客与衣物为虚构示例','The customer and garments are fictional'))+'<div class="jc-wrap"><header class="jc-h"><h1>FitTape</h1><p>'+L('改衣单每行写清三个数：身体量多少、衣服现在多少、要改到多少。改得比身体加最少放松量还紧、或者放出超过缝份，都不接；顾客在单上确认后才能下剪；试穿时差目标超过 1 厘米，免费返工。','Each line of the slip records three numbers: the body, the garment now, and the target. A target tighter than body plus minimum ease, or a let-out beyond the seam allowance, is refused; the customer confirms the slip before any cutting; at the fitting, more than 1 cm off target means free rework.')+'</p></header>'
 +'<div class="jc-kpi"><div><b>'+S.ln.length+'</b><span>'+L('改动项','Lines')+'</span></div><div><b>'+(S.ok?L('已确认','Confirmed'):L('待确认','Not confirmed'))+'</b><span>'+L('顾客签字','Customer sign-off')+'</span></div><div class="'+(rw?'bad':'')+'"><b>'+rw+'</b><span>'+L('需返工','Need rework')+'</span></div></div>'
 +'<div class="jc-main"><section class="jc-card"><h2>'+esc(typeof S.cust==='string'?S.cust:T(S.cust))+'</h2>'+tape()+(w?'<p class="jc-note">'+L('蓝线 身体 '+w.body+' cm · 绿线 目标 '+w.tgt+' cm'+(w.res!=null?' · 红/紫线 成品 '+w.res+' cm':''),'Blue body '+w.body+' cm · green target '+w.tgt+' cm'+(w.res!=null?' · red/purple result '+w.res+' cm':''))+'</p>':'')
 +(S.ln.length?'<ul class="jc-list">'+S.ln.map(function(x){ var o=off(x); return '<li class="'+(o>1?'bad':'')+'"><b>'+T(P[x.p].n)+'</b><span>'+(x.body?L('身体 '+x.body+' · ','body '+x.body+' · '):'')+L('现 '+x.now+' → 改 '+x.tgt+' cm','now '+x.now+' → '+x.tgt+' cm')+(x.res!=null?' · '+L('成品 '+x.res+(o>1?'，差 '+o+' cm，免费返工':''),'result '+x.res+(o>1?', '+o+' cm off, free rework':'')):'')+'</span>'+(S.ok?'<form class="jc-res" data-id="'+x.id+'" novalidate><input aria-label="'+L('成品尺寸 cm','Result cm')+'" inputmode="decimal" placeholder="'+L('成品 cm','Result cm')+'"><button class="jc-b o">'+L('试穿记录','Log fitting')+'</button></form>':'<button class="jc-lk" data-del="'+x.id+'">'+L('删除','Delete')+'</button>')+'</li>'; }).join('')+'</ul>':'<p class="jc-note">'+L('还没有改动项。','No lines yet.')+'</p>')+(S.ferr?'<p class="jc-err" role="alert">'+T(S.ferr)+'</p>':'')
 +(S.ok?'':'<button class="jc-b" data-act="ok">'+L('顾客确认，下剪','Customer confirms — start cutting')+'</button>')+'</section>'
 +'<section class="jc-card"><h2>'+L('加一项改动','Add a line')+'</h2>'+(S.ok?'<p class="jc-note">'+L('单子已确认，不能再改；有变动请重新开单（恢复演示）。','The slip is confirmed and locked; start a new slip (restore demo) for changes.')+'</p>':'<form id="lf" class="jc-form" novalidate><label>'+L('部位','Part')+'<select id="l-p">'+Object.keys(P).map(function(k){ return '<option value="'+k+'"'+(dr.p===k?' selected':'')+'>'+T(P[k].n)+'</option>'; }).join('')+'</select></label><div class="jc-two"><label>'+L('身体尺寸 cm（长度可空）','Body cm (blank for lengths)')+'<input id="l-b" inputmode="decimal" value="'+esc(dr.b||'')+'"></label><label>'+L('衣服现在 cm','Garment now cm')+'<input id="l-n" inputmode="decimal" value="'+esc(dr.n||'')+'"></label></div><label>'+L('改到 cm','Target cm')+'<input id="l-t" inputmode="decimal" value="'+esc(dr.t||'')+'"></label><button class="jc-b">'+L('加入改衣单','Add to slip')+'</button></form>')+(S.err?'<p class="jc-err" role="alert">'+T(S.err)+'</p>':'')
 +'<p class="jc-note">'+L('最少放松量：腰 2 cm、臀 4 cm。缝份：腰臀 3 cm、长度 4 cm、袖 2 cm。','Minimum ease: waist 2 cm, hip 4 cm. Seam allowance: waist and hip 3 cm, length 4 cm, sleeve 2 cm.')+'</p></section></div>'
 +'<div class="jc-foot"><button class="jc-b o" data-act="csv">'+L('导出改衣单 CSV','Export slip CSV')+'</button><button class="jc-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function num(v){ return v===''||isNaN(+v)?null:+v; }
document.addEventListener('submit',function(e){ var f=e.target;
 if(f.id==='lf'){ e.preventDefault(); var p=$('#l-p').value,bs=$('#l-b').value.trim(),ns=$('#l-n').value.trim(),ts=$('#l-t').value.trim(),b=num(bs),n=num(ns),t=num(ts),q=P[p]; S.draft={p:p,b:bs,n:ns,t:ts};
  if(n===null||t===null||n<1||t<1||n>200||t>200) S.err=LL('衣服现在和目标都要填 1–200 cm','Garment now and target must both be 1–200 cm');
  else if(q.ease&&(b===null||b<=0||b>200)) S.err=LL('腰臀要先量身体尺寸','Measure the body first for waist and hip');
  else if(n===t) S.err=LL('目标和现在一样，不用改','Target equals current size — nothing to alter');
  else if(q.ease&&t<b+q.ease) S.err=LL('太紧了：身体 '+b+' cm，至少要 '+(b+q.ease)+' cm','Too tight: body is '+b+' cm, needs at least '+(b+q.ease)+' cm');
  else if(t-n>q.seam) S.err=LL('放出 '+(t-n)+' cm 超过缝份 '+q.seam+' cm，放不出来','Letting out '+(t-n)+' cm exceeds the '+q.seam+' cm seam allowance');
  else { S.ln.push({id:PX.uid(),p:p,body:q.ease?b:0,now:n,tgt:t,res:null}); S.err=null; S.draft=null; }
  save(); paint(); return; }
 if(f.classList.contains('jc-res')){ e.preventDefault(); var x=ln(f.dataset.id),r=num(f.querySelector('input').value.trim());
  if(r===null||r<1||r>200){ S.ferr=LL('成品尺寸填 1–200 cm','Result must be 1–200 cm'); } else { x.res=r; S.ferr=null; if(off(x)>1) PX.toast(L('差超过 1 cm，记为免费返工','Over 1 cm off — free rework')); }
  save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.del){ S.ln=S.ln.filter(function(x){ return x.id!==d.del; }); save(); paint(); return; }
 if(d.act==='ok'){ if(!S.ln.length){ S.ferr=LL('改衣单是空的，先加改动项','The slip is empty — add a line first'); save(); paint(); return; } PX.confirm(L('顾客确认？','Customer confirms?'),L('确认后改衣单锁定，按单下剪。','The slip will be locked and cutting starts.'),L('确认','Confirm'),function(){ S.ok=true; S.ferr=null; save(); paint(); }); return; }
 if(d.act==='csv'){ var rows=[[L('部位','Part'),L('身体','Body'),L('现在','Now'),L('目标','Target'),L('成品','Result'),L('返工','Rework')]]; S.ln.forEach(function(x){ rows.push([T(P[x.p].n),x.body||'',x.now,x.tgt,x.res==null?'':x.res,off(x)>1?L('是','Yes'):'']); }); PX.csv('fittape-slip.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('改衣单回到示例。','The slip returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.ferr=null; paint(); }); paint();
})();
