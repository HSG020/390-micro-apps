/* BusCount — the bus monitor's head count. At the stop, tap each child aboard (or mark absent) and confirm seatbelts
   and the door before departure. At school tap each child off; the bus can only be locked when nobody is left on
   board and the monitor has walked to the back row. Fictional school and children. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var KIDS=[LL('小米','Mimi'),LL('豆豆','Doudou'),LL('乐乐','Lele'),LL('安安','Anan'),LL('果果','Guoguo'),LL('朵朵','Duoduo'),LL('天天','Tiantian'),LL('糖糖','Tangtang')];
function seed(){ return {ph:'board',k:[0,0,0,0,0,0,0,0],err:null,miss:null,log:[{d:'2026-10-21',on:7,ab:1}]}; }
var st=PX.store('buscount',seed,1),S=st.s; function save(){ st.save(); }
// k: 0 not yet, 1 aboard, 2 absent, 3 off at school
function cnt(v){ return S.k.filter(function(x){ return x===v; }).length; }
function bus(){ var h='<svg viewBox="0 0 320 150" class="xb-svg" role="img" aria-label="'+L('车上 '+cnt(1)+' 人',cnt(1)+' on board')+'"><rect width="320" height="150" fill="#F3EBD2"/><rect x="20" y="20" width="280" height="96" rx="16" fill="#FACC15" stroke="#241C08" stroke-width="3"/>';
 for(var i=0;i<8;i++){ var x=40+(i%4)*62,y=32+Math.floor(i/4)*40; h+='<rect x="'+x+'" y="'+y+'" width="46" height="30" rx="6" fill="'+(S.k[i]===1?'#241C08':'#FEF3C7')+'"/>'; }
 return h+'<circle cx="80" cy="122" r="14" fill="#241C08"/><circle cx="240" cy="122" r="14" fill="#241C08"/><text x="160" y="144" font-size="14" font-weight="700" text-anchor="middle" fill="#241C08">'+L('车上 '+cnt(1)+' 人',cnt(1)+' on board')+'</text></svg>'; }
function paint(){ var ph=S.ph;
 $('#app').innerHTML=PX.ribbon(L('学校和孩子均为虚构示例','A fictional school with fictional children'))+'<div class="xb-wrap"><header class="xb-h"><h1>BusCount</h1><p>'+L('上车时一个一个点名：上车的点一下，没来的标缺勤，系好安全带、关好车门才示意发车。到校后每下一个点一下，车上还有人就锁不了车，照管员必须走到最后一排看过才能离车。','Count heads one by one: tap each child who boards, mark absences, and only signal departure with seatbelts on and the door shut. At school tap each child off; the bus will not lock while anyone is still aboard, and the monitor must walk to the back row first.')+'</p></header>'
 +'<div class="xb-kpi"><div><b>'+cnt(1)+'</b><span>'+L('车上','On board')+'</span></div><div><b>'+cnt(2)+'</b><span>'+L('缺勤','Absent')+'</span></div><div><b>'+L(ph==='board'?'上车':ph==='ride'?'行驶中':'到校下车',ph==='board'?'Boarding':ph==='ride'?'On the road':'Unloading')+'</b><span>'+L('阶段','Stage')+'</span></div></div>'
 +'<div class="xb-main"><section class="xb-card">'+bus()+'<div class="xb-kids">'+KIDS.map(function(n,i){ var v=S.k[i]; return '<button data-act="kid" data-i="'+i+'" class="'+(v===1?'on':v===2?'ab':'')+(S.miss&&S.miss.indexOf(i)>=0?' left':'')+'"'+(ph==='ride'||v===3||(ph==='off'&&v!==1)?' disabled':'')+'>'+T(n)+'<br>'+(v===1?L('在车上','aboard'):v===2?L('缺勤','absent'):v===3?L('已下车','off'):L('未到','not yet'))+'</button>'; }).join('')+'</div>'
 +(ph==='board'?'<div class="xb-row"><button class="xb-b o" data-act="absent">'+L('其余标缺勤','Mark the rest absent')+'</button></div>':'')+'</section>'
 +'<section class="xb-card"><h2>'+L(ph==='board'?'发车前':ph==='ride'?'路上':'锁车前',ph==='board'?'Before departure':ph==='ride'?'On the way':'Before locking')+'</h2>'
 +(ph==='board'?'<div class="xb-chk"><label><input type="checkbox" id="c-b">'+L('每个孩子都系好安全带','Every child has a seatbelt on')+'</label><label><input type="checkbox" id="c-d">'+L('车门已关好','Door is shut')+'</label></div><button class="xb-b" data-act="go">'+L('示意发车','Signal departure')+'</button>':ph==='ride'?'<p class="xb-note">'+L('行驶中，孩子不离座。','Driving; children stay seated.')+'</p><button class="xb-b" data-act="arrive">'+L('到校，开门下车','At school — open the door')+'</button>':'<div class="xb-chk"><label><input type="checkbox" id="c-w">'+L('我已走到最后一排逐排查看','I walked to the back row and checked each seat')+'</label></div><button class="xb-b" data-act="lock">'+L('锁车离开','Lock and leave')+'</button>')
 +(S.err?'<p class="xb-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('出车记录','Trips')+'</h2>'+(S.log.length?'<ol class="xb-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+x.d+'</b><span>'+L('上车 '+x.on+' 人，全部下车 · 缺勤 '+x.ab,x.on+' boarded, all off · '+x.ab+' absent')+'</span></li>'; }).join('')+'</ol>':'<p class="xb-note">'+L('还没有出车记录。','No trips yet.')+'</p>')+'</section></div>'
 +'<div class="xb-foot"><button class="xb-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="xb-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.act==='kid'){ var i=+d.i; if(S.ph==='board') S.k[i]=S.k[i]===1?0:(S.k[i]===0?1:0); else if(S.ph==='off'&&S.k[i]===1) S.k[i]=3; S.err=null; if(S.miss) S.miss=S.miss.filter(function(x){ return S.k[x]===1; }); save(); paint(); return; }
 if(d.act==='absent'){ S.k=S.k.map(function(v){ return v===0?2:v; }); save(); paint(); return; }
 if(d.act==='go'){ if(cnt(0)) S.err=LL('还有 '+cnt(0)+' 个孩子没点名','Still '+cnt(0)+' children not counted'); else if(!cnt(1)) S.err=LL('车上没有孩子，不用发车','No children aboard'); else if(!$('#c-b').checked||!$('#c-d').checked) S.err=LL('安全带和车门都确认后才能发车','Confirm seatbelts and door first'); else { S.ph='ride'; S.err=null; S.on=cnt(1); } save(); paint(); return; }
 if(d.act==='arrive'){ S.ph='off'; save(); paint(); return; }
 if(d.act==='lock'){ var left=[]; S.k.forEach(function(v,i){ if(v===1) left.push(i); });
  if(left.length){ S.miss=left; S.err=LL('车上还有：'+left.map(function(i){ return KIDS[i].zh; }).join('、'),'Still aboard: '+left.map(function(i){ return KIDS[i].en; }).join(', ')); }
  else if(!$('#c-w').checked) S.err=LL('先走到最后一排逐排看一遍','Walk to the back row and check each seat first');
  else { S.log.push({d:PX.today(),on:S.on||cnt(3),ab:cnt(2)}); S.k=[0,0,0,0,0,0,0,0]; S.ph='board'; S.err=null; S.miss=null; PX.toast(L('全部下车，已锁车','All off — bus locked')); }
  save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('日期','Date'),L('上车','Boarded'),L('缺勤','Absent')]]; S.log.forEach(function(x){ rows.push([x.d,x.on,x.ab]); }); PX.csv('buscount-trips.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('点名和记录回到示例。','The count and trips return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
