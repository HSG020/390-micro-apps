/* FilterWheel — HVAC maintenance contracts on a year wheel. A round 12-month dial: every contract is a coloured bead on the ring at the months its filter change / service is due (cycle 1/3/6/12 months from its start). A red hand points at "this month"; the inner ring lists what is due now, overdue (missed last visit) and contracts expiring within 60 days (renewal reminder). Click a bead or a row to open the contract card: mark serviced (logs date + filter size), change cycle, renew +12 months. Add contracts with validation; export the service schedule CSV. Reminders are simulated, nothing is sent. All data fictional. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var NOW=new Date(PX.today()+'T00:00:00'); var NM=NOW.getMonth();
function seed(){ return {sel:null,month:NM,c:[
 {id:'H01',name:L('悦来茶餐厅','Joy Tea House'),unit:L('风管机 ×3','Ducted ×3'),filter:'20×25×1',cyc:1,start:'2026-01-05',end:'2027-01-04',log:['2026-09-06']},
 {id:'H02',name:L('明德小学','Mingde Primary'),unit:L('多联机 ×12','VRF ×12'),filter:'16×20×2',cyc:3,start:'2025-11-10',end:'2026-11-09',log:['2026-08-12']},
 {id:'H03',name:L('林先生家','Mr Lin (home)'),unit:L('分体机 ×4','Split ×4'),filter:L('原厂滤网','OEM mesh'),cyc:6,start:'2026-04-18',end:'2027-04-17',log:['2026-04-18']},
 {id:'H04',name:L('云栖牙科','Cloud Dental'),unit:L('新风机 ×2','ERV ×2'),filter:'MERV13 24×24',cyc:3,start:'2026-02-01',end:'2026-12-15',log:['2026-05-03']},
 {id:'H05',name:L('星河写字楼 7F','Galaxy Tower 7F'),unit:L('风机盘管 ×20','Fan coil ×20'),filter:'12×24×1',cyc:1,start:'2025-12-01',end:'2026-11-30',log:['2026-10-02']},
 {id:'H06',name:L('甜心烘焙','Sweetheart Bakery'),unit:L('冷库机组','Cold room unit'),filter:L('冷凝器清洗','Condenser clean'),cyc:12,start:'2025-10-25',end:'2026-10-24',log:['2025-10-25']}]}; }
var st=PX.store('filterwheel',seed,1),S=st.s; function save(){ st.save(); }
var MON=function(i){ return L((i+1)+'月',['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]); };
function isoDate(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function months(d,n){var out=new Date(d),day=out.getDate();out.setDate(1);out.setMonth(out.getMonth()+n);out.setDate(Math.min(day,new Date(out.getFullYear(),out.getMonth()+1,0).getDate()));return out;}
function d(s){ var p=s.split('-'); return new Date(+p[0],+p[1]-1,+p[2]); }
function dueMonths(c){ var m=d(c.start).getMonth(),out=[]; for(var k=0;k<12;k+=c.cyc) out.push((m+k)%12); return out; }
function last(c){ return c.log.length?d(c.log[c.log.length-1]):d(c.start); }
function nextDue(c){ return months(last(c),c.cyc); }
function status(c){ var nd=nextDue(c), days=Math.round((nd-NOW)/864e5), exp=Math.round((d(c.end)-NOW)/864e5);
 return {days:days,over:days<0,soon:days>=0&&days<=31,exp:exp,expSoon:exp<=60}; }
var COL=['#E76F51','#2A9D8F','#E9C46A','#8AB17D','#6D597A','#457B9D','#F4A261','#B56576'];
function wheel(){ var R=150,cx=180,cy=180,h='';
 for(var i=0;i<12;i++){ var a0=(i/12)*2*Math.PI-Math.PI/2,a1=((i+1)/12)*2*Math.PI-Math.PI/2; var x0=cx+R*Math.cos(a0),y0=cy+R*Math.sin(a0),x1=cx+R*Math.cos(a1),y1=cy+R*Math.sin(a1);
  h+='<path class="fw-seg'+(i===S.month?' on':'')+(i===NM?' now':'')+'" data-m="'+i+'" role="button" tabindex="0" aria-label="'+L('选择'+MON(i),'Select '+MON(i))+'" aria-pressed="'+(i===S.month)+'" d="M'+cx+' '+cy+' L'+x0.toFixed(1)+' '+y0.toFixed(1)+' A'+R+' '+R+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' Z"><title>'+MON(i)+'</title></path>';
  var am=((i+.5)/12)*2*Math.PI-Math.PI/2; h+='<text class="fw-mt" x="'+(cx+(R+18)*Math.cos(am)).toFixed(1)+'" y="'+(cy+(R+18)*Math.sin(am)+5).toFixed(1)+'" text-anchor="middle">'+MON(i)+'</text>'; }
 S.c.forEach(function(c,ci){ var rr=R-14-ci*13; if(rr<40) rr=40; dueMonths(c).forEach(function(m){ var am=((m+.5)/12)*2*Math.PI-Math.PI/2; var s=status(c); h+='<circle class="fw-bead'+(S.sel===c.id?' sel':'')+(m===NM&&s.over?' over':'')+'" data-sel="'+c.id+'" cx="'+(cx+rr*Math.cos(am)).toFixed(1)+'" cy="'+(cy+rr*Math.sin(am)).toFixed(1)+'" r="6" fill="'+COL[ci%COL.length]+'"><title>'+esc(c.name)+' · '+MON(m)+'</title></circle>'; }); });
 var ah=((NM+.5)/12)*2*Math.PI-Math.PI/2; h+='<line class="fw-hand" x1="'+cx+'" y1="'+cy+'" x2="'+(cx+(R+4)*Math.cos(ah)).toFixed(1)+'" y2="'+(cy+(R+4)*Math.sin(ah)).toFixed(1)+'"/><circle cx="'+cx+'" cy="'+cy+'" r="44" class="fw-hub"/><text x="'+cx+'" y="'+(cy-4)+'" text-anchor="middle" class="fw-hubt">'+MON(S.month)+'</text><text x="'+cx+'" y="'+(cy+16)+'" text-anchor="middle" class="fw-hubs">'+inMonth(S.month).length+L(' 单',' jobs')+'</text>';
 return '<svg viewBox="0 0 360 360" class="fw-svg" role="group" aria-label="'+L('全年保养轮盘','Year maintenance wheel')+'">'+h+'</svg>'; }
function inMonth(m){ return S.c.filter(function(c){ return dueMonths(c).indexOf(m)>=0; }); }
function row(c){ var s=status(c),ci=S.c.indexOf(c); return '<button class="fw-row'+(S.sel===c.id?' sel':'')+'" data-sel="'+c.id+'"><i style="background:'+COL[ci%COL.length]+'"></i><span><b data-noi18n>'+esc(c.name)+'</b><small data-noi18n>'+esc(c.unit)+' · '+L('每 '+c.cyc+' 个月','every '+c.cyc+' mo')+'</small></span><em class="'+(s.over?'r':s.soon?'y':'g')+'">'+(s.over?L('逾期 '+(-s.days)+' 天','Overdue '+(-s.days)+'d'):L(s.days+' 天后',''+s.days+'d left'))+'</em>'+(s.expSoon?'<em class="exp">'+(s.exp<0?L('合约已过期','Expired'):L(s.exp+' 天到期',s.exp+'d to renew'))+'</em>':'')+'</button>'; }
function card(){ var c=S.c.filter(function(x){return x.id===S.sel;})[0]; if(!c) return '<div class="fw-card empty">'+L('点轮盘上的珠子或左侧合约，查看保养卡','Tap a bead on the wheel or a contract to open its service card')+'</div>';
 var s=status(c); return '<div class="fw-card"><div class="fw-ch"><b data-noi18n>'+esc(c.name)+'</b><span>'+esc(c.id)+'</span></div><dl><dt>'+L('设备','Units')+'</dt><dd data-noi18n>'+esc(c.unit)+'</dd><dt>'+L('滤网规格','Filter')+'</dt><dd data-noi18n>'+esc(c.filter)+'</dd><dt>'+L('合约期','Term')+'</dt><dd>'+c.start+' → '+c.end+'</dd><dt>'+L('下次保养','Next service')+'</dt><dd class="'+(s.over?'r':'')+'">'+isoDate(nextDue(c))+'</dd></dl>'
 +'<label class="fw-l">'+L('周期','Cycle')+' <select data-cyc="'+c.id+'">'+[1,3,6,12].map(function(n){return '<option value="'+n+'"'+(n===c.cyc?' selected':'')+'>'+L('每 '+n+' 个月','every '+n+' mo')+'</option>';}).join('')+'</select></label>'
 +'<div class="fw-btns"><button class="fw-b" data-act="done">'+L('今天已保养','Serviced today')+'</button><button class="fw-b o" data-act="renew">'+L('续约 12 个月','Renew 12 months')+'</button><button class="fw-b o" data-act="remind">'+L('发续约提醒（模拟）','Send renewal reminder (sim)')+'</button><button class="fw-b o danger" data-act="del">'+L('删除合约','Delete')+'</button></div>'
 +'<div class="fw-log"><b>'+L('保养记录','Service log')+'</b>'+(c.log.length?c.log.slice().reverse().map(function(x){return '<span>✓ '+x+' · '+esc((c.serviceRecords&&c.serviceRecords[x]?c.serviceRecords[x].filter:c.filter))+'</span>';}).join(''):'<span>'+L('还没有记录','No visits yet')+'</span>')+'</div></div>'; }
function queues(){var groups=[['month',L('本月待保养','Due this month'),function(c){var n=nextDue(c);return n>=NOW&&n.getFullYear()===NOW.getFullYear()&&n.getMonth()===NM;}],['over',L('逾期保养','Overdue service'),function(c){return status(c).over;}],['renew',L('续约提醒','Renewals'),function(c){return status(c).expSoon;}]];return '<div class="fw-queues">'+groups.map(function(g){var list=S.c.filter(g[2]);return '<section data-queue="'+g[0]+'"><h3>'+g[1]+'</h3>'+ (list.length?list.map(function(c){return '<button class="fw-chip" data-sel="'+c.id+'">'+esc(c.name)+'</button>';}).join(''):'<span>'+L('暂无','None')+'</span>')+'</section>';}).join('')+'</div>';}
function paint(){ var due=S.c.filter(function(c){var s=status(c);return s.over||s.soon;}).length, exp=S.c.filter(function(c){return status(c).expSoon;}).length;
 $('#app').innerHTML=PX.ribbon(L('提醒短信为模拟，不会发送','Reminder messages are simulated, nothing is sent'))
 +'<div class="fw-w"><header class="fw-top"><div><h1>FilterWheel</h1><span>'+L('暖通保养合约 · 滤网更换周期年历','HVAC maintenance contracts · filter cycle year wheel')+'</span></div><div class="fw-kpi"><span><b>'+S.c.length+'</b>'+L('份合约','contracts')+'</span><span class="'+(due?'y':'')+'"><b>'+due+'</b>'+L('30 天内要做','due ≤30d')+'</span><span class="'+(exp?'r':'')+'"><b>'+exp+'</b>'+L('60 天内到期','renew ≤60d')+'</span></div></header>'
 +queues()+'<div class="fw-g"><section class="fw-list"><h2>'+L('合约','Contracts')+'</h2>'+(S.c.length?S.c.map(row).join(''):'<p class="fw-empty">'+L('还没有合约，在下面新增一份','No contracts — add one below')+'</p>')
 +'<form class="fw-add" id="add"><b>'+L('新增合约','Add contract')+'</b><input name="name" placeholder="'+L('客户名称','Client name')+'" maxlength="30"><input name="unit" placeholder="'+L('设备，如 分体机 ×2','Units, e.g. Split ×2')+'" maxlength="30"><input name="filter" placeholder="'+L('滤网规格','Filter size')+'" maxlength="24"><select name="cyc"><option value="1">'+L('每月','Monthly')+'</option><option value="3" selected>'+L('每季','Quarterly')+'</option><option value="6">'+L('每半年','Half-yearly')+'</option><option value="12">'+L('每年','Yearly')+'</option></select><input name="start" type="date" value="'+isoDate(NOW)+'"><button class="fw-b">'+L('加入轮盘','Add to wheel')+'</button></form></section>'
 +'<section class="fw-dial">'+wheel()+'<div class="fw-mon"><h3>'+MON(S.month)+L(' 要做',' jobs')+'</h3>'+(inMonth(S.month).length?inMonth(S.month).map(function(c){return '<button class="fw-chip" data-sel="'+c.id+'" data-noi18n>'+esc(c.name)+'</button>';}).join(''):'<span>'+L('这个月没有保养','Nothing due this month')+'</span>')+'</div></section>'
 +'<section>'+card()+'<div class="fw-btns"><button class="fw-b o" data-act="csv">'+L('导出全年排程 CSV','Export year schedule CSV')+'</button><button class="fw-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='add') return; e.preventDefault(); var f=e.target, v=function(n){return (f[n].value||'').trim();};
 if(!v('name')){ PX.toast(L('请填写客户名称','Enter the client name')); return; } if(!v('unit')){ PX.toast(L('请填写设备','Enter the units')); return; } if(!v('start')){ PX.toast(L('请选择开始日期','Pick a start date')); return; }
 if(S.c.some(function(c){return c.name===v('name');})){ PX.toast(L('已有同名客户的合约','A contract with that name exists')); return; }
 var sd=d(v('start')), ed=months(sd,12); ed.setDate(ed.getDate()-1);
 var id='H'+String(S.c.length+1).padStart(2,'0')+PX.uid('').slice(-2); S.c.push({id:id,name:v('name'),unit:v('unit'),filter:v('filter')||'—',cyc:+f.cyc.value,start:v('start'),end:isoDate(ed),log:[]}); S.sel=id; save(); paint(); PX.toast(L('已加入轮盘','Added to the wheel')); });
document.addEventListener('change',function(e){ if(e.target.dataset.cyc){ var c=S.c.filter(function(x){return x.id===e.target.dataset.cyc;})[0]; c.cyc=+e.target.value; save(); paint(); } });
function selectMonth(month,keyboard){
 if(!Number.isInteger(month)||month<0||month>11)return;
 S.month=month;save();paint();
 if(keyboard){var target=$('path[data-m="'+month+'"]');if(target)target.focus();}
}
document.addEventListener('keydown',function(e){
 var target=e.target;
 if(!target.matches||!target.matches('path[data-m]')||(e.key!=='Enter'&&e.key!==' ')||e.altKey||e.ctrlKey||e.metaKey||PX.isModalOpen())return;
 e.preventDefault();if(e.repeat)return;
 selectMonth(+target.dataset.m,true);
});
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-sel],[data-m]'); if(!b) return; var dd=b.dataset, c=S.c.filter(function(x){return x.id===S.sel;})[0];
 if(dd.m!=null){selectMonth(+dd.m,false);return;}
 else if(dd.sel){ S.sel=dd.sel; }
 else if(dd.act==='done'){ var t=isoDate(NOW); if(c.log[c.log.length-1]===t){ PX.toast(L('今天已经记过了','Already logged today')); return; } c.log.push(t); c.serviceRecords=c.serviceRecords||{}; c.serviceRecords[t]={date:t,filter:c.filter}; PX.toast(L('已记录保养，下次 ','Logged — next due ')+isoDate(nextDue(c))); }
 else if(dd.act==='renew'){ var e2=months(d(c.end),12); c.end=isoDate(e2); PX.toast(L('已续约至 ','Renewed to ')+c.end); }
 else if(dd.act==='remind'){ PX.toast(L('已生成续约提醒（模拟，未发送）','Renewal reminder prepared (simulated, not sent)')); return; }
 else if(dd.act==='del'){ PX.confirm(L('删除这份合约？','Delete this contract?'),esc(c.name),L('删除','Delete'),function(){ S.c=S.c.filter(function(x){return x!==c;}); S.sel=null; save(); paint(); },true); return; }
 else if(dd.act==='csv'){ if(!S.c.length){ PX.toast(L('没有合约可导出','No contracts to export')); return; } var rows=[[L('客户','Client'),L('设备','Units'),L('滤网','Filter'),L('周期(月)','Cycle (mo)'),L('保养月份','Service months'),L('下次保养','Next'),L('合约到期','Term end'),L('保养记录及滤网','Service dates and filters')]]; S.c.forEach(function(c){ rows.push([c.name,c.unit,c.filter,c.cyc,dueMonths(c).map(MON).join(' '),isoDate(nextDue(c)),c.end,c.log.map(function(x){return x+' '+(c.serviceRecords&&c.serviceRecords[x]?c.serviceRecords[x].filter:c.filter);}).join(' / ')]); }); PX.csv('filterwheel-schedule.csv',rows); return; }
 else if(dd.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('合约和记录恢复为示例。','Contracts and logs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_filterwheel_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
