/* RopeBeat — a jump-rope rhythm game. Set today's target and a tempo, then press Jump (or the space bar) each time the rope
   swings under your feet. A press near the beat is a clean jump; an early or late press, or a beat with no press, trips the
   rope and breaks the combo. A round lasts 20 seconds; every round is logged with jumps, trips, best combo and whether the
   target was met. A game; it does not count real exercise. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TEMPO={60:LL('慢 60 拍/分','Slow 60 bpm'),90:LL('中 90 拍/分','Medium 90 bpm'),120:LL('快 120 拍/分','Fast 120 bpm')},DUR=20,WIN=0.18;
function seed(){ return {err:null,draft:null,rounds:[{bpm:90,tg:20,j:24,x:4,c:11},{bpm:60,tg:15,j:16,x:2,c:9}]}; }
var st=PX.store('ropebeat',seed,1),S=st.s; function save(){ st.save(); }
var G=null,raf=0;
function stage(){ return '<svg viewBox="0 0 400 200" class="jr-svg" role="img" aria-label="'+L('跳绳的小人','A figure skipping rope')+'"><rect width="400" height="200" fill="#FBE9E6"/><rect y="176" width="400" height="24" fill="#E8C9C3"/><g id="jr-man"><circle cx="200" cy="70" r="16" fill="#2B1414"/><line x1="200" y1="86" x2="200" y2="134" stroke="#2B1414" stroke-width="7" stroke-linecap="round"/><line x1="200" y1="134" x2="188" y2="170" stroke="#2B1414" stroke-width="7" stroke-linecap="round"/><line x1="200" y1="134" x2="212" y2="170" stroke="#2B1414" stroke-width="7" stroke-linecap="round"/><line x1="200" y1="98" x2="160" y2="118" stroke="#2B1414" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="98" x2="240" y2="118" stroke="#2B1414" stroke-width="6" stroke-linecap="round"/></g><path id="jr-rope" d="M160 118 Q200 190 240 118" stroke="#DC2626" stroke-width="4" fill="none"/></svg>'; }
function paint(){ var dr=S.draft||{bpm:'90',tg:'20'},best=S.rounds.reduce(function(m,r){ return Math.max(m,r.j); },0),met=S.rounds.filter(function(r){ return r.j>=r.tg; }).length;
 $('#app').innerHTML=PX.ribbon(L('只是个节奏小游戏，不算真实运动量','Just a rhythm game; it does not count real exercise'))+'<div class="jr-wrap"><header class="jr-h"><h1>RopeBeat</h1><p>'+L('定好今天的目标次数和节奏，绳子每转到脚下就按“跳”（或空格键）。踩准节拍是一次干净的跳；早了、晚了或者漏按，就绊绳、连跳清零。一轮 20 秒，每轮都记下跳了几次、绊了几次、最长连跳和有没有达到目标。','Set today\'s target and a tempo, then press Jump (or the space bar) each time the rope swings under your feet. On the beat is a clean jump; early, late or missed trips the rope and resets the combo. A round lasts 20 seconds and logs jumps, trips, best combo and whether you hit the target.')+'</p></header>'
 +'<div class="jr-kpi"><div><b>'+S.rounds.length+'</b><span>'+L('跳过几轮','Rounds')+'</span></div><div><b>'+best+'</b><span>'+L('单轮最多','Best round')+'</span></div><div><b>'+met+'</b><span>'+L('达到目标','Targets met')+'</span></div></div>'
 +'<div class="jr-main"><section class="jr-card">'+stage()+(G?'<div class="jr-live"><span>'+L('跳 ','Jumps ')+'<b id="g-j">'+G.j+'</b></span><span>'+L('绊 ','Trips ')+'<b id="g-x">'+G.x+'</b></span><span>'+L('连跳 ','Combo ')+'<b id="g-c">'+G.c+'</b></span><span>'+L('剩 ','Left ')+'<b id="g-t">'+DUR+'</b>s</span></div><button class="jr-tap" data-act="jump">'+L('跳！','Jump!')+'</button><button class="jr-lk" data-act="stop">'+L('提前结束','End early')+'</button>':'<p class="jr-note">'+L('在右边设好目标和节奏，开始一轮。','Set a target and tempo on the right to start a round.')+'</p>')+'</section>'
 +'<section class="jr-card"><h2>'+L('开始一轮','Start a round')+'</h2><form id="sf" class="jr-form" novalidate><label>'+L('目标次数（5–60）','Target jumps (5–60)')+'<input id="s-t" inputmode="numeric" maxlength="2" value="'+esc(dr.tg)+'"></label><fieldset class="jr-tempo"><legend>'+L('节奏','Tempo')+'</legend>'+Object.keys(TEMPO).map(function(k){ return '<label><input type="radio" name="bpm" value="'+k+'"'+(dr.bpm===k?' checked':'')+'> '+T(TEMPO[k])+'</label>'; }).join('')+'</fieldset><button class="jr-b"'+(G?' disabled':'')+'>'+L('开始 20 秒','Start 20 seconds')+'</button></form>'+(S.err?'<p class="jr-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('跳过的轮次','Rounds')+'</h2>'+(S.rounds.length?'<ol class="jr-log">'+S.rounds.slice().reverse().map(function(r,i){ var k=S.rounds.length-1-i; return '<li class="'+(r.j>=r.tg?'won':'')+'"><b>'+L('跳 '+r.j+' / 目标 '+r.tg,r.j+' jumps / target '+r.tg)+'</b><span>'+T(TEMPO[r.bpm])+' · '+L('绊 '+r.x+' 次 · 最长连跳 '+r.c,r.x+' trips · best combo '+r.c)+'</span><button class="jr-lk" data-del="'+k+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="jr-note">'+L('还没跳过。','No rounds yet.')+'</p>')+'</section></div>'
 +'<div class="jr-foot"><button class="jr-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="jr-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
function now(){ return performance.now()/1000; }
function beatPos(){ return (now()-G.t0)*G.bpm/60; }
function settle(b){ var lastBeat=Math.floor(DUR*G.bpm/60), expired=b>=DUR*G.bpm/60?lastBeat:Math.min(lastBeat,Math.ceil(b-WIN)-1); for(var k=G.last+1;k<=expired;k++){ if(k>=1&&G.hit.indexOf(k)<0){ G.x++; G.c=0; } } G.last=Math.max(G.last,expired); }
function tick(){ if(!G) return; var b=beatPos(),ph=b-Math.floor(b),y=118+72*Math.cos(ph*2*Math.PI),r=$('#jr-rope'),man=$('#jr-man'),left=Math.max(0,DUR-(now()-G.t0));
 settle(b);
 if(r) r.setAttribute('d','M160 118 Q200 '+y.toFixed(1)+' 240 118'); if(man) man.setAttribute('transform','translate(0 '+(G.up>now()?-18:0)+')');
 ['j','x','c'].forEach(function(k){ var e=$('#g-'+k); if(e) e.textContent=G[k]; }); var te=$('#g-t'); if(te) te.textContent=Math.ceil(left);
 if(left<=0){ end(); return; } raf=requestAnimationFrame(tick); }
function jump(){ if(!G) return; if(now()-G.t0>=DUR){ end(); return; } var b=beatPos(),n=Math.round(b),off=Math.abs(b-n); settle(b);
 if(n>=1&&off<=WIN&&G.hit.indexOf(n)<0){ G.hit.push(n); G.j++; G.c++; G.best=Math.max(G.best,G.c); G.up=now()+0.18; }
 else { G.x++; G.c=0; } }
function end(){ if(!G) return; settle(Math.min(beatPos(),DUR*G.bpm/60)); cancelAnimationFrame(raf); S.rounds.push({bpm:G.bpm,tg:G.tg,j:G.j,x:G.x,c:G.best}); var met=G.j>=G.tg; G=null; save(); paint(); PX.toast(met?L('达到目标！','Target met!'):L('这轮结束','Round over')); }
document.addEventListener('submit',function(e){ if(e.target.id!=='sf') return; e.preventDefault(); if(G) return;
 var t=$('#s-t').value.trim(),r=document.querySelector('input[name=bpm]:checked'); S.draft={tg:t,bpm:r?r.value:''};
 if(!/^\d+$/.test(t)||+t<5||+t>60) S.err=LL('目标次数填 5 到 60','Target must be 5 to 60');
 else if(!r) S.err=LL('选一个节奏','Choose a tempo');
 else { S.err=null; G={bpm:+r.value,tg:+t,t0:now()+0.6,j:0,x:0,c:0,best:0,hit:[],last:0,up:0}; save(); paint(); raf=requestAnimationFrame(tick); return; }
 save(); paint(); });
document.addEventListener('keydown',function(e){ if(G&&e.code==='Space'&&!e.repeat&&!PX.isModalOpen()&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){ e.preventDefault(); jump(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.act==='jump'){ jump(); return; }
 if(d.act==='stop'){ end(); return; }
 if(d.del!=null){ S.rounds.splice(+d.del,1); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('节奏','Tempo'),L('目标','Target'),L('跳','Jumps'),L('绊','Trips'),L('最长连跳','Best combo'),L('达到目标','Target met')]]; S.rounds.forEach(function(r){ rows.push([T(TEMPO[r.bpm]),r.tg,r.j,r.x,r.c,r.j>=r.tg?L('是','Yes'):L('否','No')]); }); PX.csv('ropebeat.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('轮次记录回到示例。','Rounds return to the sample.'),L('清空','Start over'),function(){ if(G){ cancelAnimationFrame(raf); G=null; } S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); if(G){ cancelAnimationFrame(raf); raf=requestAnimationFrame(tick); } }); paint();
})();
