/* MoleTap — start a focus block with one task; every time an urge pops up (check phone, chat, short video…), tap that mole
   to whack it, or admit you gave in. The block summary counts urges resisted and lost. For fun, not a screen-time tracker. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var M=[LL('看手机','Check phone'),LL('回消息','Reply to chat'),LL('刷短视频','Short videos'),LL('看新闻','Read news'),LL('逛购物车','Browse cart'),LL('找零食','Get a snack'),LL('查邮件','Check email'),LL('看群聊','Group chat'),LL('换首歌','Change song')];
function seed(){ return {err:null,draft:null,up:-1,
 cur:{n:LL('写方案第二节','Draft section two'),min:25,hit:[0,0,2,1],lost:[2]},
 log:[{n:LL('背单词','Vocabulary practice'),min:20,hit:5,lost:1,top:0}]}; }
var st=PX.store('moletap',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function top(c){ var cnt={}; c.hit.concat(c.lost).forEach(function(i){ cnt[i]=(cnt[i]||0)+1; }); var b=-1,bn=0; Object.keys(cnt).forEach(function(k){ if(cnt[k]>bn){ bn=cnt[k]; b=+k; } }); return b; }
var deadlineTimer=null,displayTimer=null;
function finish(){ var c=S.cur;if(!c)return;S.log.push({n:c.n,min:c.min,hit:c.hit.length,lost:c.lost.length,top:top(c)});S.cur=null;S.up=-1;S.err=null;save();paint(); }
function remaining(){return Math.max(0,Math.ceil((S.cur.endAt-Date.now())/1000));}
function arm(){clearTimeout(deadlineTimer);clearInterval(displayTimer);if(!S.cur)return;
 deadlineTimer=setTimeout(finish,Math.max(0,S.cur.endAt-Date.now()));
 displayTimer=setInterval(function(){var el=$('#remaining');if(el&&S.cur){var s=remaining();el.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}},1000);
}
function paint(){ var dr=S.draft||{},c=S.cur;
 if(c&&!c.endAt){c.endAt=Date.now()+c.min*60000;save();}
 if(c&&Date.now()>=c.endAt){finish();return;}
 $('#app').innerHTML=PX.ribbon(L('只是个小游戏，不统计屏幕时间','Just a little game, not a screen-time tracker'))+'<div class="zb-wrap"><header class="zb-h"><h1>MoleTap</h1><p>'+L('开一段专注，只写一件事。想去看手机、回消息、刷视频的念头一冒头，就点那只地鼠把它敲回去；真去了也照实记一下。结束时看看哪只地鼠最爱冒头。','Start a focus block with one task. Whenever an urge pops up — check your phone, reply to a chat, watch a short video — tap that mole to whack it back down, and be honest when you gave in. At the end, see which mole popped up most.')+'</p></header>'
 +'<div class="zb-kpi"><div><b>'+(c?c.hit.length:0)+'</b><span>'+L('敲回去','Whacked')+'</span></div><div class="'+(c&&c.lost.length?'bad':'')+'"><b>'+(c?c.lost.length:0)+'</b><span>'+L('没忍住','Gave in')+'</span></div><div><b>'+S.log.length+'</b><span>'+L('段专注','Blocks done')+'</span></div></div>'
 +'<div class="zb-main"><section class="zb-card">'+(c?'<h2>'+esc(tx(c.n))+' · '+L(c.min+' 分钟',c.min+' min')+'</h2><p class="zb-note">'+L('剩余时间 ','Remaining ')+ '<span id="remaining">'+String(Math.floor(remaining()/60)).padStart(2,'0')+':'+String(remaining()%60).padStart(2,'0')+'</span></p>':'<h2>'+L('先开一段专注','Start a focus block first')+'</h2>')
 +'<div class="zb-grid">'+M.map(function(m,i){ var n=c?c.hit.filter(function(x){ return x===i; }).length:0; return '<button class="zb-hole'+(S.up===i?' up':'')+'" data-m="'+i+'"'+(c?'':' disabled')+'><i class="zb-mole"></i><span>'+T(m)+'</span>'+(n?'<em>×'+n+'</em>':'')+'</button>'; }).join('')+'</div>'
 +(c?'<div class="zb-row"><label>'+L('没忍住的是','Gave in to')+'<select id="lost-m">'+M.map(function(m,i){return '<option value="'+i+'">'+T(m)+'</option>';}).join('')+'</select></label><button class="zb-b o" data-act="lost">'+L('刚才没忍住','I just gave in')+'</button><button class="zb-b" data-act="end">'+L('结束这段','End block')+'</button></div>':'')+(S.err?'<p class="zb-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="zb-card"><h2>'+L('开一段专注','Start a focus block')+'</h2><form id="ff" class="zb-form" novalidate><label>'+L('只做这一件事','The one task')+'<input id="f-n" maxlength="20" value="'+esc(dr.n||'')+'"></label><label>'+L('分钟（10–50）','Minutes (10–50)')+'<input id="f-m" inputmode="numeric" value="'+esc(dr.m||'')+'"></label><button class="zb-b">'+L('开始','Start')+'</button></form>'+(S.ferr?'<p class="zb-err" role="alert">'+T(S.ferr)+'</p>':'')
 +'<h2>'+L('之前的专注','Past blocks')+'</h2>'+(S.log.length?'<ol class="zb-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.n))+'</b><span>'+L(x.min+' 分钟 · 敲回 '+x.hit+' · 没忍住 '+x.lost+(x.top>=0?' · 最爱冒头：'+M[x.top].zh:''),x.min+' min · whacked '+x.hit+' · gave in '+x.lost+(x.top>=0?' · top mole: '+M[x.top].en:''))+'</span></li>'; }).join('')+'</ol>':'<p class="zb-note">'+L('还没有完成的专注。','No blocks finished yet.')+'</p>')+'</section></div>'
 +'<div class="zb-foot"><button class="zb-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="zb-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; arm(); }
document.addEventListener('submit',function(e){ if(e.target.id!=='ff') return; e.preventDefault();
 var n=$('#f-n').value.trim(),ms=$('#f-m').value.trim(),m=+ms; S.draft={n:n,m:ms};
 if(n.length<2) S.ferr=LL('写一下这段只做什么','Write the one task');
 else if(!ms||isNaN(m)||m<10||m>50||m%1) S.ferr=LL('分钟填 10–50 的整数','Minutes must be a whole number from 10 to 50');
 else if(S.cur) S.ferr=LL('先结束正在进行的这段','End the current block first');
 else { S.cur={n:n,min:m,hit:[],lost:[],endAt:Date.now()+m*60000}; S.ferr=null; S.draft=null; S.err=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var h=ev.target.closest('[data-m]');
 if(h&&S.cur){ var i=+h.dataset.m; S.cur.hit.push(i); S.up=i; S.err=null; save(); paint(); setTimeout(function(){ S.up=-1; paint(); },350); return; }
 var b=ev.target.closest('[data-act]'); if(!b) return; var a=b.dataset.act,c=S.cur;
 if(a==='lost'&&c){ var last=+$('#lost-m').value; c.lost.push(last); save(); paint(); return; }
 if(a==='end'&&c){finish();PX.toast(L('这段结束了','Block finished'));return;}
 if(a==='csv'){ var rows=[[L('事','Task'),L('分钟','Minutes'),L('敲回','Whacked'),L('没忍住','Gave in'),L('最爱冒头','Top mole')]]; S.log.forEach(function(x){ rows.push([tx(x.n),x.min,x.hit,x.lost,x.top>=0?T(M[x.top]):'']); }); PX.csv('moletap.csv',rows); return; }
 if(a==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('记录回到示例。','Records return to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.ferr=null; paint(); }); paint();
})();
