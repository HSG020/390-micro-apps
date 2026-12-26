/* SteepSlow — for dating-app burnout. Only three cups fit on the tray: each active conversation is a cup whose tea cools
   with the days since the last message. Others wait on a stack of saucers until a cup is cleared. Close a chat kindly with a
   copy-only line, suggest meeting, and open the app only inside a weekly window after a short energy check.
   Matches, apps and messages are fictional; nothing connects to a dating app or sends anything. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,DAY=864e5,MAX=3;
var DAYS=[LL('周一','Mon'),LL('周二','Tue'),LL('周三','Wed'),LL('周四','Thu'),LL('周五','Fri'),LL('周六','Sat'),LL('周日','Sun')];
function clockNow(){return typeof S!=='undefined'&&S&&S.demoNow!=null?S.demoNow:Date.now();}
function today(t){var d=new Date(t==null?clockNow():t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function windowOpen(){var now=new Date(clockNow()),parts=S.win.t.split(':'),min=now.getHours()*60+now.getMinutes(),start=+parts[0]*60+(+parts[1]),weekday=(now.getDay()+6)%7;return ((weekday-S.win.d+7)%7*1440+min-start+10080)%10080<30;}
function weekKey(){var d=new Date(clockNow());d.setDate(d.getDate()-(d.getDay()+6)%7);return today(d);}
function record(c,kind){S.messages=S.messages||[];S.messages.push({n:c.n,dt:today(),kind:kind,e:c.e});}
function seed(){ return {view:'tray',sel:'c1',err:null,win:{d:5,t:'20:00'},chk:null,
 cups:[{id:'c1',n:LL('阿澈','Che'),app:'App A',last:'2026-10-20',who:'them',e:4,st:'cup',note:LL('都喜欢爬山','Both into hiking')},{id:'c2',n:LL('Mia','Mia'),app:'App B',last:'2026-10-16',who:'me',e:3,st:'cup',note:LL('聊得有点像面试','Feels a bit like an interview')},{id:'c3',n:LL('小林','Lin'),app:'App A',last:'2026-10-10',who:'me',e:2,st:'cup',note:LL('',''),},
 {id:'c4',n:LL('Sam','Sam'),app:'App C',last:'2026-10-19',who:'them',e:3,st:'wait',note:LL('',''),},{id:'c5',n:LL('一一','Yiyi'),app:'App B',last:'2026-10-18',who:'them',e:3,st:'wait',note:LL('',''),}],
 hist:[{n:LL('Leo','Leo'),how:'close',dt:'2026-10-05'},{n:LL('苏苏','Susu'),how:'met',dt:'2026-09-27'}],
 en:[{w:'09-29',v:2},{w:'10-06',v:2},{w:'10-13',v:3},{w:'10-20',v:3}]}; }
var st=PX.store('steepslow',seed,1),S=st.s; function save(){ st.save(); }
var checkTimer=null;
function cancelCheck(){ if(checkTimer!==null){ clearTimeout(checkTimer); checkTimer=null; } }
var ERR={n:LL('称呼 1–12 个字。','Name: 1–12 characters.'),t:LL('时间格式 HH:MM。','Time must be HH:MM.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="ss-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function C(id){ return S.cups.filter(function(c){ return c.id===id; })[0]; }
function age(c){ return Math.round((Date.parse(today())-Date.parse(c.last))/DAY); }
function temp(c){ var a=age(c); return a<=1?'hot':a<=4?'warm':a<=8?'cool':'cold'; }
var TEMP={hot:LL('正热','Hot'),warm:LL('温的','Warm'),cool:LL('快凉了','Cooling'),cold:LL('凉了','Gone cold')};
var LINES={close:LL('和你聊天挺开心的，不过我感觉我们不太合适，就不耽误你啦，祝你遇到对的人！','I’ve enjoyed chatting, but I don’t think we’re quite a match, so I won’t take up more of your time. Wishing you the best!'),meet:LL('聊得挺投缘的，这周末要不要一起喝杯咖啡？找个白天、人多的地方就好。','I’m enjoying this — fancy a coffee this weekend? Somewhere busy in the daytime works for me.')};
function cups(){ var on=S.cups.filter(function(c){ return c.st==='cup'; });
 var slots=''; for(var i=0;i<MAX;i++){ var c=on[i]; if(!c){ slots+='<div class="ss-slot empty"><span>'+L('空位','Free')+'</span></div>'; continue; } var tp=temp(c);
  slots+='<button class="ss-slot '+tp+(S.sel===c.id?' sel':'')+'" data-sel="'+c.id+'" style="--i:'+i+'"><span class="ss-steam"><i></i><i></i><i></i></span><span class="ss-cup"><span class="ss-tea"></span></span><b>'+esc(T(c.n))+'</b><small>'+T(TEMP[tp])+' · '+age(c)+L(' 天',' d')+'</small></button>'; }
 var w=S.cups.filter(function(c){ return c.st==='wait'; });
 return '<div class="ss-tray">'+slots+'</div><div class="ss-saucers"><div class="ss-stack">'+w.map(function(c,i){ return '<span style="--i:'+i+'"></span>'; }).join('')+'</div><div><b>'+L('茶托上排队：','Waiting on saucers: ')+w.length+'</b><p>'+(w.length?w.map(function(c){ return esc(T(c.n)); }).join(L('、',', ')):L('没人在等','No one waiting'))+'</p>'+(w.length&&on.length<MAX?'<button class="ss-b o" data-act="pour">'+L('倒一杯给 ','Pour a cup for ')+esc(T(w[0].n))+'</button>':w.length?'<p class="ss-mut">'+L('托盘最多 3 杯。先清掉一杯，才能倒新的。','The tray holds three cups. Clear one before pouring another.')+'</p>':'')+'</div></div>'; }
function cupCard(){ var c=C(S.sel); if(!c||c.st!=='cup') return '<section class="ss-card"><p class="ss-mut">'+L('点托盘上的一杯茶。','Tap a cup on the tray.')+'</p></section>'; var tp=temp(c),stale=age(c)>=5;
 return '<section class="ss-card"><p class="ss-tp '+tp+'">'+T(TEMP[tp])+'</p><h2>'+esc(T(c.n))+' <small>'+c.app+'</small></h2><p class="ss-meta">'+L('最后一条：','Last message: ')+c.last+' · '+(c.who==='me'?L('我发的','from me'):L('TA 发的','from them'))+(T(c.note)?' · '+esc(T(c.note)):'')+'</p>'
 +'<div class="ss-en"><span>'+L('聊完的感觉','How it leaves me')+'</span>'+[1,2,3,4,5].map(function(v){ return '<button class="ss-dot'+(c.e>=v?' on':'')+'" data-e="'+v+'" aria-label="'+v+'"></button>'; }).join('')+'</div>'
 +(stale?'<p class="ss-hint">'+L('已经 '+age(c)+' 天没动静。可以体面地收掉这杯，给别的茶腾位置。','No movement for '+age(c)+' days. You can clear this cup kindly and make room.')+'</p>':'')
 +'<div class="ss-acts"><button class="ss-b" data-do="me">'+L('我回了','I replied')+'</button><button class="ss-b o" data-do="them">'+L('TA 回了','They replied')+'</button><button class="ss-b o" data-do="meet">'+L('提议见面','Suggest meeting')+'</button><button class="ss-b o warn" data-do="close">'+L('体面结束','Close kindly')+'</button></div>'
 +(S.line?'<div class="ss-line"><p>'+T(LINES[S.line])+'</p><button class="ss-b" data-act="copy">'+L('复制这句话','Copy this line')+'</button>'+(S.line==='close'?'<button class="ss-lk" data-act="wash">'+L('发完了，收杯','Sent it — clear the cup')+'</button>':'<button class="ss-lk" data-act="met">'+L('约成了，记一笔','It’s on — log it')+'</button>')+'</div>':'')+'</section>'; }
function addCard(){ return '<section class="ss-card"><h3>'+L('新配对放进茶托','Add a new match to the saucers')+'</h3><form id="ssA" class="ss-row" novalidate><label>'+L('称呼','Name')+'<input id="aN" maxlength="20"></label><label>App<select id="aP"><option>App A</option><option>App B</option><option>App C</option></select></label><button class="ss-b">'+L('放进茶托','Add')+'</button></form>'+errP(['n'])+'</section>'; }
function win(){ var w=S.win,ok=S.chk&&S.chk.v>=3&&windowOpen();
 return '<div class="ss-win"><section class="ss-card"><h2>'+L('每周一个刷 App 时段','One app window a week')+'</h2><p class="ss-mut">'+L('有交友 App 把使用限制在每周一天，就是为了对抗刷到麻木。选一个你状态好的时段。','Some dating apps limit use to one day a week to fight swipe fatigue. Pick a slot when you feel good.')+'</p><form id="ssW" class="ss-row" novalidate><label>'+L('星期','Day')+'<select id="wD">'+DAYS.map(function(d,i){ return '<option value="'+i+'"'+(i===w.d?' selected':'')+'>'+T(d)+'</option>'; }).join('')+'</select></label><label>'+L('开始时间（30 分钟）','Start (30 min)')+'<input id="wT" value="'+w.t+'" maxlength="5"></label><button class="ss-b o">'+L('保存','Save')+'</button></form>'+errP(['t'])+'<p class="ss-next">'+L('下次时段：','Next window: ')+'<b>'+T(DAYS[w.d])+' '+w.t+'</b></p><p class="ss-mut" data-demo-clock>'+L('当前检查时间：','Checking time: ')+new Date(clockNow()).toLocaleString()+(S.demoNow!=null?L('（演示时间）',' (demo time)'):'')+'</p><button class="ss-b o" data-act="demo-window">'+L('演示：进入本周30分钟时段','Demo: enter this week’s 30-minute window')+'</button><button class="ss-b o" data-act="demo-end">'+L('演示：快进31分钟','Demo: skip 31 minutes')+'</button><button class="ss-lk" data-act="real-time">'+L('恢复真实时间','Use real time')+'</button></section>'
 +'<section class="ss-card"><h2>'+L('现在想刷？先泡一杯','Want to swipe now? Steep first')+'</h2><form id="ssK" class="ss-row" novalidate><label>'+L('现在的精力（1–5）','Energy right now (1–5)')+'<input id="kV" type="range" min="1" max="5" value="'+(S.chk?S.chk.v:3)+'"></label><label class="ss-ck"><input type="checkbox" id="kA"'+(S.chk&&S.chk.a?' checked':'')+'> '+L('托盘上的人我都回了','I’ve replied to everyone on the tray')+'</label><button class="ss-b" id="ssKb">'+L('检查一下','Check')+'</button></form>'
 +(S.chk?'<p class="ss-verdict '+(ok&&S.chk.a?'go':'rest')+'">'+(!windowOpen()?L('现在不在每周30分钟时段内，先留到预约时间。','Outside your weekly 30-minute window; save it for the planned time.'):ok&&S.chk.a?L('状态不错，去吧——记得只开 30 分钟。','You’re good to go — keep it to 30 minutes.'):!S.chk.a?L('先把托盘上的茶照顾好，再看新的。','Look after the cups on the tray before new ones.'):L('今天有点累。泡杯真茶，留到 ','You’re running low. Have a real cup of tea and save it for ')+(ok?'':T(DAYS[w.d])+' '+w.t+L(' 吧。','.')))+'</p>':'')+'</section>'
 +'<section class="ss-card"><h2>'+L('每周精力','Weekly energy')+'</h2><div class="ss-bars">'+S.en.map(function(x){ return '<div><i style="height:'+x.v*20+'%"></i><span>'+x.w+'</span></div>'; }).join('')+'</div></section></div>'; }
function histV(){ return '<section class="ss-card wide"><h2>'+L('洗过的杯子','Washed cups')+'</h2>'+(S.hist.length?'<ul class="ss-hist">'+S.hist.slice().reverse().map(function(h){ return '<li><b>'+esc(T(h.n))+'</b> · '+(h.how==='met'?L('约见了','Met up'):L('体面结束','Closed kindly'))+' · '+h.dt+'</li>'; }).join('')+'</ul>':'<p class="ss-mut">'+L('还没有。','None yet.')+'</p>')+'</section>'; }
function paint(){ var tabs=[['tray',L('茶盘','Tray')],['win',L('时段与精力','Window & energy')],['hist',L('记录','History')]];
 $('#app').innerHTML=PX.ribbon(L('配对、App 与消息虚构；不连接任何交友软件','Matches, apps and messages are fictional; no dating app is connected'))+'<div class="ss-wrap"><header class="ss-h"><div><h1>SteepSlow</h1><p>'+L('一次只泡三杯茶，聊天也是','Three cups at a time — chats too')+'</p></div><nav class="ss-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='win'?win():S.view==='hist'?histV():'<div class="ss-main"><div class="ss-stage">'+cups()+'</div><div class="ss-side">'+cupCard()+addCard()+'</div></div>')+'<div class="ss-foot"><button class="ss-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ss-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ e.preventDefault(); var f=e.target; S.err=null;
 if(f.id==='ssA'){ var n=$('#aN').value.trim(); if(!n||Array.from(n).length>12) S.err='n'; else { S.cups.push({id:PX.uid('c'),n:n,app:$('#aP').value,last:today(),who:'them',e:3,st:'wait',note:''}); PX.toast(L('放进茶托排队','Added to the saucers')); } }
 else if(f.id==='ssW'){ var t=$('#wT').value.trim(); if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) S.err='t'; else { S.win={d:+$('#wD').value,t:t}; PX.toast(L('时段已保存','Window saved')); } }
 else if(f.id==='ssK'){ cancelCheck(); var b=$('#ssKb'); b.classList.add('ld'); b.disabled=true; var v=+$('#kV').value,a=$('#kA').checked,checkState=S;
  var timer=setTimeout(function(){
   // A reset or a newer check must invalidate this result before it can save.
   if(checkTimer!==timer||S!==checkState||st.s!==checkState) return;
   checkTimer=null; S.chk={v:v,a:a?1:0}; var key=weekKey(),last=S.en.filter(function(x){return x.w===key;})[0];if(last)last.v=v;else S.en.push({w:key,v:v}); save(); paint();
  },700); checkTimer=timer; return; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sel],[data-do],[data-e]'); if(!t) return; var d=t.dataset; S.err=null;
 if(d.view){ S.view=d.view; S.line=null; }
 else if(d.act==='demo-window'){var sim=new Date();sim.setDate(sim.getDate()+(S.win.d-(sim.getDay()+6)%7+7)%7);var hm=S.win.t.split(':');sim.setHours(+hm[0],+hm[1],0,0);S.demoNow=sim.getTime();}
 else if(d.act==='demo-end'){S.demoNow=clockNow()+31*60000;}
 else if(d.act==='real-time'){S.demoNow=null;}
 else if(d.sel){ S.sel=d.sel; S.line=null; }
 else if(d.e){var rated=C(S.sel);rated.e=+d.e;record(rated,'energy');}
 else if(d.do){ var c=C(S.sel); if(d.do==='me'||d.do==='them'){ c.last=today(); c.who=d.do;record(c,d.do);S.line=null; PX.toast(L('茶又热了','The tea’s warm again')); } else S.line=d.do; }
 else if(d.act==='copy'){ PX.copy(T(LINES[S.line]),function(){PX.toast(L('已复制，由你自己发送','Copied — send it yourself'));}); return; }
 else if(d.act==='wash'||d.act==='met'){ var c2=C(S.sel); c2.st='done'; S.hist.push({n:c2.n,how:d.act==='met'?'met':'close',dt:today()}); S.line=null; S.sel=(S.cups.filter(function(x){ return x.st==='cup'; })[0]||{}).id; PX.toast(d.act==='met'?L('祝见面顺利，白天、人多的地方更安心','Have a good one — daytime and busy places are safer'):L('杯子洗好了，托盘空出一个位置','Cup washed — there’s room on the tray')); }
 else if(d.act==='pour'){ var w=S.cups.filter(function(x){ return x.st==='wait'; })[0]; if(w&&S.cups.filter(function(x){ return x.st==='cup'; }).length<MAX){ w.st='cup'; w.last=today(); S.sel=w.id; } }
 else if(d.act==='csv'){ PX.csv('steepslow.csv',[[L('称呼','Name'),'App',L('状态','Status'),L('最后消息','Last message'),L('谁发的','From'),L('温度','Temperature'),L('聊完感觉','Energy')]].concat(S.cups.map(function(c){ return [T(c.n),c.app,c.st==='cup'?L('托盘上','On tray'):c.st==='wait'?L('排队','Waiting'):L('已结束','Closed'),c.last,c.who==='me'?L('我','Me'):L('TA','Them'),T(TEMP[temp(c)]),c.e]; })).concat((S.messages||[]).map(function(m){return [L('消息记录','Message log'),T(m.n),m.dt,m.kind,m.e,'',''];})).concat(S.hist.map(function(h){return [T(h.n),'',h.how==='met'?L('约见了','Meeting arranged'):L('体面结束','Closed kindly'),h.dt,'','',''];})).concat(S.en.map(function(e){return [L('每周精力','Weekly energy'),e.w,e.v,'','','',''];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('茶盘、时段和记录回到示例。','Tray, window and history return to the sample.'),L('恢复','Restore'),function(){ cancelCheck(); S=st.reset(); S.line=null; paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
