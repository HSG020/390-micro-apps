/* ToolDrawer — repair tracking for a small landlord with 1–8 flats, drawn as a steel toolbox: one drawer per flat. Drawer labels show open jobs and a red tag when something is past its deadline (urgent 1 day, normal 3, low 7). Open a drawer to log a repair, assign a tradesperson, move it reported → booked → fixed → paid, and record cost. A demo calendar advances days. CSV export. Fictional flats, tenants and trades. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var PR={hi:[LL('紧急','Urgent'),1],mid:[LL('普通','Normal'),3],lo:[LL('不急','Low'),7]};
var SS=['rep','book','fix','paid'],SN={rep:LL('已报修','Reported'),book:LL('已约师傅','Booked'),fix:LL('已修好','Fixed'),paid:LL('已结账','Paid')};
var TR=[LL('老周水电','Zhou Plumbing'),LL('李师傅木工','Li Carpentry'),LL('快修家电','QuickFix Appliances')];
function seed(){ return {day:20,open:'u1',units:[{id:'u1',n:LL('3 号楼 502','Block 3 · 502')},{id:'u2',n:LL('3 号楼 801','Block 3 · 801')},{id:'u3',n:LL('梧桐里 12 号','12 Plane Tree Ln')},{id:'u4',n:LL('河滨 A-1','Riverside A-1')}],
 jobs:[{id:'j1',u:'u1',t:LL('厨房水槽漏水','Kitchen sink leaking'),p:'hi',s:'book',tr:0,c:0,d:19},{id:'j2',u:'u1',t:LL('卧室门锁卡','Bedroom lock sticking'),p:'lo',s:'rep',tr:null,c:0,d:18},{id:'j3',u:'u2',t:LL('热水器不点火','Water heater won’t ignite'),p:'hi',s:'fix',tr:2,c:180,d:17},{id:'j4',u:'u3',t:LL('阳台晾衣杆松动','Balcony rail loose'),p:'mid',s:'rep',tr:null,c:0,d:15},{id:'j5',u:'u2',t:LL('换纱窗','Replace fly screen'),p:'lo',s:'paid',tr:1,c:60,d:9}]}; }
var st=PX.store('tooldrawer',seed,1),S=st.s; function save(){ st.save(); }
function unit(id){ return S.units.filter(function(u){return u.id===id;})[0]; }
function due(j){ return j.d+PR[j.p][1]; }
function late(j){ return (j.s==='rep'||j.s==='book')&&S.day>due(j); }
function openJobs(u){ return S.jobs.filter(function(j){return j.u===u&&j.s!=='paid'&&j.s!=='fix';}); }
function drawer(u,i){ var o=openJobs(u.id),lt=o.some(late),on=S.open===u.id;
 return '<button class="td-dr'+(on?' on':'')+'" data-open="'+u.id+'" aria-expanded="'+on+'"><span class="td-lab">'+esc(T(u.n))+'</span><span class="td-cnt">'+(o.length?o.length+L(' 件待修',' open'):L('空','clear'))+'</span>'+(lt?'<span class="td-tag">'+L('超期','Overdue')+'</span>':'')+'<i class="td-h"></i></button>'; }
function paint(){ var u=unit(S.open),js=u?S.jobs.filter(function(j){return j.u===u.id;}):[],tot=S.jobs.reduce(function(a,j){return a+(+j.c||0);},0),lateN=S.jobs.filter(late).length;
 $('#app').innerHTML=PX.ribbon(L('演示：房源、租客和师傅都是虚构的，不会联系任何人','Demo: fictional flats, tenants and trades; nobody is contacted'))
 +'<div class="td-w"><header><h1>ToolDrawer</h1><span>'+L('小房东报修工具箱 · 一个抽屉一套房','Small-landlord repair toolbox · one drawer per flat')+'</span></header><div class="td-g">'
 +'<section class="td-box"><div class="td-top"><b>'+L('第 ','Day ')+S.day+L(' 天','')+'</b><button class="td-b o" data-act="day">'+L('过一天','Next day')+'</button></div>'+S.units.map(drawer).join('')
 +'<form id="nu" class="td-row"><input name="n" maxlength="20" placeholder="'+L('新房源名称','New flat name')+'" aria-label="'+L('新房源名称','New flat name')+'"><button class="td-b">'+L('加抽屉','Add drawer')+'</button></form><div class="td-sum"><span>'+L('超期 ','Overdue ')+'<b>'+lateN+'</b></span><span>'+L('维修花费 ','Repair spend ')+'<b>¥'+tot+'</b></span></div></section>'
 +'<section class="td-in">'+(u?'<div class="td-hd"><h2>'+esc(T(u.n))+'</h2><button class="td-b o" data-del="'+u.id+'">'+L('移除这个抽屉','Remove drawer')+'</button></div>'
 +'<form id="nj" class="td-new"><input name="t" maxlength="40" placeholder="'+L('报修内容，例如：马桶堵了','What’s broken, e.g. toilet blocked')+'" aria-label="'+L('报修内容','Issue')+'"><select name="p" aria-label="'+L('紧急程度','Priority')+'">'+Object.keys(PR).map(function(k){return '<option value="'+k+'"'+(k==='mid'?' selected':'')+'>'+T(PR[k][0])+' · '+PR[k][1]+L(' 天内',' d')+'</option>';}).join('')+'</select><button class="td-b">'+L('放进抽屉','Log repair')+'</button></form>'
 +(js.length?js.map(function(j){ var i=SS.indexOf(j.s); return '<div class="td-job p-'+j.p+(late(j)?' late':'')+'"><div class="td-jh"><b>'+esc(T(j.t))+'</b><span class="td-pr">'+T(PR[j.p][0])+'</span></div><div class="td-meta">'+L('报修 第 ','Logged day ')+j.d+L(' 天','')+' · '+L('期限 第 ','due day ')+due(j)+L(' 天','')+(late(j)?' · <em>'+L('已超期 ','overdue by ')+(S.day-due(j))+L(' 天',' d')+'</em>':'')+'</div>'
  +'<div class="td-steps">'+SS.map(function(s,k){return '<span class="'+(k<=i?'on':'')+'">'+T(SN[s])+'</span>';}).join('')+'</div>'
  +'<div class="td-ctl"><label>'+L('师傅','Trade')+'<select data-tr="'+j.id+'"><option value="">'+L('未指派','Unassigned')+'</option>'+TR.map(function(t,k){return '<option value="'+k+'"'+(j.tr===k?' selected':'')+'>'+T(t)+'</option>';}).join('')+'</select></label><label>'+L('费用 ¥','Cost ¥')+'<input type="number" min="0" step="10" data-c="'+j.id+'" value="'+(j.c>0||j.costSet||j.s==='paid'?j.c:'')+'"></label>'+(i<3?'<button class="td-b" data-adv="'+j.id+'">'+L('下一步：','Next: ')+T(SN[SS[i+1]])+'</button>':'')+'<button class="td-b o" data-rm="'+j.id+'" aria-label="'+L('删除','Delete')+'">✕</button></div></div>'; }).join('')
  :'<p class="td-empty">'+L('这个抽屉是空的，没有报修。上面填一条试试。','This drawer is empty — no repairs. Log one above.')+'</p>')
 :'<p class="td-empty">'+L('点左边的抽屉打开一套房。','Open a drawer on the left.')+'</p>')
 +'<div class="td-row"><button class="td-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="td-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function job(id){ return S.jobs.filter(function(j){return j.id===id;})[0]; }
document.addEventListener('submit',function(e){ var f=e.target; if(f.id==='nu'){ e.preventDefault(); var n=f.n.value.trim(); if(!n){ PX.toast(L('写个房源名','Enter a flat name')); return; } if(S.units.length>=8){ PX.toast(L('工具箱最多 8 个抽屉','Up to 8 drawers')); return; } var u={id:PX.uid('u'),n:n}; S.units.push(u); S.open=u.id; save(); paint(); }
 else if(f.id==='nj'){ e.preventDefault(); var t=f.t.value.trim(); if(t.length<2){ PX.toast(L('报修内容至少 2 个字','Describe the issue (2+ characters)')); return; } S.jobs.unshift({id:PX.uid('j'),u:S.open,t:t,p:f.p.value,s:'rep',tr:null,c:0,d:S.day}); save(); paint(); PX.toast(L('已记录','Logged')); } });
document.addEventListener('change',function(e){ var t=e.target;
 if(t.dataset.tr){ job(t.dataset.tr).tr=t.value===''?null:+t.value; } else if(t.dataset.c){ var v=+t.value; if(t.value.trim()===''||!Number.isFinite(v)||!(v>=0)){ PX.toast(L('费用不能为负','Cost can’t be negative')); paint(); return; } job(t.dataset.c).c=v; job(t.dataset.c).costSet=true; } else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-open],[data-adv],[data-rm],[data-del],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.open) S.open=d.open;
 else if(d.adv){ var j=job(d.adv),i=SS.indexOf(j.s); if(i===0&&j.tr==null){ PX.toast(L('先指派一位师傅','Assign a tradesperson first')); return; } if(i===2&&!(j.c>0||j.costSet)){ PX.toast(L('结账前填一下费用','Enter the cost before marking paid')); return; } j.s=SS[i+1]; }
 else if(d.rm){ var r=job(d.rm); PX.confirm(L('删除这条报修？','Delete this repair?'),esc(T(r.t)),L('删除','Delete'),function(){ S.jobs=S.jobs.filter(function(x){return x.id!==r.id;}); save(); paint(); },true); return; }
 else if(d.del){ var u=unit(d.del),n=S.jobs.filter(function(j){return j.u===u.id;}).length; PX.confirm(L('移除抽屉？','Remove drawer?'),esc(T(u.n))+(n?L('，里面的 ',' and its ')+n+L(' 条报修也会删除',' repair(s) will be deleted'):''),L('移除','Remove'),function(){ S.units=S.units.filter(function(x){return x.id!==u.id;}); S.jobs=S.jobs.filter(function(j){return j.u!==u.id;}); S.open=S.units[0]&&S.units[0].id; save(); paint(); },true); return; }
 else if(d.act==='day'){ S.day++; var n2=S.jobs.filter(late).length; if(n2) PX.toast(L('有 ','')+n2+L(' 条报修超期',' repair(s) overdue')); }
 else if(d.act==='csv'){ PX.csv('tooldrawer.csv',[[L('房源','Flat'),L('报修','Issue'),L('紧急','Priority'),L('状态','Status'),L('师傅','Trade'),L('费用','Cost'),L('报修日','Logged'),L('期限','Due'),L('超期','Overdue')]].concat(S.jobs.map(function(j){var u=unit(j.u);return [u?T(u.n):'',T(j.t),T(PR[j.p][0]),T(SN[j.s]),j.tr==null?'':T(TR[j.tr]),j.c,j.d,due(j),late(j)?L('是','yes'):''];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('抽屉和报修恢复为示例。','Drawers and repairs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
