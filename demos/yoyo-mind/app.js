/* YoyoBack — pick one thing to focus on; the yoyo slowly unwinds while you do it. Whenever you notice your mind has
   wandered, tap where it went and the yoyo snaps back up. Noticing is the win, not the count. End the session to
   save how often and where the mind went. Entries stored as typed. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TAG=[LL('想过去的事','The past'),LL('担心以后','Worrying ahead'),LL('想看手机','Phone'),LL('身体不舒服','Body discomfort'),LL('别的','Something else')];
function seed(){ return {run:null,err:null,snap:0,log:[{f:LL('洗碗','Washing up'),n:4,t:[1,2,1,0,0],d:'2026-10-21'}]}; }
var st=PX.store('yoyoback',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function paint(){ var r=S.run,sn=S.snap; S.snap=0;
 $('#app').innerHTML=PX.ribbon(L('记录只保存在本机浏览器里','Entries stay in this browser only'))+'<div class="jy-wrap"><header class="jy-h"><h1>YoyoBack</h1><p>'+L('选一件正在做的事专心做，溜溜球会慢慢往下放。一发现自己走神了，就点一下走神去了哪儿，溜溜球“嗖”地收回手里。发现走神本身就是赢，不是扣分。','Pick one thing you are doing and focus on it while the yoyo slowly unwinds. The moment you notice your mind has wandered, tap where it went and the yoyo snaps back to your hand. Noticing is the win, not a penalty.')+'</p></header>'
 +'<div class="jy-kpi"><div><b>'+(r?r.n:0)+'</b><span>'+L('拉回来的次数','Pulled back')+'</span></div><div><b>'+(r?esc(tx(r.f)):'—')+'</b><span>'+L('正在专心','Focusing on')+'</span></div><div><b>'+S.log.length+'</b><span>'+L('完成的练习','Sessions')+'</span></div></div>'
 +'<div class="jy-main"><section class="jy-card"><div class="jy-stage'+(r?(sn?' jy-snap':' jy-drop'):'')+'" aria-label="'+L('溜溜球','Yoyo')+'"><i class="jy-hand"></i><i class="jy-str"></i><i class="jy-yo"></i></div>'
 +(r?'<h2>'+L('走神去了哪儿？','Where did your mind go?')+'</h2><div class="jy-tags">'+TAG.map(function(t,i){ return '<button data-act="pull" data-i="'+i+'">'+T(t)+'</button>'; }).join('')+'</div><div class="jy-row"><button class="jy-b" data-act="end">'+L('结束这次','End session')+'</button></div>':'<form id="sf" class="jy-form" novalidate><label>'+L('现在专心做什么','What will you focus on')+'<input id="s-f" maxlength="20" placeholder="'+L('比如：走路去地铁站','e.g. walking to the station')+'"></label><button class="jy-b">'+L('开始放线','Start unwinding')+'</button></form>')+(S.err?'<p class="jy-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="jy-card"><h2>'+L('练习记录','Sessions')+'</h2>'+(S.log.length?'<ol class="jy-log">'+S.log.slice().reverse().map(function(x){ var top=x.t.indexOf(Math.max.apply(null,x.t)); return '<li><b>'+x.d+' · '+esc(tx(x.f))+'</b><span>'+L('拉回 '+x.n+' 次'+(x.n?' · 最常去：'+T(TAG[top]):''),'pulled back '+x.n+(x.n===1?' time':' times')+(x.n?' · mostly: '+T(TAG[top]):''))+'</span></li>'; }).join('')+'</ol>':'<p class="jy-note">'+L('还没有练习。','No sessions yet.')+'</p>')+'</section></div>'
 +'<div class="jy-foot"><button class="jy-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="jy-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='sf') return; e.preventDefault(); var f=$('#s-f').value.trim();
 if(!f) S.err=LL('写下现在专心做的一件事','Write the one thing you will focus on'); else { S.run={f:f,n:0,t:[0,0,0,0,0]}; S.err=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='pull'){ S.run.n++; S.run.t[+d.i]++; S.snap=1; save(); paint(); setTimeout(function(){ if(S.run){ paint(); } },520); PX.toast(L('发现了，拉回来','Noticed — pulled back')); return; }
 if(d.act==='end'){ var r=S.run; S.log.push({f:r.f,n:r.n,t:r.t,d:PX.today()}); S.run=null; S.err=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('日期','Date'),L('专心做','Focus'),L('拉回次数','Pulled back')].concat(TAG.map(function(t){ return T(t); }))]; S.log.forEach(function(x){ rows.push([x.d,tx(x.f),x.n].concat(x.t)); }); PX.csv('yoyoback.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录回到示例。','The log returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
