/* DartGoal — break a big goal into rings: the outer ring is the year, then the month, the week, and the bullseye is
   today's tiny step. Each time you do a step you throw a dart into that ring. Small steps score most, so the board
   rewards doing today's thing over admiring the year. Fictional sample goals; nothing is shared. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var RING=[{k:'d',n:LL('今天的一小步','Today\'s tiny step'),r:[0,40],s:50},{k:'w',n:LL('本周','This week'),r:[40,85],s:25},{k:'m',n:LL('本月','This month'),r:[85,130],s:10},{k:'y',n:LL('今年','This year'),r:[130,175],s:5}];
var COL=['#E63946','#2A9D8F','#F4A261','#8E7DBE','#457B9D'];
function seed(){ return {day:3,err:null,draft:null,sel:'g1',
 g:[{id:'g1',c:0,st:{y:LL('今年读完 24 本书','Read 24 books this year'),m:LL('这个月读 2 本','2 books this month'),w:LL('本周读完《活着》','Finish one novel this week'),d:LL('睡前读 10 页','10 pages before bed')}},{id:'g2',c:1,st:{y:LL('跑完一场半马','Run a half marathon'),m:LL('这个月跑 60 公里','Run 60 km this month'),w:LL('本周跑 3 次','Run 3 times this week'),d:LL('换上跑鞋出门','Put on running shoes and go out')}}],
 dt:[{g:'g1',k:'d',a:40,day:1},{g:'g1',k:'d',a:160,day:2},{g:'g2',k:'d',a:250,day:2},{g:'g2',k:'w',a:300,day:3},{g:'g1',k:'d',a:90,day:3}]}; }
var st=PX.store('dartgoal',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function G(id){ return S.g.filter(function(x){ return x.id===id; })[0]; }
function rg(k){ return RING.filter(function(r){ return r.k===k; })[0]; }
function pos(d,i){ var r=rg(d.k),rad=(r.r[0]+r.r[1])/2+((i*7)%11-5)*2,a=d.a*Math.PI/180; return [200+rad*Math.cos(a),200+rad*Math.sin(a)]; }
function board(){ var rings=RING.slice().reverse().map(function(r,i){ return '<circle cx="200" cy="200" r="'+r.r[1]+'" fill="'+(i%2?'#F1FAEE':'#1D3557')+'" stroke="#E9C46A" stroke-width="2"/>'; }).join('');
 var segs=''; for(var i=0;i<20;i++){ var a=i*18*Math.PI/180; segs+='<line x1="200" y1="200" x2="'+(200+175*Math.cos(a))+'" y2="'+(200+175*Math.sin(a))+'" stroke="#E9C46A" stroke-width="1" opacity=".5"/>'; }
 var darts=S.dt.map(function(d,i){ var p=pos(d,i),c=COL[G(d.g)?G(d.g).c%COL.length:0]; return '<g class="fb-dart'+(i===S.dt.length-1&&S.fresh?' new':'')+'"><line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+(p[0]+16)+'" y2="'+(p[1]-16)+'" stroke="#333" stroke-width="3"/><path d="M'+(p[0]+14)+' '+(p[1]-22)+' l10 0 l-4 4 l4 4 l-10 0 z" fill="'+c+'"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="'+c+'" stroke="#fff" stroke-width="1.5"/></g>'; }).join('');
 return '<svg viewBox="0 0 400 400" class="fb-svg" role="img" aria-label="'+L('飞镖盘上有 '+S.dt.length+' 支镖','The board has '+S.dt.length+' darts')+'"><circle cx="200" cy="200" r="195" fill="#264653"/>'+rings+segs+'<circle cx="200" cy="200" r="12" fill="#E63946"/>'+darts+'</svg>'; }
function score(){ return S.dt.reduce(function(a,d){ return a+rg(d.k).s; },0); }
function paint(){ var dr=S.draft||{},g=G(S.sel),today=S.dt.filter(function(d){ return d.day===S.day; }),small=S.dt.filter(function(d){ return d.k==='d'||d.k==='w'; }).length;
 $('#app').innerHTML=PX.ribbon(L('示例目标为虚构；记录只保存在本机，不会分享','Sample goals are fictional; records stay on this device and are never shared'))+'<div class="fb-wrap"><header class="fb-h"><h1>DartGoal</h1><p>'+L('年初立的大目标，常常停在“想”。把它拆成一圈圈：外圈是今年，往里是本月、本周，靶心是今天的一小步。做了哪一步就往哪圈扔一支镖，越小的一步分越高','Big goals often stay in your head. Break them into rings: the year outside, then the month and week, with today\'s tiny step as the bullseye. Throw a dart into the ring of whatever step you did; the smaller the step, the higher the score')+'</p></header>'
 +'<div class="fb-kpi"><div><b>'+score()+'</b><span>'+L('总分','Score')+'</span></div><div><b>'+today.length+'</b><span>'+L('今天投中','Darts today')+'</span></div><div><b>'+(S.dt.length?Math.round(small/S.dt.length*100):0)+'%</b><span>'+L('落在周和靶心','In week or bullseye')+'</span></div><div><b>'+L('第 '+S.day+' 天','Day '+S.day)+'</b><span><button class="fb-lk" data-act="day">'+L('到下一天','Next day')+'</button></span></div></div>'
 +'<div class="fb-main"><section class="fb-boardbox">'+board()+'<div class="fb-legend">'+RING.map(function(r){ return '<span>'+T(r.n)+' · '+r.s+L(' 分',' pts')+'</span>'; }).join('')+'</div></section>'
 +'<div class="fb-side"><section class="fb-card"><h2>'+L('你的目标','Your goals')+'</h2><div class="fb-tabs">'+S.g.map(function(x){ return '<button class="fb-tab'+(x.id===S.sel?' on':'')+'" style="--c:'+COL[x.c%COL.length]+'" data-sel="'+x.id+'">'+esc(tx(x.st.y))+'</button>'; }).join('')+'</div>'
 +(g?'<ul class="fb-steps">'+RING.slice().reverse().map(function(r){ var n=S.dt.filter(function(d){ return d.g===g.id&&d.k===r.k; }).length; return '<li class="r'+r.k+'"><small>'+T(r.n)+'</small><span>'+esc(tx(g.st[r.k]))+'</span><button class="fb-b'+(r.k==='d'?'':' o')+'" data-throw="'+r.k+'">'+L('做到了，扔一镖','Done — throw')+'</button><em>'+(n?'× '+n:'')+'</em></li>'; }).join('')+'</ul>':'<p class="fb-empty">'+L('还没有目标，先拆一个。','No goals yet — break one down.')+'</p>')+'</section>'
 +'<section class="fb-card"><h2>'+L('拆一个新目标','Break down a new goal')+'</h2><form id="nf" class="fb-form" novalidate>'+RING.slice().reverse().map(function(r){ return '<label>'+T(r.n)+'<input id="n-'+r.k+'" maxlength="24" value="'+esc(dr[r.k]||'')+'"></label>'; }).join('')+'<button class="fb-b o">'+L('挂上靶子','Put it on the board')+'</button></form>'+(S.err?'<p class="fb-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div></div>'
 +'<div class="fb-foot"><button class="fb-b o" data-act="csv">'+L('导出投镖记录 CSV','Export darts CSV')+'</button><button class="fb-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; S.fresh=false; }
document.addEventListener('submit',function(e){ if(e.target.id!=='nf') return; e.preventDefault(); var v={}; RING.forEach(function(r){ v[r.k]=$('#n-'+r.k).value.trim(); }); S.draft=v;
 if(v.y.length<2) S.err=LL('先写今年想做成什么','Start with what you want this year');
 else if(v.d.length<2) S.err=LL('靶心最重要：今天能做的一小步是什么？','The bullseye matters most: what tiny step can you do today?');
 else if(v.d.length>16) S.err=LL('今天这一步写短一点，越小越好开始','Keep today\'s step short — smaller is easier to start');
 else if(S.g.length>=5) S.err=LL('最多同时挂 5 个目标','Up to 5 goals at a time');
 else { RING.forEach(function(r){ if(!v[r.k]) v[r.k]=v.y; }); var id=PX.uid('g'); S.g.push({id:id,c:S.g.length,st:v}); S.sel=id; S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-sel],[data-throw],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.sel){ S.sel=d.sel; save(); paint(); return; }
 if(d.throw){ if(S.dt.some(function(x){ return x.g===S.sel&&x.k===d.throw&&x.day===S.day; })&&d.throw!=='d'){ PX.toast(L('这一圈今天已经投过了','You already hit this ring today')); return; } if(S.dt.filter(function(x){ return x.g===S.sel&&x.k==='d'&&x.day===S.day; }).length>=3&&d.throw==='d'){ PX.toast(L('靶心今天投 3 次够了，明天继续','Three bullseyes today is plenty — more tomorrow')); return; }
  S.dt.push({g:S.sel,k:d.throw,a:Math.floor(Math.random()*360),day:S.day}); S.fresh=true; save(); paint(); PX.toast(L('+'+rg(d.throw).s+' 分','+'+rg(d.throw).s+' pts')); return; }
 if(d.act==='day'){ S.day++; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('第几天','Day'),L('目标','Goal'),L('圈','Ring'),L('这一步','Step'),L('分','Points')]]; S.dt.forEach(function(x){ var g=G(x.g); if(!g) return; rows.push([x.day,tx(g.st.y),T(rg(x.k).n),tx(g.st[x.k]),rg(x.k).s]); }); PX.csv('dartgoal-darts.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('目标和飞镖回到示例。','Goals and darts return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
