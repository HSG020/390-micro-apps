/* StitchYear — a mood journal as a year of cross-stitch. Each day is one stitch on a linen cloth stretched in a wooden embroidery frame
   (12 rows = months, 31 columns = days); the thread colour is the mood. Write and "stitch it in" (kept), or "unpick" (the words are
   discarded, only the stitch colour stays, drawn as a dashed stitch). A rule-based gentle reply (simulated, not counselling) answers,
   risk words show a help card. Journal search/filter/delete, insights (average, streak, late-night share, topic bars), 4-7-8 breathing
   and 5-4-3-2-1 grounding, 4-digit local lock, JSON/CSV export, clear all. Everything stays on this device. Fictional data. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var TODAY=PX.today(),YEAR=+TODAY.slice(0,4);
var MOOD=[null,{c:'#5B3A5E',zh:'很糟',en:'Awful'},{c:'#4F6D8F',zh:'低落',en:'Low'},{c:'#B9A57E',zh:'一般',en:'Okay'},{c:'#6F9470',zh:'不错',en:'Good'},{c:'#C9853A',zh:'很好',en:'Great'}];
var TOP={work:{zh:'工作',en:'Work'},sleep:{zh:'睡眠',en:'Sleep'},family:{zh:'家人',en:'Family'},friends:{zh:'朋友',en:'Friends'},body:{zh:'身体',en:'Body'},money:{zh:'钱',en:'Money'},alone:{zh:'独处',en:'Alone time'}};
var RISK=/(不想活|想死|自杀|结束生命|伤害自己|kill myself|suicide|end my life|hurt myself)/i;
var SAMPLE=[[{zh:'方案又被打回，开会时一句话都没说上。',en:'The proposal got sent back again; I didn’t get a word in at the meeting.'},2,['work'],23],[{zh:'下班去江边走了一圈，风很舒服。',en:'Walked along the river after work; the breeze was lovely.'},4,['alone'],20],[{zh:'和妈妈视频，她说腰好多了。',en:'Video call with Mum; she says her back is much better.'},4,['family'],21],[{zh:'凌晨一点还在刷手机，明天又要困了。',en:'Still scrolling at 1 a.m.; tomorrow will be rough again.'},2,['sleep'],1],[{zh:'房租涨了三百，算了一晚上账。',en:'Rent went up by 300; spent the evening doing sums.'},2,['money'],22],[{zh:'和老同学吃了顿火锅，笑到肚子疼。',en:'Hotpot with old classmates; laughed until it hurt.'},5,['friends'],21],[{zh:'头有点疼，早点睡。',en:'A bit of a headache; early night.'},3,['body','sleep'],22],[{zh:'项目上线了，终于松口气。',en:'The project went live; finally a breather.'},5,['work'],19]];
function pad(n){ return (n<10?'0':'')+n; }
function ds(dt){ return dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate()); }
function rnd(i){ var x=Math.sin(i*9301+49297)*233280; return x-Math.floor(x); }
function seed(){ var E=[],end=new Date(2026,9,20),k=0;
 for(var i=292;i>=1;i--){ var dt=new Date(end); dt.setDate(end.getDate()-i); if(rnd(i)<.22) continue; var s=SAMPLE[k%SAMPLE.length],shred=rnd(i+7)<.25;
  var m=Math.max(1,Math.min(5,s[1]+(rnd(i+3)<.3?(rnd(i+5)<.5?-1:1):0)));
  E.push({id:'e'+i,d:ds(dt),m:m,t:s[2].slice(),x:shred?null:s[0],h:s[3]}); k++; }
 return {E:E,sel:null,q:'',fm:0,pin:null,locked:false,err:null,draft:{m:0,t:[],x:''},reply:null,tab:'cloth'}; }
var st=PX.store('stitchyear',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return v==null?'':(typeof v==='string'?v:L(v.zh,v.en)); }
function byDay(){ var o={}; S.E.forEach(function(e){ o[e.d]=e; }); return o; }
function streak(){ var o=byDay(),n=0,d=new Date(TODAY+'T00:00:00'); while(o[ds(d)]){ n++; d.setDate(d.getDate()-1); } return n; }
function stats(){ var E=S.E,n=E.length; if(!n) return null; var sum=0,late=0,tp={}; E.forEach(function(e){ sum+=e.m; if(e.h>=23||e.h<5) late++; e.t.forEach(function(t){ (tp[t]=tp[t]||{n:0,s:0}); tp[t].n++; tp[t].s+=e.m; }); });
 var ks=Object.keys(tp).sort(function(a,b){ return tp[b].n-tp[a].n; }),avg=function(k){ return tp[k].s/tp[k].n; },lo=ks.slice().sort(function(a,b){return avg(a)-avg(b);});
 return {n:n,avg:sum/n,late:Math.round(late*100/n),tp:tp,ks:ks,lo:lo[0],hi:lo[lo.length-1]}; }
function reply(m,t,x){ if(RISK.test(x||'')) return {risk:1};
 var a={1:L('今天辛苦了。先不用急着想办法，喝口水，慢慢呼吸几次。','That sounds like a hard day. No need to fix anything yet; have some water and take a few slow breaths.'),2:L('低落的时候，能写下来已经很不容易。今晚对自己好一点。','Writing it down when you feel low is already something. Be gentle with yourself tonight.'),3:L('平平常常的一天也值得记一针。','An ordinary day deserves a stitch too.'),4:L('不错的一天，记住是什么让它变好的。','A good day; notice what made it good.'),5:L('真好！把这份开心留在布上。','Lovely! Keep this one on the cloth.')}[m];
 var tip=t.indexOf('sleep')>=0?L('睡眠相关：睡前一小时把手机放远一点试试。','About sleep: try putting the phone across the room an hour before bed.'):t.indexOf('work')>=0?L('工作相关：明天先挑一件最小的事做完。','About work: tomorrow, finish the smallest task first.'):t.indexOf('money')>=0?L('钱相关：把数字写下来，往往比想象中好处理。','About money: written-down numbers are often easier than they feel.'):'';
 return {a:a,tip:tip}; }
function cloth(){ var o=byDay(),rows='',M=L(['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']);
 for(var mo=0;mo<12;mo++){ var dim=new Date(YEAR,mo+1,0).getDate(),cells='';
  for(var d=1;d<=31;d++){ var key=YEAR+'-'+pad(mo+1)+'-'+pad(d),e=o[key];
   if(d>dim){ cells+='<i class="sy-c no" aria-hidden="true"></i>'; continue; }
   var fut=key>TODAY,lab=(L((mo+1)+'月'+d+'日',M[mo]+' '+d))+(e?' · '+tx(MOOD[e.m])+(e.x==null?L('（已拆线）',' (unpicked)'):''):fut?'':L(' · 空',' · empty'));
   cells+=fut?'<i class="sy-c fut" aria-hidden="true"></i>':'<button class="sy-c'+(e?' on m'+e.m+(e.x==null?' cut':''):'')+(key===TODAY?' td':'')+(S.sel===key?' sel':'')+'" data-day="'+key+'" aria-label="'+lab+'"'+(e?' style="--t:'+MOOD[e.m].c+'"':'')+'></button>'; }
  rows+='<div class="sy-row"><b>'+M[mo]+'</b><div class="sy-cells">'+cells+'</div></div>'; }
 return rows; }
function dayCard(){ if(!S.sel) return ''; var e=byDay()[S.sel];
 return '<div class="sy-day" role="region" aria-label="'+L('这一天','This day')+'"><b>'+S.sel+'</b>'+(e?'<span class="sy-dot" style="background:'+MOOD[e.m].c+'"></span>'+tx(MOOD[e.m])+' · '+e.t.map(function(t){return tx(TOP[t]);}).join(L('、',', '))+'<p>'+(e.x==null?'<em>'+L('这一针拆过线：文字没有保存，只留下颜色。','This stitch was unpicked: the words were not kept, only the colour.')+'</em>':PX.esc(tx(e.x)))+'</p><button class="sy-lk" data-del="'+e.id+'">'+L('删除这一针','Remove this stitch')+'</button>':'<p class="sy-mut">'+L('这天没有记录。','Nothing recorded that day.')+'</p>')+'</div>'; }
function errText(){ return {mood:L('先选一种线的颜色（心情）','Pick a thread colour (mood) first'),dup:L('今天已经绣过一针，可以先删掉再重绣','Today already has a stitch; remove it first to redo'),pin:L('密码是 4 位数字','The PIN is 4 digits'),wrong:L('密码不对','Wrong PIN')}[S.err]||''; }
function paint(){ var A=$('#app');
 if(S.locked){ A.innerHTML=PX.ribbon(L('演示：数据只存本机；密码锁为本地模拟','Demo: data stays on this device; the lock is a local simulation'))+'<div class="sy-lock"><div class="sy-lockc"><h2>StitchYear</h2><p>'+L('这块布已上锁','This cloth is locked')+'</p><input id="pinU" inputmode="numeric" maxlength="4" aria-label="'+L('输入 4 位密码','Enter 4-digit PIN')+'" placeholder="••••">'+(S.err?'<p class="sy-err" role="alert">'+errText()+'</p>':'')+'<button class="sy-b" data-act="unlock">'+L('解锁','Unlock')+'</button><small>'+L('本地演示锁，数据未加密。','Local demo lock; data is not encrypted.')+'</small></div></div>'; return; }
 var s=stats(),D=S.draft,todayE=byDay()[TODAY],list=S.E.filter(function(e){ return (!S.fm||e.m===S.fm)&&(!S.q||(tx(e.x)||'').toLowerCase().indexOf(S.q.toLowerCase())>=0); }).slice().reverse().slice(0,30);
 A.innerHTML=PX.ribbon(L('演示：数据虚构，只存本机；回应为规则模拟，不是心理咨询','Demo: fictional data stored only on this device; replies are rule-based, not counselling'))
 +'<div class="sy-w"><header class="sy-h"><div><h1>StitchYear</h1><p>'+L('一天一针，把一年的心情绣在布上','One stitch a day: a year of moods on linen')+'</p></div><nav class="sy-tabs" role="tablist">'+[['cloth',L('绣布','Cloth')],['notes',L('手账','Journal')],['look',L('看规律','Patterns')]].map(function(t){ return '<button role="tab" aria-selected="'+(S.tab===t[0])+'" data-tab="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +'<div class="sy-g"><section class="sy-frame" aria-label="'+L(YEAR+' 年绣布',YEAR+' cloth')+'">'+(S.tab==='cloth'?'<div class="sy-bar l"></div><div class="sy-linen">'+(S.E.length?'':'<p class="sy-empty">'+L('布还是空的。从今天的第一针开始。','The cloth is empty. Start with today’s first stitch.')+'</p>')+'<div class="sy-grid">'+cloth()+'</div><div class="sy-key">'+MOOD.slice(1).map(function(m){return '<span><i style="background:'+m.c+'"></i>'+tx(m)+'</span>';}).join('')+'<span><i class="cut"></i>'+L('拆过线','Unpicked')+'</span></div>'+dayCard()+'</div><div class="sy-bar r"></div>'
  :S.tab==='notes'?'<div class="sy-notes"><div class="sy-filt"><input id="q" value="'+PX.esc(S.q)+'" placeholder="'+L('搜索手账','Search the journal')+'" aria-label="'+L('搜索手账','Search the journal')+'"><div class="sy-chips">'+[0,1,2,3,4,5].map(function(m){ return '<button class="sy-chip'+(S.fm===m?' on':'')+'" data-fm="'+m+'">'+(m?'<i style="background:'+MOOD[m].c+'"></i>'+tx(MOOD[m]):L('全部','All'))+'</button>'; }).join('')+'</div></div>'+(list.length?'<ul class="sy-list">'+list.map(function(e){ return '<li><span class="sy-st" style="--t:'+MOOD[e.m].c+'"></span><div><b>'+e.d+' · '+pad(e.h)+':00</b><small>'+tx(MOOD[e.m])+' · '+e.t.map(function(t){return tx(TOP[t]);}).join(L('、',', '))+'</small><p>'+(e.x==null?'<em>'+L('（已拆线，只留颜色）','(unpicked; colour only)')+'</em>':PX.esc(tx(e.x)))+'</p></div><button class="sy-x" data-del="'+e.id+'" aria-label="'+L('删除','Delete')+' '+e.d+'">×</button></li>'; }).join('')+'</ul>':'<p class="sy-empty">'+L('没有符合条件的记录。','No entries match.')+'</p>')+'</div>'
  :'<div class="sy-look">'+(s?'<div class="sy-kpi"><div><b>'+s.avg.toFixed(1)+'</b><span>'+L('平均心情（1–5）','Average mood (1–5)')+'</span></div><div><b>'+streak()+'</b><span>'+L('连续记录天数','Day streak')+'</span></div><div><b>'+s.late+'%</b><span>'+L('深夜（23 点后）记录','Written after 11 p.m.')+'</span></div><div><b>'+s.n+'</b><span>'+L('针数','Stitches')+'</span></div></div><h3>'+L('话题与心情','Topics and mood')+'</h3><div class="sy-bars">'+s.ks.map(function(k){ var a=s.tp[k].s/s.tp[k].n; return '<div><span>'+tx(TOP[k])+' · '+s.tp[k].n+'</span><i style="width:'+Math.round(a/5*100)+'%;background:'+MOOD[Math.round(a)].c+'"></i><b>'+a.toFixed(1)+'</b></div>'; }).join('')+'</div><p class="sy-ins">'+L('心情最低的话题是「'+tx(TOP[s.lo])+'」，最高的是「'+tx(TOP[s.hi])+'」。','Lowest-mood topic: “'+tx(TOP[s.lo])+'”; highest: “'+tx(TOP[s.hi])+'”.')+(s.late>=25?L(' 深夜记录偏多，留意一下睡眠。',' Lots of late-night entries; keep an eye on sleep.'):'')+'</p>':'<p class="sy-empty">'+L('还没有可以看的规律。','No patterns yet.')+'</p>')+'</div>')
 +'</section><aside class="sy-box"><h2>'+L('今天这一针','Today’s stitch')+'</h2>'+(todayE?'<p class="sy-done">'+L('今天已经绣好了：','Already stitched today: ')+'<span class="sy-dot" style="background:'+MOOD[todayE.m].c+'"></span>'+tx(MOOD[todayE.m])+'</p>':'')
 +'<div class="sy-spools" role="radiogroup" aria-label="'+L('心情','Mood')+'">'+MOOD.slice(1).map(function(m,i){ return '<button class="sy-sp'+(D.m===i+1?' on':'')+'" role="radio" aria-checked="'+(D.m===i+1)+'" data-m="'+(i+1)+'" style="--t:'+m.c+'"><i></i>'+tx(m)+'</button>'; }).join('')+'</div>'
 +'<div class="sy-tags">'+Object.keys(TOP).map(function(k){ return '<button class="sy-tag'+(D.t.indexOf(k)>=0?' on':'')+'" aria-pressed="'+(D.t.indexOf(k)>=0)+'" data-t="'+k+'">'+tx(TOP[k])+'</button>'; }).join('')+'</div>'
 +'<label class="sy-l">'+L('想说点什么（可以不写）','Anything to say (optional)')+'<textarea id="tx" rows="4" maxlength="400">'+PX.esc(D.x)+'</textarea></label>'+(S.err&&S.err!=='pin'?'<p class="sy-err" role="alert">'+errText()+'</p>':'')
 +'<div class="sy-btns"><button class="sy-b" data-act="keep">'+L('绣进今天','Stitch it in')+'</button><button class="sy-b o" data-act="cut" title="'+L('文字丢弃，只留颜色','Words discarded, colour kept')+'">'+L('拆线（不留文字）','Unpick (keep no words)')+'</button></div>'
 +((S.reply&&(S.reply=Object.assign({q:S.reply.q},(S.reply.risk?{risk:1}:reply.apply(null,S.reply.q)))))?(S.reply.risk?'<div class="sy-help" role="alert"><b>'+L('你现在可能很难受','You may be going through a lot right now')+'</b><p>'+L('请联系身边信任的人，或拨打全国心理援助热线 12356；有危险请立即拨打 120 或 110。','Please reach out to someone you trust, or call a crisis line in your country; if you are in danger, call emergency services now.')+'</p></div>':'<div class="sy-reply" role="status"><small>'+L('温和回应 · 规则模拟','Gentle reply · rule-based')+'</small><p>'+S.reply.a+'</p>'+(S.reply.tip?'<p>'+S.reply.tip+'</p>':'')+'</div>'):'')
 +'<button class="sy-lk" data-act="calm">'+L('先缓一缓：4-7-8 呼吸 / 5-4-3-2-1','Pause first: 4-7-8 breathing / 5-4-3-2-1')+'</button><hr>'
 +'<div class="sy-btns sm"><button class="sy-b o" data-act="csv">CSV</button><button class="sy-b o" data-act="json">JSON</button><button class="sy-b o" data-act="lock">'+(S.pin?L('上锁','Lock'):L('设密码锁','Set a PIN'))+'</button><button class="sy-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button><button class="sy-b o bad" data-act="wipe">'+L('全部清空','Clear all')+'</button></div></aside></div></div>'; }
function calm(){ var b='<div class="sy-calm"><div class="sy-ring" id="ring"><span id="ph">'+L('准备','Ready')+'</span></div><button class="sy-b" id="go">'+L('开始 4-7-8（3 轮）','Start 4-7-8 (3 rounds)')+'</button><h4>5-4-3-2-1</h4><ol class="sy-g5">'+[L('看见的 5 样东西','5 things you can see'),L('能摸到的 4 样','4 you can touch'),L('听到的 3 种声音','3 you can hear'),L('闻到的 2 种气味','2 you can smell'),L('尝到的 1 种味道','1 you can taste')].map(function(x){return '<li><label><input type="checkbox"> '+x+'</label></li>';}).join('')+'</ol></div>';
 var d=PX.modal(L('缓一缓','Pause'),b,'<button class="px-btn" data-close>'+L('好了','Done')+'</button>'),tm=null;
 d.querySelector('#go').onclick=function(){ var seq=[],i=0; for(var r=0;r<3;r++) seq.push([L('吸气','Breathe in'),4,'in'],[L('屏住','Hold'),7,'hold'],[L('呼气','Breathe out'),8,'out']); clearTimeout(tm);
  (function step(){ if(i>=seq.length){ d.querySelector('#ph').textContent=L('完成','Done'); d.querySelector('#ring').className='sy-ring'; return; } var s=seq[i++],ring=d.querySelector('#ring'); if(!ring) return; ring.className='sy-ring '+s[2]; ring.style.setProperty('--dur',s[1]+'s'); d.querySelector('#ph').textContent=s[0]+' '+s[1]; tm=setTimeout(step,s[1]*1000); })(); }; }
function add(cut){ var D=S.draft; if(!D.m){ S.err='mood'; return; } if(byDay()[TODAY]){ S.err='dup'; return; }
 var x=(D.x||'').trim(),now=new Date(),h=now.getHours(); S.reply={q:[D.m,D.t.slice(),cut?'':x],risk:RISK.test(x)?1:0};
 S.E.push({id:PX.uid('e'),d:TODAY,m:D.m,t:D.t.slice(),x:cut?null:(x||''),h:h}); S.sel=TODAY; S.draft={m:0,t:[],x:''}; S.tab='cloth';
 PX.toast(cut?L('拆线完成：文字没有保存','Unpicked: the words were not saved'):L('已绣进今天','Stitched in')); }
document.addEventListener('input',function(ev){ var t=ev.target; if(t.id==='tx'){ S.draft.x=t.value; save(); } else if(t.id==='q'){ S.q=t.value; save(); var p=t.selectionStart; paint(); var n=$('#q'); if(n){ n.focus(); n.setSelectionRange(p,p); } } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-day],[data-m],[data-t],[data-tab],[data-fm],[data-del],[data-act]'); if(!b) return; var d=b.dataset; S.err=null;
 if(d.day){ S.sel=S.sel===d.day?null:d.day; }
 else if(d.m){ S.draft.m=+d.m; }
 else if(d.t){ var i=S.draft.t.indexOf(d.t); if(i>=0) S.draft.t.splice(i,1); else S.draft.t.push(d.t); }
 else if(d.tab){ S.tab=d.tab; }
 else if(d.fm!=null){ S.fm=+d.fm; }
 else if(d.del){ PX.confirm(L('删除这一针？','Remove this stitch?'),L('这一天的颜色和文字都会删掉。','The colour and words for that day will be removed.'),L('删除','Remove'),function(){ if(S.E.some(function(e){return e.id===d.del&&e.d===TODAY;}))S.reply=null;S.E=S.E.filter(function(e){return e.id!==d.del;}); save(); paint(); },true); return; }
 else if(d.act==='keep') add(false);
 else if(d.act==='cut') add(true);
 else if(d.act==='calm'){ calm(); return; }
 else if(d.act==='csv'){ PX.csv('stitchyear.csv',[[L('日期','Date'),L('心情','Mood'),L('分数','Score'),L('话题','Topics'),L('文字','Text'),L('时','Hour')]].concat(S.E.map(function(e){ return [e.d,tx(MOOD[e.m]),e.m,e.t.map(function(t){return tx(TOP[t]);}).join('/'),e.x==null?L('（已拆线）','(unpicked)'):tx(e.x),e.h]; }))); return; }
 else if(d.act==='json'){ HD.download('stitchyear.json',JSON.stringify({app:'StitchYear',demo:true,entries:S.E.map(function(e){ return {date:e.d,mood:e.m,topics:e.t,text:e.x==null?null:tx(e.x),hour:e.h}; })},null,1),'application/json'); return; }
 else if(d.act==='lock'){ if(S.pin){ S.locked=true; } else { var p=PX.modal(L('设一个 4 位密码','Set a 4-digit PIN'),'<input id="pinN" inputmode="numeric" maxlength="4" aria-label="PIN"><p class="sy-err" id="pinE" role="alert"></p><p>'+L('演示：密码只存在本机浏览器里。','Demo: the PIN is stored only in this browser.')+'</p>','<button class="px-btn" id="pinOk">'+L('设好并上锁','Set and lock')+'</button>');
   p.querySelector('#pinOk').onclick=function(){ var v=p.querySelector('#pinN').value; if(!/^\d{4}$/.test(v)){ p.querySelector('#pinE').textContent=L('密码是 4 位数字','The PIN is 4 digits'); return; } S.pin=v; S.locked=true; PX.close(); save(); paint(); }; return; } }
 else if(d.act==='unlock'){ var v=($('#pinU')||{}).value||''; if(!/^\d{4}$/.test(v)) S.err='pin'; else if(v!==S.pin) S.err='wrong'; else { S.locked=false; } }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('绣布回到示例数据，密码锁取消。','The cloth returns to the sample; the PIN is removed.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else if(d.act==='wipe'){ PX.confirm(L('全部清空？','Clear everything?'),L('所有针脚和文字都会从本机删除，不能撤销。','Every stitch and word will be deleted from this device. This can’t be undone.'),L('清空','Clear'),function(){ S.E=[]; S.sel=null; S.reply=null; save(); paint(); },true); return; }
 else return; save(); paint(); });
document.addEventListener('keydown',function(ev){ if(ev.key==='Enter'&&ev.target.id==='pinU'){ var b=document.querySelector('[data-act=unlock]'); b&&b.click(); } });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
