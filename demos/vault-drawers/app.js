/* VaultRow — a wall of safe-deposit drawers for a "digital will": each drawer is one area (pets, accounts, devices, papers, wishes, letters). Open a drawer to add items: what it is, who should take care of it, and a handling note. Accounts never hold passwords (blocked by a check); you write where the access instructions live. Each drawer shows a brass lamp when complete. A summary sheet can be exported as CSV / TXT to print and discuss with family. Not a legal will; data is fictional and stays in this browser. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var DR=[{k:'pet',i:'🐈',n:LL('宠物','Pets')},{k:'acc',i:'🔑',n:LL('账号','Accounts')},{k:'dev',i:'💻',n:LL('设备','Devices')},{k:'doc',i:'📄',n:LL('证件文件','Papers')},{k:'wish',i:'🕯',n:LL('心愿','Wishes')},{k:'msg',i:'✉',n:LL('留给谁的话','Letters')}];
function seed(){ return {open:'pet',people:[LL('姐姐 林岚','Sister Lan'),LL('好友 阿哲','Friend Zhe'),LL('父母','Parents')],items:[
 {id:'v1',d:'pet',w:LL('橘猫「豆包」，7 岁','Orange cat “Doubao”, 7'),to:0,n:LL('每天两顿湿粮，怕吸尘器','Wet food twice a day; scared of the vacuum')},
 {id:'v2',d:'acc',w:LL('邮箱与云相册','Email & cloud photos'),to:1,n:LL('访问说明在保险柜蓝色信封里，照片留给家人','Access notes in the blue envelope in the safe; photos to family')},
 {id:'v3',d:'acc',w:LL('社交账号','Social accounts'),to:1,n:LL('发一条告别帖后申请纪念状态','Post a goodbye, then request memorial status')},
 {id:'v4',d:'dev',w:LL('笔记本电脑','Laptop'),to:0,n:LL('清空后送给外甥','Wipe it and give it to my nephew')},
 {id:'v5',d:'doc',w:LL('房产证与保单','Deed & insurance policy'),to:2,n:LL('书房第二个抽屉','Study, second drawer')}]}; }
var st=PX.store('vaultrow',seed,1),S=st.s; function save(){ st.save(); }
function its(k){ return S.items.filter(function(x){return x.d===k;}); }
function drawers(){ return '<div class="vd-wall">'+DR.map(function(d,i){ var n=its(d.k).length; return '<button class="vd-dr'+(S.open===d.k?' on':'')+'" data-open="'+d.k+'"><span class="vd-no">'+String(i+1).padStart(3,'0')+'</span><span class="vd-ic" aria-hidden="true">'+d.i+'</span><b>'+T(d.n)+'</b><i class="vd-lamp'+(n?' lit':'')+'"></i><small>'+L(n+' 项',n+' item'+(n===1?'':'s'))+'</small><span class="vd-h"></span></button>'; }).join('')+'</div>'; }
function tray(){ var d=DR.filter(function(x){return x.k===S.open;})[0],list=its(d.k);
 return '<section class="vd-tray"><h2>'+d.i+' '+T(d.n)+'</h2>'+(d.k==='acc'?'<p class="vd-warn">'+L('这里不存密码。只写“访问说明放在哪里”。','No passwords here. Only write where the access instructions are kept.')+'</p>':'')
 +(list.length?list.map(function(x){ return '<div class="vd-it"><div><b>'+esc(T(x.w))+'</b><span>'+L('交给 ','To ')+esc(T(S.people[x.to])||'—')+'</span><p>'+esc(T(x.n))+'</p></div><button class="vd-x" data-del="'+x.id+'" aria-label="'+L('删除','Delete')+'">✕</button></div>'; }).join(''):'<p class="vd-empty">'+L('抽屉是空的。','This drawer is empty.')+'</p>')
 +'<form id="addi" class="vd-f"><input name="w" maxlength="30" placeholder="'+L('是什么','What is it')+'"><select name="to">'+S.people.map(function(p,i){return '<option value="'+i+'">'+esc(T(p))+'</option>';}).join('')+'</select><input name="n" maxlength="60" placeholder="'+L('怎么处理','How to handle it')+'"><button class="vd-b">'+L('放进抽屉','Put in drawer')+'</button></form></section>'; }
function paint(){ var done=DR.filter(function(d){return its(d.k).length;}).length;
 $('#app').innerHTML=PX.ribbon(L('不是法律遗嘱；数据虚构，只存在本浏览器','Not a legal will; fictional data kept in this browser only'))
 +'<div class="vd-w"><header><h1>VaultRow</h1><span>'+L('数字遗嘱保险抽屉：谁接猫、账号怎么办','Digital-will drawers: who takes the cat, what happens to accounts')+'</span><em>'+done+' / 6</em></header>'+drawers()+'<div class="vd-g">'+tray()
 +'<aside class="vd-card"><h2>'+L('托付的人','Trusted people')+'</h2><ul>'+S.people.map(function(p,i){ var n=S.items.filter(function(x){return x.to===i;}).length; return '<li><span>'+esc(T(p))+'</span><small>'+L(n+' 项',n+' item(s)')+'</small></li>'; }).join('')+'</ul><form id="addp" class="vd-f"><input name="p" maxlength="16" placeholder="'+L('添加一个人','Add a person')+'"><button class="vd-b o">'+L('添加','Add')+'</button></form><div class="vd-f"><button class="vd-b" data-act="txt">'+L('导出清单 TXT','Export summary TXT')+'</button><button class="vd-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="vd-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('submit',function(ev){ var f=ev.target; if(f.id==='addp'){ ev.preventDefault(); var p=f.p.value.trim(); if(!p){ PX.toast(L('请输入称呼','Enter a name')); return; } S.people.push(p); save(); paint(); return; }
 if(f.id!=='addi') return; ev.preventDefault(); var w=f.w.value.trim(),n=f.n.value.trim();
 if(!w){ PX.toast(L('写一下是什么','Say what it is')); return; }
 if(/(密码|password|pwd|passcode|pin码)\s*[:：=]|\b\d{6,}\b/i.test(w+' '+n)){ PX.toast(L('看起来像密码或长数字，请改成“说明放在哪里”','Looks like a password or long number; write where the notes are instead')); return; }
 S.items.push({id:PX.uid('v'),d:S.open,w:w,to:+f.to.value,n:n||LL('（无备注）','(no note)')}); save(); paint(); PX.toast(L('已放进抽屉','Stored')); });
function rows(){ return S.items.map(function(x){ var d=DR.filter(function(y){return y.k===x.d;})[0]; return [T(d.n),T(x.w),T(S.people[x.to])||'',T(x.n)]; }); }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-open],[data-del],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.open){ S.open=d.open; }
 else if(d.del){ PX.confirm(L('取出这一项？','Remove this item?'),L('会从抽屉里删除。','It will be deleted from the drawer.'),L('删除','Delete'),function(){ S.items=S.items.filter(function(x){return x.id!==d.del;}); save(); paint(); },true); return; }
 else if(d.act==='csv'){ PX.csv('vaultrow.csv',[[L('抽屉','Drawer'),L('内容','Item'),L('交给','To'),L('处理方式','Handling')]].concat(rows())); return; }
 else if(d.act==='txt'){ var t=L('VaultRow 托付清单（演示，非法律文件）','VaultRow summary (demo, not a legal document)')+'\n\n'+rows().map(function(r){return '['+r[0]+'] '+r[1]+' → '+r[2]+'\n    '+r[3];}).join('\n'); HD.download('vaultrow.txt',new Blob([t],{type:'text/plain'})); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('抽屉恢复为示例。','Drawers return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
