/* SitSprout — sitting too long, as a potted plant on your desk. Start the workday and the sprout slowly droops the
   longer you stay seated; every time you get up (water, stretch, stairs, look far away) it is watered and perks up.
   Pick a reminder interval (or type 10–180 min), fast-forward 15 min in the demo, see today's stands, longest
   stretch and total sitting, a 7-day bar chart, and export a CSV. Fictional data; not medical advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,MIN=6e4,DAY=864e5;
var ACTS=[{id:'water',n:LL('去倒杯水','Refill water'),m:3},{id:'stretch',n:LL('站起来拉伸','Stand & stretch'),m:2},{id:'stairs',n:LL('走一层楼梯','Take the stairs'),m:4},{id:'far',n:LL('窗边远眺','Look out the window'),m:1},{id:'loo',n:LL('去趟洗手间','Bathroom break'),m:3}];
var IVS=[30,45,60,90];
function seed(){ var n=Date.now(),wk=[]; for(var d=6;d>=1;d--) wk.push({d:n-d*DAY,stands:[4,7,3,6,8,5][6-d],sat:[412,350,468,380,320,395][6-d],longest:[118,64,142,80,52,96][6-d]});
 return {on:true,start:n-150*MIN,since:n-38*MIN,iv:45,log:[{t:n-150*MIN,k:'start'},{t:n-112*MIN,k:'stand',a:'water',sat:38},{t:n-80*MIN,k:'stand',a:'stretch',sat:30},{t:n-38*MIN,k:'stand',a:'stairs',sat:38}],wk:wk,err:null,shift:0}; }
var st=PX.store('sitsprout',seed,1),S=st.s; function save(){ st.save(); }
function now(){ return Date.now()+S.shift; }
function sat(){ return S.on?Math.max(0,Math.round((now()-S.since)/MIN)):0; }
function today(){ var stands=S.log.filter(function(l){ return l.k==='stand'; }),cur=sat(),all=S.log.filter(function(l){return l.k==='stand'||l.k==='stop'||l.k==='split';}).map(function(l){ return l.sat||0; }).concat(S.on?[cur]:[]);
 return {stands:stands.length,total:all.reduce(function(a,b){ return a+b; },0),longest:all.length?Math.max.apply(null,all):0}; }
function day(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime();}
function rollover(){var cur=day(now()),prior=S.day==null?day(S.start||now()):S.day;if(prior<cur){
 var totals={};S.wk.forEach(function(w){totals[day(w.d)]={d:day(w.d),sat:w.sat,stands:w.stands,longest:w.longest||0};});
 function add(d,v,up){var w=totals[d]||(totals[d]={d:d,sat:0,stands:0,longest:0});w.sat+=v;w.stands+=up;w.longest=Math.max(w.longest,v);}
 S.log.forEach(function(l){if(l.sat!=null)add(day(l.t),l.sat,l.k==='stand'?1:0);});
 if(S.on){var start=S.since;while(start<cur){var end=new Date(start);end.setHours(24,0,0,0);var stop=Math.min(cur,end.getTime()),v=Math.max(0,Math.round((stop-start)/MIN));add(day(start),v,0);start=stop;}S.since=Math.max(S.since,cur);}
 S.archive=(S.archive||[]).concat(S.log);S.log=[];S.wk=[];for(var i=6;i>=1;i--){var d=new Date(cur);d.setDate(d.getDate()-i);var t=d.getTime();S.wk.push(totals[t]||{d:t,sat:0,stands:0,longest:0});}
 }if(S.day!==cur){S.day=cur;save();}}
function mood(r){ return !S.on?['rest',LL('还没开工，盆栽在休息','Not started — the sprout is resting')]:r<.7?['fresh',LL('精神饱满','Fresh and perky')]:r<1?['thirsty',LL('有点渴了，快到时间起身','Getting thirsty — time to get up soon')]:r<2?['wilt',LL('开始蔫了：已经超过提醒时间','Wilting: past your reminder')]:['dry',LL('快干了！坐太久了','Drying out — you’ve sat far too long')]; }
function plant(r){ var droop=Math.min(70,Math.round(r*35)),col=r<1?'#3C9A5F':r<2?'#8FA53A':'#B08A3E';
 return '<svg viewBox="0 0 200 220" class="sg-svg" role="img" aria-label="'+L('盆栽','Potted sprout')+'"><path d="M100 150 Q'+(100+droop/3)+' 110 '+(100+droop/2)+' '+(60+droop/2)+'" stroke="'+col+'" stroke-width="6" fill="none" stroke-linecap="round"/>'
 +'<g transform="translate('+(100+droop/2)+' '+(60+droop/2)+') rotate('+droop+')"><ellipse cx="-22" cy="0" rx="24" ry="11" fill="'+col+'" transform="rotate(-25)"/><ellipse cx="22" cy="0" rx="24" ry="11" fill="'+col+'" transform="rotate(25)"/></g>'
 +'<g transform="translate('+(100+droop/5)+' 115) rotate('+(droop*1.2)+')"><ellipse cx="18" cy="0" rx="18" ry="8" fill="'+col+'" transform="rotate(20)"/></g>'
 +'<path d="M55 150 h90 l-10 60 h-70 z" fill="#C9673E"/><rect x="50" y="142" width="100" height="14" rx="4" fill="#A9532F"/></svg>'; }
function paint(){ rollover(); var s=sat(),r=S.on?s/S.iv:0,m=mood(r),td=today(),maxw=Math.max.apply(null,S.wk.map(function(w){ return w.sat; }).concat([td.total,1]));
 $('#app').innerHTML=PX.ribbon(L('数据为虚构示例；提醒是演示，不构成医疗建议','Data is fictional; reminders are a demo, not medical advice'))+'<div class="sg-wrap"><header class="sg-h"><div><h1>SitSprout</h1><p>'+L('桌上的小盆栽：你坐得越久，它越蔫；起身一次，浇一次水','A desk sprout that droops the longer you sit — every time you get up, it gets watered')+'</p></div></header>'
 +'<div class="sg-main"><section class="sg-desk sg-'+m[0]+'"><div class="sg-pot">'+plant(r)+'</div><div class="sg-read"><b>'+(S.on?s+L(' 分钟',' min'):'—')+'</b><span>'+T(m[1])+'</span>'+(S.on?'<div class="sg-bar"><i style="width:'+Math.min(100,Math.round(r*50))+'%"></i><em style="left:50%"></em></div><small>'+L('提醒线：','Reminder at ')+S.iv+L(' 分钟',' min')+'</small>':'')+'</div>'
 +(S.on?'<div class="sg-acts">'+ACTS.map(function(a){ return '<button class="sg-act" data-stand="'+a.id+'">'+T(a.n)+'<small>~'+a.m+L(' 分钟',' min')+'</small></button>'; }).join('')+'</div><div class="sg-row"><button class="sg-b o" data-act="ff">'+L('演示快进 15 分钟','Demo: skip 15 min')+'</button><button class="sg-b o" data-act="stop">'+L('收工','Clock off')+'</button></div>':'<div class="sg-row"><button class="sg-b" data-act="start">'+L('开工，把盆栽放上桌','Start work — put the sprout on the desk')+'</button></div>')+'</section>'
 +'<div class="sg-col"><section class="sg-card"><h2>'+L('提醒间隔','Reminder interval')+'</h2><div class="sg-row">'+IVS.map(function(v){ return '<button class="sg-chip" aria-pressed="'+(S.iv===v)+'" data-iv="'+v+'">'+v+L(' 分钟',' min')+'</button>'; }).join('')+'</div><form id="ivf" class="sg-row"><input id="ivx" inputmode="numeric" placeholder="'+L('自定义 10–180','Custom 10–180')+'" aria-label="'+L('自定义分钟','Custom minutes')+'"><button class="sg-b o">'+L('设定','Set')+'</button></form>'+(S.err?'<p class="sg-err" role="alert">'+L('请输入 10 到 180 之间的整数分钟','Enter whole minutes between 10 and 180')+'</p>':'')+'</section>'
 +'<section class="sg-card"><h2>'+L('今天','Today')+'</h2><div class="sg-kpi"><div><b>'+td.stands+'</b><span>'+L('起身次数','Times up')+'</span></div><div><b>'+td.longest+'</b><span>'+L('最长连坐（分钟）','Longest sit (min)')+'</span></div><div><b>'+td.total+'</b><span>'+L('累计坐着（分钟）','Total sitting (min)')+'</span></div></div>'
 +(S.log.filter(function(l){ return l.k==='stand'; }).length?'<ul class="sg-log">'+S.log.slice().reverse().filter(function(l){ return l.k==='stand'; }).slice(0,6).map(function(l){ var a=ACTS.filter(function(x){ return x.id===l.a; })[0]; return '<li><span>'+PX.time(l.t)+'</span>'+T(a.n)+'<em>'+L('坐了 ','sat ')+l.sat+L(' 分钟',' min')+'</em></li>'; }).join('')+'</ul>':'<p class="sg-empty">'+L('今天还没起身过。点左边任意一个动作给盆栽浇水。','No breaks yet today. Tap any action on the left to water the sprout.')+'</p>')+'</section>'
 +'<section class="sg-card"><h2>'+L('近 7 天坐着的分钟数','Minutes sitting, last 7 days')+'</h2><div class="sg-chart">'+S.wk.concat([{d:now(),sat:td.total,stands:td.stands,cur:1}]).map(function(w){ var dd=new Date(w.d); return '<div class="sg-bc'+(w.cur?' cur':'')+'"><i style="height:'+Math.max(4,Math.round(w.sat/maxw*100))+'%"></i><b>'+w.sat+'</b><span>'+(dd.getMonth()+1)+'/'+dd.getDate()+'</span></div>'; }).join('')+'</div></section></div></div>'
 +'<div class="sg-foot"><button class="sg-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="sg-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='ivf') return; e.preventDefault(); var v=$('#ivx').value.trim(); if(!/^\d+$/.test(v)||+v<10||+v>180) S.err=1; else { S.err=null; S.iv=+v; PX.toast(L('提醒间隔已设为 ','Interval set to ')+v+L(' 分钟',' min')); } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-stand],[data-iv]'); if(!b) return; var d=b.dataset; rollover();
 if(d.iv){ S.iv=+d.iv; S.err=null; }
 else if(d.stand){ var s=sat(),a=ACTS.filter(function(x){ return x.id===d.stand; })[0]; S.log.push({t:now(),k:'stand',a:a.id,sat:s}); S.since=now(); PX.toast(L('浇水成功，盆栽精神了','Watered — the sprout perks up')); }
 else if(d.act==='ff'){ S.shift+=15*MIN; }
 else if(d.act==='start'){ S.on=true; S.since=now(); S.start=now(); S.log.push({t:now(),k:'start'}); }
 else if(d.act==='stop'){ var t=today(); PX.confirm(L('收工？','Clock off?'),L('今天起身 ','Today: up ')+t.stands+L(' 次，累计坐着 ',' times, ')+t.total+L(' 分钟。',' min sitting.'),L('收工','Clock off'),function(){ S.log.push({t:now(),k:'stop',sat:sat()}); S.on=false; save(); paint(); }); return; }
 else if(d.act==='csv'){ var rows=[[L('时间','Time'),L('类型','Type'),L('动作','Action'),L('之前坐了（分钟）','Sat before (min)')]],K={start:L('开工','Start'),stand:L('起身','Up'),stop:L('收工','Stop')}; (S.archive||[]).concat(S.log).forEach(function(l){ var a=ACTS.filter(function(x){ return x.id===l.a; })[0]; rows.push([new Date(l.t).toLocaleString(),K[l.k],a?T(a.n):'',l.sat==null?'':l.sat]); }); S.wk.forEach(function(w){ rows.push([new Date(w.d).toLocaleDateString(),L('历史日','Past day'),L('起身 ','Up ')+w.stands,w.sat]); }); PX.csv('sitsprout.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录回到示例。','The log returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
setInterval(function(){ if(S.on&&!document.querySelector('.px-modal.on')&&document.activeElement.id!=='ivx') paint(); },30000);
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
