/* TillRoll — a tea-shop daily report printed as a till roll. Pick store and day; the roll prints cups, revenue, average ticket, change vs the day before, target progress, an hourly bar chart in dots and the top drinks. Print a second roll to compare stores side by side. The new branch has no data yet (empty state). Targets are validated. CSV. Fictional figures. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var STORES=['north','river','mall','new'];
function SN(k){ return {north:L('北门店','North Gate'),river:L('滨江店','Riverside'),mall:L('万象城店','Mall'),new:L('新开的西站店','West Station (new)')}[k]; }
function DR(i){ return [L('杨枝甘露','Mango pomelo'),L('柠檬绿茶','Lemon green tea'),L('芝士奶盖','Cheese foam tea'),L('珍珠奶茶','Bubble milk tea'),L('生椰拿铁','Coconut latte'),L('桂花乌龙','Osmanthus oolong')][i]; }
var DAYS=['10-14','10-15','10-16','10-17','10-18','10-19','10-20'];
function gen(s,d){ if(s==='new') return null; var seed=(STORES.indexOf(s)+1)*97+d*13,r=function(){ seed=(seed*16807)%2147483647; return seed/2147483647; };
 var base={north:1,river:1.25,mall:1.6}[s]*(d>=4&&d<=5?1.35:1),hours=[],cups=0;
 for(var h=10;h<22;h++){ var w=[.4,.7,1.3,1.5,.9,.8,1,1.3,1.6,1.4,.9,.5][h-10],c=Math.round((18+r()*10)*w*base); hours.push(c); cups+=c; }
 var mix=[0,0,0,0,0,0].map(function(_,i){return Math.round(cups*[.22,.18,.17,.16,.15,.12][i]*(0.8+r()*.4));}),rev=Math.round(cups*(17+r()*4));
 return {cups:cups,rev:rev,hours:hours,mix:mix}; }
var st=PX.store('tillroll',function(){return {s:'river',d:6,cmp:'north',tgt:{north:9000,river:11000,mall:15000,new:6000},tried:null};},1),S=st.s; function save(){ st.save(); }
function money(v){ return '¥'+v.toLocaleString('en-US'); }
function pct(a,b){ if(!b) return '—'; var p=Math.round((a-b)/b*100); return (p>0?'+':'')+p+'%'; }
function roll(s,d){ var x=gen(s,d),y=d>0?gen(s,d-1):null;
 if(!x) return '<div class="tr-roll"><div class="tr-tear"></div><p class="tr-c"><b>'+SN(s)+'</b></p><p class="tr-c">2026-'+DAYS[d]+'</p><hr><p class="tr-empty">'+L('这家店还没开始营业，暂时没有数据。','This branch hasn’t opened yet, so there’s no data.')+'</p><p class="tr-c">'+L('目标 ','Target ')+money(S.tgt[s])+'</p><div class="tr-tear b"></div></div>';
 var mx=Math.max.apply(null,x.hours),tg=S.tgt[s],pp=Math.min(1,x.rev/tg),top=x.mix.map(function(v,i){return [i,v];}).sort(function(a,b){return b[1]-a[1];}).slice(0,3);
 return '<div class="tr-roll"><div class="tr-tear"></div><p class="tr-c"><b>'+SN(s)+'</b></p><p class="tr-c">2026-'+DAYS[d]+' · '+L('日结','Z-report')+'</p><hr>'
 +'<dl><dt>'+L('杯数','Cups')+'</dt><dd>'+x.cups+'</dd><dt>'+L('营业额','Revenue')+'</dt><dd>'+money(x.rev)+'</dd><dt>'+L('客单价','Avg ticket')+'</dt><dd>¥'+(x.rev/x.cups).toFixed(1)+'</dd><dt>'+L('比前一天','vs day before')+'</dt><dd class="'+(y&&x.rev<y.rev?'dn':'up')+'">'+(y?pct(x.rev,y.rev):'—')+'</dd></dl><hr>'
 +'<p>'+L('目标 ','Target ')+money(tg)+'</p><p class="tr-bar">['+'#'.repeat(Math.round(pp*20))+'.'.repeat(20-Math.round(pp*20))+'] '+Math.round(x.rev/tg*100)+'%</p>'+(x.rev>=tg?'<p class="tr-c">*** '+L('达标','TARGET MET')+' ***</p>':'<p>'+L('还差 ','Short by ')+money(tg-x.rev)+'</p>')+'<hr>'
 +'<p>'+L('分时杯数','Cups by hour')+'</p><div class="tr-hours">'+x.hours.map(function(c,i){return '<div><span>'+(10+i)+'</span><i style="--w:'+(c/mx*100).toFixed(0)+'%"></i><b>'+c+'</b></div>';}).join('')+'</div><hr>'
 +'<p>'+L('前三名','Top three')+'</p>'+top.map(function(t,i){return '<p class="tr-row"><span>'+(i+1)+'. '+DR(t[0])+'</span><span>'+t[1]+'</span></p>';}).join('')+'<hr><p class="tr-c">'+L('—— 谢谢惠顾 ——','—— thank you ——')+'</p><div class="tr-tear b"></div></div>'; }
function paint(){ var tv=S.tried;
 $('#app').innerHTML=PX.ribbon(L('演示：门店与销售数字均为虚构','Demo: stores and sales figures are fictional'))
 +'<div class="tr-w"><header><h1>TillRoll</h1><span>'+L('茶饮门店日报：每天一卷小票，一眼看完','Tea-shop daily report: one till roll a day, read in a glance')+'</span></header>'
 +'<div class="tr-ctl"><label>'+L('门店','Store')+'<select id="trS">'+STORES.map(function(k){return '<option value="'+k+'"'+(S.s===k?' selected':'')+'>'+SN(k)+'</option>';}).join('')+'</select></label>'
 +'<div class="tr-days" role="radiogroup" aria-label="'+L('日期','Day')+'">'+DAYS.map(function(d,i){return '<button role="radio" aria-checked="'+(S.d===i)+'" data-d="'+i+'">'+d+'</button>';}).join('')+'</div>'
 +'<label>'+L('对比','Compare')+'<select id="trC"><option value="">'+L('不对比','None')+'</option>'+STORES.filter(function(k){return k!==S.s;}).map(function(k){return '<option value="'+k+'"'+(S.cmp===k?' selected':'')+'>'+SN(k)+'</option>';}).join('')+'</select></label>'
 +'<label>'+L('日目标 ¥','Daily target ¥')+'<input id="trT" inputmode="numeric" value="'+(tv!=null?HD.esc(tv):S.tgt[S.s])+'" class="'+(tv!=null?'bad':'')+'"></label>'+(tv!=null?'<span class="tr-err">'+L('目标请填 500 到 100000 之间的整数','Enter a whole number from 500 to 100,000')+'</span>':'')+'</div>'
 +'<div class="tr-printer"><div class="tr-slot"></div><div class="tr-rolls">'+roll(S.s,S.d)+(S.cmp&&S.cmp!==S.s?roll(S.cmp,S.d):'')+'</div></div>'
 +'<div class="tr-btns"><button class="tr-b" data-act="csv">'+L('导出 7 天 CSV','Export 7-day CSV')+'</button><button class="tr-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('change',function(e){ var id=e.target.id;
 if(id==='trS'){ S.s=e.target.value; if(S.cmp===S.s) S.cmp=''; S.tried=null; }
 else if(id==='trC') S.cmp=e.target.value;
 else if(id==='trT'){ var v=e.target.value.trim(); if(/^\d+$/.test(v)&&+v>=500&&+v<=100000){ S.tgt[S.s]=+v; S.tried=null; PX.toast(L('目标已更新','Target updated')); } else S.tried=v; }
 else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-d],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.d!=null) S.d=+d.d;
 else if(d.act==='csv'){ var rows=[[L('门店','Store'),L('日期','Date'),L('杯数','Cups'),L('营业额','Revenue'),L('客单价','Avg ticket'),L('目标','Target')]]; STORES.forEach(function(s){ DAYS.forEach(function(dd,i){ var x=gen(s,i); rows.push([SN(s),'2026-'+dd,x?x.cups:'',x?x.rev:'',x?(x.rev/x.cups).toFixed(1):'',S.tgt[s]]); }); }); PX.csv('tillroll-7days.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('门店、日期和目标回到示例。','Store, day and targets return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
