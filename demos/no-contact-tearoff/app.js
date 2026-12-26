/* TearDay — a no-contact tracker after a breakup, drawn as a tear-off day calendar. The top page shows "Day N" in big type; tear it off at the end of a day you kept no contact and the torn page drops onto the pile. If you did reach out, log it honestly: the streak restarts with a kind note, but your longest streak and total days stay. Keep a short list of your own reasons (1–8, none empty) to reread when it's hard, and log urges with how strong they were and what you did instead. Dates are simulated; everything stays in this browser; export CSV. Not therapy or advice. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function seed(){ return {streak:6,best:9,total:15,day:16,err:null,
 why:[{zh:'我值得被好好回应',en:'I deserve to be answered properly'},{zh:'每次联系完都更难受',en:'Every time we talk I feel worse afterwards'},{zh:'把精力留给朋友和自己',en:'Keep my energy for friends and myself'}],
 urges:[{d:14,lv:4,did:{zh:'给好朋友打了电话',en:'Called a close friend'}},{d:15,lv:2,did:{zh:'出门走了一圈',en:'Went for a walk'}}],
 log:[{d:10,k:'slip'},{d:11,k:'kept'},{d:12,k:'kept'},{d:13,k:'kept'},{d:14,k:'kept'},{d:15,k:'kept'}]}; }
var st=PX.store('tearday',seed,1),S=st.s; function save(){ st.save(); }
var tearing=false,tearTimer=null;
function errText(){ return {why:L('理由不能为空','A reason can’t be empty'),whymax:L('最多写 8 条理由','Up to 8 reasons'),whymin:L('至少保留 1 条理由','Keep at least one reason'),did:L('写一句你做了什么来代替','Write what you did instead')}[S.err]||''; }
function msg(){ var s=S.streak; return s===0?L('重新开始也算数。今天对自己温柔一点。','Starting again counts. Be gentle with yourself today.'):s<3?L('一天一天来就好。','One day at a time.'):s<7?L('已经守住好几天了。','Several days in. That’s real.'):s<30?L('超过一周了，回头看看你走了多远。','Over a week — look how far you’ve come.'):L('一个月以上，你做到了很难的事。','A month and more. You did something hard.'); }
function paint(){ var pile=Math.min(S.total,14),pg='';
 for(var i=0;i<pile;i++) pg+='<i style="--r:'+((i*37%21)-10)+'deg;--x:'+((i*53%60)-30)+'px"></i>';
 $('#app').innerHTML=PX.ribbon(L('演示：数据虚构，仅存本浏览器；不是心理咨询','Demo: fictional data kept in this browser only; not therapy'))
 +'<div class="tc-w"><header><h1>TearDay</h1><span>'+L('分手后的断联打卡：守住一天，撕掉一页','No contact after a breakup: keep a day, tear a page')+'</span></header>'
 +'<div class="tc-g"><section class="tc-calw"><div class="tc-cal"><div class="tc-rings"><b></b><b></b></div><div class="tc-page'+(tearing?' tear':'')+'"><span class="tc-lb">'+L('断联第','NO CONTACT · DAY')+'</span><span class="tc-n">'+S.streak+'</span><span class="tc-lb2">'+L('天','')+'</span><p>'+msg()+'</p></div><div class="tc-under"></div></div><div class="tc-pile" aria-hidden="true">'+pg+'</div>'
 +'<div class="tc-acts"><button class="tc-b" data-act="tear"'+(tearing?' disabled':'')+'>'+L('今天没联系，撕掉这一页','No contact today — tear the page')+'</button><button class="tc-b o" data-act="slip"'+(tearing?' disabled':'')+'>'+L('我联系了（如实记下）','I reached out (log it honestly)')+'</button></div>'
 +'<div class="tc-stats"><div><b>'+S.best+'</b><span>'+L('最长连续','Longest streak')+'</span></div><div><b>'+S.total+'</b><span>'+L('累计守住','Days kept in total')+'</span></div><div><b>'+S.log.filter(function(x){return x.k==='slip';}).length+'</b><span>'+L('重新开始过','Restarts')+'</span></div></div></section>'
 +'<div class="tc-side"><section class="tc-why"><h2>'+L('我为什么要这样做','Why I’m doing this')+'</h2><ol>'+S.why.map(function(w,i){ return '<li><span>'+PX.esc(tx(w))+'</span><button class="tc-x" data-rmw="'+i+'" aria-label="'+L('删除','Remove')+'">×</button></li>'; }).join('')+'</ol><div class="tc-in"><input id="tcW" maxlength="40" placeholder="'+L('再写一条理由…','Add a reason…')+'"><button class="tc-b sm" data-act="why">'+L('添加','Add')+'</button></div></section>'
 +'<section class="tc-urge"><h2>'+L('想联系的冲动','Urges')+'</h2><div class="tc-lv" role="radiogroup" aria-label="'+L('强度','Strength')+'">'+[1,2,3,4,5].map(function(n){ return '<label><input type="radio" name="lv" value="'+n+'"'+(n===3?' checked':'')+'><span>'+n+'</span></label>'; }).join('')+'</div><div class="tc-in"><input id="tcD" maxlength="40" placeholder="'+L('我做了什么来代替…','What I did instead…')+'"><button class="tc-b sm" data-act="urge">'+L('记下','Log')+'</button></div>'
 +(S.urges.length?'<ul class="tc-ul">'+S.urges.slice().reverse().map(function(u){ return '<li><b class="lv'+u.lv+'">'+u.lv+'</b><span>'+L('第 '+u.d+' 天 · ','Day '+u.d+' · ')+PX.esc(tx(u.did))+'</span></li>'; }).join('')+'</ul>':'<p class="tc-empty">'+L('还没有记录。冲动来了会过去的。','Nothing logged yet. Urges come and go.')+'</p>')+'</section>'
 +(S.err?'<p class="tc-err" role="alert">'+errText()+'</p>':'')
 +'<div class="tc-btns"><button class="tc-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="tc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div></div>'; }
document.addEventListener('keydown',function(e){ if(e.key==='Enter'&&(e.target.id==='tcW'||e.target.id==='tcD')){ e.preventDefault(); $(e.target.id==='tcW'?'[data-act=why]':'[data-act=urge]').click(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-rmw],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.rmw!=null){ if(S.why.length<=1) S.err='whymin'; else { S.why.splice(+d.rmw,1); S.err=null; } }
 else if(d.act==='tear'){ if(tearing) return; tearing=true; paint(); tearTimer=setTimeout(function(){ tearing=false; S.streak++; S.total++; S.best=Math.max(S.best,S.streak); S.log.push({d:S.day,k:'kept'}); S.day++; S.err=null; save(); paint(); if(S.streak%7===0) PX.confetti(); },matchMedia('(prefers-reduced-motion: reduce)').matches?0:550); return; }
 else if(d.act==='slip'){ PX.confirm(L('如实记下这一次？','Log this honestly?'),L('连续天数会从 0 重新开始，最长纪录和累计天数都保留。这不是失败。','The streak restarts at 0; your longest streak and total stay. This isn’t failure.'),L('记下','Log it'),function(){ S.streak=0; S.log.push({d:S.day,k:'slip'}); S.day++; S.err=null; save(); paint(); }); return; }
 else if(d.act==='why'){ var w=$('#tcW').value.trim(); if(!w) S.err='why'; else if(S.why.length>=8) S.err='whymax'; else { S.why.push(w); S.err=null; } }
 else if(d.act==='urge'){ var t=$('#tcD').value.trim(),lv=+(document.querySelector('[name=lv]:checked')||{value:3}).value; if(!t) S.err='did'; else { S.urges.push({d:S.day,lv:lv,did:t}); S.err=null; PX.toast(L('记下了。你撑过了这一下。','Logged. You got through that one.')); } }
 else if(d.act==='csv'){ PX.csv('tearday-log.csv',[[L('天','Day'),L('记录','Entry'),L('强度','Strength'),L('做了什么','What I did')]].concat(S.log.map(function(x){ return [x.d,x.k==='kept'?L('守住','Kept'):L('联系了，重新开始','Reached out, restarted'),'','']; })).concat(S.urges.map(function(u){ return [u.d,L('冲动','Urge'),u.lv,tx(u.did)]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('天数、理由和记录回到示例。','Days, reasons and logs return to the sample.'),L('恢复','Restore'),function(){ clearTimeout(tearTimer);tearing=false;S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
