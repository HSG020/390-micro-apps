/* RageBowl — bowl over what made you angry. Write each annoyance on a pin (up to 6), rate how angry you are,
   aim and throw. Pins hit by the ball fall; throw again for the rest. When the lane is clear, rate again and the
   frame goes on the score sheet with before/after anger. Fictional sample frames; for venting only. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var POS=[[150,60],[120,95],[180,95],[90,130],[150,130],[210,130]];
function seed(){ return {err:null,draft:null,aim:0,pw:70,pre:7,phase:'set',throws:0,
 pins:[{t:LL('地铁上有人外放','Someone blasting audio on the train'),up:true},{t:LL('需求又改了','The spec changed again'),up:true},{t:LL('外卖洒了','Takeaway spilled'),up:true}],
 fr:[{n:3,pre:8,post:4,th:2,top:LL('开会被抢功','Credit taken in a meeting')},{n:2,pre:6,post:3,th:1,top:LL('快递放错柜','Parcel in the wrong locker')}]}; }
var st=PX.store('ragebowl',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function up(){ return S.pins.filter(function(p){ return p.up; }); }
function lane(){ return '<svg viewBox="0 0 300 420" class="bq-svg" role="img" aria-label="'+L('球道，还剩 '+up().length+' 个瓶','Lane, '+up().length+' pins standing')+'"><rect x="40" y="0" width="220" height="420" fill="#E9C893"/><rect x="40" y="0" width="14" height="420" fill="#5E4B3C"/><rect x="246" y="0" width="14" height="420" fill="#5E4B3C"/>'+[0,1,2,3,4,5,6].map(function(i){ return '<path d="M'+(80+i*23)+' 300 l6 14 l-12 0 z" fill="#B07D48"/>'; }).join('')
 +S.pins.map(function(p,i){ var q=POS[i]; return '<g class="bq-pin'+(p.up?'':' down')+'" data-i="'+i+'" style="transform-origin:'+q[0]+'px '+(q[1]+18)+'px"><ellipse cx="'+q[0]+'" cy="'+(q[1]+20)+'" rx="12" ry="5" fill="rgba(0,0,0,.18)"/><path d="M'+(q[0]-7)+' '+(q[1]+18)+' q-6 -14 0 -22 q-3 -8 7 -14 q10 6 7 14 q6 8 0 22 z" fill="#fff" stroke="#9B2226" stroke-width="2"/><rect x="'+(q[0]-8)+'" y="'+(q[1]-6)+'" width="16" height="3" fill="#D62828"/></g>'; }).join('')
 +'<circle class="bq-ball" cx="'+(150+S.aim*8)+'" cy="380" r="18" fill="#3A0CA3"/><circle cx="'+(146+S.aim*8)+'" cy="374" r="3" fill="#120438" class="bq-hole"/></svg>'; }
function hit(x){ var w=10+S.pw/6; return S.pins.map(function(p,i){ return p.up&&Math.abs(POS[i][0]-x)<=w+(i<3?6:0); }); }
function paint(){ var dr=S.draft||{},u=up();
 $('#app').innerHTML=PX.ribbon(L('示例记录为虚构；仅供发泄，不提供心理诊断','Sample frames are fictional; for venting only, not psychological advice'))+'<div class="bq-wrap"><header class="bq-h"><h1>RageBowl</h1><p>'+L('把让你火大的事写在瓶上，打一局保龄球。全部打倒后再给怒气打个分，看看扔完球是不是好受了一点','Write what made you angry on the pins and bowl a frame. When they are all down, rate your anger again and see whether throwing helped')+'</p></header>'
 +'<div class="bq-main"><section class="bq-lane">'+lane()+'</section><div class="bq-side">'
 +(S.phase==='set'?'<section class="bq-card"><h2>'+L('摆瓶','Set the pins')+'</h2><form id="pf" class="bq-form" novalidate><label>'+L('什么事让你火大？','What made you angry?')+'<input id="p-t" maxlength="16" value="'+esc(dr.t||'')+'"></label><button class="bq-b o">'+L('写上一个瓶','Add a pin')+'</button></form>'+(S.pins.length?'<ul class="bq-tags">'+S.pins.map(function(p,i){ return '<li>'+esc(tx(p.t))+'<button data-rm="'+i+'" aria-label="'+L('拿掉','Remove')+'">×</button></li>'; }).join('')+'</ul>':'<p class="bq-empty">'+L('球道上还没有瓶，先写一件事。','No pins yet — write one thing down.')+'</p>')+'<label class="bq-rg">'+L('现在有多生气：','How angry now: ')+'<b>'+S.pre+'</b><input type="range" min="1" max="10" value="'+S.pre+'" data-r="pre" aria-label="'+L('怒气','Anger')+'"></label><button class="bq-b" data-act="start">'+L('开始这一局','Start the frame')+'</button>'+(S.err?'<p class="bq-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 :S.phase==='bowl'?'<section class="bq-card"><h2>'+L('第 '+(S.throws+1)+' 球 · 还剩 '+u.length+' 个','Throw '+(S.throws+1)+' · '+u.length+' left')+'</h2><label class="bq-rg">'+L('瞄准','Aim')+'<input type="range" min="-10" max="10" value="'+S.aim+'" data-r="aim" aria-label="'+L('瞄准','Aim')+'"></label><label class="bq-rg">'+L('力度','Power')+' <b>'+S.pw+'</b><input type="range" min="20" max="100" value="'+S.pw+'" data-r="pw" aria-label="'+L('力度','Power')+'"></label><button class="bq-b big" data-act="throw">'+L('扔出去！','Throw!')+'</button><ul class="bq-tags">'+S.pins.map(function(p){ return '<li class="'+(p.up?'':'gone')+'">'+esc(tx(p.t))+'</li>'; }).join('')+'</ul></section>'
 :'<section class="bq-card"><h2>'+L('全倒！用了 '+S.throws+' 球','All down in '+S.throws+(S.throws>1?' throws':' throw'))+'</h2><label class="bq-rg">'+L('现在还有多生气：','How angry now: ')+'<b>'+(dr.post||S.pre)+'</b><input type="range" min="1" max="10" value="'+(dr.post||S.pre)+'" data-r="post" aria-label="'+L('怒气','Anger')+'"></label><button class="bq-b" data-act="save">'+L('记到计分表','Add to the score sheet')+'</button></section>')
 +'<section class="bq-card"><h2>'+L('计分表','Score sheet')+'</h2>'+(S.fr.length?'<table class="bq-tb"><thead><tr><th>'+L('局','Frame')+'</th><th>'+L('最气的事','Worst thing')+'</th><th>'+L('球数','Throws')+'</th><th>'+L('怒气','Anger')+'</th></tr></thead><tbody>'+S.fr.map(function(f,i){ return '<tr><td>'+(S.fr.length-i)+'</td><td>'+esc(tx(f.top))+'</td><td>'+f.th+'</td><td><span class="bq-ang">'+f.pre+' → <b class="'+(f.post<f.pre?'dn':'')+'">'+f.post+'</b></span></td></tr>'; }).join('')+'</tbody></table>':'<p class="bq-empty">'+L('还没打完过一局。','No frames finished yet.')+'</p>')+'</section></div></div>'
 +'<div class="bq-foot"><button class="bq-b o" data-act="csv">'+L('导出计分表 CSV','Export score sheet CSV')+'</button><button class="bq-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='pf') return; e.preventDefault(); var t=$('#p-t').value.trim(); S.draft={t:t};
 if(t.length<2) S.err=LL('写两个字以上','Write at least two characters');
 else if(S.pins.length>=6) S.err=LL('最多摆 6 个瓶','Up to 6 pins');
 else if(S.pins.some(function(p){ return tx(p.t)===t; })) S.err=LL('这件已经在瓶上了','That one is already on a pin');
 else { S.pins.push({t:t,up:true}); S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('input',function(e){ var r=e.target.closest('[data-r]'); if(!r) return; var v=+r.value,k=r.dataset.r;
 if(k==='post'){ S.draft={post:v}; } else S[k]=v; var lb=r.parentNode.querySelector('b'); if(lb) lb.textContent=v;
 if(k==='aim'){ var bl=document.querySelector('.bq-ball'),hl=document.querySelector('.bq-hole'); if(bl) bl.setAttribute('cx',150+v*8); if(hl) hl.setAttribute('cx',146+v*8); } save(); });
var busy=false,throwVersion=0;
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-rm],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.rm!=null){ S.pins.splice(+d.rm,1); save(); paint(); return; }
 if(d.act==='start'){ if(!S.pins.length){ S.err=LL('先写至少一个瓶','Add at least one pin first'); paint(); return; } S.pins.forEach(function(p){ p.up=true; }); S.phase='bowl'; S.throws=0; S.err=null; save(); paint(); return; }
 if(d.act==='throw'){ if(busy) return; busy=true; var version=++throwVersion; var x=150+S.aim*8,h=hit(x),bl=document.querySelector('.bq-ball'),hl=document.querySelector('.bq-hole'),red=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(bl&&!red){ bl.style.transition='transform .7s cubic-bezier(.3,.1,.6,1)'; bl.style.transform='translateY(-330px)'; if(hl){ hl.style.transition=bl.style.transition; hl.style.transform=bl.style.transform; } }
  setTimeout(function(){ if(version!==throwVersion) return; h.forEach(function(v,i){ if(v){ var g=document.querySelector('.bq-pin[data-i="'+i+'"]'); if(g) g.classList.add('down'); } }); },red?0:600);
  setTimeout(function(){ if(version!==throwVersion) return; busy=false; h.forEach(function(v,i){ if(v) S.pins[i].up=false; }); S.throws++; if(!up().length){ S.phase='done'; S.draft={post:Math.max(1,S.pre-2)}; } else if(S.throws>=3&&!h.some(Boolean)){ PX.toast(L('偏了，调一下瞄准','Missed — adjust your aim')); } save(); paint(); },red?100:1100); return; }
 if(d.act==='save'){ var post=(S.draft&&S.draft.post)||S.pre; S.fr.unshift({n:S.pins.length,pre:S.pre,post:post,th:S.throws,top:S.pins[0].t}); S.pins=[]; S.phase='set'; S.draft=null; save(); paint(); PX.toast(post<S.pre?L('怒气降了 '+(S.pre-post)+' 分','Anger down by '+(S.pre-post)):L('还是很气的话，出去走走也行','Still angry? A walk might help too')); return; }
 if(d.act==='csv'){ var rows=[[L('局','Frame'),L('最气的事','Worst thing'),L('瓶数','Pins'),L('球数','Throws'),L('打之前','Before'),L('打之后','After')]]; S.fr.slice().reverse().forEach(function(f,i){ rows.push([i+1,tx(f.top),f.n,f.th,f.pre,f.post]); }); PX.csv('ragebowl-scores.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('瓶和计分表回到示例。','Pins and score sheet return to the sample.'),L('恢复','Restore'),function(){ throwVersion++; busy=false; S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
