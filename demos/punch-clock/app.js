/* PunchCard — a shop time clock with a card rack. Staff slide their card in to stamp in/out; the rack shows who is
   in. Last week's cards with a missing stamp are flagged, and the employee files a make-up request (time + reason)
   that the manager approves or rejects. One free make-up per person per month; beyond that it is marked for review.
   Fictional staff and times; no payroll, fingerprint or face-ID device is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {now:8*60+52,err:null,draft:null,sel:'s1',
 staff:[{id:'s1',n:LL('店长 · 秦姐','Manager · Qin'),c:'#E4572E'},{id:'s2',n:LL('收银 · 小周','Cashier · Zhou'),c:'#29335C'},{id:'s3',n:LL('理货 · 阿龙','Stock · Long'),c:'#F3A712'},{id:'s4',n:LL('导购 · 美美','Sales · Mei'),c:'#669BBC'},{id:'s5',n:LL('兼职 · 小罗','Part-time · Luo'),c:'#7A9E7E'}],
 today:{s1:{i:'08:41'},s2:{i:'08:57'}},
 rec:[{sid:'s3',d:'10-20',i:'08:55',o:null},{sid:'s4',d:'10-19',i:null,o:'18:06'},{sid:'s3',d:'10-17',i:'09:02',o:'18:00'},{sid:'s2',d:'10-18',i:'08:50',o:'18:01'}],
 req:[{id:'r1',sid:'s3',d:'10-17',k:'o',tm:'18:00',why:LL('盘点完忘记打卡','Forgot after stocktake'),st:'ok'}]}; }
// The old punchcard key was also used by the trainer app. Import only a full
// clock archive, including its staff references and optional make-up editor state.
function isLegacyClock(o){
 function obj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
 function own(v,k){return Object.prototype.hasOwnProperty.call(v,k);}
 function text(v){return typeof v==='string'||(obj(v)&&typeof v.zh==='string'&&typeof v.en==='string');}
 function id(v){return typeof v==='string'&&v.length>0;}
 function time(v){return typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);}
 function date(v){if(typeof v!=='string'||!/^\d{2}-\d{2}$/.test(v))return false;var parts=v.split('-').map(Number),d=new Date(2000,parts[0]-1,parts[1]);return d.getMonth()===parts[0]-1&&d.getDate()===parts[1];}
 if(!obj(o)||!['now','err','draft','sel','staff','today','rec','req'].every(function(k){return own(o,k);}))return false;
 if(!Number.isInteger(o.now)||o.now<0||o.now>1439||!(o.err===null||text(o.err))||typeof o.sel!=='string'||!Array.isArray(o.staff)||!obj(o.today)||!Array.isArray(o.rec)||!Array.isArray(o.req))return false;
 if(!(o.draft===null||(obj(o.draft)&&typeof o.draft.t==='string'&&typeof o.draft.w==='string')))return false;
 if(!o.staff.every(function(s){return obj(s)&&id(s.id)&&text(s.n)&&typeof s.c==='string';}))return false;
 var ids=o.staff.map(function(s){return s.id;});
 if(new Set(ids).size!==ids.length||(ids.length&&ids.indexOf(o.sel)<0))return false;
 function staff(v){return ids.indexOf(v)>=0;}
 if(!Object.keys(o.today).every(function(sid){var t=o.today[sid];return staff(sid)&&obj(t)&&(t.i==null||time(t.i))&&(t.o==null||time(t.o));}))return false;
 if(!o.rec.every(function(r){return obj(r)&&staff(r.sid)&&date(r.d)&&own(r,'i')&&own(r,'o')&&(r.i===null||time(r.i))&&(r.o===null||time(r.o));}))return false;
 if(!o.req.every(function(r){return obj(r)&&id(r.id)&&staff(r.sid)&&date(r.d)&&(r.k==='i'||r.k==='o')&&time(r.tm)&&text(r.why)&&['pend','ok','no'].indexOf(r.st)>=0&&(r.rv===undefined||typeof r.rv==='boolean');}))return false;
 if(new Set(o.req.map(function(r){return r.id;})).size!==o.req.length)return false;
 if(o.fix!=null&&!(obj(o.fix)&&staff(o.fix.sid)&&date(o.fix.d)&&(o.fix.k==='i'||o.fix.k==='o')&&o.rec.some(function(r){return r.sid===o.fix.sid&&r.d===o.fix.d;})))return false;
 return true;
}
// New archive wins, then valid legacy main, then the newest matching PX backup.
// Read legacy data only: neither its original bytes nor its backups are changed.
try{if(localStorage.getItem('px_punch-clock_v1')===null){
 var legacyKey='px_punchcard_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyClock(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_punch-clock_v1',raw);
}}catch(ignore){}
var st=PX.store('punch-clock',seed,1),S=st.s; function save(){ st.save(); }
S.req.forEach(function(r){ if(r.st==='ok'){ var rc=S.rec.filter(function(x){ return x.sid===r.sid&&x.d===r.d; })[0]; if(rc&&!rc[r.k]) rc[r.k]=r.tm; } }); save();
function tx(v){ return typeof v==='string'?v:T(v); }
function hm(m){ return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function who(id){ return S.staff.filter(function(s){ return s.id===id; })[0]; }
function used(sid){ var month=(S.fix?S.fix.d:'10-01').slice(0,2); return S.req.filter(function(r){ return r.sid===sid&&r.st!=='no'&&r.d.slice(0,2)===month; }).length; }
function open(){ return S.rec.filter(function(r){ return (!r.i||!r.o)&&!S.req.some(function(q){ return q.sid===r.sid&&q.d===r.d&&q.st!=='no'; }); }); }
function card(s){ var t=S.today[s.id]||{},state=t.o?'out':t.i?'in':'none';
 return '<button class="kz-card '+state+'" data-punch="'+s.id+'" style="--c:'+s.c+'" aria-label="'+esc(tx(s.n))+' '+(state==='in'?L('下班打卡','clock out'):state==='out'?L('已下班','clocked out'):L('上班打卡','clock in'))+'"><span class="kz-nm">'+esc(tx(s.n))+'</span><span class="kz-st"><i>'+L('上','IN')+'</i>'+(t.i||'--:--')+'</span><span class="kz-st"><i>'+L('下','OUT')+'</i>'+(t.o||'--:--')+'</span></button>'; }
function paint(){ var op=open(),pend=S.req.filter(function(r){ return r.st==='pend'; }),inN=S.staff.filter(function(s){ var t=S.today[s.id]; return t&&t.i&&!t.o; }).length,dr=S.draft||{};
 $('#app').innerHTML=PX.ribbon(L('员工与打卡时间为虚构示例；没有连接工资系统、指纹或人脸设备','Staff and punch times are fictional; no payroll, fingerprint or face-ID device is connected'))+'<div class="kz-wrap"><header class="kz-h"><h1>PunchCard</h1><p>'+L('忙起来就忘了打卡，月底才发现缺卡扣钱。打卡钟当场盖章，缺卡当周就提醒补，店长一键审批','In a rush you forget to clock out and only find out at payday. The clock stamps on the spot, flags gaps the same week, and the manager approves make-ups in one tap')+'</p></header>'
 +'<div class="kz-kpi"><div><b>'+inN+' / '+S.staff.length+'</b><span>'+L('当前在岗','On shift now')+'</span></div><div><b>'+op.length+'</b><span>'+L('待补的缺卡','Gaps to fix')+'</span></div><div><b>'+pend.length+'</b><span>'+L('待审批','Awaiting approval')+'</span></div><div><b>'+S.req.filter(function(r){ return r.st==='ok'; }).length+'</b><span>'+L('本月已补卡','Approved this month')+'</span></div></div>'
 +'<div class="kz-main"><section class="kz-clock"><div class="kz-face" aria-label="'+hm(S.now)+'"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="#FFF8E7" stroke="#2D2A26" stroke-width="5"/>'+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){ var a=i*30*Math.PI/180; return '<line x1="'+(60+44*Math.sin(a))+'" y1="'+(60-44*Math.cos(a))+'" x2="'+(60+50*Math.sin(a))+'" y2="'+(60-50*Math.cos(a))+'" stroke="#2D2A26" stroke-width="3"/>'; }).join('')+'<line x1="60" y1="60" x2="'+(60+28*Math.sin((S.now%720)/720*2*Math.PI))+'" y2="'+(60-28*Math.cos((S.now%720)/720*2*Math.PI))+'" stroke="#2D2A26" stroke-width="5" stroke-linecap="round"/><line x1="60" y1="60" x2="'+(60+40*Math.sin(S.now%60/60*2*Math.PI))+'" y2="'+(60-40*Math.cos(S.now%60/60*2*Math.PI))+'" stroke="#E4572E" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#2D2A26"/></svg><b>'+hm(S.now)+'</b></div><div class="kz-slot">'+L('把卡插进来 ↓','Slide your card in ↓')+'</div><div class="kz-row"><button class="kz-b o" data-act="t30">'+L('时间 +30 分钟','Time +30 min')+'</button><button class="kz-b o" data-act="t4h">'+L('+4 小时','+4 hours')+'</button></div></section>'
 +'<section class="kz-card-wrap"><h2>'+L('卡架 · 今天','Card rack · today')+'</h2><div class="kz-rack">'+S.staff.map(card).join('')+'</div><p class="kz-note">'+L('点卡片：没上班就盖“上”，在岗就盖“下”。','Tap a card: stamps IN if not yet in, OUT if on shift.')+'</p></section></div>'
 +'<div class="kz-main2"><section class="kz-pane"><h2>'+L('缺卡提醒','Missing stamps')+'</h2>'+(op.length?'<ul class="kz-list">'+op.map(function(r){ var s=who(r.sid),k=r.i?'o':'i'; return '<li><b>'+esc(tx(s.n))+'</b><span>'+r.d+' · '+(k==='o'?L('缺下班卡','No OUT stamp'):L('缺上班卡','No IN stamp'))+'</span><button class="kz-b s" data-fix="'+r.sid+'|'+r.d+'|'+k+'">'+L('补卡','Make up')+'</button></li>'; }).join('')+'</ul>':'<p class="kz-empty">'+L('这周没有缺卡。','No gaps this week.')+'</p>')
 +(S.fix?'<form id="ff" class="kz-form" novalidate><p class="kz-fx">'+esc(tx(who(S.fix.sid).n))+' · '+S.fix.d+' · '+(S.fix.k==='o'?L('下班','OUT'):L('上班','IN'))+(used(S.fix.sid)>=1?' · <em>'+L('本月免审额度已用完，将标记复核','Free make-up used this month — will be flagged')+'</em>':'')+'</p><label>'+L('实际时间','Actual time')+'<input id="f-t" placeholder="18:00" value="'+esc(dr.t||'')+'" maxlength="5"></label><label>'+L('原因','Reason')+'<input id="f-w" maxlength="40" value="'+esc(dr.w||'')+'" placeholder="'+L('如 盘点完忘了','e.g. forgot after stocktake')+'"></label><div class="kz-row"><button class="kz-b">'+L('提交补卡','Submit')+'</button><button type="button" class="kz-lk" data-act="nofix">'+L('取消','Cancel')+'</button></div>'+(S.err?'<p class="kz-err" role="alert">'+T(S.err)+'</p>':'')+'</form>':'')+'</section>'
 +'<section class="kz-pane"><h2>'+L('补卡审批','Make-up approvals')+'</h2>'+(S.req.length?'<ul class="kz-list">'+S.req.slice().reverse().map(function(r){ var s=who(r.sid); return '<li><b>'+esc(tx(s.n))+'</b><span>'+r.d+' '+(r.k==='o'?L('下班','OUT'):L('上班','IN'))+' '+r.tm+' · '+esc(tx(r.why))+(r.rv?' · <em>'+L('需复核','review')+'</em>':'')+'</span>'+(r.st==='pend'?'<span class="kz-row"><button class="kz-b s" data-ok="'+r.id+'">'+L('批准','Approve')+'</button><button class="kz-lk" data-no="'+r.id+'">'+L('驳回','Reject')+'</button></span>':'<span class="kz-tag '+r.st+'">'+(r.st==='ok'?L('已批准','Approved'):L('已驳回','Rejected'))+'</span>')+'</li>'; }).join('')+'</ul>':'<p class="kz-empty">'+L('还没有补卡申请。','No make-up requests yet.')+'</p>')+'</section></div>'
 +'<div class="kz-foot"><button class="kz-b o" data-act="csv">'+L('导出考勤 CSV','Export attendance CSV')+'</button><button class="kz-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function req(id){ return S.req.filter(function(r){ return r.id===id; })[0]; }
document.addEventListener('submit',function(e){ if(e.target.id!=='ff') return; e.preventDefault(); var t=$('#f-t').value.trim(),w=$('#f-w').value.trim(); S.draft={t:t,w:w};
 var m=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(t);
 if(!m) S.err=LL('时间请按 24 小时制填，如 18:00','Use 24-hour time, e.g. 18:00');
 else if(w.length<2) S.err=LL('请写一句原因','Add a short reason');
 else { var r=S.rec.filter(function(x){ return x.sid===S.fix.sid&&x.d===S.fix.d; })[0],ok=true;
  if(S.fix.k==='o'&&r.i&&t<=r.i){ S.err=LL('下班时间要晚于上班时间 '+r.i,'OUT must be after the IN stamp '+r.i); ok=false; }
  if(S.fix.k==='i'&&r.o&&t>=r.o){ S.err=LL('上班时间要早于下班时间 '+r.o,'IN must be before the OUT stamp '+r.o); ok=false; }
  if(ok){ S.req.push({id:PX.uid('r'),sid:S.fix.sid,d:S.fix.d,k:S.fix.k,tm:t,why:w,st:'pend',rv:used(S.fix.sid)>=1}); S.fix=null; S.err=null; S.draft=null; PX.toast(L('已提交，等店长审批','Submitted for approval')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-punch],[data-fix],[data-ok],[data-no]'); if(!b) return; var d=b.dataset;
 if(d.punch){ var t=S.today[d.punch]||(S.today[d.punch]={}),s=who(d.punch); if(t.o){ PX.toast(L(tx(s.n)+' 今天已下班',tx(s.n)+' already clocked out today')); return; } if(!t.i){ t.i=hm(S.now); PX.toast(L('上班 '+t.i,'IN '+t.i)); } else { if(S.now<=toM(t.i)){ PX.toast(L('刚打过上班卡','Just clocked in')); return; } t.o=hm(S.now); PX.toast(L('下班 '+t.o,'OUT '+t.o)); } }
 else if(d.act==='t30'){ S.now=Math.min(23*60+59,S.now+30); }
 else if(d.act==='t4h'){ S.now=Math.min(23*60+59,S.now+240); }
 else if(d.fix){ var p=d.fix.split('|'); S.fix={sid:p[0],d:p[1],k:p[2]}; S.err=null; S.draft=null; }
 else if(d.act==='nofix'){ S.fix=null; S.err=null; S.draft=null; }
 else if(d.ok){ var r=req(d.ok); r.st='ok'; var rc=S.rec.filter(function(x){ return x.sid===r.sid&&x.d===r.d; })[0]; if(rc) rc[r.k]=r.tm; PX.toast(L('已批准','Approved')); }
 else if(d.no){ var r2=req(d.no),s2=who(r2.sid); PX.confirm(L('驳回这条补卡？','Reject this make-up?'),esc(tx(s2.n))+' · '+r2.d+' · '+esc(tx(r2.why)),L('驳回','Reject'),function(){ r2.st='no'; save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('员工','Staff'),L('日期','Date'),L('上班','IN'),L('下班','OUT'),L('状态','Status')]]; S.rec.forEach(function(r){ rows.push([tx(who(r.sid).n),r.d,r.i||'',r.o||'',r.i&&r.o?L('完整','complete'):L('缺卡','gap')]); }); S.staff.forEach(function(s){ var t=S.today[s.id]||{}; rows.push([tx(s.n),L('今天','today'),t.i||'',t.o||'',t.o?L('完整','complete'):t.i?L('在岗','on shift'):L('未到','not in')]); }); PX.csv('punchcard-attendance.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('打卡、缺卡和补卡记录回到示例。','Stamps, gaps and make-ups return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
function toM(s){ var p=s.split(':'); return +p[0]*60+ +p[1]; }
HD.onLang(function(){ S=st.s; S.err=null; S.draft=null; paint(); }); paint();
})();
