/* GuziLine — anime-merch (谷子) group buy drawn as a clothesline. One line per product set (e.g. 8 acrylic badges, one per character). Each slot is a badge pegged on the line; an unclaimed slot hangs empty. Organiser assigns a member to a slot; peg colour tracks payment: deposit (一补) paid / balance + shipping (二补) paid / overdue. Second-payment amounts are computed from actual landed cost split evenly. Release an overdue slot (confirm), mark paid, send reminder (simulated), export ledger CSV, restore demo. Payments simulated. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var COL=['#F06292','#64B5F6','#FFD54F','#81C784','#BA68C8','#FF8A65','#4DD0E1','#A1887F'];
function seed(){ return {cur:'s1',sel:null,s:[
 {id:'s1',n:['星轨学园 吧唧 8 款','Star Orbit Academy badges ×8'],price:28,ship:6.4,fee:3.2,c:['澄','Cheng','凛','Rin','葵','Aoi','朔','Saku','汐','Shio','柚','Yuzu','律','Ritsu','昴','Subaru'],sl:[{m:'@momo',p:2},{m:'@xiaolu',p:1},{m:'@yuki',p:1},{m:'',p:0},{m:'@aqi',p:1,od:1},{m:'@nana',p:2},{m:'',p:0},{m:'@xiaolu',p:1}]},
 {id:'s2',n:['海风乐队 立牌 4 款','Seabreeze Band standees ×4'],price:45,ship:4,fee:0,c:['主唱','Vocal','吉他','Guitar','贝斯','Bass','鼓手','Drums'],sl:[{m:'@yuki',p:1},{m:'',p:0},{m:'',p:0},{m:'@kiki',p:1}]}]}; }
var st=PX.store('guziline',seed,1),S=st.s; function save(){ st.save(); }
function T(v){ return Array.isArray(v)?L(v[0],v[1]):v; }
function cur(){ return S.s.filter(function(x){return x.id===S.cur;})[0]; }
function cn(s,i){ return L(s.c[i*2],s.c[i*2+1]); }
function shares(s){var indices=[];s.sl.forEach(function(x,i){if(x.m)indices.push(i);});var out=s.sl.map(function(){return 0;}),total=Math.round(s.ship*100)+Math.round(s.fee*100),base=indices.length?Math.floor(total/indices.length):0,extra=indices.length?total%indices.length:0;indices.forEach(function(i,k){out[i]=base+(k<extra?1:0);});return out;}
function initPaid(s){var due=shares(s);s.sl.forEach(function(x,i){if(x.m&&x.paid==null)x.paid=x.p===2?due[i]:0;});}
function reconcile(s){var due=shares(s);s.sl.forEach(function(x,i){if(!x.m)return;x.p=(x.paid||0)>=due[i]?2:1;if(x.p===2)delete x.od;});}
S.s.forEach(initPaid);
function bal(s,i){return (shares(s)[i==null?S.sel:i]||0)/100;}
function balanceRange(s){var a=shares(s).filter(function(_,i){return s.sl[i].m;});if(!a.length)return '0.00';var lo=Math.min.apply(null,a),hi=Math.max.apply(null,a);return (lo/100).toFixed(2)+(hi===lo?'':'–'+(hi/100).toFixed(2));}
var PS=[['未认领','Open'],['已付一补','Deposit paid'],['二补已清','Balance paid']];
function paint(){ var s=cur(),sel=s&&S.sel!=null?s.sl[S.sel]:null,b=s?bal(s):0,open=s?s.sl.filter(function(x){return !x.m;}).length:0;
 $('#app').innerHTML=PX.ribbon(L('成员与金额均为虚构；收款与提醒为模拟','Members and amounts are fictional; payments and reminders simulated'))
 +'<div class="gl-w"><header><h1>GuziLine</h1><span>'+L('谷子拼团 · 排位晾衣绳','Merch group buy · slot clothesline')+'</span></header>'
 +'<div class="gl-tabs">'+S.s.map(function(x){ return '<button class="gl-tab'+(x===s?' on':'')+'" data-s="'+x.id+'">'+esc(T(x.n))+'</button>'; }).join('')+'</div>'
 +(s?'<section class="gl-yard"><div class="gl-sum"><span>'+L('单价 ','Unit ')+'¥'+s.price+'</span><span>'+L('国际+国内运费 ','Shipping ')+'¥'+s.ship+'</span><span>'+L('手续费 ','Fees ')+'¥'+s.fee+'</span><b>'+L('二补每位 ','Balance each ')+'¥'+balanceRange(s)+'</b><em>'+(open?L('还差 '+open+' 个位置','still '+open+' open slot'+(open>1?'s':'')):L('已满员','Full'))+'</em></div>'
  +'<div class="gl-line"><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 Q50 9 100 2" fill="none" stroke="#6D4C41" stroke-width=".5"/></svg><div class="gl-pegs" style="--n:'+s.sl.length+'">'+s.sl.map(function(x,i){ var dip=Math.sin(Math.PI*(i+.5)/s.sl.length)*28; return '<button class="gl-slot p'+x.p+(x.od?' od':'')+(x.m?'':' empty')+(S.sel===i?' on':'')+'" data-i="'+i+'" style="--d:'+dip.toFixed(0)+'px;--c:'+COL[i%8]+'"><i class="gl-peg"></i><span class="gl-badge"><b>'+cn(s,i)+'</b></span><small data-noi18n>'+(x.m?esc(x.m):L('空位','open'))+'</small>'+(x.od?'<em>'+L('逾期','overdue')+'</em>':'')+'</button>'; }).join('')+'</div></div>'
  +'<div class="gl-legend"><span class="p0">'+L(PS[0][0],PS[0][1])+'</span><span class="p1">'+L(PS[1][0],PS[1][1])+'</span><span class="p2">'+L(PS[2][0],PS[2][1])+'</span><span class="od">'+L('二补逾期','Balance overdue')+'</span></div></section>'
  +'<div class="gl-g"><div class="gl-card">'+(sel?'<h2>'+cn(s,S.sel)+' · '+(sel.m?esc(sel.m):L('空位','Open slot'))+'</h2>'+(sel.m?'<p>'+L(PS[sel.p][0],PS[sel.p][1])+' · '+L('一补 ¥','Deposit ¥')+s.price+' · '+L('二补 ¥','Balance ¥')+b.toFixed(2)+' · '+L('已付二补 ¥','Balance paid ¥')+((sel.paid||0)/100).toFixed(2)+'</p><div class="gl-row">'+(sel.p<2?'<button class="gl-b" data-act="paid">'+L('标记二补已付','Mark balance paid')+'</button><button class="gl-b o" data-act="remind">'+L('发送二补提醒（模拟）','Send balance reminder (simulated)')+'</button>':'')+'<button class="gl-b o" data-act="od"'+(sel.p>=2?' disabled':'')+'>'+(sel.od?L('取消逾期','Clear overdue'):L('标记逾期','Mark overdue'))+'</button><button class="gl-b red" data-act="rel">'+L('释放此位置','Release slot')+'</button></div>'
   :'<form id="claim" class="gl-row"><input name="m" placeholder="'+L('成员昵称，如 @momo','Member handle, e.g. @momo')+'" maxlength="16"><label class="gl-ck"><input type="checkbox" name="dep"> '+L('已收一补 ¥'+s.price,'Deposit ¥'+s.price+' received')+'</label><button class="gl-b">'+L('分配','Assign')+'</button></form>'):'<p>'+L('点一个吧唧查看或分配位置','Tap a badge to view or assign the slot')+'</p>')+'</div>'
  +'<form id="cost" class="gl-card"><h2>'+L('录入实际费用（算二补）','Enter landed costs (for balance)')+'</h2><div class="gl-row"><label>'+L('运费 ¥','Shipping ¥')+'<input name="ship" type="number" step="0.1" min="0" value="'+s.ship+'"></label><label>'+L('手续费 ¥','Fees ¥')+'<input name="fee" type="number" step="0.1" min="0" value="'+s.fee+'"></label><button class="gl-b">'+L('重新分摊','Re-split')+'</button></div></form></div>':'')
 +'<div class="gl-row gl-foot"><button class="gl-b o" data-act="csv">'+L('导出账本 CSV','Export ledger CSV')+'</button><button class="gl-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(ev){ var f=ev.target,s=cur(); if(f.id==='claim'){ ev.preventDefault(); var m=f.m.value.trim(); if(!m){PX.toast(L('请填写成员昵称','Enter a member handle'));return;} if(!f.dep.checked){PX.toast(L('先确认已收一补再分配','Confirm the deposit before assigning'));return;} if(m[0]!=='@') m='@'+m; s.sl[S.sel]={m:m,p:1,paid:0};reconcile(s); save(); paint(); PX.toast(L('已分配','Assigned')); }
 if(f.id==='cost'){ ev.preventDefault(); var a=+f.ship.value,b=+f.fee.value; if(!(a>=0)||!(b>=0)||a>9999||b>9999){PX.toast(L('费用无效','Invalid amount'));return;} initPaid(s);s.ship=Math.round(a*100)/100; s.fee=Math.round(b*100)/100;reconcile(s); save(); paint(); PX.toast(L('二补已重新分摊','Balance re-split')); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-s],[data-i],[data-act]'); if(!b) return; var d=b.dataset,s=cur(),x=s&&S.sel!=null?s.sl[S.sel]:null;
 if(d.s){ S.cur=d.s; S.sel=null; }
 else if(d.i!=null){ S.sel=S.sel===+d.i?null:+d.i; }
 else if(d.act==='paid'){ x.paid=shares(s)[S.sel];x.p=2; delete x.od; PX.toast(L('二补已到账（模拟）','Balance received (simulated)')); }
 else if(d.act==='remind'){ PX.toast(L('已模拟提醒 '+x.m+'：二补 ¥'+bal(s).toFixed(2),'Simulated reminder to '+x.m+': balance ¥'+bal(s).toFixed(2))); return; }
 else if(d.act==='od'){if(x.p>=2)return; if(x.od) delete x.od; else x.od=1; }
 else if(d.act==='rel'){ PX.confirm(L('释放这个位置？','Release this slot?'),L(x.m+' 的位置将重新开放；一补是否退还请按团规线下处理。',x.m+'\'s slot reopens; handle any deposit refund per your group rules.'),L('释放','Release'),function(){ s.sl[S.sel]={m:'',p:0};reconcile(s); save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('拼团','Set'),L('款式','Item'),L('成员','Member'),L('状态','Status'),L('一补','Deposit'),L('二补','Balance'),L('逾期','Overdue'),L('已付二补','Balance paid'),L('待补/负数为应退','Remaining/negative refund')]]; S.s.forEach(function(q){ var bb=bal(q); q.sl.forEach(function(y,i){ rows.push([T(q.n),cn(q,i),y.m,L(PS[y.p][0],PS[y.p][1]),y.m?q.price:'',y.m?bal(q,i).toFixed(2):'',y.od?'Y':'',y.m?((y.paid||0)/100).toFixed(2):'',y.m?(bal(q,i)-(y.paid||0)/100).toFixed(2):'']); }); }); PX.csv('guziline-ledger.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('拼团与位置恢复为示例。','Sets and slots return to the sample.'),L('恢复','Restore'),function(){ S=st.reset();S.s.forEach(initPaid);save(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_guziline_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
