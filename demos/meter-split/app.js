/* MeterSplit — shared-flat utilities split by meter readings and days at home. Electricity, water and gas each get an odometer-style meter; log readings with dates (a reading lower than the last is refused), the bill for the period is usage × unit price, then split by each flatmate's days at home in that period (days can't exceed the period). Mark shares paid, CSV. Fictional flat, prices and people. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var U=['elec','water','gas'];
function UN(k){ return {elec:L('电','Electricity'),water:L('水','Water'),gas:L('燃气','Gas')}[k]; }
var UNIT={elec:'kWh',water:'m³',gas:'m³'},COL={elec:'#D9A21B',water:'#2F79A8',gas:'#C2552E'};
function seed(){ return {u:'elec',price:{elec:0.62,water:4.9,gas:3.1},reads:{elec:[['2026-08-31',12408.2],['2026-09-30',12796.5]],water:[['2026-08-31',836.4],['2026-09-30',851.9]],gas:[['2026-08-31',302.7],['2026-09-30',311.2]]},
 people:[{id:'p1',n:L('小林','Lin'),days:30},{id:'p2',n:L('阿杰','Jay'),days:22},{id:'p3',n:L('思雨','Siyu'),days:30}],paid:{},form:null}; }
var st=PX.store('metersplit',seed,1),S=st.s; function save(){ st.save(); }
function per(k){ var r=S.reads[k]; if(r.length<2) return null; var a=r[r.length-2],b=r[r.length-1],days=Math.round((new Date(b[0])-new Date(a[0]))/864e5),use=Math.round((b[1]-a[1])*10)/10; return {from:a[0],to:b[0],days:days,use:use,bill:Math.round(use*S.price[k]*100)/100}; }
function split(k){var p=per(k);if(!p)return null;var total=S.people.reduce(function(a,x){return a+Math.min(x.days,p.days);},0),cents=Math.round(p.bill*100),rows=S.people.map(function(x){var d=Math.min(x.days,p.days),raw=total?cents*d/total:0;return {id:x.id,n:x.n,d:d,amt:Math.floor(raw)/100,frac:raw-Math.floor(raw)};});if(total){var remaining=cents-rows.reduce(function(a,x){return a+Math.round(x.amt*100);},0),rank=rows.slice().sort(function(a,b){return b.frac-a.frac;});for(var i=0;i<remaining;i++)rank[i%rank.length].amt=Math.round((rank[i%rank.length].amt+.01)*100)/100;}return rows;}
function invalidate(k){var p=per(k);if(p)Object.keys(S.paid).forEach(function(key){if(key.indexOf(k+'|'+p.to+'|')===0)delete S.paid[key];});}
function odo(v){ var s=v.toFixed(1).replace('.',''),pad=('0000000'+s).slice(-7); return '<div class="ms-odo" aria-label="'+v.toFixed(1)+'">'+pad.split('').map(function(c,i){return '<i class="'+(i===6?'dec':'')+'">'+c+'</i>';}).join('')+'</div>'; }
function money(v){ return '¥'+v.toFixed(2); }
function paint(){ var k=S.u,r=S.reads[k],last=r[r.length-1],p=per(k),sp=split(k),F=S.form,err=F&&F.tried?check(F):[];
 var all=0; U.forEach(function(x){ var q=per(x); if(q) all+=q.bill; });
 $('#app').innerHTML=PX.ribbon(L('演示：房间、单价和室友均为虚构','Demo: fictional flat, prices and flatmates'))
 +'<div class="ms-w"><header><h1>MeterSplit</h1><span>'+L('合租水电燃气：抄表、算账、按在家天数分','Shared-flat utilities: read the meter, work out the bill, split by days at home')+'</span></header>'
 +'<div class="ms-tabs" role="tablist">'+U.map(function(x){var q=per(x);return '<button role="tab" aria-selected="'+(k===x)+'" data-u="'+x+'" style="--c:'+COL[x]+'"><b>'+UN(x)+'</b><small>'+(q?money(q.bill):'—')+'</small></button>';}).join('')+'<span class="ms-all">'+L('本期合计 ','Period total ')+'<b>'+money(all)+'</b></span></div>'
 +'<div class="ms-g"><section class="ms-meter" style="--c:'+COL[k]+'"><div class="ms-face"><p>'+UN(k)+' · '+UNIT[k]+'</p>'+(last?odo(last[1]):odo(0))+'<div class="ms-disc"><i></i></div><small>'+(last?L('上次抄表 ','Last read ')+last[0]:L('还没抄过','No readings yet'))+'</small></div>'
 +'<div class="ms-price"><label>'+L('单价','Unit price')+' (¥/'+UNIT[k]+')<input id="msP" inputmode="decimal" value="'+S.price[k]+'"></label></div>'
 +(F?'<div class="ms-form"><label>'+L('抄表日期','Reading date')+'<input type="date" data-f="d" value="'+F.d+'"></label><label>'+L('读数','Reading')+' ('+UNIT[k]+')<input inputmode="decimal" data-f="v" value="'+F.v+'"></label>'+(err.length?'<ul class="ms-err">'+err.map(function(e){return '<li>'+e+'</li>';}).join('')+'</ul>':'')+'<div class="ms-btns"><button class="ms-b" data-act="saveR">'+L('记下读数','Save reading')+'</button><button class="ms-b o" data-act="cancel">'+L('取消','Cancel')+'</button></div></div>':'<div class="ms-btns"><button class="ms-b" data-act="newR">'+L('抄一次表','Log a reading')+'</button>'+(r.length?'<button class="ms-b o" data-act="undoR">'+L('删掉最后一次','Remove last reading')+'</button>':'')+'</div>')
 +'<ol class="ms-reads">'+r.slice().reverse().map(function(x){return '<li><span>'+x[0]+'</span><b>'+x[1].toFixed(1)+'</b></li>';}).join('')+'</ol></section>'
 +'<section class="ms-bill"><h2>'+L('本期账单','This period')+'</h2>'+(p?'<div class="ms-sum"><div><small>'+L('周期','Period')+'</small><b>'+p.from.slice(5)+' → '+p.to.slice(5)+'</b><span>'+p.days+L(' 天',' days')+'</span></div><div><small>'+L('用量','Usage')+'</small><b>'+p.use+'</b><span>'+UNIT[k]+'</span></div><div><small>'+L('金额','Bill')+'</small><b>'+money(p.bill)+'</b><span>× ¥'+S.price[k]+'</span></div></div>'
  +'<table class="ms-t"><thead><tr><th>'+L('室友','Flatmate')+'</th><th>'+L('在家天数','Days home')+'</th><th>'+L('应付','Share')+'</th><th></th></tr></thead><tbody>'+sp.map(function(x){var pk=k+'|'+p.to+'|'+x.id,pd=S.paid[pk];return '<tr><td>'+HD.esc(x.n)+'</td><td><input class="ms-days" data-days="'+x.id+'" inputmode="numeric" value="'+S.people.filter(function(q){return q.id===x.id;})[0].days+'" aria-label="'+L('在家天数','Days home')+'"><small>/ '+p.days+'</small></td><td><b>'+money(x.amt)+'</b></td><td><button class="ms-b '+(pd?'ok':'o')+'" data-paid="'+pk+'">'+(pd?'✓ '+L('已付','Paid'):L('标记已付','Mark paid'))+'</button></td></tr>';}).join('')+'</tbody></table>'
  +(S.people.some(function(x){return x.days>p.days;})?'<p class="ms-warn">'+L('有人填的天数超过了周期 '+p.days+' 天，按 '+p.days+' 天算。','Someone’s days exceed the '+p.days+'-day period; counted as '+p.days+'.')+'</p>':'')
  :'<p class="ms-empty">'+L('至少要抄两次表才能算出这一期。先按「抄一次表」。','You need two readings to work out a period. Press “Log a reading”.')+'</p>')
 +'<div class="ms-ppl"><input id="msN" maxlength="12" placeholder="'+L('新室友名字','New flatmate')+'"><button class="ms-b o" data-act="addP">'+L('加室友','Add flatmate')+'</button>'+(S.people.length>1?'<button class="ms-b o" data-act="rmP">'+L('移除最后一位','Remove last')+'</button>':'')+'</div>'
 +'<div class="ms-btns"><button class="ms-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ms-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function check(F){ var e=[],r=S.reads[S.u],last=r[r.length-1],v=Number(F.v);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(F.d||'')) e.push(L('请选日期','Pick a date')); else if(last&&F.d<=last[0]) e.push(L('日期要晚于上次抄表 '+last[0],'Date must be after the last reading, '+last[0]));
 if(F.v.trim()===''||!Number.isFinite(v)||v<0) e.push(L('读数要填数字','The reading must be a number')); else if(last&&v<last[1]) e.push(L('读数比上次 '+last[1].toFixed(1)+' 还小——表不会倒着走，检查一下','Lower than the last reading '+last[1].toFixed(1)+'—meters don’t run backwards')); else if(last&&v-last[1]>5000) e.push(L('一期用了 '+Math.round(v-last[1])+'，是不是多打了一位？','That’s '+Math.round(v-last[1])+' in one period—an extra digit?'));
 return e; }
document.addEventListener('input',function(e){ var t=e.target;
 if(t.dataset.f&&S.form){ S.form[t.dataset.f]=t.value; save(); return; }
 if(t.id==='msP'){ var v=Number(t.value); if(v>0&&v<100){ if(S.price[S.u]!==v)invalidate(S.u); S.price[S.u]=v; save(); t.classList.remove('bad'); } else t.classList.add('bad'); return; } });
document.addEventListener('change',function(e){ var t=e.target;
 if(t.dataset.days){ var v=Number(t.value); if(t.value.trim()===''||!Number.isInteger(v)||!(v>=0&&v<=366)){ PX.toast(L('天数要在 0 到 366 之间','Days must be 0–366')); paint(); return; } U.forEach(invalidate); S.people.filter(function(x){return x.id===t.dataset.days;})[0].days=v; save(); paint(); }
 if(t.id==='msP') paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-u],[data-act],[data-paid]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.u){ S.u=d.u; S.form=null; }
 else if(d.paid){ S.paid[d.paid]=!S.paid[d.paid]; }
 else if(d.act==='newR'){ var r=S.reads[S.u],last=r[r.length-1],dt=last?new Date(new Date(last[0]).getTime()+31*864e5).toISOString().slice(0,10):'2026-10-31'; S.form={d:dt,v:''}; }
 else if(d.act==='cancel') S.form=null;
 else if(d.act==='saveR'){ var F=S.form; F.tried=1; if(check(F).length){ save(); paint(); return; } S.reads[S.u].push([F.d,Math.round(parseFloat(F.v)*10)/10]); S.form=null; PX.toast(L('记下了，新一期已算好','Saved—the new period is worked out')); }
 else if(d.act==='undoR'){ PX.confirm(L('删掉最后一次读数？','Remove the last reading?'),L('上一期会重新成为当前期。','The previous period becomes current again.'),L('删除','Remove'),function(){ S.reads[S.u].pop(); save(); paint(); },true); return; }
 else if(d.act==='addP'){ var n=$('#msN').value.trim(); if(!n){ PX.toast(L('先写名字','Enter a name')); return; } if(S.people.some(function(x){return x.n===n;})){ PX.toast(L('已经有这个人了','Already in the list')); return; } if(S.people.length>=8){ PX.toast(L('最多 8 位','Up to 8 people')); return; } var p=per(S.u); U.forEach(invalidate); S.people.push({id:PX.uid('p'),n:n,days:p?p.days:30}); }
 else if(d.act==='rmP'){ U.forEach(invalidate); S.people.pop(); }
 else if(d.act==='csv'){ var rows=[[L('项目','Utility'),L('周期','Period'),L('用量','Usage'),L('单位','Unit'),L('金额','Bill'),L('室友','Flatmate'),L('在家天数','Days home'),L('应付','Share'),L('已付','Paid')]]; U.forEach(function(k){ var p=per(k); if(!p) return; split(k).forEach(function(x){ rows.push([UN(k),p.from+' → '+p.to,p.use,UNIT[k],p.bill,x.n,x.d,x.amt,S.paid[k+'|'+p.to+'|'+x.id]?L('是','yes'):'']); }); }); PX.csv('metersplit.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('读数、室友和付款状态回到示例。','Readings, flatmates and payments return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
