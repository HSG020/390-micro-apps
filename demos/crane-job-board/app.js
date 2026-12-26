/* CraneView — a job board for a small contractor, seen from the tower crane. Each job is a plot on the site plan whose building rises with its progress; the crane's jib swings to the job you select. The job card compares progress, cost to date and what's been invoiced and paid (accounting figures are simulated, not a real Xero link): cost running ahead of progress is flagged, unbilled work shows how much can be invoiced, and unpaid invoices past 30 days are overdue. Raise a progress invoice (amount checked against unbilled work), mark invoices paid, skip days, export CSV. Fictional jobs. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function seed(){ var j=function(id,n,x,y,w,h,ct,bud,pg,cost,inv){ return {id:id,n:n,x:x,y:y,w:w,h:h,ct:ct,bud:bud,pg:pg,cost:cost,inv:inv}; };
 return {day:40,sel:'b',jobs:[
  j('a',{zh:'滨江咖啡店翻新',en:'Riverside café refit'},40,40,110,80,180000,140000,90,118000,[{id:'i1',amt:90000,d:5,paid:1},{id:'i2',amt:54000,d:30,paid:0}]),
  j('b',{zh:'南湖小学风雨操场',en:'Nanhu school canopy'},190,30,140,100,620000,520000,40,260000,[{id:'i3',amt:124000,d:2,paid:0}]),
  j('c',{zh:'青禾仓库加层',en:'Qinghe warehouse extension'},360,50,120,120,850000,700000,60,330000,[{id:'i4',amt:255000,d:12,paid:1},{id:'i5',amt:170000,d:35,paid:0}]),
  j('d',{zh:'启明小区连廊',en:'Qiming estate walkway'},60,190,150,70,240000,200000,20,72000,[]),
  j('e',{zh:'北岸诊所无障碍坡道',en:'North Shore clinic ramp'},250,200,90,90,96000,80000,100,79000,[{id:'i6',amt:96000,d:20,paid:1}]),
  j('f',{zh:'远帆物流门卫室',en:'Farsail gatehouse'},380,210,100,80,150000,120000,0,0,[])],err:null}; }
var st=PX.store('craneview',seed,1),S=st.s; function save(){ st.save(); }
function m(v){ return '¥'+Number(v).toLocaleString('en-US',{maximumFractionDigits:2}); }
function F(j){ var inv=j.inv.reduce(function(t,i){return t+i.amt;},0),paid=j.inv.filter(function(i){return i.paid;}).reduce(function(t,i){return t+i.amt;},0),earned=j.ct*j.pg/100,unb=Math.max(0,earned-inv),over=j.inv.filter(function(i){return !i.paid&&S.day-i.d>30;}),burn=j.pg<100&&j.cost>j.bud*j.pg/100*1.1&&j.cost>0;
 return {inv:inv,paid:paid,earned:earned,unb:unb,over:over,burn:burn,owed:inv-paid}; }
function errText(){ return {amt:L('开票金额要大于 0，且不能超过可开票金额','Invoice must be above 0 and no more than the unbilled amount'),pg:L('进度不能低于已开票的比例','Progress can’t drop below what’s already invoiced')}[S.err]||''; }
function paint(){ var j=S.jobs.filter(function(x){return x.id===S.sel;})[0],f=F(j),cx=280,cy=170,ang=Math.atan2(j.y+j.h/2-cy,j.x+j.w/2-cx)*180/Math.PI;
 var tot={wip:0,owed:0,over:0,unb:0}; S.jobs.forEach(function(x){ var g=F(x); tot.owed+=g.owed; tot.unb+=g.unb; tot.over+=g.over.reduce(function(t,i){return t+i.amt;},0); });
 var plots=S.jobs.map(function(x){ var g=F(x),fl=Math.round(x.pg/20),bld=''; for(var i=0;i<fl;i++) bld+='<rect x="'+(x.x+8+i*3)+'" y="'+(x.y+8-i*3)+'" width="'+(x.w-16)+'" height="'+(x.h-16)+'" class="cv-floor" style="--i:'+i+'"/>';
  return '<g class="cv-plot'+(x.id===S.sel?' sel':'')+(g.burn||g.over.length?' warn':'')+'" data-job="'+x.id+'" tabindex="0" role="button" aria-label="'+PX.esc(tx(x.n))+'"><rect x="'+x.x+'" y="'+x.y+'" width="'+x.w+'" height="'+x.h+'" class="cv-lot"/>'+bld+'<text x="'+(x.x+x.w/2)+'" y="'+(x.y+x.h+16)+'" class="cv-lbl">'+x.pg+'%</text></g>'; }).join('');
 var unpaid=j.inv.filter(function(i){return !i.paid;});
 $('#app').innerHTML=PX.ribbon(L('演示：项目虚构，财务数据为模拟，未连接 Xero','Demo: fictional jobs; accounting figures are simulated, not connected to Xero'))
 +'<div class="cv-w"><header><h1>CraneView</h1><span>'+L('塔吊视角工地看板：进度、成本、开票一屏看完','A contractor’s job board from the tower crane: progress, cost and invoicing at a glance')+'</span><div class="cv-day">'+L('第 '+S.day+' 天','Day '+S.day)+'<button class="cv-b o" data-act="d7">+7 '+L('天','days')+'</button></div></header>'
 +'<div class="cv-tot"><div><span>'+L('应收未收','Receivable')+'</span><b>'+m(tot.owed)+'</b></div><div class="'+(tot.over?'bad':'')+'"><span>'+L('逾期 30 天以上','Overdue 30+ days')+'</span><b>'+m(tot.over)+'</b></div><div><span>'+L('已完工未开票','Earned, not invoiced')+'</span><b>'+m(tot.unb)+'</b></div><div><span>'+L('在建项目','Live jobs')+'</span><b>'+S.jobs.filter(function(x){return x.pg<100;}).length+'</b></div></div>'
 +'<div class="cv-g"><section class="cv-site"><svg viewBox="0 0 520 320" class="cv-map"><rect width="520" height="320" class="cv-ground"/><path d="M0 170 H520 M280 0 V320" class="cv-road"/>'+plots+'<g class="cv-crane"><circle cx="'+cx+'" cy="'+cy+'" r="14" class="cv-mast"/><g style="transform:rotate('+ang.toFixed(1)+'deg);transform-origin:'+cx+'px '+cy+'px" class="cv-jibg"><rect x="'+(cx-40)+'" y="'+(cy-4)+'" width="200" height="8" class="cv-jib"/><rect x="'+(cx-52)+'" y="'+(cy-9)+'" width="20" height="18" class="cv-cw"/></g></g></svg><p class="cv-hint">'+L('点一块地看项目，塔吊会转过去。','Tap a plot to open the job; the crane swings over.')+'</p></section>'
 +'<section class="cv-card"><h2>'+PX.esc(tx(j.n))+'</h2><label>'+L('完工进度','Progress')+' <b>'+j.pg+'%</b><input type="range" min="0" max="100" step="10" value="'+j.pg+'" id="cvP"></label>'
 +'<dl><dt>'+L('合同额','Contract')+'</dt><dd>'+m(j.ct)+'</dd><dt>'+L('成本预算','Cost budget')+'</dt><dd>'+m(j.bud)+'</dd><dt>'+L('已花成本','Cost to date')+'</dt><dd>'+m(j.cost)+'</dd><dt>'+L('按进度应得','Earned by progress')+'</dt><dd>'+m(f.earned)+'</dd><dt>'+L('已开票','Invoiced')+'</dt><dd>'+m(f.inv)+'</dd><dt>'+L('已收款','Paid')+'</dt><dd>'+m(f.paid)+'</dd></dl>'
 +(f.burn?'<p class="cv-flag bad">'+L('成本跑在进度前面：按 '+j.pg+'% 进度应花约 '+m(j.bud*j.pg/100)+'，已经花了 '+m(j.cost),'Cost is ahead of progress: at '+j.pg+'% you’d expect about '+m(j.bud*j.pg/100)+', but '+m(j.cost)+' is spent')+'</p>':'')
 +(f.over.length?'<p class="cv-flag bad">'+L(f.over.length+' 张发票逾期超过 30 天',f.over.length+' invoice(s) over 30 days unpaid')+'</p>':'')
 +(f.unb>0?'<p class="cv-flag">'+L('可以再开票 ','You can invoice ')+'<b>'+m(f.unb)+'</b></p>':'<p class="cv-flag ok">'+L('已开票跟上了进度','Invoicing is up to date')+'</p>')
 +'<div class="cv-inv"><input id="cvA" inputmode="numeric" value="'+Math.round(f.unb)+'" aria-label="'+L('开票金额','Invoice amount')+'"><button class="cv-b" data-act="raise"'+(f.unb>0?'':' disabled')+'>'+L('开进度发票（模拟）','Raise progress invoice (simulated)')+'</button></div>'+(S.err?'<p class="cv-err" role="alert">'+errText()+'</p>':'')
 +'<h3>'+L('发票','Invoices')+'</h3>'+(j.inv.length?'<ul class="cv-list">'+j.inv.map(function(i){ var age=S.day-i.d; return '<li class="'+(i.paid?'paid':age>30?'late':'')+'"><span>'+m(i.amt)+'</span><small>'+L('第 '+i.d+' 天开 · ','Raised day '+i.d+' · ')+(i.paid?L('已收','paid'):L(age+' 天未收',age+' d unpaid'))+'</small>'+(i.paid?'':'<button class="cv-b o" data-paid="'+i.id+'">'+L('标记已收','Mark paid')+'</button>')+'</li>'; }).join('')+'</ul>':'<p class="cv-empty">'+L('这个项目还没开过票。','No invoices on this job yet.')+'</p>')
 +'<div class="cv-btns"><button class="cv-b o" data-act="csv">'+L('导出项目 CSV','Export jobs CSV')+'</button><button class="cv-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='cvP'){ var b=e.target.parentNode.querySelector('b'); if(b) b.textContent=e.target.value+'%'; } });
document.addEventListener('change',function(e){ if(e.target.id==='cvP'){ var j=S.jobs.filter(function(x){return x.id===S.sel;})[0],v=+e.target.value,f=F(j); if(j.ct*v/100<f.inv-1e-7){ S.err='pg'; } else { j.pg=v; S.err=null; if(v===100) PX.confetti(); } save(); paint(); var r=$('#cvP'); r&&r.focus(); } });
document.addEventListener('keydown',function(e){ var g=e.target.closest&&e.target.closest('[data-job]'); if(g&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); S.sel=g.getAttribute('data-job'); S.err=null; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var g=ev.target.closest('[data-job]'); if(g){ S.sel=g.getAttribute('data-job'); S.err=null; save(); paint(); return; }
 var b=ev.target.closest('[data-paid],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,j=S.jobs.filter(function(x){return x.id===S.sel;})[0];
 if(d.paid){ j.inv.forEach(function(i){ if(i.id===d.paid) i.paid=1; }); PX.toast(L('已标记收款（模拟）','Marked paid (simulated)')); }
 else if(d.act==='d7') S.day+=7;
 else if(d.act==='raise'){ var a=Number($('#cvA').value),f=F(j); if(!Number.isFinite(a)||a<.01||Math.abs(a*100-Math.round(a*100))>1e-7||a>f.unb+1e-7){ S.err='amt'; } else { j.inv.push({id:PX.uid('i'),amt:Math.round(a*100)/100,d:S.day,paid:0}); S.err=null; PX.toast(L('已开票 '+m(a)+'（模拟）','Invoice raised: '+m(a)+' (simulated)')); } }
 else if(d.act==='csv'){ PX.csv('craneview-jobs.csv',[[L('项目','Job'),L('进度%','Progress %'),L('合同额','Contract'),L('成本预算','Cost budget'),L('已花成本','Cost to date'),L('已开票','Invoiced'),L('已收款','Paid'),L('可开票','Unbilled'),L('逾期金额','Overdue')]].concat(S.jobs.map(function(x){ var g=F(x); return [tx(x.n),x.pg,x.ct,x.bud,x.cost,g.inv,g.paid,Math.round(g.unb*100)/100,g.over.reduce(function(t,i){return t+i.amt;},0)]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('项目、发票和日期回到示例。','Jobs, invoices and day return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
