/* BreakerBoard — store staff permissions (RBAC) as a breaker panel. Rows are roles, each resource has read/write/delete breakers and each role a main switch. A request tester sends METHOD /path as a role and shows 200/403/423 with the trace. Guards: the owner can never lose staff write; new role names are validated. Audit log, JSON policy and CSV export. Fictional, no real API. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var RES=['orders','stock','members','reports','staff'],ACT=['r','w','d'];
function RN(k){ return {orders:L('订单','Orders'),stock:L('库存','Stock'),members:L('会员','Members'),reports:L('报表','Reports'),staff:L('员工','Staff')}[k]; }
function AN(a){ return {r:L('读','Read'),w:L('写','Write'),d:L('删','Delete')}[a]; }
var M2A={GET:'r',POST:'w',PUT:'w',DELETE:'d'};
var PATHS=['/orders','/orders/1024','/stock/88','/members','/reports/daily','/staff'];
function seed(){ function g(s){ var o={}; RES.forEach(function(r,i){ o[r]={r:s[i]>0,w:s[i]>1,d:s[i]>2}; }); return o; }
 return {roles:[{id:'owner',n:L('店长','Owner'),on:true,lock:1,p:g([3,3,3,3,3])},{id:'cashier',n:L('收银','Cashier'),on:true,p:g([2,1,2,0,0])},{id:'stock',n:L('仓管','Stockkeeper'),on:true,p:g([1,3,0,1,0])},{id:'intern',n:L('实习生','Intern'),on:false,p:g([1,1,0,0,0])}],
  req:{role:'cashier',m:'DELETE',path:'/orders/1024'},res:null,audit:[{t:'09:12',k:'off',role:'intern',x:'main'}]}; }
var st=PX.store('breakerboard',seed,1),S=st.s; function save(){ st.save(); }
function now(){ var d=new Date(); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function role(id){ return S.roles.filter(function(r){return r.id===id;})[0]; }
function rname(r){ return r?HD.esc(r.n):'?'; }
function test(){ var q=S.req,r=role(q.role),res=q.path.split('/')[1],a=M2A[q.m],tr=[];
 tr.push(L('角色 ','Role ')+rname(r)); tr.push(L('资源 ','Resource ')+(RN(res)||res)+' · '+L('动作 ','action ')+AN(a));
 if(RES.indexOf(res)<0){ tr.push(L('没有这个资源','No such resource')); return {code:404,tr:tr}; }
 if(!r.on){ tr.push(L('总闸已拉下（账号停用）','Main switch is off (account suspended)')); return {code:423,tr:tr}; }
 if(a==='d'&&!/\/\d+$/.test(q.path)){ tr.push(L('删除必须指定编号，如 /orders/1024','Delete needs an id, e.g. /orders/1024')); return {code:400,tr:tr}; }
 var ok=r.p[res][a]; tr.push(L('开关 ','Breaker ')+RN(res)+'·'+AN(a)+' = '+(ok?'ON':'OFF')); return {code:ok?200:403,tr:tr}; }
function CODE(c){ return {200:'200 OK',403:'403 Forbidden',423:'423 Locked',404:'404 Not Found',400:'400 Bad Request'}[c]; }
function aud(a){ var r=role(a.role); var what=a.x==='main'?L('总闸','main switch'):RN(a.x.split('.')[0])+'·'+AN(a.x.split('.')[1]); return a.t+' · '+(r?rname(r):HD.esc(a.rn||'?'))+' · '+what+' → '+({on:L('合上','ON'),off:L('拉下','OFF'),add:L('新增角色','role added'),del:L('删除角色','role removed')}[a.k]); }
function paint(){ var q=S.req,res=S.res?test():null;
 $('#app').innerHTML=PX.ribbon(L('演示：没有真实接口，请求在本页模拟','Demo: no real API; requests are simulated in this page'))
 +'<div class="bb-w"><header><h1>BreakerBoard</h1><span>'+L('门店员工权限：每个开关就是一条规则','Store staff permissions: every breaker is a rule')+'</span></header>'
 +'<section class="bb-panel" aria-label="'+L('配电箱','Panel')+'"><div class="bb-door"><div class="bb-head"><span></span>'+RES.map(function(r){return '<span class="bb-rh">'+RN(r)+'<small>'+ACT.map(AN).join(' · ')+'</small></span>';}).join('')+'</div>'
 +S.roles.map(function(r){ return '<div class="bb-row'+(r.on?'':' dead')+'"><div class="bb-main"><button class="bb-sw big'+(r.on?' on':'')+'" data-main="'+r.id+'" aria-pressed="'+r.on+'" aria-label="'+rname(r)+' '+L('总闸','main')+'"><i></i></button><b>'+rname(r)+'</b>'+(r.lock?'<small>🔒</small>':'<button class="bb-del" data-delr="'+r.id+'" aria-label="'+L('删除角色','Remove role')+'">×</button>')+'</div>'
  +RES.map(function(x){ return '<div class="bb-cell">'+ACT.map(function(a){ var on=r.p[x][a]; return '<button class="bb-sw'+(on?' on':'')+'" data-r="'+r.id+'" data-x="'+x+'" data-a="'+a+'" aria-pressed="'+on+'" aria-label="'+rname(r)+' '+RN(x)+' '+AN(a)+'"><i></i><span>'+AN(a)+'</span></button>'; }).join('')+'</div>'; }).join('')+'</div>'; }).join('')
 +'</div><div class="bb-addr"><input id="bbN" maxlength="16" placeholder="'+L('新角色名，如「兼职」','New role, e.g. Part-timer')+'"><button class="bb-b" data-act="add">'+L('加一排开关','Add a row')+'</button></div></section>'
 +'<div class="bb-g"><section class="bb-test"><h2>'+L('请求测试台','Request tester')+'</h2><div class="bb-req"><select id="bbR">'+S.roles.map(function(r){return '<option value="'+r.id+'"'+(q.role===r.id?' selected':'')+'>'+rname(r)+'</option>';}).join('')+'</select><select id="bbM">'+['GET','POST','PUT','DELETE'].map(function(m){return '<option'+(q.m===m?' selected':'')+'>'+m+'</option>';}).join('')+'</select><select id="bbP">'+PATHS.map(function(p){return '<option'+(q.path===p?' selected':'')+'>'+p+'</option>';}).join('')+'</select><button class="bb-b" data-act="send">'+L('发送','Send')+'</button></div>'
 +(res?'<div class="bb-res c'+res.code+'"><b>'+CODE(res.code)+'</b><ol>'+res.tr.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ol></div>':'<p class="bb-mute">'+L('选角色和请求，按「发送」看会不会被拦下。','Pick a role and request, press Send and see if it gets through.')+'</p>')+'</section>'
 +'<section class="bb-aud"><h2>'+L('操作记录','Audit log')+'</h2>'+(S.audit.length?'<ul>'+S.audit.slice(0,10).map(function(a){return '<li>'+aud(a)+'</li>';}).join('')+'</ul>':'<p class="bb-mute">'+L('还没有改动。','No changes yet.')+'</p>')
 +'<div class="bb-btns"><button class="bb-b o" data-act="json">'+L('导出策略 JSON','Export policy JSON')+'</button><button class="bb-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="bb-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function log(k,rid,x,rn){ S.audit.unshift({t:now(),k:k,role:rid,x:x,rn:rn}); if(S.audit.length>50) S.audit.pop(); }
document.addEventListener('change',function(e){ var id=e.target.id; if(id==='bbR') S.req.role=e.target.value; else if(id==='bbM') S.req.m=e.target.value; else if(id==='bbP') S.req.path=e.target.value; else return; S.res=null; save(); paint(); });
document.addEventListener('keydown',function(e){ if(e.target.id==='bbN'&&e.key==='Enter'){ e.preventDefault(); $('[data-act=add]').click(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-main],[data-r],[data-act],[data-delr]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.main){ var r=role(d.main); if(r.lock){ PX.toast(L('店长的总闸不能拉下，否则没人能管理权限','The owner’s main switch can’t go off—nobody could manage permissions')); return; } r.on=!r.on; log(r.on?'on':'off',r.id,'main'); S.res=null; }
 else if(d.r){ var r2=role(d.r); if(r2.lock&&d.x==='staff'&&d.a!=='d'){ PX.toast(L('店长必须保留员工读写，防止把自己锁在外面','The owner must keep staff read/write so nobody gets locked out')); return; } var p=r2.p[d.x]; p[d.a]=!p[d.a];
  if(p[d.a]&&d.a!=='r') p.r=true; if(!p[d.a]&&d.a==='r'){ p.w=false; p.d=false; } log(p[d.a]?'on':'off',r2.id,d.x+'.'+d.a); S.res=null; }
 else if(d.delr){ var r3=role(d.delr); PX.confirm(L('删除角色？','Remove role?'),L('「'+r3.n+'」这一排开关会拆掉。','The “'+r3.n+'” row will be removed.'),L('删除','Remove'),function(){ S.roles=S.roles.filter(function(x){return x.id!==r3.id;}); log('del',r3.id,'main',r3.n); if(S.req.role===r3.id) S.req.role='owner'; S.res=null; save(); paint(); },true); return; }
 else if(d.act==='add'){ var v=$('#bbN').value.trim(); if(!v){ PX.toast(L('先写角色名','Enter a role name')); $('#bbN').focus(); return; } if(S.roles.some(function(r){return r.n.toLowerCase()===v.toLowerCase();})){ PX.toast(L('已经有这个角色了','That role already exists')); return; } if(S.roles.length>=7){ PX.toast(L('最多 7 排','Up to 7 rows')); return; }
  var o={}; RES.forEach(function(x){ o[x]={r:false,w:false,d:false}; }); var id=PX.uid('r'); S.roles.push({id:id,n:v,on:true,p:o}); log('add',id,'main'); PX.toast(L('新角色默认全部关闭，按需合上','New roles start with every breaker off')); }
 else if(d.act==='send'){ S.res=1; }
 else if(d.act==='json'){ var pol={}; S.roles.forEach(function(r){ pol[r.n]={active:r.on,allow:[]}; RES.forEach(function(x){ ACT.forEach(function(a){ if(r.p[x][a]) pol[r.n].allow.push(x+':'+{r:'read',w:'write',d:'delete'}[a]); }); }); }); HD.download('breakerboard-policy.json',JSON.stringify(pol,null,2),'application/json'); return; }
 else if(d.act==='csv'){ var rows=[[L('角色','Role'),L('启用','Active')].concat([].concat.apply([],RES.map(function(x){return ACT.map(function(a){return RN(x)+'·'+AN(a);});})))]; S.roles.forEach(function(r){ rows.push([r.n,r.on?1:0].concat([].concat.apply([],RES.map(function(x){return ACT.map(function(a){return r.p[x][a]?1:0;});})))); }); PX.csv('breakerboard.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('所有开关回到示例。','All breakers return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
