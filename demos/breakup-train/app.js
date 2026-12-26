/* ByeTrain — getting over a breakup as a slow train journey. Your paper ticket counts days since the breakup; the line
   runs through five stations (Shock, Missing, Anger, Acceptance, New life). Each evening punch the ticket: mood 1–5
   and whether you checked their profile or messaged them. The train moves on to the next station once enough days
   have passed AND the no-contact streak is long enough. Unload luggage (gifts, photos, chat logs) by deciding to box
   it up, give it back or let it go, and write unsent letters that stay on this device. Timeline log and CSV. All data is
   fictional sample data; this is not counselling. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var STA=[{n:LL('震惊站','Shock'),d:0,s:0,tip:LL('先照顾好吃饭和睡觉，别的都可以慢慢来。','Eat and sleep first; everything else can wait.')},{n:LL('想念站','Missing'),d:7,s:3,tip:LL('想念是正常的。想联系时先写进“不寄出的信”。','Missing them is normal. When you want to reach out, write an unsent letter instead.')},{n:LL('愤怒站','Anger'),d:21,s:7,tip:LL('生气说明你在重新看清这段关系，找个安全的方式发泄。','Anger means you’re seeing things clearly; vent it somewhere safe.')},{n:LL('接受站','Acceptance'),d:45,s:14,tip:LL('回忆还在，但已经不刺痛。把空出来的时间给自己。','The memories stay but stop stinging. Give the freed-up time to yourself.')},{n:LL('新生活站','New life'),d:90,s:21,tip:LL('到站了。这趟车可以随时再坐，也可以下车走走。','You’ve arrived. You can ride again any time, or step off and walk.')}];
var FATE={box:LL('装箱收好','Boxed up'),back:LL('还给对方','Given back'),go:LL('放下了','Let go')};
var MOOD=['😞','🙁','😐','🙂','😄'];
var D=864e5;
function seed(){ var s=Date.now()-26*D,p=[]; for(var i=25;i>=1;i--) p.push({d:Date.now()-i*D,m:Math.min(5,1+Math.floor((25-i)/6)+(i%3===0?1:0)),c:i>17&&i%2===0});
 return {view:'line',err:null,start:s,sta:2,punch:p,
 bag:[{id:'b1',n:LL('一起拍的拍立得','Polaroids we took'),st:null},{id:'b2',n:LL('他送的围巾','The scarf they gave me'),st:null},{id:'b3',n:LL('聊天记录截图','Chat screenshots'),st:'go'},{id:'b4',n:LL('演唱会票根','Concert stubs'),st:null}],
 letters:[{id:'l1',d:Date.now()-9*D,t:LL('其实我只是想问你过得好不好。写完就好了。','I only wanted to ask if you’re OK. Writing it is enough.')}]}; }
var st=PX.store('byetrain',seed,1),S=st.s; function save(){ st.save(); }
var ERR={m:LL('请选今天的心情','Pick today’s mood'),c:LL('请回答今天有没有联系或偷看','Say whether you made contact or checked'),b:LL('名称需 1–16 个字','Name must be 1–16 characters'),l:LL('信需 2–200 个字','Letter must be 2–200 characters'),dup:LL('今天已经打过孔了','Today’s ticket is already punched')};
function err(k){ return S.err&&k.split(' ').indexOf(S.err)>=0?'<p class="bt-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function days(){ return Math.floor((Date.now()-S.start)/D); }
function streak(){ var n=0,expected=new Date();expected.setHours(0,0,0,0);var latest=S.punch[S.punch.length-1];if(!latest)return 0;if(day(latest.d)!==day(expected)){expected.setDate(expected.getDate()-1);}for(var i=S.punch.length-1;i>=0;i--){var p=S.punch[i];if(p.c||day(p.d)!==day(expected))break;n++;expected.setDate(expected.getDate()-1);}return n; }

function day(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function punchedToday(){ return S.punch.length&&day(S.punch[S.punch.length-1].d)===day(Date.now()); }
function canGo(){ var n=STA[S.sta+1]; return n&&days()>=n.d&&streak()>=n.s; }
function line(){ var cur=STA[S.sta],nx=STA[S.sta+1];
 return '<section class="bt-line" aria-label="'+L('线路图','Route map')+'"><div class="bt-track">'+STA.map(function(s,i){ return '<div class="bt-st'+(i<S.sta?' past':i===S.sta?' here':'')+'"><span class="bt-dot">'+(i===S.sta?'🚃':'')+'</span><b>'+T(s.n)+'</b><small>'+(i?L('第 ','Day ')+s.d+L(' 天 · 断联 ',' · ')+s.s+L(' 天',' days no contact'):L('出发','Departure'))+'</small></div>'; }).join('')+'</div>'
 +'<div class="bt-now"><p><b>'+L('本站：','Now at: ')+T(cur.n)+'</b> '+T(cur.tip)+'</p>'+(nx?'<p class="bt-note">'+L('下一站 ','Next stop ')+T(nx.n)+L('：需要满 ',': needs ')+nx.d+L(' 天（现在 ',' days (now ')+days()+L('）且连续断联 ',') and a no-contact streak of ')+nx.s+L(' 天（现在 ',' (now ')+streak()+L('）',')')+'</p><button class="bt-b" data-act="go" '+(canGo()?'':'disabled')+'>'+L('发车去 ','Depart for ')+T(nx.n)+'</button>':'<p class="bt-note">'+L('终点到了。','End of the line.')+'</p>')+'</div></section>'; }
function ticket(){ var p=S.punch.slice(-14);
 return '<section class="bt-tk"><div class="bt-tkh"><span>'+L('单程 · 慢车','Single · slow train')+'</span><b>No. '+String(days()).padStart(4,'0')+'</b></div><div class="bt-tkb"><div><small>'+L('自','From')+'</small><b>'+L('分手那天','Breakup day')+'</b><small>'+day(S.start)+'</small></div><div class="bt-arr">→</div><div><small>'+L('至','To')+'</small><b>'+L('新生活','New life')+'</b><small>'+L('第 ','Day ')+days()+L(' 天','')+'</small></div></div><div class="bt-holes">'+p.map(function(x){ return '<span class="'+(x.c?'c':'')+'" title="'+day(x.d)+'">'+MOOD[x.m-1]+'</span>'; }).join('')+'</div><p class="bt-note">'+L('连续断联 ','No-contact streak ')+'<b>'+streak()+'</b>'+L(' 天 · 红孔 = 那天联系或偷看了',' days · red hole = contacted or checked that day')+'</p>'
 +(punchedToday()?'<p class="bt-done">'+L('今天的票已经打过孔了。明天见。','Today is punched. See you tomorrow.')+'</p>':'<form id="btP" class="bt-form"><div class="bt-moods">'+MOOD.map(function(m,i){ return '<label><input type="radio" name="m" value="'+(i+1)+'"><span>'+m+'</span></label>'; }).join('')+'</div><div class="bt-yn"><label><input type="radio" name="c" value="0"> '+L('今天没联系、没偷看','No contact, no checking')+'</label><label><input type="radio" name="c" value="1"> '+L('联系了或偷看了','Contacted or checked')+'</label></div>'+err('m c')+'<button class="bt-b">'+L('打孔','Punch the ticket')+'</button></form>')+'</section>'; }
function bag(){ return '<section class="bt-card"><h2>'+L('行李架','Luggage rack')+'</h2>'+(S.bag.length?'<ul class="bt-bag">'+S.bag.map(function(x){ return '<li class="'+(x.st?'done':'')+'"><span class="bt-case">🧳</span><b>'+esc(T(x.n))+'</b>'+(x.st?'<em>'+T(FATE[x.st])+'</em><button class="bt-lk" data-undo="'+x.id+'">'+L('撤销','Undo')+'</button>':'<span class="bt-ops">'+Object.keys(FATE).map(function(f){ return '<button class="bt-chip" data-fate="'+f+'" data-id="'+x.id+'">'+T(FATE[f])+'</button>'; }).join('')+'</span>')+'</li>'; }).join('')+'</ul>':'<p class="bt-empty">'+L('行李架是空的。','The rack is empty.')+'</p>')+'<form id="btB" class="bt-row"><input id="bN" maxlength="16" placeholder="'+L('还放在身边的东西','Something still around you')+'" aria-label="'+L('物品','Item')+'"><button class="bt-b o">'+L('放上行李架','Put on the rack')+'</button></form>'+err('b')+'</section>'; }
function letters(){ return '<section class="bt-card"><h2>'+L('不寄出的信','Unsent letters')+'</h2><p class="bt-note">'+L('想联系的时候写在这里。只存在这台设备上，不会发给任何人。','Write here when you want to reach out. It stays on this device and is never sent.')+'</p><form id="btL" class="bt-col"><textarea id="lT" maxlength="200" rows="3" aria-label="'+L('信','Letter')+'"></textarea>'+err('l')+'<button class="bt-b o">'+L('写完，折起来','Fold it away')+'</button></form>'+(S.letters.length?'<ul class="bt-lt">'+S.letters.map(function(x){ return '<li><time>'+day(x.d)+'</time><p>'+esc(T(x.t))+'</p><button class="bt-lk" data-dl="'+x.id+'">'+L('撕掉','Tear up')+'</button></li>'; }).join('')+'</ul>':'<p class="bt-empty">'+L('还没有信。','No letters yet.')+'</p>')+'</section>'; }
var TASKS=[LL('吃一顿饭，准备好今晚睡觉的地方','Eat a meal and prepare a place to sleep'),LL('整理一件提醒你过去的物品','Put away one reminder of the past'),LL('散步十分钟，写下自己的感受','Walk ten minutes and write how you feel'),LL('为自己安排一件小事','Plan one small thing for yourself'),LL('尝试一件新的兴趣活动','Try a new hobby')];
function tasks(){var done=(S.tasks||[]).indexOf(S.sta)>=0;return '<section class="bt-card"><h2>'+L('本站小任务','This station’s task')+'</h2><p>'+T(TASKS[S.sta])+'</p><button class="bt-b" data-act="task" '+(done?'disabled':'')+'>'+(done?L('已完成','Completed'):L('我做完了','I did it'))+'</button><button class="bt-b o" data-act="brake">'+L('紧急制动：想联系对方','Emergency brake: I want to contact them')+'</button>'+(S.brake?'<div data-brake-panel><p>'+L('先停一下：做三次慢呼吸，喝杯水或出去散步。把想说的话写进不寄出的信。','Pause for three slow breaths, drink water or take a walk. Put what you want to say into an unsent letter.')+'</p><button class="bt-b o" data-act="letter">'+L('写不寄出的信','Write an unsent letter')+'</button></div>':'')+'</section>';}
function paint(){ var tabs=[['line',L('线路','Route')],['bag',L('行李与信','Luggage & letters')]];
 $('#app').innerHTML=PX.ribbon(L('示例数据为虚构；不构成心理咨询','Sample data is fictional; not counselling'))+'<div class="bt-wrap"><header class="bt-h"><div><h1>ByeTrain</h1><p>'+L('失恋是一趟慢车，每天打个孔，一站一站往前开','Heartbreak is a slow train: punch the ticket each day and roll on, stop by stop')+'</p></div><nav class="bt-nav">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='bag'?'<div class="bt-two">'+bag()+letters()+'</div>':line()+ticket()+tasks())
 +'<div class="bt-foot"><button class="bt-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="bt-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ e.preventDefault(); S.err=null; var f=e.target;
 if(f.id==='btP'){ var m=f.querySelector('input[name=m]:checked'),c=f.querySelector('input[name=c]:checked'); if(punchedToday()) S.err='dup'; else if(!m) S.err='m'; else if(!c) S.err='c'; else { S.punch.push({d:Date.now(),m:+m.value,c:c.value==='1'}); PX.toast(c.value==='1'?L('没关系，明天重新开始数','That’s OK, the streak restarts tomorrow'):L('又往前开了一天','One more day down the line')); } }
 else if(f.id==='btB'){ var n=$('#bN').value.trim(); if(Array.from(n).length<1||Array.from(n).length>16) S.err='b'; else S.bag.push({id:PX.uid('b'),n:LL(n,n),st:null}); }
 else if(f.id==='btL'){ var t=$('#lT').value.trim(); if(Array.from(t).length<2||Array.from(t).length>200) S.err='l'; else { S.letters.unshift({id:PX.uid('l'),d:Date.now(),t:LL(t,t)}); PX.toast(L('信折好了，没有寄出','Folded away, not sent')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-act],[data-fate],[data-undo],[data-dl]'); if(!b||b.disabled) return; var d=b.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.act==='task'){S.tasks=S.tasks||[];if(S.tasks.indexOf(S.sta)<0)S.tasks.push(S.sta);}
 else if(d.act==='brake')S.brake=true;
 else if(d.act==='letter'){S.view='bag';S.brake=false;}
 else if(d.fate){ S.bag.forEach(function(x){ if(x.id===d.id) x.st=d.fate; }); }
 else if(d.undo){ S.bag.forEach(function(x){ if(x.id===d.undo) x.st=null; }); }
 else if(d.dl){ S.letters=S.letters.filter(function(x){ return x.id!==d.dl; }); }
 else if(d.act==='go'){ if(canGo()){ S.sta++; PX.toast(L('列车到站：','Arrived at ')+T(STA[S.sta].n)); } }
 else if(d.act==='csv'){ var rows=[[L('日期','Date'),L('心情 1–5','Mood 1–5'),L('联系或偷看','Contact or checked')]]; S.punch.forEach(function(x){ rows.push([day(x.d),x.m,x.c?L('是','Yes'):L('否','No')]); }); S.bag.forEach(function(x){ rows.push([L('行李','Luggage'),T(x.n),x.st?T(FATE[x.st]):L('未处理','Pending')]); }); (S.tasks||[]).forEach(function(i){rows.push([L('站台任务','Station task'),T(STA[i].n),T(TASKS[i])]);});PX.csv('byetrain.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('车票、行李和信回到示例。','Ticket, luggage and letters return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
