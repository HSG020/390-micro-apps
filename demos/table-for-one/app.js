/* TableForOne — finding places that actually work for one diner. A food street is drawn from above; each shop shows a seat badge (bar seats, single tables, or two-person minimum) and its single-portion price. Filter chips (single portions, half portions, solo seating, no two-person minimum) and a budget slider dim shops that don't fit. Each shop also shows the "solo penalty": how much more one person pays per head than a pair sharing a set. Open a shop to fill a one-person tray (three compartments: main, side, drink) from its single or half portions; the tray checks the shop's minimum order and tells you how far short you are. Shortlist shops and export the shortlist CSV. Shops and prices are fictional. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function I(n,p,k,half){ return {n:n,p:p,k:k,half:half||0}; }
var SHOPS=[
 {id:'s1',n:{zh:'小满拉面',en:'Xiaoman Ramen'},seat:'bar',min:0,set2:88,x:1,y:1,it:[I({zh:'豚骨拉面',en:'Tonkotsu ramen'},32,'main'),I({zh:'溏心蛋',en:'Soft egg'},6,'side'),I({zh:'小份煎饺',en:'Small gyoza'},12,'side',1),I({zh:'乌龙茶',en:'Oolong tea'},8,'drink')]},
 {id:'s2',n:{zh:'老街火锅',en:'Old Street Hotpot'},seat:'two',min:120,set2:168,x:2,y:1,it:[I({zh:'双人锅底',en:'Two-person broth'},58,'main'),I({zh:'肥牛',en:'Beef slices'},42,'side'),I({zh:'酸梅汤',en:'Plum drink'},10,'drink')]},
 {id:'s3',n:{zh:'一人食便当',en:'Solo Bento'},seat:'single',min:0,set2:76,x:3,y:1,it:[I({zh:'照烧鸡便当',en:'Teriyaki chicken bento'},28,'main'),I({zh:'半份沙拉',en:'Half salad'},9,'side',1),I({zh:'味噌汤',en:'Miso soup'},5,'side'),I({zh:'麦茶',en:'Barley tea'},4,'drink')]},
 {id:'s4',n:{zh:'川味小炒',en:'Sichuan Stir-fry'},seat:'single',min:40,set2:98,x:1,y:2,it:[I({zh:'小份宫保鸡丁',en:'Small kung pao chicken'},22,'main',1),I({zh:'米饭',en:'Rice'},3,'side'),I({zh:'凉拌黄瓜',en:'Smashed cucumber'},12,'side'),I({zh:'冰豆浆',en:'Iced soy milk'},6,'drink')]},
 {id:'s5',n:{zh:'韩式烤肉',en:'Korean BBQ'},seat:'two',min:150,set2:198,x:2,y:2,it:[I({zh:'烤五花',en:'Grilled pork belly'},68,'main'),I({zh:'泡菜饼',en:'Kimchi pancake'},28,'side'),I({zh:'大麦茶',en:'Barley tea'},0,'drink')]},
 {id:'s6',n:{zh:'粥铺',en:'Congee House'},seat:'bar',min:0,set2:62,x:3,y:2,it:[I({zh:'皮蛋瘦肉粥',en:'Century egg & pork congee'},16,'main'),I({zh:'半份肠粉',en:'Half rice rolls'},8,'side',1),I({zh:'油条',en:'Youtiao'},4,'side'),I({zh:'豆浆',en:'Soy milk'},5,'drink')]}];
function SEAT(k){ return {bar:L('吧台座','Bar seats'),single:L('有单人桌','Tables for one'),two:L('两人起订','Two-person minimum')}[k]; }
function seed(){ return {f:{single:1},bud:40,open:'',tray:{},fav:['s3'],err:null}; }
var st=PX.store('tableforone',seed,1),S=st.s; function save(){ st.save(); }
function shop(id){ return SHOPS.filter(function(s){return s.id===id;})[0]; }
function solo(s){ var m=s.it.filter(function(i){return i.k==='main';})[0],side=s.it.filter(function(i){return i.k==='side';})[0],dr=s.it.filter(function(i){return i.k==='drink';})[0]; return Math.max(s.min,(m?m.p:0)+(side?side.p:0)+(dr?dr.p:0)); }
function penalty(s){ var per2=s.set2/2,one=solo(s); return Math.round((one/per2-1)*100); }
function fits(s){ var f=S.f; if(f.single&&s.seat==='two') return false; if(f.half&&!s.it.some(function(i){return i.half;})) return false; if(f.seat&&s.seat==='two') return false; if(f.nomin&&s.min>0) return false; return solo(s)<=S.bud; }
function trayTot(){ var s=shop(S.open); return Object.keys(S.tray).reduce(function(a,k){ return a+s.it[S.tray[k]].p; },0); }
function FN(k){ return {single:L('能一个人点','Orderable for one'),half:L('有半份','Half portions'),seat:L('有单人座位','Solo seating'),nomin:L('没有起送价','No minimum order')}[k]; }
function KN(k){ return {main:L('主食','Main'),side:L('小菜','Side'),drink:L('饮品','Drink')}[k]; }
function paint(){ var vis=SHOPS.filter(fits).length;
 var street='<div class="t1-street" aria-label="'+L('美食街俯视图','Food street from above')+'"><div class="t1-road"><span>'+L('美食街','Food Street')+'</span></div>'+SHOPS.map(function(s){ var ok=fits(s),pen=penalty(s);
  return '<button class="t1-shop'+(ok?'':' dim')+(S.open===s.id?' sel':'')+'" data-shop="'+s.id+'" style="grid-column:'+s.x+';grid-row:'+(s.y===1?1:3)+'" aria-label="'+tx(s.n)+(ok?'':L('（不符合筛选）',' (doesn’t match filters)'))+'"><b>'+tx(s.n)+'</b><span class="t1-seat '+s.seat+'">'+SEAT(s.seat)+'</span><span>'+L('一人约 ','About ')+'¥'+solo(s)+L('',' for one')+'</span><small class="'+(pen>20?'hi':'')+'">'+(pen>=0?L('比两人分摊贵 ',' ')+pen+'%'+L('',' more than sharing'):L('比两人分摊便宜 ',' ')+Math.abs(pen)+'%'+L('',' less than sharing'))+'</small>'+(S.fav.indexOf(s.id)>=0?'<i class="t1-star" aria-hidden="true">★</i>':'')+'</button>'; }).join('')+'</div>';
 var s=S.open&&shop(S.open),panel;
 if(!s) panel='<div class="t1-hint"><p>'+L('点一家店，给自己配一份单人餐盘。','Pick a shop to put together a tray for one.')+'</p></div>';
 else { var tot=trayTot(),short=Math.max(0,s.min-tot);
  panel='<h2>'+tx(s.n)+'</h2><p class="t1-mut">'+SEAT(s.seat)+' · '+(s.min?L('起送 ¥'+s.min,'Minimum ¥'+s.min):L('没有起送价','No minimum'))+' · '+L('双人套餐 ¥'+s.set2,'Set for two ¥'+s.set2)+'</p>'
  +'<div class="t1-tray">'+['main','side','drink'].map(function(k){ var i=S.tray[k]; return '<div class="t1-cell '+(i!=null?'full':'')+'"><small>'+KN(k)+'</small>'+(i!=null?'<b>'+tx(s.it[i].n)+'</b><span>¥'+s.it[i].p+'</span><button class="t1-x" data-rm="'+k+'" aria-label="'+L('拿掉','Remove')+' '+tx(s.it[i].n)+'">×</button>':'<em>'+L('空','Empty')+'</em>')+'</div>'; }).join('')+'</div>'
  +'<ul class="t1-menu">'+s.it.map(function(it,i){ return '<li><span>'+tx(it.n)+(it.half?' <em>'+L('半份','half')+'</em>':'')+'</span><b>¥'+it.p+'</b><button class="t1-b o sm" data-add="'+i+'">'+L('放进 ','Add to ')+KN(it.k)+'</button></li>'; }).join('')+'</ul>'
  +'<div class="t1-sum"><span>'+L('餐盘合计 ','Tray total ')+'<b>¥'+tot+'</b></span>'+(short?'<span class="t1-short" role="status">'+L('还差 ¥'+short+' 才到起送价','¥'+short+' short of the minimum')+'</span>':tot?'<span class="t1-okk">'+L('一个人可以下单 ✓','Good to order for one ✓')+'</span>':'')+'</div>'
  +'<div class="t1-btns"><button class="t1-b" data-fav="'+s.id+'">'+(S.fav.indexOf(s.id)>=0?L('移出收藏','Remove from shortlist'):L('收藏这家','Add to shortlist'))+'</button><button class="t1-b o" data-act="clear">'+L('清空餐盘','Clear tray')+'</button></div>'; }
 $('#app').innerHTML=PX.ribbon(L('演示：店铺和价格虚构，不能真实下单','Demo: fictional shops and prices; no real orders'))
 +'<div class="t1-w"><header><h1>TableForOne</h1><span>'+L('一人食地图：找能一个人吃、不被“两人起订”劝退的店','A map for eating alone: places that don’t make you order for two')+'</span></header>'
 +'<div class="t1-flt">'+['single','half','seat','nomin'].map(function(k){ return '<button class="t1-chip'+(S.f[k]?' on':'')+'" data-f="'+k+'" aria-pressed="'+!!S.f[k]+'">'+FN(k)+'</button>'; }).join('')+'<label class="t1-bud">'+L('一人预算 ','Budget for one ')+'<b id="t1B">¥'+S.bud+'</b><input id="t1R" type="range" min="15" max="120" step="5" value="'+S.bud+'"></label><span class="t1-cnt">'+L('符合 '+vis+'/'+SHOPS.length+' 家',vis+' of '+SHOPS.length+' shops match')+'</span></div>'
 +'<div class="t1-g"><section>'+street+(vis?'':'<p class="t1-empty">'+L('没有店符合全部条件，试着放宽预算或少选一个条件。','No shop matches everything; raise the budget or drop a filter.')+'</p>')+'</section><aside class="t1-panel">'+panel+'<hr><h3>'+L('收藏 ','Shortlist ')+S.fav.length+'</h3>'+(S.fav.length?'<ul class="t1-fav">'+S.fav.map(function(id){var x=shop(id); return '<li>'+tx(x.n)+' · ¥'+solo(x)+'</li>';}).join('')+'</ul>':'<p class="t1-mut">'+L('还没有收藏。','Nothing shortlisted yet.')+'</p>')+'<div class="t1-btns"><button class="t1-b o" data-act="csv">'+L('导出收藏 CSV','Export shortlist CSV')+'</button><button class="t1-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('input',function(ev){ if(ev.target.id==='t1R') $('#t1B').textContent='¥'+ev.target.value; });
document.addEventListener('change',function(ev){ if(ev.target.id==='t1R'){ S.bud=+ev.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-shop],[data-f],[data-add],[data-rm],[data-fav],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.shop){ if(S.open!==d.shop){ S.open=d.shop; S.tray={}; } }
 else if(d.f){ S.f[d.f]=S.f[d.f]?0:1; }
 else if(d.add!=null){ var it=shop(S.open).it[+d.add]; S.tray[it.k]=+d.add; }
 else if(d.rm){ delete S.tray[d.rm]; }
 else if(d.fav){ var i=S.fav.indexOf(d.fav); if(i>=0) S.fav.splice(i,1); else S.fav.push(d.fav); }
 else if(d.act==='clear'){ S.tray={}; }
 else if(d.act==='csv'){ PX.csv('tableforone-shortlist.csv',[[L('店名','Shop'),L('座位','Seating'),L('一人约','About for one'),L('起送','Minimum'),L('比两人分摊贵','Solo penalty')]].concat(S.fav.map(function(id){ var x=shop(id); return [tx(x.n),SEAT(x.seat),solo(x),x.min,penalty(x)+'%']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('筛选、餐盘和收藏回到示例。','Filters, tray and shortlist return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
