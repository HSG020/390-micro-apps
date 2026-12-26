/* DreamWeave — capture first, sort later. Dream-journal users keep saying the first minute after waking is everything and
   apps that demand titles, moods and tags lose the dream. Here one line (or a simulated voice note) is saved instantly as
   a bead woven into a dreamcatcher; mood, symbols and vividness can be added later. Recurring symbols hang as feathers.
   Bedside mode is a near-black, one-box screen. Dreams are fictional samples; voice transcription is simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var MOOD={odd:[LL('古怪','Strange'),'#C9A7E8'],sweet:[LL('温柔','Gentle'),'#E8C48F'],scary:[LL('吓人','Scary'),'#E07A6A'],calm:[LL('平静','Calm'),'#8FC9C2'],none:[LL('未标','Unsorted'),'#7D8197']};
function dr(id,dt,zt,et,m,sy,v,lu){ return {id:id,t:dt,x:LL(zt,et),m:m,sy:sy,v:v,lu:lu||0}; }
function seed(){ return {view:'web',sel:'d6',err:null,rec:0,
 dreams:[dr('d1','2026-10-09 06:42','在一座没有出口的商场里找电梯，楼层按钮全是猫的名字。','Looking for a lift in a mall with no exits; every floor button was a cat’s name.','odd',[L('商场','mall'),L('电梯','lift')],3),
 dr('d2','2026-10-11 05:58','考试铃响了，我才发现自己从没上过这门课。','The exam bell rang and I realised I’d never attended this class.','scary',[L('考试','exam'),L('学校','school')],4),
 dr('d3','2026-10-12 07:10','外婆在老房子的阳台上晒柿子，说我来得正好。','Grandma drying persimmons on the old balcony, saying I came just in time.','sweet',[L('外婆','grandma'),L('老房子','old house')],5),
 dr('d4','2026-10-14 06:20','又在找电梯，这次电梯是横着走的。','Looking for the lift again; this time it moved sideways.','odd',[L('电梯','lift')],3,1),
 dr('d5','2026-10-17 04:51','海水涨到窗边，但房间里很安静，我在叠衣服。','The sea rose to the window but the room was quiet; I was folding clothes.','calm',[L('海','sea'),L('老房子','old house')],4),
 dr('d6','2026-10-19 06:05','牙齿一颗颗掉进手心，却一点也不疼。','Teeth falling into my palm one by one, painless.','none',[],2),
 dr('d7','2026-10-20 06:33','考试又迟到了，教室门怎么也推不开。','Late for the exam again; the classroom door wouldn’t open.','scary',[L('考试','exam')],3)]}; }
var st=PX.store('dreamweave',seed,1),S=st.s,voiceTimer=null,voiceToken=0;
function retainCapture(){var el=$('#cX');if(el)S.draft=el.value;}
function cancelVoice(){voiceToken++;clearTimeout(voiceTimer);voiceTimer=null;S.rec=0;} function save(){ st.save(); }
var ERR={x:LL('写一个词也行，最多 300 字。','Even one word is fine — up to 300 characters.'),sy:LL('意象用逗号分隔，每个 1–12 字，最多 5 个。','Symbols: comma-separated, 1–12 characters each, at most 5.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="dw-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function D(id){ return S.dreams.filter(function(d){ return d.id===id; })[0]; }
function now(){ var d=new Date(); function p(n){ return (n<10?'0':'')+n; } return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes()); }
function syms(){ var c={}; S.dreams.forEach(function(d){ d.sy.forEach(function(s){ c[s]=(c[s]||0)+1; }); }); return Object.keys(c).map(function(k){ return [k,c[k]]; }).sort(function(a,b){ return b[1]-a[1]; }); }
function web(){ var n=S.dreams.length,cx=200,cy=200,R=150,rings='',spokes='',beads='',feath='';
 for(var r=1;r<=4;r++){ var pts=[]; for(var k=0;k<8;k++){ var a=k/8*Math.PI*2+r*.2; pts.push((cx+Math.cos(a)*R*r/4.6).toFixed(1)+','+(cy+Math.sin(a)*R*r/4.6).toFixed(1)); } rings+='<polygon points="'+pts.join(' ')+'" />'; }
 for(var k=0;k<8;k++){ var a=k/8*Math.PI*2; spokes+='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+Math.cos(a)*R).toFixed(1)+'" y2="'+(cy+Math.sin(a)*R).toFixed(1)+'"/>'; }
 S.dreams.forEach(function(d,i){ var a=i*2.39996,rr=26+Math.sqrt(i+1)/Math.sqrt(Math.max(n,1))*(R-38),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;
  beads+='<g class="dw-bead'+(S.sel===d.id?' sel':'')+'" data-sel="'+d.id+'" tabindex="0" role="button" aria-label="'+esc(d.t+' '+T(d.x).slice(0,20))+'" style="--i:'+i+'"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(7+d.v*1.6)+'" fill="'+MOOD[d.m][1]+'"/>'+(d.lu?'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(11+d.v*1.6)+'" fill="none" stroke="#F4E3C8" stroke-dasharray="2 3"/>':'')+'</g>'; });
 syms().slice(0,3).forEach(function(s,i){ var x=110+i*90; feath+='<g class="dw-fe" style="--i:'+i+'"><line x1="'+x+'" y1="'+(cy+R+4)+'" x2="'+x+'" y2="'+(cy+R+40+i*10)+'"/><path d="M'+x+' '+(cy+R+38+i*10)+' q-14 30 0 64 q14 -34 0 -64z"/><text x="'+x+'" y="'+(cy+R+118+i*10)+'">'+esc(s[0])+' ×'+s[1]+'</text></g>'; });
 return '<svg class="dw-svg" viewBox="0 0 400 520" role="img" aria-label="'+L('捕梦网','Dreamcatcher')+'"><circle class="dw-hoop" cx="'+cx+'" cy="'+cy+'" r="'+(R+6)+'"/><g class="dw-thread">'+rings+spokes+'</g>'+beads+feath+'</svg>'; }
function capture(big){ return '<form id="dwC" class="dw-cap'+(big?' big':'')+'" novalidate><label for="cX">'+L('刚醒？先写下一句，别的以后再说','Just woke up? One line now, the rest later')+'</label><textarea id="cX" rows="'+(big?6:2)+'" maxlength="400" placeholder="'+esc(L('比如：又在找电梯…','e.g. looking for the lift again…'))+'">'+esc(S.draft||'')+'</textarea><div class="dw-cr"><button class="dw-b">'+L('抓住它','Catch it')+'</button><button type="button" class="dw-b o'+(S.rec?' rec':'')+'" data-act="voice">'+(S.rec?L('正在听…','Listening…'):L('语音（模拟）','Voice (simulated)'))+'</button></div>'+errP(['x'])+'</form>'; }
function detail(){ var d=D(S.sel); if(!d) return '<section class="dw-card"><p class="dw-mut">'+L('点网上的一颗珠子，补上心情和意象。','Tap a bead to add a mood and symbols.')+'</p></section>';
 return '<section class="dw-card"><p class="dw-time">'+d.t+(d.m==='none'?' · <span class="dw-un">'+L('待整理','to sort')+'</span>':'')+'</p><blockquote>'+esc(T(d.x))+'</blockquote><div class="dw-moods">'+Object.keys(MOOD).filter(function(k){ return k!=='none'; }).map(function(k){ return '<button class="dw-mo'+(d.m===k?' on':'')+'" data-mood="'+k+'" style="--c:'+MOOD[k][1]+'">'+T(MOOD[k][0])+'</button>'; }).join('')+'</div>'
 +'<form id="dwS" class="dw-row" novalidate><label>'+L('意象（逗号分隔）','Symbols (comma-separated)')+'<input id="sY" value="'+esc(d.sy.join(', '))+'" maxlength="80"></label><label>'+L('清晰度','Vividness')+'<input id="sV" type="range" min="1" max="5" value="'+d.v+'"></label><label class="dw-ck"><input type="checkbox" id="sL"'+(d.lu?' checked':'')+'> '+L('清醒梦','Lucid')+'</label><button class="dw-b o">'+L('保存','Save')+'</button></form>'+errP(['sy'])+'<button class="dw-lk" data-act="del">'+L('删掉这颗珠子','Remove this bead')+'</button></section>'; }
function patterns(){ var sy=syms(),mx=sy.length?sy[0][1]:1,days={};S.dreams.forEach(function(d){ days[d.t.slice(0,10)]=1; });
 var mc={}; S.dreams.forEach(function(d){ mc[d.m]=(mc[d.m]||0)+1; });
 return '<div class="dw-pat"><section class="dw-card"><h2>'+L('反复出现的意象','Recurring symbols')+'</h2>'+(sy.length?'<ul class="dw-bars">'+sy.slice(0,8).map(function(s){ return '<li><span>'+esc(s[0])+'</span><i style="width:'+Math.round(s[1]/mx*100)+'%"></i><b>'+s[1]+'</b></li>'; }).join('')+'</ul>':'<p class="dw-mut">'+L('给几颗珠子加上意象，这里就会出现规律。','Add symbols to a few beads and patterns show up here.')+'</p>')+'</section>'
 +'<section class="dw-card"><h2>'+L('心情分布','Moods')+'</h2><div class="dw-mood-row">'+Object.keys(MOOD).map(function(k){ return '<div><span style="background:'+MOOD[k][1]+'"></span>'+T(MOOD[k][0])+' <b>'+(mc[k]||0)+'</b></div>'; }).join('')+'</div><p class="dw-mut">'+L('记得的天数：','Days with a dream caught: ')+Object.keys(days).length+L(' 天 · 共 ',' · total ')+S.dreams.length+L(' 个梦',' dreams')+'</p><p class="dw-mut">'+L('梦的解释因人而异，本工具不做心理诊断。','Dream meanings are personal; this tool doesn’t diagnose anything.')+'</p></section></div>'; }
function paint(){ if(S.view==='bed'){ $('#app').innerHTML=PX.ribbon(L('梦境为虚构示例；语音转写为模拟','Sample dreams are fictional; voice transcription is simulated'))+'<div class="dw-bed">'+capture(1)+'<button class="dw-lk" data-view="web">'+L('退出床边模式','Leave bedside mode')+'</button></div>'; return; }
 var tabs=[['web',L('捕梦网','Weave')],['pat',L('规律','Patterns')],['bed',L('床边模式','Bedside mode')]];
 $('#app').innerHTML=PX.ribbon(L('梦境为虚构示例；语音转写为模拟','Sample dreams are fictional; voice transcription is simulated'))+'<div class="dw-wrap"><header class="dw-h"><div><h1>DreamWeave</h1><p>'+L('先抓住梦，再慢慢整理','Catch the dream first, sort it later')+'</p></div><nav class="dw-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='pat'?patterns():'<div class="dw-main"><div class="dw-stage">'+web()+'<div class="dw-leg">'+Object.keys(MOOD).map(function(k){ return '<span><i style="background:'+MOOD[k][1]+'"></i>'+T(MOOD[k][0])+'</span>'; }).join('')+'</div></div><div class="dw-side">'+capture(0)+detail()+'</div></div>')
 +'<div class="dw-foot"><button class="dw-b o" data-act="txt">'+L('导出梦境日记 TXT','Export journal TXT')+'</button><button class="dw-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="dw-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
var VOICE=[LL('在一列很长的火车上找座位，车厢一节比一节小。','Looking for a seat on a long train; each carriage was smaller than the last.'),LL('和小学同桌在雨里放风筝，风筝是一条鱼。','Flying a kite in the rain with my primary-school deskmate; the kite was a fish.')];
document.addEventListener('submit',function(e){ e.preventDefault(); var f=e.target; retainCapture(); S.err=null;
 if(f.id==='dwC'){ var x=$('#cX').value.trim(); if(!x||Array.from(x).length>300) S.err='x'; else { var d={id:PX.uid('d'),t:now(),x:x,m:'none',sy:[],v:3,lu:0}; S.dreams.push(d); S.sel=d.id; S.draft=''; cancelVoice(); PX.toast(L('抓住了，醒透了再整理','Caught. Sort it once you’re awake')); if(S.view==='bed') S.view='web'; } }
 else if(f.id==='dwS'){ var d2=D(S.sel),raw=$('#sY').value.trim(),arr=raw?raw.split(/[,，、]/).map(function(s){ return s.trim(); }).filter(Boolean):[];
  arr=arr.filter(function(s,i){return arr.indexOf(s)===i;});
  if(arr.length>5||arr.some(function(s){ return Array.from(s).length>12; })) S.err='sy'; else { d2.sy=arr; d2.v=+$('#sV').value; d2.lu=$('#sL').checked?1:0; PX.toast(L('已保存','Saved')); } }
 save(); paint(); });
document.addEventListener('keydown',function(e){ if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('.dw-bead')){ e.preventDefault(); S.sel=e.target.closest('.dw-bead').dataset.sel; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sel],[data-mood]'); if(!t) return; var d=t.dataset; retainCapture(); S.err=null;
 if(d.view){cancelVoice();S.view=d.view;}
 else if(d.sel) S.sel=d.sel;
 else if(d.mood){ D(S.sel).m=d.mood; }
 else if(d.act==='voice'){ if(S.rec) return; S.rec=1; var token=++voiceToken; paint(); voiceTimer=setTimeout(function(){ if(token!==voiceToken)return; retainCapture(); S.rec=0; S.draft=(S.draft?S.draft+'\n':'')+T(VOICE[S.dreams.length%2]); save(); paint(); var t2=$('#cX'); if(t2)t2.focus(); PX.toast(L('已转写（模拟），确认后点“抓住它”','Transcribed (simulated) — tap Catch it to save')); },1600); return; }
 else if(d.act==='del'){ PX.confirm(L('删掉这个梦？','Remove this dream?'),L('删除后无法恢复（可用恢复演示找回示例）。','This can’t be undone (Restore demo brings back the samples).'),L('删除','Remove'),function(){ S.dreams=S.dreams.filter(function(x){ return x.id!==S.sel; }); S.sel=null; save(); paint(); },true); return; }
 else if(d.act==='txt'){ HD.download('dreamweave-journal.txt',[L('DreamWeave 梦境日记（虚构演示）','DreamWeave dream journal (fictional demo)'),''].concat(S.dreams.map(function(x){ return x.t+' ['+T(MOOD[x.m][0])+(x.lu?L(' · 清醒梦',' · lucid'):'')+']\n'+T(x.x)+(x.sy.length?'\n'+L('意象：','Symbols: ')+x.sy.join(', '):'')+'\n'; })).join('\n'),'text/plain'); return; }
 else if(d.act==='csv'){ PX.csv('dreamweave.csv',[[L('时间','Time'),L('梦','Dream'),L('心情','Mood'),L('意象','Symbols'),L('清晰度','Vividness'),L('清醒梦','Lucid')]].concat(S.dreams.map(function(x){ return [x.t,T(x.x),T(MOOD[x.m][0]),x.sy.join('; '),x.v,x.lu?L('是','Yes'):'']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('梦境回到示例。','Dreams return to the samples.'),L('恢复','Restore'),function(){ cancelVoice(); S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
document.addEventListener('input',function(e){if(e.target.id==='cX'){S.draft=e.target.value;save();}});
HD.onLang(function(){ retainCapture(); S=st.s; cancelVoice(); paint(); }); S.rec=0; paint();
})();
