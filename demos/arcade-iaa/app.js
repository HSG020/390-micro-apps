/* TapTower — an IAA (in-app ads) mini-game as an arcade cabinet: a playable stack-the-blocks game; on game over the player may watch a rewarded ad (simulated 5 s placeholder) to revive once; interstitials only after the configured interval and never in the first N games; the operator door holds caps, interval and fictional eCPM figures with an estimated revenue per DAU, plus checks; export config JSON and session CSV. No ad SDK is loaded; ads are grey placeholders and all money figures are fictional. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
function seed(){ return {cfg:{capR:3,gap:90,free:2,ecpmR:60,ecpmI:25,gpu:6},games:0,rUsed:0,lastI:-1e9,clock:0,log:[]}; }
var st=PX.store('taptower',seed,1),S=st.s; function save(){ st.save(); }
var G=null, raf=0;
function now(){ return S.clock; }
function issues(){ var c=S.cfg, o=[]; if(c.gap<60) o.push(L('插屏间隔低于 60 秒，体验差，平台审核也容易不过','Interstitials under 60 s apart hurt retention and often fail review')); if(c.free<1) o.push(L('建议新玩家前 1 局起不出插屏','Skip interstitials for at least the first game')); if(c.capR>6) o.push(L('激励视频每天超过 6 次，奖励会贬值','More than 6 rewarded ads a day cheapens the reward')); return o; }
function est(){ var c=S.cfg, r=Math.min(c.capR, c.gpu*0.35), i=Math.max(0, Math.min(c.gpu-c.free, Math.floor(c.gpu*120/Math.max(c.gap,30)/2))); return {r:r,i:i,rev:(r*c.ecpmR+i*c.ecpmI)/1000}; }
function newGame(){ G={tw:[{l:30,w:40}],w:40,t:performance.now(),sp:.06,over:0,rev:0,ad:0,inter:0,score:0}; loop(); }
function pos(){ var span=100-G.w, ph=((performance.now()-G.t)*G.sp)%(2*span); return ph<span?ph:2*span-ph; }
function loop(){ cancelAnimationFrame(raf); var f=function(){ var m=document.getElementById('mv'); if(G&&!G.over&&m){ m.style.left=pos()+'%'; raf=requestAnimationFrame(f); } }; raf=requestAnimationFrame(f); }
function drop(){ if(!G||G.over) return; var p=pos(), top=G.tw[G.tw.length-1], l=Math.max(p,top.l), r=Math.min(p+G.w,top.l+top.w);
 if(r-l<=0.5){ G.over=1; S.games++; var t=now(); if(S.games>S.cfg.free && t-S.lastI>=S.cfg.gap){ G.inter=1; S.lastI=t; S.log.push({g:S.games,ev:'interstitial',score:G.score,t:t}); } S.log.push({g:S.games,ev:'game_over',score:G.score,t:t}); save(); paint(); return; }
 G.tw.push({l:l,w:r-l}); G.w=r-l; G.score++; G.sp=Math.min(.16,G.sp+.006); G.t=performance.now()-Math.random()*400; paint(); loop(); }
function screen(){ if(!G) return '<div class="ai-ov"><h3>INSERT COIN</h3><p style="font-size:14px">'+L('点红色按钮开始。叠得越高分越高。','Press the red button to start. Stack as high as you can.')+'</p></div>';
 var vis=G.tw.slice(-14), base=Math.max(0,G.tw.length-14), o='<div class="ai-hud"><span>SCORE '+G.score+'</span><span>'+L('第 ','Game ')+(S.games+(G.over?0:1))+L(' 局','')+'</span></div>';
 vis.forEach(function(b,i){ o+='<div class="ai-blk" style="left:'+b.l+'%;width:'+b.w+'%;bottom:'+(i*24+8)+'px"></div>'; });
 if(!G.over) o+='<div class="ai-blk mv" id="mv" style="left:'+pos()+'%;width:'+G.w+'%;bottom:'+(vis.length*24+8)+'px"></div>';
 else if(G.ad) o+='<div class="ai-ov"><div class="ai-ad">'+L('激励视频占位（模拟）','Rewarded ad placeholder (simulated)')+'<br><b style="font-size:28px" id="adc">'+G.ad+'</b></div><button class="ai-b o" data-act="adclose">'+L('关闭（不领奖励）','Close (no reward)')+'</button></div>';
 else if(G.inter) o+='<div class="ai-ov"><div class="ai-ad">'+L('插屏广告占位（模拟）','Interstitial placeholder (simulated)')+'</div><button class="ai-b" data-act="interx">'+L('关闭','Close')+'</button></div>';
 else o+='<div class="ai-ov"><h3>GAME OVER</h3><p style="font-size:15px">'+L('得分 ','Score ')+G.score+'</p>'+(!G.rev&&S.rUsed<S.cfg.capR?'<button class="ai-b p" data-act="rev">'+L('看广告复活（今日剩 '+(S.cfg.capR-S.rUsed)+' 次）','Watch an ad to revive ('+(S.cfg.capR-S.rUsed)+' left today)')+'</button>':'<p style="font-size:14px">'+(G.rev?L('每局只能复活一次','One revive per game'):L('今天的激励次数用完了','No rewarded ads left today'))+'</p>')+'<button class="ai-b o" data-act="new">'+L('再来一局','Play again')+'</button></div>';
 return o; }
function renderPage(){ var c=S.cfg, iss=issues(), e=est();
 $('#app').innerHTML=PX.ribbon(L('游戏、广告与收益数字均为虚构；广告为占位模拟，不加载任何广告 SDK','Fictional game, ads and revenue; ads are simulated placeholders, no ad SDK is loaded'))+'<div class="ai-w"><div class="ai-cab"><div class="ai-mq">TAPTOWER</div><div class="ai-bz"><div class="ai-scr" id="scr">'+screen()+'</div></div><div class="ai-deck"><span class="ai-coin" aria-hidden="true"></span><button class="ai-big" data-act="big" aria-label="'+L('按钮','Button')+'">'+(G&&!G.over?'DROP':'START')+'</button><span style="font:14px HD JetBrains Mono;color:#FFE27A">'+L('模拟时钟 ','Clock ')+S.clock+'s</span></div></div>'
 +'<div class="ai-door"><h2>'+L('运营后门 · 变现配置','Service door · monetisation config')+'</h2>'
 +[['capR',L('每人每天激励视频上限','Rewarded ads per user per day'),1,20],['gap',L('插屏最小间隔（秒）','Min seconds between interstitials'),10,600],['free',L('前几局不出插屏','No interstitials for first N games'),0,10],['ecpmR',L('激励 eCPM（¥，虚构）','Rewarded eCPM (¥, fictional)'),1,500],['ecpmI',L('插屏 eCPM（¥，虚构）','Interstitial eCPM (¥, fictional)'),1,500],['gpu',L('每人每天局数','Games per user per day'),1,50]].map(function(f){return '<div class="ai-sw"><label for="f_'+f[0]+'">'+f[1]+'</label><input type="number" id="f_'+f[0]+'" data-f="'+f[0]+'" min="'+f[2]+'" max="'+f[3]+'" value="'+c[f[0]]+'"></div>';}).join('')
 +'<div class="ai-kp"><div>'+L('激励/人/天','Rewarded/user/day')+'<b>'+e.r.toFixed(1)+'</b></div><div>'+L('插屏/人/天','Interstitials/user/day')+'<b>'+e.i+'</b></div><div>'+L('每 DAU 收入','Revenue per DAU')+'<b>¥'+e.rev.toFixed(3)+'</b></div></div>'
 +(iss.length?iss.map(function(x){return '<div class="ai-wn">⚠ '+esc(x)+'</div>';}).join(''):'<div class="ai-okk">✓ '+L('频控配置合理','Frequency caps look healthy')+'</div>')
 +'<div><button class="ai-b o" data-act="tick">'+L('模拟过去 60 秒','Advance clock 60 s')+'</button><button class="ai-b o" data-act="day">'+L('新的一天','New day')+'</button><button class="ai-b" data-act="json">'+L('配置 JSON','Config JSON')+'</button><button class="ai-b o" data-act="csv">CSV</button><button class="ai-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'
 +'<h2 style="margin-top:14px">'+L('事件日志','Event log')+'</h2>'+(S.log.length?'<table class="ai-log">'+S.log.slice(-6).reverse().map(function(x){return '<tr><td>#'+x.g+'</td><td>'+x.ev+'</td><td>'+x.score+'</td><td>'+x.t+'s</td></tr>';}).join('')+'</table>':'<p style="font-size:14px">'+L('还没有事件。玩一局试试。','No events yet — play a game.')+'</p>')+'</div></div>';
 if(G&&!G.over) loop(); }
var adT=0;
document.addEventListener('change',function(e){ var k=e.target.dataset&&e.target.dataset.f; if(!k) return; var v=+e.target.value, mn=+e.target.min, mx=+e.target.max; if(!(v>=mn&&v<=mx)||v%1){ PX.toast(L('请输入 '+mn+'–'+mx+' 的整数','Enter a whole number '+mn+'–'+mx)); e.target.value=S.cfg[k]; return; } S.cfg[k]=v; save(); paint(); });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],#scr'); if(!b) return; var a=b.dataset.act;
 if(b.id==='scr'&&!a){ if(G&&!G.over) drop(); return; }
 if(a==='big'){ if(!G||G.over){ if(G&&G.ad) return; newGame(); paint(); } else drop(); return; }
 if(a==='new'){ newGame(); paint(); return; }
 if(a==='rev'){ G.ad=5; paint(); clearInterval(adT); adT=setInterval(function(){ if(!G||!G.ad){ clearInterval(adT); return; } G.ad--; if(G.ad<=0){ clearInterval(adT); S.rUsed++; S.log.push({g:S.games,ev:'rewarded_complete',score:G.score,t:now()}); G.over=0; G.rev=1; G.ad=0; S.games--; save(); PX.toast(L('奖励到账：复活一次','Reward granted: revived')); paint(); } else { var el=document.getElementById('adc'); if(el) el.textContent=G.ad; } },1000); return; }
 if(a==='adclose'){ clearInterval(adT); G.ad=0; S.log.push({g:S.games,ev:'rewarded_skipped',score:G.score,t:now()}); save(); PX.toast(L('没看完，不发奖励','Closed early — no reward')); paint(); return; }
 if(a==='interx'){ G.inter=0; paint(); return; }
 if(a==='tick'){ S.clock+=60; }
 else if(a==='day'){clearInterval(adT);cancelAnimationFrame(raf);G=null; S.rUsed=0; S.games=0; S.lastI=-1e9; PX.toast(L('新的一天：次数已重置','New day: counters reset')); }
 else if(a==='json'){ var iss=issues(); if(iss.length){ PX.toast(L('先处理配置警告再导出','Fix the warnings before exporting')); return; } HD.download('taptower-ads-config.json',JSON.stringify({rewarded:{daily_cap:S.cfg.capR,revive_per_game:1},interstitial:{min_gap_s:S.cfg.gap,skip_first_games:S.cfg.free},note:'demo config; no SDK'},null,2),'application/json'); return; }
 else if(a==='csv'){ PX.csv('taptower-events.csv',[['game','event','score','clock_s']].concat(S.log.map(function(x){return [x.g,x.ev,x.score,x.t];}))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('配置和日志会恢复。','Config and log will be restored.'),L('恢复','Restore'),function(){clearInterval(adT);cancelAnimationFrame(raf); G=null; S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'#scr',attr:'id',enabled:function(){return !!(G&&!G.over);},name:function(){return L('落下当前方块；得分 ','Drop the current block; score ')+G.score;},fallback:'.ai-ov button,[data-act=big]'}];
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
