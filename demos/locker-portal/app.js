/* LockerDesk — a pickup locker wall for printed service reports. Staff side: put a report in a free locker, which issues a 6-digit pickup code valid for 48 hours. Pickup side: type the code on the keypad and the door opens. Three wrong codes lock the keypad for 5 (simulated) minutes; expired lockers can be reclaimed by staff. A simulated clock lets you skip ahead. Fictional customers; no codes are sent anywhere. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function WHO(){ return [L('林女士','Ms Lin'),L('周先生','Mr Zhou'),L('启明物业','Qiming Property'),L('陈工','Engineer Chen'),L('南湖小学','Nanhu Primary'),L('许先生','Mr Xu'),L('蓝鲸咖啡','Bluewhale Café'),L('唐女士','Ms Tang')]; }
function DOC(){ return {ac:L('空调检修报告','A/C service report'),fire:L('消防检测报告','Fire safety inspection'),water:L('水质检测报告','Water quality test'),lift:L('电梯年检报告','Lift annual inspection')}; }
var N=12,H=3600;
function code(){ return String(100000+Math.floor(Math.random()*900000)); }
function seed(){ var t=10*H; return {now:t,side:'staff',lk:[{n:2,w:0,d:'ac',c:'402913',at:t-20*H},{n:5,w:2,d:'fire',c:'771054',at:t-50*H},{n:8,w:4,d:'water',c:'260388',at:t-3*H}],log:[{t:t-3*H,e:'in',n:8,w:4}],entry:'',fails:0,lockUntil:0,open:null,form:{w:'1',d:'lift'},msg:null}; }
// Shared legacy slots can hold a different demo. Copy only a complete own
// archive; prefer the new key, then legacy main, then newest matching backup.
// The legacy main slot and all recovery files are left byte-for-byte unchanged.
function isLegacyReportLocker(o){
 function obj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
 function integer(v,min,max){return Number.isSafeInteger(v)&&v>=min&&v<=max;}
 function doc(v){return ['ac','fire','water','lift'].indexOf(v)>=0;}
 function record(x){return obj(x)&&integer(x.n,1,N)&&integer(x.w,0,7)&&doc(x.d)&&typeof x.c==='string'&&/^\d{6}$/.test(x.c)&&Number.isSafeInteger(x.at)&&x.at<=o.now;}
 function log(x){return obj(x)&&Number.isSafeInteger(x.t)&&x.t<=o.now&&['in','out','rec','fail'].indexOf(x.e)>=0&&(x.e==='fail'?(!('n' in x)||integer(x.n,1,N))&&(!('w' in x)||integer(x.w,0,7)):integer(x.n,1,N)&&integer(x.w,0,7));}
 function message(x){return x===null||obj(x)&&['bad','locked','exp','ok','short'].indexOf(x.c)>=0&&(x.c==='bad'?integer(x.k,1,2):x.c==='ok'?integer(x.k,1,N):true);}
 return obj(o)&&integer(o.now,0,Number.MAX_SAFE_INTEGER)&&['staff','pick'].indexOf(o.side)>=0&&Array.isArray(o.lk)&&o.lk.length<=N&&o.lk.every(record)
  &&new Set(o.lk.map(function(x){return x.n;})).size===o.lk.length&&new Set(o.lk.map(function(x){return x.c;})).size===o.lk.length
  &&Array.isArray(o.log)&&o.log.every(log)&&typeof o.entry==='string'&&/^\d{0,6}$/.test(o.entry)&&integer(o.fails,0,2)&&integer(o.lockUntil,0,Number.MAX_SAFE_INTEGER)
  &&(o.open===null||integer(o.open,1,N))&&obj(o.form)&&typeof o.form.w==='string'&&/^[0-7]$/.test(o.form.w)&&doc(o.form.d)&&message(o.msg);
}
try{if(localStorage.getItem('px_reportlocker_v1')===null){
 var legacyKey='px_lockerdesk_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyReportLocker(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_reportlocker_v1',raw);
}}catch(ignore){}
var st=PX.store('reportlocker',seed,1),S=st.s; function save(){ st.save(); }
function at(n){ return S.lk.filter(function(x){return x.n===n;})[0]; }
function expired(x){ return S.now-x.at>=48*H; }
function clock(t){ var d=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60); return L('第'+(d+1)+'天 ','Day '+(d+1)+' ')+('0'+h).slice(-2)+':'+('0'+m).slice(-2); }
function left(x){ var s=48*H-(S.now-x.at); if(s<=0) return L('已过期','Expired'); var h=Math.floor(s/H); return h>=1?L('剩 '+h+' 小时',h+' h left'):L('剩 '+Math.ceil(s/60)+' 分钟',Math.ceil(s/60)+' min left'); }
function msgText(){ var m=S.msg; if(!m) return ''; var W=WHO();
 return {bad:L('取件码不对，还能再试 '+m.k+' 次','Wrong code—'+m.k+' tries left'),locked:L('错误太多，键盘锁定到 '+clock(S.lockUntil),'Too many wrong codes. Keypad locked until '+clock(S.lockUntil)),exp:L('这个取件码已过期，请联系前台','This code has expired—please ask the front desk'),ok:L(m.k+' 号柜门已打开，请取走报告','Locker '+m.k+' is open—take your report'),short:L('请输入 6 位数字','Enter all 6 digits')}[m.c]; }
function paint(){ var W=WHO(),D=DOC(),locked=S.now<S.lockUntil;
 var wall=''; for(var n=1;n<=N;n++){ var x=at(n),cls=x?(expired(x)?'exp':'full'):'free'; if(S.open===n) cls+=' open'; wall+='<div class="ld-door '+cls+'"><b>'+('0'+n).slice(-2)+'</b>'+(x&&S.side==='staff'?'<span>'+W[x.w]+'</span><small>'+D[x.d]+'</small><small>'+left(x)+'</small><code>'+x.c+'</code>'+(expired(x)?'<button class="ld-b o" data-reclaim="'+n+'">'+L('回收','Reclaim')+'</button>':''):x?'<span>'+L('占用','In use')+'</span>':'<span>'+L('空闲','Free')+'</span>')+'</div>'; }
 var free=0; for(var i=1;i<=N;i++) if(!at(i)) free++;
 var staff='<div class="ld-card"><h2>'+L('存入报告','Deposit a report')+'</h2><label>'+L('客户','Customer')+'<select data-f="w">'+W.map(function(w,i){return '<option value="'+i+'"'+(S.form.w==String(i)?' selected':'')+'>'+w+'</option>';}).join('')+'</select></label><label>'+L('报告','Report')+'<select data-f="d">'+Object.keys(D).map(function(k){return '<option value="'+k+'"'+(S.form.d===k?' selected':'')+'>'+D[k]+'</option>';}).join('')+'</select></label><button class="ld-b" data-act="dep"'+(free?'':' disabled')+'>'+(free?L('分配柜子并生成取件码','Assign locker & issue code'):L('柜子满了','All lockers full'))+'</button><p class="ld-note">'+L('取件码 48 小时有效；本演示不会发送短信。','Codes are valid 48 hours. This demo sends no SMS.')+'</p></div>'
 +'<div class="ld-card"><h2>'+L('记录','Log')+'</h2>'+(S.log.length?'<ol class="ld-log">'+S.log.slice().reverse().slice(0,8).map(function(g){return '<li><time>'+clock(g.t)+'</time>'+({in:L('存入','In'),out:L('取走','Collected'),rec:L('回收','Reclaimed'),fail:L('错码','Wrong code')})[g.e]+(g.n?' · '+L(g.n+' 号柜','locker '+g.n):'')+(g.w!=null?' · '+W[g.w]:'')+'</li>';}).join('')+'</ol>':'<p class="ld-note">'+L('还没有记录。','Nothing logged yet.')+'</p>')+'</div>';
 var pad='<div class="ld-card ld-padcard"><h2>'+L('输入取件码','Enter your pickup code')+'</h2><div class="ld-screen'+(locked?' lock':'')+'" aria-live="polite">'+(locked?L('锁定中','Locked'):(S.entry+'______').slice(0,6).split('').join(' '))+'</div><div class="ld-pad">'+'123456789'.split('').concat(['C','0','OK']).map(function(k){return '<button data-k="'+k+'"'+(locked?' disabled':'')+'>'+(k==='C'?L('清除','Clear'):k==='OK'?L('开门','Open'):k)+'</button>';}).join('')+'</div>'+(S.msg?'<p class="ld-msg '+S.msg.c+'">'+msgText()+'</p>':'')+'<p class="ld-note">'+L('提示：在「前台」页能看到演示取件码。','Tip: the demo codes are visible on the Front desk tab.')+'</p></div>';
 $('#app').innerHTML=PX.ribbon(L('演示：客户虚构，取件码不会发送，时间为模拟','Demo: fictional customers; no codes are sent; the clock is simulated'))
 +'<div class="ld-w"><header><h1>LockerDesk</h1><span>'+L('检测报告自助取件柜','Self-service pickup lockers for service reports')+'</span><div class="ld-clock"><b>'+clock(S.now)+'</b><button class="ld-b o" data-act="t5">+5 min</button><button class="ld-b o" data-act="t1">+1 h</button><button class="ld-b o" data-act="t24">+24 h</button></div></header>'
 +'<div class="ld-tabs">'+[['staff',L('前台','Front desk')],['pick',L('取件','Pickup')]].map(function(t){return '<button data-side="'+t[0]+'" aria-pressed="'+(S.side===t[0])+'">'+t[1]+'</button>';}).join('')+'</div>'
 +'<div class="ld-g"><section class="ld-wall">'+wall+'</section><section class="ld-side">'+(S.side==='staff'?staff:pad)+'<div class="ld-btns"><button class="ld-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="ld-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function tryOpen(){ if(S.entry.length<6){ S.msg={c:'short'}; return; } var x=S.lk.filter(function(y){return y.c===S.entry;})[0]; S.entry='';
 if(!x){ S.fails++; S.log.push({t:S.now,e:'fail'}); if(S.fails>=3){ S.lockUntil=S.now+300; S.fails=0; S.msg={c:'locked'}; } else S.msg={c:'bad',k:3-S.fails}; return; }
 if(expired(x)){ S.msg={c:'exp'}; return; }
 S.fails=0; S.open=x.n; S.msg={c:'ok',k:x.n}; S.log.push({t:S.now,e:'out',n:x.n,w:x.w}); S.lk=S.lk.filter(function(y){return y!==x;}); PX.confetti(); }
document.addEventListener('change',function(ev){ var f=ev.target.dataset.f; if(f){ S.form[f]=ev.target.value; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-k],[data-side],[data-reclaim],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.k){ S.open=null; if(d.k==='C'){ S.entry=''; S.msg=null; } else if(d.k==='OK') tryOpen(); else if(S.entry.length<6){ S.entry+=d.k; S.msg=null; } }
 else if(d.side){ S.side=d.side; S.open=null; S.msg=null; }
 else if(d.reclaim){ var n=+d.reclaim,x=at(n); S.lk=S.lk.filter(function(y){return y.n!==n;}); S.log.push({t:S.now,e:'rec',n:n,w:x.w}); PX.toast(L(n+' 号柜已回收，报告退回前台','Locker '+n+' reclaimed; report back at the desk')); }
 else if(d.act==='dep'){ var n2=0; for(var i=1;i<=N;i++) if(!at(i)){ n2=i; break; } var c; do{ c=code(); }while(S.lk.some(function(y){return y.c===c;})); S.lk.push({n:n2,w:+S.form.w,d:S.form.d,c:c,at:S.now}); S.log.push({t:S.now,e:'in',n:n2,w:+S.form.w}); PX.toast(L('已放入 '+n2+' 号柜，取件码 '+c,'In locker '+n2+', code '+c)); }
 else if(d.act==='t5'||d.act==='t1'||d.act==='t24'){ S.now+=d.act==='t5'?300:d.act==='t1'?H:24*H; S.open=null; if(S.now>=S.lockUntil&&S.msg&&S.msg.c==='locked')S.msg=null; }
 else if(d.act==='csv'){ var W=WHO(),E={in:L('存入','In'),out:L('取走','Collected'),rec:L('回收','Reclaimed'),fail:L('错码','Wrong code')}; PX.csv('lockerdesk-log.csv',[[L('时间','Time'),L('事件','Event'),L('柜号','Locker'),L('客户','Customer')]].concat(S.log.map(function(g){return [clock(g.t),E[g.e],g.n||'',g.w!=null?W[g.w]:''];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('柜子、记录和时间回到示例。','Lockers, log and clock return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
