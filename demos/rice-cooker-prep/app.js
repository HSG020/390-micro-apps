/* OnePot — one-pot / no-stove meal prep for people living alone, drawn as a rice-cooker control panel. Press ingredient keys (rice + up to 4 toppings), pick a mode (Cook / Steam / Porridge); the panel computes water, total time and the order to add things, warns on clashes (e.g. leafy greens added too early), and runs a simulated countdown with a "keep warm" light. Save the result into a 5-day plan; the shopping list sums quantities for the plan; CSV export, restore demo. Recipes are simple suggestions, fictional data. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var ING={rice:[LL('大米','Rice'),'g',80,0,'🍚'],sau:[LL('腊肠','Chinese sausage'),'pc',1,0,'🌭'],egg:[LL('鸡蛋','Egg'),'pc',1,-12,'🥚'],mush:[LL('香菇','Shiitake'),'pc',3,0,'🍄'],corn:[LL('玉米粒','Corn'),'g',50,0,'🌽'],chik:[LL('鸡腿肉','Chicken thigh'),'g',150,0,'🍗'],tof:[LL('豆腐','Tofu'),'g',100,-10,'🧈'],veg:[LL('青菜','Greens'),'g',80,-5,'🥬'],pump:[LL('南瓜','Pumpkin'),'g',100,0,'🎃']};
var MODE={cook:[LL('煮饭','Cook'),1.2,35],steam:[LL('蒸','Steam'),0,25],cong:[LL('粥','Porridge'),6,60]};
function seed(){ return {sel:['rice','sau','mush','veg'],mode:'cook',run:null,plan:[{d:0,sel:['rice','chik','corn'],mode:'cook'},{d:2,sel:['rice','pump'],mode:'cong'}]}; }
var st=PX.store('onepot',seed,1),S=st.s; function save(){ st.save(); }
var DAYS=[LL('周一','Mon'),LL('周二','Tue'),LL('周三','Wed'),LL('周四','Thu'),LL('周五','Fri')];
function calc(sel,mode){ var M=MODE[mode],rice=sel.indexOf('rice')>=0,steps=[],warn=[],time=M[2];
 if(mode!=='steam'&&!rice) warn.push(LL('煮饭/粥模式需要大米','Cook/Porridge needs rice'));
 if(sel.indexOf('chik')>=0) time+=5;
 var water=rice&&mode!=='steam'?Math.round(ING.rice[2]*M[1]):mode==='steam'?300:0;
 steps.push({t:0,m:LL('洗米、加水 '+water+' ml，放入不怕煮的配料','Rinse rice, add '+water+' ml water and the sturdy toppings')});
 sel.forEach(function(k){ var off=ING[k][3]; if(off<0) steps.push({t:time+off,m:PX.both(function(){ return L('剩 '+(-off)+' 分钟时开盖放入','With '+(-off)+' min left, add ')+T(ING[k][0]); })}); });
 if(sel.indexOf('veg')>=0&&mode==='cong') warn.push(LL('粥模式下青菜最后 5 分钟再放，否则会发黄','In porridge mode add greens in the last 5 min or they go yellow'));
 if(sel.length>5) warn.push(LL('最多 5 种','Max 5 items'));
 steps.push({t:time,m:LL('跳到保温，焖 5 分钟再开盖','Switches to keep-warm; rest 5 min before opening')}); steps.sort(function(a,b){return a.t-b.t;});
 return {time:time,water:water,steps:steps,warn:warn}; }
function name(sel){ return PX.both(function(){ return sel.map(function(k){return T(ING[k][0]);}).join(L('+','+')); }); }
var timer=0; function tick(){ clearInterval(timer); timer=setInterval(function(){ if(!S.run){ clearInterval(timer); return; } S.run.left=Math.max(0,S.run.left-1); if(!S.run.left){ clearInterval(timer); PX.toast(L('好了！已转保温（模拟）','Done! Keeping warm (simulated)')); } save(); paint(); },1000); }
function paint(){ var c=calc(S.sel,S.mode),r=S.run;
 $('#app').innerHTML=PX.ribbon(L('菜谱为简单建议；计时为加速模拟（1 秒 = 1 分钟）','Recipes are simple suggestions; timer is accelerated (1 s = 1 min)'))
 +'<div class="rc-w"><header><h1>OnePot</h1><span>'+L('一个人，一口电饭煲，一顿饭','One person, one rice cooker, one meal')+'</span></header><div class="rc-g">'
 +'<section class="rc-body"><div class="rc-lid"></div><div class="rc-panel"><div class="rc-lcd"><b>'+(r?String(r.left).padStart(2,'0')+':00':String(c.time).padStart(2,'0')+':00')+'</b><span>'+(r?(r.left?L('烹饪中','COOKING'):L('保温','KEEP WARM')):T(MODE[S.mode][0]))+'</span></div><div class="rc-lights"><i class="'+(r&&r.left?'on':'')+'">'+L('烹饪','Cook')+'</i><i class="w '+(r&&!r.left?'on':'')+'">'+L('保温','Warm')+'</i></div>'
 +'<div class="rc-modes">'+Object.keys(MODE).map(function(k){ return '<button class="'+(S.mode===k?'on':'')+'" data-mode="'+k+'"'+(r?' disabled':'')+'>'+T(MODE[k][0])+'</button>'; }).join('')+'</div>'
 +'<div class="rc-keys">'+Object.keys(ING).map(function(k){ var on=S.sel.indexOf(k)>=0; return '<button class="'+(on?'on':'')+'" data-ing="'+k+'" aria-pressed="'+on+'"'+(r?' disabled':'')+'><span aria-hidden="true">'+ING[k][4]+'</span>'+T(ING[k][0])+'</button>'; }).join('')+'</div>'
 +'<div class="rc-row">'+(r?'<button class="rc-b o" data-act="stop">'+L('取消 / 开盖','Cancel / open')+'</button>':'<button class="rc-b" data-act="start">'+L('开始','Start')+'</button>')+'</div></div></section>'
 +'<aside class="rc-card"><h2>'+esc(T(name(S.sel)))+'</h2><p>'+L('水量 ','Water ')+c.water+' ml · '+L('总时长 ','Total ')+c.time+L(' 分钟',' min')+'</p>'+(c.warn.length?'<ul class="rc-warn">'+c.warn.map(function(w){return '<li>'+T(w)+'</li>';}).join('')+'</ul>':'')+'<ol class="rc-steps">'+c.steps.map(function(s){return '<li><time>'+s.t+L(' 分',' min')+'</time>'+esc(T(s.m))+'</li>';}).join('')+'</ol>'
 +'<div class="rc-row"><select id="pd" aria-label="'+L('哪天','Day')+'">'+DAYS.map(function(d,i){return '<option value="'+i+'">'+T(d)+'</option>';}).join('')+'</select><button class="rc-b" data-act="plan">'+L('放进本周计划','Add to this week')+'</button></div></aside>'
 +'<section class="rc-card rc-plan"><h2>'+L('本周 5 天','This week')+'</h2><div class="rc-days">'+DAYS.map(function(d,i){ var p=S.plan.filter(function(x){return x.d===i;})[0]; return '<div class="rc-day"><b>'+T(d)+'</b>'+(p?'<span>'+esc(T(name(p.sel)))+' · '+T(MODE[p.mode][0])+'</span><button class="rc-x" data-rm="'+i+'" aria-label="'+L('移除','Remove')+'">✕</button>':'<span class="rc-mute">'+L('空','Empty')+'</span>')+'</div>'; }).join('')+'</div><h3>'+L('购物清单','Shopping list')+'</h3>'+shop()+'<div class="rc-row"><button class="rc-b o" data-act="csv">'+L('导出清单 CSV','Export list CSV')+'</button><button class="rc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function tally(){ var t={}; S.plan.forEach(function(p){ p.sel.forEach(function(k){ t[k]=(t[k]||0)+ING[k][2]; }); }); return t; }
function shop(){ var t=tally(),ks=Object.keys(t); return ks.length?'<ul class="rc-shop">'+ks.map(function(k){ return '<li><span>'+ING[k][4]+' '+T(ING[k][0])+'</span><b>'+t[k]+' '+(ING[k][1]==='g'?'g':L('个','pcs'))+'</b></li>'; }).join('')+'</ul>':'<p class="rc-mute">'+L('计划为空','Plan is empty')+'</p>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-ing],[data-mode],[data-rm],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.ing){ var i=S.sel.indexOf(d.ing); if(i>=0) S.sel.splice(i,1); else if(S.sel.length>=5){ PX.toast(L('最多 5 种','Max 5 items')); return; } else S.sel.push(d.ing); }
 else if(d.mode) S.mode=d.mode;
 else if(d.rm!==undefined) S.plan=S.plan.filter(function(x){return x.d!==+d.rm;});
 else if(d.act==='start'){ var c=calc(S.sel,S.mode); if(!S.sel.length){ PX.toast(L('先选食材','Pick ingredients first')); return; } if(S.mode!=='steam'&&S.sel.indexOf('rice')<0){ PX.toast(T(c.warn[0])); return; } S.run={left:c.time}; save(); paint(); tick(); return; }
 else if(d.act==='stop'){ S.run=null; clearInterval(timer); }
 else if(d.act==='plan'){ if(!S.sel.length){ PX.toast(L('先选食材','Pick ingredients first')); return; } if(S.mode!=='steam'&&S.sel.indexOf('rice')<0){ PX.toast(L('煮饭/粥模式需要大米','Cook/Porridge needs rice')); return; } var dd=+$('#pd').value; S.plan=S.plan.filter(function(x){return x.d!==dd;}); S.plan.push({d:dd,sel:S.sel.slice(),mode:S.mode}); PX.toast(L('已放进 ','Added to ')+T(DAYS[dd])); }
 else if(d.act==='csv'){ var t=tally(); PX.csv('onepot-shopping.csv',[[L('食材','Ingredient'),L('数量','Qty'),L('单位','Unit')]].concat(Object.keys(t).map(function(k){ return [T(ING[k][0]),t[k],ING[k][1]==='g'?'g':L('个','pcs')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('选择和计划恢复为示例。','Selection and plan return to the sample.'),L('恢复','Restore'),function(){ clearInterval(timer); S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); if(S.run&&S.run.left) tick(); paint();
})();
