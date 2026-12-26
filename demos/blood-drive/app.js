/* DonorBus — pre-screening at a mobile blood donation bus. Checks age 18–55, weight (men ≥50 kg, women ≥45 kg),
   blood pressure (90–139 / 60–89) and the interval since the last donation: whole blood after whole blood 6 months,
   platelets after platelets 2 weeks, whole blood after platelets 4 weeks, platelets after whole blood 3 months.
   Deferred donors get the reason and the earliest date. A demo only; the on-site medical check decides. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var GOAL=40;
function today(){return PX.today();}
var KIND=[LL('全血 400 ml','Whole blood 400 ml'),LL('单采血小板','Platelets (apheresis)')];
function seed(){ return {err:null,draft:null,res:null,
 log:[{id:'D-01',k:0,ok:1,u:2},{id:'D-02',k:1,ok:1,u:1},{id:'D-03',k:0,ok:0,why:LL('距上次全血不满 6 个月','Under 6 months since last whole blood'),nx:'2026-12-03'},{id:'D-04',k:0,ok:1,u:2}]}; }
var st=PX.store('donorbus',seed,1),S=st.s; function save(){ st.save(); }
function addD(s,m,d){ var t=new Date(s+'T00:00:00Z'),day=t.getUTCDate(); t.setUTCDate(1);t.setUTCMonth(t.getUTCMonth()+m);var end=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();t.setUTCDate(Math.min(day,end)+d);return t.toISOString().slice(0,10); }
function vd(b){ if(!/^\d{4}-\d{2}-\d{2}$/.test(b)) return false; var d=new Date(b+'T00:00:00Z'); return !isNaN(d)&&d.toISOString().slice(0,10)===b&&b<=today(); }
function units(){ return S.log.reduce(function(s,x){ return s+(x.ok?x.u:0); },0); }
function bag(){ var u=units(),h=Math.min(1,u/GOAL)*120; return '<svg viewBox="0 0 320 190" class="qb-svg" role="img" aria-label="'+L('今日 '+u+' / '+GOAL+' 单位','Today '+u+' of '+GOAL+' units')+'"><rect x="0" y="0" width="320" height="190" fill="#FBF4F4"/><rect x="20" y="40" width="190" height="110" rx="24" fill="#fff" stroke="#2B1414" stroke-width="3"/><rect x="38" y="56" width="40" height="30" rx="4" fill="#BFDBFE"/><rect x="88" y="56" width="40" height="30" rx="4" fill="#BFDBFE"/><rect x="138" y="56" width="56" height="30" rx="4" fill="#BFDBFE"/><rect x="20" y="104" width="190" height="10" fill="#DC2626"/><circle cx="60" cy="152" r="14" fill="#2B1414"/><circle cx="170" cy="152" r="14" fill="#2B1414"/><text x="115" y="140" font-size="15" font-weight="700" text-anchor="middle" fill="#2B1414">'+L('献血车','Blood bus')+'</text>'
 +'<rect x="240" y="30" width="56" height="130" rx="16" fill="#fff" stroke="#2B1414" stroke-width="3"/><rect x="243" y="'+(157-h).toFixed(0)+'" width="50" height="'+h.toFixed(0)+'" rx="12" fill="#DC2626"/><text x="268" y="182" font-size="15" font-weight="700" text-anchor="middle" fill="#2B1414">'+u+'/'+GOAL+'</text></svg>'; }
function screen(d){ var a=+d.age,w=+d.w,sp=+d.sp,dp=+d.dp;
 if(d.age===''||isNaN(a)||a<10||a>100) return {e:LL('年龄请填 10–100 的数字','Age must be a number 10–100')};
 if(d.w===''||isNaN(w)||w<20||w>200) return {e:LL('体重请填 20–200 kg','Weight must be 20–200 kg')};
 if(d.sp===''||d.dp===''||isNaN(sp)||isNaN(dp)||sp<60||sp>220||dp<30||dp>150||dp>=sp) return {e:LL('血压请填收缩压和舒张压（如 118 / 76）','Enter systolic and diastolic pressure (e.g. 118 / 76)')};
 if(d.last&&!vd(d.last)) return {e:LL('上次献血日期格式是 年-月-日，且不能晚于今天','Last donation must be YYYY-MM-DD, not after today')};
 if(a<18||a>55) return {why:LL('年龄须在 18–55 岁','Age must be 18–55')};
 if(w<(d.sex==='m'?50:45)) return {why:d.sex==='m'?LL('男性体重须 ≥ 50 kg','Men need at least 50 kg'):LL('女性体重须 ≥ 45 kg','Women need at least 45 kg')};
 if(sp<90||sp>=140||dp<60||dp>=90) return {why:LL('血压须在 90–139 / 60–89 mmHg','Blood pressure must be 90–139 / 60–89 mmHg')};
 if(d.last){ var pk=+d.lk,k=+d.k,m=0,dd=0,why;
  if(pk===0&&k===0){ m=6; why=LL('距上次全血不满 6 个月','Under 6 months since last whole blood'); }
  else if(pk===1&&k===1){ dd=14; why=LL('距上次血小板不满 2 周','Under 2 weeks since last platelets'); }
  else if(pk===1&&k===0){ dd=28; why=LL('血小板后献全血要隔 4 周','Whole blood needs 4 weeks after platelets'); }
  else { m=3; why=LL('全血后献血小板要隔 3 个月','Platelets need 3 months after whole blood'); }
  var nx=addD(d.last,m,dd); if(nx>today()) return {why:why,nx:nx}; }
 return {ok:1}; }
function paint(){ var dr=S.draft||{sex:'f',k:'0',lk:'0'},def=S.log.filter(function(x){ return !x.ok; }).length;
 $('#app').innerHTML=PX.ribbon(L('献血车和献血者均为虚构；只是演示，以现场医护检查为准','Fictional bus and donors; a demo only — the on-site medical check decides'))+'<div class="qb-wrap"><header class="qb-h"><h1>DonorBus</h1><p>'+L('上车前先自查：年龄 18–55 岁，男 ≥ 50 kg、女 ≥ 45 kg，血压 90–139 / 60–89，并按上次献的类型算间隔。不合格的会写清原因和最早能再来的日期，不用白排队。','Pre-screen before boarding: age 18–55, men ≥ 50 kg and women ≥ 45 kg, blood pressure 90–139 / 60–89, and the interval since the last donation by type. Deferred donors see the reason and the earliest date to return.')+'</p></header>'
 +'<div class="qb-kpi"><div><b>'+S.log.filter(function(x){ return x.ok; }).length+'</b><span>'+L('今日通过','Passed today')+'</span></div><div><b>'+units()+' / '+GOAL+'</b><span>'+L('采集单位','Units collected')+'</span></div><div class="'+(def?'bad':'')+'"><b>'+def+'</b><span>'+L('暂缓献血','Deferred')+'</span></div></div>'
 +'<div class="qb-main"><section class="qb-card">'+bag()+'<p class="qb-rule">'+L('间隔：全血→全血 6 个月 · 血小板→血小板 2 周 · 血小板→全血 4 周 · 全血→血小板 3 个月','Intervals: whole→whole 6 months · platelets→platelets 2 weeks · platelets→whole 4 weeks · whole→platelets 3 months')+'</p>'
 +(S.res?'<p class="qb-note" role="status"><b>'+(S.res.ok?L('可以上车，请到 '+S.res.id+' 号座','Cleared — please take seat '+S.res.id):L('暂缓：','Deferred: ')+T(S.res.why)+(S.res.nx?L('，'+S.res.nx+' 起可以再来','; come back from '+S.res.nx):''))+'</b></p>':'')+'</section>'
 +'<section class="qb-card"><h2>'+L('上车前自查','Pre-screen')+'</h2><form id="bf" class="qb-form" novalidate><div class="qb-two"><label>'+L('年龄','Age')+'<input id="b-a" inputmode="numeric" maxlength="3" value="'+esc(dr.age||'')+'"></label><label>'+L('性别','Sex')+'<select id="b-s"><option value="f"'+(dr.sex==='f'?' selected':'')+'>'+L('女','Female')+'</option><option value="m"'+(dr.sex==='m'?' selected':'')+'>'+L('男','Male')+'</option></select></label></div>'
 +'<div class="qb-two"><label>'+L('体重 kg','Weight kg')+'<input id="b-w" inputmode="decimal" maxlength="5" value="'+esc(dr.w||'')+'"></label><label>'+L('本次献','Donating')+'<select id="b-k">'+KIND.map(function(k,i){ return '<option value="'+i+'"'+(String(dr.k)===String(i)?' selected':'')+'>'+T(k)+'</option>'; }).join('')+'</select></label></div>'
 +'<div class="qb-two"><label>'+L('收缩压','Systolic')+'<input id="b-sp" inputmode="numeric" maxlength="3" value="'+esc(dr.sp||'')+'"></label><label>'+L('舒张压','Diastolic')+'<input id="b-dp" inputmode="numeric" maxlength="3" value="'+esc(dr.dp||'')+'"></label></div>'
 +'<div class="qb-two"><label>'+L('上次献血日期（没献过留空）','Last donation (blank if never)')+'<input id="b-l" placeholder="2026-05-01" maxlength="10" value="'+esc(dr.last||'')+'"></label><label>'+L('上次类型','Last type')+'<select id="b-lk">'+KIND.map(function(k,i){ return '<option value="'+i+'"'+(String(dr.lk)===String(i)?' selected':'')+'>'+T(k)+'</option>'; }).join('')+'</select></label></div><button class="qb-b">'+L('自查','Check')+'</button></form>'+(S.err?'<p class="qb-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('今日记录','Today')+'</h2>'+(S.log.length?'<ol class="qb-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.ok?'':'bad')+'"><b>'+x.id+' · '+T(KIND[x.k])+'</b><span>'+(x.ok?L('通过 · '+x.u+' 单位','Passed · '+x.u+(x.u===1?' unit':' units')):L('暂缓 · ','Deferred · ')+T(x.why)+(x.nx?L('，'+x.nx+' 起','; from '+x.nx):''))+'</span></li>'; }).join('')+'</ol>':'<p class="qb-note">'+L('今天还没有人登记。','No one has checked in yet.')+'</p>')+'</section></div>'
 +'<div class="qb-foot"><button class="qb-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="qb-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='bf') return; e.preventDefault();
 var d={age:$('#b-a').value.trim(),sex:$('#b-s').value,w:$('#b-w').value.trim(),k:$('#b-k').value,sp:$('#b-sp').value.trim(),dp:$('#b-dp').value.trim(),last:$('#b-l').value.trim(),lk:$('#b-lk').value}; S.draft=d;
 var r=screen(d); if(r.e){ S.err=r.e; S.res=null; }
 else { var id='D-'+String(S.log.length+1).padStart(2,'0'),k=+d.k; S.err=null;
  if(r.ok){ S.log.push({id:id,k:k,ok:1,u:k===0?2:1}); S.res={ok:1,id:id}; S.draft=null; }
  else { S.log.push({id:id,k:k,ok:0,why:r.why,nx:r.nx||null}); S.res={why:r.why,nx:r.nx||null}; } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='csv'){ var rows=[[L('编号','ID'),L('类型','Type'),L('结果','Result'),L('单位','Units'),L('原因','Reason'),L('最早再来','Earliest return')]]; S.log.forEach(function(x){ rows.push([x.id,T(KIND[x.k]),x.ok?L('通过','Passed'):L('暂缓','Deferred'),x.ok?x.u:0,x.ok?'':T(x.why),x.nx||'']); }); PX.csv('donorbus-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('今日记录回到示例。','Today\'s log returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
