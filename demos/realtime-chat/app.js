/* ShiftTalk — store shift chat as a walkie-talkie. A channel knob (front, kitchen, stock, manager), an LCD with the last call, a big push-to-talk key that sends what you typed, quick phrases, simulated replies from fictional colleagues, an all-call with acknowledgement roll call, unread counts, mute, CSV log. Nothing leaves the page. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var CH=['front','kitchen','stock','mgr'];
function CN(c){ return {front:L('前厅','Front'),kitchen:L('后厨','Kitchen'),stock:L('仓库','Stock'),mgr:L('店长','Manager')}[c]; }
function WHO(k){ return {lin:L('小林','Lin'),zhou:L('周师傅','Chef Zhou'),ah:L('阿浩','Hao'),mei:L('梅姐','Mei')}[k]; }
var STAFF={front:'lin',kitchen:'zhou',stock:'ah',mgr:'mei'};
function PH(k){ return {help:L('前台需要支援','Front desk needs a hand'),got:L('收到','Copy that'),out:L('冰柜的鲜奶没了，补两箱','Out of fresh milk in the fridge—bring two crates'),five:L('五分钟到','There in five'),table:L('8 号桌催菜','Table 8 is asking about their food'),done:L('已处理好','Sorted'),lunch:L('谁先去吃饭？','Who’s taking lunch first?'),dry:L('地面湿滑，放了警示牌','Wet floor, sign is out')}[k]; }
var QUICK=['help','got','out','five','table','dry'];
var REPLY={front:['got','five','table'],kitchen:['got','five','done'],stock:['got','five','done'],mgr:['got','lunch','done']};
function seed(){ return {ch:'front',draft:'',mute:{},unread:{kitchen:1,stock:0,mgr:1,front:0},log:[
 {id:'m1',ch:'front',who:'lin',k:'table',t:'09:42'},{id:'m2',ch:'front',who:'me',k:'five',t:'09:43'},{id:'m3',ch:'kitchen',who:'zhou',k:'dry',t:'09:50'},{id:'m4',ch:'mgr',who:'mei',k:'lunch',t:'10:05'}],call:null}; }
var st=PX.store('shifttalk',seed,1),S=st.s; function save(){ st.save(); }
function now(){ var d=new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function txt(m){ return m.k?PH(m.k):HD.esc(m.x); }
function who(m){ return m.who==='me'?L('我','Me'):WHO(m.who); }
var timers=[];
function push(ch,who,k,x){ var m={id:PX.uid('m'),ch:ch,who:who,t:now()}; if(k) m.k=k; else m.x=x; S.log.push(m); if(ch!==S.ch&&!S.mute[ch]) S.unread[ch]=(S.unread[ch]||0)+1; if(S.log.length>200) S.log.shift(); }
function send(){ var v=S.draft.trim(); if(!v){ var k=$('.st-ptt'); k&&k.classList.add('shake'); PX.toast(L('先在下面打一句话，或点常用语','Type something below or tap a quick phrase')); return; }
 if(v.length>120){ PX.toast(L('一次最多 120 个字，说短一点','120 characters max—keep it short')); return; }
 push(S.ch,'me',null,v); S.draft=''; save(); paint(); reply(S.ch); }
function reply(ch){ if(S.mute[ch]) return; var r=REPLY[ch],k=r[Math.floor(Math.random()*r.length)]; timers.push(setTimeout(function(){ push(ch,STAFF[ch],k); save(); paint(); },1200)); }
function allcall(){ var call=S.call={t:now(),acks:{}}; CH.forEach(function(c){ push(c,'me','help'); }); save(); paint();
 ['front','kitchen','mgr'].forEach(function(c,i){ timers.push(setTimeout(function(){ if(S.call!==call) return; S.call.acks[c]=now(); push(c,STAFF[c],'got'); save(); paint(); },900+i*700)); }); }
function lcd(){ var last=S.log.filter(function(m){return m.ch===S.ch;}).slice(-1)[0]; return last?'<b>'+who(last)+'</b> '+txt(last):L('—— 安静 ——','—— quiet ——'); }
function paint(){ var msgs=S.log.filter(function(m){return m.ch===S.ch;}),c=S.call;
 $('#app').innerHTML=PX.ribbon(L('演示：同事回复为模拟，消息只存在本页','Demo: colleague replies are simulated; messages stay on this page'))
 +'<div class="st-w"><header><h1>ShiftTalk</h1><span>'+L('门店值班对讲机：拧频道、按住说话','Shift walkie-talkie: turn the knob, press to talk')+'</span></header><div class="st-g">'
 +'<section class="st-radio" aria-label="'+L('对讲机','Radio')+'"><div class="st-ant"></div><div class="st-top"><div class="st-knob" style="--r:'+(CH.indexOf(S.ch)*60-90)+'deg" aria-hidden="true"><i></i></div><span class="st-led'+(S.mute[S.ch]?' off':'')+'"></span></div>'
 +'<div class="st-lcd" aria-live="polite"><div><b>CH'+(CH.indexOf(S.ch)+1)+' '+CN(S.ch)+'</b><span>'+(S.mute[S.ch]?L('静音','MUTED'):'▮▮▮▯')+'</span></div><p>'+lcd()+'</p></div>'
 +'<div class="st-chs" role="radiogroup" aria-label="'+L('频道','Channel')+'">'+CH.map(function(k,i){var u=S.unread[k]||0;return '<button role="radio" aria-checked="'+(S.ch===k)+'" data-ch="'+k+'"><b>CH'+(i+1)+'</b><span>'+CN(k)+'</span>'+(u?'<em>'+u+'</em>':'')+'</button>';}).join('')+'</div>'
 +'<button class="st-ptt" data-act="ptt">'+L('按下发送','PUSH TO TALK')+'</button><div class="st-grille"></div>'
 +'<div class="st-row"><button class="st-b o" data-act="mute">'+(S.mute[S.ch]?L('取消静音','Unmute'):L('静音本频道','Mute channel'))+'</button><button class="st-b warn" data-act="all">'+L('全体呼叫','All-call')+'</button></div></section>'
 +'<section class="st-logw"><h2>CH'+(CH.indexOf(S.ch)+1)+' · '+CN(S.ch)+' <small>'+msgs.length+L(' 条',' calls')+'</small></h2><div class="st-log" id="stLog">'+(msgs.length?msgs.map(function(m){return '<div class="st-m'+(m.who==='me'?' me':'')+'"><span>'+m.t+' · '+who(m)+'</span><p>'+txt(m)+'</p></div>';}).join(''):'<p class="st-empty">'+L('这个频道还没人说话。打一句话，按「按下发送」。','Nobody has spoken on this channel yet. Type a line and press Push to talk.')+'</p>')+'</div>'
 +'<div class="st-quick">'+QUICK.map(function(k){return '<button data-q="'+k+'">'+PH(k)+'</button>';}).join('')+'</div>'
 +'<div class="st-in"><input id="stIn" maxlength="140" value="'+HD.esc(S.draft)+'" placeholder="'+L('说点什么…（回车发送）','Say something… (Enter to send)')+'" aria-label="'+L('消息','Message')+'"><span class="'+(S.draft.length>120?'bad':'')+'">'+S.draft.length+'/120</span></div>'
 +'<div class="st-row"><button class="st-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="st-b o" data-act="clear"'+(msgs.length?'':' disabled')+'>'+L('清空本频道','Clear channel')+'</button><button class="st-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section>'
 +'<section class="st-roll"><h2>'+L('全体点名','All-call roll')+'</h2>'+(c?'<p class="st-mute">'+L('呼叫于 ','Called at ')+c.t+'</p><ul>'+CH.map(function(k){var a=c.acks[k];return '<li class="'+(a?'ok':'no')+'"><b>'+WHO(STAFF[k])+'</b><span>'+CN(k)+'</span><em>'+(a?L('已应答 ','Acked ')+a:L('未应答','No reply'))+'</em></li>';}).join('')+'</ul>'+(Object.keys(c.acks).length<CH.length?'<button class="st-b" data-act="recall">'+L('再呼未应答的人','Re-call missing')+'</button>':'<p class="st-ok">'+L('全员到齐 ✓','Everyone answered ✓')+'</p>'):'<p class="st-mute">'+L('还没有全体呼叫。紧急时按「全体呼叫」，看谁应答了。','No all-call yet. In a pinch press All-call and see who answers.')+'</p>')+'</section></div></div>';
 var lg=$('#stLog'); if(lg) lg.scrollTop=lg.scrollHeight; }
document.addEventListener('input',function(e){ if(e.target.id!=='stIn') return; S.draft=e.target.value; save(); var s=e.target.parentNode.querySelector('span'); s.textContent=S.draft.length+'/120'; s.className=S.draft.length>120?'bad':''; });
document.addEventListener('keydown',function(e){ if(e.target.id==='stIn'&&e.key==='Enter'){ e.preventDefault(); send(); var n=$('#stIn'); n&&n.focus(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-ch],[data-act],[data-q]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.ch){ S.ch=d.ch; S.unread[d.ch]=0; save(); paint(); return; }
 if(d.q){ push(S.ch,'me',d.q); save(); paint(); reply(S.ch); return; }
 var a=d.act;
 if(a==='ptt') return send();
 if(a==='mute'){ S.mute[S.ch]=!S.mute[S.ch]; }
 else if(a==='all'){ allcall(); return; }
 else if(a==='recall'){ var call=S.call; CH.forEach(function(k){ if(!S.call.acks[k]){ push(k,'me','help'); timers.push(setTimeout(function(){ if(S.call!==call) return; S.call.acks[k]=now(); push(k,STAFF[k],'five'); save(); paint(); },1300)); } }); save(); paint(); return; }
 else if(a==='clear'){ PX.confirm(L('清空本频道？','Clear this channel?'),L('只删除 '+CN(S.ch)+' 频道的记录。','Only the '+CN(S.ch)+' channel log is removed.'),L('清空','Clear'),function(){ S.log=S.log.filter(function(m){return m.ch!==S.ch;}); save(); paint(); },true); return; }
 else if(a==='csv'){ var rows=[[L('时间','Time'),L('频道','Channel'),L('谁','Who'),L('内容','Message')]]; S.log.forEach(function(m){ rows.push([m.t,CN(m.ch),who(m),m.k?PH(m.k):m.x]); }); PX.csv('shifttalk-log.csv',rows); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('所有频道回到示例。','All channels return to the sample.'),L('恢复','Restore'),function(){ timers.forEach(clearTimeout); timers=[]; S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
