/* WorryKite — every worry is a kite on a string. The harder it pulls (1–5), the higher it flies and the tighter you
   hold. Sort each one: if you can do something about it, write the next small action; if you can't, you may cut the
   string and let it go. Re-rate as days pass and watch kites come down. Fictional sample; not psychological advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var COL=['#E76F51','#2A9D8F','#E9C46A','#8E7DBE','#F28482','#4D96FF'];
function seed(){ return {day:0,err:null,draft:null,sel:'w1',
 k:[{id:'w1',t:LL('年底考核会不会被末位淘汰','Will I be cut at year-end review'),w:4,c:'yes',a:LL('周五前把季度成果整理成一页','One-page summary of my quarter by Friday'),st:'up',h:[{d:-3,w:5},{d:0,w:4}]},
 {id:'w2',t:LL('房东会不会突然涨租','Will the landlord raise the rent'),w:3,c:'no',a:'',st:'up',h:[{d:0,w:3}]},
 {id:'w3',t:LL('爸爸的体检报告','Dad\'s check-up results'),w:5,c:'?',a:'',st:'up',h:[{d:0,w:5}]},
 {id:'w4',t:LL('上周开会说错话','What I said wrong in last week\'s meeting'),w:1,c:'no',a:'',st:'cut',h:[{d:-6,w:3},{d:-2,w:1}]}]}; }
var st=PX.store('worrykite',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function sky(){ var up=S.k.filter(function(k){ return k.st==='up'; }),n=up.length;
 return '<svg viewBox="0 0 400 300" class="fz-svg" role="img" aria-label="'+L('天上有 '+n+' 只风筝','Kites in the sky: '+n)+'"><defs><linearGradient id="fzs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD3F5"/><stop offset="1" stop-color="#E8F6FF"/></linearGradient></defs><rect width="400" height="300" fill="url(#fzs)"/><ellipse cx="80" cy="60" rx="40" ry="14" fill="#fff" opacity=".8"/><ellipse cx="300" cy="40" rx="50" ry="16" fill="#fff" opacity=".7"/><rect y="270" width="400" height="30" fill="#8BC34A"/><circle cx="200" cy="262" r="12" fill="#5D4037"/><rect x="194" y="262" width="12" height="24" rx="4" fill="#5D4037"/>'
 +up.map(function(k,i){ var x=n<2?200:50+i*(300/(n-1)),y=230-k.w*40,c=COL[i%6],on=S.sel===k.id; return '<path d="M200 262 Q'+((x+200)/2)+' '+(y+90)+' '+x+' '+(y+30)+'" stroke="#555" stroke-width="'+(0.8+k.w*0.5)+'" fill="none"/><g class="fz-kite'+(on?' on':'')+'" data-k="'+k.id+'" role="button" aria-label="'+esc(tx(k.t))+'"><path d="M'+x+' '+(y-26)+' L'+(x+20)+' '+y+' L'+x+' '+(y+30)+' L'+(x-20)+' '+y+' Z" fill="'+c+'" stroke="'+(on?'#1B2A41':'#fff')+'" stroke-width="'+(on?4:2)+'"/><path d="M'+x+' '+(y+30)+' q-8 12 0 22 q8 10 0 20" stroke="'+c+'" stroke-width="3" fill="none"/></g>'; }).join('')+'</svg>'; }
function paint(){ var dr=S.draft||{},k=S.k.filter(function(x){ return x.id===S.sel&&x.st==='up'; })[0],up=S.k.filter(function(x){ return x.st==='up'; }),cut=S.k.filter(function(x){ return x.st==='cut'; }),pull=up.reduce(function(a,x){ return a+x.w; },0);
 $('#app').innerHTML=PX.ribbon(L('示例为虚构；不提供心理诊断，记录只存在本机','The sample is fictional; not psychological advice, and it stays on this device'))+'<div class="fz-wrap"><header class="fz-h"><h1>WorryKite</h1><p>'+L('每件烦恼是一只风筝，拽得越紧（1–5）飞得越高。给每只分个类：能做点什么的，写下最小的下一步；做不了什么的，可以剪断线让它飞走。过几天再掂一掂，看风筝慢慢降下来。','Each worry is a kite; the harder it pulls (1–5), the higher it flies. Sort each one: if you can do something, write the smallest next step; if you can\'t, you may cut the string and let it fly off. Re-weigh after a few days and watch kites come down.')+'</p></header>'
 +'<div class="fz-main"><section class="fz-card">'+sky()+'<div class="fz-row"><span>'+L('第 '+S.day+' 天 · 手上总拉力 '+pull,'Day '+S.day+' · total pull '+pull)+'</span><button class="fz-b o" data-act="day">'+L('过一天','Next day')+'</button></div>'
 +(up.length?'<div class="fz-tabs">'+up.map(function(x,i){ return '<button class="fz-tab'+(x.id===S.sel?' on':'')+'" data-k="'+x.id+'" style="--c:'+COL[i%6]+'">'+esc(tx(x.t))+'</button>'; }).join('')+'</div>':'<p class="fz-note">'+L('天上没有风筝了。','No kites in the sky.')+'</p>')+'</section>'
 +'<section class="fz-card">'+(k?'<h2>'+esc(tx(k.t))+'</h2><div class="fz-pull" role="group" aria-label="'+L('拉力','Pull')+'"><span>'+L('现在拽得多紧','How hard it pulls now')+'</span>'+[1,2,3,4,5].map(function(v){ return '<button class="fz-v'+(k.w===v?' on':'')+'" data-w="'+v+'">'+v+'</button>'; }).join('')+'</div>'
 +'<div class="fz-pull"><span>'+L('我能做点什么吗','Can I do anything about it')+'</span><button class="fz-v w'+(k.c==='yes'?' on':'')+'" data-c="yes">'+L('能','Yes')+'</button><button class="fz-v w'+(k.c==='no'?' on':'')+'" data-c="no">'+L('不能','No')+'</button><button class="fz-v w'+(k.c==='?'?' on':'')+'" data-c="?">'+L('还不知道','Not sure')+'</button></div>'
 +(k.c==='yes'?'<form id="af" class="fz-form" novalidate><label>'+L('最小的下一步','Smallest next step')+'<input id="a-t" maxlength="30" value="'+esc(dr.a!=null?dr.a:tx(k.a))+'"></label><button class="fz-b">'+L('写下这一步','Save the step')+'</button></form>':k.c==='no'?'<p class="fz-note">'+L('这件事不在你手里。可以继续拿着，也可以剪断线。','This one is out of your hands. You can keep holding it, or cut the string.')+'</p><button class="fz-b cut" data-act="cut">'+L('剪断线，让它飞走','Cut the string')+'</button>':'<p class="fz-note">'+L('先想一想：明天之前，有没有一件 10 分钟能做的事？','Think: is there one ten-minute thing you could do before tomorrow?')+'</p>')
 +(k.c==='yes'&&tx(k.a)?'<p class="fz-step">'+L('下一步：','Next step: ')+esc(tx(k.a))+'</p><button class="fz-b o" data-act="done">'+L('这一步做完了','Done that step')+'</button>':'')
 +'<p class="fz-hist">'+L('拉力变化：','Pull over time: ')+k.h.map(function(h){ return L('第 '+h.d+' 天 ','day '+h.d+' ')+h.w; }).join(' → ')+'</p>':'<h2>'+L('点一只风筝','Tap a kite')+'</h2><p class="fz-note">'+L('或者先放一只新的。','Or fly a new one first.')+'</p>')
 +(S.err?'<p class="fz-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2 class="fz-sub">'+L('放一只新风筝','Fly a new kite')+'</h2><form id="nf" class="fz-form" novalidate><label>'+L('在担心什么','What is worrying you')+'<input id="n-t" maxlength="24" value="'+esc(dr.t||'')+'"></label><label>'+L('拽得多紧（1–5）','How hard it pulls (1–5)')+'<select id="n-w">'+[1,2,3,4,5].map(function(v){ return '<option'+((+dr.w||3)===v?' selected':'')+'>'+v+'</option>'; }).join('')+'</select></label><button class="fz-b">'+L('放上天','Fly it')+'</button></form></section></div>'
 +'<section class="fz-card"><h2>'+L('已经飞走的','Already flown away')+' · '+cut.length+'</h2>'+(cut.length?'<ul class="fz-list">'+cut.map(function(x){ return '<li>'+esc(tx(x.t))+'</li>'; }).join('')+'</ul>':'<p class="fz-note">'+L('还没有剪过线。','No strings cut yet.')+'</p>')+'</section>'
 +'<div class="fz-foot"><button class="fz-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="fz-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function cur(){ return S.k.filter(function(x){ return x.id===S.sel; })[0]; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='nf'&&id!=='af') return; e.preventDefault();
 if(id==='nf'){ var t=$('#n-t').value.trim(),w=+$('#n-w').value; S.draft={t:t,w:w};
  if(t.length<2) S.err=LL('写一下在担心什么','Write what is worrying you');
  else if(S.k.filter(function(x){ return x.st==='up'; }).length>=6) S.err=LL('天上最多 6 只，先处理一只','Six kites at most — deal with one first');
  else if(S.k.some(function(x){ return x.st==='up'&&tx(x.t)===t; })) S.err=LL('这只已经在天上了','That kite is already up');
  else { var n={id:PX.uid(),t:t,w:w,c:'?',a:'',st:'up',h:[{d:S.day,w:w}]}; S.k.push(n); S.sel=n.id; S.err=null; S.draft=null; } }
 else { var a=$('#a-t').value.trim(),k=cur(); S.draft={a:a}; if(a.length<4) S.err=LL('下一步至少写 4 个字，越具体越好','Write at least 4 characters — the more concrete the better'); else { k.a=a; S.err=null; S.draft=null; } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-k],[data-w],[data-c],[data-act]'); if(!b) return; var d=b.dataset,k=cur();
 if(d.k){ S.sel=d.k; S.err=null; S.draft=null; save(); paint(); return; }
 if(d.w&&k){ k.w=+d.w; var last=k.h[k.h.length-1]; if(last.w!==k.w) k.h.push({d:S.day,w:k.w}); save(); paint(); return; }
 if(d.c&&k){ k.c=d.c; S.err=null; save(); paint(); return; }
 if(d.act==='cut'&&k){ PX.confirm(L('剪断线？','Cut the string?'),L('“'+esc(tx(k.t))+'”会飞走，移到已飞走列表。','“'+esc(tx(k.t))+'” will fly off to the flown-away list.'),L('剪断','Cut'),function(){ k.st='cut'; S.sel=(S.k.filter(function(x){ return x.st==='up'; })[0]||{}).id; save(); paint(); },false); return; }
 if(d.act==='done'&&k){ k.w=Math.max(1,k.w-1); k.h.push({d:S.day,w:k.w}); k.a=''; save(); paint(); PX.toast(L('拉力降了一格','The pull dropped a notch')); return; }
 if(d.act==='day'){ S.day++; save(); paint(); return; }
 if(d.act==='csv'){ var C={yes:LL('能','Yes'),no:LL('不能','No'),'?':LL('还不知道','Not sure')}; var rows=[[L('烦恼','Worry'),L('拉力','Pull'),L('能做点什么','Can act'),L('下一步','Next step'),L('状态','Status'),L('拉力历史','Pull history')]]; S.k.forEach(function(x){ rows.push([tx(x.t),x.w,T(C[x.c]),tx(x.a),x.st==='cut'?L('已飞走','Flown away'):L('在天上','Flying'),x.h.map(function(h){return h.d+':'+h.w;}).join(' → ')]); }); PX.csv('worrykite.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('风筝回到示例。','The kites return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
