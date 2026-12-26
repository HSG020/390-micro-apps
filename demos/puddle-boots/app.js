/* PuddleJump — after the rain, each puddle holds a feeling. Pick one, write what is actually in it, then jump in
   the rain boots: each jump splashes it smaller, three jumps dry it up. Dried puddles go to the log with your own
   words. Custom puddles can be added. A playful outlet, not therapy. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {sel:0,err:null,anim:null,
 p:[{n:LL('担心','Worry'),h:3,w:''},{n:LL('压力','Stress'),h:3,w:''},{n:LL('难过','Sadness'),h:2,w:LL('周末没约上朋友','No friends were free this weekend')},{n:LL('生气','Anger'),h:3,w:''}],
 log:[{n:LL('压力','Stress'),w:LL('月底报表堆成山','The month-end reports piled up'),d:'2026-10-20'}]}; }
var st=PX.store('puddlejump',seed,1),S=st.s; function save(){ st.save(); }
function nm(x){ return typeof x.n==='string'?x.n:T(x.n); } function wd(x){ return typeof x.w==='string'?x.w:T(x.w); }
function pud(h,anim){ var rx=[0,26,42,58][h],ry=[0,8,13,18][h]; return '<svg viewBox="0 0 140 70" aria-hidden="true"><ellipse class="'+(anim?'jp-splash':'')+'" style="transform-origin:70px 50px" cx="70" cy="50" rx="'+rx+'" ry="'+ry+'" fill="#93B4F0"/>'+(anim?'<circle cx="40" cy="30" r="4" fill="#93B4F0"/><circle cx="100" cy="26" r="5" fill="#93B4F0"/><circle cx="70" cy="18" r="3" fill="#93B4F0"/>':'')+'</svg>'; }
function boot(anim){ return '<svg viewBox="0 0 120 120" class="jp-svg" role="img" aria-label="'+L('雨靴','Rain boots')+'"><g class="'+(anim?'jp-boot':'')+'" style="transform-origin:60px 100px"><path d="M30 20h26v60h22a12 12 0 0 1 12 12v8H30z" fill="#FACC15" stroke="#121A2E" stroke-width="3"/><rect x="30" y="96" width="60" height="8" rx="3" fill="#121A2E"/></g></svg>'; }
function paint(){ var p=S.p[S.sel],a=S.anim; S.anim=null;
 $('#app').innerHTML=PX.ribbon(L('雨后的小游戏，只是放松，不是心理治疗','A rainy-day game for letting off steam, not therapy'))+'<div class="jp-wrap"><header class="jp-h"><h1>PuddleJump</h1><p>'+L('雨停了，每个水坑里装着一种情绪。选一个，写下里面到底是什么，再穿上雨靴跳进去：每跳一次溅小一圈，跳三次就干了。也可以自己挖一个新水坑。','The rain has stopped and each puddle holds a feeling. Pick one, write what is really in it, then jump in your rain boots: each jump splashes it smaller, and three jumps dry it up. You can dig a new puddle too.')+'</p></header>'
 +'<div class="jp-kpi"><div><b>'+S.p.filter(function(x){ return x.h>0; }).length+'</b><span>'+L('还有水的坑','Puddles left')+'</span></div><div><b>'+S.log.length+'</b><span>'+L('已经跳干','Jumped dry')+'</span></div><div><b>'+(p?p.h:0)+' / 3</b><span>'+L('这个坑的水','This puddle')+'</span></div></div>'
 +'<div class="jp-main"><section class="jp-card"><div class="jp-pud">'+S.p.map(function(x,i){ return '<button class="jp-p'+(i===S.sel?' on':'')+'" data-act="sel" data-i="'+i+'">'+pud(x.h,a===i)+'<span class="lb">'+esc(nm(x))+'</span></button>'; }).join('')+'</div>'
 +'<h2>'+L('挖一个新水坑','Dig a new puddle')+'</h2><form id="nf" class="jp-form" novalidate><div class="jp-two"><label>'+L('情绪名','Feeling')+'<input id="n-n" maxlength="10"></label><span></span></div><button class="jp-b o">'+L('挖坑','Dig')+'</button></form>'+(S.err&&S.err.k==='n'?'<p class="jp-err" role="alert">'+T(S.err.m)+'</p>':'')+'</section>'
 +'<section class="jp-card">'+boot(a!==null&&a!==undefined)+(p?'<h2>'+esc(nm(p))+'</h2><form id="jf" class="jp-form" novalidate><label>'+L('水坑里是什么？','What is in this puddle?')+'<input id="j-w" maxlength="40" value="'+esc(wd(p))+'"></label><button class="jp-b">'+L('跳进去！','Jump in!')+'</button></form>'+(S.err&&S.err.k==='j'?'<p class="jp-err" role="alert">'+T(S.err.m)+'</p>':''):'<p class="jp-note">'+L('水坑都跳干了，太阳出来了。','Every puddle is dry. The sun is out.')+'</p>')
 +'<h2>'+L('跳干的水坑','Dried puddles')+'</h2>'+(S.log.length?'<ol class="jp-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+esc(nm(x))+' · '+x.d+'</b><span>'+esc(wd(x))+'</span></li>'; }).join('')+'</ol>':'<p class="jp-note">'+L('还没有跳干的水坑。','No dry puddles yet.')+'</p>')+'</section></div>'
 +'<div class="jp-foot"><button class="jp-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="jp-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='nf'&&id!=='jf') return; e.preventDefault();
 if(id==='nf'){ var n=$('#n-n').value.trim(); if(!n) S.err={k:'n',m:LL('给情绪起个名字','Name the feeling')};
  else if(S.p.length>=8) S.err={k:'n',m:LL('最多 8 个水坑，先跳干几个','Up to 8 puddles; dry some first')};
  else { S.p.push({n:n,h:3,w:''}); S.sel=S.p.length-1; S.err=null; } save(); paint(); return; }
 var p=S.p[S.sel],w=$('#j-w').value.trim();
 if(!w){ S.err={k:'j',m:LL('先写下水坑里是什么','Write what is in the puddle first')}; save(); paint(); return; }
 p.w=w; p.h--; S.err=null; S.anim=S.sel;
 if(p.h<=0){ S.log.push({n:p.n,w:w,d:PX.today()}); S.p.splice(S.sel,1); S.sel=Math.max(0,Math.min(S.sel,S.p.length-1)); S.anim=null; PX.toast(L('跳干了！','Dried up!')); }
 var animation=S.anim; S.anim=null; save(); S.anim=animation; paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='sel'){ S.sel=+d.i; S.err=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('情绪','Feeling'),L('写下的话','What was in it'),L('日期','Date')]]; S.log.forEach(function(x){ rows.push([nm(x),wd(x),x.d]); }); PX.csv('puddlejump-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('水坑和记录回到示例。','Puddles and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
