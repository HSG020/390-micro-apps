/* MirrorRoom (redo of Pulse) — a dance studio's class booking drawn as the studio itself: a mirror wall, numbered
   floor spots (capacity) and a barre by the door where the waitlist lines up. Weekly timetable on the left; pick a
   class to see the room. Book a spot with a class-pack credit, cancel ≥6h out for a refund (late cancel forfeits the
   credit), join the waitlist when full; a simulated drop-out promotes the first in line. Front-desk roster with
   check-in and CSV. Studio, students and credits are fictional; payments simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,D=864e5,H=36e5;
var NAMES=['Amy','Bo','Cici','Dan','Eva','Fei','Gigi','Hao','Ivy','Jun','Kiki','Lu','Mia','Nan'];
function base(){ var d=new Date(); d.setHours(0,0,0,0); return d.getTime(); }
function seed(){ var b=base(); function C(id,dy,h,n,lv,cap,taken){ return {id:id,t:b+dy*D+h*H,n:n,lv:lv,cap:cap,ppl:NAMES.slice(0,taken),wait:[],me:0,meW:0,chk:[]}; }
 var o={view:'room',sel:'c2',credits:3,cls:[C('c1',0,19,LL('爵士入门','Jazz basics'),1,10,6),C('c2',1,20,LL('韩舞','K-pop'),2,8,8),C('c3',1,18,LL('芭蕾把杆','Ballet barre'),1,12,5),C('c4',2,19,LL('街舞 Hip-hop','Hip-hop'),2,10,9),C('c5',3,20,LL('现代舞','Contemporary'),3,8,3),C('c6',4,19,LL('拉丁','Latin'),1,10,10)],err:null}; o.cls[1].wait=['Oli','Pan']; return o; }
var st=PX.store('mirrorroom',seed,1),S=st.s; function save(){ st.save(); }
var ERR={c:LL('课时卡余额不足，先充值（模拟）。','Not enough credits — top up first (simulated).')};
S.cls.forEach(function(c){c.chk=c.chk.map(function(p){return p==='我'||p==='Me'?'me':p;});});
function person(p){return p==='me'?L('我','Me'):p;}
function errP(){ return S.err?'<p class="mr-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function C(){ return S.cls.filter(function(c){ return c.id===S.sel; })[0]; }
function wd(t){ var d=new Date(t); return HD.lang==='en'?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]:'周'+'日一二三四五六'[d.getDay()]; }
function hm(t){ return new Date(t).toTimeString().slice(0,5); }
function used(c){ return c.ppl.length+(c.me?1:0); }
function room(c){ var spots=[]; for(var i=0;i<c.cap;i++){ var who=i<c.ppl.length?c.ppl[i]:(i===c.ppl.length&&c.me?'me':null); spots.push('<div class="mr-spot'+(who==='me'?' me':who?' on':'')+'"><span>'+(i+1)+'</span>'+(who?'<b>'+(who==='me'?L('我','Me'):esc(who))+'</b>':'')+'</div>'); }
 return '<div class="mr-room"><div class="mr-mirror"><span>'+L('镜 子','MIRROR')+'</span></div><div class="mr-floor" style="--c:'+Math.ceil(c.cap/2)+'">'+spots.join('')+'</div><div class="mr-door"><div class="mr-barre"></div><div class="mr-wl">'+(c.wait.length||c.meW?(c.wait.map(function(w){ return '<i title="'+esc(w)+'">'+esc(w)+'</i>'; }).join('')+(c.meW?'<i class="me">'+L('我','Me')+'</i>':'')):'<small>'+L('门口没人排队','No one waiting at the door')+'</small>')+'</div><small>'+L('把杆候补区','Barre waitlist')+'</small></div></div>'; }
function roomv(){ var c=C(),full=used(c)>=c.cap,left=(c.t-Date.now())/H;
 return '<div class="mr-main"><aside class="mr-card mr-tt"><h2>'+L('本周课表','This week')+'</h2>'+S.cls.map(function(x){ var u=used(x); return '<button class="mr-cl'+(x.id===S.sel?' on':'')+'" data-sel="'+x.id+'"><span class="d">'+wd(x.t)+'<b>'+hm(x.t)+'</b></span><span class="n">'+esc(T(x.n))+'<small>'+'●'.repeat(x.lv)+'○'.repeat(3-x.lv)+' · '+u+'/'+x.cap+(x.me?' · '+L('已约','booked'):x.meW?' · '+L('候补中','waitlisted'):'')+'</small></span></button>'; }).join('')+'</aside>'
 +'<section class="mr-card"><div class="mr-top"><h2>'+esc(T(c.n))+' · '+wd(c.t)+' '+hm(c.t)+'</h2><span class="mr-cap'+(full?' full':'')+'">'+used(c)+'/'+c.cap+'</span></div>'+room(c)
 +'<div class="mr-act">'+(c.me?'<button class="mr-b o" data-act="cancel">'+L('取消预约','Cancel booking')+'</button><span class="mr-mut">'+(left>=6?L('距上课 ≥6 小时，取消退回 1 课时','6 h+ to go — cancelling refunds 1 credit'):L('不足 6 小时，取消将扣课时','Under 6 h — cancelling forfeits the credit'))+'</span>':c.meW?'<button class="mr-b o" data-act="unwait">'+L('退出候补','Leave waitlist')+'</button>':full?'<button class="mr-b" data-act="wait">'+L('满员，去把杆候补','Full — join the barre waitlist')+'</button>':'<button class="mr-b" data-act="book">'+L('占一个位置（1 课时）','Take a spot (1 credit)')+'</button>')+'<button class="mr-lk" data-act="drop">'+L('模拟有人退课','Simulate a drop-out')+'</button></div>'+errP()+'</section>'
 +'<aside class="mr-card mr-pack"><h2>'+L('我的课时卡','My class pack')+'</h2><div class="mr-dots">'+(S.credits?Array.apply(null,Array(Math.min(S.credits,20))).map(function(){ return '<i></i>'; }).join(''):'<small>'+L('余额 0','Empty')+'</small>')+'</div><b class="mr-big">'+S.credits+'</b><button class="mr-b o" data-act="top">'+L('充 10 节（模拟）','Add 10 (simulated)')+'</button></aside></div>'; }
function roster(){ return '<div class="mr-main r"><section class="mr-card"><h2>'+L('前台点名册','Front-desk roster')+'</h2>'+S.cls.map(function(c){ var ppl=c.ppl.concat(c.me?['me']:[]); return '<div class="mr-ro"><h3>'+wd(c.t)+' '+hm(c.t)+' · '+esc(T(c.n))+' <small>'+c.chk.length+'/'+ppl.length+L(' 已到',' in')+'</small></h3>'+(ppl.length?'<div class="mr-chips">'+ppl.map(function(p){ var on=c.chk.indexOf(p)>=0; return '<button class="mr-chip'+(on?' on':'')+'" data-chk="'+c.id+'|'+esc(p)+'">'+(on?'✓ ':'')+esc(person(p))+'</button>'; }).join('')+'</div>':'<p class="mr-mut">'+L('暂无学员','No students yet')+'</p>')+(c.wait.length?'<p class="mr-mut">'+L('候补：','Waitlist: ')+c.wait.map(esc).join(', ')+'</p>':'')+'</div>'; }).join('')+'</section></div>'; }
function paint(){ var tabs=[['room',L('教室','Studio')],['roster',L('点名','Roster')]];
 $('#app').innerHTML=PX.ribbon(L('舞室、学员与课时均为虚构；支付为模拟','Studio, students and credits are fictional; payments simulated'))+'<div class="mr-wrap"><header class="mr-h"><div><h1>MirrorRoom</h1><p>'+L('推开门就看见：镜子前还剩几个位置','Open the door and see how many spots are left by the mirror')+'</p></div><nav class="mr-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='roster'?roster():roomv())+'<div class="mr-foot"><button class="mr-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="mr-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sel],[data-chk]'); if(!t||t.disabled) return; var d=t.dataset,c=C(); S.err=null;
 if(d.view) S.view=d.view; else if(d.sel) S.sel=d.sel;
 else if(d.chk){ var p=d.chk.split('|'),cc=S.cls.filter(function(x){ return x.id===p[0]; })[0],i=cc.chk.indexOf(p[1]); if(i>=0) cc.chk.splice(i,1); else cc.chk.push(p[1]); }
 else if(d.act==='book'){ if(S.credits<1) S.err='c'; else { S.credits--; c.me=1; PX.toast(L('已占位，扣 1 课时','Spot taken — 1 credit used')); } }
 else if(d.act==='cancel'){ var left=(c.t-Date.now())/H; c.me=0;c.chk=c.chk.filter(function(p){return p!=='me';}); if(left>=6){ S.credits++; PX.toast(L('已取消，退回 1 课时','Cancelled — 1 credit refunded')); } else PX.toast(L('迟取消，课时不退','Late cancel — credit not refunded')); promote(c); }
 else if(d.act==='wait'){ c.meW=1; PX.toast(L('已加入候补','On the waitlist')); }
 else if(d.act==='unwait') c.meW=0;
 else if(d.act==='drop'){ if(c.ppl.length){ var gone=c.ppl.pop();c.chk=c.chk.filter(function(p){return p!==gone;}); promote(c); PX.toast(L('有人退课，候补已递补','Someone dropped out — waitlist promoted')); } }
 else if(d.act==='top'){ S.credits+=10;S.cls.forEach(promote); PX.toast(L('已充值 10 节（模拟）','Added 10 credits (simulated)')); }
 else if(d.act==='csv'){ var rows=[[L('课程','Class'),L('时间','Time'),L('学员','Student'),L('状态','Status')]]; S.cls.forEach(function(x){ x.ppl.concat(x.me?['me']:[]).forEach(function(p){ rows.push([T(x.n),wd(x.t)+' '+hm(x.t),person(p),x.chk.indexOf(p)>=0?L('已到','checked in'):L('已约','booked')]); }); if(x.meW)rows.push([T(x.n),wd(x.t)+' '+hm(x.t),L('我','Me'),L('候补','waitlist')]); x.wait.forEach(function(p){ rows.push([T(x.n),wd(x.t)+' '+hm(x.t),p,L('候补','waitlist')]); }); }); PX.csv('mirrorroom.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('课表、预约和课时回到示例。','Timetable, bookings and credits return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
function promote(c){ if(used(c)>=c.cap) return; if(c.wait.length) c.ppl.push(c.wait.shift()); else if(c.meW){ if(S.credits>0){ c.meW=0; c.me=1; S.credits--; PX.toast(L('你从候补转正了！','You’ve been promoted from the waitlist!')); } } }
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
