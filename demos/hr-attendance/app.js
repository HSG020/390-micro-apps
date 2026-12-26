/* PunchRack — an hourly store team's punch clock and time-card rack. Pull a card from the rack, set the shop clock and insert it to stamp IN / BREAK / BACK / OUT; late arrivals (5+ min after the scheduled start) print in red, missing OUT is flagged. Each card shows the week's stamps, worked hours minus breaks, overtime over 40 h at 1.5× and a pay estimate. Manager can correct a stamp (with a reason logged). CSV timesheet export, restore demo. Staff and pay fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var DAYS=[LL('一','Mon'),LL('二','Tue'),LL('三','Wed'),LL('四','Thu'),LL('五','Fri'),LL('六','Sat'),LL('日','Sun')];
function m(h){ var p=h.split(':'); return +p[0]*60+ +p[1]; } function hm(x){ return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0'); }
function seed(){ return {sel:'s1',day:1,clock:'09:02',log:[],staff:[
 {id:'s1',n:LL('阿杰','Jay'),r:26,sch:['09:00','09:00','09:00','09:00','09:00',null,null],w:[{i:'08:58',b:'12:30',k:'13:00',o:'18:05'},{}, {},{},{},{},{}]},
 {id:'s2',n:LL('小雨','Yu'),r:24,sch:['13:00','13:00',null,'13:00','13:00','10:00','10:00'],w:[{i:'13:11',b:'',k:'',o:'21:00'},{i:'12:59'},{},{},{},{},{}]},
 {id:'s3',n:LL('老周','Zhou'),r:30,sch:['07:00','07:00','07:00','07:00','07:00','07:00',null],w:[{i:'06:55',b:'11:00',k:'11:30',o:'17:40'},{i:'06:58',b:'11:00',k:'11:30'},{},{},{},{},{}]},
 {id:'s4',n:LL('Mia','Mia'),r:22,sch:[null,null,'18:00','18:00','18:00','18:00','18:00'],w:[{},{},{},{},{},{},{}]}]}; }
var st=PX.store('punchrack',seed,1),S=st.s; function save(){ st.save(); }
function P(id){ return S.staff.filter(function(x){return x.id===id;})[0]; }
function worked(c){ if(!c.i||!c.o) return 0; var t=m(c.o)-m(c.i); if(c.b&&c.k) t-=m(c.k)-m(c.b); return Math.max(0,t); }
function late(p,d){ var c=p.w[d],s=p.sch[d]; return c.i&&s&&m(c.i)-m(s)>=5; }
function week(p){ var t=0; p.w.forEach(function(c){ t+=worked(c); }); var h=t/60,ot=Math.max(0,h-40); return {h:h,ot:ot,pay:Math.round((h-ot)*p.r+ot*p.r*1.5)}; }
function next(c){ return !c.i?'i':!c.b&&!c.o?'b':c.b&&!c.k?'k':!c.o?'o':null; }
var LB={i:LL('上班','IN'),b:LL('休息','BREAK'),k:LL('回来','BACK'),o:LL('下班','OUT')};
function card(p){ var w=week(p);
 return '<div class="pc-card"><div class="pc-ch"><b>'+esc(T(p.n))+'</b><span>¥'+p.r+L('/小时','/h')+'</span></div><table><thead><tr><th></th><th>'+L('排班','Sched')+'</th>'+['i','b','k','o'].map(function(k){return '<th>'+T(LB[k])+'</th>';}).join('')+'<th>'+L('工时','Hrs')+'</th></tr></thead><tbody>'
 +p.w.map(function(c,d){ var miss=d<S.day&&c.i&&!c.o; return '<tr class="'+(d===S.day?'now':'')+'"><th>'+T(DAYS[d])+'</th><td>'+(p.sch[d]||'—')+'</td>'+['i','b','k','o'].map(function(k){ return '<td class="'+(k==='i'&&late(p,d)?'late':'')+(k==='o'&&miss?' miss':'')+'"><button class="pc-st" data-fix="'+d+'.'+k+'" aria-label="'+L('更正','Correct')+'">'+(c[k]||(k==='o'&&miss?'?':''))+'</button></td>'; }).join('')+'<td>'+(worked(c)?(worked(c)/60).toFixed(1):'')+'</td></tr>'; }).join('')+'</tbody></table>'
 +'<div class="pc-tot"><span>'+L('本周 ','Week ')+w.h.toFixed(1)+' h</span><span>'+L('加班 ','OT ')+w.ot.toFixed(1)+' h</span><b>≈ ¥'+w.pay+'</b></div></div>'; }
function paint(){ var p=P(S.sel),c=p.w[S.day],nx=next(c);
 $('#app').innerHTML=PX.ribbon(L('员工与工资虚构；时间由演示时钟设定','Fictional staff and pay; time comes from the demo clock'))
 +'<div class="pc-w"><header><h1>PunchRack</h1><span>'+L('打卡钟与工卡架','Punch clock & time-card rack')+'</span></header><div class="pc-g">'
 +'<section class="pc-rack" aria-label="'+L('工卡架','Card rack')+'">'+S.staff.map(function(s){ var cc=s.w[S.day],on=cc.i&&!cc.o; return '<button class="pc-slot'+(S.sel===s.id?' on':'')+'" data-sel="'+s.id+'"><span class="pc-mini">'+esc(T(s.n))+'</span><i class="'+(on?'in':'')+'">'+(on?L('在岗','On'):s.sch[S.day]?s.sch[S.day]:L('休','Off'))+'</i></button>'; }).join('')+'</section>'
 +'<section class="pc-clock"><div class="pc-face"><div class="pc-time">'+S.clock+'</div><div class="pc-day">'+L('周','')+T(DAYS[S.day])+'</div></div><div class="pc-row"><select id="day" aria-label="'+L('日期','Day')+'">'+DAYS.map(function(d,i){return '<option value="'+i+'"'+(i===S.day?' selected':'')+'>'+T(d)+'</option>';}).join('')+'</select><input id="clk" type="time" value="'+S.clock+'" aria-label="'+L('时钟','Clock')+'"><button class="pc-b o" data-act="p15">+15m</button><button class="pc-b o" data-act="p4h">+4h</button></div>'
 +'<button class="pc-slotin" data-act="punch"'+(nx?'':' disabled')+'><span>'+esc(T(p.n))+'</span><b>'+(nx?L('插卡打「'+T(LB[nx])+'」','Insert card: '+T(LB[nx])):L('今天已打完','Done for today'))+'</b></button>'
 +'<div class="pc-row"><button class="pc-b o" data-act="csv">'+L('导出工时 CSV','Export timesheet CSV')+'</button><button class="pc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'+(S.log.length?'<ul class="pc-log">'+S.log.slice(0,5).map(function(l){return '<li>'+esc(T(l))+'</li>';}).join('')+'</ul>':'')+'</section>'
 +'<section>'+card(p)+'</section></div></div>'; }
document.addEventListener('change',function(e){ if(e.target.id==='day'){ S.day=+e.target.value; } else if(e.target.id==='clk'&&e.target.value){ S.clock=e.target.value; } else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-sel],[data-act],[data-fix]'); if(!b) return; var d=b.dataset,p=P(S.sel);
 if(d.sel) S.sel=d.sel;
 else if(d.act==='p15') S.clock=hm(Math.min(1439,m(S.clock)+15)); else if(d.act==='p4h') S.clock=hm(Math.min(1439,m(S.clock)+240));
 else if(d.act==='punch'){ var c=p.w[S.day],k=next(c); if(!k) return; var prev=c.k||c.b||c.i; if(prev&&m(S.clock)<=m(prev)){ PX.toast(L('时间要晚于上一次打卡 '+prev,'Time must be after the last stamp '+prev)); return; } c[k]=S.clock; var lt=k==='i'&&late(p,S.day);
  PX.toast(lt?L('迟到：排班 '+p.sch[S.day],'Late: scheduled '+p.sch[S.day]):L('已打卡 ','Stamped ')+T(LB[k])+' '+S.clock); }
 else if(d.fix){ var q=d.fix.split('.'),c2=p.w[+q[0]],k2=q[1];
  PX.modal(L('更正打卡','Correct stamp'),'<label class="pc-lab">'+T(DAYS[+q[0]])+' · '+T(LB[k2])+'<input id="fx" type="time" value="'+(c2[k2]||'')+'"></label><label class="pc-lab">'+L('原因（必填）','Reason (required)')+'<input id="fr" maxlength="40"></label>','<button class="px-btn sec" data-act="x">'+L('取消','Cancel')+'</button><button class="px-btn primary" id="fxok">'+L('保存','Save')+'</button>');
  setTimeout(function(){ var ok=document.getElementById('fxok'); ok&&ok.addEventListener('click',function(){ var v=document.getElementById('fx').value,r=document.getElementById('fr').value.trim(); if(!r){ PX.toast(L('请写原因','Add a reason')); return; } var proposed=Object.assign({},c2);proposed[k2]=v;var stamps=['i','b','k','o'].filter(function(k){return proposed[k];}).map(function(k){return m(proposed[k]);});if(stamps.some(function(t,i){return i&&t<=stamps[i-1];})){PX.toast(L('更正后打卡时间必须按先后顺序','Corrected stamps must stay in chronological order'));return;} var old=c2[k2]||'—'; c2[k2]=v; S.log.unshift(PX.both(function(){ return T(p.n)+' '+T(DAYS[+q[0]])+' '+T(LB[k2])+' '+old+' → '+(v||'—')+L('，原因：',' — ')+r; })); PX.close(); save(); paint(); }); },0); return; }
 else if(d.act==='x'){ PX.close(); return; }
 else if(d.act==='csv'){ var rows=[[L('员工','Staff'),L('星期','Day'),L('排班','Scheduled'),T(LB.i),T(LB.b),T(LB.k),T(LB.o),L('工时','Hours'),L('迟到','Late')]]; S.staff.forEach(function(s){ s.w.forEach(function(c,i){ if(c.i) rows.push([T(s.n),T(DAYS[i]),s.sch[i]||'',c.i||'',c.b||'',c.k||'',c.o||'',(worked(c)/60).toFixed(2),late(s,i)?'Y':'']); }); var w=week(s); rows.push([T(s.n),L('合计','Total'),'','','','','',w.h.toFixed(2),'¥'+w.pay]); }); PX.csv('punchrack-timesheet.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('工卡恢复为示例。','Time cards return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
