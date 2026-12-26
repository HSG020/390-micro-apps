/* MarbleJar — a habit tracker in a phone frame. Each habit is a glass jar; doing it today drops a marble in (tap the jar, or focus it and press Enter/Space). A jar holds this week's marbles against a weekly goal (1–7); reaching the goal makes the jar glow. Three tabs at the bottom (Today, Week, Settings) work with arrow keys like a real tab bar. Week shows a 7-day grid per habit and the current streak; Settings adds, edits and removes habits with validation. Undo today, CSV of every check-in, restore demo. On a phone it fills the screen; on desktop it sits in a device frame. Data is fictional and stays in this browser. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var TODAY,DAYS=[];function syncDays(){var d=new Date(Date.now()+((typeof S!=='undefined'&&S&&S.demoDays)||0)*864e5);TODAY=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);DAYS=[];for(var i=0;i<7;i++){DAYS.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'));d.setDate(d.getDate()+1);}}syncDays();

var COL=['#3E7CB1','#D9822B','#4C9F70','#B5487A','#7A62C2'];
function seed(){ return {tab:'today',err:null,edit:null,h:[
 {id:'h1',n:{zh:'喝 8 杯水',en:'Drink 8 glasses'},goal:7,c:0,log:['2026-10-14','2026-10-15','2026-10-16','2026-10-17','2026-10-18','2026-10-19']},
 {id:'h2',n:{zh:'读书 20 分钟',en:'Read 20 minutes'},goal:5,c:1,log:['2026-10-14','2026-10-16','2026-10-18']},
 {id:'h3',n:{zh:'晚上 11 点前睡',en:'Bed before 11pm'},goal:5,c:2,log:['2026-10-15','2026-10-16','2026-10-17','2026-10-19','2026-10-20']},
 {id:'h4',n:{zh:'拉伸 10 分钟',en:'Stretch 10 minutes'},goal:3,c:3,log:['2026-10-17']}]}; }
var st=PX.store('marblejar',seed,1),S=st.s; function save(){ st.save(); }
function wk(h){ return h.log.filter(function(d){return DAYS.indexOf(d)>=0;}).length; }
function done(h){ return h.log.indexOf(TODAY)>=0; }
function streak(h){ var n=0,d=new Date(TODAY+'T00:00:00Z'); if(!done(h)) d.setUTCDate(d.getUTCDate()-1); while(h.log.indexOf(d.toISOString().slice(0,10))>=0){ n++; d.setUTCDate(d.getUTCDate()-1); } return n; }
function WD(d){ var i=new Date(d+'T00:00:00Z').getUTCDay(); return L('日一二三四五六'[i],['Su','Mo','Tu','We','Th','Fr','Sa'][i]); }
function errText(){ return {name:L('请填写习惯名称','Enter a habit name'),dup:L('已经有同名习惯','A habit with this name already exists'),goal:L('每周目标为 1–7 次','Weekly goal must be 1–7'),max:L('最多 6 个习惯','Up to 6 habits')}[S.err]||''; }
function jar(h){ var n=wk(h),full=n>=h.goal,m=''; for(var i=0;i<n;i++) m+='<i style="background:'+COL[h.c]+';left:'+(12+(i%3)*24)+'px;bottom:'+(8+Math.floor(i/3)*22)+'px"></i>';
 return '<button class="mj-jar'+(full?' full':'')+(done(h)?' today':'')+'" data-jar="'+h.id+'" aria-pressed="'+done(h)+'" aria-label="'+PX.esc(tx(h.n))+L('，本周 '+n+'/'+h.goal+(done(h)?'，今天已完成':'，今天未完成'),', this week '+n+' of '+h.goal+(done(h)?', done today':', not done today'))+'"><span class="mj-glass">'+m+'</span><b>'+PX.esc(tx(h.n))+'</b><small>'+n+' / '+h.goal+(full?L(' · 达成',' · goal met'):'')+'</small></button>'; }
function today(){ var dn=S.h.filter(done).length;
 return '<div class="mj-hi"><small>'+TODAY+' '+WD(TODAY)+'</small><h2>'+L('今天 '+dn+'/'+S.h.length,'Today '+dn+'/'+S.h.length)+'</h2></div>'+(S.h.length?'<div class="mj-jars">'+S.h.map(jar).join('')+'</div><p class="mj-tip">'+L('点罐子丢一颗弹珠；再点一次撤回今天的。','Tap a jar to drop a marble; tap again to take today’s back.')+'</p>':'<div class="mj-empty"><span class="mj-glass"></span><p>'+L('还没有习惯。去“设置”加一个吧。','No habits yet. Add one in Settings.')+'</p></div>')+'<div class="mj-quiet"><button class="mj-lk" data-act="day">'+L('演示：下一天','Demo: next day')+'</button><button class="mj-lk" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><span aria-hidden="true">·</span><button class="mj-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'; }
function week(){ return S.h.length?'<div class="mj-wk"><div class="mj-row hd"><span></span>'+DAYS.map(function(d){return '<span>'+WD(d)+'</span>';}).join('')+'</div>'+S.h.map(function(h){ return '<div class="mj-row"><span class="mj-hn">'+PX.esc(tx(h.n))+'<small>'+L('连续 '+streak(h)+' 天','Streak '+streak(h))+'</small></span>'+DAYS.map(function(d){ var y=h.log.indexOf(d)>=0; return '<span class="mj-dot'+(y?' y':'')+'" style="'+(y?'background:'+COL[h.c]:'')+'" role="img" aria-label="'+d+(y?L(' 完成',' done'):L(' 未完成',' missed'))+'"></span>'; }).join('')+'</div>'; }).join('')+'</div>':'<p class="mj-tip">'+L('还没有记录。','Nothing logged yet.')+'</p>'; }
function settings(){ var e=S.edit?S.h.filter(function(x){return x.id===S.edit;})[0]:null;
 return '<ul class="mj-list">'+S.h.map(function(h){ return '<li><span class="mj-sw" style="background:'+COL[h.c]+'"></span><b>'+PX.esc(tx(h.n))+'</b><small>'+L('每周 '+h.goal+' 次',h.goal+'× a week')+'</small><button class="mj-b o sm" data-ed="'+h.id+'">'+L('编辑','Edit')+'</button><button class="mj-b o sm" data-rm="'+h.id+'" aria-label="'+L('删除 ','Delete ')+PX.esc(tx(h.n))+'">×</button></li>'; }).join('')+'</ul>'
 +'<fieldset class="mj-form"><legend>'+(e?L('编辑习惯','Edit habit'):L('新习惯','New habit'))+'</legend><label>'+L('名称','Name')+'<input id="mN" maxlength="16" value="'+(e?PX.esc(tx(e.n)):'')+'"></label><label>'+L('每周目标（1–7）','Weekly goal (1–7)')+'<input id="mG" inputmode="numeric" value="'+(e?e.goal:5)+'"></label><div class="mj-cols" role="radiogroup" aria-label="'+L('颜色','Colour')+'">'+COL.map(function(c,i){ return '<label><input type="radio" name="mC" value="'+i+'"'+((e?e.c:S.h.length%5)===i?' checked':'')+'><span style="background:'+c+'" aria-hidden="true"></span><em class="sr">'+L('颜色 ','Colour ')+(i+1)+'</em></label>'; }).join('')+'</div>'
 +(S.err?'<p class="mj-err" role="alert">'+errText()+'</p>':'')+'<div class="mj-btns"><button class="mj-b" data-act="save">'+(e?L('保存','Save'):L('添加','Add'))+'</button>'+(e?'<button class="mj-b o" data-act="cancel">'+L('取消','Cancel')+'</button>':'')+'</div></fieldset>'
 +'<div class="mj-btns"><button class="mj-b o" data-act="csv">'+L('导出打卡 CSV','Export check-ins CSV')+'</button><button class="mj-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'; }
var TABS=['today','week','settings'];
function paint(){syncDays();var f=document.activeElement&&document.activeElement.dataset,fk=f&&(f.jar||f.tab);
 $('#app').innerHTML=PX.ribbon(L('演示：习惯和记录虚构，只存在本浏览器','Demo: fictional habits and records, stored only in this browser'))
 +'<div class="mj-stage"><div class="mj-phone"><div class="mj-notch" aria-hidden="true"></div><header class="mj-top"><b>MarbleJar</b></header><main class="mj-scr" id="mjP" role="tabpanel" aria-labelledby="tab-'+S.tab+'">'+({today:today,week:week,settings:settings})[S.tab]()+'</main>'
 +'<nav class="mj-tabs" role="tablist" aria-label="'+L('页面','Pages')+'">'+TABS.map(function(t){ return '<button role="tab" id="tab-'+t+'" data-tab="'+t+'" aria-selected="'+(S.tab===t)+'" tabindex="'+(S.tab===t?0:-1)+'"><span class="mj-ic '+t+'" aria-hidden="true"></span>'+({today:L('今天','Today'),week:L('本周','Week'),settings:L('设置','Settings')})[t]+'</button>'; }).join('')+'</nav></div>'
 +'<aside class="mj-note"><h1>MarbleJar</h1><p>'+L('手机原生风格的习惯打卡原型：每个习惯一个玻璃罐，做到一次丢一颗弹珠。全部按钮都能用键盘操作，底部标签栏支持方向键切换。','A native-style habit tracker prototype: one glass jar per habit, one marble each time you do it. Every control works from the keyboard, and the tab bar switches with arrow keys.')+'</p></aside></div>';
 if(fk){ var el=document.querySelector('[data-jar="'+fk+'"],[data-tab="'+fk+'"]'); el&&el.focus(); } }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-jar],[data-tab],[data-act],[data-ed],[data-rm]'); if(!b) return; var d=b.dataset;syncDays();
 if(d.jar){ var h=S.h.filter(function(x){return x.id===d.jar;})[0]; if(done(h)){ h.log=h.log.filter(function(x){return x!==TODAY;}); PX.toast(L('已撤回今天的弹珠','Today’s marble taken back')); } else { h.log.push(TODAY); if(wk(h)===h.goal){ PX.confetti&&PX.confetti(); PX.toast(L('本周目标达成！','Weekly goal met!')); } } }
 else if(d.act==='day'){S.demoDays=(S.demoDays||0)+1;syncDays();}
 else if(d.tab){ S.tab=d.tab; S.err=null; }
 else if(d.ed){ S.edit=d.ed; S.err=null; }
 else if(d.rm){ var r=S.h.filter(function(x){return x.id===d.rm;})[0]; PX.confirm(L('删除这个习惯？','Delete this habit?'),PX.esc(tx(r.n))+L('，记录会一起删除。',' and its records will be removed.'),L('删除','Delete'),function(){ S.h=S.h.filter(function(x){return x!==r;}); if(S.edit===r.id) S.edit=null; save(); paint(); },true); return; }
 else if(d.act==='save'){ var n=$('#mN').value.trim(),g=$('#mG').value.trim(),c=+(document.querySelector('[name=mC]:checked')||{value:0}).value,e=S.edit&&S.h.filter(function(x){return x.id===S.edit;})[0];
  if(!n) S.err='name'; else if(S.h.some(function(x){return x!==e&&(typeof x.n==='string'?[x.n]:[x.n.zh,x.n.en]).some(function(t){return t.trim().toLocaleLowerCase()===n.toLocaleLowerCase();});})) S.err='dup'; else if(!/^[1-7]$/.test(g)) S.err='goal'; else if(!e&&S.h.length>=6) S.err='max';
  else { S.err=null; if(e){ if(n!==tx(e.n)) e.n=n; e.goal=+g; e.c=c; S.edit=null; PX.toast(L('已保存','Saved')); } else { S.h.push({id:PX.uid(),n:n,goal:+g,c:c,log:[]}); PX.toast(L('已添加','Added')); } } }
 else if(d.act==='cancel'){ S.edit=null; S.err=null; }
 else if(d.act==='csv'){ var rows=[[L('习惯','Habit'),L('日期','Date')]]; S.h.forEach(function(h){ h.log.slice().sort().forEach(function(x){ rows.push([tx(h.n),x]); }); }); PX.csv('marblejar-checkins.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('习惯和记录回到示例。','Habits and records return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
document.addEventListener('keydown',function(ev){ var t=ev.target; if(!t.dataset||!t.dataset.tab) return; var i=TABS.indexOf(t.dataset.tab),k=ev.key; if(k!=='ArrowRight'&&k!=='ArrowLeft'&&k!=='Home'&&k!=='End') return; ev.preventDefault(); i=k==='Home'?0:k==='End'?2:(i+(k==='ArrowRight'?1:2))%3; S.tab=TABS[i]; save(); paint(); var el=document.getElementById('tab-'+S.tab); el&&el.focus(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
