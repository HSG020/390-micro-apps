/* DockLift — four loading docks, three forklifts. Before a forklift may work, its pre-shift check must be done; a move is
   refused if the driver has no licence, the load exceeds the truck's rated capacity, or the trailer at that dock is not
   chocked. Pedestrians in the dock zone pause all moves. Fictional warehouse. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CK=[LL('刹车','Brakes'),LL('喇叭与警示灯','Horn and lights'),LL('货叉与链条','Forks and chains'),LL('安全带','Seat belt')];
function seed(){ return {err:null,draft:null,ped:false,
 f:[{id:'f1',n:'FL-01',cap:2000,ck:[1,1,1,1]},{id:'f2',n:'FL-02',cap:1500,ck:[1,1,0,1]},{id:'f3',n:'FL-03',cap:3000,ck:[0,0,0,0]}],
 d:[{n:1,truck:true,chock:true},{n:2,truck:true,chock:false},{n:3,truck:false,chock:false},{n:4,truck:true,chock:true}],
 drv:[{n:LL('老周','Zhou'),lic:true},{n:LL('小林','Lin'),lic:true},{n:LL('实习生阿杰','Jie (trainee)'),lic:false}],
 m:[{id:'m1',f:'f1',d:1,drv:0,kg:1200,ok:true},{id:'m2',f:'f1',d:4,drv:1,kg:1800,ok:true}],rej:[{f:'f2',d:2,drv:2,kg:900,why:LL('无叉车证','No forklift licence')}]}; }
var st=PX.store('docklift',seed,1),S=st.s; function save(){ st.save(); }
function fk(id){ return S.f.filter(function(x){ return x.id===id; })[0]; }
function ready(f){ return f.ck.every(function(x){ return x; }); }
function dn(i){ var x=S.drv[i].n; return typeof x==='string'?x:T(x); }
function svg(){ var h='<svg viewBox="0 0 400 240" class="tm-svg" role="img" aria-label="'+L('四个装卸口','Four loading docks')+'"><rect x="0" y="0" width="400" height="240" fill="#E7E2D8"/><rect x="0" y="150" width="400" height="90" fill="#CFC8BA"/>';
 S.d.forEach(function(d,i){ var x=12+i*97; h+='<rect x="'+x+'" y="20" width="85" height="120" rx="6" fill="'+(d.truck?'#5B6770':'#F3F0EA')+'" stroke="#262626" stroke-width="2"/>'+(d.truck?'<rect x="'+(x+12)+'" y="34" width="61" height="90" rx="4" fill="#8A97A0"/><rect x="'+(x+4)+'" y="128" width="16" height="10" fill="'+(d.chock?'#16A34A':'#DC2626')+'"/><rect x="'+(x+65)+'" y="128" width="16" height="10" fill="'+(d.chock?'#16A34A':'#DC2626')+'"/>':''); });
 if(S.ped) h+='<circle cx="200" cy="180" r="10" fill="#DC2626"/><rect x="194" y="190" width="12" height="28" rx="5" fill="#DC2626"/>';
 S.f.forEach(function(f,i){ var x=40+i*120; h+='<g transform="translate('+x+',176)"><rect width="56" height="34" rx="6" fill="'+(ready(f)?'#D97706':'#A8A29E')+'"/><rect x="56" y="-14" width="6" height="48" fill="#262626"/><rect x="62" y="28" width="26" height="5" fill="#262626"/><circle cx="12" cy="38" r="7" fill="#262626"/><circle cx="44" cy="38" r="7" fill="#262626"/></g>'; });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{};
 $('#app').innerHTML=PX.ribbon(L('仓库、司机和货物均为虚构示例','The warehouse, drivers and loads are fictional'))+'<div class="tm-wrap"><header class="tm-h"><h1>DockLift</h1><p>'+L('四个装卸口、三台叉车。叉车先过班前点检才能干活；司机没证、货物超过叉车额定载重、或者那个口的车没塞轮挡，这一趟就不放行。有人走进装卸区，全部暂停。','Four docks, three forklifts. A forklift only works after its pre-shift check; a move is refused if the driver has no licence, the load is over the truck\'s rated capacity, or the trailer at that dock isn\'t chocked. Anyone walking into the dock zone pauses everything.')+'</p></header>'
 +'<div class="tm-kpi"><div><b>'+S.m.length+'</b><span>'+L('已放行','Moves cleared')+'</span></div><div class="'+(S.rej.length?'bad':'')+'"><b>'+S.rej.length+'</b><span>'+L('被拦下','Moves refused')+'</span></div><div class="'+(S.ped?'bad':'')+'"><b>'+(S.ped?L('有人','Person in zone'):L('无人','Clear'))+'</b><span>'+L('装卸区','Dock zone')+'</span></div></div>'
 +'<div class="tm-main"><section class="tm-card">'+svg()+'<div class="tm-row"><button class="tm-b o" data-act="ped">'+(S.ped?L('行人已离开','Person has left'):L('有人进入装卸区','Person entered zone'))+'</button></div>'
 +'<h2>'+L('装卸口','Docks')+'</h2><ul class="tm-list">'+S.d.map(function(d,i){ return '<li><b>'+L(d.n+' 号口','Dock '+d.n)+'</b><span>'+(d.truck?(d.chock?L('车已到 · 轮挡已塞','Trailer in · chocked'):L('车已到 · 未塞轮挡','Trailer in · not chocked')):L('空','Empty'))+'</span>'+(d.truck?'<button class="tm-b o" data-chock="'+i+'">'+(d.chock?L('取轮挡','Remove chocks'):L('塞轮挡','Chock'))+'</button>':'')+'<button class="tm-b o" data-truck="'+i+'">'+(d.truck?L('车开走','Trailer out'):L('车到','Trailer in'))+'</button></li>'; }).join('')+'</ul>'
 +'<h2>'+L('班前点检','Pre-shift check')+'</h2>'+S.f.map(function(f,i){ return '<div class="tm-ck"><b>'+f.n+' · '+L('额定 '+f.cap+' kg','rated '+f.cap+' kg')+'</b>'+CK.map(function(c,j){ return '<label><input type="checkbox" data-ck="'+i+'-'+j+'"'+(f.ck[j]?' checked':'')+'> '+T(c)+'</label>'; }).join('')+'</div>'; }).join('')+'</section>'
 +'<section class="tm-card"><h2>'+L('登记一趟搬运','Log a move')+'</h2><form id="mf" class="tm-form" novalidate><div class="tm-two"><label>'+L('叉车','Forklift')+'<select id="m-f">'+S.f.map(function(f){ return '<option value="'+f.id+'"'+(dr.f===f.id?' selected':'')+'>'+f.n+'</option>'; }).join('')+'</select></label><label>'+L('装卸口','Dock')+'<select id="m-d">'+S.d.map(function(d){ return '<option value="'+d.n+'"'+(+dr.d===d.n?' selected':'')+'>'+L(d.n+' 号口','Dock '+d.n)+'</option>'; }).join('')+'</select></label></div><div class="tm-two"><label>'+L('司机','Driver')+'<select id="m-r">'+S.drv.map(function(x,i){ return '<option value="'+i+'"'+(+dr.r===i?' selected':'')+'>'+esc(dn(i))+(x.lic?'':' '+L('（无证）','(no licence)'))+'</option>'; }).join('')+'</select></label><label>'+L('货重 kg','Load kg')+'<input id="m-k" inputmode="numeric" value="'+esc(dr.k||'')+'"></label></div><button class="tm-b">'+L('申请放行','Request clearance')+'</button></form>'+(S.err?'<p class="tm-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('放行记录','Cleared moves')+'</h2>'+(S.m.length?'<ol class="tm-log">'+S.m.slice().reverse().map(function(m){ return '<li><b>'+fk(m.f).n+' → '+L(m.d+' 号口','dock '+m.d)+'</b><span>'+esc(dn(m.drv))+' · '+m.kg+' kg</span></li>'; }).join('')+'</ol>':'<p class="tm-note">'+L('还没有放行的搬运。','No moves cleared yet.')+'</p>')
 +'<h2>'+L('被拦下','Refused')+'</h2>'+(S.rej.length?'<ol class="tm-log bad">'+S.rej.slice().reverse().map(function(m){ return '<li><b>'+fk(m.f).n+' → '+L(m.d+' 号口','dock '+m.d)+' · '+m.kg+' kg</b><span>'+T(m.why)+'</span></li>'; }).join('')+'</ol>':'<p class="tm-note">'+L('没有被拦下的。','Nothing refused.')+'</p>')+'</section></div>'
 +'<div class="tm-foot"><button class="tm-b o" data-act="csv">'+L('导出搬运记录 CSV','Export move log CSV')+'</button><button class="tm-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='mf') return; e.preventDefault();
 var f=fk($('#m-f').value),dno=+$('#m-d').value,d=S.d[dno-1],r=+$('#m-r').value,ks=$('#m-k').value.trim(),kg=+ks,why=null; S.draft={f:f.id,d:dno,r:r,k:ks};
 if(!ks||isNaN(kg)||kg<1||kg>10000){ S.err=LL('货重填 1–10000 kg','Load must be 1–10000 kg'); save(); paint(); return; }
 if(S.ped) why=LL('装卸区有行人','Person in the dock zone');
 else if(!ready(f)) why=LL('班前点检没做完','Pre-shift check not finished');
 else if(!S.drv[r].lic) why=LL('无叉车证','No forklift licence');
 else if(kg>f.cap) why=LL('超过额定载重 '+f.cap+' kg','Over rated capacity of '+f.cap+' kg');
 else if(!d.truck) why=LL('这个口没有车','No trailer at this dock');
 else if(!d.chock) why=LL('车没塞轮挡','Trailer not chocked');
 if(why){ S.rej.push({f:f.id,d:dno,drv:r,kg:kg,why:why}); S.err=why; } else { S.m.push({id:PX.uid(),f:f.id,d:dno,drv:r,kg:kg,ok:true}); S.err=null; S.draft=null; PX.toast(L('已放行','Cleared')); }
 save(); paint(); });
document.addEventListener('change',function(e){ var c=e.target.dataset&&e.target.dataset.ck; if(!c) return; var p=c.split('-'); S.f[+p[0]].ck[+p[1]]=e.target.checked?1:0; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-chock],[data-truck]'); if(!b) return; var d=b.dataset;
 if(d.chock!=null){ var x=S.d[+d.chock]; x.chock=!x.chock; save(); paint(); return; }
 if(d.truck!=null){ var y=S.d[+d.truck]; y.truck=!y.truck; y.chock=false; save(); paint(); return; }
 if(d.act==='ped'){ S.ped=!S.ped; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('结果','Result'),L('叉车','Forklift'),L('装卸口','Dock'),L('司机','Driver'),'kg',L('原因','Reason')]]; S.m.forEach(function(m){ rows.push([L('放行','Cleared'),fk(m.f).n,m.d,dn(m.drv),m.kg,'']); }); S.rej.forEach(function(m){ rows.push([L('拦下','Refused'),fk(m.f).n,m.d,dn(m.drv),m.kg,T(m.why)]); }); PX.csv('docklift-moves.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('点检、装卸口和记录回到示例。','Checks, docks and logs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
