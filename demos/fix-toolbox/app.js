/* FixBox — property repair tickets as a red metal toolbox. Each drawer is a trade (水管 / 电路 / 门窗 / 电梯·公区);
   pull one out to see its work orders as tool tags. An order moves 报修 → 派单 → 上门 → 完工 → 业主确认 with a time
   stamp per step; urgent jobs have a 4-hour promise and normal ones 24 hours, overdue ones glow red. Owners rate the
   finished job. Simulated clock, validation, CSV. Fictional units and staff; no property system or SMS connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,H=36e5;
var TR=[{id:'pl',n:LL('水管','Plumbing'),ic:'🔧'},{id:'el',n:LL('电路','Electrical'),ic:'🔌'},{id:'dw',n:LL('门窗','Doors & windows'),ic:'🔩'},{id:'pb',n:LL('电梯·公区','Lifts & common areas'),ic:'🧰'}];
var STG=[LL('已报修','Reported'),LL('已派单','Assigned'),LL('已上门','On site'),LL('已完工','Done'),LL('业主确认','Signed off')];
var TECH=[LL('王师傅','Wang'),LL('李师傅','Li'),LL('赵师傅','Zhao')];
function seed(){ var n=Date.now(); return {off:0,dr:'pl',err:null,draft:null,rate:{},ord:[
 {id:'o1',u:'3-1202',tr:'pl',ds:LL('厨房水槽下面一直滴水','Kitchen sink drips underneath'),ur:1,ts:[n-6*H],tc:null},
 {id:'o2',u:'5-0801',tr:'pl',ds:LL('卫生间地漏返臭','Bathroom floor drain smells'),ur:0,ts:[n-30*H,n-26*H,n-4*H],tc:0},
 {id:'o3',u:'1-0303',tr:'el',ds:LL('客厅插座跳闸','Living-room socket trips the breaker'),ur:1,ts:[n-2*H,n-1.5*H],tc:1},
 {id:'o4',u:'2-1501',tr:'dw',ds:LL('阳台推拉门关不严','Balcony sliding door won’t close'),ur:0,ts:[n-50*H,n-46*H,n-30*H,n-29*H],tc:2},
 {id:'o5',u:LL('2 号楼','Block 2'),tr:'pb',ds:LL('电梯按钮 9 楼不亮','Lift button for floor 9 is dead'),ur:1,ts:[n-3*H,n-2.6*H,n-2*H,n-1*H,n-.5*H],tc:0,sc:4},
 {id:'o6',u:'4-0602',tr:'el',ds:LL('楼道灯不亮','Stairwell light is out'),ur:0,ts:[n-10*H],tc:null}]}; }
var st=PX.store('fixbox',seed,1),S=st.s; function save(){ st.save(); }
function now(){ return Date.now()+S.off*H; }
function tx(v){ return typeof v==='string'?v:T(v); }
function sla(o){ return o.ur?4:24; }
function late(o){ var end=o.ts.length>=4?o.ts[3]:now(); return end-o.ts[0]>sla(o)*H; }
function open(o){ return o.ts.length<4; }
function hrs(ms){ return Math.round(ms/H*10)/10; }
function tag(o){ var k=o.ts.length-1,left=o.ts[0]+sla(o)*H-now();
 return '<li class="gj-tag'+(late(o)&&open(o)?' late':'')+(k>=4?' fin':'')+'"><div class="gj-th"><b>'+esc(tx(o.u))+'</b>'+(o.ur?'<em>'+L('急','Urgent')+'</em>':'')+'<span>'+T(STG[k])+'</span></div><p>'+esc(tx(o.ds))+'</p>'
 +'<ol class="gj-steps">'+STG.map(function(s,i){ return '<li class="'+(i<=k?'on':'')+'" title="'+esc(T(s))+(o.ts[i]?' '+PX.time(o.ts[i]):'')+'"></li>'; }).join('')+'</ol>'
 +'<div class="gj-meta">'+(open(o)?(left>0?L('承诺时限还剩 ','Promise: ')+hrs(left)+L(' 小时',' h left'):L('已超时 ','Overdue by ')+hrs(-left)+L(' 小时',' h')):L('完工用时 ','Fixed in ')+hrs(o.ts[3]-o.ts[0])+L(' 小时',' h'))+(o.tc!=null?' · '+T(TECH[o.tc]):'')+(o.sc?' · '+'★'.repeat(o.sc):'')+'</div>'
 +'<div class="gj-act">'+(k===0?'<select data-tech="'+o.id+'" aria-label="'+L('派给','Assign to')+'"><option value="">'+L('派给…','Assign to…')+'</option>'+TECH.map(function(t,i){ return '<option value="'+i+'">'+T(t)+'</option>'; }).join('')+'</select>':k===1||k===2?'<button class="gj-b" data-next="'+o.id+'">'+(k===1?L('师傅已上门','Tech on site'):L('标记完工','Mark done'))+'</button>':k===3?'<span class="gj-rt">'+L('业主评分','Owner rating')+' '+[1,2,3,4,5].map(function(v){ return '<button class="gj-star" data-rate="'+o.id+':'+v+'" aria-label="'+v+'">★</button>'; }).join('')+'</span>':'')
 +(k<4?'<button class="gj-x" data-del="'+o.id+'">'+L('撤单','Withdraw')+'</button>':'')+'</div></li>'; }
function paint(){ var op=S.ord.filter(open),lt=op.filter(late).length,dn=S.ord.filter(function(o){ return !open(o); }),avg=dn.length?hrs(dn.reduce(function(a,o){ return a+o.ts[3]-o.ts[0]; },0)/dn.length):0,sc=S.ord.filter(function(o){ return o.sc; }),avs=sc.length?(sc.reduce(function(a,o){ return a+o.sc; },0)/sc.length).toFixed(1):'–',cur=TR.filter(function(t){ return t.id===S.dr; })[0],list=S.ord.filter(function(o){ return o.tr===S.dr; }).sort(function(a,b){ return (open(b)-open(a))||(late(b)-late(a))||(a.ts[0]-b.ts[0]); }),dr=S.draft||{};
 $('#app').innerHTML=PX.ribbon(L('住户与工单为虚构示例；没有连接物业系统或短信，时间可快进模拟','Units and tickets are fictional; no property system or SMS is connected — the clock can be fast-forwarded'))+'<div class="gj-wrap"><header class="gj-h"><div><h1>FixBox</h1><p>'+L('报修单按工种放进工具箱抽屉：派没派、上没上门、超没超时，拉开就知道','Repair tickets sorted into toolbox drawers by trade: assigned, on site, overdue — pull a drawer and see')+'</p></div><div class="gj-clk"><b>'+PX.time(now())+'</b><button class="gj-b o" data-act="ff">'+L('快进 2 小时','+2 h')+'</button></div></header>'
 +'<div class="gj-kpi"><div><b>'+op.length+'</b><span>'+L('未完工','Open')+'</span></div><div><b class="'+(lt?'bad':'')+'">'+lt+'</b><span>'+L('超出承诺时限','Past promise')+'</span></div><div><b>'+avg+'h</b><span>'+L('平均完工用时','Avg time to fix')+'</span></div><div><b>'+avs+'</b><span>'+L('业主平均评分','Avg owner rating')+'</span></div></div>'
 +'<div class="gj-main"><section class="gj-box" aria-label="'+L('工具箱','Toolbox')+'"><div class="gj-handle" aria-hidden="true"></div><div class="gj-lid">FIXBOX</div>'+TR.map(function(t){ var os=S.ord.filter(function(o){ return o.tr===t.id&&open(o); }),l=os.filter(late).length; return '<button class="gj-drawer'+(t.id===S.dr?' on':'')+'" data-dr="'+t.id+'"><span class="gj-ic" aria-hidden="true">'+t.ic+'</span><b>'+T(t.n)+'</b><span class="gj-pull" aria-hidden="true"></span><small>'+os.length+L(' 单',' open')+(l?' · <i>'+l+L(' 超时',' late')+'</i>':'')+'</small></button>'; }).join('')+'</section>'
 +'<section class="gj-tray"><h2>'+cur.ic+' '+T(cur.n)+'</h2>'+(list.length?'<ul class="gj-tags">'+list.map(tag).join('')+'</ul>':'<p class="gj-empty">'+L('这个抽屉是空的，没有待修的单子。','This drawer is empty — nothing to fix here.')+'</p>')+'</section></div>'
 +'<section class="gj-card"><h2>'+L('新报修','New repair ticket')+'</h2><form id="newf" class="gj-form"><label>'+L('房号','Unit')+'<input id="n-u" maxlength="12" placeholder="3-1202" value="'+esc(dr.u||'')+'"></label><label>'+L('工种','Trade')+'<select id="n-tr">'+TR.map(function(t){ return '<option value="'+t.id+'"'+((dr.tr||S.dr)===t.id?' selected':'')+'>'+T(t.n)+'</option>'; }).join('')+'</select></label><label class="gj-ck"><input type="checkbox" id="n-ur"'+(dr.ur?' checked':'')+'> '+L('紧急（4 小时内）','Urgent (within 4 h)')+'</label><label class="w">'+L('问题描述','What’s wrong')+'<input id="n-d" maxlength="60" value="'+esc(dr.d||'')+'"></label><button class="gj-b">'+L('放进工具箱','Put it in the box')+'</button></form>'+(S.err?'<p class="gj-err" role="alert">'+T(S.err)+'</p>':'')+'<p class="gj-note">'+L('承诺时限：紧急 4 小时、普通 24 小时内完工。','Promise: urgent jobs fixed within 4 hours, normal ones within 24.')+'</p></section>'
 +'<div class="gj-foot"><button class="gj-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="gj-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function f(id){ return S.ord.filter(function(o){ return o.id===id; })[0]; }
document.addEventListener('submit',function(e){ if(e.target.id!=='newf') return; e.preventDefault();
 var u=$('#n-u').value.trim(),tr=$('#n-tr').value,ur=$('#n-ur').checked,d=$('#n-d').value.trim(); S.draft={u:u,tr:tr,ur:ur,d:d};
 if(!u) S.err=LL('请填房号','Enter the unit');
 else if(d.length<4) S.err=LL('问题描述至少 4 个字','Describe the problem in at least 4 characters');
 else if(S.ord.some(function(o){ return open(o)&&tx(o.u)===u&&o.tr===tr; })) S.err=LL('这户同一工种已有未完工的单，请在原单跟进','That unit already has an open ticket for this trade — follow up there');
 else { S.err=null; S.draft=null; S.ord.push({id:PX.uid('o'),u:u,tr:tr,ds:d,ur:ur?1:0,ts:[now()],tc:null}); S.dr=tr; PX.toast(L('已放进抽屉','In the drawer')); }
 save(); paint(); });
document.addEventListener('change',function(e){ var id=e.target.dataset&&e.target.dataset.tech; if(!id||e.target.value==='') return; var o=f(id); o.tc=+e.target.value; o.ts.push(now()); PX.toast(L('已派给 ','Assigned to ')+T(TECH[o.tc])); save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-dr],[data-next],[data-rate],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.dr){ S.dr=d.dr; }
 else if(d.next){ f(d.next).ts.push(now()); }
 else if(d.rate){ var p=d.rate.split(':'),o=f(p[0]); o.sc=+p[1]; o.ts.push(now()); PX.toast(L('业主已确认','Signed off by the owner')); }
 else if(d.del){ var x=f(d.del); PX.confirm(L('撤掉这张报修单？','Withdraw this ticket?'),esc(tx(x.u))+' · '+esc(tx(x.ds)),L('撤单','Withdraw'),function(){ S.ord=S.ord.filter(function(o){ return o!==x; }); save(); paint(); },true); return; }
 else if(d.act==='ff'){ S.off+=2; }
 else if(d.act==='csv'){ var rows=[[L('房号','Unit'),L('工种','Trade'),L('问题','Problem'),L('紧急','Urgent'),L('状态','Status'),L('师傅','Tech'),L('报修时间','Reported'),L('完工用时(小时)','Hours to fix'),L('超时','Overdue'),L('评分','Rating')]]; S.ord.forEach(function(o){ rows.push([tx(o.u),T(TR.filter(function(t){ return t.id===o.tr; })[0].n),tx(o.ds),o.ur?L('是','yes'):L('否','no'),T(STG[o.ts.length-1]),o.tc!=null?T(TECH[o.tc]):'',PX.date(o.ts[0])+' '+PX.time(o.ts[0]),o.ts[3]?hrs(o.ts[3]-o.ts[0]):'',late(o)?L('是','yes'):L('否','no'),o.sc||'']); }); PX.csv('fixbox.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('报修单和时钟回到示例。','Tickets and the clock return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
