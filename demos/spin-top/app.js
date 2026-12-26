/* OneTop — each task is a spinning top, and only one spins at a time. Switching to another top needs a reason; "just a quick
   look" switches are counted as avoidable. Finished tops go to the box. The day's switch count is shown plainly.
   For fun, not a productivity score. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var R={urg:LL('真有急事','Genuinely urgent'),stuck:LL('卡住了，换个脑子','Stuck, need a change'),peek:LL('顺手看一眼','Just a quick look')};
var C=['#4F46E5','#DB2777','#059669','#D97706','#0891B2'];
function seed(){ return {err:null,serr:null,draft:null,on:'a',
 t:[{id:'a',n:LL('写季度总结','Write the quarterly summary'),c:0,done:false},{id:'b',n:LL('回客户邮件','Reply to client emails'),c:1,done:false},{id:'c',n:LL('改海报','Revise the poster'),c:2,done:false}],
 sw:[{f:'b',to:'a',r:'peek',d:today()},{f:'a',to:'b',r:'urg',d:today()},{f:'b',to:'a',r:'peek',d:today()}],box:[LL('订会议室','Book the meeting room')]}; }
var st=PX.store('onetop',seed,1),S=st.s; function save(){ st.save(); }
function today(){ var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
S.sw.forEach(function(x){if(!x.d)x.d=today();}); save();
function tx(v){ return typeof v==='string'?v:T(v); }
function tp(id){ return S.t.filter(function(x){ return x.id===id; })[0]; }
function tops(){ var live=S.t.filter(function(x){ return !x.done; }),h='<svg viewBox="0 0 400 200" class="uq-svg" role="img" aria-label="'+L(live.length+' 个陀螺，'+(live.some(function(x){return x.id===S.on;})?1:0)+' 个在转',live.length+' tops, '+(live.some(function(x){return x.id===S.on;})?1:0)+' spinning')+'"><rect width="400" height="200" fill="#E0E7FF"/><rect y="170" width="400" height="30" fill="#C7D2FE"/>';
 live.forEach(function(x,i){ var cx=50+i*75,on=x.id===S.on,col=C[x.c%5];
  h+='<g'+(on?' class="uq-spin" style="transform-origin:'+cx+'px 120px"':'')+' transform="'+(on?'':'rotate(28 '+cx+' 168)')+'"><path d="M'+(cx-28)+' 110 Q'+cx+' 80 '+(cx+28)+' 110 L'+cx+' 168 Z" fill="'+col+'"/><rect x="'+(cx-4)+'" y="76" width="8" height="22" rx="3" fill="#1E1B3A"/><path d="M'+(cx-28)+' 110 Q'+cx+' 124 '+(cx+28)+' 110" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></g>'; });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},live=S.t.filter(function(x){ return !x.done; }),on=tp(S.on),daily=S.sw.filter(function(x){return x.d===today();}),pk=daily.filter(function(x){ return x.r==='peek'; }).length;
 $('#app').innerHTML=PX.ribbon(L('只是个小玩具，不打效率分','Just a toy, no productivity score'))+'<div class="uq-wrap"><header class="uq-h"><h1>OneTop</h1><p>'+L('每件事是一个陀螺，同一时间只转一个。换去转别的陀螺要说个理由；“顺手看一眼”算可以省掉的切换。转完的陀螺收进盒子。今天切换了几次，一眼看见。','Each task is a top, and only one spins at a time. Switching to another top needs a reason; "just a quick look" counts as an avoidable switch. Finished tops go in the box, and today\'s switch count is right there.')+'</p></header>'
 +'<div class="uq-kpi"><div><b>'+daily.length+'</b><span>'+L('今天切换','Switches today')+'</span></div><div class="'+(pk?'bad':'')+'"><b>'+pk+'</b><span>'+L('可省的','Avoidable')+'</span></div><div><b>'+S.box.length+'</b><span>'+L('转完收盒','Done and boxed')+'</span></div></div>'
 +'<div class="uq-main"><section class="uq-card">'+tops()+(on&&!on.done?'<h2>'+L('正在转：','Spinning: ')+esc(tx(on.n))+'</h2><div class="uq-row"><button class="uq-b" data-act="done">'+L('转完了，收进盒子','Done — into the box')+'</button></div>':'<p class="uq-note">'+L('没有在转的陀螺，选一个开始。','No top spinning — pick one to start.')+'</p>')
 +(live.length>1||(!on||on.done)&&live.length?'<h2>'+L('换一个转','Switch tops')+'</h2><form id="sf" class="uq-form" novalidate><div class="uq-two"><label>'+L('换成','Switch to')+'<select id="s-to">'+live.filter(function(x){ return x.id!==S.on; }).map(function(x){ return '<option value="'+x.id+'">'+esc(tx(x.n))+'</option>'; }).join('')+'</select></label><label>'+L('为什么换','Why')+'<select id="s-r"><option value="">'+L('选一个理由','Pick a reason')+'</option>'+Object.keys(R).map(function(k){ return '<option value="'+k+'">'+T(R[k])+'</option>'; }).join('')+'</select></label></div><button class="uq-b o">'+L('换过去','Switch')+'</button></form>':'')+(S.serr?'<p class="uq-err" role="alert">'+T(S.serr)+'</p>':'')+'</section>'
 +'<section class="uq-card"><h2>'+L('放一个陀螺','Add a top')+'</h2><form id="af" class="uq-form" novalidate><label>'+L('一件事','One task')+'<input id="a-n" maxlength="20" value="'+esc(dr.n||'')+'"></label><button class="uq-b">'+L('放上桌','Put it on the table')+'</button></form>'+(S.err?'<p class="uq-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('切换记录','Switch log')+'</h2>'+(S.sw.length?'<ol class="uq-log">'+S.sw.slice().reverse().map(function(x){ var f=tp(x.f),t=tp(x.to); return '<li class="'+(x.r==='peek'?'bad':'')+'"><b>'+esc(f?tx(f.n):'—')+' → '+esc(t?tx(t.n):'—')+'</b><span>'+T(R[x.r])+'</span></li>'; }).join('')+'</ol>':'<p class="uq-note">'+L('今天还没切换过。','No switches yet today.')+'</p>')
 +'<h2>'+L('盒子里','In the box')+'</h2>'+(S.box.length?'<ul class="uq-log">'+S.box.map(function(x){ return '<li><b>'+esc(tx(x))+'</b></li>'; }).join('')+'</ul>':'<p class="uq-note">'+L('盒子还空着。','The box is empty.')+'</p>')+'</section></div>'
 +'<div class="uq-foot"><button class="uq-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="uq-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='af'&&id!=='sf') return; e.preventDefault();
 if(id==='af'){ var n=$('#a-n').value.trim(),live=S.t.filter(function(x){ return !x.done; }); S.draft={n:n};
  if(n.length<2) S.err=LL('写一下是什么事','Write the task');
  else if(live.length>=5) S.err=LL('桌上已经 5 个陀螺了，先转完一个','Five tops already — finish one first');
  else { var x={id:PX.uid(),n:n,c:S.t.length,done:false}; S.t.push(x); if(!tp(S.on)||tp(S.on).done) S.on=x.id; S.err=null; S.draft=null; }
 } else { var to=$('#s-to').value,r=$('#s-r').value,cur=tp(S.on);
  if(!r) S.serr=LL('换之前说个理由','Give a reason before switching');
  else { if(cur&&!cur.done) S.sw.push({f:S.on,to:to,r:r,d:today()}); S.on=to; S.serr=null; if(r==='peek') PX.toast(L('这次切换可以省掉','That switch was avoidable')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var a=b.dataset.act;
 if(a==='done'){ var x=tp(S.on); if(x){ x.done=true; S.box.push(x.n); var nx=S.t.filter(function(z){ return !z.done; })[0]; S.on=nx?nx.id:null; PX.toast(L('收进盒子','Boxed')); } save(); paint(); return; }
 if(a==='csv'){ var rows=[[L('从','From'),L('到','To'),L('理由','Reason'),L('日期','Date')]]; S.sw.forEach(function(x){ var f=tp(x.f),t=tp(x.to); rows.push([f?tx(f.n):'',t?tx(t.n):'',T(R[x.r]),x.d||'']); }); S.box.forEach(function(x){ rows.push([tx(x),'',L('完成','Done'),'']); }); PX.csv('onetop.csv',rows); return; }
 if(a==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('陀螺和记录回到示例。','Tops and logs return to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.serr=null; paint(); }); paint();
})();
