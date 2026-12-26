/* KeyFit — for karaoke nerves: not knowing what to sing and fearing the high note. The page is a chrome-and-neon jukebox.
   On its keyboard you tap your lowest and highest comfortable notes (each key plays a short tone) to set your range. The song
   cards in the jukebox window light up by fit: green if the song sits inside your range, amber if a key change of up to
   ±3 semitones fixes it (the card says how much to ask for), grey if not. Filters for mood (sing-along, nostalgic, ballad,
   joke) and a "nerves" slider that favours short, talk-sing and group songs. Build a three-song setlist (safe opener, your
   song, group closer), mark songs rehearsed, add your own song with a validated range, export the setlist CSV.
   Songs and artists are fictional; no music is streamed. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
function nm(m){ return NN[m%12]+(Math.floor(m/12)-1); }
var LO=36,HI=84;
var MOOD={sing:LL('全场合唱','Sing-along'),nost:LL('怀旧','Nostalgic'),ballad:LL('抒情','Ballad'),joke:LL('搞笑','Joke')};
function seed(){ return {view:'box',lo:48,hi:64,pick:'lo',mood:'',nerves:3,err:null,set:['s4','s1','s2'],done:{s4:1},
 songs:[{id:'s1',n:LL('晴天便利店','Sunny Corner Store'),a:LL('橘子汽水乐队','The Orange Sodas'),lo:50,hi:64,m:'nost',len:3.6,talk:0,grp:0},
 {id:'s2',n:LL('一起摇摆到天亮','Swing Till Sunrise'),a:LL('霓虹兄弟','Neon Brothers'),lo:52,hi:67,m:'sing',len:3.2,talk:0,grp:1},
 {id:'s3',n:LL('海边的高音','High Notes by the Sea'),a:LL('林小鸥','Gull Lin'),lo:57,hi:76,m:'ballad',len:4.8,talk:0,grp:0},
 {id:'s4',n:LL('喊一声龙舌兰','Shout Agave'),a:LL('沙漠乐团','Desert Combo'),lo:45,hi:57,m:'joke',len:2.4,talk:1,grp:1},
 {id:'s5',n:LL('卡车司机的信','The Trucker’s Letter'),a:LL('老马','Old Ma'),lo:43,hi:58,m:'nost',len:3.9,talk:1,grp:0},
 {id:'s6',n:LL('午夜霓虹','Midnight Neon'),a:LL('星河','Galaxy Line'),lo:55,hi:72,m:'ballad',len:4.2,talk:0,grp:0},
 {id:'s7',n:LL('拍手歌','Clap-Along'),a:LL('课间操','Recess Crew'),lo:53,hi:62,m:'sing',len:2.8,talk:0,grp:1},
 {id:'s8',n:LL('慢慢说给你听','Telling You Slowly'),a:LL('阿哲','Zhe'),lo:47,hi:60,m:'ballad',len:4.0,talk:1,grp:0}]}; }
var st=PX.store('keyfit',seed,1),S=st.s; function save(){ st.save(); }
var ERR={n:LL('歌名 1–24 个字。','Song name 1–24 characters.'),rng:LL('最低音要低于最高音，且在 C2–C6 之间（例如 C3、G4）。','Lowest must be below highest, within C2–C6 (e.g. C3, G4).'),me:LL('你的最低音要低于最高音。','Your lowest note must be below your highest.'),full:LL('歌单最多 3 首，先移掉一首。','The setlist holds three; remove one first.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="kf-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function parse(s){ var m=/^([A-Ga-g])(#?)(\d)$/.exec(s.trim()); if(!m) return null; var i=NN.indexOf(m[1].toUpperCase()+m[2]); if(i<0) return null; return (+m[3]+1)*12+i; }
function fit(s){ var lo=S.lo,hi=S.hi; if(s.lo>=lo&&s.hi<=hi) return {k:'ok',sh:0}; for(var d=1;d<=3;d++){ for(var g of [-d,d]){ if(s.lo+g>=lo&&s.hi+g<=hi) return {k:'shift',sh:g}; } } return {k:'no',sh:0}; }
function score(s){ var f=fit(s),v=f.k==='ok'?3:f.k==='shift'?2:0; if(S.nerves>=4){ v+=(s.len<3.3?1:0)+(s.talk?1:0)+(s.grp?1:0); } return v; }
function Sg(id){ return S.songs.filter(function(s){ return s.id===id; })[0]; }
var ac=null; function tone(m){ try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); var o=ac.createOscillator(),g=ac.createGain(); o.frequency.value=440*Math.pow(2,(m-69)/12); o.type='triangle'; g.gain.setValueAtTime(.18,ac.currentTime); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.5); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+.5); }catch(e){} }
function keys(){ var w=[],b=[],wi=0; for(var m=LO;m<=HI;m++){ var black=[1,3,6,8,10].indexOf(m%12)>=0,inr=m>=S.lo&&m<=S.hi,cls=(inr?' in':'')+(m===S.lo||m===S.hi?' end':''); if(black) b.push('<button class="kf-bk'+cls+'" data-key="'+m+'" style="left:calc('+wi+' * var(--kw) - var(--kw) * .3)" aria-label="'+nm(m)+'"></button>'); else { w.push('<button class="kf-wk'+cls+'" data-key="'+m+'" aria-label="'+nm(m)+'">'+(m%12===0?'<span>'+nm(m)+'</span>':'')+'</button>'); wi++; } }
 return '<div class="kf-kbw"><div class="kf-kb" style="--n:'+wi+'">'+w.join('')+b.join('')+'</div></div>'; }
function card(s){ var f=fit(s),inSet=S.set.indexOf(s.id)>=0; return '<div class="kf-card '+f.k+'"><div class="kf-lbl"><b>'+esc(T(s.n))+'</b><span>'+esc(T(s.a))+'</span></div><p>'+nm(s.lo)+'–'+nm(s.hi)+' · '+T(MOOD[s.m])+' · '+s.len.toFixed(1)+L(' 分钟',' min')+(s.talk?' · '+L('半说半唱','talk-sing'):'')+(s.grp?' · '+L('适合合唱','group'):'')+'</p><p class="kf-fit">'+(f.k==='ok'?L('在你的音域内','Inside your range'):f.k==='shift'?L('请升降调 '+(f.sh>0?'+':'')+f.sh+' 个半音','Ask for key '+(f.sh>0?'+':'')+f.sh+' semitones'):L('超出音域','Out of range'))+'</p><div class="kf-acts">'+(inSet?'<button class="kf-b sm o" data-unset="'+s.id+'">'+L('移出歌单','Remove')+'</button>':'<button class="kf-b sm" data-set="'+s.id+'"'+(f.k==='no'?' disabled':'')+'>'+L('加入歌单','Add to setlist')+'</button>')+(S.done[s.id]?'<span class="kf-ok">'+L('已练习 ✓','Rehearsed ✓')+'</span>':'<button class="kf-lk" data-done="'+s.id+'">'+L('标记已练','Mark rehearsed')+'</button>')+'</div></div>'; }
function box(){ var list=S.songs.filter(function(s){ return !S.mood||s.m===S.mood; }).sort(function(a,b){ return score(b)-score(a); });
 return '<div class="kf-box"><div class="kf-arch"><span>KEY·FIT</span></div><div class="kf-range"><div><small>'+L('你的音域','Your range')+'</small><b>'+nm(S.lo)+' – '+nm(S.hi)+'</b></div><div class="kf-seg">'+[['lo',L('点最低音','Set lowest')],['hi',L('点最高音','Set highest')]].map(function(x){ return '<button data-pick="'+x[0]+'" aria-pressed="'+(S.pick===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div></div>'+keys()+errP(['me'])+'<div class="kf-flt"><div class="kf-chips"><button class="kf-chip'+(!S.mood?' on':'')+'" data-mood="">'+L('全部','All')+'</button>'+Object.keys(MOOD).map(function(k){ return '<button class="kf-chip'+(S.mood===k?' on':'')+'" data-mood="'+k+'">'+T(MOOD[k])+'</button>'; }).join('')+'</div><label class="kf-sl">'+L('紧张程度','Nerves')+' <b>'+S.nerves+'</b><input type="range" id="kfN" min="1" max="5" value="'+S.nerves+'"></label></div><div class="kf-window">'+(list.length?list.map(card).join(''):'<p class="kf-mut">'+L('这个分类没有歌。','No songs in this mood.')+'</p>')+'</div></div>'; }
function setlist(){ var lab=[L('开场：稳妥','Opener: safe'),L('中段：你的歌','Middle: your song'),L('收尾：全场合唱','Closer: group')];
 return '<section class="kf-cardp"><h3>'+L('今晚歌单','Tonight’s setlist')+'</h3>'+(S.set.length?'<ol class="kf-set">'+S.set.map(function(id,i){ var s=Sg(id); if(!s) return ''; var f=fit(s); return '<li><small>'+lab[i]+'</small><b>'+esc(T(s.n))+'</b><span>'+(f.k==='no'?L('超出音域，不建议','Out of range — not recommended'):f.k==='shift'?L('调 ','key ')+(f.sh>0?'+':'')+f.sh:L('原调','original key'))+(S.done[id]?' · ✓':'')+'</span></li>'; }).join('')+'</ol>':'<p class="kf-mut">'+L('歌单是空的，从点唱机里挑 3 首。','The setlist is empty; pick three from the jukebox.')+'</p>')+errP(['full'])+'<p class="kf-mut">'+(S.nerves>=4?L('紧张时：先唱短的、半说半唱或大家一起唱的歌。','Nervous? Start with short, talk-sing or group songs.'):L('提前在家对着伴奏唱一遍，心里更有底。','Run each song once with the backing track at home.'))+'</p></section>'
 +'<section class="kf-cardp"><h3>'+L('加一首自己的歌','Add your own song')+'</h3><form id="kfA" class="kf-row" novalidate><label>'+L('歌名','Song')+'<input id="aN" maxlength="30"></label><label>'+L('最低音','Lowest')+'<input id="aL" placeholder="C3" maxlength="3"></label><label>'+L('最高音','Highest')+'<input id="aH" placeholder="G4" maxlength="3"></label><label>'+L('类型','Mood')+'<select id="aM">'+Object.keys(MOOD).map(function(k){ return '<option value="'+k+'">'+T(MOOD[k])+'</option>'; }).join('')+'</select></label><button class="kf-b">'+L('放进点唱机','Add')+'</button></form>'+errP(['n','rng'])+'</section>'; }
function paint(){ $('#app').innerHTML=PX.ribbon(L('歌曲与歌手虚构；不播放任何音乐','Fictional songs and artists; no music is streamed'))+'<div class="kf-wrap"><header class="kf-h"><div><h1>KeyFit</h1><p>'+L('KTV 音域点唱机：先量音域，再挑不会破音的歌','A karaoke range jukebox: find your range, then pick songs you can actually sing')+'</p></div></header><div class="kf-main"><div>'+box()+'</div><aside class="kf-side">'+setlist()+'</aside></div><div class="kf-foot"><button class="kf-b o" data-act="csv">'+L('导出歌单 CSV','Export setlist CSV')+'</button><button class="kf-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; var w=$('.kf-kbw'),k=$('.kf-wk.end'); if(w&&k&&w.scrollWidth>w.clientWidth) w.scrollLeft=Math.max(0,k.offsetLeft-60); }
document.addEventListener('input',function(e){ if(e.target.id==='kfN'){ S.nerves=+e.target.value; save(); paint(); var n=$('#kfN'); n&&n.focus(); } });
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id!=='kfA') return; S.err=null; var n=$('#aN').value.trim(),lo=parse($('#aL').value),hi=parse($('#aH').value);
 if(!n||Array.from(n).length>24) S.err='n'; else if(lo==null||hi==null||lo>=hi||lo<LO||hi>HI) S.err='rng'; else { S.songs.push({id:PX.uid('s'),n:n,a:LL('我的歌','My song'),lo:lo,hi:hi,m:$('#aM').value,len:3.5,talk:0,grp:0}); PX.toast(L('放进点唱机了','Added to the jukebox')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-key],[data-pick],[data-mood],[data-set],[data-unset],[data-done],[data-act]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.key){ var m=+d.key; tone(m); if(S.pick==='lo'){ if(m>=S.hi) S.err='me'; else { S.lo=m; S.pick='hi'; } } else { if(m<=S.lo) S.err='me'; else S.hi=m; } }
 else if(d.pick){ S.pick=d.pick; }
 else if(d.mood!=null){ S.mood=d.mood; }
 else if(d.set){ if(S.set.length>=3) S.err='full'; else S.set.push(d.set); }
 else if(d.unset){ S.set=S.set.filter(function(x){ return x!==d.unset; }); }
 else if(d.done){ S.done[d.done]=1; }
 else if(d.act==='csv'){ PX.csv('keyfit-setlist.csv',[[L('顺序','Order'),L('歌名','Song'),L('歌手','Artist'),L('音域','Range'),L('升降调','Key change'),L('已练习','Rehearsed')]].concat(S.set.map(function(id,i){ var s=Sg(id),f=fit(s); return [i+1,T(s.n),T(s.a),nm(s.lo)+'-'+nm(s.hi),f.k==='no'?L('不建议','Not recommended'):f.sh,S.done[id]?L('是','yes'):L('否','no')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('音域、歌曲和歌单回到示例。','Range, songs and setlist return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
