/* WashLane — car-wash bay queue. Four bays drawn from above; each car shows how much of its wash is left. Arrivals join
   the queue with plate and service; the board estimates each car's wait from when bays free up and flags waits over
   20 minutes. Finished cars wait for pickup. Fictional shop; no payment or SMS. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SV={q:{n:LL('快洗','Quick wash'),m:10,p:15},s:{n:LL('标准洗','Standard wash'),m:20,p:30},f:{n:LL('精洗','Detail wash'),m:40,p:80}};
var COL=['#E63946','#457B9D','#2A9D8F','#F4A261','#6D597A','#264653'];
function seed(){ return {t:600,err:null,draft:null,
 bays:[{id:'c1',pl:LL('浙A·3K821','ZA-3K821'),sv:'s',st:590,c:0},{id:'c2',pl:LL('浙A·7D530','ZA-7D530'),sv:'f',st:575,c:1},null,{id:'c3',pl:LL('浙B·1F002','ZB-1F002'),sv:'q',st:598,c:2}],
 q:[{id:'c4',pl:LL('浙A·9M113','ZA-9M113'),sv:'s',arr:596,c:3},{id:'c5',pl:LL('浙A·2H668','ZA-2H668'),sv:'f',arr:599,c:4}],
 done:[{id:'c0',pl:LL('浙A·5P447','ZA-5P447'),sv:'q',fin:597,c:5,pick:false}],rev:15,n:1}; }
var st=PX.store('washlane',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function clock(m){ return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function left(c){ return Math.max(0,c.st+SV[c.sv].m-S.t); }
function waits(){ var free=S.bays.map(function(c){ return c?left(c):0; }); return S.q.map(function(x){ var i=free.indexOf(Math.min.apply(null,free)),w=free[i]; free[i]+=SV[x.sv].m; return w; }); }
function nextWait(){ var free=S.bays.map(function(c){ return c?left(c):0; }); S.q.forEach(function(x){ var i=free.indexOf(Math.min.apply(null,free)); free[i]+=SV[x.sv].m; }); return Math.min.apply(null,free); }
function lane(){ return '<svg viewBox="0 0 400 260" class="xc-svg" role="img" aria-label="'+L('4 个洗车位','Four wash bays')+'"><rect width="400" height="260" rx="16" fill="#DDE7EE"/>'+S.bays.map(function(c,i){ var x=14+i*96; var o='<rect x="'+x+'" y="14" width="84" height="232" rx="10" fill="#F7FAFC" stroke="#9FB3C8" stroke-width="2" stroke-dasharray="6 6"/>';
  if(c){ var f=1-left(c)/SV[c.sv].m; o+='<g class="xc-car"><rect x="'+(x+14)+'" y="50" width="56" height="110" rx="16" fill="'+COL[c.c%6]+'"/><rect x="'+(x+20)+'" y="66" width="44" height="24" rx="6" fill="#CFE8FF"/><rect x="'+(x+20)+'" y="120" width="44" height="20" rx="6" fill="#CFE8FF"/></g><rect x="'+(x+10)+'" y="186" width="64" height="12" rx="6" fill="#D0D9E2"/><rect x="'+(x+10)+'" y="186" width="'+(64*f).toFixed(1)+'" height="12" rx="6" fill="#2A9D8F"/>'+[0,1,2].map(function(k){ return '<circle cx="'+(x+22+k*20)+'" cy="'+(220)+'" r="5" fill="#8ECAE6" opacity="'+(f<1?.9:.2)+'"/>'; }).join(''); }
  return o; }).join('')+'</svg>'; }
function paint(){ var dr=S.draft||{},w=waits(),nw=nextWait(),pick=S.done.filter(function(d){ return !d.pick; });
 $('#app').innerHTML=PX.ribbon(L('门店与车牌为虚构示例；不会发短信或收款','The shop and plates are fictional; no SMS or payment'))+'<div class="xc-wrap"><header class="xc-h"><h1>WashLane</h1><p>'+L('“前面还有几台，要等多久？”四个工位从上往下看，每台车下面的进度条就是还剩多少。新车登记车牌和项目进队列，看板按工位空出来的时间估算每台要等多久，超过 20 分钟标橙。','“How many ahead, how long?” Four bays seen from above, with a progress bar under each car. New arrivals join the queue with plate and service; the board estimates each wait from when bays free up and flags anything over 20 minutes.')+'</p></header>'
 +'<div class="xc-kpi"><div><b>'+clock(S.t)+'</b><span>'+L('现在','Now')+'</span></div><div><b>'+S.q.length+'</b><span>'+L('排队','In queue')+'</span></div><div class="'+(nw>20?'warn':'')+'"><b>'+L(nw+' 分',nw+' min')+'</b><span>'+L('新来要等','Wait if you arrive now')+'</span></div><div><b>¥'+S.rev+'</b><span>'+L('今日 '+S.n+' 台','Today, '+S.n+' cars')+'</span></div></div>'
 +'<div class="xc-main"><section class="xc-card">'+lane()+'<ul class="xc-bays">'+S.bays.map(function(c,i){ return '<li><b>'+L((i+1)+' 号位','Bay '+(i+1))+'</b>'+(c?'<span>'+esc(tx(c.pl))+' · '+T(SV[c.sv].n)+'</span><em>'+(left(c)?L('剩 '+left(c)+' 分',left(c)+' min left'):L('洗好了','Done'))+'</em>':'<span class="xc-free">'+L('空闲','Free')+'</span>')+'</li>'; }).join('')+'</ul><div class="xc-row"><button class="xc-b" data-act="t5">'+L('过 5 分钟','Plus 5 minutes')+'</button><button class="xc-b o" data-act="fill"'+(S.q.length&&S.bays.indexOf(null)>=0?'':' disabled')+'>'+L('叫下一台进位','Call the next car in')+'</button></div></section>'
 +'<section class="xc-card"><h2>'+L('排队','Queue')+'</h2>'+(S.q.length?'<ol class="xc-q">'+S.q.map(function(x,i){ return '<li class="'+(w[i]>20?'long':'')+'"><b>'+esc(tx(x.pl))+'</b><span>'+T(SV[x.sv].n)+' · '+L(clock(x.arr)+' 到',' arrived '+clock(x.arr))+'</span><em>'+L('约等 '+w[i]+' 分','~'+w[i]+' min')+'</em><button class="xc-lk" data-leave="'+x.id+'">'+L('不等了','Left')+'</button></li>'; }).join('')+'</ol>':'<p class="xc-empty">'+L('没人排队。','Nobody waiting.')+'</p>')
 +'<form id="qf" class="xc-form" novalidate><div class="xc-two"><label>'+L('车牌','Plate')+'<input id="q-p" maxlength="10" value="'+esc(dr.p||'')+'"></label><label>'+L('项目','Service')+'<select id="q-s">'+Object.keys(SV).map(function(k){ return '<option value="'+k+'"'+(dr.s===k?' selected':'')+'>'+T(SV[k].n)+' '+SV[k].m+L(' 分',' min')+' ¥'+SV[k].p+'</option>'; }).join('')+'</select></label></div><button class="xc-b">'+L('登记排队','Join the queue')+'</button></form>'+(S.err?'<p class="xc-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('待取车','Ready for pickup')+'</h2>'+(pick.length?'<ul class="xc-q">'+pick.map(function(d){ return '<li><b>'+esc(tx(d.pl))+'</b><span>'+L(clock(d.fin)+' 洗好','done '+clock(d.fin))+'</span><button class="xc-b o" data-pick="'+d.id+'">'+L('已取车','Picked up')+'</button></li>'; }).join('')+'</ul>':'<p class="xc-empty">'+L('没有待取的车。','No cars waiting for pickup.')+'</p>')+'</section></div>'
 +'<div class="xc-foot"><button class="xc-b o" data-act="csv">'+L('导出今日 CSV','Export today CSV')+'</button><button class="xc-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function tick(){ S.bays=S.bays.map(function(c){ if(c&&left(c)===0){ S.done.push({id:c.id,pl:c.pl,sv:c.sv,fin:c.st+SV[c.sv].m,c:c.c,pick:false}); S.rev+=SV[c.sv].p; S.n++; return null; } return c; }); }
function fill(){ for(var i=0;i<S.bays.length;i++){ if(!S.bays[i]&&S.q.length){ var x=S.q.shift(); S.bays[i]={id:x.id,pl:x.pl,sv:x.sv,st:S.t,c:x.c}; } } }
document.addEventListener('submit',function(e){ if(e.target.id!=='qf') return; e.preventDefault(); var p=$('#q-p').value.trim(),s=$('#q-s').value; S.draft={p:p,s:s}; var all=S.q.concat(S.bays.filter(Boolean),S.done.filter(function(c){return !c.pick;})).map(function(c){ return tx(c.pl).toUpperCase(); });
 if(S.t>=1380) S.err=LL('已经打烊，不再接新车','Closed for new arrivals');
 else if(p.length<4) S.err=LL('车牌至少 4 位','Plate needs at least 4 characters');
 else if(all.indexOf(p.toUpperCase())>=0) S.err=LL('这台车已排队、在洗或待取','That car is queued, washing or awaiting pickup');
 else if(S.q.length>=8) S.err=LL('排队已满 8 台，请车主稍后再来','Queue is full at 8 — ask the driver to come back later');
 else { S.q.push({id:PX.uid(),pl:p,sv:s,arr:S.t,c:Math.floor(Math.random()*6)}); S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-act],[data-leave],[data-pick]'); if(!t) return; var d=t.dataset;
 if(d.leave){ S.q=S.q.filter(function(x){ return x.id!==d.leave; }); save(); paint(); return; }
 if(d.pick){ S.done.forEach(function(x){ if(x.id===d.pick) x.pick=true; }); save(); paint(); return; }
 if(d.act==='t5'){ if(S.t>=1380&&!S.bays.some(Boolean)&&!S.q.length){ PX.toast(L('该打烊了','Time to close')); return; } S.t+=5; tick(); save(); paint(); return; }
 if(d.act==='fill'){ fill(); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('车牌','Plate'),L('项目','Service'),L('状态','Status'),L('时间','Time')]]; S.done.forEach(function(x){ rows.push([tx(x.pl),T(SV[x.sv].n),x.pick?L('已取车','Picked up'):L('待取车','Ready'),clock(x.fin)]); }); S.bays.forEach(function(c){ if(c) rows.push([tx(c.pl),T(SV[c.sv].n),L('洗车中','Washing'),clock(c.st)]); }); S.q.forEach(function(x){ rows.push([tx(x.pl),T(SV[x.sv].n),L('排队','Queued'),clock(x.arr)]); }); PX.csv('washlane-today.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('工位和队列回到示例。','Bays and queue return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
