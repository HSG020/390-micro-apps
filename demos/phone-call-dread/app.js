/* CallCue — for phone-call anxiety ("telephobia"). Pending calls sit in the finger holes of a rotary phone dial,
   ordered by how much you dread them. Pick one to get a script card (opening line, up to three points, closing line),
   rehearse it against a 60-second dial-back timer, then "place" the call (simulated) and log how it actually went
   versus the dread you predicted. A ladder suggests easier calls first; every call has a text-instead fallback.
   Add calls with validation; history with predicted-vs-actual; CSV. Contacts and calls are fictional; nothing is dialled. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {view:'dial',sel:'c1',calls:[
 {id:'c1',who:LL('牙科诊所','Dental clinic'),why:LL('改约下周的洗牙','Move next week’s cleaning'),dr:2,open:LL('你好，我想改一下下周二的预约。','Hi, I’d like to move my appointment next Tuesday.'),pts:[LL('姓名和原时间','Name and current slot'),LL('周四或周五下午都行','Thu or Fri afternoon works')],close:LL('好的，谢谢，再见。','Great, thanks — bye.'),done:0},
 {id:'c2',who:LL('房东','Landlord'),why:LL('热水器坏了','The boiler is broken'),dr:3,open:LL('你好，我是 502 的租客，热水器坏了。','Hi, it’s the tenant in 502 — the boiler has stopped working.'),pts:[LL('从周一开始不出热水','No hot water since Monday'),LL('问哪天能来修','Ask when it can be fixed'),LL('我周末都在家','I’m home all weekend')],close:LL('那我等您消息，谢谢。','I’ll wait to hear back, thanks.'),done:0},
 {id:'c3',who:LL('宽带客服','Broadband support'),why:LL('退订多余的套餐','Cancel an extra add-on'),dr:4,open:LL('你好，我想取消电视附加包。','Hi, I’d like to cancel the TV add-on.'),pts:[LL('账号尾号 3381','Account ending 3381'),LL('不需要挽留优惠','Not interested in a retention offer')],close:LL('请发短信确认，谢谢。','Please confirm by text, thanks.'),done:0},
 {id:'c4',who:LL('老同学阿杰','Old friend Jay'),why:LL('祝他生日快乐','Wish him happy birthday'),dr:1,open:LL('生日快乐！突然想打给你。','Happy birthday! Thought I’d call.'),pts:[LL('问问最近怎样','Ask how he’s been')],close:LL('改天约饭！','Let’s grab food soon!'),done:0}],
 log:[{who:LL('快递站','Parcel locker desk'),dr:3,act:2,t:Date.now()-3*864e5}],rh:0,err:null}; }
function isLegacyPhoneArchive(o){
 function obj(v){return v&&typeof v==='object'&&!Array.isArray(v);}
 function has(v,k){return Object.prototype.hasOwnProperty.call(v,k);}
 function text(v){return typeof v==='string'||obj(v)&&typeof v.zh==='string'&&typeof v.en==='string';}
 function integer(v,min,max){return Number.isInteger(v)&&v>=min&&v<=max;}
 function time(v){return Number.isFinite(v)&&Math.abs(v)<=8640000000000000;}
 var required=['view','sel','calls','log','rh','err'],allowed=required.concat(['after','rehearsal','copying']);
 return obj(o)&&required.every(function(k){return has(o,k);})&&Object.keys(o).every(function(k){return allowed.indexOf(k)>=0;})
  &&(o.view==='dial'||o.view==='hist')&&Array.isArray(o.calls)&&o.calls.every(function(c){return obj(c)&&typeof c.id==='string'&&c.id.length>0&&text(c.who)&&text(c.why)&&integer(c.dr,1,4)&&text(c.open)&&Array.isArray(c.pts)&&c.pts.every(text)&&text(c.close)&&integer(c.done,0,1);})
  &&new Set(o.calls.map(function(c){return c.id;})).size===o.calls.length&&(o.sel===null||typeof o.sel==='string'&&o.calls.some(function(c){return c.id===o.sel;}))
  &&Array.isArray(o.log)&&o.log.every(function(r){return obj(r)&&text(r.who)&&integer(r.dr,1,4)&&integer(r.act,0,4)&&time(r.t)&&['why','open','close'].every(function(k){return !has(r,k)||text(r[k]);})&&(!has(r,'pts')||Array.isArray(r.pts)&&r.pts.every(text));})
  &&integer(o.rh,0,60)&&(o.err===null||o.err==='a'||o.err==='script')&&(!has(o,'after')||integer(o.after,0,1))&&(!has(o,'copying')||typeof o.copying==='boolean')
  &&(!has(o,'rehearsal')||o.rehearsal===null||obj(o.rehearsal)&&typeof o.rehearsal.id==='string'&&o.calls.some(function(c){return c.id===o.rehearsal.id;})&&time(o.rehearsal.end));
}
// Both CallCue demos used the same slot. Only copy a complete matching archive,
// preferring the old main slot, then the newest matching timestamped PX backup.
// Existing dedicated saves win; never write or remove a legacy key or backup.
try{if(localStorage.getItem('px_phone-call-dread_v1')===null){
 var legacyKey='px_callcue_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingPhoneRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyPhoneArchive(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingPhoneRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingPhoneRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_phone-call-dread_v1',raw);
}}catch(ignore){}
var st=PX.store('phone-call-dread',seed,1),S=st.s,tick=null; function save(){ st.save(); }
var ERR={a:LL('对象 1–12 个字，事由 2–30 个字，开场白 4–60 个字。','Who 1–12 characters, reason 2–30, opening line 4–60.')};
ERR.script=LL('开场与收尾各1–60字，最多三个要点，每点最多60字。','Opening and closing: 1–60 characters; up to 3 points, 60 characters each.');
function errP(){ return S.err?'<p class="cq-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function C(id){ return S.calls.filter(function(c){ return c.id===id; })[0]; }
function date(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function rehearse(){clearTimeout(tick);if(!S.rehearsal)return;S.rh=Math.max(0,Math.ceil((S.rehearsal.end-Date.now())/1000));if(!S.rh){S.rehearsal=null;PX.toast(L('排练完了，可以拨了','Rehearsal done — you’re ready'));}save();paint();if(S.rehearsal)tick=setTimeout(rehearse,500);}
function open(){ return S.calls.filter(function(c){ return !c.done; }).sort(function(a,b){ return a.dr-b.dr; }); }
var DR=[null,LL('轻松','Easy'),LL('有点紧张','A bit tense'),LL('紧张','Tense'),LL('很怕','Dreading')];
function dial(){ var os=open(),holes=10,R=110;
 var h=''; for(var i=0;i<holes;i++){ var a=(-60+i*30)*Math.PI/180,x=150+R*Math.cos(a),y=150+R*Math.sin(a),c=os[i]; h+='<button class="cq-hole'+(c?' on d'+c.dr:'')+(c&&c.id===S.sel?' sel':'')+'" style="left:'+(x/3)+'%;top:'+(y/3)+'%"'+(c?' data-sel="'+c.id+'" aria-label="'+esc(T(c.who))+'"':' disabled aria-hidden="true" tabindex="-1"')+'>'+(c?'<b>'+esc(T(c.who)).slice(0,4)+'</b>':'<small>'+((i+1)%10)+'</small>')+'</button>'; }
 return '<div class="cq-phone"><div class="cq-dial">'+h+'<div class="cq-cent"><span>'+L('待拨','to call')+'</span><b>'+os.length+'</b></div><i class="cq-stop"></i></div></div>'; }
function card(){ var c=C(S.sel); if(!c||c.done) return '<section class="cq-card"><p class="cq-mut">'+L('转盘上没有待拨电话了。','No calls left on the dial.')+'</p></section>';
 return '<section class="cq-card cq-script"><div class="cq-top"><h2>'+esc(T(c.who))+'</h2><span class="cq-dr d'+c.dr+'">'+T(DR[c.dr])+'</span></div><p class="cq-why">'+esc(T(c.why))+'</p><ol class="cq-lines"><li><small>'+L('开场','Open')+'</small>'+esc(T(c.open))+'</li>'+c.pts.map(function(p){ return '<li><small>'+L('要点','Point')+'</small>'+esc(T(p))+'</li>'; }).join('')+'<li><small>'+L('收尾','Close')+'</small>'+esc(T(c.close))+'</li></ol><form id="cqScript"><label class="cq-f">'+L('编辑开场','Edit opening')+'<input id="sOpen" maxlength="60" value="'+esc(T(c.open))+'"></label><label class="cq-f">'+L('最多三个要点，每行一个','Up to three points, one per line')+'<textarea id="sPoints" rows="3">'+esc(c.pts.map(T).join('\n'))+'</textarea></label><label class="cq-f">'+L('收尾句','Closing line')+'<input id="sClose" maxlength="60" value="'+esc(T(c.close))+'"></label><button class="cq-b o">'+L('保存提词卡','Save script')+'</button>'+errP()+'</form>'
 +'<div class="cq-rh"><button class="cq-b o" data-act="rh">'+(S.rh>0&&S.rehearsal&&S.rehearsal.id===c.id?L('排练中 ','Rehearsing ')+S.rh+'s':L('排练 60 秒','Rehearse 60 s'))+'</button>'+(S.rehearsal&&S.rehearsal.id===c.id?'<button class="cq-b o" data-act="rh-demo">'+L('演示：完成60秒排练','Demo: finish the 60-second rehearsal')+'</button>':'')+'<div class="cq-bar"><i style="width:'+(S.rh&&S.rehearsal&&S.rehearsal.id===c.id?(60-S.rh)/60*100:0)+'%"></i></div></div>'
 +'<div class="cq-row"><button class="cq-b" data-act="call">'+L('拨出（模拟）','Place call (simulated)')+'</button><button class="cq-lk" data-act="txt">'+L('改发短信','Text instead')+'</button></div>'
 +(S.after?'<div class="cq-after"><b>'+L('实际感觉怎样？','How did it actually feel?')+'</b><div>'+[1,2,3,4].map(function(n){ return '<button class="cq-chip d'+n+'" data-act2="'+n+'">'+T(DR[n])+'</button>'; }).join('')+'</div><small>'+L('你预估的是：','You predicted: ')+T(DR[c.dr])+'</small></div>':'')+'</section>'; }
function main(){ var os=open(),easy=os[0];
 return '<div class="cq-main"><section class="cq-card cq-dc">'+dial()+(os.length>10?'<div class="cq-overflow">'+os.slice(10).map(function(c){return '<button class="cq-b o" data-sel="'+c.id+'">'+esc(T(c.who))+'</button>';}).join('')+'</div>':'')+'<p class="cq-mut">'+L('按害怕程度排在指孔里：从最轻松的开始拨。','Ordered by dread in the finger holes — start with the easiest.')+(easy?' '+L('建议先打：','Try first: ')+'<b>'+esc(T(easy.who))+'</b>':'')+'</p></section>'+card()+'</div>'; }
function hist(){ var g=S.log.filter(function(x){ return x.act; }),better=g.filter(function(x){ return x.act<x.dr; }).length;
 return '<div class="cq-main two"><section class="cq-card"><h2>'+L('打过的电话','Calls made')+'</h2>'+(S.log.length?'<p class="cq-big">'+better+'/'+g.length+'</p><p class="cq-mut">'+L('次比预想的轻松','were easier than you feared')+'</p><ul class="cq-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+esc(T(x.who))+'</b><span>'+L('预估 ','feared ')+T(DR[x.dr])+' → '+(x.act?T(DR[x.act]):L('改发短信','texted'))+'</span></li>'; }).join('')+'</ul>':'<p class="cq-mut">'+L('还没有记录。','Nothing logged yet.')+'</p>')+'</section>'
 +'<form id="cqA" class="cq-card" novalidate><h2>'+L('加一个要打的电话','Add a call')+'</h2><label class="cq-f">'+L('打给谁','Who')+'<input id="aW" maxlength="20"></label><label class="cq-f">'+L('为了什么','Why')+'<input id="aY" maxlength="40"></label><label class="cq-f">'+L('开场白','Opening line')+'<input id="aO" maxlength="80"></label><label class="cq-f">'+L('有多怕','Dread')+'<select id="aD">'+[1,2,3,4].map(function(n){ return '<option value="'+n+'">'+T(DR[n])+'</option>'; }).join('')+'</select></label><button class="cq-b">'+L('放进转盘','Put on the dial')+'</button>'+errP()+'</form></div>'; }
function paint(){ var tabs=[['dial',L('转盘','Dial')],['hist',L('记录','Log')]];
 $('#app').innerHTML=PX.ribbon(L('联系人与通话均为虚构；不会真的拨号','Contacts and calls are fictional; nothing is dialled'))+'<div class="cq-wrap"><header class="cq-h"><div><h1>CallCue</h1><p>'+L('怕打电话？先把要说的话写在转盘旁边','Dread phone calls? Put the script next to the dial first')+'</p></div><nav class="cq-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='hist'?hist():main())+'<div class="cq-foot"><button class="cq-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="cq-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function finish(act){var c=C(S.sel);if(!c||c.done)return;if(S.rehearsal&&S.rehearsal.id===c.id){clearTimeout(tick);tick=null;S.rehearsal=null;S.rh=0;} c.done=1; S.log.push({why:c.why,open:c.open,pts:c.pts.slice(),close:c.close,who:c.who,dr:c.dr,act:act,t:Date.now()}); S.after=0; var o=open()[0]; S.sel=o?o.id:null; }
document.addEventListener('submit',function(e){ e.preventDefault();if(e.target.id==='cqScript'){var c=C(S.sel),op=$('#sOpen').value.trim(),pts=$('#sPoints').value.split('\n').map(function(v){return v.trim();}).filter(Boolean),cl=$('#sClose').value.trim();if(!op||op.length>60||!cl||cl.length>60||pts.length>3||pts.some(function(v){return v.length>60;})){S.err='script';}else{c.open=LL(op,op);c.pts=pts.map(function(v){return LL(v,v);});c.close=LL(cl,cl);S.err=null;}save();paint();return;} if(e.target.id!=='cqA') return; S.err=null; var w=$('#aW').value.trim(),y=$('#aY').value.trim(),o=$('#aO').value.trim(),l=function(s){ return Array.from(s).length; };
 if(l(w)<1||l(w)>12||l(y)<2||l(y)>30||l(o)<4||l(o)>60) S.err='a'; else { var c={id:PX.uid('c'),who:LL(w,w),why:LL(y,y),dr:+$('#aD').value,open:LL(o,o),pts:[],close:LL('好的，谢谢，再见。','Great, thanks — bye.'),done:0}; S.calls.push(c); S.sel=c.id; S.view='dial'; PX.toast(L('已放进转盘','On the dial')); } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-act2],[data-sel]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view; else if(d.sel){ S.sel=d.sel; S.after=0; }
 else if(d.act==='rh'){if(S.rehearsal){clearTimeout(tick);tick=null;S.rh=0;S.rehearsal=null;}else{S.rehearsal={id:S.sel,end:Date.now()+60000};S.rh=60;rehearse();}}

 else if(d.act==='rh-demo'){if(S.rehearsal){S.rehearsal.end=Date.now();rehearse();}}
 else if(d.act==='call'){ S.after=1; PX.toast(L('通话已结束（模拟）','Call ended (simulated)')); }
 else if(d.act2){ finish(+d.act2); PX.toast(L('记下了','Logged')); }
 else if(d.act==='txt'){ var c=C(S.sel),msg=T(c.open)+' '+c.pts.map(T).join(L('；','; '))+' '+T(c.close); if(S.copying)return;var copyingState=S;S.copying=true;var cid=c.id;PX.copy(msg,function(){if(S!==copyingState||!C(cid)||C(cid).done)return;var current=S.sel;S.sel=cid;finish(0);if(current!==cid)S.sel=current;PX.toast(L('已复制成短信，自己发送','Copied as a text — send it yourself'));save();paint();}).finally(function(){if(S===copyingState){S.copying=false;save();}});return; }
 else if(d.act==='csv'){ PX.csv('callcue.csv',[[L('对象','Who'),L('预估','Feared'),L('实际','Actual'),L('日期','Date'),L('事由','Reason'),L('开场','Opening'),L('要点','Points'),L('收尾','Closing')]].concat(S.log.map(function(x){ return [T(x.who),T(DR[x.dr]),x.act?T(DR[x.act]):L('改发短信','texted'),date(x.t),x.why?T(x.why):'',x.open?T(x.open):'',(x.pts||[]).map(T).join(' / '),x.close?T(x.close):'']; }).concat(S.calls.filter(function(c){ return !c.done; }).map(function(c){ return [T(c.who),T(DR[c.dr]),L('待拨','pending'),'',T(c.why),T(c.open),c.pts.map(T).join(' / '),T(c.close)]; })))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('转盘和记录回到示例。','Dial and log return to the sample.'),L('恢复','Restore'),function(){ if(tick){ clearTimeout(tick); tick=null; } S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
S.copying=false;
HD.onLang(function(){ S=st.s; paint(); });if(S.rehearsal)rehearse();else {S.rh=0;paint();}
})();
