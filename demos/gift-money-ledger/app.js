/* RedLedger — a red-paper gift ledger (礼簿) for wedding / baby / housewarming money. Columns are written top-to-bottom like a
   real ledger: the right page records what came in, the left page what went out. Each person has a balance (given vs received),
   can be marked "mutual waive" (互免), and upcoming invitations get a suggested amount from closeness, what they gave you,
   and how much of the yearly budget is left — or a no-cash option. Lines for declining are copy-only. All names fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var OCC={wed:LL('婚礼','Wedding'),baby:LL('满月','Baby'),move:LL('乔迁','New home'),bday:LL('寿宴','Birthday'),study:LL('升学','School'),fun:LL('白事','Funeral')};
var TIER={kin:[LL('至亲','Close family'),1000],close:[LL('好友','Close friend'),800],col:[LL('同事','Colleague'),300],acq:[LL('泛泛之交','Acquaintance'),200]};
var DEC={give:LL('随礼','Give'),away:LL('人不到礼到','Send, not attend'),wish:LL('只送祝福','Wishes only'),waive:LL('互免','Mutual waive')};
function seed(){ return {view:'book',sel:'p2',err:null,budget:8000,year:2026,
 people:[{id:'p1',n:LL('表哥 建华','Cousin Jian'),t:'kin',w:0},{id:'p2',n:LL('大学室友 小乔','Uni roommate Qiao'),t:'close',w:0},{id:'p3',n:LL('同事 周宁','Colleague Ning'),t:'col',w:0},{id:'p4',n:LL('初中同学 阿凯','Old classmate Kai'),t:'acq',w:0},{id:'p5',n:LL('发小 婷婷','Childhood friend Ting'),t:'close',w:1}],
 en:[{id:'e1',p:'p1',d:'out',o:'wed',a:1000,dt:'2026-02-14'},{id:'e2',p:'p2',d:'in',o:'move',a:600,dt:'2025-10-03'},{id:'e3',p:'p3',d:'out',o:'baby',a:300,dt:'2026-05-20'},{id:'e4',p:'p1',d:'in',o:'move',a:800,dt:'2025-10-03'},{id:'e5',p:'p5',d:'out',o:'wed',a:0,dt:'2026-04-30'},{id:'e6',p:'p3',d:'in',o:'move',a:200,dt:'2025-10-03'},{id:'e7',p:'p4',d:'out',o:'wed',a:500,dt:'2026-01-18'}],
 inv:[{id:'i1',p:'p2',o:'wed',dt:'2026-11-08',dec:'',amt:0},{id:'i2',p:'p4',o:'baby',dt:'2026-11-22',dec:'',amt:0},{id:'i3',p:'p3',o:'wed',dt:'2026-12-12',dec:'',amt:0}]}; }
var st=PX.store('redledger',seed,1),S=st.s; function save(){ st.save(); }
var ERR={n:LL('名字 1–12 个字。','Name: 1–12 characters.'),a:LL('金额填 0–99999 的整数（互免记 0）。','Amount: a whole number 0–99999 (0 for waived).'),dt:LL('日期格式 YYYY-MM-DD。','Date must be YYYY-MM-DD.'),b:LL('年度预算填 0–999999 的整数。','Yearly budget: a whole number 0–999999.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="rl-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function P(id){ return S.people.filter(function(p){ return p.id===id; })[0]; }
function yuan(n){ return '¥'+PX.num(n); }
function bal(p){ var g=0,r=0; S.en.forEach(function(e){ if(e.p!==p.id) return; if(e.d==='out') g+=e.a; else r+=e.a; }); return {g:g,r:r}; }
function spent(){ return S.en.filter(function(e){ return e.d==='out'&&e.dt.slice(0,4)===String(S.year); }).reduce(function(s,e){ return s+e.a; },0)+S.inv.filter(function(i){ return i.dt.slice(0,4)===String(S.year)&&(i.dec==='give'||i.dec==='away'); }).reduce(function(s,i){ return s+i.amt; },0); }
function suggest(i){ var p=P(i.p),b=bal(p),why=[],amt=TIER[p.t][1];
 if(p.w) return {dec:'waive',amt:0,why:[L('你们约定过互免','You agreed to waive gifts')]};
 why.push(T(TIER[p.t][0])+' · '+L('参考 ','guide ')+yuan(amt));
 var lastIn=S.en.filter(function(e){ return e.p===p.id&&e.d==='in'; }).sort(function(a,b){ return a.dt<b.dt?1:-1; })[0];
 if(lastIn){ amt=Math.max(amt,lastIn.a); why.push(L('TA 上次给你 ','They gave you ')+yuan(lastIn.a)+L('，回礼对等',' — match it')); }
 var left=S.budget-spent(),open=S.inv.filter(function(x){ return !x.dec; }).length||1;
 if(p.t==='acq'&&!lastIn){ return {dec:'wish',amt:0,why:why.concat([L('不常联系、TA 没随过你：送祝福也体面','Rarely in touch and no gift from them: wishes are fine')])}; }
 if(left<=0)return {dec:'wish',amt:0,why:why.concat([L('年度预算已用完，先送祝福','Yearly budget is used up — send wishes first')])};
 if(amt>left/open*1.5){ why.push(L('预算只剩 ','Only ')+yuan(Math.max(left,0))+L('，还要应付 '+open+' 场',' left for '+open+' events')); amt=Math.max(0,Math.min(left,Math.floor(left/open/100)*100)); if(!amt)return {dec:'wish',amt:0,why:why}; }
 return {dec:p.t==='kin'||p.t==='close'?'give':'away',amt:amt,why:why}; }
var LINES={wish:LL('恭喜恭喜！那天实在走不开，真心祝你们幸福，回头单独请你们吃饭～','Congratulations! I can’t make it that day, but I’m so happy for you — dinner on me soon.'),waive:LL('我们之前说好互免份子钱啦，人一定到，祝福加倍！','We agreed to skip gift money, remember? I’ll be there with double the good wishes!'),away:LL('人去不了，红包先到，祝一切顺利！','Can’t be there in person, but the red envelope is on its way — all the best!')};
function col(e){ var p=P(e.p); return '<button class="rl-col'+(S.sel===e.p?' sel':'')+(p.w?' wv':'')+'" data-sel="'+e.p+'"><span class="rl-nm">'+esc(T(p.n))+'</span><span class="rl-oc">'+T(OCC[e.o])+'</span><span class="rl-am">'+(e.a?yuan(e.a):L('互免','waived'))+'</span><span class="rl-dt">'+e.dt.slice(2).replace(/-/g,'.')+'</span></button>'; }
function book(){ var outs=S.en.filter(function(e){ return e.d==='out'; }),ins=S.en.filter(function(e){ return e.d==='in'; });
 return '<div class="rl-book"><div class="rl-page l"><h3>'+L('送 出','Given')+'<small>'+yuan(outs.reduce(function(s,e){return s+e.a;},0))+'</small></h3><div class="rl-cols">'+(outs.length?outs.map(col).join(''):'<p class="rl-mut">'+L('还没有送出记录','Nothing given yet')+'</p>')+'</div></div><div class="rl-spine"></div><div class="rl-page r"><h3>'+L('收 入','Received')+'<small>'+yuan(ins.reduce(function(s,e){return s+e.a;},0))+'</small></h3><div class="rl-cols">'+(ins.length?ins.map(col).join(''):'<p class="rl-mut">'+L('还没有收到记录','Nothing received yet')+'</p>')+'</div></div></div>'; }
function person(){ var p=P(S.sel); if(!p) return '<section class="rl-card"><p class="rl-mut">'+L('点礼簿上的一列，看你们之间的往来。','Tap a column in the ledger to see what has passed between you.')+'</p></section>'; var b=bal(p),d=b.r-b.g;
 return '<section class="rl-card"><h2>'+esc(T(p.n))+'</h2><p class="rl-meta">'+T(TIER[p.t][0])+'</p><div class="rl-bal"><div><small>'+L('我送出','I gave')+'</small><b>'+yuan(b.g)+'</b></div><div><small>'+L('我收到','I received')+'</small><b>'+yuan(b.r)+'</b></div><div><small>'+L('差额','Balance')+'</small><b class="'+(d>0?'owe':'')+'">'+(d>0?L('欠礼 ','I owe ')+yuan(d):d<0?L('多送 ','Ahead ')+yuan(-d):L('两清','Even'))+'</b></div></div>'
 +'<label class="rl-sw"><input type="checkbox" data-wv="'+p.id+'"'+(p.w?' checked':'')+'> '+L('和 TA 约定互免份子钱','We agreed to waive gift money')+'</label></section>'; }
function addForm(){ return '<section class="rl-card"><h3>'+L('添一笔','Add an entry')+'</h3><form id="rlA" class="rl-row" novalidate><label>'+L('姓名','Name')+'<input id="aN" maxlength="20" list="rlP"></label><datalist id="rlP">'+S.people.map(function(p){ return '<option value="'+esc(T(p.n))+'">'; }).join('')+'</datalist><label>'+L('方向','Direction')+'<select id="aD"><option value="out">'+L('我送出','I gave')+'</option><option value="in">'+L('我收到','I received')+'</option></select></label><label>'+L('事由','Occasion')+'<select id="aO">'+Object.keys(OCC).map(function(k){ return '<option value="'+k+'">'+T(OCC[k])+'</option>'; }).join('')+'</select></label><label>'+L('关系','Closeness')+'<select id="aT">'+Object.keys(TIER).map(function(k){ return '<option value="'+k+'">'+T(TIER[k][0])+'</option>'; }).join('')+'</select></label><label>'+L('金额','Amount')+'<input id="aA" inputmode="numeric" value="500"></label><label>'+L('日期','Date')+'<input id="aT2" value="'+PX.today()+'" maxlength="10"></label><button class="rl-b">'+L('记入礼簿','Write it in')+'</button></form>'+errP(['n','a','dt'])+'</section>'; }
function invites(){ var left=S.budget-spent();
 return '<div class="rl-inv"><section class="rl-card wide"><div class="rl-bud"><div><small>'+S.year+L(' 年人情预算',' gift budget')+'</small><b>'+yuan(S.budget)+'</b></div><div><small>'+L('已花 / 已定','Spent / committed')+'</small><b>'+yuan(spent())+'</b></div><div><small>'+L('还剩','Left')+'</small><b class="'+(left<0?'owe':'')+'">'+yuan(left)+'</b></div><form id="rlB" class="rl-row" novalidate><label>'+L('改预算','Change budget')+'<input id="bB" inputmode="numeric" value="'+S.budget+'"></label><button class="rl-b o">'+L('保存','Save')+'</button></form></div>'+errP(['b'])+'<div class="rl-meter"><i style="width:'+Math.min(100,Math.round(spent()/Math.max(S.budget,1)*100))+'%"></i></div></section>'
 +(S.inv.length?S.inv.map(function(i){ var p=P(i.p),sg=suggest(i);
  return '<article class="rl-card env'+(i.dec?' done':'')+'"><div class="rl-env"><span>'+T(OCC[i.o])+'</span><b>'+esc(T(p.n))+'</b><small>'+i.dt+'</small></div><div class="rl-sg"><p class="rl-adv">'+L('建议：','Suggested: ')+'<b>'+T(DEC[sg.dec])+(sg.amt?' '+yuan(sg.amt):'')+'</b></p><ul>'+sg.why.map(function(w){ return '<li>'+esc(w)+'</li>'; }).join('')+'</ul>'
  +(i.dec?'<p class="rl-ok">'+L('已决定：','Decided: ')+T(DEC[i.dec])+(i.amt?' '+yuan(i.amt):'')+' <button class="rl-lk" data-undo="'+i.id+'">'+L('改主意','Change')+'</button></p>'+(LINES[i.dec]?'<div class="rl-line"><p>'+T(LINES[i.dec])+'</p><button class="rl-b o" data-copy="'+i.dec+'">'+L('复制这句话','Copy this line')+'</button></div>':''):'<div class="rl-acts">'+Object.keys(DEC).map(function(k){ return '<button class="rl-b'+(k===sg.dec?'':' o')+'" data-dec="'+k+'" data-i="'+i.id+'">'+T(DEC[k])+(k===sg.dec&&sg.amt?' '+yuan(sg.amt):'')+'</button>'; }).join('')+'</div>')+'</div></article>'; }).join(''):'<section class="rl-card"><p class="rl-mut">'+L('近期没有请柬。安心过日子。','No invitations coming up. Enjoy the quiet.')+'</p></section>')+'</div>'; }
function paint(){ var tabs=[['book',L('礼簿','Ledger')],['inv',L('请柬与预算','Invites & budget')]];
 $('#app').innerHTML=PX.ribbon(L('人名与金额虚构；话术只复制，不会发送','Names and amounts are fictional; lines are copy-only'))+'<div class="rl-wrap"><header class="rl-h"><div><h1>RedLedger</h1><p>'+L('人情往来，一笔一笔写清楚','Every gift in and out, written down plainly')+'</p></div><nav class="rl-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='inv'?invites():'<div class="rl-main">'+book()+'<div class="rl-side">'+person()+addForm()+'</div></div>')+'<div class="rl-foot"><button class="rl-b o" data-act="csv">'+L('导出礼簿 CSV','Export ledger CSV')+'</button><button class="rl-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ e.preventDefault(); var f=e.target, draft=Array.from(f.querySelectorAll('input,select')).map(function(el){return [el.id,el.value];}); S.err=null;
 if(f.id==='rlA'){ var n=$('#aN').value.trim(),a=$('#aA').value.trim(),dt=$('#aT2').value.trim();
  if(!n||Array.from(n).length>12) S.err='n'; else if(!/^\d{1,5}$/.test(a)) S.err='a'; else if(!/^\d{4}-\d{2}-\d{2}$/.test(dt)||isNaN(Date.parse(dt))||new Date(dt+'T00:00:00Z').toISOString().slice(0,10)!==dt) S.err='dt';
  else { var p=S.people.filter(function(x){ return T(x.n)===n; })[0]; if(!p){ p={id:PX.uid('p'),n:n,t:$('#aT').value,w:0}; S.people.push(p); } S.en.push({id:PX.uid('e'),p:p.id,d:$('#aD').value,o:$('#aO').value,a:+a,dt:dt}); S.sel=p.id; PX.toast(L('已记入礼簿','Written in the ledger')); } }
 else if(f.id==='rlB'){ var b=$('#bB').value.trim(); if(!/^\d{1,6}$/.test(b)) S.err='b'; else { S.budget=+b; PX.toast(L('预算已更新','Budget updated')); } }
 save(); paint(); if(S.err)draft.forEach(function(pair){var el=document.getElementById(pair[0]);if(el)el.value=pair[1];}); });
document.addEventListener('change',function(e){ var t=e.target; if(t.dataset&&t.dataset.wv){ var p=P(t.dataset.wv); p.w=t.checked?1:0; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sel],[data-dec],[data-undo],[data-copy]'); if(!t) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.sel) S.sel=d.sel;
 else if(d.dec){ var i=S.inv.filter(function(x){ return x.id===d.i; })[0],sg=suggest(i); i.dec=d.dec; i.amt=(d.dec==='give'||d.dec==='away')?(sg.amt||TIER[P(i.p).t][1]):0; PX.toast(L('已记下决定','Decision saved')); }
 else if(d.undo){ var j=S.inv.filter(function(x){ return x.id===d.undo; })[0]; j.dec=''; j.amt=0; }
 else if(d.copy){ PX.copy(T(LINES[d.copy]),function(){PX.toast(L('已复制，由你自己发送','Copied — send it yourself'));}); return; }
 else if(d.act==='csv'){ PX.csv('redledger.csv',[[L('日期','Date'),L('姓名','Name'),L('关系','Closeness'),L('方向','Direction'),L('事由','Occasion'),L('金额','Amount'),L('互免','Waived')]].concat(S.en.map(function(e){ var p=P(e.p); return [e.dt,T(p.n),T(TIER[p.t][0]),e.d==='out'?L('送出','Given'):L('收到','Received'),T(OCC[e.o]),e.a,p.w?L('是','Yes'):'']; })).concat(S.inv.filter(function(i){ return i.dec; }).map(function(i){ var p=P(i.p); return [i.dt,T(p.n),T(TIER[p.t][0]),L('计划','Planned'),T(OCC[i.o]),i.amt,T(DEC[i.dec])]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('礼簿、请柬和预算回到示例。','Ledger, invites and budget return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
