/* LockGate — print jobs as boats on a canal with five lock gates: quote approved, artwork approved, deposit in, production done, delivered. Each gate is opened on its own terms: the quote gate takes the client's OK, the artwork gate needs a proof version marked approved (proofs can be rejected with a note and re-sent as v2, v3…), the deposit gate needs at least 30% of the quote recorded, production and delivery are ticked. The boat only floats past consecutive open gates, so every job says exactly what it is waiting on; a gate opened out of order (say production before artwork) is flagged as a risk. Count of jobs held at each gate, new jobs with validation, CSV. Jobs and clients are fictional; deposits are recorded only. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var G=['quote','art','dep','prod','deliv'];
function GN(k){ return {quote:L('报价确认','Quote approved'),art:L('稿件定稿','Artwork approved'),dep:L('定金到账','Deposit in'),prod:L('生产完成','Production done'),deliv:L('已交付','Delivered')}[k]; }
function J(id,c,w,q,quote,o,proofs,paid){ return {id:id,c:c,w:w,q:q,quote:quote,o:o,proofs:proofs,paid:paid}; }
function seed(){ return {err:null,filter:'',sel:'j2',jobs:[
 J('j1',{zh:'青禾咖啡',en:'Qinghe Coffee'},{zh:'菜单折页 A4',en:'A4 folded menu'},500,1800,{quote:1,art:1,dep:1,prod:1,deliv:0},[{v:1,s:'rej',n:{zh:'Logo 要换新版',en:'Use the new logo'}},{v:2,s:'ok'}],900),
 J('j2',{zh:'春山书店',en:'Chunshan Books'},{zh:'活动海报 A2',en:'A2 event poster'},80,960,{quote:1,art:0,dep:1,prod:0,deliv:0},[{v:1,s:'rej',n:{zh:'日期写错了',en:'The date is wrong'}},{v:2,s:'wait'}],400),
 J('j3',{zh:'小满瑜伽',en:'Xiaoman Yoga'},{zh:'会员卡 PVC',en:'PVC membership cards'},1000,2600,{quote:1,art:1,dep:0,prod:1,deliv:0},[{v:1,s:'ok'}],0),
 J('j4',{zh:'北巷面馆',en:'North Lane Noodles'},{zh:'外卖贴纸',en:'Takeaway stickers'},3000,720,{quote:0,art:0,dep:0,prod:0,deliv:0},[],0),
 J('j5',{zh:'拾光婚礼',en:'Shiguang Weddings'},{zh:'请柬 + 信封',en:'Invitations + envelopes'},150,2250,{quote:1,art:1,dep:1,prod:1,deliv:1},[{v:1,s:'ok'}],2250)]}; }
var st=PX.store('lockgate',seed,1),S=st.s; function save(){ st.save(); }
function yen(n){ return '¥'+Number(n).toLocaleString('en-US'); }
function deposit(j){return Math.ceil(j.quote*30-1e-8)/100;}
function canOpen(j,k){ if(k==='art') return j.proofs.some(function(p){return p.s==='ok';}); if(k==='dep') return j.paid>=deposit(j); return true; }
function at(j){ for(var i=0;i<G.length;i++) if(!j.o[G[i]]) return i; return G.length; }
function risks(j){ var a=at(j),r=[]; for(var i=a+1;i<G.length;i++) if(j.o[G[i]]) r.push(G[i]); return r; }
function why(j){ var a=at(j); if(a>=G.length) return L('已经驶出最后一道闸','Through the last gate');
 var k=G[a]; return L('卡在「','Held at “')+GN(k)+L('」：','”: ')+({quote:L('等客户确认报价','waiting for the client to approve the quote'),art:j.proofs.length?(j.proofs[j.proofs.length-1].s==='wait'?L('第 '+j.proofs.length+' 版校样待客户确认','proof v'+j.proofs.length+' is with the client'):j.proofs[j.proofs.length-1].s==='rej'?L('上一版被退回，需要出新校样','last proof was rejected; send a new one'):L('校样已通过，可以开闸','proof approved; the gate can open')):L('还没发校样','no proof sent yet'),dep:j.paid>=deposit(j)?L('定金够了，可以开闸','deposit is enough; the gate can open'):L('定金还差 ','deposit short by ')+yen(Math.max(0,Math.round((deposit(j)-j.paid)*100)/100)),prod:L('等车间做完','waiting on the press'),deliv:L('等送货或自提','waiting for delivery or pickup')})[k]; }
function errText(){ return {art:L('要先有一版校样被客户通过','A proof must be approved by the client first'),dep:L('定金不足报价的 30%','Deposit is below 30% of the quote'),client:L('请填写客户','Enter the client'),qty:L('数量要是正整数','Quantity must be a whole number above 0'),quote:L('报价要大于 0','Quote must be above 0'),pay:L('金额要大于 0 且不超过未付款','Amount must be above 0 and no more than what’s unpaid')}[S.err]||''; }
function canal(j){ var a=at(j),rk=risks(j);
 return '<button class="pl-job'+(S.sel===j.id?' sel':'')+'" data-sel="'+j.id+'"><div class="pl-hd"><b>'+PX.esc(tx(j.c))+'</b><span>'+PX.esc(tx(j.w))+' · '+j.q+L(' 份',' pcs')+' · '+yen(j.quote)+'</span></div><div class="pl-canal">'+G.map(function(k,i){ return '<div class="pl-pool'+(i<=a?' wet':'')+'">'+(i===a||(a===G.length&&i===G.length-1)?'<i class="pl-boat" aria-hidden="true"></i>':'')+'</div><div class="pl-gate'+(j.o[k]?' open':'')+(rk.indexOf(k)>=0?' risk':'')+'"><span>'+GN(k)+'</span></div>'; }).join('')+'<div class="pl-pool sea'+(a>=G.length?' wet':'')+'"></div></div><p class="pl-why'+(a>=G.length?' ok':'')+'">'+why(j)+(rk.length?' <em>'+L('⚠ 越闸风险：','⚠ Out of order: ')+rk.map(GN).join(L('、',', '))+'</em>':'')+'</p></button>'; }
function paint(){ var cnt={}; G.concat(['out']).forEach(function(k){cnt[k]=0;}); S.jobs.forEach(function(j){ var a=at(j); cnt[a>=G.length?'out':G[a]]++; });
 var list=S.jobs.filter(function(j){ if(!S.filter) return true; var a=at(j); return (a>=G.length?'out':G[a])===S.filter; });
 var j=S.jobs.filter(function(x){return x.id===S.sel;})[0];
 var side=j?'<h2>'+PX.esc(tx(j.c))+'</h2><div class="pl-gates">'+G.map(function(k){ return '<label class="pl-sw"><input type="checkbox" data-gate="'+k+'"'+(j.o[k]?' checked':'')+'><span>'+GN(k)+'</span></label>'; }).join('')+'</div>'
  +'<h3>'+L('校样','Proofs')+'</h3>'+(j.proofs.length?'<ol class="pl-pf">'+j.proofs.map(function(p){ return '<li class="'+p.s+'">v'+p.v+' · '+({ok:L('已通过','approved'),rej:L('退回','rejected'),wait:L('待确认','awaiting client')})[p.s]+(p.n?' — '+PX.esc(tx(p.n)):'')+'</li>'; }).join('')+'</ol>':'<p class="pl-mut">'+L('还没发过校样。','No proofs sent yet.')+'</p>')
  +'<div class="pl-btns">'+(j.proofs.length&&j.proofs[j.proofs.length-1].s==='wait'?'<button class="pl-b" data-act="pok">'+L('客户通过','Client approves')+'</button><button class="pl-b o" data-act="prej">'+L('客户退回','Client rejects')+'</button>':'<button class="pl-b o" data-act="psend"'+(j.proofs.some(function(p){return p.s==='ok';})?' disabled':'')+'>'+L('发新一版校样（模拟）','Send new proof (simulated)')+'</button>')+'</div>'
  +'<h3>'+L('收款','Payments')+'</h3><p class="pl-mut">'+L('已收 ','Received ')+yen(j.paid)+' / '+yen(j.quote)+L('（定金线 ',' (deposit line ')+yen(deposit(j))+L('）',')')+'</p>'+(j.paid<j.quote?'<div class="pl-row"><input id="pA" inputmode="numeric" value="'+Math.max(0,Math.max(0,Math.round((deposit(j)-j.paid)*100)/100))+'" aria-label="'+L('金额','Amount')+'"><button class="pl-b o" data-act="pay">'+L('记一笔（演示）','Record (demo)')+'</button></div>':'')
  +'<button class="pl-b x" data-act="del">'+L('删除这单','Delete this job')+'</button>':'<p class="pl-mut">'+L('点左边一单查看闸门。','Pick a job to work its gates.')+'</p>';
 $('#app').innerHTML=PX.ribbon(L('演示：印单和客户虚构，校样发送与收款均为模拟','Demo: fictional jobs and clients; sending proofs and payments are simulated'))
 +'<div class="pl-w"><header><h1>LockGate</h1><span>'+L('印刷单的五道闸：哪一道没开，船就停在哪','Five lock gates per print job: the boat waits at the first one still shut')+'</span></header>'
 +'<div class="pl-flt"><button class="pl-chip'+(!S.filter?' on':'')+'" data-f="">'+L('全部 ','All ')+S.jobs.length+'</button>'+G.map(function(k){ return '<button class="pl-chip'+(S.filter===k?' on':'')+'" data-f="'+k+'">'+L('卡在','At ')+GN(k)+' '+cnt[k]+'</button>'; }).join('')+'<button class="pl-chip'+(S.filter==='out'?' on':'')+'" data-f="out">'+L('已完成 ','Done ')+cnt.out+'</button></div>'
 +'<div class="pl-g"><section class="pl-list">'+(list.length?list.map(canal).join(''):'<p class="pl-empty">'+(S.jobs.length?L('这道闸前没有船。','No jobs held at this gate.'):L('还没有印单，在右下角新建。','No jobs yet; create one on the right.'))+'</p>')+'</section>'
 +'<aside class="pl-side">'+(S.err?'<p class="pl-err" role="alert">'+errText()+'</p>':'')+side+'<hr><h3>'+L('新印单','New job')+'</h3><input id="nC" maxlength="20" placeholder="'+L('客户','Client')+'"><input id="nW" maxlength="24" placeholder="'+L('印什么','What to print')+'"><div class="pl-row"><input id="nQ" inputmode="numeric" placeholder="'+L('数量','Qty')+'"><input id="nP" inputmode="numeric" placeholder="'+L('报价 ¥','Quote ¥')+'"></div><button class="pl-b" data-act="new">'+L('建单','Create job')+'</button>'
 +'<div class="pl-btns"><button class="pl-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="pl-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
function J0(){ return S.jobs.filter(function(x){return x.id===S.sel;})[0]; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-sel],[data-act],[data-f]'); if(!b||b.disabled) return; var d=b.dataset,j=J0();
 if(d.sel!=null){ S.sel=d.sel; S.err=null; }
 else if(d.f!=null){ S.filter=d.f; }
 else { S.err=null;
  if(d.act==='psend'){ j.proofs.push({v:j.proofs.length+1,s:'wait'}); PX.toast(L('第 '+j.proofs.length+' 版校样已“发出”（模拟）','Proof v'+j.proofs.length+' “sent” (simulated)')); }
  else if(d.act==='pok'){ j.proofs[j.proofs.length-1].s='ok'; }
  else if(d.act==='prej'){ var dl=PX.modal(L('客户退回的原因','Why the client rejected it'),'<textarea id="rN" rows="3" style="width:100%;box-sizing:border-box;font-size:15px"></textarea>','<button class="px-btn sec" data-close>'+L('取消','Cancel')+'</button><button class="px-btn" id="rOk">'+L('记下','Save')+'</button>'); dl.querySelector('#rOk').onclick=function(){ var p=j.proofs[j.proofs.length-1]; p.s='rej'; p.n=document.getElementById('rN').value.trim()||{zh:'（没写原因）',en:'(no reason given)'}; PX.close(); save(); paint(); }; return; }
  else if(d.act==='pay'){ var a=Number($('#pA').value); if(!Number.isFinite(a)||Math.abs(a*100-Math.round(a*100))>1e-7||!(a>0&&a<=j.quote-j.paid+1e-9)) S.err='pay'; else { j.paid=Math.round((j.paid+a)*100)/100; PX.toast(L('已记录 ','Recorded ')+yen(a)); } }
  else if(d.act==='del'){ PX.confirm(L('删除这单？','Delete this job?'),tx(j.c)+' · '+tx(j.w),L('删除','Delete'),function(){ S.jobs=S.jobs.filter(function(x){return x!==j;}); S.sel=S.jobs[0]?S.jobs[0].id:''; save(); paint(); },true); return; }
  else if(d.act==='new'){ var c=$('#nC').value.trim(),w=$('#nW').value.trim(),q=$('#nQ').value.trim(),p=Number($('#nP').value); if(!c) S.err='client'; else if((!/^[1-9]\d*$/.test(q)||!Number.isSafeInteger(+q)||+q>1000000)) S.err='qty'; else if(!Number.isFinite(p)||!(p>0)||p>1000000000||Math.abs(p*100-Math.round(p*100))>1e-7) S.err='quote'; else { var id=PX.uid(); S.jobs.unshift(J(id,c,w||{zh:'印刷品',en:'Print job'},+q,p,{quote:0,art:0,dep:0,prod:0,deliv:0},[],0)); S.sel=id; S.filter=''; PX.toast(L('新船下水','New job launched')); } }
  else if(d.act==='csv'){ PX.csv('lockgate-jobs.csv',[[L('客户','Client'),L('内容','Job'),L('数量','Qty'),L('报价','Quote'),L('已收','Paid')].concat(G.map(GN)).concat([L('卡在','Held at')])].concat(S.jobs.map(function(x){ var a=at(x); return [tx(x.c),tx(x.w),x.q,x.quote,x.paid].concat(G.map(function(k){return x.o[k]?L('开','open'):L('关','shut');})).concat([a>=G.length?L('已完成','done'):GN(G[a])]); }))); return; }
  else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('印单回到示例。','Jobs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
  else return; }
 save(); paint(); });
document.addEventListener('change',function(ev){ var k=ev.target.dataset&&ev.target.dataset.gate; if(!k) return; var j=J0(); S.err=null;
 if(ev.target.checked&&!canOpen(j,k)){ S.err=k; } else { j.o[k]=ev.target.checked?1:0; if(ev.target.checked&&risks(j).indexOf(k)>=0) PX.toast(L('注意：前面还有闸没开','Careful: an earlier gate is still shut')); if(at(j)>=G.length&&ev.target.checked) PX.confetti&&PX.confetti(); }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
