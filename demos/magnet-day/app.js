/* MagnetDay — put today's tasks on a magnet board. Things that pull you in sit close to the magnet (strength 1–3);
   things that push you away are repelled to the edge. Then pick one pushing item and write one small change for
   tomorrow. Closing the day records the pull/push balance and the change. Entries are stored as typed. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {day:'2026-10-22',pick:null,err:null,
 it:[{id:'a',t:LL('和同事画流程图','Mapping a flow with a teammate'),s:1,v:3},{id:'b',t:LL('回复 40 封邮件','Answering 40 emails'),s:-1,v:3},{id:'c',t:LL('午后散步','Afternoon walk'),s:1,v:2},{id:'d',t:LL('临时周会','Last-minute weekly meeting'),s:-1,v:2}],
 log:[{d:'2026-10-21',p:5,q:6,fix:LL('邮件改成每天两次集中回','Batch email into two slots a day'),of:LL('回复邮件','Answering email')}]}; }
var st=PX.store('magnetday',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function sum(s){ return S.it.filter(function(x){ return x.s===s; }).reduce(function(a,x){ return a+x.v; },0); }
function board(){ var h='<svg viewBox="0 0 340 220" class="zm-svg" role="img" aria-label="'+L('吸引 '+sum(1)+'，推开 '+sum(-1),'Pull '+sum(1)+', push '+sum(-1))+'"><rect width="340" height="220" fill="#F3E8EB"/><circle cx="170" cy="110" r="100" fill="none" stroke="#E2C9CF" stroke-dasharray="4 4"/><circle cx="170" cy="110" r="50" fill="none" stroke="#E2C9CF" stroke-dasharray="4 4"/>'
 +'<path d="M150 90 v24 a20 20 0 0 0 40 0 v-24" fill="none" stroke="#BE123C" stroke-width="12"/><rect x="144" y="80" width="12" height="12" fill="#CBD5E1"/><rect x="184" y="80" width="12" height="12" fill="#CBD5E1"/>';
 S.it.forEach(function(x,i){ var a=(i*137.5)*Math.PI/180,r=x.s>0?92-x.v*15:72+x.v*10,cx=170+r*Math.cos(a),cy=110+r*Math.sin(a)*0.95;
  h+='<circle class="zm-dot" cx="'+cx.toFixed(0)+'" cy="'+cy.toFixed(0)+'" r="'+(6+x.v*2)+'" fill="'+(x.s>0?'#2563EB':'#BE123C')+'" opacity="'+(S.pick===x.id?1:0.8)+'"/>'; });
 return h+'</svg>'; }
function paint(){ var pk=S.it.filter(function(x){ return x.id===S.pick; })[0];
 $('#app').innerHTML=PX.ribbon(L('记录只保存在本机浏览器里','Entries stay in this browser only'))+'<div class="zm-wrap"><header class="zm-h"><h1>MagnetDay</h1><p>'+L('把今天做的事放上磁铁板：让你来劲的被吸得近（强度 1–3），让你泄气的被推到边上。然后挑一件推开你的，写一个明天能做的小改动。收工时记下吸和推的比例。','Put today\'s tasks on the magnet board: things that pull you in sit close (strength 1–3), things that push you away drift to the edge. Then pick one pushing task and write one small change for tomorrow. Closing the day records the balance.')+'</p></header>'
 +'<div class="zm-kpi"><div><b>'+sum(1)+'</b><span>'+L('吸引力','Pull')+'</span></div><div class="'+(sum(-1)>sum(1)?'bad':'')+'"><b>'+sum(-1)+'</b><span>'+L('推开力','Push')+'</span></div><div><b>'+S.log.length+'</b><span>'+L('记过的天','Days logged')+'</span></div></div>'
 +'<div class="zm-main"><section class="zm-card">'+board()+'<form id="mf" class="zm-form" novalidate><label>'+L('今天做的一件事','Something you did today')+'<input id="m-t" maxlength="30"></label><div class="zm-two"><label>'+L('它对你','It')+'<select id="m-s"><option value="1">'+L('吸引我','Pulls me in')+'</option><option value="-1">'+L('推开我','Pushes me away')+'</option></select></label><label>'+L('强度','Strength')+'<select id="m-v"><option>1</option><option selected>2</option><option>3</option></select></label></div><button class="zm-b">'+L('放上去','Place it')+'</button></form>'+(S.err&&S.err.k==='m'?'<p class="zm-err" role="alert">'+T(S.err.m)+'</p>':'')+'</section>'
 +'<section class="zm-card"><h2>'+L('今天的磁铁板','Today\'s board')+'</h2>'+(S.it.length?'<ul class="zm-items">'+S.it.map(function(x){ return '<li class="'+(x.s>0?'n':'')+(S.pick===x.id?' on':'')+'"><span>'+esc(tx(x.t))+'</span><b>'+(x.s>0?L('吸 ','Pull ')+x.v:L('推 ','Push ')+x.v)+'</b>'+(x.s<0?'<button class="zm-b o" data-act="pick" data-id="'+x.id+'">'+L('改这件','Change this')+'</button>':'')+'<button class="zm-lk" data-act="del" data-id="'+x.id+'">'+L('拿掉','Remove')+'</button></li>'; }).join('')+'</ul>':'<p class="zm-note">'+L('板上还空着。','The board is empty.')+'</p>')
 +(pk?'<form id="ff" class="zm-form" novalidate><label>'+L('明天对“'+esc(tx(pk.t))+'”做一个小改动','One small change to "'+esc(tx(pk.t))+'" tomorrow')+'<input id="f-x" maxlength="40"></label><button class="zm-b">'+L('收工，记下今天','Close the day')+'</button></form>':(S.it.length&&!sum(-1)?'<button class="zm-b" data-act="close">'+L('今天全是吸引，收工','All pull today — close the day')+'</button>':'<p class="zm-note">'+L('挑一件推开你的事，点“改这件”。','Pick a pushing task and tap "Change this".')+'</p>'))+(S.err&&S.err.k==='f'?'<p class="zm-err" role="alert">'+T(S.err.m)+'</p>':'')
 +'<h2>'+L('往日','Past days')+'</h2>'+(S.log.length?'<ol class="zm-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+x.d+' · '+L('吸 '+x.p+' / 推 '+x.q,'pull '+x.p+' / push '+x.q)+'</b><span>'+esc(tx(x.of))+' → '+esc(tx(x.fix))+'</span></li>'; }).join('')+'</ol>':'<p class="zm-note">'+L('还没有记过的天。','No days logged yet.')+'</p>')+'</section></div>'
 +'<div class="zm-foot"><button class="zm-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="zm-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='mf'&&id!=='ff') return; e.preventDefault();
 if(id==='mf'){ var t=$('#m-t').value.trim(); if(!t) S.err={k:'m',m:LL('写一件今天做的事','Write something you did today')};
  else if(S.it.length>=10) S.err={k:'m',m:LL('板上最多 10 件','Up to 10 items on the board')};
  else { S.it.push({id:PX.uid(),t:t,s:+$('#m-s').value,v:+$('#m-v').value}); S.err=null; } save(); paint(); return; }
 var f=$('#f-x').value.trim(),pk=S.it.filter(function(x){ return x.id===S.pick; })[0];
 if(!f){ S.err={k:'f',m:LL('写一个明天能做的小改动','Write one small change for tomorrow')}; save(); paint(); return; }
 S.log.push({d:S.day,p:sum(1),q:sum(-1),fix:f,of:pk.t}); var n=new Date(S.day+'T00:00:00Z'); n.setUTCDate(n.getUTCDate()+1); S.day=n.toISOString().slice(0,10); S.it=[]; S.pick=null; S.err=null; save(); paint(); PX.toast(L('收工了，明天见','Day closed — see you tomorrow')); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='close'){ if(!S.it.length||sum(-1)) return; S.log.push({d:S.day,p:sum(1),q:0,of:LL('今天没有推开的事','No draining task today'),fix:LL('保持今天的节奏','Keep this rhythm')}); var next=new Date(S.day+'T00:00:00Z'); next.setUTCDate(next.getUTCDate()+1); S.day=next.toISOString().slice(0,10); S.it=[]; S.pick=null; S.err=null; save(); paint(); return; }
 if(d.act==='pick'){ S.pick=d.id; S.err=null; save(); paint(); return; }
 if(d.act==='del'){ S.it=S.it.filter(function(x){ return x.id!==d.id; }); if(S.pick===d.id) S.pick=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('日期','Date'),L('吸引','Pull'),L('推开','Push'),L('改的事','Task changed'),L('小改动','Change')]]; S.log.forEach(function(x){ rows.push([x.d,x.p,x.q,tx(x.of),tx(x.fix)]); }); PX.csv('magnetday-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('磁铁板和记录回到示例。','The board and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
