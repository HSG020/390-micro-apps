/* SnailTrail — a slow day planner. Today's trail holds up to five small steps of 5–30 minutes, no more than 120 minutes
   in total; the snail only crawls forward when a step is done, and after every two steps it asks for a shell break before
   the next one. For fun, not a productivity score. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var MAX=120;
function seed(){ return {err:null,draft:null,rest:0,
 s:[{id:'a',n:LL('回一封邮件','Reply to one email'),m:10,done:true},{id:'b',n:LL('洗碗','Wash the dishes'),m:15,done:true},{id:'c',n:LL('整理报销单','Sort out the expense form'),m:25,done:false}],br:[LL('窗边发呆 5 分钟','Five minutes at the window')]}; }
var st=PX.store('snailtrail',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function plan(){ return S.s.reduce(function(a,x){ return a+x.m; },0); }
function done(){ return S.s.filter(function(x){ return x.done; }); }
function need(){ return Math.floor(done().length/2)>S.br.length; }
function trail(){ var tot=plan()||1,dm=done().reduce(function(a,x){ return a+x.m; },0),px=40+320*dm/tot,h='<svg viewBox="0 0 400 180" class="gf-svg" role="img" aria-label="'+L('蜗牛走了 '+dm+' / '+plan()+' 分钟','Snail has crawled '+dm+' of '+plan()+' minutes')+'"><path d="M30 130 Q200 100 370 130" stroke="#D9E3C4" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M30 130 Q200 100 '+(px-6)+' '+(130-30*Math.sin(Math.PI*(px-30)/340)).toFixed(1)+'" stroke="#BEF264" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/>';
 var acc=0; S.s.forEach(function(x){ acc+=x.m; var cx=40+320*acc/tot; h+='<circle cx="'+cx.toFixed(1)+'" cy="'+(130-30*Math.sin(Math.PI*(cx-30)/340)).toFixed(1)+'" r="7" fill="'+(x.done?'#65A30D':'#fff')+'" stroke="#24301A" stroke-width="2"/>'; });
 var y=130-30*Math.sin(Math.PI*(px-30)/340); h+='<g transform="translate('+px.toFixed(1)+','+(y-22).toFixed(1)+')"><ellipse cx="0" cy="20" rx="30" ry="9" fill="#A3B18A"/><circle cx="-4" cy="0" r="20" fill="'+(need()?'#F59E0B':'#B45309')+'"/><path d="M-4 0 m-10 0 a10 10 0 1 0 10 -10" stroke="#FDE68A" stroke-width="4" fill="none"/><line x1="24" y1="14" x2="30" y2="-4" stroke="#24301A" stroke-width="3"/><circle cx="30" cy="-6" r="4" fill="#24301A"/></g>';
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},dm=done().reduce(function(a,x){ return a+x.m; },0);
 $('#app').innerHTML=PX.ribbon(L('只是个慢节奏小玩具，不打效率分','A slow-pace toy, no productivity score'))+'<div class="gf-wrap"><header class="gf-h"><h1>SnailTrail</h1><p>'+L('今天的路最多放 5 步，每步 5–30 分钟，加起来不超过 120 分钟。做完一步蜗牛才往前爬；每做完两步，蜗牛要先缩进壳里歇一会儿，才能接着走。','Today\'s trail holds up to five steps of 5–30 minutes each, 120 minutes in total. The snail only crawls forward when a step is done, and after every two steps it curls into its shell for a break before moving on.')+'</p></header>'
 +'<div class="gf-kpi"><div><b>'+dm+' / '+plan()+'</b><span>'+L('分钟','Minutes')+'</span></div><div><b>'+done().length+' / '+S.s.length+'</b><span>'+L('步','Steps')+'</span></div><div class="'+(need()?'bad':'')+'"><b>'+S.br.length+'</b><span>'+(need()?L('该歇了','Break due'):L('歇过','Breaks taken'))+'</span></div></div>'
 +'<div class="gf-main"><section class="gf-card">'+trail()+(S.s.length?'<ol class="gf-log">'+S.s.map(function(x){ return '<li class="'+(x.done?'ok':'')+'"><b>'+esc(tx(x.n))+'</b><span>'+L(x.m+' 分钟',x.m+' min')+'</span>'+(x.done?'<span class="gf-tag">'+L('做完了','Done')+'</span>':'<button class="gf-b o" data-do="'+x.id+'">'+L('做完了','Done')+'</button><button class="gf-lk" data-del="'+x.id+'">'+L('删除','Delete')+'</button>')+'</li>'; }).join('')+'</ol>':'<p class="gf-note">'+L('今天的路还是空的。','Today\'s trail is empty.')+'</p>')
 +(need()?'<form id="bf" class="gf-form gf-row" novalidate><label>'+L('怎么歇的','How you rested')+'<input id="b-n" maxlength="20"></label><button class="gf-b">'+L('缩进壳里歇一会','Curl up and rest')+'</button></form>':'')+(S.berr?'<p class="gf-err" role="alert">'+T(S.berr)+'</p>':'')+'</section>'
 +'<section class="gf-card"><h2>'+L('加一步','Add a step')+'</h2><form id="sf" class="gf-form" novalidate><label>'+L('小到马上能开始的事','Something small enough to start now')+'<input id="s-n" maxlength="20" value="'+esc(dr.n||'')+'"></label><label>'+L('分钟（5–30）','Minutes (5–30)')+'<input id="s-m" inputmode="numeric" value="'+esc(dr.m||'')+'"></label><button class="gf-b">'+L('放到路上','Put on the trail')+'</button></form>'+(S.err?'<p class="gf-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('歇过的','Breaks')+'</h2>'+(S.br.length?'<ul class="gf-log">'+S.br.map(function(x){ return '<li><b>'+esc(tx(x))+'</b></li>'; }).join('')+'</ul>':'<p class="gf-note">'+L('还没歇过。','No breaks yet.')+'</p>')+'</section></div>'
 +'<div class="gf-foot"><button class="gf-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="gf-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='sf'&&id!=='bf') return; e.preventDefault();
 if(id==='sf'){ var n=$('#s-n').value.trim(),ms=$('#s-m').value.trim(),m=+ms; S.draft={n:n,m:ms};
  if(n.length<2) S.err=LL('写一下是什么事','Write what the step is');
  else if(!ms||isNaN(m)||m<5||m>30||m%1) S.err=LL('分钟填 5–30 的整数；更大的事拆小一点','Minutes must be a whole number from 5 to 30 — split bigger things');
  else if(S.s.length>=5) S.err=LL('今天已经 5 步了，蜗牛背不动','Five steps already — the snail can\'t carry more');
  else if(plan()+m>MAX) S.err=LL('加上这步就超过 120 分钟了，还剩 '+(MAX-plan())+' 分钟','That would go over 120 minutes; '+(MAX-plan())+' minutes left');
  else { S.s.push({id:PX.uid(),n:n,m:m,done:false}); S.err=null; S.draft=null; }
 } else { var bn=$('#b-n').value.trim(); if(bn.length<2) S.berr=LL('写一句怎么歇的','Write one line about how you rested'); else { S.br.push(bn); S.berr=null; PX.toast(L('歇好了，接着爬','Rested — crawling on')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-do],[data-del]'); if(!b) return; var d=b.dataset;
 if(d['do']){ if(need()){ S.berr=LL('先歇一会儿再做下一步','Take a break before the next step'); save(); paint(); return; } S.s.forEach(function(x){ if(x.id===d['do']) x.done=true; }); S.berr=null; save(); paint(); return; }
 if(d.del){ S.s=S.s.filter(function(x){ return x.id!==d.del; }); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('步','Step'),L('分钟','Minutes'),L('状态','Status')]]; S.s.forEach(function(x){ rows.push([tx(x.n),x.m,x.done?L('做完','Done'):L('没做','Not yet')]); }); S.br.forEach(function(x){ rows.push([tx(x),'',L('休息','Break')]); }); PX.csv('snailtrail.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('今天的路回到示例。','Today\'s trail returns to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.berr=null; paint(); }); paint();
})();
