/* MicCircle — running a voice chat room as its host: eight mic seats ring the host, speakers pulse; the stream mixes voice-note bubbles (tap to "play" — simulated, there is no real audio) and text; hold the talk bar to record a simulated voice note (min 1s, max 60s); the host drawer manages the mic queue (approve into a free seat, max 8), mutes or removes seats (with confirm), locks seats, and keeps a keyword filter that auto-hides matching text messages for review; moderation log CSV and room rules TXT. Room, users and messages are fictional; no audio is captured, no gifts or payments. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var COL=['#7FD8BE','#FFD166','#A0C4FF','#FFADAD','#CDB4DB','#B9FBC0','#FDFFB6','#9BF6FF'];
function seed(){ return {sel:-1,seats:[{u:'Layla',m:0,sp:1},{u:'Omar',m:0,sp:0},{u:'Noor',m:1,sp:0},{u:'Karim',m:0,sp:1},null,{u:'Sami',m:0,sp:0},null,{lock:1}],q:['Yara','Hadi','Mina'],kw:['spam','dm me','transfer'],msgs:[{u:'Layla',v:7},{u:'Omar',t:'Evening everyone 👋'},{u:'Karim',v:14},{u:'Hadi',t:'DM me for a free bonus',h:1},{u:'Noor',t:'Topic tonight: favourite street food'},{u:'host',v:4}],log:[{t:'21:02',a:'auto-hide',x:'Hadi: DM me for a free bonus'}]}; }
var st=PX.store('miccircle',seed,1),S=st.s; function save(){ st.save(); }
var PLAY=-1, REC=0, T0=0,PID=null,playTimer=null;
function av(n){ return n[0].toUpperCase(); }
function col(n){ var h=0; for(var i=0;i<n.length;i++) h=(h*31+n.charCodeAt(i))%COL.length; return COL[h]; }
function wave(n,sd){ var s=''; for(var i=0;i<Math.min(22,6+n);i++){ var h=4+Math.round(Math.abs(Math.sin((i+1)*(sd+3)))*14); s+='<i style="height:'+h+'px;animation-delay:'+(i%5)*.08+'s"></i>'; } return s; }
function lg(a,x){ S.log.unshift({t:new Date().toTimeString().slice(0,5),a:a,x:x}); }
function flag(t){ var l=t.toLowerCase(); return S.kw.some(function(k){return k&&l.indexOf(k.toLowerCase())>=0;}); }
function renderPage(){ var R=80, cx='50%', cy=125;
 var ring='<div class="st hs on" style="left:'+cx+';top:'+cy+'px"><div class="av">★</div><small>'+L('房主（你）','Host (you)')+'</small></div>'+S.seats.map(function(s,i){ var a=(i/8)*Math.PI*2-Math.PI/2, c=Math.cos(a), x='calc('+(50+c*50).toFixed(3)+'% '+(c<0?'+':'-')+' '+Math.abs(c*32).toFixed(3)+'px)', y=cy+Math.sin(a)*R*1.1; if(!s) return '<div class="st em'+(S.sel===i?' on':'')+'" data-s="'+i+'" style="left:'+x+';top:'+y+'px"><div class="av">'+(i+1)+'</div><small>'+L('空位','Free')+'</small></div>'; if(s.lock) return '<div class="st em'+(S.sel===i?' on':'')+'" data-s="'+i+'" style="left:'+x+';top:'+y+'px"><div class="av">🔒</div><small>'+L('已锁','Locked')+'</small></div>'; return '<div class="st'+(s.sp&&!s.m?' sp':'')+(s.m?' mt':'')+(S.sel===i?' on':'')+'" data-s="'+i+'" style="left:'+x+';top:'+y+'px"><div class="av" style="background:'+col(s.u)+'">'+av(s.u)+'</div><small data-noi18n>'+esc(s.u)+'</small></div>'; }).join('');
 var cs=S.msgs.map(function(m,i){ var me=m.u==='host', who=me?L('我','Me'):m.u; return '<div class="mg'+(me?' me':'')+'"><span class="who" data-noi18n>'+esc(who)+'</span>'+(m.v?'<div class="vb'+(PLAY===i?' pl':'')+'" data-pv="'+i+'"><span>'+(PLAY===i?'❚❚':'▶')+'</span><span class="wv">'+wave(m.v,i)+'</span><b>'+m.v+'″</b></div>':'<div class="tx'+(m.h?' fl hid':'')+'" data-noi18n>'+(m.h?L('［已隐藏待审］','[hidden for review]'):esc(m.t))+'</div>')+'</div>'; }).join('');
 var s=S.sel>=0?S.seats[S.sel]:null, ins='';
 if(S.sel>=0){ ins='<h2>'+L(S.sel+1+' 号麦','Seat '+(S.sel+1))+'</h2>'+(s&&!s.lock?'<div data-noi18n style="font-size:15px">'+esc(s.u)+(s.m?' · 🔇':'')+'</div><div class="vr-row"><button class="vr-b" data-act="mute">'+(s.m?L('解除静音','Unmute'):L('静音','Mute'))+'</button><button class="vr-b r" data-act="kick">'+L('请下麦','Remove from seat')+'</button></div>':'<div class="vr-row"><button class="vr-b" data-act="lock">'+(s&&s.lock?L('解锁麦位','Unlock seat'):L('锁定麦位','Lock seat'))+'</button></div>'); }
 var hidden=S.msgs.map(function(m,i){return [m,i];}).filter(function(x){return x[0].h;});
 $('#app').innerHTML=PX.ribbon(L('房间、用户与消息均为虚构；语音为模拟，不采集任何声音；没有礼物或付费','Fictional room, users and messages; voice notes are simulated, nothing is recorded; no gifts or payments'))+'<div class="vr-w"><div class="vr-ph"><div class="vr-tp"><h1>🌙 Souk Talk</h1><span>'+L('夜聊语音房 · 在线 37','Night chat room · 37 online')+'</span></div><div class="vr-ring">'+ring+'</div><div class="vr-cs" id="cs">'+cs+'</div><div class="vr-bt"><input id="tx" placeholder="'+L('说点什么…','Say something…')+'"><button class="vr-b c" data-act="send">'+L('发送','Send')+'</button><button class="vr-hold" id="hold">'+L('按住说话','Hold to talk')+'</button></div></div>'
 +'<div class="vr-dr">'+ins+'<h2 style="margin-top:'+(ins?14:0)+'px">'+L('上麦申请','Mic queue')+' ('+S.q.length+')</h2>'+(S.q.length?S.q.map(function(u,i){return '<div class="vr-q"><span data-noi18n>'+esc(u)+'</span><span><button class="vr-b c" data-ok="'+i+'">'+L('同意','Approve')+'</button> <button class="vr-b" data-no="'+i+'">'+L('拒绝','Decline')+'</button></span></div>';}).join(''):'<p style="font-size:14px">'+L('暂无申请','Nobody waiting')+'</p>')
 +'<h2 style="margin-top:14px">'+L('关键词过滤','Keyword filter')+'</h2><div class="vr-row">'+S.kw.map(function(k,i){return '<button class="vr-b" data-kw="'+i+'" title="'+L('移除','remove')+'">'+esc(k)+' ×</button>';}).join('')+'</div><div class="vr-row"><input id="kw" placeholder="'+L('新关键词','New keyword')+'" style="width:140px"><button class="vr-b" data-act="kw">'+L('添加','Add')+'</button></div>'
 +'<h2 style="margin-top:14px">'+L('待审消息','Held messages')+' ('+hidden.length+')</h2>'+(hidden.length?hidden.map(function(x){return '<div class="vr-q"><span data-noi18n>'+esc(x[0].u+': '+x[0].t)+'</span><span><button class="vr-b" data-rel="'+x[1]+'">'+L('放行','Release')+'</button> <button class="vr-b r" data-delm="'+x[1]+'">'+L('删除','Delete')+'</button></span></div>';}).join(''):'<p style="font-size:14px">'+L('没有待审消息','Nothing held')+'</p>')
 +'<h2 style="margin-top:14px">'+L('管理日志','Moderation log')+'</h2><div class="vr-lg">'+S.log.map(function(l){return l.t+' · '+esc(l.a)+' · <span data-noi18n>'+esc(l.x)+'</span>';}).join('<br>')+'</div><div class="vr-row"><button class="vr-b" data-act="csv">CSV</button><button class="vr-b" data-act="rules">'+L('房规 TXT','Rules TXT')+'</button><button class="vr-b" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div></div>';
 var c=$('#cs'); if(c) c.scrollTop=c.scrollHeight; }
function stopRec(){ if(!REC) return; REC=0; PID=null; var s=Math.round((Date.now()-T0)/1000); if(s<1){ PX.toast(L('说话时间太短','Too short')); } else { S.msgs.push({u:'host',v:Math.min(60,s)}); save(); } paint(); }
document.addEventListener('pointerdown',function(e){ if(e.target.id==='hold'&&!REC&&e.button===0&&e.isPrimary!==false){ REC=1;PID=e.pointerId; T0=Date.now(); e.target.classList.add('rec'); e.target.textContent=L('松开发送（模拟）','Release to send (simulated)'); } });
document.addEventListener('pointerup',function(e){if(REC&&e.pointerId===PID)stopRec();}); document.addEventListener('pointercancel',function(e){if(REC&&e.pointerId===PID){REC=0;PID=null;paint();}});
document.addEventListener('keydown',function(e){
 if(e.target.id==='hold'&&(e.key===' '||e.key==='Enter')){
  e.preventDefault();if(e.repeat||REC)return;
  REC=1;PID='keyboard';T0=Date.now();e.target.classList.add('rec');e.target.textContent=L('松开发送（模拟）','Release to send (simulated)');return;
 }
 if(e.key==='Escape'&&REC&&PID==='keyboard'){e.preventDefault();REC=0;PID=null;paint();$('#hold').focus();return;}
 if(e.key==='Enter'&&e.target.id==='tx'){e.preventDefault();$('[data-act=send]').click();}
});
document.addEventListener('keyup',function(e){
 if(REC&&PID==='keyboard'&&(e.key===' '||e.key==='Enter')){e.preventDefault();stopRec();$('#hold').focus();}
});
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-s],[data-pv],[data-act],[data-ok],[data-no],[data-kw],[data-rel],[data-delm]'); if(!b) return; var d=b.dataset, s=S.sel>=0?S.seats[S.sel]:null;
 if(d.s!=null) S.sel=S.sel===+d.s?-1:+d.s;
 else if(d.pv!=null){ clearTimeout(playTimer);var i=+d.pv; PLAY=PLAY===i?-1:i; if(PLAY>=0){ var k=PLAY; playTimer=setTimeout(function(){ if(PLAY===k){ PLAY=-1; paint(); } },Math.min(4000,S.msgs[k].v*300)); } paint(); return; }
 else if(d.act==='send'){ var t=$('#tx').value.trim(); if(!t) return; if(t.length>200){ PX.toast(L('最多 200 字','Max 200 characters')); return; } var h=flag(t)?1:0; S.msgs.push({u:'host',t:t,h:h}); if(h){ lg('auto-hide','host: '+t); PX.toast(L('命中关键词，已隐藏待审','Matched a keyword — held for review')); } }
 else if(d.act==='mute'){ s.m=s.m?0:1; lg(s.m?'mute':'unmute',s.u); }
 else if(d.act==='kick'){ PX.confirm(L('请 '+s.u+' 下麦？','Remove '+s.u+' from the seat?'),L('对方回到听众席。','They go back to the audience.'),L('请下麦','Remove'),function(){ lg('remove',s.u); S.seats[S.sel]=null; save(); paint(); },true); return; }
 else if(d.act==='lock'){ if(s&&s.lock) S.seats[S.sel]=null; else S.seats[S.sel]={lock:1}; }
 else if(d.ok!=null){ var f=S.seats.indexOf(null); if(f<0){ PX.toast(L('8 个麦位都满了（锁定的不算空位）','All 8 seats are taken (locked seats aren’t free)')); return; } var u=S.q.splice(+d.ok,1)[0]; S.seats[f]={u:u,m:0,sp:0}; lg('approve',u+' → '+(f+1)); }
 else if(d.no!=null){ lg('decline',S.q.splice(+d.no,1)[0]); }
 else if(d.kw!=null){ S.kw.splice(+d.kw,1); }
 else if(d.act==='kw'){ var k=$('#kw').value.trim(); if(k.length<2){ PX.toast(L('关键词至少 2 个字','At least 2 characters')); return; } if(S.kw.indexOf(k)>=0){ PX.toast(L('已存在','Already listed')); return; } S.kw.push(k); var n=0; S.msgs.forEach(function(m){ if(m.t&&!m.h&&flag(m.t)){ m.h=1; n++; lg('auto-hide',m.u+': '+m.t); } }); if(n) PX.toast(L('新规则隐藏了 '+n+' 条','New rule held '+n)); }
 else if(d.rel!=null){ var m=S.msgs[+d.rel]; m.h=0; lg('release',m.u+': '+m.t); }
 else if(d.delm!=null){ var m2=S.msgs.splice(+d.delm,1)[0]; lg('delete',m2.u+': '+m2.t); }
 else if(d.act==='csv'){ PX.csv('miccircle-moderation.csv',[['time','action','detail']].concat(S.log.map(function(l){return [l.t,l.a,l.x];}))); return; }
 else if(d.act==='rules'){ HD.download('souk-talk-rules.txt',[L('Souk Talk 语音房房规','Souk Talk room rules'),'',L('1. 上麦先排队，房主同意后上麦。','1. Join the mic queue; the host approves.'),L('2. 禁止广告、拉人私聊、转账要求。','2. No ads, DM-baiting or money requests.'),L('3. 关键词：','3. Filtered words: ')+S.kw.join(', '),L('4. 静音或请下麦由房主决定。','4. The host may mute or remove speakers.'),'',L('演示文件：房间与用户均为虚构。','Demo document: fictional room and users.')].join('\n')+'\n','text/plain'); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('房间会恢复。','The room will be restored.'),L('恢复','Restore'),function(){ REC=0;PID=null;PLAY=-1;clearTimeout(playTimer);S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'.st[data-s]',attr:'data-s',name:function(el){var index=+el.getAttribute('data-s'),s=S.seats[index];return L('选择麦位 ','Select mic seat ')+(index+1)+' · '+(!s?L('空位','Free'):s.lock?L('已锁','Locked'):s.u+(s.m?' · '+L('已静音','Muted'):''));},selected:function(el){return +el.getAttribute('data-s')===S.sel;}},{selector:'.vb[data-pv]',attr:'data-pv',name:function(el){var index=+el.getAttribute('data-pv'),m=S.msgs[index];return (PLAY===index?L('停止','Stop'):L('播放','Play'))+' · '+(m.u==='host'?L('我','Me'):m.u)+' · '+L('模拟语音 ','Simulated voice note ')+m.v+L(' 秒',' seconds');},selected:function(el){return +el.getAttribute('data-pv')===PLAY;}}];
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
