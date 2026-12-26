/* CloudName — a cloud drifts in for whatever you are feeling. Pick the family, then the most precise word, rate how big it
   is (1–10) and say what set it off. After naming it, rate it again; the cloud shrinks or grows to match. The sky keeps
   today's named clouds. For fun, not a mental-health assessment. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var F={a:{n:LL('生气','Angry'),c:'#F87171',w:[LL('烦躁','Irritated'),LL('委屈','Wronged'),LL('被冒犯','Disrespected'),LL('憋火','Fuming')]},
 s:{n:LL('难过','Sad'),c:'#93C5FD',w:[LL('失落','Let down'),LL('孤单','Lonely'),LL('遗憾','Regretful'),LL('疲惫','Drained')]},
 f:{n:LL('害怕','Afraid'),c:'#C4B5FD',w:[LL('焦虑','Anxious'),LL('没底','Unsure'),LL('紧张','Nervous'),LL('担心','Worried')]},
 j:{n:LL('开心','Glad'),c:'#FDE68A',w:[LL('松了口气','Relieved'),LL('满足','Content'),LL('被看见','Seen'),LL('期待','Hopeful')]}};
function seed(){ return {err:null,aerr:null,draft:null,cur:null,
 sky:[{f:'f',w:0,why:LL('明早要汇报','Presenting tomorrow morning'),b:8,a:5},{f:'s',w:3,why:LL('加班到十点','Worked until ten'),b:6,a:4},{f:'j',w:0,why:LL('体检结果正常','Check-up came back fine'),b:5,a:6}]}; }
var st=PX.store('cloudname',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function cloud(x,y,r,col,key){ return '<g'+(key?' class="bj-new"':'')+'><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/><circle cx="'+(x-r*.9)+'" cy="'+(y+r*.3)+'" r="'+(r*.7)+'" fill="'+col+'"/><circle cx="'+(x+r*.9)+'" cy="'+(y+r*.3)+'" r="'+(r*.75)+'" fill="'+col+'"/><rect x="'+(x-r*1.5)+'" y="'+(y+r*.3)+'" width="'+(r*3)+'" height="'+(r*.7)+'" rx="'+(r*.35)+'" fill="'+col+'"/></g>'; }
function sky(){ var h='<svg viewBox="0 0 400 220" class="bj-svg" role="img" aria-label="'+L('天上有 '+S.sky.length+' 朵云','There are '+S.sky.length+' clouds in the sky')+'"><rect width="400" height="220" rx="16" fill="#DCEBF7"/>';
 S.sky.slice(-6).forEach(function(c,i){ h+=cloud(60+(i%3)*140,60+Math.floor(i/3)*90,6+c.a*2.4,F[c.f].c); });
 if(S.cur) h+=cloud(200,110,6+S.cur.b*2.4,F[S.cur.f].c,1);
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},c=S.cur,fam=dr.f||'f',drop=S.sky.filter(function(x){ return x.a<x.b; }).length;
 $('#app').innerHTML=PX.ribbon(L('只是个小游戏，不是心理测评','Just a little game, not a mental-health assessment'))+'<div class="bj-wrap"><header class="bj-h"><h1>CloudName</h1><p>'+L('心里飘来一朵云，先给它起个名：选大类，再挑一个最贴切的词，打个 1–10 的大小，写一句是什么引起的。说出来以后再打一次大小，云会跟着变大或变小。','A cloud drifts in. Give it a name: pick the family, then the most precise word, size it from 1 to 10 and write what set it off. After naming it, size it again and the cloud grows or shrinks to match.')+'</p></header>'
 +'<div class="bj-kpi"><div><b>'+S.sky.length+'</b><span>'+L('命名过的云','Clouds named')+'</span></div><div><b>'+drop+'</b><span>'+L('说出来后变小','Shrank after naming')+'</span></div><div><b>'+(c?c.b:'—')+'</b><span>'+L('这一朵','This cloud')+'</span></div></div>'
 +'<div class="bj-main"><section class="bj-card">'+sky()+(c?'<h2>'+T(F[c.f].w[c.w])+' · '+esc(tx(c.why))+'</h2><form id="af" class="bj-form" novalidate><label>'+L('说出来以后，现在多大？（1–10）','Now that it has a name, how big is it? (1–10)')+'<input id="a-v" inputmode="numeric"></label><div class="bj-row"><button class="bj-b">'+L('放到天上','Put it in the sky')+'</button><button type="button" class="bj-lk" data-act="drop">'+L('不记这朵','Discard this one')+'</button></div></form>'+(S.aerr?'<p class="bj-err" role="alert">'+T(S.aerr)+'</p>':''):'')
 +'<h2>'+L('今天的天空','Today\'s sky')+'</h2>'+(S.sky.length?'<ol class="bj-log">'+S.sky.slice().reverse().map(function(x,i){ var k=S.sky.length-1-i; return '<li><i style="background:'+F[x.f].c+'"></i><b>'+T(F[x.f].w[x.w])+'</b><span>'+esc(tx(x.why))+' · '+x.b+' → '+x.a+'</span><button class="bj-lk" data-del="'+k+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="bj-note">'+L('天上还没有云。','No clouds yet.')+'</p>')+'</section>'
 +'<section class="bj-card"><h2>'+L('给它起个名','Name it')+'</h2><form id="nf" class="bj-form" novalidate><fieldset class="bj-fam"><legend>'+L('大类','Family')+'</legend>'+Object.keys(F).map(function(k){ return '<label><input type="radio" name="fam" value="'+k+'"'+(fam===k?' checked':'')+'> '+T(F[k].n)+'</label>'; }).join('')+'</fieldset><fieldset class="bj-fam"><legend>'+L('最贴切的词','The precise word')+'</legend>'+F[fam].w.map(function(w,i){ return '<label><input type="radio" name="wd" value="'+i+'"'+(dr.w!=null&&+dr.w===i?' checked':'')+'> '+T(w)+'</label>'; }).join('')+'</fieldset><label>'+L('是什么引起的','What set it off')+'<input id="n-y" maxlength="24" value="'+esc(dr.y||'')+'"></label><label>'+L('有多大（1–10）','How big (1–10)')+'<input id="n-b" inputmode="numeric" value="'+esc(dr.b||'')+'"></label><button class="bj-b">'+L('起好名了','Named')+'</button></form>'+(S.err?'<p class="bj-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div>'
 +'<div class="bj-foot"><button class="bj-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="bj-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
function int(v){ return /^\d+$/.test(v)?+v:null; }
document.addEventListener('change',function(e){ if(e.target.name==='fam'){ var d=S.draft||{}; S.draft={f:e.target.value,w:null,y:$('#n-y').value,b:$('#n-b').value}; save(); paint(); } });
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='nf'&&id!=='af') return; e.preventDefault();
 if(id==='nf'){ var f=(document.querySelector('input[name=fam]:checked')||{}).value||'f',w=document.querySelector('input[name=wd]:checked'),y=$('#n-y').value.trim(),bs=$('#n-b').value.trim(),b=int(bs); S.draft={f:f,w:w?w.value:null,y:y,b:bs};
  if(!w) S.err=LL('挑一个最贴切的词','Pick the precise word');
  else if(y.length<2) S.err=LL('写一句是什么引起的','Write what set it off');
  else if(b===null||b<1||b>10) S.err=LL('大小填 1–10 的整数','Size must be a whole number from 1 to 10');
  else if(S.cur) S.err=LL('先把上一朵放到天上或不记','Place or discard the current cloud first');
  else { S.cur={f:f,w:+w.value,why:y,b:b}; S.err=null; S.draft=null; }
 } else { var a=int($('#a-v').value.trim());
  if(a===null||a<1||a>10) S.aerr=LL('大小填 1–10 的整数','Size must be a whole number from 1 to 10');
  else { S.cur.a=a; S.sky.push(S.cur); PX.toast(a<S.cur.b?L('说出来，小了一点','Named — a little smaller'):L('放到天上了','In the sky')); S.cur=null; S.aerr=null; } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.del!=null){ S.sky.splice(+d.del,1); save(); paint(); return; }
 if(d.act==='drop'){ S.cur=null; S.aerr=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('大类','Family'),L('词','Word'),L('原因','Trigger'),L('起名前','Before'),L('起名后','After')]]; S.sky.forEach(function(x){ rows.push([T(F[x.f].n),T(F[x.f].w[x.w]),tx(x.why),x.b,x.a]); }); PX.csv('cloudname.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('天空回到示例。','The sky returns to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.aerr=null; paint(); }); paint();
})();
