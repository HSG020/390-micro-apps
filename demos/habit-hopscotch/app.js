/* HopDays — a habit as a game of hopscotch. Each board has ten squares, one per day; hop forward every day, coloured if
   you did the habit and chalk-grey if you missed. One missed day doesn't send you back — two in a row and the stone
   slips back a square. Seven boards is about 66 days. Fictional sample; records stay on this device. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var COL=['#FF7A59','#3DB7A4','#FFB703','#8E6CEF'];
var LAY=[[1,100,390],[2,100,320],[3,55,250],[4,145,250],[5,100,180],[6,55,110],[7,145,110],[8,100,40]];
function seed(){ return {sel:'h1',err:null,draft:null,
 h:[{id:'h1',n:LL('睡前不刷手机','No phone before bed'),c:0,d:[1,1,0,1,1,1,0,1,1,1,1,1,0,1,1,1,1]},{id:'h2',n:LL('每天走 6000 步','6,000 steps a day'),c:1,d:[1,1,1,0,0,1,1,1]},{id:'h3',n:LL('早上喝一杯水','A glass of water each morning'),c:2,d:[]}]}; }
var st=PX.store('hopdays',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function cur(){ return S.h.filter(function(x){ return x.id===S.sel; })[0]; }
function track(h){ var tr=[],miss=0; h.d.forEach(function(v){ if(v){ tr.push(1); miss=0; } else { miss++; if(miss>=2){ tr.pop(); miss=0; } else tr.push(0); } }); return tr; }
function pos(h){ return track(h).length; }
function board(h){ var p=pos(h),bi=Math.floor(p/8),on=p%8,seg=track(h).slice(bi*8,bi*8+8),col=COL[h.c%4];
 return '<svg viewBox="0 0 200 440" class="tf-svg" role="img" aria-label="'+L('第 '+(bi+1)+' 块跳房子，第 '+on+' 格','Board '+(bi+1)+', square '+on)+'"><rect width="200" height="440" rx="14" fill="#5C6B73"/>'+LAY.map(function(s,i){ var v=seg[i],f=v===1?col:v===0?'#C9CED1':'#7D8B93'; return '<rect x="'+(s[1]-36)+'" y="'+(s[2]-30)+'" width="72" height="60" fill="'+f+'" stroke="#F5F5F0" stroke-width="3"/><text x="'+s[1]+'" y="'+(s[2]+9)+'" text-anchor="middle" class="tf-n">'+s[0]+'</text>'; }).join('')+(function(){ var s=LAY[Math.min(on,7)]; return '<circle cx="'+(s[1]+22)+'" cy="'+(s[2]-16)+'" r="11" fill="#F5F5F0" stroke="#2B2D42" stroke-width="3" class="tf-stone"/>'; })()+'</svg>'; }
function stats(h){ var n=h.d.length,ok=h.d.filter(Boolean).length,streak=0; for(var i=n-1;i>=0&&h.d[i];i--) streak++; return {n:n,ok:ok,streak:streak,rate:n?ok/n:0,p:pos(h)}; }
function paint(){ var h=cur(),dr=S.draft||{},s=h?stats(h):null;
 $('#app').innerHTML=PX.ribbon(L('示例为虚构；记录只存在本机，不会分享','The sample is fictional; records stay on this device and are never shared'))+'<div class="tf-wrap"><header class="tf-h"><h1>HopDays</h1><p>'+L('一个习惯就是一局跳房子：每天往前跳一格，做到了涂上颜色，没做到是灰的。漏一天不用退回去，连漏两天石子才往回滑一格。一块八格，大约八块就是 66 天。','A habit is a game of hopscotch: hop one square a day, coloured if you did it, grey if you didn\'t. Miss one day and you keep going; miss two in a row and the stone slips back a square. Eight squares a board, about eight boards to 66 days.')+'</p></header>'
 +'<div class="tf-tabs" role="tablist">'+S.h.map(function(x){ return '<button role="tab" aria-selected="'+(x.id===S.sel)+'" class="tf-tab'+(x.id===S.sel?' on':'')+'" data-h="'+x.id+'" style="--c:'+COL[x.c%4]+'">'+esc(tx(x.n))+'</button>'; }).join('')+'</div>'
 +(h?'<div class="tf-main"><section class="tf-card tf-court">'+board(h)+'</section><section class="tf-card"><h2>'+esc(tx(h.n))+'</h2><div class="tf-kpi"><div><b>'+s.n+'</b><span>'+L('已跳天数','Days hopped')+'</span></div><div><b>'+Math.round(s.rate*100)+'%</b><span>'+L('做到率','Done rate')+'</span></div><div><b>'+s.streak+'</b><span>'+L('连续做到','Current streak')+'</span></div><div><b>'+Math.floor(s.p/8+1)+'/9</b><span>'+L('第几块','Board')+'</span></div></div>'
 +'<div class="tf-prog"><i style="width:'+Math.min(100,s.n/66*100).toFixed(1)+'%;background:'+COL[h.c%4]+'"></i></div><p class="tf-note">'+(s.n>=66?L('66 天到了。习惯不一定完全养成，但你已经走了很远。','66 days reached. The habit may not be fully automatic yet, but you have come a long way.'):L('离 66 天还有 '+(66-s.n)+' 天。',(66-s.n)+' days to go to 66.'))+'</p>'
 +'<div class="tf-acts"><button class="tf-b" data-act="yes">'+L('今天做到了，跳！','Did it today — hop!')+'</button><button class="tf-b o" data-act="no">'+L('今天没做','Missed today')+'</button><button class="tf-lk" data-act="undo"'+(h.d.length?'':' disabled')+'>'+L('撤销上一天','Undo last day')+'</button></div>'
 +'<div class="tf-days">'+h.d.slice(-21).map(function(v){ return '<i class="'+(v?'ok':'no')+'" style="'+(v?'background:'+COL[h.c%4]:'')+'"></i>'; }).join('')+'</div><button class="tf-lk" data-act="del">'+L('删除这个习惯','Delete this habit')+'</button></section></div>':'<p class="tf-note">'+L('还没有习惯，先画一块跳房子。','No habits yet — chalk a board first.')+'</p>')
 +'<section class="tf-card"><h2>'+L('画一块新的','Chalk a new board')+'</h2><form id="nf" class="tf-form" novalidate><label>'+L('想养成什么习惯（越小越好）','What habit (the smaller the better)')+'<input id="n-n" maxlength="16" value="'+esc(dr.n||'')+'"></label><button class="tf-b">'+L('开始跳','Start hopping')+'</button></form>'+(S.err?'<p class="tf-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<div class="tf-foot"><button class="tf-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="tf-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='nf') return; e.preventDefault(); var n=$('#n-n').value.trim(); S.draft={n:n};
 if(n.length<2) S.err=LL('写一下想养成什么','Write the habit');
 else if(S.h.length>=4) S.err=LL('最多同时跳 4 局，先专心几个','Four boards at most — focus on a few');
 else if(S.h.some(function(x){ return tx(x.n)===n; })) S.err=LL('这个习惯已经在跳了','You are already hopping that one');
 else { var c=[0,1,2,3].filter(function(i){ return !S.h.some(function(x){ return x.c===i; }); })[0]; var x={id:PX.uid(),n:n,c:c==null?0:c,d:[]}; S.h.push(x); S.sel=x.id; S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-h],[data-act]'); if(!b) return; var d=b.dataset,h=cur();
 if(d.h){ S.sel=d.h; S.err=null; save(); paint(); return; }
 if(d.act==='yes'||d.act==='no'){ if(!h) return; var before=Math.floor(pos(h)/8); h.d.push(d.act==='yes'?1:0); var p=pos(h); save(); paint(); if(d.act==='no'&&h.d.length>1&&!h.d[h.d.length-2]) PX.toast(L('连漏两天，石子退回一格','Two misses in a row — the stone slips back')); else if(Math.floor(p/8)>before) PX.toast(L('跳完一整块！','Finished a whole board!')); return; }
 if(d.act==='undo'){ if(h&&h.d.length){ h.d.pop(); save(); paint(); } return; }
 if(d.act==='del'){ PX.confirm(L('删除 '+esc(tx(h.n))+'？','Delete '+esc(tx(h.n))+'?'),L('这局的记录都会删除。','All its days are deleted.'),L('删除','Delete'),function(){ S.h=S.h.filter(function(x){ return x!==h; }); S.sel=(S.h[0]||{}).id; save(); paint(); },true); return; }
 if(d.act==='csv'){ var rows=[[L('习惯','Habit'),L('第几天','Day'),L('结果','Result')]]; S.h.forEach(function(x){ x.d.forEach(function(v,i){ rows.push([tx(x.n),i+1,v?L('做到','Done'):L('没做','Missed')]); }); }); PX.csv('hopdays.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('习惯回到示例。','Habits return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
