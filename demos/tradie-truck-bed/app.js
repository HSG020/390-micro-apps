/* TruckBed — a tradesperson's day as a pickup bed seen from above. Today's jobs need materials; tap a material to load it into the 6×4 bed (items take 1–3 slots and have weight). Each job card goes green when everything it needs is aboard; payload over 800 kg is refused. Jobs have start times and drive minutes, so the route shows if you'll be late; cancel a job and its load is flagged to unload. Packing list CSV. Fictional jobs and materials. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var CAP=800,SLOTS=24;
function MAT(){ return {pvc:[L('PVC 管 4 米','PVC pipe 4 m'),2,6,'#7FA7C9'],cu:[L('铜管卷','Copper coil'),1,12,'#C27C4E'],tile:[L('瓷砖 1 箱','Tile box'),1,28,'#C9B79C'],cem:[L('水泥 50kg','Cement 50 kg'),1,50,'#9AA0A6'],ply:[L('多层板','Plywood sheet'),3,32,'#D9B26F'],tap:[L('水龙头','Mixer tap'),1,3,'#8FB3A6'],ladder:[L('人字梯','Step ladder'),3,14,'#E2A33B'],wire:[L('电线 100 米','Cable 100 m'),1,9,'#C95A4F'],sink:[L('洗手盆','Basin'),2,18,'#E7E4DD'],tool:[L('工具箱','Toolbox'),1,22,'#3E5B76'],gyps:[L('石膏板','Plasterboard'),3,26,'#EDEAE3'],tank:[L('热水器','Water heater'),3,45,'#B9C2CA']}; }
function JOBS(){ return [
 {id:'j1',n:L('柳岸 3 栋 · 换水龙头','Willowbank B3 · swap tap'),t:'08:30',drive:20,dur:45,need:{tap:1,tool:1,cu:1}},
 {id:'j2',n:L('南湖小学 · 厕所隔断','South Lake school · WC partition'),t:'10:00',drive:25,dur:120,need:{ply:2,tool:1,ladder:1}},
 {id:'j3',n:L('青石巷 · 卫生间铺砖','Bluestone Lane · bathroom tiles'),t:'13:30',drive:30,dur:150,need:{tile:4,cem:2,tool:1}},
 {id:'j4',n:L('桂园 · 装热水器','Osmanthus · fit water heater'),t:'16:30',drive:18,dur:60,need:{tank:1,pvc:1,wire:1,tool:1}}]; }
function seed(){ return {bed:['tool','tap','cu','ply','ply','ladder'],cancel:{},pick:'tile'}; }
var st=PX.store('truckbed',seed,1),S=st.s; function save(){ st.save(); }
function used(){ var M=MAT(); return S.bed.reduce(function(a,k){return a+M[k][1];},0); }
function kg(){ var M=MAT(); return S.bed.reduce(function(a,k){return a+M[k][2];},0); }
function have(k){ return S.bed.filter(function(x){return x===k;}).length; }
function demand(){ var d={}; JOBS().forEach(function(j){ if(S.cancel[j.id]) return; for(var k in j.need) d[k]=Math.max(d[k]||0,k==='tool'||k==='ladder'?1:0)+(k==='tool'||k==='ladder'?0:j.need[k]); }); return d; }
function short(j){ var D={},out=[]; JOBS().forEach(function(x){ if(S.cancel[x.id]) return; }); for(var k in j.need){ var need=k==='tool'||k==='ladder'?1:j.need[k]; var h=have(k); if(k!=='tool'&&k!=='ladder'){ var before=0; JOBS().forEach(function(x){ if(x.id<j.id&&!S.cancel[x.id]&&x.need[k]) before+=x.need[k]; }); h=Math.max(0,h-before); } if(h<need) out.push([k,need-h]); } return out; }
function tm(s){ var p=s.split(':'); return +p[0]*60+ +p[1]; } function hm(m){ return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function route(){ var t=S.depart==null?tm('07:40'):S.depart,out=[]; JOBS().forEach(function(j){ if(S.cancel[j.id]) return; var arr=t+j.drive,late=Math.max(0,arr-tm(j.t)); out.push({j:j,arr:arr,late:late}); t=Math.max(arr,tm(j.t))+j.dur; }); return {stops:out,end:t}; }
function bedHTML(){ var M=MAT(),cells=[],i=0; S.bed.forEach(function(k,idx){ cells.push('<button class="tb-it" style="--w:'+M[k][1]+';--c:'+M[k][3]+'" data-un="'+idx+'" aria-label="'+L('卸下 ','Unload ')+M[k][0]+'"><span>'+M[k][0]+'</span><small>'+M[k][2]+'kg</small></button>'); i+=M[k][1]; });
 for(;i<SLOTS;i++) cells.push('<i class="tb-free"></i>'); return cells.join(''); }
function paint(){ var M=MAT(),J=JOBS(),u=used(),w=kg(),R=route(),d=demand(),extra=[];
 for(var k in M){ var need=d[k]||0,h=have(k); if(h>need) extra.push([k,h-need]); }
 $('#app').innerHTML=PX.ribbon(L('演示：工单、材料和路程均为虚构','Demo: jobs, materials and drive times are fictional'))
 +'<div class="tb-w"><header><h1>TruckBed</h1><span>'+L('工匠的一天：今天的活，装进车斗','A tradie’s day: today’s jobs, loaded into the bed')+'</span></header><div class="tb-g">'
 +'<section class="tb-truck"><div class="tb-cab"><span>'+L('驾驶室','Cab')+'</span></div><div class="tb-bed" aria-label="'+L('车斗','Truck bed')+'">'+bedHTML()+'</div><div class="tb-gate"></div>'
 +'<label>'+L('出发时间（模拟）','Departure (simulated)')+' <input id="tbStart" type="time" value="'+hm(S.depart==null?460:S.depart)+'"></label><div class="tb-meters"><div><small>'+L('车斗格位','Bed slots')+'</small><b>'+u+' / '+SLOTS+'</b><i style="--p:'+(u/SLOTS*100)+'%"></i></div><div class="'+(w>CAP*0.9?'hot':'')+'"><small>'+L('载重','Payload')+'</small><b>'+w+' / '+CAP+' kg</b><i style="--p:'+Math.min(100,w/CAP*100)+'%"></i></div></div>'
 +'<div class="tb-shelf"><h3>'+L('料架：点一下装车','Yard: tap to load')+'</h3><div class="tb-mats">'+Object.keys(M).map(function(k){return '<button data-load="'+k+'" style="--c:'+M[k][3]+'"><span>'+M[k][0]+'</span><small>'+M[k][1]+L(' 格 · ',' slot · ')+M[k][2]+'kg'+(d[k]?' · '+L('需 ','need ')+d[k]:'')+'</small></button>';}).join('')+'</div>'
 +(extra.length?'<p class="tb-extra">'+L('可以卸下：','Can unload: ')+extra.map(function(x){return M[x[0]][0]+' ×'+x[1];}).join('、')+'</p>':'')+'</div></section>'
 +'<section class="tb-jobs"><h2>'+L('今天的活','Today’s jobs')+'</h2>'+J.map(function(j){ var c=S.cancel[j.id],sh=c?[]:short(j),stop=R.stops.filter(function(s){return s.j.id===j.id;})[0];
  return '<article class="tb-job'+(c?' cx':sh.length?' miss':' ok')+'"><div><b>'+j.t+'</b><span>'+j.n+'</span></div><p>'+(c?L('已取消','Cancelled'):sh.length?L('还缺 ','Missing ')+sh.map(function(x){return M[x[0]][0]+' ×'+x[1];}).join('、'):'✓ '+L('材料齐了','All materials aboard'))+'</p>'
  +(stop?'<p class="tb-eta'+(stop.late?' late':'')+'">'+L('预计 ','ETA ')+hm(stop.arr)+(stop.late?L('，迟到 ',' · late by ')+stop.late+L(' 分钟',' min'):L('，准时',' · on time'))+' · '+L('车程 ','drive ')+j.drive+'′</p>':'')
  +'<button class="tb-b o" data-cx="'+j.id+'">'+(c?L('恢复这单','Restore job'):L('客户取消','Client cancelled'))+'</button></article>'; }).join('')
 +'<p class="tb-mute">'+L(hm(S.depart==null?460:S.depart)+' 出车，收工约 ','Leave '+hm(S.depart==null?460:S.depart)+', finish about ')+hm(R.end)+'</p>'
 +'<div class="tb-btns"><button class="tb-b" data-act="auto">'+L('按工单自动装车','Auto-load for jobs')+'</button><button class="tb-b o" data-act="empty"'+(S.bed.length?'':' disabled')+'>'+L('全部卸下','Unload all')+'</button><button class="tb-b o" data-act="csv">'+L('装车单 CSV','Packing list CSV')+'</button><button class="tb-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'
 +(S.bed.length?'':'<p class="tb-mute">'+L('车斗是空的。点料架上的材料，或按「按工单自动装车」。','The bed is empty. Tap materials in the yard or press Auto-load.')+'</p>')+'</section></div></div>'; }
function load(k){ var M=MAT(); if(used()+M[k][1]>SLOTS){ PX.toast(L('车斗放不下了，还剩 '+(SLOTS-used())+' 格','No room—'+(SLOTS-used())+' slots left')); return false; } if(kg()+M[k][2]>CAP){ PX.toast(L('超载！再装就超过 '+CAP+' kg','Overload! That would exceed '+CAP+' kg')); return false; } S.bed.push(k); return true; }
document.addEventListener('change',function(e){if(e.target.id==='tbStart'&&/^\d{2}:\d{2}$/.test(e.target.value)){S.depart=tm(e.target.value);save();paint();}});
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-load],[data-un],[data-cx],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.load){ if(load(d.load)) PX.toast(L('已装上 ','Loaded ')+MAT()[d.load][0]); }
 else if(d.un!=null){ S.bed.splice(+d.un,1); }
 else if(d.cx){ S.cancel[d.cx]=!S.cancel[d.cx]; if(S.cancel[d.cx]) PX.toast(L('这单取消了，看看哪些料可以卸下','Job cancelled—see what can come off')); }
 else if(d.act==='auto'){ var D=demand(),fail=0; for(var k in D){ while(have(k)<D[k]){ if(!load(k)){ fail=1; break; } } if(fail) break; } if(!fail) PX.toast(L('按工单装好了','Loaded for all jobs')); }
 else if(d.act==='empty'){ PX.confirm(L('全部卸下？','Unload everything?'),L('车斗清空。','The bed will be empty.'),L('卸下','Unload'),function(){ S.bed=[]; save(); paint(); },true); return; }
 else if(d.act==='csv'){ var M=MAT(),D=demand(),rows=[[L('材料','Material'),L('已装','Loaded'),L('今天需要','Needed today'),L('格位','Slots'),L('重量kg','Weight kg')]]; Object.keys(M).forEach(function(k){ if(have(k)||D[k]) rows.push([M[k][0],have(k),D[k]||0,have(k)*M[k][1],have(k)*M[k][2]]); }); rows.push([],[L('合计','Total'),'','',used(),kg()]); PX.csv('truckbed-packing.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('车斗和工单回到示例。','Bed and jobs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
