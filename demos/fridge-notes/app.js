/* FridgeMemo — "digital parents" daily care for people living far from home, drawn as a fridge door covered in magnets and sticky notes. Each morning a pretend-parent note appears (weather-aware: umbrella on rainy days, a scarf when cold), plus a daily care checklist (ate breakfast, drank water, home before 23:00, called family this week). Tick items to earn a small streak magnet; leave your own note back; pick the voice (gentle mum / brief dad / grandma); simulated day advance. CSV of the log, restore demo. All notes are pre-written templates, not a real person; nothing is sent. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var WX=[[LL('晴 24°','Sunny 24°'),'sun'],[LL('小雨 17°','Light rain 17°'),'rain'],[LL('降温 6°','Cold 6°'),'cold'],[LL('多云 20°','Cloudy 20°'),'cloud']];
var VO={mum:LL('温柔妈妈','Gentle mum'),dad:LL('话少爸爸','Brief dad'),gran:LL('奶奶','Grandma')};
var MSG={mum:{sun:LL('今天天气好，记得晒晒被子，出门涂防晒～','Lovely day — air your duvet and wear sunscreen~'),rain:LL('下雨了，伞放门口了吗？鞋湿了回家马上换。','It’s raining — umbrella by the door? Change wet shoes when home.'),cold:LL('降温了！围巾戴上，晚饭吃点热的。','Cold snap! Scarf on, and eat something hot tonight.'),cloud:LL('今天别太累，按时吃饭。','Don’t overdo it today; eat on time.')},
 dad:{sun:LL('天好。出去走走。','Nice day. Go for a walk.'),rain:LL('带伞。','Take an umbrella.'),cold:LL('穿厚点。','Dress warm.'),cloud:LL('早点睡。','Sleep early.')},
 gran:{sun:LL('乖，太阳好，多喝水，别光顾着看手机。','Sweetie, sunny day — drink water, not just phone time.'),rain:LL('下雨路滑，慢慢走，奶奶给你留了伞。','Slippery in the rain — walk slowly, dear.'),cold:LL('冷了冷了，秋裤穿上没有？','It’s cold — are you wearing long johns?'),cloud:LL('有空给家里打个电话，不打也没事，奶奶就是想你。','Call home when you can — no pressure, Grandma just misses you.')}};
var CARE=[['bf',LL('吃早饭了','Had breakfast')],['wa',LL('喝够 6 杯水','6 glasses of water')],['home',LL('23:00 前到家','Home before 23:00')],['walk',LL('走路 20 分钟','Walked 20 min')],['call',LL('本周给家里打电话','Called family this week')]];
function seed(){ return {day:20,wx:1,vo:'mum',done:{bf:1},streak:3,mine:[{d:19,m:LL('知道啦，周末视频！','Got it, video call on the weekend!')}],log:[{d:19,n:4},{d:18,n:5},{d:17,n:3}]}; }
var st=PX.store('fridgememo',seed,1),S=st.s; function save(){ st.save(); }
function dateLabel(d){var t=new Date(2026,9,d);return (t.getMonth()+1)+'/'+t.getDate();}
function n(){ return Object.keys(S.done).length; }
function paint(){ var w=WX[S.wx],msg=MSG[S.vo][w[1]],k=n();
 $('#app').innerHTML=PX.ribbon(L('留言是预设模板，不是真人；不会发送任何消息','Notes are preset templates, not a real person; nothing is sent'))
 +'<div class="fm-w"><header><h1>FridgeMemo</h1><span>'+L('冰箱门上的电子父母','Digital parents on the fridge door')+'</span></header><div class="fm-g">'
 +'<section class="fm-door"><div class="fm-handle"></div>'
 +'<div class="fm-note big" style="--r:-2deg"><i class="fm-mag" style="--m:#E85D75"></i><small>'+dateLabel(S.day)+' · '+T(w[0])+' · '+T(VO[S.vo])+'</small><p>'+esc(T(msg))+'</p></div>'
 +'<div class="fm-note list" style="--r:1.5deg"><i class="fm-mag" style="--m:#3E8ED0"></i><b>'+L('今日关心清单','Today’s care list')+'</b>'+CARE.map(function(c){ var on=!!S.done[c[0]]; return '<label class="'+(on?'on':'')+'"><input type="checkbox" data-care="'+c[0]+'"'+(on?' checked':'')+'> '+T(c[1])+'</label>'; }).join('')+'</div>'
 +'<div class="fm-mags">'+Array.apply(null,{length:Math.min(S.streak,10)}).map(function(_,i){ return '<span class="fm-star" style="--r:'+(i*17%30-15)+'deg">★</span>'; }).join('')+'<em>'+L('连续 '+S.streak+' 天','Streak: '+S.streak+' days')+'</em></div>'
 +S.mine.slice(0,3).map(function(m,i){ return '<div class="fm-note mine" style="--r:'+(i%2?2:-3)+'deg"><i class="fm-mag" style="--m:#F2B53A"></i><small>'+dateLabel(m.d)+' · '+L('我','Me')+'</small><p>'+esc(T(m.m))+'</p></div>'; }).join('')+'</section>'
 +'<aside class="fm-card"><h2>'+L('今天 '+k+' / '+CARE.length,'Today '+k+' / '+CARE.length)+'</h2><div class="fm-bar"><i style="width:'+Math.round(k/CARE.length*100)+'%"></i></div>'
 +'<label class="fm-lab">'+L('谁在冰箱上留言','Who leaves the notes')+'<select id="vo">'+Object.keys(VO).map(function(v){return '<option value="'+v+'"'+(v===S.vo?' selected':'')+'>'+T(VO[v])+'</option>';}).join('')+'</select></label>'
 +'<label class="fm-lab">'+L('模拟天气','Simulated weather')+'<select id="wx">'+WX.map(function(x,i){return '<option value="'+i+'"'+(i===S.wx?' selected':'')+'>'+T(x[0])+'</option>';}).join('')+'</select></label>'
 +'<form id="rep" class="fm-row"><input name="m" maxlength="30" placeholder="'+L('回一张便签…','Stick a reply…')+'"><button class="fm-b">'+L('贴上','Stick')+'</button></form>'
 +'<button class="fm-b" data-act="next">'+L('过一天（模拟）','Next day (simulated)')+'</button>'
 +'<h3>'+L('最近','Recent')+'</h3><ul class="fm-log">'+S.log.slice(0,6).map(function(l){ return '<li><span>'+dateLabel(l.d)+'</span><i style="width:'+l.n*20+'%"></i><b>'+l.n+'/'+CARE.length+'</b></li>'; }).join('')+'</ul>'
 +'<div class="fm-row"><button class="fm-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="fm-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('change',function(e){ var t=e.target; if(t.dataset.care){ if(t.checked) S.done[t.dataset.care]=1; else delete S.done[t.dataset.care]; if(n()===CARE.length) PX.toast(L('全部完成，家里会很放心','All done — home would be relieved')); } else if(t.id==='vo') S.vo=t.value; else if(t.id==='wx') S.wx=+t.value; else return; save(); paint(); });
document.addEventListener('submit',function(e){ if(e.target.id!=='rep') return; e.preventDefault(); var m=e.target.m.value.trim(); if(!m){ PX.toast(L('写点什么再贴','Write something first')); return; } S.mine.unshift({d:S.day,m:m}); save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var a=b.dataset.act;
 if(a==='next'){ var k=n(); S.log.unshift({d:S.day,n:k}); S.streak=k>=3?S.streak+1:0; S.day++; S.done={}; S.wx=(S.wx+1)%WX.length; PX.toast(k>=3?L('连续 +1','Streak +1'):L('完成不到 3 项，连续天数清零','Fewer than 3 done; streak reset')); }
 else if(a==='csv'){ PX.csv('fridgememo.csv',[[L('日期','Date'),L('完成项','Done')]].concat([{d:S.day,n:n()}].concat(S.log).map(function(l){ return [dateLabel(l.d),l.n+'/'+CARE.length]; })).concat([[],[L('我的便签','My notes'),'']]).concat(S.mine.map(function(m){ return [dateLabel(m.d),T(m.m)]; }))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('冰箱门恢复为示例。','The fridge door returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
