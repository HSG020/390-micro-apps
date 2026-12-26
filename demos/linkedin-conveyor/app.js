/* PostLine — a one-person LinkedIn ghostwriting studio's pipeline as a factory line: five stations (brief → draft → client review → scheduled → published), each post a parcel on the belt; select a parcel on the QC bench to edit the text (character count against the 3,000 limit, hook-line check), advance it, or send it back for rework with a reason; a client must approve before scheduling, the same client can't have two posts on one day, and monthly quotas per client show on the cabinet; CSV of the line and TXT of the approved post. Clients and posts are fictional; drafts are typed, not AI; nothing is posted. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var STN=[LL('素材','Brief'),LL('初稿','Draft'),LL('客户审核','Client review'),LL('已排期','Scheduled'),LL('已发布','Published')];
var CL={a:['Mira (SaaS CEO)',8],b:['Theo (Recruiter)',6],c:['Dr. Ines (Clinic)',4]};
function d(n){ var x=new Date(); x.setDate(x.getDate()+n); return x.toLocaleDateString('sv'); }
function seed(){ var P=[['p1','a',4,'We lost our biggest customer in March.','We lost our biggest customer in March.\n\nHere is what we changed in 30 days…',d(-3),1],['p2','a',3,'Hiring my first ops lead','Hiring my first ops lead taught me one thing: write the job you need in 6 months.',d(2),1],['p3','b',2,'3 red flags in a CV are not red flags','3 "red flags" in a CV that are not red flags:\n1. Gaps\n2. Short stints\n3. Career switches','',0],['p4','c',1,'Why we stopped double-booking','Why we stopped double-booking patients (and what it cost us)','',0],['p5','b',1,'Salary bands','','',0],['p6','a',0,'Board meeting lessons','','',0],['p7','c',2,'Night shift','The night shift nurse who changed how I run a clinic.','',0]];
 return {sel:'p3',ps:P.map(function(x){return {id:x[0],c:x[1],s:x[2],ti:x[3],tx:x[4],dt:x[5],ok:x[6],rw:''};}),log:[]}; }
var st=PX.store('postline',seed,1),S=st.s; function save(){ st.save(); }
function lamp(i){ var n=S.ps.filter(function(p){return p.s===i;}).length; return n>=4?'r':n>=2?'y':''; }
function chk(p){ var w=[]; if(p.tx.length>3000) w.push(L('超过 3000 字符上限','Over the 3,000-character limit')); var h=(p.tx.split('\n')[0]||''); if(p.tx&&h.length>120) w.push(L('第一行太长（'+h.length+'），开头钩子建议 ≤ 120 字符','Hook line too long ('+h.length+'); keep it ≤ 120')); if(/#\w+(\s+#\w+){4,}/.test(p.tx)) w.push(L('话题标签太多（建议 ≤ 4 个）','Too many hashtags (keep ≤ 4)')); return w; }
function month(c,date,skip){ var m=(date||d(0)).slice(0,7); return S.ps.filter(function(p){return p!==skip&&p.c===c&&p.s>=3&&p.dt&&p.dt.slice(0,7)===m;}).length; }
function lg(s){ S.log.unshift(new Date().toTimeString().slice(0,5)+' '+s); }
function renderPage(){ var p=S.ps.filter(function(x){return x.id===S.sel;})[0];
 $('#app').innerHTML=PX.ribbon(L('客户与帖子均为虚构；文案由人手写，不是 AI；不会发布到任何平台','Fictional clients and posts; drafts are human-typed, not AI; nothing is posted anywhere'))+'<div class="lk-w"><div class="lk-h"><h1>POSTLINE</h1><span>'+L('代写工作室 · 帖子生产线','Ghostwriting studio · post assembly line')+'</span><span style="flex:1"></span><button class="lk-b y" data-act="new">'+L('+ 投入新素材','+ Feed a brief')+'</button></div><div class="lk-hz"></div>'
 +'<div class="lk-ln"><div class="lk-in"><div class="lk-st">'+STN.map(function(s,i){ var bs=S.ps.filter(function(x){return x.s===i;}); return '<div class="lk-m"><div class="t"><i class="'+lamp(i)+'"></i>'+esc(T(s))+'<span style="flex:1"></span><span class="n">0'+(i+1)+' · '+bs.length+'</span></div><div class="lk-bx">'+bs.map(function(x){return '<div class="bx'+(x.id===S.sel?' on':'')+(x.rw?' rw':'')+'" data-p="'+x.id+'"><b data-noi18n>'+esc(x.ti)+'</b>'+esc(CL[x.c][0])+(x.dt?' · '+x.dt.slice(5):'')+'</div>';}).join('')+'</div></div>'; }).join('')+'</div><div class="lk-belt"></div></div></div>'
 +'<div class="lk-g"><div class="lk-p">'+(p?'<h2>'+L('质检台 · ','QC bench · ')+esc(T(STN[p.s]))+'</h2><div class="lk-row"><input id="ti" value="'+esc(p.ti)+'" style="flex:1;min-width:180px"><select id="cl">'+Object.keys(CL).map(function(k){return '<option value="'+k+'"'+(k===p.c?' selected':'')+'>'+esc(CL[k][0])+'</option>';}).join('')+'</select></div><div style="margin-top:8px"><textarea id="tx" rows="6" placeholder="'+L('在这里写正文…','Write the post…')+'" data-noi18n>'+esc(p.tx)+'</textarea></div><div class="lk-cc" id="cc">'+p.tx.length+' / 3000</div>'+chk(p).map(function(w){return '<div class="lk-w2">⚠ '+esc(w)+'</div>';}).join('')+(p.rw?'<div class="lk-w2">↺ '+L('返工原因：','Rework: ')+esc(p.rw)+'</div>':'')
 +(p.s===2?'<div class="lk-row"><label style="font-size:14px"><input type="checkbox" id="ok"'+(p.ok?' checked':'')+'> '+L('客户已书面确认','Client approved in writing')+'</label></div>':'')+(p.s===2||p.s===3?'<div class="lk-row"><span style="font-size:14px">'+L('发布日','Publish date')+'</span><input id="dt" type="date" value="'+esc(p.dt||d(1))+'"></div>':'')
 +'<div class="lk-row"><button class="lk-b" data-act="save">'+L('保存','Save')+'</button>'+(p.s<4?'<button class="lk-b y" data-act="adv">'+L('送往下一站 →','Next station →')+'</button>':'')+(p.s>0&&p.s<4?'<button class="lk-b r" data-act="back">'+L('退回返工','Send back')+'</button>':'')+(p.ok?'<button class="lk-b" data-act="txt">TXT</button>':'')+'</div>':'<h2>'+L('点一个包裹','Pick a parcel')+'</h2>')+'</div>'
 +'<div class="lk-p"><h2>'+L('本月配额','Monthly quota')+'</h2>'+Object.keys(CL).map(function(k){ var n=month(k); return '<div class="lk-q"><div style="display:flex;justify-content:space-between;font-size:15px"><span>'+esc(CL[k][0])+'</span><span>'+n+' / '+CL[k][1]+'</span></div><div class="bar"><i style="width:'+Math.min(100,n/CL[k][1]*100)+'%"></i></div></div>'; }).join('')+'<h2 style="margin-top:12px">'+L('日志','Log')+'</h2><div style="font:14px/1.6 HD JetBrains Mono;max-height:140px;overflow:auto">'+(S.log.map(esc).join('<br>')||L('暂无','None yet'))+'</div><div class="lk-row"><button class="lk-b" data-act="csv">CSV</button><button class="lk-b" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div></div></div>'; }
function pull(p){ var ti=$('#ti'); if(!ti) return; var previousDate=p.dt,wasApproved=!!p.ok,contentChanged=p.tx!==$('#tx').value||p.ti!==ti.value.trim()||p.c!==$('#cl').value; p.ti=ti.value.trim(); p.c=$('#cl').value; p.tx=$('#tx').value; if($('#ok')) p.ok=$('#ok').checked?1:0; if($('#dt')) p.dt=$('#dt').value; if(contentChanged&&wasApproved){p.ok=0;if(p.s>=3){p.s=1;p.dt='';} PX.toast(L('内容已修改，请重新获得客户确认','Content changed; request client approval again'));} if(p.s===3&&p.dt!==previousDate){var error=!p.dt||p.dt<d(0)?L('发布日不能早于今天','Publish date cannot be in the past'):S.ps.some(function(x){return x!==p&&x.c===p.c&&x.s>=3&&x.dt===p.dt;})?L('同一客户这天已有一篇','This client already has a post that day'):month(p.c,p.dt,p)>=CL[p.c][1]?L('该月配额已用完','That month quota is used up'):'';if(error){p.dt=previousDate;PX.toast(error);return false;}} }
document.addEventListener('input',function(e){ if(e.target.id==='tx') $('#cc').textContent=e.target.value.length+' / 3000'; });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-p],[data-act]'); if(!b) return; var d0=b.dataset,p=S.ps.filter(function(x){return x.id===S.sel;})[0];
 if(d0.p){ if(p) pull(p); S.sel=d0.p; }
 else if(d0.act==='save'){ if(pull(p)===false){save();paint();return;} PX.toast(L('已保存','Saved')); }
 else if(d0.act==='adv'){ if(pull(p)===false){save();paint();return;} var nx=p.s+1, er='';
  if(nx===1&&!p.ti.trim()) er=L('先写标题','Add a title first');
  if(nx===2&&p.tx.trim().length<40) er=L('正文至少 40 字符才能送审','At least 40 characters before review');
  if(nx>=2&&chk(p).length&&p.tx.length>3000) er=L('超出字符上限','Over the character limit');
  if(nx===3){ if(!p.ok) er=L('客户未确认，不能排期','Client hasn’t approved — can’t schedule'); else if(!p.dt||p.dt<new Date().toLocaleDateString('sv')) er=L('发布日不能早于今天','Publish date can’t be in the past'); else if(S.ps.some(function(x){return x!==p&&x.c===p.c&&x.s>=3&&x.dt===p.dt;})) er=L('同一客户这天已有一篇','This client already has a post that day'); else if(month(p.c,p.dt,p)>=CL[p.c][1]) er=L('本月配额已用完','Monthly quota is used up'); }
  if(er){ PX.toast(er); save(); paint(); return; } p.s=nx; p.rw=''; lg('→ '+T(STN[nx])+' · '+p.ti); if(nx===4) PX.toast(L('标记为已发布（模拟，未真实发布）','Marked published (simulated, nothing posted)')); }
 else if(d0.act==='back'){ pull(p); PX.modal(L('退回返工','Send back for rework'),'<label>'+L('原因','Reason')+'<input id="rr" class="px-in" placeholder="'+L('如：语气太硬','e.g. tone too stiff')+'"></label><p id="re" style="color:#B42318;font-size:14px"></p>','<button class="px-btn" id="rok">'+L('退回到初稿','Back to draft')+'</button>'); $('#rok').onclick=function(){ var r=$('#rr').value.trim(); if(r.length<2){ $('#re').textContent=L('请写原因','Give a reason'); return; } p.rw=r; p.s=1; p.ok=0; lg('↺ '+p.ti+': '+r); PX.close(); save(); paint(); }; return; }
 else if(d0.act==='txt'){ HD.download('post-'+p.id+'.txt',p.tx+'\n\n— '+CL[p.c][0]+' · '+(p.dt||'')+'\n'+L('（演示：未发布）','(demo: not posted)')+'\n','text/plain'); return; }
 else if(d0.act==='new'){ var id='p'+PX.uid(); S.ps.push({id:id,c:'a',s:0,ti:L('新素材','New brief'),tx:'',dt:'',ok:0,rw:''}); S.sel=id; lg('+ brief'); }
 else if(d0.act==='csv'){ PX.csv('postline.csv',[['id','client','station','title','chars','approved','publish_date','rework']].concat(S.ps.map(function(x){return [x.id,CL[x.c][0],T(STN[x.s]),x.ti,x.tx.length,x.ok?'yes':'',x.dt,x.rw];}))); return; }
 else if(d0.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('生产线会恢复。','The line will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'.bx[data-p]',attr:'data-p',name:function(el){var p=S.ps.filter(function(x){return x.id===el.getAttribute('data-p');})[0];return L('选择帖子','Select post')+' · '+p.ti+' · '+CL[p.c][0]+' · '+T(STN[p.s]);},selected:function(el){return el.getAttribute('data-p')===S.sel;}}];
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
