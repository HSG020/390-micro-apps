/* BubbleBreath — blow soap bubbles with your breath. Press and hold the wand while breathing out slowly: release
   between 4 and 8 seconds and the bubble floats away; shorter and it pops (too fast), longer and it bursts.
   Six floating bubbles finish a round of about a minute. A relaxation game, not treatment. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var MIN=4000,MAX=8000;
function seed(){ return {round:6,rerr:null,run:null,err:null,log:[{d:'2026-10-20',ok:6,pop:2},{d:'2026-10-21',ok:6,pop:0}]}; }
var st=PX.store('bubblebreath',seed,1),S=st.s; function save(){ st.save(); }
var t0=0,floats=[],activePointer=null;
function paint(){ var r=S.run;
 $('#app').innerHTML=PX.ribbon(L('放松小游戏，不是治疗；不舒服请及时就医','A relaxation game, not treatment; see a doctor if you feel unwell'))+'<div class="fo-wrap"><header class="fo-h"><h1>BubbleBreath</h1><p>'+L('吸一口气，然后按住泡泡棒慢慢呼气：在 4 到 8 秒之间松手，泡泡就会飘走；太快会破，太久会撑爆。飘够设定的数量就是一轮，默认 6 个约一分钟。','Breathe in, then press and hold the wand while breathing out slowly. Let go between 4 and 8 seconds and the bubble floats away; too quick and it pops, too long and it bursts. Float the selected number to complete a round; the default six takes about a minute.')+'</p></header>'
 +'<div class="fo-kpi"><div><b>'+(r?r.ok:0)+' / '+S.round+'</b><span>'+L('飘走的泡泡','Bubbles floated')+'</span></div><div><b>'+(r?r.pop:0)+'</b><span>'+L('破掉的','Popped')+'</span></div><div><b>'+S.log.length+'</b><span>'+L('完成的轮数','Rounds done')+'</span></div></div>'
 +'<div class="fo-main"><section class="fo-card"><div class="fo-sky" id="sky">'+floats.map(function(f){ return '<span class="fo-up" style="left:'+f.x+'%">'+f.s+'s</span>'; }).join('')+(r?'<div class="fo-bub" id="bub"></div><button class="fo-wand" id="wand" data-act="wand">'+L('按住呼气','Hold and breathe out')+'</button>':'<p class="fo-note" style="padding:24px">'+L('准备好了就开始一轮。','Start a round when you are ready.')+'</p>')+'</div>'
 +'<div class="fo-row">'+(r?'<button class="fo-lk" data-act="stop">'+L('先停下','Stop for now')+'</button>':'<button class="fo-b" data-act="start">'+L('开始一轮','Start a round')+'</button>')+'</div>'+(S.err?'<p class="fo-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="fo-card"><h2>'+L('一轮吹几个','Bubbles per round')+'</h2><form id="rf" class="fo-form" novalidate><label>'+L('3–10 个，默认 6 个约一分钟','3–10; the default 6 takes about a minute')+'<input id="r-n" inputmode="numeric" maxlength="2" value="'+S.round+'"'+(r?' disabled':'')+'></label><button class="fo-b o"'+(r?' disabled':'')+'>'+L('设定','Set')+'</button></form>'+(S.rerr?'<p class="fo-err" role="alert">'+T(S.rerr)+'</p>':'')+'<h2>'+L('每一轮','Rounds')+'</h2>'+(S.log.length?'<ol class="fo-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+x.d+'</b><span>'+L('飘走 '+x.ok+' 个 · 破了 '+x.pop+' 个',x.ok+' floated · '+x.pop+' popped')+'</span></li>'; }).join('')+'</ol>':'<p class="fo-note">'+L('还没有完成的轮。','No rounds yet.')+'</p>')+'</section></div>'
 +'<div class="fo-foot"><button class="fo-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="fo-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function down(pointer){ if(!S.run||t0) return; activePointer=pointer==null?null:pointer; t0=Date.now(); var b=$('#bub'); if(b){ b.classList.remove('grow'); void b.offsetWidth; b.classList.add('grow'); } }
var lastUp=0;
function up(){ if(!t0) return; var ms=Date.now()-t0; t0=0; activePointer=null; lastUp=Date.now(); var r=S.run; if(!r) return;
 if(ms<MIN){ r.pop++; S.err=LL('太快了（'+(ms/1000).toFixed(1)+' 秒），慢一点呼气','Too quick ('+(ms/1000).toFixed(1)+' s) — breathe out slower'); }
 else if(ms>MAX){ r.pop++; S.err=LL('撑爆了，8 秒内松手','It burst — let go within 8 seconds'); }
 else { r.ok++; S.err=null; floats.push({x:20+Math.random()*60,s:(ms/1000).toFixed(1)}); if(floats.length>6) floats.shift(); }
 if(r.ok>=S.round){ S.log.push({d:PX.today(),ok:r.ok,pop:r.pop}); S.run=null; PX.toast(L('一轮完成','Round complete')); }
 save(); paint(); }
document.addEventListener('submit',function(e){ if(e.target.id!=='rf') return; e.preventDefault(); if(S.run){ PX.toast(L('先完成或停止这一轮再设定数量','Finish or stop this round before changing its size')); return; } var v=$('#r-n').value.trim(),n=+v; if(!/^\d+$/.test(v)||n<3||n>10) S.rerr=LL('请填 3–10 的整数','Enter a whole number from 3 to 10'); else { S.round=n; S.rerr=null; } save(); paint(); });
function cancelHold(){ if(!t0)return; t0=0;activePointer=null;lastUp=Date.now();S.err=LL('这次吹泡已中断，可以重新按住','This bubble was interrupted. Press and hold to try again.');save();paint(); }
document.addEventListener('pointerdown',function(e){ if(e.target.id==='wand'&&e.isPrimary!==false&&e.button===0){ e.preventDefault(); down(e.pointerId);try{e.target.setPointerCapture(e.pointerId);}catch(ignore){} } });
document.addEventListener('pointerup',function(e){if(activePointer!==null&&e.pointerId===activePointer)up();});
document.addEventListener('pointercancel',function(e){if(activePointer!==null&&e.pointerId===activePointer)cancelHold();});
addEventListener('blur',cancelHold);document.addEventListener('visibilitychange',function(){if(document.hidden)cancelHold();});
document.addEventListener('keydown',function(e){ if(e.target.id==='wand'&&(e.key===' '||e.key==='Enter')&&!e.repeat){ e.preventDefault(); down(); } });
document.addEventListener('keyup',function(e){ if(e.target.id==='wand'&&(e.key===' '||e.key==='Enter')) up(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='wand'){ if(!t0&&Date.now()-lastUp>400&&S.run){ S.err=LL('要按住泡泡棒慢慢呼气，不是点一下','Press and hold the wand while breathing out — a tap is too quick'); save(); paint(); } return; }
 if(d.act==='start'){ t0=0;activePointer=null;S.run={ok:0,pop:0}; S.err=null; floats=[]; save(); paint(); return; }
 if(d.act==='stop'){ S.run=null; S.err=null; t0=0;activePointer=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('日期','Date'),L('飘走','Floated'),L('破掉','Popped')]]; S.log.forEach(function(x){ rows.push([x.d,x.ok,x.pop]); }); PX.csv('bubblebreath.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录回到示例。','The log returns to the sample.'),L('恢复','Restore'),function(){ t0=0;activePointer=null;S=st.reset(); floats=[]; paint(); },true); } });
HD.onLang(function(){ t0=0;activePointer=null;S=st.s; S.err=null; S.rerr=null; paint(); }); paint();
})();
