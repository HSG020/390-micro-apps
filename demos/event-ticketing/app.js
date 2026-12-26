/* TurnStile — a small live-music venue's box office and door turnstile. Box office: pick the night and tier, buy (simulated) and a paper ticket prints with its code; capacity per night and tier sells out; refunds void a ticket. Door: choose tonight, scan (type or tap) a code — valid tickets turn the turnstile and count in; used, refunded, wrong-night and unknown codes are refused with a reason. Tickets export as CSV. Fictional venue and shows; payment is simulated. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function NIGHTS(){ return {n1:[L('周五 · 潮汐乐队','Fri · The Tides'),'FRI'],n2:[L('周六 · 夜航船','Sat · Night Ferry'),'SAT'],n3:[L('周日 · 林间弦乐','Sun · Forest Strings'),'SUN']}; }
function TIERS(){ return {eb:[L('早鸟','Early bird'),90,2],st:[L('站票','Standing'),120,6],se:[L('座位','Seated'),220,4]}; }
function mk(n,t,k,st){ return {code:'ECH-'+n.toUpperCase()+'-'+t.toUpperCase()+'-'+('00'+k).slice(-3),n:n,t:t,st:st||'ok'}; }
function seed(){ return {side:'box',n:'n1',t:'st',q:1,door:'n1',tix:[mk('n1','st',1),mk('n1','st',2,'used'),mk('n1','se',1),mk('n2','st',1),mk('n1','st',3,'ref'),mk('n2','se',1)],seq:10,last:null,inN:{n1:1,n2:0,n3:0},printed:[],scan:''}; }
var st=PX.store('turnstile',seed,1),S=st.s; function save(){ st.save(); }
function sold(n,t){ return S.tix.filter(function(x){return x.n===n&&x.t===t&&x.st!=='ref';}).length; }
function lastText(){ var m=S.last; if(!m) return ''; var N=NIGHTS();
 return {ok:L('通过，欢迎入场','Valid—welcome in'),used:L('这张票已经检过了','Already scanned'),ref:L('这张票已退款作废','This ticket was refunded'),night:L('这是 '+(m.n?N[m.n][0]:'')+' 的票，今晚不能入场','This ticket is for '+(m.n?N[m.n][0]:'')+', not tonight'),none:L('查无此票','No such ticket'),empty:L('先输入票号','Enter a ticket code')}[m.c]; }
function ticket(x){ var N=NIGHTS(),T=TIERS(); return '<div class="ts-tix s-'+x.st+'"><div class="ts-main"><small>ECHO ROOM</small><b>'+N[x.n][0]+'</b><span>'+T[x.t][0]+' · ¥'+T[x.t][1]+'</span><code>'+x.code+'</code></div><div class="ts-stub"><span>'+N[x.n][1]+'</span><i>'+({ok:L('有效','VALID'),used:L('已检','USED'),ref:L('作废','VOID')})[x.st]+'</i></div></div>'; }
function paint(){ var N=NIGHTS(),T=TIERS(),left=T[S.t][2]-sold(S.n,S.t);
 var box='<section class="ts-booth"><h2>'+L('售票窗口','Box office')+'</h2><div class="ts-pick">'+Object.keys(N).map(function(k){return '<button data-n="'+k+'" aria-pressed="'+(S.n===k)+'">'+N[k][0]+'</button>';}).join('')+'</div><div class="ts-pick">'+Object.keys(T).map(function(k){ var l=T[k][2]-sold(S.n,k); return '<button data-t="'+k+'" aria-pressed="'+(S.t===k)+'">'+T[k][0]+' ¥'+T[k][1]+'<small>'+(l>0?L('剩 '+l+' 张',l+' left'):L('售罄','Sold out'))+'</small></button>';}).join('')+'</div>'
  +'<div class="ts-qty"><span>'+L('数量','Quantity')+'</span><button data-q="-1" aria-label="−">−</button><b>'+S.q+'</b><button data-q="1" aria-label="+">+</button><span class="ts-total">'+L('合计 ¥','Total ¥')+T[S.t][1]*S.q+'</span></div>'
  +(S.q>left?'<p class="ts-warn">'+(left>0?L('只剩 '+left+' 张了','Only '+left+' left'):L('这一档已售罄','This tier is sold out'))+'</p>':'')
  +'<button class="ts-b" data-act="buy"'+(S.q>left?' disabled':'')+'>'+L('出票（模拟付款）','Print tickets (simulated payment)')+'</button>'
  +(S.printed.length?'<div class="ts-out"><h3>'+L('刚出的票','Just printed')+'</h3>'+S.printed.map(function(c){ var x=S.tix.filter(function(y){return y.code===c;})[0]; return x?ticket(x):''; }).join('')+'</div>':'')+'</section>'
  +'<section class="ts-ledger"><h2>'+L('全部票','All tickets')+' <small>'+S.tix.length+'</small></h2>'+(S.tix.length?'<ul>'+S.tix.slice().reverse().map(function(x){return '<li><code>'+x.code+'</code><span>'+N[x.n][1]+' · '+T[x.t][0]+'</span><em class="s-'+x.st+'">'+({ok:L('有效','Valid'),used:L('已检','Used'),ref:L('已退','Refunded')})[x.st]+'</em>'+(x.st==='ok'?'<button class="ts-b o" data-ref="'+x.code+'">'+L('退票','Refund')+'</button>':'')+'</li>';}).join('')+'</ul>':'<p class="ts-empty">'+L('还没卖出票。','No tickets sold yet.')+'</p>')+'</section>';
 var door='<section class="ts-door"><h2>'+L('检票口','Door')+'</h2><label class="ts-tonight">'+L('今晚','Tonight')+'<select id="tsN">'+Object.keys(N).map(function(k){return '<option value="'+k+'"'+(S.door===k?' selected':'')+'>'+N[k][0]+'</option>';}).join('')+'</select></label>'
  +'<div class="ts-gate '+(S.last?S.last.c:'')+'"><div class="ts-arms'+(S.last&&S.last.c==='ok'?' spin':'')+'" aria-hidden="true"><i></i><i></i><i></i></div><div class="ts-lamp" aria-hidden="true"></div><p class="ts-count">'+L('已入场 ','In ')+'<b>'+(S.inN[S.door]||0)+'</b></p></div>'
  +'<div class="ts-scan"><input id="tsC" placeholder="ECH-N1-ST-001" value="'+PX.esc(S.scan)+'" aria-label="'+L('票号','Ticket code')+'" autocomplete="off"><button class="ts-b" data-act="scan">'+L('扫码','Scan')+'</button></div>'+(S.last?'<p class="ts-msg '+S.last.c+'" role="status">'+lastText()+'</p>':'')
  +'<p class="ts-hint">'+L('点下面的票号快速填入：','Tap a code to fill it in:')+'</p><div class="ts-codes">'+S.tix.slice(0,8).map(function(x){return '<button data-fill="'+x.code+'">'+x.code+'</button>';}).join('')+'</div></section>';
 $('#app').innerHTML=PX.ribbon(L('演示：演出与场地虚构，付款为模拟','Demo: fictional venue and shows; payment is simulated'))
 +'<div class="ts-w"><header><h1>TurnStile</h1><span>'+L('回声 Echo Room · 售票窗口与检票闸机','Echo Room · box office and door turnstile')+'</span></header><div class="ts-tabs">'+[['box',L('售票','Box office')],['door',L('检票','Door')]].map(function(t){return '<button data-side="'+t[0]+'" aria-pressed="'+(S.side===t[0])+'">'+t[1]+'</button>';}).join('')+'</div>'
 +'<div class="ts-g">'+(S.side==='box'?box:door)+'</div><div class="ts-btns"><button class="ts-b o" data-act="csv"'+(S.tix.length?'':' disabled')+'>'+L('导出票务 CSV','Export tickets CSV')+'</button><button class="ts-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function doScan(){ var c=($('#tsC').value||'').trim().toUpperCase(); S.scan=''; if(!c){ S.last={c:'empty'}; return; } var x=S.tix.filter(function(y){return y.code===c;})[0];
 if(!x) S.last={c:'none'}; else if(x.st==='ref') S.last={c:'ref'}; else if(x.st==='used') S.last={c:'used'}; else if(x.n!==S.door) S.last={c:'night',n:x.n}; else { x.st='used'; S.inN[S.door]=(S.inN[S.door]||0)+1; S.last={c:'ok'}; } }
document.addEventListener('change',function(e){ if(e.target.id==='tsN'){ S.door=e.target.value; S.last=null; save(); paint(); } });
document.addEventListener('keydown',function(e){ if(e.target.id==='tsC'&&e.key==='Enter'){ doScan(); save(); paint(); var i=$('#tsC'); i&&i.focus(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-side],[data-n],[data-t],[data-q],[data-ref],[data-fill],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,T=TIERS();
 if(d.side){ S.side=d.side; S.last=null; }
 else if(d.n){ S.n=d.n; S.q=1; } else if(d.t){ S.t=d.t; S.q=1; }
 else if(d.q){ S.q=Math.max(1,Math.min(4,S.q+(+d.q))); }
 else if(d.fill){ S.scan=d.fill; S.last=null; }
 else if(d.ref){ var code=d.ref; PX.confirm(L('退票？','Refund ticket?'),code+L(' 将作废，退款为模拟。',' will be voided; the refund is simulated.'),L('退票','Refund'),function(){ S.tix.forEach(function(x){ if(x.code===code) x.st='ref'; }); save(); paint(); },true); return; }
 else if(d.act==='buy'){ S.printed=[]; for(var i=0;i<S.q;i++){ S.seq++; var x=mk(S.n,S.t,S.seq); S.tix.push(x); S.printed.push(x.code); } PX.toast(L('已出票 '+S.q+' 张（模拟付款）','Printed '+S.q+' tickets (simulated payment)')); S.q=1; }
 else if(d.act==='scan'){ doScan(); }
 else if(d.act==='csv'){ var N=NIGHTS(),T2=TIERS(); PX.csv('turnstile-tickets.csv',[[L('票号','Code'),L('场次','Night'),L('票档','Tier'),L('票价','Price'),L('状态','Status')]].concat(S.tix.map(function(x){return [x.code,N[x.n][0],T2[x.t][0],T2[x.t][1],({ok:L('有效','Valid'),used:L('已检','Used'),ref:L('已退','Refunded')})[x.st]];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('票和入场人数回到示例。','Tickets and counts return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
