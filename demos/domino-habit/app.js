/* DominoDays — a tiny habit becomes a line of dominoes: every day you do it, one more stands up. Missing a day
   leaves a gap but does not knock the line down. Every 7 standing dominoes you may push them and watch the chain
   fall. The target is 66 days. Habits are stored as typed. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var GOAL=66;
function seed(){ return {h:LL('睡前读 1 页书','Read one page before bed'),day:9,today:0,d:[1,1,1,0,1,1,1,1],fall:0,err:null,done:[{h:LL('起床喝一杯水','A glass of water on waking'),n:66,m:5}]}; }
var st=PX.store('dominodays',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function up(){ return S.d.filter(Boolean).length; }
function paint(){ var f=S.fall; S.fall=0;
 $('#app').innerHTML=PX.ribbon(L('记录只保存在本机浏览器里','Entries stay in this browser only'))+'<div class="ze-wrap"><header class="ze-h"><h1>DominoDays</h1><p>'+L('选一个两分钟内能做完的小习惯，每做一天就立起一块多米诺。漏了一天只留个空位，前面的不会倒；每攒够 7 块可以推一下，看它们一路倒下去。目标是 66 天。','Pick a habit that takes under two minutes and stand up a domino each day you do it. A missed day leaves a gap but nothing falls; every 7 standing dominoes you can give them a push and watch them go. The goal is 66 days.')+'</p></header>'
 +'<div class="ze-kpi"><div><b>'+up()+' / '+GOAL+'</b><span>'+L('立起的骨牌','Dominoes up')+'</span></div><div><b>'+S.d.filter(function(x){ return !x; }).length+'</b><span>'+L('空位（漏的天）','Gaps (missed days)')+'</span></div><div><b>'+L('第 '+S.day+' 天','Day '+S.day)+'</b><span>'+L(S.today?'今天已立':'今天还没做',S.today?'Done today':'Not yet today')+'</span></div></div>'
 +'<div class="ze-main"><section class="ze-card">'+(S.h?'<h2>'+esc(tx(S.h))+'</h2><div class="ze-row2" aria-label="'+L('骨牌','Dominoes')+'">'+(S.d.length?S.d.map(function(x,i){ return '<i class="ze-d'+(x?'':' miss')+(f&&x?' fall':'')+'" style="animation-delay:'+(i*0.06).toFixed(2)+'s"></i>'; }).join(''):'<p class="ze-note">'+L('还没有骨牌。','No dominoes yet.')+'</p>')+'</div>'
 +'<div class="ze-row"><button class="ze-b" data-act="do"'+(S.today?' disabled':'')+'>'+L('今天做了，立一块','Did it — stand one up')+'</button><button class="ze-b o" data-act="next">'+L('过到明天','Go to tomorrow')+'</button><button class="ze-b o" data-act="push"'+(up()>=7?'':' disabled')+'>'+L('推一下','Give it a push')+'</button></div>':'<p class="ze-note">'+L('先定一个两分钟的小习惯。','Choose a two-minute habit first.')+'</p>')+(S.err&&S.err.k==='a'?'<p class="ze-err" role="alert">'+T(S.err.m)+'</p>':'')+'</section>'
 +'<section class="ze-card"><h2>'+L(S.h?'换一个习惯':'定一个习惯',S.h?'Swap the habit':'Set a habit')+'</h2><form id="hf" class="ze-form" novalidate><label>'+L('两分钟内能做完的事','Something you can do in two minutes')+'<input id="h-t" maxlength="30"></label><button class="ze-b o">'+L(S.h?'收起这排，换新习惯':'开始',S.h?'Shelve this line and start anew':'Start')+'</button></form>'+(S.err&&S.err.k==='h'?'<p class="ze-err" role="alert">'+T(S.err.m)+'</p>':'')
 +'<h2>'+L('收起的骨牌排','Shelved lines')+'</h2>'+(S.done.length?'<ol class="ze-log">'+S.done.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.h))+'</b><span>'+L('立起 '+x.n+' 块 · 漏 '+x.m+' 天',x.n+' up · '+x.m+' missed')+'</span></li>'; }).join('')+'</ol>':'<p class="ze-note">'+L('还没有收起的。','Nothing shelved yet.')+'</p>')+'</section></div>'
 +'<div class="ze-foot"><button class="ze-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="ze-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function shelve(){ if(S.h&&S.d.length) S.done.push({h:S.h,n:up(),m:S.d.filter(function(x){ return !x; }).length}); }
document.addEventListener('submit',function(e){ if(e.target.id!=='hf') return; e.preventDefault(); var t=$('#h-t').value.trim();
 if(!t){ S.err={k:'h',m:LL('写一个小习惯','Write a small habit')}; save(); paint(); return; }
 var go=function(){ shelve(); S.h=t; S.d=[]; S.day=1; S.today=0; S.err=null; save(); paint(); };
 if(S.h&&S.d.length) PX.confirm(L('收起这排？','Shelve this line?'),L('“'+esc(tx(S.h))+'”的 '+up()+' 块骨牌收进记录，换成“'+esc(t)+'”。','The '+up()+' dominoes of "'+esc(tx(S.h))+'" are shelved for "'+esc(t)+'".'),L('收起','Shelve'),go); else go(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.act==='do'){ S.d.push(1); S.today=1; S.err=null; if(up()>=GOAL) PX.toast(L('66 块了！','66 dominoes!')); save(); paint(); return; }
 if(d.act==='next'){ if(!S.today) S.d.push(0); S.day++; S.today=0; S.err=null; save(); paint(); return; }
 if(d.act==='push'){ S.fall=1; paint(); PX.toast(L('哗啦——它们还会再立起来','Clatter — they stand right back up')); return; }
 if(d.act==='csv'){ var rows=[[L('习惯','Habit'),L('立起','Up'),L('漏','Missed')]]; S.done.forEach(function(x){ rows.push([tx(x.h),x.n,x.m]); }); if(S.h) rows.push([tx(S.h),up(),S.d.filter(function(x){ return !x; }).length]); PX.csv('dominodays.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('骨牌和记录回到示例。','Dominoes and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
