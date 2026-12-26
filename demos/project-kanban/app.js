/* RoomByRoom — a renovation foreman's board drawn as the flat's floor plan. Every room carries the trade sequence demolition → plumbing & wiring → tiling → carpentry → painting → fittings. A trade can only start in a room once the previous stage is done, and plumbing & wiring must pass its inspection before tiling may start. Issues (e.g. hollow tiles) block the room's current stage until resolved. The dispatch panel lists, per trade, the rooms that are ready for them today, so the foreman can send crews where work can actually happen. Next day, filters, CSV. Site, rooms and crews are fictional. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var ST=['demo','mep','tile','carp','paint','fit'];
function SN(k){ return {demo:L('拆改','Demolition'),mep:L('水电','Plumbing & wiring'),tile:L('泥瓦','Tiling'),carp:L('木工','Carpentry'),paint:L('油漆','Painting'),fit:L('安装','Fittings')}[k]; }
var CREW={demo:{zh:'老周拆改队',en:'Zhou demolition'},mep:{zh:'小林水电',en:'Lin plumbing & wiring'},tile:{zh:'陈师傅泥瓦',en:'Chen tiling'},carp:{zh:'王木工',en:'Wang carpentry'},paint:{zh:'赵油漆',en:'Zhao painting'},fit:{zh:'安装组',en:'Fitting crew'}};
var ROOMS=[['lr',{zh:'客厅',en:'Living room'},'1/1/3/3'],['kit',{zh:'厨房',en:'Kitchen'},'1/3/2/4'],['bath',{zh:'卫生间',en:'Bathroom'},'2/3/3/4'],['mb',{zh:'主卧',en:'Main bedroom'},'3/1/4/2'],['sb',{zh:'次卧',en:'Second bedroom'},'3/2/4/3'],['bal',{zh:'阳台',en:'Balcony'},'3/3/4/4']];
function R(done,doing,insp,iss){ return {done:done,doing:doing||'',insp:insp||0,iss:iss||[]}; }
function seed(){ return {day:12,sel:'bath',err:null,r:{lr:R(2,'tile',1),kit:R(1,'mep',0),bath:R(2,'',0,[]),mb:R(3,'carp',1),sb:R(1,'',0),bal:R(4,'',1,[{id:'i1',t:{zh:'墙面有一处空鼓',en:'Hollow spot on the wall'}}])}}; }
var st=PX.store('roombyroom',seed,1),S=st.s; function save(){ st.save(); }
function next(r){ return r.done<ST.length?ST[r.done]:null; }
function block(r){ var n=next(r); if(!n) return null; if(r.iss.length) return 'iss'; if(n==='tile'&&!r.insp) return 'insp'; return null; }
function BL(k){ return {iss:L('有未解决的问题','Unresolved issue'),insp:L('水电还没验收','Plumbing & wiring not inspected')}[k]; }
function errText(){ return {blk:L('这间现在不能开工：','This room can’t start: ')+BL(S.errk||'iss'),empty:L('问题描述不能为空','Describe the issue'),busy:L('这个工种今天已经派去别的房间了','That crew is already sent to another room today')}[S.err]||''; }
function busy(k){ return Object.keys(S.r).some(function(id){ return S.r[id].doing===k; }); }
function room(rm){ var id=rm[0],r=S.r[id],n=next(r),b=block(r),pct=Math.round(r.done/ST.length*100);
 return '<button class="rr-room'+(S.sel===id?' sel':'')+(b?' blk':'')+(n?'':' fin')+'" data-room="'+id+'" style="grid-area:'+rm[2]+'"><b>'+tx(rm[1])+'</b><div class="rr-steps">'+ST.map(function(k,i){ return '<i class="'+(i<r.done?'d':r.doing===k?'w':'')+'" title="'+SN(k)+'"></i>'; }).join('')+'</div><span>'+(n?(r.doing?L('施工中：','In progress: ')+SN(r.doing):L('下一步：','Next: ')+SN(n)):L('全部完工','All done'))+'</span>'+(b?'<em>⚠ '+BL(b)+'</em>':'')+'<small>'+pct+'%</small></button>'; }
function paint(){ var r=S.r[S.sel],rm=ROOMS.filter(function(x){return x[0]===S.sel;})[0],n=next(r),b=block(r);
 var disp=ST.map(function(k){ var ready=ROOMS.filter(function(x){ var q=S.r[x[0]]; return next(q)===k&&!block(q)&&!q.doing; }),at=ROOMS.filter(function(x){return S.r[x[0]].doing===k;})[0];
  return '<li><b>'+tx(CREW[k])+'</b><span>'+SN(k)+'</span><p>'+(at?L('今天在 ','Today: ')+tx(at[1]):ready.length?L('可去：','Ready: ')+ready.map(function(x){return tx(x[1]);}).join(L('、',', ')):L('暂时没活','No room ready'))+'</p></li>'; }).join('');
 var det='<h2>'+tx(rm[1])+'</h2><ol class="rr-seq">'+ST.map(function(k,i){ return '<li class="'+(i<r.done?'d':r.doing===k?'w':i===r.done?'n':'')+'">'+SN(k)+(k==='mep'&&i<r.done?' · '+(r.insp?L('已验收','inspected'):L('未验收','not inspected')):'')+'</li>'; }).join('')+'</ol>'
  +(S.err?'<p class="rr-err" role="alert">'+errText()+'</p>':'')+'<div class="rr-btns">'+(n&&!r.doing?'<button class="rr-b" data-act="start">'+L('派 ','Send ')+tx(CREW[n])+L(' 开工',' in')+'</button>':'')+(r.doing?'<button class="rr-b" data-act="finish">'+SN(r.doing)+L(' 完工',' finished')+'</button>':'')+(r.done>1&&!r.insp?'<button class="rr-b o" data-act="insp">'+L('水电验收通过（模拟打压测试）','Pass plumbing & wiring inspection (simulated pressure test)')+'</button>':'')+'</div>'
  +'<h3>'+L('问题','Issues')+'</h3>'+(r.iss.length?'<ul class="rr-iss">'+r.iss.map(function(i){ return '<li>'+PX.esc(tx(i.t))+'<button class="rr-b o sm" data-fix="'+i.id+'">'+L('已解决','Resolved')+'</button></li>'; }).join('')+'</ul>':'<p class="rr-mut">'+L('没有问题。','No issues.')+'</p>')+'<div class="rr-row"><input id="rI" maxlength="40" placeholder="'+L('记录问题，如：插座位置不对','Log an issue, e.g. socket in the wrong place')+'"><button class="rr-b o" data-act="iss">'+L('记录','Log')+'</button></div>';
 var tot=ROOMS.reduce(function(a,x){return a+S.r[x[0]].done;},0);
 $('#app').innerHTML=PX.ribbon(L('演示：工地、房间和施工队虚构，验收为模拟','Demo: fictional site, rooms and crews; inspections are simulated'))
 +'<div class="rr-w"><header><h1>RoomByRoom</h1><span>'+L('开工第 '+S.day+' 天 · 总进度 '+Math.round(tot/(ROOMS.length*ST.length)*100)+'%','Day '+S.day+' on site · '+Math.round(tot/(ROOMS.length*ST.length)*100)+'% overall')+'</span><button class="rr-b o" data-act="day">'+L('收工，进入下一天','Wrap up, next day')+'</button></header>'
 +'<div class="rr-g"><section class="rr-plan" aria-label="'+L('户型图','Floor plan')+'">'+ROOMS.map(room).join('')+'</section><section class="rr-det">'+det+'</section><aside class="rr-disp"><h2>'+L('今天派工','Today’s dispatch')+'</h2><ul>'+disp+'</ul><div class="rr-btns"><button class="rr-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="rr-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-room],[data-act],[data-fix]'); if(!b) return; var d=b.dataset,r=S.r[S.sel]; S.err=null;
 if(d.room){ S.sel=d.room; }
 else if(d.fix){ r.iss=r.iss.filter(function(i){return i.id!==d.fix;}); PX.toast(L('问题已解决','Issue resolved')); }
 else if(d.act==='start'){ var n=next(r),bk=block(r); if(bk){ S.err='blk'; S.errk=bk; } else if(busy(n)) S.err='busy'; else { r.doing=n; PX.toast(tx(CREW[n])+L(' 已进场',' on site')); } }
 else if(d.act==='finish'){if(!r.doing||r.doing!==next(r))return;var blocked=block(r);if(blocked){S.err='blk';S.errk=blocked;save();paint();return;}r.doing=''; r.done++; if(r.done===ST.length){ PX.confetti&&PX.confetti(); PX.toast(L('这间完工了！','Room finished!')); } }
 else if(d.act==='insp'){if(r.done<2)return;if(r.iss.length){S.err='blk';S.errk='iss';save();paint();return;}r.insp=1; PX.toast(L('水电验收通过','Inspection passed')); }
 else if(d.act==='iss'){ var t=$('#rI').value.trim(); if(!t) S.err='empty'; else r.iss.push({id:PX.uid(),t:t}); }
 else if(d.act==='day'){ S.day++; PX.toast(L('第 '+S.day+' 天','Day '+S.day)); }
 else if(d.act==='csv'){ PX.csv('roombyroom.csv',[[L('房间','Room'),L('已完成工序','Stages done'),L('施工中','In progress'),L('下一步','Next'),L('卡点','Blocked by'),L('问题数','Issues')]].concat(ROOMS.map(function(x){ var q=S.r[x[0]],n=next(q),bk=block(q); return [tx(x[1]),q.done+'/'+ST.length,q.doing?SN(q.doing):'',n?SN(n):L('完工','done'),bk?BL(bk):'',q.iss.length]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('工地回到示例状态。','The site returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
