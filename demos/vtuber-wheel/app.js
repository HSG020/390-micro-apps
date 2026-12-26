/* PegDrop — stream reactions for a virtual streamer, as a pachinko / plinko board. Simulated gifts (heart 1, lollipop 10,
   rocket 100 coins) fill a coin tube; every N coins releases one ball into the queue. Drop a ball and it bounces down nine
   rows of pegs into the bins at the bottom; each reaction (sing a line, cute voice, quick dance, big penalty…) owns a share
   of bins proportional to its weight, so heavier reactions are likelier. A green-screen overlay mode shows only the board for
   OBS (Space drops a ball, Esc exits), an auto-gift simulator keeps the chat moving, the reaction editor validates text,
   weights 1–9 and 2–8 reactions, and the history of who triggered what exports as CSV. Gifts, fans and coins are simulated;
   no money or streaming platform is involved. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var GIFTS=[{id:'heart',e:'💖',n:LL('小心心','Heart'),c:1},{id:'candy',e:'🍭',n:LL('棒棒糖','Lollipop'),c:10},{id:'rocket',e:'🚀',n:LL('火箭','Rocket'),c:100}];
var FANS=['Mochi','momo','Yuzu','Leo','Pudding','Kiki','Yoru','Ray'],ROWS=9,BINS=10;
var PAL=['#FF8FB8','#B69CFF','#5ED3B0','#FFD45E','#6EC1FF','#FF6B6B','#FFA65E','#9BE15D'];
function seed(){ return {view:'live',per:20,bank:12,queue:2,err:null,auto:0,last:null,
 slots:[{id:'s1',t:LL('唱一句','Sing a line'),w:3,c:'#FF8FB8'},{id:'s2',t:LL('夹子音','Cute voice'),w:3,c:'#B69CFF'},{id:'s3',t:LL('跳一段','Quick dance'),w:2,c:'#5ED3B0'},{id:'s4',t:LL('喝口柠檬水','Sip lemon water'),w:2,c:'#FFD45E'},{id:'s5',t:LL('念粉丝名字','Fan shout-out'),w:3,c:'#6EC1FF'},{id:'s6',t:LL('大惩罚！','Big penalty!'),w:1,c:'#FF6B6B'}],
 hist:[{t:'2026-10-21T20:05',s:'s2',r:LL('夹子音','Cute voice'),u:'Yuzu'},{t:'2026-10-21T20:12',s:'s5',r:LL('念粉丝名字','Fan shout-out'),u:'Kiki'}],
 feed:[{g:'candy',u:'Yuzu'},{g:'heart',u:'Leo'},{g:'heart',u:'Mochi'}]}; }
var st=PX.store('pegdrop',seed,1),S=st.s; function save(){ st.save(); }
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,busy=0,autoT=null,OV=0,generation=0;
var ERR={per:LL('每颗弹珠需要的币数填 1–10000。','Coins per ball must be 1–10000.'),txt:LL('反应内容不能为空，最多 12 个字。','Reaction text is required, 12 characters max.'),max:LL('最多 8 种反应。','Eight reactions max.'),min:LL('至少留 2 种反应。','Keep at least two reactions.'),none:LL('还没有弹珠。等观众送礼，或用下面的模拟按钮。','No balls yet. Wait for gifts, or use the simulator buttons.')};
function bins(){ var tot=S.slots.reduce(function(a,s){ return a+s.w; },0),n=Math.max(BINS,S.slots.length),raw=S.slots.map(function(s){ return s.w/tot*n; }),cnt=raw.map(function(x){ return Math.max(1,Math.floor(x)); }),left=n-cnt.reduce(function(a,b){ return a+b; },0),ord=raw.map(function(x,i){ return [x-cnt[i],i]; }).sort(function(a,b){ return b[0]-a[0]; }),k=0;
 while(left>0){ cnt[ord[k%ord.length][1]]++; left--; k++; } while(left<0){ var mi=cnt.indexOf(Math.max.apply(null,cnt)); cnt[mi]--; left++; } var out=[]; cnt.forEach(function(c,i){ for(var j=0;j<c;j++) out.push(i); }); return out; }
function gname(id){ return T(GIFTS.filter(function(g){ return g.id===id; })[0].n); }
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="gd-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function board(){ var b=bins(),pegs='';
 for(var r=0;r<ROWS;r++){ var n=r%2?BINS-1:BINS; for(var i=0;i<n;i++){ var x=(r%2?(i+1):(i+.5))/BINS*100; pegs+='<i style="left:'+x.toFixed(2)+'%;top:'+(8+r*8.4).toFixed(1)+'%"></i>'; } }
 var last=S.last&&(S.slots.filter(function(s){return s.id===S.last.s;})[0]||{t:S.last.r});
 return '<div class="gd-board"><div class="gd-chute"></div><div class="gd-pegs">'+pegs+'</div><span class="gd-ball" id="gdBall" hidden></span><div class="gd-bins">'+b.map(function(si,i){ var s=S.slots[si]; return '<span class="gd-bin'+(S.last&&S.last.bin===i?' hit':'')+'" style="--c:'+s.c+'"><b>'+esc(s.t)+'</b></span>'; }).join('')+'</div><div class="gd-res" role="status" aria-live="polite">'+(last?'<small>'+L('感谢 ','Thanks ')+esc(S.last.u)+'</small><b>'+esc(last.t)+'</b>':'<small>'+L('等第一颗弹珠','Waiting for the first ball')+'</small>')+'</div></div>'; }
function tube(){ var p=Math.min(100,S.bank/S.per*100); return '<div class="gd-tube" role="img" aria-label="'+L('币槽 ','Coin tube ')+S.bank+'/'+S.per+'"><i style="height:'+p+'%"></i><span>'+S.bank+'<small>/'+S.per+'</small></span></div>'; }
function live(){ return '<div class="gd-live">'+'<div class="gd-cab"><div class="gd-mq"><span>PEG·DROP</span></div>'+board()+'<div class="gd-ctl"><div class="gd-q"><small>'+L('待落弹珠','Balls queued')+'</small><b>'+S.queue+'</b></div><button class="gd-big" data-act="drop"'+(busy?' disabled':'')+'>'+L('落一颗','Drop a ball')+'</button>'+tube()+'</div>'+errP(['none'])+'</div>'
 +'<aside class="gd-side"><section class="gd-card"><h3>'+L('模拟送礼','Simulate gifts')+'</h3><p class="gd-mut">'+L('每攒 '+S.per+' 币 = 1 颗弹珠。礼物为模拟，不涉及真钱或直播平台。','Every '+S.per+' coins = 1 ball. Gifts are simulated; no money or platform.')+'</p><div class="gd-gifts">'+GIFTS.map(function(g){ return '<button data-gift="'+g.id+'"><span aria-hidden="true">'+g.e+'</span>'+esc(g.n)+'<small>'+g.c+L(' 币',' coins')+'</small></button>'; }).join('')+'</div><label class="gd-sw"><input type="checkbox" id="gdAuto"'+(S.auto?' checked':'')+'> '+L('自动模拟观众送礼','Auto-simulate viewers')+'</label></section>'
 +'<section class="gd-card"><h3>'+L('礼物流','Gift feed')+'</h3><ul class="gd-feed">'+(S.feed.length?S.feed.slice(-7).reverse().map(function(f){ var g=GIFTS.filter(function(x){ return x.id===f.g; })[0]; return '<li><span aria-hidden="true">'+g.e+'</span><b>'+esc(f.u)+'</b> '+L('送出 ','sent ')+esc(g.n)+'</li>'; }).join(''):'<li class="gd-mut">'+L('还没有礼物。','No gifts yet.')+'</li>')+'</ul></section><button class="gd-b o" data-act="ov">'+L('OBS 绿幕模式','OBS green-screen mode')+'</button></aside></div>'; }
function edit(){ var b=bins(),tot=S.slots.reduce(function(a,s){ return a+s.w; },0);
 return '<div class="gd-edit"><section class="gd-card"><h3>'+L('反应设置','Reactions')+' <small>'+S.slots.length+'/8</small></h3><p class="gd-mut">'+L('按权重抽取反应；底槽数量为比例的可视近似。','Reactions are drawn by weight; bin counts are a visual approximation.')+'</p><table class="gd-tbl"><thead><tr><th>'+L('颜色','Colour')+'</th><th>'+L('反应','Reaction')+'</th><th>'+L('权重','Weight')+'</th><th>'+L('概率','Chance')+'</th><th></th></tr></thead><tbody>'+S.slots.map(function(s,i){ return '<tr><td><input type="color" data-c="'+i+'" value="'+s.c+'" aria-label="'+L('颜色','Colour')+'"></td><td><input data-t="'+i+'" maxlength="12" value="'+esc(s.t)+'" aria-label="'+L('反应','Reaction')+'"></td><td><select data-w="'+i+'" aria-label="'+L('权重','Weight')+'">'+[1,2,3,4,5,6,7,8,9].map(function(v){ return '<option'+(s.w===v?' selected':'')+'>'+v+'</option>'; }).join('')+'</select></td><td>'+Math.round(s.w/tot*100)+'% · '+b.filter(function(x){ return x===i; }).length+L(' 槽',' bins')+'</td><td><button class="gd-x" data-rm="'+i+'" aria-label="'+L('删除','Delete')+'">×</button></td></tr>'; }).join('')+'</tbody></table>'+errP(['txt','max','min'])+'<button class="gd-b" data-act="add">'+L('加一种反应','Add a reaction')+'</button></section>'
 +'<section class="gd-card"><h3>'+L('币槽','Coin tube')+'</h3><label class="gd-f">'+L('每颗弹珠需要的币数','Coins per ball')+'<input id="gdPer" type="number" min="1" max="10000" value="'+S.per+'"></label>'+errP(['per'])+'</section></div>'; }
function hist(){ var cnt={}; S.hist.forEach(function(h){ cnt[h.s]=(cnt[h.s]||0)+1; });
 return '<div class="gd-edit"><section class="gd-card"><h3>'+L('落珠记录','Drop history')+' <small>'+S.hist.length+'</small></h3>'+(S.hist.length?'<ol class="gd-hist">'+S.hist.slice().reverse().map(function(h){ return '<li><time>'+h.t.slice(11,16)+'</time><b>'+esc(h.r)+'</b><span>'+L('感谢 ','thanks ')+esc(h.u)+'</span></li>'; }).join('')+'</ol>':'<div class="gd-empty"><b>'+L('还没落过弹珠','No drops yet')+'</b><p>'+L('回到直播台，落第一颗。','Go back to the live desk and drop the first ball.')+'</p></div>')+'<div class="gd-row"><button class="gd-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button>'+(S.hist.length?'<button class="gd-lk" data-act="clear">'+L('清空记录','Clear history')+'</button>':'')+'</div></section><section class="gd-card"><h3>'+L('各反应次数','By reaction')+'</h3><ul class="gd-bars">'+S.slots.map(function(s){ var n=cnt[s.id]||0,mx=Math.max.apply(null,[1].concat(Object.keys(cnt).map(function(k){ return cnt[k]; }))); return '<li><span>'+esc(s.t)+'</span><i style="width:'+(n/mx*100)+'%;background:'+s.c+'"></i><b>'+n+'</b></li>'; }).join('')+'</ul></section></div>'; }
function paint(){ document.body.classList.toggle('gd-ov',!!OV);
 if(OV){ $('#app').innerHTML='<div class="gd-ovw">'+board()+'<p class="gd-ovh">'+L('空格落珠 · Esc 退出 · 待落 ','Space to drop · Esc to exit · queued ')+S.queue+'</p><button class="gd-b" data-act="ovx">'+L('退出绿幕','Exit green screen')+'</button></div>'; return; }
 var tabs=[['live',L('直播台','Live')],['edit',L('反应设置','Reactions')],['hist',L('记录','History')]];
 $('#app').innerHTML=PX.ribbon(L('礼物、粉丝与币均为模拟，不涉及真钱或直播平台','Gifts, fans and coins are simulated; no money or platform'))+'<div class="gd-wrap"><header class="gd-h"><div><h1>PegDrop</h1><p>'+L('虚拟主播打赏反应弹珠台：礼物攒满一管，放一颗弹珠决定下一个反应','A plinko board for stream reactions: fill the coin tube, drop a ball, see what you have to do')+'</p></div><nav class="gd-tabs" role="tablist">'+tabs.map(function(t){ return '<button role="tab" aria-selected="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'+(S.view==='edit'?edit():S.view==='hist'?hist():live())+'<div class="gd-foot"><button class="gd-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function ensureOwners(){if(!Array.isArray(S.ballOwners))S.ballOwners=[];while(S.ballOwners.length<S.queue)S.ballOwners.push('—');S.ballOwners.length=S.queue;}
function addBalls(n,u){ensureOwners();S.queue+=n;for(var i=0;i<n;i++)S.ballOwners.push(u||'—');}
function finishPending(p){S.last={s:p.s,bin:p.bin,u:p.u,r:p.r};S.hist.push({t:p.t,s:p.s,r:p.r,u:p.u});S.pending=null;save();}
function gift(id){ var g=GIFTS.filter(function(x){ return x.id===id; })[0],u=FANS[Math.floor(Math.random()*FANS.length)]; S.feed.push({g:id,u:u}); if(S.feed.length>40) S.feed.shift(); S.bank+=g.c; var got=Math.floor(S.bank/S.per); if(got){ addBalls(got,u); S.bank%=S.per; PX.toast(L('+'+got+' 颗弹珠，谢谢 '+u,'+'+got+' ball(s), thanks '+u)); } S.err=null; save(); if(!busy) paint(); }
function drop(){ if(busy) return; if(!S.queue){ S.err='none'; paint(); return; } S.err=null;
 var tot=S.slots.reduce(function(a,s){ return a+s.w; },0),r=Math.random()*tot,a=0,si=S.slots.length-1; for(var i=0;i<S.slots.length;i++){ a+=S.slots[i].w; if(r<a){ si=i; break; } }
 var b=bins(),cand=[]; b.forEach(function(x,j){ if(x===si) cand.push(j); }); var bin=cand[Math.floor(Math.random()*cand.length)],tx=(bin+.5)/BINS*100,u=(ensureOwners(),S.ballOwners.shift());
 S.queue--;busy=1;var token=++generation,chosen=S.slots[si],p={s:chosen.id,r:chosen.t,bin:bin,u:u,t:new Date().toISOString().slice(0,16)};S.pending=p;save();var fin=function(){if(token!==generation)return;busy=0;finishPending(p);paint();if(!OV)PX.confetti&&PX.confetti(null,30);};
 var ball=$('#gdBall'); if(RM||!ball){ fin(); return; } var btn=$('[data-act=drop]'); if(btn) btn.disabled=true; ball.hidden=false; var x=50,step=0;
 (function go(){if(token!==generation)return; if(step>ROWS){ setTimeout(fin,250); return; } var t=step/ROWS,jit=step&&step<ROWS?(Math.random()<.5?-1:1)*(100/BINS/2):0; x=50+(tx-50)*t+jit*(1-t); ball.style.left=x.toFixed(2)+'%'; ball.style.top=(step===ROWS?92:4+step*8.4).toFixed(1)+'%'; step++; setTimeout(go,130); })(); }
function setAuto(){ clearInterval(autoT); autoT=null; if(S.auto) autoT=setInterval(function(){ var r=Math.random(); gift(r<.7?'heart':r<.95?'candy':'rocket'); },1400); }
document.addEventListener('keydown',function(e){ if(!OV) return; if(e.key===' '){ e.preventDefault(); drop(); } else if(e.key==='Escape'){ OV=0; save(); paint(); } });
document.addEventListener('change',function(e){ var t=e.target,d=t.dataset; S.err=null;
 if(t.id==='gdAuto'){ S.auto=t.checked?1:0; setAuto(); }
 else if(t.id==='gdPer'){ var v=+t.value; if(!Number.isInteger(v)||!(v>=1&&v<=10000)) S.err='per'; else { S.per=v; var got=Math.floor(S.bank/v); addBalls(got,(S.feed[S.feed.length-1]||{u:'—'}).u); S.bank%=v; } }
 else if(d.t!=null){ var v2=t.value.trim(); if(!v2||Array.from(v2).length>12) S.err='txt'; else S.slots[+d.t].t=v2; }
 else if(d.w!=null){ S.slots[+d.w].w=+t.value; }
 else if(d.c!=null){ S.slots[+d.c].c=t.value; }
 else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-gift],[data-act],[data-rm]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.gift){ gift(d.gift); return; }
 if(d.act==='drop'){ drop(); return; }
 S.err=null;
 if(d.view){ S.view=d.view; }
 else if(d.act==='ov'){ OV=1; }
 else if(d.act==='ovx'){ OV=0; }
 else if(d.act==='add'){ if(S.slots.length>=8) S.err='max'; else S.slots.push({id:PX.uid('s'),t:L('新反应','New reaction'),w:2,c:PAL[S.slots.length%PAL.length]}); }
 else if(d.rm!=null){ if(S.slots.length<=2) S.err='min'; else { S.slots.splice(+d.rm,1); S.last=null; } }
 else if(d.act==='csv'){ PX.csv('pegdrop-history.csv',[[L('时间','Time'),L('反应','Reaction'),L('感谢','Thanks')]].concat(S.hist.map(function(h){ return [h.t.replace('T',' '),T(h.r),h.u]; }))); return; }
 else if(d.act==='clear'){ PX.confirm(L('清空记录？','Clear history?'),L('落珠记录会全部删除。','All drop records will be deleted.'),L('清空','Clear'),function(){ S.hist=[]; save(); paint(); },true); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('反应、币槽和记录回到示例。','Reactions, coin tube and history return to the sample.'),L('恢复','Restore'),function(){generation++;busy=0;S=st.reset();ensureOwners();setAuto();paint();},true); return; }
 else return; save(); paint(); });
ensureOwners();if(S.pending)finishPending(S.pending);HD.onLang(function(){S=st.s;paint();});setAuto();paint();
})();
