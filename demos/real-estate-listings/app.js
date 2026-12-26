/* CommuteDial — flat hunting by commute. A radar-style dial: the office sits in the centre, each flat is a dot placed by compass direction and door-to-desk minutes for the chosen mode. Set office, mode, max minutes, budget and rooms; shortlist up to 3 and compare; when nothing matches it says how far to relax. Fictional listings. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var OFF=[[50,50],[30,62],[72,38]];
function ON(i){ return [L('科技园','Tech Park'),L('老城中心','Old Town'),L('东站商务区','East Station')][i]; }
function MN(m){ return {metro:L('地铁','Metro'),bike:L('骑行','Bike'),bus:L('公交','Bus')}[m]; }
var AREAS=[['柳岸','Willowbank'],['南湖','South Lake'],['青石巷','Bluestone Lane'],['北仓','North Depot'],['桂园','Osmanthus Garden'],['滨江','Riverside'],['西门','West Gate'],['梧桐里','Plane Tree Row']];
function flats(){ var r=[],seed=7; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
 for(var i=0;i<26;i++){ var a=AREAS[i%8],x=8+rnd()*84,y=8+rnd()*84,rooms=1+Math.floor(rnd()*3),size=Math.round(28+rooms*22+rnd()*18),rent=Math.round((1800+rooms*1500+rnd()*1800)/50)*50,metro=rnd()>.3;
  r.push({id:'f'+(i+1),x:x,y:y,rooms:rooms,size:size,rent:rent,metroNear:metro,name:L(a[0]+(i>7?(i>15?'三期':'二期'):'')+' '+(i+1)+' 号',a[1]+(i>7?(i>15?' III':' II'):'')+' No.'+(i+1)),floor:1+Math.floor(rnd()*18)}); } return r; }
function mins(f,o,m){ var c=OFF[o],d=Math.hypot(f.x-c[0],f.y-c[1]); if(m==='bike') return Math.round(4+d*0.9); if(m==='bus') return Math.round(10+d*1.15); return Math.round((f.metroNear?6:16)+d*0.55); }
var st=PX.store('commutedial',function(){return {o:0,m:'metro',max:35,bud:6000,rooms:0,sel:'f3',short:['f3','f11']};},1),S=st.s; function save(){ st.save(); }
function money(v){ return '¥'+v.toLocaleString('en-US'); }
function match(f){ return mins(f,S.o,S.m)<=S.max&&f.rent<=S.bud&&(!S.rooms||f.rooms===S.rooms); }
function dial(F){ var c=OFF[S.o],R=150,sc=R/70,parts='';
 [15,30,45,60].forEach(function(m){ parts+='<circle cx="170" cy="170" r="'+(m*sc)+'" fill="none" stroke="#C9D3D0" stroke-dasharray="3 5"/><text x="'+(172+m*sc*0.707)+'" y="'+(168-m*sc*0.707)+'" font-size="14" fill="#6C7A76">'+m+'′</text>'; });
 parts='<circle cx="170" cy="170" r="'+Math.min(R,S.max*sc)+'" fill="#1F6F5C18" stroke="#1F6F5C" stroke-width="2"/>'+parts;
 ['N','E','S','W'].forEach(function(k,i){ parts+='<text x="'+(170+[0,162,0,-162][i])+'" y="'+(176+[-160,0,160,0][i])+'" text-anchor="middle" font-size="14" fill="#6C7A76">'+L('北东南西'[i],k)+'</text>'; });
 F.forEach(function(f){ var mm=Math.min(70,mins(f,S.o,S.m)),ang=Math.atan2(f.y-c[1],f.x-c[0]),x=170+Math.cos(ang)*mm*sc,y=170+Math.sin(ang)*mm*sc,ok=match(f),sel=f.id===S.sel,sh=S.short.indexOf(f.id)>=0;
  parts+='<g class="cd-dot'+(ok?' ok':'')+(sel?' sel':'')+'" data-f="'+f.id+'" tabindex="0" role="button" aria-label="'+HD.esc(f.name)+' '+mins(f,S.o,S.m)+L(' 分钟',' min')+'"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(sel?11:8)+'"/>'+(sh?'<text x="'+x.toFixed(1)+'" y="'+(y+5).toFixed(1)+'" text-anchor="middle" font-size="14" fill="#fff">★</text>':'')+'</g>'; });
 parts+='<rect x="158" y="158" width="24" height="24" rx="4" fill="#1D2B28"/><text x="170" y="176" text-anchor="middle" font-size="14" fill="#fff">⌂</text>';
 return '<svg viewBox="0 0 340 340" class="cd-dial" role="group" aria-label="'+L('通勤表盘','Commute dial')+'">'+parts+'</svg>'; }
function paint(){ var F=flats(),M=F.filter(match).sort(function(a,b){return mins(a,S.o,S.m)-mins(b,S.o,S.m);}),sel=F.filter(function(f){return f.id===S.sel;})[0],SH=F.filter(function(f){return S.short.indexOf(f.id)>=0;});
 var hint=''; if(!M.length){ var need=F.filter(function(f){return f.rent<=S.bud&&(!S.rooms||f.rooms===S.rooms);}).map(function(f){return mins(f,S.o,S.m);}).sort(function(a,b){return a-b;})[0]; hint=need?L('放宽到 '+need+' 分钟就能看到第一套。','Relax to '+need+' min to see the first one.'):L('预算或户型太紧了，试试提高预算或选「不限」户型。','Budget or rooms are too tight—raise the budget or choose any rooms.'); }
 $('#app').innerHTML=PX.ribbon(L('演示：房源与通勤时间均为虚构估算','Demo: listings and commute times are fictional estimates'))
 +'<div class="cd-w"><header><h1>CommuteDial</h1><span>'+L('按通勤找房：离公司多少分钟，一眼看清','Find a flat by commute: minutes to your desk, at a glance')+'</span></header><div class="cd-g">'
 +'<section class="cd-ctl"><label>'+L('公司在','Office')+'<select id="cdO">'+[0,1,2].map(function(i){return '<option value="'+i+'"'+(S.o===i?' selected':'')+'>'+ON(i)+'</option>';}).join('')+'</select></label>'
 +'<div class="cd-seg" role="radiogroup" aria-label="'+L('通勤方式','Mode')+'">'+['metro','bike','bus'].map(function(m){return '<button role="radio" aria-checked="'+(S.m===m)+'" data-m="'+m+'">'+MN(m)+'</button>';}).join('')+'</div>'
 +'<label>'+L('最多通勤 ','Max commute ')+'<b>'+S.max+L(' 分钟',' min')+'</b><input type="range" id="cdMax" min="10" max="70" step="5" value="'+S.max+'"></label>'
 +'<label>'+L('月租上限 ','Rent cap ')+'<b>'+money(S.bud)+'</b><input type="range" id="cdBud" min="2500" max="9000" step="250" value="'+S.bud+'"></label>'
 +'<div class="cd-seg" role="radiogroup" aria-label="'+L('户型','Rooms')+'">'+[0,1,2,3].map(function(r){return '<button role="radio" aria-checked="'+(S.rooms===r)+'" data-r="'+r+'">'+(r?L(r+' 室',r+' bed'):L('不限','Any'))+'</button>';}).join('')+'</div>'
 +'<div class="cd-btns"><button class="cd-b o" data-act="csv"'+(SH.length?'':' disabled')+'>'+L('导出收藏 CSV','Export shortlist CSV')+'</button><button class="cd-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section>'
 +'<section class="cd-mid">'+dial(F)+'<p class="cd-cap">'+L('圆心是 ','Centre: ')+ON(S.o)+' · '+MN(S.m)+' · '+L('绿圈内 = 符合条件','inside the green ring = within your limit')+'</p></section>'
 +'<section class="cd-side">'+(sel?'<div class="cd-card"><h2>'+HD.esc(sel.name)+'</h2><p class="cd-big">'+mins(sel,S.o,S.m)+'<small>'+L(' 分钟 · ',' min · ')+MN(S.m)+'</small></p><dl><dt>'+L('月租','Rent')+'</dt><dd>'+money(sel.rent)+'</dd><dt>'+L('户型','Rooms')+'</dt><dd>'+L(sel.rooms+' 室',sel.rooms+' bed')+' · '+sel.size+' m²</dd><dt>'+L('楼层','Floor')+'</dt><dd>'+sel.floor+'</dd><dt>'+L('三种方式','All modes')+'</dt><dd>'+['metro','bike','bus'].map(function(m){return MN(m)+' '+mins(sel,S.o,m)+'′';}).join(' · ')+'</dd></dl>'
  +(match(sel)?'':'<p class="cd-warn">'+(sel.rent>S.bud?L('超出预算 ','Over budget by ')+money(sel.rent-S.bud):mins(sel,S.o,S.m)>S.max?L('比上限多 ','Over your limit by ')+(mins(sel,S.o,S.m)-S.max)+L(' 分钟',' min'):L('户型不符','Rooms don’t match'))+'</p>')
  +'<button class="cd-b" data-act="star">'+(S.short.indexOf(sel.id)>=0?L('取消收藏','Remove from shortlist'):L('★ 收藏对比','★ Shortlist'))+'</button></div>':'')
 +'<div class="cd-list"><h3>'+L('符合条件 ','Matches ')+M.length+'</h3>'+(M.length?'<ol>'+M.slice(0,8).map(function(f){return '<li><button data-f="'+f.id+'" class="'+(f.id===S.sel?'on':'')+'"><span>'+HD.esc(f.name)+'</span><b>'+mins(f,S.o,S.m)+'′</b><small>'+money(f.rent)+'</small></button></li>';}).join('')+'</ol>'+(M.length>8?'<p class="cd-mute">'+L('还有 '+(M.length-8)+' 套在表盘上','+'+(M.length-8)+' more on the dial')+'</p>':''):'<p class="cd-empty">'+L('没有符合条件的房子。','Nothing matches.')+' '+hint+'</p>')+'</div></section></div>'
 +'<section class="cd-cmp"><h3>'+L('收藏对比','Shortlist')+' <small>'+SH.length+' / 3</small></h3>'+(SH.length?'<div class="cd-tbl"><table><thead><tr><th></th>'+SH.map(function(f){return '<th>'+HD.esc(f.name)+'</th>';}).join('')+'</tr></thead><tbody>'
  +[[L('通勤','Commute'),function(f){return mins(f,S.o,S.m)+L(' 分钟',' min');}],[L('月租','Rent'),function(f){return money(f.rent);}],[L('面积','Size'),function(f){return f.size+' m²';}],[L('每平米租金','Rent / m²'),function(f){return '¥'+Math.round(f.rent/f.size);}],[L('一年通勤','Commute / year'),function(f){return Math.round(mins(f,S.o,S.m)*2*250/60)+L(' 小时',' h');}]].map(function(r){return '<tr><th>'+r[0]+'</th>'+SH.map(function(f){return '<td>'+r[1](f)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>':'<p class="cd-mute">'+L('点表盘上的点，再点「收藏对比」，最多 3 套。','Tap a dot, then “Shortlist”—up to 3 flats.')+'</p>')+'</section></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='cdMax'){ S.max=+e.target.value; } else if(e.target.id==='cdBud'){ S.bud=+e.target.value; } else return; save(); var id=e.target.id; paint(); var n=$('#'+id); n&&n.focus(); });
document.addEventListener('change',function(e){ if(e.target.id==='cdO'){ S.o=+e.target.value; save(); paint(); } });
document.addEventListener('keydown',function(e){ if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('g[data-f]')){ e.preventDefault(); S.sel=e.target.closest('g[data-f]').dataset.f; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-f],[data-m],[data-r],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.f) S.sel=d.f; else if(d.m) S.m=d.m; else if(d.r!=null) S.rooms=+d.r;
 else if(d.act==='star'){ var i=S.short.indexOf(S.sel); if(i>=0) S.short.splice(i,1); else { if(S.short.length>=3){ PX.toast(L('最多收藏 3 套，先取消一套','Shortlist holds 3—remove one first')); return; } S.short.push(S.sel); } }
 else if(d.act==='csv'){ var F=flats(),rows=[[L('房源','Flat'),L('通勤分钟','Commute min'),L('方式','Mode'),L('公司','Office'),L('月租','Rent'),L('户型','Rooms'),L('面积','m²')]]; F.filter(function(f){return S.short.indexOf(f.id)>=0;}).forEach(function(f){ rows.push([f.name,mins(f,S.o,S.m),MN(S.m),ON(S.o),f.rent,f.rooms,f.size]); }); PX.csv('commutedial-shortlist.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('条件和收藏回到示例。','Filters and shortlist return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
