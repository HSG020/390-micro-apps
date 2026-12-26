/* KickCount — a shuttlecock (jianzi) falls; tap Kick while it is in the green zone above the foot to keep it going.
   Too early or too late and it drops. Each round counts kicks in a row; set today's target and log rounds.
   Fictional practice; just a bit of movement. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var FALL=1600,ZA=0.68,ZB=0.9,TRAVEL=240,BASE=42;
function seed(){ return {goal:30,run:null,err:null,log:[{d:'2026-10-21',k:12},{d:'2026-10-21',k:7}]}; }
var st=PX.store('kickcount',seed,1),S=st.s; function save(){ st.save(); }
var t0=0,timer=null;
function today(){ var d=PX.today(); return S.log.filter(function(x){ return x.d===d; }).reduce(function(a,x){ return a+x.k; },0); }
function shut(){ return '<svg class="ji-shut'+(S.run?' fall':'')+'" id="sh" viewBox="0 0 36 56" aria-hidden="true"><path d="M18 34 L6 4 M18 34 L14 2 M18 34 L22 2 M18 34 L30 4" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/><ellipse cx="18" cy="'+BASE+'" rx="11" ry="9" fill="#CA8A04" stroke="#10261A" stroke-width="2"/></svg>'; }
function launch(){ clearTimeout(timer); t0=Date.now(); var s=$('#sh'); if(s){ s.classList.remove('fall'); void s.getBoundingClientRect(); s.classList.add('fall'); } timer=setTimeout(function(){ if(S.run) miss(LL('没接住，毽子落地了','Missed — it hit the ground')); },FALL+60); }
function miss(m){ clearTimeout(timer); var r=S.run; S.log.push({d:PX.today(),k:r.k}); S.run=null; S.err=m; save(); paint(); }
function paint(){ var r=S.run,tk=today();
 $('#app').innerHTML=PX.ribbon(L('只是动一动的小游戏，量力而行','Just a little movement game — go at your own pace'))+'<div class="ji-wrap"><header class="ji-h"><h1>KickCount</h1><p>'+L('毽子往下落，落进脚上方的绿色区域时点“踢”，它就飞回去接着落；早了晚了都会掉。连着踢几个算几个。先定今天的目标，再站起来真踢几个也行。','The shuttlecock falls; tap Kick while it is in the green zone above the foot and it flies back up for another drop. Too early or too late and it falls. Count kicks in a row, set today\'s target, and feel free to stand up and kick a real one too.')+'</p></header>'
 +'<div class="ji-kpi"><div><b>'+(r?r.k:0)+'</b><span>'+L('这一轮连踢','This round')+'</span></div><div><b>'+tk+' / '+S.goal+'</b><span>'+L('今天累计 / 目标','Today / target')+'</span></div><div><b>'+S.log.reduce(function(m,x){ return Math.max(m,x.k); },0)+'</b><span>'+L('最好一轮','Best round')+'</span></div></div>'
 +'<div class="ji-main"><section class="ji-card"><div class="ji-field" style="--kick-zone-top:'+(BASE+TRAVEL*ZA)+'px;--kick-zone-height:'+(TRAVEL*(ZB-ZA))+'px;--kick-travel:'+TRAVEL+'px;--kick-fall-time:'+FALL+'ms"><div class="ji-zone"><span>'+L('在这里踢','Kick here')+'</span></div>'+shut()+'<i class="ji-foot2"></i></div><div class="ji-row">'+(r?'<button class="ji-b" data-act="kick">'+L('踢！','Kick!')+'</button>':'<button class="ji-b" data-act="start">'+L('抛起毽子','Toss it up')+'</button>')+'</div>'+(S.err?'<p class="ji-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="ji-card"><h2>'+L('今天的目标','Today\'s target')+'</h2><form id="gf" class="ji-form" novalidate><label>'+L('今天想踢几个（5–500）','How many today (5–500)')+'<input id="g-n" inputmode="numeric" maxlength="3" value="'+S.goal+'"'+(r?' disabled':'')+'></label><button class="ji-b o"'+(r?' disabled':'')+'>'+L('定目标','Set target')+'</button></form>'+(S.gerr?'<p class="ji-err" role="alert">'+T(S.gerr)+'</p>':'')
 +'<h2>'+L('每一轮','Rounds')+'</h2>'+(S.log.length?'<ol class="ji-log">'+S.log.slice().reverse().slice(0,12).map(function(x){ return '<li><b>'+x.d+'</b><span>'+L('连踢 '+x.k+' 个',x.k+' in a row')+'</span></li>'; }).join('')+'</ol>':'<p class="ji-note">'+L('还没有踢过。','No rounds yet.')+'</p>')+'</section></div>'
 +'<div class="ji-foot"><button class="ji-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="ji-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='gf') return; e.preventDefault(); if(S.run){ PX.toast(L('先完成这一轮再改目标','Finish this round before changing the target')); return; } var v=$('#g-n').value.trim(),n=+v;
 if(!/^\d+$/.test(v)||n<5||n>500) S.gerr=LL('目标填 5–500 的整数','Target must be a whole number 5–500'); else { S.goal=n; S.gerr=null; PX.toast(L('今天目标 '+n+' 个','Target '+n+' today')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='start'){ S.run={k:0}; S.err=null; save(); paint(); launch(); return; }
 if(d.act==='kick'){ if(!S.run) return; var p=(Date.now()-t0)/FALL;
  if(p<ZA) miss(LL('踢早了，毽子还没落到脚边','Too early — it was not down yet'));
  else if(p>ZB) miss(LL('踢晚了','Too late'));
  else { S.run.k++; S.err=null; save(); var kb=$('.ji-kpi b'); if(kb) kb.textContent=S.run.k; launch(); }
  return; }
 if(d.act==='csv'){ var rows=[[L('日期','Date'),L('连踢','Kicks in a row')]]; S.log.forEach(function(x){ rows.push([x.d,x.k]); }); PX.csv('kickcount.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('目标和记录回到示例。','Target and log return to the sample.'),L('恢复','Restore'),function(){ clearTimeout(timer); S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.gerr=null; if(S.run) clearTimeout(timer); paint(); if(S.run) launch(); }); if(S.run) S.run=null; paint();
})();
