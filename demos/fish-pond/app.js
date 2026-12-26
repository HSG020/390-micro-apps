/* PondScale — eight pegs round a commercial fishing pond. Anglers check in by the hour or by weight; the price board is fixed.
   Weighing happens in front of the angler: gross weight minus the bucket, and the angler confirms seeing the reading.
   The bill is computed from the board — no surprise fines or extra fees. Fictional pond and anglers. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var HR=30,JIN=15;
function seed(){ return {t:600,err:null,oerr:null,draft:null,sel:null,
 p:[{n:LL('老周','Zhou'),m:'h',in:480,out:null},null,{n:LL('阿强','Qiang'),m:'w',in:540,out:null},null,null,{n:LL('林姐','Lin'),m:'h',in:420,out:{t:570,g:0,tare:0,amt:90}},null,null],
 hist:[{n:LL('小马','Ma'),m:'w',hrs:0,kg:6.4,amt:192}]}; }
var st=PX.store('pondscale',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function clock(m){ return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function hrs(a){ return Math.max(1,Math.ceil((S.t-a.in)/60)); }
function pond(){ var h='<svg viewBox="0 0 400 240" class="dr-svg" role="group" aria-label="'+L('鱼塘 8 个钓位','Pond with 8 pegs')+'"><rect width="400" height="240" fill="#BBD7A6"/><ellipse cx="200" cy="120" rx="150" ry="80" fill="#3B82A0"/><ellipse cx="200" cy="120" rx="120" ry="58" fill="#4E9BBB"/>';
 S.p.forEach(function(a,i){ var ang=Math.PI*2*i/8-Math.PI/2,x=200+Math.cos(ang)*172,y=120+Math.sin(ang)*100,act=a&&!a.out;
  h+='<g role="button" tabindex="0" aria-label="'+L((i+1)+' 号钓位'+(act?' 已占用':' 空闲'),'Peg '+(i+1)+(act?' occupied':' free'))+'" data-p="'+i+'" class="dr-peg"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="16" fill="'+(act?(a.m==='h'?'#F59E0B':'#047857'):'#F0F6F2')+'" stroke="#17291F" stroke-width="'+(S.sel===i?4:2)+'"/>'+(act?'<line x1="'+x.toFixed(1)+'" y1="'+y.toFixed(1)+'" x2="'+(200+Math.cos(ang)*110).toFixed(1)+'" y2="'+(120+Math.sin(ang)*55).toFixed(1)+'" stroke="#17291F" stroke-width="2"/>':'')+'</g>'; });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},act=S.p.filter(function(a){ return a&&!a.out; }).length,sel=S.sel!=null?S.p[S.sel]:null;
 var side='';
 if(sel&&!sel.out){ var m=sel.m; side='<h2>'+L((S.sel+1)+' 号位 · ','Peg '+(S.sel+1)+' · ')+esc(tx(sel.n))+'</h2><p class="dr-note">'+(m==='h'?L('计时 · '+clock(sel.in)+' 入场 · 已 '+hrs(sel)+' 小时','By the hour · in at '+clock(sel.in)+' · '+hrs(sel)+(hrs(sel)>1?' hours':' hour')):L('斤塘 · '+clock(sel.in)+' 入场','By weight · in at '+clock(sel.in)))+'</p><form id="of" class="dr-form" novalidate>'+(m==='w'?'<div class="dr-two"><label>'+L('毛重（连桶）kg','Gross incl. bucket kg')+'<input id="o-g" inputmode="decimal"></label><label>'+L('空桶 kg','Empty bucket kg')+'<input id="o-t" inputmode="decimal"></label></div>':'')+'<label class="dr-chk"><input type="checkbox" id="o-s"> '+(m==='w'?L('当着钓友面称，钓友看过秤','Weighed in front of the angler, who saw the reading'):L('钓友确认入场和离场时间','Angler confirmed the times'))+'</label><button class="dr-b">'+L('离场结账','Check out')+'</button></form>'+(S.oerr?'<p class="dr-err" role="alert">'+T(S.oerr)+'</p>':''); }
 else side='<p class="dr-note">'+L('点塘边的空位或有人的位子。','Tap an empty or occupied peg by the pond.')+'</p>';
 $('#app').innerHTML=PX.ribbon(L('鱼塘与钓友为虚构示例','The pond and anglers are fictional'))+'<div class="dr-wrap"><header class="dr-h"><h1>PondScale</h1><p>'+L('塘边 8 个钓位，入场选计时（每小时 ¥30，不足 1 小时按 1 小时）或斤塘（每斤 ¥15）。斤塘当面称：毛重减空桶，钓友勾“看过秤”才算数；账单只按价目牌算，不加任何罚款和杂费。','Eight pegs around the pond. Anglers pay by the hour (¥30, part-hours rounded up) or by weight (¥15 per jin). Weighing happens in front of them — gross minus the empty bucket — and only counts once they confirm seeing the reading. The bill follows the price board, with no fines or extra fees.')+'</p></header>'
 +'<div class="dr-kpi"><div><b>'+clock(S.t)+'</b><span>'+L('现在','Now')+'</span></div><div><b>'+act+' / 8</b><span>'+L('在钓','Fishing')+'</span></div><div><b>¥'+S.hist.reduce(function(a,x){ return a+x.amt; },0)+'</b><span>'+L('今日已收','Taken today')+'</span></div></div>'
 +'<div class="dr-main"><section class="dr-card">'+pond()+'<div class="dr-row"><button class="dr-b o" data-act="t">'+L('过 30 分钟','Plus 30 minutes')+'</button></div>'+side+'</section>'
 +'<section class="dr-card"><h2>'+L('入场登记','Check in')+'</h2><form id="cf" class="dr-form" novalidate><div class="dr-two"><label>'+L('钓友','Angler')+'<input id="c-n" maxlength="10" value="'+esc(dr.n||'')+'"></label><label>'+L('钓位','Peg')+'<select id="c-p">'+S.p.map(function(a,i){ return (a&&!a.out)?'':'<option value="'+i+'"'+(+dr.p===i?' selected':'')+'>'+(i+1)+'</option>'; }).join('')+'</select></label></div><label>'+L('收费方式','Pricing')+'<select id="c-m"><option value="h">'+L('计时 ¥30/小时','By the hour ¥30')+'</option><option value="w"'+(dr.m==='w'?' selected':'')+'>'+L('斤塘 ¥15/斤','By weight ¥15/jin')+'</option></select></label><button class="dr-b">'+L('入场','Check in')+'</button></form>'+(S.err?'<p class="dr-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('今日账单','Today\'s bills')+'</h2>'+(S.hist.length?'<ol class="dr-log">'+S.hist.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.n))+' · ¥'+x.amt+'</b><span>'+(x.m==='h'?L(x.hrs+' 小时 × ¥'+HR,x.hrs+(x.hrs>1?' hours':' hour')+' × ¥'+HR):L(x.kg+' kg = '+String(Math.round(x.kg*2000)/1000)+' 斤 × ¥'+JIN,x.kg+' kg = '+String(Math.round(x.kg*2000)/1000)+' jin × ¥'+JIN))+'</span></li>'; }).join('')+'</ol>':'<p class="dr-note">'+L('还没有结账。','No bills yet.')+'</p>')+'</section></div>'
 +'<div class="dr-foot"><button class="dr-b o" data-act="csv">'+L('导出账单 CSV','Export bills CSV')+'</button><button class="dr-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function num(v){ return !/^\d+(\.\d{1,3})?$/.test(v)||!Number.isFinite(+v)?null:+v; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='cf'&&id!=='of') return; e.preventDefault();
 if(id==='cf'){ var n=$('#c-n').value.trim(),pv=$('#c-p').value,m=$('#c-m').value; S.draft={n:n,p:pv,m:m};
  if(n.length<1) S.err=LL('写一下钓友称呼','Enter the angler');
  else if(pv==='') S.err=LL('钓位满了','All pegs are taken');
  else if(S.t>=1080) S.err=LL('18 点后不再入场','No check-ins after 18:00');
  else { S.p[+pv]={n:n,m:m,in:S.t,out:null}; S.sel=+pv; S.err=null; S.draft=null; }
 } else { var a=S.p[S.sel],seen=$('#o-s').checked,amt,kg=0;
  if(a.m==='w'){ var g=num($('#o-g').value.trim()),tr=num($('#o-t').value.trim());
   if(g===null||tr===null||g<0||tr<0){ S.oerr=LL('填毛重和空桶重量','Enter gross and bucket weights'); save(); paint(); return; }
   if(tr>g){ S.oerr=LL('空桶比毛重还重，重新称','Bucket outweighs gross — weigh again'); save(); paint(); return; }
   kg=Math.round((g-tr)*1000)/1000; amt=Math.round(kg*2*JIN*100)/100; }
  else amt=hrs(a)*HR;
  if(!seen){ S.oerr=a.m==='w'?LL('钓友没看过秤，不能结账','The angler has not seen the reading'):LL('钓友没确认时间','The angler has not confirmed the times'); save(); paint(); return; }
  S.hist.push({n:a.n,m:a.m,hrs:a.m==='h'?hrs(a):0,kg:kg,amt:amt}); S.p[S.sel]=null; S.sel=null; S.oerr=null; PX.toast(L('收 ¥'+amt,'Charged ¥'+amt)); }
 save(); paint(); });
document.addEventListener('keydown',function(e){var g=e.target.closest('[data-p]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}));var next=document.querySelector('[data-p="'+g.dataset.p+'"]');if(next)next.focus();}});
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var g=ev.target.closest('[data-p]');
 if(g){ var i=+g.getAttribute('data-p'),a=S.p[i]; if(a&&a.out){ S.p[i]=null; } S.sel=S.p[i]?i:null; if(!S.p[i]) S.draft={p:i}; S.oerr=null; save(); paint(); return; }
 var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset.act;
 if(d==='t'){ S.t=Math.min(1320,S.t+30); save(); paint(); return; }
 if(d==='csv'){ var rows=[[L('钓友','Angler'),L('方式','Pricing'),L('小时','Hours'),'kg',L('金额','Amount')]]; S.hist.forEach(function(x){ rows.push([tx(x.n),x.m==='h'?L('计时','Hourly'):L('斤塘','By weight'),x.hrs||'',x.m==='w'?x.kg:'',x.amt]); }); PX.csv('pondscale-bills.csv',rows); return; }
 if(d==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('钓位和账单回到示例。','Pegs and bills return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.oerr=null; paint(); }); paint();
})();
