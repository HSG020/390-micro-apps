/* UVCheck — for health/rumour forwards in the family group. A forwarded message is fed into a banknote UV detector:
   under the purple lamp, warning marks glow over the phrases that usually signal a rumour (shock words, "forward now",
   miracle cures, no named source, vague "experts say", urgent deadlines). The detector reads out a verdict and writes a
   gentle reply to the parent that thanks them first and suggests checking together, instead of saying "this is fake".
   Paste any text to scan (local keyword rules only, no AI). Scan log and CSV. Messages are fictional; rules are simple
   demo heuristics, not real fact-checking. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var RULE=[{k:'shock',n:LL('夸张震惊词','Shock words'),re:/震惊|吓人|太可怕|惊呆|速看|shocking|terrifying|must see/i},{k:'fwd',n:LL('催转发','Urges forwarding'),re:/转发|转给|赶紧转|扩散|forward|share this|send to everyone/i},{k:'cure',n:LL('神奇疗效','Miracle cure'),re:/根治|治愈|包治|一吃就好|神药|防癌|抗癌|cures?|miracle/i},{k:'src',n:LL('含糊来源','Vague source'),re:/专家说|据说|内部消息|朋友的朋友|医生朋友|experts say|insider|a doctor friend/i},{k:'rush',n:LL('紧迫期限','Urgent deadline'),re:/今天之内|马上删|即将删除|明天起|立刻|before it’s deleted|today only|immediately/i},{k:'auth',n:LL('借权威名义','Borrowed authority'),re:/央视|新闻联播|卫健委|官方证实|WHO says|government confirms/i}];
var REP={hi:LL('谢谢您惦记着我们！这条包含一些需要核实的说法，咱们周末一起看看官方的说法好不好？','Thanks for looking out for us! This message contains claims worth verifying — shall we look at the official info together this weekend?'),mid:LL('谢谢您转给我！里面有一两处我不太确定，我先查查原来的出处，查到了告诉您。','Thanks for sending this! A couple of bits I’m not sure about — I’ll look up the original source and let you know.'),lo:LL('谢谢您分享，暂未匹配到可疑关键词，但这不代表消息属实，我们可以一起确认来源。','Thanks for sharing — no warning keywords matched, but that does not confirm it is true. Let’s check the source together.')};
function seed(){ return {view:'det',feed:[
 {id:'m1',who:LL('妈妈','Mum'),t:LL('震惊！专家说每天吃三个大蒜能根治高血压，赶紧转给家人，今天之内会被删除！','Shocking! Experts say three cloves of garlic a day cures high blood pressure — forward to family now, it’ll be deleted today!')},
 {id:'m2',who:LL('爸爸','Dad'),t:LL('据说明天起所有老人卡都要重新办理，不办作废，央视都报道了，快扩散。','I heard from tomorrow all senior cards must be re-registered or they’ll be void — even CCTV reported it, share it now.')},
 {id:'m3',who:LL('小姨','Auntie'),t:LL('天冷了，出门记得戴帽子围巾，饭后散步半小时对身体好。','It’s cold — wear a hat and scarf, and a 30-minute walk after dinner is good for you.')}],
 sel:'m1',scan:null,log:[{who:LL('妈妈','Mum'),score:4,d:Date.now()-3*864e5}],paste:'',err:null}; }
var st=PX.store('uvcheck',seed,1),S=st.s; function save(){ st.save(); }
var ERR={p:LL('粘贴 6–300 字的消息再扫描。','Paste 6–300 characters before scanning.'),n:LL('先选一条消息放进验钞机。','Pick a message to put in the detector first.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="uv-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function M(id){ return S.feed.filter(function(m){ return m.id===id; })[0]; }
function hits(txt){ return RULE.filter(function(r){ return r.re.test(txt); }); }
function mark(txt){ var out=esc(txt); RULE.forEach(function(r){ var g=new RegExp(r.re.source,'gi'); out=out.replace(g,function(m){ return '<mark class="uv-m">'+m+'</mark>'; }); }); return out; }
function lvl(n){ return n>=3?'hi':n>=1?'mid':'lo'; }
var VER={hi:LL('高度可疑','Highly suspect'),mid:LL('需要核实','Needs checking'),lo:LL('暂未发现疑点','No red flags found')};
function det(){ var m=M(S.sel),on=!!S.scan,txt=m?T(m.t):'',h=on?hits(txt):[],v=lvl(h.length);
 return '<div class="uv-main"><aside class="uv-feed"><h2>'+L('家庭群转发','Family group forwards')+'</h2>'+(S.feed.length?S.feed.map(function(x){ return '<button class="uv-msg'+(x.id===S.sel?' on':'')+'" data-sel="'+x.id+'"><b>'+esc(T(x.who))+'</b><span>'+esc(T(x.t))+'</span></button>'; }).join(''):'<p class="uv-mut">'+L('群里没有待查的转发。','No forwards waiting.')+'</p>')+'<form id="uvP" class="uv-paste" novalidate><label class="uv-f">'+L('粘贴一条消息','Paste a message')+'<textarea id="pT" rows="3" maxlength="400">'+esc(S.paste)+'</textarea></label><button class="uv-b o">'+L('放进验钞机','Put in detector')+'</button>'+errP(['p'])+'</form></aside>'
 +'<section class="uv-machine"><div class="uv-top"><span class="uv-lamp'+(on?' lit':'')+'"></span><b>UV-CHECK 9000</b><span class="uv-disp '+(on?v:'')+'">'+(on?T(VER[v]):'READY')+'</span></div><div class="uv-tray'+(on?' lit':'')+'">'+(m?'<div class="uv-note"><small>'+esc(T(m.who))+L(' 转发',' forwarded')+'</small><p>'+(on?mark(txt):esc(txt))+'</p></div>':'<p class="uv-mut">'+L('托盘是空的。','The tray is empty.')+'</p>')+'</div>'
 +'<div class="uv-ctl"><button class="uv-b" data-act="scan">'+(on?L('重新扫描','Rescan'):L('开紫光扫描','Switch on UV & scan'))+'</button>'+errP(['n'])+'</div>'
 +(on?'<div class="uv-res"><ul class="uv-flags">'+RULE.map(function(r){ var x=h.indexOf(r)>=0; return '<li class="'+(x?'hit':'')+'"><i></i>'+T(r.n)+'</li>'; }).join('')+'</ul><div class="uv-rep"><h3>'+L('温和地回给','A gentle reply to ')+esc(T(m.who))+'</h3><p>'+T(REP[v])+'</p><button class="uv-b o" data-act="copy">'+L('复制这句回复','Copy this reply')+'</button></div><p class="uv-mut">'+L('这只是关键词规则演示，不是真正的事实核查；健康和政策信息请以官方辟谣平台和医生意见为准。','This is a keyword-rule demo, not real fact-checking — rely on official rumour-refuting platforms and doctors for health and policy facts.')+'</p></div>':'')+'</section></div>'; }
function logv(){ return '<section class="uv-card"><h2>'+L('扫描记录','Scan log')+'</h2>'+(S.log.length?'<ul class="uv-list">'+S.log.slice().reverse().map(function(x){ return '<li><span>'+esc(T(x.who))+' · '+new Date(x.d).toISOString().slice(5,10)+'</span><b class="'+lvl(x.score)+'">'+T(VER[lvl(x.score)])+' · '+x.score+'/'+RULE.length+'</b></li>'; }).join('')+'</ul>':'<p class="uv-mut">'+L('还没扫描过。','Nothing scanned yet.')+'</p>')+'<h3>'+L('常见疑点','Common red flags')+'</h3><ul class="uv-rules">'+RULE.map(function(r){ return '<li>'+T(r.n)+'</li>'; }).join('')+'</ul></section>'; }
function paint(){ var tabs=[['det',L('验钞机','Detector')],['log',L('记录','Log')]];
 $('#app').innerHTML=PX.ribbon(L('消息均为虚构；只是关键词规则演示，不是真实事实核查','Messages are fictional; keyword-rule demo, not real fact-checking'))+'<div class="uv-wrap"><header class="uv-h"><div><h1>UVCheck</h1><p>'+L('家庭群转发先过一遍验钞机，再温和地回','Run family-group forwards through the detector, then reply kindly')+'</p></div><nav class="uv-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='log'?logv():det())+'<div class="uv-foot"><button class="uv-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="uv-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id!=='uvP') return; S.err=null; var v=$('#pT').value.trim(); S.paste=v; var n=Array.from(v).length;
 if(n<6||n>300) S.err='p'; else { var id=PX.uid('m'); S.feed.unshift({id:id,who:LL('我粘贴的','Pasted by me'),t:LL(v,v)}); S.sel=id; S.scan=null; S.paste=''; } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-act],[data-sel]'); if(!b) return; var d=b.dataset; S.err=null;
 if(d.view) S.view=d.view; else if(d.sel){ S.sel=d.sel; S.scan=null; }
 else if(d.act==='scan'){ var m=M(S.sel); if(!m) S.err='n'; else { S.scan=m.id; S.log.push({who:m.who,score:hits(T(m.t)).length,text:T(m.t),flags:hits(T(m.t)).map(function(r){return r.k;}),d:Date.now()}); } }
 else if(d.act==='copy'){ var m2=M(S.sel); PX.copy(T(REP[lvl(hits(T(m2.t)).length)]),function(){PX.toast(L('已复制，自己发给家人','Copied — send it yourself'));}); return; }
 else if(d.act==='csv'){PX.csv('uvcheck.csv',[[L('扫描时间','Scanned at'),L('发送人','From'),L('消息','Message'),L('疑点数','Flags'),L('结论','Verdict')].concat(RULE.map(function(r){return T(r.n);}))].concat(S.log.map(function(x){return [new Date(x.d).toLocaleString(),T(x.who),x.text||L('旧示例未保留原文','Legacy sample has no text'),x.score,T(VER[lvl(x.score)])].concat(RULE.map(function(r){return (x.flags||[]).indexOf(r.k)>=0?'×':'';}));})));return;}

 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('消息和记录回到示例。','Messages and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
