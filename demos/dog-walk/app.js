/* LeashRoute — a dog-walking service's dispatch card. A walk can only start when the dog's rabies shot is within
   a year, the tag is on and the leash is clipped (≤ 2 m, the service's own rule). During the walk the walker logs
   close passes with people; ending needs the poop bag check. Fictional dogs, owners and walkers. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TODAY=PX.today();
function seed(){ return {sel:0,walk:null,err:null,
 dogs:[{n:LL('豆包','Doubao'),b:LL('柯基','Corgi'),v:'2026-03-18'},{n:LL('大黄','Dahuang'),b:LL('金毛','Golden retriever'),v:'2025-08-02'},{n:LL('芝麻','Zhima'),b:LL('柴犬','Shiba'),v:'2026-07-09'}],
 log:[{dog:0,min:30,pass:2,ok:1,d:'2026-10-21'},{dog:2,min:20,pass:0,ok:1,d:'2026-10-21'}]}; }
var st=PX.store('leashroute',seed,1),S=st.s; function save(){ st.save(); }
function days(a,b){ return Math.round((new Date(b+'T00:00:00Z')-new Date(a+'T00:00:00Z'))/864e5); }
function vacOk(dg){ return days(dg.v,TODAY)<=365; }
function map(){ var w=S.walk,p=w?Math.min(1,w.min/30):0,pts=[[30,150],[90,60],[170,120],[250,50],[300,140]],h='';
 for(var i=0;i<pts.length-1;i++) h+='<line x1="'+pts[i][0]+'" y1="'+pts[i][1]+'" x2="'+pts[i+1][0]+'" y2="'+pts[i+1][1]+'" stroke="#9CC3DB" stroke-width="8" stroke-linecap="round"/>';
 var seg=p*(pts.length-1),k=Math.min(pts.length-2,Math.floor(seg)),f=seg-k,x=pts[k][0]+(pts[k+1][0]-pts[k][0])*f,y=pts[k][1]+(pts[k+1][1]-pts[k][1])*f;
 return '<svg viewBox="0 0 330 190" class="jw-svg" role="img" aria-label="'+L(w?'已走 '+w.min+' 分钟':'还没出门',w?'Walked '+w.min+' minutes':'Not out yet')+'"><rect width="330" height="190" fill="#E6F0F6"/><rect x="110" y="140" width="70" height="36" rx="6" fill="#BBE3C5"/><text x="145" y="164" font-size="14" text-anchor="middle" fill="#10222E">'+L('草坪','Lawn')+'</text>'+h+'<circle cx="30" cy="150" r="10" fill="#10222E"/><circle cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="13" fill="#0369A1" stroke="#fff" stroke-width="3"/><text x="300" y="176" font-size="14" text-anchor="middle" fill="#10222E">'+(w?w.min:0)+' min</text></svg>'; }
function paint(){ var dg=S.dogs[S.sel],w=S.walk,ov=S.dogs.filter(function(x){ return !vacOk(x); }).length;
 $('#app').innerHTML=PX.ribbon(L('狗狗、主人和遛狗师均为虚构示例','Fictional dogs, owners and walkers'))+'<div class="jw-wrap"><header class="jw-h"><h1>LeashRoute</h1><p>'+L('出门前三件事：狂犬疫苗在一年内、犬牌戴好、牵引绳扣上（本服务要求绳长不超过 2 米）。路上遇到行人收短绳就记一笔，回来要确认捡了便便才能结单。','Three things before the door: rabies shot within a year, tag on, leash clipped (this service caps it at 2 m). Log every close pass with people on the way, and the walk only closes once the poop bag is confirmed.')+'</p></header>'
 +'<div class="jw-kpi"><div><b>'+S.log.length+'</b><span>'+L('完成遛狗','Walks done')+'</span></div><div><b>'+S.log.reduce(function(s,x){ return s+x.pass; },0)+'</b><span>'+L('遇人收绳','Close passes')+'</span></div><div class="'+(ov?'bad':'')+'"><b>'+ov+'</b><span>'+L('疫苗过期','Shots overdue')+'</span></div></div>'
 +'<div class="jw-main"><section class="jw-card">'+map()+'<div class="jw-dogs">'+S.dogs.map(function(x,i){ return '<button data-act="dog" data-i="'+i+'" class="'+(i===S.sel?'on':'')+'"'+(w?' disabled':'')+'>'+T(x.n)+' · '+T(x.b)+'</button>'; }).join('')+'</div>'
 +'<p class="jw-note">'+L('狂犬疫苗：'+dg.v+'（'+(vacOk(dg)?'有效':'已超过一年，先联系主人补打')+'）','Rabies shot: '+dg.v+' ('+(vacOk(dg)?'valid':'over a year old — ask the owner to update it')+')')+'</p>'
 +(w?'<div class="jw-row"><button class="jw-b o" data-act="min">'+L('走 5 分钟','Walk 5 min')+'</button><button class="jw-b o" data-act="pass">'+L('遇到行人，收短绳','Person nearby — shorten leash')+'</button></div><div class="jw-chk"><label><input type="checkbox" id="w-bag">'+L('便便已捡走装袋','Poop picked up and bagged')+'</label></div><button class="jw-b" data-act="end">'+L('回家结单','Home — close walk')+'</button>':'')+(S.err&&w?'<p class="jw-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="jw-card"><h2>'+L('出门检查','Before the door')+'</h2>'+(w?'<p class="jw-note">'+L(T(S.dogs[w.dog].n)+' 正在遛，'+w.min+' 分钟，收绳 '+w.pass+' 次',T(S.dogs[w.dog].n)+' is out: '+w.min+' min, '+w.pass+' close passes')+'</p>':'<form id="gf" class="jw-form" novalidate><div class="jw-chk"><label><input type="checkbox" id="g-t">'+L('犬牌戴好','Dog tag on')+'</label><label><input type="checkbox" id="g-l">'+L('牵引绳扣好','Leash clipped')+'</label></div><label>'+L('牵引绳长度（米）','Leash length (m)')+'<input id="g-len" inputmode="decimal" maxlength="4" placeholder="1.5"></label><button class="jw-b">'+L('出门','Head out')+'</button></form>'+(S.err?'<p class="jw-err" role="alert">'+T(S.err)+'</p>':''))
 +'<h2>'+L('遛狗记录','Walk log')+'</h2>'+(S.log.length?'<ol class="jw-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+T(S.dogs[x.dog].n)+' · '+x.d+'</b><span>'+L(x.min+' 分钟 · 遇人收绳 '+x.pass+' 次 · 已捡便便',x.min+' min · '+x.pass+' close passes · poop bagged')+'</span></li>'; }).join('')+'</ol>':'<p class="jw-note">'+L('还没有遛狗记录。','No walks yet.')+'</p>')+'</section></div>'
 +'<div class="jw-foot"><button class="jw-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="jw-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='gf') return; e.preventDefault(); var dg=S.dogs[S.sel],ls=$('#g-len').value.trim(),len=+ls;
 if(!vacOk(dg)) S.err=LL('狂犬疫苗超过一年，不能出门','Rabies shot is over a year old; cannot go out');
 else if(!$('#g-t').checked) S.err=LL('先给狗狗戴好犬牌','Put the dog tag on first');
 else if(!$('#g-l').checked) S.err=LL('先扣好牵引绳','Clip the leash first');
 else if(!ls||isNaN(len)||len<=0||len>2) S.err=LL('牵引绳要在 0–2 米之间','Leash must be between 0 and 2 m');
 else { S.walk={dog:S.sel,min:0,pass:0}; S.err=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.act==='dog'){ S.sel=+d.i; S.err=null; save(); paint(); return; }
 if(d.act==='min'){ S.walk.min=Math.min(120,S.walk.min+5); save(); paint(); return; }
 if(d.act==='pass'){ S.walk.pass++; save(); paint(); PX.toast(L('已收短绳','Leash shortened')); return; }
 if(d.act==='end'){ if(!S.walk.min) S.err=LL('还没走就结单？至少走 5 分钟','Walk at least 5 minutes first');
  else if(!$('#w-bag').checked) S.err=LL('先确认便便已捡走','Confirm the poop is bagged first');
  else { S.log.push({dog:S.walk.dog,min:S.walk.min,pass:S.walk.pass,ok:1,d:TODAY}); S.walk=null; S.err=null; PX.toast(L('已结单','Walk closed')); }
  save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('狗狗','Dog'),L('日期','Date'),L('分钟','Minutes'),L('遇人收绳','Close passes')]]; S.log.forEach(function(x){ rows.push([T(S.dogs[x.dog].n),x.d,x.min,x.pass]); }); PX.csv('leashroute-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('狗狗和记录回到示例。','Dogs and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
