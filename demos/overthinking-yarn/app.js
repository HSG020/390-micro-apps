/* YarnUnwind — for overthinking / mental "internal friction". Each worry is a coloured thread wound into one tangled
   ball; tapping "it came back again" adds a loop and the ball grows messier. During a 15-minute worry window (or any
   time you choose to) pull one thread out and unwind it with three prompts — can I control it, what's the most likely
   outcome, one small next step — then wind it neatly onto a spool (action) or snip it (let it go). Outside the window,
   new worries can be parked for later. Stats and CSV. Worries are fictional; this is not therapy. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var COL=['#E07A5F','#81B29A','#F2CC8F','#3D85C6','#B284BE','#E8A0BF'];
function seed(){ return {view:'ball',win:'21:00',threads:[
 {id:'w1',t:LL('那句话是不是说错了，同事会不会生气','Did I say the wrong thing — is my colleague upset?'),loop:6,c:0,st:'tangle'},
 {id:'w2',t:LL('明年会不会被裁员','Will I be laid off next year?'),loop:9,c:3,st:'tangle'},
 {id:'w3',t:LL('朋友半天没回消息','My friend hasn’t replied for hours'),loop:4,c:1,st:'tangle'},
 {id:'w4',t:LL('体检报告有个指标偏高','One number on my check-up is high'),loop:3,c:2,st:'tangle'}],
 spools:[{t:LL('房租要涨','Rent going up'),a:LL('周六看两套房','View two flats on Saturday'),k:'spool'},{t:LL('考试没准备好','Exam prep'),a:'',k:'snip'}],
 cur:null,f:{ctl:null,likely:'',step:''},err:null}; }
var st=PX.store('yarnunwind',seed,1),S=st.s; function save(){ st.save(); }
var ERR={a:LL('写下一句 4–40 字的担心。','Write one worry of 4–40 characters.'),u:LL('三个问题都要答：能不能控制、最可能的结果（2 字以上）、如果能控制要写一个小步骤。','Answer all three: can you control it, the most likely outcome (2+ characters), and a small step if it’s controllable.'),w:LL('时间格式 HH:MM。','Time must be HH:MM.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="yn-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function W(id){ return S.threads.filter(function(x){ return x.id===id; })[0]; }
function inWindow(){var p=S.win.split(':'),start=+p[0]*60+(+p[1]),d=new Date(),m=d.getHours()*60+d.getMinutes();return (m-start+1440)%1440<15;}
function ball(){ var tg=S.threads.filter(function(x){ return x.st==='tangle'; }),park=S.threads.filter(function(x){ return x.st==='park'; }),tot=tg.reduce(function(a,x){ return a+x.loop; },0),r=60+Math.min(60,tot*2.5);
 var paths=[]; tg.forEach(function(x,i){ for(var k=0;k<Math.min(14,x.loop+2);k++){ var a=(i*53+k*37)%360,b=(a+110+k*23)%360,rr=r*(0.55+((k*7+i*3)%5)/12); paths.push('<ellipse cx="150" cy="150" rx="'+rr.toFixed(0)+'" ry="'+(rr*0.42).toFixed(0)+'" transform="rotate('+a+' 150 150)" stroke="'+COL[x.c%COL.length]+'"/>'); } });
 var cur=S.cur&&W(S.cur);
 return '<div class="yn-main"><section class="yn-basket"><svg viewBox="0 0 300 300" class="yn-ball" role="img" aria-label="'+L('担心毛线团，缠了 ','Worry yarn ball, loops: ')+tot+'"><circle cx="150" cy="150" r="'+r+'" class="core"/>'+paths.join('')+'</svg><p class="yn-cap">'+(tg.length?L('缠着 ','Tangled: ')+tg.length+L(' 根线，共绕了 ',' threads, ')+tot+L(' 圈',' loops'):L('毛线团解开了。','The ball is untangled.'))+'</p><div class="yn-ends">'+tg.map(function(x){ return '<div class="yn-end" style="--c:'+COL[x.c%COL.length]+'"><button class="yn-pull" data-pull="'+x.id+'"><i></i>'+esc(T(x.t))+'</button><button class="yn-lk" data-loop="'+x.id+'">'+L('又想起来了 +1','Came back +1')+' · '+x.loop+'</button></div>'; }).join('')+'</div></section>'
 +'<aside class="yn-side">'+(cur?unw(cur):'<section class="yn-card"><h2>'+L('今天的担心时段','Today’s worry window')+'</h2><form id="ynW" class="yn-row" novalidate><input id="wT" value="'+esc(S.win)+'" aria-label="'+L('开始时间','Start time')+'"><span>'+L('起 15 分钟','for 15 minutes')+'</span><button class="yn-b o">'+L('设定','Set')+'</button></form>'+errP(['w'])+'<p class="yn-mut" data-window-status>'+(inWindow()?L('担忧时段已开启（15 分钟）','Worry window open (15 minutes)'):L('担忧时段尚未开启，可先停放；也可自行选择现在解线。','Window not open; park it, or choose to unwind now.'))+'</p><p class="yn-mut">'+L('白天冒出来的担心，先停车放着，到时段里再拉一根出来解。','Park worries that pop up during the day; pull one out to unwind in the window.')+'</p></section>')
 +'<form id="ynA" class="yn-card" novalidate><h2>'+L('又冒出一个担心','A new worry')+'</h2><label class="yn-f">'+L('写一句','In one line')+'<input id="aT" maxlength="60"></label><div class="yn-row"><button class="yn-b" name="m" value="tangle">'+L('缠进毛线团','Wind into the ball')+'</button><button class="yn-b o" name="m" value="park">'+L('先停车，时段里再说','Park for the window')+'</button></div>'+errP(['a'])+'</form>'
 +(park.length?'<section class="yn-card"><h2>'+L('停车区','Parked')+'</h2><ul class="yn-list">'+park.map(function(x){ return '<li><span>'+esc(T(x.t))+'</span><button class="yn-lk" data-unpark="'+x.id+'">'+L('放进毛线团','Into the ball')+'</button></li>'; }).join('')+'</ul></section>':'')+'</aside></div>'; }
function unw(x){ var f=S.f;
 return '<form id="ynU" class="yn-card yn-unw" novalidate style="--c:'+COL[x.c%COL.length]+'"><h2>'+L('解这一根：','Unwinding: ')+esc(T(x.t))+'</h2><div class="yn-q"><span>'+L('1. 这件事我能控制吗？','1. Can I control this?')+'</span><div class="yn-seg"><button type="button" data-ctl="1" aria-pressed="'+(f.ctl===1)+'">'+L('能，部分能','Yes, partly')+'</button><button type="button" data-ctl="0" aria-pressed="'+(f.ctl===0)+'">'+L('不能','No')+'</button></div></div><label class="yn-f">'+L('2. 最可能的结果（不是最坏的）','2. The most likely outcome (not the worst)')+'<input id="uL" maxlength="60" value="'+esc(f.likely)+'"></label>'
 +(f.ctl===1?'<label class="yn-f">'+L('3. 一个今天就能做的小步骤','3. One small step you can take today')+'<input id="uS" maxlength="60" value="'+esc(f.step)+'"></label>':f.ctl===0?'<p class="yn-mut">'+L('3. 控制不了的事，可以剪断这根线：想到了，就对自己说“已经想过了”。','3. If you can’t control it, snip the thread: when it returns, tell yourself “already thought this through”.')+'</p>':'')
 +'<div class="yn-row"><button class="yn-b">'+(f.ctl===0?L('✂ 剪断，放下','✂ Snip & let go'):L('绕上线轴','Wind onto a spool'))+'</button><button type="button" class="yn-lk" data-act="back">'+L('塞回去','Tuck it back')+'</button></div>'+errP(['u'])+'</form>'; }
function spools(){ return '<section class="yn-card"><h2>'+L('线轴架','Spool rack')+'</h2><div class="yn-kpi"><div><b>'+S.spools.filter(function(x){ return x.k==='spool'; }).length+'</b><small>'+L('变成行动','turned into actions')+'</small></div><div><b>'+S.spools.filter(function(x){ return x.k==='snip'; }).length+'</b><small>'+L('剪断放下','snipped')+'</small></div><div><b>'+S.threads.filter(function(x){return x.st==='tangle';}).reduce(function(a,x){ return a+x.loop; },0)+'</b><small>'+L('圈还缠着','loops still tangled')+'</small></div></div>'+(S.spools.length?'<ul class="yn-rack">'+S.spools.slice().reverse().map(function(x){ return '<li class="'+x.k+'"><span class="yn-sp"></span><div><b>'+esc(T(x.t))+'</b><small>'+(x.k==='spool'?L('下一步：','Next step: ')+esc(T(x.a)):L('已剪断放下','Snipped and let go'))+'</small></div></li>'; }).join('')+'</ul>':'<p class="yn-mut">'+L('线轴架是空的。','The rack is empty.')+'</p>')+'<p class="yn-mut">'+L('如果担心长期影响睡眠和生活，请找专业心理咨询。','If worry keeps affecting sleep or daily life, please talk to a professional.')+'</p></section>'; }
function paint(){ var tabs=[['ball',L('毛线团','Yarn ball')],['spools',L('线轴架','Spools')]];
 $('#app').innerHTML=PX.ribbon(L('担心内容均为虚构；不是心理治疗','Worries are fictional; not therapy'))+'<div class="yn-wrap"><header class="yn-h"><div><h1>YarnUnwind</h1><p>'+L('脑子里缠成一团？一次只拉一根线出来解','Thoughts in a tangle? Pull out one thread at a time')+'</p></div><nav class="yn-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='spools'?spools():ball())+'<div class="yn-foot"><button class="yn-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="yn-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function grab(){ var a=$('#uL'),b=$('#uS'); if(a) S.f.likely=a.value; if(b) S.f.step=b.value; }
document.addEventListener('input',function(e){if(e.target.id==='uL'||e.target.id==='uS'){grab();save();}});
document.addEventListener('submit',function(e){ e.preventDefault(); S.err=null; var id=e.target.id;
 if(id==='ynA'){ var v=$('#aT').value.trim(),m=(e.submitter&&e.submitter.value)||(inWindow()?'tangle':'park'),n=Array.from(v).length; if(n<4||n>40) S.err='a'; else { S.threads.push({id:PX.uid('w'),t:LL(v,v),loop:1,c:S.threads.length+2,st:m}); PX.toast(m==='park'?L('先停着','Parked'):L('缠进去了','Wound in')); } }
 else if(id==='ynW'){ var w=$('#wT').value.trim(); if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(w)) S.err='w'; else S.win=w; }
 else if(id==='ynU'){ grab(); var x=W(S.cur),f=S.f; if(f.ctl===null||Array.from(f.likely.trim()).length<2||(f.ctl===1&&!f.step.trim())) S.err='u'; else { S.spools.push({ctl:f.ctl,likely:f.likely.trim(),loop:x.loop,t:x.t,a:f.ctl===1?LL(f.step.trim(),f.step.trim()):'',k:f.ctl===1?'spool':'snip'}); S.threads=S.threads.filter(function(q){ return q!==x; }); S.cur=null; S.view='spools'; PX.toast(f.ctl===1?L('绕好了','Wound onto a spool'):L('剪断了','Snipped')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-act],[data-pull],[data-loop],[data-ctl],[data-unpark]'); if(!b) return; var d=b.dataset; S.err=null;
 if(d.view) S.view=d.view; else if(d.pull){ S.cur=d.pull; S.f={ctl:null,likely:'',step:''}; }
 else if(d.loop) W(d.loop).loop++; else if(d.ctl){ grab(); S.f.ctl=+d.ctl; } else if(d.unpark) W(d.unpark).st='tangle';
 else if(d.act==='back') S.cur=null;
 else if(d.act==='csv'){ PX.csv('yarnunwind.csv',[[L('担心','Worry'),L('状态','Status'),L('绕的圈数','Loops'),L('下一步','Next step'),L('最可能的结果','Most likely outcome'),L('可控制','Controllable')]].concat(S.threads.map(function(x){ return [T(x.t),x.st==='park'?L('停车中','Parked'):L('缠着','Tangled'),x.loop,'','','']; })).concat(S.spools.map(function(x){ return [T(x.t),x.k==='spool'?L('变成行动','Action'):L('剪断','Snipped'),x.loop||'',x.a?T(x.a):'',x.likely||'',x.ctl==null?'':x.ctl]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('毛线团和线轴回到示例。','Yarn ball and spools return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
