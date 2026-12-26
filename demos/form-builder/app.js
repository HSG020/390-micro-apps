/* ChainNote — a group sign-up chain ("接龙") as paper slips on a clipboard. The organiser sets the event, which fields to ask (size, party size, note) and a head-count cap. People add a slip: name is required and can't repeat, party size is 1–3, and once the cap is reached new slips go to the waitlist. Cancelling a slip promotes the first waitlisted slip that fits. Copy the chain as chat text or export CSV. Fictional event and names. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function SZ(){ return ['S','M','L','XL']; }
function seed(){ var s=function(n,z,c,no){ return {id:PX.uid('s'),n:n,z:z,c:c,no:no}; };
 return {title:null,cap:9,f:{z:1,c:1,no:1},chain:[s({zh:'阿杰',en:'Jay'},'L',2,''),s({zh:'小雨',en:'Rain'},'S',1,{zh:'素食',en:'Vegetarian'}),s({zh:'老周',en:'Zhou'},'XL',3,''),s({zh:'梅子',en:'Mei'},'M',2,{zh:'晚到 10 分钟',en:'10 min late'})],wait:[s({zh:'大鹏',en:'Peng'},'L',2,'')],err:null}; }
var st=PX.store('chainnote',seed,1),S=st.s; function save(){ st.save(); }
function head(a){ return a.reduce(function(t,x){return t+(S.f.c?x.c:1);},0); }
function title(){ return S.title!=null?S.title:L('周六早上 · 滨江夜跑团 10 公里','Saturday morning · Riverside run club 10K'); }
function errText(){ return {name:L('请写名字','Please add a name'),dup:L('这个名字已经在接龙里了','That name is already on the chain'),c:L('人数只能是 1 到 3','Party size must be 1 to 3'),cap:L('上限要在 1 到 99 之间','Cap must be 1 to 99'),big:L('超出上限，进了候补','Over the cap—added to the waitlist')}[S.err]||''; }
function slip(x,i,w){ return '<li class="cn-slip'+(w?' wait':'')+'"><b>'+(w?L('候','W')+(i+1):(i+1)+'.')+'</b><span class="cn-n">'+PX.esc(tx(x.n))+'</span>'+(S.f.z&&x.z?'<span class="cn-tag">'+x.z+'</span>':'')+(S.f.c?'<span class="cn-tag">×'+x.c+'</span>':'')+(S.f.no&&x.no?'<span class="cn-no">'+PX.esc(tx(x.no))+'</span>':'')+'<button data-cancel="'+x.id+'" aria-label="'+L('取消','Cancel')+'">×</button></li>'; }
function asText(){ var o=['#'+L('接龙','Sign-up')+' '+title(),L('上限 '+S.cap+' 人','Cap '+S.cap+' people'),''];
 S.chain.forEach(function(x,i){ o.push((i+1)+'. '+tx(x.n)+(S.f.z&&x.z?' '+x.z:'')+(S.f.c?' ×'+x.c:'')+(S.f.no&&x.no?' ('+tx(x.no)+')':'')); });
 if(S.wait.length){ o.push('',L('候补：','Waitlist:')); S.wait.forEach(function(x,i){ o.push(L('候','W')+(i+1)+'. '+tx(x.n)+(S.f.c?' ×'+x.c:'')); }); } return o.join('\n'); }
function paint(){ var h=head(S.chain),full=h>=S.cap;
 $('#app').innerHTML=PX.ribbon(L('演示：活动和名字虚构，不会发送到任何群','Demo: fictional event and names; nothing is posted to any group'))
 +'<div class="cn-w"><header><h1>ChainNote</h1><span>'+L('接龙报名：一张夹板，一串纸条','Group sign-up chain: one clipboard, a string of slips')+'</span></header><div class="cn-g">'
 +'<section class="cn-org"><h2>'+L('发起人设置','Organiser')+'</h2><label>'+L('活动','Event')+'<input id="cnT" value="'+PX.esc(title())+'"></label><label>'+L('人数上限','Head-count cap')+'<input id="cnCap" type="number" min="1" max="99" value="'+S.cap+'"></label>'
 +'<fieldset><legend>'+L('要填的项目','Fields to ask')+'</legend>'+[['z',L('衣服尺码','T-shirt size')],['c',L('同行人数（含自己）','Party size (incl. you)')],['no',L('备注','Note')]].map(function(f){return '<label class="cn-chk"><input type="checkbox" data-f="'+f[0]+'"'+(S.f[f[0]]?' checked':'')+'> '+f[1]+'</label>';}).join('')+'</fieldset>'
 +'<div class="cn-meter"><div style="width:'+Math.min(100,h/S.cap*100)+'%"></div></div><p class="cn-cnt">'+L('已报 '+h+' / '+S.cap+' 人','Signed up '+h+' / '+S.cap)+(S.wait.length?L('，候补 '+S.wait.length+' 条',' · '+S.wait.length+' waitlisted'):'')+'</p>'
 +'<div class="cn-btns"><button class="cn-b" data-act="copy"'+(S.chain.length?'':' disabled')+'>'+L('复制接龙文字','Copy chain text')+'</button><button class="cn-b o" data-act="csv"'+(S.chain.length||S.wait.length?'':' disabled')+'>'+L('导出 CSV','Export CSV')+'</button><button class="cn-b o" data-act="clear"'+(S.chain.length||S.wait.length?'':' disabled')+'>'+L('清空接龙','Clear chain')+'</button><button class="cn-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section>'
 +'<section class="cn-board"><div class="cn-clip" aria-hidden="true"></div><h2>'+PX.esc(title())+'</h2>'+(S.chain.length?'<ol class="cn-list">'+S.chain.map(function(x,i){return slip(x,i);}).join('')+'</ol>':'<p class="cn-empty">'+L('还没人接龙。第一个写上名字吧。','Nobody has signed up yet. Be the first.')+'</p>')
 +(S.wait.length?'<h3>'+L('候补','Waitlist')+'</h3><ol class="cn-list">'+S.wait.map(function(x,i){return slip(x,i,1);}).join('')+'</ol>':'')
 +'<div class="cn-join"><h3>'+(full?L('已满，新报名会进候补','Full—new slips go to the waitlist'):L('我也来','Add me'))+'</h3><input id="cnN" placeholder="'+L('名字','Name')+'" aria-label="'+L('名字','Name')+'">'+(S.f.z?'<select id="cnZ" aria-label="'+L('尺码','Size')+'">'+SZ().map(function(z){return '<option>'+z+'</option>';}).join('')+'</select>':'')+(S.f.c?'<input id="cnC" type="number" min="1" max="3" value="1" aria-label="'+L('人数','Party size')+'">':'')+(S.f.no?'<input id="cnNo" placeholder="'+L('备注（可选）','Note (optional)')+'" maxlength="30" aria-label="'+L('备注','Note')+'">':'')+'<button class="cn-b" data-act="join">'+L('接上','Join')+'</button></div>'+(S.err?'<p class="cn-err '+(S.err==='big'?'soft':'')+'" role="alert">'+errText()+'</p>':'')+'</section></div></div>'; }
function rebalance(){var keep=[],overflow=[],total=0;S.chain.forEach(function(x){var count=S.f.c?x.c:1;if(total+count<=S.cap){keep.push(x);total+=count;}else overflow.push(x);});S.chain=keep;S.wait=overflow.concat(S.wait);return promote();}
function promote(){ var moved=[]; for(var i=0;i<S.wait.length;){ var w=S.wait[i]; if(head(S.chain)+(S.f.c?w.c:1)<=S.cap){ S.chain.push(w); S.wait.splice(i,1); moved.push(tx(w.n)); } else i++; } return moved; }
document.addEventListener('change',function(e){ var t=e.target;
 if(t.id==='cnT'){ S.title=t.value.trim()||null; } else if(t.id==='cnCap'){ var v=Number(t.value); if(!/^\d+$/.test(t.value)||!Number.isInteger(v)||v<1||v>99){ S.err='cap'; } else { S.cap=v; S.err=null; var m=rebalance(); if(m.length) PX.toast(L('候补转正：'+m.join('、'),'Promoted from waitlist: '+m.join(', '))); } }
 else if(t.dataset.f){ S.f[t.dataset.f]=t.checked?1:0;rebalance(); } else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-cancel],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.cancel){ var was=S.chain.length; S.chain=S.chain.filter(function(x){return x.id!==d.cancel;}); S.wait=S.wait.filter(function(x){return x.id!==d.cancel;}); if(S.chain.length<was){ var m=promote(); if(m.length) PX.toast(L('候补转正：'+m.join('、'),'Promoted from waitlist: '+m.join(', '))); } S.err=null; }
 else if(d.act==='join'){ var n=$('#cnN').value.trim(),c=S.f.c?Number($('#cnC').value):1;
  if(!n) S.err='name'; else if(S.chain.concat(S.wait).some(function(x){return (typeof x.n==='string'?[x.n]:[x.n.zh,x.n.en]).some(function(v){return v.trim().toLocaleLowerCase()===n.toLocaleLowerCase();});})) S.err='dup'; else if(!Number.isInteger(c)||c<1||c>3) S.err='c';
  else { var x={id:PX.uid('s'),n:n,z:S.f.z?$('#cnZ').value:'',c:c,no:S.f.no?$('#cnNo').value.trim():''}; if(head(S.chain)+(S.f.c?c:1)>S.cap){ S.wait.push(x); S.err='big'; } else { S.chain.push(x); S.err=null; PX.toast(L('接上了，第 '+S.chain.length+' 位','You’re number '+S.chain.length)); } } }
 else if(d.act==='copy'){ var t=asText(); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ PX.toast(L('接龙文字已复制','Chain text copied')); },function(){ PX.modal(L('接龙文字','Chain text'),'<textarea class="px-in" rows="10" style="width:100%;font-size:15px">'+PX.esc(t)+'</textarea>'); }); return; }
 else if(d.act==='csv'){ PX.csv('chainnote.csv',[[L('序号','No.'),L('名字','Name'),L('尺码','Size'),L('人数','Party'),L('备注','Note'),L('状态','Status')]].concat(S.chain.map(function(x,i){return [i+1,tx(x.n),x.z,x.c,tx(x.no),L('已报','Signed up')];})).concat(S.wait.map(function(x,i){return [L('候','W')+(i+1),tx(x.n),x.z,x.c,tx(x.no),L('候补','Waitlist')];}))); return; }
 else if(d.act==='clear'){ PX.confirm(L('清空接龙？','Clear the chain?'),L('所有纸条和候补都会删除。','All slips and the waitlist are removed.'),L('清空','Clear'),function(){ S.chain=[]; S.wait=[]; S.err=null; save(); paint(); },true); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('活动和接龙回到示例。','Event and chain return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
