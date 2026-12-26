/* RantTube — "speak for me": vent first, then send something you won't regret. Type the rant into the brass capsule; the heat gauge scores it (insults, swearing, !!!, ALL CAPS, "always/never"); "Send through the tube" (simulated AI, rule-based) keeps the facts it finds (dates, times, amounts, what happened), drops insults and generalisations, adds a clear ask, and returns three slips — calm, firm, light — for the chosen recipient (landlord, colleague, roommate, customer service); a 10-second cooling lamp must turn green before copying; the rant can be shredded; nothing is ever sent; history of copied slips can be exported. Everything stays on this device. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var BAD=/(傻|蠢|垃圾|废物|有病|滚|他妈|妈的|tmd|cnm|idiot|stupid|moron|trash|useless|wtf|f+u+c+k\w*|shit|damn)/gi;
var GEN=/(总是|从来|永远|每次都|always|never|every single time)/gi;
function SAMPLE(){ return L('房东又不修热水器！！！10月12号就报修了，到现在快一周，每次都说明天来，垃圾房东，我每月 3200 准时交租，他倒好，永远拖。','The landlord STILL hasn\'t fixed the water heater!!! I reported it on Oct 12, almost a week ago, and every single time it\'s "tomorrow". Useless. I pay $450 on time every month and he always drags his feet.'); }
function seed(){ return {tx:SAMPLE(),to:'land',out:null,cool:0,hist:[]}; }
var st=PX.store('ranttube',seed,1),S=st.s; function save(){ st.save(); }
function TO(k){ return {land:L('房东','Landlord'),col:L('同事','Colleague'),room:L('室友','Roommate'),cs:L('客服','Customer service')}[k]; }
function heat(t){ var s=0; s+=(t.match(BAD)||[]).length*22; s+=(t.match(GEN)||[]).length*10; s+=Math.min(30,(t.match(/[!！]/g)||[]).length*4); s+=(t.match(/\b[A-Z]{3,}\b/g)||[]).length*8; return Math.min(100,s); }
function facts(t){ var f=[]; (t.match(/\d{1,2}\s*月\s*\d{1,2}\s*[号日]|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}/gi)||[]).forEach(function(x){f.push(x);}); (t.match(/[¥$]\s?\d[\d,.]*|\d[\d,.]*\s?(?:元|块)|\d{3,}/g)||[]).forEach(function(x){f.push(x);}); (t.match(/快一周|一周|\d+\s*天|\d+\s*days?|a week/gi)||[]).forEach(function(x){f.push(x);}); return f.filter(function(x,i,a){return a.indexOf(x)===i;}); }
function topic(t){ var m=t.match(/热水器|空调|网|噪音|快递|退款|报销|deadline|water heater|heater|wifi|noise|refund|parcel|invoice/i); return m?m[0]:L('这件事','this'); }
function gen(){var t=S.tx||(S.out&&S.out.clean)||'',F=facts(t),clean=t.replace(BAD,'').replace(GEN,'').replace(/[!！]+/g,L('。','.')).replace(/\s+/g,' ').trim(),who=TO(S.to);
 var asks={land:L('请确认具体维修或处理时间，我可以配合安排。','Please confirm a specific repair or resolution time; I can coordinate.'),col:L('请确认负责人和完成时间，方便我们安排后续工作。','Please confirm the owner and completion time so we can plan the next steps.'),room:L('我们能否商量一个双方都能执行的安排？','Could we agree an arrangement that works for both of us?'),cs:L('请核对订单并告知处理进度与预计完成时间。','Please check the order and share the status and expected completion time.')},ask=asks[S.to];
 return {to:who,clean:clean,calm:L('你好，想沟通一下：','Hi, I’d like to discuss this: ')+clean+' '+ask+L(' 谢谢。',' Thank you.'),firm:L('你好，情况如下：','Hello, here are the facts: ')+clean+' '+ask+L(' 如暂时无法处理，请给出明确替代方案。',' If that is not possible yet, please give a clear alternative.'),light:L('嗨，来同步一下：','Hey, a quick update: ')+clean+' '+ask+L(' 先谢谢啦。',' Thanks in advance.'),heat:heat(t),kept:F,dropped:(t.match(BAD)||[]).concat(t.match(GEN)||[])};}

var timer=0;
function paint(){ var h=heat(S.tx), O=S.out, cool=S.cool>0;
 $('#app').innerHTML=PX.ribbon(L('AI 改写为本地规则模拟；不会发送任何消息，内容只存在本机','AI rewriting is a local rule-based simulation; nothing is sent and text stays on this device'))+'<div class="rt-w"><h1>RantTube</h1><div style="font-size:14px">'+L('先吐槽，再发一句不后悔的话','Vent first, then send something you won\'t regret')+'</div>'
 +'<div class="rt-g"><div class="rt-in"><b>'+L('吐槽入口（只有你看得到）','Rant inlet (only you can see this)')+'</b><textarea id="tx" data-noi18n>'+esc(S.tx)+'</textarea><div class="rt-ctx"><label>'+L('发给','To')+'<select id="to">'+['land','col','room','cs'].map(function(k){return '<option value="'+k+'"'+(k===S.to?' selected':'')+'>'+TO(k)+'</option>';}).join('')+'</select></label><div><div class="rt-gauge"><i style="transform:rotate('+(h*1.8-90)+'deg)"></i></div><div class="rt-gl">'+L('火气 ','Heat ')+h+'/100</div></div></div>'
  +'<button class="rt-b" data-act="send">'+L('投进管道（模拟 AI）','Send through the tube (simulated AI)')+'</button><button class="rt-b o" data-act="shred">'+L('碎纸：删掉吐槽','Shred the rant')+'</button><button class="rt-b o" data-act="sample">'+L('示例','Sample')+'</button></div>'
 +'<div class="rt-tube" aria-hidden="true"><span class="rt-cap'+(O?' go':'')+'"></span></div>'
 +'<div class="rt-out">'+(O?[['calm',L('克制','Calm')],['firm',L('坚定','Firm')],['light',L('轻松','Light')]].map(function(k){return '<div class="rt-sl"><b>'+k[1]+' · '+L('发给','to')+' '+TO(S.to)+'</b><span data-noi18n>'+esc(O[k[0]])+'</span><div><span class="rt-lamp'+(cool?'':' g')+'"></span>'+(cool?L('冷静中 '+S.cool+' 秒','Cooling '+S.cool+'s'):L('可以复制了','Ready to copy'))+' <button class="rt-b" data-cp="'+k[0]+'"'+(cool?' disabled':'')+'>'+L('复制','Copy')+'</button></div></div>';}).join('')
   +'<div class="rt-rm">'+L('保留的事实：','Facts kept: ')+(O.kept.length?O.kept.map(esc).join(' · '):L('没找到日期或金额，建议补充','no dates or amounts found — consider adding them'))+'<br>'+L('去掉的情绪词：','Heat removed: ')+(O.dropped.length?O.dropped.map(function(x){return '<s data-noi18n>'+esc(x)+'</s>';}).join(' '):L('无','none'))+'</div>'
  :'<div class="rt-sl"><b>'+L('出口','Outlet')+'</b>'+L('写下吐槽，投进管道，这里会出来三张得体的消息纸条。','Write the rant and send it through — three tactful message slips will arrive here.')+'</div>')
  +'<div class="rt-rm">'+L('已复制 ','Copied ')+S.hist.length+L(' 条',' slip(s)')+' <button class="rt-b o" data-act="txt">'+L('导出记录 TXT','Export history TXT')+'</button><button class="rt-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div></div>'; }
function tick(){clearTimeout(timer);if(S.cool<=0)return;S.until=S.until||Date.now()+S.cool*1000;S.cool=Math.max(0,Math.ceil((S.until-Date.now())/1000));save();paint();if(S.cool>0)timer=setTimeout(tick,250);}
var pendingCopy=null;

document.addEventListener('input',function(e){ if(e.target.id==='tx'){ S.tx=e.target.value; save(); var g=document.querySelector('.rt-gauge i'),h=heat(S.tx); if(g) g.style.transform='rotate('+(h*1.8-90)+'deg)'; var gl=document.querySelector('.rt-gl'); if(gl) gl.textContent=L('火气 ','Heat ')+h+'/100'; } });
document.addEventListener('change',function(e){ if(e.target.id==='to'){ S.to=e.target.value; if(S.out){S.out=gen();S.cool=10;S.until=Date.now()+10000;tick();} save(); paint(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-cp]'); if(!b) return; var d=b.dataset;
 if(d.cp){if(!S.out||S.cool>0||Date.now()<(S.until||0))return;if(pendingCopy===S.out)return;var out=S.out,state=S,text=out[d.cp];pendingCopy=out;PX.copy(text,function(){if(S!==state||S.out!==out)return;S.hist.push({at:new Date().toLocaleString(),to:out.to,tone:d.cp,t:text});PX.toast(L('已复制（不会自动发送）','Copied (never sent automatically)'));save();paint();}).finally(function(){if(pendingCopy===out)pendingCopy=null;});return;}

 else if(d.act==='send'){ if(S.tx.trim().length<8){ PX.toast(L('多写几句再投，至少 8 个字','Write a bit more — at least 8 characters')); return; } S.out=gen();S.cool=10;S.until=Date.now()+10000; save(); paint(); tick(); return; }
 else if(d.act==='shred'){ PX.confirm(L('碎掉这段吐槽？','Shred this rant?'),L('原文会被删除，纸条保留。','The original is deleted; slips stay.'),L('碎纸','Shred'),function(){ S.tx='';if(S.out)S.out.dropped=[];save(); paint(); PX.toast(L('吐槽已粉碎','Rant shredded')); },true); return; }
 else if(d.act==='sample'){ clearTimeout(timer);S.tx=SAMPLE();S.out=null;S.cool=0;S.until=0; }
 else if(d.act==='txt'){ if(!S.hist.length){ PX.toast(L('还没有复制过纸条','No slips copied yet')); return; } HD.download('ranttube-history.txt',L('RantTube 已复制纸条（只含改写后的消息，不含吐槽原文）\n\n','RantTube copied slips (rewritten messages only, no original rants)\n\n')+S.hist.map(function(h){return h.at+' · '+h.to+' · '+h.tone+'\n'+h.t;}).join('\n\n')+'\n','text/plain'); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('吐槽、纸条和记录都会清空。','Rant, slips and history are cleared.'),L('恢复','Restore'),function(){clearTimeout(timer);pendingCopy=null;S=st.reset();paint();},true); return; }
 save(); paint(); });
HD.onLang(function(){paint();}); paint(); if(S.cool>0) tick();
})();
