/* NightTorch — at bedtime, shine a torch on each thing going round your head. Name it and decide: do it in two minutes now,
   park it for a set time tomorrow, or let it go because it isn't yours to fix. Parked worries go into tomorrow's box with a
   time. When nothing is left in the dark, switch off the light. For fun only; not a sleep treatment. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var D={now:LL('现在两分钟做掉','Do it now in two minutes'),tmr:LL('明天定个时间','Park it for tomorrow'),go:LL('不归我管，放下','Not mine to fix — let it go')};
function seed(){ return {err:null,draft:null,
 w:[{t:LL('明早的会还没准备','Haven\'t prepared for the morning meeting'),d:'tmr',at:'08:30'},{t:LL('忘了回妈妈消息','Forgot to reply to Mum'),d:'now',at:''}],
 nights:[{n:LL('上周日','Last Sunday'),c:3}]}; }
var st=PX.store('nighttorch',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function room(){ var n=S.w.length,lit=Math.min(1,n/6),h='<svg viewBox="0 0 400 230" class="vq-svg" role="img" aria-label="'+L('房间里照亮了 '+n+' 件事',n+' things lit up in the room')+'"><rect width="400" height="230" fill="#1C1A2E"/><rect x="290" y="30" width="80" height="70" fill="#312E81" stroke="#4C4A6E" stroke-width="4"/><circle cx="345" cy="55" r="12" fill="#FDE68A"/><rect x="20" y="150" width="200" height="60" rx="10" fill="#3B3758"/><rect x="20" y="130" width="60" height="30" rx="10" fill="#E5E7EB" opacity=".6"/>'
 +'<path d="M120 200 L60 40 L250 40 Z" fill="#FDE68A" opacity="'+(0.12+lit*0.3).toFixed(2)+'"/><rect x="108" y="196" width="24" height="30" rx="5" fill="#94A3B8"/><rect x="104" y="186" width="32" height="14" rx="4" fill="#CA8A04"/>';
 S.w.forEach(function(w,i){ var x=90+(i%4)*42,y=60+Math.floor(i/4)*40; h+='<circle cx="'+x+'" cy="'+y+'" r="13" fill="'+(w.d==='go'?'#9CA3AF':w.d==='now'?'#86EFAC':'#FDBA74')+'"/>'; });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},tm=S.w.concat(S.nights.reduce(function(a,n){return a.concat(n.items||[]);},[])).filter(function(x){ return x.d==='tmr'; });
 $('#app').innerHTML=PX.ribbon(L('只是个睡前小玩具，不是失眠治疗','Just a bedtime toy, not a sleep treatment'))+'<div class="vq-wrap"><header class="vq-h"><h1>NightTorch</h1><p>'+L('睡前脑子里转个不停，就拿手电一件件照出来：写下是什么，再决定——现在两分钟做掉、明天定个时间处理，或者不归你管就放下。明天要处理的放进“明天的盒子”并写上时间。照完了就关灯。','When your head won\'t stop at bedtime, shine the torch on each thing: write it down and decide — do it now in two minutes, park it for a set time tomorrow, or let it go if it isn\'t yours to fix. Parked items go into tomorrow\'s box with a time. When you\'re done, switch off the light.')+'</p></header>'
 +'<div class="vq-kpi"><div><b>'+S.w.length+'</b><span>'+L('今晚照出来','Lit up tonight')+'</span></div><div><b>'+tm.length+'</b><span>'+L('放进明天','Parked for tomorrow')+'</span></div><div><b>'+S.nights.length+'</b><span>'+L('关过灯的夜','Nights switched off')+'</span></div></div>'
 +'<div class="vq-main"><section class="vq-card">'+room()+(S.w.length?'<ul class="vq-list">'+S.w.map(function(x,i){ return '<li><b>'+esc(tx(x.t))+'</b><span>'+T(D[x.d])+(x.at?' · '+x.at:'')+'</span><button class="vq-lk" data-del="'+i+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ul>':'<p class="vq-note">'+L('今晚还没照出什么。','Nothing lit up yet tonight.')+'</p>')+'<div class="vq-row"><button class="vq-b" data-act="off">'+L('照完了，关灯','All done — lights off')+'</button></div></section>'
 +'<section class="vq-card"><h2>'+L('照一下','Shine the torch')+'</h2><form id="tf" class="vq-form" novalidate><label>'+L('脑子里转的那件事','The thing going round your head')+'<input id="t-t" maxlength="30" value="'+esc(dr.t||'')+'"></label><label>'+L('怎么处理','What to do with it')+'<select id="t-d"><option value="">'+L('选一个','Choose one')+'</option>'+Object.keys(D).map(function(k){ return '<option value="'+k+'"'+(dr.d===k?' selected':'')+'>'+T(D[k])+'</option>'; }).join('')+'</select></label><label>'+L('明天几点处理（选“明天”时必填）','Time tomorrow (needed for "tomorrow")')+'<input id="t-a" type="time" value="'+esc(dr.a||'')+'"></label><button class="vq-b">'+L('照亮它','Light it up')+'</button></form>'+(S.err?'<p class="vq-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('明天的盒子','Tomorrow\'s box')+'</h2>'+(tm.length?'<ol class="vq-log">'+tm.slice().sort(function(a,b){ return a.at<b.at?-1:1; }).map(function(x){ return '<li><b>'+x.at+'</b><span>'+esc(tx(x.t))+'</span></li>'; }).join('')+'</ol>':'<p class="vq-note">'+L('盒子空着。','The box is empty.')+'</p>')
 +'<h2>'+L('关过灯的夜','Earlier nights')+'</h2>'+(S.nights.length?'<ol class="vq-log">'+S.nights.slice().reverse().map(function(x,i){ return '<li><b>'+esc(tx(x.n))+'</b><span>'+L('照出 '+x.c+' 件',x.c+(x.c===1?' thing':' things')+' lit up')+'</span><div class="vq-history">'+(x.items||[]).map(function(y){return '<p>'+esc(tx(y.t))+' · '+T(D[y.d])+(y.at?' · '+y.at:'')+'</p>';}).join('')+'</div><button class="vq-lk" data-night="'+(S.nights.length-1-i)+'">'+L('删除这一晚','Delete this night')+'</button></li>'; }).join('')+'</ol>':'<p class="vq-note">'+L('还没有关过灯。','No nights yet.')+'</p>')+'</section></div>'
 +'<div class="vq-foot"><button class="vq-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="vq-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='tf') return; e.preventDefault();
 var t=$('#t-t').value.trim(),d=$('#t-d').value,a=$('#t-a').value; S.draft={t:t,d:d,a:a};
 if(t.length<2) S.err=LL('写一下是什么事','Write what it is');
 else if(!d) S.err=LL('选一下怎么处理','Choose what to do with it');
 else if(d==='tmr'&&!a) S.err=LL('放进明天要写个时间','Give it a time tomorrow');
 else if(S.w.length>=12) S.err=LL('今晚照得够多了，先关灯','That\'s plenty for tonight — switch off first');
 else { S.w.push({t:t,d:d,at:d==='tmr'?a:''}); S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del],[data-night]'); if(!b) return; var d=b.dataset;
 if(d.night!=null){S.nights.splice(+d.night,1);save();paint();return;}
 if(d.del!=null){ S.w.splice(+d.del,1); save(); paint(); return; }
 if(d.act==='off'){ if(!S.w.length){ S.err=LL('还没照出任何事','Nothing lit up yet'); save(); paint(); return; } PX.confirm(L('关灯？','Lights off?'),L('今晚照出的 '+S.w.length+' 件事收起来，记成一晚。','Tonight\'s '+S.w.length+(S.w.length===1?' item is':' items are')+' put away as one night.'),L('关灯','Lights off'),function(){ S.nights.push({n:LL('第 '+(S.nights.length+1)+' 晚','Night '+(S.nights.length+1)),c:S.w.length,items:S.w.slice()}); S.w=[]; S.err=null; save(); paint(); }); return; }
 if(d.act==='csv'){ var rows=[[L('事','Thing'),L('处理','Decision'),L('明天时间','Time tomorrow')]]; S.w.forEach(function(x){ rows.push([tx(x.t),T(D[x.d]),x.at]); }); S.nights.forEach(function(x){ rows.push([tx(x.n),L('照出 '+x.c+' 件',x.c+' things'),'']); (x.items||[]).forEach(function(y){ rows.push([tx(y.t),T(D[y.d]),y.at]); }); }); PX.csv('nighttorch.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('记录回到示例。','Records return to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
