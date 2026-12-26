/* ShelfTag — competitor price watch for a small online seller, drawn as a shop shelf with price tags. Each product sits on a shelf rail with your own tag and a tag clipped on for each competitor. "Check prices" (simulated, a scripted day of changes) moves competitor tags: a red tag means someone undercuts you, a grey tag means they're out of stock. Each product has a margin floor (cost plus your minimum margin); the suggested price matches the lowest competitor but never goes below the floor, and when competitors are out of stock it suggests holding or nudging up. Apply a suggestion, edit cost and price (checked), set the minimum margin, read the alert log, export CSV. Fictional shops and prices; nothing is fetched. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var COMP=[{zh:'小鹿杂货',en:'Fawn Goods'},{zh:'山谷家居',en:'Valley Home'},{zh:'晴天优选',en:'Sunny Picks'}];
var SCRIPT=[[[0,-6],[2,'out']],[[1,-12],[0,4]],[[2,-9],[1,'back']],[[0,-15],[2,6]]];
function seed(){ var p=function(id,n,cost,me,c){return {id:id,n:n,cost:cost,me:me,c:c};};
 return {round:0,minM:20,sel:'a',err:null,log:[],ps:[
  p('a',{zh:'陶瓷马克杯',en:'Ceramic mug'},28,59,[56,62,null]),p('b',{zh:'亚麻餐垫两件',en:'Linen placemats ×2'},35,79,[82,74,79]),
  p('c',{zh:'香薰蜡烛',en:'Scented candle'},22,49,[45,52,48]),p('d',{zh:'木质托盘',en:'Wooden tray'},48,99,[105,96,110])]}; }
var st=PX.store('shelftag',seed,1),S=st.s; function save(){ st.save(); }
function m(v){ return '¥'+(Math.round(v*100)/100); }
function floor(p){ return Math.ceil(p.cost/(1-S.minM/100)); }
function low(p){ var v=p.c.filter(function(x){return x!=null;}); return v.length?Math.min.apply(null,v):null; }
function sug(p){ var lo=low(p),f=floor(p); if(lo==null)return {k:'up',v:Math.max(f,Math.round(p.me*1.05))};if(p.me<f)return {k:'floor',v:f}; if(lo<p.me) return lo>=f?{k:'match',v:lo}:{k:'floor',v:f}; return {k:'ok',v:p.me}; }
function SK(s){ return {up:L('竞品都缺货：可以小幅上调','All competitors out of stock: room to nudge up'),match:L('有人比你便宜：建议跟到最低价','Undercut: match the lowest price'),floor:L('最低价已低于你的毛利底线：建议守在底线价','Lowest price is under your floor: hold at the floor'),ok:L('你已经是最低或持平','You are already lowest or level')}[s.k]; }
function errText(){ return {cost:L('成本要大于 0','Cost must be above 0'),me:L('售价要大于 0，且不能低于毛利底线','Price must be above 0 and not under the floor'),mm:L('最低毛利率要在 0–95% 之间','Minimum margin must be 0–95%')}[S.err]||''; }
function paint(){ var p=S.ps.filter(function(x){return x.id===S.sel;})[0],s=sug(p),under=S.ps.filter(function(x){var l=low(x);return l!=null&&l<x.me;}).length;
 var shelf=S.ps.map(function(x){ var lo=low(x); return '<div class="st-row'+(x.id===S.sel?' sel':'')+'" data-p="'+x.id+'" tabindex="0" role="button"><span class="st-pn">'+PX.esc(tx(x.n))+'</span><div class="st-rail"><span class="st-tag me">'+L('我','Me')+'<b>'+m(x.me)+'</b></span>'+x.c.map(function(v,i){ return '<span class="st-tag '+(v==null?'out':v<x.me?'under':'')+'">'+tx(COMP[i])+'<b>'+(v==null?L('缺货','Out'):m(v))+'</b></span>'; }).join('')+'</div></div>'; }).join('');
 $('#app').innerHTML=PX.ribbon(L('演示：店铺与价格虚构，不抓取任何网站','Demo: fictional shops and prices; nothing is scraped'))
 +'<div class="st-w"><header><h1>ShelfTag</h1><span>'+L('小卖家的竞品价签货架：谁比你便宜、能跟到多少、底线在哪','Competitor price tags for small sellers: who undercuts you, how far to follow, where your floor is')+'</span></header>'
 +'<div class="st-bar"><button class="st-b" data-act="check"'+(S.round>=SCRIPT.length?' disabled':'')+'>'+(S.round>=SCRIPT.length?L('示例价格变化已用完','Sample changes used up'):L('检查价格（模拟第 '+(S.round+1)+' 轮）','Check prices (simulated round '+(S.round+1)+')'))+'</button><label>'+L('最低毛利率 %','Min margin %')+'<input id="stM" inputmode="numeric" value="'+S.minM+'"></label><button class="st-b o" data-act="mm">'+L('应用','Apply')+'</button><span class="st-k">'+L(under+' 个商品被压价',under+' product(s) undercut')+'</span></div>'+(S.err?'<p class="st-err" role="alert">'+errText()+'</p>':'')
 +'<div class="st-g"><section class="st-shelf">'+shelf+'</section><section class="st-card"><h2>'+PX.esc(tx(p.n))+'</h2><dl><dt>'+L('成本','Cost')+'</dt><dd><input id="stC" inputmode="decimal" value="'+p.cost+'"></dd><dt>'+L('我的售价','My price')+'</dt><dd><input id="stP" inputmode="decimal" value="'+p.me+'"></dd><dt>'+L('毛利底线','Margin floor')+'</dt><dd>'+m(floor(p))+'</dd><dt>'+L('竞品最低','Lowest competitor')+'</dt><dd>'+(low(p)==null?L('都缺货','All out'):m(low(p)))+'</dd><dt>'+L('当前毛利','Current margin')+'</dt><dd>'+Math.round((p.me-p.cost)/p.me*100)+'%</dd></dl>'
  +'<button class="st-b o" data-act="save">'+L('保存成本和售价','Save cost and price')+'</button><div class="st-sug '+s.k+'"><span>'+SK(s)+'</span>'+(s.v!==p.me?'<b>'+m(s.v)+'</b><button class="st-b" data-act="apply">'+L('采用建议价','Use this price')+'</button>':'')+'</div>'
  +'<h3>'+L('提醒记录','Alert log')+'</h3>'+(S.log.length?'<ul class="st-log">'+S.log.slice(0,8).map(function(a){ return '<li>'+L('第 '+a.r+' 轮 · ','Round '+a.r+' · ')+tx(COMP[a.c])+' '+tx(S.ps.filter(function(x){return x.id===a.p;})[0].n)+' '+(a.v==='out'?L('缺货','out of stock'):a.v==='back'?L('恢复供货','back in stock'):(a.v>0?'+':'')+a.v+'%')+'</li>'; }).join('')+'</ul>':'<p class="st-empty">'+L('还没有价格变化，点「检查价格」。','No price changes yet — press “Check prices”.')+'</p>')
  +'<div class="st-btns"><button class="st-b o" data-act="csv">'+L('导出价格 CSV','Export prices CSV')+'</button><button class="st-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function pick(id){ S.sel=id; S.err=null; save(); paint(); }
document.addEventListener('keydown',function(e){ var r=e.target.closest&&e.target.closest('[data-p]'); if(r&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); pick(r.dataset.p); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var r=ev.target.closest('[data-p]'); if(r){ pick(r.dataset.p); return; }
 var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset,p=S.ps.filter(function(x){return x.id===S.sel;})[0];
 if(d.act==='check'){ var ch=SCRIPT[S.round];if(!ch)return;S.round++; ch.forEach(function(c,j){ var x=S.ps[(S.round+j)%S.ps.length],i=c[0],v=c[1]; if(v==='out') x.c[i]=null; else if(v==='back') x.c[i]=Math.round(x.me*1.02); else if(x.c[i]!=null) x.c[i]=Math.round(x.c[i]*(1+v/100)); S.log.unshift({r:S.round,c:i,p:x.id,v:v}); }); PX.toast(L('已模拟一轮价格检查','Simulated a price check')); }
 else if(d.act==='mm'){ var v=Number($('#stM').value); if(!$('#stM').value.trim()||!Number.isFinite(v)||!(v>=0&&v<=95)) S.err='mm'; else { S.minM=v; S.err=null; } }
 else if(d.act==='save'){ var c=Number($('#stC').value),pr=Number($('#stP').value); if(!Number.isFinite(c)||!(c>0)) S.err='cost'; else { var f=Math.ceil(c/(1-S.minM/100)); if(!Number.isFinite(pr)||!(pr>0)||pr<f) S.err='me'; else { p.cost=c; p.me=pr; S.err=null; } } }
 else if(d.act==='apply'){ p.me=sug(p).v; S.err=null; PX.toast(L('已改价（仅本演示）','Price updated (demo only)')); }
 else if(d.act==='csv'){ PX.csv('shelftag-prices.csv',[[L('商品','Product'),L('成本','Cost'),L('我的售价','My price'),L('底线','Floor')].concat(COMP.map(tx)).concat([L('建议价','Suggested')])].concat(S.ps.map(function(x){ return [tx(x.n),x.cost,x.me,floor(x)].concat(x.c.map(function(v){return v==null?L('缺货','Out'):v;})).concat([sug(x).v]); }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('价格、底线和提醒回到示例。','Prices, floor and alerts return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
