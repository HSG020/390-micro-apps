/* HallBell — a daily "I'm OK" bell for people living alone, drawn as a hallway panel with one big round button and three lamps. Press it once a day within your window. If you miss it, the panel escalates: level 1 a reminder to you, level 2 a call to your trusted contact, level 3 a neighbour / property visit — all simulated. Plus an SOS long-press that jumps to level 3. Manage contacts (masked), set the window, pause for travel, fast-forward time to see escalation, timeline log, CSV export, restore demo. Not an emergency service: real emergencies → 110 / 120. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var LV=[LL('一切正常','All good'),LL('提醒我自己','Remind me'),LL('打给紧急联系人','Call trusted contact'),LL('请邻居/物业上门','Neighbour / property visit')];
function seed(){ return {day:20,hour:9,win:[8,11],lv:0,ok:19,pause:0,cs:[{id:'c1',n:LL('姐姐 · 林岚','Sister · Lan'),p:'139****2210',r:2},{id:'c2',n:LL('对门邻居 · 王阿姨','Neighbour · Mrs Wang'),p:'136****7781',r:3},{id:'c3',n:LL('物业前台','Property desk'),p:'0571-****8800',r:3}],
 log:[{t:'10/19 08:42',m:LL('按铃报平安','Checked in'),lv:0},{t:'10/18 10:55',m:LL('超时，提醒自己','Late: reminded myself'),lv:1},{t:'10/18 11:03',m:LL('按铃报平安','Checked in'),lv:0}]}; }
var st=PX.store('hallbell',seed,1),S=st.s; function save(){ st.save(); }
function ts(){ return '10/'+S.day+' '+String(S.hour).padStart(2,'0')+':00'; }
function add(m,lv){ S.log.unshift({t:ts(),m:m,lv:lv}); }
function nm(x,l){ return x&&typeof x==='object'?x[l]:x; }
function escalate(to){ while(S.lv<to){ S.lv++; var cs=S.cs.filter(function(c){return c.r===S.lv;}),lv=LV[S.lv];
 add(S.lv===1?LL('超时未按铃，提醒自己（模拟推送）','Missed window: reminder to me (simulated)'):{zh:lv.zh+'：'+(cs.map(function(c){return nm(c.n,'zh');}).join('、')||'无联系人')+'（模拟）',en:lv.en+': '+(cs.map(function(c){return nm(c.n,'en');}).join(', ')||'no contact set')+' (simulated)'},S.lv); } }
function tick(h){ for(var i=0;i<h;i++){ S.hour++; if(S.hour>23){ S.hour=0; S.day++; if(S.pause) S.pause--; }
 if(S.pause||S.ok===S.day) continue; var late=S.hour-S.win[1]; if(late>=0) escalate(late<1?1:late<3?2:3); } }
function panel(){ var done=S.ok===S.day; return '<div class="so-panel lv'+S.lv+'"><div class="so-lamps">'+[1,2,3].map(function(i){ return '<span class="'+(S.lv>=i?'on':'')+'"><i></i>'+T(LV[i])+'</span>'; }).join('')+'</div>'
 +'<button class="so-btn'+(done?' ok':'')+'" data-act="ok"><b>'+(done?L('今天已报平安','Checked in today'):L('我很好','I’m OK'))+'</b><span>'+L('每天 '+S.win[0]+':00–'+S.win[1]+':00 按一次','Press once a day '+S.win[0]+':00–'+S.win[1]+':00')+'</span></button>'
 +'<p class="so-clock">'+L('模拟时间 ','Sim time ')+ts()+(S.pause?' · '+L('出行暂停 '+S.pause+' 天','Paused for '+S.pause+' day(s)'):'')+'</p><div class="so-row"><button class="so-b o" data-act="h1">+1h</button><button class="so-b o" data-act="h3">+3h</button><button class="so-b o" data-act="d1">'+L('+1 天','+1 day')+'</button><button class="so-b red" data-act="sos">SOS</button></div></div>'; }
function paint(){
 $('#app').innerHTML=PX.ribbon(L('不是急救服务：真实紧急情况请拨 110 / 120。呼叫与上门均为模拟','Not an emergency service: in a real emergency call 110 / 120. Calls & visits are simulated'))
 +'<div class="so-w"><header><h1>HallBell</h1><span>'+L('独居者的楼道平安铃','A hallway check-in bell for people living alone')+'</span></header><div class="so-g">'+panel()
 +'<aside><div class="so-card"><h2>'+L('响应顺序','Escalation')+'</h2>'+[2,3].map(function(r){ var cs=S.cs.filter(function(c){return c.r===r;}); return '<h3>'+L('第 '+r+' 级 · ','Level '+r+' · ')+T(LV[r])+'</h3>'+(cs.length?cs.map(function(c){ return '<div class="so-c"><span>'+esc(T(c.n))+'</span><code>'+esc(c.p)+'</code><button data-del="'+c.id+'" aria-label="'+L('移除','Remove')+'">✕</button></div>'; }).join(''):'<p class="so-warn">'+L('这一级还没有联系人','No contact at this level')+'</p>'); }).join('')
 +'<form id="addc" class="so-row"><input name="n" maxlength="16" placeholder="'+L('称呼','Name')+'"><input name="p" maxlength="14" inputmode="tel" placeholder="'+L('手机号','Phone')+'"><select name="r"><option value="2">'+L('第 2 级','Level 2')+'</option><option value="3">'+L('第 3 级','Level 3')+'</option></select><button class="so-b">'+L('添加','Add')+'</button></form></div>'
 +'<div class="so-card"><h2>'+L('设置','Settings')+'</h2><div class="so-row"><label>'+L('最晚按铃','Latest check-in')+' <select id="win">'+[9,10,11,12,14].map(function(h){return '<option'+(h===S.win[1]?' selected':'')+' value="'+h+'">'+h+':00</option>';}).join('')+'</select></label><button class="so-b o" data-act="pause">'+(S.pause?L('取消暂停','Resume'):L('出行暂停 3 天','Pause 3 days (travel)'))+'</button></div></div>'
 +'<div class="so-card"><h2>'+L('记录','Log')+'</h2><ol class="so-log">'+S.log.slice(0,8).map(function(l){ return '<li class="l'+l.lv+'"><time>'+l.t+'</time>'+esc(T(l.m))+'</li>'; }).join('')+'</ol><div class="so-row"><button class="so-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="so-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></aside></div></div>'; }
document.addEventListener('submit',function(ev){ if(ev.target.id!=='addc') return; ev.preventDefault(); var f=ev.target,n=f.n.value.trim(),p=f.p.value.replace(/\s/g,'');
 if(!n){ PX.toast(L('请填称呼','Enter a name')); return; } if(!/^1\d{10}$/.test(p)){ PX.toast(L('请输入 11 位手机号','Enter an 11-digit mobile number')); return; }
 S.cs.push({id:PX.uid('c'),n:n,p:p.slice(0,3)+'****'+p.slice(7),r:+f.r.value}); save(); paint(); PX.toast(L('已添加，号码只显示掩码','Added; number is masked')); });
document.addEventListener('change',function(ev){ if(ev.target.id==='win'){ S.win[1]=+ev.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del]'); if(!b) return; var a=b.dataset.act;
 if(b.dataset.del){ S.cs=S.cs.filter(function(c){return c.id!==b.dataset.del;}); }
 else if(a==='ok'){ if(S.ok===S.day&&S.lv===0){ PX.toast(L('今天已经报过平安了','Already checked in today')); return; } S.ok=S.day; var was=S.lv; S.lv=0; add(was?LL('按铃报平安，已通知联系人解除（模拟）','Checked in; contacts told to stand down (simulated)'):LL('按铃报平安','Checked in'),0); PX.toast(L('收到，今天也好好的','Got it, have a good day')); }
 else if(a==='h1') tick(1); else if(a==='h3') tick(3); else if(a==='d1') tick(24);
 else if(a==='sos'){ PX.confirm(L('发出 SOS？','Send SOS?'),L('直接通知第 2、3 级联系人（演示中为模拟）。真实紧急情况请先拨打 120。','Alerts level 2 & 3 contacts at once (simulated). In a real emergency call 120 first.'),L('发出 SOS','Send SOS'),function(){ add(LL('手动 SOS','Manual SOS'),3); S.lv=0; escalate(3); save(); paint(); },true); return; }
 else if(a==='pause'){ S.pause=S.pause?0:3; add(S.pause?LL('出行暂停 3 天','Paused 3 days for travel'):LL('取消暂停','Resumed'),0); }
 else if(a==='csv'){ PX.csv('hallbell-log.csv',[[L('时间','Time'),L('级别','Level'),L('事件','Event')]].concat(S.log.map(function(l){ return [l.t,l.lv,T(l.m)]; }))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('联系人、设置和记录恢复为示例。','Contacts, settings and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
