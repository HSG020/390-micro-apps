/* WipeSlip — an old-phone trade-in counter that will not take a phone until the data is wiped in order: backup
   confirmed, cloud account signed out (activation lock off), SIM and memory card removed, factory reset with
   "erase all data", and the phone boots to the setup screen. Then a posted grade price and a wipe receipt.
   Fictional shop; prices are simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var STEP=[LL('客户确认照片、通讯录已备份','Customer confirms photos and contacts are backed up'),LL('退出云账号，关闭激活锁','Cloud account signed out, activation lock off'),LL('取出 SIM 卡和存储卡','SIM and memory card removed'),LL('恢复出厂并勾选“清除全部数据”','Factory reset with "erase all data"'),LL('重启后停在开机设置页','Reboots to the setup screen')];
var GR={A:{n:LL('A 九成新','A like new'),p:620},B:{n:LL('B 有划痕','B scratched'),p:410},C:{n:LL('C 屏幕裂','C cracked screen'),p:150}};
function seed(){ return {cur:null,err:null,n:2041,log:[{no:'W-2039',m:LL('旧款安卓','Older Android'),g:'B'},{no:'W-2040',m:LL('旧款 iPhone','Older iPhone'),g:'A'}]}; }
var st=PX.store('wipeslip',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function phone(){ var k=S.cur?S.cur.k:0; return '<svg viewBox="0 0 200 220" class="xw-svg" role="img" aria-label="'+L('清除进度 '+k+' / 5','Wipe progress '+k+' of 5')+'"><rect width="200" height="220" fill="#E6F2EC"/><rect x="60" y="14" width="80" height="160" rx="14" fill="#0E241B"/><rect x="66" y="28" width="68" height="132" rx="6" fill="'+(k>=5?'#fff':'#1F3A2E')+'"/>'
 +(k>=5?'<text x="100" y="92" font-size="14" text-anchor="middle" fill="#0E241B">'+L('你好','Hello')+'</text>':'<rect x="74" y="140" width="52" height="8" rx="4" fill="#334B40"/><rect x="74" y="140" width="'+(52*k/5).toFixed(0)+'" height="8" rx="4" fill="#34D399"/>')
 +'<rect x="40" y="186" width="120" height="22" rx="11" fill="'+(k>=5?'#059669':'#C9DDD3')+'"/><text x="100" y="202" font-size="14" font-weight="700" text-anchor="middle" fill="'+(k>=5?'#fff':'#0E241B')+'">'+k+' / 5</text></svg>'; }
function paint(){ var c=S.cur;
 $('#app').innerHTML=PX.ribbon(L('回收门店和顾客均为虚构，报价只是模拟','Fictional shop and customers; quotes are simulated'))+'<div class="xw-wrap"><header class="xw-h"><h1>WipeSlip</h1><p>'+L('旧手机先清数据再收：确认备份、退出云账号、取出 SIM 和存储卡、恢复出厂并勾选清除全部数据、重启停在设置页，五步按顺序走完才报价。收下后开一张清除凭证给顾客。','Wipe first, then buy: confirm the backup, sign out of the cloud account, remove SIM and memory card, factory reset with erase-all, and see the setup screen — five steps in order before any quote. The customer gets a wipe receipt.')+'</p></header>'
 +'<div class="xw-kpi"><div><b>'+S.log.length+'</b><span>'+L('已回收','Taken in')+'</span></div><div><b>'+(c?c.k+' / 5':'—')+'</b><span>'+L('当前清除','Current wipe')+'</span></div><div><b>¥'+S.log.reduce(function(a,x){ return a+GR[x.g].p; },0)+'</b><span>'+L('已付（模拟）','Paid (simulated)')+'</span></div></div>'
 +'<div class="xw-main"><section class="xw-card">'+phone()+(c?'<ol class="xw-steps">'+STEP.map(function(s,i){ return '<li class="'+(i<c.k?'done':'')+'"><span>'+(i+1)+'. '+T(s)+'</span>'+(i===c.k?'<button class="xw-b o" data-act="step">'+L('完成','Done')+'</button>':'')+'</li>'; }).join('')+'</ol>':'<p class="xw-note">'+L('先登记一部手机。','Register a phone first.')+'</p>')+'</section>'
 +'<section class="xw-card"><h2>'+L('收机','Take in')+'</h2>'+(c?'<p class="xw-note"><b>'+esc(tx(c.m))+'</b></p><form id="qf" class="xw-form" novalidate><label>'+L('成色','Grade')+'<select id="q-g">'+Object.keys(GR).map(function(g){ return '<option value="'+g+'">'+T(GR[g].n)+' · ¥'+GR[g].p+'</option>'; }).join('')+'</select></label><button class="xw-b">'+L('报价收机，开凭证','Quote, buy and issue receipt')+'</button></form><button class="xw-lk" data-act="cancel">'+L('顾客不卖了','Customer changed mind')+'</button>':'<form id="pf" class="xw-form" novalidate><label>'+L('机型','Model')+'<input id="p-m" maxlength="24"></label><button class="xw-b o">'+L('登记，开始清除','Register and start wipe')+'</button></form>')+(S.err?'<p class="xw-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('清除凭证','Wipe receipts')+'</h2>'+(S.log.length?'<ol class="xw-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+x.no+' · '+esc(tx(x.m))+'</b><span>'+L('五步清除完成 · '+T(GR[x.g].n)+' · ¥'+GR[x.g].p+'（模拟）','five-step wipe done · '+T(GR[x.g].n)+' · ¥'+GR[x.g].p+' (simulated)')+'</span></li>'; }).join('')+'</ol>':'<p class="xw-note">'+L('还没有凭证。','No receipts yet.')+'</p>')+'</section></div>'
 +'<div class="xw-foot"><button class="xw-b o" data-act="csv">'+L('导出凭证 CSV','Export receipts CSV')+'</button><button class="xw-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='pf'&&id!=='qf') return; e.preventDefault();
 if(id==='pf'){ var m=$('#p-m').value.trim(); if(!m) S.err=LL('请填机型','Enter the model'); else { S.cur={m:m,k:0}; S.err=null; } save(); paint(); return; }
 if(S.cur.k<5){ S.err=LL('五步清除没做完，不能报价（还差 '+(5-S.cur.k)+' 步）','The five-step wipe is not finished; '+(5-S.cur.k)+' to go'); save(); paint(); return; }
 var g=$('#q-g').value,no='W-'+S.n; S.n++; S.log.push({no:no,m:S.cur.m,g:g}); S.cur=null; S.err=null; save(); paint(); PX.toast(L('凭证 '+no+' 已开','Receipt '+no+' issued')); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='step'){ S.cur.k++; S.err=null; save(); paint(); return; }
 if(d.act==='cancel'){ PX.confirm(L('退还手机？','Return the phone?'),L('“'+esc(tx(S.cur.m))+'”退给顾客，不收机。','"'+esc(tx(S.cur.m))+'" goes back to the customer.'),L('退还','Return'),function(){ S.cur=null; S.err=null; save(); paint(); }); return; }
 if(d.act==='csv'){ var rows=[[L('凭证号','Receipt'),L('机型','Model'),L('成色','Grade'),L('价格（模拟）','Price (simulated)')]]; S.log.forEach(function(x){ rows.push([x.no,tx(x.m),T(GR[x.g].n),GR[x.g].p]); }); PX.csv('wipeslip-receipts.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('凭证回到示例。','Receipts return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
