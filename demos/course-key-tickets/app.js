/* KeyStub — licence keys for a small online course business shown as admission tickets: the box office issues a key (course, buyer initials, seats = device activations); each ticket's stub shows used/allowed; select a ticket to add or free an activation, revoke it (VOID stamp, with confirm) or reissue; the turnstile validates any typed key (format, checksum, revoked, seats full) and opens the courseware gate to list the modules that key unlocks; licence CSV and a delivery note TXT for the buyer. Courses, buyers and keys are fictional; no payment and no email is sent. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CO={ux:[LL('Figma 交互基础','Figma interaction basics'),'UX',['01 · '+'Frames & auto layout','02 · Components','03 · Prototyping','04 · Handoff']],ph:[LL('手机人像摄影','Phone portrait photography'),'PH',['01 · Light','02 · Posing','03 · Editing']],xl:[LL('Excel 数据透视','Excel pivot tables'),'XL',['01 · Clean data','02 · Pivots','03 · Charts','04 · Dashboard','05 · Templates']]};
var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function ck(s){ var n=0; for(var i=0;i<s.length;i++) n=(n*31+s.charCodeAt(i))%A.length; return A[n]; }
function mk(c,seed){ var r=seed||Math.floor(Math.random()*1e9), b=''; for(var i=0;i<8;i++){ b+=A[r%A.length]; r=Math.floor(r/A.length)+i*7919; } var core=CO[c][1]+'-'+b.slice(0,4)+'-'+b.slice(4); return core+'-'+ck(core); }
function seed(){ return {sel:0,ks:[{k:mk('ux',123456789),c:'ux',b:'L.M.',s:2,u:1,rv:0,d:'2026-09-02'},{k:mk('xl',987654321),c:'xl',b:'R.T.',s:1,u:1,rv:0,d:'2026-09-15'},{k:mk('ph',55511177),c:'ph',b:'A.K.',s:3,u:0,rv:0,d:'2026-10-01'},{k:mk('ux',31415926),c:'ux',b:'J.P.',s:2,u:2,rv:1,d:'2026-08-20'}],log:[],gate:null}; }
var st=PX.store('keystub',seed,1),S=st.s; function save(){ st.save(); }
function val(k){ k=(k||'').trim().toUpperCase(); var m=/^(UX|PH|XL)-[A-Z2-9]{4}-[A-Z2-9]{4}-([A-Z2-9])$/.exec(k); if(!m) return [0,L('格式不对，应为 XX-XXXX-XXXX-X','Wrong format: XX-XXXX-XXXX-X')]; if(ck(k.slice(0,-2))!==m[2]) return [0,L('校验位不对，可能输错了一个字符','Checksum mismatch — probably a typo')]; var t=S.ks.filter(function(x){return x.k===k;})[0]; if(!t) return [0,L('密钥格式正确，但不是本店签发的','Valid format but not issued here')]; if(t.rv) return [0,L('此密钥已作废','This key was revoked')]; if(t.u>=t.s) return [0,L('席位已满（'+t.u+'/'+t.s+'），请先在其他设备释放','Seats full ('+t.u+'/'+t.s+') — free one first')]; return [1,t]; }
function lg(s){ S.log.unshift(new Date().toTimeString().slice(0,5)+' '+s); }
function renderPage(){ var t=S.ks[S.sel], g=S.gate;
 $('#app').innerHTML=PX.ribbon(L('课程、买家与密钥均为虚构；不收款、不发邮件，交付单仅供下载','Fictional courses, buyers and keys; no payment, no email — delivery notes are downloads only'))+'<div class="ck-w"><div class="ck-h"><h1>KEY<span>STUB</span></h1><span>'+L('小课工作室 · 许可密钥售票处','Little Course Studio · licence box office')+'</span><span style="flex:1"></span><span>'+L('有效 ','Active ')+S.ks.filter(function(x){return !x.rv;}).length+' · '+L('作废 ','Void ')+S.ks.filter(function(x){return x.rv;}).length+'</span></div>'
 +'<div class="ck-bo"><label>'+L('课程','Course')+'<select id="nc">'+Object.keys(CO).map(function(c){return '<option value="'+c+'">'+esc(T(CO[c][0]))+'</option>';}).join('')+'</select></label><label>'+L('买家缩写','Buyer initials')+'<input id="nb" placeholder="A.B."></label><label>'+L('设备席位','Seats')+'<select id="ns"><option>1</option><option selected>2</option><option>3</option></select></label><button class="ck-b" data-act="issue">'+L('出票 · 签发密钥','Print ticket · issue key')+'</button><span id="ne" style="color:#FF9DC6;font-size:14px"></span></div>'
 +'<div class="ck-rail">'+(S.ks.length?S.ks.map(function(x,i){return '<div class="tk'+(i===S.sel?' on':'')+(x.rv?' rv':'')+'" data-i="'+i+'"><div class="m"><div class="c">'+esc(T(CO[x.c][0]))+'</div><div class="k">'+x.k+'</div><div class="n">'+L('持有人 ','Holder ')+esc(x.b)+' · '+x.d+'</div></div><div class="s"><small>'+L('席位','SEATS')+'</small><b>'+x.u+'/'+x.s+'</b><small>'+L('已激活','used')+'</small></div></div>';}).join(''):'<p style="color:#FCEFD8">'+L('还没有签发任何密钥','No keys issued yet')+'</p>')+'</div>'
 +'<div class="ck-g"><div class="ck-p"><h2>'+L('选中的票','Selected ticket')+'</h2>'+(t?'<div style="font:700 16px HD Space Mono">'+t.k+'</div><p style="font-size:15px">'+esc(T(CO[t.c][0]))+' · '+esc(t.b)+' · '+t.u+'/'+t.s+(t.rv?' · '+L('已作废','revoked'):'')+'</p><div style="display:flex;gap:6px;flex-wrap:wrap">'+(t.rv?'<button class="ck-b d" data-act="reissue">'+L('重新签发','Reissue')+'</button>':'<button class="ck-b d" data-act="free">'+L('释放一个席位','Free a seat')+'</button><button class="ck-b d" data-act="note">'+L('交付单 TXT','Delivery note TXT')+'</button><button class="ck-b d" data-act="void" style="background:#B0236E">'+L('撕票作废','Void')+'</button>')+'</div>':'')+'<h2 style="margin-top:14px">'+L('日志','Log')+'</h2><div class="ck-ev">'+(S.log.join('<br>')||L('暂无','None yet'))+'</div><div style="display:flex;gap:6px;margin-top:8px"><button class="ck-b d" data-act="csv">CSV</button><button class="ck-b d" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div>'
 +'<div class="ck-p"><h2>'+L('检票闸机 · 学员激活','Turnstile · learner activation')+'</h2><input id="vk" placeholder="UX-XXXX-XXXX-X" value="'+esc(g?g.k:'')+'"><div style="margin-top:8px"><button class="ck-b d" data-act="val">'+L('验票并激活本设备','Validate & activate this device')+'</button></div><div class="ck-gate'+(g&&g.ok?' op':'')+'"><i></i><span>'+(g?esc(g.msg):L('等待验票','Waiting for a key'))+'</span></div>'+(g&&g.ok?CO[g.c][2].map(function(m){return '<div class="ck-mod"><span>'+esc(m)+'</span><span>▶ '+L('可观看','Unlocked')+'</span></div>';}).join(''):'')+'</div></div></div>'; }
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-i],[data-act]'); if(!b) return; var d=b.dataset,t=S.ks[S.sel];
 if(d.i!=null) S.sel=+d.i;
 else if(d.act==='issue'){ var bi=$('#nb').value.trim(); if(!/^[A-Za-z]\.?([A-Za-z]\.?){0,2}$/.test(bi)){ $('#ne').textContent=L('买家缩写如 A.B.（不要填真实全名）','Initials like A.B. (no real full names)'); return; } var c=$('#nc').value, k=mk(c); S.ks.unshift({k:k,c:c,b:bi.toUpperCase(),s:+$('#ns').value,u:0,rv:0,d:new Date().toLocaleDateString('sv')}); S.sel=0; lg('ISSUE '+k); PX.toast(L('已出票 ','Issued ')+k); }
 else if(d.act==='free'){ if(!t.u){ PX.toast(L('没有已激活的设备','No active device')); return; } t.u--; lg('FREE '+t.k); }
 else if(d.act==='void'){ PX.confirm(L('作废这张票？','Void this ticket?'),L('学员将无法再激活或观看。','The learner can no longer activate or watch.'),L('作废','Void'),function(){ t.rv=1; t.u=0; lg('VOID '+t.k); if(S.gate&&S.gate.k===t.k) S.gate=null; save(); paint(); },true); return; }
 else if(d.act==='reissue'){ var k2=mk(t.c); lg('REISSUE '+t.k+' → '+k2); S.ks.unshift({k:k2,c:t.c,b:t.b,s:t.s,u:0,rv:0,d:new Date().toLocaleDateString('sv')}); S.sel=0; }
 else if(d.act==='val'){ var r=val($('#vk').value); if(!r[0]){ S.gate={k:$('#vk').value.trim().toUpperCase(),ok:0,msg:r[1]}; } else { r[1].u++; S.gate={k:r[1].k,ok:1,c:r[1].c,msg:L('已放行 · 席位 '+r[1].u+'/'+r[1].s,'Gate open · seat '+r[1].u+'/'+r[1].s)}; lg('ACTIVATE '+r[1].k); } }
 else if(d.act==='note'){ HD.download('delivery-'+t.k+'.txt',[L('小课工作室 · 课程交付单','Little Course Studio · delivery note'),'',L('课程：','Course: ')+T(CO[t.c][0]),L('持有人：','Holder: ')+t.b,L('许可密钥：','Licence key: ')+t.k,L('可激活设备：','Devices: ')+t.s,'',L('包含章节：','Modules:')].concat(CO[t.c][2].map(function(m){return '  '+m;}),['',L('演示文件：课程与密钥均为虚构，未发送任何邮件。','Demo document: fictional course and key; no email was sent.')]).join('\n')+'\n','text/plain'); return; }
 else if(d.act==='csv'){ PX.csv('keystub-licences.csv',[['key','course','holder','issued','seats','used','status']].concat(S.ks.map(function(x){return [x.k,T(CO[x.c][0]),x.b,x.d,x.s,x.u,x.rv?'void':'active'];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('密钥会恢复为示例。','Keys will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'.tk[data-i]',attr:'data-i',name:function(el){var x=S.ks[+el.getAttribute('data-i')];return L('选择门票','Select ticket')+' '+(+el.getAttribute('data-i')+1)+' · '+T(CO[x.c][0])+' · '+x.b+' · '+x.u+'/'+x.s+(x.rv?' · '+L('已作废','Revoked'):'');},selected:function(el){return +el.getAttribute('data-i')===S.sel;}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});

 if(previous){var def=cardActions[previous.index],target=Array.prototype.find.call(document.querySelectorAll(def.selector),function(card){return card.getAttribute(def.attr)===previous.value;});if(target&&target.getAttribute('role')==='button')target.focus({preventScroll:true});else if(def.fallback){var fallback=document.querySelector(def.fallback);if(fallback)fallback.focus();}}
}
document.addEventListener('keydown',function(e){
 if(e.target.closest('.hd-bar,.hd-panel,.px-modal,button,input,select,textarea,a,[contenteditable="true"]'))return;
 if(e.key!=='Enter'&&e.key!==' ')return;
 var card=null;cardActions.some(function(def){card=e.target.closest(def.selector);return card&&card.getAttribute('role')==='button';});
 if(!card||card.getAttribute('role')!=='button')return;
 e.preventDefault();if(e.repeat)return;
 card.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
});
HD.onLang(paint); paint();
})();
