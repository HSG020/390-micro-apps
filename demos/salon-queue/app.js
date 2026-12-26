/* NowServing — a barbershop ticket dispenser with an LED "now serving" board. Walk-ins take a numbered ticket for a
   service; each chair calls the next ticket, finishes, or marks a no-show. Estimated wait is computed from what the
   chairs are still doing plus the queue ahead, so customers can step out instead of standing by the door.
   Fictional shop and customers; no SMS, WeChat or speaker is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SV={cut:{n:LL('剪发','Haircut'),m:25,c:'A'},wash:{n:LL('洗剪吹','Wash, cut & blow-dry'),m:40,c:'B'},dye:{n:LL('染烫','Colour / perm'),m:120,c:'C'}};
function seed(){ return {no:{A:13,B:6,C:3},err:null,draft:null,served:9,left:1,
 chairs:[{id:'c1',n:LL('1 号椅 · 阿杰','Chair 1 · Jay'),tk:{id:'t0',no:'A012',nm:LL('周先生','Mr Zhou'),sv:'cut'},rem:10},{id:'c2',n:LL('2 号椅 · 小雨','Chair 2 · Rain'),tk:{id:'t9',no:'C002',nm:LL('林女士','Ms Lin'),sv:'dye'},rem:70},{id:'c3',n:LL('3 号椅 · 老马','Chair 3 · Ma'),tk:null,rem:0}],
 q:[{id:'t1',no:'A013',nm:LL('陈同学','Chen'),sv:'cut',t:Date.now()-18*6e4},{id:'t2',no:'B006',nm:LL('黄女士','Ms Huang'),sv:'wash',t:Date.now()-11*6e4},{id:'t3',no:'C003',nm:LL('吴女士','Ms Wu'),sv:'dye',t:Date.now()-4*6e4}],
 miss:[],log:[{no:'C002',ev:'call',ch:LL('2 号椅 · 小雨','Chair 2 · Rain'),t:Date.now()-50*6e4},{no:'A011',ev:'done',t:Date.now()-16*6e4},{no:'A012',ev:'call',ch:LL('1 号椅 · 阿杰','Chair 1 · Jay'),t:Date.now()-15*6e4}]}; }
var st=PX.store('nowserving',seed,2),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function sv(k){ return SV[k]||SV.cut; }
/* simulate chairs: each queue ticket goes to the chair that frees up first */
function waits(){ var fr=S.chairs.map(function(c){ return c.tk?c.rem:0; }),out={};
 S.q.forEach(function(k){ var i=fr.indexOf(Math.min.apply(null,fr)); out[k.id]=fr[i]; fr[i]+=sv(k.sv).m; });
 out._next=Math.min.apply(null,fr); return out; }
function led(){ var c=S.chairs.filter(function(c){ return c.tk; }),last=S.log.filter(function(l){ return l.ev==='call'; }).slice(-1)[0];
 return '<div class="jh-led" role="status" aria-live="polite"><div class="jh-led-l"><small>'+L('请','Now serving')+'</small><b>'+(last?esc(last.no):'—')+'</b></div><div class="jh-led-r">'+(last?L('到 '+esc(tx(last.ch))+' 就座','please go to '+esc(tx(last.ch))):L('等待叫号','Waiting for the first call'))+'</div></div>'; }
