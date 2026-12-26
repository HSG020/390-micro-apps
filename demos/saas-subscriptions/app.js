/* Balance — subscription cancellation drawn as a brass balance scale. Left pan: what the customer keeps (features, saved projects); right pan: their reason to leave + monthly price. Picking a reason offers ONE matching, honest alternative (pause, downgrade, discount, or nothing for "missing feature"). The beam tilts as options change. "Cancel now" is always visible and always one click + one confirm (no dark patterns); the outcome is logged. Admin ledger shows outcomes and retention rate; export CSV; restore demo. Billing is simulated. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var R=[{k:'price',z:'太贵了',e:'Too expensive',oz:'降级到基础版 ¥29/月',oe:'Downgrade to Basic ¥29/mo',w:3,o:'downgrade'},
 {k:'break',z:'暂时用不上',e:'Not using it right now',oz:'暂停订阅 1 个月，期间不扣费、数据保留',oe:'Pause 1 month: no charge, data kept',w:2,o:'pause'},
 {k:'feature',z:'缺少需要的功能',e:'Missing a feature I need',oz:'我们不做挽留。可以留下想要的功能，我们会记录。',oe:'No retention offer. Tell us the feature and we will log it.',w:5,o:null},
 {k:'switch',z:'换了别的工具',e:'Switched to another tool',oz:'可以先导出全部数据（CSV）再取消',oe:'Export all your data (CSV) before you go',w:4,o:null},
 {k:'other',z:'其他原因',e:'Something else',oz:'',oe:'',w:3,o:null}];
function seed(){ return {plan:'Pro',price:79,status:'active',reason:null,note:'',log:[
 {d:'2026-10-02',r:'price',out:'downgrade'},{d:'2026-10-05',r:'feature',out:'cancel'},{d:'2026-10-09',r:'break',out:'pause'},{d:'2026-10-12',r:'switch',out:'cancel'},{d:'2026-10-15',r:'price',out:'cancel'},{d:'2026-10-17',r:'break',out:'pause'}]}; }
var st=PX.store('balance',seed,1),S=st.s,timer; function save(){ st.save(); scheduleResume(); }
function rs(k){ return R.filter(function(x){return x.k===k;})[0]; }
var OUT={cancel:['已取消','Cancelled'],pause:['暂停','Paused'],downgrade:['降级','Downgraded'],stay:['保留','Stayed']};
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function paint(){ var r=rs(S.reason), keep=3, tilt=S.status!=='active'?0:(r?Math.max(-14,Math.min(14,(r.w-keep)*5)):-6), kept=S.log.filter(function(x){return x.out!=='cancel';}).length;
 $('#app').innerHTML=PX.ribbon(L('扣费与退款均为模拟','Billing and refunds are simulated'))
 +'<div class="bl-w"><header><h1>Balance</h1><p>'+L('诚实的退订流程：天平上放着你留下与离开的理由。','An honest cancel flow: reasons to stay and to leave, on a scale.')+'</p></header>'
 +'<div class="bl-g"><main class="bl-main"><div class="bl-plan"><b>'+S.plan+' · ¥'+S.price+L('/月','/mo')+'</b><span class="bl-st '+S.status+'">'+({active:L('使用中','Active'),paused:L('已暂停','Paused'),cancelled:L('已取消','Cancelled'),basic:L('基础版','Basic')})[S.status]+'</span></div>'
 +'<div class="bl-scale" aria-hidden="true"><div class="bl-post"></div><div class="bl-beam" style="transform:rotate('+tilt+'deg)"><div class="bl-pan l" style="transform:rotate('+(-tilt)+'deg)"><i></i><div><b>'+L('留下','Stay')+'</b><small>'+L('12 个项目 · 3 位成员 · 自动备份','12 projects · 3 members · backups')+'</small></div></div><div class="bl-pan r" style="transform:rotate('+(-tilt)+'deg)"><i></i><div><b>'+L('离开','Leave')+'</b><small>'+(r?L(r.z,r.e):L('选择一个原因','Pick a reason'))+'</small></div></div></div></div>'
 +(S.status==='active'||S.status==='basic'?'<fieldset class="bl-rs"><legend>'+L('为什么想取消？（可跳过）','Why cancel? (optional)')+'</legend>'+R.map(function(x){ return '<label><input type="radio" name="r" value="'+x.k+'"'+(S.reason===x.k?' checked':'')+'> '+L(x.z,x.e)+'</label>'; }).join('')+'</fieldset>'
  +(r&&(r.oz)?'<div class="bl-offer"><b>'+L('一个可选方案','One optional alternative')+'</b><p>'+L(r.oz,r.oe)+'</p>'+(r.o==='pause'?'<button class="bl-b g" data-act="pause">'+L('暂停 1 个月','Pause 1 month')+'</button>':r.o==='downgrade'?'<button class="bl-b g" data-act="downgrade">'+L('降级到基础版','Downgrade to Basic')+'</button>':r.k==='switch'?'<button class="bl-b g" data-act="export">'+L('导出我的数据','Export my data')+'</button>':'')+'</div>':'')
  +(r&&(r.k==='feature'||r.k==='other')?'<textarea id="note" maxlength="200" placeholder="'+L('（可选）想要什么功能 / 其他原因','(optional) Feature you need / other reason')+'">'+esc(S.note)+'</textarea>':'')
  +'<div class="bl-cta"><button class="bl-b" data-act="stay">'+L('算了，继续使用','Never mind, keep it')+'</button><button class="bl-b red" data-act="cancel">'+L('立即取消订阅','Cancel subscription now')+'</button></div><p class="bl-fine">'+L('取消后可用到本期结束（11 月 3 日），不会再扣费。','You keep access until the period ends (Nov 3). No further charges.')+'</p>'
 :'<div class="bl-offer"><b>'+(S.status==='paused'?L('订阅已暂停，'+PX.date(S.pauseUntil)+' 自动恢复','Paused; resumes automatically '+PX.date(S.pauseUntil)):L('订阅已取消，期末后停止','Cancelled; ends at period end'))+'</b><button class="bl-b g" data-act="resume">'+L('恢复订阅','Resume subscription')+'</button></div>')
 +'</main><aside class="bl-led"><h2>'+L('后台：退订台账','Admin: cancel ledger')+'</h2><div class="bl-kpi"><b>'+(S.log.length?Math.round(kept/S.log.length*100):0)+'%</b><span>'+L('挽留率（暂停/降级/保留）','Retention (pause/downgrade/stay)')+'</span></div>'
 +(S.log.length?'<ol>'+S.log.slice().reverse().map(function(x){ var q=rs(x.r); return '<li><span>'+x.d+'</span><b>'+(q?L(q.z,q.e):L('未填原因','No reason'))+'</b><em class="'+x.out+'">'+L(OUT[x.out][0],OUT[x.out][1])+'</em></li>'; }).join('')+'</ol>':'<p class="bl-fine">'+L('暂无记录','No records yet')+'</p>')
 +'<div class="bl-cta"><button class="bl-b o" data-act="csv">'+L('导出台账 CSV','Export ledger CSV')+'</button><button class="bl-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
function log(out){ S.log.push({d:today(),r:S.reason,out:out,note:S.note||''}); }
function rememberPlan(){ S.resumePlan={status:S.status,plan:S.plan,price:S.price}; }
function restorePlan(){ var p=S.resumePlan||{status:S.plan==='Basic'?'basic':'active',plan:S.plan,price:S.price}; S.status=p.status==='basic'?'basic':'active'; S.plan=p.plan; S.price=p.price; S.pauseUntil=null; }
function monthLater(){ var d=new Date(),day=d.getDate(); d.setDate(1);d.setMonth(d.getMonth()+1);var last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return d.getTime(); }
function scheduleResume(){ clearTimeout(timer); if(S.status!=='paused')return; if(!S.pauseUntil){ S.pauseUntil=monthLater(); st.save(); } if(Date.now()>=S.pauseUntil){ restorePlan();st.save();paint();return; } timer=setTimeout(scheduleResume,Math.min(2147483647,S.pauseUntil-Date.now())); }
document.addEventListener('change',function(ev){ if(ev.target.name==='r'){ S.reason=ev.target.value; save(); paint(); } });
document.addEventListener('input',function(ev){ if(ev.target.id==='note'){ S.note=ev.target.value; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var a=b.dataset.act;
 if(a==='cancel'){ PX.confirm(L('确认取消订阅？','Cancel your subscription?'),L('可用到本期结束，之后不再扣费。随时可以恢复。','Access until period end, then no charges. You can resume any time.'),L('确认取消','Yes, cancel'),function(){ rememberPlan(); log('cancel'); S.status='cancelled'; S.pauseUntil=null; S.reason=null; S.note=''; save(); paint(); PX.toast(L('已取消（模拟）','Cancelled (simulated)')); },true); return; }
 if(a==='pause'){ rememberPlan(); log('pause'); S.pauseUntil=monthLater(); S.status='paused'; S.reason=null; PX.toast(L('已暂停 1 个月','Paused for 1 month')); }
 else if(a==='downgrade'){ log('downgrade'); S.status='basic'; S.plan='Basic'; S.price=29; S.reason=null; PX.toast(L('已降级，下期起 ¥29/月','Downgraded: ¥29/mo from next period')); }
 else if(a==='stay'){ if(S.reason) log('stay'); S.reason=null; S.note=''; PX.toast(L('好的，继续使用','Okay, keeping it')); }
 else if(a==='resume'){ restorePlan(); PX.toast(L('已恢复','Resumed')); }
 else if(a==='export'){ PX.csv('my-data-projects.csv',[['project','members','updated'],['Website redesign',3,'2026-10-18'],['Q4 campaign',2,'2026-10-11']]); return; }
 else if(a==='csv'){ if(!S.log.length){PX.toast(L('暂无记录','No records'));return;} PX.csv('balance-ledger.csv',[[L('日期','Date'),L('原因','Reason'),L('结果','Outcome'),L('备注','Note')]].concat(S.log.map(function(x){ var q=rs(x.r); return [x.d,q?L(q.z,q.e):'',L(OUT[x.out][0],OUT[x.out][1]),x.note||'']; }))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('订阅状态与台账恢复为示例。','Plan and ledger return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_balance_v1')) S=st.s=seed(); }catch(_){} paint(); }); scheduleResume(); paint();
})();
