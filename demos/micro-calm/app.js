/* StillSand — one-minute calm tools in a dry-sand garden. The page is a sand tray: drag to rake lines, a stone sits in the middle.
   Tools are stones on the dock: Rake & breathe (box 4-4-4-4, 4-7-8, physiological sigh; a ring is raked around the stone in time),
   Dew moss (48 drops to pop, tap or swipe), Rain (noise generated live with Web Audio: rain / brown / pink, 1/5/10/30-minute fade-out
   timer) and Five stones (5-4-3-2-1 grounding, placing a stone per step). Before/after mood per use, averages by tool, CSV.
   Local only; not therapy. Fictional data. */
(function(){
'use strict';
function localDay(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
var L=PX.L,$=PX.$;
var TOOLS={rake:{zh:'耙沙呼吸',en:'Rake & breathe'},dew:{zh:'苔藓露珠',en:'Dew moss'},rain:{zh:'听雨',en:'Rain'},five:{zh:'五块石头',en:'Five stones'}};
var PAT={box:{n:{zh:'方块 4-4-4-4',en:'Box 4-4-4-4'},s:[['in',4],['hold',4],['out',4],['hold',4]]},b478:{n:{zh:'4-7-8',en:'4-7-8'},s:[['in',4],['hold',7],['out',8]]},sigh:{n:{zh:'生理叹息',en:'Physiological sigh'},s:[['in',2],['in2',1],['out',6]]}};
var FIVE=[{zh:'找 5 样你能看见的东西',en:'Find 5 things you can see'},{zh:'摸一摸 4 样东西',en:'Touch 4 things'},{zh:'听 3 种声音',en:'Listen for 3 sounds'},{zh:'闻 2 种气味',en:'Notice 2 smells'},{zh:'尝 1 种味道，或喝口水',en:'Taste 1 thing, or sip water'}];
function seed(){ var log=[],t0=Date.UTC(2026,9,6,12),k=['rake','dew','rain','five','rake','rain','dew','rake','five','rain','rake','dew'];
 k.forEach(function(x,i){ var b=2+(i%3===0?0:1); log.push({id:'l'+i,tool:x,b:b,a:Math.min(5,b+(x==='rake'?2:x==='dew'?1:i%2?1:2)),ts:t0+i*86400000*1.1}); });
 return {tool:null,pat:'b478',rounds:3,before:0,stage:'pick',pops:{},five:0,noise:'rain',mins:5,log:log,strokes:[],err:null}; }
var st=PX.store('stillsand',seed,1),S=st.s; function save(){ st.save(); }
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var cv,cx,W=0,H=0,anim=null,br=null,audio=null,dragging=null;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function rnd(i){ var x=Math.sin(i*12.9898+78.233)*43758.5453; return x-Math.floor(x); }
function draw(r){ if(!cx) return; cx.clearRect(0,0,W,H); var g=cx.createLinearGradient(0,0,W,H); g.addColorStop(0,'#E7DCC6'); g.addColorStop(1,'#DCCFB4'); cx.fillStyle=g; cx.fillRect(0,0,W,H);
 for(var i=0;i<900;i++){ cx.fillStyle=i%3?'rgba(120,100,70,.10)':'rgba(255,255,255,.35)'; cx.fillRect(rnd(i)*W,rnd(i+99)*H,1.2,1.2); }
 // straight raked background lines
 cx.lineWidth=1.4; for(var y=18;y<H;y+=14){ cx.strokeStyle='rgba(150,128,96,.22)'; cx.beginPath(); cx.moveTo(0,y); for(var x=0;x<=W;x+=24) cx.lineTo(x,y+Math.sin((x+y)/90)*1.5); cx.stroke(); }
 var ox=W*.5,oy=H*.5; // rings around the stone
 var base=Math.min(W,H)*.12; for(var k=1;k<=4;k++){ var rr=base+k*16+(r||0); cx.strokeStyle='rgba(120,96,64,.38)'; cx.lineWidth=2; cx.beginPath(); cx.ellipse(ox,oy,rr*1.25,rr,0,0,Math.PI*2); cx.stroke(); cx.strokeStyle='rgba(255,255,255,.5)'; cx.lineWidth=1; cx.beginPath(); cx.ellipse(ox,oy+1.5,rr*1.25,rr,0,0,Math.PI*2); cx.stroke(); }
 S.strokes.forEach(rake);
 stone(ox,oy,base*.9,'#5E6460'); var sp=[[.18,.28],[.82,.3],[.2,.76],[.8,.74],[.5,.86]]; for(var j=0;j<S.five&&S.tool==='five';j++) stone(sp[j][0]*W,sp[j][1]*H,base*.38,'#6E726B'); }
function stone(x,y,r,c){ cx.fillStyle='rgba(60,50,35,.22)'; cx.beginPath(); cx.ellipse(x+5,y+7,r*1.15,r*.8,0,0,Math.PI*2); cx.fill(); var g=cx.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r*1.2); g.addColorStop(0,'#9AA09A'); g.addColorStop(1,c); cx.fillStyle=g; cx.beginPath(); cx.ellipse(x,y,r*1.15,r*.82,-.2,0,Math.PI*2); cx.fill(); }
function rake(p){ if(p.length<2) return; for(var o=-2;o<=2;o++){ cx.strokeStyle='rgba(120,96,64,.45)'; cx.lineWidth=2; cx.beginPath(); for(var i=0;i<p.length;i++){ var a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,x=p[i][0]*W+(-dy/n)*o*7,y=p[i][1]*H+(dx/n)*o*7; i?cx.lineTo(x,y):cx.moveTo(x,y); } cx.stroke(); } }
function fit(){ cv=$('#sand'); if(!cv) return; var pr=cv.parentNode.getBoundingClientRect(),r=innerWidth<=760?{width:pr.width,height:300}:pr,dpr=Math.min(2,devicePixelRatio||1); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; cv.style.width=W+'px'; cv.style.height=H+'px'; cx=cv.getContext('2d'); cx.setTransform(dpr,0,0,dpr,0,0); draw(br?br.r:0); }
function stopBreath(){ if(anim) cancelAnimationFrame(anim); anim=null; br=null; }
function startBreath(){ stopBreath(); var seq=[],p=PAT[S.pat].s; for(var i=0;i<S.rounds;i++) seq=seq.concat(p); br={seq:seq,i:0,t0:performance.now(),r:0};
 (function f(now){ if(!br) return; var s=br.seq[br.i],el=(now-br.t0)/1000; if(el>=s[1]){ br.i++; br.t0=now; if(br.i>=br.seq.length){ stopBreath(); S.stage='after'; save(); paint(); return; } s=br.seq[br.i]; el=0; }
  var k=el/s[1],amp=Math.min(W,H)*.08; br.r=s[0]==='in'?k*amp:s[0]==='in2'?amp+k*amp*.25:s[0]==='out'?(1-k)*amp*(s[1]===6?1.25:1):(br.prev||0); if(s[0]!=='hold') br.prev=br.r;
  if(!RM) draw(br.r); var ph=$('#ph'); if(ph) ph.textContent={in:L('吸气','Breathe in'),in2:L('再吸一小口','One more sip in'),hold:L('停住','Hold'),out:L('慢慢呼气','Breathe out slowly')}[s[0]]+' · '+Math.ceil(s[1]-el); var rd=$('#rd'); if(rd) rd.textContent=L('第 '+(Math.floor(br.i/p.length)+1)+' / '+S.rounds+' 轮','Round '+(Math.floor(br.i/p.length)+1)+' of '+S.rounds);
  anim=requestAnimationFrame(f); })(performance.now()); }
function noise(){ stopNoise(); var AC=window.AudioContext||window.webkitAudioContext; if(!AC){ PX.toast(L('这个浏览器不支持 Web Audio','This browser has no Web Audio')); return; }
 var ac=new AC(),len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0),last=0,b0=0,b1=0,b2=0;
 for(var i=0;i<len;i++){ var w=Math.random()*2-1; if(S.noise==='brown'){ last=(last+.02*w)/1.02; d[i]=last*3.2; } else { b0=.99765*b0+w*.099; b1=.963*b1+w*.2965; b2=.57*b2+w*1.0526; d[i]=(b0+b1+b2+w*.1848)*.12; } }
 var src=ac.createBufferSource(); src.buffer=buf; src.loop=true; var gn=ac.createGain(); gn.gain.value=0; var node=src;
 if(S.noise==='rain'){ var hp=ac.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=900; src.connect(hp); node=hp; }
 node.connect(gn); gn.connect(ac.destination); src.start(); gn.gain.linearRampToValueAtTime(.35,ac.currentTime+2);
 var end=ac.currentTime+S.mins*60; gn.gain.setValueAtTime(.35,Math.max(ac.currentTime+2,end-8)); gn.gain.linearRampToValueAtTime(0,end);
 audio={ac:ac,end:Date.now()+S.mins*60000,iv:setInterval(function(){ var left=Math.max(0,audio.end-Date.now()),el=$('#nleft'); if(el) el.textContent=PX.mmss(left/1000); if(!left){ stopNoise(); S.stage='after'; save(); paint(); } },500)}; }
function stopNoise(){ if(audio){ clearInterval(audio.iv); try{ audio.ac.close(); }catch(e){} audio=null; } }
function avg(){ var o={}; S.log.forEach(function(l){ (o[l.tool]=o[l.tool]||{n:0,d:0}); o[l.tool].n++; o[l.tool].d+=l.a-l.b; }); return o; }
function moodRow(id){ return '<div class="ss-moods" role="radiogroup" aria-label="'+L('心情 1–5','Mood 1–5')+'">'+[1,2,3,4,5].map(function(m){ return '<button data-'+id+'="'+m+'" aria-label="'+m+'"><b>'+m+'</b><small>'+[0,L('很乱','Frazzled'),L('紧绷','Tense'),L('一般','Okay'),L('松一点','Easier'),L('平静','Calm')][m]+'</small></button>'; }).join('')+'</div>'; }
function panel(){ var T=S.tool; if(!T) return '<p class="ss-hint">'+L('选一块石头开始，或者先在沙子上随手耙几道。','Pick a stone to start, or just rake the sand for a moment.')+'</p>';
 if(S.stage==='before') return '<div class="ss-q"><b>'+L('开始前，现在感觉怎么样？','Before you start, how do you feel?')+'</b>'+moodRow('before')+(S.err?'<p class="ss-err" role="alert">'+L('先选一个心情','Pick a mood first')+'</p>':'')+'</div>';
 if(S.stage==='after') return '<div class="ss-q"><b>'+L('用完了。现在呢？','Done. How about now?')+'</b>'+moodRow('after')+'</div>';
 if(T==='rake') return '<div class="ss-run"><div class="ss-seg">'+Object.keys(PAT).map(function(k){ return '<button class="'+(S.pat===k?'on':'')+'" data-pat="'+k+'"'+(br?' disabled':'')+'>'+tx(PAT[k].n)+'</button>'; }).join('')+'</div><label class="ss-l">'+L('轮数','Rounds')+' <select id="rounds"'+(br?' disabled':'')+'>'+[2,3,4,6].map(function(n){return '<option'+(S.rounds===n?' selected':'')+'>'+n+'</option>';}).join('')+'</select></label><p class="ss-ph" id="ph" aria-live="polite">'+(br?'':L('准备好了就开始','Start when ready'))+'</p><small id="rd"></small><div class="ss-btns">'+(br?'<button class="ss-b o" data-act="stop">'+L('停下','Stop')+'</button>':'<button class="ss-b" data-act="breathe">'+L('开始耙沙呼吸','Start')+'</button>')+'<button class="ss-b o" data-act="done">'+L('用完了','I’m done')+'</button></div></div>';
 if(T==='dew'){ var n=Object.keys(S.pops).length; return '<div class="ss-run"><p class="ss-ph">'+L('点或滑过露珠，把它们一颗颗按破。','Tap or swipe over the drops to pop them.')+'</p><b class="ss-big">'+n+' / 48</b><div class="ss-btns"><button class="ss-b o" data-act="refill">'+L('再来一片','New patch')+'</button><button class="ss-b" data-act="done">'+L('用完了','I’m done')+'</button></div></div>'; }
 if(T==='rain') return '<div class="ss-run"><div class="ss-seg">'+[['rain',L('雨声','Rain')],['brown',L('棕噪音','Brown noise')],['pink',L('粉噪音','Pink noise')]].map(function(x){ return '<button class="'+(S.noise===x[0]?'on':'')+'" data-noise="'+x[0]+'"'+(audio?' disabled':'')+'>'+x[1]+'</button>'; }).join('')+'</div><div class="ss-seg">'+[1,5,10,30].map(function(m){ return '<button class="'+(S.mins===m?'on':'')+'" data-mins="'+m+'"'+(audio?' disabled':'')+'>'+m+L(' 分钟',' min')+'</button>'; }).join('')+'</div><p class="ss-ph">'+(audio?L('正在播放，结束前慢慢变小 · 剩余 ','Playing; fades out at the end · left ')+'<b id="nleft">'+PX.mmss(S.mins*60)+'</b>':L('声音在浏览器里实时生成，不下载音频。','Generated live in the browser; nothing is downloaded.'))+'</p><div class="ss-btns">'+(audio?'<button class="ss-b o" data-act="nstop">'+L('停止','Stop')+'</button>':'<button class="ss-b" data-act="play">'+L('播放','Play')+'</button>')+'<button class="ss-b o" data-act="done">'+L('用完了','I’m done')+'</button></div></div>';
 if(T==='five') return '<div class="ss-run">'+(S.five<5?'<p class="ss-ph">'+L('第 '+(S.five+1)+' 块：','Stone '+(S.five+1)+': ')+tx(FIVE[S.five])+'</p><div class="ss-btns"><button class="ss-b" data-act="place">'+L('做到了，放下石头','Done, place the stone')+'</button></div>':'<p class="ss-ph">'+L('五块石头都放好了。','All five stones are down.')+'</p><div class="ss-btns"><button class="ss-b" data-act="done">'+L('用完了','I’m done')+'</button></div>')+'<ol class="ss-five">'+FIVE.map(function(f,i){ return '<li class="'+(i<S.five?'ok':'')+'">'+tx(f)+'</li>'; }).join('')+'</ol></div>';
 return ''; }
function paint(){ var A=$('#app'),a=avg(),best=Object.keys(a).sort(function(x,y){ return a[y].d/a[y].n-a[x].d/a[x].n; })[0];
 A.innerHTML=PX.ribbon(L('演示：数据虚构，只存本机；不是心理治疗，难受时请联系身边的人或专业帮助','Demo: fictional data, stored only here; not therapy. If you are struggling, reach out to people or professional help'))
 +'<div class="ss-w"><header class="ss-h"><h1>StillSand</h1><span>'+L('一分钟，耙一耙沙子','One minute in the sand garden')+'</span><button class="ss-lk" data-act="smooth">'+L('抹平沙子','Smooth the sand')+'</button></header>'
 +'<section class="ss-tray" aria-label="'+L('沙盘：拖动可以耙出纹路','Sand tray: drag to rake lines')+'"><canvas id="sand" role="img" aria-label="'+L('枯山水沙盘','Dry sand garden')+'"></canvas>'+(S.tool==='dew'&&S.stage==='run'?'<div class="ss-dew" id="dew">'+Array.from({length:48},function(_,i){ return '<button class="'+(S.pops[i]?'pop':'')+'" data-dew="'+i+'" aria-label="'+L('露珠 ','Drop ')+(i+1)+'"'+(S.pops[i]?' aria-pressed="true"':'')+'></button>'; }).join('')+'</div>':'')+'<div class="ss-panel">'+panel()+'</div></section>'
 +'<nav class="ss-dock" aria-label="'+L('工具','Tools')+'">'+Object.keys(TOOLS).map(function(k){ return '<button class="ss-stone '+k+(S.tool===k?' on':'')+'" data-tool="'+k+'" aria-pressed="'+(S.tool===k)+'"><i aria-hidden="true"></i><span>'+tx(TOOLS[k])+'</span></button>'; }).join('')+'</nav>'
 +'<section class="ss-log"><div class="ss-lh"><h2>'+L('哪块石头对你最管用','Which stone works for you')+'</h2><div class="ss-btns"><button class="ss-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ss-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'
 +(S.log.length?'<div class="ss-avg">'+Object.keys(TOOLS).map(function(k){ var x=a[k]; return '<div class="'+(k===best?'best':'')+'"><b>'+(x?(x.d/x.n>=0?'+':'')+(x.d/x.n).toFixed(1):'—')+'</b><span>'+tx(TOOLS[k])+'</span><small>'+(x?x.n+L(' 次',' uses'):L('还没用过','not used yet'))+'</small></div>'; }).join('')+'</div><ul class="ss-ul">'+S.log.slice().reverse().slice(0,8).map(function(l){ return '<li><span>'+PX.date(l.ts,{month:'short',day:'numeric'})+'</span><b>'+tx(TOOLS[l.tool])+'</b><em>'+l.b+' → '+l.a+'</em></li>'; }).join('')+'</ul>':'<p class="ss-hint">'+L('还没有记录。用完一块石头就会出现在这里。','No uses yet. Each finished stone shows up here.')+'</p>')+'</section></div>';
 requestAnimationFrame(fit); }
function pos(e){ var r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]; }
document.addEventListener('pointerdown',function(e){ if(e.target.id==='sand'&&!br&&e.button===0&&e.isPrimary!==false){ dragging=[pos(e)]; S.strokes.push(dragging); if(S.strokes.length>30) S.strokes.shift(); if(e.target.setPointerCapture)e.target.setPointerCapture(e.pointerId); } else if(e.target.dataset&&e.target.dataset.dew!=null){ dragging='dew'; } });
document.addEventListener('pointermove',function(e){ if(Array.isArray(dragging)){ var p=pos(e),q=dragging[dragging.length-1]; if(Math.hypot((p[0]-q[0])*W,(p[1]-q[1])*H)>6){ dragging.push(p); draw(0); } } else if(dragging==='dew'){ var t=document.elementFromPoint(e.clientX,e.clientY); if(t&&t.dataset&&t.dataset.dew!=null&&!S.pops[t.dataset.dew]){ S.pops[t.dataset.dew]=1; t.classList.add('pop'); var b=$('.ss-big'); if(b) b.textContent=Object.keys(S.pops).length+' / 48'; } } });
function endDrag(){if(dragging){dragging=null;save();}}
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);addEventListener('blur',endDrag);
document.addEventListener('change',function(e){ if(e.target.id==='rounds'){ S.rounds=+e.target.value; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-tool],[data-before],[data-after],[data-pat],[data-noise],[data-mins],[data-dew],[data-act]'); if(!b||b.disabled) return; var d=b.dataset; endDrag(); S.err=null;
 if(d.tool){ stopBreath(); stopNoise(); S.tool=S.tool===d.tool?null:d.tool; S.stage='before'; S.before=0; S.five=0; S.pops={}; }
 else if(d.before){ S.before=+d.before; S.stage='run'; }
 else if(d.after){ S.log.push({id:PX.uid('l'),tool:S.tool,b:S.before,a:+d.after,ts:Date.now()}); var dl=+d.after-S.before; PX.toast(dl>0?L('比开始时好了 '+dl+' 分','Up '+dl+' from when you started'):L('已记下。没有变好也没关系。','Logged. It’s fine if nothing changed.')); S.tool=null; S.stage='pick'; }
 else if(d.pat){ S.pat=d.pat; }
 else if(d.noise){ S.noise=d.noise; } else if(d.mins){ S.mins=+d.mins; }
 else if(d.dew!=null){ S.pops[d.dew]=1; }
 else if(d.act==='breathe'){ save(); startBreath(); paint(); return; }
 else if(d.act==='stop'){ stopBreath(); draw(0); }
 else if(d.act==='play'){ noise(); }
 else if(d.act==='nstop'){ stopNoise(); }
 else if(d.act==='refill'){ S.pops={}; }
 else if(d.act==='place'){ S.five++; }
 else if(d.act==='done'){ stopBreath(); stopNoise(); S.stage='after'; }
 else if(d.act==='smooth'){ S.strokes=[]; }
 else if(d.act==='csv'){ PX.csv('stillsand-log.csv',[[L('时间','Time'),L('工具','Tool'),L('开始前','Before'),L('之后','After'),L('变化','Change')]].concat(S.log.map(function(l){ return [localDay(l.ts)+' '+String(new Date(l.ts).getHours()).padStart(2,'0')+':'+String(new Date(l.ts).getMinutes()).padStart(2,'0'),tx(TOOLS[l.tool]),l.b,l.a,l.a-l.b]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录和沙子回到示例。','Logs and sand return to the sample.'),L('恢复','Restore'),function(){ stopBreath(); stopNoise(); S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
addEventListener('resize',function(){ fit(); });
HD.onLang(function(){ S=st.s; stopBreath(); paint(); }); paint();
})();
