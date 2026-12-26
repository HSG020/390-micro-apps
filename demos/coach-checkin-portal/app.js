/* PlayBoard — a coach's weekly plan on a tactics whiteboard. Each client is a magnet token on the board; the 7 day-columns are drawn in marker. Coach drags (or taps then taps a day) workout chips into days; clients' check-ins turn chips into ✓ (done) / ✗ (missed) with an optional note + RPE. Board shows weekly adherence per client as a marker tally. Add client, add workout, copy last week's plan, clear week, export check-ins CSV, restore demo. Messages to clients are not sent (simulated). */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var DAYS=[['一','Mon'],['二','Tue'],['三','Wed'],['四','Thu'],['五','Fri'],['六','Sat'],['日','Sun']];
var W={run:['5 公里慢跑','5 km easy run'],str:['下肢力量','Lower-body strength'],up:['上肢推拉','Upper push/pull'],mob:['灵活性 20 分钟','Mobility 20 min'],hiit:['间歇 HIIT','HIIT intervals'],rest:['主动恢复','Active recovery']};
function seed(){ return {cur:'p1',pick:null,p:[
 {id:'p1',n:['小林','Lin'],goal:['半马备赛','Half-marathon prep'],c:'#E53935',plan:[{d:0,w:'run',s:'done',rpe:5},{d:1,w:'str',s:'done',rpe:7},{d:3,w:'run',s:'miss',note:['加班','Worked late']},{d:5,w:'hiit',s:''},{d:6,w:'rest',s:''}]},
 {id:'p2',n:['阿杰','Jay'],goal:['增肌','Muscle gain'],c:'#1E88E5',plan:[{d:0,w:'up',s:'done',rpe:8},{d:2,w:'str',s:'done',rpe:8},{d:4,w:'up',s:''},{d:5,w:'mob',s:''}]},
 {id:'p3',n:['周姐','Ms Zhou'],goal:['产后恢复','Postnatal recovery'],c:'#43A047',plan:[{d:1,w:'mob',s:'done',rpe:3},{d:3,w:'mob',s:''},{d:5,w:'rest',s:''}]}]}; }
