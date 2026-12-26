/* RoleTree — configuring a game server's jail-roleplay mode as a mind map: the server sits in the middle, factions (guards, inmates, staff) branch out, each job is a leaf with player slots, in-game salary (game currency only), a loadout tag and whether it needs whitelisting; select a node to edit it in the inspector, add or delete jobs; a balance check enforces total slots ≤ max players, at least 1 guard per 4 inmates, staff ≤ 10%, unique job ids and every job having a loadout; export a plain config file (our own format) and a jobs CSV. Server, jobs and numbers are fictional; no real-money items. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var FC={g:[LL('看守','Guards'),'#4EA8DE'],i:[LL('囚犯','Inmates'),'#F4A259'],s:[LL('管理','Staff'),'#9B8AFB']};
var LO={none:LL('无','None'),baton:LL('警棍+手铐','Baton + cuffs'),radio:LL('对讲机','Radio'),tools:LL('维修工具','Repair tools'),med:LL('医疗包','Med kit'),cook:LL('厨具','Kitchen kit')};
function seed(){ return {max:48,sel:'srv',jobs:[{id:'guard',f:'g',n:LL('狱警','Guard'),sl:8,pay:60,lo:'baton',wl:0},{id:'warden',f:'g',n:LL('典狱长','Warden'),sl:1,pay:120,lo:'radio',wl:1},{id:'medic',f:'g',n:LL('狱医','Medic'),sl:2,pay:70,lo:'med',wl:0},{id:'inmate',f:'i',n:LL('普通囚犯','Inmate'),sl:24,pay:10,lo:'none',wl:0},{id:'cook',f:'i',n:LL('伙房囚犯','Kitchen worker'),sl:3,pay:20,lo:'cook',wl:0},{id:'janitor',f:'i',n:LL('杂务囚犯','Janitor'),sl:3,pay:15,lo:'',wl:0},{id:'mod',f:'s',n:LL('值班管理','Moderator'),sl:3,pay:0,lo:'radio',wl:1}]}; }
var st=PX.store('roletree',seed,1),S=st.s; function save(){ st.save(); }
function nm(j){ return typeof j.n==='string'?j.n:T(j.n); }
function sum(f){ return S.jobs.filter(function(j){return !f||j.f===f;}).reduce(function(a,j){return a+j.sl;},0); }
function checks(){ var r=[], g=sum('g'), i=sum('i'), s=sum('s'), t=sum(); r.push([t<=S.max,L('总名额 '+t+' ≤ 最大玩家 '+S.max,'Total slots '+t+' ≤ max players '+S.max)]); r.push([i===0||g*4>=i,L('看守:囚犯 ≥ 1:4（'+g+':'+i+'）','Guards:inmates ≥ 1:4 ('+g+':'+i+')')]); r.push([s*10<=S.max,L('管理名额 ≤ 10%（'+s+'）','Staff ≤ 10% ('+s+')')]); var ids=S.jobs.map(function(j){return j.id;}); r.push([ids.length===new Set(ids).size,L('职业 ID 不重复','Unique job ids')]); var nl=S.jobs.filter(function(j){return !j.lo;}); r.push([!nl.length,L('每个职业都有装备'+(nl.length?'（缺：'+nl.map(nm).join('、')+'）':''),'Every job has a loadout'+(nl.length?' (missing: '+nl.map(nm).join(', ')+')':''))]); return r; }
var CX=550, CY=300, FA={g:[-150,190],i:[-30,190],s:[90,150]};
function pos(){ var P={srv:[CX,CY]}; Object.keys(FC).forEach(function(f){ var a=(FA[f][0]+FA[f][0]+FA[f][1]*0)/1, ang0=FA[f][0]*Math.PI/180; var fa=f==='g'?200:f==='i'?340:90; var rad=fa*Math.PI/180; P['f_'+f]=[CX+Math.cos(rad)*200,CY+Math.sin(rad)*170]; var js=S.jobs.filter(function(j){return j.f===f;}); js.forEach(function(j,k){ var spread=f==='s'?40:70, ang=(fa+(k-(js.length-1)/2)*(spread/Math.max(1,js.length-1||1)))*Math.PI/180; if(js.length===1) ang=rad; P[j.id]=[CX+Math.cos(ang)*390,CY+Math.sin(ang)*250]; }); }); return P; }
function node(id,x,y,label,col,big,bad){ var w=Math.max(90,label.length*(/[\u4e00-\u9fa5]/.test(label)?16:9)+26), h=big?52:38; return '<g class="nd'+(S.sel===id?' on':'')+(bad?' bad':'')+'" data-n="'+esc(id)+'"><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+(h/2)+'" fill="'+col+'" stroke="'+col+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle"'+(big?' style="font-size:18px"':'')+'>'+esc(label)+'</text></g>'; }
function curve(a,b,col,w){ var mx=(a[0]+b[0])/2; return '<path d="M'+a[0]+' '+a[1]+' C'+mx+' '+a[1]+' '+mx+' '+b[1]+' '+b[0]+' '+b[1]+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" opacity=".85"/>'; }
function insp(){ if(S.sel==='srv') return '<h2>'+L('服务器','Server')+'</h2><label>'+L('最大玩家','Max players')+'<input id="mx" type="number" value="'+S.max+'" style="width:90px"></label><div class="rm-row"><button class="rm-b" data-act="smx">'+L('保存','Save')+'</button></div>';
 if(S.sel.indexOf('f_')===0){ var f=S.sel.slice(2); return '<h2>'+esc(T(FC[f][0]))+' · '+sum(f)+L(' 个名额',' slots')+'</h2><div class="rm-row"><input id="nid" placeholder="job_id" style="width:120px"><input id="nn" placeholder="'+L('职业名','Job name')+'" style="width:140px"><button class="rm-b" data-act="add" data-f="'+f+'">'+L('+ 新职业','+ Job')+'</button></div>'; }
 var j=S.jobs.filter(function(x){return x.id===S.sel;})[0]; if(!j) return ''; return '<h2>'+esc(nm(j))+' <small style="font-family:HD JetBrains Mono;color:#B9BED3">'+j.id+'</small></h2><label>'+L('名额','Slots')+'<input id="sl" type="number" value="'+j.sl+'" style="width:80px"></label><label>'+L('薪水（游戏币/轮）','Salary (game coins/round)')+'<input id="pay" type="number" value="'+j.pay+'" style="width:100px"></label><label>'+L('装备','Loadout')+'<select id="lo"><option value="">—</option>'+Object.keys(LO).map(function(k){return '<option value="'+k+'"'+(j.lo===k?' selected':'')+'>'+esc(T(LO[k]))+'</option>';}).join('')+'</select></label><label>'+L('需白名单','Whitelist')+'<select id="wl"><option value="0">'+L('否','No')+'</option><option value="1"'+(j.wl?' selected':'')+'>'+L('是','Yes')+'</option></select></label><div class="rm-row"><button class="rm-b" data-act="sj">'+L('保存','Save')+'</button><button class="rm-b r" data-act="dj">'+L('删除职业','Delete job')+'</button></div>'; }
function renderPage(){ var P=pos(), ck=checks(), bad=ck.filter(function(c){return !c[0];}).length, ed='', nd='';
 Object.keys(FC).forEach(function(f){ ed+=curve(P.srv,P['f_'+f],FC[f][1],10); S.jobs.filter(function(j){return j.f===f;}).forEach(function(j){ ed+=curve(P['f_'+f],P[j.id],FC[f][1],4); nd+=node(j.id,P[j.id][0],P[j.id][1],nm(j)+' ×'+j.sl,FC[f][1],0,!j.lo); }); nd+=node('f_'+f,P['f_'+f][0],P['f_'+f][1],T(FC[f][0])+' '+sum(f),FC[f][1],1,0); });
 nd+=node('srv',CX,CY,'Blockhouse RP · '+sum()+'/'+S.max,'#FFD166',1,sum()>S.max);
 var t=Math.max(S.max,sum());
 $('#app').innerHTML=PX.ribbon(L('服务器、职业和数值均为虚构；薪水是游戏内货币，不涉及真钱','Fictional server, jobs and numbers; salaries are in-game currency, no real money'))+'<div class="rm-w"><div class="rm-h"><h1>RoleTree</h1><span>'+L('监狱 RP 玩法 · 职业配置思维导图','Jail RP mode · job config mind map')+'</span><span style="flex:1"></span><span>'+(bad?'⚠ '+L(bad+' 项不平衡',bad+' issue(s)'):'✓ '+L('配置平衡','Balanced'))+'</span></div><div class="rm-cv"><svg viewBox="0 0 1100 600">'+ed+nd+'</svg></div>'
 +'<div class="rm-g"><div class="rm-p">'+insp()+'</div><div class="rm-p rm-ck"><h2>'+L('平衡检查','Balance check')+'</h2><div class="rm-mt">'+Object.keys(FC).map(function(f){return '<i style="width:'+(sum(f)/t*100)+'%;background:'+FC[f][1]+'"></i>';}).join('')+'</div>'+ck.map(function(c){return '<div class="'+(c[0]?'y':'n')+'">'+(c[0]?'✓ ':'✗ ')+esc(c[1])+'</div>';}).join('')+'<div class="rm-row"><button class="rm-b" data-act="cfg">'+L('导出配置','Export config')+'</button><button class="rm-b o" data-act="csv">CSV</button><button class="rm-b o" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div></div></div>'; }
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-n],[data-act]'); if(!b) return; var n=b.getAttribute('data-n'), a=b.getAttribute('data-act'), j=S.jobs.filter(function(x){return x.id===S.sel;})[0];
 if(n){ S.sel=n; }
 else if(a==='smx'){ var m=+$('#mx').value; if(!(m>=8&&m<=128)){ PX.toast(L('最大玩家 8–128','Max players 8–128')); return; } S.max=Math.round(m); }
 else if(a==='sj'){ var sl=+$('#sl').value, pay=+$('#pay').value; if(!(sl>=1&&sl<=64)||sl!==Math.round(sl)){ PX.toast(L('名额 1–64 的整数','Slots: whole number 1–64')); return; } if(!(pay>=0&&pay<=500)){ PX.toast(L('薪水 0–500 游戏币','Salary 0–500 coins')); return; } j.sl=sl; j.pay=Math.round(pay); j.lo=$('#lo').value; j.wl=+$('#wl').value; PX.toast(L('已保存','Saved')); }
 else if(a==='dj'){ PX.confirm(L('删除职业？','Delete job?'),nm(j),L('删除','Delete'),function(){ S.jobs.splice(S.jobs.indexOf(j),1); S.sel='f_'+j.f; save(); paint(); },true); return; }
 else if(a==='add'){ var id=$('#nid').value.trim(), nn=$('#nn').value.trim(); if(!/^[a-z][a-z0-9_]{2,19}$/.test(id)){ PX.toast(L('ID 用小写字母/数字/下划线，3–20 位','id: lowercase, digits, _, 3–20 chars')); return; } if(id==='srv'||id.indexOf('f_')===0||S.jobs.some(function(x){return x.id===id;})){ PX.toast(L('ID 已存在','id already exists')); return; } if(!nn){ PX.toast(L('请填职业名','Enter a name')); return; } S.jobs.push({id:id,f:b.getAttribute('data-f'),n:nn,sl:1,pay:10,lo:'',wl:0}); S.sel=id; }
 else if(a==='cfg'){ var bad=checks().filter(function(c){return !c[0];}); if(bad.length){ PX.toast(L('还有 '+bad.length+' 项不平衡：','Fix '+bad.length+': ')+bad[0][1]); return; } HD.download('roletree-jobs.cfg',['# RoleTree export (demo, fictional) — Blockhouse RP','max_players = '+S.max,''].concat(S.jobs.map(function(x){return '[job.'+x.id+']\nname = '+JSON.stringify(nm(x))+'\nfaction = "'+x.f+'"\nslots = '+x.sl+'\nsalary_coins = '+x.pay+'\nloadout = "'+x.lo+'"\nwhitelist = '+(x.wl?'true':'false')+'\n';})).join('\n'),'text/plain'); return; }
 else if(a==='csv'){ PX.csv('roletree-jobs.csv',[['id','name','faction','slots','salary_coins','loadout','whitelist']].concat(S.jobs.map(function(x){return [x.id,nm(x),T(FC[x.f][0]),x.sl,x.pay,x.lo?T(LO[x.lo]):'',x.wl?'yes':''];}))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('职业配置会恢复。','Job config will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return;
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'g.nd[data-n]',attr:'data-n',name:function(el){return L('编辑节点','Edit node')+' · '+el.querySelector('text').textContent+' · '+el.getAttribute('data-n');},selected:function(el){return el.getAttribute('data-n')===S.sel;}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});
 var diagram=document.querySelector('.rm-cv svg');if(diagram){diagram.setAttribute('role','group');diagram.setAttribute('aria-label',L('职业配置图','Job configuration map'));}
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
