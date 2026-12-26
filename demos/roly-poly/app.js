/* BounceBack — a roly-poly toy. Log a setback and how hard it hit (1–5); the toy tips over by that much. Pick a way to steady
   yourself and write one line of what you will do, and it rocks back upright. The shelf keeps every bounce. For fun only. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var W=[LL('分析原因，记一条教训','Work out why and note one lesson'),LL('交给时间，先专注眼前','Give it time and focus on now'),LL('接受现实，调整心态','Accept it and reset'),LL('想想佩服的人怎么过来的','Think of someone you admire'),LL('先休息一下','Rest first'),LL('找人帮一把','Ask someone for help')];
function seed(){ return {err:null,rerr:null,draft:null,cur:null,
 log:[{s:LL('面试没过','Didn\'t pass the interview'),h:4,w:0,n:LL('把卡住的题重新答一遍','Re-answer the question I got stuck on')},{s:LL('方案被否','Proposal rejected'),h:3,w:5,n:LL('约组长聊 15 分钟','Book 15 minutes with my lead')}]}; }
var st=PX.store('bounceback',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
var lastA=null; function ang(){ return S.cur?S.cur.h*14:0; }
function toy(){ var a=lastA==null?ang():lastA; return '<svg viewBox="0 0 400 230" class="kj-svg" role="img" aria-label="'+(S.cur?L('不倒翁倒向一边','The toy is tipped over'):L('不倒翁站着','The toy is upright'))+'"><rect width="400" height="230" fill="#FCE7F3"/><rect y="205" width="400" height="25" fill="#E9D5DF"/><g class="kj-toy" style="transform:rotate('+a+'deg);transform-origin:200px 200px" data-to="'+ang()+'"><ellipse cx="200" cy="150" rx="60" ry="56" fill="#DB2777"/><circle cx="200" cy="78" r="38" fill="#FBCFE8"/><circle cx="186" cy="74" r="5" fill="#2E1A24"/><circle cx="214" cy="74" r="5" fill="#2E1A24"/><path d="'+(S.cur?'M188 96 Q200 88 212 96':'M188 90 Q200 100 212 90')+'" stroke="#2E1A24" stroke-width="4" fill="none"/><ellipse cx="200" cy="150" rx="30" ry="22" fill="#F9A8D4"/></g></svg>'; }
function paint(){ var dr=S.draft||{},c=S.cur;
 $('#app').innerHTML=PX.ribbon(L('只是个小玩具，不是心理测评','Just a toy, not a mental-health assessment'))+'<div class="kj-wrap"><header class="kj-h"><h1>BounceBack</h1><p>'+L('记下一次挫折，给它打 1–5 的分量，不倒翁就倒下相应的角度。选一种让自己稳下来的办法，写一句接下来要做的事，它就晃回来站好。站起来的每一次都摆在架子上。','Log a setback and weigh it from 1 to 5, and the roly-poly tips over that far. Choose a way to steady yourself and write one thing you will do next, and it rocks back upright. Every bounce is kept on the shelf.')+'</p></header>'
 +'<div class="kj-kpi"><div><b>'+S.log.length+'</b><span>'+L('站起来','Bounced back')+'</span></div><div><b>'+(c?c.h:0)+'</b><span>'+L('现在倒着','Tipped now')+'</span></div><div><b>'+(S.log.length?Math.round(S.log.reduce(function(a,x){ return a+x.h; },0)/S.log.length*10)/10:'—')+'</b><span>'+L('平均分量','Average weight')+'</span></div></div>'
 +'<div class="kj-main"><section class="kj-card">'+toy()+(c?'<h2>'+esc(c.s)+'</h2><form id="rf" class="kj-form" novalidate><label>'+L('怎么稳下来','How will you steady yourself')+'<select id="r-w">'+W.map(function(w,i){ return '<option value="'+i+'">'+T(w)+'</option>'; }).join('')+'</select></label><label>'+L('接下来做的一件事','One thing you will do next')+'<input id="r-n" maxlength="30"></label><button class="kj-b">'+L('晃回来','Rock back up')+'</button></form>'+(S.rerr?'<p class="kj-err" role="alert">'+T(S.rerr)+'</p>':''):'<p class="kj-note">'+L('不倒翁站得好好的。','The roly-poly is standing.')+'</p>')+'</section>'
 +'<section class="kj-card"><h2>'+L('记一次挫折','Log a setback')+'</h2><form id="sf" class="kj-form" novalidate><label>'+L('发生了什么','What happened')+'<input id="s-s" maxlength="24" value="'+esc(dr.s||'')+'"></label><fieldset class="kj-lv"><legend>'+L('分量','How hard')+'</legend>'+[1,2,3,4,5].map(function(n){ return '<label><input type="radio" name="h" value="'+n+'"'+(+dr.h===n?' checked':'')+'> '+n+'</label>'; }).join('')+'</fieldset><button class="kj-b">'+L('推一下','Tip it over')+'</button></form>'+(S.err?'<p class="kj-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('架子上','On the shelf')+'</h2>'+(S.log.length?'<ol class="kj-log">'+S.log.slice().reverse().map(function(x,i){ var k=S.log.length-1-i; return '<li><b>'+esc(tx(x.s))+' · '+x.h+'</b><span>'+T(W[x.w])+' → '+esc(tx(x.n))+'</span><button class="kj-lk" data-del="'+k+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="kj-note">'+L('架子还空着。','The shelf is empty.')+'</p>')+'</section></div>'
 +'<div class="kj-foot"><button class="kj-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="kj-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>';
 var g=document.querySelector('.kj-toy'),to=ang(); if(g&&lastA!=null&&lastA!==to){ g.getBoundingClientRect(); requestAnimationFrame(function(){ requestAnimationFrame(function(){ g.style.transform='rotate('+to+'deg)'; }); }); } lastA=to; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='sf'&&id!=='rf') return; e.preventDefault();
 if(id==='sf'){ var s=$('#s-s').value.trim(),r=document.querySelector('input[name=h]:checked'); S.draft={s:s,h:r?r.value:''};
  if(s.length<2) S.err=LL('写一句发生了什么','Write what happened');
  else if(!r) S.err=LL('选一下分量','Pick how hard it hit');
  else if(S.cur) S.err=LL('先让它站起来，再记下一件','Get it back up before logging another');
  else { S.cur={s:s,h:+r.value}; S.err=null; S.draft=null; }
 } else { var n=$('#r-n').value.trim(),w=+$('#r-w').value;
  if(n.length<2) S.rerr=LL('写一件接下来要做的小事','Write one small thing you will do next');
  else { S.log.push({s:S.cur.s,h:S.cur.h,w:w,n:n}); S.cur=null; S.rerr=null; PX.toast(L('站起来了','Back up')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.del!=null){ S.log.splice(+d.del,1); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('挫折','Setback'),L('分量','Weight'),L('稳下来的办法','Way to steady'),L('下一步','Next step')]]; S.log.forEach(function(x){ rows.push([tx(x.s),x.h,T(W[x.w]),tx(x.n)]); }); PX.csv('bounceback.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('架子回到示例。','The shelf returns to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.rerr=null; paint(); }); paint();
})();
