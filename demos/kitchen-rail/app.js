/* ChitRail — the kitchen ticket rail. Orders hang on a steel rail in clips, oldest on the left; each chit shows table,
   dishes and minutes waiting, turning amber at 10 min and red at 20. Tick dishes as they plate, bump a chit to the
   spike when all are out, mark a 催单 (chase) and see chased chits jump the queue. A simulated clock can be fast-forwarded.
   New tickets are validated; served history exports to CSV. Fictional orders; no POS or printer is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,MIN=6e4;
function seed(){ var n=Date.now(); return {off:0,
 open:[{id:'c1',tb:'A3',ch:'dine',t:n-23*MIN,items:[{n:LL('宫保鸡丁','Kung pao chicken'),d:1},{n:LL('麻婆豆腐','Mapo tofu'),d:0},{n:LL('米饭 ×2','Rice ×2'),d:1}],rush:1},
  {id:'c2',tb:LL('外卖 #18','Delivery #18'),ch:'out',t:n-14*MIN,items:[{n:LL('酸菜鱼','Pickled-cabbage fish'),d:0},{n:LL('凉拌黄瓜','Smashed cucumber'),d:1}],rush:0},
  {id:'c3',tb:'B1',ch:'dine',t:n-8*MIN,items:[{n:LL('小炒黄牛肉','Stir-fried beef'),d:0},{n:LL('清炒时蔬','Greens'),d:0},{n:LL('番茄蛋汤','Tomato egg soup'),d:0}],rush:0},
  {id:'c4',tb:'A7',ch:'dine',t:n-3*MIN,items:[{n:LL('回锅肉','Twice-cooked pork'),d:0}],rush:0}],
 done:[{tb:'A1',ch:'dine',t:n-60*MIN,out:n-44*MIN,k:3,rush:0},{tb:LL('外卖 #12','Delivery #12'),ch:'out',t:n-52*MIN,out:n-27*MIN,k:2,rush:1},{tb:'B4',ch:'dine',t:n-40*MIN,out:n-31*MIN,k:4,rush:0}],
 err:null,draft:null}; }
var st=PX.store('chitrail',seed,1),S=st.s; function save(){ st.save(); }
function now(){ return Date.now()+S.off*MIN; }
function tx(v){ return typeof v==='string'?v:T(v); }
function age(c){ return Math.max(0,Math.floor((now()-c.t)/MIN)); }
function lvl(m){ return m>=20?'red':m>=10?'amb':'ok'; }
function order(){ return S.open.slice().sort(function(a,b){ return (b.rush-a.rush)||(a.rush?((b.rushOrder||0)-(a.rushOrder||0)):0)||(a.t-b.t); }); }
function chit(c){ var m=age(c),k=c.items.filter(function(i){ return i.d; }).length;
 return '<article class="cr-chit '+lvl(m)+'" data-id="'+c.id+'"><div class="cr-clip" aria-hidden="true"></div><header><b>'+esc(tx(c.tb))+'</b><span class="cr-ch">'+(c.ch==='out'?L('外卖','Delivery'):L('堂食','Dine-in'))+'</span></header>'
 +'<div class="cr-age">'+m+L(' 分钟',' min')+(c.rush?' <em>'+L('催单','Chased')+'</em>':'')+'</div><ul>'+c.items.map(function(i,ix){ return '<li><label><input type="checkbox" data-dish="'+c.id+':'+ix+'"'+(i.d?' checked':'')+'> <span>'+esc(tx(i.n))+'</span></label></li>'; }).join('')+'</ul>'
 +'<footer><small>'+k+'/'+c.items.length+'</small><button class="cr-b sm2" data-rush="'+c.id+'">'+(c.rush?L('取消催单','Unchase'):L('催单','Chase'))+'</button><button class="cr-b" data-bump="'+c.id+'"'+(k<c.items.length?' aria-disabled="true"':'')+'>'+L('出餐','Bump')+'</button></footer></article>'; }
function paint(){ var o=order(),late=o.filter(function(c){ return age(c)>=20; }).length,avg=S.done.length?Math.round(S.done.reduce(function(a,d){ return a+(d.out-d.t)/MIN; },0)/S.done.length):0,dr=S.draft||{};
 $('#app').innerHTML=PX.ribbon(L('订单为虚构示例；没有连接收银或厨房打印机，时间可快进模拟','Orders are fictional; no POS or kitchen printer is connected — the clock can be fast-forwarded'))+'<div class="cr-wrap"><header class="cr-h"><div><h1>ChitRail</h1><p>'+L('单子挂在出餐轨上：越久越往红走，催过的单插到最前，菜齐了一推出餐','Tickets hang on the rail: they go red as they wait, chased ones jump ahead, and you bump them when every dish is out')+'</p></div><div class="cr-clock"><b>'+PX.time(now())+'</b><button class="cr-b o" data-act="ff">'+L('快进 5 分钟','+5 min')+'</button></div></header>'
 +'<div class="cr-kpi"><div><b>'+o.length+'</b><span>'+L('轨上单数','On the rail')+'</span></div><div><b class="'+(late?'bad':'')+'">'+late+'</b><span>'+L('超 20 分钟','Over 20 min')+'</span></div><div><b>'+S.done.length+'</b><span>'+L('今日已出','Bumped today')+'</span></div><div><b>'+avg+L(' 分',' min')+'</b><span>'+L('平均出餐','Avg ticket time')+'</span></div></div>'
 +'<section class="cr-rail" aria-label="'+L('出餐轨','Ticket rail')+'"><div class="cr-bar" aria-hidden="true"></div><div class="cr-row">'+(o.length?o.map(chit).join(''):'<p class="cr-empty">'+L('轨上空了，后厨可以喘口气。新单从下面录入。','The rail is clear — the kitchen can breathe. Add a new ticket below.')+'</p>')+'</div></section>'
 +'<div class="cr-main"><section class="cr-card"><h2>'+L('新单','New ticket')+'</h2><form id="newf" class="cr-form"><label>'+L('桌号 / 单号','Table / order no.')+'<input id="n-tb" maxlength="12" value="'+esc(dr.tb||'')+'"></label><fieldset class="cr-yn"><legend>'+L('渠道','Channel')+'</legend><label><input type="radio" name="ch" value="dine"'+(dr.ch!=='out'?' checked':'')+'> '+L('堂食','Dine-in')+'</label><label><input type="radio" name="ch" value="out"'+(dr.ch==='out'?' checked':'')+'> '+L('外卖','Delivery')+'</label></fieldset><label class="w">'+L('菜品（每行一道）','Dishes (one per line)')+'<textarea id="n-it" rows="3">'+esc(dr.it||'')+'</textarea></label><button class="cr-b">'+L('挂上轨','Hang it on the rail')+'</button></form>'+(S.err?'<p class="cr-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="cr-card"><h2>'+L('出餐钉','The spike')+' <small>'+S.done.length+'</small></h2>'+(S.done.length?'<ul class="cr-log">'+S.done.slice().reverse().slice(0,8).map(function(d){ var m=Math.round((d.out-d.t)/MIN); return '<li><b>'+esc(tx(d.tb))+'</b><span>'+PX.time(d.out)+'</span><em class="'+lvl(m)+'">'+m+L(' 分',' min')+'</em>'+(d.rush?'<i>'+L('催过','chased')+'</i>':'')+'</li>'; }).join('')+'</ul>':'<p class="cr-empty">'+L('今天还没有出餐。','Nothing bumped yet today.')+'</p>')
 +'<p class="cr-note">'+L('颜色：10 分钟内绿，10–20 分钟黄，超过 20 分钟红。','Colours: green under 10 min, amber 10–20, red over 20.')+'</p></section></div>'
 +'<div class="cr-foot"><button class="cr-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="cr-lk" data-act="clear">'+L('清空轨道','Clear the rail')+'</button><button class="cr-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='newf') return; e.preventDefault();
 var tb=$('#n-tb').value.trim(),ch=(document.querySelector('input[name=ch]:checked')||{}).value||'dine',it=$('#n-it').value.split('\n').map(function(x){ return x.trim(); }).filter(Boolean); S.draft={tb:tb,ch:ch,it:$('#n-it').value};
 if(!tb) S.err=LL('请填桌号或外卖单号','Enter a table or order number');
 else if(S.open.some(function(c){ return tx(c.tb)===tb; })) S.err=LL('这张单已经挂在轨上了','That ticket is already on the rail');
 else if(!it.length) S.err=LL('至少写一道菜','Add at least one dish');
 else if(it.length>8) S.err=LL('一张单最多 8 道菜，请拆单','At most 8 dishes per ticket — split it');
 else { S.err=null; S.draft=null; S.open.push({id:PX.uid('c'),tb:tb,ch:ch,t:now(),items:it.map(function(x){ return {n:x,d:0}; }),rush:0}); PX.toast(L('挂上轨了','On the rail')); }
 save(); paint(); });
document.addEventListener('change',function(e){ var d=e.target.dataset&&e.target.dataset.dish; if(!d) return; var p=d.split(':'),c=S.open.filter(function(x){ return x.id===p[0]; })[0]; if(c){ c.items[+p[1]].d=e.target.checked?1:0; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-bump],[data-rush]'); if(!b) return; var d=b.dataset;
 if(d.rush){ var c=S.open.filter(function(x){ return x.id===d.rush; })[0]; c.rush=c.rush?0:1; if(c.rush){ S.rushSequence=(S.rushSequence||0)+1; c.rushOrder=S.rushSequence; } }
 else if(d.bump){ var c2=S.open.filter(function(x){ return x.id===d.bump; })[0],left=c2.items.filter(function(i){ return !i.d; }).length;
  if(left){ PX.toast(L('还有 '+left+' 道没出，先勾完再出餐','Still '+left+' dish(es) to plate — tick them first')); return; }
  S.open=S.open.filter(function(x){ return x!==c2; }); S.done.push({tb:c2.tb,ch:c2.ch,t:c2.t,out:now(),k:c2.items.length,rush:c2.rush}); PX.toast(L('出餐：','Bumped: ')+tx(c2.tb)); }
 else if(d.act==='ff'){ S.off+=5; }
 else if(d.act==='csv'){ var rows=[[L('桌号','Table'),L('渠道','Channel'),L('下单','Ordered'),L('出餐','Bumped'),L('分钟','Minutes'),L('菜数','Dishes'),L('催单','Chased')]]; S.done.forEach(function(x){ rows.push([tx(x.tb),x.ch==='out'?L('外卖','Delivery'):L('堂食','Dine-in'),PX.time(x.t),PX.time(x.out),Math.round((x.out-x.t)/MIN),x.k,x.rush?L('是','yes'):L('否','no')]); }); PX.csv('chitrail.csv',rows); return; }
 else if(d.act==='clear'){ if(!S.open.length){ PX.toast(L('轨上本来就是空的','The rail is already empty')); return; } PX.confirm(L('清空轨道？','Clear the rail?'),L('轨上 '+S.open.length+' 张单会被撤掉（不计入出餐）。','The '+S.open.length+' ticket(s) on the rail will be removed (not counted as bumped).'),L('清空','Clear'),function(){ S.open=[]; save(); paint(); },true); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('轨上单子和出餐记录回到示例。','Tickets and the spike return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
