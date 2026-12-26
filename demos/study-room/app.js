/* LampRow — a self-service study room seen from above in the dark: every desk has a lamp. Lit = taken, dim = free, amber pulse =
   stepped out (seat held 30 min). Zones: quiet rows, laptop row with sockets, enclosed pods. Book by the hour (simulated payment) or
   from the hours wallet (pods cost 2× hours); live countdown; extend; step out with a 30-minute hold that releases the seat if it runs
   out; end early with unused whole hours refunded. Pomodoro timer. Desk staff view releases overdue holds. Usage log CSV.
   Room, people and payments are fictional. */
(function(){
'use strict';
var L=PX.L,$=PX.$,esc=PX.esc,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,H=3600e3,HOLD=30*60e3;
var Z={q:{n:L('静音区','Quiet'),p:8,m:1},l:{n:L('电脑区','Laptop'),p:10,m:1},p:{n:L('独立舱','Pod'),p:18,m:2}};
function zn(z){ return {q:L('静音区','Quiet'),l:L('电脑区','Laptop'),p:L('独立舱','Pod')}[z]; }
function D(id,z,f,o){ return {id:id,z:z,f:f,o:o||null}; }
function seed(){ var now=Date.now();
 return {view:'room',sel:'A3',wallet:12,pomo:0,
 desks:[D('A1','q',['win']),D('A2','q',['win'],{t:'18:30'}),D('A3','q',['win']),D('A4','q',['win'],{t:'21:00'}),D('A5','q',['win']),D('A6','q',['win'],{t:'17:45'}),
  D('B1','q',[],{t:'19:15'}),D('B2','q',[]),D('B3','q',[],{hold:now-12*60e3}),D('B4','q',[]),D('B5','q',[],{t:'20:00'}),D('B6','q',[]),
  D('C1','l',['plug'],{t:'22:00'}),D('C2','l',['plug']),D('C3','l',['plug'],{t:'18:00'}),D('C4','l',['plug']),D('C5','l',['plug'],{hold:now+9*60e3}),D('C6','l',['plug']),
  D('P1','p',['plug','door'],{t:'20:30'}),D('P2','p',['plug','door'])],
 me:{seat:'C2',start:now-40*60e3,end:now+80*60e3,hold:0,pay:'wallet',h:2},
 log:[{d:'2026-10-19',seat:'A3',h:3,pay:'wallet',amt:3},{d:'2026-10-20',seat:'C4',h:2,pay:'cash',amt:20}]}; }
var st=PX.store('lamprow',seed,1),S=st.s; function save(){ st.save(); }
function dk(id){ return S.desks.filter(function(d){ return d.id===id; })[0]; }
function state(d){ if(S.me&&S.me.seat===d.id) return S.me.hold?'held':'mine'; if(!d.o) return 'free'; if(d.o.hold) return Date.now()>d.o.hold?'over':'held'; return 'on'; }
function clock(ms){ ms=Math.max(0,ms); var s=Math.floor(ms/1000),h=s/3600|0,m=(s%3600)/60|0; return h+':'+('0'+m).slice(-2)+':'+('0'+s%60).slice(-2); }
function hhmm(t){ var d=new Date(t); return d.getHours()+':'+('0'+d.getMinutes()).slice(-2); }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
var bk={h:2,pay:'wallet'},pomo={ph:'work',left:25*60,run:false,t:0};
function desk(d){ var s=state(d);
 return '<button class="lr-d '+s+' z'+d.z+(S.sel===d.id?' sel':'')+'" data-desk="'+d.id+'" aria-pressed="'+(S.sel===d.id)+'" aria-label="'+d.id+' '+{free:L('空闲','free'),on:L('有人','taken'),held:L('暂离保留','held'),over:L('暂离超时','hold overdue'),mine:L('我的座位','my seat')}[s]+'"><i class="lr-glow"></i><i class="lr-lamp"></i><b>'+d.id+'</b>'+(d.f.indexOf('plug')>=0?'<i class="lr-plug" aria-hidden="true"></i>':'')+'</button>'; }
function room(){ var rows=[['A',L('靠窗 · 静音','Window · quiet')],['B',L('静音','Quiet')],['C',L('电脑区 · 有插座','Laptop · sockets')]];
 return '<div class="lr-main"><section class="lr-room" aria-label="'+L('阅览室平面','Room plan')+'"><div class="lr-win" aria-hidden="true"></div>'+rows.map(function(r){ return '<div class="lr-row"><span class="lr-rl">'+r[0]+'<small>'+r[1]+'</small></span><div class="lr-ds">'+S.desks.filter(function(d){ return d.id[0]===r[0]; }).map(desk).join('')+'</div></div>'; }).join('')
 +'<div class="lr-row lr-pods"><span class="lr-rl">P<small>'+L('独立舱','Pods')+'</small></span><div class="lr-ds">'+S.desks.filter(function(d){ return d.z==='p'; }).map(desk).join('')+'</div></div>'
 +'<ul class="lr-leg"><li><i class="free"></i>'+L('空闲','Free')+'</li><li><i class="on"></i>'+L('有人','Taken')+'</li><li><i class="held"></i>'+L('暂离保留','Held')+'</li><li><i class="mine"></i>'+L('我的座位','Mine')+'</li></ul></section>'+side()+'</div>'; }
function side(){ var d=dk(S.sel),s=state(d),z=Z[d.z],cost=bk.pay==='wallet'?bk.h*z.m:bk.h*z.p;
 var h='<aside class="lr-card"><small class="lr-k">'+zn(d.z)+'</small><h3>'+L('座位 ','Desk ')+d.id+'</h3><p class="lr-mut">'+[d.f.indexOf('win')>=0?L('靠窗','by the window'):'',d.f.indexOf('plug')>=0?L('有插座','socket'):'',d.f.indexOf('door')>=0?L('带门，可通话','closed door, calls OK'):L('请保持安静','keep it quiet')].filter(Boolean).join(' · ')+'</p><p class="lr-price">¥'+z.p+'<span>/'+L('小时','hour')+(z.m>1?' · '+L('时长包按 2 倍扣','wallet hours ×2'):'')+'</span></p>';
 if(s==='free'){ h+='<div class="lr-seg" role="group" aria-label="'+L('时长','Hours')+'">'+[1,2,3,4,6].map(function(n){ return '<button data-h="'+n+'" aria-pressed="'+(bk.h===n)+'">'+n+'h</button>'; }).join('')+'</div><div class="lr-seg" role="group" aria-label="'+L('付款方式','Payment')+'"><button data-pay="wallet" aria-pressed="'+(bk.pay==='wallet')+'">'+L('扣时长包','Wallet hours')+'</button><button data-pay="cash" aria-pressed="'+(bk.pay==='cash')+'">'+L('按小时付','Pay per hour')+'</button></div><p class="lr-sum">'+(bk.pay==='wallet'?L('扣 ','Uses ')+cost+L(' 小时 · 余 ',' h · wallet ')+S.wallet+'h':L('应付 ¥','Total ¥')+cost+L('（模拟支付）',' (simulated)'))+'</p><p class="lr-err" id="lrErr"></p><div class="lr-busy" id="lrBusy" hidden><i class="lr-spin"></i>'+L('正在开灯…','Switching the lamp on…')+'</div><button class="lr-b" data-act="take">'+L('坐这里','Take this desk')+'</button>'; }
 else if(s==='mine'||(s==='held'&&S.me&&S.me.seat===d.id)) h+='<p class="lr-ok">'+L('这是你的座位。','This is your desk.')+'</p><button class="lr-b o" data-view="mine">'+L('去我的座位','Go to my desk')+'</button>';
 else if(s==='over') h+='<p class="lr-warn">'+L('暂离已超时 ','Hold overdue by ')+Math.round((Date.now()-d.o.hold)/60e3)+L(' 分钟，等待管理员释放。',' min – waiting for staff to release it.')+'</p>';
 else if(s==='held') h+='<p class="lr-warn">'+L('暂离保留中，还剩 ','Held for ')+Math.ceil((d.o.hold-Date.now())/60e3)+L(' 分钟。',' more min.')+'</p>';
 else h+='<p class="lr-mut">'+L('有人在用，预计 ','Taken until about ')+d.o.t+L(' 离开。','.')+'</p>';
 return h+'</aside>'; }
function mine(){ var m=S.me;
 var h='<div class="lr-mine"><section class="lr-card lr-sess">';
 if(!m) h+='<h3>'+L('你现在没有座位','You have no desk right now')+'</h3><p class="lr-mut">'+L('去阅览室挑一张亮着暗灯的空桌。','Pick a dim, free desk in the room.')+'</p><button class="lr-b" data-view="room">'+L('去选座','Choose a desk')+'</button>';
 else { var over=Date.now()>m.end; h+='<small class="lr-k">'+zn(dk(m.seat).z)+' · '+m.seat+'</small><h3>'+(m.hold?L('暂离中，座位为你保留','Stepped out – desk held'):over?L('时间到了','Time is up'):L('剩余时间','Time left'))+'</h3><p class="lr-cd" data-cd="'+(m.hold?'hold':'end')+'">'+clock((m.hold||m.end)-Date.now())+'</p><p class="lr-mut">'+L('开始 ','Started ')+hhmm(m.start)+' · '+L('结束 ','ends ')+hhmm(m.end)+' · '+(m.pay==='wallet'?L('时长包','wallet'):L('按小时付','pay per hour'))+'</p>'
  +'<div class="lr-btns"><button class="lr-b" data-act="ext">'+L('续 1 小时','Add 1 hour')+'</button><button class="lr-b o" data-act="step">'+(m.hold?L('我回来了','I\'m back'):L('暂离 30 分钟','Step out 30 min'))+'</button><button class="lr-b o" data-act="end">'+L('提前结束','End now')+'</button></div><p class="lr-mut">'+L('提前结束会按未用满的整小时退回；暂离超过 30 分钟座位会被释放。','Ending early refunds unused whole hours; a hold longer than 30 minutes releases the desk.')+'</p>'; }
 h+='</section><section class="lr-card lr-pomo"><small class="lr-k">'+L('番茄钟','Pomodoro')+'</small><h3 id="lrPh">'+(pomo.ph==='work'?L('专注 25 分钟','Focus 25 min'):L('休息 5 分钟','Break 5 min'))+'</h3><p class="lr-cd sm" id="lrPomo">'+PX.mmss(pomo.left)+'</p><div class="lr-btns"><button class="lr-b" data-act="pomo">'+(pomo.run?L('暂停','Pause'):L('开始','Start'))+'</button><button class="lr-b o" data-act="pomoreset">'+L('重来','Reset')+'</button></div><p class="lr-mut">'+L('今天已完成 ','Done today: ')+S.pomo+L(' 个番茄',' pomodoros')+'</p></section>'
 +'<section class="lr-card"><small class="lr-k">'+L('时长包','Hours wallet')+'</small><h3>'+S.wallet+L(' 小时',' hours')+'</h3><p class="lr-mut">'+L('静音区、电脑区 1 小时扣 1 小时；独立舱扣 2 小时。','Quiet and laptop desks use 1 h per hour; pods use 2 h.')+'</p><div class="lr-busy" id="lrPBusy" hidden><i class="lr-spin"></i>'+L('支付处理中…','Processing payment…')+'</div><button class="lr-b o" data-act="pack">'+L('买 20 小时包 ¥128（模拟）','Buy 20 h for ¥128 (simulated)')+'</button></section></div>';
 return h; }
function admin(){ var rows=S.desks.filter(function(d){ return state(d)!=='free'; });
 return '<section class="lr-card lr-adm"><h3>'+L('管理员 · 在用座位','Staff · desks in use')+'</h3><p class="lr-mut">'+L('暂离超过 30 分钟的座位可以直接释放给别人。','Desks held longer than 30 minutes can be released.')+'</p><ul>'+rows.map(function(d){ var s=state(d); return '<li class="'+s+'"><b>'+d.id+'</b><span>'+zn(d.z)+'</span><span>'+{on:L('在用 · 至 ','In use · till ')+(d.o&&d.o.t),held:L('暂离保留','Held'),over:L('暂离超时 ','Hold overdue ')+(d.o&&d.o.hold?Math.round((Date.now()-d.o.hold)/60e3):0)+L(' 分钟',' min'),mine:L('你的座位','You')}[s]+'</span>'+(s==='over'?'<button class="lr-b" data-rel="'+d.id+'">'+L('释放','Release')+'</button>':'<span></span>')+'</li>'; }).join('')+'</ul><h3>'+L('使用记录','Usage log')+'</h3>'+(S.log.length?'<ul class="lr-log">'+S.log.slice().reverse().map(function(l){ return '<li><span>'+l.d+'</span><b>'+l.seat+'</b><span>'+l.h+'h</span><span>'+(l.pay==='wallet'?L('时长包 ','wallet ')+l.amt+'h':'¥'+l.amt)+'</span></li>'; }).join('')+'</ul>':'<p class="lr-mut">'+L('还没有记录。','No records yet.')+'</p>')+'<button class="lr-b o" data-act="csv">'+L('导出使用记录 CSV','Export usage CSV')+'</button></section>'; }
function paint(){ var tabs=[['room',L('阅览室','Room')],['mine',L('我的座位','My desk')],['admin',L('管理','Staff')]],used=S.desks.filter(function(d){ return state(d)!=='free'; }).length;
 $('#app').innerHTML=PX.ribbon(L('自习室、座位与支付均为虚构/模拟','Room, desks and payments are fictional / simulated'))+'<div class="lr-wrap"><header class="lr-h"><div><h1>LampRow</h1><p>'+L('关了大灯的自习室：亮着台灯的桌子有人，暗着的空着','The room with the big lights off: lit lamps are taken, dim ones are free')+'</p></div><nav class="lr-tabs" role="tablist">'+tabs.map(function(t){ return '<button role="tab" aria-selected="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +'<div class="lr-kpi"><div><small>'+L('在座','Desks in use')+'</small><b>'+used+'<span>/'+S.desks.length+'</span></b></div><div><small>'+L('空桌','Free')+'</small><b>'+(S.desks.length-used)+'</b></div><div><small>'+L('我的剩余','My time left')+'</small><b data-cd="kpi">'+(S.me?clock((S.me.hold||S.me.end)-Date.now()):'—')+'</b></div><div><small>'+L('时长包','Wallet')+'</small><b>'+S.wallet+'h</b></div></div>'
 +(S.view==='room'?room():S.view==='mine'?mine():admin())+'<footer class="lr-foot"><button class="lr-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></footer></div>'; }
function finish(refund){var m=S.me;if(!m)return 0;var z=Z[dk(m.seat).z],left=Math.min(m.h,Math.max(0,Math.floor((m.end-Date.now())/H))); if(refund&&left){ if(m.pay==='wallet') S.wallet+=left*z.m; } S.log.push({d:today(),seat:m.seat,h:m.h-(refund?left:0),pay:m.pay,refundHours:refund?left:0,refundAmount:refund&&m.pay==='cash'?left*z.p:0,refundWallet:refund&&m.pay==='wallet'?left*z.m:0,amt:m.pay==='wallet'?(m.h-(refund?left:0))*z.m:(m.h-(refund?left:0))*z.p}); S.me=null; return left; }
setInterval(function(){var m=S.me;if(m&&Date.now()>=m.end){finish(false);save();paint();PX.toast(L('时间到，座位已释放','Time is up; desk released'));return;}if(m&&m.hold&&Date.now()>=m.hold){ finish(true); save(); paint(); PX.toast(L('暂离超过 30 分钟，座位已释放','Held over 30 min – desk released')); return; }
 document.querySelectorAll('[data-cd]').forEach(function(e){ if(S.me) e.textContent=clock((S.me.hold||S.me.end)-Date.now()); });
 if(pomo.run){ pomo.left--; if(pomo.left<=0){ if(pomo.ph==='work'){ S.pomo++; save(); pomo.ph='brk'; pomo.left=5*60; PX.toast(L('完成一个番茄，休息一下','Pomodoro done – take a break')); } else { pomo.ph='work'; pomo.left=25*60; } if(S.view==='mine') paint(); } var p=$('#lrPomo'); if(p) p.textContent=PX.mmss(pomo.left); } },1000);
function pay(amt,cb,busy){ PX.confirm(L('模拟支付 ¥','Simulated payment ¥')+amt,L('不会产生真实扣款。','No real charge.'),L('确认','Confirm'),function(){ var bx=$('#'+busy); if(bx) bx.hidden=false; setTimeout(function(){ cb(); save(); paint(); PX.toast(L('支付成功（模拟）','Paid (simulated)')); },RM?0:700); }); }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-desk],[data-h],[data-pay],[data-rel],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,m=S.me;
 if(d.view) S.view=d.view;
 else if(d.desk) S.sel=d.desk;
 else if(d.h){ bk.h=+d.h; }
 else if(d.pay){ bk.pay=d.pay; }
 else if(d.rel){ var x=dk(d.rel); x.o=null; PX.toast(d.rel+L(' 已释放',' released')); }
 else if(d.act==='take'){ var t=dk(S.sel),z=Z[t.z],e=$('#lrErr');
  if(m){ e.textContent=L('你已经有座位 ','You already have desk ')+m.seat+L('，先在「我的座位」结束再换。',' – end it under My desk first.'); return; }
  var go=function(){ var n=Date.now(); S.me={seat:t.id,start:n,end:n+bk.h*H,hold:0,pay:bk.pay,h:bk.h}; S.view='mine'; };
  if(bk.pay==='wallet'){ if(S.wallet<bk.h*z.m){ e.textContent=L('时长包只剩 ','Wallet only has ')+S.wallet+L(' 小时，不够。可以买时长包或改为按小时付。',' h – buy a pack or pay per hour.'); return; } var bx=$('#lrBusy'); bx.hidden=false; b.disabled=true; setTimeout(function(){ S.wallet-=bk.h*z.m; go(); save(); paint(); PX.toast(L('灯亮了，开始计时','Lamp on – timer started')); },RM?0:700); return; }
  pay(bk.h*z.p,go,'lrBusy'); return; }
 else if(d.act==='ext'){ var z2=Z[dk(m.seat).z]; if(m.pay==='wallet'){ if(S.wallet<z2.m){ PX.toast(L('时长包不够，请先购买','Not enough wallet hours')); return; } S.wallet-=z2.m; m.end+=H; m.h++; PX.toast(L('已续 1 小时','Extended by 1 hour')); } else { pay(z2.p,function(){ m.end+=H; m.h++; },'lrPBusy'); return; } }
 else if(d.act==='step'){ m.hold=m.hold?0:Math.min(m.end,Date.now()+HOLD); PX.toast(m.hold?L('座位为你保留 30 分钟','Desk held for 30 minutes'):L('欢迎回来','Welcome back')); }
 else if(d.act==='end'){ var lf=Math.max(0,Math.floor((m.end-Date.now())/H)),z3=Z[dk(m.seat).z]; PX.confirm(L('提前结束？','End now?'),lf?(L('未用满的 ','Unused ')+lf+L(' 个整小时将退回',' whole hours will be refunded ')+(m.pay==='wallet'?L('时长包（'+lf*z3.m+' 小时）。','to the wallet ('+lf*z3.m+' h).'):L('（¥'+lf*z3.p+'，模拟）。','(¥'+lf*z3.p+', simulated).'))):L('剩余不足 1 小时，不退款。','Less than an hour left – no refund.'),L('结束','End'),function(){ finish(true); S.view='room'; save(); paint(); PX.toast(L('已结束，灯关了','Ended – lamp off')); },true); return; }
 else if(d.act==='pomo'){ pomo.run=!pomo.run; }
 else if(d.act==='pomoreset'){ pomo={ph:'work',left:25*60,run:false}; }
 else if(d.act==='pack'){ pay(128,function(){ S.wallet+=20; S.log.push({d:today(),seat:'—',h:20,pay:'cash',amt:128}); },'lrPBusy'); return; }
 else if(d.act==='csv'){ PX.csv('lamprow-usage.csv',[[L('日期','Date'),L('座位','Desk'),L('小时','Hours'),L('付款','Payment'),L('金额','Amount'),L('退回整小时','Refunded whole hours'),L('退款金额','Refund amount'),L('退回时长包','Wallet hours refunded')]].concat(S.log.map(function(l){ return [l.d,l.seat,l.h,l.pay==='wallet'?L('时长包','wallet'):L('按小时','cash'),l.pay==='wallet'?l.amt+'h':'¥'+l.amt,l.refundHours||0,l.refundAmount||0,l.refundWallet||0]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('座位、时长包和记录回到示例。','Desks, wallet and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); pomo={ph:'work',left:25*60,run:false}; paint(); },true); return; }
 else return; save(); var y=window.scrollY; paint(); window.scrollTo(0,y); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
