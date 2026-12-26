/* BoxQuote — an organiser's on-site quote, drawn as a shelf filling with storage boxes. Add areas (wardrobe by
   metre, kitchen, kids' room, bookshelf by metre); each area adds estimated hours and boxes, so the shelf and the
   quote grow together. Choose crew size and rate, and the sheet shows hours on site, labour, boxes and a 30% deposit.
   Fictional client and prices; no payment is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,BOX=19,DEP=.3;
var AR={wd:{n:LL('衣柜','Wardrobe'),u:LL('延米','m'),h:1.5,b:4,c:'#E9C46A'},kt:{n:LL('厨房','Kitchen'),u:LL('间','room'),h:3,b:6,c:'#2A9D8F'},kd:{n:LL('儿童房','Kids\' room'),u:LL('间','room'),h:2.5,b:8,c:'#F4A261'},bk:{n:LL('书柜','Bookshelf'),u:LL('延米','m'),h:.8,b:2,c:'#8AB17D'},en:{n:LL('玄关','Entryway'),u:LL('处','spot'),h:1,b:3,c:'#A8DADC'}};
function seed(){ return {err:null,draft:null,crew:2,rate:80,cli:LL('林女士 · 两室一厅','Ms Lin · 2-bed flat'),
 it:[{id:'a1',k:'wd',q:3},{id:'a2',k:'kt',q:1}],
 qs:[{cli:LL('周先生 · 一居室','Mr Zhou · studio'),hrs:4,tot:828,st:'ok'},{cli:LL('何女士 · 三居室','Ms He · 3-bed'),hrs:9.5,tot:2034,st:'sent'}]}; }
var st=PX.store('boxquote',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function calc(){ var h=0,b=0; S.it.forEach(function(x){ h+=AR[x.k].h*x.q; b+=Math.ceil(AR[x.k].b*x.q); }); var site=Math.ceil(h/S.crew*2)/2,lab=h*S.rate,box=b*BOX,tot=Math.round(lab+box); return {h:h,site:site,b:b,lab:Math.round(lab),box:box,tot:tot,dep:Math.round(tot*DEP)}; }
function shelf(){ var c=calc(),boxes=[]; S.it.forEach(function(x){ var n=Math.ceil(AR[x.k].b*x.q); for(var i=0;i<n;i++) boxes.push(AR[x.k].c); }); var shown=boxes.slice(0,40);
 var g=shown.map(function(col,i){ var row=Math.floor(i/10),cx=20+(i%10)*56,y=196-row*48; return '<g class="sn-bx" style="animation-delay:'+(i*25)+'ms"><rect x="'+cx+'" y="'+y+'" width="50" height="40" rx="4" fill="'+col+'" stroke="#264653" stroke-width="2"/><rect x="'+(cx+16)+'" y="'+(y+8)+'" width="18" height="6" rx="3" fill="#264653" opacity=".5"/></g>'; }).join('');
 return '<svg viewBox="0 0 600 250" class="sn-svg" role="img" aria-label="'+L('需要 '+c.b+' 个收纳盒','Needs '+c.b+' storage boxes')+'">'+[0,1,2,3].map(function(r){ return '<rect x="10" y="'+(238-r*48)+'" width="580" height="6" fill="#6D4C41"/>'; }).join('')+g+(boxes.length>40?'<text x="590" y="30" text-anchor="end" class="sn-more">+'+(boxes.length-40)+'</text>':'')+'</svg>'; }
function paint(){ var dr=S.draft||{},c=calc();
 $('#app').innerHTML=PX.ribbon(L('客户与价格为虚构示例；没有连接支付','Clients and prices are fictional; no payment is connected'))+'<div class="sn-wrap"><header class="sn-h"><h1>BoxQuote</h1><p>'+L('上门看完房子，报价全凭感觉：说少了白干，说多了客户嫌贵。按区域一项项加，工时和收纳盒跟着长，书架上的盒子就是这单的工作量','After a home visit, quotes are gut feel: too low and you work for free, too high and the client balks. Add areas one by one and the hours and boxes grow with them — the boxes on the shelf are the job')+'</p></header>'
 +'<div class="sn-main"><section class="sn-card sn-shelf"><div class="sn-cli"><b>'+esc(tx(S.cli))+'</b></div>'+(S.it.length?shelf():'<p class="sn-empty">'+L('还没有加区域，书架是空的。','No areas yet — the shelf is empty.')+'</p>')
 +'<ul class="sn-items">'+S.it.map(function(x){ return '<li style="--c:'+AR[x.k].c+'"><i></i><b>'+T(AR[x.k].n)+'</b><span>'+x.q+' '+T(AR[x.k].u)+' · '+L(AR[x.k].h*x.q+' 工时',AR[x.k].h*x.q+' h')+' · '+L(Math.ceil(AR[x.k].b*x.q)+' 盒',Math.ceil(AR[x.k].b*x.q)+' boxes')+'</span><button class="sn-x" data-rm="'+x.id+'" aria-label="'+L('删除','Remove')+'">×</button></li>'; }).join('')+'</ul>'
 +'<form id="af" class="sn-form sn-inl" novalidate><select id="a-k" aria-label="'+L('区域','Area')+'">'+Object.keys(AR).map(function(k){ return '<option value="'+k+'"'+((dr.k||'wd')===k?' selected':'')+'>'+T(AR[k].n)+' ('+T(AR[k].u)+')</option>'; }).join('')+'</select><input id="a-q" inputmode="decimal" maxlength="4" value="'+esc(dr.q||'')+'" placeholder="'+L('数量','Qty')+'" aria-label="'+L('数量','Qty')+'"><button class="sn-b o">'+L('加区域','Add area')+'</button></form>'+(S.err?'<p class="sn-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="sn-card sn-sheet"><h2>'+L('报价单','Quote')+'</h2><div class="sn-2"><label>'+L('上门人数','Crew')+'<select id="q-c" data-k="crew">'+[1,2,3,4].map(function(n){ return '<option'+(S.crew===n?' selected':'')+'>'+n+'</option>'; }).join('')+'</select></label><label>'+L('每人每小时 ¥','Rate ¥/person-hour')+'<input id="q-r" data-k="rate" inputmode="numeric" maxlength="3" value="'+S.rate+'"></label></div>'
 +'<table class="sn-tb"><tr><td>'+L('总工时','Total hours')+'</td><td>'+c.h+'</td></tr><tr><td>'+L('现场约','On site about')+'</td><td>'+L(c.site+' 小时',c.site+' h')+'</td></tr><tr><td>'+L('人工','Labour')+'</td><td>¥'+c.lab+'</td></tr><tr><td>'+L('收纳盒 '+c.b+' × ¥'+BOX,'Boxes '+c.b+' × ¥'+BOX)+'</td><td>¥'+c.box+'</td></tr><tr class="tot"><td>'+L('合计','Total')+'</td><td>¥'+c.tot+'</td></tr><tr><td>'+L('定金 30%','Deposit 30%')+'</td><td>¥'+c.dep+'</td></tr></table>'+(c.site>8?'<p class="sn-warn">'+L('现场超过 8 小时，建议加人或分两天。','Over 8 hours on site — add crew or split into two days.')+'</p>':'')+'<button class="sn-b" data-act="send"'+(S.it.length?'':' disabled')+'>'+L('发给客户（模拟）','Send to client (simulated)')+'</button></section></div>'
 +'<section class="sn-card"><h2>'+L('报过的单','Past quotes')+'</h2>'+(S.qs.length?'<ul class="sn-list">'+S.qs.map(function(q,i){ return '<li><b>'+esc(tx(q.cli))+'</b><span>'+L(q.hrs+' 工时',q.hrs+' h')+' · ¥'+q.tot+'</span><em class="'+q.st+'">'+(q.st==='ok'?L('已确认','Accepted'):q.st==='no'?L('没成','Declined'):L('等回复','Awaiting reply'))+'</em>'+(q.st==='sent'?'<button class="sn-lk" data-ok="'+i+'">'+L('客户确认','Accepted')+'</button><button class="sn-lk" data-no="'+i+'">'+L('没成','Declined')+'</button>':'')+'</li>'; }).join('')+'</ul>':'<p class="sn-empty">'+L('还没有报过单。','No quotes yet.')+'</p>')+'</section>'
 +'<div class="sn-foot"><button class="sn-b o" data-act="csv">'+L('导出报价 CSV','Export quotes CSV')+'</button><button class="sn-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='af') return; e.preventDefault(); var k=$('#a-k').value,q=$('#a-q').value.trim(); S.draft={k:k,q:q};
 if(!/^\d+(\.\d)?$/.test(q)||+q<=0||+q>20) S.err=LL('数量填 0.1 到 20','Quantity must be 0.1 to 20');
 else if(S.it.some(function(x){ return x.k===k && x.q+ +q>20; })) S.err=LL('同一区域累计数量不能超过 20','Total quantity for an area must not exceed 20');
 else if(S.it.length>=8) S.err=LL('一单最多 8 个区域','Up to 8 areas per quote');
 else { var ex=S.it.filter(function(x){ return x.k===k; })[0]; if(ex) ex.q=+(ex.q+ +q).toFixed(1); else S.it.push({id:PX.uid('a'),k:k,q:+q}); S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('change',function(e){ var i=e.target.closest('[data-k]'); if(!i) return; var v=+i.value; if(i.dataset.k==='rate'){ if(!(v>=30&&v<=500)){ S.err=LL('单价填 30 到 500','Rate must be 30 to 500'); paint(); return; } S.rate=v; } else S.crew=v; S.err=null; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-rm],[data-ok],[data-no],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.rm){ S.it=S.it.filter(function(x){ return x.id!==d.rm; }); save(); paint(); return; }
 if(d.ok!=null){ S.qs[+d.ok].st='ok'; save(); paint(); return; }
 if(d.no!=null){ S.qs[+d.no].st='no'; save(); paint(); return; }
 if(d.act==='send'){ var c=calc(); S.qs.unshift({cli:S.cli,hrs:c.h,tot:c.tot,st:'sent'}); S.it=[]; S.cli=LL('新客户','New client'); save(); paint(); PX.toast(L('报价已记下（未真实发送）','Quote recorded (nothing actually sent)')); return; }
 if(d.act==='csv'){ var rows=[[L('客户','Client'),L('工时','Hours'),L('金额','Total ¥'),L('状态','Status')]]; S.qs.forEach(function(q){ rows.push([tx(q.cli),q.hrs,q.tot,q.st==='ok'?L('已确认','Accepted'):q.st==='no'?L('没成','Declined'):L('等回复','Awaiting reply')]); }); PX.csv('boxquote-quotes.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('报价和区域回到示例。','Quotes and areas return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
