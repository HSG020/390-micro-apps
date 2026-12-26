/* PopIdea — drop raw idea kernels into the pot without judging them. Each turn of the heat pops some kernels at
   random; only popped ideas can be picked. Pick one popped idea and promise a 10-minute first try: it goes into
   the bowl. Unpopped kernels stay for next time. Ideas are stored as typed. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {heat:0,pick:null,err:null,
 k:[{id:'a',t:LL('用旧 T 恤做购物袋','Turn old T-shirts into tote bags'),p:1},{id:'b',t:LL('每天拍一张天空','Photograph the sky every day'),p:0},{id:'c',t:LL('给楼下小猫画漫画','Draw a comic about the stray cat downstairs'),p:1},{id:'d',t:LL('用方言录一首儿歌','Record a nursery rhyme in dialect'),p:0}],
 bowl:[{t:LL('写一首 4 行的诗','Write a 4-line poem'),d:'2026-10-19'}]}; }
var st=PX.store('popidea',seed,1),S=st.s; function save(){ st.save(); }
function tx(x){ return typeof x.t==='string'?x.t:T(x.t); }
var fresh={};
function paint(){ var pop=S.k.filter(function(x){ return x.p; }),raw=S.k.filter(function(x){ return !x.p; });
 $('#app').innerHTML=PX.ribbon(L('点子只保存在本机浏览器里','Ideas stay in this browser only'))+'<div class="qn-wrap"><header class="qn-h"><h1>PopIdea</h1><p>'+L('把还没想好的点子当玉米粒丢进锅里，先别评价。每开一次火，会随机爆开几颗；只有爆开的才能挑。挑一颗答应自己花 10 分钟试一下，它就进碗里；没爆的留着下次。','Drop half-formed ideas into the pot like kernels and do not judge them yet. Each turn of the heat pops a few at random, and only popped ones can be picked. Pick one and promise a 10-minute first try to move it into the bowl; unpopped kernels wait for next time.')+'</p></header>'
 +'<div class="qn-kpi"><div><b>'+raw.length+'</b><span>'+L('没爆的玉米粒','Kernels')+'</span></div><div><b>'+pop.length+'</b><span>'+L('已爆开','Popped')+'</span></div><div><b>'+S.bowl.length+'</b><span>'+L('碗里试过的','In the bowl')+'</span></div></div>'
 +'<div class="qn-main"><section class="qn-card"><div class="qn-pot" aria-label="'+L('锅','Pot')+'">'+(S.k.length?S.k.map(function(x){ return x.p?'<button class="qn-k pop'+(S.pick===x.id?' on':'')+'" data-act="pick" data-id="'+x.id+'"'+(fresh[x.id]?'':' style="animation:none"')+'>'+esc(tx(x))+'</button>':'<span class="qn-k">'+esc(tx(x))+'</span>'; }).join(''):'<p class="qn-note">'+L('锅是空的，丢几颗点子进去。','The pot is empty — drop in a few ideas.')+'</p>')+'</div>'
 +'<div class="qn-row"><span class="qn-heat">'+L('火力','Heat')+' '+[1,2,3].map(function(i){ return '<i class="'+(S.heat>=i?'on':'')+'"></i>'; }).join('')+'</span><button class="qn-b" data-act="heat"'+(raw.length?'':' disabled')+'>'+L('开火','Turn up the heat')+'</button></div>'
 +'<form id="af" class="qn-form" novalidate><label>'+L('丢一颗点子（不评价，想到就写）','Drop in an idea (no judging, just write it)')+'<input id="a-t" maxlength="40"></label><button class="qn-b o">'+L('丢进锅里','Into the pot')+'</button></form>'+(S.err?'<p class="qn-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="qn-card"><h2>'+L('挑一颗爆开的','Pick a popped one')+'</h2>'+(S.pick?'<p class="qn-note"><b>'+esc(tx(S.k.filter(function(x){ return x.id===S.pick; })[0]))+'</b></p><button class="qn-b" data-act="bowl">'+L('答应自己试 10 分钟','I will try it for 10 minutes')+'</button>':'<p class="qn-note">'+(pop.length?L('点一颗爆开的点子。','Tap a popped idea.'):L('还没有爆开的，先开火。','Nothing has popped yet — turn up the heat.'))+'</p>')
 +'<h2>'+L('碗里','In the bowl')+'</h2>'+(S.bowl.length?'<ol class="qn-log">'+S.bowl.slice().reverse().map(function(x){ return '<li><b>'+x.d+'</b><span>'+esc(tx(x))+'</span></li>'; }).join('')+'</ol>':'<p class="qn-note">'+L('碗还是空的。','The bowl is empty.')+'</p>')+'</section></div>'
 +'<div class="qn-foot"><button class="qn-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="qn-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; fresh={}; }
document.addEventListener('submit',function(e){ if(e.target.id!=='af') return; e.preventDefault(); var t=$('#a-t').value.trim();
 if(!t) S.err=LL('先写一个点子，哪怕很傻','Write an idea first, however silly');
 else if(S.k.length>=12) S.err=LL('锅满了（最多 12 颗），先开火','The pot is full (12 max); turn up the heat');
 else if(S.k.some(function(x){ return tx(x)===t; })) S.err=LL('这颗已经在锅里了','That one is already in the pot');
 else { S.k.push({id:PX.uid(),t:t,p:0}); S.err=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.act==='heat'){ S.heat=Math.min(3,S.heat+1); var raw=S.k.filter(function(x){ return !x.p; }),n=Math.max(1,Math.ceil(raw.length*S.heat/4));
  raw.sort(function(){ return Math.random()-.5; }).slice(0,n).forEach(function(x){ x.p=1; fresh[x.id]=1; }); if(!S.k.some(function(x){ return !x.p; })) S.heat=0; S.err=null; save(); paint(); PX.toast(L('砰！爆开 '+n+' 颗','Pop! '+n+' popped')); return; }
 if(d.act==='pick'){ S.pick=S.pick===d.id?null:d.id; save(); paint(); return; }
 if(d.act==='bowl'){ var x=S.k.filter(function(z){ return z.id===S.pick; })[0]; if(!x) return; S.bowl.push({t:x.t,d:PX.today()}); S.k=S.k.filter(function(z){ return z!==x; }); S.pick=null; save(); paint(); PX.toast(L('进碗了，计时 10 分钟去试吧','In the bowl — go try it for 10 minutes')); return; }
 if(d.act==='csv'){ var rows=[[L('状态','Status'),L('点子','Idea'),L('日期','Date')]]; S.bowl.forEach(function(x){ rows.push([L('碗里','Bowl'),tx(x),x.d]); }); S.k.forEach(function(x){ rows.push([x.p?L('已爆开','Popped'):L('玉米粒','Kernel'),tx(x),'']); }); PX.csv('popidea.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('锅和碗回到示例。','Pot and bowl return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
