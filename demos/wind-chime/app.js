/* ChimeThanks — each week's thank-yous hang as tubes on a wind chime (up to 7). A thank-you to a person makes a
   long tube, a small good thing a medium one, thanking yourself a short one. "Let the wind in" swings the chime
   and plays a soft tone. Closing the week moves the tubes to the archive. Entries are stored as typed. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var KIND=[{n:LL('谢谢一个人','A person'),h:120,f:523},{n:LL('一件小事','A small thing'),h:90,f:659},{n:LL('谢谢自己','Myself'),h:64,f:784}],MAX=7;
function seed(){ return {wk:43,err:null,sway:0,
 cur:[{k:0,w:LL('楼下保安','The building guard'),f:LL('帮我收了快递','Took in my parcel')},{k:1,w:LL('早上的太阳','Morning sun'),f:LL('晒得被子很香','Made the quilt smell nice')}],
 arc:[{wk:42,n:5,top:LL('妈妈打来的电话','Mum\'s phone call')}]}; }
var st=PX.store('chimethanks',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function chime(sw){ var n=S.cur.length,h='<svg viewBox="0 0 340 220" class="wi-svg" role="img" aria-label="'+L('风铃上有 '+n+' 根管','The chime has '+n+(n===1?' tube':' tubes'))+'"><rect width="340" height="220" fill="#E3F0EE"/><line x1="170" y1="0" x2="170" y2="24" stroke="#0F2422" stroke-width="2"/><g class="'+(sw?'wi-sw':'')+'" style="transform-origin:170px 24px"><rect x="60" y="24" width="220" height="8" rx="4" fill="#0F2422"/>';
 for(var i=0;i<MAX;i++){ var x=78+i*31,t=S.cur[i]; if(t){ var k=KIND[t.k]; h+='<line x1="'+x+'" y1="32" x2="'+x+'" y2="46" stroke="#0F2422"/><rect x="'+(x-8)+'" y="46" width="16" height="'+k.h+'" rx="5" fill="'+['#0F766E','#14B8A6','#99F6E4'][t.k]+'" stroke="#0F2422" stroke-width="1.5"/>'; } else h+='<circle cx="'+x+'" cy="40" r="3" fill="#9FB8B4"/>'; }
 return h+'<line x1="170" y1="32" x2="170" y2="190" stroke="#0F2422" stroke-width="1.5"/><rect x="160" y="190" width="20" height="24" rx="4" fill="#F59E0B"/></g></svg>'; }
function tone(){ try{ var C=window.AudioContext||window.webkitAudioContext; if(!C) return; var c=new C(); S.cur.forEach(function(t,i){ var o=c.createOscillator(),g=c.createGain(); o.frequency.value=KIND[t.k].f*(1+i*0.03); g.gain.setValueAtTime(0.0001,c.currentTime+i*0.18); g.gain.exponentialRampToValueAtTime(0.08,c.currentTime+i*0.18+0.02); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+i*0.18+1.2); o.connect(g); g.connect(c.destination); o.start(c.currentTime+i*0.18); o.stop(c.currentTime+i*0.18+1.3); }); }catch(e){} }
function paint(){ var sw=S.sway; S.sway=0;
 $('#app').innerHTML=PX.ribbon(L('记录只保存在本机浏览器里','Entries stay in this browser only'))+'<div class="wi-wrap"><header class="wi-h"><h1>ChimeThanks</h1><p>'+L('每写一句感谢，风铃上就多挂一根管：谢谢一个人是长管，一件小事是中管，谢谢自己是短管，一周最多 7 根。放风进来，风铃会晃起来响一下。一周结束就收进档案，换新的一周。','Every thank-you hangs a tube on the chime: a person makes a long tube, a small good thing a medium one, thanking yourself a short one, up to 7 a week. Let the wind in and the chime swings and rings. Close the week to archive it and start fresh.')+'</p></header>'
 +'<div class="wi-kpi"><div><b>'+S.cur.length+' / '+MAX+'</b><span>'+L('本周风铃管','Tubes this week')+'</span></div><div><b>'+S.arc.length+'</b><span>'+L('已收起的周','Weeks archived')+'</span></div><div><b>'+L('第 '+S.wk+' 周','Week '+S.wk)+'</b><span>'+L('当前','Current')+'</span></div></div>'
 +'<div class="wi-main"><section class="wi-card">'+chime(sw)+'<div class="wi-row"><button class="wi-b o" data-act="wind"'+(S.cur.length?'':' disabled')+'>'+L('放风进来','Let the wind in')+'</button><button class="wi-b o" data-act="week">'+L('收起这周','Close this week')+'</button></div>'
 +'<h2>'+L('挂一根','Hang a tube')+'</h2><form id="cf" class="wi-form" novalidate><label>'+L('感谢谁 / 什么','Thank whom or what')+'<input id="c-w" maxlength="20"></label><label>'+L('为了什么','For what')+'<input id="c-f" maxlength="40"></label><label>'+L('管子','Tube')+'<select id="c-k">'+KIND.map(function(k,i){ return '<option value="'+i+'">'+T(k.n)+'</option>'; }).join('')+'</select></label><button class="wi-b">'+L('挂上去','Hang it')+'</button></form>'+(S.err?'<p class="wi-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="wi-card"><h2>'+L('本周的感谢','This week')+'</h2>'+(S.cur.length?'<ol class="wi-log">'+S.cur.map(function(x){ return '<li><b>'+esc(tx(x.w))+' · '+T(KIND[x.k].n)+'</b><span>'+esc(tx(x.f))+'</span></li>'; }).join('')+'</ol>':'<p class="wi-note">'+L('风铃还空着，写下第一句感谢吧。','The chime is bare — write the first thank-you.')+'</p>')
 +'<h2>'+L('档案','Archive')+'</h2>'+(S.arc.length?'<ol class="wi-log">'+S.arc.slice().reverse().map(function(x){ return '<li><b>'+L('第 '+x.wk+' 周 · '+x.n+' 根','Week '+x.wk+' · '+x.n+(x.n===1?' tube':' tubes'))+'</b><span>'+L('第一根：','First: ')+esc(tx(x.top))+'</span>'+(x.items?'<ul>'+x.items.map(function(t){ return '<li><b>'+esc(tx(t.w))+' · '+T(KIND[t.k].n)+'</b><span>'+esc(tx(t.f))+'</span></li>'; }).join('')+'</ul>':'')+'</li>'; }).join('')+'</ol>':'<p class="wi-note">'+L('还没有收起的周。','No weeks archived yet.')+'</p>')+'</section></div>'
 +'<div class="wi-foot"><button class="wi-b o" data-act="csv">'+L('导出本周 CSV','Export week CSV')+'</button><button class="wi-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='cf') return; e.preventDefault(); var w=$('#c-w').value.trim(),f=$('#c-f').value.trim(),k=+$('#c-k').value;
 if(!w) S.err=LL('写下感谢谁或什么','Write whom or what you thank');
 else if(!f) S.err=LL('再写一句为了什么','Add what it was for');
 else if(S.cur.length>=MAX) S.err=LL('这周挂满 7 根了，先收起这周','Seven tubes already; close this week first');
 else { S.cur.push({k:k,w:w,f:f}); S.err=null; tone(); }
 save(); S.sway=S.err?0:1; paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.act==='wind'){ S.sway=1; tone(); paint(); return; }
 if(d.act==='week'){ if(!S.cur.length){ S.err=LL('这周还没有感谢，写一句再收','No thank-yous this week yet'); save(); paint(); return; }
  PX.confirm(L('收起第 '+S.wk+' 周？','Close week '+S.wk+'?'),L('本周 '+S.cur.length+' 根管收进档案，第一根是“'+esc(tx(S.cur[0].w))+'”。','The '+S.cur.length+' tubes go to the archive; the first is "'+esc(tx(S.cur[0].w))+'".'),L('收起','Close'),function(){ S.arc.push({wk:S.wk,n:S.cur.length,top:S.cur[0].w,items:S.cur.slice()}); S.cur=[]; S.wk++; S.err=null; save(); paint(); }); return; }
 if(d.act==='csv'){ var rows=[[L('感谢谁','Whom'),L('为了什么','For what'),L('管子','Tube')]]; S.cur.forEach(function(x){ rows.push([tx(x.w),tx(x.f),T(KIND[x.k].n)]); }); PX.csv('chimethanks-week.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('风铃和档案回到示例。','The chime and archive return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
