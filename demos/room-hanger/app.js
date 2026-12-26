/* DoorTag — meeting rooms as a corridor of doors, each with a hanger tag that flips between 空闲 / 待签到 / 会议中 /
   已释放. A booking must be checked in within 10 minutes of its start or the room is released automatically, so
   "booked but empty" rooms come back to the pool. Simulated clock; bookings are validated for overlap and opening
   hours; today's timeline per room, release stats and CSV. Fictional rooms; no calendar or door sensor connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,GR=10,OPEN=480,CLOSE=1200;
var RM=[{id:'r1',n:LL('长城','Great Wall'),cap:12},{id:'r2',n:LL('黄山','Yellow Mt.'),cap:6},{id:'r3',n:LL('洱海','Erhai'),cap:4},{id:'r4',n:LL('电话亭','Phone booth'),cap:1}];
function seed(){ return {clk:590,bk:[
 {id:'b1',r:'r1',ti:LL('周会','Weekly sync'),s:540,d:60,ci:1},{id:'b2',r:'r2',ti:LL('面试：前端','Interview: front end'),s:570,d:60,ci:1},{id:'b3',r:'r3',ti:LL('供应商沟通','Vendor call'),s:570,d:30,ci:0},
 {id:'b4',r:'r1',ti:LL('季度复盘','Quarterly review'),s:600,d:90,ci:0},{id:'b5',r:'r4',ti:LL('1 对 1','1:1'),s:585,d:30,ci:0},{id:'b6',r:'r3',ti:LL('设计评审','Design review'),s:660,d:60,ci:0},{id:'b7',r:'r2',ti:LL('客户演示','Client demo'),s:840,d:60,ci:0}],
 err:null,draft:null}; }
var st=PX.store('doortag',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function hm(m){ return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function rel(b){ return !b.ci&&S.clk>=b.s+GR; }
function stat(r){ var current=S.bk.filter(function(b){ return b.r===r.id&&S.clk>=b.s&&S.clk<b.s+b.d; }); var on=current.filter(function(b){ return !rel(b); })[0]||current.sort(function(a,b){ return b.s-a.s; })[0];
 if(!on) return {k:'free',b:null}; if(on.ci) return {k:'busy',b:on}; if(rel(on)) return {k:'rel',b:on}; return {k:'wait',b:on}; }
var LB={free:LL('空闲','Free'),wait:LL('待签到','Check in'),busy:LL('会议中','In use'),rel:LL('已释放','Released')};
function door(r){ var s=stat(r),b=s.b,nx=S.bk.filter(function(x){ return x.r===r.id&&x.s>S.clk; }).sort(function(a,c){ return a.s-c.s; })[0];
 return '<article class="mh-door '+s.k+'"><div class="mh-frame"><div class="mh-plate">'+esc(T(r.n))+' · '+r.cap+L(' 人',' ppl')+'</div><div class="mh-knob" aria-hidden="true"></div>'
 +'<div class="mh-tag"><span class="mh-hole" aria-hidden="true"></span><b>'+T(LB[s.k])+'</b>'+(b?'<small>'+esc(tx(b.ti))+'</small><small>'+hm(b.s)+'–'+hm(b.s+b.d)+'</small>':'<small>'+(nx?L('下一场 ','Next ')+hm(nx.s):L('今天没有后续预订','No more bookings today'))+'</small>')
 +(s.k==='wait'?'<small class="mh-cd">'+L('还剩 '+(b.s+GR-S.clk)+' 分钟签到',(b.s+GR-S.clk)+' min left to check in')+'</small><button class="mh-b" data-ci="'+b.id+'">'+L('签到','Check in')+'</button>':'')
 +(s.k==='busy'?'<button class="mh-b o" data-end="'+b.id+'">'+L('提前结束','End early')+'</button>':'')+(s.k==='rel'?'<small>'+L('超过 10 分钟没人签到，已放回空闲','No check-in within 10 min, back in the pool')+'</small>':'')+'</div></div>'
 +'<div class="mh-tl" aria-label="'+L('今日时间轴','Today’s timeline')+'">'+S.bk.filter(function(x){ return x.r===r.id; }).map(function(x){ return '<i class="'+(x.ci?'ci':rel(x)?'rl':'pl')+'" style="left:'+((x.s-OPEN)/(CLOSE-OPEN)*100)+'%;width:'+(x.d/(CLOSE-OPEN)*100)+'%" title="'+esc(tx(x.ti))+'"></i>'; }).join('')+'<b style="left:'+((S.clk-OPEN)/(CLOSE-OPEN)*100)+'%"></b></div></article>'; }
function paint(){ var past=S.bk.filter(function(b){ return S.clk>=b.s+GR; }),released=past.filter(rel).length,rate=past.length?Math.round((past.length-released)/past.length*100):100,free=RM.filter(function(r){ var k=stat(r).k; return k==='free'||k==='rel'; }).length,dr=S.draft||{},list=S.bk.slice().sort(function(a,b){ return a.s-b.s; });
 $('#app').innerHTML=PX.ribbon(L('会议室与预订为虚构示例；没有连接日历或门禁传感器，时钟为模拟','Rooms and bookings are fictional; no calendar or door sensor is connected — the clock is simulated'))+'<div class="mh-wrap"><header class="mh-h"><div><h1>DoorTag</h1><p>'+L('每间会议室门上挂一块牌：订了不来，10 分钟后牌子自动翻成“已释放”','Every room has a tag on its door: book it and don’t show, and after 10 minutes it flips to “Released”')+'</p></div><div class="mh-clk"><b>'+hm(S.clk)+'</b><button class="mh-b o" data-ff="5">+5′</button><button class="mh-b o" data-ff="30">+30′</button></div></header>'
 +'<div class="mh-kpi"><div><b>'+S.bk.length+'</b><span>'+L('今日预订','Bookings today')+'</span></div><div><b class="'+(released?'bad':'')+'">'+released+'</b><span>'+L('订了没来 · 已释放','No-shows released')+'</span></div><div><b>'+rate+'%</b><span>'+L('签到率','Check-in rate')+'</span></div><div><b>'+free+'/'+RM.length+'</b><span>'+L('此刻可用','Free right now')+'</span></div></div>'
 +'<section class="mh-hall">'+RM.map(door).join('')+'</section>'
 +'<div class="mh-main"><section class="mh-card"><h2>'+L('预订会议室','Book a room')+'</h2><form id="bkf" class="mh-form"><label>'+L('会议室','Room')+'<select id="b-r">'+RM.map(function(r){ return '<option value="'+r.id+'"'+(dr.r===r.id?' selected':'')+'>'+esc(T(r.n))+' · '+r.cap+L(' 人',' ppl')+'</option>'; }).join('')+'</select></label><label>'+L('开始','Start')+'<input id="b-s" type="time" step="60" value="'+esc(dr.s||'')+'"></label><label>'+L('时长','Length')+'<select id="b-d">'+[30,60,90,120].map(function(v){ return '<option value="'+v+'"'+(+dr.d===v?' selected':'')+'>'+v+L(' 分钟',' min')+'</option>'; }).join('')+'</select></label><label class="w">'+L('会议名称','Meeting title')+'<input id="b-t" maxlength="30" value="'+esc(dr.t||'')+'"></label><button class="mh-b">'+L('挂上牌子','Hang the tag')+'</button></form>'+(S.err?'<p class="mh-err" role="alert">'+T(S.err)+'</p>':'')+'<p class="mh-note">'+L('开放时间 08:00–20:00；开始后 10 分钟内没人签到，预订自动释放。','Open 08:00–20:00; a booking with no check-in 10 minutes after the start is released automatically.')+'</p></section>'
 +'<section class="mh-card"><h2>'+L('今日预订','Today’s bookings')+'</h2>'+(list.length?'<ul class="mh-list">'+list.map(function(b){ var r=RM.filter(function(x){ return x.id===b.r; })[0],k=b.ci?'ci':rel(b)?'rl':'pl'; return '<li><span class="mh-dot '+k+'"></span><b>'+hm(b.s)+'</b><span class="mh-ti">'+esc(tx(b.ti))+' · '+esc(T(r.n))+'</span><em>'+(k==='ci'?L('已签到','Checked in'):k==='rl'?L('已释放','Released'):L('未开始/待签到','Upcoming'))+'</em><button class="mh-x" data-del="'+b.id+'" aria-label="'+L('取消','Cancel')+'">×</button></li>'; }).join('')+'</ul>':'<p class="mh-empty">'+L('今天还没有任何预订，所有门牌都是空闲。','No bookings today — every tag says Free.')+'</p>')+'</section></div>'
 +'<div class="mh-foot"><button class="mh-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="mh-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='bkf') return; e.preventDefault();
 var r=$('#b-r').value,sv=$('#b-s').value,d=+$('#b-d').value,t=$('#b-t').value.trim(); S.draft={r:r,s:sv,d:d,t:t};
 var m=/^(\d\d):(\d\d)$/.exec(sv),s=m?(+m[1])*60+(+m[2]):null;
 if(!t) S.err=LL('请写会议名称','Give the meeting a title');
 else if(s==null) S.err=LL('请选开始时间','Pick a start time');
 else if(s<OPEN||s+d>CLOSE) S.err=LL('只能订 08:00–20:00 之间','Bookings must fit between 08:00 and 20:00');
 else if(s<S.clk) S.err=LL('这个时间已经过去了','That time has already passed');
 else if(S.bk.some(function(b){ return b.r===r&&!rel(b)&&s<b.s+b.d&&b.s<s+d; })) S.err=LL('和这间会议室已有的预订冲突','It clashes with an existing booking in that room');
 else { S.err=null; S.draft=null; S.bk.push({id:PX.uid('b'),r:r,ti:t,s:s,d:d,ci:0}); PX.toast(L('牌子挂上了：','Tag hung: ')+hm(s)); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-ci],[data-end],[data-ff],[data-del]'); if(!b) return; var d=b.dataset,f=function(id){ return S.bk.filter(function(x){ return x.id===id; })[0]; };
 if(d.ci){ f(d.ci).ci=1; PX.toast(L('已签到','Checked in')); }
 else if(d.end){ var x=f(d.end); x.d=Math.max(0,S.clk-x.s); PX.toast(L('会议室提前空出来了','Room freed early')); }
 else if(d.ff){ S.clk=Math.min(CLOSE,S.clk+(+d.ff)); }
 else if(d.del){ var y=f(d.del); PX.confirm(L('取消预订？','Cancel booking?'),esc(tx(y.ti))+' · '+hm(y.s),L('取消预订','Cancel booking'),function(){ S.bk=S.bk.filter(function(z){ return z!==y; }); save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('会议室','Room'),L('会议','Meeting'),L('开始','Start'),L('结束','End'),L('状态','Status')]]; S.bk.slice().sort(function(a,c){ return a.s-c.s; }).forEach(function(x){ var r=RM.filter(function(q){ return q.id===x.r; })[0]; rows.push([T(r.n),tx(x.ti),hm(x.s),hm(x.s+x.d),x.ci?L('已签到','Checked in'):rel(x)?L('已释放','Released'):L('未开始','Upcoming')]); }); PX.csv('doortag.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('预订和时钟回到示例。','Bookings and the clock return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
