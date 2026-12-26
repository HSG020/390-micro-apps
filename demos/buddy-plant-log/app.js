/* PotPlant — a self-care log drawn as a houseplant. Each day you note your own sleep, water, time outside, a chat with someone and how you feel; the plant on the sill responds (taller with steady days, more leaves with water, drooping when sleep runs short, a flower after a good week). It only reflects your own entries: no scores, no leaderboards, nothing about other people. Days are simulated; nothing is uploaded. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function MOOD(){ return [L('很低落','Very low'),L('有点低','A bit low'),L('还行','Okay'),L('不错','Good'),L('很好','Great')]; }
function seed(){ var e=function(d,sl,w,o,c,m,n){ return {d:d,sl:sl,w:w,o:o,c:c,m:m,n:n}; };
 return {day:6,entries:[e(0,7,6,1,1,2,'w'),e(1,6,5,0,0,1,''),e(2,8,7,1,1,3,'walk'),e(3,7.5,8,1,0,3,''),e(4,5,4,0,1,1,'late'),e(5,7,6,1,1,3,'')],sel:null,err:null}; }
var st=PX.store('potplant',seed,1),S=st.s; function save(){ st.save(); }
function NOTE(){ return {w:L('换了新工作台','New desk setup'),walk:L('晚饭后散步','Walk after dinner'),late:L('熬夜赶稿','Up late on a deadline')}; }
function nt(n){ var N=NOTE(); return N[n]||n; }
function dlabel(d){ var t=new Date(2026,9,14+d); return L((t.getMonth()+1)+'/'+t.getDate(),['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][t.getMonth()]+' '+t.getDate()); }
function last(n){ return S.entries.filter(function(e){return e.d>S.day-n&&e.d<=S.day;}); }
function plant(){ var w=last(7),n=w.length,avg=function(k){ return n?w.reduce(function(a,e){return a+e[k];},0)/n:0; };
 var streak=0; for(var d=S.day;;d--){ if(S.entries.some(function(e){return e.d===d;})) streak++; else if(d===S.day) continue; else break; if(d<0) break; }
 return {h:Math.min(1,.25+Math.min(7,streak)*.1),leaves:Math.min(10,Math.round(avg('w')*1.2)),droop:avg('sl')<6.5&&n?1:0,flower:n>=7&&streak>=7&&avg('m')>=2.5&&avg('sl')>=6.5,sun:avg('o'),n:n,sl:avg('sl'),streak:streak}; }
function svg(p){ var top=210-p.h*150,lv='',i; for(i=0;i<p.leaves;i++){ var y=205-(i+1)*(205-top)/(p.leaves+1),side=i%2?1:-1,rot=side*(p.droop?70:35); lv+='<ellipse cx="'+(150+side*18)+'" cy="'+y+'" rx="20" ry="8" fill="'+(p.droop?'#9DAA5A':'#4E9A55')+'" transform="rotate('+rot+' '+(150)+' '+y+')"/>'; }
 return '<svg viewBox="0 0 300 300" role="img" aria-label="'+L('你的植物','Your plant')+'"><rect x="0" y="0" width="300" height="300" fill="'+(p.sun>.5?'#FFF2C9':'#E6E8EE')+'"/>'+(p.sun>.5?'<circle cx="250" cy="48" r="26" fill="#FFC94A"/>':'<g fill="#C9CFDA"><ellipse cx="236" cy="52" rx="34" ry="14"/><ellipse cx="260" cy="44" rx="20" ry="12"/></g>')
 +'<rect x="0" y="250" width="300" height="50" fill="#C79B6D"/><path d="M150 230 Q'+(p.droop?172:150)+' '+((230+top)/2)+' '+(p.droop?166:150)+' '+top+'" stroke="#3F7B45" stroke-width="5" fill="none"/>'+lv
 +(p.flower?'<g transform="translate('+(p.droop?166:150)+' '+top+')"><circle r="7" fill="#F4C430"/>'+[0,72,144,216,288].map(function(a){return '<ellipse rx="7" ry="13" cy="-13" fill="#F08AA8" transform="rotate('+a+')"/>';}).join('')+'<circle r="6" fill="#F4C430"/></g>':'')
 +'<path d="M105 225 h90 l-10 50 h-70z" fill="#B5583A"/><rect x="100" y="218" width="100" height="12" rx="3" fill="#C9694A"/></svg>'; }
function readout(p){ var o=[]; if(!p.n) return [L('这周还没记录。写下今天，植物就会醒来。','Nothing logged this week. Note today and the plant wakes up.')];
 o.push(p.droop?L('叶子有点垂：这周平均睡了 '+p.sl.toFixed(1)+' 小时。','Leaves are drooping: you slept '+p.sl.toFixed(1)+' h on average this week.'):L('叶子挺立：这周平均睡了 '+p.sl.toFixed(1)+' 小时。','Leaves are perky: '+p.sl.toFixed(1)+' h of sleep on average this week.'));
 o.push(p.sun>.5?L('窗边有阳光：你一半以上的日子出了门。','Sun on the sill: you got outside on more than half the days.'):L('窗外多云：出门的日子不多，有空晒晒太阳吧。','Cloudy outside: not many days out—catch some sun when you can.'));
 if(p.flower) o.push(L('开花了：连着一周照顾好自己。','It flowered: a whole week of looking after yourself.')); o.push(L('连续记录 '+p.streak+' 天。','Logged '+p.streak+' days in a row.')); return o; }
function errText(){ return {sl:L('睡眠要在 0 到 16 小时之间','Sleep must be between 0 and 16 hours'),w:L('喝水杯数要在 0 到 20 之间','Glasses of water must be 0 to 20')}[S.err]||''; }
function paint(){ var M=MOOD(),p=plant(),today=S.entries.filter(function(e){return e.d===S.day;})[0],f=today||{sl:7,w:6,o:0,c:0,m:2,n:''};
 $('#app').innerHTML=PX.ribbon(L('演示：数据只存在本机浏览器，日期为模拟','Demo: data stays in this browser; dates are simulated'))
 +'<div class="pp-w"><header><h1>PotPlant</h1><span>'+L('照顾自己，窗台上的植物看得见','Look after yourself, and the plant on the sill shows it')+'</span></header><div class="pp-g">'
 +'<section class="pp-sill"><div class="pp-pic">'+svg(p)+'</div><ul class="pp-read">'+readout(p).map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul><p class="pp-promise">'+L('只看你自己的记录：没有分数，没有排行，也不和任何人比较。','Only your own entries: no scores, no rankings, no comparing with anyone.')+'</p></section>'
 +'<section class="pp-log"><h2>'+L('今天','Today')+' · '+dlabel(S.day)+(today?' <small>'+L('已记录，可修改','logged; you can edit')+'</small>':'')+'</h2>'
 +'<div class="pp-form"><label>'+L('睡了几小时','Hours slept')+'<input id="pS" type="number" step="0.5" value="'+f.sl+'"></label><label>'+L('喝了几杯水','Glasses of water')+'<input id="pW" type="number" value="'+f.w+'"></label>'
 +'<label class="pp-chk"><input id="pO" type="checkbox"'+(f.o?' checked':'')+'> '+L('出门晒太阳了','Got outside')+'</label><label class="pp-chk"><input id="pC" type="checkbox"'+(f.c?' checked':'')+'> '+L('和人好好聊了聊','Had a real chat')+'</label>'
 +'<fieldset><legend>'+L('心情','Mood')+'</legend><div class="pp-mood">'+M.map(function(m,i){return '<label><input type="radio" name="pM" value="'+i+'"'+(f.m===i?' checked':'')+'><span>'+m+'</span></label>';}).join('')+'</div></fieldset>'
 +'<label class="pp-wide">'+L('一句话（可选）','One line (optional)')+'<input id="pN" maxlength="60" value="'+PX.esc(nt(f.n))+'"></label>'+(S.err?'<p class="pp-err" role="alert">'+errText()+'</p>':'')
 +'<div class="pp-btns"><button class="pp-b" data-act="save">'+(today?L('更新今天','Update today'):L('记下今天','Log today'))+'</button><button class="pp-b o" data-act="next">'+L('过一天','Next day')+'</button></div></div>'
 +'<h2>'+L('最近 14 天','Last 14 days')+'</h2><div class="pp-strip">'+Array.from({length:14},function(_,i){ var d=S.day-13+i,e=S.entries.filter(function(x){return x.d===d;})[0]; return '<div class="pp-day'+(e?'':' none')+'" title="'+dlabel(d)+'"><span>'+dlabel(d)+'</span>'+(e?'<b class="m'+e.m+'"></b><small>'+e.sl+'h</small>':'<small>—</small>')+'</div>'; }).join('')+'</div>'
 +'<div class="pp-btns"><button class="pp-b o" data-act="csv"'+(S.entries.length?'':' disabled')+'>'+L('导出我的记录 CSV','Export my log CSV')+'</button><button class="pp-b o" data-act="clear"'+(S.entries.length?'':' disabled')+'>'+L('清空记录','Clear log')+'</button><button class="pp-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b||b.disabled) return; var a=b.dataset.act;
 if(a==='save'){ var sl=parseFloat($('#pS').value),w=Number($('#pW').value); if(isNaN(sl)||sl<0||sl>16){ S.err='sl'; save(); paint(); return; } if($('#pW').value.trim()===''||!Number.isInteger(w)||w<0||w>20){ S.err='w'; save(); paint(); return; }
  var m=document.querySelector('[name=pM]:checked'),old=S.entries.filter(function(e){return e.d===S.day;})[0],nv=$('#pN').value.trim(); if(old&&nv===nt(old.n)) nv=old.n;
  S.entries=S.entries.filter(function(e){return e.d!==S.day;}); S.entries.push({d:S.day,sl:sl,w:w,o:$('#pO').checked?1:0,c:$('#pC').checked?1:0,m:m?+m.value:2,n:nv}); S.err=null; PX.toast(L('记下了','Logged')); if(plant().flower) PX.confetti(); }
 else if(a==='next'){ S.day++; S.err=null; }
 else if(a==='csv'){ var M=MOOD(); PX.csv('potplant-my-log.csv',[[L('日期','Date'),L('睡眠（小时）','Sleep (h)'),L('喝水（杯）','Water (glasses)'),L('出门','Outside'),L('聊天','Chat'),L('心情','Mood'),L('备注','Note')]].concat(S.entries.slice().sort(function(x,y){return x.d-y.d;}).map(function(e){return [dlabel(e.d),e.sl,e.w,e.o?L('是','yes'):'',e.c?L('是','yes'):'',M[e.m],nt(e.n)];}))); return; }
 else if(a==='clear'){ PX.confirm(L('清空记录？','Clear your log?'),L('所有天的记录都会删除，植物回到种子。','Every day is removed and the plant goes back to a seed.'),L('清空','Clear'),function(){ S.entries=[]; save(); paint(); },true); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录回到示例。','The log returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
