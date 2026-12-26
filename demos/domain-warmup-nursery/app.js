/* WarmUp Nursery — warming up new sending mailboxes for an opt-in newsletter/outreach team, drawn as greenhouse seed trays: each mailbox is a 30-cell tray (one cell per day), sprouts grow with the day's planned volume on a ramp (start, daily growth %, cap); "Next day" simulates the day's sends with bounce and spam-complaint rates; a bad day (bounce > 3% or complaints > 0.1%) wilts the sprout and auto-pauses the tray until you fix and resume (the ramp steps back); a pre-flight checklist (SPF/DKIM/DMARC, unsubscribe link, opt-in only list) must pass before a tray starts; schedule CSV. Domains, numbers and results are fictional; no email is sent. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function rnd(seed){ var x=Math.sin(seed)*10000; return x-Math.floor(x); }
function seed(){ return grow({day:9,sel:'m1',ms:[{id:'m1',a:'hello@mail.fernleaf-demo.com',st:5,g:20,cap:60,run:1,ck:[1,1,1,1,1],log:[]},{id:'m2',a:'team@send.orbit-demo.io',st:5,g:25,cap:50,run:1,ck:[1,1,1,1,1],log:[]},{id:'m3',a:'news@go.lumen-demo.co',st:8,g:15,cap:40,run:0,ck:[1,1,0,1,0],log:[]}]}); }
function grow(s){ s.ms.forEach(function(m,mi){ if(!m.run) return; var lv=0; for(var d=0;d<s.day;d++){ var v=vol(m,lv), b=(mi===1&&d===6)?4.2:+(0.5+rnd(d*7+mi)*1.8).toFixed(1), c=(mi===1&&d===6)?.05:+(rnd(d*3+mi)*.06).toFixed(2), bad=b>3||c>.1; m.log.push({d:d,v:v,b:b,c:c,bad:bad}); if(bad){m.run=0;m.ps=1;break;}lv++; } m.lv=lv; }); return s; }
function vol(m,lv){ return Math.min(m.cap,Math.round(m.st*Math.pow(1+m.g/100,lv))); }
var st=PX.store('warmupnursery',seed,1),S=st.s; function save(){ st.save(); }
var CK=[LL('SPF 记录已配置','SPF record set'),LL('DKIM 签名已通过','DKIM signing passes'),LL('DMARC 策略已发布','DMARC policy published'),LL('每封都有退订链接','Unsubscribe link in every email'),LL('名单全部为主动订阅/已同意','List is opt-in / consented only')];
function M(){ return S.ms.filter(function(m){return m.id===S.sel;})[0]; }
function next(m){ return vol(m,m.lv||0); }
function tray(m){ var cells=''; for(var d=0;d<30;d++){ var l=m.log.filter(function(x){return x.d===d;})[0], cls='dw-c', h=0; if(l){ h=Math.max(6,Math.round(l.v/m.cap*64)); if(l.bad) cls+=' w'; } else if(d>=S.day) cls+=' fu'; if(d===S.day) cls+=' td'; if(!l&&d<S.day) cls+=' ps'; cells+='<div class="'+cls+'" title="'+(l?L('第 '+(d+1)+' 天 · '+l.v+' 封 · 退信 '+l.b+'% · 投诉 '+l.c+'%','Day '+(d+1)+' · '+l.v+' sent · bounce '+l.b+'% · complaints '+l.c+'%'):L('第 '+(d+1)+' 天','Day '+(d+1)))+'">'+(l?'<span class="sp" style="height:'+h+'px"></span>':'')+'</div>'; }
 return '<div class="dw-tr'+(m.id===S.sel?' on':'')+'" data-m="'+m.id+'"><div class="lbl"><b data-noi18n>'+esc(m.a)+'</b><span>'+(m.complete?L('30 天预热完成','30-day warm-up complete'):m.run?L('生长中 · 明日 '+next(m)+' 封','Growing · tomorrow '+next(m)):m.ps?L('已暂停（坏天）','Paused (bad day)'):m.paused?L('已暂停','Paused'):L('未播种','Not started'))+'</span></div><div class="dw-tray">'+cells+'</div></div>'; }
function renderPage(){ var m=M(), ok=m.ck.every(Boolean), last=m.log[m.log.length-1];
 $('#app').innerHTML=PX.ribbon(L('域名、邮箱与发信结果均为虚构模拟；不会发送任何邮件，只适用于已同意的联系人','Fictional domains, mailboxes and results; nothing is sent; for consented contacts only'))+'<div class="dw-w"><div class="dw-h"><h1>WarmUp Nursery</h1><span>'+L('新发信邮箱预热温室','Greenhouse for warming up new mailboxes')+'</span></div><div class="dw-gh"><div class="dw-day">☀ '+L('模拟日','Simulated day')+' <b>'+Math.min(30,S.day+1)+'</b> / 30<span style="flex:1"></span><button class="dw-b" data-act="next">'+L('过一天 ▶','Next day ▶')+'</button></div>'+S.ms.map(tray).join('')+'</div>'
 +'<div class="dw-g"><div class="dw-p"><h2>'+L('植物标签','Plant label')+'</h2><div class="dw-tag" data-noi18n>'+esc(m.a)+'<br>'+L('起始 ','start ')+m.st+L(' 封/天 · 每天 +',' /day · +')+m.g+'% · '+L('上限 ','cap ')+m.cap+'<br>'+L('累计 ','sent ')+m.log.reduce(function(a,x){return a+x.v;},0)+(last?' · '+L('昨日退信 ','last bounce ')+last.b+'%':'')+'</div>'
 +'<div class="dw-row"><label style="font-size:14px">'+L('起始','Start')+' <input id="st" type="number" value="'+m.st+'" style="width:64px"></label><label style="font-size:14px">'+L('日增 %','Growth %')+' <input id="g" type="number" value="'+m.g+'" style="width:60px"></label><label style="font-size:14px">'+L('上限','Cap')+' <input id="cap" type="number" value="'+m.cap+'" style="width:64px"></label><button class="dw-b o" data-act="ramp">'+L('保存坡度','Save ramp')+'</button></div>'
 +'<div class="dw-row">'+(m.run?'<button class="dw-b t" data-act="pause">'+L('暂停浇水','Pause')+'</button>':'<button class="dw-b" data-act="start">'+(m.ps?L('排查后恢复','Resume after fixing'):L('播种开始预热','Plant & start'))+'</button>')+'<button class="dw-b o" data-act="csv">CSV</button><button class="dw-b o" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div>'
 +'<div class="dw-p dw-ck"><h2>'+L('播种前检查','Pre-flight checklist')+'</h2>'+CK.map(function(c,i){return '<div><label><input type="checkbox" data-ck="'+i+'"'+(m.ck[i]?' checked':'')+'> '+esc(T(c))+'</label></div>';}).join('')+'<p style="font-size:14px;color:'+(ok?'#2F5D2B':'#B5542E')+'">'+(ok?L('全部通过，可以开始。','All set — ready to start.'):L('未全部勾选前不能开始预热。','Can’t start until every item is ticked.'))+'</p><p style="font-size:14px">'+L('坏天规则：退信 > 3% 或投诉 > 0.1% 自动暂停，恢复后坡度退两级。','Bad-day rule: bounce > 3% or complaints > 0.1% auto-pauses; resuming steps the ramp back two levels.')+'</p></div></div></div>'; }
document.addEventListener('change',function(e){ var i=e.target.dataset&&e.target.dataset.ck; if(i!=null){ M().ck[+i]=e.target.checked?1:0; if(!e.target.checked&&M().run){ M().run=0; M().ps=0;M().paused=1; PX.toast(L('检查项未通过，已暂停','Checklist failed — paused')); } save(); paint(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-m],[data-act]'); if(!b) return; var d=b.dataset, m=M();
 if(d.m) S.sel=d.m;
 else if(d.act==='next'){ if(S.day>=30){ PX.toast(L('30 天预热已结束','The 30-day warm-up is complete')); return; } var bads=[]; S.ms.forEach(function(x,xi){ if(!x.run) return; var v=next(x), b2=+(0.4+rnd(S.day*11+xi*5)*2.2).toFixed(1), c2=+(rnd(S.day*13+xi)*.08).toFixed(2); if(x.id==='m2'&&S.day===10){ b2=3.6; } var bad=b2>3||c2>.1; x.log.push({d:S.day,v:v,b:b2,c:c2,bad:bad}); if(bad){ x.run=0; x.ps=1; bads.push(x.a); } else x.lv=(x.lv||0)+1; }); S.day++;if(S.day>=30)S.ms.forEach(function(x){x.run=0;x.complete=1;}); if(bads.length) PX.toast(L('坏天，已自动暂停：','Bad day, auto-paused: ')+bads.join(', ')); }
 else if(d.act==='start'){if(S.day>=30){PX.toast(L('预热已完成，可恢复演示重新开始','Warm-up complete; restore demo to restart'));return;} if(!m.ck.every(Boolean)){ PX.toast(L('先完成播种前检查','Finish the pre-flight checklist first')); return; } if(m.ps) m.lv=Math.max(0,(m.lv||0)-2); m.run=1; m.ps=0;m.paused=0; }
 else if(d.act==='pause'){ m.run=0; m.ps=0;m.paused=1; }
 else if(d.act==='ramp'){ var a=+$('#st').value,g=+$('#g').value,c=+$('#cap').value; if(!(a>=1&&a<=50)){ PX.toast(L('起始 1–50 封','Start 1–50')); return; } if(!(g>=5&&g<=40)){ PX.toast(L('日增 5–40%（太快容易进垃圾箱）','Growth 5–40% (faster risks spam folders)')); return; } if(!(c>=a&&c<=500)){ PX.toast(L('上限需 ≥ 起始且 ≤ 500','Cap must be ≥ start and ≤ 500')); return; } m.st=Math.round(a); m.g=Math.round(g); m.cap=Math.round(c); PX.toast(L('已保存','Saved')); }
 else if(d.act==='csv'){ var rows=[['mailbox','day','sent','bounce_pct','complaint_pct','bad_day']]; S.ms.forEach(function(x){ x.log.forEach(function(l){ rows.push([x.a,l.d+1,l.v,l.b,l.c,l.bad?'yes':'']); }); }); PX.csv('warmup-nursery.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('温室会恢复为示例。','The greenhouse will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'.dw-tr[data-m]',attr:'data-m',name:function(el){var m=S.ms.filter(function(x){return x.id===el.getAttribute('data-m');})[0];return L('选择邮箱','Select mailbox')+' '+m.a+' · '+el.querySelector('.lbl span').textContent;},selected:function(el){return el.getAttribute('data-m')===S.sel;}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});

 if(previous){var def=cardActions[previous.index],target=Array.prototype.find.call(document.querySelectorAll(def.selector),function(card){return card.getAttribute(def.attr)===previous.value;});if(target&&target.getAttribute('role')==='button')target.focus({preventScroll:true});else if(def.fallback){var fallback=document.querySelector(def.fallback);if(fallback)fallback.focus();}}
}
document.addEventListener('keydown',function(e){
 if(e.target.closest('.hd-bar,.hd-panel,.px-modal,button,input,select,textarea,a,[contenteditable="true"]'))return;
 if(e.key!=='Enter'&&e.key!==' ')return;
 var card=null;cardActions.some(function(def){card=e.target.closest(def.selector);return card&&card.getAttribute('role')==='button';});
 if(!card||card.getAttribute('role')!=='button')return;
 e.preventDefault();if(e.repeat)return;
 card.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
});
HD.onLang(paint); paint();
})();
