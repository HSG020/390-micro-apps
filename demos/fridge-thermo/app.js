/* ColdCheck — a pharmacy cold-cabinet thermometer. Staff log the reading morning and afternoon; the glass tube
   shows the latest value against the 2–8 °C band, out-of-range readings require a corrective note, and the
   7-day strip shows missing records. Fictional pharmacy and readings; no sensor is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,LO=2,HI=8;
var DAYS=[LL('周一','Mon'),LL('周二','Tue'),LL('周三','Wed'),LL('周四','Thu'),LL('周五','Fri'),LL('周六','Sat'),LL('周日','Sun')];
function seed(){ return {fr:'f1',day:6,err:null,draft:null,
 fs:[{id:'f1',n:LL('1 号柜 · 胰岛素','Cabinet 1 · Insulin')},{id:'f2',n:LL('2 号柜 · 疫苗与生物制剂','Cabinet 2 · Vaccines & biologics')}],
 rd:[{f:'f1',d:0,s:'am',v:4.6,by:LL('王药师','Pharm. Wang')},{f:'f1',d:0,s:'pm',v:5.1,by:LL('王药师','Pharm. Wang')},{f:'f1',d:1,s:'am',v:4.9,by:LL('李店员','Clerk Li')},{f:'f1',d:1,s:'pm',v:9.4,by:LL('李店员','Clerk Li'),act:LL('门没关严，已关好，30 分钟后复测 6.2','Door was ajar; closed it, re-read 6.2 after 30 min')},{f:'f1',d:2,s:'am',v:5.5,by:LL('王药师','Pharm. Wang')},{f:'f1',d:3,s:'am',v:3.8,by:LL('王药师','Pharm. Wang')},{f:'f1',d:3,s:'pm',v:4.2,by:LL('李店员','Clerk Li')},{f:'f1',d:4,s:'am',v:5.0,by:LL('王药师','Pharm. Wang')},{f:'f1',d:4,s:'pm',v:5.7,by:LL('王药师','Pharm. Wang')},{f:'f1',d:5,s:'am',v:4.4,by:LL('李店员','Clerk Li')},{f:'f1',d:5,s:'pm',v:4.8,by:LL('李店员','Clerk Li')},{f:'f1',d:6,s:'am',v:6.3,by:LL('王药师','Pharm. Wang')},
  {f:'f2',d:4,s:'am',v:3.1,by:LL('王药师','Pharm. Wang')},{f:'f2',d:5,s:'am',v:1.4,by:LL('李店员','Clerk Li'),act:LL('温控调高一档，药品移到中层','Raised the setting one step, moved stock to the middle shelf')},{f:'f2',d:6,s:'am',v:3.6,by:LL('王药师','Pharm. Wang')}]}; }
var st=PX.store('coldcheck',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function mine(){ return S.rd.filter(function(r){ return r.f===S.fr; }); }
function get(d,s){ return mine().filter(function(r){ return r.d===d&&r.s===s; })[0]; }
function bad(v){ return v<LO||v>HI; }
function y(v){ return 250-(Math.max(-2,Math.min(14,v))+2)*12.5; }
function tube(){ var r=mine().slice(-1)[0],v=r?r.v:null,yy=v==null?250:y(v),c=v==null?'#9AA5B1':bad(v)?'#D62828':'#1D7FB5',tk='';
 for(var t=0;t<=12;t+=2) tk+='<line x1="96" x2="112" y1="'+y(t)+'" y2="'+y(t)+'" stroke="#334" stroke-width="2"/><text x="120" y="'+(y(t)+7)+'" class="wq-tk">'+t+'</text>';
 return '<svg viewBox="0 0 200 320" class="wq-svg" role="img" aria-label="'+(v==null?L('还没有读数','No reading yet'):v+' °C')+'"><rect x="62" y="20" width="26" height="240" rx="13" fill="#fff" stroke="#334" stroke-width="3"/><rect x="40" y="'+y(HI)+'" width="70" height="'+(y(LO)-y(HI))+'" fill="rgba(76,175,80,.28)"/><rect class="wq-merc" x="68" y="'+yy+'" width="14" height="'+(270-yy)+'" rx="7" fill="'+c+'"/><circle cx="75" cy="282" r="22" fill="'+c+'" stroke="#334" stroke-width="3"/>'+tk+'<text x="10" y="'+(y(HI)+7)+'" class="wq-tk g">8</text><text x="10" y="'+(y(LO)+7)+'" class="wq-tk g">2</text></svg>'; }
function strip(){ return '<div class="wq-strip">'+DAYS.map(function(dn,d){ return '<div class="wq-day'+(d===S.day?' cur':'')+'"><b>'+T(dn)+'</b>'+['am','pm'].map(function(s){ var r=get(d,s); return '<span class="wq-c '+(r?(bad(r.v)?(r.act?'fix':'bad'):'ok'):(d<S.day||(d===S.day&&s==='am')?'miss':'none'))+'" title="'+(r?r.v+' °C':'')+'">'+(r?r.v.toFixed(1):'—')+'</span>'; }).join('')+'</div>'; }).join('')+'</div>'; }
function paint(){ var dr=S.draft||{},m=mine(),miss=0,open=m.filter(function(r){ return bad(r.v)&&!r.act; }).length,last=m.slice(-1)[0];
 for(var d=0;d<=S.day;d++) ['am','pm'].forEach(function(s){ if(!get(d,s)&&(d<S.day||s==='am')) miss++; });
 $('#app').innerHTML=PX.ribbon(L('药店与读数为虚构示例；没有连接温度传感器','Pharmacy and readings are fictional; no sensor is connected'))+'<div class="wq-wrap"><header class="wq-h"><h1>ColdCheck</h1><p>'+L('冷藏药品要求 2–8 ℃，还要有完整的温度记录。早晚各读一次，超出范围必须写处理措施，漏记的格子一眼看到','Refrigerated medicines must stay at 2–8 °C with a complete temperature record. Read it morning and afternoon, write a corrective note for any out-of-range value, and see missing slots at a glance')+'</p></header>'
 +'<div class="wq-tabs" role="tablist">'+S.fs.map(function(f){ return '<button role="tab" aria-selected="'+(f.id===S.fr)+'" class="wq-tab'+(f.id===S.fr?' on':'')+'" data-fr="'+f.id+'">'+esc(tx(f.n))+'</button>'; }).join('')+'</div>'
 +'<div class="wq-kpi"><div class="'+(last&&bad(last.v)?'bad':'')+'"><b>'+(last?last.v.toFixed(1)+' °C':'—')+'</b><span>'+L('最近读数','Latest reading')+'</span></div><div class="'+(miss?'warn':'')+'"><b>'+miss+'</b><span>'+L('本周漏记','Missed this week')+'</span></div><div class="'+(open?'bad':'')+'"><b>'+open+'</b><span>'+L('超标未处理','Out of range, no note')+'</span></div><div><b>'+T(DAYS[S.day])+'</b><span>'+L('今天','Today')+'</span></div></div>'
 +'<div class="wq-main"><section class="wq-card wq-th">'+tube()+'<p class="wq-note">'+L('绿色区间 = 2–8 ℃','Green band = 2–8 °C')+'</p></section>'
 +'<section class="wq-card"><h2>'+L('记一次读数','Log a reading')+'</h2><form id="rf" class="wq-form" novalidate><div class="wq-2"><label>'+L('时段','Slot')+'<select id="r-s"><option value="am"'+(dr.s==='pm'?'':' selected')+'>'+L('上午','Morning')+'</option><option value="pm"'+(dr.s==='pm'?' selected':'')+'>'+L('下午','Afternoon')+'</option></select></label><label>'+L('温度 ℃','Temp °C')+'<input id="r-v" inputmode="decimal" maxlength="5" value="'+esc(dr.v||'')+'"></label></div><label>'+L('记录人','Recorded by')+'<input id="r-b" maxlength="12" value="'+esc(dr.b||'')+'"></label><label>'+L('超标处理措施（2–8 ℃ 以外必填）','Corrective action (required outside 2–8 °C)')+'<input id="r-a" maxlength="40" value="'+esc(dr.a||'')+'"></label><button class="wq-b">'+L('写进记录本','Write it in the log')+'</button></form>'+(S.err?'<p class="wq-err" role="alert">'+T(S.err)+'</p>':'')+'<div class="wq-row"><button class="wq-b o" data-act="next">'+L('翻到下一天','Next day')+'</button></div></section></div>'
 +'<section class="wq-card"><h2>'+L('本周记录','This week')+'</h2>'+strip()+'<p class="wq-leg"><i class="ok"></i>'+L('正常','OK')+' <i class="bad"></i>'+L('超标','Out of range')+' <i class="fix"></i>'+L('超标已处理','Out of range, handled')+' <i class="miss"></i>'+L('漏记','Missed')+'</p></section>'
 +'<section class="wq-card"><h2>'+L('超标与处理','Excursions and actions')+'</h2>'+(m.filter(function(r){ return bad(r.v); }).length?'<ul class="wq-list">'+m.filter(function(r){ return bad(r.v); }).map(function(r){ return '<li><b>'+T(DAYS[r.d])+' '+(r.s==='am'?L('上午','am'):L('下午','pm'))+' · '+r.v.toFixed(1)+' °C</b><span>'+(r.act?esc(tx(r.act)):'<em>'+L('还没写处理措施','No action recorded')+'</em>')+'</span><small>'+esc(tx(r.by))+'</small></li>'; }).join('')+'</ul>':'<p class="wq-empty">'+L('本周没有超标。','No excursions this week.')+'</p>')+'</section>'
 +'<div class="wq-foot"><button class="wq-b o" data-act="csv">'+L('导出温度记录 CSV','Export temperature log CSV')+'</button><button class="wq-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='rf') return; e.preventDefault(); var s=$('#r-s').value,v=$('#r-v').value.trim().replace('，','.'),b=$('#r-b').value.trim(),a=$('#r-a').value.trim(); S.draft={s:s,v:v,b:b,a:a};
 if(get(S.day,s)) S.err=LL('今天这个时段已经记过了','This slot is already logged today');
 else if(!/^-?\d{1,2}(\.\d)?$/.test(v)||+v<-20||+v>30) S.err=LL('温度填 -20 到 30，最多一位小数','Temperature must be -20 to 30, one decimal at most');
 else if(b.length<1) S.err=LL('写一下记录人','Enter who recorded it');
 else if(bad(+v)&&a.length<4) S.err=LL('超出 2–8 ℃，请写处理措施','Outside 2–8 °C — write the corrective action');
 else { var r={f:S.fr,d:S.day,s:s,v:+v,by:b}; if(a) r.act=a; S.rd.push(r); S.err=null; S.draft=null; save(); paint(); var mc=document.querySelector('.wq-merc'); if(mc){ mc.classList.add('rise'); } PX.toast(bad(+v)?L('已记录超标及处理','Excursion and action logged'):L('已记录','Logged')); return; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-fr],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.fr){ S.fr=d.fr; S.err=null; save(); paint(); return; }
 if(d.act==='next'){ if(S.day>=6){ PX.toast(L('本周已经翻完，可导出或恢复演示','The week is done — export or restore the demo')); return; } S.day++; S.err=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('冷柜','Cabinet'),L('日期','Day'),L('时段','Slot'),L('温度℃','Temp °C'),L('记录人','By'),L('处理措施','Action')]]; S.fs.forEach(function(f){ S.rd.filter(function(r){ return r.f===f.id; }).forEach(function(r){ rows.push([tx(f.n),T(DAYS[r.d]),r.s==='am'?L('上午','am'):L('下午','pm'),r.v.toFixed(1),tx(r.by),r.act?tx(r.act):'']); }); }); PX.csv('coldcheck-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('读数回到示例的一周。','Readings return to the sample week.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.draft=null; paint(); }); paint();
})();
