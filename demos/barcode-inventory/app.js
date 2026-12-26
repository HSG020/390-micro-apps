/* ScanCount — a convenience-store stock count through a barcode scanner's viewfinder. Pick an aisle and scan: tap a product passing under the viewfinder (simulated camera) or type a 13-digit barcode, which is checked with the EAN-13 check digit. A quantity multiplier handles whole cases. Each scan beeps onto the tally, the count is compared with the system quantity, and unknown barcodes go to a "not in catalogue" tray. Undo the last scan; finish the aisle to see shortages and overages with their cost value, then post the adjustments. Export CSV. Fictional products; no camera is used. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function ck(d12){ var s=0; for(var i=0;i<12;i++) s+=(+d12[i])*(i%2?3:1); return (10-s%10)%10; }
function ean(d12){ return d12+ck(d12); }
var CAT=[{a:'drink',code:ean('690123400001'),n:{zh:'矿泉水 550ml',en:'Water 550ml'},sys:24,cost:0.9,c:'#3D8BD8'},{a:'drink',code:ean('690123400002'),n:{zh:'无糖绿茶',en:'Unsweetened green tea'},sys:18,cost:2.4,c:'#4CAF50'},{a:'drink',code:ean('690123400003'),n:{zh:'冰美式罐装',en:'Canned iced Americano'},sys:12,cost:4.1,c:'#6D4C41'},
 {a:'snack',code:ean('690123400011'),n:{zh:'海苔脆片',en:'Seaweed crisps'},sys:15,cost:3.2,c:'#2E7D32'},{a:'snack',code:ean('690123400012'),n:{zh:'牛肉干',en:'Beef jerky'},sys:8,cost:9.5,c:'#B23A2A'},{a:'snack',code:ean('690123400013'),n:{zh:'苏打饼干',en:'Soda crackers'},sys:20,cost:2.1,c:'#E0A030'}];
function seed(){ return {aisle:'drink',mult:1,cnt:{},hist:[],unk:[],done:null,posted:{},err:null}; }
var st=PX.store('scancount',seed,1),S=st.s; function save(){ st.save(); }
function m(v){ return '¥'+(Math.round(v*100)/100).toFixed(2); }
function sysq(p){ return S.posted[p.code]!=null?S.posted[p.code]:p.sys; }
function items(){ return CAT.filter(function(p){return p.a===S.aisle;}); }
function errText(){ return {len:L('条码要是 13 位数字','Barcode must be 13 digits'),chk:L('校验位不对，可能扫错或输错了','Check digit doesn’t match — likely a misread or typo'),mult:L('倍数要是 1–48 的整数','Multiplier must be a whole number 1–48')}[S.err]||''; }
function beep(){ try{ var a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain(); o.frequency.value=1800; g.gain.value=.04; o.connect(g); g.connect(a.destination); o.start(); setTimeout(function(){o.stop();a.close();},80);}catch(e){} }
function scan(code){ var p=CAT.filter(function(x){return x.code===code;})[0]; S.err=null;
 if(!p){ if(S.unk.indexOf(code)<0) S.unk.push(code); S.hist.push({code:code,q:0,aisle:S.aisle}); PX.toast(L('目录里没有这个条码','Not in catalogue')); }
 else { S.cnt[code]=(S.cnt[code]||0)+S.mult; S.aisle=p.a;S.hist.push({code:code,q:S.mult,aisle:p.a}); S.flash=code; beep(); } }
function paint(){ var its=items(),body;
 var vf='<div class="sc-vf"><div class="sc-belt">'+its.map(function(p){ return '<button class="sc-item" data-scan="'+p.code+'" style="--c:'+p.c+'"><span class="sc-pk"></span><span>'+PX.esc(tx(p.n))+'</span><i class="sc-bc"></i></button>'; }).join('')+'</div><div class="sc-frame"><span></span><span></span><span></span><span></span><b class="sc-laser"></b></div></div>';
 var tally='<table class="sc-t"><thead><tr><th>'+L('商品','Item')+'</th><th>'+L('系统','System')+'</th><th>'+L('已点','Counted')+'</th><th>'+L('差异','Diff')+'</th></tr></thead><tbody>'+its.map(function(p){ var c=S.cnt[p.code]||0,df=c-sysq(p); return '<tr class="'+(S.flash===p.code?'fl ':'')+(c?df<0?'neg':df>0?'pos':'eq':'')+'"><td>'+PX.esc(tx(p.n))+'<small>'+p.code+'</small></td><td>'+sysq(p)+'</td><td>'+c+'</td><td>'+(c?(df>0?'+':'')+df:'—')+'</td></tr>'; }).join('')+'</tbody></table>';
 if(S.done){ var r=S.done; body='<section class="sc-res"><h2>'+L('本通道盘点结果','Aisle count result')+'</h2><ul>'+r.rows.map(function(x){ return '<li class="'+(x.df<0?'neg':x.df>0?'pos':'')+'"><span>'+tx(x.n)+'</span><b>'+(x.df>0?'+':'')+x.df+'</b><span>'+m(x.df*x.cost)+'</span></li>'; }).join('')+'</ul><p>'+L('短缺金额 ','Shortage value ')+'<b>'+m(r.short)+'</b> · '+L('盘盈金额 ','Overage value ')+'<b>'+m(r.over)+'</b></p><div class="sc-btns"><button class="sc-b" data-act="post">'+L('过账：按实点数更新系统库存','Post: set system stock to counted')+'</button><button class="sc-b o" data-act="back">'+L('回去继续点','Back to counting')+'</button></div></section>'; }
 else body='<div class="sc-g"><section class="sc-scan">'+vf+'<div class="sc-in"><input id="scC" inputmode="numeric" maxlength="13" placeholder="6901234000017" aria-label="'+L('输入条码','Type a barcode')+'"><button class="sc-b" data-act="type">'+L('录入条码','Enter barcode')+'</button><label>× <input id="scM" inputmode="numeric" value="'+S.mult+'" aria-label="'+L('倍数','Multiplier')+'"></label><button class="sc-b o" data-act="mult">'+L('设为整箱倍数','Set multiplier')+'</button></div>'+(S.err?'<p class="sc-err" role="alert">'+errText()+'</p>':'')+'<p class="sc-hint">'+L('点经过取景框的商品就是“扫一下”；示例相机为模拟，不会调用摄像头。','Tap a product passing the viewfinder to “scan” it; the camera is simulated and never switched on.')+'</p></section>'
  +'<section class="sc-side">'+tally+(S.unk.length?'<div class="sc-unk"><b>'+L('目录里没有的条码','Not in catalogue')+'</b>'+S.unk.map(function(c){return '<code>'+c+'</code>';}).join('')+'</div>':'')+'<div class="sc-btns"><button class="sc-b o" data-act="undo"'+(S.hist.length?'':' disabled')+'>'+L('撤销上一次','Undo last scan')+'</button><button class="sc-b" data-act="finish">'+L('这条通道点完了','Finish this aisle')+'</button></div></section></div>';
 $('#app').innerHTML=PX.ribbon(L('演示：商品虚构，相机扫码为模拟','Demo: fictional products; camera scanning is simulated'))
 +'<div class="sc-w"><header><h1>ScanCount</h1><span>'+L('便利店扫码盘点：对着取景框扫，系统数和实点数当场对','Convenience-store stock count through the scanner viewfinder, system vs counted on the spot')+'</span></header><div class="sc-aisles">'+[['drink',L('饮料通道','Drinks aisle')],['snack',L('零食通道','Snacks aisle')]].map(function(a){ return '<button class="sc-chip'+(S.aisle===a[0]?' on':'')+'" data-aisle="'+a[0]+'">'+a[1]+'</button>'; }).join('')+'</div>'+body
 +'<div class="sc-btns foot"><button class="sc-b o" data-act="csv">'+L('导出盘点 CSV','Export count CSV')+'</button><button class="sc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>';
 S.flash=null; }
document.addEventListener('keydown',function(e){ if(e.key==='Enter'&&e.target.id==='scC'){ e.preventDefault(); $('[data-act=type]').click(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-scan],[data-aisle],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.scan) scan(d.scan);
 else if(d.aisle){ S.aisle=d.aisle; S.done=null; S.err=null; }
 else if(d.act==='type'){ var c=$('#scC').value.trim(); if(!/^\d{13}$/.test(c)) S.err='len'; else if(ck(c.slice(0,12))!==+c[12]) S.err='chk'; else scan(c); }
 else if(d.act==='mult'){ var v=Number($('#scM').value); if(!(Number.isInteger(v)&&v>=1&&v<=48)) S.err='mult'; else { S.mult=v; S.err=null; } }
 else if(d.act==='undo'){ var h=S.hist.pop(); if(h&&h.q)S.cnt[h.code]-=h.q;else if(h&&!S.hist.some(function(x){return x.code===h.code;}))S.unk=S.unk.filter(function(c){return c!==h.code;}); }
 else if(d.act==='finish'){ var rows=items().map(function(p){ return {code:p.code,n:p.n,system:sysq(p),count:S.cnt[p.code]||0,df:(S.cnt[p.code]||0)-sysq(p),cost:p.cost}; }); S.done={aisle:S.aisle,rows:rows,short:-rows.filter(function(x){return x.df<0;}).reduce(function(t,x){return t+x.df*x.cost;},0),over:rows.filter(function(x){return x.df>0;}).reduce(function(t,x){return t+x.df*x.cost;},0)}; }
 else if(d.act==='back') S.done=null;
 else if(d.act==='post'){if(!S.done)return;S.postedLog=S.postedLog||[];S.postedLog.push(JSON.parse(JSON.stringify(S.done)));items().forEach(function(p){ S.posted[p.code]=S.cnt[p.code]||0; delete S.cnt[p.code]; }); S.hist=S.hist.filter(function(h){var p=CAT.filter(function(x){return x.code===h.code;})[0];return p?p.a!==S.aisle:(h.aisle||S.aisle)!==S.aisle;});S.done=null; PX.toast(L('已按实点数更新库存','Stock set to counted')); }
 else if(d.act==='csv'){var rows=[[L('条码','Barcode'),L('商品','Item'),L('通道','Aisle'),L('系统数','System'),L('实点','Counted'),L('差异','Diff'),L('状态','Status')]];CAT.forEach(function(p){if(S.cnt[p.code]!=null){var c=S.cnt[p.code];rows.push([p.code,tx(p.n),p.a==='drink'?L('饮料','Drinks'):L('零食','Snacks'),sysq(p),c,c-sysq(p),L('盘点中','Counting')]);}});(S.postedLog||[]).forEach(function(log){log.rows.forEach(function(r){rows.push([r.code,tx(r.n),log.aisle==='drink'?L('饮料','Drinks'):L('零食','Snacks'),r.system,r.count,r.df,L('已过账','Posted')]);});});S.unk.forEach(function(c){rows.push([c,L('未知条码','Unknown'),'','','','',L('待处理','Pending')]);});PX.csv('scancount.csv',rows);return;}

 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('盘点进度和库存回到示例。','Count progress and stock return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
