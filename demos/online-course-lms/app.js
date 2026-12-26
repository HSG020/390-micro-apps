/* RemoteClass — phone lessons for older learners, drawn as a TV set and an oversized remote. Each lesson is a channel; OK steps through, a 2-choice check closes it, A+/A− sizes the text, a family note can be pinned per lesson. Fictional, local only. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function LS(){ return [
 [L('视频通话','Video call'),[L('打开微信，点右下角「我」旁边的「通讯录」','Open WeChat and tap Contacts at the bottom'),L('找到要打的人，点名字进去','Find the person and tap their name'),L('点「音视频通话」，再点「视频通话」','Tap Audio/Video call, then Video call'),L('对方接了就能看见，挂断点红色按钮','When they answer you can see them; red button hangs up')],L('想挂断视频，应该点？','To hang up a video call, tap…'),[L('红色按钮','The red button'),L('音量键','The volume key')],0],
 [L('扫码付款','Scan to pay'),[L('打开付款 App，点「扫一扫」','Open the payment app and tap Scan'),L('对准店里的二维码，等它自己跳','Point at the shop’s QR code and wait'),L('核对店名和金额，再输密码','Check the shop name and amount, then enter your PIN'),L('付完给店员看「支付成功」','Show the “Paid” screen to the cashier')],L('输密码之前要先核对什么？','What do you check before entering the PIN?'),[L('天气','The weather'),L('店名和金额','Shop name and amount')],1],
 [L('识别诈骗电话','Spot scam calls'),[L('自称公检法、客服要你转账的，一律挂断','Anyone “official” asking you to transfer money: hang up'),L('不点陌生短信里的链接','Never tap links in unknown texts'),L('验证码谁要都不给','Never give anyone a verification code'),L('拿不准就打给子女或 110','Unsure? Call your family or the police')],L('有人电话里要验证码，你应该？','Someone on the phone asks for a code. You…'),[L('挂断，不给','Hang up, don’t give it'),L('念给他听','Read it out')],0],
 [L('打车','Book a taxi'),[L('打开打车 App，在「您要去哪」填目的地','Open the ride app and type where you’re going'),L('确认上车点，是不是你站的地方','Check the pickup point is where you stand'),L('点「呼叫」，记下车牌号','Tap Request and note the plate number'),L('上车先核对车牌再坐','Check the plate before you get in')],L('上车前要核对？','Before getting in, check…'),[L('车牌号','The plate number'),L('车的颜色好不好看','Whether the colour is nice')],0],
 [L('手机挂号','Book a clinic visit'),[L('打开医院公众号或 App，点「预约挂号」','Open the hospital app, tap Appointments'),L('选科室，再选日期和医生','Pick a department, a date and a doctor'),L('填就诊人，核对身份证后四位','Choose the patient, check the ID last four'),L('提交后截图保存预约号','Submit and screenshot the booking number')],L('挂号成功后最好？','After booking, it’s best to…'),[L('截图保存预约号','Screenshot the booking number'),L('马上删掉 App','Delete the app')],0],
 [L('调大字体','Bigger text'),[L('打开「设置」','Open Settings'),L('找到「显示与亮度」','Find Display & Brightness'),L('点「字体大小」，往右拖','Tap Text Size and drag right'),L('退出看看，字是不是变大了','Go back and see the bigger text')],L('字体大小在哪个设置里？','Text size is under…'),[L('显示与亮度','Display & Brightness'),L('蓝牙','Bluetooth')],0],
 [L('语音打字','Voice typing'),[L('在聊天框点一下，弹出键盘','Tap the chat box to open the keyboard'),L('点键盘上的话筒图标','Tap the microphone on the keyboard'),L('慢慢说一句话，字会自己出来','Speak slowly; the words appear'),L('看一眼没错，再点发送','Check it, then tap Send')],L('说完话，发送前要？','Before sending, you should…'),[L('看一眼有没有错字','Check it for mistakes'),L('再说一遍','Say it again')],0],
 [L('发照片给家人','Send a photo'),[L('打开和家人的聊天','Open the chat with your family'),L('点右下角「+」，再点「相册」','Tap + then Album'),L('点选照片，右下角点「发送」','Pick the photo and tap Send'),L('想发原图，勾上「原图」','Tick “Original” for full quality')],L('照片在「+」里的哪一项？','Photos are under + →'),[L('相册','Album'),L('红包','Red packet')],0]]; }
var st=PX.store('remoteclass',function(){return {ch:3,step:0,size:1,done:{1:1,2:1},notes:{3:L('女儿：验证码谁问都不给，先给我打电话。','Daughter: never give codes to anyone—call me first.')},quiz:null,tries:0,log:[]};},1),S=st.s;
function save(){ st.save(); }
var SIZES=[24,30,38];
function screen(){ var ls=LS(),c=ls[S.ch-1],n=c[1].length;
 if(S.quiz!=null){ return '<div class="rc-q"><p class="rc-k">'+L('小测验','Quick check')+'</p><h2>'+c[2]+'</h2><div class="rc-opts">'+c[3].map(function(o,i){return '<button class="rc-opt'+(S.quiz===i?(i===c[4]?' ok':' no'):'')+'" data-ans="'+i+'">'+o+'</button>';}).join('')+'</div>'+(S.quiz!=null&&S.quiz!==-1&&S.quiz!==c[4]?'<p class="rc-hint">'+L('没关系，再选一次。提示：回想第 ','No problem, try again. Hint: think back to step ')+([4,3,3,4,4,3,4,2][S.ch-1])+L(' 步。','.')+'</p>':'')+(S.quiz===c[4]?'<p class="rc-yes">'+L('答对了！这一课完成 ⭐','Correct! Lesson complete ⭐')+'</p>':'')+'</div>'; }
 return '<p class="rc-k">'+L('第 ','Step ')+(S.step+1)+' / '+n+L(' 步','')+'</p><h2>'+c[1][S.step]+'</h2><div class="rc-dots">'+c[1].map(function(_,i){return '<i class="'+(i<=S.step?'on':'')+'"></i>';}).join('')+'</div>'; }
function paint(){ var ls=LS(),c=ls[S.ch-1],nd=Object.keys(S.done).length,note=S.notes[S.ch];
 $('#app').innerHTML=PX.ribbon(L('演示：课程内容为示例，不连接任何真实 App','Demo: sample lessons; no real apps are connected'))
 +'<div class="rc-w" style="--fs:'+SIZES[S.size]+'px"><header><h1>RemoteClass</h1><span>'+L('银龄手机课：按遥控器，一步一步学','Phone lessons for older learners, one remote button at a time')+'</span></header><div class="rc-g">'
 +'<section class="rc-tv" aria-live="polite"><div class="rc-scr"><div class="rc-bar"><b>CH '+S.ch+'</b><span>'+c[0]+'</span>'+(S.done[S.ch]?'<em>⭐ '+L('已学会','Learned')+'</em>':'')+'</div>'+screen()+(note?'<p class="rc-note">📌 '+HD.esc(note)+'</p>':'')+'</div><div class="rc-legs"><i></i><i></i></div></section>'
 +'<section class="rc-remote" aria-label="'+L('遥控器','Remote')+'"><div class="rc-row"><button class="rc-k2" data-act="chm" aria-label="CH−">CH −</button><button class="rc-k2" data-act="chp" aria-label="CH+">CH +</button></div>'
 +'<div class="rc-num">'+[1,2,3,4,5,6,7,8,9].map(function(k){return '<button data-num="'+k+'" class="'+(S.done[k]?'dn':'')+(k===S.ch?' cur':'')+'">'+k+'</button>';}).join('')+'</div>'
 +'<div class="rc-row"><button class="rc-k2" data-act="back">◀ '+L('上一步','Back')+'</button><button class="rc-ok" data-act="ok">'+(S.quiz!=null?(S.quiz===c[4]?L('下一课','Next lesson'):L('选一个','Choose')):S.step<c[1].length-1?L('好，下一步','OK, next'):L('去小测验','Go to check'))+'</button></div>'
 +'<div class="rc-row"><button class="rc-k2" data-act="sm">A−</button><button class="rc-k2" data-act="lg">A+</button><button class="rc-k2" data-act="replay">↻ '+L('重看','Replay')+'</button></div>'
 +'<div class="rc-row"><button class="rc-k2" data-act="note">📌 '+L('家人留言','Family note')+'</button><button class="rc-k2" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="rc-k2" data-act="reset">'+L('恢复演示','Restore')+'</button></div></section>'
 +'<section class="rc-guide"><h3>'+L('节目单','Channel guide')+' <small>'+nd+' / '+ls.length+L(' 课已学会',' learned')+'</small></h3>'+(nd?'':'<p class="rc-mute">'+L('还没有学会的课。按 OK 从这一课开始。','Nothing learned yet. Press OK to start here.')+'</p>')
 +'<ol>'+ls.map(function(x,i){var k=i+1;return '<li><button data-num="'+k+'" class="'+(k===S.ch?'cur':'')+'"><b>'+k+'</b><span>'+x[0]+'</span>'+(S.done[k]?'<em>⭐</em>':'')+(S.notes[k]?'<em>📌</em>':'')+'</button></li>';}).join('')+'</ol></section></div></div>'; }
function go(k){ var n=LS().length; if(k<1||k>n){ PX.toast(L('没有 '+k+' 号频道，一共 '+n+' 个','There’s no channel '+k+'; there are '+n)); return; } S.ch=k; S.step=0; S.quiz=null; S.tries=0; save(); paint(); }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-num],[data-act],[data-ans]'); if(!b) return; var d=b.dataset,c=LS()[S.ch-1],n=LS().length;
 if(d.num){ go(+d.num); return; }
 if(d.ans!=null){ if(S.quiz===c[4]) return; S.quiz=+d.ans; if(S.quiz===c[4]){ S.done[S.ch]=1; S.log.unshift({ch:S.ch,t:new Date().toISOString().slice(0,16).replace('T',' '),tries:S.tries+1}); S.tries=0; PX.confetti(); } else S.tries++; save(); paint(); return; }
 var a=d.act;
 if(a==='chp') return go(S.ch%n+1); if(a==='chm') return go((S.ch+n-2)%n+1);
 if(a==='ok'){ if(S.quiz!=null){ if(S.quiz===c[4]) return go(S.ch%n+1); PX.toast(L('先在屏幕上选一个答案','Pick an answer on the screen first')); return; } if(S.step<c[1].length-1) S.step++; else S.quiz=-1; }
 else if(a==='back'){ if(S.quiz!=null){ S.quiz=null; } else if(S.step>0) S.step--; else { PX.toast(L('已经是第一步了','This is already the first step')); return; } }
 else if(a==='replay'){ S.step=0; S.quiz=null; S.tries=0; }
 else if(a==='lg'){ if(S.size>=2){ PX.toast(L('已经最大了','Already the largest')); return; } S.size++; }
 else if(a==='sm'){ if(S.size<=0){ PX.toast(L('已经最小了','Already the smallest')); return; } S.size--; }
 else if(a==='note'){ var dl=PX.modal(L('给第 '+S.ch+' 课留言','Note for lesson '+S.ch),'<p class="rc-mute">'+L('家人写一句提醒，会钉在电视屏幕下方（只存在本机）。留空并保存即删除。','Family can pin a reminder under the screen (stored on this device only). Save empty to remove.')+'</p><textarea id="rcN" rows="3" maxlength="80" style="width:100%;font:16px inherit;box-sizing:border-box">'+HD.esc(S.notes[S.ch]||'')+'</textarea>','<button class="px-btn sec" data-close>'+L('取消','Cancel')+'</button><button class="px-btn" id="rcS">'+L('保存','Save')+'</button>');
  dl.querySelector('#rcS').onclick=function(){ var v=$('#rcN').value.trim(); if(v) S.notes[S.ch]=v; else delete S.notes[S.ch]; PX.close(); save(); paint(); PX.toast(v?L('已钉上','Pinned'):L('已删除留言','Note removed')); }; return; }
 else if(a==='csv'){ var rows=[[L('频道','Channel'),L('课程','Lesson'),L('已学会','Learned'),L('家人留言','Family note')]]; LS().forEach(function(x,i){ rows.push([i+1,x[0],S.done[i+1]?L('是','yes'):'',S.notes[i+1]||'']); }); PX.csv('remoteclass-progress.csv',rows); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('学习进度和留言都回到示例。','Progress and notes return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
