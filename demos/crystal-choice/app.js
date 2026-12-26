/* CrystalPick — a crystal ball for small dilemmas. Type the question and 2–4 options; the ball clouds over and
   shows one. The real trick is the follow-up: did you feel relieved or disappointed? That reaction reveals what
   you already wanted, and the history keeps how often your gut disagreed. Entertainment only; no AI involved. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var FEEL={yes:{n:LL('松了口气','Relieved'),c:'#2EC4B6'},no:{n:LL('有点失望','A bit let down'),c:'#FF6B6B'},meh:{n:LL('都行','Either is fine'),c:'#A0A4B8'}};
function seed(){ return {err:null,draft:null,cur:null,phase:'ask',
 hist:[{q:LL('周末去爬山还是在家补觉？','Hike this weekend or catch up on sleep?'),op:[LL('爬山','Hike'),LL('补觉','Sleep in')],pk:0,f:'no',go:1},{q:LL('晚饭吃面还是吃饭？','Noodles or rice for dinner?'),op:[LL('面','Noodles'),LL('饭','Rice')],pk:1,f:'yes',go:1},{q:LL('要不要报那个陶艺课？','Sign up for that pottery class?'),op:[LL('报','Sign up'),LL('再等等','Wait')],pk:1,f:'no',go:0}]}; }
var st=PX.store('crystalpick',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function ball(){ var c=S.cur,txt=S.phase==='ask'?L('问吧','Ask'):S.phase==='fog'?'· · ·':esc(tx(c.op[c.pk]));
 return '<div class="qq-orb'+(S.phase==='fog'?' fog':'')+(S.phase==='show'||S.phase==='feel'?' lit':'')+'"><svg viewBox="0 0 300 300" aria-hidden="true"><defs><radialGradient id="qqg" cx="38%" cy="32%"><stop offset="0" stop-color="#F3E8FF"/><stop offset=".55" stop-color="#9D7BEA"/><stop offset="1" stop-color="#3A1F78"/></radialGradient></defs><circle cx="150" cy="140" r="118" fill="url(#qqg)"/><g class="qq-mist"><ellipse cx="120" cy="150" rx="70" ry="24" fill="rgba(255,255,255,.35)"/><ellipse cx="180" cy="120" rx="60" ry="18" fill="rgba(255,255,255,.25)"/></g><ellipse cx="108" cy="88" rx="30" ry="16" fill="rgba(255,255,255,.55)"/><path d="M70 262 L230 262 L210 236 L90 236 Z" fill="#3B2A55"/><rect x="60" y="262" width="180" height="20" rx="6" fill="#2A1C40"/></svg><div class="qq-word" aria-live="polite">'+txt+'</div></div>'; }
function stats(){ var h=S.hist,no=h.filter(function(x){ return x.f==='no'; }).length; return {n:S.hist.length,no:no,pct:h.length?Math.round(no/h.length*100):0}; }
function paint(){ var dr=S.draft||{q:'',o:['','','','']},c=S.cur,s=stats();
 $('#app').innerHTML=PX.ribbon(L('仅供娱乐；结果随机，没有 AI 或占卜','For fun only; results are random, no AI or fortune-telling'))+'<div class="qq-wrap"><header class="qq-h"><h1>CrystalPick</h1><p>'+L('纠结半天的小事，让水晶球替你选一个。看到答案那一秒，你是松了口气还是有点失望？那个反应，才是你心里早就想好的','Stuck on a small choice? Let the crystal ball pick one. In the second you see the answer, are you relieved or a bit let down? That reaction is what you already wanted')+'</p></header>'
 +'<div class="qq-main"><section class="qq-stage">'+ball()
 +(S.phase==='ask'?'<form id="qf" class="qq-form" novalidate><label>'+L('你在纠结什么？','What are you stuck on?')+'<input id="q-q" maxlength="40" value="'+esc(dr.q)+'"></label><div class="qq-ops">'+[0,1,2,3].map(function(i){ return '<input id="q-o'+i+'" maxlength="14" value="'+esc(dr.o[i]||'')+'" placeholder="'+L('选项 '+(i+1)+(i>1?'（可空）':''),'Option '+(i+1)+(i>1?' (optional)':''))+'" aria-label="'+L('选项 '+(i+1),'Option '+(i+1))+'">'; }).join('')+'</div><button class="qq-b">'+L('凝视水晶球','Gaze into the ball')+'</button></form>'+(S.err?'<p class="qq-err" role="alert">'+T(S.err)+'</p>':'')
 :S.phase==='fog'?'<p class="qq-q">'+esc(tx(c.q))+'</p>'
 :S.phase==='show'?'<p class="qq-q">'+esc(tx(c.q))+'</p><p class="qq-ask">'+L('看到这个答案，你的第一反应是？','Your first reaction to this answer?')+'</p><div class="qq-feel">'+Object.keys(FEEL).map(function(k){ return '<button class="qq-f" style="--c:'+FEEL[k].c+'" data-feel="'+k+'">'+T(FEEL[k].n)+'</button>'; }).join('')+'</div>'
 :'<p class="qq-q">'+esc(tx(c.q))+'</p><div class="qq-verdict">'+(c.f==='no'?L('你其实更想要另一个。听心里的。','You actually wanted the other one. Go with that.'):c.f==='yes'?L('就它了，你心里也是这么想的。','That\'s the one — you wanted it too.'):L('两个都行，那就别再纠结了。','Either works, so stop agonising.'))+'</div><div class="qq-row"><button class="qq-b" data-go="1">'+L('就这么定了','Decided')+'</button><button class="qq-b o" data-go="0">'+L('先放着','Park it')+'</button></div>')
 +'</section><div class="qq-side"><section class="qq-card"><h2>'+L('你的直觉档案','Your gut file')+'</h2><div class="qq-st"><div><b>'+s.n+'</b><span>'+L('问过几次','Times asked')+'</span></div><div><b>'+s.pct+'%</b><span>'+L('看到答案就失望','Let down by the answer')+'</span></div></div><p class="qq-note">'+(s.pct>=50?L('你常常早有答案，只是想要个理由。','You often know already — you just want a reason.'):L('多数时候你真的两边都能接受。','Most of the time you really can live with either.'))+'</p></section>'
 +'<section class="qq-card"><h2>'+L('问过的事','Past questions')+'</h2>'+(S.hist.length?'<ul class="qq-list">'+S.hist.slice(0,8).map(function(h){ return '<li><b>'+esc(tx(h.q))+'</b><span>'+L('球说：','Ball said: ')+esc(tx(h.op[h.pk]))+'</span><i style="--c:'+FEEL[h.f].c+'">'+T(FEEL[h.f].n)+'</i><small>'+(h.go?L('已决定','Decided'):L('先放着','Parked'))+'</small></li>'; }).join('')+'</ul>':'<p class="qq-empty">'+L('还没问过水晶球。','Nothing asked yet.')+'</p>')+'</section></div></div>'
 +'<div class="qq-foot"><button class="qq-b o" data-act="csv">'+L('导出记录 CSV','Export history CSV')+'</button><button class="qq-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='qf') return; e.preventDefault(); var q=$('#q-q').value.trim(),o=[0,1,2,3].map(function(i){ return $('#q-o'+i).value.trim(); }),op=o.filter(Boolean); S.draft={q:q,o:o};
 if(q.length<2) S.err=LL('先写下你在纠结什么','Write down what you are stuck on');
 else if(op.length<2) S.err=LL('至少要两个选项','At least two options');
 else if(op.some(function(x,i){ return op.indexOf(x)!==i; })) S.err=LL('选项不能重复','Options must be different');
 else { S.err=null; S.draft=null; S.cur={q:q,op:op,pk:Math.floor(Math.random()*op.length)}; S.phase='fog'; save(); paint(); setTimeout(function(){ if(S.phase!=='fog') return; S.phase='show'; save(); paint(); },window.matchMedia('(prefers-reduced-motion:reduce)').matches?200:1600); return; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-feel],[data-go],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.feel){ S.cur.f=d.feel; S.phase='feel'; save(); paint(); return; }
 if(d.go){ S.cur.go=+d.go; S.hist.unshift(S.cur); S.cur=null; S.phase='ask'; save(); paint(); PX.toast(L('记进直觉档案了','Added to your gut file')); return; }
 if(d.act==='csv'){ var rows=[[L('问题','Question'),L('选项','Options'),L('球说','Ball said'),L('第一反应','First reaction'),L('结果','Outcome')]]; S.hist.forEach(function(h){ rows.push([tx(h.q),h.op.map(tx).join(' / '),tx(h.op[h.pk]),T(FEEL[h.f].n),h.go?L('已决定','Decided'):L('先放着','Parked')]); }); PX.csv('crystalpick-history.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('问过的事回到示例。','Past questions return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; if(S.phase==='fog') S.phase='show'; paint(); });
if(S.phase==='fog') S.phase='show'; paint();
})();
