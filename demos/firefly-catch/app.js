/* FireflyHold — fireflies can only be caught by holding still on one for two seconds; let go early and it drifts off.
   Fake phone pings pop up now and then: tapping one scatters a caught firefly, ignoring it counts as a win.
   Closing the jar saves the round. Fictional notifications; nothing real is read. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var PINGS=[LL('群消息：今晚谁有空？','Group chat: anyone free tonight?'),LL('购物 App：限时 3 折','Shopping app: 70% off, now'),LL('短视频：你关注的人更新了','Video app: someone you follow posted'),LL('邮件：周报提醒','Mail: weekly report reminder')];
function seed(){ return {run:null,log:[{c:6,ig:3,tap:1,d:'2026-10-20'},{c:9,ig:4,tap:0,d:'2026-10-21'}]}; }
var st=PX.store('fireflyhold',seed,1),S=st.s; function save(){ st.save(); }
var flies=[],hold=null,pingT=null,ping=null,pingHide=null;
function spawn(){ flies=[]; for(var i=0;i<5;i++) flies.push({x:12+Math.random()*76,y:18+Math.random()*64,id:PX.uid()}); }
function paint(){ stopHold(); var r=S.run;
 $('#app').innerHTML=PX.ribbon(L('通知都是假的演示文字，不会读取你的手机','Notifications are fake demo text; nothing on your phone is read'))+'<div class="ff-wrap"><header class="ff-h"><h1>FireflyHold</h1><p>'+L('按住一只萤火虫不动，数两秒它才进罐子；手一松它就飞走。时不时会弹出“手机通知”，点了会放跑一只，忍住不点就算赢一次。','Hold still on a firefly for two seconds to jar it; let go early and it drifts away. Fake phone pings pop up now and then: tap one and a firefly escapes, ignore it and you win that round.')+'</p></header>'
 +'<div class="ff-kpi"><div><b>'+(r?r.c:0)+'</b><span>'+L('罐里萤火虫','In the jar')+'</span></div><div><b>'+(r?r.ig:0)+'</b><span>'+L('忍住没点','Pings ignored')+'</span></div><div><b>'+S.log.reduce(function(m,x){ return Math.max(m,x.c); },0)+'</b><span>'+L('最好一晚','Best night')+'</span></div></div>'
 +'<div class="ff-main"><section class="ff-card"><div class="ff-field" id="field" aria-label="'+L('萤火虫草地','Firefly meadow')+'">'+(r?flies.map(function(f){ return '<button class="ff-fly" data-fly="'+f.id+'" style="left:'+f.x+'%;top:'+f.y+'%" aria-label="'+L('按住两秒捉住','Hold two seconds to catch')+'"></button>'; }).join('')+(ping?'<button class="ff-ping" data-act="ping">'+T(ping)+'</button>':''):'<p class="ff-note" style="color:#FDE68A;padding:24px">'+L('打开罐子，萤火虫就会出来。','Open the jar and the fireflies come out.')+'</p>')+'</div>'
 +'<div class="ff-row">'+(r?'<button class="ff-b" data-act="end">'+L('盖上罐子','Close the jar')+'</button>':'<button class="ff-b" data-act="start">'+L('打开罐子','Open the jar')+'</button>')+'</div>'+(S.err?'<p class="ff-err" role="alert">'+T(S.err)+'</p>':'')+'<p class="ff-jar">'+(r?L('点了通知 '+r.tap+' 次，放跑 '+r.lost+' 只','Pings tapped '+r.tap+' · fireflies lost '+r.lost):'')+'</p></section>'
 +'<section class="ff-card"><h2>'+L('每晚的罐子','Jars by night')+'</h2>'+(S.log.length?'<ol class="ff-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+x.d+' · '+L(x.c+' 只',x.c+(x.c===1?' firefly':' fireflies'))+'</b><span>'+L('忍住 '+x.ig+' 条通知 · 点了 '+x.tap+' 条','ignored '+x.ig+' pings · tapped '+x.tap)+'</span></li>'; }).join('')+'</ol>':'<p class="ff-note">'+L('还没有罐子，今晚捉一次吧。','No jars yet — catch some tonight.')+'</p>')+'</section></div>'
 +'<div class="ff-foot"><button class="ff-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="ff-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
// Pings change only their own element and counters, never the held firefly.
function paintPing(){var field=$('#field'),old=$('.ff-ping');if(old)old.remove();if(field&&ping&&S.run){var button=document.createElement('button');button.className='ff-ping';button.dataset.act='ping';button.textContent=T(ping);field.appendChild(button);}var counters=document.querySelectorAll('.ff-kpi b');if(S.run&&counters.length>=2){counters[0].textContent=S.run.c;counters[1].textContent=S.run.ig;}}
function schedule(){ clearTimeout(pingT); if(!S.run) return; pingT=setTimeout(function(){ if(!S.run) return; ping=PINGS[Math.floor(Math.random()*PINGS.length)]; paintPing();
  clearTimeout(pingHide); pingHide=setTimeout(function(){ if(ping&&S.run){ ping=null; S.run.ig++; save(); paintPing(); } schedule(); },4000); },5000); }
function stopHold(){ if(hold){ clearTimeout(hold.t); var el=$('[data-fly="'+hold.id+'"]'); if(el){el.classList.remove('hold');if(el.hasPointerCapture&&el.hasPointerCapture(hold.pointer)){try{el.releasePointerCapture(hold.pointer);}catch(e){}}} hold=null; } }
function startHold(id,event){ if(hold) return; var el=$('[data-fly="'+id+'"]'); if(!el) return; el.classList.add('hold');if(event&&el.setPointerCapture){try{el.setPointerCapture(event.pointerId);}catch(e){}}
 hold={id:id,pointer:event&&event.pointerId,x:event&&event.clientX,y:event&&event.clientY,t:setTimeout(function(){ hold=null; if(!S.run) return; S.run.c++; flies=flies.filter(function(f){ return f.id!==id; }); if(!flies.length) spawn(); save(); paint(); PX.toast(L('进罐子了','Into the jar')); },2000)}; }
document.addEventListener('pointerdown',function(e){ var f=e.target.closest('[data-fly]'); if(f&&S.run&&e.button===0&&e.isPrimary!==false&&!PX.isModalOpen()){ e.preventDefault(); startHold(f.dataset.fly,e); } });
function endPointer(e){ if(hold&&hold.pointer===e.pointerId) stopHold(); }
document.addEventListener('pointerup',endPointer); document.addEventListener('pointercancel',endPointer);
document.addEventListener('pointermove',function(e){ if(hold&&hold.pointer===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>5) stopHold(); });
window.addEventListener('blur',stopHold);
document.addEventListener('visibilitychange',function(){ if(document.hidden) stopHold(); });
document.addEventListener('pointerout',function(e){ if(hold&&e.target.closest&&e.target.closest('[data-fly]')) stopHold(); });
document.addEventListener('keydown',function(e){ var f=e.target.closest&&e.target.closest('[data-fly]'); if(f&&(e.key===' '||e.key==='Enter')&&!e.repeat&&S.run&&!PX.isModalOpen()){ e.preventDefault(); startHold(f.dataset.fly); } });
document.addEventListener('keyup',function(e){ if((e.key===' '||e.key==='Enter')&&hold&&hold.pointer===undefined) stopHold(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='start'){ S.err=null; S.run={c:0,ig:0,tap:0,lost:0}; spawn(); ping=null; save(); paint(); schedule(); return; }
 if(d.act==='ping'){ ping=null; clearTimeout(pingHide); S.run.tap++; if(S.run.c>0){ S.run.c--; S.run.lost++; } save(); paint(); PX.toast(L('分心了，飞走一只','Distracted — one flew off')); schedule(); return; }
 if(d.act==='end'){ stopHold(); if(!S.run.c&&!S.run.tap){ S.err=LL('一只都还没捉到：按住一只两秒再盖罐子','Nothing caught yet: hold one for two seconds before closing'); paint(); return; } S.err=null; clearTimeout(pingT); clearTimeout(pingHide); ping=null; var r=S.run; S.log.push({c:r.c,ig:r.ig,tap:r.tap,d:PX.today()}); S.run=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('日期','Date'),L('捉到','Caught'),L('忍住的通知','Pings ignored'),L('点了的通知','Pings tapped')]]; S.log.forEach(function(x){ rows.push([x.d,x.c,x.ig,x.tap]); }); PX.csv('fireflyhold-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('罐子记录回到示例。','The jar log returns to the sample.'),L('恢复','Restore'),function(){ stopHold(); clearTimeout(pingT); clearTimeout(pingHide); ping=null; S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); });
if(S.run){ spawn(); schedule(); } paint();
})();
