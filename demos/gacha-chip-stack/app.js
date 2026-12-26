/* ChipStack — for gacha overspending. Money spent on pulls becomes a stack of casino chips per game (¥6 white,
   ¥30 red, ¥68 green, ¥128 blue, ¥328 black). A monthly cap draws a dashed "house limit" line across the towers.
   Before adding chips you answer a 3-question cool-down card (pity count, do I already own a similar character, would I
   still buy tomorrow); a "tomorrow" answer parks the top-up in a 24h hold tray instead. Over-cap top-ups need a typed
   reason. Log tab with regret marks; cashing-out view shows what the month's chips equal in everyday items. CSV.
   Games, prices and spending are fictional; no real payments. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CH=[[6,'w'],[30,'r'],[68,'g'],[128,'b'],[328,'k']];
var GAMES=[LL('星穹列车（虚构）','Star Rail-ish (fictional)'),LL('原野幻想（虚构）','Field Fantasy (fictional)'),LL('卡牌学园（虚构）','Card Academy (fictional)')];
function day(n){ return Date.now()-n*864e5; }
function seed(){ return {view:'table',cap:500,game:0,amt:68,q:[null,null,null],log:[{id:'l1',g:0,a:128,t:day(9),rg:0},{id:'l2',g:0,a:68,t:day(6),rg:1},{id:'l3',g:1,a:30,t:day(4),rg:0},{id:'l4',g:0,a:68,t:day(2),rg:0},{id:'l5',g:2,a:6,t:day(1),rg:0}],hold:[],err:null,why:''}; }
var st=PX.store('chipstack',seed,1),S=st.s; function save(){ st.save(); }
var ERR={q:LL('先回答三个冷静问题。','Answer the three cool-down questions first.'),w:LL('超出上限需要写一句理由（4–60 字）。','Going over the cap needs a reason (4–60 characters).'),c:LL('月上限填 0–99999 的整数。','Monthly cap: a whole number 0–99999.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="gc-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function localDay(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function month(){ var d=new Date(),m0=new Date(d.getFullYear(),d.getMonth(),1).getTime(); return S.log.filter(function(x){ return x.t>=m0&&x.t<=Date.now(); }); }
function total(g){ return month().filter(function(x){ return g==null||x.g===g; }).reduce(function(a,x){ return a+x.a; },0); }
function chips(n){ var out=[]; for(var i=CH.length-1;i>=0;i--){ while(n>=CH[i][0]){ out.push(CH[i][1]); n-=CH[i][0]; } } return out; }
var PX_PER=4;
var VAL={w:6,r:30,g:68,b:128,k:328};
function tower(g,max){ var c=[]; month().filter(function(x){ return x.g===g; }).forEach(function(x){ c=c.concat(chips(x.a)); });
 return '<div class="gc-tw" style="height:'+(total(g)/max*100)+'%">'+c.map(function(k){ return '<i class="gc-c '+k+'" style="flex:'+VAL[k]+' 0 0"></i>'; }).join('')+'</div>'; }
function capY(){ var max=Math.max(S.cap,total(0),total(1),total(2),1); return S.cap/max*100; }
function table(){ var tot=total(),over=tot>S.cap,qa=S.q.every(function(v){ return v!=null; });
 var Q=[LL('离保底还差多少抽？我真的清楚吗？','Do I actually know how far I am from pity?'),LL('我已经有类似定位的角色/卡了吗？','Do I already own something that fills this role?'),LL('如果明天再决定，我还会买吗？','If I decided tomorrow, would I still buy?')];
 var max=Math.max(S.cap,total(0),total(1),total(2),1);
 return '<div class="gc-main"><section class="gc-felt"><div class="gc-area"><div class="gc-cap" style="bottom:'+(S.cap/max*100)+'%"><span>'+L('本月上限 ¥','House limit ¥')+S.cap+'</span></div>'+[0,1,2].map(function(g){ return tower(g,max); }).join('')+'</div><div class="gc-cols">'+[0,1,2].map(function(g){ return '<div class="gc-col"><b>¥'+total(g)+'</b><small>'+esc(T(GAMES[g]))+'</small></div>'; }).join('')+'</div><p class="gc-sum'+(over?' bad':'')+'">'+L('本月已下注 ¥','Bet this month ¥')+tot+(over?L(' · 已超上限 ¥',' · over by ¥')+(tot-S.cap):L(' · 还剩 ¥',' · ¥')+(S.cap-tot)+L('',' left'))+'</p><div class="gc-key">'+CH.map(function(c){ return '<span><i class="gc-c '+c[1]+'"></i>¥'+c[0]+'</span>'; }).join('')+'</div></section>'
 +'<aside class="gc-side"><form id="gcT" class="gc-card" novalidate><h2>'+L('想再充一笔？','Topping up?')+'</h2><label>'+L('游戏','Game')+'<select id="tG">'+GAMES.map(function(g,i){ return '<option value="'+i+'"'+(S.game===i?' selected':'')+'>'+esc(T(g))+'</option>'; }).join('')+'</select></label><div class="gc-amts">'+CH.map(function(c){ return '<button type="button" data-amt="'+c[0]+'" aria-pressed="'+(S.amt===c[0])+'"><i class="gc-c '+c[1]+'"></i>¥'+c[0]+'</button>'; }).join('')+'</div>'
 +'<h3>'+L('冷静三问','Cool-down card')+'</h3>'+Q.map(function(q,i){ return '<div class="gc-q"><span>'+T(q)+'</span><div>'+[[1,L('是','Yes')],[0,L('否','No')]].map(function(o){ return '<button type="button" data-q="'+i+':'+o[0]+'" aria-pressed="'+(S.q[i]===o[0])+'">'+o[1]+'</button>'; }).join('')+'</div></div>'; }).join('')
 +(tot+S.amt>S.cap?'<label>'+L('超出上限的理由','Reason for going over')+'<input id="tW" maxlength="80" value="'+esc(S.why)+'"></label>':'')+errP(['q','w'])
 +'<div class="gc-row"><button class="gc-b" data-go="now">'+L('下注 ¥','Bet ¥')+S.amt+'</button><button class="gc-b o" data-go="hold">'+L('先放 24 小时','Hold 24 h')+'</button></div><p class="gc-mut">'+L('不会产生真实支付。','No real payment happens.')+'</p></form>'
 +'<section class="gc-card"><h2>'+L('冷静托盘','Hold tray')+'</h2>'+(S.hold.length?S.hold.map(function(h){ var ready=Date.now()-h.t>=864e5; return '<div class="gc-hold"><i class="gc-c '+chips(h.a)[0]+'"></i><span>'+esc(T(GAMES[h.g]))+' ¥'+h.a+'<small>'+(ready?L('冷静期已过','Cool-down over'):L('还要等 ','Wait ')+Math.ceil((864e5-(Date.now()-h.t))/36e5)+L(' 小时',' h'))+'</small></span><button class="gc-lk" data-drop="'+h.id+'">'+L('放弃','Let go')+'</button>'+(ready?'<button class="gc-lk" data-keep="'+h.id+'">'+L('仍要买','Still buy')+'</button>':'')+'</div>'; }).join(''):'<p class="gc-mut">'+L('托盘是空的。冲动时先放这里。','Empty. Park impulse top-ups here.')+'</p>')+'</section></aside></div>'; }
function logv(){ var tot=total(),EQ=[[LL('杯奶茶','bubble teas'),18],[LL('次电影','cinema tickets'),45],[LL('天午饭','lunches'),25]];
 return '<div class="gc-main"><section class="gc-card"><h2>'+L('下注记录','Bets')+'</h2>'+(S.log.length?'<ul class="gc-log">'+S.log.slice().sort(function(a,b){ return b.t-a.t; }).map(function(x){ return '<li><i class="gc-c '+chips(x.a)[0]+'"></i><span>'+new Date(x.t).toLocaleDateString(HD.lang==='en'?'en-GB':'zh-CN')+' · '+esc(T(GAMES[x.g]))+' · ¥'+x.a+'</span><button class="gc-lk'+(x.rg?' on':'')+'" data-rg="'+x.id+'">'+(x.rg?L('😣 后悔了','😣 Regret'):L('标记后悔','Mark regret'))+'</button></li>'; }).join('')+'</ul>':'<p class="gc-mut">'+L('还没有记录。','No bets yet.')+'</p>')+'</section>'
 +'<aside class="gc-side"><section class="gc-card"><h2>'+L('兑换成日常','Cash out in everyday terms')+'</h2><p class="gc-big">¥'+tot+'</p>'+EQ.map(function(e){ return '<p>≈ '+Math.floor(tot/e[1])+' '+T(e[0])+'</p>'; }).join('')+'<p class="gc-mut">'+S.log.filter(function(x){ return x.rg; }).length+L(' 笔标记了后悔',' bets marked as regret')+'</p></section><form id="gcC" class="gc-card" novalidate><h2>'+L('月上限','Monthly cap')+'</h2><div class="gc-row"><input id="cV" inputmode="numeric" value="'+S.cap+'"><button class="gc-b">'+L('保存','Save')+'</button></div>'+errP(['c'])+'</form></aside></div>'; }
var holdTimer=0;
function paint(){ clearTimeout(holdTimer); var waits=S.hold.map(function(h){return h.t+864e5-Date.now();}).filter(function(ms){return ms>0;}); if(waits.length) holdTimer=setTimeout(paint,Math.min.apply(null,waits)); var tabs=[['table',L('牌桌','Table')],['log',L('记录','Log')]];
 $('#app').innerHTML=PX.ribbon(L('游戏、价格与消费均为虚构；不会产生真实支付','Games, prices and spending are fictional; no real payments'))+'<div class="gc-wrap"><header class="gc-h"><div><h1>ChipStack</h1><p>'+L('每一抽都是筹码，叠起来才看得见','Every pull is a chip — stack them so you can see it')+'</p></div><nav class="gc-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='log'?logv():table())+'<div class="gc-foot"><button class="gc-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="gc-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('change',function(e){ if(e.target.id==='tG'){ S.game=+e.target.value; save(); } });
document.addEventListener('input',function(e){ if(e.target.id==='tW') S.why=e.target.value; });
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id==='gcC'){ var v=$('#cV').value.trim(); S.err=null; if(!/^\d{1,5}$/.test(v)) S.err='c'; else { S.cap=+v; PX.toast(L('上限已更新','Cap updated')); } save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-amt],[data-q],[data-go],[data-drop],[data-keep],[data-rg]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.amt) S.amt=+d.amt;
 else if(d.q){ var p=d.q.split(':'); S.q[+p[0]]=+p[1]; }
 else if(d.go){ if(!S.q.every(function(v){ return v!=null; })) S.err='q';
  else if(d.go==='hold'){ S.hold.push({id:PX.uid('h'),g:S.game,a:S.amt,t:Date.now()}); S.q=[null,null,null]; PX.toast(L('已放进冷静托盘','Parked in the hold tray')); }
  else if(total()+S.amt>S.cap&&!(Array.from(S.why.trim()).length>=4&&Array.from(S.why.trim()).length<=60)) S.err='w';
  else { S.log.push({id:PX.uid('l'),g:S.game,a:S.amt,t:Date.now(),rg:0,why:S.why.trim()}); S.q=[null,null,null]; S.why=''; PX.toast(L('筹码已叠上（模拟）','Chips stacked (simulated)')); } }
 else if(d.drop){ S.hold=S.hold.filter(function(h){ return h.id!==d.drop; }); PX.toast(L('省下了','Saved')); }
 else if(d.keep){ var h=S.hold.filter(function(x){ return x.id===d.keep; })[0]; if(!h||Date.now()-h.t<864e5) return; if(total()+h.a>S.cap&&!(Array.from(S.why.trim()).length>=4&&Array.from(S.why.trim()).length<=60)){ S.game=h.g; S.amt=h.a; S.err='w'; } else { S.hold=S.hold.filter(function(x){ return x.id!==d.keep; }); S.log.push({id:PX.uid('l'),g:h.g,a:h.a,t:Date.now(),rg:0,why:S.why.trim()}); S.why=''; } }
 else if(d.rg){ S.log.forEach(function(x){ if(x.id===d.rg) x.rg=x.rg?0:1; }); }
 else if(d.act==='csv'){ PX.csv('chipstack.csv',[[L('日期','Date'),L('游戏','Game'),L('金额','Amount'),L('后悔','Regret'),L('超额理由','Over-cap reason')]].concat(S.log.map(function(x){ return [localDay(x.t),T(GAMES[x.g]),x.a,x.rg?L('是','yes'):'',x.why||'']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录、托盘和上限回到示例。','Log, tray and cap return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
