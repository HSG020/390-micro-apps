/* MoonDial — a period and body-signal log drawn as a moon-phase dial. The current cycle runs round the dial, one segment per day; tap a day to log flow, cramps, energy and mood, or mark a period start. Average cycle length comes from your own past starts, and the next start is shown as an estimated window — a pattern from your log, not a diagnosis. Starts in the future or too close together are caught. Simulated dates; data stays in this browser; CSV export. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var D0=new Date(2026,6,1);
function dd(n){ var t=new Date(D0); t.setDate(t.getDate()+n); return t; }
function dl(n){ var t=dd(n); return L((t.getMonth()+1)+'月'+t.getDate()+'日',['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][t.getMonth()]+' '+t.getDate()); }
function FL(){ return [L('无','None'),L('少','Light'),L('中','Medium'),L('多','Heavy')]; }
function MO(){ return [L('低落','Low'),L('平稳','Steady'),L('不错','Good')]; }
function seed(){ var lg={}; [[29,3,2,0,0],[30,2,1,1,1],[31,1,0,1,1],[57,2,2,0,0],[58,2,1,1,1],[59,1,0,2,2],[86,3,2,0,0],[87,2,1,1,1],[96,0,0,2,2],[100,0,1,1,1]].forEach(function(a){ lg[a[0]]={f:a[1],c:a[2],e:a[3],m:a[4]}; });
 return {today:104,starts:[1,29,57,86],log:lg,sel:104,err:null}; }
var st=PX.store('moondial',seed,1),S=st.s; function save(){ st.save(); }
function stats(){ var s=S.starts.slice().sort(function(a,b){return a-b;}),gaps=[]; for(var i=1;i<s.length;i++) gaps.push(s[i]-s[i-1]); var avg=gaps.length?gaps.reduce(function(a,b){return a+b;},0)/gaps.length:null,last=s.length?s[s.length-1]:null,spread=gaps.length?Math.max.apply(null,gaps)-Math.min.apply(null,gaps):0; return {s:s,gaps:gaps,avg:avg,last:last,next:avg&&last!=null?Math.round(last+avg):null,win:Math.max(2,Math.ceil(spread/2))}; }
function errText(){ return {future:L('还没到的日子不能标记开始','You can’t mark a start on a future day'),close:L('与已有开始日期相隔不足 10 天，未保存，请检查日期。','Less than 10 days from another start — not saved; check the date.')}[S.err]||''; }
function paint(){ var F=FL(),M=MO(),T=stats(),cyc=T.last!=null?S.today-T.last+1:null,len=Math.max(28,Math.round(T.avg||28),cyc||0),start=T.last!=null?T.last:S.today-13,seg='',cx=170,cy=170,R=140,r=96;
 for(var i=0;i<len;i++){ var day=start+i,a0=(i/len)*Math.PI*2-Math.PI/2,a1=((i+1)/len)*Math.PI*2-Math.PI/2-.012,p=function(a,rr){return (cx+Math.cos(a)*rr).toFixed(1)+' '+(cy+Math.sin(a)*rr).toFixed(1);},g=S.log[day],fut=day>S.today,est=T.next!=null&&Math.abs(day-T.next)<=T.win;
  var cls='md-seg'+(g&&g.f?' f'+g.f:'')+(fut?' fut':'')+(day===S.sel?' sel':'')+(day===S.today?' today':'')+(est?' est':'');
  seg+='<path class="'+cls+'" data-day="'+day+'" tabindex="0" role="button" aria-label="'+dl(day)+'" d="M'+p(a0,R)+' A'+R+' '+R+' 0 0 1 '+p(a1,R)+' L'+p(a1,r)+' A'+r+' '+r+' 0 0 0 '+p(a0,r)+'Z"/>'; }
 var g2=S.log[S.sel]||{f:0,c:0,e:1,m:1},isStart=S.starts.indexOf(S.sel)>=0,phase=cyc?Math.min(1,cyc/len):0;
 $('#app').innerHTML=PX.ribbon(L('演示：日期为模拟，数据只存在本机，不做任何医学诊断','Demo: simulated dates; data stays on this device; no medical diagnosis'))
 +'<div class="md-w"><header><h1>MoonDial</h1><span>'+L('月相盘：记录周期和身体信号','A moon-phase dial for your cycle and body signals')+'</span><div class="md-today">'+L('今天 ','Today ')+'<b>'+dl(S.today)+'</b><button class="md-b o" data-act="next">'+L('过一天','Next day')+'</button></div></header><div class="md-g">'
 +'<section class="md-dialbox"><svg viewBox="0 0 340 340" class="md-dial">'+seg+'<circle cx="170" cy="170" r="84" class="md-moonbg"/><circle cx="'+(170-84+168*phase)+'" cy="170" r="84" class="md-shadow" clip-path="circle(84px at 170px 170px)"/><text x="170" y="160" class="md-big">'+(cyc?L('第 '+cyc+' 天','Day '+cyc):'—')+'</text><text x="170" y="190" class="md-small">'+(T.avg?L('平均 '+T.avg.toFixed(1)+' 天','avg '+T.avg.toFixed(1)+' days'):L('再记一次开始就能算平均','One more start gives an average'))+'</text></svg>'
 +'<ul class="md-key"><li><i class="k f3"></i>'+L('经量多','Heavy')+'</li><li><i class="k f1"></i>'+L('经量少','Light')+'</li><li><i class="k est"></i>'+L('估计的下次窗口','Estimated next window')+'</li><li><i class="k today"></i>'+L('今天','Today')+'</li></ul></section>'
 +'<section class="md-side"><div class="md-card"><h2>'+dl(S.sel)+(S.sel===S.today?L('（今天）',' (today)'):'')+'</h2>'
 +'<div class="md-q"><span>'+L('经量','Flow')+'</span>'+F.map(function(x,i){return '<button data-k="f" data-v="'+i+'" aria-pressed="'+(g2.f===i)+'">'+x+'</button>';}).join('')+'</div>'
 +'<div class="md-q"><span>'+L('痛感','Cramps')+'</span>'+[L('无','None'),L('轻','Mild'),L('明显','Strong')].map(function(x,i){return '<button data-k="c" data-v="'+i+'" aria-pressed="'+(g2.c===i)+'">'+x+'</button>';}).join('')+'</div>'
 +'<div class="md-q"><span>'+L('精力','Energy')+'</span>'+[L('低','Low'),L('一般','OK'),L('高','High')].map(function(x,i){return '<button data-k="e" data-v="'+i+'" aria-pressed="'+(g2.e===i)+'">'+x+'</button>';}).join('')+'</div>'
 +'<div class="md-q"><span>'+L('心情','Mood')+'</span>'+M.map(function(x,i){return '<button data-k="m" data-v="'+i+'" aria-pressed="'+(g2.m===i)+'">'+x+'</button>';}).join('')+'</div>'
 +'<div class="md-btns"><button class="md-b" data-act="start"'+(S.sel>S.today?' disabled':'')+'>'+(isStart?L('取消「开始」标记','Unmark as start'):L('标记为本次开始','Mark as period start'))+'</button>'+(S.log[S.sel]?'<button class="md-b o" data-act="clearday">'+L('清除这天','Clear this day')+'</button>':'')+'</div>'+(S.err?'<p class="md-err" role="alert">'+errText()+'</p>':'')+'</div>'
 +'<div class="md-card"><h2>'+L('从你的记录里看到','From your log')+'</h2>'+(T.next!=null?'<p class="md-next">'+L('下次大约在 ','Next start around ')+'<b>'+dl(T.next-T.win)+' – '+dl(T.next+T.win)+'</b></p>':'<p>'+L('记下至少两次开始，才能估计下次。','Log at least two starts to estimate the next one.')+'</p>')
 +(T.gaps.length?'<p class="md-gaps">'+L('最近的周期：','Recent cycles: ')+T.gaps.map(function(g){return '<span>'+g+L(' 天',' d')+'</span>';}).join('')+'</p>':'')
 +(T.avg&&(T.avg<21||T.avg>45)?'<p class="md-note">'+L('你的周期比常见范围短或长。如果这对你来说不寻常，可以和医生聊聊。','Your cycles are shorter or longer than the common range. If that’s unusual for you, consider talking to a doctor.')+'</p>':'')
 +'<p class="md-fine">'+L('这里只是把你的记录整理成规律，不是预测保证，也不能用于避孕或诊断。','This only summarises your own log. It isn’t a guarantee and can’t be used for contraception or diagnosis.')+'</p></div>'
 +'<div class="md-btns"><button class="md-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="md-b o" data-act="wipe">'+L('清空全部记录','Clear all data')+'</button><button class="md-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function pick(day){ S.sel=+day; S.err=null; save(); paint(); }
document.addEventListener('keydown',function(e){ var t=e.target; if(t.dataset&&t.dataset.day&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); pick(t.dataset.day); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var sg=ev.target.closest('[data-day]'); if(sg){ pick(sg.getAttribute('data-day')); return; } var b=ev.target.closest('[data-k],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.k){ if(S.sel>S.today){ S.err='future'; } else { var g=S.log[S.sel]||(S.log[S.sel]={f:0,c:0,e:1,m:1}); g[d.k]=+d.v; S.err=null; } }
 else if(d.act==='next'){ S.today++; S.sel=S.today; S.err=null; }
 else if(d.act==='start'){ var i=S.starts.indexOf(S.sel); if(i>=0){ S.starts.splice(i,1); S.err=null; } else if(S.sel>S.today){ S.err='future'; } else { var near=S.starts.some(function(s){return Math.abs(s-S.sel)<10;}); if(!near) S.starts.push(S.sel); if(!near&&!S.log[S.sel]) S.log[S.sel]={f:2,c:0,e:1,m:1}; S.err=near?'close':null; } }
 else if(d.act==='clearday'){ delete S.log[S.sel]; }
 else if(d.act==='csv'){ var F=FL(),M=MO(),days=Object.keys(S.log).map(Number).concat(S.starts).filter(function(v,i,a){return a.indexOf(v)===i;}).sort(function(a,b){return a-b;}); PX.csv('moondial.csv',[[L('日期','Date'),L('开始','Start'),L('经量','Flow'),L('痛感(0-2)','Cramps (0-2)'),L('精力(0-2)','Energy (0-2)'),L('心情','Mood')]].concat(days.map(function(n){ var g=S.log[n]; return [dl(n),S.starts.indexOf(n)>=0?L('是','yes'):'',g?F[g.f]:'',g?g.c:'',g?g.e:'',g?M[g.m]:'']; }))); return; }
 else if(d.act==='wipe'){ PX.confirm(L('清空全部记录？','Clear all data?'),L('所有开始标记和每日记录都会删除。','All starts and daily logs will be deleted.'),L('清空','Clear'),function(){ S.starts=[]; S.log={}; S.err=null; save(); paint(); },true); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录回到示例。','The log returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
