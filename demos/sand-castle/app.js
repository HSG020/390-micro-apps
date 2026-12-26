/* SandEnough — a good-enough castle. Name the thing you keep putting off, write at most three "done when" checks, and pick a
   good-enough line (60–90%). Each bucket of sand adds 10%; once the castle passes the line and every check is ticked you can
   hand it in. Polishing past the line brings the tide in one wave closer. For fun only. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {err:null,herr:null,draft:null,
 cur:{n:LL('季度复盘 PPT','Quarterly review slides'),line:70,pct:50,ck:[{t:LL('三页结论','Three slides of findings'),ok:true},{t:LL('一页下季度计划','One slide of next-quarter plans'),ok:false}],over:0},
 done:[{n:LL('给房东回消息','Reply to the landlord'),line:60,pct:60,over:0},{n:LL('简历更新','Update CV'),line:80,pct:100,over:2}]}; }
var st=PX.store('sandenough',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function castle(c){ var lv=c?c.pct/10:0,ln=c?c.line/10:0,h='<svg viewBox="0 0 400 240" class="ds-svg" role="img" aria-label="'+L('沙堡 '+(c?c.pct:0)+'%','Castle '+(c?c.pct:0)+'%')+'"><rect width="400" height="240" fill="#DBEAFE"/><rect y="170" width="400" height="70" fill="#F5D99A"/>';
 var tide=c?Math.min(3,c.over):0; h+='<path d="M'+(330-tide*50)+' 240 Q'+(350-tide*50)+' 200 400 205 L400 240 Z" fill="#60A5FA" opacity=".8"/>';
 for(var i=0;i<lv;i++){ var w=180-i*12,y=168-i*14; h+='<rect x="'+(150-w/2)+'" y="'+y+'" width="'+w+'" height="14" fill="'+(i<ln?'#D9A35B':'#B9834A')+'" stroke="#8A5A2B" stroke-width="1"/>'; }
 if(c){ var ly=182-ln*14; h+='<line x1="30" y1="'+ly+'" x2="270" y2="'+ly+'" stroke="#16A34A" stroke-width="3" stroke-dasharray="8 6"/>'; if(c.pct>=c.line) h+='<rect x="148" y="'+(168-lv*14-26)+'" width="3" height="26" fill="#33261A"/><path d="M151 '+(168-lv*14-26)+' l18 6 l-18 6 z" fill="#C2410C"/>'; }
 return h+'</svg>'; }
function ready(c){ return c.pct>=c.line&&c.ck.every(function(x){ return x.ok; }); }
function paint(){ var dr=S.draft||{},c=S.cur;
 $('#app').innerHTML=PX.ribbon(L('只是个小游戏，不评价你','Just a little game, not a judgement of you'))+'<div class="ds-wrap"><header class="ds-h"><h1>SandEnough</h1><p>'+L('写下一直拖着的事，最多三条“做到这样就算完”，再选一条够好线（60–90%）。每铲一桶沙加 10%；过了够好线、三条都勾上，就能交出去。过线后还在修，浪就往前涌一点。','Name the thing you keep putting off, write up to three "done when" checks, and pick a good-enough line from 60 to 90%. Each bucket of sand adds 10%; once the castle is past the line and every check is ticked, hand it in. Keep polishing past the line and the tide creeps closer.')+'</p></header>'
 +'<div class="ds-kpi"><div><b>'+(c?c.pct+'%':'—')+'</b><span>'+L('这座','This castle')+'</span></div><div><b>'+(c?c.line+'%':'—')+'</b><span>'+L('够好线','Good-enough line')+'</span></div><div><b>'+S.done.length+'</b><span>'+L('已交出','Handed in')+'</span></div></div>'
 +'<div class="ds-main"><section class="ds-card">'+castle(c)+(c?'<h2>'+esc(tx(c.n))+'</h2><ul class="ds-ck">'+c.ck.map(function(x,i){ return '<li><label><input type="checkbox" data-ck="'+i+'"'+(x.ok?' checked':'')+'> '+esc(tx(x.t))+'</label></li>'; }).join('')+'</ul><div class="ds-row"><button class="ds-b o" data-act="sand"'+(c.pct>=100?' disabled':'')+'>'+L('铲一桶沙 +10%','Add a bucket +10%')+'</button><button class="ds-b" data-act="ship">'+L('交出去','Hand it in')+'</button><button class="ds-lk" data-act="flat">'+L('推平','Flatten')+'</button></div>'+(c.over?'<p class="ds-note">'+L('过线后又修了 '+c.over+' 次，浪近了。','Polished '+c.over+(c.over===1?' time':' times')+' past the line — the tide is closer.')+'</p>':'')
 :'<p class="ds-note">'+L('沙滩空着，写一件事开始堆。','The beach is empty — name something to start building.')+'</p>')+(S.herr?'<p class="ds-err" role="alert">'+T(S.herr)+'</p>':'')+'</section>'
 +'<section class="ds-card">'+('<h2>'+L('堆一座新沙堡','Build a new castle')+'</h2><form id="cf" class="ds-form" novalidate><label>'+L('一直拖着的事','The thing you keep putting off')+'<input id="c-n" maxlength="20" value="'+esc(dr.n||'')+'"></label>'+[0,1,2].map(function(i){ return '<label>'+L('做到这样就算完 '+(i+1),'Done when '+(i+1))+(i?L('（可空）',' (optional)'):'')+'<input id="c-k'+i+'" maxlength="24" value="'+esc((dr.k||[])[i]||'')+'"></label>'; }).join('')+'<label>'+L('够好线','Good-enough line')+'<select id="c-l">'+[60,70,80,90].map(function(n){ return '<option'+(+dr.l===n?' selected':'')+'>'+n+'</option>'; }).join('')+'</select></label><button class="ds-b">'+L('开始堆','Start building')+'</button></form>'+(S.err?'<p class="ds-err" role="alert">'+T(S.err)+'</p>':''))
 +'<h2>'+L('交出去的','Handed in')+'</h2>'+(S.done.length?'<ol class="ds-log">'+S.done.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.n))+'</b><span>'+L('够好线 '+x.line+'% · 交出 '+x.pct+'%'+(x.over?' · 过线多修 '+x.over+' 次':''),'line '+x.line+'% · handed in at '+x.pct+'%'+(x.over?' · '+x.over+' extra polish'+(x.over>1?'es':''):''))+'</span></li>'; }).join('')+'</ol>':'<p class="ds-note">'+L('还没有交出去的。','Nothing handed in yet.')+'</p>')+'</section></div>'
 +'<div class="ds-foot"><button class="ds-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ds-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='cf') return; e.preventDefault();
 var n=$('#c-n').value.trim(),k=[0,1,2].map(function(i){ return $('#c-k'+i).value.trim(); }),l=+$('#c-l').value; S.draft={n:n,k:k,l:l};
 if(n.length<2) S.err=LL('写一下是什么事','Name the thing');
 else if(k[0].length<2) S.err=LL('至少写一条“做到这样就算完”','Write at least one "done when" check');
 else if(S.cur) S.err=LL('先把这座交出去或推平','Hand in or flatten the current castle first');
 else { S.cur={n:n,line:l,pct:0,ck:k.filter(function(x){ return x.length>=2; }).map(function(x){ return {t:x,ok:false}; }),over:0}; S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('change',function(e){ var i=e.target.dataset&&e.target.dataset.ck; if(i==null||!S.cur) return; S.cur.ck[+i].ok=e.target.checked; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var a=b.dataset.act,c=S.cur;
 if(a==='sand'&&c){ if(c.pct>=c.line){ c.over++; PX.toast(L('已经够好了，浪近了一点','Already good enough — the tide crept closer')); } c.pct=Math.min(100,c.pct+10); S.herr=null; save(); paint(); return; }
 if(a==='ship'&&c){ if(c.pct<c.line) S.herr=LL('还没到够好线 '+c.line+'%','Not at the '+c.line+'% line yet'); else if(!ready(c)) S.herr=LL('还有没勾上的“就算完”','Some "done when" checks are not ticked'); else { S.done.push({n:c.n,line:c.line,pct:c.pct,over:c.over}); S.cur=null; S.herr=null; PX.toast(L('交出去了！','Handed in!')); } save(); paint(); return; }
 if(a==='flat'&&c){ PX.confirm(L('推平这座？','Flatten this castle?'),esc(L('“'+tx(c.n)+'”不会记入已交出。','"'+tx(c.n)+'" will not be recorded as handed in.')),L('推平','Flatten'),function(){ S.cur=null; S.herr=null; save(); paint(); },true); return; }
 if(a==='csv'){ var rows=[[L('事','Thing'),L('够好线','Line'),L('交出','Handed in at'),L('过线多修','Extra polish')]]; S.done.forEach(function(x){ rows.push([tx(x.n),x.line+'%',x.pct+'%',x.over]); }); if(c) rows.push([tx(c.n),c.line+'%',L('进行中 ','in progress ')+c.pct+'%',c.over]); PX.csv('sandenough.csv',rows); return; }
 if(a==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('沙滩回到示例。','The beach returns to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.herr=null; paint(); }); paint();
})();
