/* FairDraw — a shop lucky-draw box with the odds printed on the side. The owner loads a fixed pool of balls (prizes
   plus "thanks" balls); each receipt over the minimum spend draws once, the ball comes out and is gone, so the
   remaining odds on the box are always the true odds. Public board shows what is left; log exports.
   Fictional shop and prizes; no POS or payment is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,MIN=50;
var COL=['#E63946','#F4A261','#2A9D8F','#8E7DBE','#E9C46A'];
function seed(){ return {err:null,perr:null,draft:null,last:null,
 pz:[{id:'p1',n:LL('一等奖 · 电饭煲','1st · Rice cooker'),q:1,left:1},{id:'p2',n:LL('二等奖 · 50 元券','2nd · ¥50 voucher'),q:5,left:4},{id:'p3',n:LL('三等奖 · 帆布袋','3rd · Tote bag'),q:20,left:19},{id:'p0',n:LL('谢谢参与','Thanks for playing'),q:74,left:72}],
 log:[{rc:'0915',pz:'p3',t:Date.now()-5*36e5},{rc:'0921',pz:'p0',t:Date.now()-4*36e5},{rc:'0933',pz:'p2',t:Date.now()-3*36e5},{rc:'0940',pz:'p0',t:Date.now()-2*36e5}]}; }
var st=PX.store('fairdraw',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function pz(id){ return S.pz.filter(function(p){ return p.id===id; })[0]; }
function tot(){ return S.pz.reduce(function(a,p){ return a+p.left; },0); }
function pct(n,d){ return d?(n/d*100).toFixed(1)+'%':'—'; }
function box(){ var balls='',k=0; S.pz.forEach(function(p,i){ var n=Math.min(p.left,i===S.pz.length-1?14:6); for(var j=0;j<n;j++,k++){ balls+='<circle cx="'+(70+(k*37)%180)+'" cy="'+(150-Math.floor(k/5)*16+(k%2)*5)+'" r="10" fill="'+COL[i%COL.length]+'" stroke="#3D2B1F" stroke-width="1.5"/>'; } });
 return '<svg viewBox="0 0 320 240" class="ck-svg" role="img" aria-label="'+L('抽奖箱，剩 '+tot()+' 个球','Draw box, '+tot()+' balls left')+'"><g class="ck-shake"><rect x="40" y="40" width="240" height="140" rx="10" fill="#C1121F" stroke="#3D2B1F" stroke-width="4"/><rect x="58" y="70" width="204" height="100" rx="6" fill="rgba(255,255,255,.88)"/>'+balls+'<ellipse cx="160" cy="44" rx="40" ry="10" fill="#3D2B1F"/><text x="160" y="64" text-anchor="middle" class="ck-bt">'+L('幸运抽奖','LUCKY DRAW')+'</text></g><rect x="30" y="180" width="260" height="18" rx="4" fill="#3D2B1F"/></svg>'; }
function paint(){ var dr=S.draft||{},T0=tot(),lp=S.last&&pz(S.last.pz),drawn=S.log.length,won=S.log.filter(function(l){ return l.pz!=='p0'; }).length;
 $('#app').innerHTML=PX.ribbon(L('门店与奖品为虚构示例；没有连接收银或支付','Shop and prizes are fictional; no POS or payment is connected'))+'<div class="ck-wrap"><header class="ck-h"><h1>FairDraw</h1><p>'+L('“满 50 抽奖”，顾客总怀疑大奖早被拿走了。球数固定、抽一个少一个，箱子侧面实时印着还剩几个、概率多少','“Spend ¥50, get a draw” — customers always suspect the top prize is long gone. A fixed pool of balls, one less every draw, with the remaining count and odds printed on the box in real time')+'</p></header>'
 +'<div class="ck-kpi"><div><b>'+T0+'</b><span>'+L('箱里还剩','Balls left')+'</span></div><div><b>'+drawn+'</b><span>'+L('已抽次数','Draws so far')+'</span></div><div><b>'+pct(won,drawn)+'</b><span>'+L('实际中奖率','Actual win rate')+'</span></div><div><b>'+(pz('p1')&&pz('p1').left?L('还在','Still in'):L('已抽走','Gone'))+'</b><span>'+L('一等奖','Top prize')+'</span></div></div>'
 +'<div class="ck-main"><section class="ck-stage">'+box()+'<form id="df" class="ck-form" novalidate><div class="ck-2"><label>'+L('小票号','Receipt no.')+'<input id="d-r" inputmode="numeric" maxlength="6" value="'+esc(dr.r||'')+'"></label><label>'+L('消费金额 ¥','Spend ¥')+'<input id="d-a" inputmode="decimal" maxlength="7" value="'+esc(dr.a||'')+'"></label></div><button class="ck-b"'+(T0?'':' disabled')+'>'+L('伸手摸一个','Reach in and draw')+'</button></form>'+(S.err?'<p class="ck-err" role="alert">'+T(S.err)+'</p>':'')
 +(lp?'<div class="ck-res'+(S.last.pz==='p0'?' no':'')+'" aria-live="polite"><small>'+L('小票 ','Receipt ')+esc(S.last.rc)+'</small><b>'+esc(tx(lp.n))+'</b></div>':'')+(T0?'':'<p class="ck-empty">'+L('箱子空了，本期抽奖结束。','The box is empty — this draw is over.')+'</p>')+'</section>'
 +'<div class="ck-side"><section class="ck-card ck-pub"><h2>'+L('公示 · 箱子侧面','Public board · side of the box')+'</h2><table class="ck-tb"><thead><tr><th>'+L('奖项','Prize')+'</th><th>'+L('总数','Total')+'</th><th>'+L('剩余','Left')+'</th><th>'+L('现在概率','Odds now')+'</th></tr></thead><tbody>'+S.pz.map(function(p,i){ return '<tr><td><i style="background:'+COL[i%COL.length]+'"></i>'+esc(tx(p.n))+'</td><td>'+p.q+'</td><td><b>'+p.left+'</b></td><td>'+pct(p.left,T0)+'</td></tr>'; }).join('')+'</tbody></table><p class="ck-note">'+L('每张小票满 ¥'+MIN+' 抽一次，同一小票不能重复抽。','One draw per receipt of ¥'+MIN+' or more; a receipt cannot draw twice.')+'</p></section>'
 +'<section class="ck-card"><h2>'+L('加一种奖品','Add a prize')+'</h2><form id="pf" class="ck-form" novalidate><div class="ck-2"><label>'+L('奖品','Prize')+'<input id="p-n" maxlength="20" value="'+esc(dr.n||'')+'"></label><label>'+L('个数','Quantity')+'<input id="p-q" inputmode="numeric" maxlength="3" value="'+esc(dr.q||'')+'"></label></div><button class="ck-b o">'+L('放进箱子','Put in the box')+'</button></form>'+(S.perr?'<p class="ck-err" role="alert">'+T(S.perr)+'</p>':'')+'</section></div></div>'
 +'<section class="ck-card"><h2>'+L('抽奖记录','Draw log')+'</h2>'+(S.log.length?'<ul class="ck-list">'+S.log.slice(-10).reverse().map(function(l){ var p=pz(l.pz); return '<li class="'+(l.pz==='p0'?'no':'')+'"><b>#'+esc(l.rc)+'</b><span>'+(p?esc(tx(p.n)):'—')+'</span><small>'+PX.time(l.t)+'</small></li>'; }).join('')+'</ul>':'<p class="ck-empty">'+L('还没有人抽。','No draws yet.')+'</p>')+'</section>'
 +'<div class="ck-foot"><button class="ck-b o" data-act="csv">'+L('导出抽奖记录 CSV','Export draw log CSV')+'</button><button class="ck-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='df'&&id!=='pf') return; e.preventDefault();
 if(id==='df'){ var r=$('#d-r').value.trim(),a=$('#d-a').value.trim(); S.draft={r:r,a:a};
  if(!tot()) S.err=LL('箱子空了，请先补充奖品','The box is empty — add prizes first');
  else if(!/^\d{3,6}$/.test(r)) S.err=LL('小票号是 3–6 位数字','Receipt number is 3–6 digits');
  else if(S.log.some(function(l){ return l.rc===r; })) S.err=LL('这张小票已经抽过了','This receipt has already drawn');
  else if(!/^\d+(\.\d{1,2})?$/.test(a)) S.err=LL('请填消费金额','Enter the amount spent');
  else if(+a<MIN) S.err=LL('满 ¥'+MIN+' 才能抽，还差 ¥'+(MIN-a).toFixed(2),'Draws need ¥'+MIN+' — ¥'+(MIN-a).toFixed(2)+' short');
  else { var x=Math.random()*tot(),pick=null; for(var i=0;i<S.pz.length;i++){ x-=S.pz[i].left; if(x<0){ pick=S.pz[i]; break; } } pick=pick||S.pz.filter(function(p){ return p.left; })[0]; pick.left--; S.log.push({rc:r,pz:pick.id,t:Date.now()}); S.last={rc:r,pz:pick.id}; S.err=null; S.draft=null;
   save(); paint(); var g=document.querySelector('.ck-shake'); if(g){ g.classList.add('go'); } return; } }
 else { var n=$('#p-n').value.trim(),q=$('#p-q').value.trim(); S.draft={n:n,q:q};
  if(n.length<2) S.perr=LL('写一下奖品名','Name the prize');
  else if(S.pz.some(function(p){ return tx(p.n)===n; })) S.perr=LL('已经有这个奖品了','That prize is already in the box');
  else if(!/^\d+$/.test(q)||+q<1||+q>200) S.perr=LL('个数填 1 到 200','Quantity must be 1 to 200');
  else if(tot()+ +q>500) S.perr=LL('箱子最多装 500 个球','The box holds up to 500 balls');
  else { S.pz.splice(S.pz.length-1,0,{id:PX.uid('p'),n:n,q:+q,left:+q}); S.perr=null; S.draft=null; PX.toast(L('已放进箱子，公示同步更新','Added — the public board is updated')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='csv'){ var rows=[[L('小票号','Receipt'),L('结果','Result'),L('时间','Time')]]; S.log.forEach(function(l){ rows.push([l.rc,tx(pz(l.pz).n),PX.time(l.t)]); }); rows.push([]); rows.push([L('奖项','Prize'),L('总数','Total'),L('剩余','Left')]); S.pz.forEach(function(p){ rows.push([tx(p.n),p.q,p.left]); }); PX.csv('fairdraw-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('奖池和抽奖记录回到示例。','The prize pool and draw log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; } });
HD.onLang(function(){ S=st.s; S.err=null; S.perr=null; S.draft=null; paint(); }); paint();
})();
