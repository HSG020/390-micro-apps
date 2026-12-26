/* Missing Meeple — board-game café parts control on a virtual shelf: check a game out to a table, count it back in with per-component steppers, any shortfall or damage sends the box to quarantine with a parts order on the clipboard (ordered → arrived), then back to the shelf; filters, history, CSV of missing parts, reset. Games are fictional titles. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function g(id,n,c,w,h,parts){ return {id:id,n:n,c:c,w:w,h:h,st:'shelf',tbl:'',parts:parts.map(function(p){return {n:p[0],q:p[1]};}),hist:[]}; }
function seed(){ return {f:'all',games:[g('g1',LL('岛屿拓荒','Island Settlers'),'#C2410C',58,150,[[LL('地形板','Terrain tiles'),19],[LL('资源卡','Resource cards'),95],[LL('木制道路','Wooden roads'),60],[LL('骰子','Dice'),2]]),
 g('g2',LL('密码搭档','Code Partners'),'#1D4ED8',46,128,[[LL('词卡','Word cards'),200],[LL('身份卡','Agent cards'),25],[LL('沙漏','Sand timer'),1]]),
 g('g3',LL('星际矿工','Star Miners'),'#6D28D9',70,160,[[LL('飞船模型','Ship minis'),8],[LL('矿石方块','Ore cubes'),80],[LL('玩家版图','Player boards'),4],[LL('规则书','Rulebook'),1]]),
 g('g4',LL('猫咪咖啡馆','Cat Café'),'#DB2777',40,118,[[LL('猫咪米宝','Cat meeples'),12],[LL('订单卡','Order cards'),48]]),
 g('g5',LL('丛林探险','Jungle Trek'),'#15803D',52,140,[[LL('探险者','Explorers'),6],[LL('丛林板块','Jungle tiles'),36],[LL('金币','Coins'),50]]),
 g('g6',LL('古城竞拍','Old Town Auction'),'#B45309',62,132,[[LL('建筑卡','Building cards'),66],[LL('筹码','Bid tokens'),40],[LL('起始玩家标','First-player marker'),1]]),
 g('g7',LL('雪山接力','Snow Relay'),'#0E7490',36,110,[[LL('滑雪者','Skiers'),5],[LL('赛道卡','Track cards'),30]]),
 g('g8',LL('甜点大师','Dessert Master'),'#BE123C',48,124,[[LL('甜点板块','Dessert tiles'),60],[LL('布袋','Cloth bag'),1]])],orders:[],sel:null}; }
var st=PX.store('missingmeeple',seed,1),S=st.s,U={cnt:null,dmg:''}; function save(){ st.save(); }
function loadCount(){var d=S.checks&&S.checks[S.sel];U.cnt=d?d.cnt.slice():null;U.dmg=d?d.dmg:'';}
function saveCount(){if(!S.sel||!U.cnt)return;S.checks=S.checks||{};S.checks[S.sel]={cnt:U.cnt.slice(),dmg:U.dmg};save();}
function G(id){ return S.games.filter(function(x){return x.id===id;})[0]; }
var STL={shelf:LL('在架','On shelf'),play:LL('在玩','In play'),q:LL('隔离中','Quarantined')};
function lid(x){ if(!x) return '<div class="mm-lid"><h2>'+L('点一盒游戏','Pick a box')+'</h2><p>'+L('点书架上的盒子打开盒盖：借出到桌、归还清点、隔离补件都在这里。','Click any box on the shelf to open its lid: check out to a table, count back in, quarantine and order parts.')+'</p></div>';
 var h='<div class="mm-lid"><h2 data-noi18n>'+esc(T(x.n))+'</h2><p>'+L('状态：','Status: ')+'<b>'+esc(T(STL[x.st]))+'</b>'+(x.st==='play'?' · '+L('桌号 ','Table ')+esc(x.tbl):'')+'</p>';
 if(x.st==='shelf') h+='<label>'+L('借给哪一桌','Table number')+'<input class="mm-in" id="tb" maxlength="6" placeholder="A3"></label><div style="margin-top:10px"><button class="mm-b" data-act="out">'+L('借出','Check out')+'</button></div>';
 else if(x.st==='play'){ var c=U.cnt||x.parts.map(function(p){return p.q;}); U.cnt=c; h+='<p>'+L('归还时逐项清点：','Count each component on return:')+'</p>'+x.parts.map(function(p,i){ return '<div class="mm-cnt"><span data-noi18n>'+esc(T(p.n))+'</span><div class="mm-step"><button data-st="'+i+'" data-d="-1" aria-label="−">−</button><b class="'+(c[i]<p.q?'short':'')+'">'+c[i]+'/'+p.q+'</b><button data-st="'+i+'" data-d="1" aria-label="+">＋</button></div></div>'; }).join('')+'<label style="display:block;margin-top:8px">'+L('损坏说明（可选）','Damage note (optional)')+'<input class="mm-in" id="dm" maxlength="80" value="'+esc(U.dmg)+'"></label><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="mm-b" data-act="in">'+L('归还清点','Check in')+'</button><button class="mm-b g" data-act="all">'+L('全齐','All present')+'</button></div>'; }
 else { var os=S.orders.filter(function(o){return o.g===x.id&&o.st!=='done';}); h+='<p>'+L('缺件/损坏：','Missing / damaged:')+'</p>'+os.map(function(o){return '<div class="mm-cnt"><span data-noi18n>'+esc(T(o.p))+'</span><b>'+(o.k==='dmg'?L('损坏','damaged'):'−'+o.n)+'</b></div>';}).join('')+'<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">'+(os.every(function(o){return o.st==='arrived';})?'<button class="mm-b" data-act="back">'+L('补齐，放回书架','Restored — back to shelf')+'</button>':'<span>'+L('等补件到货后才能回架','Can go back once parts arrive')+'</span>')+'</div>'; }
 return h+'<p style="margin-top:12px;color:#7C6A52">'+L('记录：','History: ')+(x.hist.length?x.hist.slice(-3).reverse().map(function(r){return esc(T(r));}).join(' · '):L('暂无','none'))+'</p></div>'; }
function paint(){ var vis=S.games.filter(function(x){return S.f==='all'||x.st===S.f;}), rows=[vis.slice(0,4),vis.slice(4)];
 var ords=S.orders.filter(function(o){return o.st!=='done';});
 $('#app').innerHTML=PX.ribbon(L('游戏名与店铺均为虚构','Fictional games and café'))+'<div class="mm-hd"><div><h1>Missing Meeple</h1><p>'+L('桌游店缺件、损坏与隔离清单','Board-game café missing-parts & quarantine')+'</p></div><span class="sp"></span><button class="mm-b g" data-act="csv">'+L('缺件 CSV','Missing parts CSV')+'</button><button class="mm-b r" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'+
 '<div class="mm-flt">'+[['all',L('全部','All')+' '+S.games.length]].concat(Object.keys(STL).map(function(k){return [k,T(STL[k])+' '+S.games.filter(function(x){return x.st===k;}).length];})).map(function(f){return '<button class="'+(S.f===f[0]?'on':'')+'" data-f="'+f[0]+'">'+f[1]+'</button>';}).join('')+'</div>'+
 '<div class="mm-room"><div class="mm-shelf">'+(vis.length?rows.filter(function(r){return r.length;}).map(function(r){return '<div class="mm-row">'+r.map(function(x){return '<button class="mm-box'+(x.st==='q'?' q':'')+(x.st==='play'?' p':'')+(S.sel===x.id?' on':'')+'" style="--c:'+x.c+';--w:'+x.w+'px;--h:'+x.h+'px" data-g="'+x.id+'" aria-label="'+esc(T(x.n))+'"><span data-noi18n>'+esc(T(x.n))+'</span></button>';}).join('')+'</div>';}).join(''):'<div class="mm-row" style="align-items:center;justify-content:center;color:#F5EBDD">'+L('这一类没有游戏','Nothing in this group')+'</div>')+'</div>'+
 '<div class="mm-side">'+lid(G(S.sel))+'<div class="mm-clip"><h3>'+L('补件单','Parts orders')+' ('+ords.length+')</h3>'+(ords.length?ords.map(function(o){return '<div class="mm-it"><span><b data-noi18n>'+esc(T(G(o.g).n))+'</b> · <span data-noi18n>'+esc(T(o.p))+'</span> '+(o.k==='dmg'?L('（换新）','(replace)'):'×'+o.n)+'</span>'+(o.st==='todo'?'<button class="mm-b g" data-ord="'+o.id+'">'+L('已下单','Mark ordered')+'</button>':o.st==='ordered'?'<button class="mm-b" data-arr="'+o.id+'">'+L('到货','Arrived')+'</button>':'<span>✓ '+L('已到','arrived')+'</span>')+'</div>';}).join(''):'<p>'+L('没有待补的零件 🎉','No parts to order 🎉')+'</p>')+'</div></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='dm'){U.dmg=e.target.value;saveCount();} });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel')) return; var t=e.target.closest('[data-g],[data-f],[data-act],[data-st],[data-ord],[data-arr]'); if(!t) return; var d=t.dataset, x=G(S.sel);
 if(d.g){ S.sel=d.g;loadCount();save(); }
 else if(d.f){ S.f=d.f; save(); }
 else if(d.st!=null){ var i=+d.st; U.cnt[i]=Math.max(0,Math.min(x.parts[i].q,U.cnt[i]+(+d.d)));saveCount(); }
 else if(d.act==='out'){ var tb=$('#tb').value.trim(); if(!tb){ PX.toast(L('请填写桌号','Enter a table number')); return; } x.st='play'; x.tbl=tb; x.hist.push(LL('借给 '+tb,'Out to '+tb)); U.cnt=null; save(); }
 else if(d.act==='all'){ U.cnt=x.parts.map(function(p){return p.q;});saveCount(); }
 else if(d.act==='in'){ var miss=[]; x.parts.forEach(function(p,i){ if(U.cnt[i]<p.q) miss.push({p:p.n,n:p.q-U.cnt[i],k:'miss'}); }); if(U.dmg.trim()) miss.push({p:U.dmg.trim(),n:1,k:'dmg'});
  if(miss.length){ x.st='q'; miss.forEach(function(m){ S.orders.push({id:PX.uid('o'),g:x.id,p:m.p,n:m.n,k:m.k,st:'todo',tbl:x.tbl,at:Date.now()}); }); x.hist.push(LL(x.tbl+' 归还：缺/损 '+miss.length+' 项 → 隔离',x.tbl+' return: '+miss.length+' issue(s) → quarantine')); PX.toast(L('已隔离，补件单已生成','Quarantined — parts order created')); }
  else { x.st='shelf'; x.hist.push(LL(x.tbl+' 归还：全齐',x.tbl+' return: complete')); PX.toast(L('全齐，已回架','Complete — back on the shelf')); }
  x.tbl=''; U.cnt=null; U.dmg='';if(S.checks)delete S.checks[x.id];save(); }
 else if(d.ord){ S.orders.filter(function(o){return o.id===d.ord;})[0].st='ordered'; save(); }
 else if(d.arr){ S.orders.filter(function(o){return o.id===d.arr;})[0].st='arrived'; save(); }
 else if(d.act==='back'){ S.orders.forEach(function(o){ if(o.g===x.id&&o.st==='arrived') o.st='done'; }); x.st='shelf'; x.hist.push(LL('补齐回架','Restored to shelf')); save(); }
 else if(d.act==='csv'){ if(!S.orders.length){ PX.toast(L('还没有缺件记录','No missing-part records yet')); return; } PX.csv('missing-meeple-parts.csv',[['game','part','qty','type','table','status','date']].concat(S.orders.map(function(o){ return [T(G(o.g).n),T(o.p),o.n,o.k==='dmg'?'damaged':'missing',o.tbl,o.st,(function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);})(new Date(o.at))]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示数据？','Restore demo data?'),L('借出、隔离和补件单都会清除。','Check-outs, quarantine and orders will be cleared.'),L('恢复','Restore'),function(){ S=st.reset(); U={cnt:null,dmg:''}; paint(); },true); return; }
 paint(); });
loadCount();HD.onLang(paint); paint();
})();
