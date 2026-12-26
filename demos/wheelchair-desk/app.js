/* WheelDesk — the hospital help-desk wheelchair register, for people who cannot or will not use a scan-to-rent app. Twelve
   chairs over three points (outpatients, A&E, wards). Lending records the patient or companion, the last four phone digits,
   the point, and either a ¥200 deposit (simulated) or the last four ID digits instead of a deposit. A chair can be returned
   at any point and the deposit is refunded on the spot; nothing waits in an app to be withdrawn. The evening count compares
   chairs on the racks with the register and flags the missing ones. Fictional hospital. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var PT={op:LL('门诊大厅','Outpatients'),ae:LL('急诊入口','A&E entrance'),wd:LL('住院楼','Ward block')},DEP=200;
function seed(){ var c={}; for(var i=1;i<=12;i++) c[i]=i<=5?'op':i<=8?'ae':'wd'; c[4]='out'; c[10]='out';
 return {err:null,cerr:null,draft:null,h:10,ch:c,count:null,
 out:[{c:4,n:LL('李大爷家属','Mr Li\'s son'),ph:'3307',dep:'cash',h:9,from:'op'},{c:10,n:LL('王阿姨','Mrs Wang'),ph:'8812',dep:'id',h:8,from:'wd'}],
 log:[{c:2,n:LL('赵叔','Mr Zhao'),from:'op',to:'wd',dep:'cash',a:8,b:9}]}; }
var st=PX.store('wheeldesk',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function at(p){ var r=[]; for(var k in S.ch) if(S.ch[k]===p) r.push(+k); return r; }
function hh(h){ return (h>=24?L('第 '+(Math.floor(h/24)+1)+' 天 ','Day '+(Math.floor(h/24)+1)+' '):'')+String(h%24).padStart(2,'0')+':00'; }
function map(){ var h='<svg viewBox="0 0 400 190" class="wk-svg" role="img" aria-label="'+L('三个借用点的轮椅','Wheelchairs at three points')+'"><rect width="400" height="190" fill="#E5EFF6"/>';
 ['op','ae','wd'].forEach(function(p,i){ var x=20+i*128,n=at(p).length; h+='<rect x="'+x+'" y="20" width="116" height="150" rx="12" fill="#fff" stroke="#102A3A" stroke-width="2"/><text x="'+(x+58)+'" y="44" font-size="14" text-anchor="middle" fill="#102A3A">'+T(PT[p])+'</text>';
  for(var j=0;j<n;j++){ var cx=x+22+(j%3)*36,cy=72+Math.floor(j/3)*44; h+='<circle cx="'+cx+'" cy="'+(cy+18)+'" r="12" fill="none" stroke="#0369A1" stroke-width="4"/><path d="M'+(cx-8)+' '+(cy-6)+' L'+(cx-8)+' '+(cy+10)+' L'+(cx+10)+' '+(cy+10)+'" stroke="#0369A1" stroke-width="4" fill="none"/>'; }
  h+='<text x="'+(x+58)+'" y="160" font-size="15" font-weight="700" text-anchor="middle" fill="#102A3A">'+L(n+' 辆',n+(n===1?' chair':' chairs'))+'</text>'; });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},miss=S.count?S.count.miss.length:0;
 $('#app').innerHTML=PX.ribbon(L('医院为虚构示例，押金只是模拟、不收真钱','A fictional hospital; deposits are simulated, no money is taken'))+'<div class="wk-wrap"><header class="wk-h"><h1>WheelDesk</h1><p>'+L('咨询台的人工借轮椅登记，给不会扫码的老人兜底。12 辆轮椅分在门诊、急诊、住院三个点；借用登记称呼、手机后四位，交 ¥200 押金（模拟）或登记证件后四位免押；任一点都能还，还车当场退押金，不用再去小程序提现；晚上清点，借出超 8 小时没还的标出来。','A help-desk wheelchair register, a fallback for patients who cannot use scan-to-rent. Twelve chairs across outpatients, A&E and the wards; lending records a name, the last four phone digits and either a ¥200 deposit (simulated) or the last four ID digits instead. Return at any point and the deposit is refunded on the spot, with nothing left to withdraw in an app. The evening count flags chairs out for more than 8 hours.')+'</p></header>'
 +'<div class="wk-kpi"><div><b>'+(12-S.out.length)+' / 12</b><span>'+L('在点位','At the points')+'</span></div><div><b>'+S.out.length+'</b><span>'+L('借出中','Out')+'</span></div><div class="'+(miss?'bad':'')+'"><b>'+(S.count?miss:'—')+'</b><span>'+L('清点超时未还','Overdue at count')+'</span></div></div>'
 +'<div class="wk-main"><section class="wk-card">'+map()+'<div class="wk-row"><b>'+L('现在 ','Now ')+hh(S.h)+'</b><button class="wk-b o" data-act="hr">'+L('过 1 小时','Plus 1 hour')+'</button><button class="wk-b o" data-act="count">'+L('晚间清点','Evening count')+'</button></div>'
 +(S.count?(miss?'<p class="wk-flags" role="alert">'+L('借出超 8 小时还没还：','Out over 8 hours and not back: ')+S.count.miss.map(function(c){ return L(c+' 号','#'+c); }).join(L('、',', '))+'</p>':'<p class="wk-ok">'+L('清点相符：点位 '+(12-S.out.length)+' + 借出 '+S.out.length+' = 12，没有超时','Count matches: '+(12-S.out.length)+' on racks + '+S.out.length+' out = 12, none overdue')+'</p>'):'')
 +'<h2>'+L('借出中','Out now')+'</h2>'+(S.out.length?'<ul class="wk-list">'+S.out.map(function(x){ return '<li><b>'+L(x.c+' 号','#'+x.c)+' · '+esc(tx(x.n))+' · '+x.ph+'</b><span>'+L(hh(x.h)+' 借 · '+(x.dep==='cash'?'押金 ¥'+DEP:'证件免押'),'out '+hh(x.h)+' · '+(x.dep==='cash'?'¥'+DEP+' deposit':'ID instead of deposit'))+'</span><select data-to="'+x.c+'" aria-label="'+L('还到哪个点','Return point')+'">'+Object.keys(PT).map(function(p){ return '<option value="'+p+'">'+T(PT[p])+'</option>'; }).join('')+'</select><button class="wk-b o" data-back="'+x.c+'">'+L('还车','Return')+'</button></li>'; }).join('')+'</ul>':'<p class="wk-note">'+L('全部在点位。','Every chair is in.')+'</p>')+'</section>'
 +'<section class="wk-card"><h2>'+L('借一辆','Lend a chair')+'</h2><form id="lf" class="wk-form" novalidate><div class="wk-two"><label>'+L('患者或家属称呼','Patient or companion')+'<input id="l-n" maxlength="12" value="'+esc(dr.n||'')+'"></label><label>'+L('手机后四位','Last 4 phone digits')+'<input id="l-p" inputmode="numeric" maxlength="4" value="'+esc(dr.p||'')+'"></label></div><div class="wk-two"><label>'+L('借用点','Point')+'<select id="l-at">'+Object.keys(PT).map(function(p){ return '<option value="'+p+'"'+(dr.at===p?' selected':'')+'>'+T(PT[p])+' ('+at(p).length+')</option>'; }).join('')+'</select></label><label>'+L('押金方式','Deposit')+'<select id="l-d"><option value="cash"'+(dr.d==='cash'?' selected':'')+'>'+L('押金 ¥'+DEP+'（模拟）','¥'+DEP+' deposit (simulated)')+'</option><option value="id"'+(dr.d==='id'?' selected':'')+'>'+L('证件后四位免押','ID digits, no deposit')+'</option></select></label></div><label>'+L('证件后四位（免押时填）','Last 4 ID digits (if no deposit)')+'<input id="l-i" maxlength="4" value="'+esc(dr.i||'')+'"></label><button class="wk-b">'+L('借出','Lend')+'</button></form>'+(S.err?'<p class="wk-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('借还记录','History')+'</h2>'+(S.log.length?'<ol class="wk-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+L(x.c+' 号','#'+x.c)+' · '+esc(tx(x.n))+'</b><span>'+T(PT[x.from])+' '+hh(x.a)+' → '+T(PT[x.to])+' '+hh(x.b)+' · '+(x.dep==='cash'?L('当场退押 ¥'+DEP,'¥'+DEP+' refunded on the spot'):L('免押','no deposit'))+'</span></li>'; }).join('')+'</ol>':'<p class="wk-note">'+L('还没有记录。','No history yet.')+'</p>')+'</section></div>'
 +'<div class="wk-foot"><button class="wk-b o" data-act="csv">'+L('导出借还记录 CSV','Export history CSV')+'</button><button class="wk-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='lf') return; e.preventDefault();
 var n=$('#l-n').value.trim(),p=$('#l-p').value.trim(),a=$('#l-at').value,d=$('#l-d').value,i=$('#l-i').value.trim(),free=at(a); S.draft={n:n,p:p,at:a,d:d,i:i};
 if(n.length<1) S.err=LL('写一下称呼','Enter a name');
 else if(!/^\d{4}$/.test(p)) S.err=LL('手机后四位要 4 个数字','Enter exactly four phone digits');
 else if(S.out.some(function(x){ return x.ph===p; })) S.err=LL('尾号 '+p+' 还有一辆没还','Phone ending '+p+' already has a chair out');
 else if(d==='id'&&!/^[0-9]{3}[0-9Xx]$/.test(i)) S.err=LL('免押要填证件后四位','No-deposit lending needs the last four ID digits');
 else if(!free.length) S.err=LL(T(PT[a])+'没有轮椅了，请到其他点',PT[a].en+' has no chairs left; try another point');
 else { var c=free[0]; S.ch[c]='out'; S.out.push({c:c,n:n,ph:p,dep:d,id4:d==='id'?i.toUpperCase():'',h:S.h,from:a}); S.err=null; S.draft=null; PX.toast(L('借出 '+c+' 号','Lent #'+c)); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-back]'); if(!b) return; var d=b.dataset;
 if(d.back){ var c=+d.back,x=S.out.filter(function(z){ return z.c===c; })[0],to=document.querySelector('[data-to="'+c+'"]').value; S.out=S.out.filter(function(z){ return z.c!==c; }); S.ch[c]=to; S.log.push({c:c,n:x.n,from:x.from||'op',to:to,dep:x.dep,id4:x.id4||'',a:x.h,b:S.h}); S.count=null; PX.toast(x.dep==='cash'?L('已当场退押 ¥'+DEP+'（模拟）','¥'+DEP+' refunded on the spot (simulated)'):L('已还车','Returned')); save(); paint(); return; }
 if(d.act==='hr'){ S.h+=1; S.count=null; save(); paint(); return; }
 if(d.act==='count'){ var miss=[]; for(var k in S.ch) if(S.ch[k]==='out'&&!S.out.some(function(z){ return z.c===+k; })) miss.push(+k);
  var late=S.out.filter(function(z){ return S.h-z.h>8; }).map(function(z){ return z.c; }); S.count={miss:miss.concat(late)}; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('轮椅','Chair'),L('称呼','Name'),L('借出','From'),L('借出时间','Out'),L('还到','Returned to'),L('还车时间','Back'),L('押金','Deposit'),L('证件后四位','Last 4 ID digits')]]; S.log.forEach(function(x){ rows.push([x.c,tx(x.n),T(PT[x.from]),hh(x.a),T(PT[x.to]),hh(x.b),x.dep==='cash'?L('已退 ¥'+DEP,'¥'+DEP+' refunded'):L('免押','None'),x.id4||'']); }); S.out.forEach(function(x){ rows.push([x.c,tx(x.n),T(PT[x.from||'op']),hh(x.h),'','',L('借出中','Out'),x.id4||'']); }); PX.csv('wheeldesk-history.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('轮椅和记录回到示例。','Chairs and history return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
