/* LockCall — a locksmith job sheet in four steps: a full itemised quote before anyone sets off (no "from ¥xx"), identity and
   proof of ownership on site (or the job is refused), destructive opening only with consent and a price, and a final bill
   that can never exceed the agreed quote and is paid through the platform only. Fictional shop and customers. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var IT={tech:{n:LL('技术开锁（无损）','Non-destructive opening'),p:100},night:{n:LL('夜间上门（22 点后）','Night call-out (after 22:00)'),p:50},core:{n:LL('换 B 级锁芯','Replace with grade B cylinder'),p:180},car:{n:LL('汽车门锁','Car door lock'),p:150}};
var PF={deed:LL('房产证','Property deed'),lease:LL('租赁合同','Lease'),mgr:LL('物业/社区人员到场','Property manager present'),none:LL('都拿不出','None available')};
var STEP=[LL('报价','Quote'),LL('核验','Verify'),LL('开锁','Open'),LL('结账','Bill')];
function seed(){ return {err:null,draft:null,sel:'j1',
 j:[{id:'j1',c:LL('7 栋 1203 · 周女士','Bldg 7 #1203 · Ms Zhou'),it:['tech','night'],q:150,step:1,pf:null,how:null,bill:null},
  {id:'j2',c:LL('3 栋 501 · 孙先生','Bldg 3 #501 · Mr Sun'),it:['tech'],q:100,step:4,pf:'lease',how:'tech',bill:{amt:100,pay:'app'}},
  {id:'j3',c:LL('地下车库 · 无名来电','Car park · unnamed caller'),it:['car'],q:150,step:-1,pf:'none',how:null,bill:null,why:LL('拿不出权属证明，已拒绝开锁（演示记录）','No proof of ownership — refused (demo record)')}]}; }
var st=PX.store('lockcall',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function job(){ return S.j.filter(function(x){ return x.id===S.sel; })[0]; }
function lock(j){ var open=j&&(j.step>=3),bad=j&&j.step<0;
 return '<svg viewBox="0 0 400 200" class="ky-svg" role="img" aria-label="'+L('门锁','Door lock')+'"><rect x="40" y="20" width="200" height="170" rx="8" fill="#7C2D12"/><rect x="'+(open?250:60)+'" y="20" width="'+(open?110:160)+'" height="170" rx="6" fill="#9A3412" opacity="'+(open?.6:1)+'"/><circle cx="'+(open?340:200)+'" cy="105" r="16" fill="#FBBF24"/><rect x="'+(open?334:194)+'" y="100" width="12" height="26" rx="3" fill="#2A1F1D"/>'
 +STEP.map(function(s,i){ var on=j&&(j.step>i||j.step===4); return '<circle cx="'+(280+i*30)+'" cy="186" r="8" fill="'+(bad?'#DC2626':on?'#16A34A':'#D6D3D1')+'"/>'; }).join('')+'</svg>'; }
function paint(){ var dr=S.draft||{},j=job(),ref=S.j.filter(function(x){ return x.step<0; }).length;
 var body='';
 if(j){ if(j.step<0) body='<p class="ky-bad">'+T(j.why)+'</p>';
  else if(j.step===0) body='<form id="f0" class="ky-form" novalidate><div class="ky-ck">'+Object.keys(IT).map(function(k){ return '<label><input type="checkbox" name="it" value="'+k+'"'+(j.it.indexOf(k)>=0?' checked':'')+'> '+T(IT[k].n)+' · ¥'+IT[k].p+'</label>'; }).join('')+'</div><button class="ky-b">'+L('报全价，派单','Send full quote and dispatch')+'</button></form>';
  else if(j.step===1) body='<form id="f1" class="ky-form" novalidate><label class="ky-chk"><input type="checkbox" id="v-id"> '+L('已查验身份证并登记','ID checked and recorded')+'</label><label>'+L('权属证明','Proof of ownership')+'<select id="v-pf">'+Object.keys(PF).map(function(k){ return '<option value="'+k+'">'+T(PF[k])+'</option>'; }).join('')+'</select></label><button class="ky-b">'+L('核验通过','Verified')+'</button></form>';
  else if(j.step===2) body='<form id="f2" class="ky-form" novalidate><label>'+L('开锁方式','Method')+'<select id="o-m"><option value="tech">'+L('技术开锁（无损）','Non-destructive')+'</option><option value="break">'+L('破坏性开锁','Destructive')+'</option></select></label><label class="ky-chk"><input type="checkbox" id="o-c"> '+L('破坏性开锁已讲清费用，顾客书面同意','Destructive cost explained, customer agreed in writing')+'</label><button class="ky-b">'+L('开了','Opened')+'</button><button type="button" class="ky-b o" data-act="requote">'+L('返回修改报价','Revise the quote')+'</button></form>';
  else if(j.step===3) body='<form id="f3" class="ky-form" novalidate><div class="ky-two"><label>'+L('收款 ¥','Amount ¥')+'<input id="b-a" inputmode="numeric" value="'+esc(dr.a||'')+'"></label><label>'+L('支付方式','Payment')+'<select id="b-p"><option value="app">'+L('平台内支付','In-app payment')+'</option><option value="wx">'+L('私下转账给师傅','Private transfer to locksmith')+'</option></select></label></div><button class="ky-b">'+L('结账','Settle')+'</button></form>';
  else body='<p class="ky-ok">'+L('已完成 · 收 ¥'+j.bill.amt+' · 平台内支付','Done · ¥'+j.bill.amt+' · paid in-app')+'</p>'; }
 $('#app').innerHTML=PX.ribbon(L('门店与顾客为虚构示例，派单与支付仅为本地模拟','Fictional shop and customers; dispatch and payment are local simulations'))+'<div class="ky-wrap"><header class="ky-h"><h1>LockCall</h1><p>'+L('开锁单分四步：出发前把每一项价格报全，不准写“××元起”；到场先查身份证和权属证明，拿不出就不开；破坏性开锁要先讲清费用、顾客同意；结账不能超过报价，只能平台内支付。','A locksmith job in four steps: every price item is quoted before setting off — no "from ¥xx"; on site, ID and proof of ownership come first, or the lock stays shut; destructive opening needs the cost explained and the customer\'s consent; the bill can never exceed the quote and is paid in-app only.')+'</p></header>'
 +'<div class="ky-kpi"><div><b>'+S.j.length+'</b><span>'+L('单','Jobs')+'</span></div><div><b>'+S.j.filter(function(x){ return x.step===4; }).length+'</b><span>'+L('已完成','Done')+'</span></div><div class="'+(ref?'bad':'')+'"><b>'+ref+'</b><span>'+L('拒绝开锁','Refused')+'</span></div></div>'
 +'<div class="ky-main"><section class="ky-card"><div class="ky-tabs">'+S.j.map(function(x){ return '<button class="ky-tab'+(x.id===S.sel?' on':'')+(x.step<0?' bad':'')+'" data-j="'+x.id+'">'+esc(tx(x.c))+'</button>'; }).join('')+'</div>'
 +(j?lock(j)+'<h2>'+(j.step>=0&&j.step<4?L('第 '+(j.step+1)+' 步 · '+STEP[j.step].zh,'Step '+(j.step+1)+' · '+STEP[j.step].en):esc(tx(j.c)))+'</h2>'+(j.q?'<p class="ky-note">'+L('报价 ¥'+j.q+'：','Quote ¥'+j.q+': ')+j.it.map(function(k){ return T(IT[k].n); }).join(' + ')+'</p>':'')+body:'<p class="ky-note">'+L('没有单子。','No jobs.')+'</p>')+(S.err?'<p class="ky-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="ky-card"><h2>'+L('接一单','New job')+'</h2><form id="nf" class="ky-form" novalidate><label>'+L('地址和称呼','Address and name')+'<input id="n-c" maxlength="20" value="'+esc(dr.c||'')+'"></label><button class="ky-b o">'+L('建单','Create job')+'</button></form>'+(S.nerr?'<p class="ky-err" role="alert">'+T(S.nerr)+'</p>':'')
 +'<p class="ky-note">'+L('价目：技术开锁 ¥100，夜间 +¥50，换 B 级锁芯 ¥180，汽车门锁 ¥150。','Prices: opening ¥100, night +¥50, grade B cylinder ¥180, car lock ¥150.')+'</p></section></div>'
 +'<div class="ky-foot"><button class="ky-b o" data-act="csv">'+L('导出开锁单 CSV','Export jobs CSV')+'</button><button class="ky-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(['f0','f1','f2','f3','nf'].indexOf(id)<0) return; e.preventDefault(); var j=job();
 if(id==='nf'){ var c=$('#n-c').value.trim(); S.draft={c:c}; if(c.length<2) S.nerr=LL('写一下地址和称呼','Enter the address and name'); else { var n={id:PX.uid(),c:c,it:[],q:0,step:0,pf:null,how:null,bill:null}; S.j.push(n); S.sel=n.id; S.nerr=null; S.draft=null; S.err=null; } }
 else if(id==='f0'){ var it=[].map.call(document.querySelectorAll('input[name=it]:checked'),function(x){ return x.value; }); if(!it.length) S.err=LL('至少选一项，报全价再出发','Pick at least one item — quote in full before setting off'); else { j.it=it; j.q=it.reduce(function(a,k){ return a+IT[k].p; },0); j.step=1; S.err=null; } }
 else if(id==='f1'){ var ok=$('#v-id').checked,pf=$('#v-pf').value; if(!ok) S.err=LL('先查验身份证','Check ID first'); else if(pf==='none'){ j.step=-1; j.pf=pf; j.why=LL('拿不出权属证明，已拒绝开锁（演示记录）','No proof of ownership — refused (demo record)'); S.err=null; } else { j.pf=pf; j.step=2; S.err=null; } }
 else if(id==='f2'){ var m=$('#o-m').value,cs=$('#o-c').checked; if(m==='break'&&!cs) S.err=LL('破坏性开锁要先讲清费用并取得同意','Destructive opening needs the cost explained and consent'); else if(m==='break'&&j.it.indexOf('core')<0) S.err=LL('报价里没有换锁芯，先回去补报价','The quote has no replacement cylinder — re-quote first'); else { j.how=m; j.step=3; S.err=null; } }
 else { var as=$('#b-a').value.trim(),a=/^\d+$/.test(as)?+as:null,p=$('#b-p').value; S.draft={a:as}; if(a===null||a<1) S.err=LL('填收款金额','Enter the amount'); else if(a>j.q) S.err=LL('超过报价 ¥'+j.q+'，不能多收','Over the ¥'+j.q+' quote — cannot charge more'); else if(p!=='app') S.err=LL('只能平台内支付，不收私下转账','In-app payment only — no private transfers'); else { j.bill={amt:a,pay:p}; j.step=4; S.err=null; S.draft=null; PX.toast(L('完成','Done')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-j]'); if(!b) return; var d=b.dataset;
 if(d.j){ S.sel=d.j; S.err=null; save(); paint(); return; }
 if(d.act==='requote'){ var j=job(); if(j&&j.step===2){j.step=0;j.pf=null;j.how=null;S.err=null;save();paint();} return; }
 if(d.act==='csv'){ var rows=[[L('单','Job'),L('报价','Quote'),L('项目','Items'),L('权属证明','Proof'),L('方式','Method'),L('收款','Paid'),L('状态','Status')]]; S.j.forEach(function(x){ rows.push([tx(x.c),x.q,x.it.map(function(k){ return T(IT[k].n); }).join(' + '),x.pf?T(PF[x.pf]):'',x.how==='break'?L('破坏性','Destructive'):x.how?L('技术','Non-destructive'):'',x.bill?x.bill.amt:'',x.step<0?T(x.why):x.step===4?L('完成','Done'):T(STEP[x.step])]); }); PX.csv('lockcall-jobs.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('开锁单回到示例。','Jobs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.nerr=null; paint(); }); paint();
})();
