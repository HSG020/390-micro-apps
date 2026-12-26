/* TwinLight — remote-companionship check-in drawn as two apartment windows in two cities. Each side has a local wake time; move the shared clock and switch your lamp on; the other window lights itself at its owner's time (simulated). Lamps within 15 minutes of each other count as “awake together” and extend the streak. Notes on the sill, day history, CSV. The other person is simulated; nothing is sent. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CITIES=[{id:'sh',n:LL('上海','Shanghai'),o:8},{id:'ld',n:LL('伦敦','London'),o:0},{id:'ny',n:LL('纽约','New York'),o:-4},{id:'tk',n:LL('东京','Tokyo'),o:9},{id:'sy',n:LL('悉尼','Sydney'),o:11}];
function seed(){ return {me:{c:'sh',w:390},them:{c:'ld',w:1345,name:LL('小满','Sam')},clock:360,myOn:null,theirOn:null,day:12,note:'',hist:[
 {d:9,ok:1,gap:6},{d:10,ok:0,gap:52},{d:11,ok:1,gap:3}]}; }
var st=PX.store('twinlight',seed,1),S=st.s; function save(){ st.save(); }
function city(id){ return CITIES.filter(function(c){return c.id===id;})[0]; }
function hm(m){ m=((m%1440)+1440)%1440; return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function local(side){ return S.clock+(city(S[side].c).o-city(S.me.c).o)*60; }
function theirWakeInMine(){ return S.them.w-(city(S.them.c).o-city(S.me.c).o)*60; }
function streak(){ var n=0; for(var i=S.hist.length-1;i>=0;i--){ if(S.hist[i].ok) n++; else break; } return n; }
function autoThem(){ var tw=((theirWakeInMine()%1440)+1440)%1440; S.theirOn=S.clock>=tw?tw:null;if(S.myOn!=null&&S.myOn>S.clock)S.myOn=null; }
function gap(){ return S.myOn!=null&&S.theirOn!=null?Math.abs(S.myOn-S.theirOn):null; }
function win(side,on,lab){ var night=((local(side)%1440)+1440)%1440,dark=night<360||night>1110;
 return '<div class="tw-win '+(on?'on':'')+(dark?' night':'')+'"><svg viewBox="0 0 200 220" aria-hidden="true"><rect x="10" y="10" width="180" height="200" rx="6" fill="#5C4A3D"/><rect x="24" y="24" width="152" height="160" fill="'+(on?'#FFD98A':dark?'#1B2340':'#9CC6E8')+'"/>'+(on?'<circle cx="100" cy="80" r="36" fill="#FFF3C4" opacity=".7"/><path d="M84 60 H116 L108 84 H92Z" fill="#E8A33D"/><line x1="100" y1="84" x2="100" y2="150" stroke="#5C4A3D" stroke-width="4"/><rect x="84" y="150" width="32" height="8" rx="3" fill="#5C4A3D"/>':dark?'<circle cx="140" cy="54" r="10" fill="#F4F1DE"/>':'<circle cx="140" cy="54" r="14" fill="#F2C94C"/>')+'<line x1="100" y1="24" x2="100" y2="184" stroke="#5C4A3D" stroke-width="6"/><line x1="24" y1="104" x2="176" y2="104" stroke="#5C4A3D" stroke-width="6"/><rect x="4" y="184" width="192" height="14" rx="3" fill="#8A6F5A"/></svg><b>'+lab+'</b><span>'+esc(T(city(S[side].c).n))+' '+hm(local(side))+'</span></div>'; }
function paint(){ autoThem(); var g=gap(),ok=g!=null&&g<=15,sk=streak();
 $('#app').innerHTML=PX.ribbon(L('演示：另一扇窗是模拟的，不会发送任何消息','Demo: the other window is simulated; nothing is sent'))
 +'<div class="tw-w"><header><h1>TwinLight</h1><span>'+L('两座城市，两扇窗，同时亮灯','Two cities, two windows, lights on together')+'</span></header>'
 +'<div class="tw-street">'+win('me',S.myOn!=null,L('我','Me'))+'<div class="tw-mid"><div class="tw-clock" aria-live="polite">'+hm(S.clock)+'</div><small>'+L('我这边的时间','My local time')+'</small><input type="range" id="clk" min="0" max="1439" step="5" value="'+S.clock+'" aria-label="'+L('时钟','Clock')+'"><div class="tw-btns"><button class="tw-b o" data-act="m10">+10 '+L('分','min')+'</button><button class="tw-b o" data-act="m60">+1 '+L('小时','h')+'</button></div>'
 +'<button class="tw-b big" data-act="lamp">'+(S.myOn!=null?L('关灯','Lamp off'):L('我醒了，开灯','I’m up, lamp on'))+'</button>'
 +'<div class="tw-res '+(ok?'ok':'')+'">'+(g==null?L('等两盏灯都亮…','Waiting for both lamps…'):ok?L('同时亮灯！相差 ','Awake together! ')+g+L(' 分钟',' min apart'):L('差了 ','Missed by ')+g+L(' 分钟（要在 15 分钟内）',' min (needs ≤ 15)'))+'</div></div>'+win('them',S.theirOn!=null,esc(T(S.them.name)))+'</div>'
 +'<div class="tw-g"><div class="tw-card"><h2>'+L('作息','Wake times')+'</h2><div class="tw-row"><label>'+L('我的城市','My city')+'<select id="mc">'+CITIES.map(function(c){return '<option value="'+c.id+'"'+(c.id===S.me.c?' selected':'')+'>'+T(c.n)+'</option>';}).join('')+'</select></label><label>'+L('我起床','I wake')+'<input type="time" id="mw" value="'+hm(S.me.w)+'"></label></div>'
 +'<div class="tw-row"><label>'+L('对方城市','Their city')+'<select id="tc">'+CITIES.map(function(c){return '<option value="'+c.id+'"'+(c.id===S.them.c?' selected':'')+'>'+T(c.n)+'</option>';}).join('')+'</select></label><label>'+L('对方起床（当地）','They wake (local)')+'<input type="time" id="tw" value="'+hm(S.them.w)+'"></label></div>'
 +'<p class="tw-mute">'+L('对方的 ','Their ')+hm(S.them.w)+L(' 是我这边的 ',' is ')+hm(theirWakeInMine())+L('',' my time')+'</p></div>'
 +'<div class="tw-card"><h2>'+L('连续同时亮灯','Streak')+' <b class="tw-sk">'+sk+'</b></h2><div class="tw-days">'+(S.hist.length?S.hist.slice(-14).map(function(h){return '<span class="'+(h.ok?'ok':'')+'" title="'+L('第 ','Day ')+h.d+'">'+h.d+'</span>';}).join(''):'<p class="tw-mute">'+L('还没有记录，今天先试试。','No days yet; try today.')+'</p>')+'</div>'
 +'<label class="tw-note">'+L('窗台便签（只自己看）','Sill note (just for you)')+'<input id="nt" maxlength="60" value="'+esc(S.note)+'" placeholder="'+L('例如：今天下雨，记得带伞','e.g. rain today, take an umbrella')+'"></label>'
 +'<div class="tw-btns"><button class="tw-b" data-act="next">'+L('结束今天','End the day')+'</button><button class="tw-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="tw-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div></div>'; }
function pm(v){ var p=v.split(':'); return +p[0]*60+(+p[1]); }
document.addEventListener('input',function(e){ if(e.target.id==='clk'){ S.clock=+e.target.value; save(); paint(); var c=$('#clk'); c&&c.focus(); } });
document.addEventListener('change',function(e){ var t=e.target;
 if(t.id==='mc'){S.me.c=t.value;S.myOn=null;S.theirOn=null;} else if(t.id==='tc'){S.them.c=t.value;S.myOn=null;S.theirOn=null;} else if(t.id==='mw'&&t.value) S.me.w=pm(t.value); else if(t.id==='tw'&&t.value){ S.them.w=pm(t.value); S.theirOn=null; } else if(t.id==='nt'){ S.note=t.value.trim(); save(); PX.toast(L('便签已贴上','Note stuck on')); return; } else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var a=b.dataset.act;
 if(a==='m10') S.clock=Math.min(1439,S.clock+10); else if(a==='m60') S.clock=Math.min(1439,S.clock+60);
 else if(a==='lamp'){ S.myOn=S.myOn!=null?null:S.clock; }
 else if(a==='next'){ var g=gap(); S.hist.push({d:S.day,ok:g!=null&&g<=15?1:0,gap:g==null?'':g}); S.day++; S.myOn=null; S.theirOn=null; S.clock=Math.max(0,S.me.w-30); PX.toast(g!=null&&g<=15?L('今天同时亮灯了','Awake together today'):L('今天没对上，明天再试','Not today; try tomorrow')); }
 else if(a==='csv'){ PX.csv('twinlight.csv',[[L('天','Day'),L('同时亮灯','Together'),L('相差分钟','Gap (min)')]].concat(S.hist.map(function(h){return [h.d,h.ok?L('是','yes'):L('否','no'),h.gap];}))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('作息、灯和记录恢复为示例。','Times, lamps and history return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
