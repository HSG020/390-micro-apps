/* DominoGo — for procrastination. Each task you keep pushing to "tomorrow" is a row of dominoes, one per small step,
   the first always a two-minute starter. Push the first one with a 5-minute start timer; each finished step topples its
   domino and leans on the next. Tag why you're stuck (too big, unclear, boring, afraid it'll be bad) and get a matching
   nudge. Deadline chips warn when you're about to cut it close. Log of topples per day; add form; CSV. Fictional tasks. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,D=864e5;
var WHY={big:LL('太大不知从哪下手','Too big to start'),vague:LL('不清楚要做成什么样','Not sure what done looks like'),dull:LL('太无聊','Too boring'),fear:LL('怕做不好','Afraid it’ll be bad')};
var TIP={big:LL('只推第一块：两分钟能做完的那一步。','Just push the first domino — the two-minute step.'),vague:LL('先写一句“做完是什么样”，再动手。','Write one line describing “done” first.'),dull:LL('配一首歌，歌放完就停。','Put on one song and stop when it ends.'),fear:LL('先做一个故意很烂的草稿版本。','Make a deliberately bad first draft.')};
function day(o){ var d=new Date(); d.setHours(0,0,0,0); return d.getTime()+o*D; }
function seed(){ return {view:'row',tasks:[
 {id:'t1',n:LL('写季度总结','Quarterly report'),due:day(2),why:'big',steps:[LL('打开文档写标题','Open doc, write the title'),LL('列 3 个要点','List 3 points'),LL('每点写一段','A paragraph each'),LL('补数据图','Add the charts'),LL('通读一遍发出','Read once & send')],done:1,push:3},
 {id:'t2',n:LL('整理报销票据','File expense receipts'),due:day(6),why:'dull',steps:[LL('把票据倒在桌上','Tip receipts onto the desk'),LL('按月份分堆','Sort by month'),LL('拍照上传','Photograph & upload'),LL('提交审批','Submit')],done:0,push:5},
 {id:'t3',n:LL('给房东回邮件','Reply to landlord'),due:day(1),why:'fear',steps:[LL('写第一句','Write the first line'),LL('写清楚要求','State the request'),LL('发送','Send')],done:0,push:2}],
 log:[{d:day(-2),n:3},{d:day(-1),n:1}],sel:'t1',tm:0,err:null}; }
var st=PX.store('dominogo',seed,1),S=st.s,tk=null; function save(){ st.save(); }
var ERR={a:LL('任务名 1–20 字，至少 2 步（每行一步，最多 8 步），截止日期今天或以后。','Task 1–20 characters, 2–8 steps (one per line), deadline today or later.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="dm-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function TK(id){ return S.tasks.filter(function(t){ return t.id===id; })[0]; }
function ds(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function tick(){clearTimeout(tk);if(!S.timer)return;S.tm=Math.max(0,Math.ceil((S.timer.end-Date.now())/1000));if(!S.tm){S.timer=null;PX.toast(L('5 分钟到，可以记录完成的步骤','Five minutes up — log the steps you completed'));}save();paint();if(S.timer)tk=setTimeout(tick,1000);}
function dl(t){ return Math.round((t.due-day(0))/D); }
function row(){ var t=TK(S.sel);
 return '<div class="dm-main"><aside class="dm-list">'+(S.tasks.length?S.tasks.map(function(x){ var d=dl(x),left=x.steps.length-x.done; return '<button class="dm-tc'+(x.id===S.sel?' on':'')+'" data-sel="'+x.id+'"><b>'+esc(T(x.n))+'</b><small>'+(x.done>=x.steps.length?L('全部倒下 ✓','All down ✓'):left+L(' 块没倒',' standing'))+'</small><i class="dm-due'+(d<=1&&left?' hot':'')+'">'+(d<0?L('已过期','Overdue'):d===0?L('今天截止','Due today'):d+L(' 天后截止',' days left'))+'</i></button>'; }).join(''):'<p class="dm-mut">'+L('没有拖着的事了。','Nothing left to put off.')+'</p>')+'</aside>'
 +(t?'<section class="dm-table"><h2>'+esc(T(t.n))+' <small>'+L('已推迟 ','Put off ')+t.push+L(' 次',' times')+'</small></h2><div class="dm-row">'+t.steps.map(function(s,i){ var c=i<t.done?'down':i===t.done?'next':''; return '<div class="dm-tile '+c+'" style="--i:'+i+'"><div class="dm-face"><span class="dm-pip">'+(i+1)+'</span></div><small>'+esc(T(s))+'</small></div>'; }).join('')+'</div>'
 +(t.done<t.steps.length?'<div class="dm-ctl"><button class="dm-b" data-act="tip">'+(t.done?L('推倒下一块','Topple the next one'):L('推倒第一块','Push the first domino'))+'</button><button class="dm-b o" data-act="timer">'+(S.tm&&S.timer&&S.timer.id===t.id?L('启动中 ','Starting… ')+Math.floor(S.tm/60)+':'+('0'+S.tm%60).slice(-2):L('5 分钟起步计时','5-minute starter'))+'</button>'+(S.timer&&S.timer.id===t.id?'<button class="dm-b o" data-act="timer-demo">'+L('演示：完成5分钟','Demo: finish 5 minutes')+'</button>':'')+'<button class="dm-lk" data-act="push">'+L('还是明天再说','Push to tomorrow')+'</button></div>':'<p class="dm-win">'+L('整排都倒了！这件事完成了。','The whole row is down — task done!')+'</p><button class="dm-lk" data-act="del">'+L('收起这排','Clear this row')+'</button>')
 +'<div class="dm-why"><span>'+L('卡在哪儿：','What’s blocking: ')+'</span>'+Object.keys(WHY).map(function(k){ return '<button data-why="'+k+'" aria-pressed="'+(t.why===k)+'">'+T(WHY[k])+'</button>'; }).join('')+'</div><p class="dm-tip">'+T(TIP[t.why])+'</p>'+(dl(t)<=1&&t.done<t.steps.length?'<p class="dm-warn">'+L('又要卡着截止日交了。现在推一块，比明晚熬夜轻松。','Cutting it close again — one domino now beats an all-nighter tomorrow.')+'</p>':'')+'</section>':'<section class="dm-table"><p class="dm-mut">'+L('左边选一件事，或者在下面加一件。','Pick a task, or add one below.')+'</p></section>')+'</div>'
 +'<form id="dmA" class="dm-card" novalidate><h2>'+L('摆一排新骨牌','Set up a new row')+'</h2><div class="dm-fr"><label class="dm-f">'+L('拖着的事','Task')+'<input id="aN" maxlength="30"></label><label class="dm-f">'+L('截止','Deadline')+'<input id="aD" type="date"></label></div><label class="dm-f">'+L('拆成小步（每行一步，第一步要两分钟能做完）','Small steps, one per line (make the first a two-minute one)')+'<textarea id="aS" rows="3"></textarea></label><button class="dm-b">'+L('摆好','Set it up')+'</button>'+errP(['a'])+'</form>'; }
function logv(){ var mx=Math.max.apply(null,S.log.map(function(l){ return l.n; }).concat([1])),pushes=S.tasks.concat(S.archive||[]).reduce(function(a,t){ return a+t.push; },0);
 return '<section class="dm-card"><h2>'+L('推倒记录','Topple log')+'</h2><div class="dm-kpi"><div><b>'+S.log.reduce(function(a,l){ return a+l.n; },0)+'</b><small>'+L('块已推倒','dominoes toppled')+'</small></div><div><b>'+pushes+'</b><small>'+L('次推到明天','pushes to tomorrow')+'</small></div></div>'+(S.log.length?'<ul class="dm-bars">'+S.log.map(function(l){ return '<li><span>'+ds(l.d).slice(5)+'</span><i style="width:'+(l.n/mx*100)+'%"></i><b>'+l.n+'</b></li>'; }).join('')+'</ul>':'<p class="dm-mut">'+L('还没推倒过。','Nothing toppled yet.')+'</p>')+'</section>'; }
function paint(){ var tabs=[['row',L('骨牌桌','Table')],['log',L('记录','Log')]];
 $('#app').innerHTML=PX.ribbon(L('任务与记录均为虚构','Tasks and logs are fictional'))+'<div class="dm-wrap"><header class="dm-h"><div><h1>DominoGo</h1><p>'+L('拖着的事拆成一排骨牌，先推倒最小那块','Line up the task you keep delaying and push the smallest domino')+'</p></div><nav class="dm-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='log'?logv():row())+'<div class="dm-foot"><button class="dm-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="dm-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function bump(){ var d=day(0),l=S.log.filter(function(x){ return x.d===d; })[0]; if(l) l.n++; else S.log.push({d:d,n:1}); }
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id!=='dmA') return; S.err=null; var n=$('#aN').value.trim(),dv=$('#aD').value,ss=$('#aS').value.split('\n').map(function(x){ return x.trim(); }).filter(Boolean),t=dv?new Date(dv+'T00:00').getTime():NaN;
 if(!n||Array.from(n).length>20||ss.length<2||ss.length>8||!(t>=day(0))) S.err='a'; else { var id=PX.uid('t'); S.tasks.push({id:id,n:LL(n,n),due:t,why:'big',steps:ss.map(function(x){ return LL(x,x); }),done:0,push:0}); S.sel=id; PX.toast(L('摆好了','Row set up')); } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-act],[data-sel],[data-why]'); if(!b) return; var d=b.dataset,t=TK(S.sel); S.err=null;
 if(d.view) S.view=d.view; else if(d.sel) S.sel=d.sel; else if(d.why) t.why=d.why;
 else if(d.act==='tip'){ if(!t||t.done>=t.steps.length)return;t.done++; bump(); if(S.timer&&S.timer.id===t.id){clearTimeout(tk);tk=null;S.tm=0;S.timer=null;} PX.toast(t.done>=t.steps.length?L('整排倒下！','Whole row down!'):L('啪，倒了一块','Clack — one down')); }
 else if(d.act==='timer'){if(S.timer)return;S.timer={id:t.id,end:Date.now()+300000};S.tm=300;tick();}

 else if(d.act==='timer-demo'){if(S.timer){S.timer.end=Date.now();tick();}}
 else if(d.act==='push'){ t.push++; PX.toast(L('记下了，明天第一块还在这儿','Noted — the first domino will be here tomorrow')); }
 else if(d.act==='del'){ S.archive=S.archive||[];S.archive.push(t);S.tasks=S.tasks.filter(function(x){ return x!==t; }); S.sel=S.tasks[0]?S.tasks[0].id:null; }
 else if(d.act==='csv'){ PX.csv('dominogo.csv',[[L('任务','Task'),L('截止','Deadline'),L('步数','Steps'),L('已推倒','Toppled'),L('推迟次数','Times put off'),L('卡点','Blocker'),L('步骤细节','Step details')]].concat(S.tasks.concat(S.archive||[]).map(function(x){ return [T(x.n),ds(x.due),x.steps.length,x.done,x.push,T(WHY[x.why]),x.steps.map(T).join(' / ')]; })).concat(S.log.map(function(l){return [L('每日推倒','Daily topples'),ds(l.d),'',l.n,'','',''];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('任务和记录回到示例。','Tasks and log return to the sample.'),L('恢复','Restore'),function(){ if(tk){ clearTimeout(tk); tk=null; } S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); if(S.timer)tick();else {S.tm=0;paint();}
})();
