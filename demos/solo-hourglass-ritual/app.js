/* SandHour — a small ritual for time alone: an hourglass and a stick of incense. Choose how long (10–45 minutes), what you'll do (tea, reading, writing, simply sitting) and, if you like, one line of intention. Start and the sand runs down while the incense burns shorter; pause, resume or end early (kept as a shorter session, no judgement). A demo switch runs time 60× faster. When the sand runs out, add a one-line note if you want; sessions are kept in a small log with this week's total, exportable as CSV. Nothing leaves this browser. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function RT(){ return {tea:L('泡一壶茶','Brew tea'),read:L('读几页书','Read a little'),write:L('写点东西','Write something'),sit:L('只是坐着','Simply sit')}; }
function weekDate(offset){var d=new Date(PX.today()+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7)+offset);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function seed(){ return {dur:20,rit:'tea',int:'',run:null,fast:0,pending:null,err:null,log:[
 {id:'l1',d:weekDate(0),rit:'read',plan:30,got:30,note:{zh:'读完了一章，很安静',en:'Finished a chapter, very quiet'}},
 {id:'l2',d:weekDate(2),rit:'sit',plan:20,got:12,note:{zh:'中途有电话，下次关静音',en:'A call came in — silence the phone next time'}},
 {id:'l3',d:weekDate(4),rit:'tea',plan:20,got:20,note:''}]}; }
var st=PX.store('sandhour',seed,1),S=st.s; function save(){ st.save(); }
var tk=null;
function total(){ return S.dur*60; }
function el(){ var r=S.run; if(!r) return 0; return Math.min(r.plan*60,r.acc+(r.paused?0:(Date.now()-r.t0)/1000*(S.fast?60:1))); }
function fmt(s){ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+('0'+s%60).slice(-2); }
function glass(f){ var top=60*(1-f),bot=60*f; return '<svg viewBox="0 0 120 200" class="hg-glass" aria-hidden="true"><path d="M20 10h80M20 190h80" class="hg-cap"/><path d="M28 14 C28 70 56 86 56 100 C56 114 28 130 28 186 H92 C92 130 64 114 64 100 C64 86 92 70 92 14Z" class="hg-shape"/><clipPath id="hgT"><path d="M28 14 C28 70 56 86 56 100 H64 C64 86 92 70 92 14Z"/></clipPath><clipPath id="hgB"><path d="M56 100 C56 114 28 130 28 186 H92 C92 130 64 114 64 100Z"/></clipPath><rect x="20" y="'+(40+(1-top/60)*58).toFixed(1)+'" width="80" height="100" clip-path="url(#hgT)" class="hg-sand"/><rect x="20" y="'+(186-bot*1.4).toFixed(1)+'" width="80" height="100" clip-path="url(#hgB)" class="hg-sand"/>'+(S.run&&!S.run.paused&&f<1?'<line x1="60" y1="100" x2="60" y2="184" class="hg-stream"/>':'')+'</svg>'; }
function incense(f){ return '<div class="hg-inc" aria-hidden="true"><div class="hg-smoke'+(S.run&&!S.run.paused&&f<1?' on':'')+'"><i></i><i></i><i></i></div><div class="hg-stick" style="height:'+(8+140*(1-f)).toFixed(0)+'px"><b></b></div><div class="hg-holder"></div></div>'; }
function errText(){ return {int:L('意图最多 30 个字','Keep the intention to 30 characters')}[S.err]||''; }
function updateLive(){ if(!S.run) return; var e=el(),f=e/(S.run.plan*60); var c=$('.hg-clock'); if(c) c.textContent=fmt(S.run.plan*60-e); var g=$('.hg-vis'); if(g) g.innerHTML=glass(f)+incense(f); if(f>=1) done(true); }
function loop(){ clearInterval(tk); if(S.run&&!S.run.paused) tk=setInterval(updateLive,S.fast?200:1000); }
function done(full){ var r=S.run; clearInterval(tk); var got=Math.round(el()/60); S.pending={rit:r.rit,plan:r.plan,got:full?r.plan:got,int:r.int,date:PX.today()}; S.run=null; save(); paint(); if(full) PX.toast(L('沙漏流完了。','The sand has run out.')); }
function paint(){ var R=RT(),wk=S.log.filter(function(x){return typeof x.d==='string'&&x.d>=weekDate(0)&&x.d<=PX.today();}).reduce(function(t,x){return t+x.got;},0),body;
 if(S.run){ var e=el(),f=e/(S.run.plan*60); body='<section class="hg-stage"><div class="hg-vis">'+glass(f)+incense(f)+'</div><div class="hg-info"><span class="hg-rit">'+R[S.run.rit]+'</span>'+(S.run.int?'<p class="hg-int">“'+PX.esc(S.run.int)+'”</p>':'')+'<div class="hg-clock" aria-live="off">'+fmt(S.run.plan*60-e)+'</div><div class="hg-btns">'+(S.run.paused?'<button class="hg-b" data-act="resume">'+L('继续','Resume')+'</button>':'<button class="hg-b" data-act="pause">'+L('暂停','Pause')+'</button>')+'<button class="hg-b o" data-act="end">'+L('提前结束','End early')+'</button></div><label class="hg-fast"><input type="checkbox" id="hgF"'+(S.fast?' checked':'')+'> '+L('演示：时间加速 60 倍','Demo: run time 60× faster')+'</label></div></section>'; }
 else if(S.pending){ var p=S.pending; body='<section class="hg-stage done"><div class="hg-vis">'+glass(1)+incense(1)+'</div><div class="hg-info"><h2>'+(p.got>=p.plan?L('这段时间是你的。','That time was yours.'):L('也很好，留下了 '+p.got+' 分钟。','That’s fine — you kept '+p.got+' minutes.'))+'</h2><label>'+L('想留一句话吗？（可不填）','A line to keep? (optional)')+'<input id="hgN" maxlength="40"></label><div class="hg-btns"><button class="hg-b" data-act="keep">'+L('收进记录','Keep in the log')+'</button></div></div></section>'; }
 else body='<section class="hg-stage"><div class="hg-vis">'+glass(0)+incense(0)+'</div><div class="hg-info"><h2>'+L('给自己留一段时间','Set aside some time')+'</h2><div class="hg-pick" role="radiogroup" aria-label="'+L('时长','Length')+'">'+[10,20,30,45].map(function(n){ return '<button class="hg-chip'+(S.dur===n?' on':'')+'" data-dur="'+n+'" role="radio" aria-checked="'+(S.dur===n)+'">'+L(n+' 分钟',n+' min')+'</button>'; }).join('')+'</div><div class="hg-pick">'+Object.keys(R).map(function(k){ return '<button class="hg-chip'+(S.rit===k?' on':'')+'" data-rit="'+k+'">'+R[k]+'</button>'; }).join('')+'</div><label>'+L('一句意图（可不填）','One line of intention (optional)')+'<input id="hgI" maxlength="60" value="'+PX.esc(S.int)+'" placeholder="'+L('比如：不看手机','e.g. no phone')+'"></label>'+(S.err?'<p class="hg-err" role="alert">'+errText()+'</p>':'')+'<div class="hg-btns"><button class="hg-b" data-act="start">'+L('翻转沙漏，点香','Turn the glass, light the incense')+'</button></div></div></section>';
 $('#app').innerHTML=PX.ribbon(L('演示：记录虚构，只存本浏览器','Demo: fictional log kept in this browser only'))
 +'<div class="hg-w"><header><h1>SandHour</h1><span>'+L('独处时间的小仪式：一只沙漏，一炷香','A small ritual for time alone: an hourglass and a stick of incense')+'</span></header>'+body
 +'<section class="hg-log"><h2>'+L('本周 ','This week ')+'<b>'+wk+'</b>'+L(' 分钟',' min')+'</h2>'+(S.log.length?'<ul>'+S.log.slice().reverse().map(function(x){ return '<li><span class="hg-d">'+tx(x.d)+'</span><span>'+R[x.rit]+' · '+x.got+'/'+x.plan+L(' 分钟',' min')+'</span>'+(tx(x.note)?'<em>'+PX.esc(tx(x.note))+'</em>':'')+'</li>'; }).join('')+'</ul>':'<p class="hg-empty">'+L('还没有记录。','No sessions yet.')+'</p>')+'<div class="hg-btns"><button class="hg-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="hg-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div>';
 loop(); }
document.addEventListener('change',function(e){ if(e.target.id==='hgF'&&S.run){ var r=S.run; if(!r.paused){ r.acc=el(); r.t0=Date.now(); } S.fast=e.target.checked?1:0; save(); loop(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-dur],[data-rit],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,R=RT();
 if(d.dur){ S.dur=+d.dur; S.int=($('#hgI')||{value:S.int}).value; }
 else if(d.rit){ S.rit=d.rit; S.int=($('#hgI')||{value:S.int}).value; }
 else if(d.act==='start'){ var it=$('#hgI').value.trim(); if(it.length>30){ S.err='int'; } else { S.int=it; S.err=null; S.run={rit:S.rit,plan:S.dur,int:it,t0:Date.now(),acc:0,paused:0}; } }
 else if(d.act==='pause'){ S.run.acc=el(); S.run.paused=1; }
 else if(d.act==='resume'){ S.run.t0=Date.now(); S.run.paused=0; }
 else if(d.act==='end'){ done(false); return; }
 else if(d.act==='keep'){ var n=$('#hgN').value.trim(),p=S.pending; S.log.push({id:PX.uid('l'),d:p.date||PX.today(),rit:p.rit,plan:p.plan,got:p.got,int:p.int,note:n}); S.pending=null; }
 else if(d.act==='csv'){ PX.csv('sandhour-log.csv',[[L('日期','Day'),L('仪式','Ritual'),L('计划分钟','Planned min'),L('实际分钟','Actual min'),L('一句话','Note'),L('意图','Intention')]].concat(S.log.map(function(x){ return [tx(x.d),R[x.rit],x.plan,x.got,tx(x.note),x.int||'']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('计时和记录回到示例。','Timer and log return to the sample.'),L('恢复','Restore'),function(){ clearInterval(tk); S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
