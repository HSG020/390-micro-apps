/* FishTank — drinking enough water, as a fish tank. Your daily goal (weight × 30 ml, 1200–4000 ml, or typed) is the
   tank's full line; every cup you log pours in and the fish swim higher and livelier, and a long gap since the last
   cup clouds the water. Cup sizes and drink types (coffee/tea count partly), undo the last cup, a by-hour timeline,
   7-day history and CSV export. Fictional data; not medical advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,MIN=6e4,DAY=864e5;
var CUPS=[150,250,350,500];
var KIND=[{id:'water',n:LL('白水','Water'),f:1,c:'#5BB6E0'},{id:'tea',n:LL('茶','Tea'),f:.9,c:'#B9A24C'},{id:'coffee',n:LL('咖啡','Coffee'),f:.6,c:'#8A5A3C'},{id:'milk',n:LL('牛奶','Milk'),f:.9,c:'#E8E2D6'}];
function seed(){ var n=Date.now(),h=new Date(); h.setHours(0,0,0,0); var b=h.getTime(),cups=[];
 [[8.2,250,'water'],[9.6,350,'coffee'],[11.1,250,'water'],[13.4,500,'water'],[15.0,250,'tea']].forEach(function(x){ var t=b+x[0]*36e5; if(t<n) cups.push({id:'c'+cups.length,t:t,ml:x[1],k:x[2]}); });
 return {goal:1800,wt:60,kind:'water',cups:cups,hist:[1350,1720,980,1900,1600,1210].map(function(v,i){ return {d:b-(6-i)*DAY,ml:v}; }),err:null,shift:0}; }
var st=PX.store('fishtank',seed,1),S=st.s; function save(){ st.save(); }
function K(id){ return KIND.filter(function(k){ return k.id===id; })[0]; }
function eff(c){ return Math.round(c.ml*K(c.k).f); }
function day(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime();}
function rollover(){var cur=day(now()),prior=S.day==null?day(S.cups.length?S.cups[0].t:now()):S.day;
 if(prior<cur){var totals={};S.hist.forEach(function(h){totals[day(h.d)]=h.ml;});S.cups.forEach(function(c){var d=day(c.t);if(d<cur)totals[d]=(totals[d]||0)+eff(c);});S.hist=[];for(var i=6;i>=1;i--){var d=new Date(cur);d.setDate(d.getDate()-i);var t=d.getTime();S.hist.push({d:t,ml:totals[t]||0});}S.cups=S.cups.filter(function(c){return day(c.t)===cur;});}
 if(S.day!==cur){S.day=cur;save();}}
function total(){ return S.cups.reduce(function(a,c){ return a+eff(c); },0); }
function now(){ return Date.now()+S.shift; }
function gap(){ var l=S.cups.length?S.cups[S.cups.length-1].t:null; return l?Math.round((now()-l)/MIN):null; }
function tank(lv,cloudy){ return '<div class="fq-tank'+(cloudy?' cloudy':'')+'" role="img" aria-label="'+L('鱼缸水位 ','Tank level ')+lv+'%"><div class="fq-water" style="height:'+lv+'%"><span class="fq-bub b1"></span><span class="fq-bub b2"></span></div><div class="fq-line" style="bottom:100%"></div><svg class="fq-fishes" viewBox="0 0 100 100" preserveAspectRatio="none">'+[0,1,2].map(function(i){ var y=Math.min(92,Math.max(8,100-lv+8+i*10)); return '<g transform="translate('+[22,55,78][i]+' '+y+')"><ellipse cx="0" cy="0" rx="6" ry="3.2" fill="'+['#F28C38','#F2C14E','#E2554A'][i]+'"/><path d="M5 0 L10 -3 L10 3 Z" fill="'+['#F28C38','#F2C14E','#E2554A'][i]+'"/><circle cx="-3" cy="-1" r=".9" fill="#123"/></g>'; }).join('')+'</svg><div class="fq-sand"></div></div>'; }
function paint(){ rollover(); var t=total(),lv=Math.min(100,Math.round(t/S.goal*100)),g=gap(),cloudy=g!=null&&g>120,hrs={};
 S.cups.forEach(function(c){ var h=new Date(c.t).getHours(); hrs[h]=(hrs[h]||0)+eff(c); });
 var msg=!S.cups.length?LL('鱼缸还是空的，先来一杯吧','The tank is empty — start with a cup'):lv>=100?LL('满缸！今天的目标完成了','Full tank — today’s goal is done'):cloudy?LL('水有点浑：已经 '+g+' 分钟没喝水了','Water’s getting cloudy: '+g+' min since your last cup'):LL('还差 '+(S.goal-t)+' ml','Still '+(S.goal-t)+' ml to go'),mx=Math.max.apply(null,S.hist.map(function(h){ return h.ml; }).concat([t,S.goal]));
 $('#app').innerHTML=PX.ribbon(L('数据为虚构示例；饮水量仅供参考，不构成医疗建议','Data is fictional; amounts are a guide, not medical advice'))+'<div class="fq-wrap"><header class="fq-h"><h1>FishTank</h1><p>'+L('喝一杯，鱼缸涨一格；喝够了，鱼才游得欢','Each cup tops up the tank — drink enough and the fish swim happily')+'</p></header>'
 +'<div class="fq-main"><section class="fq-stage">'+tank(lv,cloudy)+'<div class="fq-read"><b>'+t+' / '+S.goal+' ml</b><span>'+T(msg)+'</span></div></section>'
 +'<div class="fq-col"><section class="fq-card"><h2>'+L('倒一杯','Pour a cup')+'</h2><div class="fq-row">'+KIND.map(function(k){ return '<button class="fq-chip" aria-pressed="'+(S.kind===k.id)+'" data-kind="'+k.id+'"><i style="background:'+k.c+'"></i>'+T(k.n)+(k.f<1?' ×'+k.f:'')+'</button>'; }).join('')+'</div><div class="fq-cups">'+CUPS.map(function(v){ return '<button class="fq-cup" data-cup="'+v+'"><span style="height:'+Math.round(v/5)+'%"></span><b>'+v+' ml</b></button>'; }).join('')+'</div><form id="cf" class="fq-row"><input id="cml" inputmode="numeric" placeholder="'+L('其他毫升数 50–1000','Other ml 50–1000')+'" aria-label="'+L('毫升','ml')+'"><button class="fq-b o">'+L('倒入','Pour')+'</button>'+(S.cups.length?'<button type="button" class="fq-b o" data-act="undo">'+L('撤销上一杯','Undo last cup')+'</button>':'')+'</form>'+(S.err==='c'?'<p class="fq-err" role="alert">'+L('请输入 50 到 1000 之间的整数毫升','Enter whole ml between 50 and 1000')+'</p>':'')+'<p class="fq-note">'+L('咖啡、茶会按系数折算，只是为了提醒你多喝白水。','Coffee and tea count partly — a nudge toward plain water.')+'</p></section>'
 +'<section class="fq-card"><h2>'+L('每日目标','Daily goal')+'</h2><form id="gf" class="fq-row"><label>'+L('体重 kg','Weight kg')+'<input id="wt" inputmode="numeric" value="'+S.wt+'"></label><button class="fq-b o">'+L('按 30 ml/kg 计算','Use 30 ml/kg')+'</button></form><form id="gf2" class="fq-row"><label>'+L('或直接填目标 ml','Or type a goal in ml')+'<input id="gl" inputmode="numeric" value="'+S.goal+'"></label><button class="fq-b o">'+L('设定','Set')+'</button></form>'+(S.err==='g'?'<p class="fq-err" role="alert">'+L('体重 30–150 kg；目标 1200–4000 ml','Weight 30–150 kg; goal 1200–4000 ml')+'</p>':'')+'</section>'
 +'<section class="fq-card"><h2>'+L('今天按小时','Today by hour')+'</h2>'+(S.cups.length?'<div class="fq-hours">'+Array.apply(null,{length:24}).map(function(_,i){ var h=i,v=hrs[h]||0; return '<div title="'+h+':00"><i style="height:'+Math.min(100,Math.round(v/5))+'%"></i><span>'+h+'</span></div>'; }).join('')+'</div>':'<p class="fq-empty">'+L('今天还没有记录。','Nothing logged today.')+'</p>')+'</section>'
 +'<section class="fq-card"><h2>'+L('近 7 天','Last 7 days')+'</h2><div class="fq-hist">'+S.hist.concat([{d:now(),ml:t,cur:1}]).map(function(h){ var d=new Date(h.d); return '<div class="'+(h.cur?'cur ':'')+(h.ml>=S.goal?'ok':'')+'"><i style="height:'+Math.round(h.ml/mx*100)+'%"></i><b>'+h.ml+'</b><span>'+(d.getMonth()+1)+'/'+d.getDate()+'</span></div>'; }).join('')+'</div></section></div></div>'
 +'<div class="fq-foot"><button class="fq-b o" data-act="ff">'+L('演示快进 1 小时','Demo: skip 1 hour')+'</button><button class="fq-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="fq-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function pour(ml){ rollover(); S.cups.push({id:PX.uid('c'),t:now(),ml:ml,k:S.kind}); var was=total()-eff(S.cups[S.cups.length-1]); PX.toast(total()>=S.goal&&was<S.goal?L('满缸了！目标完成','Full tank — goal reached'):L('倒入 ','Poured ')+ml+' ml'); }
document.addEventListener('submit',function(e){ e.preventDefault(); var id=e.target.id; S.err=null;
 if(id==='cf'){ var v=$('#cml').value.trim(); if(!/^\d+$/.test(v)||+v<50||+v>1000) S.err='c'; else pour(+v); }
 else if(id==='gf'){ var w=$('#wt').value.trim(); if(!/^\d+$/.test(w)||+w<30||+w>150) S.err='g'; else { S.wt=+w; S.goal=Math.min(4000,Math.max(1200,w*30)); } }
 else if(id==='gf2'){ var g=$('#gl').value.trim(); if(!/^\d+$/.test(g)||+g<1200||+g>4000) S.err='g'; else S.goal=+g; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-cup],[data-kind]'); if(!b) return; var d=b.dataset; S.err=null;
 if(d.kind) S.kind=d.kind; else if(d.cup) pour(+d.cup);
 else if(d.act==='undo'){ rollover(); var c=S.cups.pop(); if(!c)return; PX.toast(L('已撤销 ','Removed ')+c.ml+' ml'); }
 else if(d.act==='ff') S.shift+=36e5;
 else if(d.act==='csv'){ var rows=[[L('时间','Time'),L('饮品','Drink'),L('毫升','ml'),L('折算毫升','Counted ml')]]; S.cups.forEach(function(c){ rows.push([new Date(c.t).toLocaleString(),T(K(c.k).n),c.ml,eff(c)]); }); S.hist.forEach(function(h){ rows.push([new Date(h.d).toLocaleDateString(),L('历史日合计','Past day total'),'',h.ml]); }); PX.csv('fishtank.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录与目标回到示例。','Log and goal return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
