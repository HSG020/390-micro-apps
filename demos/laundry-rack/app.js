/* RackReady — a dry cleaner's motorised garment rack. Each hook holds a ticketed item; intake hangs it, the
   counter finds it by ticket number and the rack rotates it to the front. Items finished more than 30 days ago
   turn amber (call the customer), over 90 days red (storage notice). Fictional shop and customers; no SMS is sent. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,HOOKS=24;
var IT={shirt:{n:LL('衬衫','Shirt'),p:15,c:'#90CAF9'},suit:{n:LL('西装','Suit'),p:45,c:'#37474F'},coat:{n:LL('大衣','Coat'),p:60,c:'#8D6E63'},down:{n:LL('羽绒服','Down jacket'),p:50,c:'#EF5350'},dress:{n:LL('连衣裙','Dress'),p:35,c:'#BA68C8'}};
function seed(){ return {day:0,err:null,draft:null,front:0,found:null,
 g:[{tk:'A101',who:LL('陈女士','Ms Chen'),ph:'3321',k:'coat',h:0,st:'ready',d:-95},{tk:'A117',who:LL('刘先生','Mr Liu'),ph:'0912',k:'suit',h:3,st:'ready',d:-41},{tk:'A130',who:LL('王同学','Wang'),ph:'7788',k:'down',h:5,st:'wash',d:-2},{tk:'A131',who:LL('赵阿姨','Mrs Zhao'),ph:'5150',k:'shirt',h:6,st:'ready',d:-6},{tk:'A132',who:LL('赵阿姨','Mrs Zhao'),ph:'5150',k:'shirt',h:7,st:'ready',d:-6},{tk:'A140',who:LL('周小姐','Ms Zhou'),ph:'2046',k:'dress',h:10,st:'wash',d:-1}],
 log:[{ev:'out',tk:'A099',d:-1}],next:141}; }
var st=PX.store('rackready',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function age(x){ return S.day-x.d; }
function lvl(x){ if(x.st!=='ready') return 'wash'; var a=age(x); return a>90?'red':a>30?'amb':'ok'; }
function at(h){ return S.g.filter(function(x){ return x.h===h; })[0]; }
function free(){ for(var i=0;i<HOOKS;i++) if(!at(i)) return i; return -1; }
function rack(){ var n=window.matchMedia('(max-width:640px)').matches?5:12,out='',W=n*72+16;
 for(var i=0;i<n;i++){ var h=(S.front+i)%HOOKS,x=at(h),cx=40+i*72;
  out+='<g class="lj-hook'+(S.found&&x&&x.tk===S.found?' hit':'')+'"><line x1="'+cx+'" y1="30" x2="'+cx+'" y2="52" stroke="#555" stroke-width="3"/><text x="'+cx+'" y="24" text-anchor="middle" class="lj-hn">'+(h+1)+'</text>'
   +(x?'<path d="M'+(cx-26)+' 70 L'+cx+' 54 L'+(cx+26)+' 70 L'+(cx+22)+' 168 L'+(cx-22)+' 168 Z" fill="'+IT[x.k].c+'" stroke="#263238" stroke-width="2"/><rect x="'+(cx-30)+'" y="140" width="60" height="26" rx="4" class="lj-tag '+lvl(x)+'"/><text x="'+cx+'" y="160" text-anchor="middle" class="lj-tk">'+x.tk+'</text>':'')+'</g>'; }
 return '<svg viewBox="0 0 '+W+' 190" class="lj-svg" role="img" aria-label="'+L('衣架前面的挂钩','Front hooks of the rack')+'"><rect x="0" y="26" width="'+W+'" height="6" rx="3" fill="#263238"/>'+out+'</svg>'; }
function paint(){ var dr=S.draft||{},rd=S.g.filter(function(x){ return x.st==='ready'; }),am=S.g.filter(function(x){ return lvl(x)==='amb'; }).length,rr=S.g.filter(function(x){ return lvl(x)==='red'; }).length,f=S.found&&S.g.filter(function(x){ return x.tk===S.found; })[0];
 $('#app').innerHTML=PX.ribbon(L('门店与顾客为虚构示例；不会发送短信或电话','Shop and customers are fictional; no SMS or calls are made'))+'<div class="lj-wrap"><header class="lj-h"><h1>RackReady</h1><p>'+L('洗好的衣服挂满一整排，顾客来取时翻半天；有的衣服一挂就是几个月。输票号转到面前，超 30 天的变黄提醒打电话，超 90 天变红','The rack is full of finished garments and finding one takes ages, while some hang for months. Type the ticket and the rack turns it to the front; over 30 days turns amber (call them), over 90 days red')+'</p></header>'
 +'<div class="lj-kpi"><div><b>'+S.g.length+' / '+HOOKS+'</b><span>'+L('挂钩占用','Hooks in use')+'</span></div><div><b>'+rd.length+'</b><span>'+L('洗好待取','Ready for pickup')+'</span></div><div class="'+(am?'amb':'')+'"><b>'+am+'</b><span>'+L('超 30 天','Over 30 days')+'</span></div><div class="'+(rr?'red':'')+'"><b>'+rr+'</b><span>'+L('超 90 天','Over 90 days')+'</span></div></div>'
 +'<section class="lj-rackbox"><div class="lj-rh"><b>'+L('第 '+S.day+' 天','Day '+S.day)+'</b><span>'+L('当前最前面是 '+(S.front+1)+' 号钩','Hook '+(S.front+1)+' is at the front')+'</span><button class="lj-b o" data-act="rot">'+L('转一格','Rotate one')+'</button><button class="lj-b o" data-act="day">'+L('过一天','Next day')+'</button></div><div class="lj-rail">'+rack()+'</div><p class="lj-leg"><i class="wash"></i>'+L('在洗','Washing')+' <i class="ok"></i>'+L('待取','Ready')+' <i class="amb"></i>'+L('超 30 天','30+ days')+' <i class="red"></i>'+L('超 90 天','90+ days')+'</p></section>'
 +'<div class="lj-main"><section class="lj-card"><h2>'+L('取衣','Pickup')+'</h2><form id="ff" class="lj-form lj-inl" novalidate><input id="f-t" maxlength="5" value="'+esc(dr.t||'')+'" placeholder="A131" aria-label="'+L('票号','Ticket')+'"><button class="lj-b">'+L('转到面前','Bring it round')+'</button></form>'+(S.ferr?'<p class="lj-err" role="alert">'+T(S.ferr)+'</p>':'')
 +(f?'<div class="lj-found"><b>'+f.tk+' · '+T(IT[f.k].n)+'</b><span>'+esc(tx(f.who))+' · '+L('尾号 ','ends ')+f.ph+'</span><span>'+(f.st==='ready'?L('洗好 '+age(f)+' 天','Ready '+age(f)+' days'):L('还在洗','Still washing'))+'</span>'+(f.st==='ready'?'<button class="lj-b" data-out="'+f.tk+'">'+L('交给顾客','Hand over')+'</button>':'<button class="lj-b o" data-done="'+f.tk+'">'+L('洗好了，挂上','Finished, hang it')+'</button>')+'</div>':'')+'</section>'
 +'<section class="lj-card"><h2>'+L('收衣上架','Take in')+'</h2><form id="nf" class="lj-form" novalidate><div class="lj-2"><label>'+L('顾客','Customer')+'<input id="n-w" maxlength="10" value="'+esc(dr.w||'')+'"></label><label>'+L('手机尾号','Phone last 4')+'<input id="n-p" inputmode="numeric" maxlength="4" value="'+esc(dr.p||'')+'"></label></div><label>'+L('衣物','Item')+'<select id="n-k">'+Object.keys(IT).map(function(k){ return '<option value="'+k+'"'+((dr.k||'shirt')===k?' selected':'')+'>'+T(IT[k].n)+' · ¥'+IT[k].p+'</option>'; }).join('')+'</select></label><button class="lj-b">'+L('开票挂钩','Ticket and hang')+'</button></form>'+(S.err?'<p class="lj-err" role="alert">'+T(S.err)+'</p>':'')+'</section></div>'
 +'<section class="lj-card"><h2>'+L('该打电话的','To call')+'</h2>'+(S.g.filter(function(x){ return lvl(x)==='amb'||lvl(x)==='red'; }).length?'<ul class="lj-list">'+S.g.filter(function(x){ return lvl(x)==='amb'||lvl(x)==='red'; }).sort(function(a,b){ return a.d-b.d; }).map(function(x){ return '<li class="'+lvl(x)+'"><b>'+x.tk+'</b><span>'+esc(tx(x.who))+' · '+L('尾号 ','ends ')+x.ph+' · '+T(IT[x.k].n)+'</span><small>'+L(age(x)+' 天',age(x)+' days')+(lvl(x)==='red'?L(' · 发保管通知',' · send storage notice'):'')+'</small></li>'; }).join('')+'</ul>':'<p class="lj-empty">'+L('没有超期的衣服。','Nothing overdue.')+'</p>')+'</section>'
 +'<div class="lj-foot"><button class="lj-b o" data-act="csv">'+L('导出在架清单 CSV','Export rack list CSV')+'</button><button class="lj-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='ff'&&id!=='nf') return; e.preventDefault();
 if(id==='ff'){ var t=$('#f-t').value.trim().toUpperCase(),x=S.g.filter(function(y){ return y.tk===t; })[0]; S.draft={t:t}; S.found=null;
  if(!/^A\d{3}$/.test(t)) S.ferr=LL('票号是 A 加三位数字','Tickets are A plus three digits');
  else if(!x) S.ferr=LL('架上没有这张票，可能已经取走','No such ticket on the rack — maybe already collected');
  else { S.ferr=null; S.found=t; S.front=x.h; S.draft=null; save(); paint(); var g=document.querySelector('.lj-hook.hit'); if(g) g.classList.add('pop'); return; } }
 else { var w=$('#n-w').value.trim(),p=$('#n-p').value.trim(),k=$('#n-k').value,h=free(); S.draft={w:w,p:p,k:k};
  if(w.length<1) S.err=LL('写一下顾客称呼','Enter the customer name');
  else if(!/^\d{4}$/.test(p)) S.err=LL('手机尾号填 4 位数字','Phone ending must be 4 digits');
  else if(h<0) S.err=LL('挂钩满了，先让顾客取走一些','The rack is full — clear some pickups first');
  else { var tk='A'+S.next++; S.g.push({tk:tk,who:w,ph:p,k:k,h:h,st:'wash',d:S.day}); S.err=null; S.draft=null; S.found=tk; S.front=h; PX.toast(L('票号 '+tk+'，挂在 '+(h+1)+' 号钩','Ticket '+tk+', hook '+(h+1))); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-out],[data-done],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.out){ var x=S.g.filter(function(y){ return y.tk===d.out; })[0]; S.g=S.g.filter(function(y){ return y!==x; }); S.log.push({ev:'out',tk:x.tk,d:S.day}); S.found=null; save(); paint(); PX.toast(L(x.tk+' 已取走',x.tk+' collected')); return; }
 if(d.done){ var y=S.g.filter(function(z){ return z.tk===d.done; })[0]; y.st='ready'; y.d=S.day; save(); paint(); return; }
 if(d.act==='rot'){ S.front=(S.front+1)%HOOKS; save(); paint(); return; }
 if(d.act==='day'){ S.day++; S.g.forEach(function(x){ if(x.st==='wash'&&S.day-x.d>=2){ x.st='ready'; x.d=S.day; } }); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('票号','Ticket'),L('挂钩','Hook'),L('顾客','Customer'),L('尾号','Phone end'),L('衣物','Item'),L('金额','Price'),L('状态','Status'),L('天数','Days')]]; S.g.forEach(function(x){ rows.push([x.tk,x.h+1,tx(x.who),x.ph,T(IT[x.k].n),IT[x.k].p,x.st==='ready'?L('待取','Ready'):L('在洗','Washing'),x.st==='ready'?age(x):'']); }); PX.csv('rackready-rack.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('衣架回到示例状态。','The rack returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.ferr=null; paint(); }); paint();
})();
