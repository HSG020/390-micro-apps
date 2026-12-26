/* TrueNorth — a compass for "what do I actually care about". Rank values by pairwise "which matters more" duels;
   the top values become compass points, and each life option you are weighing is scored on them so the needle
   swings toward the option that fits. Fictional sample; no AI, no career advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var V={grow:LL('成长','Growth'),money:LL('收入','Income'),free:LL('自由','Freedom'),fam:LL('家人','Family'),mean:LL('意义感','Meaning'),safe:LL('稳定','Stability'),health:LL('健康','Health'),fun:LL('好玩','Fun')};
var KEYS=Object.keys(V);
function pairs(){ var p=[]; for(var i=0;i<KEYS.length;i++) for(var j=i+1;j<KEYS.length;j++) p.push([KEYS[i],KEYS[j]]); return p; }
function seed(){ var w={}; KEYS.forEach(function(k){ w[k]=0; }); w.grow=1;w.free=1;w.health=1;
 return {w:w,done:3,err:null,draft:null,sel:0,
 op:[{id:'o1',n:LL('留在现在的公司升主管','Stay and become a team lead'),s:{grow:3,free:2,health:2,mean:3}},{id:'o2',n:LL('去小城做自由职业','Freelance from a small city'),s:{grow:3,free:5,health:4,mean:3}},{id:'o3',n:LL('读研','Go to grad school'),s:{grow:5,free:2,health:3,mean:4}}],
 log:[{a:'grow',b:'safe',w:'grow'},{a:'free',b:'money',w:'free'},{a:'health',b:'fun',w:'health'}]}; }
var st=PX.store('truenorth',seed,1),S=st.s; function save(){ st.save(); }
// Derive scores from the audit trail, including older demo saves.
KEYS.forEach(function(k){ S.w[k]=0; });
S.log.forEach(function(l){ if(KEYS.indexOf(l.w)>=0) S.w[l.w]++; }); S.done=S.log.length; save();
function tx(v){ return typeof v==='string'?v:T(v); }
function top(){ return KEYS.slice().sort(function(a,b){ return S.w[b]-S.w[a]||KEYS.indexOf(a)-KEYS.indexOf(b); }).slice(0,4); }
function score(o){ var tp=top(),tw=0,s=0; tp.forEach(function(k){ var w=S.w[k]+1; tw+=w*5; s+=w*(o.s[k]||0); }); return tw?Math.round(s/tw*100):0; }
function next(){ var P=pairs(),seen={}; S.log.forEach(function(l){ seen[[l.a,l.b].sort().join('|')]=1; }); for(var i=0;i<P.length;i++) if(!seen[P[i].slice().sort().join('|')]) return P[i]; return null; }
function compass(){ var tp=top(),best=S.op.slice().sort(function(a,b){ return score(b)-score(a); })[0],ang=S.op.length?(S.op.indexOf(best)-(S.op.length-1)/2)*50:0,pt=[[200,62,'middle'],[352,212,'end'],[200,366,'middle'],[48,212,'start']];
 return '<svg viewBox="0 0 400 400" class="zn-svg" role="img" aria-label="'+L('指南针，指向 ','Compass pointing to ')+(best?esc(tx(best.n)):'—')+'"><circle cx="200" cy="200" r="190" fill="#F5E6C8" stroke="#7F5539" stroke-width="10"/><circle cx="200" cy="200" r="150" fill="none" stroke="#B08968" stroke-width="2" stroke-dasharray="4 8"/>'+tp.map(function(k,i){ return '<text x="'+pt[i][0]+'" y="'+pt[i][1]+'" text-anchor="'+pt[i][2]+'" class="zn-pt">'+T(V[k])+'</text>'; }).join('')+'<g class="zn-needle" style="transform:rotate('+ang+'deg)"><path d="M200 70 L214 200 L200 214 L186 200 Z" fill="#C1121F"/><path d="M200 330 L214 200 L200 186 L186 200 Z" fill="#335C67"/></g><circle cx="200" cy="200" r="12" fill="#7F5539"/></svg>'; }
function paint(){ var dr=S.draft||{},nx=next(),tp=top(),sel=S.op[S.sel],tot=pairs().length;
 var ranked=S.op.slice().sort(function(a,b){ return score(b)-score(a); });
 $('#app').innerHTML=PX.ribbon(L('示例为虚构；没有 AI，也不构成职业建议','The sample is fictional; no AI and not career advice'))+'<div class="zn-wrap"><header class="zn-h"><h1>TrueNorth</h1><p>'+L('不知道往哪走，往往是因为没想清楚自己在乎什么。两两比较排出你最看重的四样，变成指南针的四个方向，再看手里的几条路各指向哪','Not knowing where to go often means not knowing what you care about. Duel your values two at a time, the top four become the compass points, and see where each path in front of you points')+'</p></header>'
 +'<div class="zn-main"><section class="zn-card zn-duel"><h2>'+L('哪个更重要？','Which matters more?')+'</h2>'+(nx?'<div class="zn-vs"><button class="zn-v" data-win="'+nx[0]+'">'+T(V[nx[0]])+'</button><span>vs</span><button class="zn-v" data-win="'+nx[1]+'">'+T(V[nx[1]])+'</button></div><p class="zn-note">'+L('已比较 '+S.log.length+' / '+tot+' 组，不用全比完','Compared '+S.log.length+' / '+tot+' — no need to finish them all')+'</p>':'<p class="zn-note">'+L('28 组都比完了。','All 28 pairs compared.')+'</p>')
 +'<ol class="zn-rank">'+KEYS.slice().sort(function(a,b){ return S.w[b]-S.w[a]; }).map(function(k){ return '<li class="'+(tp.indexOf(k)>=0?'top':'')+'"><span>'+T(V[k])+'</span><i style="width:'+Math.min(100,S.w[k]/7*100)+'%"></i><b>'+S.w[k]+'</b></li>'; }).join('')+'</ol></section>'
 +'<section class="zn-card zn-cmp">'+compass()+(ranked[0]?'<p class="zn-best">'+L('针指向：','The needle points to: ')+'<b>'+esc(tx(ranked[0].n))+'</b></p>':'<p class="zn-empty">'+L('还没有要比较的路，先加一条。','No paths yet — add one.')+'</p>')+'</section></div>'
 +'<div class="zn-main"><section class="zn-card"><h2>'+L('手里的几条路','Paths you are weighing')+'</h2>'+(S.op.length?'<ul class="zn-ops">'+ranked.map(function(o){ return '<li class="'+(o===sel?'on':'')+'"><button class="zn-o" data-sel="'+S.op.indexOf(o)+'"><b>'+esc(tx(o.n))+'</b><span>'+L('契合度 ','Fit ')+score(o)+'%</span></button><button class="zn-x" data-rm="'+o.id+'" aria-label="'+L('删除','Delete')+'">×</button></li>'; }).join('')+'</ul>':'')+'<form id="of" class="zn-form zn-inl" novalidate><input id="o-n" maxlength="20" value="'+esc(dr.n||'')+'" placeholder="'+L('例如：换城市','e.g. Move cities')+'" aria-label="'+L('一条路','A path')+'"><button class="zn-b o">'+L('加一条路','Add a path')+'</button></form>'+(S.err?'<p class="zn-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +(sel?'<section class="zn-card"><h2>'+esc(tx(sel.n))+L(' 在四个方向上能给你多少',' on your four points')+'</h2>'+tp.map(function(k){ var v=sel.s[k]||0; return '<div class="zn-sc"><span>'+T(V[k])+'</span><div class="zn-dots" role="radiogroup" aria-label="'+T(V[k])+'">'+[1,2,3,4,5].map(function(n){ return '<button role="radio" aria-checked="'+(v===n)+'" class="'+(n<=v?'on':'')+'" data-sc="'+k+'" data-n="'+n+'" aria-label="'+n+'"></button>'; }).join('')+'</div><b>'+v+'/5</b></div>'; }).join('')+'</section>':'')+'</div>'
 +'<div class="zn-foot"><button class="zn-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="zn-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='of') return; e.preventDefault(); var n=$('#o-n').value.trim(); S.draft={n:n};
 if(n.length<2) S.err=LL('写一下这条路是什么','Describe the path');
 else if(S.op.some(function(o){ return tx(o.n)===n; })) S.err=LL('已经有这条路了','That path is already listed');
 else if(S.op.length>=5) S.err=LL('最多比较 5 条路','Up to 5 paths');
 else { S.op.push({id:PX.uid('o'),n:n,s:{}}); S.sel=S.op.length-1; S.err=null; S.draft=null; PX.toast(L('给它在四个方向上打分吧','Now score it on your four points')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-win],[data-sel],[data-rm],[data-sc],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.win){ var nx=next(); if(!nx) return; S.w[d.win]++; S.log.push({a:nx[0],b:nx[1],w:d.win}); S.done=S.log.length; save(); paint(); var nd=document.querySelector('.zn-needle'); if(nd) nd.classList.add('wob'); return; }
 if(d.sel!=null){ S.sel=+d.sel; save(); paint(); return; }
 if(d.rm){ var o=S.op.filter(function(x){ return x.id===d.rm; })[0]; PX.confirm(L('删除“'+esc(tx(o.n))+'”？','Delete "'+esc(tx(o.n))+'"?'),L('它的打分会一起删掉。','Its scores go with it.'),L('删除','Delete'),function(){ S.op=S.op.filter(function(x){ return x.id!==d.rm; }); S.sel=0; save(); paint(); },true); return; }
 if(d.sc){ S.op[S.sel].s[d.sc]=+d.n; save(); paint(); return; }
 if(d.act==='csv'){ var tp=top(),rows=[[L('路','Path')].concat(tp.map(function(k){ return T(V[k]); })).concat([L('契合度','Fit')])]; S.op.forEach(function(o){ rows.push([tx(o.n)].concat(tp.map(function(k){ return o.s[k]||0; })).concat([score(o)+'%'])); }); rows.push([]); rows.push([L('价值','Value'),L('胜场','Wins')]); KEYS.forEach(function(k){ rows.push([T(V[k]),S.w[k]]); }); PX.csv('truenorth.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('比较结果和几条路回到示例。','Duels and paths return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
