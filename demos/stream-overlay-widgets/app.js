/* OverlayKit — OBS / browser-source overlay studio: alerts, goal bar, chat games, wheel, poll, ticker.
   Chat and platform events are simulated; nothing connects to Twitch/YouTube/Bilibili. */
(function(){
'use strict';
var L=PX.L, LL=PX.LL, T=PX.T, esc=PX.esc, $=PX.$, $$=PX.$$, ic=PX.ic;
var USERS=['pixelcat','nova_77','mike_dev','luna.moon','jayplays','aria_k','bobbytea','kira','zen0','mochi_fan','rexgg','tofu'];
var FISH=[{zh:'小鲫鱼',en:'Minnow',w:[0.1,0.6],r:'c',p:46},{zh:'鲈鱼',en:'Bass',w:[0.8,3],r:'c',p:26},{zh:'锦鲤',en:'Koi',w:[1,4],r:'u',p:14},{zh:'金枪鱼',en:'Tuna',w:[8,40],r:'r',p:8},{zh:'旧靴子',en:'Old boot',w:[0.5,1],r:'j',p:5},{zh:'传说·龙鱼',en:'Legend · Dragonfish',w:[20,60],r:'l',p:1}];
var WID=[{id:'alerts',zh:'提醒弹窗',en:'Alerts',ic:'bell'},{id:'goal',zh:'目标进度条',en:'Goal bar',ic:'flag'},{id:'fish',zh:'弹幕钓鱼',en:'Chat fishing',ic:'sparkle'},{id:'wheel',zh:'幸运转盘',en:'Spin wheel',ic:'refresh'},{id:'poll',zh:'弹幕投票',en:'Chat poll',ic:'chart'},{id:'ticker',zh:'事件滚动条',en:'Event ticker',ic:'list'}];
function seed(){ var now=Date.now(); return {
  on:{alerts:true,goal:true,fish:true,wheel:false,poll:false,ticker:true},
  cfg:{ alerts:{style:'card',color:'#7C5CFF',dur:6,min:1,sound:false,tpl:LL('{user} 送出了 {amount}！','{user} sent {amount}!')},
        goal:{title:LL('今晚订阅冲刺','Sub goal tonight'),cur:42,target:100,color:'#7C5CFF',pos:'bl',kind:'sub'},
        fish:{cmd:'!fish',cd:30,pos:'tr'}, wheel:{seg:LL('唱首歌,做 10 个俯卧撑,抽一位观众连麦,换个皮肤,再来一次,学猫叫','Sing a song,10 push-ups,Viewer duo game,Change skin,Spin again,Do a cat voice')},
        poll:{q:LL('下一局玩什么？','What do we play next?'),opts:LL('排位,娱乐模式,恐怖游戏','Ranked,Party mode,Horror game'),open:true,votes:{}},
        ticker:{speed:30} },
  fishLog:[{u:'pixelcat',f:2,w:2.4,t:now-900000},{u:'nova_77',f:1,w:1.7,t:now-600000},{u:'rexgg',f:3,w:22.5,t:now-300000}],
  events:[{k:'follow',u:'mochi_fan',t:now-1200000},{k:'sub',u:'aria_k',n:3,t:now-800000},{k:'tip',u:'jayplays',a:5,t:now-400000},{k:'raid',u:'zen0',n:38,t:now-200000}],
  chat:[], cool:{}, wheelRes:null, wheelRot:0, alertTimeline:[] }; }
var st=PX.store('overlaykit', seed, 3, {optional:['alertTimeline']}), S=st.s;
var OBS=/[?&]overlay=([a-z]+)/.exec(location.search); OBS=OBS&&OBS[1];
var alertNow=null, alertSlot=null, alertT=null, sel=(location.hash.slice(1)||'alerts'); if(!WID.some(function(w){return w.id===sel;})) sel='alerts';
PX.sync(st,'overlaykit',function(m){ S=st.s; syncAlerts(); if(m&&m.t==='spin') spinFx(m.res,true); paintStage(); if(!OBS) paintSide(); });
function save(){ st.save(); }
function fishName(i){ var f=FISH[i]; return L(f.zh,f.en); }
function evText(e){ var u='<b>'+esc(e.u)+'</b>';
  if(e.k==='follow') return L(u+' 关注了频道',u+' followed');
  if(e.k==='sub') return L(u+' 订阅了 '+(e.n||1)+' 个月',u+' subscribed ×'+(e.n||1));
  if(e.k==='tip') return L(u+' 打赏 '+PX.money(e.a),u+' tipped '+PX.money(e.a));
  if(e.k==='raid') return L(u+' 带着 '+e.n+' 人来串门',u+' raided with '+e.n);
  if(e.k==='gift') return L(u+' 赠送了 '+e.n+' 份订阅',u+' gifted '+e.n+' subs');
  return u; }
/* ---------- overlay widgets (rendered both in editor preview and OBS mode) ---------- */
function wAlerts(){ if(!alertNow) return ''; var c=S.cfg.alerts, e=alertNow, amt=e.k==='tip'?PX.money(e.a):e.k==='sub'?L(e.n+' 个月',e.n+' months'):e.k==='raid'?L(e.n+' 人',e.n+' viewers'):e.k==='gift'?L(e.n+' 份',e.n+' subs'):'';
  var head={follow:L('新关注','New follower'),sub:L('新订阅','New subscriber'),tip:L('打赏','Tip'),raid:L('串门','Raid'),gift:L('赠送订阅','Gifted subs')}[e.k];
  var line=e.k==='tip'?esc(c.tpl).replace('{user}','<b>'+esc(e.u)+'</b>').replace('{amount}','<b>'+amt+'</b>'):evText(e);
  return '<div class="w-alert s-'+c.style+'" data-alert-id="'+esc(alertSlot.id)+'" style="--c:'+c.color+';--d:'+((alertSlot.end-alertSlot.start)/1000)+'s"><div class="ai">'+({follow:'♥',sub:'★',tip:'$',raid:'⚑',gift:'✦'}[e.k])+'</div><div><small>'+head+'</small><p>'+line+'</p>'+(e.msg?'<q>'+esc(e.msg)+'</q>':'')+'</div><i class="tm" style="animation-delay:-'+((Date.now()-alertSlot.start)/1000)+'s"></i></div>'; }
function wGoal(){ var g=S.cfg.goal, pc=Math.min(100,Math.round(g.cur/g.target*100)); return '<div class="w-goal p-'+g.pos+'" style="--c:'+g.color+'"><div class="gl"><span>'+esc(g.title)+'</span><b class="px-num">'+g.cur+' / '+g.target+'</b></div><div class="gt"><i style="width:'+pc+'%"></i><em>'+pc+'%</em></div></div>'; }
function board(){ var best={}; S.fishLog.forEach(function(x){ if(!best[x.u]||x.w>best[x.u].w) best[x.u]=x; }); return Object.keys(best).map(function(k){return best[k];}).sort(function(a,b){return b.w-a.w;}).slice(0,5); }
function wFish(){ var b=board(), last=S.fishLog[S.fishLog.length-1];
  return '<div class="w-fish p-'+S.cfg.fish.pos+'"><div class="fh">🎣 '+L('钓鱼榜','Fishing board')+'<span>'+esc(S.cfg.fish.cmd)+'</span></div>'+(last?'<div class="fl r-'+FISH[last.f].r+'"><b>'+esc(last.u)+'</b> '+L('钓到','caught')+' '+fishName(last.f)+' <span class="px-num">'+last.w.toFixed(1)+'kg</span></div>':'')+'<ol>'+b.map(function(x){return '<li><span>'+esc(x.u)+'</span><span>'+fishName(x.f)+'</span><b class="px-num">'+x.w.toFixed(1)+'</b></li>';}).join('')+'</ol>'+(b.length?'':'<p>'+L('发 '+S.cfg.fish.cmd+' 开钓','Type '+S.cfg.fish.cmd+' to cast')+'</p>')+'</div>'; }
function segs(){ return T(S.cfg.wheel.seg).split(/[,，]/).map(function(x){return x.trim();}).filter(Boolean).slice(0,10); }
function wWheel(){ var sg=segs(), n=sg.length||1, cols=['#7C5CFF','#FF6B8B','#FFB547','#36C2A5','#4C8DFF','#B06CFF','#FF8A4C','#2EC4D6','#E85DCB','#8BCB4A'];
  var g='conic-gradient('+sg.map(function(s,i){return cols[i%10]+' '+(i/n*360)+'deg '+((i+1)/n*360)+'deg';}).join(',')+')';
  var lab=sg.map(function(s,i){ return '<span style="transform:rotate('+((i+.5)/n*360)+'deg)"><i>'+esc(s)+'</i></span>'; }).join('');
  return '<div class="w-wheel"><div class="wp"></div><div class="wd" id="wd" style="background:'+g+';transform:rotate('+S.wheelRot+'deg)">'+lab+'</div>'+(S.wheelRes!=null&&sg[S.wheelRes]?'<div class="wr">'+esc(sg[S.wheelRes])+'</div>':'')+'</div>'; }
function pollOpts(){ return T(S.cfg.poll.opts).split(/[,，]/).map(function(x){return x.trim();}).filter(Boolean).slice(0,5); }
function wPoll(){ var o=pollOpts(), v=S.cfg.poll.votes, cnt=o.map(function(_,i){ return Object.keys(v).filter(function(k){return v[k]===i;}).length; }), tot=cnt.reduce(function(a,b){return a+b;},0)||1;
  return '<div class="w-poll"><div class="ph">'+esc(S.cfg.poll.q)+'<span>'+(S.cfg.poll.open?L('发 !1 !2 !3 投票','Type !1 !2 !3'):L('已结束','Closed'))+'</span></div>'+o.map(function(x,i){ var pc=Math.round(cnt[i]/tot*100); return '<div class="po"><div><span>!'+(i+1)+' '+esc(x)+'</span><b class="px-num">'+pc+'%</b></div><div class="pt"><i style="width:'+pc+'%"></i></div></div>'; }).join('')+'</div>'; }
function wTicker(){ var ev=S.events.slice(-8).reverse(); return '<div class="w-ticker"><span class="tl">'+L('最近','Recent')+'</span><div class="tw"><div class="tr" style="animation-duration:'+S.cfg.ticker.speed+'s">'+ev.concat(ev).map(function(e){return '<span>'+evText(e)+'</span>';}).join('<i>•</i>')+'</div></div></div>'; }
var RENDER={alerts:wAlerts,goal:wGoal,fish:wFish,wheel:wWheel,poll:wPoll,ticker:wTicker};
function overlayHTML(only){ return WID.filter(function(w){ return S.on[w.id]&&(!only||w.id===only); }).map(function(w){ return '<div class="slot-'+w.id+'">'+RENDER[w.id]()+'</div>'; }).join(''); }
function paintStage(){ var el=$('#ov'); if(el) el.innerHTML=overlayHTML(OBS); }
/* ---------- events & chat engine ---------- */
// Persist a display schedule, not business actions. Every receiver renders the same
// absolute interval; refresh/state re-delivery never re-enqueues or recounts an event.
function syncAlerts(){
  clearTimeout(alertT); alertT=null; alertNow=null; alertSlot=null;
  var now=Date.now(),timeline=Array.isArray(S.alertTimeline)?S.alertTimeline:[];
  if(!S.on.alerts)return;
  alertSlot=timeline.find(function(x){return x.start<=now&&x.end>now;})||null;
  alertNow=alertSlot&&alertSlot.e;
  var next=alertSlot?alertSlot.end:(timeline.find(function(x){return x.start>now;})||{}).start;
  if(next)alertT=setTimeout(function(){syncAlerts();paintStage();if(!OBS)paintSide();},Math.max(0,next-now));
}
function queueAlert(e){
  S.events.push(e); S.events=S.events.slice(-60);
  if((e.k==='sub'||e.k==='gift')&&S.cfg.goal.kind==='sub')S.cfg.goal.cur+=e.k==='gift'?e.n:1;
  if(e.k==='tip'&&S.cfg.goal.kind==='tip')S.cfg.goal.cur+=Math.round(e.a);
  if(e.k==='follow'&&S.cfg.goal.kind==='follow')S.cfg.goal.cur++;
  var now=Date.now(); S.alertTimeline=(S.alertTimeline||[]).filter(function(x){return x.end>now;});
  if(S.on.alerts&&!(e.k==='tip'&&e.a<S.cfg.alerts.min)){
    var last=S.alertTimeline[S.alertTimeline.length-1],start=Math.max(now,last?last.end:now);
    S.alertTimeline.push({id:PX.uid('alert'),e:e,start:start,end:start+S.cfg.alerts.dur*1000});
  }
  save(); syncAlerts(); paintStage(); if(!OBS)paintSide();
}
function chat(u,t,sys){ S.chat.push({u:u,t:t,sys:!!sys,ts:Date.now()}); S.chat=S.chat.slice(-60); }
function handle(u,t){
  chat(u,t); var c=t.trim().toLowerCase();
  if(S.on.fish && c===S.cfg.fish.cmd.toLowerCase()){
    var last=S.cool[u]||0, left=S.cfg.fish.cd-(Date.now()-last)/1000;
    if(left>0){ chat('OverlayBot',L('@'+u+' 鱼竿还在冷却，'+Math.ceil(left)+' 秒后再来','@'+u+' rod cooling down, '+Math.ceil(left)+'s left'),1); }
    else { S.cool[u]=Date.now(); var r=Math.random()*100, acc=0, fi=0; for(var i=0;i<FISH.length;i++){ acc+=FISH[i].p; if(r<=acc){fi=i;break;} } var f=FISH[fi], w=f.w[0]+Math.random()*(f.w[1]-f.w[0]); S.fishLog.push({u:u,f:fi,w:+w.toFixed(1),t:Date.now()}); chat('OverlayBot',L('@'+u+' 钓到了 '+f.zh+'（'+w.toFixed(1)+'kg）','@'+u+' caught a '+f.en+' ('+w.toFixed(1)+'kg)'),1); }
  } else if(S.on.poll && S.cfg.poll.open && /^!\d$/.test(c)){ var k=+c[1]-1; if(k>=0&&k<pollOpts().length){ S.cfg.poll.votes[u]=k; } }
  else if(c==='!spin' && S.on.wheel){ spin(); }
  save(); PX.send(st,{t:'state',s:S}); paintStage(); paintSide();
}
var spinning=false;
function spin(){ if(spinning) return; var sg=segs(); if(sg.length<2) return PX.toast(L('转盘至少要 2 项','The wheel needs at least 2 items')); var res=(Math.random()*sg.length)|0; S.wheelRes=null; spinFx(res); PX.send(st,{t:'spin',res:res}); }
function spinFx(res,remote){ var sg=segs(), n=sg.length; spinning=true; S.wheelRes=null; var target=360*6+(360-((res+.5)/n*360)); S.wheelRot=(Math.floor(S.wheelRot/360)*360)+target; paintStage(); var dur=matchMedia('(prefers-reduced-motion: reduce)').matches?50:4200; setTimeout(function(){ spinning=false; S.wheelRes=res; if(!remote){ chat('OverlayBot',L('转盘结果：','Wheel says: ')+sg[res],1); save(); } paintStage(); paintSide(); },dur); }
var bot=null;
function autoChat(on){ clearInterval(bot); bot=null; if(!on) return; bot=setInterval(function(){ var u=USERS[(Math.random()*USERS.length)|0], r=Math.random(); var lines=[L('这波操作太秀了','That play was clean'),L('主播晚上好','evening!'),'GG',L('哈哈哈哈','lmao'),L('下把带我','take me next game')];
  if(r<.35) handle(u,S.cfg.fish.cmd); else if(r<.5&&S.on.poll) handle(u,'!'+(1+((Math.random()*pollOpts().length)|0))); else if(r<.56) queueAlert(randEvent(u)); else handle(u,lines[(Math.random()*lines.length)|0]); },1600); }
function randEvent(u,kk){ var k=kk||['follow','sub','tip','raid','gift'][(Math.random()*5)|0]; return {k:k,u:u||USERS[(Math.random()*USERS.length)|0],n:k==='raid'?10+((Math.random()*80)|0):k==='gift'?1+((Math.random()*5)|0):1+((Math.random()*6)|0),a:[2,5,10,20][(Math.random()*4)|0],t:Date.now(),msg:k==='tip'?L('加油！','keep it up!'):''}; }
/* ---------- editor UI ---------- */
function field(lab,inner,hint){ return '<div class="px-f"><label>'+lab+'</label>'+inner+(hint?'<span class="hint">'+hint+'</span>':'')+'</div>'; }
function inp(path,val,type,extra){ return '<input class="px-in" data-cfg="'+path+'" type="'+(type||'text')+'" value="'+esc(val)+'" '+(extra||'')+'>'; }
function sel_(path,val,opts){ return '<select class="px-in" data-cfg="'+path+'">'+opts.map(function(o){return '<option value="'+o[0]+'" '+(o[0]===val?'selected':'')+'>'+o[1]+'</option>';}).join('')+'</select>'; }
function settings(){ var c=S.cfg[sel], h='';
  if(sel==='alerts') h=field(L('样式','Style'),sel_('alerts.style',c.style,[['card',L('卡片','Card')],['bar',L('横幅','Banner')],['pop',L('弹跳','Pop')]]))+field(L('主色','Accent'),inp('alerts.color',c.color,'color'))+field(L('显示时长（秒）','Duration (s)'),inp('alerts.dur',c.dur,'number','min="2" max="20"'))+field(L('打赏最低提醒金额','Min tip to alert'),inp('alerts.min',c.min,'number','min="0"'))+field(L('打赏文案模板','Tip template'),inp('alerts.tpl',c.tpl),L('可用 {user} {amount}','Use {user} {amount}'))+'<div class="px-lab" style="margin:6px 0">'+L('发送测试提醒','Send a test alert')+'</div><div class="px-row">'+['follow','sub','tip','raid','gift'].map(function(k){return '<button class="px-btn sm sec" data-test="'+k+'">'+{follow:L('关注','Follow'),sub:L('订阅','Sub'),tip:L('打赏','Tip'),raid:L('串门','Raid'),gift:L('赠订','Gift')}[k]+'</button>';}).join('')+'</div>';
  if(sel==='goal') h=field(L('标题','Title'),inp('goal.title',c.title))+'<div class="px-grid px-g2">'+field(L('当前','Current'),inp('goal.cur',c.cur,'number','min="0"'))+field(L('目标','Target'),inp('goal.target',c.target,'number','min="1"'))+'</div>'+field(L('计数来源','Counts'),sel_('goal.kind',c.kind,[['sub',L('订阅数','Subs')],['tip',L('打赏金额','Tip amount')],['follow',L('关注数','Follows')]]))+field(L('位置','Position'),sel_('goal.pos',c.pos,[['bl',L('左下','Bottom left')],['br',L('右下','Bottom right')],['tl',L('左上','Top left')]]))+field(L('颜色','Colour'),inp('goal.color',c.color,'color'));
  if(sel==='fish') h=field(L('触发指令','Command'),inp('fish.cmd',c.cmd),L('以 ! 开头','Starts with !'))+field(L('每人冷却（秒）','Per-user cooldown (s)'),inp('fish.cd',c.cd,'number','min="0" max="600"'))+field(L('位置','Position'),sel_('fish.pos',c.pos,[['tr',L('右上','Top right')],['tl',L('左上','Top left')]]))+'<div class="px-lab" style="margin:4px 0 8px">'+L('鱼种与概率','Catch table')+'</div><div class="ok-fishes">'+FISH.map(function(f){return '<div class="px-row b px-sm"><span class="r-'+f.r+'">● '+L(f.zh,f.en)+'</span><span class="px-mute px-num">'+f.p+'% · '+f.w[0]+'–'+f.w[1]+'kg</span></div>';}).join('')+'</div><button class="px-btn sm ghost" data-act="clearfish" style="margin-top:12px">'+L('清空本场榜单','Clear leaderboard')+'</button>';
  if(sel==='wheel') h=field(L('转盘选项（逗号分隔，2–10 项）','Segments (comma separated, 2–10)'),'<textarea class="px-in" data-cfg="wheel.seg">'+esc(c.seg)+'</textarea>')+'<button class="px-btn" data-act="spin">'+ic('refresh')+L('转一下','Spin')+'</button><p class="px-sm px-mute">'+L('观众也可以发 !spin','Viewers can also type !spin')+'</p>';
  if(sel==='poll') h=field(L('问题','Question'),inp('poll.q',c.q))+field(L('选项（逗号分隔，最多 5 个）','Options (comma separated, up to 5)'),inp('poll.opts',c.opts))+'<div class="px-row"><button class="px-btn sm '+(c.open?'sec':'')+'" data-act="pollopen">'+(c.open?L('结束投票','Close poll'):L('开始投票','Open poll'))+'</button><button class="px-btn sm ghost" data-act="pollreset">'+L('清零','Reset votes')+'</button></div><p class="px-sm px-mute">'+L('同一观众重复投票以最后一次为准。','Each viewer’s latest vote counts.')+'</p>';
  if(sel==='ticker') h=field(L('滚动速度（秒/圈）','Speed (seconds per loop)'),inp('ticker.speed',c.speed,'number','min="8" max="90"'))+'<p class="px-sm px-mute">'+L('自动显示最近 8 条关注/订阅/打赏/串门。','Shows the last 8 follows, subs, tips and raids.')+'</p>';
  var url=location.href.split('#')[0].split('?')[0]+'?overlay='+sel+'&lang='+HD.lang;
  return '<div class="px-card-h"><h3>'+L(WID.filter(function(w){return w.id===sel;})[0].zh,WID.filter(function(w){return w.id===sel;})[0].en)+'</h3><button class="px-switch '+(S.on[sel]?'on':'')+'" data-on="'+sel+'" aria-label="toggle"></button></div><div class="px-card-b">'+h+'<div class="px-dv"></div><div class="px-lab">'+L('OBS 浏览器源地址','OBS browser source URL')+'</div><div class="px-row" style="margin-top:6px;flex-wrap:nowrap"><input class="px-in" readonly value="'+esc(url)+'" style="font-family:var(--ui-mono);font-size:14px"><button class="px-btn sm sec" data-copy="'+esc(url)+'">'+ic('copy')+'</button><a class="px-btn sm sec" href="'+esc(url)+'" target="_blank" rel="noopener" aria-label="open">'+ic('ext')+'</a></div><p class="px-sm px-mute">'+L('在 OBS 新建「浏览器」源，粘贴地址，宽高 1920×1080，背景自动透明。演示页与编辑器通过浏览器本地同步。','In OBS add a Browser source, paste the URL, size 1920×1080; background is transparent. Demo syncs locally with this editor.')+'</p></div>'; }
function chatHTML(){ return S.chat.slice(-30).map(function(m){ return '<div class="cm '+(m.sys?'sys':'')+'"><b style="color:hsl('+(m.u.length*47%360)+' 60% 45%)">'+esc(m.u)+'</b> '+esc(m.t)+'</div>'; }).join('')||'<div class="px-empty" style="padding:20px"><b>'+L('聊天室很安静','Chat is quiet')+'</b>'+L('输入 !fish 或打开自动弹幕','Type !fish or turn on auto chat')+'</div>'; }
function paintSide(){ var s=$('#set'); if(s && !s.contains(document.activeElement)) s.innerHTML=settings(); var c=$('#chatL'); if(c){ c.innerHTML=chatHTML(); c.scrollTop=c.scrollHeight; } var ev=$('#evL'); if(ev) ev.innerHTML=S.events.slice(-12).reverse().map(function(e){return '<div class="px-li"><span class="ek k-'+e.k+'"></span><span class="grow px-sm">'+evText(e)+'</span><span class="px-sm px-mute">'+PX.ago(e.t)+'</span></div>';}).join(''); var k=$('#kp'); if(k) k.innerHTML=kpis(); $$('[data-w]').forEach(function(b){ b.classList.toggle('on',b.dataset.w===sel); var sw=b.querySelector('.dot'); if(sw) sw.classList.toggle('on',!!S.on[b.dataset.w]); }); }
function kpis(){ var since=Date.now()-3600000, ev=S.events.filter(function(e){return e.t>since;}); var tips=ev.filter(function(e){return e.k==='tip';}).reduce(function(a,e){return a+e.a;},0);
  return [[L('本小时打赏','Tips this hour'),PX.money(tips)],[L('新订阅','New subs'),ev.filter(function(e){return e.k==='sub'||e.k==='gift';}).length],[L('钓鱼次数','Casts'),S.fishLog.length],[L('目标进度','Goal'),Math.min(100,Math.round(S.cfg.goal.cur/S.cfg.goal.target*100))+'%']].map(function(x){return '<div><span>'+x[0]+'</span><b class="px-num">'+x[1]+'</b></div>';}).join(''); }
function paint(){
  if(OBS){ document.body.className='ok-obs'; $('#app').innerHTML='<div class="ok-canvas obs"><div id="ov"></div></div>'; paintStage(); return; }
  $('#app').innerHTML=PX.ribbon(L('平台事件与弹幕为模拟，不连接任何直播平台','Platform events & chat are simulated — no streaming account is connected'))+
  '<header class="ok-top"><a class="px-brand" href="#alerts" style="padding:0"><span class="mk">O</span><span>OverlayKit<small>'+L('直播互动小部件','Stream overlay studio')+'</small></span></a><div class="ok-kp" id="kp"></div><div class="px-acts"><label class="px-row px-sm"><span class="hide-sm">'+L('自动弹幕','Auto chat')+'</span><button class="px-switch '+(bot?'on':'')+'" data-act="auto" aria-label="auto chat"></button></label><button class="px-btn sm sec" data-act="reset">'+ic('refresh')+'<span class="hide-sm">'+L('重置','Reset')+'</span></button></div></header>'+
  '<div class="ok-body"><aside class="ok-wl"><div class="px-nh" style="padding-top:0">'+L('小部件','Widgets')+'</div>'+WID.map(function(w){return '<button class="ok-w" data-w="'+w.id+'">'+ic(w.ic)+'<span>'+L(w.zh,w.en)+'</span><i class="dot '+(S.on[w.id]?'on':'')+'"></i></button>';}).join('')+'</aside>'+
  '<section class="ok-center"><div class="ok-canvas"><div class="ok-game"><div class="sky"></div><div class="hills"></div><div class="hud"><span>HP ▮▮▮▮▮▯</span><span>02:14</span></div><div class="cam">'+L('摄像头','Webcam')+'</div></div><div id="ov"></div><span class="ok-res">1920 × 1080 · '+L('预览','preview')+'</span></div>'+
  '<div class="px-grid px-g2" style="margin-top:16px"><div class="px-card"><div class="px-card-h"><h3>'+L('模拟聊天室','Simulated chat')+'</h3><span class="meta">'+L('支持 !fish !spin !1 !2','try !fish !spin !1 !2')+'</span></div><div class="ok-chat" id="chatL"></div><form id="chatF" class="px-row" style="padding:12px 16px;border-top:1px solid var(--ui-line);flex-wrap:nowrap"><select class="px-in" id="chatU" style="width:130px">'+USERS.slice(0,6).map(function(u){return '<option>'+u+'</option>';}).join('')+'</select><input class="px-in grow" id="chatT" placeholder="'+L('发条弹幕…','Say something…')+'" maxlength="80"><button class="px-btn sm">'+ic('send')+'</button></form></div>'+
  '<div class="px-card"><div class="px-card-h"><h3>'+L('事件记录','Event log')+'</h3><button class="px-btn sm ghost" data-act="exportev">'+L('导出 CSV','Export CSV')+'</button></div><div id="evL" style="max-height:300px;overflow:auto"></div></div></div></section>'+
  '<aside class="ok-set px-card" id="set"></aside></div>';
  paintStage(); paintSide();
}
document.addEventListener('click',function(e){ var t=e.target.closest('button,a[data-copy]'); if(!t) return; var d=t.dataset;
  if(d.w){ sel=d.w; history.replaceState(null,'','#'+sel); var s=$('#set'); if(s) s.innerHTML=settings(); paintSide(); if(innerWidth<900) s.scrollIntoView({behavior:'smooth'}); return; }
  if(d.on){ S.on[d.on]=!S.on[d.on];if(d.on==='alerts'&&!S.on.alerts)S.alertTimeline=[]; save(); syncAlerts(); PX.send(st,{t:'state',s:S}); paintStage(); var s2=$('#set'); s2.innerHTML=settings(); paintSide(); return; }
  if(d.test){ var ev=randEvent(null,d.test); if(ev.k==='tip'&&ev.a<S.cfg.alerts.min) ev.a=S.cfg.alerts.min; queueAlert(ev); return; }
  if(d.copy){ (navigator.clipboard?navigator.clipboard.writeText(d.copy):Promise.reject()).then(function(){PX.toast(L('已复制地址','URL copied'));},function(){PX.toast(L('复制失败，请手动选中','Copy failed — select it manually'));}); return; }
  var a=d.act; if(!a) return;
  if(a==='auto'){ autoChat(!bot); t.classList.toggle('on',!!bot); PX.toast(bot?L('自动弹幕已开启','Auto chat on'):L('自动弹幕已关闭','Auto chat off')); }
  else if(a==='spin') spin();
  else if(a==='clearfish'){ S.fishLog=[]; S.cool={}; save(); paintStage(); }
  else if(a==='pollopen'){ S.cfg.poll.open=!S.cfg.poll.open; save(); paintStage(); $('#set').innerHTML=settings(); }
  else if(a==='pollreset'){ S.cfg.poll.votes={}; save(); paintStage(); }
  else if(a==='exportev') PX.csv('overlaykit-events.csv',[[L('时间','Time'),L('类型','Type'),L('用户','User'),L('数量/金额','Amount')]].concat(S.events.map(function(x){return [new Date(x.t).toLocaleString(HD.locale()),x.k,x.u,x.k==='tip'?x.a:(x.n||'')];})));
  else if(a==='reset') PX.confirm(L('重置所有小部件？','Reset all widgets?'),L('设置、榜单、事件和聊天会恢复到演示初始状态。','Settings, leaderboard, events and chat go back to the demo start.'),L('重置','Reset'),function(){ autoChat(false); S=st.reset(); syncAlerts(); paint(); },true);
});
document.addEventListener('input',function(e){ var p=e.target.dataset&&e.target.dataset.cfg; if(!p) return; var k=p.split('.'), v=e.target.value; if(e.target.type==='number'){ v=+v; var mn=e.target.min!==''?+e.target.min:-Infinity, mx=e.target.max!==''?+e.target.max:Infinity; if(isNaN(v)||v<mn||v>mx){ e.target.classList.add('bad'); return; } e.target.classList.remove('bad'); } if(k[1]==='cmd'&&!/^![a-z0-9]{1,12}$/i.test(v)){ e.target.classList.add('bad'); return; } e.target.classList.remove('bad'); S.cfg[k[0]][k[1]]=v; save(); PX.send(st,{t:'state',s:S}); paintStage(); var kp=$('#kp'); if(kp) kp.innerHTML=kpis(); });
document.addEventListener('change',function(e){ if(e.target.dataset&&e.target.dataset.cfg){ var s=$('#set'); if(s){ var f=document.activeElement; s.innerHTML=settings(); } } });
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id==='chatF'){ var t=$('#chatT').value.trim(); if(!t) return; handle($('#chatU').value,t); $('#chatT').value=''; $('#chatT').focus(); } });
addEventListener('hashchange',function(){ var h=location.hash.slice(1); if(WID.some(function(w){return w.id===h;})){ sel=h; paintSide(); var s=$('#set'); if(s) s.innerHTML=settings(); } });
HD.onLang(function(){ S=st.s;syncAlerts();paint(); });
setInterval(function(){ if(!OBS){ var ev=$('#evL'); if(ev) paintSide(); } },30000);
syncAlerts();paint();
})();
