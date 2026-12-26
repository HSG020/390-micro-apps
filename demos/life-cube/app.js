/* DayCube — today as a Rubik's cube. Six faces are six parts of a day: sleep, movement, meals, people, doing nothing, and
   work or study. Tap squares to fill a face for what you actually gave it today (nine squares per face). Putting the day
   away keeps one row with every face's count, the emptiest face and the face you want to turn a little more tomorrow.
   No scores, no streaks; a toy. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var F=[LL('睡眠','Sleep'),LL('动一动','Movement'),LL('好好吃饭','Proper meals'),LL('家人朋友','People'),LL('放空','Doing nothing'),LL('工作学习','Work or study')];
var C=['#2563EB','#16A34A','#F59E0B','#DB2777','#0EA5E9','#7C3AED'];
function blank(){ return [[],[],[],[],[],[]]; }
function seed(){ return {err:null,draft:null,cube:[[0,1,2,3,4,5],[0,1],[0,1,2,3],[0],[],[0,1,2,3,4,5,6,7,8]],
 days:[{c:[7,2,5,1,0,9],low:4,tm:3,n:LL('加班到十点','Worked till ten')},{c:[8,4,6,5,3,6],low:4,tm:1,n:''}]}; }
var st=PX.store('daycube',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function cnt(){ return S.cube.map(function(f){ return f.length; }); }
function lowest(c){ var m=0; c.forEach(function(v,i){ if(v<c[m]) m=i; }); return m; }
function face(i){ return '<div class="qu-face"><b>'+T(F[i])+' '+S.cube[i].length+'/9</b><div class="qu-grid" style="--fc:'+C[i]+'">'+[0,1,2,3,4,5,6,7,8].map(function(k){ var on=S.cube[i].indexOf(k)>=0; return '<button class="qu-c'+(on?' on':'')+'" data-c="'+i+'-'+k+'" aria-pressed="'+on+'" aria-label="'+T(F[i])+' '+(k+1)+'"></button>'; }).join('')+'</div></div>'; }
function paint(){ var dr=S.draft||{},c=cnt(),tot=c.reduce(function(a,b){ return a+b; },0);
 $('#app').innerHTML=PX.ribbon(L('只是个小玩具，不打分','Just a toy, no scores'))+'<div class="qu-wrap"><header class="qu-h"><h1>DayCube</h1><p>'+L('把今天当成一个魔方：六个面是睡眠、动一动、好好吃饭、家人朋友、放空、工作学习。今天真的给了哪一面多少，就点亮那一面几个格子，每面 9 格。收起今天时记下每面几格、最空的一面，再挑一面明天想多转一点。不打分，不算连续天数。','Treat today as a Rubik\'s cube: six faces for sleep, movement, proper meals, people, doing nothing, and work or study. Light up as many of a face\'s nine squares as you really gave it today. Putting the day away keeps each face\'s count and the emptiest face, and you pick one face to turn a little more tomorrow. No scores, no streaks.')+'</p></header>'
 +'<div class="qu-kpi"><div><b>'+tot+' / 54</b><span>'+L('今天点亮','Lit today')+'</span></div><div><b>'+T(F[lowest(c)])+'</b><span>'+L('最空的一面','Emptiest face')+'</span></div><div><b>'+S.days.length+'</b><span>'+L('收起的日子','Days put away')+'</span></div></div>'
 +'<div class="qu-main"><section class="qu-card"><h2>'+L('今天的魔方（展开图）','Today\'s cube, unfolded')+'</h2><div class="qu-net"><div class="qu-gap"></div>'+face(0)+'<div class="qu-gap"></div><div class="qu-gap"></div>'+face(1)+face(2)+face(3)+face(4)+'<div class="qu-gap"></div>'+face(5)+'</div><p class="qu-note">'+L('点格子点亮或熄灭。','Tap a square to light it or turn it off.')+'</p></section>'
 +'<section class="qu-card"><h2>'+L('收起今天','Put today away')+'</h2><form id="df" class="qu-form" novalidate><label>'+L('明天想多转哪一面','Which face to turn more tomorrow')+'<select id="d-t"><option value="">'+L('请选择','Choose')+'</option>'+F.map(function(f,i){ return '<option value="'+i+'"'+(dr.t===String(i)?' selected':'')+'>'+T(f)+'</option>'; }).join('')+'</select></label><label>'+L('一句话（可不写）','One line (optional)')+'<input id="d-n" maxlength="24" value="'+esc(dr.n||'')+'"></label><button class="qu-b">'+L('收起今天','Put today away')+'</button></form>'+(S.err?'<p class="qu-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('之前的日子','Earlier days')+'</h2>'+(S.days.length?'<ol class="qu-log">'+S.days.slice().reverse().map(function(d,i){ var k=S.days.length-1-i; return '<li><b>'+d.c.map(function(v,j){ return T(F[j])+' '+v; }).join(' · ')+'</b><span>'+L('最空：','Emptiest: ')+T(F[d.low])+' · '+L('明天多转：','Turn more: ')+T(F[d.tm])+(tx(d.n)?' · '+esc(tx(d.n)):'')+'</span><button class="qu-lk" data-del="'+k+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="qu-note">'+L('还没有收起的日子。','No days put away yet.')+'</p>')+'</section></div>'
 +'<div class="qu-foot"><button class="qu-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="qu-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='df') return; e.preventDefault();
 var t=$('#d-t').value,n=$('#d-n').value.trim(),c=cnt(); S.draft={t:t,n:n};
 if(!c.some(function(v){ return v>0; })) S.err=LL('先点亮几个格子','Light up a few squares first');
 else if(t==='') S.err=LL('挑一面明天想多转一点','Pick one face to turn more tomorrow');
 else { S.days.push({c:c,low:lowest(c),tm:+t,n:n}); S.cube=blank(); S.err=null; S.draft=null; PX.toast(L('今天收起来了','Today is put away')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-c],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.c){ S.draft={t:$('#d-t').value,n:$('#d-n').value}; var p=d.c.split('-'),f=S.cube[+p[0]],k=+p[1],i=f.indexOf(k); if(i>=0) f.splice(i,1); else f.push(k); S.err=null; save(); paint(); return; }
 if(d.del!=null){ S.days.splice(+d.del,1); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[F.map(function(f){ return T(f); }).concat([L('最空','Emptiest'),L('明天多转','Turn more'),L('一句话','Note')])]; S.days.forEach(function(x){ rows.push(x.c.concat([T(F[x.low]),T(F[x.tm]),tx(x.n)])); }); PX.csv('daycube.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('魔方和记录回到示例。','The cube and history return to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
