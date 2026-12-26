/* SundayPane — for the Sunday-evening dread. A big window whose sky darkens along a 16:00–23:00 slider. Worries about Monday are
   written onto the fogged glass with a 1–5 weight; sort each into "I can do something" (needs a first step under 15 minutes and a
   Monday time) or "Not mine to control" (let it go: it slides off the glass). One small thing to look forward to lights the lamp on
   the sill. A low-effort evening routine, re-rating after sorting, past Sundays, TXT Monday list and CSV. Not therapy; worrying
   words show a help prompt. Fictional sample data, stored on this device only. */
(function(){
'use strict';
var L=PX.L,$=PX.$,esc=PX.esc;
var CAT=[['work',{zh:'工作',en:'Work'}],['people',{zh:'人际',en:'People'}],['money',{zh:'钱',en:'Money'}],['body',{zh:'身体',en:'Body'}],['other',{zh:'其他',en:'Other'}]];
var RISK=/自杀|不想活|活不下去|伤害自己|结束生命|kill myself|suicid|end my life|hurt myself|self.?harm/i;
function W(id,t,lv,c,side,step,when,after){ return {id:id,t:t,lv:lv,c:c,side:side||'',step:step||'',when:when||'',after:after||null}; }
function seed(){ return {view:'pane',hour:19,sel:'w1',look:L('周一午饭去新开的面馆','Lunch at the new noodle place on Monday'),
 ws:[W('w1',L('周一 10 点的周会要汇报进度','Progress update at Monday’s 10am meeting'),4,'work','can',L('今晚只列 3 条要点，不做 PPT','List 3 bullet points tonight, no slides'),'09:30'),
  W('w2',L('邮箱里还有 37 封没读','37 unread emails waiting'),3,'work'),
  W('w3',L('组长可能会问上周的延期','The lead may ask about last week’s delay'),4,'people'),
  W('w4',L('信用卡周三到期还款','Credit card payment due Wednesday'),2,'money','can',L('设一个周一中午的还款提醒','Set a Monday-noon payment reminder'),'12:00',1),
  W('w5',L('地铁会不会又挤到上不去','Will the train be too packed again'),2,'other','let'),
  W('w6',L('最近总是睡不够','Never seem to get enough sleep lately'),3,'body')],
 rt:[{t:L('16:00 把明天要穿的放好','16:00 Lay out tomorrow’s clothes'),d:true},{t:L('18:00 把担心写到窗上','18:00 Write worries on the window'),d:true},{t:L('19:30 分成能控 / 不能控','19:30 Sort: mine / not mine'),d:false},{t:L('21:00 洗个热水澡，不看工作群','21:00 Hot shower, work chat off'),d:false},{t:L('22:30 关灯前读 10 页书','22:30 Read 10 pages, lights off'),d:false}],
 past:[{d:'2026-09-27',n:7,a:3.6,b:2.4},{d:'2026-10-04',n:5,a:3.2,b:2.2},{d:'2026-10-11',n:8,a:3.9,b:2.9}],draft:{t:'',lv:3,c:'work'}}; }
var closeTimer=null;
function cancelClose(){clearTimeout(closeTimer);closeTimer=null;}
var st=PX.store('sundaypane',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return PX.T(v); }
function cat(c){ return tx((CAT.filter(function(x){ return x[0]===c; })[0]||CAT[4])[1]); }
function sel(){ return S.ws.filter(function(w){ return w.id===S.sel; })[0]; }
function avg(a){ return a.length?a.reduce(function(s,x){ return s+x; },0)/a.length:0; }
function before(){ return avg(S.ws.map(function(w){ return w.lv; })); }
function after(){ return avg(S.ws.map(function(w){ return w.after!=null?w.after:w.lv; })); }
/* sky colour along the evening: 16 warm, 18 gold, 19.5 rose, 21 indigo, 23 night */
var K=[[16,[214,170,120],[240,214,170]],[18,[196,128,92],[236,180,128]],[19.5,[92,74,110],[196,120,110]],[21,[34,40,74],[72,64,104]],[23,[12,16,32],[26,30,52]]];
function sky(h){ for(var i=0;i<K.length-1;i++){ if(h<=K[i+1][0]){ var a=K[i],b=K[i+1],t=(h-a[0])/(b[0]-a[0]); function m(x,y){ return 'rgb('+x.map(function(v,k){ return Math.round(v+(y[k]-v)*t); }).join(',')+')'; } return [m(a[1],b[1]),m(a[2],b[2])]; } } return ['rgb(12,16,32)','rgb(26,30,52)']; }
function hh(h){ var m=Math.round((h%1)*60); return Math.floor(h)+':'+(m<10?'0':'')+m; }
function chip(w){ var on=S.sel===w.id; return '<button class="sp-w lv'+w.lv+(on?' on':'')+'" data-w="'+w.id+'" aria-pressed="'+on+'"><span class="sp-wt">'+esc(w.t)+'</span><span class="sp-wl" aria-label="'+L('担心程度 ','Worry level ')+w.lv+'">'+'•'.repeat(w.lv)+'</span></button>'; }
function pane(side,title,hint){ var g=S.ws.filter(function(w){ return w.side===side; }); return '<div class="sp-pane p-'+(side||'new')+'"><h3>'+title+' <small>'+g.length+'</small></h3>'+(g.length?'<div class="sp-ws">'+g.map(chip).join('')+'</div>':'<p class="sp-empty">'+hint+'</p>')+'</div>'; }
function card(){ var w=sel(); if(!w) return '<div class="sp-card"><p class="sp-mut">'+L('点窗上的一句话，决定它归哪边。','Tap a line on the glass to decide where it goes.')+'</p></div>';
 var risk=RISK.test(w.t);
 return '<div class="sp-card"><small>'+cat(w.c)+' · '+L('担心 ','worry ')+w.lv+'/5</small><h3>'+esc(w.t)+'</h3>'+(risk?'<p class="sp-help" role="alert">'+L('这句话听起来很沉重。这里只是记录工具，不能代替专业帮助：如果你有伤害自己的念头，请现在就联系身边信任的人、当地心理援助热线或急救电话。','This sounds heavy. This is only a note tool and can’t replace real help: if you are thinking of hurting yourself, please contact someone you trust, a local crisis line or emergency services now.')+'</p>':'')
 +'<div class="sp-seg" role="radiogroup" aria-label="'+L('归哪边','Which side')+'"><button role="radio" data-side="can" aria-checked="'+(w.side==='can')+'">'+L('我能做点什么','I can do something')+'</button><button role="radio" data-side="let" aria-checked="'+(w.side==='let')+'">'+L('不归我管，放下','Not mine, let go')+'</button><button role="radio" data-side="" aria-checked="'+(!w.side)+'">'+L('还没想好','Not sure yet')+'</button></div>'
 +(w.side==='can'?'<label class="sp-f">'+L('第一小步（15 分钟内能做完）','First small step (under 15 minutes)')+'<input id="spStep" maxlength="40" value="'+esc(w.step)+'" placeholder="'+L('例如：先回最急的 3 封','e.g. reply to the 3 most urgent')+'"></label><label class="sp-f">'+L('周一几点做','Monday, what time')+'<input id="spWhen" type="time" value="'+esc(w.when)+'"></label><p class="sp-err" id="spStepErr" role="alert">'+((!w.step||!w.when)?L('写下一小步和时间，它才会进周一清单。','Add a step and a time to put it on the Monday list.'):'')+'</p>':'')
 +(w.side==='let'?'<p class="sp-mut">'+L('它会留在右边那格玻璃上，慢慢淡掉。周一真的发生了再处理。','It stays on the right-hand pane and fades. Deal with it if it actually happens.')+'</p>':'')
 +'<label class="sp-f">'+L('分完之后，现在还有多担心','After sorting, how worried now')+'<input type="range" id="spAfter" min="1" max="5" value="'+(w.after!=null?w.after:w.lv)+'"><span class="sp-rv">'+(w.after!=null?w.after:w.lv)+' / 5</span></label>'
 +'<div class="sp-btns"><button class="sp-lk" data-act="del">'+L('擦掉这句','Wipe this line')+'</button></div></div>'; }
function windowV(){ var c=sky(S.hour),night=S.hour>=21,un=S.ws.filter(function(w){ return !w.side; }).length;
 return '<div class="sp-main"><div class="sp-left"><div class="sp-frame'+(night?' night':'')+'" style="--s1:'+c[0]+';--s2:'+c[1]+'"><div class="sp-sky" aria-hidden="true"><span class="sp-sun" style="--y:'+Math.min(100,(S.hour-16)/5*100)+'%"></span><span class="sp-city"></span></div>'
 +'<div class="sp-glass">'+pane('',L('还没分','Not sorted yet'),L('窗上还没有字。把关于周一的担心写上来。','Nothing on the glass yet. Write what’s on your mind about Monday.'))+'<div class="sp-low">'+pane('can',L('我能做点什么','I can do something'),L('还没有能动手的事。','Nothing actionable yet.'))+pane('let',L('不归我管','Not mine to control'),L('还没有放下的事。','Nothing let go yet.'))+'</div></div>'
 +'<div class="sp-sill"><span class="sp-lamp'+(S.look.trim()?' lit':'')+'" aria-hidden="true"></span><label class="sp-look">'+L('周一一件期待的小事','One small thing to look forward to on Monday')+'<input id="spLook" maxlength="30" value="'+esc(S.look)+'" placeholder="'+L('一杯好咖啡也算','A good coffee counts')+'"></label></div></div>'
 +'<div class="sp-time"><label for="spHour">'+L('周日 ','Sunday ')+'<b>'+hh(S.hour)+'</b></label><input type="range" id="spHour" min="16" max="23" step="0.5" value="'+S.hour+'"><span>'+(un?L('还有 '+un+' 句没分','Still '+un+' to sort'):L('都分好了','All sorted'))+'</span></div>'
 +'<form class="sp-add" id="spAdd" novalidate><input id="spT" maxlength="40" value="'+esc(S.draft.t)+'" placeholder="'+L('写一句关于周一的担心…','Write one worry about Monday…')+'" aria-label="'+L('担心','Worry')+'"><select id="spC" aria-label="'+L('类别','Category')+'">'+CAT.map(function(c){ return '<option value="'+c[0]+'"'+(S.draft.c===c[0]?' selected':'')+'>'+tx(c[1])+'</option>'; }).join('')+'</select><label class="sp-lv">'+L('担心','Weight')+' <input type="range" id="spLv" min="1" max="5" value="'+S.draft.lv+'"><b>'+S.draft.lv+'</b></label><button class="sp-b">'+L('写到窗上','Write on the glass')+'</button><p class="sp-err" id="spErr" role="alert"></p></form></div>'
 +'<aside class="sp-side">'+card()+routine()+'</aside></div>'; }
function routine(){ var d=S.rt.filter(function(r){ return r.d; }).length; return '<div class="sp-rt"><h4>'+L('低负担的周日晚','A low-effort Sunday evening')+' <small>'+d+'/'+S.rt.length+'</small></h4><ul>'+S.rt.map(function(r,k){ return '<li><label><input type="checkbox" data-rt="'+k+'"'+(r.d?' checked':'')+'><span>'+esc(r.t)+'</span></label></li>'; }).join('')+'</ul><p class="sp-mut">'+L('做不完也没关系，勾一项算一项。','No need to finish; every tick counts.')+'</p></div>'; }
function mondayList(){ return S.ws.filter(function(w){ return w.side==='can'&&w.step&&w.when; }).sort(function(a,b){ return a.when<b.when?-1:1; }); }
function monday(){ var m=mondayList(),pend=S.ws.filter(function(w){ return w.side==='can'&&(!w.step||!w.when); });
 return '<div class="sp-mon"><div class="sp-paper"><h3>'+L('周一清单','Monday list')+'</h3><p class="sp-mut">'+L('只放“能控”的事，每件只写第一小步。','Only the things you can act on, each with just the first step.')+'</p>'+(m.length?'<ol>'+m.map(function(w){ return '<li><time>'+esc(w.when)+'</time><div><b>'+esc(w.step)+'</b><span>'+esc(w.t)+'</span></div></li>'; }).join('')+'</ol>':'<p class="sp-empty">'+L('清单是空的。回到窗上，把一句话分到“我能做点什么”，写下一小步和时间。','The list is empty. Back on the window, move a line to “I can do something” and add a step and time.')+'</p>')
 +(pend.length?'<p class="sp-warn">'+L(pend.length+' 件能控的事还缺一小步或时间，没进清单。',pend.length+' actionable item(s) still need a step or time.')+'</p>':'')
 +(S.look.trim()?'<div class="sp-lookc"><small>'+L('期待','Looking forward to')+'</small><b>'+esc(S.look)+'</b></div>':'')
 +'<div class="sp-btns"><button class="sp-b" data-act="txt"'+(m.length?'':' disabled')+'>'+L('导出周一清单 TXT','Export Monday list TXT')+'</button><button class="sp-b o" data-act="close"'+(closeTimer!==null?' disabled':'')+'>'+L('合上这个周日','Close this Sunday')+'</button></div><div id="spBusy" class="sp-busy"'+(closeTimer===null?' hidden':'')+'><span class="sp-spin" aria-hidden="true"></span>'+L('正在整理…','Tidying up…')+'</div></div></div>'; }
function pastV(){ var rows=S.past.slice(-8),mx=5;
 return '<div class="sp-past"><h3>'+L('往周的周日','Past Sundays')+'</h3><p class="sp-mut">'+L('每条柱子：左边是写下时的平均担心，右边是分完之后。','Each pair: average worry when written (left) and after sorting (right).')+'</p>'+(rows.length?'<div class="sp-bars">'+rows.map(function(r){ var d=new Date(r.d); return '<div class="sp-bar"><div class="sp-bb"><i style="height:'+(r.a/mx*100)+'%" title="'+r.a.toFixed(1)+'"></i><i class="b" style="height:'+(r.b/mx*100)+'%" title="'+r.b.toFixed(1)+'"></i></div><b>'+r.a.toFixed(1)+' → '+r.b.toFixed(1)+'</b><span>'+L((d.getMonth()+1)+' 月 '+d.getDate()+' 日',d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+' · '+r.n+L(' 句',' lines')+'</span></div>'; }).join('')+'</div>':'<p class="sp-empty">'+L('还没有合上过的周日。','No closed Sundays yet.')+'</p>')
 +'<div class="sp-btns"><button class="sp-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button></div><p class="sp-note">'+L('这是自我整理的小工具，不做诊断。如果周日晚的焦虑持续几周、影响睡眠和工作，可以考虑找专业咨询。','A self-help note tool, not a diagnosis. If Sunday dread lasts for weeks and affects sleep or work, consider talking to a professional.')+'</p></div>'; }
function paint(){ var tabs=[['pane',L('窗','Window')],['mon',L('周一清单','Monday list')],['past',L('往周','Past Sundays')]],b=before(),a=after();
 $('#app').innerHTML=PX.ribbon(L('示例内容虚构，只存本机；不是心理治疗','Sample content is fictional, stored on this device; not therapy'))+'<div class="sp-wrap"><header class="sp-h"><div><h1>SundayPane</h1><p>'+L('把周一的事写在雾窗上，一句一句分开','Write Monday on the fogged window, one line at a time')+'</p></div><nav class="sp-tabs" role="tablist">'+tabs.map(function(t){ return '<button role="tab" aria-selected="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +'<div class="sp-kpi"><div><small>'+L('窗上','On the glass')+'</small><b>'+S.ws.length+'</b></div><div><small>'+L('写下时平均担心','Avg worry when written')+'</small><b>'+b.toFixed(1)+'</b></div><div><small>'+L('分完之后','After sorting')+'</small><b>'+a.toFixed(1)+'</b></div><div><small>'+L('周一清单','Monday list')+'</small><b>'+mondayList().length+'</b></div></div>'
 +(S.view==='pane'?windowV():S.view==='mon'?monday():pastV())+'<div class="sp-foot"><button class="sp-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function err(id,m){ var e=$('#'+id); if(e) e.textContent=m; }
document.addEventListener('submit',function(e){ if(e.target.id!=='spAdd') return; e.preventDefault(); var t=$('#spT').value.trim();
 if(!t){ err('spErr',L('先写一句话。','Write a line first.')); $('#spT').focus(); return; }
 if(S.ws.length>=24){ err('spErr',L('窗上已经写满 24 句了，先分掉或擦掉一些。','The glass holds 24 lines; sort or wipe some first.')); return; }
 var id=PX.uid('w'); S.ws.push(W(id,t,S.draft.lv,S.draft.c)); S.sel=id; S.draft={t:'',lv:3,c:S.draft.c}; save(); paint();
 if(RISK.test(t)) PX.toast(L('看到了一句很沉重的话，右边有求助提示。','That line sounds heavy; see the help note on the right.')); });
document.addEventListener('input',function(e){ var t=e.target,w=sel();
 if(t.id==='spT'){ S.draft.t=t.value; save(); err('spErr',''); }
 else if(t.id==='spLv'){ S.draft.lv=+t.value; t.nextElementSibling.textContent=t.value; save(); }
 else if(t.id==='spLook'){ S.look=t.value; var l=$('.sp-lamp'); if(l) l.classList.toggle('lit',!!t.value.trim()); save(); }
 else if(t.id==='spHour'){ S.hour=+t.value; var c=sky(S.hour),f=$('.sp-frame'); f.style.setProperty('--s1',c[0]); f.style.setProperty('--s2',c[1]); f.classList.toggle('night',S.hour>=21); $('.sp-sun').style.setProperty('--y',Math.min(100,(S.hour-16)/5*100)+'%'); $('.sp-time b').textContent=hh(S.hour); save(); }
 else if(t.id==='spAfter'&&w){ w.after=+t.value; t.nextElementSibling.textContent=t.value+' / 5'; save(); }
 else if((t.id==='spStep'||t.id==='spWhen')&&w){ w[t.id==='spStep'?'step':'when']=t.id==='spStep'?t.value.trim():t.value; save(); err('spStepErr',(!w.step||!w.when)?L('写下一小步和时间，它才会进周一清单。','Add a step and a time to put it on the Monday list.'):''); } });
document.addEventListener('change',function(e){ var t=e.target; if(t.id==='spC'){ S.draft.c=t.value; save(); } else if(t.dataset.rt!=null){ S.rt[+t.dataset.rt].d=t.checked; save(); paint(); } else if(t.id==='spAfter'||t.id==='spStep'||t.id==='spWhen') paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-w],[data-side],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,w=sel();
 if(d.view) S.view=d.view;
 else if(d.w) S.sel=d.w;
 else if(d.side!=null&&w){ w.side=d.side; if(d.side==='let') PX.toast(L('放下了，它会淡掉。','Let go; it will fade.')); }
 else if(d.act==='del'&&w){ PX.confirm(L('擦掉这句？','Wipe this line?'),esc(w.t),L('擦掉','Wipe'),function(){ S.ws=S.ws.filter(function(x){ return x!==w; }); S.sel=(S.ws[0]||{}).id||null; save(); paint(); }); return; }
 else if(d.act==='txt'){ var m=mondayList(); HD.download('sundaypane-monday.txt',[L('周一清单（SundayPane 演示）','Monday list (SundayPane demo)'),''].concat(m.map(function(x){ return x.when+'  '+x.step+'  ('+x.t+')'; })).concat(S.look.trim()?['',L('期待：','Looking forward to: ')+S.look]:[]).join('\n'),'text/plain;charset=utf-8'); return; }
 else if(d.act==='csv'){ PX.csv('sundaypane-sundays.csv',[[L('日期','Date'),L('句数','Lines'),L('写下时平均担心','Avg worry written'),L('分完后','After sorting')]].concat(S.past.map(function(r){ return [r.d,r.n,r.a.toFixed(1),r.b.toFixed(1)]; }))); return; }
 else if(d.act==='close'){ if(closeTimer!==null)return; if(!S.ws.length){ PX.toast(L('窗上没有字，不用合上。','Nothing on the glass to close.')); return; }
  PX.confirm(L('合上这个周日？','Close this Sunday?'),L('平均担心会记进“往周”，窗上的字会擦掉，周一清单请先导出。','Averages go into Past Sundays and the glass is wiped; export the Monday list first.'),L('合上','Close it'),function(){ if(closeTimer!==null)return; var closing=S; closeTimer=setTimeout(function(){ closeTimer=null; if(S!==closing)return; var ds=PX.today(); S.past.push({d:ds,n:S.ws.length,a:+before().toFixed(1),b:+after().toFixed(1)}); S.ws=[]; S.sel=null; S.rt.forEach(function(r){ r.d=false; }); S.view='past'; save(); paint(); PX.toast(L('这个周日合上了。','This Sunday is closed.')); },matchMedia('(prefers-reduced-motion: reduce)').matches?0:700); paint(); }); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('窗上的字、清单和往周回到示例。','Lines, list and past Sundays return to the sample.'),L('恢复','Restore'),function(){ cancelClose(); S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
