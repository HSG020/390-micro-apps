/* NoiseLog — upstairs/neighbour noise, as a hand-held sound level meter. Log each noise (type, time, minutes,
   dB — or take a simulated reading), and the needle shows it against the residential limits (day 55 dB / night
   45 dB, night = 22:00–06:00). An evidence sheet sums events by type and night-time breaches, an escalation
   ladder (record → talk → property → hotline → mediation) tracks where you are, and a polite note to the neighbour
   is drafted for you to copy (nothing is sent). Validation, delete, CSV. Fictional data; not legal advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,DAY=864e5;
var TYPES=[{id:'step',n:LL('脚步/跺脚','Footsteps'),r:[40,52]},{id:'chair',n:LL('拖椅子','Dragging chairs'),r:[55,70]},{id:'ball',n:LL('弹珠/掉东西','Dropped objects'),r:[50,65]},{id:'jump',n:LL('小孩跑跳','Kids jumping'),r:[50,62]},{id:'music',n:LL('音乐/电视','Music / TV'),r:[42,58]},{id:'diy',n:LL('装修/电钻','Drilling'),r:[65,85]},{id:'low',n:LL('低频嗡嗡声','Low hum'),r:[35,48]}];
var STEPS=[LL('记录','Record'),LL('当面或留言沟通','Talk or leave a note'),LL('找物业协调','Ask property management'),LL('12345 / 社区调解','Hotline / community mediation'),LL('报警或起诉','Police or court')];
function seed(){ var n=new Date(); n.setMinutes(0,0,0); var b=n.getTime(),E=[[6,23.2,'chair',62,5],[6,23.6,'step',48,20],[5,7.0,'diy',78,40],[4,22.8,'jump',58,15],[3,0.5,'ball',60,2],[3,23.1,'chair',64,6],[2,21.0,'music',50,60],[1,23.4,'step',47,30],[1,1.2,'low',44,120]];
 return {ev:E.map(function(e,i){ var d=new Date(b-e[0]*DAY); d.setHours(0,0,0,0); return {id:'e'+i,t:d.getTime()+e[1]*36e5,k:e[2],db:e[3],min:e[4]}; }),cur:null,step:1,type:'step',flat:LL('501','501'),err:null}; }
var st=PX.store('noiselog',seed,1),S=st.s,spaceButton=null; function save(){ st.save(); }
function TY(id){ return TYPES.filter(function(t){ return t.id===id; })[0]; }
function night(t){ var h=new Date(t).getHours(); return h>=22||h<6; }
function lim(t){ return night(t)?45:55; }
function over(e){ return e.db>lim(e.t); }
function dial(db,limv){ var a=Math.max(-90,Math.min(90,(db-60)*3)),la=(limv-60)*3; return '<svg viewBox="0 0 220 130" class="nq-dial" role="img" aria-label="'+db+' dB"><path d="M20 115 A90 90 0 0 1 200 115" fill="none" stroke="#2A3B33" stroke-width="16"/><path d="M20 115 A90 90 0 0 1 '+(110+90*Math.sin(la*Math.PI/180))+' '+(115-90*Math.cos(la*Math.PI/180))+'" fill="none" stroke="#5FBF6E" stroke-width="16"/>'
 +[30,45,55,70,90].map(function(v){ var aa=(v-60)*3*Math.PI/180; return '<text x="'+(110+66*Math.sin(aa))+'" y="'+(119-66*Math.cos(aa))+'" text-anchor="middle" font-size="14" fill="#C9E4CF">'+v+'</text>'; }).join('')
 +'<line x1="110" y1="115" x2="'+(110+82*Math.sin(a*Math.PI/180))+'" y2="'+(115-82*Math.cos(a*Math.PI/180))+'" stroke="#F2543D" stroke-width="4" stroke-linecap="round" class="nq-needle"/><circle cx="110" cy="115" r="8" fill="#F2543D"/></svg>'; }
function noteText(){ var by={},nb=0; S.ev.forEach(function(e){by[e.k]=(by[e.k]||0)+1;if(night(e.t)&&over(e))nb++;});
 var note=L('您好，我是楼下 ','Hi, I live below you in flat ')+T(S.flat)+L(' 的住户。最近 ',' . Over the past ')+(S.ev.length?Math.max(1,Math.ceil((Date.now()-Math.min.apply(null,S.ev.map(function(e){ return e.t; })))/DAY)):0)+L(' 天里，记录到的噪音包括：',' days, the recorded noises include: ')+Object.keys(by).slice(0,3).map(function(k){ return T(TY(k).n); }).join(L('、',', '))+L('，其中 ','; with ')+nb+L(' 次超过夜间 45 分贝。可能您没注意到，想麻烦晚上尽量轻一点，比如椅子脚加个垫子。有需要也可以随时找我，谢谢！',' readings over the 45 dB night limit. You may not have noticed — could you keep it down a little at night, maybe felt pads on chair legs? Happy to chat any time. Thanks!');
 if(!S.ev.length) note=L('您好，目前还没有噪音记录。请先记录实际发生的情况，再生成沟通便条。','No noise events recorded yet. Log what happened before drafting a note.');
 return note; }
function paint(){ var ev=S.ev.slice().sort(function(a,b){ return b.t-a.t; }),c=S.ev.filter(function(e){ return e.id===S.cur; })[0]||ev[0],by={},nb=0;
 S.ev.forEach(function(e){ by[e.k]=(by[e.k]||0)+1; if(night(e.t)&&over(e)) nb++; });
 var note=esc(noteText());
 $('#app').innerHTML=PX.ribbon(L('数据为虚构示例；读数为模拟，不构成法律意见','Data is fictional; readings are simulated, not legal advice'))+'<div class="nq-wrap"><header class="nq-h"><h1>NoiseLog</h1><p>'+L('把每一次噪音都量下来、记下来，沟通时有理有据','Measure and log every noise so your complaint rests on facts')+'</p></header>'
 +'<div class="nq-main"><section class="nq-dev"><div class="nq-screen">'+(c?dial(c.db,lim(c.t))+'<div class="nq-lcd"><b>'+c.db+'<small>dB</small></b><span>'+T(TY(c.k).n)+' · '+PX.time(c.t)+' · '+(night(c.t)?L('夜间限值 45','Night limit 45'):L('昼间限值 55','Day limit 55'))+'</span><em class="'+(over(c)?'bad':'ok')+'">'+(over(c)?L('超标 +','Over by +')+(c.db-lim(c.t))+' dB':L('未超标','Within limit'))+'</em></div>':'<p class="nq-empty">'+L('还没有读数。','No readings yet.')+'</p>')+'</div>'
 +'<form id="ef" class="nq-ctl"><div class="nq-types">'+TYPES.map(function(t){ return '<button type="button" class="nq-t" aria-pressed="'+(S.type===t.id)+'" data-type="'+t.id+'">'+T(t.n)+'</button>'; }).join('')+'</div><div class="nq-row"><label>'+L('分贝','dB')+'<input id="db" inputmode="numeric" placeholder="30–110"></label><label>'+L('持续分钟','Minutes')+'<input id="mn" inputmode="numeric" value="5"></label><label>'+L('时间','Time')+'<input id="tm" type="datetime-local"></label></div><div class="nq-row"><button type="button" class="nq-b o" data-act="measure">'+L('模拟测一次','Simulated reading')+'</button><button class="nq-b">'+L('记一笔','Log it')+'</button></div>'+(S.err?'<p class="nq-err" role="alert">'+L('分贝 30–110，分钟 1–600，时间不能晚于现在','dB 30–110, minutes 1–600, time not in the future')+'</p>':'')+'</form></section>'
 +'<div class="nq-col"><section class="nq-card"><h2>'+L('证据单','Evidence sheet')+'</h2><div class="nq-kpi"><div><b>'+S.ev.length+'</b><span>'+L('次记录','events')+'</span></div><div><b>'+S.ev.filter(over).length+'</b><span>'+L('次超标','over limit')+'</span></div><div><b>'+nb+'</b><span>'+L('次夜间超标','night breaches')+'</span></div></div>'+(S.ev.length?'<ul class="nq-by">'+Object.keys(by).sort(function(a,b){ return by[b]-by[a]; }).map(function(k){ return '<li><span>'+T(TY(k).n)+'</span><i style="width:'+Math.round(by[k]/S.ev.length*100)+'%"></i><b>'+by[k]+'</b></li>'; }).join('')+'</ul>':'')+'</section>'
 +'<section class="nq-card"><h2>'+L('处理阶梯','Escalation ladder')+'</h2><ol class="nq-steps">'+STEPS.map(function(s,i){ return '<li class="'+(i<S.step?'done':i===S.step?'now':'')+'"><button data-step="'+i+'">'+T(s)+'</button></li>'; }).join('')+'</ol><p class="nq-note">'+L('先礼后兵：记录 → 沟通 → 物业 → 调解，最后才是报警或诉讼。','Polite first: record → talk → property → mediation, police or court last.')+'</p></section>'
 +'<section class="nq-card"><h2>'+L('给楼上的便条','Note for upstairs')+'</h2><label class="nq-lb">'+L('我的门牌','My flat')+'<input id="flat" maxlength="8" value="'+esc(T(S.flat))+'"></label><p class="nq-paper">'+note+'</p><button class="nq-b o" data-act="copy">'+L('复制便条（不会发送）','Copy note (nothing is sent)')+'</button></section></div></div>'
 +'<section class="nq-card"><h2>'+L('全部记录','All events')+'</h2>'+(ev.length?'<div class="nq-tw"><table class="nq-tb"><thead><tr><th>'+L('时间','Time')+'</th><th>'+L('类型','Type')+'</th><th>dB</th><th>'+L('分钟','Min')+'</th><th>'+L('结论','Result')+'</th><th></th></tr></thead><tbody>'+ev.map(function(e){ var tm=new Date(e.t).toLocaleString([], {month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}); return '<tr class="'+(e.id===(c&&c.id)?'sel':'')+'" data-cur="'+e.id+'"><td><button type="button" class="nq-lk nq-view" data-cur="'+e.id+'" aria-pressed="'+(e.id===(c&&c.id))+'" aria-label="'+esc(L('查看读数：','View reading: ')+tm+' · '+T(TY(e.k).n)+' · '+e.db+' dB')+'">'+tm+(night(e.t)?' ☾':'')+L(' · 查看',' · View')+'</button></td><td>'+T(TY(e.k).n)+'</td><td>'+e.db+'</td><td>'+e.min+'</td><td class="'+(over(e)?'bad':'ok')+'">'+(over(e)?'+'+(e.db-lim(e.t)):'OK')+'</td><td><button class="nq-lk" data-del="'+e.id+'">'+L('删除','Delete')+'</button></td></tr>'; }).join('')+'</tbody></table></div>':'<p class="nq-empty">'+L('暂无记录，测一次试试。','No events yet — take a reading.')+'</p>')+'</section>'
 +'<div class="nq-foot"><button class="nq-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="nq-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='ef') return; e.preventDefault(); var db=$('#db').value.trim(),mn=$('#mn').value.trim(),tv=$('#tm').value,t=tv?new Date(tv).getTime():Date.now();
 if(!/^\d+$/.test(db)||+db<30||+db>110||!/^\d+$/.test(mn)||+mn<1||+mn>600||isNaN(t)||t>Date.now()+6e4) S.err=1; else { S.err=null; var id=PX.uid('e'); S.ev.push({id:id,t:t,k:S.type,db:+db,min:+mn}); S.cur=id; PX.toast(L('已记录','Logged')); } save(); paint(); });
document.addEventListener('input',function(e){ if(e.target.id==='flat'){ var v=e.target.value.trim(); S.flat=LL(v,v); save(); var p=$('.nq-paper'); if(p) p.textContent=noteText(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-type],[data-step],[data-del],[data-cur]'); if(!b) return; var d=b.dataset,focusCur=b.matches('button.nq-view')&&document.activeElement===b?d.cur:null;
 if(d.del){ var x=S.ev.filter(function(e){ return e.id===d.del; })[0]; PX.confirm(L('删除这条记录？','Delete this event?'),T(TY(x.k).n)+' · '+x.db+' dB',L('删除','Delete'),function(){ S.ev=S.ev.filter(function(e){ return e.id!==d.del; }); if(S.cur===d.del) S.cur=null; save(); paint(); },true); return; }
 if(d.type){ S.type=d.type; save(); document.querySelectorAll('.nq-t').forEach(function(x){ x.setAttribute('aria-pressed',x.dataset.type===S.type); }); return; }
 else if(d.step) S.step=+d.step; else if(d.cur) S.cur=d.cur;
 else if(d.act==='measure'){ var r=TY(S.type).r,v=r[0]+Math.floor(Math.random()*(r[1]-r[0]+1)); $('#db').value=v; $('#db').focus(); PX.toast(L('模拟读数 ','Simulated reading ')+v+' dB'); return; }
 else if(d.act==='copy'){ var tx=$('.nq-paper').textContent; PX.copy(tx,function(){PX.toast(L('已复制（没有发送）','Copied (not sent)'));}); return; }
 else if(d.act==='csv'){ var rows=[[L('时间','Time'),L('夜间','Night'),L('类型','Type'),'dB',L('限值','Limit'),L('分钟','Minutes'),L('是否超标','Over limit')]]; S.ev.slice().sort(function(a,b){ return a.t-b.t; }).forEach(function(e){ rows.push([new Date(e.t).toLocaleString(),night(e.t)?L('是','yes'):L('否','no'),T(TY(e.k).n),e.db,lim(e.t),e.min,over(e)?L('是','yes'):L('否','no')]); }); PX.csv('noiselog.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('记录回到示例。','Events return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); if(focusCur){ var selected=$('button.nq-view[data-cur="'+focusCur+'"]'); if(selected) selected.focus(); } });
// Limit keyboard activation to the View button itself, never its row or Delete.
// Prevent native defaults so repainting cannot cause duplicate activation.
document.addEventListener('keydown',function(e){
 var b=e.target.closest&&e.target.closest('button.nq-view'); if(!b||e.target!==b||b.disabled||(e.key!=='Enter'&&e.key!==' ')) return;
 e.preventDefault(); if(e.repeat) return; if(e.key==='Enter') b.click(); else spaceButton=b;
});
document.addEventListener('keyup',function(e){
 if(e.key!==' '||e.target!==spaceButton) return; var b=spaceButton; spaceButton=null; e.preventDefault(); if(!b.disabled&&document.activeElement===b) b.click();
});
document.addEventListener('focusout',function(e){ if(e.target===spaceButton) spaceButton=null; });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
