/* SmallSpark — log one small piece of progress and a firework goes up over the night sky; the kind of progress sets the
   colour. Up to 12 sparks a day. "Wrap up the day" keeps the day's sparks as a row in the history. For fun only. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var K={step:{n:LL('往前挪了一步','Moved a step forward'),c:'#F59E0B'},fix:{n:LL('解决了一个小问题','Fixed a small problem'),c:'#22D3EE'},learn:{n:LL('学会了一点','Learned something'),c:'#A78BFA'},help:{n:LL('帮到了别人','Helped someone'),c:'#F472B6'}};
function seed(){ return {err:null,draft:null,last:null,
 today:[{t:LL('报表第一页做完','Finished page one of the report'),k:'step',x:90,y:70},{t:LL('打印机卡纸修好了','Fixed the paper jam'),k:'fix',x:250,y:55}],
 days:[{d:LL('昨天','Yesterday'),n:4,top:'step'},{d:LL('前天','Day before'),n:2,top:'help'}]}; }
var st=PX.store('smallspark',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function burst(x,y,c,big){ var h='',r=big?34:24; for(var i=0;i<12;i++){ var a=Math.PI*2*i/12; h+='<line x1="'+x+'" y1="'+y+'" x2="'+(x+Math.cos(a)*r).toFixed(1)+'" y2="'+(y+Math.sin(a)*r).toFixed(1)+'" stroke="'+c+'" stroke-width="3" stroke-linecap="round"/>'; } return h+'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#fff"/>'; }
function sky(){ var h='<svg viewBox="0 0 400 230" class="ux-svg" role="img" aria-label="'+L('今晚放了 '+S.today.length+' 朵烟花',S.today.length+' fireworks tonight')+'"><rect width="400" height="230" fill="#1E1B4B"/><rect y="200" width="400" height="30" fill="#0F172A"/>';
 S.today.forEach(function(w,i){ h+='<g'+(i===S.today.length-1&&S.last?' class="ux-new"':'')+'>'+burst(w.x,w.y,K[w.k].c,i===S.today.length-1)+'</g>'; });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{};
 $('#app').innerHTML=PX.ribbon(L('只是个小玩具，不打分','Just a toy, no scores'))+'<div class="ux-wrap"><header class="ux-h"><h1>SmallSpark</h1><p>'+L('今天哪怕往前挪了一小步，也写下来：是什么、哪一类，夜空里就放一朵烟花，颜色按类别。一天最多 12 朵；收工时把今天的烟花收成一行留着看。','Write down even a small step forward today — what it was and what kind — and a firework goes up, coloured by kind. Up to 12 a day; wrapping up keeps today\'s fireworks as one row to look back on.')+'</p></header>'
 +'<div class="ux-kpi"><div><b>'+S.today.length+'</b><span>'+L('今晚的烟花','Fireworks tonight')+'</span></div><div><b>'+S.days.length+'</b><span>'+L('收过工的天','Days wrapped')+'</span></div><div><b>'+(S.days.reduce(function(a,x){ return a+x.n; },0)+S.today.length)+'</b><span>'+L('一共','In total')+'</span></div></div>'
 +'<div class="ux-main"><section class="ux-card">'+sky()+(S.today.length?'<ul class="ux-list">'+S.today.map(function(w,i){ return '<li><i style="background:'+K[w.k].c+'"></i><b>'+esc(tx(w.t))+'</b><span>'+T(K[w.k].n)+'</span><button class="ux-lk" data-del="'+i+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ul>':'<p class="ux-note">'+L('今晚还没放烟花。','No fireworks yet tonight.')+'</p>')+'<div class="ux-row"><button class="ux-b o" data-act="wrap">'+L('收工','Wrap up the day')+'</button></div></section>'
 +'<section class="ux-card"><h2>'+L('放一朵','Light one')+'</h2><form id="wf" class="ux-form" novalidate><label>'+L('今天往前挪了什么','What moved forward today')+'<input id="w-t" maxlength="30" value="'+esc(dr.t||'')+'"></label><fieldset class="ux-k"><legend>'+L('哪一类','Kind')+'</legend>'+Object.keys(K).map(function(k){ return '<label><input type="radio" name="k" value="'+k+'"'+(dr.k===k?' checked':'')+'> '+T(K[k].n)+'</label>'; }).join('')+'</fieldset><button class="ux-b">'+L('点火','Light it')+'</button></form>'+(S.err?'<p class="ux-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('之前的夜晚','Earlier nights')+'</h2>'+(S.days.length?'<ol class="ux-log">'+S.days.slice().reverse().map(function(x,i){ return '<li><b>'+esc(tx(x.d))+' · '+L(x.n+' 朵',x.n+(x.n===1?' firework':' fireworks'))+'</b><span>'+L('最多的一类：','Most common: ')+T(K[x.top].n)+'</span><button class="ux-lk" data-day="'+(S.days.length-1-i)+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="ux-note">'+L('还没有收过工。','No days wrapped yet.')+'</p>')+'</section></div>'
 +'<div class="ux-foot"><button class="ux-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ux-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='wf') return; e.preventDefault();
 var t=$('#w-t').value.trim(),r=document.querySelector('input[name=k]:checked'); S.draft={t:t,k:r?r.value:''};
 if(t.length<2) S.err=LL('写一下是什么进展，具体一点','Write what moved forward — be specific');
 else if(!r) S.err=LL('选一下哪一类','Pick the kind');
 else if(S.today.length>=12) S.err=LL('今晚已经 12 朵了，收工再放','Twelve tonight already — wrap up first');
 else { var i=S.today.length; S.today.push({t:t,k:r.value,x:50+(i*83)%300,y:40+(i*47)%110}); S.last=1; S.err=null; S.draft=null; PX.toast(L('砰！','Bang!')); }
 save(); paint(); S.last=null; });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del],[data-day]'); if(!b) return; var d=b.dataset;
 if(d.day!=null){ S.days.splice(+d.day,1); save(); paint(); return; }
 if(d.del!=null){ S.today.splice(+d.del,1); save(); paint(); return; }
 if(d.act==='wrap'){ if(!S.today.length){ S.err=LL('今晚还没放烟花，先放一朵','No fireworks yet — light one first'); save(); paint(); return; } var cnt={}; S.today.forEach(function(w){ cnt[w.k]=(cnt[w.k]||0)+1; }); var top=Object.keys(cnt).sort(function(a,b){ return cnt[b]-cnt[a]; })[0]; S.days.push({d:LL('第 '+(S.days.length+1)+' 晚','Night '+(S.days.length+1)),n:S.today.length,top:top}); S.today=[]; S.err=null; PX.toast(L('收工了','Day wrapped')); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('哪天','When'),L('进展','Progress'),L('类别','Kind')]]; S.days.forEach(function(x){ rows.push([tx(x.d),L(x.n+' 朵',x.n+' fireworks'),T(K[x.top].n)]); }); S.today.forEach(function(w){ rows.push([L('今晚','Tonight'),tx(w.t),T(K[w.k].n)]); }); PX.csv('smallspark.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('烟花回到示例。','Fireworks return to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
