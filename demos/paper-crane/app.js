/* CraneGift — fold a paper crane for someone: write who it is for and one small kind thing (≤ ¥20 or just time),
   fold it in four steps, and let it fly. After you actually do it, rate how it felt. Cranes and notes are stored
   as typed. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var FOLD=[LL('方纸','Square sheet'),LL('对折成三角','Fold to a triangle'),LL('压成菱形','Press into a kite'),LL('拉出翅膀','Pull out the wings'),LL('一只纸鹤','A crane')];
function seed(){ return {cur:null,err:null,fly:0,c:[{w:LL('楼下修车师傅','The bike repairman downstairs'),a:LL('带一杯热豆浆','Bring him hot soy milk'),m:5,done:1,r:5},{w:LL('同桌','My desk mate'),a:LL('帮她抄一份笔记','Copy my notes for her'),m:0,done:0,r:0}]}; }
var st=PX.store('cranegift',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function crane(k,fly){ var P=['M100 40 L180 40 L180 120 L100 120 Z','M100 40 L180 120 L100 120 Z','M140 30 L180 80 L140 150 L100 80 Z','M140 50 L200 30 L160 90 L140 150 L120 90 L80 30 Z','M140 70 L210 30 L165 95 L200 120 L140 110 L80 120 L115 95 L70 30 Z'];
 return '<svg viewBox="0 0 300 180" class="jk-svg" role="img" aria-label="'+T(FOLD[k])+'"><rect width="300" height="180" fill="#F7E4EE"/><g class="'+(fly?'jk-fly':'')+'" style="transform-origin:140px 90px"><path d="'+P[k]+'" fill="#F472B6" stroke="#2E1020" stroke-width="3" stroke-linejoin="round"/></g><text x="150" y="172" font-size="14" font-weight="700" text-anchor="middle" fill="#2E1020">'+T(FOLD[k])+'</text></svg>'; }
function paint(){ var c=S.cur,fly=S.fly,dr=S.draft||{}; S.fly=0; var open=S.c.filter(function(x){ return !x.done; });
 $('#app').innerHTML=PX.ribbon(L('记录只保存在本机浏览器里','Entries stay in this browser only'))+'<div class="jk-wrap"><header class="jk-h"><h1>CraneGift</h1><p>'+L('给某个人折一只纸鹤：写下送给谁、为 TA 做一件小事（花 ¥20 以内，或者只花时间），折四下让它飞走。真的做完以后回来打个分，记下当时的感觉。','Fold a paper crane for someone: write who it is for and one small kind thing (¥20 or less, or just time), fold it four times and let it fly. Once you have really done it, come back and rate how it felt.')+'</p></header>'
 +'<div class="jk-kpi"><div><b>'+S.c.length+'</b><span>'+L('折过的纸鹤','Cranes folded')+'</span></div><div><b>'+open.length+'</b><span>'+L('还没去做','Still to do')+'</span></div><div><b>'+(function(){ var d=S.c.filter(function(x){ return x.done&&x.r; }); return d.length?(d.reduce(function(a,x){ return a+x.r; },0)/d.length).toFixed(1):'—'; })()+'</b><span>'+L('做完后的感觉','Felt afterwards')+'</span></div></div>'
 +'<div class="jk-main"><section class="jk-card">'+crane(c?c.k:(fly?4:0),fly)+(c?'<div class="jk-row"><button class="jk-b" data-act="fold">'+(c.k<4?L('折一下（'+(c.k+1)+'/4）','Fold ('+(c.k+1)+'/4)'):L('让它飞','Let it fly'))+'</button></div>':'')
 +'<h2>'+L('折一只给…','Fold one for…')+'</h2>'+(c?'<p class="jk-note"><b>'+esc(c.w)+'</b> · '+esc(c.a)+'</p>':'<form id="cf" class="jk-form" novalidate><label>'+L('送给谁','For whom')+'<input id="c-w" maxlength="20" value="'+esc(dr.w||'')+'"></label><label>'+L('为 TA 做的小事','One small kind thing')+'<input id="c-a" maxlength="40" value="'+esc(dr.a||'')+'"></label><label>'+L('预算 ¥（0–20，只花时间就填 0）','Budget ¥ (0–20, 0 if only time)')+'<input id="c-m" inputmode="numeric" maxlength="2" placeholder="0" value="'+esc(dr.m||'')+'"></label><button class="jk-b">'+L('拿一张纸','Take a sheet')+'</button></form>')+(S.err?'<p class="jk-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="jk-card"><h2>'+L('飞出去的纸鹤','Cranes sent')+'</h2>'+(S.c.length?'<ol class="jk-log">'+S.c.slice().reverse().map(function(x){ var i=S.c.indexOf(x); return '<li><b>'+esc(tx(x.w))+' · ¥'+x.m+'</b><span>'+esc(tx(x.a))+'</span>'+(x.done?'<span>'+L('做到了 · 感觉 '+x.r+' / 5','Done · felt '+x.r+' / 5')+'</span>':'<span>'+L('做完了吗？感觉怎样：','Done it? How did it feel:')+'</span><div class="jk-stars">'+[1,2,3,4,5].map(function(r){ return '<button data-act="rate" data-i="'+i+'" data-r="'+r+'" aria-label="'+r+'">'+r+'</button>'; }).join('')+'</div>')+'</li>'; }).join('')+'</ol>':'<p class="jk-note">'+L('还没有纸鹤。','No cranes yet.')+'</p>')+'</section></div>'
 +'<div class="jk-foot"><button class="jk-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="jk-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='cf') return; e.preventDefault(); var w=$('#c-w').value.trim(),a=$('#c-a').value.trim(),ms=$('#c-m').value.trim()||'0',m=+ms; S.draft={w:w,a:a,m:ms};
 if(!w) S.err=LL('写下送给谁','Write who it is for');
 else if(!a) S.err=LL('写一件为 TA 做的小事','Write one small kind thing');
 else if(!/^\d+$/.test(ms)||m>20) S.err=LL('预算是 0–20 的整数，小事就好','Budget is a whole number 0–20 — keep it small');
 else { S.draft=null; S.cur={w:w,a:a,m:m,k:0}; S.err=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='fold'){ if(S.cur.k<4){ S.cur.k++; } else { var c=S.cur; S.c.push({w:c.w,a:c.a,m:c.m,done:0,r:0}); S.cur=null; S.fly=1; PX.toast(L('纸鹤飞走了，记得去做','The crane is off — now go do it')); } save(); paint(); return; }
 if(d.act==='rate'){ var x=S.c[+d.i]; x.done=1; x.r=+d.r; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('送给谁','For'),L('小事','Kind thing'),L('预算 ¥','Budget ¥'),L('做到了','Done'),L('感觉','Felt')]]; S.c.forEach(function(x){ rows.push([tx(x.w),tx(x.a),x.m,x.done?L('是','Yes'):L('否','No'),x.r||'']); }); PX.csv('cranegift.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('纸鹤回到示例。','Cranes return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
