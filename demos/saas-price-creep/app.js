/* PriceCreep — catches silent subscription price rises. Each subscription is a row on a bank-statement strip: one cell per month with what was actually charged. A charge higher than the month before, with no notice logged, is stamped as a silent rise; the row shows intro price vs. today's price and what the creep costs per year. Every row has a cancel-by date (renewal minus the notice period) counting down from today. You can accept a rise, plan a cancellation (a reminder text is copied, nothing is sent), add a subscription with validation, roll the statement to the next month (scripted rises happen) and export CSV. Data is fictional; no bank is connected and no payment is made. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var MO=['2026-05','2026-06','2026-07','2026-08','2026-09','2026-10'];
var NEXT=[{id:'s2',p:72},{id:'s4',p:29},{id:'s1',p:25}];
function seed(){ return {today:'2026-10-20',mo:MO.slice(),step:0,err:null,subs:[
 {id:'s1',n:{zh:'云笔记 Pro',en:'CloudNotes Pro'},c:{zh:'效率',en:'Productivity'},intro:12,ch:[12,12,12,18,18,18],renew:'2026-11-03',notice:7,ack:{},plan:0},
 {id:'s2',n:{zh:'设计素材库',en:'Design asset library'},c:{zh:'设计',en:'Design'},intro:39,ch:[39,39,49,49,49,59],renew:'2026-10-28',notice:3,ack:{},plan:0},
 {id:'s3',n:{zh:'视频会员',en:'Video streaming'},c:{zh:'娱乐',en:'Entertainment'},intro:25,ch:[25,25,25,25,25,25],renew:'2026-11-15',notice:1,ack:{},plan:0},
 {id:'s4',n:{zh:'网站托管',en:'Website hosting'},c:{zh:'工作',en:'Work'},intro:9,ch:[9,9,9,9,19,19],renew:'2027-01-09',notice:30,ack:{4:1},plan:0},
 {id:'s5',n:{zh:'健身 App',en:'Fitness app'},c:{zh:'健康',en:'Health'},intro:30,ch:[30,30,30,30,30,45],renew:'2026-10-31',notice:14,ack:{},plan:0}]}; }
var st=PX.store('pricecreep',seed,1),S=st.s; function save(){ st.save(); }
function days(a,b){ return Math.round((new Date(b)-new Date(a))/864e5); }
function addD(d,n){ var t=new Date(d); t.setDate(t.getDate()+n); return t.toISOString().slice(0,10); }
function cur(s){ return s.ch[s.ch.length-1]; }
function rises(s){ var r=[]; for(var i=1;i<s.ch.length;i++) if(s.ch[i]!=null&&s.ch[i-1]!=null&&s.ch[i]>s.ch[i-1]) r.push(i); return r; }
function silent(s){ return rises(s).filter(function(i){return !s.ack[i];}); }
function yen(n){ return '¥'+Number(n).toLocaleString('en-US'); }
function errText(){ return {name:L('请填写名称','Enter a name'),price:L('价格要是大于 0 的数字','Price must be a number above 0'),date:L('续费日期要晚于今天','Renewal date must be after today'),notice:L('提前天数为 0–90','Notice period must be 0–90 days')}[S.err]||''; }
function paint(){ var tot=0,creep=0,sil=0; S.subs.forEach(function(s){ tot+=cur(s); creep+=(cur(s)-s.intro)*12; sil+=silent(s).length; });
 var rows=S.subs.length?S.subs.map(function(s){ var sl=silent(s),cb=addD(s.renew,-s.notice),left=days(S.today,cb),urg=left<0?'late':left<=7?'soon':'';
  return '<div class="pc-row'+(s.plan?' planned':'')+'"><div class="pc-nm"><b>'+PX.esc(tx(s.n))+'</b><small>'+PX.esc(tx(s.c))+'</small></div><div class="pc-strip">'+s.ch.map(function(v,i){ var up=i>0&&v!=null&&s.ch[i-1]!=null&&v>s.ch[i-1]; return '<div class="pc-cell'+(up?(s.ack[i]?' ack':' up'):'')+'"><small>'+S.mo[i].slice(5)+L('月','')+'</small><span>'+(v==null?'—':yen(v))+'</span>'+(up&&!s.ack[i]?'<em>'+L('悄悄涨价','Silent rise')+'</em>':'')+(up&&s.ack[i]?'<em>'+L('已知晓','Noticed')+'</em>':'')+'</div>'; }).join('')+'</div>'
  +'<div class="pc-fig"><span>'+L('首期 ','Intro ')+yen(s.intro)+' → <b>'+yen(cur(s))+'</b></span><span class="pc-cr">'+(cur(s)>s.intro?L('每年多花 ','Costs ')+yen((cur(s)-s.intro)*12)+L('',' more a year'):L('没涨过','No rise'))+'</span></div>'
  +'<div class="pc-cb '+urg+'"><small>'+L('最晚取消','Cancel by')+'</small><b>'+cb+'</b><span>'+(s.plan?L('已计划取消','Cancellation planned'):left<0?L('已错过，下次续费前再取消','Missed; cancel before the next renewal'):L('还剩 '+left+' 天','In '+left+' days'))+'</span></div>'
  +'<div class="pc-act">'+(sl.length?'<button class="pc-b o" data-act="ack" data-id="'+s.id+'">'+L('知道了，接受涨价','Noted, accept the rise')+'</button>':'')+(s.plan?'<button class="pc-b o" data-act="unplan" data-id="'+s.id+'">'+L('撤销取消计划','Undo plan')+'</button>':'<button class="pc-b" data-act="plan" data-id="'+s.id+'">'+L('计划取消','Plan to cancel')+'</button>')+'<button class="pc-b x" data-act="del" data-id="'+s.id+'" aria-label="'+L('删除','Remove')+'">×</button></div></div>'; }).join(''):'<p class="pc-empty">'+L('还没有订阅。在右边添加一个，或者恢复演示。','No subscriptions yet. Add one on the right, or restore the demo.')+'</p>';
 $('#app').innerHTML=PX.ribbon(L('演示：订阅和账单都是虚构的，不连接银行，不会扣款或取消','Demo: fictional subscriptions and statements; no bank connected, nothing is charged or cancelled'))
 +'<div class="pc-w"><header><h1>PriceCreep</h1><span>'+L('今天 '+S.today+' · 把银行流水里悄悄涨的订阅揪出来','Today '+S.today+' · catch the subscriptions that quietly got pricier')+'</span></header>'
 +'<div class="pc-kpi"><div><small>'+L('每月合计','Monthly total')+'</small><b>'+yen(tot)+'</b></div><div><small>'+L('涨价每年多花','Yearly cost of rises')+'</small><b class="r">'+yen(creep)+'</b></div><div><small>'+L('未知晓的涨价','Unnoticed rises')+'</small><b class="'+(sil?'r':'')+'">'+sil+'</b></div><div><small>'+L('计划取消','Planned cancellations')+'</small><b>'+S.subs.filter(function(s){return s.plan;}).length+'</b></div></div>'
 +'<div class="pc-g"><section class="pc-list">'+rows+'</section><aside class="pc-side"><h2>'+L('添加订阅','Add a subscription')+'</h2>'
 +'<label>'+L('名称','Name')+'<input id="fN" maxlength="30"></label><label>'+L('首期月费 ¥','Intro monthly price ¥')+'<input id="fP" inputmode="decimal"></label><label>'+L('下次续费日','Next renewal')+'<input id="fD" type="date"></label><label>'+L('需提前几天取消','Notice period (days)')+'<input id="fT" inputmode="numeric" value="7"></label>'
 +(S.err?'<p class="pc-err" role="alert">'+errText()+'</p>':'')+'<button class="pc-b" data-act="add">'+L('添加','Add')+'</button><hr>'
 +'<button class="pc-b" data-act="next"'+(S.step>=NEXT.length?' disabled':'')+'>'+(S.step>=NEXT.length?L('演示账单已到最后','End of demo statements'):L('翻到下个月账单','Roll to next month’s statement'))+'</button>'
 +'<button class="pc-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="pc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></aside></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset,s=S.subs.filter(function(x){return x.id===d.id;})[0];
 if(d.act==='ack'){ silent(s).forEach(function(i){ s.ack[i]=1; }); PX.toast(L('已记下：你知道这次涨价了','Noted: you know about this rise')); }
 else if(d.act==='plan'){ var cb=addD(s.renew,-s.notice),t=L('提醒：'+cb+' 前取消「'+tx(s.n)+'」，现价 '+yen(cur(s))+'/月。','Reminder: cancel “'+tx(s.n)+'” before '+cb+'; now '+yen(cur(s))+'/month.'); PX.copy(t,function(){s.plan=1;save();paint();PX.toast(L('提醒文字已复制（不会发送）','Reminder text copied (nothing is sent)'));});return; }
 else if(d.act==='unplan'){ s.plan=0; }
 else if(d.act==='del'){ PX.confirm(L('删除这条订阅？','Remove this subscription?'),tx(s.n),L('删除','Remove'),function(){ S.subs=S.subs.filter(function(x){return x!==s;}); save(); paint(); },true); return; }
 else if(d.act==='add'){ var n=$('#fN').value.trim(),p=Number($('#fP').value),dt=$('#fD').value,nt=$('#fT').value.trim();
  if(!n) S.err='name'; else if(!Number.isFinite(p)||!(p>0)||p>1000000000||Math.abs(p*100-Math.round(p*100))>1e-7) S.err='price'; else if(!dt||dt<=S.today) S.err='date'; else if(!/^\d+$/.test(nt)||+nt>90) S.err='notice';
  else { S.err=null; S.subs.push({id:PX.uid(),n:n,c:{zh:'自己添加',en:'Added by you'},intro:p,ch:S.mo.map(function(_,i){return i===S.mo.length-1?p:null;}),renew:dt,notice:+nt,ack:{},plan:0}); PX.toast(L('已添加','Added')); } }
 else if(d.act==='next'){ var m=S.mo[S.mo.length-1].split('-'),y=+m[0],mm=+m[1]+1; if(mm>12){mm=1;y++;} S.mo.shift(); S.mo.push(y+'-'+('0'+mm).slice(-2)); var ev2=NEXT[S.step]; S.step++; var oldDay=+S.today.slice(8,10),nextDate=new Date(+S.today.slice(0,4),+S.today.slice(5,7),1);nextDate.setDate(Math.min(oldDay,new Date(nextDate.getFullYear(),nextDate.getMonth()+1,0).getDate()));S.today=nextDate.getFullYear()+'-'+String(nextDate.getMonth()+1).padStart(2,'0')+'-'+String(nextDate.getDate()).padStart(2,'0');
  S.subs.forEach(function(x){ var nk={}; Object.keys(x.ack).forEach(function(k){ if(+k>1) nk[+k-1]=1; }); x.ack=nk; x.ch.shift(); x.ch.push(x.id===ev2.id?ev2.p:cur(x)==null?null:x.ch[x.ch.length-1]); if(x.plan) x.ch[x.ch.length-1]=x.ch[x.ch.length-1]; });
  PX.toast(L('新的一期账单到了','A new statement arrived')); }
 else if(d.act==='csv'){ PX.csv('pricecreep.csv',[[L('订阅','Subscription'),L('首期','Intro'),L('现价','Now'),L('每年多花','Yearly creep'),L('未知晓涨价','Unnoticed rises'),L('最晚取消','Cancel by'),L('计划取消','Planned')]].concat(S.subs.map(function(x){ return [tx(x.n),x.intro,cur(x),(cur(x)-x.intro)*12,silent(x).length,addD(x.renew,-x.notice),x.plan?L('是','yes'):L('否','no')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('订阅和账单回到示例。','Subscriptions and statements return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
