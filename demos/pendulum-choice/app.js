/* SwingPick — a pendulum for when you can't choose. Name two options, add reasons to either side with a weight of 1–3 and
   mark the ones that are really someone else's opinion. The pendulum swings toward the heavier side; switch on "only my own
   reasons" to see where it hangs without other people's voices. You still make the call yourself, and every decision is
   kept with the side the pendulum leaned. A toy, not advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {err:null,qerr:null,draft:null,mine:false,
 q:{a:LL('报周末徒步团','Join the weekend hike'),b:LL('在家睡个懒觉','Sleep in at home'),r:[{s:'a',t:LL('好久没出门了','Haven\'t been out in ages'),w:2,o:false},{s:'a',t:LL('朋友说一定要去','A friend says I must go'),w:3,o:true},{s:'b',t:LL('这周太累','Exhausted this week'),w:3,o:false}]},
 log:[{a:LL('买黑色外套','Black coat'),b:LL('买灰色外套','Grey coat'),lean:'a',pick:'a',others:0}]}; }
var st=PX.store('swingpick',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function sum(side,mine){ return S.q?S.q.r.filter(function(r){ return r.s===side&&(!mine||!r.o); }).reduce(function(a,r){ return a+r.w; },0):0; }
function lean(mine){ var d=sum('a',mine)-sum('b',mine); return d>0?'a':d<0?'b':'='; }
function ang(){ var d=sum('a',S.mine)-sum('b',S.mine); return Math.max(-40,Math.min(40,d*7)); }
function pend(){ var q=S.q,a=ang(); return '<svg viewBox="0 0 400 230" class="jd-svg" role="img" aria-label="'+L('钟摆偏向：','Pendulum leans: ')+(lean(S.mine)==='='?L('正中','centre'):esc(tx(q[lean(S.mine)])))+'"><rect width="400" height="230" fill="#F3EADB"/><rect x="150" y="10" width="100" height="12" rx="4" fill="#2A2116"/>'
 +'<text x="70" y="214" font-size="15" text-anchor="middle" fill="#2A2116">A</text><text x="330" y="214" font-size="15" text-anchor="middle" fill="#2A2116">B</text><path d="M40 200 Q200 250 360 200" stroke="#D6C3A5" stroke-width="3" fill="none"/>'
 +'<g class="jd-pend" style="--a:'+a+'deg"><line x1="200" y1="20" x2="200" y2="170" stroke="#2A2116" stroke-width="4"/><circle cx="200" cy="184" r="22" fill="#B45309"/></g></svg>'; }
function paint(){ var dr=S.draft||{},q=S.q,oth=q?q.r.filter(function(r){ return r.o; }).reduce(function(a,r){ return a+r.w; },0):0,all=sum('a')+sum('b');
 $('#app').innerHTML=PX.ribbon(L('只是个小玩具，不替你做决定','Just a toy; it does not decide for you'))+'<div class="jd-wrap"><header class="jd-h"><h1>SwingPick</h1><p>'+L('纠结的时候，写下 A 和 B 两个选项，把理由挂到两边，每条 1–3 分量，再标出哪些其实是别人的意见。钟摆往重的一边偏；打开“只看我自己的理由”，看看去掉别人的声音后它停在哪。最后还是你自己拍板，每次决定都记下钟摆当时偏哪边。','When you cannot choose, name option A and option B, hang reasons on either side with a weight of 1–3, and mark which ones are really someone else\'s opinion. The pendulum swings toward the heavier side; turn on "only my own reasons" to see where it hangs without other voices. You still make the call, and each decision is kept with the side the pendulum leaned.')+'</p></header>'
 +'<div class="jd-kpi"><div><b>'+(q?sum('a')+' : '+sum('b'):'—')+'</b><span>'+L('A : B 分量','A : B weight')+'</span></div><div class="'+(all&&oth*2>=all?'bad':'')+'"><b>'+(all?Math.round(oth/all*100)+'%':'—')+'</b><span>'+L('别人的意见占','Others\' share')+'</span></div><div><b>'+S.log.length+'</b><span>'+L('已拍板','Decided')+'</span></div></div>'
 +'<div class="jd-main"><section class="jd-card">'+(q?pend()+'<label class="jd-chk"><input type="checkbox" id="mine"'+(S.mine?' checked':'')+'> '+L('只看我自己的理由','Only my own reasons')+'</label><div class="jd-cols">'+['a','b'].map(function(s){ return '<div><h3>'+s.toUpperCase()+' · '+esc(tx(q[s]))+'</h3><ul>'+q.r.map(function(r,i){ return r.s!==s?'':'<li class="'+(r.o?'oth':'')+'">'+esc(tx(r.t))+' · '+r.w+(r.o?L('（别人）',' (others)'):'')+'<button class="jd-lk" data-del="'+i+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ul></div>'; }).join('')+'</div>'
  +'<form id="pf" class="jd-form" novalidate><label>'+L('我选','I choose')+'<select id="p-s"><option value="">'+L('请选择','Choose')+'</option><option value="a">A · '+esc(tx(q.a))+'</option><option value="b">B · '+esc(tx(q.b))+'</option></select></label><button class="jd-b">'+L('拍板','Decide')+'</button></form>'+(S.qerr?'<p class="jd-err" role="alert">'+T(S.qerr)+'</p>':'')
  :'<p class="jd-note">'+L('先在右边写下两个选项。','Name two options on the right first.')+'</p>')+'</section>'
 +'<section class="jd-card">'+(q?'<h2>'+L('挂一条理由','Hang a reason')+'</h2><form id="rf" class="jd-form" novalidate><label>'+L('理由','Reason')+'<input id="r-t" maxlength="20" value="'+esc(dr.t||'')+'"></label><div class="jd-two"><label>'+L('挂在','Side')+'<select id="r-s"><option value="a">A</option><option value="b"'+(dr.s==='b'?' selected':'')+'>B</option></select></label><label>'+L('分量','Weight')+'<select id="r-w"><option>1</option><option'+(dr.w==='2'?' selected':'')+'>2</option><option'+(dr.w==='3'?' selected':'')+'>3</option></select></label></div><label class="jd-chk"><input type="checkbox" id="r-o"> '+L('这其实是别人的意见','This is really someone else\'s opinion')+'</label><button class="jd-b">'+L('挂上去','Hang it')+'</button></form>':'<h2>'+L('新的纠结','New dilemma')+'</h2><form id="nf" class="jd-form" novalidate><label>'+L('选项 A','Option A')+'<input id="n-a" maxlength="16" value="'+esc(dr.a||'')+'"></label><label>'+L('选项 B','Option B')+'<input id="n-b" maxlength="16" value="'+esc(dr.b||'')+'"></label><button class="jd-b">'+L('挂上钟摆','Hang the pendulum')+'</button></form>')+(S.err?'<p class="jd-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('拍过板的','Decided before')+'</h2>'+(S.log.length?'<ol class="jd-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x[x.pick]))+'</b><span>'+esc(tx(x.a))+' / '+esc(tx(x.b))+' · '+L('钟摆当时偏 ','Pendulum leaned ')+(x.lean==='='?L('正中','centre'):x.lean.toUpperCase())+(x.lean!=='='&&x.lean!==x.pick?L('，我选了另一边',', I chose the other side'):'')+' · '+L('别人的意见 ','others ')+x.others+'%</span></li>'; }).join('')+'</ol>':'<p class="jd-note">'+L('还没有拍过板。','Nothing decided yet.')+'</p>')+'</section></div>'
 +'<div class="jd-foot"><button class="jd-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="jd-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('change',function(e){ if(e.target.id==='mine'){ S.mine=e.target.checked; save(); paint(); } });
document.addEventListener('submit',function(e){ var id=e.target.id; if(['nf','rf','pf'].indexOf(id)<0) return; e.preventDefault();
 if(id==='nf'){ var a=$('#n-a').value.trim(),b=$('#n-b').value.trim(); S.draft={a:a,b:b};
  if(a.length<1||b.length<1) S.err=LL('两个选项都要写','Name both options'); else if(a===b) S.err=LL('两个选项不能一样','The options must differ'); else { S.q={a:a,b:b,r:[]}; S.err=null; S.draft=null; } }
 else if(id==='rf'){ var t=$('#r-t').value.trim(),s=$('#r-s').value,w=$('#r-w').value,o=$('#r-o').checked; S.draft={t:t,s:s,w:w};
  if(t.length<2) S.err=LL('写一句理由','Write a reason'); else if(S.q.r.length>=12) S.err=LL('最多挂 12 条，先删掉几条','At most 12 reasons; delete some first'); else { S.q.r.push({s:s,t:t,w:+w,o:o}); S.err=null; S.draft={s:s}; } }
 else { var p=$('#p-s').value,q=S.q,all=sum('a')+sum('b'),oth=q.r.filter(function(r){ return r.o; }).reduce(function(x,r){ return x+r.w; },0);
  if(!q.r.length) S.qerr=LL('先挂至少一条理由','Hang at least one reason first'); else if(!p) S.qerr=LL('选一边','Choose a side');
  else { S.log.push({a:q.a,b:q.b,lean:lean(S.mine),pick:p,others:all?Math.round(oth/all*100):0}); S.q=null; S.qerr=null; S.mine=false; PX.toast(L('拍板了','Decided')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.del!=null){ S.q.r.splice(+d.del,1); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('选项 A','Option A'),L('选项 B','Option B'),L('钟摆偏向','Pendulum leaned'),L('我选','Chosen'),L('别人的意见占比','Others\' share')]]; S.log.forEach(function(x){ rows.push([tx(x.a),tx(x.b),x.lean==='='?L('正中','Centre'):x.lean.toUpperCase(),x.pick.toUpperCase(),x.others+'%']); }); PX.csv('swingpick.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('钟摆和记录回到示例。','The pendulum and history return to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.qerr=null; paint(); }); paint();
})();
