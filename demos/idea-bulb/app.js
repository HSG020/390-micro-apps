/* BulbBox — a string of light bulbs for passing ideas. Each idea becomes a bulb; it dims one step for every day you
   don't look at it. Add a next step to recharge it, light it gold when you actually try it, or let it go. Dim bulbs
   are the ideas you are about to forget. Fictional sample ideas; no AI and nothing is uploaded. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,MAX=5;
var TAG={work:{n:LL('工作','Work'),c:'#4CC9F0'},life:{n:LL('生活','Life'),c:'#F72585'},make:{n:LL('想做的东西','Things to make'),c:'#FFD166'},learn:{n:LL('想学','To learn'),c:'#80ED99'}};
function seed(){ return {day:6,err:null,draft:null,sel:'b2',
 b:[{id:'b1',t:LL('周报做成一页图','Turn the weekly report into one chart'),g:'work',d0:0,seen:1,st:'on',nx:[]},{id:'b2',t:LL('阳台种一盆薄荷','Grow mint on the balcony'),g:'life',d0:2,seen:5,st:'on',nx:[LL('周六去花鸟市场','Go to the flower market on Saturday')]},{id:'b3',t:LL('给奶奶录一段做饭视频','Film Grandma cooking'),g:'make',d0:3,seen:3,st:'on',nx:[]},{id:'b4',t:LL('学会用胶片相机','Learn to use a film camera'),g:'learn',d0:1,seen:2,st:'gold',nx:[LL('借了同事的相机','Borrowed a colleague\'s camera')]}],
 gone:[{t:LL('开一家猫咖','Open a cat café'),d:4}]}; }
var st=PX.store('bulbbox',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function lit(x){ return x.st==='gold'?MAX:Math.max(0,MAX-(S.day-x.seen)); }
function B(id){ return S.b.filter(function(x){ return x.id===id; })[0]; }
function string(){ var n=S.b.length,W=Math.max(400,n*90+40),wire='M10 30 '; for(var i=0;i<n;i++){ wire+='Q'+(55+i*90)+' 70 '+(100+i*90)+' 30 '; }
 return '<svg viewBox="0 0 '+W+' 170" class="dg-svg" role="img" aria-label="'+L(n+' 个灵感灯泡',n+' idea bulbs')+'"><path d="'+wire+'" stroke="#2B2D42" stroke-width="3" fill="none"/>'+S.b.map(function(x,i){ var cx=55+i*90,lv=lit(x),c=x.st==='gold'?'#FFC300':TAG[x.g].c;
  return '<g class="dg-bulb'+(S.sel===x.id?' sel':'')+'" data-sel="'+x.id+'" role="button" tabindex="0" aria-label="'+esc(tx(x.t))+'">'+(lv>0?'<circle cx="'+cx+'" cy="110" r="'+(20+lv*6)+'" fill="'+c+'" opacity="'+(lv*.07)+'" class="dg-glow"/>':'')+'<rect x="'+(cx-9)+'" y="52" width="18" height="18" rx="3" fill="#6C757D"/><path d="M'+(cx-22)+' 98 a22 22 0 1 1 44 0 c0 14 -10 18 -12 30 l-20 0 c-2 -12 -12 -16 -12 -30z" fill="'+(lv?c:'#CED4DA')+'" fill-opacity="'+(.25+lv*.15)+'" stroke="#2B2D42" stroke-width="2.5"/></g>'; }).join('')+'</svg>'; }
function paint(){ var dr=S.draft||{},x=B(S.sel),dim=S.b.filter(function(y){ return y.st==='on'&&lit(y)<=1; }).length;
 $('#app').innerHTML=PX.ribbon(L('示例灵感为虚构；没有 AI，内容只存在本机','Sample ideas are fictional; no AI, and everything stays on this device'))+'<div class="dg-wrap"><header class="dg-h"><h1>BulbBox</h1><p>'+L('洗澡时、通勤路上冒出来的点子，第二天就忘了。每个点子是串灯上的一个灯泡，一天不看就暗一格；写下一步能把它重新点亮，真去做了就变成金色','Ideas that pop up in the shower or on the commute are gone by morning. Each idea is a bulb on a string that dims a step for every day you ignore it; write a next step to relight it, and it turns gold when you actually try it')+'</p></header>'
 +'<div class="dg-kpi"><div><b>'+S.b.filter(function(y){ return y.st==='on'; }).length+'</b><span>'+L('亮着的点子','Ideas on the string')+'</span></div><div class="'+(dim?'warn':'')+'"><b>'+dim+'</b><span>'+L('快要熄灭','About to go dark')+'</span></div><div><b>'+S.b.filter(function(y){ return y.st==='gold'; }).length+'</b><span>'+L('真的去做了','Actually tried')+'</span></div><div><b>'+L('第 '+S.day+' 天','Day '+S.day)+'</b><span><button class="dg-lk" data-act="day">'+L('过一天','Next day')+'</button></span></div></div>'
 +'<section class="dg-room">'+(S.b.length?'<div class="dg-scroll">'+string()+'</div>':'<p class="dg-empty">'+L('串灯上还没有灯泡，写下第一个点子。','No bulbs yet — write your first idea.')+'</p>')+'</section>'
 +'<div class="dg-main"><section class="dg-card"><h2>'+L('冒出一个点子','An idea just popped up')+'</h2><form id="nf" class="dg-form" novalidate><label>'+L('一句话记下来','One line is enough')+'<input id="n-t" maxlength="30" value="'+esc(dr.t||'')+'"></label><div class="dg-chips">'+Object.keys(TAG).map(function(k){ return '<label class="dg-chip" style="--c:'+TAG[k].c+'"><input type="radio" name="g" value="'+k+'"'+((dr.g||'life')===k?' checked':'')+'> '+T(TAG[k].n)+'</label>'; }).join('')+'</div><button class="dg-b">'+L('拧上一个灯泡','Screw in a bulb')+'</button></form>'+(S.err?'<p class="dg-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="dg-card">'+(x?'<h2>'+esc(tx(x.t))+'</h2><p class="dg-meta">'+T(TAG[x.g].n)+' · '+L('第 '+x.d0+' 天想到','Thought of on day '+x.d0)+' · '+(x.st==='gold'?L('已经去做了','Tried it'):L('亮度 '+lit(x)+'/'+MAX,'Brightness '+lit(x)+'/'+MAX))+'</p>'+(x.nx.length?'<ol class="dg-nx">'+x.nx.map(function(n){ return '<li>'+esc(tx(n))+'</li>'; }).join('')+'</ol>':'<p class="dg-empty">'+L('还没有下一步。','No next step yet.')+'</p>')
  +(x.st==='on'?'<form id="xf" class="dg-form dg-inl" novalidate><input id="x-n" maxlength="30" value="'+esc(dr.n||'')+'" placeholder="'+L('下一步做什么？','What is the next step?')+'" aria-label="'+L('下一步','Next step')+'"><button class="dg-b o">'+L('充电','Recharge')+'</button></form>'+(S.xerr?'<p class="dg-err" role="alert">'+T(S.xerr)+'</p>':'')+'<div class="dg-row"><button class="dg-b g" data-act="gold">'+L('我真去做了','I actually did it')+'</button><button class="dg-lk" data-act="gone">'+L('放手吧','Let it go')+'</button></div>':''):'<p class="dg-empty">'+L('点一个灯泡看看。','Tap a bulb to look at it.')+'</p>')+'</section></div>'
 +'<section class="dg-card"><h2>'+L('放下的点子','Ideas let go')+'</h2>'+(S.gone.length?'<ul class="dg-list">'+S.gone.map(function(g){ return '<li><span>'+esc(tx(g.t))+'</span><small>'+L('第 '+g.d+' 天放下','Let go on day '+g.d)+'</small></li>'; }).join('')+'</ul>':'<p class="dg-empty">'+L('还没有放下过。','Nothing let go yet.')+'</p>')+'</section>'
 +'<div class="dg-foot"><button class="dg-b o" data-act="csv">'+L('导出点子 CSV','Export ideas CSV')+'</button><button class="dg-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='nf'&&id!=='xf') return; e.preventDefault();
 if(id==='nf'){ var t=$('#n-t').value.trim(),g=(document.querySelector('input[name=g]:checked')||{}).value||'life'; S.draft={t:t,g:g};
  if(t.length<2) S.err=LL('至少写两个字','Write at least two characters');
  else if(S.b.some(function(y){ return tx(y.t)===t; })) S.err=LL('这个点子已经挂上了','That idea is already on the string');
  else if(S.b.filter(function(y){ return y.st==='on'; }).length>=7) S.err=LL('串灯上最多 7 个亮着的，先放下或做掉一个','Up to 7 lit bulbs — try one or let one go first');
  else { var nid=PX.uid('b'); S.b.push({id:nid,t:t,g:g,d0:S.day,seen:S.day,st:'on',nx:[]}); S.sel=nid; S.err=null; S.draft=null; } }
 else { var n=$('#x-n').value.trim(),x=B(S.sel); S.draft={n:n};
  if(n.length<2) S.xerr=LL('写一个具体的下一步','Write a concrete next step');
  else { x.nx.push(n); x.seen=S.day; S.xerr=null; S.draft=null; save(); paint(); var gl=document.querySelector('.dg-bulb.sel'); if(gl) gl.classList.add('flash'); return; } }
 save(); paint(); });
function pick(el){ S.sel=el.getAttribute('data-sel'); S.xerr=null; save(); paint(); }
document.addEventListener('keydown',function(e){ var g=e.target.closest&&e.target.closest('.dg-bulb'); if(g&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); pick(g); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var g=ev.target.closest('.dg-bulb'); if(g){ pick(g); return; } var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset,x=B(S.sel);
 if(d.act==='day'){ S.day++; save(); paint(); var dk=S.b.filter(function(y){ return y.st==='on'&&lit(y)===0; }).length; if(dk) PX.toast(L(dk+' 个灯泡熄灭了',dk+' bulb(s) went dark')); return; }
 if(d.act==='gold'){ x.st='gold'; save(); paint(); PX.toast(L('点亮成金色','Lit gold')); return; }
 if(d.act==='gone'){ PX.confirm(L('放下“'+esc(tx(x.t))+'”？','Let go of "'+esc(tx(x.t))+'"?'),L('它会移到放下的点子里。','It moves to ideas let go.'),L('放下','Let go'),function(){ S.gone.unshift({t:x.t,d:S.day,g:x.g,d0:x.d0,nx:x.nx.slice()}); S.b=S.b.filter(function(y){ return y!==x; }); S.sel=S.b[0]&&S.b[0].id; save(); paint(); }); return; }
 if(d.act==='csv'){ var rows=[[L('点子','Idea'),L('类别','Tag'),L('想到','Day'),L('状态','Status'),L('亮度','Brightness'),L('下一步','Next steps')]]; S.b.forEach(function(y){ rows.push([tx(y.t),T(TAG[y.g].n),y.d0,y.st==='gold'?L('做了','Tried'):lit(y)?L('亮着','Lit'):L('熄灭','Dark'),lit(y),y.nx.map(tx).join(' / ')]); }); S.gone.forEach(function(y){ rows.push([tx(y.t),y.g?T(TAG[y.g].n):'',y.d0==null?y.d:y.d0,L('放下','Let go'),'',(y.nx||[]).map(tx).join(' / ')]); }); PX.csv('bulbbox-ideas.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('灯泡回到示例。','Bulbs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.xerr=null; paint(); }); paint();
})();
