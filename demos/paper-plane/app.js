/* PlaneNote — fold a goal into a paper plane and throw it. Write the goal, choose how committed it is (kept in your head,
   written down, plus a first action, plus a weekly update to a friend), set angle and power and throw. Commitment adds lift,
   a nod to Matthews' finding that written goals with weekly accountability were achieved far more often. Every throw lands on
   the field list; mark the ones you achieved. A game, nothing is sent to anyone. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var LV=[LL('只在脑子里想想','Kept in my head'),LL('写下来','Written down'),LL('写下来 + 第一步行动','Written + a first action'),LL('写下来 + 行动 + 每周告诉朋友进度','Written + action + weekly update to a friend')];
var LIFT=[1,1.1,1.2,1.35];
function seed(){ return {err:null,draft:null,last:null,
 fl:[{g:LL('每周跑步两次','Run twice a week'),lv:3,d:96,a:35,p:8,won:true},{g:LL('读完一本书','Finish one book'),lv:0,d:41,a:20,p:6,won:false}]}; }
var st=PX.store('planenote',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
// Re-link the saved last throw to its row, including when identical goals exist.
if(S.last){ var last=S.last; S.last=S.fl.slice().reverse().filter(function(f){ return JSON.stringify(f.g)===JSON.stringify(last.g)&&f.d===last.d&&f.a===last.a&&f.p===last.p&&f.lv===last.lv; })[0]||null; }
function dist(a,p,lv){ return Math.round(p*p*Math.sin(2*a*Math.PI/180)*1.25*LIFT[lv]); }
function field(){ var f=S.last,max=Math.max(140,Math.ceil((f?f.d:0)/20)*20),scale=350/max,h='<svg viewBox="0 0 400 200" class="xp-svg" role="img" aria-label="'+(f?L('纸飞机飞了 '+f.d+' 米','The plane flew '+f.d+' m'):L('等待起飞的场地','The field, waiting for a throw'))+'"><rect width="400" height="200" fill="#E4ECFA"/><rect y="170" width="400" height="30" fill="#BBD3A8"/>';
 for(var m=0;m<=max;m+=20){ var x=30+m*scale; h+='<line x1="'+x+'" y1="170" x2="'+x+'" y2="178" stroke="#14213D" stroke-width="2"/><text x="'+x+'" y="194" font-size="14" text-anchor="middle" fill="#14213D">'+m+'</text>'; }
 if(f){ var ex=30+f.d*scale,top=170-Math.min(150,f.p*f.p*Math.pow(Math.sin(f.a*Math.PI/180),2)*0.9*LIFT[f.lv]+20); h+='<path class="xp-path" d="M30 160 Q'+((30+ex)/2)+' '+top+' '+ex+' 166" stroke="#2563EB" stroke-width="3" fill="none" stroke-dasharray="6 6"/><g class="xp-pl" transform="translate('+ex+' 160)"><path d="M-22 0 L10 -8 L-8 6 Z" fill="#fff" stroke="#14213D" stroke-width="2"/></g>'; }
 else h+='<g transform="translate(40 150)"><path d="M-14 0 L22 -10 L0 8 Z" fill="#fff" stroke="#14213D" stroke-width="2"/></g>';
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{a:35,p:7},won=S.fl.filter(function(x){ return x.won; }).length,best=S.fl.reduce(function(m,x){ return Math.max(m,x.d); },0);
 $('#app').innerHTML=PX.ribbon(L('只是个小游戏，不会发送给任何人','Just a game; nothing is sent to anyone'))+'<div class="xp-wrap"><header class="xp-h"><h1>PlaneNote</h1><p>'+L('把一个目标折成纸飞机扔出去。先写目标，再选你对它有多认真：只在脑子里、写下来、加上第一步行动、再加上每周告诉朋友进度。越认真飞机越有升力。调好角度和力度就扔，每一架都落在场地记录里，做到了就标上。','Fold a goal into a paper plane and throw it. Write the goal and choose how committed it is: in your head, written down, plus a first action, plus a weekly update to a friend. More commitment means more lift. Set the angle and power and throw; every plane lands in the field log, and you can mark the goals you reach.')+'</p></header>'
 +'<div class="xp-kpi"><div><b>'+S.fl.length+'</b><span>'+L('扔出去','Planes thrown')+'</span></div><div><b>'+best+L(' 米',' m')+'</b><span>'+L('最远','Longest')+'</span></div><div><b>'+won+'</b><span>'+L('已做到','Achieved')+'</span></div></div>'
 +'<div class="xp-main"><section class="xp-card">'+field()+(S.last?'<h2>'+esc(tx(S.last.g))+' · '+S.last.d+L(' 米',' m')+'</h2><p class="xp-note">'+T(LV[S.last.lv])+' · '+L('角度 ','angle ')+S.last.a+'° · '+L('力度 ','power ')+S.last.p+'</p>':'<p class="xp-note">'+L('写个目标，扔第一架。','Write a goal and throw the first plane.')+'</p>')
 +'<h2>'+L('场地记录','Field log')+'</h2>'+(S.fl.length?'<ol class="xp-log">'+S.fl.map(function(x,i){ return { x:x,i:i }; }).sort(function(a,b){ return b.x.d-a.x.d; }).map(function(o){ var x=o.x; return '<li class="'+(x.won?'won':'')+'"><b>'+x.d+L(' 米',' m')+'</b><span>'+esc(tx(x.g))+' · '+T(LV[x.lv])+'</span><button class="xp-b o" data-won="'+o.i+'">'+(x.won?L('取消做到','Undo achieved'):L('做到了','Achieved'))+'</button><button class="xp-lk" data-del="'+o.i+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="xp-note">'+L('场地上还没有飞机。','No planes on the field yet.')+'</p>')+'</section>'
 +'<section class="xp-card"><h2>'+L('折一架','Fold a plane')+'</h2><form id="pf" class="xp-form" novalidate><label>'+L('目标（一句话）','Goal (one line)')+'<input id="p-g" maxlength="20" value="'+esc(dr.g||'')+'"></label><fieldset class="xp-lv"><legend>'+L('你有多认真','How committed')+'</legend>'+LV.map(function(v,i){ return '<label><input type="radio" name="lv" value="'+i+'"'+(+dr.lv===i&&dr.lv!=null&&dr.lv!==''?' checked':'')+'> '+T(v)+'</label>'; }).join('')+'</fieldset><label>'+L('角度 ','Angle ')+'<output id="o-a">'+dr.a+'°</output><input type="range" id="p-a" min="10" max="70" value="'+dr.a+'"></label><label>'+L('力度 ','Power ')+'<output id="o-p">'+dr.p+'</output><input type="range" id="p-p" min="1" max="10" value="'+dr.p+'"></label><button class="xp-b">'+L('扔出去','Throw')+'</button></form>'+(S.err?'<p class="xp-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div>'
 +'<div class="xp-foot"><button class="xp-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="xp-lk" data-act="reset">'+L('清空场地','Clear the field')+'</button></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='p-a') $('#o-a').textContent=e.target.value+'°'; if(e.target.id==='p-p') $('#o-p').textContent=e.target.value; });
document.addEventListener('submit',function(e){ if(e.target.id!=='pf') return; e.preventDefault();
 var g=$('#p-g').value.trim(),r=document.querySelector('input[name=lv]:checked'),a=+$('#p-a').value,p=+$('#p-p').value; S.draft={g:g,lv:r?r.value:'',a:a,p:p};
 if(g.length<2) S.err=LL('写一句目标','Write a goal');
 else if(!r) S.err=LL('选一下你有多认真','Choose how committed you are');
 else if(S.fl.length>=20) S.err=LL('场地满了（20 架），先删掉几架','The field is full (20 planes); delete some first');
 else { var lv=+r.value,f={g:g,lv:lv,a:a,p:p,d:dist(a,p,lv),won:false}; S.fl.push(f); S.last=f; S.err=null; S.draft={a:a,p:p}; PX.toast(L('飞了 '+f.d+' 米','Flew '+f.d+' m')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-won],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.won!=null){ var x=S.fl[+d.won]; x.won=!x.won; save(); paint(); return; }
 if(d.del!=null){ var y=S.fl.splice(+d.del,1)[0]; if(S.last===y) S.last=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('目标','Goal'),L('认真程度','Commitment'),L('角度','Angle'),L('力度','Power'),L('距离（米）','Distance (m)'),L('做到了','Achieved')]]; S.fl.forEach(function(x){ rows.push([tx(x.g),T(LV[x.lv]),x.a,x.p,x.d,x.won?L('是','Yes'):L('否','No')]); }); PX.csv('planenote.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空场地？','Clear the field?'),L('场地回到示例。','The field returns to the sample.'),L('清空','Clear'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
