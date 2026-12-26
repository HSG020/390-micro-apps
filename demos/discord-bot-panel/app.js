/* MeetBot — a community events bot shown as a paper wall calendar next to a chat sandbox. Members type slash commands in the sandbox: /event (create), /rsvp, /cancel, /list; the bot replies and the calendar updates. Events have capacity and a waitlist (auto-promote on cancel), reminders (simulated 24 h / 1 h pings), and organisers can close or delete. Click a day to see its events. Command help, export ICS-like CSV, restore demo. Fictional server; nothing connects to a real chat platform. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var ME='kanye';
function seed(){ return {me:'kanye',sel:24,ev:[
 {id:'e1',d:22,t:'20:00',n:LL('桌游夜','Board game night'),cap:6,go:['ana','bo','cy','dee'],wait:[],by:'ana',rem:0},
 {id:'e2',d:24,t:'10:00',n:LL('周六徒步','Saturday hike'),cap:4,go:['bo','cy','eli','fay'],wait:['gus'],by:'bo',rem:1},
 {id:'e3',d:27,t:'19:30',n:LL('线上读书会','Online book club'),cap:12,go:['dee'],wait:[],by:'dee',rem:0},
 {id:'e4',d:30,t:'21:00',n:LL('万圣节语音派对','Halloween voice party'),cap:20,go:['ana','eli','gus'],wait:[],by:'eli',rem:0}],
 chat:[{u:'bot',m:LL('欢迎！输入 /help 看命令。','Welcome! Type /help for commands.')}]}; }
var st=PX.store('meetbot',seed,1,{optional:['me']}),S=st.s; function save(){ st.save(); }
ME=S.me||'kanye';if(!S.me){S.me=ME;save();}
function E(id){ return S.ev.filter(function(e){return e.id===id||e.id==='e'+id;})[0]; }
function bot(f){ S.chat.push({u:'bot',m:typeof f==='function'?PX.both(f):f}); S.chat=S.chat.slice(-40); }
function run(cmd){ S.chat.push({u:ME,m:cmd}); var p=cmd.trim().split(/\s+/),c=p[0].toLowerCase();
 if(c==='/help') bot(LL('命令：/event 日 时间 人数 名称 · /rsvp 编号 · /cancel 编号 · /list','Commands: /event day time cap name · /rsvp id · /cancel id · /list'));
 else if(c==='/list'){ var a=S.ev.slice().sort(function(x,y){return x.d-y.d;}); bot(function(){ return a.map(function(e){ return e.id.slice(1)+'. 10/'+e.d+' '+e.t+' '+T(e.n)+' ('+e.go.length+'/'+e.cap+')'; }).join(' · ')||L('本月还没有活动','No events this month'); }); }
 else if(c==='/event'){ var d=+p[1],t=p[2],cap=+p[3],n=p.slice(4).join(' ');
  if(!(Number.isInteger(d)&&d>=20&&d<=31)) bot(LL('日期要在 10/20–10/31 之间','Day must be between 20 and 31'));
  else if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t||'')) bot(LL('时间格式：19:30','Time format: 19:30'));
  else if(!(Number.isInteger(cap)&&cap>=2&&cap<=50)) bot(LL('人数 2–50','Capacity 2–50'));
  else if(!n) bot(LL('还缺活动名称','Missing event name'));
  else { var id='e'+(Math.max.apply(null,S.ev.map(function(e){return +e.id.slice(1);}).concat(0))+1); S.ev.push({id:id,d:d,t:t,n:n,cap:cap,go:[ME],wait:[],by:ME,rem:0}); S.sel=d; bot(function(){ return L('已创建 #'+id.slice(1)+' 「'+n+'」10/'+d+' '+t+'，你已报名。','Created #'+id.slice(1)+' “'+n+'” 10/'+d+' '+t+'; you’re in.'); }); } }
 else if(c==='/rsvp'||c==='/cancel'){ var e=E(p[1]||''); if(!e){ bot(LL('找不到这个编号，先 /list','No such id; try /list')); return; }
  if(c==='/rsvp'){ if(e.go.indexOf(ME)>=0||e.wait.indexOf(ME)>=0) bot(LL('你已经报过名了','You’re already signed up')); else if(e.go.length<e.cap){ e.go.push(ME); bot(function(){ return L('报名成功：','You’re in: ')+T(e.n)+' ('+e.go.length+'/'+e.cap+')'; }); } else { e.wait.push(ME); bot(function(){ return L('已满，排在候补第 '+e.wait.length+' 位','Full; you’re #'+e.wait.length+' on the waitlist'); }); } }
  else { var i=e.go.indexOf(ME); if(i>=0){ e.go.splice(i,1); var up=e.wait.shift(); if(up) e.go.push(up); bot(function(){ return L('已取消','Cancelled')+(up?L('，候补 @'+up+' 自动补上（模拟通知）','; @'+up+' promoted from the waitlist (simulated ping)'):''); }); } else { var j=e.wait.indexOf(ME); if(j>=0){ e.wait.splice(j,1); bot(LL('已退出候补','Left the waitlist')); } else bot(LL('你没有报名这个活动','You’re not signed up')); } } S.sel=e.d; }
 else bot(LL('不认识这个命令，试试 /help','Unknown command; try /help')); }
function cal(){ var h='<div class="ec-cal"><div class="ec-mo">'+L('2026 年 10 月','October 2026')+'</div><div class="ec-dw">'+(HD.lang==='zh'?'一二三四五六日':'MTWTFSS').split('').map(function(x){return '<span>'+x+'</span>';}).join('')+'</div><div class="ec-days">';
 for(var i=0;i<3;i++) h+='<span class="ec-pad"></span>'; for(var d=1;d<=31;d++){ var es=S.ev.filter(function(e){return e.d===d;}); h+='<button class="ec-d'+(d<20?' past':'')+(S.sel===d?' on':'')+(d===20?' today':'')+'" data-day="'+d+'"><b>'+d+'</b>'+es.map(function(e){ return '<i class="'+(e.go.indexOf(ME)>=0?'me':'')+(e.go.length>=e.cap?' full':'')+'">'+esc(T(e.n))+'</i>'; }).join('')+'</button>'; } return h+'</div></div>'; }
function day(){ var es=S.ev.filter(function(e){return e.d===S.sel;}); return '<div class="ec-card"><h2>10/'+S.sel+'</h2>'+(es.length?es.map(function(e){ var me=e.go.indexOf(ME)>=0,wt=e.wait.indexOf(ME)>=0; return '<div class="ec-ev"><b>#'+e.id.slice(1)+' '+esc(T(e.n))+'</b><span>'+e.t+' · '+L('发起 @','by @')+e.by+' · '+e.go.length+'/'+e.cap+(e.wait.length?L(' · 候补 '+e.wait.length,' · waitlist '+e.wait.length):'')+'</span><span class="ec-ppl">'+e.go.map(function(u){return '@'+u;}).join(' ')+'</span><div class="ec-row"><button class="ec-b" data-cmd="'+(me||wt?'/cancel ':'/rsvp ')+e.id.slice(1)+'">'+(me||wt?L('取消报名','Cancel'):e.go.length>=e.cap?L('排候补','Join waitlist'):L('报名','RSVP'))+'</button><button class="ec-b o" data-rem="'+e.id+'">'+(e.rem?L('提醒已开','Reminders on'):L('开提醒','Turn on reminders'))+'</button>'+(e.rem?'<button class="ec-b o" data-ping="'+e.id+'"'+((e.sent||[]).length>=2?' disabled':'')+'>'+L('模拟 '+((e.sent||[]).length?1:24)+' 小时前提醒','Simulate '+((e.sent||[]).length?1:24)+'h reminder')+'</button>':'')+(e.by===ME?'<button class="ec-b o" data-del="'+e.id+'">'+L('删除','Delete')+'</button>':'')+'</div></div>'; }).join(''):'<p class="ec-mute">'+L('这天没有活动。在右边输入 /event '+S.sel+' 19:30 6 名称 创建一个。','No events. Type /event '+S.sel+' 19:30 6 name to create one.')+'</p>')+'</div>'; }
function paint(){
 $('#app').innerHTML=PX.ribbon(L('服务器与成员虚构；不连接任何真实聊天平台','Fictional server and members; no real chat platform is connected'))
 +'<div class="ec-w"><header><h1>MeetBot</h1><span>'+L('社群活动日历机器人','Community events calendar bot')+'</span><label>'+L('模拟成员','Demo member')+' <select id="member">'+['kanye','ana','bo','cy','dee','eli','fay','gus'].map(function(m){return '<option value="'+m+'"'+(ME===m?' selected':'')+'>'+m+'</option>';}).join('')+'</select></label></header><div class="ec-g"><section>'+cal()+day()+'</section><aside class="ec-chat"><div class="ec-ch"># '+L('活动','events')+'</div><div class="ec-log" id="log">'+S.chat.map(function(c){ return '<div class="ec-m'+(c.u==='bot'?' bot':'')+'"><b>'+(c.u==='bot'?'MeetBot':'@'+c.u)+'</b><span>'+esc(T(c.m))+'</span></div>'; }).join('')+'</div><div class="ec-hint">'+['/help','/list','/rsvp 2','/event 25 19:30 6 '+L('羽毛球','Badminton')].map(function(x){return '<button data-fill="'+esc(x)+'">'+esc(x)+'</button>';}).join('')+'</div><form id="cf" class="ec-row"><input id="cmd" autocomplete="off" placeholder="/event 25 19:30 6 '+L('羽毛球','Badminton')+'" aria-label="'+L('命令','Command')+'"><button class="ec-b">'+L('发送','Send')+'</button></form><div class="ec-row"><button class="ec-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ec-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>';
 var lg=$('#log'); if(lg) lg.scrollTop=lg.scrollHeight; }
document.addEventListener('change',function(ev){if(ev.target.id==='member'){ME=S.me=ev.target.value;save();paint();}});
document.addEventListener('submit',function(ev){ if(ev.target.id!=='cf') return; ev.preventDefault(); var v=$('#cmd').value.trim(); if(!v) return; run(v); save(); paint(); $('#cmd').focus(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-day],[data-cmd],[data-rem],[data-ping],[data-del],[data-fill],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.day) S.sel=+d.day;
 else if(d.cmd) run(d.cmd);
 else if(d.fill){ $('#cmd').value=d.fill; $('#cmd').focus(); return; }
 else if(d.rem){ var e=E(d.rem); e.rem=e.rem?0:1; if(e.rem) bot(function(){ return L('会在活动前 24 小时和 1 小时提醒报名的人（模拟）：','Will ping attendees 24 h and 1 h before (simulated): ')+T(e.n); }); }
 else if(d.ping){var target=E(d.ping);target.sent=target.sent||[];if(!target.rem||target.sent.length>=2)return;var lead=target.sent.length?1:24;target.sent.push({hours:lead,at:Date.now(),to:target.go.slice()});bot(function(){return L('已模拟 '+lead+' 小时前提醒：','Simulated '+lead+'h reminder: ')+T(target.n)+' · '+target.go.map(function(u){return '@'+u;}).join(' ');});}
 else if(d.del){ PX.confirm(L('删除活动？','Delete event?'),L('报名的人会收到取消通知（模拟）。','Attendees get a cancellation ping (simulated).'),L('删除','Delete'),function(){ var e=E(d.del); S.ev=S.ev.filter(function(x){return x!==e;}); bot(function(){ return L('已删除：','Deleted: ')+T(e.n); }); save(); paint(); },true); return; }
 else if(d.act==='csv'){ PX.csv('meetbot-events.csv',[[L('编号','ID'),L('日期','Date'),L('时间','Time'),L('活动','Event'),L('人数上限','Capacity'),L('已报名','Going'),L('候补','Waitlist'),L('发起人','Organiser')]].concat(S.ev.map(function(e){ return [e.id.slice(1),'2026-10-'+e.d,e.t,T(e.n),e.cap,e.go.join(' '),e.wait.join(' '),e.by]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('日历和聊天恢复为示例。','Calendar and chat return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); ME=S.me||'kanye'; paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
