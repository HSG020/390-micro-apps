/* BubbleSheet — a timed online exam on a pencil answer sheet. Pick a paper and start; the timer counts down (a demo button skips a minute). Answer on the question page or fill the bubbles straight on the answer sheet; flag questions to come back to. Submitting with blanks asks for confirmation; when time runs out the sheet is collected automatically. Marking shows the score, ticks and crosses on the sheet, and a review of every wrong answer with the explanation. Past attempts are kept and export as CSV. Fictional questions. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var Q=function(zh,en,oz,oe,a,ez,ee){ return {q:{zh:zh,en:en},o:oz.map(function(z,i){return {zh:z,en:oe[i]};}),a:a,e:{zh:ez,en:ee}}; };
var PAPERS={
 food:{n:{zh:'食品安全上岗测验',en:'Food safety induction quiz'},min:6,qs:[
  Q('冷藏柜温度应保持在多少以下？','Fridges should be kept below what temperature?',['8°C','5°C','12°C','0°C'],['8°C','5°C','12°C','0°C'],1,'冷藏一般要求 0–5°C。','Chilled storage is generally 0–5°C.'),
  Q('生熟食砧板应该？','Raw and cooked chopping boards should be…',['共用但洗净','分开使用','只用木质','无所谓'],['Shared but washed','Kept separate','Wooden only','It doesn’t matter'],1,'分开使用防止交叉污染。','Separate boards prevent cross-contamination.'),
  Q('洗手至少要搓多久？','Scrub hands for at least…',['5 秒','10 秒','20 秒','1 分钟'],['5 s','10 s','20 s','1 min'],2,'至少 20 秒。','At least 20 seconds.'),
  Q('解冻肉类最安全的方法是？','The safest way to thaw meat is…',['室温放一夜','冷藏室解冻','热水浸泡','阳光下'],['Overnight at room temp','In the fridge','Hot water','In the sun'],1,'冷藏解冻温度可控。','Thawing in the fridge keeps it cold.'),
  Q('剩菜再加热中心温度应达到？','Reheated leftovers should reach a core of…',['50°C','60°C','75°C','40°C'],['50°C','60°C','75°C','40°C'],2,'中心 75°C 以上。','75°C or above at the core.'),
  Q('发现过期原料应？','Expired ingredients should be…',['尽快用掉','标记后丢弃','降价出售','混入新货'],['Used up fast','Labelled and discarded','Sold cheap','Mixed with new stock'],1,'过期原料不得使用。','Expired stock must not be used.')]},
 tea:{n:{zh:'茶饮门店新人测验',en:'Tea shop new-starter quiz'},min:4,qs:[
  Q('全糖、七分糖、半糖中，半糖约是全糖的？','Half sugar is roughly what share of full sugar?',['30%','50%','70%','90%'],['30%','50%','70%','90%'],1,'半糖即 50%。','Half means 50%.'),
  Q('珍珠煮好后建议多久内用完？','Cooked tapioca pearls should be used within…',['1 小时','4 小时','12 小时','24 小时'],['1 h','4 h','12 h','24 h'],1,'一般 4 小时内口感最好。','Within about 4 hours for best texture.'),
  Q('顾客说过敏时首先要？','When a customer mentions an allergy, first…',['推荐别的饮品','确认过敏原','让店长处理','忽略'],['Suggest another drink','Confirm the allergen','Hand to the manager','Ignore it'],1,'先确认具体过敏原。','First confirm the exact allergen.'),
  Q('奶盖开封后存放在？','Opened cream topping is stored…',['常温','冷藏','冷冻','操作台'],['At room temp','Chilled','Frozen','On the counter'],1,'开封后冷藏。','Chilled once opened.')]}};
function seed(){ return {stage:'pick',pid:'food',ans:[],flag:[],cur:0,left:0,hist:[],res:null,err:null}; }
var st=PX.store('bubblesheet',seed,1),S=st.s; function save(){ st.save(); }
var timer=null;
function P(){ return PAPERS[S.pid]; }
function fmt(s){ return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2); }
function tick(){clearTimeout(timer);if(S.stage!=='exam')return;S.end=S.end||Date.now()+S.left*1000;S.left=Math.max(0,Math.ceil((S.end-Date.now())/1000));if(!S.left){finish(true);return;}var t=$('.bs-clock b');if(t)t.textContent=fmt(S.left);if(S.left%5===0)save();if(S.left===60)paint();timer=setTimeout(tick,1000);}

function finish(auto){if(S.stage!=='exam')return;clearTimeout(timer); var p=P(),ok=p.qs.filter(function(q,i){return S.ans[i]===q.a;}).length; S.res={ok:ok,n:p.qs.length,auto:auto}; S.stage='done'; S.hist.unshift({pid:S.pid,ok:ok,n:p.qs.length,auto:auto,blank:p.qs.filter(function(q,i){return S.ans[i]==null;}).length}); save(); paint(); if(auto) PX.toast(L('时间到，已自动收卷','Time’s up — sheet collected')); else if(ok===p.qs.length) PX.confetti(); }
function sheet(done){ var p=P(); return '<div class="bs-sheet"><div class="bs-sh">'+L('答题卡','ANSWER SHEET')+'</div>'+p.qs.map(function(q,i){ var a=S.ans[i],cls=done?(a===q.a?'r':'w'):''; return '<div class="bs-row '+cls+(i===S.cur&&!done?' cur':'')+'"><button class="bs-qn" data-go="'+i+'"'+(done?' disabled':'')+'>'+(i+1)+(S.flag[i]&&!done?'⚑':'')+'</button>'+[0,1,2,3].map(function(k){ var c='bs-bub'+(a===k?' on':'')+(done&&k===q.a?' key':''); return '<button class="'+c+'" data-bub="'+i+':'+k+'"'+(done?' disabled':'')+' aria-label="'+(i+1)+' '+'ABCD'[k]+'">'+'ABCD'[k]+'</button>'; }).join('')+(done?'<span class="bs-mk">'+(a===q.a?'✓':'✗')+'</span>':'')+'</div>'; }).join('')+'</div>'; }
function paint(){ var p=P(),body;
 if(S.stage==='pick'){ body='<section class="bs-pick"><h2>'+L('选一份试卷','Choose a paper')+'</h2>'+Object.keys(PAPERS).map(function(k){ var x=PAPERS[k]; return '<label class="bs-pp'+(S.pid===k?' on':'')+'"><input type="radio" name="pp" value="'+k+'"'+(S.pid===k?' checked':'')+'><b>'+tx(x.n)+'</b><span>'+L(x.qs.length+' 题 · '+x.min+' 分钟',x.qs.length+' questions · '+x.min+' min')+'</span></label>'; }).join('')+'<button class="bs-b big" data-act="start">'+L('开考','Start the exam')+'</button><p class="bs-note">'+L('开考后计时开始，时间到自动收卷。','The timer starts at once; the sheet is collected when time runs out.')+'</p></section>'; }
 else if(S.stage==='exam'){ var q=p.qs[S.cur],blank=p.qs.filter(function(x,i){return S.ans[i]==null;}).length;
  body='<div class="bs-g"><section class="bs-q"><div class="bs-top"><span>'+L('第 '+(S.cur+1)+' / '+p.qs.length+' 题','Question '+(S.cur+1)+' of '+p.qs.length)+'</span><span class="bs-clock'+(S.left<=60?' low':'')+'">⏱ <b>'+fmt(S.left)+'</b></span></div><h2>'+tx(q.q)+'</h2><div class="bs-opts">'+q.o.map(function(o,k){ return '<button class="bs-opt'+(S.ans[S.cur]===k?' on':'')+'" data-bub="'+S.cur+':'+k+'"><i>'+'ABCD'[k]+'</i>'+tx(o)+'</button>'; }).join('')+'</div>'
   +'<div class="bs-nav"><button class="bs-b o" data-act="prev"'+(S.cur?'':' disabled')+'>← '+L('上一题','Previous')+'</button><button class="bs-b o" data-act="flag">'+(S.flag[S.cur]?L('取消标记','Unflag'):L('⚑ 标记稍后看','⚑ Flag for later'))+'</button><button class="bs-b o" data-act="next"'+(S.cur<p.qs.length-1?'':' disabled')+'>'+L('下一题','Next')+' →</button></div>'
   +'<div class="bs-nav"><button class="bs-b" data-act="submit">'+L('交卷','Hand in')+(blank?L('（还有 '+blank+' 题未答）',' ('+blank+' blank)'):'')+'</button><button class="bs-b o" data-act="skip">'+L('演示：快进 1 分钟','Demo: skip 1 minute')+'</button></div></section>'+sheet(false)+'</div>'; }
 else { var r=S.res,wr=p.qs.map(function(q,i){return {q:q,i:i};}).filter(function(x){return S.ans[x.i]!==x.q.a;});
  body='<div class="bs-g"><section class="bs-q"><div class="bs-score"><b>'+Math.round(r.ok/r.n*100)+'</b><span>'+L('答对 '+r.ok+' / '+r.n+(r.auto?'（时间到自动收卷）':''),r.ok+' of '+r.n+' correct'+(r.auto?' (collected at time-up)':''))+'</span></div><h3>'+L('错题回顾','Review of wrong answers')+'</h3>'+(wr.length?'<ol class="bs-rev">'+wr.map(function(x){ var a=S.ans[x.i]; return '<li><b>'+(x.i+1)+'. '+tx(x.q.q)+'</b><span>'+L('你的答案：','Your answer: ')+(a==null?L('未作答','blank'):'ABCD'[a]+' '+tx(x.q.o[a]))+'</span><span class="ok">'+L('正确答案：','Correct: ')+'ABCD'[x.q.a]+' '+tx(x.q.o[x.q.a])+'</span><em>'+tx(x.q.e)+'</em></li>'; }).join('')+'</ol>':'<p class="bs-note">'+L('全部答对，没有错题。','All correct — nothing to review.')+'</p>')+'<button class="bs-b" data-act="again">'+L('再考一次','Take another paper')+'</button></section>'+sheet(true)+'</div>'; }
 var hist=S.hist.length?'<ul class="bs-hist">'+S.hist.map(function(h){ return '<li><span>'+tx(PAPERS[h.pid].n)+'</span><b>'+h.ok+'/'+h.n+'</b>'+(h.auto?'<small>'+L('超时收卷','timed out')+'</small>':'')+'</li>'; }).join('')+'</ul>':'<p class="bs-note">'+L('还没有考试记录。','No attempts yet.')+'</p>';
 $('#app').innerHTML=PX.ribbon(L('演示：题目虚构，仅供练习','Demo: fictional questions, practice only'))
 +'<div class="bs-w"><header><h1>BubbleSheet</h1><span>'+L('限时在线考试，直接在答题卡上涂','A timed online exam you can fill straight on the answer sheet')+'</span></header>'+body
 +'<section class="bs-hw"><h3>'+L('考试记录','Attempts')+'</h3>'+hist+'<div class="bs-btns"><button class="bs-b o" data-act="csv">'+L('导出成绩 CSV','Export results CSV')+'</button><button class="bs-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div>'; }
document.addEventListener('change',function(e){ if(e.target.name==='pp'){ S.pid=e.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-bub],[data-go],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,p=P();
 if(d.bub){if(S.stage!=='exam')return;var x=d.bub.split(':'); S.ans[+x[0]]=+x[1]; S.cur=+x[0]; }
 else if(d.go!=null) S.cur=+d.go;
 else if(d.act==='start'){ S.stage='exam'; S.ans=p.qs.map(function(){return null;}); S.flag=[]; S.cur=0; S.left=p.min*60;S.end=Date.now()+S.left*1000;save(); paint(); tick(); return; }
 else if(d.act==='prev') S.cur=Math.max(0,S.cur-1);
 else if(d.act==='next') S.cur=Math.min(p.qs.length-1,S.cur+1);
 else if(d.act==='flag') S.flag[S.cur]=!S.flag[S.cur];
 else if(d.act==='skip'){ if(S.stage!=='exam')return;S.end-=60000;tick(); }
 else if(d.act==='submit'){ var bl=p.qs.filter(function(q,i){return S.ans[i]==null;}).length; if(bl){ PX.confirm(L('还有空题','Blank answers'),L('还有 '+bl+' 题没答，确定交卷吗？','You have '+bl+' blank answer(s). Hand in anyway?'),L('交卷','Hand in'),function(){ finish(false); }); return; } finish(false); return; }
 else if(d.act==='again'){ S.stage='pick'; S.res=null; }
 else if(d.act==='csv'){ PX.csv('bubblesheet-results.csv',[[L('试卷','Paper'),L('答对','Correct'),L('总题数','Questions'),L('未答','Blank'),L('超时收卷','Timed out')]].concat(S.hist.map(function(h){ return [tx(PAPERS[h.pid].n),h.ok,h.n,h.blank,h.auto?L('是','Yes'):L('否','No')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('考试进度和记录都会清空。','Exam progress and attempts will be cleared.'),L('恢复','Restore'),function(){ clearTimeout(timer); S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); });
paint(); tick();
})();
