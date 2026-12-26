/* PunchCard — a personal trainer's client punch cards. Each client holds a card for a session package (e.g. 10 sessions); every session you log punches a hole with date and focus. The card shows sessions left, expiry, payment (paid, deposit, unpaid with amount owing) and the next planned session. With 2 or fewer left the card flags renewal and can copy a renewal note (nothing is sent). A finished or expired card can be renewed onto a fresh package. Undo last punch, record a payment, add clients with validation, export the session log as CSV. Fictional clients; payments are only recorded, never taken. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var TODAY=PX.today();
var FOC={leg:{zh:'下肢',en:'Legs'},push:{zh:'推',en:'Push'},pull:{zh:'拉',en:'Pull'},core:{zh:'核心',en:'Core'},cardio:{zh:'有氧',en:'Cardio'}};
var PK={p10:{n:10,price:3000,days:90},p20:{n:20,price:5600,days:150},p5:{n:5,price:1600,days:45}};
function seed(){ return {err:null,sel:'c1',cl:[
 {id:'c1',n:{zh:'李若溪',en:'Li Ruoxi'},goal:{zh:'产后恢复',en:'Post-natal recovery'},pk:'p10',start:'2026-08-20',paid:3000,next:'2026-10-22 19:00',log:[['2026-08-22','core'],['2026-08-29','leg'],['2026-09-05','core'],['2026-09-12','push'],['2026-09-19','leg'],['2026-09-26','pull'],['2026-10-10','core'],['2026-10-17','leg']]},
 {id:'c2',n:{zh:'马骁',en:'Ma Xiao'},goal:{zh:'增肌',en:'Muscle gain'},pk:'p20',start:'2026-09-01',paid:2000,next:'2026-10-21 07:30',log:[['2026-09-02','push'],['2026-09-04','pull'],['2026-09-07','leg'],['2026-09-09','push'],['2026-09-11','pull'],['2026-09-14','leg']]},
 {id:'c3',n:{zh:'葛晨',en:'Ge Chen'},goal:{zh:'减脂',en:'Fat loss'},pk:'p5',start:'2026-08-01',paid:0,next:'',log:[['2026-08-03','cardio'],['2026-08-10','cardio']]},
 {id:'c4',n:{zh:'苏棠',en:'Su Tang'},goal:{zh:'跑步体能',en:'Running fitness'},pk:'p10',start:'2026-07-10',paid:3000,next:'',log:[['2026-07-12','leg'],['2026-07-19','cardio'],['2026-07-26','core'],['2026-08-02','leg'],['2026-08-09','cardio'],['2026-08-16','leg'],['2026-08-23','core'],['2026-08-30','cardio'],['2026-09-06','leg'],['2026-09-13','cardio']]}]}; }
// Punch Clock shares the old key; never import its staff/attendance state.
function isLegacyTrainer(o){
 function obj(v){return v&&typeof v==='object'&&!Array.isArray(v);}
 function text(v){return typeof v==='string'||(obj(v)&&typeof v.zh==='string'&&typeof v.en==='string');}
 function date(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v));}
 function focus(v){return Object.prototype.hasOwnProperty.call(FOC,v);}
 function pack(v){return Object.prototype.hasOwnProperty.call(PK,v);}
 return obj(o)&&(o.err===null||typeof o.err==='string')&&typeof o.sel==='string'&&Array.isArray(o.cl)&&(!o.cl.length||o.cl.some(function(c){return obj(c)&&c.id===o.sel;}))&&o.cl.every(function(c){
  return obj(c)&&typeof c.id==='string'&&text(c.n)&&text(c.goal)&&pack(c.pk)&&date(c.start)&&Number.isFinite(c.paid)&&c.paid>=0&&typeof c.next==='string'&&(!c.next||/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(c.next))
   &&Array.isArray(c.log)&&c.log.every(function(l){return Array.isArray(l)&&date(l[0])&&focus(l[1])&&(l.length===2||(l.length===3&&typeof l[2]==='string'));})
   &&(c.old===undefined||(Array.isArray(c.old)&&c.old.every(function(l){return Array.isArray(l)&&date(l[0])&&focus(l[1])&&pack(l[2]);})))
   &&(c.undo===undefined||(Array.isArray(c.undo)&&c.undo.every(function(id){return typeof id==='string';})));
 });
}
// Prefer an existing new archive, then a valid legacy main archive. If the shared
// main key was overwritten, recover the newest matching timestamped PX backup.
// Never mutate the legacy main key or any recovery backup.
try{if(localStorage.getItem('px_trainer-punch-card_v1')===null){
 var legacyKey='px_punchcard_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyTrainer(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_trainer-punch-card_v1',raw);
}}catch(ignore){}
var st=PX.store('trainer-punch-card',seed,1),S=st.s; function save(){ st.save(); }
function addD(d,n){ var t=new Date(d); t.setDate(t.getDate()+n); return t.toISOString().slice(0,10); }
function info(c){ var p=PK[c.pk],left=p.n-c.log.length,exp=addD(c.start,p.days),ex=exp<TODAY; return {p:p,left:left,exp:exp,expired:ex,owe:p.price-c.paid,done:left<=0}; }
function yen(n){ return '¥'+Number(n).toLocaleString('en-US'); }
function errText(){ return {book:L('请选择尚未过去的预约时间','Choose a booking time that has not passed'),name:L('请填写客户名字','Enter the client’s name'),dup:L('这个名字已经有卡了','This client already has a card'),pay:L('金额要是 1 到欠款之间的数字','Amount must be between 1 and what is owed'),date:L('课时日期须在开卡日与今天之间','Session date must be between card start and today'),renew:L('请先用完余课并结清欠款；过期卡也需结清欠款','Finish remaining sessions and settle the balance first; expired cards also need a settled balance'),full:L('这张卡已经打满或过期，请先续卡','This card is full or expired; renew it first')}[S.err]||''; }
function card(c){ var I=info(c),h=''; for(var i=0;i<I.p.n;i++){ var l=c.log[i]; h+='<span class="tp-h'+(l?' on':'')+'" title="'+(l?l[0]:'')+'">'+(l?'<i>'+l[0].slice(5)+'</i><b>'+tx(FOC[l[1]])+'</b>':(i+1))+'</span>'; }
 var stt=I.expired&&!I.done?['ex',L('已过期','Expired')]:I.done?['dn',L('已打满','Complete')]:I.left<=2?['lo',L('快用完，该续卡','Running low, time to renew')]:['ok',L('进行中','Active')];
 return '<button class="tp-card'+(S.sel===c.id?' sel':'')+'" data-sel="'+c.id+'"><div class="tp-top"><b>'+PX.esc(tx(c.n))+'</b><span class="tp-tag '+stt[0]+'">'+stt[1]+'</span></div><small>'+PX.esc(tx(c.goal))+' · '+L(I.p.n+' 节卡',I.p.n+'-session card')+'</small><div class="tp-holes n'+I.p.n+'">'+h+'</div><div class="tp-ft"><span>'+L('剩 '+Math.max(0,I.left)+' 节',Math.max(0,I.left)+' left')+'</span><span>'+L('有效至 ','Valid to ')+I.exp+'</span><span class="'+(I.owe>0?'ow':'')+'">'+(I.owe>0?L('欠 ','Owes ')+yen(I.owe):L('已付清','Paid in full'))+'</span></div></button>'; }
function paint(){ var c=S.cl.filter(function(x){return x.id===S.sel;})[0]||S.cl[0],I=c&&info(c);
 var side=c?'<h2>'+PX.esc(tx(c.n))+'</h2><p class="tp-nx">'+L('下次课：','Next session: ')+(c.next?'<b>'+c.next+'</b>':L('未约','not booked'))+'</p>'
  +'<label>'+L('打卡日期','Session date')+'<input id="pD" type="date" value="'+TODAY+'" max="'+TODAY+'"></label><label>'+L('训练重点','Focus')+'<select id="pF">'+Object.keys(FOC).map(function(k){return '<option value="'+k+'">'+tx(FOC[k])+'</option>';}).join('')+'</select></label>'
  +'<div class="tp-btns"><button class="tp-b" data-act="punch">'+L('打一个孔','Punch a session')+'</button><button class="tp-b o" data-act="undo"'+(c.log.length?'':' disabled')+'>'+L('撤销上一孔','Undo last punch')+'</button></div>'
  +'<label>'+L('约下次课','Book next session')+'<input id="pN" type="datetime-local"></label><button class="tp-b o" data-act="book">'+L('保存预约','Save booking')+'</button>'
  +(I.owe>0?'<label>'+L('记录收款 ¥（演示，不真实收款）','Record payment ¥ (demo, no money moves)')+'<input id="pP" inputmode="numeric" value="'+I.owe+'"></label><button class="tp-b o" data-act="pay">'+L('记一笔收款','Record payment')+'</button>':'')
  +(I.left<=2||I.expired?'<button class="tp-b o" data-act="note">'+L('复制续卡提醒','Copy renewal note')+'</button><label>'+L('续新卡','Renew onto')+'<select id="pK">'+Object.keys(PK).map(function(k){return '<option value="'+k+'"'+(k===c.pk?' selected':'')+'>'+L(PK[k].n+' 节 · '+yen(PK[k].price),PK[k].n+' sessions · '+yen(PK[k].price))+'</option>';}).join('')+'</select></label><button class="tp-b" data-act="renew">'+L('开新卡','Start new card')+'</button>':'')
  :'<p class="tp-empty">'+L('还没有客户。','No clients yet.')+'</p>';
 $('#app').innerHTML=PX.ribbon(L('演示：客户虚构，收款只是记录，不会真实付款或发送消息','Demo: fictional clients; payments are only recorded, nothing is charged or sent'))
 +'<div class="tp-w"><header><h1>PunchCard</h1><span>'+L('私教课时卡：上一节打一个孔','Trainer session cards: one punch per session')+'</span></header><div class="tp-g"><section class="tp-cards">'+(S.cl.length?S.cl.map(card).join(''):'<p class="tp-empty">'+L('还没有客户，在下面添加。','No clients yet; add one below.')+'</p>')
 +'<div class="tp-add"><input id="aN" maxlength="20" placeholder="'+L('新客户名字','New client name')+'"><select id="aK">'+Object.keys(PK).map(function(k){return '<option value="'+k+'">'+L(PK[k].n+' 节 · '+yen(PK[k].price),PK[k].n+' sessions · '+yen(PK[k].price))+'</option>';}).join('')+'</select><button class="tp-b" data-act="add">'+L('发卡','Issue card')+'</button></div></section>'
 +'<aside class="tp-side">'+(S.err?'<p class="tp-err" role="alert">'+errText()+'</p>':'')+side+'<hr><div class="tp-btns"><button class="tp-b o" data-act="csv">'+L('导出课时 CSV','Export sessions CSV')+'</button><button class="tp-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-sel],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.sel){ S.sel=d.sel; S.err=null; save(); paint(); return; }
 var c=S.cl.filter(function(x){return x.id===S.sel;})[0],I=c&&info(c); S.err=null;
 if(d.act==='punch'){ var dt=$('#pD').value; if(I.done||I.expired) S.err='full'; else if(!dt||dt>TODAY||dt<c.start) S.err='date'; else { var punchId=PX.uid('p');c.log.push([dt,$('#pF').value,punchId]);c.undo=(c.undo||[]).concat(punchId); c.log.sort(function(a,b){return a[0]<b[0]?-1:1;}); if(info(c).done){ PX.confetti&&PX.confetti(); PX.toast(L('这张卡打满了！','Card complete!')); } else PX.toast(L('已打卡，剩 '+info(c).left+' 节','Punched; '+info(c).left+' left')); } }
 else if(d.act==='undo'){var last=(c.undo||[]).pop(),idx=last?c.log.findIndex(function(l){return l[2]===last;}):c.log.length-1;if(idx>=0)c.log.splice(idx,1);}
 else if(d.act==='book'){ var v=$('#pN').value;if(v&&(!Number.isFinite(new Date(v).getTime())||new Date(v).getTime()<Date.now())){S.err='book';save();paint();return;} c.next=v?v.replace('T',' '):''; PX.toast(v?L('已约好','Booked'):L('已清空预约','Booking cleared')); }
 else if(d.act==='pay'){ var a=Number($('#pP').value); if(!(a>=1&&a<=I.owe)) S.err='pay'; else { c.paid+=a; PX.toast(L('已记录收款 ','Recorded ')+yen(a)); } }
 else if(d.act==='note'){ var t=L(tx(c.n)+'，你的课时卡还剩 '+Math.max(0,I.left)+' 节（有效至 '+I.exp+'），要续卡的话告诉我～',tx(c.n)+', your card has '+Math.max(0,I.left)+' sessions left (valid to '+I.exp+'). Let me know if you’d like to renew!'); PX.copy(t,function(){PX.modal(L('续卡提醒（已复制，不会发送）','Renewal note (copied, not sent)'),'<p style="font-size:15px">'+PX.esc(t)+'</p>');}); return; }
 else if(d.act==='renew'){if((!I.done&&!I.expired)||I.owe>0){S.err='renew';save();paint();return;} var k=$('#pK').value; PX.confirm(L('开新卡？','Start a new card?'),L('旧卡记录会留在 CSV 里，新卡从今天算起，未付。','The old card stays in the CSV; the new one starts today, unpaid.'),L('开新卡','Start'),function(){ c.old=(c.old||[]).concat(c.log.map(function(l){return [l[0],l[1],c.pk];})); c.pk=k; c.start=TODAY; c.paid=0;c.next='';c.undo=[]; c.log=[]; save(); paint(); }); return; }
 else if(d.act==='add'){ var n=$('#aN').value.trim(); if(!n) S.err='name'; else if(S.cl.some(function(x){return tx(x.n)===n;})) S.err='dup'; else { var id=PX.uid(); S.cl.push({id:id,n:n,goal:{zh:'新客户',en:'New client'},pk:$('#aK').value,start:TODAY,paid:0,next:'',log:[]}); S.sel=id; PX.toast(L('已发卡','Card issued')); } }
 else if(d.act==='csv'){ var r=[[L('客户','Client'),L('日期','Date'),L('重点','Focus'),L('卡','Card')]]; S.cl.forEach(function(x){ (x.old||[]).forEach(function(l){ r.push([tx(x.n),l[0],tx(FOC[l[1]]),PK[l[2]].n]); }); x.log.forEach(function(l){ r.push([tx(x.n),l[0],tx(FOC[l[1]]),PK[x.pk].n]); }); }); PX.csv('punchcard-sessions.csv',r); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('客户和打卡记录回到示例。','Clients and sessions return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
