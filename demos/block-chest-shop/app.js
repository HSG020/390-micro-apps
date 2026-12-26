/* BlockMart — a chest-shop for a block-building game server shown as the in-game inventory GUI: the chest holds shop items (pixel icons, stock count), the tooltip shows price, sell-back price, daily limit and required rank; pick a test player and buy/sell to see coin balance, stock and limit checks; the admin "command block" panel edits price, sell-back (must be lower than price to stop coin loops), stock, daily limit and rank, adds items, and exports a shop config file (our own YAML-like format) and a sales CSV. Server, players, items are fictional; in-game coins only — nothing is sold for real money. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var RK=['member','vip','builder'];
function icon(c){ return 'background:linear-gradient(135deg,'+c[0]+' 0 50%,'+c[1]+' 50%)'; }
function seed(){ return {sel:'it1',pl:'p1',ps:[{id:'p1',n:'Steve_K',c:240,r:'member'},{id:'p2',n:'Alexa77',c:1200,r:'vip'}],its:[{id:'it1',n:LL('橡木原木','Oak log'),c:['#9C7A48','#6B5232'],p:4,s:2,q:640,lim:256,r:'member'},{id:'it2',n:LL('圆石','Cobblestone'),c:['#8A8A8A','#5E5E5E'],p:1,s:0,q:2000,lim:512,r:'member'},{id:'it3',n:LL('铁锭','Iron ingot'),c:['#E2E2E2','#A8A8A8'],p:15,s:9,q:120,lim:64,r:'member'},{id:'it4',n:LL('面包','Bread'),c:['#D9A85B','#A87B3A'],p:3,s:1,q:300,lim:64,r:'member'},{id:'it5',n:LL('玻璃','Glass'),c:['#CDEBF5','#9CC9D8'],p:6,s:2,q:0,lim:128,r:'member'},{id:'it6',n:LL('鞘翅（展示）','Elytra (display)'),c:['#7C6FA8','#4E4470'],p:5000,s:1000,q:1,lim:1,r:'vip'},{id:'it7',n:LL('彩色混凝土','Coloured concrete'),c:['#E35D6A','#3FA7D6'],p:8,s:3,q:500,lim:256,r:'builder'},{id:'it8',n:LL('火把','Torch'),c:['#F5C542','#6B4A1E'],p:1,s:0,q:999,lim:256,r:'member'}],sold:{},log:[]}; }
var st=PX.store('blockmart',seed,1),S=st.s; function save(){ st.save(); }
function I(id){ return S.its.filter(function(x){return x.id===id;})[0]; } function P(){ return S.ps.filter(function(x){return x.id===S.pl;})[0]; }
function nm(i){ return typeof i.n==='string'?i.n:T(i.n); }
S.bags=S.bags||{};
function owned(p,i){return (S.bags[p.id]||{})[i.id]||0;}
function today(){ return new Date().toLocaleDateString('sv'); }
function used(p,i){ return (S.sold[today()+'|'+p.id+'|'+i.id])||0; }
function renderPage(){ var i=I(S.sel), p=P(), slots='';
 for(var k=0;k<36;k++){ var x=S.its[k]; slots+=x?'<div class="sl'+(x.id===S.sel?' on':'')+(x.q?'':' oos')+'" data-it="'+x.id+'" title="'+esc(nm(x))+'"><span class="it" style="'+icon(x.c)+'"></span><span class="ct">'+(x.q>999?'999+':x.q)+'</span></div>':'<div class="sl"></div>'; }
 $('#app').innerHTML=PX.ribbon(L('服务器、玩家与物品均为虚构；只用游戏内金币，不出售任何真钱商品','Fictional server, players and items; in-game coins only, nothing sold for real money'))+'<div class="bm-w"><div class="bm-h"><h1>BlockMart</h1><span>'+L('方块服务器 · 箱子商店','Block server · chest shop')+'</span></div>'
 +'<div class="bm-gui"><h2>'+L('商店箱子','Shop chest')+'</h2><div class="bm-gr">'+slots+'</div>'
 +(i?'<div class="bm-tt"><b>'+esc(nm(i))+'</b><br><span class="g">'+L('买入 ','Buy ')+i.p+L(' 金币',' coins')+' · '+L('卖回 ','Sell ')+i.s+'</span><br>'+L('库存 ','Stock ')+i.q+' · '+L('每日限购 ','Daily limit ')+i.lim+' · '+L('今日已买 ','bought today ')+used(p,i)+' · '+L('背包 ','Owned ')+owned(p,i)+'<br><span class="l">'+L('需要等级：','Requires rank: ')+i.r+'</span>'+(i.q?'':'<br><span class="r">'+L('缺货','Out of stock')+'</span>')+'</div>':'')
 +'<div class="bm-hb">'+L('测试玩家','Test player')+' <select id="pl">'+S.ps.map(function(x){return '<option value="'+x.id+'"'+(x.id===S.pl?' selected':'')+'>'+esc(x.n)+' ('+x.r+')</option>';}).join('')+'</select> <b>⛁ '+p.c+'</b></div>'
 +'<div class="bm-row"><input id="qty" type="number" value="16" min="1" style="width:70px;font:15px HD JetBrains Mono;padding:5px"><button class="bm-b g" data-act="buy">'+L('买入','Buy')+'</button><button class="bm-b" data-act="sell">'+L('卖回','Sell back')+'</button></div><div class="bm-lg">'+(S.log.length?S.log.slice(0,10).map(function(x){return esc(T(x));}).join('<br>'):L('&lt;系统&gt; 还没有交易','&lt;Server&gt; no trades yet'))+'</div></div>'
 +'<div class="bm-cb"><h2>'+L('▣ 命令方块 · 管理配置','▣ Command block · admin')+'</h2>'+(i?'<div style="font-size:15px;margin-bottom:4px">'+esc(nm(i))+'</div><label>'+L('买价','Price')+'<input id="pp" type="number" value="'+i.p+'" style="width:90px"></label><label>'+L('卖回价','Sell-back')+'<input id="ps" type="number" value="'+i.s+'" style="width:90px"></label><label>'+L('库存','Stock')+'<input id="pq" type="number" value="'+i.q+'" style="width:90px"></label><label>'+L('每日限购','Daily limit')+'<input id="pl2" type="number" value="'+i.lim+'" style="width:90px"></label><label>'+L('等级','Rank')+'<select id="pr">'+RK.map(function(r){return '<option'+(r===i.r?' selected':'')+'>'+r+'</option>';}).join('')+'</select></label><div class="bm-row"><button class="bm-b g" data-act="save">'+L('写入','Apply')+'</button><button class="bm-b r" data-act="del">'+L('下架','Remove')+'</button></div>':'')
 +'<h2 style="margin-top:14px">'+L('上架新物品','New item')+'</h2><div class="bm-row"><input id="nn" placeholder="'+L('物品名','Item name')+'" style="width:150px"><input id="np" type="number" placeholder="'+L('买价','price')+'" style="width:80px"><button class="bm-b" data-act="add">'+L('上架','Add')+'</button></div>'
 +'<div class="bm-row" style="margin-top:14px"><button class="bm-b g" data-act="cfg">'+L('导出 shop.yml','Export shop.yml')+'</button><button class="bm-b" data-act="csv">CSV</button><button class="bm-b" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div></div>'; }
function lg(f){ var tm='['+new Date().toTimeString().slice(0,5)+'] ',o=PX.both(f); S.log.unshift({zh:tm+o.zh,en:tm+o.en}); }
document.addEventListener('change',function(e){ if(e.target.id==='pl'){ S.pl=e.target.value; save(); paint(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-it],[data-act]'); if(!b) return; var d=b.dataset, i=I(S.sel), p=P();
 if(d.it) S.sel=d.it;
 else if(d.act==='buy'||d.act==='sell'){ var q=+$('#qty').value; if(!i){PX.toast(L('先选择物品','Select an item first'));return;} if(!(q>=1&&q<=2304)||q!==Math.round(q)){ PX.toast(L('数量 1–2304 的整数','Quantity: whole number 1–2304')); return; }
  if(d.act==='buy'){ if(RK.indexOf(p.r)<RK.indexOf(i.r)){ PX.toast(L('等级不够：需要 '+i.r,'Rank too low: needs '+i.r)); return; } if(q>i.q){ PX.toast(L('库存不足（剩 '+i.q+'）','Not enough stock ('+i.q+' left)')); return; } if(used(p,i)+q>i.lim){ PX.toast(L('超出每日限购（还能买 '+(i.lim-used(p,i))+'）','Over daily limit ('+(i.lim-used(p,i))+' left)')); return; } if(p.c<q*i.p){ PX.toast(L('金币不足：需要 '+q*i.p,'Not enough coins: need '+q*i.p)); return; } p.c-=q*i.p; i.q-=q; S.bags[p.id]=S.bags[p.id]||{};S.bags[p.id][i.id]=owned(p,i)+q; S.sold[today()+'|'+p.id+'|'+i.id]=used(p,i)+q; lg(function(){ return p.n+' '+L('买入','bought')+' '+q+'× '+nm(i)+' −'+q*i.p; }); }
  else { if(q>owned(p,i)){PX.toast(L('背包数量不足（持有 '+owned(p,i)+'）','Not enough owned items ('+owned(p,i)+')'));return;} if(!i.s){ PX.toast(L('此物品不回收','This item can’t be sold back')); return; } S.bags[p.id][i.id]-=q; p.c+=q*i.s; i.q+=q; lg(function(){ return p.n+' '+L('卖回','sold')+' '+q+'× '+nm(i)+' +'+q*i.s; }); } }
 else if(d.act==='save'){ var pp=+$('#pp').value, ps=+$('#ps').value, pq=+$('#pq').value, pl=+$('#pl2').value; if(!Number.isInteger(pp)||!(pp>=1&&pp<=100000)){ PX.toast(L('买价 1–100000','Price 1–100000')); return; } if(!Number.isInteger(ps)||!(ps>=0)||ps>=pp){ PX.toast(L('卖回价必须低于买价，否则会被刷金币','Sell-back must be below price, or players can loop coins')); return; } if(!Number.isInteger(pq)||!Number.isInteger(pl)||!(pq>=0&&pq<=99999)||!(pl>=1&&pl<=2304)){ PX.toast(L('库存 0–99999，限购 1–2304','Stock 0–99999, limit 1–2304')); return; } i.p=Math.round(pp); i.s=Math.round(ps); i.q=Math.round(pq); i.lim=Math.round(pl); i.r=$('#pr').value; PX.toast(L('已写入','Applied')); }
 else if(d.act==='del'){ PX.confirm(L('下架？','Remove item?'),nm(i),L('下架','Remove'),function(){ S.its.splice(S.its.indexOf(i),1); S.sel=S.its[0]?S.its[0].id:''; save(); paint(); },true); return; }
 else if(d.act==='add'){ var n=$('#nn').value.trim(), np=+$('#np').value; if(n.length<2){ PX.toast(L('请填物品名','Enter a name')); return; } if(!Number.isInteger(np)||!(np>=1&&np<=100000)){ PX.toast(L('买价 1–100000','Price 1–100000')); return; } if(S.its.length>=36){ PX.toast(L('箱子已满（36 格）','Chest full (36 slots)')); return; } var id='it'+PX.uid(); S.its.push({id:id,n:n,c:['#B0D06A','#6E8C3A'],p:Math.round(np),s:0,q:64,lim:64,r:'member'}); S.sel=id; }
 else if(d.act==='cfg'){ HD.download('shop.yml',['# BlockMart shop config (demo, fictional, in-game coins only)','currency: coins','items:'].concat(S.its.map(function(x){return '  '+x.id+':\n    name: '+JSON.stringify(nm(x))+'\n    buy: '+x.p+'\n    sell: '+x.s+'\n    stock: '+x.q+'\n    daily_limit: '+x.lim+'\n    rank: '+x.r;})).join('\n')+'\n','text/plain'); return; }
 else if(d.act==='csv'){ PX.csv('blockmart-items.csv',[['id','item','buy_coins','sell_coins','stock','daily_limit','rank']].concat(S.its.map(function(x){return [x.id,nm(x),x.p,x.s,x.q,x.lim,x.r];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('商店会恢复。','The shop will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); S.bags={}; paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'.sl[data-it]',attr:'data-it',name:function(el){var i=I(el.getAttribute('data-it'));return L('选择商品','Select item')+' · '+nm(i)+' · '+L('库存 ','Stock ')+i.q+' · '+L('买价 ','Buy ')+i.p;},selected:function(el){return el.getAttribute('data-it')===S.sel;}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});

 if(previous){var def=cardActions[previous.index],target=Array.prototype.find.call(document.querySelectorAll(def.selector),function(card){return card.getAttribute(def.attr)===previous.value;});if(target&&target.getAttribute('role')==='button')target.focus({preventScroll:true});else if(def.fallback){var fallback=document.querySelector(def.fallback);if(fallback)fallback.focus();}}
}
document.addEventListener('keydown',function(e){
 if(e.target.closest('.hd-bar,.hd-panel,.px-modal,button,input,select,textarea,a,[contenteditable="true"]'))return;
 if(e.key!=='Enter'&&e.key!==' ')return;
 var card=null;cardActions.some(function(def){card=e.target.closest(def.selector);return card&&card.getAttribute('role')==='button';});
 if(!card||card.getAttribute('role')!=='button')return;
 e.preventDefault();if(e.repeat)return;
 card.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
});
HD.onLang(paint); paint();
})();