function paint(){ var w=waits(),dr=S.draft||{},ql=S.q.length;
 $('#app').innerHTML=PX.ribbon(L('门店与顾客为虚构示例；没有连接短信、微信或叫号喇叭','Shop and customers are fictional; no SMS, WeChat or speaker is connected'))+'<div class="jh-wrap"><header class="jh-h"><h1>NowServing</h1><p>'+L('周末门口站一排人，谁也不知道还要等多久。取一张号，看大屏叫号和预计等待，先去隔壁喝杯奶茶','On a Saturday nobody by the door knows how long the wait is. Take a ticket, watch the board and the estimate, and go grab a drink meanwhile')+'</p></header>'
 +led()
 +'<div class="jh-kpi"><div><b>'+ql+'</b><span>'+L('排队中','In queue')+'</span></div><div><b>'+w._next+' '+L('分','min')+'</b><span>'+L('现在取号约等','Wait if you join now')+'</span></div><div><b>'+S.served+'</b><span>'+L('今日已服务','Served today')+'</span></div><div><b>'+(S.left+S.miss.length)+'</b><span>'+L('过号 / 离开','No-shows / left')+'</span></div></div>'
 +(ql>6?'<p class="jh-warn" role="alert">'+L('前面已有 '+ql+' 人：排队超过 6 人时，大约七成顾客会中途放弃。可以考虑临时加一位师傅。','Already '+ql+' ahead: past six in line, about seven in ten walk-ins give up. Consider adding a barber for the rush.')+'</p>':'')
 +'<div class="jh-main"><section class="jh-card jh-disp"><h2>'+L('取号机','Ticket dispenser')+'</h2><form id="tf" class="jh-form" novalidate><label>'+L('称呼','Name')+'<input id="t-n" maxlength="16" value="'+esc(dr.n||'')+'" placeholder="'+L('如 王先生','e.g. Mr Wang')+'"></label><fieldset class="jh-sv"><legend>'+L('服务','Service')+'</legend>'
 +Object.keys(SV).map(function(k){ return '<label class="jh-rad"><input type="radio" name="sv" value="'+k+'"'+((dr.sv||'cut')===k?' checked':'')+'><span>'+SV[k].c+' · '+T(SV[k].n)+' <small>'+SV[k].m+L(' 分钟',' min')+'</small></span></label>'; }).join('')+'</fieldset><button class="jh-b">'+L('出票','Print ticket')+'</button></form>'+(S.err?'<p class="jh-err" role="alert">'+T(S.err)+'</p>':'')
 +(S.lastTk?'<div class="jh-tk" aria-label="ticket"><small>NowServing</small><b>'+esc(S.lastTk.no)+'</b><span>'+esc(tx(S.lastTk.nm))+' · '+T(sv(S.lastTk.sv).n)+'</span><span>'+L('前面 '+S.lastTk.ah+' 人 · 约 '+S.lastTk.w+' 分钟','Ahead: '+S.lastTk.ah+' · about '+S.lastTk.w+' min')+'</span></div>':'')+'</section>'
 +'<section class="jh-card"><h2>'+L('椅位','Chairs')+'</h2><div class="jh-chairs">'+S.chairs.map(function(c){ return '<div class="jh-ch'+(c.tk?' busy':'')+'"><b>'+esc(tx(c.n))+'</b>'+(c.tk?'<span class="jh-no">'+esc(c.tk.no)+'</span><span>'+esc(tx(c.tk.nm))+' · '+T(sv(c.tk.sv).n)+'</span><span>'+L('约剩 '+c.rem+' 分钟','About '+c.rem+' min left')+'</span><div class="jh-row"><button class="jh-b s" data-done="'+c.id+'">'+L('完成','Done')+'</button><button class="jh-lk" data-miss="'+c.id+'">'+L('过号','No-show')+'</button></div>':'<span class="jh-free">'+L('空闲','Free')+'</span><button class="jh-b s" data-call="'+c.id+'"'+(ql?'':' disabled')+'>'+L('叫下一位','Call next')+'</button>')+'</div>'; }).join('')+'</div><button class="jh-b o" data-act="tick">'+L('时间快进 10 分钟','Skip ahead 10 min')+'</button></section>'
 +'<section class="jh-card"><h2>'+L('排队','Queue')+'</h2>'+(ql?'<ol class="jh-q">'+S.q.map(function(k,i){ return '<li><b>'+esc(k.no)+'</b><span>'+esc(tx(k.nm))+' · '+T(sv(k.sv).n)+'</span><small>'+L('约 '+w[k.id]+' 分钟','~'+w[k.id]+' min')+'</small><button class="jh-lk" data-cancel="'+k.id+'" aria-label="'+L('取消','Cancel')+' '+esc(k.no)+'">'+L('取消','Cancel')+'</button></li>'; }).join('')+'</ol>':'<p class="jh-empty">'+L('没人排队，来了直接坐。','No one waiting — walk right in.')+'</p>')
 +'<h2>'+L('过号','Missed')+'</h2>'+(S.miss.length?'<ul class="jh-q">'+S.miss.map(function(k){ return '<li><b>'+esc(k.no)+'</b><span>'+esc(tx(k.nm))+'</span><button class="jh-b s" data-back="'+k.id+'">'+L('重新排到队尾','Re-queue at the back')+'</button></li>'; }).join('')+'</ul>':'<p class="jh-empty">'+L('没有过号的票。','No missed tickets.')+'</p>')+'</section></div>'
 +'<section class="jh-card"><h2>'+L('叫号记录','Call log')+'</h2>'+(S.log.length?'<ul class="jh-log">'+S.log.slice(-8).reverse().map(function(l){ return '<li><b>'+esc(l.no)+'</b><span>'+({call:L('叫号','Called'),done:L('完成','Done'),miss:L('过号','No-show'),cancel:L('取消','Cancelled'),back:L('重新排队','Re-queued')})[l.ev]+(l.ch?' · '+esc(tx(l.ch)):'')+'</span><small>'+PX.time(l.t)+'</small></li>'; }).join('')+'</ul>':'<p class="jh-empty">'+L('今天还没叫过号。','No calls yet today.')+'</p>')+'</section>'
 +'<div class="jh-foot"><button class="jh-b o" data-act="csv">'+L('导出今日 CSV','Export today CSV')+'</button><button class="jh-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function find(a,id){ return a.filter(function(x){ return x.id===id; })[0]; }
function chair(id){ return find(S.chairs,id); }
document.addEventListener('submit',function(e){ if(e.target.id!=='tf') return; e.preventDefault(); var n=$('#t-n').value.trim(),r=document.querySelector('input[name=sv]:checked'),k=r?r.value:'cut'; S.draft={n:n,sv:k};
 if(!n) S.err=LL('请留个称呼，叫号时好找人','Leave a name so we can find you when called');
 else if(S.q.concat(S.miss).some(function(x){ return tx(x.nm)===n; })) S.err=LL('这个称呼已经在排队了','That name is already in the queue');
 else if(S.q.length>=12) S.err=LL('今天号已取满（12 人），请改天或预约','The queue is full (12) — please come back another time');
 else { var w=waits(),c=sv(k).c; S.no[c]=(S.no[c]||0)+1; var no=c+('00'+S.no[c]).slice(-3),tk={id:PX.uid('t'),no:no,nm:n,sv:k,t:Date.now()}; S.lastTk={no:no,nm:n,sv:k,ah:S.q.length,w:w._next}; S.q.push(tk); S.err=null; S.draft=null; PX.toast(L('已出票 ','Ticket ')+no); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-call],[data-done],[data-miss],[data-cancel],[data-back]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.call){ var c=chair(d.call),k=S.q.shift(); if(!k) return; c.tk=k; c.rem=sv(k.sv).m; S.log.push({no:k.no,ev:'call',ch:c.n,t:Date.now()}); PX.toast(L('请 '+k.no+' 到 '+tx(c.n),'Now serving '+k.no+' at '+tx(c.n))); }
 else if(d.done){ var c2=chair(d.done); S.log.push({no:c2.tk.no,ev:'done',t:Date.now()}); S.served++; c2.tk=null; c2.rem=0; }
 else if(d.miss){ var c3=chair(d.miss),k3=c3.tk; PX.confirm(L('标记过号？','Mark as no-show?'),L(esc(k3.no)+' · '+esc(tx(k3.nm))+' 没来，椅位空出来。',esc(k3.no)+' · '+esc(tx(k3.nm))+' did not show; the chair is freed.'),L('过号','No-show'),function(){ S.miss.push(k3); S.log.push({no:k3.no,ev:'miss',t:Date.now()}); c3.tk=null; c3.rem=0; save(); paint(); }); return; }
 else if(d.cancel){ var k4=find(S.q,d.cancel); PX.confirm(L('取消这张号？','Cancel this ticket?'),esc(k4.no)+' · '+esc(tx(k4.nm)),L('取消号','Cancel ticket'),function(){ S.q=S.q.filter(function(x){ return x!==k4; }); S.left++; S.log.push({no:k4.no,ev:'cancel',t:Date.now()}); save(); paint(); },true); return; }
 else if(d.back){ if(S.q.length>=12){ PX.toast(L('队列已满（12 人）','Queue is full (12)')); return; } var k5=find(S.miss,d.back); S.miss=S.miss.filter(function(x){ return x!==k5; }); S.q.push(k5); S.log.push({no:k5.no,ev:'back',t:Date.now()}); }
 else if(d.act==='tick'){ S.chairs.forEach(function(c){ if(c.tk) c.rem=Math.max(0,c.rem-10); }); PX.toast(L('过去了 10 分钟','10 minutes later')); }
 else if(d.act==='csv'){ var rows=[[L('号码','Ticket'),L('称呼','Name'),L('服务','Service'),L('状态','Status'),L('预计等待(分)','Est. wait (min)')]],w=waits(); S.chairs.forEach(function(c){ if(c.tk) rows.push([c.tk.no,tx(c.tk.nm),T(sv(c.tk.sv).n),L('服务中','In chair'),0]); }); S.q.forEach(function(k){ rows.push([k.no,tx(k.nm),T(sv(k.sv).n),L('排队','Waiting'),w[k.id]]); }); S.miss.forEach(function(k){ rows.push([k.no,tx(k.nm),T(sv(k.sv).n),L('过号','Missed'),'']); }); rows.push([]); rows.push([L('号码','Ticket'),L('记录','Event'),L('椅位','Chair'),L('时间','Time'),'']); S.log.forEach(function(l){ rows.push([l.no,({call:L('叫号','Called'),done:L('完成','Done'),miss:L('过号','No-show'),cancel:L('取消','Cancelled'),back:L('重新排队','Re-queued')})[l.ev],l.ch?tx(l.ch):'',PX.date(l.t)+' '+PX.time(l.t),'']); }); PX.csv('nowserving-queue.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('排队、椅位和叫号记录回到示例。','Queue, chairs and the call log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; S.err=null; S.draft=null; paint(); }); paint();
})();
