/* JoyBox — a music box for small good things. Each good thing you write becomes a pin on the brass drum; its kind
   sets the note. Three a day fills a bar; press play and the drum turns, playing back your week as a tune
   (WebAudio, generated locally). Fictional sample entries; nothing is uploaded. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var K={food:{n:LL('好吃的','Food'),f:523.3,c:'#F4A261'},ppl:{n:LL('人','People'),f:659.3,c:'#E76F51'},sky:{n:LL('天气风景','Sky & scenery'),f:784,c:'#2A9D8F'},me:{n:LL('自己做到了','I did it'),f:880,c:'#8E7DBE'},luck:{n:LL('小运气','Small luck'),f:1046.5,c:'#E9C46A'}};
var DN=[LL('一','M'),LL('二','T'),LL('三','W'),LL('四','T'),LL('五','F'),LL('六','S'),LL('日','S')];
function seed(){ return {day:4,err:null,draft:null,k:'food',
 j:[{d:0,k:'food',t:LL('楼下包子铺多给了一个','The bun shop gave me an extra one')},{d:0,k:'sky',t:LL('下班路上的晚霞','Sunset on the way home')},{d:1,k:'ppl',t:LL('老同学突然发来消息','An old classmate messaged out of the blue')},{d:1,k:'me',t:LL('终于把报告交了','Finally handed in the report')},{d:1,k:'luck',t:LL('赶上了最后一班地铁','Caught the last train')},{d:2,k:'food',t:LL('第一次煮出不糊的粥','Made porridge without burning it')},{d:3,k:'sky',t:LL('雨后桂花特别香','Osmanthus smelled amazing after the rain')},{d:3,k:'ppl',t:LL('同事帮我带了咖啡','A colleague brought me coffee')},{d:4,k:'me',t:LL('早起跑了 3 公里','Got up early and ran 3 km')}]}; }
var st=PX.store('joybox',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function on(d){ return S.j.filter(function(x){ return x.d===d; }); }
function streak(){ var n=0; for(var d=S.day;d>=0;d--){ if(on(d).length>=3) n++; else if(d<S.day) break; } return n; }
function drum(){ var pins='';
 for(var d=0;d<7;d++){ on(d).forEach(function(x,i){ var y=40+Object.keys(K).indexOf(x.k)*30; pins+='<circle cx="'+(60+d*44+i*10)+'" cy="'+y+'" r="7" fill="'+K[x.k].c+'" stroke="#5C4010" stroke-width="2"/>'; }); }
 return '<svg viewBox="0 0 420 240" class="yy-svg" role="img" aria-label="'+L('音乐盒滚筒，'+S.j.length+' 个针','Music box drum, '+S.j.length+' pins')+'"><rect x="10" y="180" width="400" height="50" rx="8" fill="#7A4E2D"/><rect x="20" y="10" width="380" height="170" rx="30" fill="#D4A017" stroke="#5C4010" stroke-width="4"/><g class="yy-pins">'+pins+'</g>'+[0,1,2,3,4,5,6].map(function(d){ return '<text x="'+(70+d*44)+'" y="210" text-anchor="middle" class="yy-dn'+(d===S.day?' on':'')+'">'+T(DN[d])+'</text>'; }).join('')+'<rect class="yy-head" x="50" y="14" width="4" height="162" fill="#fff" opacity="0"/></svg>'; }
var AC=null,playing=false;
function play(){ if(playing) return; var seq=[]; for(var d=0;d<7;d++) on(d).forEach(function(x){ seq.push({d:d,k:x.k}); }); if(!seq.length){ PX.toast(L('滚筒上还没有针','The drum has no pins yet')); return; }
 playing=true; var hd=document.querySelector('.yy-head'),btn=document.querySelector('[data-act="play"]'); if(btn) btn.setAttribute('aria-pressed','true');
 try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ AC=null; }
 seq.forEach(function(s,i){ setTimeout(function(){ hd=document.querySelector('.yy-head'); btn=document.querySelector('[data-act="play"]'); if(hd){ hd.setAttribute('opacity','.8'); hd.setAttribute('x',String(56+s.d*44)); }
  if(AC){ var o=AC.createOscillator(),g=AC.createGain(); o.type='sine'; o.frequency.value=K[s.k].f; g.gain.setValueAtTime(.18,AC.currentTime); g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.9); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime+.9); }
  if(i===seq.length-1) setTimeout(function(){ playing=false; hd=document.querySelector('.yy-head'); btn=document.querySelector('[data-act="play"]'); if(hd) hd.setAttribute('opacity','0'); if(btn) btn.setAttribute('aria-pressed','false'); },600); },i*380); }); }
function paint(){ var dr=S.draft||{},td=on(S.day);
 $('#app').innerHTML=PX.ribbon(L('示例记录为虚构；声音在本机生成，不会上传任何内容','Sample entries are fictional; sound is generated on your device and nothing is uploaded'))+'<div class="yy-wrap"><header class="yy-h"><h1>JoyBox</h1><p>'+L('每天写下三件小确幸，每一件变成音乐盒滚筒上的一根针。周末按下播放，听你这一周的好事连成一段曲子','Write three small good things a day; each becomes a pin on the music-box drum. At the end of the week press play and hear your good things turn into a tune')+'</p></header>'
 +'<div class="yy-kpi"><div><b>'+td.length+' / 3</b><span>'+L('今天','Today')+'</span></div><div><b>'+S.j.length+'</b><span>'+L('本周针数','Pins this week')+'</span></div><div><b>'+streak()+'</b><span>'+L('连续写满 3 件的天数','Days in a row with 3')+'</span></div></div>'
 +'<div class="yy-main"><section class="yy-box">'+drum()+'<div class="yy-ctl"><button class="yy-b" data-act="play" aria-pressed="'+playing+'">▶ '+L('转动发条','Wind and play')+'</button><button class="yy-b o" data-act="next"'+(S.day>=6?' disabled':'')+'>'+L('到下一天','Next day')+'</button></div><div class="yy-leg">'+Object.keys(K).map(function(k){ return '<span><i style="background:'+K[k].c+'"></i>'+T(K[k].n)+'</span>'; }).join('')+'</div></section>'
 +'<section class="yy-card"><h2>'+L('周'+T(DN[S.day])+'的好事','Good things today')+'</h2><form id="jf" class="yy-form" novalidate><div class="yy-chips" role="radiogroup">'+Object.keys(K).map(function(k){ return '<button type="button" role="radio" aria-checked="'+((dr.k||S.k)===k)+'" class="yy-chip'+((dr.k||S.k)===k?' on':'')+'" style="--c:'+K[k].c+'" data-k="'+k+'">'+T(K[k].n)+'</button>'; }).join('')+'</div><label>'+L('一件小事','A small thing')+'<input id="j-t" maxlength="40" value="'+esc(dr.t||'')+'"></label><button class="yy-b">'+L('钉一根针','Add a pin')+'</button></form>'+(S.err?'<p class="yy-err" role="alert">'+T(S.err)+'</p>':'')
 +(td.length?'<ul class="yy-list">'+td.map(function(x){ return '<li style="--c:'+K[x.k].c+'"><span>'+esc(tx(x.t))+'</span><small>'+T(K[x.k].n)+'</small></li>'; }).join('')+'</ul>':'<p class="yy-empty">'+L('今天还没有。哪怕是一杯好喝的水也算。','Nothing yet today. Even a good glass of water counts.')+'</p>')+'</section></div>'
 +'<div class="yy-foot"><button class="yy-b o" data-act="csv">'+L('导出本周 CSV','Export this week CSV')+'</button><button class="yy-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='jf') return; e.preventDefault(); var t=$('#j-t').value.trim(),k=(S.draft&&S.draft.k)||S.k; S.draft={t:t,k:k};
 if(t.length<2) S.err=LL('写一句就好','Just one line will do');
 else if(on(S.day).length>=5) S.err=LL('一天最多钉 5 根针，留点给明天','Up to 5 pins a day — save some for tomorrow');
 else if(on(S.day).some(function(x){ return tx(x.t)===t; })) S.err=LL('今天已经写过这件了','You already wrote this one today');
 else { S.j.push({d:S.day,k:k,t:t}); S.k=k; S.err=null; S.draft=null; if(on(S.day).length===3) PX.toast(L('今天的三件写满了','Three for today — done')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-k],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.k){ var t=$('#j-t')?$('#j-t').value:''; S.draft={t:t,k:d.k}; S.k=d.k; save(); paint(); return; }
 if(d.act==='play'){ play(); return; }
 if(d.act==='next'){ if(S.day<6){ S.day++; S.err=null; S.draft=null; save(); paint(); } return; }
 if(d.act==='csv'){ var rows=[[L('星期','Day'),L('类别','Kind'),L('小确幸','Good thing')]]; S.j.forEach(function(x){ rows.push([L('周'+T(DN[x.d]),['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][x.d]),T(K[x.k].n),tx(x.t)]); }); PX.csv('joybox-week.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('本周的针回到示例。','This week\'s pins return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
