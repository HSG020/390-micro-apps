/* SiteSky — a construction site's weather station. The safety officer logs wind force, temperature and rain each
   hour; each task on site is checked against stop rules (force 6+ halts work at height and crane lifts; 40 °C halts
   open-air work). Stops and resumptions are logged with who signed off. Fictional site; no sensor is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TASK=[{id:'h',n:LL('高处作业 · 脚手架','Work at height · scaffold'),r:function(w){ return w.f>=6?LL('6 级及以上大风','Wind force 6+'):w.r>=16?LL('暴雨','Torrential rain'):null; }},
 {id:'c',n:LL('塔吊吊装','Tower crane lifts'),r:function(w){ return w.f>=6?LL('6 级及以上大风','Wind force 6+'):null; }},
 {id:'o',n:LL('室外露天作业','Open-air work'),r:function(w){ return w.t>=40?LL('气温 40 ℃ 及以上','40 °C or above'):null; }},
 {id:'p',n:LL('混凝土浇筑','Concrete pour'),r:function(w){ return w.r>=4?LL('中雨以上，未覆盖不能浇（示例规则）','Moderate rain or more, no pour without cover (sample rule)'):null; }}];
function seed(){ return {hr:13,err:null,draft:null,
 rd:[{h:9,f:3,t:31,r:0},{h:10,f:4,t:33,r:0},{h:11,f:5,t:35,r:0},{h:12,f:6,t:36,r:0}],
 stop:{h:{why:LL('6 级及以上大风','Wind force 6+'),at:12},c:{why:LL('6 级及以上大风','Wind force 6+'),at:12}},
 log:[{k:'stop',task:'h',why:LL('6 级及以上大风','Wind force 6+'),h:12,by:LL('安全员 老周','Safety officer Zhou')},{k:'stop',task:'c',why:LL('6 级及以上大风','Wind force 6+'),h:12,by:LL('安全员 老周','Safety officer Zhou')}]}; }
var st=PX.store('sitesky',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function cur(){ return S.rd[S.rd.length-1]; }
function hh(h){ return ('0'+h).slice(-2)+':00'; }
function station(){ var w=cur()||{f:0,t:20,r:0},sp=w.f?Math.max(.25,2.4-w.f*.3):0,ty=200-Math.max(0,Math.min(45,w.t))*3.2,rh=Math.min(90,w.r*4);
 return '<svg viewBox="0 0 360 300" class="qx-svg" role="img" aria-label="'+L('风力 '+w.f+' 级，'+w.t+' ℃，雨量 '+w.r+' 毫米每小时','Wind force '+w.f+', '+w.t+' °C, rain '+w.r+' mm/h')+'"><rect x="0" y="270" width="360" height="30" fill="#8D6E63"/><rect x="96" y="60" width="8" height="210" fill="#546E7A"/><g class="qx-cups" style="animation-duration:'+(sp||0)+'s;'+(sp?'':'animation:none;')+'"><line x1="60" y1="60" x2="140" y2="60" stroke="#37474F" stroke-width="4"/><line x1="100" y1="20" x2="100" y2="100" stroke="#37474F" stroke-width="4"/><circle cx="60" cy="60" r="10" fill="#FFB300"/><circle cx="140" cy="60" r="10" fill="#FFB300"/><circle cx="100" cy="20" r="10" fill="#FFB300"/><circle cx="100" cy="100" r="10" fill="#FFB300"/></g><rect x="58" y="114" width="84" height="34" rx="6" fill="#fff" opacity=".9"/><text x="100" y="140" text-anchor="middle" class="qx-v">'+w.f+L(' 级',' Bft')+'</text>'
 +'<rect x="186" y="50" width="22" height="170" rx="11" fill="#fff" stroke="#37474F" stroke-width="3"/><rect x="191" y="'+ty+'" width="12" height="'+(222-ty)+'" fill="'+(w.t>=40?'#D32F2F':w.t>=37?'#F57C00':'#E53935')+'"/><circle cx="197" cy="232" r="16" fill="'+(w.t>=40?'#D32F2F':'#E53935')+'" stroke="#37474F" stroke-width="3"/><text x="197" y="40" text-anchor="middle" class="qx-v">'+w.t+'°</text>'
 +'<path d="M262 120 L322 120 L314 250 L270 250 Z" fill="#E3F2FD" stroke="#37474F" stroke-width="3"/><rect x="272" y="'+(248-rh)+'" width="40" height="'+rh+'" fill="#1E88E5" opacity=".75"/><text x="292" y="108" text-anchor="middle" class="qx-v">'+w.r+'</text></svg>'; }
function paint(){ var dr=S.draft||{},w=cur(),stp=Object.keys(S.stop);
 $('#app').innerHTML=PX.ribbon(L('工地与读数为虚构示例；没有连接传感器，规则仅作演示参考','Site and readings are fictional; no sensor is connected and rules are for illustration'))+'<div class="qx-wrap"><header class="qx-h"><h1>SiteSky</h1><p>'+L('大风、高温、暴雨来了，哪些活该停、谁说停的、什么时候复工，全靠对讲机喊。每小时记一次读数，各工种按停工规则自动亮灯，停与复工都留签字','When wind, heat or storms hit, which jobs stop, who called it and when work resumed are shouted over the radio. Log a reading each hour, each job lights up against its stop rule, and every stop and restart is signed')+'</p></header>'
 +'<div class="qx-main"><section class="qx-sky">'+station()+'<p class="qx-at">'+L('最近读数 ','Latest reading ')+(w?hh(w.h):'—')+' · '+L('现在 ','now ')+hh(S.hr)+'</p></section>'
 +'<section class="qx-card"><h2>'+L('各工种','Jobs on site')+'</h2><ul class="qx-jobs">'+TASK.map(function(k){ var why=w?k.r(w):null,s=S.stop[k.id]; return '<li class="'+(s?'stop':why?'warn':'go')+'"><i aria-hidden="true"></i><div><b>'+T(k.n)+'</b><span>'+(s?L('已停工 · ','Stopped · ')+T(s.why)+L(' · '+hh(s.at)+' 起',' · since '+hh(s.at)):why?L('达到停工条件：','Stop condition met: ')+T(why):L('可以施工','Clear to work'))+'</span></div>'+(s&&!why?'<button class="qx-b" data-go="'+k.id+'">'+L('复工','Resume')+'</button>':!s&&why?'<button class="qx-b r" data-stop="'+k.id+'">'+L('下令停工','Order stop')+'</button>':'')+'</li>'; }).join('')+'</ul>'
 +'<label class="qx-sig">'+L('签字人','Signed by')+'<input id="s-by" maxlength="12" value="'+esc(dr.by||'')+'"></label>'+(S.serr?'<p class="qx-err" role="alert">'+T(S.serr)+'</p>':'')+'</section></div>'
 +'<div class="qx-main"><section class="qx-card"><h2>'+L('记一次读数（'+hh(S.hr)+'）','Log a reading ('+hh(S.hr)+')')+'</h2><form id="rf" class="qx-form" novalidate><div class="qx-3"><label>'+L('风力（级）','Wind force')+'<input id="r-f" inputmode="numeric" maxlength="2" value="'+esc(dr.f||'')+'"></label><label>'+L('气温 ℃','Temp °C')+'<input id="r-t" inputmode="numeric" maxlength="3" value="'+esc(dr.t||'')+'"></label><label>'+L('雨量 mm/h','Rain mm/h')+'<input id="r-r" inputmode="decimal" maxlength="4" value="'+esc(dr.r||'')+'"></label></div><button class="qx-b">'+L('记下并检查','Log and check')+'</button></form>'+(S.err?'<p class="qx-err" role="alert">'+T(S.err)+'</p>':'')+'<table class="qx-tb"><thead><tr><th>'+L('时间','Time')+'</th><th>'+L('风力','Wind')+'</th><th>℃</th><th>mm/h</th></tr></thead><tbody>'+S.rd.slice(-6).reverse().map(function(r){ return '<tr><td>'+hh(r.h)+'</td><td class="'+(r.f>=6?'bad':'')+'">'+r.f+'</td><td class="'+(r.t>=40?'bad':r.t>=37?'warn':'')+'">'+r.t+'</td><td>'+r.r+'</td></tr>'; }).join('')+'</tbody></table></section>'
 +'<section class="qx-card"><h2>'+L('停工与复工记录','Stop and resume log')+'</h2>'+(S.log.length?'<ul class="qx-list">'+S.log.slice().reverse().map(function(l){ var k=TASK.filter(function(x){ return x.id===l.task; })[0]; return '<li class="'+l.k+'"><b>'+hh(l.h)+'</b><span>'+(l.k==='stop'?L('停工 · ','Stop · '):L('复工 · ','Resume · '))+T(k.n)+(l.why?' · '+T(l.why):'')+'</span><small>'+esc(tx(l.by))+'</small></li>'; }).join('')+'</ul>':'<p class="qx-empty">'+L('今天还没有停工。','No stops today.')+'</p>')+'</section></div>'
 +'<div class="qx-foot"><button class="qx-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="qx-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='rf') return; e.preventDefault(); var f=$('#r-f').value.trim(),t=$('#r-t').value.trim(),r=$('#r-r').value.trim(); S.draft=Object.assign({},S.draft||{},{f:f,t:t,r:r});
 if(!/^\d{1,2}$/.test(f)||+f>12) S.err=LL('风力填 0 到 12 级','Wind force must be 0 to 12');
 else if(!/^-?\d{1,2}$/.test(t)||+t<-30||+t>50) S.err=LL('气温填 -30 到 50','Temperature must be -30 to 50');
 else if(!/^\d{1,3}(\.\d)?$/.test(r)||+r>200) S.err=LL('雨量填 0 到 200','Rain must be 0 to 200');
 else if(S.rd.some(function(x){ return x.h===S.hr; })) S.err=LL('这个整点已经记过了','This hour is already logged');
 else { S.rd.push({h:S.hr,f:+f,t:+t,r:+r}); S.hr=Math.min(23,S.hr+1); S.err=null; S.draft={by:(S.draft||{}).by}; var hit=TASK.filter(function(k){ return k.r(cur())&&!S.stop[k.id]; }).length; if(hit) PX.toast(L(hit+' 个工种达到停工条件',hit+' job(s) hit a stop condition')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-stop],[data-go],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.stop||d.go){ var by=$('#s-by').value.trim(); S.draft=Object.assign({},S.draft||{},{by:by}); if(by.length<2){ S.serr=LL('先写签字人','Enter who is signing'); save(); paint(); return; } S.serr=null; var w=cur();
  if(d.stop){ var k=TASK.filter(function(x){ return x.id===d.stop; })[0],why=k.r(w); S.stop[d.stop]={why:why,at:w.h}; S.log.push({k:'stop',task:d.stop,why:why,h:w.h,by:by}); }
  else { delete S.stop[d.go]; S.log.push({k:'go',task:d.go,h:w.h,by:by}); }
  save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('时间','Time'),L('动作','Action'),L('工种','Job'),L('原因','Reason'),L('签字','Signed')]]; S.log.forEach(function(l){ var k=TASK.filter(function(x){ return x.id===l.task; })[0]; rows.push([hh(l.h),l.k==='stop'?L('停工','Stop'):L('复工','Resume'),T(k.n),l.why?T(l.why):'',tx(l.by)]); }); rows.push([]); rows.push([L('时间','Time'),L('风力','Wind'),'°C','mm/h']); S.rd.forEach(function(r){ rows.push([hh(r.h),r.f,r.t,r.r]); }); PX.csv('sitesky-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('读数和停工记录回到示例。','Readings and stop log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.serr=null; paint(); }); paint();
})();
