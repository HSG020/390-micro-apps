/* PinBoard — a cork notice board where every pinned note carries a row of read-receipt dots. Opening a note marks it
   read; notes that need action also need a separate "done" tap, because read is not handled. The poster sees who
   has not read or not acted and can nudge them. Fictional team and notices; no IM, email or push service is connected. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,D=864e5;
var PPL=[{id:'p1',n:LL('店长 秦','Qin (lead)')},{id:'p2',n:LL('小周','Zhou')},{id:'p3',n:LL('阿龙','Long')},{id:'p4',n:LL('美美','Mei')},{id:'p5',n:LL('小罗','Luo')},{id:'p6',n:LL('大刘','Liu')}];
function seed(){ var n=Date.now(); return {me:'p2',open:null,err:null,draft:null,
 notes:[{id:'n1',t:LL('周六盘点，提前 1 小时到','Saturday stocktake — arrive 1 hour early'),b:LL('7:30 到店，按区域分组，盘完再开门。','Be in at 7:30, split by aisle, open after counting.'),c:'#FFE66D',act:1,due:n+2*D,by:'p1',at:n-D,rd:{p1:1,p3:1},dn:{p1:1}},
  {id:'n2',t:LL('新的退货流程','New returns procedure'),b:LL('7 天内凭小票退，超过 7 天只换不退，系统里要选原因。','Refunds within 7 days with receipt; after that exchange only. Pick a reason in the till.'),c:'#A0E7E5',act:0,due:0,by:'p1',at:n-3*D,rd:{p1:1,p2:1,p3:1,p4:1,p6:1},dn:{}},
  {id:'n3',t:LL('交本月健康证复印件','Hand in this month’s health certificate copy'),b:LL('放前台文件夹，周五前。','Leave it in the front-desk folder by Friday.'),c:'#FFAEBC',act:1,due:n-D/2,by:'p1',at:n-5*D,rd:{p1:1,p2:1,p4:1,p5:1},dn:{p1:1,p4:1}}]}; }
// Shared legacy slots are read-only. Copy this app's complete shape into its own slot.
function legacyObject(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function legacyText(v){return typeof v==='string'||legacyObject(v)&&typeof v.zh==='string'&&typeof v.en==='string';}
function legacyFlag(v){return v===0||v===1||v===false||v===true;}
function isLegacyState(o){
 function person(id){return PPL.some(function(p){return p.id===id;});}
 function flags(v){return legacyObject(v)&&Object.keys(v).every(function(k){return person(k)&&legacyFlag(v[k]);});}
 return legacyObject(o)&&person(o.me)&&(o.err===null||legacyText(o.err))
  &&(o.draft===null||legacyObject(o.draft)&&typeof o.draft.t==='string'&&typeof o.draft.b==='string'&&typeof o.draft.d==='string'&&typeof o.draft.a==='boolean')
  &&Array.isArray(o.notes)&&o.notes.every(function(n){return legacyObject(n)&&typeof n.id==='string'&&legacyText(n.t)&&legacyText(n.b)&&typeof n.c==='string'&&legacyFlag(n.act)&&Number.isFinite(n.due)&&person(n.by)&&Number.isFinite(n.at)&&flags(n.rd)&&flags(n.dn)&&(n.nudges===undefined||legacyObject(n.nudges)&&Object.keys(n.nudges).every(function(k){return person(k)&&Number.isFinite(n.nudges[k]);}));})
  &&(o.open===null||typeof o.open==='string'&&o.notes.some(function(n){return n.id===o.open;}));
}
try{if(localStorage.getItem('px_notice-board_v1')===null){
 var legacyKey='px_pinboard_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyState(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_notice-board_v1',raw);
}}catch(ignore){}
var st=PX.store('notice-board',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function pp(id){ return PPL.filter(function(p){ return p.id===id; })[0]; }
function note(id){ return S.notes.filter(function(n){ return n.id===id; })[0]; }
function pend(n){ return PPL.filter(function(p){ return n.act?!n.dn[p.id]:!n.rd[p.id]; }); }
function nudged(n,id){ return n.nudges&&n.nudges[id]&&(n.act?!n.dn[id]:!n.rd[id]); }
function late(n){ return n.act&&n.due&&Date.now()>n.due&&pend(n).length; }
function dots(n){ return '<span class="gg-dots" aria-label="'+L('已读 ','Read ')+Object.keys(n.rd).length+'/'+PPL.length+'">'+PPL.map(function(p){ var c=n.dn[p.id]?'dn':n.rd[p.id]?'rd':''; return '<i class="'+c+'" title="'+esc(T(p.n))+'"></i>'; }).join('')+'</span>'; }
function paint(){ var me=pp(S.me),dr=S.draft||{},unread=S.notes.filter(function(n){ return !n.rd[S.me]; }).length,todo=S.notes.filter(function(n){ return n.act&&!n.dn[S.me]; }).length,o=S.open&&note(S.open);
 var allR=S.notes.reduce(function(a,n){ return a+Object.keys(n.rd).length; },0),rate=S.notes.length?Math.round(allR/(S.notes.length*PPL.length)*100):0;
 $('#app').innerHTML=PX.ribbon(L('团队与通知为虚构示例；没有连接企业微信、钉钉、邮件或推送','Team and notices are fictional; no WeCom, DingTalk, email or push service is connected'))+'<div class="gg-wrap"><header class="gg-h"><h1>PinBoard</h1><p>'+L('群里 @所有人，十条有八条被刷下去没人看。贴到公告栏上，谁读了、谁办了，每张纸下面一排小圆点','An @everyone in the group chat sinks within minutes. Pin it to the board instead: a row of dots under every note shows who has read it and who has done it')+'</p></header>'
 +'<div class="gg-bar"><label>'+L('我是','Viewing as')+' <select id="me">'+PPL.map(function(p){ return '<option value="'+p.id+'"'+(p.id===S.me?' selected':'')+'>'+esc(T(p.n))+'</option>'; }).join('')+'</select></label><span>'+L('我未读 ','Unread for me ')+'<b>'+unread+'</b></span><span>'+L('我待办 ','To do for me ')+'<b>'+todo+'</b></span><span>'+L('全员已读率 ','Team read rate ')+'<b>'+rate+'%</b></span></div>'
 +'<div class="gg-main"><section class="gg-cork" aria-label="'+L('公告栏','Notice board')+'">'+(S.notes.length?S.notes.map(function(n,k){ var mine=!n.rd[S.me]; return '<button class="gg-note'+(mine?' new':'')+(late(n)?' late':'')+'" data-open="'+n.id+'" style="--bg:'+n.c+';--r:'+((k%3)-1)*1.6+'deg"><span class="gg-pin" aria-hidden="true"></span>'+(mine?'<em>'+L('未读','Unread')+'</em>':'')+'<b>'+esc(tx(n.t))+'</b><small>'+(n.act?(n.due?L('需办理 · 截止 ','Action · due ')+PX.date(n.due):L('需办理','Action')):L('知悉即可','FYI'))+'</small>'+((n.nudges&&pend(n).some(function(p){ return nudged(n,p.id); }))?'<small class="gg-reminder">'+L('已挂提醒','Reminder flagged')+'</small>':'')+dots(n)+'</button>'; }).join(''):'<p class="gg-empty">'+L('公告栏是空的，贴第一张吧。','The board is empty — pin the first note.')+'</p>')+'</section>'
 +'<div class="gg-side">'+(o?'<section class="gg-card gg-open"><h2>'+esc(tx(o.t))+'</h2><p>'+esc(tx(o.b))+'</p><p class="gg-meta">'+esc(T(pp(o.by).n))+' · '+PX.date(o.at)+(o.act&&o.due?' · '+L('截止 ','due ')+PX.date(o.due):'')+'</p>'+(o.act?(o.dn[S.me]?'<p class="gg-ok">'+L('你已办完 ✓','You have done this ✓')+'</p>':'<button class="gg-b" data-done="'+o.id+'">'+L('我已办完','Mark as done')+'</button>'):'<p class="gg-ok">'+L('已读，知悉即可','Read — no action needed')+'</p>')
 +'<h3>'+(o.act?L('还没办的','Not done yet'):L('还没读的','Not read yet'))+'</h3>'+(pend(o).length?'<ul class="gg-pl">'+pend(o).map(function(p){ return '<li><span>'+esc(T(p.n))+'</span><small>'+(o.rd[p.id]?L('已读未办','read, not done'):L('未读','unread'))+(nudged(o,p.id)?L(' · 已提醒',' · reminded'):'')+'</small></li>'; }).join('')+'</ul><button class="gg-b o" data-nudge="'+o.id+'">'+L('提醒这 '+pend(o).length+' 人','Nudge these '+pend(o).length)+'</button>':'<p class="gg-ok">'+L('全员完成 🎉','Everyone is done 🎉')+'</p>')+'<div class="gg-row"><button class="gg-lk" data-act="close">'+L('收起','Close')+'</button><button class="gg-lk" data-del="'+o.id+'">'+L('撕下这张','Take it down')+'</button></div></section>':'')
 +'<section class="gg-card"><h2>'+L('贴一张新通知','Pin a new notice')+'</h2><form id="nf" class="gg-form" novalidate><label>'+L('标题','Title')+'<input id="n-t" maxlength="30" value="'+esc(dr.t||'')+'"></label><label>'+L('内容','Details')+'<textarea id="n-b" rows="3" maxlength="200">'+esc(dr.b||'')+'</textarea></label><label class="gg-ck"><input type="checkbox" id="n-a"'+(dr.a?' checked':'')+'> '+L('需要每个人办理（不只是看）','Everyone must act on it, not just read')+'</label><label>'+L('截止（几天后，可空）','Due in days (optional)')+'<input id="n-d" inputmode="numeric" maxlength="2" value="'+esc(dr.d||'')+'"></label><button class="gg-b">'+L('钉上去','Pin it')+'</button></form>'+(S.err?'<p class="gg-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div></div>'
 +'<p class="gg-leg"><i></i>'+L('未读','Unread')+' <i class="rd"></i>'+L('已读','Read')+' <i class="dn"></i>'+L('已办','Done')+'</p>'
 +'<div class="gg-foot"><button class="gg-b o" data-act="csv">'+L('导出回执 CSV','Export receipts CSV')+'</button><button class="gg-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
var COL=['#FFE66D','#A0E7E5','#FFAEBC','#B4F8C8','#FBE7C6'];
document.addEventListener('submit',function(e){ if(e.target.id!=='nf') return; e.preventDefault(); var t=$('#n-t').value.trim(),b=$('#n-b').value.trim(),a=$('#n-a').checked,d=$('#n-d').value.trim(); S.draft={t:t,b:b,a:a,d:d};
 if(t.length<2) S.err=LL('标题至少 2 个字','Title needs at least 2 characters');
 else if(S.notes.some(function(n){ return tx(n.t)===t; })) S.err=LL('已经有同名通知了','A notice with this title is already pinned');
 else if(d&&(!/^\d+$/.test(d)||+d<1||+d>60)) S.err=LL('截止填 1 到 60 天，或留空','Due must be 1 to 60 days, or blank');
 else if(d&&!a) S.err=LL('只有需要办理的通知才设截止','Only action notices take a due date');
 else if(S.notes.length>=8) S.err=LL('公告栏贴满了（8 张），先撕下旧的','The board is full (8) — take an old one down');
 else { var me={}; me[S.me]=1; S.notes.unshift({id:PX.uid('n'),t:t,b:b||'—',c:COL[S.notes.length%COL.length],act:a?1:0,due:d?Date.now()+ +d*D:0,by:S.me,at:Date.now(),rd:me,dn:{}}); S.err=null; S.draft=null; PX.toast(L('已钉上','Pinned')); }
 save(); paint(); });
document.addEventListener('change',function(e){ if(e.target.id!=='me') return; S.me=e.target.value; S.open=null; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-open],[data-done],[data-nudge],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.open){ var n=note(d.open); n.rd[S.me]=1; S.open=n.id; }
 else if(d.act==='close'){ S.open=null; }
 else if(d.done){ var n2=note(d.done); n2.dn[S.me]=1; n2.rd[S.me]=1; if(n2.nudges) delete n2.nudges[S.me]; PX.toast(L('已标记办完','Marked done')); }
 else if(d.nudge){ var n3=note(d.nudge); n3.nudges=n3.nudges||{}; pend(n3).forEach(function(p){ n3.nudges[p.id]=Date.now(); }); save(); paint(); PX.toast(L('（演示）已在公告栏上给 '+pend(n3).length+' 人挂了提醒','(Demo) Reminder flagged for '+pend(n3).length+' people on the board')); return; }
 else if(d.del){ var n4=note(d.del); PX.confirm(L('撕下这张通知？','Take this notice down?'),esc(tx(n4.t)),L('撕下','Take down'),function(){ S.notes=S.notes.filter(function(x){ return x!==n4; }); S.open=null; save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('通知','Notice'),L('类型','Type'),L('成员','Member'),L('已读','Read'),L('已办','Done'),L('提醒','Reminder')]]; S.notes.forEach(function(n){ PPL.forEach(function(p){ rows.push([tx(n.t),n.act?L('需办理','action'):L('知悉','FYI'),T(p.n),n.rd[p.id]?L('是','yes'):L('否','no'),n.act?(n.dn[p.id]?L('是','yes'):L('否','no')):'',nudged(n,p.id)?L('是','yes'):L('否','no')]); }); }); PX.csv('pinboard-receipts.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('通知和回执回到示例。','Notices and receipts return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; S.err=null; S.draft=null; paint(); }); paint();
})();
