/* VisitorBay — a top-down visitor car park for a housing estate. Residents book a bay for a guest's plate and time
   window; the guard marks arrival and departure. Bays past their end time flash, each flat has a monthly free-hours
   allowance, and the clock can be moved on. Fictional estate, plates and flats; no barrier, camera or payment is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,CAP=12;
function seed(){ return {now:14,err:null,draft:null,sel:null,
 bays:['V1','V2','V3','V4','V5','V6','V7','V8'],
 bk:[{id:'k1',bay:'V1',pl:LL('浙A·7K21Q','ZJ A·7K21Q'),fl:'3-1202',s:12,e:16,st:'in',who:LL('岳母来送菜','Mother-in-law dropping food')},{id:'k2',bay:'V3',pl:LL('沪B·52M90','SH B·52M90'),fl:'5-0601',s:9,e:13,st:'in',who:LL('装修师傅','Renovation worker')},{id:'k3',bay:'V6',pl:LL('苏E·3Q8L7','JS E·3Q8L7'),fl:'2-0303',s:15,e:18,st:'wait',who:LL('朋友聚餐','Friends for dinner')}],
 used:{'3-1202':6,'5-0601':11,'2-0303':2},log:[{pl:LL('浙A·0P311','ZJ A·0P311'),ev:'out',t:LL('11:00','11:00')}]}; }
var st=PX.store('visitorbay',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function hh(h){ return ('0'+h).slice(-2)+':00'; }
function plate(p){ return (typeof p==='string'?p:p.zh).replace(/[·\s]/g,'').toUpperCase(); }
function on(b){ return S.bk.filter(function(k){ return k.bay===b&&(k.st==='in'||k.st==='wait'); }).sort(function(a,b){ return (a.st==='in'?-1:0)-(b.st==='in'?-1:0)||a.s-b.s; })[0]; }
function late(k){ return k.st==='in'&&S.now>=k.e; }
function bay(b){ var k=on(b),c=k?(late(k)?'late':k.st):'free';
 return '<button class="cz-bay '+c+(S.sel===b?' sel':'')+'" data-bay="'+b+'" aria-label="'+b+' '+(k?esc(tx(k.pl)):L('空闲','free'))+'"><span class="cz-no">'+b+'</span>'+(k?(k.st==='in'?'<svg viewBox="0 0 40 70" aria-hidden="true"><rect x="4" y="4" width="32" height="62" rx="9" fill="'+(late(k)?'#E63946':'#457B9D')+'"/><rect x="9" y="14" width="22" height="14" rx="3" fill="#A8DADC"/><rect x="9" y="44" width="22" height="10" rx="3" fill="#A8DADC"/></svg>':'<span class="cz-res">'+L('已预约','Booked')+'</span>')+'<b>'+esc(tx(k.pl))+'</b><small>'+hh(k.s)+'–'+hh(k.e)+'</small>':'<span class="cz-free">P</span>')+'</button>'; }
function paint(){ var dr=S.draft||{},act=S.bk.filter(function(k){ return k.st==='in'||k.st==='wait'; }),lt=S.bk.filter(late),k=S.sel&&on(S.sel);
 $('#app').innerHTML=PX.ribbon(L('小区、车牌与房号为虚构示例；没有连接道闸、摄像头或缴费','Estate, plates and flats are fictional; no barrier, camera or payment is connected'))+'<div class="cz-wrap"><header class="cz-h"><h1>VisitorBay</h1><p>'+L('亲戚来了没地方停，访客车位又被外来车一停一整天。业主先给客人订一个格、一段时间，保安按单放行，超时一眼看到','Family visits and there is nowhere to park, while outside cars sit in the visitor bays all day. Residents book a bay and a time slot for their guest, the guard lets them in by booking, and overstays stand out')+'</p></header>'
 +'<div class="cz-kpi"><div><b>'+hh(S.now)+'</b><span>'+L('现在','Now')+'</span></div><div><b>'+(S.bays.length-new Set(act.map(function(k){ return k.bay; })).size)+' / '+S.bays.length+'</b><span>'+L('空闲车位','Free bays')+'</span></div><div><b>'+act.length+'</b><span>'+L('在场 + 待到','Parked + expected')+'</span></div><div class="'+(lt.length?'bad':'')+'"><b>'+lt.length+'</b><span>'+L('超时未走','Overstaying')+'</span></div></div>'
 +'<div class="cz-main"><section class="cz-lot"><div class="cz-gate">'+L('入口 · 道闸','Entrance · barrier')+'</div><div class="cz-row">'+S.bays.slice(0,4).map(bay).join('')+'</div><div class="cz-lane">'+L('车道 →','Lane →')+'</div><div class="cz-row">'+S.bays.slice(4).map(bay).join('')+'</div><div class="cz-ctl"><button class="cz-b o" data-act="t1">'+L('时间 +1 小时','Clock +1 hour')+'</button><span class="cz-leg"><i class="free"></i>'+L('空','Free')+' <i class="wait"></i>'+L('已预约','Booked')+' <i class="in"></i>'+L('在场','Parked')+' <i class="late"></i>'+L('超时','Overstay')+'</span></div></section>'
 +'<div class="cz-side">'+(k?'<section class="cz-card cz-det"><h2>'+S.sel+' · '+esc(tx(k.pl))+'</h2><p>'+L('房号 ','Flat ')+esc(k.fl)+' · '+esc(tx(k.who))+'</p><p>'+hh(k.s)+'–'+hh(k.e)+(late(k)?' · <em>'+L('已超时 '+(S.now-k.e)+' 小时','Over by '+(S.now-k.e)+' h')+'</em>':'')+'</p><div class="cz-row2">'+(k.st==='wait'?'<button class="cz-b" data-in="'+k.id+'">'+L('到了，放行','Arrived — let in')+'</button><button class="cz-lk" data-no="'+k.id+'">'+L('没来，取消','No-show — cancel')+'</button>':'<button class="cz-b" data-out="'+k.id+'">'+L('已离场','Left')+'</button>')+'<button class="cz-lk" data-act="unsel">'+L('收起','Close')+'</button></div></section>':'')
 +'<section class="cz-card"><h2>'+L('给客人订车位','Book for a guest')+'</h2><form id="bf" class="cz-form" novalidate><div class="cz-2"><label>'+L('车牌','Plate')+'<input id="b-p" maxlength="10" value="'+esc(dr.p||'')+'" placeholder="'+L('浙A·12345','AB 12345')+'"></label><label>'+L('房号','Flat')+'<input id="b-f" maxlength="7" value="'+esc(dr.f||'')+'" placeholder="3-1202"></label></div><div class="cz-2"><label>'+L('几点到','Arrive at')+'<select id="b-s">'+[8,9,10,11,12,13,14,15,16,17,18,19,20,21].map(function(h){ return '<option value="'+h+'"'+((+dr.s||Math.max(S.now,8))===h?' selected':'')+'>'+hh(h)+'</option>'; }).join('')+'</select></label><label>'+L('停几小时','Hours')+'<input id="b-h" inputmode="numeric" maxlength="2" value="'+esc(dr.h||'3')+'"></label></div><label>'+L('来做什么（选填）','Purpose (optional)')+'<input id="b-w" maxlength="20" value="'+esc(dr.w||'')+'"></label><button class="cz-b">'+L('订一个格','Book a bay')+'</button></form>'+(S.err?'<p class="cz-err" role="alert">'+T(S.err)+'</p>':'')+'<p class="cz-note">'+L('每户每月免费 '+CAP+' 小时，超出由物业另行处理。','Each flat gets '+CAP+' free hours a month; beyond that the management office decides.')+'</p></section>'
 +'<section class="cz-card"><h2>'+L('本月已用（小时）','Used this month (hours)')+'</h2>'+(Object.keys(S.used).length?'<ul class="cz-list">'+Object.keys(S.used).map(function(f){ var u=S.used[f]; return '<li><span>'+esc(f)+'</span><span class="cz-bar"><i style="width:'+Math.min(100,u/CAP*100)+'%" class="'+(u>=CAP?'full':'')+'"></i></span><b>'+u+' / '+CAP+'</b></li>'; }).join('')+'</ul>':'<p class="cz-empty">'+L('本月还没有人用。','Nobody has used any yet.')+'</p>')+'</section></div></div>'
 +'<section class="cz-card"><h2>'+L('进出记录','Gate log')+'</h2>'+(S.log.length?'<ul class="cz-list">'+S.log.slice(-8).reverse().map(function(l){ return '<li><b>'+esc(tx(l.pl))+'</b><span>'+({in:L('入场','in'),out:L('离场','out'),no:L('未到，取消','no-show')})[l.ev]+'</span><small>'+esc(tx(l.t))+'</small></li>'; }).join('')+'</ul>':'<p class="cz-empty">'+L('今天还没有进出。','No movements yet today.')+'</p>')+'</section>'
 +'<div class="cz-foot"><button class="cz-b o" data-act="csv">'+L('导出预约 CSV','Export bookings CSV')+'</button><button class="cz-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function bk(id){ return S.bk.filter(function(k){ return k.id===id; })[0]; }
function free(s,e){ return S.bays.filter(function(b){ return !S.bk.some(function(k){ return k.bay===b&&(k.st==='in'||k.st==='wait')&&((s<k.e&&k.s<e)||(k.st==='in'&&k.e<=S.now)); }); })[0]; }
document.addEventListener('submit',function(e){ if(e.target.id!=='bf') return; e.preventDefault(); var p=$('#b-p').value.trim().toUpperCase(),f=$('#b-f').value.trim(),s=+$('#b-s').value,h=$('#b-h').value.trim(),w=$('#b-w').value.trim(); S.draft={p:p,f:f,s:s,h:h,w:w};
 var u=S.used[f]||0;
 if(p.replace(/[·\s]/g,'').length<5) S.err=LL('车牌至少 5 位','Plate needs at least 5 characters');
 else if(!/^\d{1,2}-\d{3,4}$/.test(f)) S.err=LL('房号格式如 3-1202','Flat looks like 3-1202');
 else if(!/^\d+$/.test(h)||+h<1||+h>12) S.err=LL('停 1 到 12 小时','Park for 1 to 12 hours');
 else if(s+ +h>24) S.err=LL('当日预约不能超过 24:00','Daily bookings must end by 24:00');
 else if(s<S.now) S.err=LL('到达时间已经过了','That arrival time has passed');
 else if(S.bk.some(function(k){ return plate(k.pl)===plate(p)&&(k.st==='in'||k.st==='wait'); })) S.err=LL('这辆车已经有预约了','That plate already has a booking');
 else if(u+ +h>CAP) S.err=LL('本户本月只剩 '+(CAP-u)+' 小时','This flat has only '+(CAP-u)+' hours left this month');
 else { var b=free(s,s+ +h); if(!b) S.err=LL('这个时段车位订满了，换个时间','No bay free in that slot — try another time'); else { S.bk.push({id:PX.uid('k'),bay:b,pl:p,fl:f,s:s,e:s+ +h,st:'wait',who:w||'—'}); S.used[f]=u+ +h; S.sel=b; S.err=null; S.draft=null; PX.toast(L('已订 ','Booked ')+b); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-bay],[data-in],[data-out],[data-no]'); if(!b) return; var d=b.dataset;
 if(d.bay){ S.sel=on(d.bay)?d.bay:null; if(!S.sel){ PX.toast(L(d.bay+' 空着',d.bay+' is free')); return; } }
 else if(d.act==='unsel'){ S.sel=null; }
 else if(d['in']){ var k=bk(d['in']); if(S.now<k.s||S.now>=k.e||S.bk.some(function(other){ return other.id!==k.id&&other.bay===k.bay&&other.st==='in'; })){ S.err=LL('尚未到预约时间、预约已过期或车位仍被占用','Not yet due, booking expired, or bay still occupied'); paint(); return; } k.st='in'; S.log.push({pl:k.pl,ev:'in',t:hh(S.now)}); }
 else if(d.out){ var k2=bk(d.out); k2.st='out'; S.sel=null; S.log.push({pl:k2.pl,ev:'out',t:hh(S.now)}); PX.toast(L('已离场','Left')); }
 else if(d.no){ var k3=bk(d.no); PX.confirm(L('取消这个预约？','Cancel this booking?'),esc(tx(k3.pl))+' · '+esc(k3.fl),L('取消预约','Cancel booking'),function(){ k3.st='no'; S.used[k3.fl]=Math.max(0,(S.used[k3.fl]||0)-(k3.e-k3.s)); S.sel=null; S.log.push({pl:k3.pl,ev:'no',t:hh(S.now)}); save(); paint(); },true); return; }
 else if(d.act==='t1'){ if(S.now>=23){ PX.toast(L('今天到头了','End of day')); return; } S.now++; }
 else if(d.act==='csv'){ var rows=[[L('车位','Bay'),L('车牌','Plate'),L('房号','Flat'),L('开始','Start'),L('结束','End'),L('状态','Status'),L('事由','Purpose')]]; S.bk.forEach(function(k){ rows.push([k.bay,tx(k.pl),k.fl,hh(k.s),hh(k.e),({wait:L('待到','expected'),in:late(k)?L('超时','overstay'):L('在场','parked'),out:L('已离场','left'),no:L('取消','cancelled')})[k.st],tx(k.who)]); }); PX.csv('visitorbay-bookings.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('车位、预约和记录回到示例。','Bays, bookings and the log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; S.err=null; S.draft=null; paint(); }); paint();
})();
