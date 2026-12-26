/* LockerWall — a small gym's front desk as a wall of member lockers. Each member owns a locker door whose tag colour shows how long is left on the plan: green, amber within 7 days, red when expired, blue when frozen. Type a member number to check in: expired, frozen, unknown and already-checked-in-today are refused with a reason. Tap a door to open the member card: renew a month, quarter or year (payment simulated), freeze or unfreeze, see visits. Skip days, filter expiring, add a member (name required, phone 11 digits and unique), export CSV. Fictional members. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var PLAN={m:[30,299],q:[90,799],y:[365,2680]};
function seed(){ var m=function(no,n,ph,left,fz,v){ return {no:no,n:n,ph:ph,exp:12+left,fz:fz?Math.max(1,left):0,v:v,last:-1}; };
 return {day:12,sel:null,flt:'all',msg:null,ms:[
  m('101',{zh:'林小满',en:'Lin Xiaoman'},'13800001101',40,0,18),m('102',{zh:'周屿',en:'Zhou Yu'},'13800001102',5,0,31),m('103',{zh:'陈一诺',en:'Chen Yinuo'},'13800001103',-3,0,9),
  m('104',{zh:'王乐乐',en:'Wang Lele'},'13800001104',120,1,44),m('105',{zh:'赵晴',en:'Zhao Qing'},'13800001105',2,0,12),m('106',{zh:'孙浩',en:'Sun Hao'},'13800001106',200,0,67),
  m('107',{zh:'吴佳',en:'Wu Jia'},'13800001107',-20,0,5),m('108',{zh:'郑一帆',en:'Zheng Yifan'},'13800001108',15,0,22),m('109',{zh:'何苗',en:'He Miao'},'13800001109',60,0,3)],
 log:[],err:null}; }
var st=PX.store('lockerwall',seed,1),S=st.s; function save(){ st.save(); }
function left(x){ return x.exp-S.day; }
function stat(x){ return x.fz?'fz':left(x)<0?'ex':left(x)<=7?'soon':'ok'; }
function SL(k){ return {ok:L('有效','Active'),soon:L('7 天内到期','Expires within 7 days'),ex:L('已过期','Expired'),fz:L('冻结中','Frozen')}[k]; }
function msgText(m){ if(!m) return ''; var x=S.ms.filter(function(y){return y.no===m.no;})[0],nm=x?tx(x.n):m.no;
 return {in:L(nm+' 签到成功，柜门已开','Checked in: '+nm+' — locker open'),ex:L(nm+' 的会员已过期 '+(x?-left(x):0)+' 天，请先续费',nm+'’s membership expired '+(x?-left(x):0)+' day(s) ago — renew first'),fz:L(nm+' 的会员冻结中，解冻后才能签到',nm+' is frozen — unfreeze to check in'),dup:L(nm+' 今天已经签到过了',nm+' already checked in today'),none:L('没有会员号 '+m.no,'No member number '+m.no),empty:L('请输入会员号','Enter a member number')}[m.k]; }
function errText(){ return {name:L('姓名必填','Name is required'),ph:L('手机号要 11 位数字','Phone must be 11 digits'),dupph:L('这个手机号已经有会员了','That phone already belongs to a member')}[S.err]||''; }
function paint(){ var today=S.ms.filter(function(x){return x.last===S.day;}).length,soon=S.ms.filter(function(x){return stat(x)==='soon';}).length,ex=S.ms.filter(function(x){return stat(x)==='ex';}).length;
 var list=S.ms.filter(function(x){ return S.flt==='all'||(S.flt==='due'&&(stat(x)==='soon'||stat(x)==='ex')); });
 var doors=list.length?list.map(function(x){ var k=stat(x); return '<button class="lw-door '+k+(x.last===S.day?' in':'')+(S.sel===x.no?' sel':'')+'" data-door="'+x.no+'"><span class="lw-no">'+x.no+'</span><span class="lw-vent"></span><span class="lw-tag">'+PX.esc(tx(x.n))+'<small>'+(x.fz?L('冻结','Frozen'):left(x)<0?L('过期 '+(-left(x))+' 天','Expired '+(-left(x))+' d'):L('剩 '+left(x)+' 天',left(x)+' d left'))+'</small></span></button>'; }).join(''):'<p class="lw-empty">'+L('没有快到期或已过期的会员，挺好。','No members expiring or expired. Nice.')+'</p>';
 var x=S.sel&&S.ms.filter(function(y){return y.no===S.sel;})[0],card='';
 if(x){ card='<section class="lw-card"><h2>'+PX.esc(tx(x.n))+' <small>#'+x.no+'</small></h2><p class="lw-st '+stat(x)+'">'+SL(stat(x))+' · '+(x.fz?L('到期日暂停计算','Expiry paused'):L('到期：第 '+x.exp+' 天','Expires day '+x.exp))+'</p><dl><dt>'+L('手机','Phone')+'</dt><dd>'+x.ph.slice(0,3)+'****'+x.ph.slice(7)+'</dd><dt>'+L('累计到店','Visits')+'</dt><dd>'+x.v+'</dd><dt>'+L('上次签到','Last check-in')+'</dt><dd>'+(x.last<0?L('本演示期间未到店','Not during this demo'):L('第 '+x.last+' 天','Day '+x.last))+'</dd></dl>'
  +'<div class="lw-renew">'+['m','q','y'].map(function(p){ return '<button class="lw-b" data-renew="'+p+'"'+(x.fz?' disabled':'')+'>'+L({m:'续 1 个月',q:'续 1 季度',y:'续 1 年'}[p],{m:'Renew 1 month',q:'Renew 1 quarter',y:'Renew 1 year'}[p])+' ¥'+PLAN[p][1]+'</button>'; }).join('')+'</div>'
  +'<div class="lw-btns"><button class="lw-b o" data-act="fz">'+(x.fz?L('解冻','Unfreeze'):L('冻结','Freeze'))+'</button><button class="lw-b o" data-act="close">'+L('关上柜门','Close door')+'</button></div><p class="lw-note">'+L('续费为模拟付款；过期后续费从今天算起，未过期则在原到期日上顺延。','Renewal payment is simulated; expired plans restart today, active ones extend from the current expiry.')+'</p></section>'; }
 else card='<section class="lw-card lw-add"><h2>'+L('新会员','New member')+'</h2><label>'+L('姓名','Name')+'<input id="lwN" maxlength="16"></label><label>'+L('手机号','Phone')+'<input id="lwP" inputmode="numeric" maxlength="11"></label><label>'+L('首次办卡','First plan')+'<select id="lwPl"><option value="m">'+L('月卡 ¥299','Month ¥299')+'</option><option value="q">'+L('季卡 ¥799','Quarter ¥799')+'</option><option value="y">'+L('年卡 ¥2680','Year ¥2680')+'</option></select></label>'+(S.err?'<p class="lw-err" role="alert">'+errText()+'</p>':'')+'<button class="lw-b" data-act="add">'+L('分配柜子（模拟收款）','Assign a locker (simulated payment)')+'</button><p class="lw-note">'+L('点任意柜门查看会员卡。','Tap any locker door to open the member card.')+'</p></section>';
 $('#app').innerHTML=PX.ribbon(L('演示：会员虚构，付款为模拟','Demo: fictional members; payments are simulated'))
 +'<div class="lw-w"><header><h1>LockerWall</h1><span>'+L('一面储物柜墙就是会员前台：签到、到期、续费一眼看清','The locker wall is the front desk: check-ins, expiry and renewals at a glance')+'</span><div class="lw-day">'+L('第 '+S.day+' 天','Day '+S.day)+' <button class="lw-b o" data-act="d1">+1 '+L('天','day')+'</button><button class="lw-b o" data-act="d7">+7 '+L('天','days')+'</button></div></header>'
 +'<div class="lw-desk"><div class="lw-scan"><label for="lwC">'+L('会员号签到','Check in by member number')+'</label><div><input id="lwC" inputmode="numeric" maxlength="4" placeholder="101"><button class="lw-b" data-act="in">'+L('签到','Check in')+'</button></div>'+(S.msg?'<p class="lw-msg '+(S.msg.k==='in'?'ok':'bad')+'" role="status">'+msgText(S.msg)+'</p>':'')+'</div>'
 +'<div class="lw-kpi"><div><b>'+today+'</b><span>'+L('今日签到','Checked in today')+'</span></div><div class="am"><b>'+soon+'</b><span>'+L('7 天内到期','Due within 7 days')+'</span></div><div class="rd"><b>'+ex+'</b><span>'+L('已过期','Expired')+'</span></div></div></div>'
 +'<div class="lw-g"><section class="lw-wallw"><div class="lw-flt"><button class="lw-chip'+(S.flt==='all'?' on':'')+'" data-flt="all">'+L('全部','All')+'</button><button class="lw-chip'+(S.flt==='due'?' on':'')+'" data-flt="due">'+L('只看快到期/过期','Due or expired only')+'</button></div><div class="lw-wall">'+doors+'</div>'
 +'<div class="lw-btns"><button class="lw-b o" data-act="csv">'+L('导出会员 CSV','Export members CSV')+'</button><button class="lw-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section>'+card+'</div></div>'; }
document.addEventListener('keydown',function(e){ if(e.key==='Enter'&&e.target.id==='lwC'){ e.preventDefault(); $('[data-act=in]').click(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-door],[data-renew],[data-flt],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,x=S.sel&&S.ms.filter(function(y){return y.no===S.sel;})[0];
 if(d.door){ S.sel=S.sel===d.door?null:d.door; S.err=null; }
 else if(d.flt) S.flt=d.flt;
 else if(d.renew){ var p=PLAN[d.renew]; x.exp=(left(x)<0?S.day:x.exp)+p[0]; PX.toast(L('已续费 ¥'+p[1]+'（模拟）','Renewed for ¥'+p[1]+' (simulated)')); }
 else if(d.act==='fz'){ if(x.fz){ x.exp=S.day+Math.max(0,x.fz); x.fz=0; } else if(left(x)<0){ PX.toast(L('已过期的会员不能冻结','Expired members can’t be frozen')); } else x.fz=left(x)===0?-1:left(x); }
 else if(d.act==='close') S.sel=null;
 else if(d.act==='d1'||d.act==='d7') S.day+=d.act==='d1'?1:7;
 else if(d.act==='in'){ var no=$('#lwC').value.trim(),m=S.ms.filter(function(y){return y.no===no;})[0],k=!no?'empty':!m?'none':m.fz?'fz':left(m)<0?'ex':m.last===S.day?'dup':'in';
  if(k==='in'){ m.last=S.day; m.v++; S.sel=no; } S.msg={k:k,no:no}; }
 else if(d.act==='add'){ var n=$('#lwN').value.trim(),ph=$('#lwP').value.trim(),pl=$('#lwPl').value;
  if(!n) S.err='name'; else if(!/^\d{11}$/.test(ph)) S.err='ph'; else if(S.ms.some(function(y){return y.ph===ph;})) S.err='dupph';
  else { var no=String(Math.max.apply(null,S.ms.map(function(y){return +y.no;}))+1); S.ms.push({no:no,n:n,ph:ph,exp:S.day+PLAN[pl][0],fz:0,v:0,last:-1}); S.err=null; S.sel=no; PX.toast(L('已分配 '+no+' 号柜','Locker '+no+' assigned')); } }
 else if(d.act==='csv'){ PX.csv('lockerwall-members.csv',[[L('会员号','No.'),L('姓名','Name'),L('状态','Status'),L('剩余天数','Days left'),L('累计到店','Visits')]].concat(S.ms.map(function(y){ return [y.no,tx(y.n),SL(stat(y)),y.fz?Math.max(0,y.fz):left(y),y.v]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('会员、签到和日期回到示例。','Members, check-ins and day return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
