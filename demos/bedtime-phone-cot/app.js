/* PhoneCot — for revenge bedtime procrastination. Your phone gets its own little cot. Set a bedtime; at wind-down you
   tick a short checklist and "tuck in" the phone: the blanket is pulled up and a night-light timer runs (simulated
   clock you can fast-forward). Picking it back up is a "peek" — you pick the reason, and each peek kicks the blanket
   off a bit. In the morning "wake" it to log the night: tuck time vs bedtime, peeks, a star rating; streaks and a
   two-week strip of nights. CSV. Nights and times are fictional; nothing on your real phone is locked. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var WD=[LL('充电线插好','Charger plugged in'),LL('闹钟定好','Alarm set'),LL('明天要用的东西放门口','Tomorrow’s stuff by the door'),LL('跟手机说晚安','Say goodnight to the phone')];
var WHY={chk:LL('就看一眼消息','Just checking messages'),vid:LL('刷短视频','Short videos'),work:LL('工作消息','Work message'),bore:LL('睡不着','Can’t sleep')};
function hm(m){ m=((m%1440)+1440)%1440; return (m<600?'0':'')+Math.floor(m/60)+':'+(m%60<10?'0':'')+m%60; }
function seed(){ var nights=[],peeks=[0,2,1,0,3,0,1,0,0,2,1,0,0,1],late=[10,55,20,-5,80,0,25,5,-10,40,15,0,-5,20]; for(var i=13;i>=0;i--) nights.push({d:i+1,tuck:1410+late[13-i],peek:peeks[13-i],star:Math.max(1,5-peeks[13-i]-(late[13-i]>30?1:0))});
 return {view:'cot',bed:1410,now:1380,state:'up',wd:[0,0,0,0],peek:[],tuck:null,nights:nights,err:null}; }
var st=PX.store('phonecot',seed,1),S=st.s; function save(){ st.save(); }
var ERR={b:LL('就寝时间填 HH:MM（20:00–02:00）。','Bedtime as HH:MM between 20:00 and 02:00.')};
function errP(){ return S.err?'<p class="pk-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function cover(){ return S.state==='bed'?Math.max(20,100-S.peek.length*25):S.state==='up'?0:100; }
function snapshot(){var changed=false;S.nights.forEach(function(n){if(n.bed==null){n.bed=S.bed;changed=true;}});if(changed)save();}
function streak(){ var n=0; for(var i=S.nights.length-1;i>=0;i--){ if(S.nights[i].tuck<=(S.nights[i].bed==null?S.bed:S.nights[i].bed)+15&&S.nights[i].peek===0) n++; else break; } return n; }
function cot(){ var c=cover(),sleep=S.state==='bed';
 return '<svg viewBox="0 0 300 200" class="pk-svg" role="img" aria-label="'+L('手机小床','Phone cot')+'"><rect x="0" y="0" width="300" height="200" class="room"/><circle cx="250" cy="40" r="'+(sleep?18:12)+'" class="moon'+(sleep?' on':'')+'"/>'
 +'<g class="cot"><rect x="40" y="70" width="8" height="110" rx="3"/><rect x="252" y="70" width="8" height="110" rx="3"/>'+[0,1,2,3,4,5,6,7,8,9].map(function(i){ return '<rect x="'+(60+i*19)+'" y="80" width="4" height="70" rx="2"/>'; }).join('')+'<rect x="40" y="150" width="220" height="12" rx="4"/><rect x="40" y="74" width="220" height="8" rx="4"/></g>'
 +'<rect x="70" y="128" width="160" height="22" rx="8" class="mat"/><g class="ph'+(sleep?' zz':'')+'"><rect x="110" y="'+(S.state==='up'?40:112)+'" width="80" height="40" rx="7"/><rect x="117" y="'+(S.state==='up'?46:118)+'" width="66" height="28" rx="3" class="scr'+(sleep?' off':'')+'"/></g>'
 +'<rect x="66" y="'+(150-36*c/100)+'" width="168" height="'+(36*c/100)+'" rx="8" class="blk"/>'+(sleep?'<text x="205" y="105" class="zzz">z z</text>':'')+'</svg>'; }
function cotv(){ var late=S.now-S.bed,wdDone=S.wd.every(Boolean);
 return '<div class="pk-main"><section class="pk-card pk-room">'+cot()+'<div class="pk-clock"><span>'+L('现在（模拟）','Now (simulated)')+'</span><b>'+hm(S.now)+'</b><button class="pk-lk" data-act="ff">'+L('快进 30 分钟','Skip 30 min')+'</button></div>'
 +'<div class="pk-acts">'+(S.state==='up'?'<button class="pk-b"'+(wdDone?'':' disabled')+' data-act="tuck">'+L('把手机哄睡','Tuck the phone in')+'</button>'+(wdDone?'':'<small>'+L('先完成睡前清单','Finish the wind-down list first')+'</small>'):S.state==='bed'?'<button class="pk-b o" data-act="peek">'+L('偷看一下…','Peek…')+'</button><button class="pk-b" data-act="wake">'+L('早上叫醒它','Wake it in the morning')+'</button>':'')+'</div>'
 +(S.pq?'<div class="pk-why"><b>'+L('为什么想看？','Why pick it up?')+'</b><div>'+Object.keys(WHY).map(function(k){ return '<button class="pk-chip" data-why="'+k+'">'+T(WHY[k])+'</button>'; }).join('')+'</div><button class="pk-lk" data-act="nopeek">'+L('算了，不看了','Never mind')+'</button></div>':'')+'</section>'
 +'<aside class="pk-side"><section class="pk-card"><h2>'+L('今晚','Tonight')+'</h2><p class="pk-big">'+hm(S.bed)+'</p><p class="pk-mut">'+(S.state==='up'?(late>0?L('已超过就寝时间 ','Past bedtime by ')+late+L(' 分钟',' min'):L('距就寝还有 ','Bedtime in ')+(-late)+L(' 分钟',' min')):S.state==='bed'?L('手机在 ','Phone tucked in at ')+hm(S.tuck)+L(' 睡下 · 偷看 ','· peeks ')+S.peek.length:'')+'</p><h3>'+L('睡前清单','Wind-down')+'</h3>'+WD.map(function(w,i){ return '<label class="pk-ck"><input type="checkbox" data-wd="'+i+'"'+(S.wd[i]?' checked':'')+(S.state!=='up'?' disabled':'')+'> '+T(w)+'</label>'; }).join('')+'</section>'
 +'<form id="pkB" class="pk-card" novalidate><h2>'+L('就寝时间','Bedtime')+'</h2><div class="pk-row"><input id="bT" value="'+hm(S.bed)+'" aria-label="'+L('就寝时间','Bedtime')+'"><button class="pk-b o">'+L('保存','Save')+'</button></div>'+errP()+'</form><section class="pk-card pk-st"><b>'+streak()+'</b><small>'+L('晚连续准时、没偷看',' nights in a row on time, no peeks')+'</small></section></aside></div>'; }
function nights(){ var ns=S.nights.slice(-14);
 return '<div class="pk-main"><section class="pk-card"><h2>'+L('最近 14 晚','Last 14 nights')+'</h2><div class="pk-strip">'+ns.map(function(n){ var late=n.tuck-(n.bed==null?S.bed:n.bed); return '<div class="pk-n'+(late>15?' late':'')+'"><i style="height:'+Math.min(100,Math.max(8,50+late))+'%"></i><span>'+'★'.repeat(n.star)+'</span><small>'+hm(n.tuck)+'</small>'+(n.peek?'<em>👀'+n.peek+'</em>':'')+'</div>'; }).join('')+'</div><p class="pk-mut">'+L('柱子越高 = 哄睡越晚；虚线是就寝时间。','Taller bars = tucked in later; the line is your bedtime.')+'</p></section>'
 +'<aside class="pk-card"><h2>'+L('偷看原因','Why you peeked')+'</h2>'+(function(){ var c={}; S.nights.forEach(function(){}); (S.peekLog||[]).forEach(function(k){ c[k]=(c[k]||0)+1; }); var ks=Object.keys(c); return ks.length?ks.map(function(k){ return '<div class="pk-bar"><span>'+T(WHY[k])+'</span><i style="width:'+c[k]*20+'%"></i><b>'+c[k]+'</b></div>'; }).join(''):'<p class="pk-mut">'+L('还没记录过偷看原因。','No peek reasons logged yet.')+'</p>'; })()+'<p class="pk-mut">'+L('平均每晚偷看 ','Average peeks per night: ')+(S.nights.reduce(function(a,n){ return a+n.peek; },0)/(S.nights.length||1)).toFixed(1)+'</p></aside></div>'; }
function paint(){snapshot();var tabs=[['cot',L('小床','Cot')],['nights',L('夜晚','Nights')]];
 $('#app').innerHTML=PX.ribbon(L('夜晚与时间均为虚构；不会锁定真实手机','Nights and times are fictional; your real phone isn’t locked'))+'<div class="pk-wrap"><header class="pk-h"><div><h1>PhoneCot</h1><p>'+L('先哄手机睡，你才睡得着','Put the phone to bed first — then you can sleep')+'</p></div><nav class="pk-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='nights'?nights():cotv())+'<div class="pk-foot"><button class="pk-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="pk-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('change',function(e){ var c=e.target.closest('[data-wd]'); if(c){ S.wd[+c.dataset.wd]=c.checked?1:0; save(); paint(); } });
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id!=='pkB') return; S.err=null; var m=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec($('#bT').value.trim()); var v=m?+m[1]*60+ +m[2]:-1; if(!m||(v<1200&&v>120)) S.err='b'; else { S.bed=v<=120?v+1440:v; PX.toast(L('就寝时间已更新','Bedtime updated')); } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-why]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.act==='ff') S.now+=30;
 else if(d.act==='tuck'){if(S.state!=='up'||!S.wd.every(Boolean))return;S.state='bed'; S.tuck=S.now;S.nightBed=S.bed;S.pq=0;S.peek=[]; PX.toast(L('手机睡下了，晚安','Phone tucked in — goodnight')); }
 else if(d.act==='peek') S.pq=1;
 else if(d.act==='nopeek'){ S.pq=0; PX.toast(L('好样的','Nice one')); }
 else if(d.why){if(S.state!=='bed'||!S.pq)return;S.peek.push(d.why); S.peekLog=(S.peekLog||[]).concat([d.why]); S.pq=0; S.now+=15; PX.toast(L('被子被踢开了一点','The blanket slipped a bit')); }
 else if(d.act==='wake'){if(S.state!=='bed')return;var bed=S.nightBed==null?S.bed:S.nightBed,late=S.tuck-bed;var wake=Math.max(S.now,Math.floor(S.tuck/1440)*1440+(S.tuck%1440<720?420:1860),S.tuck+1);S.nights.push({d:S.nights.length+1,bed:bed,wake:wake,reasons:S.peek.slice(),tuck:S.tuck,peek:S.peek.length,star:Math.max(1,5-S.peek.length-(late>30?1:0))}); S.state='up';S.pq=0; S.wd=[0,0,0,0]; S.now=S.bed-30; S.view='nights'; PX.toast(L('早安，昨晚已记录','Morning — last night is logged')); }
 else if(d.act==='csv'){ PX.csv('phonecot.csv',[[L('夜','Night'),L('哄睡时间','Tucked in'),L('就寝时间','Bedtime'),L('偷看次数','Peeks'),L('星级','Stars'),L('醒来时间','Woke at'),L('偷看原因','Peek reasons')]].concat(S.nights.map(function(n,i){ return [i+1,hm(n.tuck),hm(n.bed==null?S.bed:n.bed),n.peek,n.star,n.wake==null?'':hm(n.wake),(n.reasons||[]).map(function(k){return T(WHY[k]);}).join(' / ')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('小床和夜晚记录回到示例。','Cot and nights return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
