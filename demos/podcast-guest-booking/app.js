/* OnAir — podcast guest booking as a music player: the queue is the guest pipeline, "now playing" is the selected guest, the waveform fills as they move pitched → confirmed → prep sent → recorded → published, transport buttons advance or step back a stage, the scrubber is the week's recording slots (host blocks and guest time zone checked), a prep checklist gates recording, add guests, CSV and an episode run-down. Guests are fictional; emails and calendar invites are simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var STG=[LL('邀约中','Pitched'),LL('已确认','Confirmed'),LL('已发准备','Prep sent'),LL('已录制','Recorded'),LL('已上线','Published')];
var DAYS=['10-26','10-27','10-28','10-29','10-30'], HRS=[10,14,16,20], TZ={sh:['UTC+8',0],ldn:['UTC+0',-8],ny:['UTC-4',-12],syd:['UTC+11',3]};
var CITY={sh:LL('上海','Shanghai'),ldn:LL('伦敦','London'),ny:LL('纽约','New York'),syd:LL('悉尼','Sydney')};
function seed(){ return {g:[
 {id:'g1',n:'Dr. Iris Moreno',e:'🧬',c:'#7C3AED',top:LL('长寿研究的真与假','Longevity science: hype vs data'),tz:'ldn',s:2,slot:'10-28 16',chk:{bio:1,mic:0,q:1}},
 {id:'g2',n:'Kenji Arai',e:'🎮',c:'#0EA5E9',top:LL('独立游戏怎么活下来','How indie studios survive'),tz:'sh',s:1,slot:'',chk:{}},
 {id:'g3',n:'Priya Nair',e:'🌱',c:'#16A34A',top:LL('城市屋顶农场','Rooftop farms in dense cities'),tz:'syd',s:0,slot:'',chk:{}},
 {id:'g4',n:'Tom Becker',e:'🛰️',c:'#F97316',top:LL('小卫星创业','Small-satellite startups'),tz:'ny',s:3,slot:'10-21 20',chk:{bio:1,mic:1,q:1}},
 {id:'g5',n:'Lena Kovac',e:'📚',c:'#E11D48',top:LL('二手书店的生意经','The economics of used bookshops'),tz:'ldn',s:4,slot:'10-14 16',chk:{bio:1,mic:1,q:1}}],cur:'g1',hostOff:['10-27 10','10-29 14','10-30 20']}; }
// Shared legacy slots are read-only. Copy this app's complete shape into its own slot.
function legacyObject(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function legacyText(v){return typeof v==='string'||legacyObject(v)&&typeof v.zh==='string'&&typeof v.en==='string';}
function legacyFlag(v){return v===0||v===1||v===false||v===true;}
function isLegacyState(o){
 function slot(v){return typeof v==='string'&&/^\d{2}-\d{2} (?:[01]?\d|2[0-3])$/.test(v);}
 return legacyObject(o)&&Array.isArray(o.g)&&o.g.length>0&&o.g.every(function(g){return legacyObject(g)&&typeof g.id==='string'&&typeof g.n==='string'&&typeof g.e==='string'&&typeof g.c==='string'&&legacyText(g.top)&&Object.prototype.hasOwnProperty.call(TZ,g.tz)&&Number.isInteger(g.s)&&g.s>=0&&g.s<STG.length&&(g.slot===''||slot(g.slot))&&legacyObject(g.chk)&&Object.keys(g.chk).every(function(k){return ['bio','mic','q'].indexOf(k)>=0&&legacyFlag(g.chk[k]);});})
  &&typeof o.cur==='string'&&o.g.some(function(g){return g.id===o.cur;})&&Array.isArray(o.hostOff)&&o.hostOff.every(slot);
}
try{if(localStorage.getItem('px_podcastonair_v1')===null){
 var legacyKey='px_onair_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyState(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_podcastonair_v1',raw);
}}catch(ignore){}
var st=PX.store('podcastonair',seed,1),S=st.s; function save(){ st.save(); }
var CK={bio:LL('简介和头像','Bio & photo'),mic:LL('麦克风测试','Mic check'),q:LL('提纲已审','Outline approved')};
function cur(){ return S.g.filter(function(x){return x.id===S.cur;})[0]||S.g[0]; }
var ZONES={sh:'Asia/Shanghai',ldn:'Europe/London',ny:'America/New_York',syd:'Australia/Sydney'};
function local(h,tz,day){var date=new Date('2026-'+(day||DAYS[0])+'T'+String(h).padStart(2,'0')+':00:00+08:00');return +new Intl.DateTimeFormat('en-GB',{timeZone:ZONES[tz],hour:'2-digit',hourCycle:'h23'}).format(date);}
function taken(sl,g){ return S.g.some(function(x){return x!==g&&x.slot===sl&&x.s<4;}); }
function okHour(h,tz,day){ var v=local(h,tz,day); return v>=8&&v<=22; }
function paint(){ var g=cur(), n=50, pr=Math.round((g.s+1)/5*n);
 $('#app').innerHTML=PX.ribbon(L('嘉宾与节目虚构；邮件和日历邀请为模拟','Fictional guests and show; emails and calendar invites are simulated'))+'<div class="pg-w"><div class="pg-deck"><div class="pg-np"><div class="pg-cov" style="background:'+g.c+'">'+g.e+'</div><div><div class="pg-k">'+L('正在播放 · 第 ','Now playing · Ep. ')+(S.g.indexOf(g)+41)+L(' 期','')+'</div><h2 data-noi18n>'+esc(g.n)+'</h2><div class="s">'+esc(T(g.top))+'</div><div class="s">'+esc(T(CITY[g.tz]))+' '+TZ[g.tz][0]+(g.slot?' · '+L('录制 ','Recording ')+g.slot+':00 '+L('上海时间','Shanghai time')+' = '+L('嘉宾当地 ','guest local ')+local(+g.slot.split(' ')[1],g.tz,g.slot.split(' ')[0])+':00':'')+'</div></div></div>'+
 '<div class="pg-wave" aria-label="progress">'+Array.from({length:n},function(_,k){ var h=20+Math.abs(Math.sin(k*1.7+g.id.charCodeAt(1)))*70; return '<i class="'+(k<pr?'p':'')+'" style="height:'+h+'%"></i>'; }).join('')+'</div><div class="pg-stg">'+STG.map(function(s,k){return k===g.s?'<b>'+esc(T(s))+'</b>':'<span>'+esc(T(s))+'</span>';}).join('')+'</div>'+
 '<div class="pg-tr"><button class="pg-tb" data-act="prev" aria-label="prev">⏮</button><button class="pg-tb" data-act="back" aria-label="back">⏪</button><button class="pg-tb big" data-act="next" aria-label="advance">'+(g.s<4?'▶':'✓')+'</button><button class="pg-tb" data-act="skip" aria-label="next">⏭</button></div>'+
 '<div class="pg-chk">'+Object.keys(CK).map(function(k){return '<label><input type="checkbox" data-ck="'+k+'"'+(g.chk[k]?' checked':'')+'> '+esc(T(CK[k]))+'</label>';}).join('')+'</div>'+
 '<div class="pg-scr"><h3>'+L('录音档期（上海时间）· 点选为本嘉宾预约','Recording slots (Shanghai time) · tap to book this guest')+'</h3><div class="pg-slots">'+DAYS.map(function(d){return '<div class="pg-day">'+d+'</div>';}).join('')+HRS.map(function(h){ return DAYS.map(function(d){ var sl=d+' '+h, me=g.slot===sl, bk=taken(sl,g), off=S.hostOff.indexOf(sl)>=0||!okHour(h,g.tz,d); return '<button class="pg-sl'+(me?' me':bk?' bk':off?' off':'')+'" data-sl="'+sl+'" title="'+L('嘉宾当地 ','Guest local ')+local(h,g.tz)+':00">'+h+':00</button>'; }).join(''); }).join('')+'</div><small style="color:#A1A1B5;display:block;margin-top:6px">'+L('紫色=已被其他嘉宾占用；变暗=主持人不在或嘉宾当地 22 点后/8 点前。','Purple = another guest; dim = host away or outside 8:00–22:00 guest local time.')+'</small></div></div>'+
 '<div class="pg-q"><h3><span>'+L('嘉宾队列','Guest queue')+' · '+S.g.length+'</span><button class="pg-b l" data-act="add">+ '+L('嘉宾','Guest')+'</button></h3>'+S.g.map(function(x){return '<div class="pg-it'+(x===g?' on':'')+'" role="button" tabindex="0" aria-pressed="'+(x===g)+'" aria-label="'+esc(L('选择嘉宾：','Select guest: ')+x.n)+'" data-g="'+x.id+'"><span class="c" style="background:'+x.c+'">'+x.e+'</span><div style="min-width:0"><b data-noi18n>'+esc(x.n)+'</b><span>'+esc(T(STG[x.s]))+(x.slot?' · '+x.slot+':00':'')+'</span></div></div>';}).join('')+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px"><button class="pg-b" data-act="run">'+L('节目串词','Run-down')+'</button><button class="pg-b" data-act="csv">CSV</button><button class="pg-b" data-act="reset">'+L('恢复','Restore')+'</button></div></div></div>'; }
document.addEventListener('keydown',function(e){ var row=e.target.closest('[data-g]'); if(!row||(e.key!=='Enter'&&e.key!==' '))return; e.preventDefault(); if(!e.repeat)row.click(); });
document.addEventListener('change',function(e){ var k=e.target.dataset.ck; if(!k) return; var g=cur(); g.chk[k]=e.target.checked?1:0; save(); paint(); });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=e.target.closest('[data-act],[data-g],[data-sl]'); if(!t) return; var d=t.dataset,g=cur(),i=S.g.indexOf(g);
 if(d.g){ S.cur=d.g; }
 else if(d.sl){ if(g.s>=3){ PX.toast(L('已录制，档期不能再改','Already recorded — slot is locked')); return; } if(taken(d.sl,g)){ PX.toast(L('这个档期已被占用','That slot is taken')); return; } var h=+d.sl.split(' ')[1]; if(S.hostOff.indexOf(d.sl)>=0){ PX.toast(L('主持人这时不在','Host is away then')); return; } if(!okHour(h,g.tz,d.sl.split(' ')[0])){ PX.toast(L('嘉宾当地是 '+local(h,g.tz)+':00，太早或太晚','That is '+local(h,g.tz)+':00 for the guest — too early or late')); return; } g.slot=d.sl; PX.toast(L('日历邀请已发出（模拟）','Calendar invite sent (simulated)')); }
 else if(d.act==='prev'){ S.cur=S.g[(i-1+S.g.length)%S.g.length].id; }
 else if(d.act==='skip'){ S.cur=S.g[(i+1)%S.g.length].id; }
 else if(d.act==='back'){ if(!g.s){ PX.toast(L('已在第一步','Already at the first stage')); return; } g.s--; }
 else if(d.act==='next'){ if(g.s>=4){ PX.toast(L('这期已上线','This episode is live')); return; }
  if(g.s===1&&!g.slot){ PX.toast(L('先在下方选录音档期','Book a recording slot first')); return; }
  if(g.s===2&&!(g.chk.bio&&g.chk.mic&&g.chk.q)){ PX.toast(L('准备清单三项都完成才能录制','Finish all three prep items before recording')); return; }
  g.s++; PX.toast(T(STG[g.s])+(g.s===2?L(' · 准备邮件已发（模拟）',' · prep email sent (simulated)'):'')); }
 else if(d.act==='add'){ PX.modal(L('新嘉宾','New guest'),'<div class="pg-fm"><label>'+L('姓名','Name')+'<input id="aN" maxlength="30"></label><label>'+L('话题','Topic')+'<input id="aT" maxlength="50"></label><label>'+L('所在城市','City')+'<select id="aZ">'+Object.keys(CITY).map(function(k){return '<option value="'+k+'">'+esc(T(CITY[k]))+' '+TZ[k][0]+'</option>';}).join('')+'</select></label><p id="aE" style="color:#BE123C;font-size:14px"></p></div>','<button class="px-btn primary" id="aOk">'+L('加入队列','Add to queue')+'</button>');
  $('#aOk').onclick=function(){ var n=$('#aN').value.trim(),tp=$('#aT').value.trim(); if(n.length<2){ $('#aE').textContent=L('请填姓名','Enter a name'); return; } if(S.g.some(function(x){return x.n.toLowerCase()===n.toLowerCase();})){ $('#aE').textContent=L('队列里已有此人','Already in the queue'); return; } if(!tp){ $('#aE').textContent=L('请填话题','Enter a topic'); return; } var id=PX.uid(); S.g.push({id:id,n:n,e:'🎙️',c:'#64748B',top:tp,tz:$('#aZ').value,s:0,slot:'',chk:{}}); S.cur=id; PX.close(); save(); paint(); }; return; }
 else if(d.act==='run'){ PX.modal(L('节目串词','Episode run-down')+' · '+esc(g.n),'<ol style="font-size:15px;line-height:1.7"><li>'+L('开场 1 分钟：介绍 ','Cold open, 1 min: introduce ')+esc(g.n)+'</li><li>'+L('话题：','Topic: ')+esc(T(g.top))+'</li><li>'+L('三个问题（嘉宾提纲审核后填入）','Three questions (from the approved outline)')+'</li><li>'+L('赞助口播 60 秒（模拟）','60-second sponsor read (simulated)')+'</li><li>'+L('结尾：嘉宾推荐 + 下期预告','Close: guest pick + next episode teaser')+'</li></ol><small>'+(g.slot?L('录制：','Recording: ')+g.slot+':00 '+L('上海时间','Shanghai time'):L('还没订档期','No slot booked yet'))+'</small>',''); return; }
 else if(d.act==='csv'){ PX.csv('onair-guests.csv',[['episode','guest','topic','city','tz','stage','slot_shanghai','guest_local_hour','prep_done']].concat(S.g.map(function(x,k){ return [k+41,x.n,T(x.top),T(CITY[x.tz]),TZ[x.tz][0],T(STG[x.s]),x.slot?x.slot+':00':'',x.slot?local(+x.slot.split(' ')[1],x.tz,x.slot.split(' ')[0])+':00':'',Object.keys(CK).filter(function(c){return x.chk[c];}).length+'/3']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示数据？','Restore demo data?'),L('新加的嘉宾和档期会清除。','Added guests and slots will be cleared.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); if(d.g){ var selected=$('[data-g="'+S.cur+'"]'); if(selected)selected.focus(); } });
HD.onLang(paint); paint();
})();
