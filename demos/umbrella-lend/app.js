/* RainLend — a shop umbrella stand with 10 umbrellas. Lending takes a name, the last four digits of a phone and a ¥20 deposit
   (simulated); one umbrella per person at a time. Returns within 15 days refund the deposit; after 15 days the deposit
   is kept as the umbrella's price. The stand shows what is in. Fictional shop; no payment is taken. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var DEP=20,DAYS=15,N=10;
function seed(){ return {day:20,err:null,rerr:null,draft:null,
 out:[{u:3,n:LL('赵同学','Zhao'),ph:'2286',d:18},{u:7,n:LL('外卖小哥 老何','He (courier)'),ph:'0915',d:4}],
 log:[{u:1,n:LL('钱阿姨','Mrs Qian'),d:10,back:12,res:'ref'},{u:9,n:LL('路过的游客','Passing tourist'),d:2,back:null,res:'kept'}],lost:[9]}; }
var st=PX.store('rainlend',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function isOut(u){ return S.out.some(function(x){ return x.u===u; }); }
function free(){ var r=[]; for(var u=1;u<=N;u++) if(!isOut(u)&&S.lost.indexOf(u)<0) r.push(u); return r; }
function late(x){ return S.day-x.d>DAYS; }
function stand(){ var h='<svg viewBox="0 0 400 220" class="rd-svg" role="img" aria-label="'+L('伞架 '+free().length+' 把在架','Stand: '+free().length+' umbrellas in')+'"><rect x="20" y="150" width="360" height="56" rx="10" fill="#334155"/>';
 for(var u=1;u<=N;u++){ var x=40+(u-1)*35,o=isOut(u),l=S.lost.indexOf(u)>=0,c=['#1D4ED8','#DC2626','#16A34A','#F59E0B','#7C3AED'][u%5];
  h+=(o||l)?'<rect x="'+(x-8)+'" y="150" width="16" height="8" rx="2" fill="'+(l?'#64748B':'#94A3B8')+'"/>':'<path d="M'+x+' 40 L'+(x-11)+' 150 L'+(x+11)+' 150 Z" fill="'+c+'"/><line x1="'+x+'" y1="28" x2="'+x+'" y2="160" stroke="#18213A" stroke-width="3"/><path d="M'+x+' 160 q0 12 -8 12" stroke="#18213A" stroke-width="3" fill="none"/>'; }
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},lt=S.out.filter(late).length;
 $('#app').innerHTML=PX.ribbon(L('门店为虚构示例，押金只是模拟、不收真钱','A fictional shop; the deposit is simulated, no money is taken'))+'<div class="rd-wrap"><header class="rd-h"><h1>RainLend</h1><p>'+L('门口伞架放 10 把伞。借伞登记称呼、手机后四位，收 ¥20 押金，每人同时只能借一把；15 天内还回退押金，超过 15 天押金就当买下这把伞。伞架上直接看还剩几把。','Ten umbrellas on the stand by the door. Borrowing records a name, the last four phone digits and a ¥20 deposit, one umbrella per person at a time. Return within 15 days for a refund; after 15 days the deposit pays for the umbrella. The stand shows how many are left.')+'</p></header>'
 +'<div class="rd-kpi"><div><b>'+free().length+' / '+N+'</b><span>'+L('在架','On the stand')+'</span></div><div><b>'+S.out.length+'</b><span>'+L('借出中','Out')+'</span></div><div class="'+(lt?'bad':'')+'"><b>'+lt+'</b><span>'+L('超 15 天','Over 15 days')+'</span></div></div>'
 +'<div class="rd-main"><section class="rd-card">'+stand()+'<div class="rd-row"><b class="rd-day">'+L('第 '+S.day+' 天','Day '+S.day)+'</b><button class="rd-b o" data-act="day">'+L('过一天','Next day')+'</button><button class="rd-b o" data-act="wk">'+L('过一周','Next week')+'</button></div>'
 +'<h2>'+L('借出中','Out now')+'</h2>'+(S.out.length?'<ul class="rd-list">'+S.out.map(function(x){ var dd=S.day-x.d; return '<li class="'+(late(x)?'bad':'')+'"><b>'+L(x.u+' 号伞',' #'+x.u)+' · '+esc(tx(x.n))+' · '+x.ph+'</b><span>'+L('借了 '+dd+' 天'+(late(x)?'，押金已抵伞钱':''),'out '+dd+(dd===1?' day':' days')+(late(x)?', deposit kept':''))+'</span><button class="rd-b o" data-back="'+x.u+'">'+L('还回','Returned')+'</button></li>'; }).join('')+'</ul>':'<p class="rd-note">'+L('全部在架。','All umbrellas are in.')+'</p>')+(S.rerr?'<p class="rd-err" role="alert">'+T(S.rerr)+'</p>':'')+'</section>'
 +'<section class="rd-card"><h2>'+L('借一把伞','Lend an umbrella')+'</h2><form id="lf" class="rd-form" novalidate><div class="rd-two"><label>'+L('称呼','Name')+'<input id="l-n" maxlength="12" value="'+esc(dr.n||'')+'"></label><label>'+L('手机后四位','Last 4 phone digits')+'<input id="l-p" inputmode="numeric" maxlength="4" value="'+esc(dr.p||'')+'"></label></div><label class="rd-chk"><input type="checkbox" id="l-d"'+(dr.d?' checked':'')+'> '+L('已收 ¥'+DEP+' 押金（模拟）','¥'+DEP+' deposit taken (simulated)')+'</label><button class="rd-b">'+L('借出','Lend')+'</button></form>'+(S.err?'<p class="rd-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('借还记录','History')+'</h2>'+(S.log.length?'<ol class="rd-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+L(x.u+' 号伞',' #'+x.u)+' · '+esc(tx(x.n))+'</b><span>'+(x.res==='ref'?L('第 '+x.d+' 天借，第 '+x.back+' 天还，退押金','out day '+x.d+', back day '+x.back+', deposit refunded'):x.res==='late'?L('第 '+x.d+' 天借，第 '+x.back+' 天还，超期押金不退','out day '+x.d+', back day '+x.back+', late — deposit kept'):L('第 '+x.d+' 天借，没还，押金抵伞','out day '+x.d+', never returned — deposit kept'))+'</span></li>'; }).join('')+'</ol>':'<p class="rd-note">'+L('还没有记录。','No history yet.')+'</p>')+'</section></div>'
 +'<div class="rd-foot"><button class="rd-b o" data-act="csv">'+L('导出借还记录 CSV','Export history CSV')+'</button><button class="rd-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='lf') return; e.preventDefault();
 var n=$('#l-n').value.trim(),p=$('#l-p').value.trim(),d=$('#l-d').checked,f=free(); S.draft={n:n,p:p,d:d};
 if(n.length<1) S.err=LL('写一下称呼','Enter a name');
 else if(!/^\d{4}$/.test(p)) S.err=LL('手机后四位要 4 个数字','Enter exactly four digits');
 else if(S.out.some(function(x){ return x.ph===p; })) S.err=LL('尾号 '+p+' 还有一把没还','Phone ending '+p+' already has an umbrella out');
 else if(!d) S.err=LL('先收押金','Take the deposit first');
 else if(!f.length) S.err=LL('伞都借出去了','No umbrellas left');
 else { S.out.push({u:f[0],n:n,ph:p,d:S.day}); S.err=null; S.draft=null; PX.toast(L('借出 '+f[0]+' 号伞','Lent #'+f[0])); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-back]'); if(!b) return; var d=b.dataset;
 if(d.back){ var u=+d.back,x=S.out.filter(function(z){ return z.u===u; })[0]; S.out=S.out.filter(function(z){ return z.u!==u; }); S.log.push({u:u,n:x.n,d:x.d,back:S.day,res:late(x)?'late':'ref'}); PX.toast(late(x)?L('超期，押金不退','Late — deposit kept'):L('退押金 ¥'+DEP,'Refund ¥'+DEP)); save(); paint(); return; }
 if(d.act==='day'||d.act==='wk'){ S.day+=d.act==='day'?1:7; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('伞','Umbrella'),L('称呼','Name'),L('借出天','Out day'),L('还回天','Back day'),L('押金','Deposit')]]; S.log.forEach(function(x){ rows.push([x.u,tx(x.n),x.d,x.back==null?'':x.back,x.res==='ref'?L('已退','Refunded'):L('抵伞','Kept')]); }); S.out.forEach(function(x){ rows.push([x.u,tx(x.n),x.d,'',L('借出中','Out')]); }); PX.csv('rainlend-history.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('伞架和记录回到示例。','The stand and history return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.rerr=null; paint(); }); paint();
})();
