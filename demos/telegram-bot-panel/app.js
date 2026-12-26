/* SpinBot — a dorm laundry-room bot. Six front-loaders show free / running (minutes left) / done (clothes waiting) / out of order; a chat panel lets you /status, start a machine with a program, join the queue when all are busy, report a fault and get pinged when done or when clothes sit too long. The clock is advanced by hand. Fictional dorm; messages are simulated in the page, nothing goes to Telegram. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var PROG={q:30,n:45,h:60};
function PN(p){ return {q:L('快洗 30′','Quick 30′'),n:L('标准 45′','Normal 45′'),h:L('大件 60′','Heavy 60′')}[p]; }
function seed(){ return {clock:600,me:'B-412',m:[{st:'run',end:620,who:'A-203'},{st:'free'},{st:'done',end:590,who:'C-118'},{st:'run',end:640,who:'B-305'},{st:'broken'},{st:'free'}],q:[],chat:[{w:'bot',k:'hi'}],log:[{t:540,mc:3,who:'C-118',p:'n'}]}; }
var st=PX.store('spinbot',seed,1),S=st.s; function save(){ st.save(); }
function hm(m){ return ('0'+Math.floor(m/60)%24).slice(-2)+':'+('0'+m%60).slice(-2); }
function msg(c){ var p=c.p||{}; return {hi:L('你好，我是 SpinBot 洗衣房机器人。点下面的按钮查看空闲机器、开始洗衣或排队。','Hi, I’m SpinBot, the laundry-room bot. Use the buttons below to check machines, start a wash or join the queue.'),
 status:L('空闲 '+p.f+' 台，运行中 '+p.r+' 台，等人取 '+p.d+' 台，故障 '+p.b+' 台。','Free '+p.f+', running '+p.r+', waiting for pickup '+p.d+', out of order '+p.b+'.'),
 started:L(p.n+' 号机已开始：'+PN(p.p)+'，预计 '+hm(p.e)+' 洗好。','Machine '+p.n+' started: '+PN(p.p)+', ready at '+hm(p.e)+'.'),
 busy:L('现在没有空闲机器。已帮你排队，第 '+p.pos+' 位，有空位会通知你。','No machine is free. You’re in the queue at #'+p.pos+'; I’ll ping you.'),
 dup:L('你已经在排队了（第 '+p.pos+' 位）。','You’re already queued (#'+p.pos+').'),
 done:L('🧺 '+p.n+' 号机洗好了，请尽快来取。','🧺 Machine '+p.n+' is done—please collect your laundry.'),
 nudge:L('⏰ '+p.n+' 号机里的衣服已经放了 '+p.m+' 分钟，后面还有人在等。','⏰ Your laundry has sat in machine '+p.n+' for '+p.m+' minutes; others are waiting.'),
 freed:L('轮到你了：'+p.n+' 号机空出来了，10 分钟内来开始。','Your turn: machine '+p.n+' is free—start within 10 minutes.'),
 broke:L('已记录 '+p.n+' 号机故障，宿管会处理（模拟）。','Fault on machine '+p.n+' logged for the warden (simulated).'),
 fixed:L(p.n+' 号机修好了。','Machine '+p.n+' is fixed.'),
 noq:L('你不在队列里。','You’re not in the queue.'),left:L('已退出排队。','You’ve left the queue.'),
 picked:L(p.n+' 号机已取走衣服，机器空出来了。','Laundry collected from machine '+p.n+'; it’s free now.')}[c.k]; }
function say(w,k,p){ S.chat.push({w:w,k:k,p:p}); if(S.chat.length>60) S.chat.shift(); }
function cmdLabel(c){ return {status:'/status',start:'/start',queue:'/queue',leave:'/leave'}[c]; }
function counts(){ var o={f:0,r:0,d:0,b:0}; S.m.forEach(function(x){ o[{free:'f',run:'r',done:'d',broken:'b'}[x.st]]++; }); return o; }
function dispatch(){ S.m.forEach(function(x){ if(x.hold&&x.holdUntil==null)x.holdUntil=S.clock+10; if(x.hold&&S.clock>=x.holdUntil){ delete x.hold;delete x.holdUntil; } }); S.m.forEach(function(x,j){ if(x.st==='free'&&S.q.length&&!x.hold){ var who=S.q.shift();x.hold=who;x.holdUntil=S.clock+10;if(who===S.me)say('bot','freed',{n:j+1}); } }); }
function advance(n){ for(var i=0;i<n;i++){ S.clock++;S.m.forEach(function(x,j){ if(x.st==='run'&&S.clock>=x.end){x.st='done';if(x.who===S.me)say('bot','done',{n:j+1});} if(x.st==='done'&&x.who===S.me&&S.clock-x.end===15)say('bot','nudge',{n:j+1,m:15}); });dispatch(); } }
function paint(){ var me=S.m.map(function(x,i){return [x,i];}).filter(function(a){return a[0].who===S.me&&(a[0].st==='run'||a[0].st==='done');}),qp=S.q.indexOf(S.me);
 $('#app').innerHTML=PX.ribbon(L('演示：机器人消息在本页模拟，不连接 Telegram','Demo: bot messages are simulated here; Telegram is not connected'))
 +'<div class="sb-w"><header><h1>SpinBot</h1><span>'+L('宿舍洗衣房机器人：看哪台空着、洗好提醒你','Dorm laundry bot: see what’s free, get pinged when it’s done')+'</span><em>'+hm(S.clock)+'</em></header><div class="sb-g">'
 +'<section class="sb-room"><div class="sb-row">'+S.m.map(function(x,i){ var lab=x.st==='run'?(x.end-S.clock)+L(' 分钟',' min'):x.st==='done'?L('等人取 ','waiting ')+(S.clock-x.end)+'′':x.st==='broken'?L('故障','out of order'):x.hold?L('留给 ','held for ')+x.hold:L('空闲','free');
  return '<div class="sb-m '+x.st+(x.who===S.me?' mine':'')+'"><div class="sb-panel"><b>'+(i+1)+'</b><span>'+lab+'</span></div><div class="sb-door"><i></i></div><div class="sb-acts">'
  +(x.st==='free'?['q','n','h'].map(function(p){return '<button data-start="'+i+'" data-p="'+p+'"'+(x.hold&&x.hold!==S.me?' disabled':'')+'>'+PN(p)+'</button>';}).join(''):'')
  +(x.st==='done'?'<button data-pick="'+i+'">'+L('取走衣服','Collect')+'</button>':'')+(x.st==='broken'?'<button data-fix="'+i+'">'+L('标记已修','Mark fixed')+'</button>':'<button class="lnk" data-break="'+i+'">'+L('报修','Report fault')+'</button>')+'</div>'+(x.who&&x.st!=='free'?'<small>'+x.who+'</small>':'')+'</div>'; }).join('')+'</div>'
 +'<div class="sb-ctl"><label>'+L('我的房间','My room')+'<select id="sbMe">'+['B-412','A-203','C-118','B-305'].map(function(r){return '<option'+(S.me===r?' selected':'')+'>'+r+'</option>';}).join('')+'</select></label><button class="sb-b o" data-act="t5">+5 '+L('分钟','min')+'</button><button class="sb-b o" data-act="t15">+15 '+L('分钟','min')+'</button><button class="sb-b o" data-act="csv">'+L('导出使用记录 CSV','Export usage CSV')+'</button><button class="sb-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'
 +'<p class="sb-mute">'+(me.length?L('你的衣服在 '+me.map(function(a){return a[1]+1;}).join('、')+' 号机。','Your laundry is in machine '+me.map(function(a){return a[1]+1;}).join(', ')+'.'):qp>=0?L('你在排队第 '+(qp+1)+' 位。','You’re #'+(qp+1)+' in the queue.'):L('你现在没有在洗的衣服。','You have nothing in the machines.'))+' '+L('排队人数：','Queue: ')+S.q.length+'</p></section>'
 +'<section class="sb-phone"><div class="sb-top"><b>SpinBot</b><small>'+L('机器人','bot')+'</small></div><div class="sb-chat" id="sbChat">'+S.chat.map(function(c){return '<div class="sb-msg '+c.w+'">'+(c.w==='me'?HD.esc(c.x):msg(c))+'</div>';}).join('')+'</div>'
 +'<div class="sb-cmds">'+['status','start','queue','leave'].map(function(c){return '<button data-cmd="'+c+'">'+cmdLabel(c)+'</button>';}).join('')+'</div></section></div></div>';
 var ch=$('#sbChat'); if(ch) ch.scrollTop=ch.scrollHeight; }
function startOn(i,p){ var x=S.m[i]; if(x.st!=='free'){ PX.toast(L('这台不是空闲的','That machine isn’t free')); return false; } if(x.hold&&x.hold!==S.me){ PX.toast(L('这台留给排队的 '+x.hold,'Held for '+x.hold+' from the queue')); return false; }
 if(S.m.some(function(y){return y.who===S.me&&(y.st==='run'||y.st==='done');})&&S.m.filter(function(y){return y.who===S.me&&y.st!=='free';}).length>=2){ PX.toast(L('每人同时最多用 2 台','Up to 2 machines per person')); return false; }
 x.st='run'; x.end=S.clock+PROG[p]; x.who=S.me; delete x.hold; delete x.holdUntil; var qi=S.q.indexOf(S.me); if(qi>=0) S.q.splice(qi,1); S.log.unshift({t:S.clock,mc:i+1,who:S.me,p:p}); say('bot','started',{n:i+1,p:p,e:x.end}); return true; }
document.addEventListener('change',function(e){ if(e.target.id==='sbMe'){ S.me=e.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-start],[data-pick],[data-break],[data-fix],[data-cmd],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.start){ startOn(+d.start,d.p); }
 else if(d.pick){ var x=S.m[+d.pick]; x.st='free'; delete x.who; delete x.end; say('bot','picked',{n:+d.pick+1}); dispatch(); }
 else if(d.break){ var y=S.m[+d.break]; if(y.st==='run'){ PX.toast(L('正在运行的机器请等洗完再报修','Wait for the cycle to finish before reporting')); return; } y.st='broken'; delete y.who; delete y.hold; say('bot','broke',{n:+d.break+1}); }
 else if(d.fix){ S.m[+d.fix]={st:'free'}; say('bot','fixed',{n:+d.fix+1}); dispatch(); }
 else if(d.cmd){ S.chat.push({w:'me',x:cmdLabel(d.cmd)}); var c=counts();
  if(d.cmd==='status') say('bot','status',c);
  else if(d.cmd==='start'){ var i=-1; S.m.forEach(function(x,j){ if(i<0&&x.st==='free'&&(!x.hold||x.hold===S.me)) i=j; }); if(i>=0) startOn(i,'n'); else { var p=S.q.indexOf(S.me); if(p>=0) say('bot','dup',{pos:p+1}); else { S.q.push(S.me); say('bot','busy',{pos:S.q.length}); } } }
  else if(d.cmd==='queue'){ if(S.m.some(function(x){return x.hold===S.me;})){ PX.toast(L('已有机器为你保留，请在10分钟内开始','A machine is reserved for you; start within10minutes')); save();paint();return; } var p2=S.q.indexOf(S.me); if(p2>=0) say('bot','dup',{pos:p2+1}); else if(c.f&&S.m.some(function(x){return x.st==='free'&&!x.hold;})){ say('bot','status',c); } else { S.q.push(S.me); say('bot','busy',{pos:S.q.length}); } }
  else if(d.cmd==='leave'){ var p3=S.q.indexOf(S.me); var held=S.m.some(function(x){return x.hold===S.me;}); if(p3<0&&!held)say('bot','noq');else {if(p3>=0)S.q.splice(p3,1);S.m.forEach(function(x){if(x.hold===S.me){delete x.hold;delete x.holdUntil;}});say('bot','left');dispatch();} } }
 else if(d.act==='t5') advance(5); else if(d.act==='t15') advance(15);
 else if(d.act==='csv'){ var rows=[[L('开始时间','Start'),L('机器','Machine'),L('房间','Room'),L('程序','Program')]]; S.log.forEach(function(l){ rows.push([hm(l.t),l.mc,l.who,PN(l.p)]); }); PX.csv('spinbot-usage.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('机器、排队和聊天回到示例。','Machines, queue and chat return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
