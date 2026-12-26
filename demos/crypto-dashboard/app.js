/* TideGauge — a read-only crypto holdings board drawn as harbour tide poles. Each holding is a pole: the water is today's price, the red line is your average cost, the flags are your own high/low alert marks. Drag the day slider through 30 days of fictional prices; alerts light up when the water crosses a mark. Add holdings (quantity and cost are checked), set marks (low must be under high), export CSV. No trading, no wallet connection, no real prices. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var CO={BTC:[60000,.05],ETH:[3000,.07],SOL:[150,.1],DOGE:[.15,.12],ADA:[.45,.09]};
function price(sym,d){ var c=CO[sym],x=c[0],seed=sym.charCodeAt(0)+sym.charCodeAt(1)*7; for(var i=0;i<=d;i++){ var r=Math.sin(seed*13.7+i*1.9)*.5+Math.sin(seed+i*.37)*.5; x*=1+r*c[1]*.35; } return x; }
function fmt(v){ return v>=100?v.toLocaleString('en-US',{maximumFractionDigits:0}):v>=1?v.toFixed(2):v.toFixed(4); }
function seed(){ return {day:29,h:[{s:'BTC',q:.12,c:58000,lo:52000,hi:70000},{s:'ETH',q:1.5,c:3200,lo:2600,hi:3800},{s:'SOL',q:20,c:120,lo:100,hi:190}],ns:'DOGE',err:null}; }
var st=PX.store('tidegauge',seed,1),S=st.s; function save(){ st.save(); }
function errText(){ return {q:L('数量要大于 0','Quantity must be above 0'),c:L('成本价要大于 0','Cost must be above 0'),dup:L('这个币已经有一根潮位杆了，改它就行','That coin already has a pole—edit it instead'),band:L('低潮线要低于高潮线','Low mark must be below the high mark'),num:L('请填数字','Please enter numbers')}[S.err]||''; }
function paint(){ var tot=0,cost=0,alerts=[];
 var poles=S.h.map(function(h,i){ var p=price(h.s,S.day),v=p*h.q,pl=(p-h.c)*h.q; tot+=v; cost+=h.c*h.q;
  var top=Math.max(h.hi,p,h.c)*1.12,bot=Math.min(h.lo,p,h.c)*.85,pct=function(x){return ((x-bot)/(top-bot)*100).toFixed(1);};
  var st2=p>=h.hi?'hi':p<=h.lo?'lo':''; if(st2) alerts.push([h.s,st2,p]);
  return '<article class="tg-pole'+(st2?' a-'+st2:'')+'"><h3>'+h.s+'</h3><div class="tg-gauge" role="img" aria-label="'+h.s+' '+fmt(p)+'"><div class="tg-water" style="height:'+pct(p)+'%"></div><i class="tg-mark hi" style="bottom:'+pct(h.hi)+'%"><span>'+L('高 ','H ')+fmt(h.hi)+'</span></i><i class="tg-mark lo" style="bottom:'+pct(h.lo)+'%"><span>'+L('低 ','L ')+fmt(h.lo)+'</span></i><i class="tg-cost" style="bottom:'+pct(h.c)+'%"><span>'+L('成本 ','Cost ')+fmt(h.c)+'</span></i></div>'
  +'<dl><dt>'+L('现价','Price')+'</dt><dd>$'+fmt(p)+'</dd><dt>'+L('持有','Qty')+'</dt><dd>'+h.q+'</dd><dt>'+L('市值','Value')+'</dt><dd>$'+fmt(v)+'</dd><dt>'+L('浮动盈亏','Unrealised')+'</dt><dd class="'+(pl>=0?'up':'dn')+'">'+(pl>=0?'+':'−')+'$'+fmt(Math.abs(pl))+'</dd></dl>'
  +'<div class="tg-band"><label>'+L('低潮线','Low mark')+'<input data-lo="'+i+'" inputmode="decimal" value="'+h.lo+'"></label><label>'+L('高潮线','High mark')+'<input data-hi="'+i+'" inputmode="decimal" value="'+h.hi+'"></label></div><button class="tg-b o" data-rm="'+i+'">'+L('移除','Remove')+'</button></article>'; }).join('');
 var pl=tot-cost,left=Object.keys(CO).filter(function(k){return !S.h.some(function(h){return h.s===k;});});
 $('#app').innerHTML=PX.ribbon(L('演示：只读看板，价格虚构，不交易、不连接钱包','Demo: read-only board, fictional prices, no trading, no wallet connection'))
 +'<div class="tg-w"><header><h1>TideGauge</h1><span>'+L('加密资产潮位表：只看，不交易','Crypto holdings as tide poles: watch only, never trade')+'</span></header>'
 +'<div class="tg-sum"><div><span>'+L('总市值','Total value')+'</span><b>$'+fmt(tot)+'</b></div><div><span>'+L('总成本','Total cost')+'</span><b>$'+fmt(cost)+'</b></div><div><span>'+L('浮动盈亏','Unrealised P/L')+'</span><b class="'+(pl>=0?'up':'dn')+'">'+(pl>=0?'+':'−')+'$'+fmt(Math.abs(pl))+'</b></div>'
 +'<label class="tg-day">'+L('第 ','Day ')+'<b>'+(S.day+1)+'</b>'+L(' 天 / 30',' of 30')+'<input type="range" min="0" max="29" value="'+S.day+'" id="tgD" aria-label="'+L('日期','Day')+'"></label></div>'
 +(alerts.length?'<div class="tg-alerts" role="status">'+alerts.map(function(a){return '<span class="'+a[1]+'">'+a[0]+' '+(a[1]==='hi'?L('涨过高潮线','crossed the high mark'):L('跌破低潮线','fell below the low mark'))+' · $'+fmt(a[2])+'</span>';}).join('')+'</div>':'')
 +(S.err?'<p class="tg-err" role="alert">'+errText()+'</p>':'')
 +'<div class="tg-g">'+(S.h.length?poles:'<div class="tg-empty">'+L('港口里还没有潮位杆。在右边加一个持仓。','No poles in the harbour yet. Add a holding on the right.')+'</div>')
 +'<aside class="tg-add"><h2>'+L('加持仓','Add a holding')+'</h2>'+(left.length?'<select id="tgS">'+left.map(function(k){return '<option'+(S.ns===k?' selected':'')+'>'+k+'</option>';}).join('')+'</select><label>'+L('数量','Quantity')+'<input id="tgQ" inputmode="decimal" value="1000"></label><label>'+L('平均成本 $','Average cost $')+'<input id="tgC" inputmode="decimal" value="0.12"></label><button class="tg-b" data-act="add">'+L('立一根潮位杆','Add a pole')+'</button>':'<p>'+L('五个示例币都加上了。','All five sample coins are added.')+'</p>')
 +'<div class="tg-btns"><button class="tg-b o" data-act="csv"'+(S.h.length?'':' disabled')+'>'+L('导出 CSV','Export CSV')+'</button><button class="tg-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='tgD'){ var b=e.target.parentNode.querySelector('b'); if(b) b.textContent=+e.target.value+1; } });
document.addEventListener('change',function(e){ var t=e.target,d=t.dataset; if(t.id==='tgD'){ S.day=+t.value; save(); paint(); var r=$('#tgD'); r&&r.focus(); return; } if(t.id==='tgS'){ S.ns=t.value; save(); return; }
 if(d.lo!=null||d.hi!=null){ var i=+(d.lo!=null?d.lo:d.hi),h=S.h[i],v=Number(t.value); if(!Number.isFinite(v)||v<=0){ S.err='num'; } else { var lo=d.lo!=null?v:h.lo,hi=d.hi!=null?v:h.hi; if(lo>=hi) S.err='band'; else { h.lo=lo; h.hi=hi; S.err=null; } } save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-rm],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.rm!=null){ S.h.splice(+d.rm,1); S.err=null; }
 else if(d.act==='add'){ var s=$('#tgS').value,q=Number($('#tgQ').value),c=Number($('#tgC').value); if(S.h.some(function(h){return h.s===s;})) S.err='dup'; else if(!Number.isFinite(q)||q<=0||!Number.isFinite(q*100000)) S.err='q'; else if(!Number.isFinite(c)||c<=0||!Number.isFinite(c*1.3)||!Number.isFinite(c*q)) S.err='c'; else { S.err=null; S.h.push({s:s,q:q,c:c,lo:+(c*.8).toPrecision(3),hi:+(c*1.3).toPrecision(3)}); PX.toast(L(s+' 的潮位杆立好了','Pole added for '+s)); } }
 else if(d.act==='csv'){ PX.csv('tidegauge-day'+(S.day+1)+'.csv',[[L('币种','Coin'),L('数量','Qty'),L('平均成本','Avg cost'),L('现价','Price'),L('市值','Value'),L('浮动盈亏','Unrealised'),L('低潮线','Low mark'),L('高潮线','High mark')]].concat(S.h.map(function(h){ var p=price(h.s,S.day); return [h.s,h.q,h.c,p.toFixed(4),(p*h.q).toFixed(2),((p-h.c)*h.q).toFixed(2),h.lo,h.hi]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('持仓和潮位线回到示例。','Holdings and marks return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
