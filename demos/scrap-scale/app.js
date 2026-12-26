/* ScrapScale — a recycling stall weighs in front of the seller. Before the first ticket of the day the scale must
   pass a 5 kg test-weight check (within ±2 %); a tampered scale fails and blocks tickets. Each ticket shows category,
   posted price, gross, tare (basket) and net weight. Fictional stall; prices and payouts are simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CATS=[{n:LL('纸板','Cardboard'),p:1.2},{n:LL('塑料瓶','PET bottles'),p:2.0},{n:LL('废铁','Scrap iron'),p:1.6},{n:LL('旧书报','Old paper'),p:1.0}];
function seed(){ return {day:5,cal:null,bias:0,err:null,draft:null,
 log:[{d:4,c:0,g:31.5,t:1.5,ok:1},{d:4,c:1,g:8.2,t:0.6,ok:1},{d:4,cal:1,r:4.98,ok:1}]}; }
var st=PX.store('scrapscale',seed,1),S=st.s; function save(){ st.save(); }
function net(x){ return Math.max(0,+(x.g-x.t).toFixed(2)); }
function amt(x){ return +(net(x)*CATS[x.c].p).toFixed(2); }
function ok(){ return S.cal&&S.cal.ok; }
function dial(v){ var a=Math.min(1,(v||0)/50)*180-90; return '<svg viewBox="0 0 300 180" class="zr-svg" role="img" aria-label="'+L('读数 '+(v||0)+' 公斤','Reading '+(v||0)+' kg')+'"><path d="M40 150 A110 110 0 0 1 260 150" fill="none" stroke="#C9D9C4" stroke-width="16"/>'
 +[0,10,20,30,40,50].map(function(k){ var r=(k/50*180-180)*Math.PI/180; return '<text x="'+(150+128*Math.cos(r)).toFixed(0)+'" y="'+(158+128*Math.sin(r)).toFixed(0)+'" font-size="14" text-anchor="middle" fill="#14261A">'+k+'</text>'; }).join('')
 +'<line x1="150" y1="150" x2="150" y2="56" stroke="'+(S.cal&&!S.cal.ok?'#DC2626':'#15803D')+'" stroke-width="5" stroke-linecap="round" transform="rotate('+a.toFixed(1)+' 150 150)"/><circle cx="150" cy="150" r="9" fill="#14261A"/><text x="150" y="176" font-size="16" font-weight="700" text-anchor="middle" fill="#14261A">'+(v||0)+' kg</text></svg>'; }
function paint(){ var dr=S.draft||{},today=S.log.filter(function(x){ return x.d===S.day&&!x.cal; }),last=S.rd||0;
 $('#app').innerHTML=PX.ribbon(L('回收站为虚构示例，价格和付款只是模拟','A fictional stall; prices and payouts are simulated'))+'<div class="zr-wrap"><header class="zr-h"><h1>ScrapScale</h1><p>'+L('当着卖家的面称：每天第一单之前先放 5 公斤标准砝码校秤，误差超过 ±2% 就停用；每张称重单写清品类、牌价、毛重、筐重和净重，卖家看得见每一步。','Weigh in front of the seller. Before the first ticket each day, check the scale with a 5 kg test weight; more than ±2 % off and it is out of use. Every ticket shows category, posted price, gross, basket tare and net weight.')+'</p></header>'
 +'<div class="zr-kpi"><div><b>'+today.length+'</b><span>'+L('今日单数','Tickets today')+'</span></div><div><b>'+today.reduce(function(s,x){ return s+net(x); },0).toFixed(1)+' kg</b><span>'+L('今日净重','Net today')+'</span></div><div class="'+(ok()?'':'bad')+'"><b>'+(S.cal?(S.cal.ok?L('合格','Passed'):L('停用','Out of use')):L('未校','Not checked'))+'</b><span>'+L('今日校秤','Scale check')+'</span></div></div>'
 +'<div class="zr-main"><section class="zr-card">'+dial(last)+'<p class="zr-cal'+(ok()?'':' bad')+'">'+(S.cal?L('砝码 5 kg，秤显示 '+S.cal.r+' kg（'+(S.cal.ok?'误差在 ±2% 内':'超差，停用待检')+'）','5 kg weight read '+S.cal.r+' kg ('+(S.cal.ok?'within ±2 %':'out of tolerance; scale stopped')+')'):L('今天还没校秤，先放砝码','Not checked today — put the test weight on first'))+'</p>'
 +'<div class="zr-row"><button class="zr-b o" data-act="cal">'+L('放 5 kg 砝码校秤','Check with 5 kg weight')+'</button><button class="zr-b o" data-act="bias">'+L(S.bias?'把秤修好':'秤被动了手脚（演示）',S.bias?'Repair the scale':'Tamper the scale (demo)')+'</button><button class="zr-b o" data-act="day">'+L('第 '+S.day+' 天 → 下一天','Day '+S.day+' → next')+'</button></div>'
 +'<h2>'+L('牌价','Posted prices')+'</h2><ul class="zr-price">'+CATS.map(function(c){ return '<li>'+T(c.n)+' ¥'+c.p.toFixed(2)+'/kg</li>'; }).join('')+'</ul></section>'
 +'<section class="zr-card"><h2>'+L('称重单','Weigh ticket')+'</h2><form id="wf" class="zr-form" novalidate><label>'+L('品类','Category')+'<select id="w-c">'+CATS.map(function(c,i){ return '<option value="'+i+'"'+(+dr.c===i?' selected':'')+'>'+T(c.n)+'</option>'; }).join('')+'</select></label><div class="zr-two"><label>'+L('毛重 kg','Gross kg')+'<input id="w-g" inputmode="decimal" value="'+esc(dr.g||'')+'"></label><label>'+L('筐重 kg','Basket tare kg')+'<input id="w-t" inputmode="decimal" value="'+esc(dr.t||'')+'"></label></div><button class="zr-b">'+L('开单','Issue ticket')+'</button></form>'+(S.err?'<p class="zr-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('记录','Log')+'</h2>'+(S.log.length?'<ol class="zr-log">'+S.log.slice().reverse().map(function(x){ return x.cal?'<li class="'+(x.ok?'':'bad')+'"><b>'+L('第 '+x.d+' 天校秤 · '+(x.ok?'合格':'超差停用'),'Day '+x.d+' check · '+(x.ok?'passed':'failed'))+'</b><span>'+L('5 kg 砝码显示 '+x.r+' kg','5 kg weight read '+x.r+' kg')+'</span></li>':'<li><b>'+L('第 '+x.d+' 天 · '+T(CATS[x.c].n),'Day '+x.d+' · '+T(CATS[x.c].n))+' · ¥'+amt(x).toFixed(2)+'</b><span>'+L('毛重 '+x.g+' − 筐 '+x.t+' = 净重 '+net(x)+' kg × ¥'+CATS[x.c].p.toFixed(2),'gross '+x.g+' − tare '+x.t+' = net '+net(x)+' kg × ¥'+CATS[x.c].p.toFixed(2))+'</span></li>'; }).join('')+'</ol>':'<p class="zr-note">'+L('还没有记录。','No records yet.')+'</p>')+'</section></div>'
 +'<div class="zr-foot"><button class="zr-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="zr-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function readDraft(){
 S.draft={c:+$('#w-c').value,g:$('#w-g').value,t:$('#w-t').value};
 var v=Number(S.draft.g); if(Number.isFinite(v)&&v>=0&&v<=50){ S.rd=v; var svg=$('.zr-svg'); if(svg) svg.outerHTML=dial(v); }
 save();
}
document.addEventListener('input',function(e){ if(e.target.id==='w-g'||e.target.id==='w-t') readDraft(); });
document.addEventListener('change',function(e){ if(e.target.id==='w-c') readDraft(); });
document.addEventListener('submit',function(e){ if(e.target.id!=='wf') return; e.preventDefault();
 var c=+$('#w-c').value,gs=$('#w-g').value.trim(),ts=$('#w-t').value.trim()||'0',g=+gs,t=+ts; S.draft={c:c,g:gs,t:$('#w-t').value.trim()}; if(Number.isFinite(g)&&g>=0&&g<=50) S.rd=g;
 if(!S.cal) S.err=LL('今天还没校秤，先放 5 kg 砝码','Check the scale with the 5 kg weight first');
 else if(!S.cal.ok) S.err=LL('秤超差停用，修好并重新校秤后才能开单','The scale failed; repair and recheck before issuing tickets');
 else if(!gs||isNaN(g)||g<=0||g>50) S.err=LL('毛重要在 0–50 kg 之间','Gross must be between 0 and 50 kg');
 else if(isNaN(t)||t<0||t>=g||+t.toFixed(2)>=+g.toFixed(2)) S.err=LL('筐重不能为负，也不能大于等于毛重','Tare cannot be negative or at least the gross');
 else { var x={d:S.day,c:c,g:+g.toFixed(2),t:+t.toFixed(2),ok:1}; S.log.push(x); S.err=null; S.draft={c:c}; S.rd=x.g; PX.toast(L('付款 ¥'+amt(x).toFixed(2)+'（模拟）','Pay ¥'+amt(x).toFixed(2)+' (simulated)')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='cal'){ var r=+(5*(1+(S.bias?-0.3:0.004))).toFixed(2),o=Math.abs(r-5)/5<=0.02; S.cal={r:r,ok:o}; S.log.push({d:S.day,cal:1,r:r,ok:o?1:0}); S.err=null; S.rd=r; save(); paint(); return; }
 if(d.act==='bias'){ S.bias=S.bias?0:1; S.cal=null; save(); paint(); PX.toast(L('需要重新校秤','Recheck the scale')); return; }
 if(d.act==='day'){ S.day++; S.cal=null; S.draft=null; S.err=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('天','Day'),L('类型','Type'),L('品类','Category'),L('毛重','Gross'),L('筐重','Tare'),L('净重','Net'),L('金额（模拟）','Amount (simulated)')]]; S.log.forEach(function(x){ rows.push(x.cal?[x.d,L('校秤','Check'),'',x.r,'','',x.ok?L('合格','Passed'):L('超差','Failed')]:[x.d,L('称重','Ticket'),T(CATS[x.c].n),x.g,x.t,net(x),amt(x).toFixed(2)]); }); PX.csv('scrapscale-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录和秤回到示例。','The log and scale return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
