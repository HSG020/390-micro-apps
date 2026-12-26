/* ToothChart (redo of SmileBack) — dental recall built around a tooth chart. Each patient's 32-tooth FDI chart shows
   past work (filling / crown / watch / missing); "watch" teeth set a shorter recall. The recall queue lists who is due;
   picking one opens the chart and an SMS composer with {name}/{date} placeholders, an unsubscribe line ("reply TD")
   that can't be removed, and quiet hours (21:00–09:00) that block sending. Simulated replies 1 = confirm, 2 = reschedule,
   TD = opt out (patient then can't be messaged). Recall-rate stats and CSV. Clinic, patients and SMS are fictional; no real messages. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,D=864e5;
var MK={f:LL('补牙','Filling'),c:LL('牙冠','Crown'),w:LL('观察','Watch'),x:LL('缺失','Missing')};
var UP=[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],LO=[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
function seed(){ var n=Date.now(); return {view:'queue',sel:'a1',now:14,tpl:LL('{name}您好，已到建议的复查时间，为您预留 {date}，回复 1 确认，2 改期。','Hi {name}, it’s time for your recall. We’ve held {date} for you — reply 1 to confirm, 2 to reschedule.'),
 pts:[{id:'a1',n:'林女士',ne:'Ms Lin',last:n-190*D,t:{16:'f',26:'c',36:'w'},st:'due',opt:0},{id:'a2',n:'周先生',ne:'Mr Zhou',last:n-200*D,t:{46:'x',47:'f'},st:'sent',opt:0},{id:'a3',n:'陈同学',ne:'Chen',last:n-120*D,t:{11:'w',21:'w'},st:'due',opt:0},{id:'a4',n:'王阿姨',ne:'Mrs Wang',last:n-260*D,t:{17:'c',27:'c',37:'x'},st:'ok',opt:0},{id:'a5',n:'赵先生',ne:'Mr Zhao',last:n-400*D,t:{},st:'due',opt:1}],err:null,mark:'f'}; }
var st=PX.store('toothchart',seed,1),S=st.s; function save(){ st.save(); }
var ERR={q:LL('现在是免打扰时段（21:00–09:00），不能发送。','Quiet hours (21:00–09:00) — sending is blocked.'),o:LL('该患者已退订短信。','This patient has opted out of SMS.'),t:LL('模板要包含 {name}，长度 10–120 字。','Template must include {name} and be 10–120 characters.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="tc-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function P(){ return S.pts.filter(function(p){ return p.id===S.sel; })[0]||S.pts[0]; }
function nm(p){ return HD.lang==='en'?p.ne:p.n; }
function cyc(p){ return Object.keys(p.t).some(function(k){ return p.t[k]==='w'; })?90:180; }
function dueIn(p){ return Math.round((p.last+cyc(p)*D-Date.now())/D); }
var STL={due:LL('待联系','To contact'),sent:LL('已发送','Sent'),ok:LL('已确认','Confirmed'),re:LL('要改期','Reschedule'),td:LL('已退订','Opted out')};
function tooth(p,n){ var m=p.t[n]; return '<button class="tc-t'+(m?' '+m:'')+'" data-tooth="'+n+'" aria-label="'+n+(m?' '+esc(T(MK[m])):'')+'"><svg viewBox="0 0 20 26" aria-hidden="true"><path d="M3 4 Q10 -1 17 4 Q19 12 15 16 L13 25 L10 18 L7 25 L5 16 Q1 12 3 4Z"/></svg><small>'+n+'</small></button>'; }
function chart(p){ return '<div class="tc-chart"><div class="tc-jaw">'+UP.map(function(n){ return tooth(p,n); }).join('')+'</div><div class="tc-mid">'+L('上颌 / 下颌','Upper / lower')+'</div><div class="tc-jaw lo">'+LO.map(function(n){ return tooth(p,n); }).join('')+'</div></div><div class="tc-marks">'+Object.keys(MK).map(function(k){ return '<button class="tc-mk '+k+'" data-mark="'+k+'" aria-pressed="'+(S.mark===k)+'">'+T(MK[k])+'</button>'; }).join('')+'<button class="tc-mk" data-mark="" aria-pressed="'+(S.mark==='')+'">'+L('清除','Clear')+'</button></div><p class="tc-mut">'+L('选一种标记再点牙齿。有“观察”的牙，复查周期缩短为 90 天。','Pick a mark, then tap a tooth. Any “watch” tooth shortens recall to 90 days.')+'</p>'; }
function msg(p){ var d=new Date(Date.now()+3*D); return T(S.tpl).replace(/\{name\}/g,nm(p)).replace(/\{date\}/g,(d.getMonth()+1)+'/'+d.getDate()+' 10:00')+' '+L('回复TD退订','Reply TD to opt out'); }
function queue(){ var p=P(),quiet=S.now>=21||S.now<9;
 return '<div class="tc-main"><section class="tc-card tc-q"><h2>'+L('复查队列','Recall queue')+'</h2><ul>'+S.pts.slice().sort(function(a,b){ return dueIn(a)-dueIn(b); }).map(function(x){ var di=dueIn(x); return '<li><button class="tc-p'+(x.id===S.sel?' on':'')+'" data-sel="'+x.id+'"><b>'+esc(nm(x))+'</b><small>'+(di<0?L('逾期 ','overdue ')+(-di)+L(' 天',' d'):di+L(' 天后到期',' d to go'))+' · '+cyc(x)+L(' 天周期','-day cycle')+'</small><span class="tc-st '+(x.opt?'td':x.st)+'">'+T(STL[x.opt?'td':x.st])+'</span></button></li>'; }).join('')+'</ul></section>'
 +'<section class="tc-card">'+'<h2>'+esc(nm(p))+L(' 的牙位图','’s chart')+'</h2>'+chart(p)+'</section>'
 +'<section class="tc-card tc-sms"><h2>'+L('召回短信（模拟）','Recall SMS (simulated)')+'</h2><div class="tc-bub">'+esc(msg(p))+'</div><label class="tc-sl">'+L('现在时间（模拟） ','Clock (simulated) ')+'<b>'+(S.now<10?'0':'')+S.now+':00</b><input type="range" id="nowS" min="0" max="23" value="'+S.now+'"></label>'+(quiet?'<p class="tc-warn">🌙 '+L('免打扰时段','Quiet hours')+'</p>':'')+'<button class="tc-b" data-act="send"'+'>'+L('发送','Send')+'</button>'+errP(['q','o'])
 +(p.st==='sent'&&!p.opt?'<div class="tc-rep"><span>'+L('模拟患者回复：','Simulate reply:')+'</span><button class="tc-b o" data-rep="1">1</button><button class="tc-b o" data-rep="2">2</button><button class="tc-b o" data-rep="TD">TD</button></div>':'')+'</section></div>'; }
function stats(){ var n=S.pts.length,c=S.pts.filter(function(p){ return p.st==='ok'; }).length,s=S.pts.filter(function(p){ return p.st!=='due'; }).length;
 return '<div class="tc-main two"><section class="tc-card"><h2>'+L('召回率','Recall rate')+'</h2><div class="tc-kpis"><div><b>'+Math.round(c/n*100)+'%</b><small>'+L('已确认','confirmed')+'</small></div><div><b>'+s+'/'+n+'</b><small>'+L('已联系','contacted')+'</small></div><div><b>'+S.pts.filter(function(p){ return p.opt; }).length+'</b><small>'+L('退订','opted out')+'</small></div></div><p class="tc-mut">'+L('退订的患者不会再收到短信，只能电话或到店提醒。','Opted-out patients won’t get SMS again — call or remind in person.')+'</p></section>'
 +'<form id="tcT" class="tc-card" novalidate><h2>'+L('短信模板','SMS template')+'</h2><textarea id="tT" rows="4">'+esc(T(S.tpl))+'</textarea><p class="tc-mut">'+L('可用 {name} {date}；末尾会固定加上“回复TD退订”。','Use {name} {date}; “Reply TD to opt out” is always appended.')+'</p><button class="tc-b">'+L('保存模板','Save template')+'</button>'+errP(['t'])+'</form></div>'; }
function paint(){ var tabs=[['queue',L('队列与牙位','Queue & chart')],['stats',L('统计与模板','Stats & template')]];
 $('#app').innerHTML=PX.ribbon(L('诊所、患者与短信均为虚构；不会发送真实短信','Clinic, patients and SMS are fictional; no real messages are sent'))+'<div class="tc-wrap"><header class="tc-h"><div><h1>ToothChart</h1><p>'+L('看着牙位图，把该复查的人请回来','Bring patients back for recall — chart first')+'</p></div><nav class="tc-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='stats'?stats():queue())+'<div class="tc-foot"><button class="tc-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="tc-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='nowS'){ S.now=+e.target.value; S.err=null; save(); paint(); var r=$('#nowS'); if(r) r.focus(); } });
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id!=='tcT') return; var v=$('#tT').value.trim(),n=Array.from(v).length; S.err=null; if(v.indexOf('{name}')<0||n<10||n>120) S.err='t'; else { S.tpl=LL(v,v); PX.toast(L('模板已保存','Template saved')); } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sel],[data-tooth],[data-mark],[data-rep]'); if(!t||t.disabled) return; var d=t.dataset,p=P(); S.err=null;
 if(d.view) S.view=d.view; else if(d.sel) S.sel=d.sel;
 else if(d.mark!=null) S.mark=d.mark;
 else if(d.tooth){ if(S.mark) p.t[d.tooth]=S.mark; else delete p.t[d.tooth]; }
 else if(d.rep){ p.st=d.rep==='1'?'ok':d.rep==='2'?'re':'sent'; if(d.rep==='TD') p.opt=1; PX.toast(L('已记录回复','Reply recorded')); }
 else if(d.act==='send'){ if(p.opt) S.err='o'; else if(S.now>=21||S.now<9) S.err='q'; else { p.st='sent'; PX.toast(L('已发送（模拟）','Sent (simulated)')); } }
 else if(d.act==='csv'){ PX.csv('toothchart.csv',[[L('患者','Patient'),L('复查周期','Cycle'),L('距到期天数','Days to due'),L('状态','Status'),L('牙位标记','Chart marks')]].concat(S.pts.map(function(x){ return [nm(x),cyc(x),dueIn(x),T(STL[x.opt?'td':x.st]),Object.keys(x.t).map(function(k){ return k+':'+T(MK[x.t[k]]); }).join(' ')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('患者、牙位和模板回到示例。','Patients, charts and template return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
