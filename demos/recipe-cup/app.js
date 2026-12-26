/* CupCost — drink recipes poured into a graduated measuring cup. Each ingredient is a coloured layer sized by its
   volume; the label beside it shows what that layer costs from the purchase price and pack size. Add packaging and
   the delivery-platform cut, and the cup tells you the real margin per drink — including when delivery loses money.
   Fictional shop, prices and recipes; no POS, inventory or delivery platform is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {sel:'d1',dl:0,cut:22,tgt:60,err:null,draft:null,perr:null,
 ing:[{id:'tea',n:LL('茉莉茶汤','Jasmine tea'),p:68,pk:5000,u:'ml',c:'#C9B458'},{id:'milk',n:LL('鲜牛奶','Fresh milk'),p:72,pk:12000,u:'ml',c:'#F4F1EA'},{id:'cream',n:LL('奶盖','Cheese foam'),p:95,pk:2000,u:'ml',c:'#FFF3C7'},{id:'syr',n:LL('果糖','Fructose syrup'),p:30,pk:2500,u:'ml',c:'#F2C57C'},{id:'boba',n:LL('黑糖珍珠','Brown-sugar boba'),p:42,pk:3000,u:'g',c:'#4E342E'},{id:'mango',n:LL('芒果果肉','Mango pulp'),p:58,pk:1000,u:'g',c:'#FFB703'},{id:'esp',n:LL('浓缩咖啡','Espresso'),p:150,pk:2600,u:'ml',c:'#5D4037'}],
 dr:[{id:'d1',n:LL('茉莉奶绿','Jasmine milk tea'),pr:16,pkg:1.2,r:[['tea',220],['milk',150],['syr',25],['boba',60]]},{id:'d2',n:LL('芝士芒芒','Mango cheese foam'),pr:22,pkg:1.4,r:[['mango',160],['tea',150],['syr',20],['cream',60]]},{id:'d3',n:LL('冰拿铁','Iced latte'),pr:15,pkg:1,r:[['esp',40],['milk',220],['syr',10]]}]}; }
var st=PX.store('cupcost',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function ing(id){ return S.ing.filter(function(i){ return i.id===id; })[0]; }
function drink(){ return S.dr.filter(function(d){ return d.id===S.sel; })[0]||S.dr[0]; }
function lc(r){ var i=ing(r[0]); return i.p/i.pk*r[1]; }
function cost(d){ return d.r.reduce(function(a,r){ return a+lc(r); },0)+d.pkg; }
function net(d){ return S.dl?d.pr*(1-S.cut/100):d.pr; }
function mg(d){ var n=net(d); return n>0?(n-cost(d))/n*100:0; }
function y(n){ return '¥'+n.toFixed(2); }
function cup(d){ var tot=d.r.reduce(function(a,r){ return a+r[1]; },0),cap=Math.max(500,Math.ceil(tot/100)*100),H=300,top=40,y0=top+H,acc=0,out='',lastY=1e4;
 d.r.forEach(function(r,k){ var h=r[1]/cap*H,yy=y0-acc-h,i=ing(r[0]); acc+=h; var ly=Math.min(yy+h/2,lastY-30); lastY=ly; out+='<rect x="62" y="'+yy.toFixed(1)+'" width="176" height="'+h.toFixed(1)+'" fill="'+i.c+'" stroke="#2B2118" stroke-opacity=".25"/>'+(i.id==='boba'?Array.apply(null,Array(10)).map(function(_,j){ return '<circle cx="'+(76+j*16)+'" cy="'+(yy+h/2+(j%2?4:-4)).toFixed(1)+'" r="6" fill="#2B1B14"/>'; }).join(''):'')+'<path d="M238 '+(yy+h/2).toFixed(1)+' L262 '+ly.toFixed(1)+' L276 '+ly.toFixed(1)+'" fill="none" stroke="#2B2118"/><rect x="280" y="'+(ly-11).toFixed(1)+'" width="22" height="22" rx="5" fill="'+i.c+'" stroke="#2B2118"/><text x="310" y="'+(ly+9).toFixed(1)+'" class="cb-lt">'+r[1]+i.u+' · '+y(lc(r))+'</text>'; });
 var ticks=''; for(var m=100;m<=cap;m+=100){ var ty=y0-m/cap*H; ticks+='<line x1="62" y1="'+ty+'" x2="80" y2="'+ty+'" stroke="#2B2118" stroke-width="2"/><text x="56" y="'+(ty+5)+'" text-anchor="end" class="cb-tk">'+m+'</text>'; }
 return '<svg viewBox="0 0 520 370" class="cb-svg" role="img" aria-label="'+esc(T(d.n))+' '+y(cost(d))+'"><path d="M60 '+top+' L60 '+y0+' Q60 '+(y0+12)+' 72 '+(y0+12)+' L228 '+(y0+12)+' Q240 '+(y0+12)+' 240 '+y0+' L240 '+top+'" fill="rgba(255,255,255,.55)" stroke="#2B2118" stroke-width="4"/><path d="M240 80 Q290 80 290 140 Q290 200 240 200" fill="none" stroke="#2B2118" stroke-width="4" opacity=".0"/>'+out+ticks+'<text x="150" y="'+(top-12)+'" text-anchor="middle" class="cb-tk">ml / g</text></svg>'; }
function paint(){ var d=drink(),c=cost(d),m=mg(d),dr=S.draft||{},low=S.dr.filter(function(x){ return mg(x)<S.tgt; }).length;
 $('#app').innerHTML=PX.ribbon(L('门店、进价和配方为虚构示例；没有连接收银、库存或外卖平台','Shop, prices and recipes are fictional; no POS, inventory or delivery platform is connected'))+'<div class="cb-wrap"><header class="cb-h"><h1>CupCost</h1><p>'+L('都说奶茶暴利，可外卖一抽成就“卖一杯亏一杯”。把配方倒进量杯，每一层多少毫升、多少钱一目了然','Everyone says milk tea is a gold mine — until the delivery cut makes every cup a loss. Pour the recipe into a measuring cup and see each layer’s volume and cost')+'</p></header>'
 +'<div class="cb-kpi"><div><b>'+y(c)+'</b><span>'+L('这杯成本（含包材）','Cost per cup (incl. packaging)')+'</span></div><div><b>'+y(net(d))+'</b><span>'+(S.dl?L('外卖到手价','Net after delivery cut'):L('堂食售价','Counter price'))+'</span></div><div class="'+(m<0?'neg':m<S.tgt?'warn':'')+'"><b>'+m.toFixed(1)+'%</b><span>'+L('毛利率','Gross margin')+'</span></div><div><b>'+low+' / '+S.dr.length+'</b><span>'+L('低于目标 '+S.tgt+'% 的饮品','Drinks under '+S.tgt+'% target')+'</span></div></div>'
 +'<nav class="cb-tabs">'+S.dr.map(function(x){ return '<button class="cb-tab'+(x.id===d.id?' on':'')+'" data-dr="'+x.id+'">'+esc(tx(x.n))+' <small>'+mg(x).toFixed(0)+'%</small></button>'; }).join('')+'<label class="cb-dl"><input type="checkbox" id="dl"'+(S.dl?' checked':'')+'> '+L('按外卖算（平台抽 '+S.cut+'%）','Delivery pricing ('+S.cut+'% platform cut)')+'</label></nav>'
 +(m<0?'<p class="cb-warn" role="alert">'+L('这一杯在外卖上每卖一杯亏 '+y(c-net(d))+'。','On delivery each cup loses '+y(c-net(d))+'.')+'</p>':'')
 +'<div class="cb-main"><section class="cb-card cb-cupc">'+cup(d)+'</section>'
 +'<section class="cb-card"><h2>'+esc(tx(d.n))+' · '+L('配方','Recipe')+'</h2>'+(d.r.length?'<ul class="cb-list">'+d.r.map(function(r,k){ var i=ing(r[0]); return '<li><i style="background:'+i.c+'"></i><span>'+esc(T(i.n))+'</span><b>'+r[1]+i.u+'</b><small>'+y(lc(r))+'</small><button class="cb-lk" data-rm="'+k+'" aria-label="'+L('移除','Remove')+' '+esc(T(i.n))+'">'+L('移除','Remove')+'</button></li>'; }).join('')+'<li class="cb-pk"><i></i><span>'+L('杯子 / 盖 / 吸管','Cup / lid / straw')+'</span><b></b><small>'+y(d.pkg)+'</small></li></ul>':'<p class="cb-empty">'+L('量杯是空的，先加一种原料。','The cup is empty — add an ingredient.')+'</p>')
 +'<form id="af" class="cb-form" novalidate><label>'+L('原料','Ingredient')+'<select id="a-i">'+S.ing.map(function(i){ return '<option value="'+i.id+'"'+(dr.i===i.id?' selected':'')+'>'+esc(T(i.n))+' ('+i.u+')</option>'; }).join('')+'</select></label><label>'+L('用量','Amount')+'<input id="a-q" inputmode="numeric" maxlength="4" value="'+esc(dr.q||'')+'"></label><button class="cb-b">'+L('倒进去','Pour in')+'</button></form>'
 +'<form id="pf" class="cb-form" novalidate><label>'+L('售价 ¥','Price ¥')+'<input id="p-p" inputmode="decimal" maxlength="6" value="'+d.pr+'"></label><label>'+L('目标毛利 %','Target margin %')+'<input id="p-t" inputmode="numeric" maxlength="2" value="'+S.tgt+'"></label><button class="cb-b o">'+L('更新','Update')+'</button></form>'+(S.err?'<p class="cb-err" role="alert">'+T(S.err)+'</p>':'')
 +'<p class="cb-note">'+L('建议售价（按目标毛利'+(S.dl?'、含抽成':'')+'）：','Suggested price (at target'+(S.dl?', after cut':'')+'): ')+'<b>'+y(c/(1-S.tgt/100)/(S.dl?1-S.cut/100:1))+'</b></p></section>'
 +'<section class="cb-card"><h2>'+L('原料进价','Purchase prices')+'</h2><ul class="cb-list cb-ing">'+S.ing.map(function(i){ return '<li><i style="background:'+i.c+'"></i><span>'+esc(T(i.n))+'</span><small>'+y(i.p)+' / '+i.pk+i.u+'</small><b>'+y(i.p/i.pk*100)+'/100'+i.u+'</b></li>'; }).join('')+'</ul><form id="if" class="cb-form" novalidate><label>'+L('改哪种','Which')+'<select id="i-i">'+S.ing.map(function(i){ return '<option value="'+i.id+'">'+esc(T(i.n))+'</option>'; }).join('')+'</select></label><label>'+L('整包价 ¥','Pack price ¥')+'<input id="i-p" inputmode="decimal" maxlength="7"></label><button class="cb-b o">'+L('改价','Set price')+'</button></form>'+(S.perr?'<p class="cb-err" role="alert">'+T(S.perr)+'</p>':'')+'</section></div>'
 +'<div class="cb-foot"><button class="cb-b o" data-act="csv">'+L('导出成本表 CSV','Export cost sheet CSV')+'</button><button class="cb-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function num(v,dp){ return (dp?/^\d+(\.\d{1,2})?$/:/^\d+$/).test(v); }
document.addEventListener('submit',function(e){ var id=e.target.id,d=drink(); if(['af','pf','if'].indexOf(id)<0) return; e.preventDefault();
 if(id==='af'){ var ii=$('#a-i').value,q=$('#a-q').value.trim(); S.draft={i:ii,q:q}; var tot=d.r.reduce(function(a,r){ return a+r[1]; },0);
  if(!num(q)||+q<1||+q>700) S.err=LL('用量填 1 到 700 的整数','Amount must be a whole number from 1 to 700');
  else if(tot+ +q>1000) S.err=LL('量杯装不下了（最多 1000）','That overflows the cup (1000 max)');
  else { var ex=d.r.filter(function(r){ return r[0]===ii; })[0]; if(ex) ex[1]+=+q; else d.r.push([ii,+q]); S.err=null; S.draft=null; PX.toast(L('已倒入','Poured in')); } }
 else if(id==='pf'){ var p=$('#p-p').value.trim(),t=$('#p-t').value.trim();
  if(!num(p,1)||+p<=0||+p>200) S.err=LL('售价填 0 到 200 元之间','Price must be between ¥0 and ¥200');
  else if(!num(t)||+t<1||+t>95) S.err=LL('目标毛利填 1 到 95','Target margin must be 1 to 95');
  else { d.pr=+p; S.tgt=+t; S.err=null; PX.toast(L('已更新','Updated')); } }
 else { var i2=ing($('#i-i').value),pp=$('#i-p').value.trim();
  if(!num(pp,1)||+pp<=0||+pp>5000) S.perr=LL('整包价填 0 到 5000 元','Pack price must be between ¥0 and ¥5,000');
  else { i2.p=+pp; S.perr=null; PX.toast(L('进价已更新，所有配方重算','Price updated; every recipe recalculated')); } }
 save(); paint(); });
document.addEventListener('change',function(e){ if(e.target.id!=='dl') return; S.dl=e.target.checked?1:0; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-dr],[data-rm]'); if(!b) return; var d=b.dataset,dk=drink();
 if(d.dr){ S.sel=d.dr; S.err=null; S.draft=null; }
 else if(d.rm){ var r=dk.r[+d.rm],i=ing(r[0]); PX.confirm(L('从配方移除？','Remove from recipe?'),esc(T(i.n))+' '+r[1]+i.u,L('移除','Remove'),function(){ dk.r.splice(+d.rm,1); save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('饮品','Drink'),L('原料','Ingredient'),L('用量','Amount'),L('单位','Unit'),L('成本','Cost'),L('售价','Price'),L('毛利率%','Margin %')]]; S.dr.forEach(function(x){ x.r.forEach(function(r){ var i=ing(r[0]); rows.push([tx(x.n),T(i.n),r[1],i.u,lc(r).toFixed(2),'','']); }); rows.push([tx(x.n),L('包材','Packaging'),'','',x.pkg.toFixed(2),x.pr,mg(x).toFixed(1)]); }); PX.csv('cupcost-recipes.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('配方、进价和售价回到示例。','Recipes, prices and costs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; S.err=null; S.perr=null; S.draft=null; paint(); }); paint();
})();
