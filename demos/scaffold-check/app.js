/* ScaffoldTag — three scaffold sections, each carries a tag. A section turns green only when all five checks are ticked by
   an inspector; tags expire after 7 days and any strong wind or heavy rain turns every tag red until re-inspected. A worker
   may climb only a green section, wearing a harness, and the climb log records every refusal. Fictional site. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CK=[LL('底座垫板稳','Base plates firm'),LL('护栏齐全','Guardrails in place'),LL('脚手板铺满','Planks fully laid'),LL('挡脚板','Toe boards'),LL('连墙件拉结','Wall ties fixed')];
var NM=['A','B','C'];
function seed(){ return {day:12,err:null,ierr:null,draft:null,sel:0,
 s:[{ck:[1,1,1,1,1],at:10,by:LL('王工','Wang')},{ck:[1,1,0,1,1],at:null,by:null},{ck:[1,1,1,1,1],at:3,by:LL('王工','Wang')}],
 log:[{w:LL('老刘','Liu'),s:0,ok:true,why:null,d:12},{w:LL('小赵','Zhao'),s:1,ok:false,why:LL('B 区未验收','Section B not inspected'),d:12}]}; }
var st=PX.store('scaffoldtag',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function state(x){ if(x.at==null||x.ck.some(function(c){return !c;})) return 'none'; if(S.day-x.at>=7) return 'old'; return 'ok'; }
function lbl(x){ var k=state(x); return k==='ok'?L('绿牌 · 可使用','Green · in use'):k==='old'?L('红牌 · 验收已满 7 天','Red · inspection at least 7 days old'):L('红牌 · 未验收','Red · not inspected'); }
function svg(){ var h='<svg viewBox="0 0 400 260" class="kw-svg" role="img" aria-label="'+L('脚手架三个区','Three scaffold sections')+'"><rect width="400" height="260" fill="#E8EEF3"/><rect x="0" y="236" width="400" height="24" fill="#A8A29E"/><rect x="330" y="30" width="60" height="206" fill="#CBD5E1"/>';
 S.s.forEach(function(x,i){ var X=24+i*102,ok=state(x)==='ok';
  for(var k=0;k<4;k++){ var y=200-k*52; h+='<rect x="'+X+'" y="'+y+'" width="96" height="6" fill="'+(x.ck[2]?'#B45309':'#E7E5E4')+'"/>'+(x.ck[1]?'<line x1="'+X+'" y1="'+(y-22)+'" x2="'+(X+96)+'" y2="'+(y-22)+'" stroke="#EAB308" stroke-width="4"/>':''); }
  h+='<line x1="'+(X+4)+'" y1="40" x2="'+(X+4)+'" y2="236" stroke="#475569" stroke-width="5"/><line x1="'+(X+92)+'" y1="40" x2="'+(X+92)+'" y2="236" stroke="#475569" stroke-width="5"/><line x1="'+(X+4)+'" y1="236" x2="'+(X+92)+'" y2="40" stroke="#94A3B8" stroke-width="3"/>'
   +'<rect x="'+(X+28)+'" y="208" width="40" height="26" rx="4" fill="'+(ok?'#16A34A':'#DC2626')+'" stroke="#1F2328" stroke-width="2"'+(S.sel===i?' stroke-dasharray="4 3"':'')+'/>'; });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},x=S.s[S.sel],gr=S.s.filter(function(z){ return state(z)==='ok'; }).length,rf=S.log.filter(function(z){ return !z.ok; }).length;
 $('#app').innerHTML=PX.ribbon(L('工地和人员为虚构示例','The site and workers are fictional'))+'<div class="kw-wrap"><header class="kw-h"><h1>ScaffoldTag</h1><p>'+L('脚手架分 A、B、C 三个区，每区挂一块牌。验收员把五项全勾上才翻绿牌；绿牌 7 天有效，遇大风或大雨全部翻红，重新验收才能用。工人登高要选区、系安全带，红牌区一律不放行，每次申请都留记录。','The scaffold has three sections, A, B and C, each with a tag. It turns green only when an inspector ticks all five checks; a green tag lasts 7 days, and strong wind or heavy rain turns every tag red until re-inspected. Workers ask to climb a section wearing a harness; red sections are refused, and every request is logged.')+'</p></header>'
 +'<div class="kw-kpi"><div><b>'+L('第 '+S.day+' 天','Day '+S.day)+'</b><span>'+L('工期','Project day')+'</span></div><div><b>'+gr+' / 3</b><span>'+L('绿牌','Green tags')+'</span></div><div class="'+(rf?'bad':'')+'"><b>'+rf+'</b><span>'+L('被拦下','Refused')+'</span></div></div>'
 +'<div class="kw-main"><section class="kw-card">'+svg()+'<div class="kw-tabs">'+S.s.map(function(z,i){ return '<button class="kw-tab'+(S.sel===i?' on':'')+(state(z)==='ok'?'':' bad')+'" data-s="'+i+'">'+L(NM[i]+' 区',NM[i]+' section')+'</button>'; }).join('')+'</div>'
 +'<h2>'+L(NM[S.sel]+' 区 · ',NM[S.sel]+' · ')+lbl(x)+'</h2><p class="kw-note">'+(x.at!=null?L('上次验收：第 '+x.at+' 天 · '+esc(tx(x.by)),'Last inspected: day '+x.at+' · '+esc(tx(x.by))):L('还没验收过','Never inspected'))+'</p>'
 +'<form id="if" class="kw-form" novalidate><div class="kw-ck">'+CK.map(function(c,j){ return '<label><input type="checkbox" name="ck" value="'+j+'"'+(x.ck[j]?' checked':'')+'> '+T(c)+'</label>'; }).join('')+'</div><label>'+L('验收员','Inspector')+'<input id="i-b" maxlength="12"></label><button class="kw-b">'+L('验收挂牌','Inspect and tag')+'</button></form>'+(S.ierr?'<p class="kw-err" role="alert">'+T(S.ierr)+'</p>':'')
 +'<div class="kw-row"><button class="kw-b o" data-act="day">'+L('过一天','Next day')+'</button><button class="kw-b o" data-act="wind">'+L('来了大风/大雨','Strong wind or rain')+'</button></div></section>'
 +'<section class="kw-card"><h2>'+L('登高申请','Request to climb')+'</h2><form id="cf" class="kw-form" novalidate><div class="kw-two"><label>'+L('工人','Worker')+'<input id="c-w" maxlength="12" value="'+esc(dr.w||'')+'"></label><label>'+L('上哪个区','Section')+'<select id="c-s">'+NM.map(function(n,i){ return '<option value="'+i+'"'+(+dr.s===i?' selected':'')+'>'+L(n+' 区',n+' section')+'</option>'; }).join('')+'</select></label></div><label class="kw-chk"><input type="checkbox" id="c-h"'+(dr.h?' checked':'')+'> '+L('已系安全带并挂好','Harness on and clipped')+'</label><button class="kw-b">'+L('申请登高','Request')+'</button></form>'+(S.err?'<p class="kw-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('登高记录','Climb log')+'</h2>'+(S.log.length?'<ol class="kw-log">'+S.log.slice().reverse().map(function(z){ return '<li class="'+(z.ok?'':'bad')+'"><b>'+esc(tx(z.w))+' → '+L(NM[z.s]+' 区',NM[z.s]+' section')+'</b><span>'+L('第 '+z.d+' 天 · ','Day '+z.d+' · ')+(z.ok?L('放行','Cleared'):T(z.why))+'</span></li>'; }).join('')+'</ol>':'<p class="kw-note">'+L('还没有申请。','No requests yet.')+'</p>')+'</section></div>'
 +'<div class="kw-foot"><button class="kw-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="kw-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='if'&&id!=='cf') return; e.preventDefault();
 if(id==='if'){ var x=S.s[S.sel],ck=[0,0,0,0,0]; document.querySelectorAll('input[name=ck]:checked').forEach(function(c){ ck[+c.value]=1; }); var by=$('#i-b').value.trim(); x.ck=ck; x.at=null; x.by=null;
  if(by.length<1) S.ierr=LL('写一下验收员','Enter the inspector');
  else if(ck.indexOf(0)>=0){ x.at=null; x.by=null; S.ierr=LL('还有 '+ck.filter(function(v){ return !v; }).length+' 项没过，挂红牌','Some checks failed — red tag'); }
  else { x.at=S.day; x.by=by; S.ierr=null; PX.toast(L('已挂绿牌','Green tag hung')); }
 } else { var w=$('#c-w').value.trim(),si=+$('#c-s').value,h=$('#c-h').checked,why=null; S.draft={w:w,s:si,h:h};
  if(w.length<1){ S.err=LL('写一下工人姓名','Enter the worker'); save(); paint(); return; }
  var k=state(S.s[si]); if(k==='none') why=LL(NM[si]+' 区未验收',NM[si]+' section not inspected'); else if(k==='old') why=LL(NM[si]+' 区验收已满 7 天',NM[si]+' section inspection at least 7 days old'); else if(!h) why=LL('没系安全带','No harness');
  S.log.push({w:w,s:si,ok:!why,why:why,d:S.day}); S.err=why; if(!why){ S.draft=null; PX.toast(L('放行','Cleared')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-s]'); if(!b) return; var d=b.dataset;
 if(d.s!=null){ S.sel=+d.s; S.ierr=null; save(); paint(); return; }
 if(d.act==='day'){ S.day++; save(); paint(); return; }
 if(d.act==='wind'){ PX.confirm(L('来了大风或大雨？','Strong wind or heavy rain?'),L('三个区全部翻红牌，需重新验收。','All three sections turn red until re-inspected.'),L('全部翻红','Turn all red'),function(){ S.s.forEach(function(x){ x.at=null; x.by=null; }); save(); paint(); },true); return; }
 if(d.act==='csv'){ var rows=[[L('天','Day'),L('工人','Worker'),L('区','Section'),L('结果','Result'),L('原因','Reason')]]; S.log.forEach(function(z){ rows.push([z.d,tx(z.w),NM[z.s],z.ok?L('放行','Cleared'):L('拦下','Refused'),z.why?T(z.why):'']); }); PX.csv('scaffoldtag-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('牌子和记录回到示例。','Tags and logs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.ierr=null; paint(); }); paint();
})();
