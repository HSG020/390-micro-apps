/* InkGate — a tattoo studio's intake gate. Staff read the birth date off the ID; under 18 is refused outright,
   parental consent does not change it. Adults still need allergy and aftercare checks and a typed consent name.
   The studio must keep the "no tattoos for minors" sign posted. Fictional studio and customers. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TODAY=PX.today();
function seed(){ return {sign:true,err:null,draft:null,
 log:[{n:LL('林予安','Lin Yu\'an'),b:'1998-03-14',a:28,ok:1,area:LL('前臂','Forearm')},{n:LL('周小满','Zhou Xiaoman'),b:'2010-06-02',a:16,ok:0,area:LL('手腕','Wrist')},{n:'Mia Ross',b:'2001-11-30',a:24,ok:1,area:LL('脚踝','Ankle')}]}; }
var st=PX.store('inkgate',seed,1),S=st.s; function save(){ st.save(); }
function nm(x){ return typeof x.n==='string'?x.n:T(x.n); }
function age(b){ var t=TODAY.split('-').map(Number),d=b.split('-').map(Number),a=t[0]-d[0]; if(t[1]<d[1]||(t[1]===d[1]&&t[2]<d[2])) a--; return a; }
function valid(b){ if(!/^\d{4}-\d{2}-\d{2}$/.test(b)) return false; var d=new Date(b+'T00:00:00Z'); return !isNaN(d)&&d.toISOString().slice(0,10)===b&&b<=TODAY&&b>='1900-01-01'; }
var AREAS=[LL('前臂','Forearm'),LL('手腕','Wrist'),LL('脚踝','Ankle'),LL('肩背','Shoulder')];
function card(){ var dr=S.draft||{},b=dr.b&&valid(dr.b)?dr.b:null,a=b?age(b):null;
 return '<svg viewBox="0 0 360 200" class="jt-svg" role="img" aria-label="'+(a===null?L('等待录入出生日期','Waiting for a birth date'):L(a+' 岁',a+' years old'))+'"><rect x="10" y="10" width="340" height="180" rx="14" fill="#fff" stroke="#C9C0DD" stroke-width="2"/><rect x="28" y="36" width="80" height="100" rx="6" fill="#E4DDF3"/><circle cx="68" cy="72" r="18" fill="#B7A8DA"/><rect x="44" y="96" width="48" height="30" rx="14" fill="#B7A8DA"/>'
  +'<text x="128" y="56" font-size="15" fill="#6B6286">'+L('姓名','Name')+'</text><text x="128" y="78" font-size="17" font-weight="700" fill="#1D1530">'+esc((dr.n||'—').slice(0,14))+'</text><text x="128" y="106" font-size="15" fill="#6B6286">'+L('出生','Born')+'</text><text x="128" y="128" font-size="17" font-weight="700" fill="'+(a!==null&&a<18?'#DC2626':'#1D1530')+'">'+(b||'—')+'</text>'
  +'<rect x="28" y="152" width="304" height="20" rx="10" fill="#EEE9F7"/>'+(a!==null?'<rect x="28" y="152" width="'+Math.min(304,a/40*304).toFixed(0)+'" height="20" rx="10" fill="'+(a<18?'#DC2626':'#7C3AED')+'"/>':'')+'<line x1="'+(28+18/40*304).toFixed(0)+'" y1="146" x2="'+(28+18/40*304).toFixed(0)+'" y2="178" stroke="#1D1530" stroke-width="2"/><text x="'+(32+18/40*304).toFixed(0)+'" y="146" font-size="14" fill="#1D1530">18</text></svg>'; }
function paint(){ var dr=S.draft||{},ref=S.log.filter(function(x){ return !x.ok; }).length;
 $('#app').innerHTML=PX.ribbon(L('纹身店和顾客均为虚构示例','A fictional studio with fictional customers'))+'<div class="jt-wrap"><header class="jt-h"><h1>InkGate</h1><p>'+L('开工前先看身份证：出生日期算出不满 18 岁的直接拒绝，家长同意也不行；成年人还要问过敏、讲清护理、本人签名才能开工。门口“禁止为未成年人文身”的标志必须一直贴着。','Check the ID before any work: under 18 by birth date is refused outright, even with a parent\'s consent. Adults still need the allergy question, aftercare briefing and their own typed signature. The "no tattoos for minors" sign at the door must stay up.')+'</p></header>'
 +'<div class="jt-kpi"><div><b>'+S.log.filter(function(x){ return x.ok; }).length+'</b><span>'+L('已开工','Started')+'</span></div><div class="'+(ref?'bad':'')+'"><b>'+ref+'</b><span>'+L('未成年拒绝','Minors refused')+'</span></div><div><b>'+L(S.sign?'已张贴':'未张贴',S.sign?'Posted':'Missing')+'</b><span>'+L('门口标志','Door sign')+'</span></div></div>'
 +'<div class="jt-main"><section class="jt-card">'+card()+'<p class="jt-sign'+(S.sign?'':' bad')+'">'+(S.sign?L('门口已张贴：本店不为未成年人文身','Door sign posted: no tattoos for minors'):L('标志未张贴：补贴之前不能接待','Sign missing: no intake until it is back up'))+'</p><div class="jt-row"><button class="jt-b o" data-act="sign">'+L(S.sign?'标志被撕掉了':'重新张贴标志',S.sign?'Sign was torn down':'Repost the sign')+'</button></div>'
 +'<h2>'+L('接待登记','Intake')+'</h2><form id="tf" class="jt-form" novalidate><div class="jt-two"><label>'+L('证件姓名','Name on ID')+'<input id="t-n" maxlength="20" value="'+esc(dr.n||'')+'"></label><label>'+L('出生日期','Birth date')+'<input id="t-b" placeholder="2000-01-31" maxlength="10" value="'+esc(dr.b||'')+'"></label></div><label>'+L('部位','Area')+'<select id="t-a">'+AREAS.map(function(a,i){ return '<option value="'+i+'"'+(+dr.a===i?' selected':'')+'>'+T(a)+'</option>'; }).join('')+'</select></label>'
 +'<div class="jt-chk"><label><input type="checkbox" id="t-al"'+(dr.al?' checked':'')+'>'+L('已问过敏史（墨水、乳胶、药物）','Asked about allergies (ink, latex, medicine)')+'</label><label><input type="checkbox" id="t-ca"'+(dr.ca?' checked':'')+'>'+L('已讲清护理和洗除难度','Explained aftercare and how hard removal is')+'</label></div>'
 +'<label>'+L('本人签名（输入与证件相同的姓名）','Signature (type the same name as the ID)')+'<input id="t-s" maxlength="20" value="'+esc(dr.s||'')+'"></label><button class="jt-b">'+L('核验并开工','Verify and start')+'</button></form>'+(S.err?'<p class="jt-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="jt-card"><h2>'+L('接待记录','Intake log')+'</h2>'+(S.log.length?'<ol class="jt-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.ok?'':'bad')+'"><b>'+esc(nm(x))+' · '+(x.ok?L('已开工','Started'):L('拒绝：未满 18 岁','Refused: under 18'))+'</b><span>'+L(x.b+' 出生 · '+x.a+' 岁 · '+T(x.area),'born '+x.b+' · age '+x.a+' · '+T(x.area))+'</span></li>'; }).join('')+'</ol>':'<p class="jt-note">'+L('还没有接待记录。','No intakes yet.')+'</p>')+'</section></div>'
 +'<div class="jt-foot"><button class="jt-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="jt-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function grab(){ S.draft={n:$('#t-n').value.trim(),b:$('#t-b').value.trim(),a:+$('#t-a').value,al:$('#t-al').checked,ca:$('#t-ca').checked,s:$('#t-s').value.trim()}; }
document.addEventListener('input',function(e){ if(e.target.id==='t-b'||e.target.id==='t-n'){ grab(); var sv=$('.jt-svg'); if(sv) sv.outerHTML=card(); save(); } });
document.addEventListener('submit',function(e){ if(e.target.id!=='tf') return; e.preventDefault(); grab(); var d=S.draft;
 if(!S.sign) S.err=LL('先把禁止未成年人文身的标志贴回去','Repost the no-minors sign first');
 else if(!d.n) S.err=LL('请填证件上的姓名','Enter the name on the ID');
 else if(!valid(d.b)) S.err=LL('出生日期格式是 年-月-日，且不能晚于今天','Birth date must be YYYY-MM-DD and not after today');
 else if(age(d.b)<18){ S.log.push({n:d.n,b:d.b,a:age(d.b),ok:0,area:AREAS[d.a]}); S.err=null; S.draft=null; PX.toast(L('未满 18 岁，已拒绝','Under 18 — refused')); }
 else if(!d.al||!d.ca) S.err=LL('过敏史和护理说明都要做完','Finish the allergy and aftercare checks');
 else if(d.s!==d.n) S.err=LL('签名要和证件姓名一致','The signature must match the ID name');
 else { S.log.push({n:d.n,b:d.b,a:age(d.b),ok:1,area:AREAS[d.a]}); S.err=null; S.draft=null; PX.toast(L('核验通过，可以开工','Verified — you can start')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='sign'){ S.sign=!S.sign; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('姓名','Name'),L('出生日期','Birth date'),L('年龄','Age'),L('部位','Area'),L('结果','Result')]]; S.log.forEach(function(x){ rows.push([nm(x),x.b,x.a,T(x.area),x.ok?L('已开工','Started'):L('拒绝','Refused')]); }); PX.csv('inkgate-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录回到示例。','The log returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
