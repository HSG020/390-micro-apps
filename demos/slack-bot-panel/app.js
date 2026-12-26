/* SunRound — an async stand-up bot for a team spread across time zones. Team members sit on a 24-hour dial at their local time; drag the UTC clock and the sun sweeps round. When it reaches each person's prompt time (default 09:00 local) the bot posts the stand-up questions to them in a simulated channel; their scripted answers come back a little later, and you can answer for yourself. Answers mentioning a blocker are flagged. At the cut-off hour the bot posts a summary with who answered, the blockers and who hasn't replied. Edit the prompt time and cut-off, export answers as CSV. Team and messages are fictional; no Slack workspace is connected and nothing is sent. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var TEAM=[
 {id:'mei',n:'Mei',city:{zh:'上海',en:'Shanghai'},tz:8,lag:1,a:{zh:'昨天：结账页改版。今天：埋点。没有卡点。',en:'Yesterday: checkout redesign. Today: tracking. No blockers.'}},
 {id:'arjun',n:'Arjun',city:{zh:'班加罗尔',en:'Bengaluru'},tz:5.5,lag:2,a:{zh:'昨天：API 限流。今天：写测试。卡住了：等测试环境的密钥。',en:'Yesterday: API rate limits. Today: tests. Blocked: waiting for staging keys.'}},
 {id:'lena',n:'Lena',city:{zh:'柏林',en:'Berlin'},tz:2,lag:1,a:{zh:'昨天：设计评审。今天：图标。没有卡点。',en:'Yesterday: design review. Today: icons. No blockers.'}},
 {id:'sam',n:'Sam',city:{zh:'纽约',en:'New York'},tz:-4,lag:3,a:{zh:'昨天：客户电话。今天：报价单。卡住了：合同还没签。',en:'Yesterday: client call. Today: the quote. Blocked: contract not signed yet.'}},
 {id:'me',n:{zh:'我',en:'Me'},city:{zh:'上海',en:'Shanghai'},tz:8,lag:0,a:null}];
function seed(){ return {utc:8,prompt:9,cut:17,mine:'',err:null,sum:0}; }
var st=PX.store('sunround',seed,1),S=st.s; function save(){ st.save(); }
function loc(m,u){ var h=((u+m.tz)%24+24)%24; return h; }
function fmt(h){ var hh=Math.floor(h),mm=Math.round((h-hh)*60); return ('0'+hh).slice(-2)+':'+('0'+mm).slice(-2); }
// hours since the bot asked this person (utc runs 0..47 over the demo day: 0 = 00:00 UTC on day 1)
function since(m,u){ var askU=S.prompt-m.tz; while(askU<0) askU+=24; return (u==null?S.utc:u)-askU; }
function asked(m){ return since(m)>=0; }
function answered(m,u){var at=u==null?S.utc:u;if(m.id==='me')return !!S.mine&&S.mu<=at;return since(m,at)>=m.lag;}
function ans(m){ return m.id==='me'?S.mine:tx(m.a); }
function blocked(t){ var remaining=t.replace(/没有卡点|无卡点|no blockers?|not blocked/gi,'');return /卡住|卡点[:：]|blocked|blockers?[:：]/i.test(remaining); }
function cutU(){ return S.cut-8+24; } // cut-off in the lead's (Shanghai) time, next day
function errText(){ return {empty:L('先写下你的回答','Write your answer first'),order:L('截止时间要晚于提问时间','Cut-off must be later than the prompt time'),notyet:L('机器人还没问你','The bot hasn’t asked you yet')}[S.err]||''; }
function feed(){ var ev=[]; TEAM.forEach(function(m){ var au=S.prompt-m.tz; while(au<0) au+=24; if(S.utc>=au) ev.push({u:au,who:'bot',to:m,t:L('早上好 '+tx(m.n)+'！昨天做了什么？今天做什么？有没有卡点？','Morning '+tx(m.n)+'! What did you do yesterday, what’s today, any blockers?')}); if(answered(m)) ev.push({u:m.id==='me'?S.mu:au+m.lag,who:m,t:ans(m)}); });
 if(S.utc>=cutU()) ev.push({u:cutU(),who:'bot',sum:1});
 ev.sort(function(a,b){return a.u-b.u;}); return ev; }
function sumHtml(){ var an=TEAM.filter(function(m){return answered(m,cutU());}),no=TEAM.filter(function(m){return !answered(m,cutU());}),bl=an.filter(function(m){return blocked(ans(m));});
 return '<b>'+L('今日站会小结','Today’s stand-up summary')+'</b><br>'+L('已回答 ','Answered ')+an.length+'/'+TEAM.length+'<br>'+(bl.length?L('卡点：','Blockers: ')+bl.map(function(m){return tx(m.n);}).join(L('、',', ')):L('没有卡点','No blockers'))+'<br>'+(no.length?L('还没回：','Not replied: ')+no.map(function(m){return tx(m.n);}).join(L('、',', ')):L('全员已回','Everyone replied')); }
function paint(){ var ang=function(h){ return (h/24)*360-90; };
 var dial='<div class="sr-dial" aria-hidden="true"><div class="sr-sun" style="transform:rotate('+(ang(S.prompt)+90)+'deg)" title="'+fmt(S.prompt)+'"><i></i></div>'+[0,6,12,18].map(function(h){ return '<span class="sr-hr h'+h+'">'+('0'+h).slice(-2)+'</span>'; }).join('')+TEAM.filter(function(m){return m.id!=='me';}).map(function(m){ var a=ang(loc(m,S.utc))*Math.PI/180,x=50+38*Math.cos(a),y=50+38*Math.sin(a),s=answered(m)?'ok':asked(m)?'ask':'';
  return '<div class="sr-p '+s+'" style="left:'+x+'%;top:'+y+'%"><b>'+tx(m.n)+'</b><small>'+fmt(loc(m,S.utc))+'</small></div>'; }).join('')+'</div>';
 var ppl='<ul class="sr-ppl">'+TEAM.map(function(m){ var s=answered(m)?(blocked(ans(m))?['bl',L('有卡点','Blocked')]:['ok',L('已回答','Answered')]):asked(m)?['ask',L('已提问，等回复','Asked, waiting')]:['',L('还没到时间','Not yet')]; return '<li><b>'+tx(m.n)+'</b><span>'+tx(m.city)+' · '+fmt(loc(m,S.utc))+'</span><em class="'+s[0]+'">'+s[1]+'</em></li>'; }).join('')+'</ul>';
 var ch=feed().map(function(e){ if(e.sum) return '<li class="sr-m bot sum"><span class="sr-av">☀</span><div><b>SunRound</b><p>'+sumHtml()+'</p></div></li>'; if(e.who==='bot') return '<li class="sr-m bot"><span class="sr-av">☀</span><div><b>SunRound → '+tx(e.to.n)+'</b><p>'+e.t+'</p></div></li>'; return '<li class="sr-m'+(blocked(e.t)?' blk':'')+'"><span class="sr-av">'+tx(e.who.n).slice(0,1)+'</span><div><b>'+tx(e.who.n)+'</b><p>'+PX.esc(e.t)+'</p>'+(blocked(e.t)?'<em>'+L('卡点','Blocker')+'</em>':'')+'</div></li>'; }).join('');
 var me=TEAM[4],canMe=asked(me)&&!S.mine;
 $('#app').innerHTML=PX.ribbon(L('演示：团队和消息虚构，未连接 Slack，不会发送任何消息','Demo: fictional team and messages; no Slack connected, nothing is sent'))
 +'<div class="sr-w"><header><h1>SunRound</h1><span>'+L('跨时区异步站会：太阳转到谁的早上 '+fmt(S.prompt)+'，机器人就去问谁','Async stand-up across time zones: when the sun reaches someone’s '+fmt(S.prompt)+', the bot asks them')+'</span></header>'
 +'<div class="sr-g"><section class="sr-left">'+dial+'<label class="sr-time">'+L('UTC 时间','UTC time')+' <b id="srT">'+L('第 '+(S.utc<24?1:2)+' 天 ','Day '+(S.utc<24?1:2)+' ')+fmt(S.utc%24)+'</b><input id="srU" type="range" min="0" max="47" step="0.5" value="'+S.utc+'"></label>'+ppl+'</section>'
 +'<section class="sr-ch"><h2># standup</h2><ul>'+(ch||'<li class="sr-empty">'+L('频道还很安静。拖动时间，等太阳转到第一个人的早上。','The channel is quiet. Drag the clock until the sun reaches someone’s morning.')+'</li>')+'</ul><div class="sr-in">'+(S.err?'<p class="sr-err" role="alert">'+errText()+'</p>':'')+'<textarea id="srA" rows="2" placeholder="'+(canMe?L('以“我”的身份回答…','Answer as “Me”…'):S.mine?L('你今天已经回答了','You’ve answered today'):L('机器人问你之后才能回答','You can answer once the bot asks you'))+'"'+(canMe?'':' disabled')+'></textarea><button class="sr-b" data-act="say"'+(canMe?'':' disabled')+'>'+L('发送','Send')+'</button></div></section>'
 +'<aside class="sr-set"><h2>'+L('设置','Settings')+'</h2><label>'+L('提问时间（各自当地）','Prompt time (each person’s local)')+'<select id="srP">'+[7,8,9,10].map(function(h){return '<option value="'+h+'"'+(h===S.prompt?' selected':'')+'>'+fmt(h)+'</option>';}).join('')+'</select></label><label>'+L('小结时间（上海，次日）','Summary time (Shanghai, next day)')+'<select id="srC">'+[12,15,17,20].map(function(h){return '<option value="'+h+'"'+(h===S.cut?' selected':'')+'>'+fmt(h)+'</option>';}).join('')+'</select></label>'
 +'<button class="sr-b o" data-act="end">'+L('快进到小结','Skip to the summary')+'</button><button class="sr-b o" data-act="csv">'+L('导出回答 CSV','Export answers CSV')+'</button><button class="sr-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></aside></div></div>'; }
document.addEventListener('input',function(ev){ if(ev.target.id==='srU'){ var u=+ev.target.value; $('#srT').textContent=L('第 '+(u<24?1:2)+' 天 ','Day '+(u<24?1:2)+' ')+fmt(u%24); } });
document.addEventListener('change',function(ev){ var t=ev.target; if(t.id==='srU'){ S.utc=+t.value; S.err=null; } else if(t.id==='srP'||t.id==='srC'){ var p=t.id==='srP'?+t.value:S.prompt,c=t.id==='srC'?+t.value:S.cut; if(c<=p){ S.err='order'; } else { S.prompt=p; S.cut=c; S.err=null; } } else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var d=b.dataset; S.err=null;
 if(d.act==='say'){ var t=$('#srA').value.trim(); if(!asked(TEAM[4])) S.err='notyet'; else if(!t) S.err='empty'; else { S.mine=t; S.mu=S.utc; } }
 else if(d.act==='end'){ S.utc=Math.max(S.utc,cutU()); }
 else if(d.act==='csv'){ PX.csv('sunround-standup.csv',[[L('成员','Member'),L('城市','City'),L('状态','Status'),L('回答','Answer'),L('卡点','Blocker')]].concat(TEAM.map(function(m){ var a=answered(m); return [tx(m.n),tx(m.city),a?L('已回答','answered'):asked(m)?L('未回复','no reply'):L('未提问','not asked'),a?ans(m):'',a&&blocked(ans(m))?L('是','yes'):'']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('时间、设置和回答回到示例。','Clock, settings and answers return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
