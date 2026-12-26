/* RackSeat — license keys drawn as server racks. Each key is a rack; its seats are U-slots. An activated device occupies a slot (blinking LED = seen recently, amber = idle > 30 days). Activate a device (refused when the rack is full), pull a device out to free its seat, revoke a whole key (slots go dark), issue a new key with a seat count, copy key (simulated). Export seats CSV; restore demo. Keys are fictional and generated locally. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
function key(){ var c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',o=[];for(var g=0;g<4;g++){var s='';for(var i=0;i<4;i++)s+=c[Math.floor(Math.random()*c.length)];o.push(s);}return o.join('-'); }
function seed(){ return {sel:'k1',k:[
 {id:'k1',key:'HD7Q-M2XK-9PLA-R4TZ',cust:L('光年工作室','Lightyear Studio'),plan:'Team',seats:6,rev:0,dev:[{n:'MacBook-Lin',os:'macOS',d:1},{n:'WIN-DESIGN02',os:'Windows',d:3},{n:'ipad-zhou',os:'iPadOS',d:44},{n:'ubuntu-render',os:'Linux',d:0}]},
 {id:'k2',key:'PX4N-7WQE-C8VB-K2MD',cust:L('陈一（个人）','Chen Yi (personal)'),plan:'Solo',seats:2,rev:0,dev:[{n:'chen-air',os:'macOS',d:2},{n:'chen-pc',os:'Windows',d:9}]},
 {id:'k3',key:'TR9S-E3LY-6HUF-Q8NA',cust:L('北岸设计（已退款）','North Shore Design (refunded)'),plan:'Team',seats:4,rev:1,dev:[]}]}; }
var st=PX.store('rackseat',seed,1),S=st.s; function save(){ st.save(); }
function cur(){ return S.k.filter(function(k){return k.id===S.sel;})[0]||S.k[0]; }
function paint(){ var k=cur();
 $('#app').innerHTML=PX.ribbon(L('授权码为本地随机生成的示例，不能激活任何软件','Keys are random local samples and activate nothing'))
 +'<div class="rk-w"><header class="rk-h"><h1>RackSeat</h1><span>'+L('授权码与设备席位 · 机柜视图','License keys & device seats · rack view')+'</span></header><div class="rk-g">'
 +'<nav class="rk-list">'+S.k.map(function(x){ return '<button class="rk-k'+(x===k?' on':'')+(x.rev?' rev':'')+'" data-k="'+x.id+'"><b data-noi18n>'+esc(x.cust)+'</b><code>'+esc(x.key)+'</code><small>'+x.plan+' · '+x.dev.length+'/'+x.seats+(x.rev?' · '+L('已吊销','revoked'):'')+'</small></button>'; }).join('')
 +'<form id="nk" class="rk-f"><b>'+L('签发新授权码','Issue a new key')+'</b><input name="c" placeholder="'+L('客户名称','Customer')+'" maxlength="30"><div class="rk-row"><select name="p"><option>Solo</option><option selected>Team</option><option>Studio</option></select><input name="s" type="number" min="1" max="12" value="3" aria-label="'+L('席位','Seats')+'"></div><button class="rk-b">'+L('签发','Issue')+'</button></form></nav>'
 +(k?'<main class="rk-rack'+(k.rev?' dark':'')+'"><div class="rk-top"><code>'+esc(k.key)+'</code><span>'+k.plan+' · '+L('席位 ','seats ')+k.dev.length+'/'+k.seats+'</span></div>'
  +Array.apply(null,{length:k.seats}).map(function(_,i){ var d=k.dev[i]; return '<div class="rk-u'+(d?' used':'')+'"><span class="rk-n">U'+(i+1)+'</span>'+(d?'<i class="rk-led'+(d.d>30?' idle':'')+'"></i><b data-noi18n>'+esc(d.n)+'</b><small>'+d.os+' · '+(d.d===0?L('刚刚在线','online now'):L(d.d+' 天前',d.d+(d.d===1?' day ago':' days ago')))+'</small><button class="rk-pull" data-pull="'+i+'">'+L('拔出','Pull')+'</button>':'<span class="rk-empty">'+(k.rev?L('已断电','powered off'):L('空位','empty slot'))+'</span>')+'</div>'; }).join('')
  +'<div class="rk-act">'+(k.rev?'<button class="rk-b" data-act="unrev">'+L('恢复授权','Reinstate')+'</button>':'<form id="ad" class="rk-row"><input name="n" placeholder="'+L('设备名，如 MacBook-Wu','Device, e.g. MacBook-Wu')+'" maxlength="24"><select name="os"><option>macOS</option><option>Windows</option><option>Linux</option></select><button class="rk-b">'+L('激活设备','Activate')+'</button></form><button class="rk-b o" data-act="copy">'+L('复制授权码','Copy key')+'</button><button class="rk-b red" data-act="rev">'+L('吊销此授权','Revoke key')+'</button>')+'</div></main>':'<main class="rk-rack"><p class="rk-empty">'+L('还没有授权码','No keys yet')+'</p></main>')
 +'</div><div class="rk-row rk-foot"><button class="rk-b o" data-act="csv">'+L('导出席位 CSV','Export seats CSV')+'</button><button class="rk-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(ev){ ev.preventDefault(); var f=ev.target,k=cur();
 if(f.id==='nk'){ var c=f.c.value.trim(),s=+f.s.value; if(!c){PX.toast(L('请填写客户名称','Enter a customer'));return;} if(!Number.isInteger(s)||!(s>=1&&s<=12)){PX.toast(L('席位需在 1–12','Seats must be 1–12'));return;} var n={id:PX.uid('k'),key:key(),cust:c,plan:f.p.value,seats:s,rev:0,dev:[]}; S.k.push(n); S.sel=n.id; save(); paint(); PX.toast(L('已签发 ','Issued ')+n.key); }
 if(f.id==='ad'){ var n2=f.n.value.trim(); if(!n2){PX.toast(L('请填写设备名','Enter a device name'));return;} if(k.dev.length>=k.seats){PX.toast(L('机柜已满：先拔出一台设备或升级席位','Rack full: pull a device or add seats'));return;} if(k.dev.some(function(d){return d.n.toLowerCase()===n2.toLowerCase();})){PX.toast(L('这台设备已激活','Device already active'));return;} k.dev.push({n:n2,os:f.os.value,d:0}); save(); paint(); PX.toast(L('已激活（模拟）','Activated (simulated)')); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-k],[data-pull],[data-act]'); if(!b) return; var d=b.dataset,k=cur();
 if(d.k){ S.sel=d.k; }
 else if(d.pull!=null){ var dv=k.dev[+d.pull]; PX.confirm(L('拔出 '+dv.n+'？','Pull '+dv.n+'?'),L('该设备下次启动时需重新激活，席位立即释放。','The device must re-activate next launch; the seat frees now.'),L('拔出','Pull'),function(){ k.dev.splice(+d.pull,1); save(); paint(); }); return; }
 else if(d.act==='rev'){ PX.confirm(L('吊销这个授权码？','Revoke this key?'),L('所有 '+k.dev.length+' 台设备将失去授权。可以之后恢复。','All '+k.dev.length+' devices lose access. You can reinstate later.'),L('吊销','Revoke'),function(){ k.rev=1; k.dev=[]; save(); paint(); },true); return; }
 else if(d.act==='unrev'){ k.rev=0; PX.toast(L('已恢复，设备需重新激活','Reinstated; devices must re-activate')); }
 else if(d.act==='copy'){ PX.copy(k.key,function(){PX.toast(L('已复制授权码','Key copied'));}); return; }
 else if(d.act==='csv'){ var rows=[[L('客户','Customer'),L('授权码','Key'),L('方案','Plan'),L('席位','Seat'),L('设备','Device'),L('系统','OS'),L('最近在线（天）','Last seen (days)'),L('状态','Status')]]; S.k.forEach(function(x){ for(var i=0;i<x.seats;i++){ var dv=x.dev[i]; rows.push([x.cust,x.key,x.plan,'U'+(i+1),dv?dv.n:'',dv?dv.os:'',dv?dv.d:'',x.rev?'revoked':(dv?'used':'free')]); } }); PX.csv('rackseat-seats.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('授权码和设备恢复为示例。','Keys and devices return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_rackseat_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
