/* PillWeek — remembering medicine, as a seven-day pill organiser. Each med is assigned to morning / noon / evening /
   bedtime slots; the box shows a compartment per day and slot. Tap today's compartment to flip the lid (taken),
   past slots left closed turn red (missed). Stock counts down with every dose and warns when under 7 days.
   Add or remove meds with validation, see weekly adherence, export CSV. Fictional data; not medical advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,DAY=864e5;
var SL=[{id:'am',n:LL('早','AM'),h:8,f:LL('早上 8 点','8 am')},{id:'noon',n:LL('中','Noon'),h:12,f:LL('中午 12 点','12 pm')},{id:'pm',n:LL('晚','PM'),h:18,f:LL('晚上 6 点','6 pm')},{id:'bed',n:LL('睡前','Bed'),h:22,f:LL('睡前 10 点','10 pm')}];
var WD=[LL('周一','Mon'),LL('周二','Tue'),LL('周三','Wed'),LL('周四','Thu'),LL('周五','Fri'),LL('周六','Sat'),LL('周日','Sun')];
var COL=['#E0574A','#3E8ED0','#E5B33C','#5BAA6A','#9A6BC8','#E08A3C'];
function dIdx(t){ return (new Date(t).getDay()+6)%7; }
function monday(t){ var d=new Date(t); d.setHours(0,0,0,0); return d.getTime()-dIdx(t)*DAY; }
function seed(){ var n=Date.now(),td=dIdx(n),h=new Date(n).getHours(),meds=[{id:'m1',n:LL('降压药 A','BP tablet A'),dose:LL('1 片','1 tablet'),sl:['am'],stock:21,c:0},{id:'m2',n:LL('二甲双胍','Metformin'),dose:LL('1 片','1 tablet'),sl:['am','pm'],stock:9,c:1},{id:'m3',n:LL('维生素 D','Vitamin D'),dose:LL('1 粒','1 capsule'),sl:['noon'],stock:40,c:2},{id:'m4',n:LL('他汀','Statin'),dose:LL('1 片','1 tablet'),sl:['bed'],stock:5,c:3}],tk={};
 for(var d=0;d<=td;d++) SL.forEach(function(s){ if(d<td||s.h<=h){ var miss=(d===1&&s.id==='noon')||(d===3&&s.id==='bed'); if(!miss) tk[d+'-'+s.id]=monday(n)+d*DAY+s.h*36e5+Math.round(Math.random()*20)*6e4; } });
 return {wk:monday(n),meds:meds,tk:tk,err:null,draft:null,shift:0}; }
var st=PX.store('pillweek',seed,1),S=st.s; function save(){ st.save(); }
function now(){ return Date.now()+S.shift; }
function nm(m){ return typeof m.n==='string'?m.n:T(m.n); } function ds(m){ return typeof m.dose==='string'?m.dose:T(m.dose); }
function medsIn(sid){ return S.meds.filter(function(m){ return m.sl.indexOf(sid)>=0; }); }
function syncWeek(){ var wk=monday(now()); if(S.wk!==wk){ S.wk=wk; S.tk={}; S.doses={}; save(); } }
function initDoses(){ S.doses=S.doses||{}; Object.keys(S.tk).forEach(function(k){ if(!S.doses[k]) S.doses[k]=medsIn(k.split('-')[1]).map(function(m){ return {id:m.id,n:m.n}; }); }); }
syncWeek(); initDoses();
function stat(d,s){ var t=now(),td=dIdx(t),h=new Date(t).getHours()+new Date(t).getMinutes()/60; if(!medsIn(s.id).length) return 'none'; if(S.tk[d+'-'+s.id]) return 'taken'; if(d<td||(d===td&&h>=s.h+2)) return 'miss'; if(d===td&&h>=s.h-1) return 'due'; return 'later'; }
function adh(){ var due=0,ok=0; for(var d=0;d<7;d++) SL.forEach(function(s){ var x=stat(d,s); if(x==='taken'||x==='miss'){ due++; if(x==='taken') ok++; } }); return {due:due,ok:ok,p:due?Math.round(ok/due*100):100}; }
function daysLeft(m){ return Math.floor(m.stock/Math.max(1,m.sl.length)); }
function cell(d,s){ var x=stat(d,s),ms=medsIn(s.id),td=dIdx(now());
 return '<button class="yh-c yh-'+x+(d===td?' today':'')+'" data-cell="'+d+'-'+s.id+'"'+(x==='none'||x==='later'?' disabled':'')+' aria-label="'+T(WD[d])+' '+T(s.f)+' · '+{taken:L('已服','Taken'),miss:L('漏服','Missed'),due:L('该吃了','Due now'),later:L('未到时间','Not yet'),none:L('无药','Empty')}[x]+'"><span class="yh-lid"></span><span class="yh-pills">'+ms.map(function(m){ return '<i style="background:'+COL[m.c%COL.length]+'"></i>'; }).join('')+'</span></button>'; }
function paint(){ syncWeek(); var td=dIdx(now()),a=adh(),low=S.meds.filter(function(m){ return daysLeft(m)<7; }),dr=S.draft||{};
 $('#app').innerHTML=PX.ribbon(L('数据为虚构示例；提醒是演示，不构成医疗建议，用药请遵医嘱','Data is fictional; reminders are a demo, not medical advice — follow your doctor'))+'<div class="yh-wrap"><header class="yh-h"><h1>PillWeek</h1><p>'+L('一周药盒：吃过的格子掀开盖子，漏掉的格子变红','A weekly pill box: lids flip open when taken, missed compartments turn red')+'</p></header>'
 +'<div class="yh-main"><section class="yh-box"><div class="yh-grid"><span></span>'+WD.map(function(w,i){ return '<b class="'+(i===td?'cur':'')+'">'+T(w)+'</b>'; }).join('')
 +SL.map(function(s){ return '<span class="yh-sl">'+T(s.n)+'<small>'+T(s.f)+'</small></span>'+WD.map(function(w,d){ return cell(d,s); }).join(''); }).join('')+'</div>'
 +'<div class="yh-legend"><span><i class="taken"></i>'+L('已服','Taken')+'</span><span><i class="due"></i>'+L('该吃了','Due now')+'</span><span><i class="miss"></i>'+L('漏服','Missed')+'</span><span><i class="later"></i>'+L('未到时间','Not yet')+'</span></div>'
 +'<div class="yh-row"><button class="yh-b o" data-act="ff">'+L('演示快进 2 小时','Demo: skip 2 hours')+'</button><span class="yh-now">'+L('现在：','Now: ')+T(WD[td])+' '+PX.time(now())+'</span></div></section>'
 +'<div class="yh-col"><section class="yh-card"><h2>'+L('本周按时服药','On time this week')+'</h2><div class="yh-kpi"><div><b>'+a.p+'%</b><span>'+L('服药率','Adherence')+'</span></div><div><b>'+a.ok+'/'+a.due+'</b><span>'+L('已到时间的格子','Slots due so far')+'</span></div><div><b>'+(a.due-a.ok)+'</b><span>'+L('漏服','Missed')+'</span></div></div>'
 +(low.length?'<p class="yh-warn" role="status">'+L('快吃完了：','Running low: ')+low.map(function(m){ return esc(nm(m))+L('（剩 ',' (')+daysLeft(m)+L(' 天）',' days left)'); }).join(L('、',', '))+'</p>':'<p class="yh-note">'+L('所有药都还够吃 7 天以上。','Every med has at least 7 days left.')+'</p>')+'</section>'
 +'<section class="yh-card"><h2>'+L('药品清单','Medicines')+'</h2>'+(S.meds.length?'<ul class="yh-meds">'+S.meds.map(function(m){ var dl=daysLeft(m); return '<li><i style="background:'+COL[m.c%COL.length]+'"></i><div><b>'+esc(nm(m))+'</b><span>'+esc(ds(m))+' · '+m.sl.map(function(id){ return T(SL.filter(function(s){ return s.id===id; })[0].n); }).join(' / ')+'</span></div><em class="'+(dl<7?'low':'')+'">'+L('库存 ','Stock ')+m.stock+'</em><button class="yh-mini" data-refill="'+m.id+'">'+L('补 30','+30')+'</button><button class="yh-x" data-del="'+m.id+'" aria-label="'+L('删除','Delete')+'">×</button></li>'; }).join('')+'</ul>':'<p class="yh-empty">'+L('药盒是空的。在下面添加第一种药。','The box is empty. Add your first medicine below.')+'</p>')
 +'<form id="medf" class="yh-form"><label>'+L('药名','Name')+'<input id="m-n" maxlength="30" value="'+esc(dr.n||'')+'"></label><label>'+L('每次剂量','Dose')+'<input id="m-d" maxlength="20" placeholder="'+L('如 1 片','e.g. 1 tablet')+'" value="'+esc(dr.d||'')+'"></label><label>'+L('现有数量','In stock')+'<input id="m-s" inputmode="numeric" value="'+esc(dr.s||'')+'"></label><fieldset><legend>'+L('什么时候吃','When')+'</legend>'+SL.map(function(s){ return '<label><input type="checkbox" name="msl" value="'+s.id+'"'+((dr.sl||[]).indexOf(s.id)>=0?' checked':'')+'> '+T(s.n)+'</label>'; }).join('')+'</fieldset><button class="yh-b">'+L('放进药盒','Add to box')+'</button></form>'+(S.err?'<p class="yh-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div></div>'
 +'<div class="yh-foot"><button class="yh-b o" data-act="newwk">'+L('新的一周（清空格子）','New week (empty the box)')+'</button><button class="yh-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="yh-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='medf') return; e.preventDefault(); var n=$('#m-n').value.trim(),d=$('#m-d').value.trim(),s=$('#m-s').value.trim(),sl=[].map.call(document.querySelectorAll('input[name=msl]:checked'),function(x){ return x.value; });
 S.draft={n:n,d:d,s:s,sl:sl};
 if(!n) S.err=LL('请填写药名','Enter a name'); else if(S.meds.some(function(m){ return nm(m)===n; })) S.err=LL('药盒里已经有这种药了','That medicine is already in the box'); else if(!/^\d+$/.test(s)||+s>999) S.err=LL('现有数量请填 0–999 的整数','Stock must be a whole number 0–999'); else if(!sl.length) S.err=LL('至少选一个服药时间','Pick at least one time');
 else { S.err=null; S.draft=null; var c=S.meds.length?Math.max.apply(null,S.meds.map(function(m){ return m.c; }))+1:0; S.meds.push({id:PX.uid('m'),n:n,dose:d||L('1 份','1 dose'),sl:sl,stock:+s,c:c}); PX.toast(L('已放进药盒','Added to the box')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-cell],[data-del],[data-refill]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.cell){ var sid=d.cell.split('-')[1],ms=medsIn(sid); if(S.tk[d.cell]){ var doses=S.doses[d.cell]||[]; delete S.tk[d.cell]; delete S.doses[d.cell]; S.meds.forEach(function(m){ if(doses.some(function(x){ return x.id===m.id; })) m.stock++; }); PX.toast(L('已撤销','Undone')); } else { if(ms.some(function(m){ return m.stock<=0; })){ PX.toast(L('库存不足，请先补药','Insufficient stock — refill first')); return; } S.tk[d.cell]=now(); S.doses[d.cell]=ms.map(function(m){ return {id:m.id,n:m.n}; }); ms.forEach(function(m){ m.stock=Math.max(0,m.stock-1); }); PX.toast(L('已服：','Taken: ')+ms.map(nm).join(L('、',', '))); } }
 else if(d.refill){ S.meds.forEach(function(m){ if(m.id===d.refill) m.stock+=30; }); PX.toast(L('库存 +30','Stock +30')); }
 else if(d.del){ var m=S.meds.filter(function(x){ return x.id===d.del; })[0]; PX.confirm(L('从药盒拿掉？','Remove from the box?'),esc(nm(m)),L('拿掉','Remove'),function(){ S.meds=S.meds.filter(function(x){ return x!==m; }); save(); paint(); },true); return; }
 else if(d.act==='ff'){ S.shift+=2*36e5; if(monday(now())!==S.wk){ S.wk=monday(now()); S.tk={}; S.doses={}; PX.toast(L('新的一周开始了','A new week has started')); } }
 else if(d.act==='newwk'){ PX.confirm(L('开始新的一周？','Start a new week?'),L('本周的服药记录会清空（CSV 可以先导出）。','This week’s ticks will be cleared (export CSV first if needed).'),L('清空','Clear'),function(){ S.tk={}; S.doses={}; save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('日期','Day'),L('时段','Slot'),L('药品','Medicines'),L('状态','Status'),L('服药时间','Taken at')]],K={taken:L('已服','Taken'),miss:L('漏服','Missed'),due:L('该吃了','Due'),later:L('未到时间','Not yet')};
  for(var i=0;i<7;i++) SL.forEach(function(s){ var x=stat(i,s); if(x==='none') return; rows.push([T(WD[i]),T(s.f),(S.tk[i+'-'+s.id]?(S.doses[i+'-'+s.id]||[]).map(nm):medsIn(s.id).map(nm)).join(' + '),K[x],S.tk[i+'-'+s.id]?PX.time(S.tk[i+'-'+s.id]):'']); }); PX.csv('pillweek.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('药品和服药记录回到示例。','Medicines and ticks return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); initDoses(); paint(); },true); return; }
 else return; save(); paint(); });
setInterval(function(){ var a=document.activeElement; if(!document.querySelector('.px-modal.on')&&!(a&&/INPUT|SELECT/.test(a.tagName))) paint(); },60000);
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
