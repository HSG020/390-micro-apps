/* ColdRun — a delivery cold box with a chilled side and a hot side. Each order is packed into the right side; the rider
   logs the box temperature at least every 10 minutes. Cold food above 4°C, hot food below 60°C, a gap over 10 minutes
   or a trip over an hour is flagged; handover records the final reading. Fictional shop and riders. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SIDE={c:{n:LL('冷藏侧','Chilled side'),lim:4},h:{n:LL('保温侧','Hot side'),lim:60}};
function seed(){ return {t:690,err:null,draft:null,sel:'o1',
 o:[{id:'o1',n:LL('三文鱼刺身拼盘','Salmon sashimi platter'),s:'c',dep:665,r:[{t:665,v:2.8},{t:675,v:3.6},{t:688,v:4.9}],done:null},
 {id:'o2',n:LL('红烧牛腩饭 ×2','Braised beef rice ×2'),s:'h',dep:680,r:[{t:680,v:72},{t:688,v:66}],done:null},
 {id:'o3',n:LL('鲜切水果盒','Fresh fruit box'),s:'c',dep:620,r:[{t:620,v:3.1},{t:630,v:3.4},{t:640,v:3.9}],done:{t:648,v:3.8}}]}; }
var st=PX.store('coldrun',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function clock(m){ return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function last(o){ return o.r[o.r.length-1]; }
function bad(o,v){ return o.s==='c'?v>SIDE.c.lim:v<SIDE.h.lim; }
function flags(o){ var f=[],end=o.done?o.done.t:S.t; if(o.r.some(function(x){ return bad(o,x.v); })||(o.done&&bad(o,o.done.v))) f.push(o.s==='c'?LL('超过 4℃','Above 4°C'):LL('低于 60℃','Below 60°C')); var gap=0; for(var i=1;i<o.r.length;i++) gap=Math.max(gap,o.r[i].t-o.r[i-1].t); gap=Math.max(gap,end-last(o).t); if(gap>10) f.push(LL('记录间隔超 10 分钟','Gap over 10 minutes')); if(end-o.dep>60) f.push(LL('在途超 1 小时','Over an hour on the road')); return f; }
function box(){ var act=S.o.filter(function(o){ return !o.done; }),c=act.filter(function(o){ return o.s==='c'; }),h=act.filter(function(o){ return o.s==='h'; });
 function th(x,col,v,lim,cold){ var p=cold?Math.max(0,Math.min(1,(v+5)/20)):Math.max(0,Math.min(1,(v-30)/60)),warn=v!=null&&(cold?v>lim:v<lim); return '<rect x="'+(x-8)+'" y="60" width="16" height="150" rx="8" fill="#fff" stroke="#9FB0BF" stroke-width="2"/><rect x="'+(x-5)+'" y="'+(207-p*144).toFixed(1)+'" width="10" height="'+(p*144).toFixed(1)+'" rx="5" fill="'+(warn?'#D62828':col)+'"/><circle cx="'+x+'" cy="218" r="13" fill="'+(warn?'#D62828':col)+'"/>'; }
 var cv=c.length?Math.max.apply(null,c.map(function(o){ return last(o).v; })):null,hv=h.length?Math.min.apply(null,h.map(function(o){ return last(o).v; })):null;
 return '<svg viewBox="0 0 400 280" class="lg-svg" role="img" aria-label="'+L('保温箱：冷藏侧 '+c.length+' 单，保温侧 '+h.length+' 单','Box: '+c.length+' chilled, '+h.length+' hot')+'"><rect x="30" y="30" width="340" height="230" rx="22" fill="#FFB703"/><rect x="46" y="46" width="150" height="198" rx="12" fill="#D8F0FF"/><rect x="204" y="46" width="150" height="198" rx="12" fill="#FFE1D6"/>'
 +c.map(function(o,i){ return '<rect x="'+(60+(i%2)*62)+'" y="'+(170-Math.floor(i/2)*44)+'" width="54" height="38" rx="6" fill="'+(bad(o,last(o).v)?'#FFB4B4':'#fff')+'" stroke="#5B9BD5" stroke-width="2"/>'; }).join('')
 +h.map(function(o,i){ return '<rect x="'+(218+(i%2)*62)+'" y="'+(170-Math.floor(i/2)*44)+'" width="54" height="38" rx="6" fill="'+(bad(o,last(o).v)?'#FFB4B4':'#fff')+'" stroke="#E76F51" stroke-width="2"/>'; }).join('')
 +th(178,'#2B7BB9',cv,4,true)+th(336,'#E76F51',hv,60,false)+'</svg>'; }
function paint(){ var dr=S.draft||{},o=S.o.filter(function(x){ return x.id===S.sel; })[0],act=S.o.filter(function(x){ return !x.done; }),fl=S.o.filter(function(x){ return flags(x).length; }).length;
 $('#app').innerHTML=PX.ribbon(L('门店与骑手为虚构示例；没有连接温度探头','The shop and riders are fictional; no temperature probe is connected'))+'<div class="lg-wrap"><header class="lg-h"><h1>ColdRun</h1><p>'+L('保温箱分冷藏侧和保温侧。每单装进对应一侧，骑手至少每 10 分钟记一次箱温：冷食高于 4℃、热食低于 60℃、两次记录隔了超过 10 分钟、在途超过 1 小时，都会标出来；送达时再记一次交接温度。','The box has a chilled side and a hot side. Each order goes into its side and the rider logs the box temperature at least every 10 minutes: cold food above 4°C, hot food below 60°C, a gap over 10 minutes or more than an hour on the road are all flagged, and handover records one last reading.')+'</p></header>'
 +'<div class="lg-kpi"><div><b>'+clock(S.t)+'</b><span>'+L('现在','Now')+'</span></div><div><b>'+act.length+'</b><span>'+L('在途','On the road')+'</span></div><div class="'+(fl?'bad':'')+'"><b>'+fl+'</b><span>'+L('有异常','Flagged')+'</span></div></div>'
 +'<div class="lg-main"><section class="lg-card">'+box()+'<div class="lg-row"><button class="lg-b o" data-act="t5">'+L('过 5 分钟','Plus 5 minutes')+'</button></div><h2>'+L('装箱','Pack an order')+'</h2><form id="pf" class="lg-form" novalidate><div class="lg-two"><label>'+L('品名','Item')+'<input id="p-n" maxlength="16" value="'+esc(dr.n||'')+'"></label><label>'+L('放哪侧','Side')+'<select id="p-s">'+Object.keys(SIDE).map(function(k){ return '<option value="'+k+'"'+(dr.s===k?' selected':'')+'>'+T(SIDE[k].n)+'</option>'; }).join('')+'</select></label></div><label>'+L('装箱温度 ℃','Packing temperature °C')+'<input id="p-v" inputmode="decimal" value="'+esc(dr.v||'')+'"></label><button class="lg-b">'+L('装箱出发','Pack and go')+'</button></form>'+(S.perr?'<p class="lg-err" role="alert">'+T(S.perr)+'</p>':'')+'</section>'
 +'<section class="lg-card"><div class="lg-tabs">'+S.o.map(function(x){ var f=flags(x).length; return '<button class="lg-tab'+(x.id===S.sel?' on':'')+(f?' bad':'')+(x.done?' done':'')+'" data-o="'+x.id+'">'+esc(tx(x.n))+'</button>'; }).join('')+'</div>'
 +(o?'<h2>'+esc(tx(o.n))+'</h2><p class="lg-note">'+T(SIDE[o.s].n)+' · '+L(clock(o.dep)+' 出发','left '+clock(o.dep))+(o.done?' · '+L(clock(o.done.t)+' 送达 '+o.done.v+'℃','delivered '+clock(o.done.t)+' at '+o.done.v+'°C'):'')+'</p>'+(flags(o).length?'<ul class="lg-flags">'+flags(o).map(function(f){ return '<li>'+T(f)+'</li>'; }).join('')+'</ul>':'<p class="lg-ok">'+L('温度和时间都在范围内。','Temperature and time are within limits.')+'</p>')
 +'<ol class="lg-log">'+o.r.map(function(x){ return '<li class="'+(bad(o,x.v)?'bad':'')+'"><b>'+clock(x.t)+'</b><span>'+x.v+'℃</span></li>'; }).join('')+'</ol>'
 +(o.done?'':'<form id="rf" class="lg-form lg-row" novalidate><label>'+L('现在箱温 ℃','Box temperature now °C')+'<input id="r-v" inputmode="decimal" value="'+esc(S.rd||'')+'"></label><button class="lg-b o" name="k" value="log">'+L('记一次','Log reading')+'</button><button class="lg-b" name="k" value="end">'+L('送达交接','Hand over')+'</button></form>')
 :'<p class="lg-note">'+L('还没有订单。','No orders yet.')+'</p>')+(S.err?'<p class="lg-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div>'
 +'<div class="lg-foot"><button class="lg-b o" data-act="csv">'+L('导出温度记录 CSV','Export temperature log CSV')+'</button><button class="lg-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function num(v){ return v===''||isNaN(+v)?null:+v; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='pf'&&id!=='rf') return; e.preventDefault();
 if(id==='pf'){ var n=$('#p-n').value.trim(),s=$('#p-s').value,vv=$('#p-v').value.trim(),v=num(vv); S.draft={n:n,s:s,v:vv};
  if(n.length<2) S.perr=LL('写一下品名','Enter the item');
  else if(v===null||v<-20||v>100) S.perr=LL('温度填 -20 到 100 ℃','Temperature must be -20 to 100 °C');
  else if(bad({s:s},v)) S.perr=s==='c'?LL('冷食装箱就超过 4℃，先回冷柜','Cold food is already above 4°C — back to the fridge'):LL('热食装箱不到 60℃，先回锅加热','Hot food is under 60°C — reheat first');
  else if(S.o.filter(function(o){ return !o.done&&o.s===s; }).length>=6) S.perr=LL('这一侧满了','That side is full');
  else { var x={id:PX.uid(),n:n,s:s,dep:S.t,r:[{t:S.t,v:v}],done:null}; S.o.push(x); S.sel=x.id; S.perr=null; S.draft=null; }
 } else { var o=S.o.filter(function(x){ return x.id===S.sel; })[0],rv=$('#r-v').value.trim(),r=num(rv),k=e.submitter&&e.submitter.value||'log'; S.rd=rv;
  if(r===null||r<-20||r>100) S.err=LL('温度填 -20 到 100 ℃','Temperature must be -20 to 100 °C');
  else if(k==='log'&&last(o).t===S.t) S.err=LL('这一分钟已经记过了，过几分钟再记','Already logged this minute — try again later');
  else { if(k==='end') o.done={t:S.t,v:r}; else o.r.push({t:S.t,v:r}); S.err=null; S.rd=null; if(bad(o,r)) PX.toast(L('温度超出范围','Temperature out of range')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-o],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.o){ S.sel=d.o; S.err=null; save(); paint(); return; }
 if(d.act==='t5'){ S.t+=5; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('订单','Order'),L('侧','Side'),L('时间','Time'),L('温度','Temp'),L('异常','Flags')]]; S.o.forEach(function(o){ o.r.forEach(function(x){ rows.push([tx(o.n),T(SIDE[o.s].n),clock(x.t),x.v,flags(o).map(T).join('; ')]); }); if(o.done) rows.push([tx(o.n),T(SIDE[o.s].n),clock(o.done.t)+' '+L('交接','handover'),o.done.v,flags(o).map(T).join('; ')]); }); PX.csv('coldrun-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('订单和温度回到示例。','Orders and readings return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.perr=null; paint(); }); paint();
})();