var st=PX.store('playboard',seed,1),S=st.s; function save(){ st.save(); }
function T(v){ return Array.isArray(v)?L(v[0],v[1]):v; }
function cur(){ return S.p.filter(function(x){return x.id===S.cur;})[0]; }
function wn(k){ return W[k]?L(W[k][0],W[k][1]):k; }
function adh(p){ return p.plan.length?Math.round(p.plan.filter(function(x){return x.s==='done';}).length/p.plan.length*100):null; }
function paint(){ var p=cur();
 $('#app').innerHTML=PX.ribbon(L('学员与打卡均为虚构；不会给学员发消息','Clients and check-ins are fictional; no messages are sent'))
 +'<div class="pb-w"><header><h1>PlayBoard</h1><span>'+L('教练周计划白板 · 学员打卡','Coach weekly whiteboard · client check-ins')+'</span></header>'
 +'<div class="pb-mag">'+S.p.map(function(x){ var a=adh(x); return '<button class="pb-tok'+(x===p?' on':'')+'" data-p="'+x.id+'" style="--c:'+x.c+'"><i>'+esc(T(x.n)).slice(0,1)+'</i><span><b>'+esc(T(x.n))+'</b><small>'+esc(T(x.goal))+' · '+(a==null?L('本周未打卡','no check-ins yet'):L('完成率 ','adherence ')+a+'%')+'</small></span></button>'; }).join('')+'<form id="np" class="pb-np"><input name="n" placeholder="'+L('新学员','New client')+'" maxlength="12"><button class="pb-b">+</button></form></div>'
 +(p?'<div class="pb-board"><div class="pb-tray"><b>'+L('训练磁贴：先选一个，再用日期按钮安排；也可拖拽','Workout magnets: select one, then schedule with a day button, or drag')+'</b>'+Object.keys(W).map(function(k){ return '<button class="pb-chip'+(S.pick===k?' on':'')+'" data-w="'+k+'" type="button" aria-pressed="'+(S.pick===k)+'" draggable="true">'+wn(k)+'</button>'; }).join('')+'</div>'
  +'<div class="pb-days">'+DAYS.map(function(d,i){ return '<div class="pb-day'+(S.pick?' tgt':'')+'" data-d="'+i+'"><h3><button type="button" class="pb-place" data-place-day="'+i+'" aria-label="'+L('安排到周'+d[0],'Schedule for '+d[1])+'"'+(!S.pick?' disabled':'')+'>'+L('周'+d[0],d[1])+'<small>'+L('安排到这一天','Schedule for '+d[1])+'</small></button></h3>'+p.plan.map(function(x,j){ return x.d===i?'<div class="pb-it '+x.s+'"><b>'+wn(x.w)+'</b>'+(x.s==='done'?'<small>✓ RPE '+(x.rpe||'-')+'</small>':x.s==='miss'?'<small>✗ '+esc(T(x.note)||L('未完成','missed'))+'</small>':'<small>'+L('待打卡','pending')+'</small>')+'<span><button data-ci="'+j+'" title="'+L('标记完成','Mark done')+'" aria-label="'+L('标记完成','Mark done')+'">✓</button><button data-cm="'+j+'" aria-label="'+L('标记未完成','Mark missed')+'">✗</button><button data-rm="'+j+'" aria-label="'+L('移除','Remove')+'">⌫</button></span></div>':''; }).join('')+'</div>'; }).join('')+'</div>'
  +'<div class="pb-tally">'+L('本周：','This week: ')+p.plan.length+L(' 次训练 · 完成 ',' sessions · done ')+p.plan.filter(function(x){return x.s==='done';}).length+' · '+L('未完成 ','missed ')+p.plan.filter(function(x){return x.s==='miss';}).length+'</div></div>':'<p class="pb-empty">'+L('先添加一位学员','Add a client first')+'</p>')
 +'<div class="pb-row"><button class="pb-b" data-act="nudge">'+L('提醒未打卡学员（模拟）','Nudge pending clients (simulated)')+'</button><button class="pb-b o" data-act="clear">'+L('清空本周','Clear week')+'</button><button class="pb-b o" data-act="csv">'+L('导出打卡 CSV','Export check-ins CSV')+'</button><button class="pb-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function place(d){ var p=cur(); if(!p||!S.pick) return; if(p.plan.filter(function(x){return x.d===d;}).length>=3){ PX.toast(L('一天最多 3 项训练','Max 3 sessions per day')); return; } p.plan.push({d:d,w:S.pick,s:''}); S.pick=null; save(); paint(); var done=$('[data-ci="'+(p.plan.length-1)+'"]');if(done)done.focus(); }
document.addEventListener('dragstart',function(ev){ var c=ev.target.closest&&ev.target.closest('[data-w]'); if(c){ S.pick=c.dataset.w; try{ev.dataTransfer.setData('text','x');}catch(_){} } });
document.addEventListener('dragover',function(ev){ if(ev.target.closest('.pb-day')) ev.preventDefault(); });
document.addEventListener('drop',function(ev){ var d=ev.target.closest('.pb-day'); if(d){ ev.preventDefault(); place(+d.dataset.d); } });
document.addEventListener('submit',function(ev){ if(ev.target.id!=='np') return; ev.preventDefault(); var n=ev.target.n.value.trim(); if(!n){PX.toast(L('请输入学员名','Enter a name'));return;} if(S.p.length>=6){PX.toast(L('白板最多 6 位学员','Max 6 clients on the board'));return;} var cs=['#8E24AA','#FB8C00','#00897B','#6D4C41']; var x={id:PX.uid('p'),n:n,goal:['未设定目标','No goal yet'],c:cs[S.p.length%4],plan:[]}; S.p.push(x); S.cur=x.id; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-p],[data-w],[data-ci],[data-cm],[data-rm],[data-act],[data-place-day],.pb-day'); if(!b||b.disabled) return; var d=b.dataset,p=cur();
 if(d.p){ S.cur=d.p; S.pick=null; }
 else if(d.w){ S.pick=S.pick===d.w?null:d.w; }
 else if(d.ci!=null){ var it=p.plan[+d.ci]; S.ci=+d.ci; PX.modal(L('记录打卡','Log check-in'),'<label class="pb-lb">RPE (1–10) <input id="rpe" type="number" min="1" max="10" value="6"></label>','<button class="pb-b" id="pbok">'+L('保存','Save')+'</button>'); return; }
 else if(d.cm!=null){ var it2=p.plan[+d.cm]; it2.s='miss'; delete it2.rpe; it2.note=['学员未打卡','No check-in']; }
 else if(d.rm!=null){ p.plan.splice(+d.rm,1); }
 else if(d.placeDay!=null){place(+d.placeDay);return;}
 else if(b.classList.contains('pb-day')){ if(S.pick) place(+d.d); return; }
 else if(d.act==='nudge'){ var n=S.p.filter(function(x){return x.plan.some(function(y){return !y.s;});}).length; PX.toast(n?L('已模拟提醒 '+n+' 位学员（未真实发送）','Simulated nudge to '+n+' client(s), nothing sent'):L('所有训练都已打卡','Everything is checked in')); return; }
 else if(d.act==='clear'){ PX.confirm(L('清空本周计划？','Clear this week?'),L('只清空当前学员 '+T(p.n)+' 的本周计划。','Clears only '+T(p.n)+'\'s plan this week.'),L('清空','Clear'),function(){ p.plan=[]; save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('学员','Client'),L('星期','Day'),L('训练','Workout'),L('状态','Status'),'RPE',L('备注','Note')]]; S.p.forEach(function(x){ x.plan.forEach(function(y){ rows.push([T(x.n),DAYS[y.d][1],wn(y.w),y.s||'pending',y.rpe||'',T(y.note)||'']); }); }); if(rows.length<2){PX.toast(L('还没有计划','No plans yet'));return;} PX.csv('playboard-checkins.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('学员与计划恢复为示例。','Clients and plans return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); if(d.w&&S.pick&&ev.detail===0){var first=$('[data-place-day]:not(:disabled)');if(first)first.focus();} });
document.addEventListener('click',function(ev){ if(ev.target.id!=='pbok') return; var p=cur(),it=p&&p.plan[S.ci],r=+document.getElementById('rpe').value; if(!it) return; if(!(r>=1&&r<=10)){PX.toast(L('RPE 需在 1–10','RPE must be 1–10'));return;} it.s='done'; it.rpe=r; delete it.note; save(); PX.close(); paint(); PX.toast(L('已记录','Logged')); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_playboard_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
