/* PlotPlan — a small community cemetery's plot register drawn as a blueprint: four sections of numbered plots with paths and trees, plots shaded by status (available, reserved = hatched, interred = filled, maintenance = dashed amber); search a name to highlight the plot; select a plot to open its record card — reserve for a holder (initials + phone tail), record an interment (name, years, with checks), release a reservation, log a maintenance job; the title block keeps counts; register CSV and a plot certificate TXT. Names, plots and the cemetery are fictional; no payment is taken. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SEC=['A','B','C','D'], ST={a:LL('可用','Available'),r:LL('已预订','Reserved'),o:LL('已安葬','Interred'),m:LL('维护中','Maintenance')};
var NM=['E. Whitmore','H. Castillo','M. Okafor','R. Lindqvist','T. Brennan','S. Ivanova','J. Moreau','P. Haddad','L. Nakamura','G. Fitzroy','A. Kowalski','D. Ferreira'];
function seed(){ var ps=[], k=0; SEC.forEach(function(s,si){ for(var i=1;i<=12;i++){ var id=s+('0'+i).slice(-2), h=((si*12+i)*53+si*7)%97, p={id:id,st:'a',nm:'',by:'',dy:'',hd:'',ph:'',mt:''}; if(h<38){ p.st='o'; p.nm=NM[k%NM.length]; p.by=String(1920+(h*3)%50); p.dy=String(+p.by+55+h%30); k++; } else if(h<52){ p.st='r'; p.hd=['K.M.','R.T.','Y.L.','B.O.'][h%4]; p.ph=String(1000+h*71).slice(-4); } else if(h<58){ p.st='m'; p.mt=L('碑石扶正','Reset headstone'); } ps.push(p); } }); return {ps:ps,sel:'B04',q:''}; }
var st=PX.store('plotplan',seed,1),S=st.s; function save(){ st.save(); }
function P(id){ return S.ps.filter(function(p){return p.id===id;})[0]; }
function xy(id){ var s=SEC.indexOf(id[0]), i=+id.slice(1)-1, ox=[40,440,40,440][s], oy=[60,60,290,290][s]; return [ox+(i%6)*58, oy+Math.floor(i/6)*90]; }
function svg(){ var q=S.q.trim().toLowerCase(), hit=q?S.ps.filter(function(p){return p.nm&&p.nm.toLowerCase().indexOf(q)>=0;}).map(function(p){return p.id;}):[];
 var o='<svg viewBox="0 0 820 520"><defs><pattern id="hat" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#EAF2FF" stroke-width="1.2"/></pattern></defs>'
 +'<path d="M0 255 H820 M410 0 V520" stroke="#EAF2FF" stroke-width="22" stroke-opacity=".12"/><path d="M0 255 H820 M410 0 V520" stroke="#EAF2FF" stroke-dasharray="8 6" fill="none"/>'
 +[[395,30],[425,480],[790,250],[20,250],[395,490]].map(function(t){return '<circle cx="'+t[0]+'" cy="'+t[1]+'" r="12" fill="none" stroke="#EAF2FF"/><circle cx="'+t[0]+'" cy="'+t[1]+'" r="4" fill="#EAF2FF"/>';}).join('')
 +SEC.map(function(s,si){ var ox=[40,440,40,440][si], oy=[60,60,290,290][si]; return '<text x="'+ox+'" y="'+(oy-16)+'" font-size="15">'+L('区 ','SECTION ')+s+'</text>'; }).join('')
 +S.ps.map(function(p){ var c=xy(p.id); return '<g class="pl '+p.st+(p.id===S.sel?' on':'')+(hit.indexOf(p.id)>=0?' hit':'')+'" data-p="'+p.id+'"><rect x="'+c[0]+'" y="'+c[1]+'" width="46" height="70" rx="2"/><text x="'+(c[0]+23)+'" y="'+(c[1]+40)+'" font-size="14" text-anchor="middle">'+p.id+'</text></g>'; }).join('')+'<text x="760" y="40" font-size="14">N ↑</text></svg>';
 return [o,hit]; }
function card(){ var p=P(S.sel); if(!p) return ''; var f='';
 if(p.st==='a') f='<div class="pp-row"><label>'+L('预订人缩写','Holder initials')+'<input id="hd" placeholder="A.B." style="width:90px"></label><label>'+L('电话后四位','Phone last 4')+'<input id="ph" style="width:80px"></label><button class="pp-b k" data-act="res">'+L('登记预订','Reserve')+'</button></div><div class="pp-row"><label>'+L('安葬者','Name')+'<input id="nm" style="width:150px"></label><label>'+L('生年','Born')+'<input id="by" style="width:70px"></label><label>'+L('卒年','Died')+'<input id="dy" style="width:70px"></label><button class="pp-b" data-act="int">'+L('登记安葬','Record interment')+'</button></div>';
 if(p.st==='r') f='<p>'+L('预订人 ','Holder ')+esc(p.hd)+' · ☎ ****'+esc(p.ph)+'</p><div class="pp-row"><label>'+L('安葬者','Name')+'<input id="nm" style="width:150px"></label><label>'+L('生年','Born')+'<input id="by" style="width:70px"></label><label>'+L('卒年','Died')+'<input id="dy" style="width:70px"></label><button class="pp-b k" data-act="int">'+L('登记安葬','Record interment')+'</button><button class="pp-b" data-act="rel">'+L('取消预订','Release')+'</button></div>';
 if(p.st==='o') f='<p style="font:16px HD Space Mono" data-noi18n>'+esc(p.nm)+' · '+p.by+'–'+p.dy+'</p><div class="pp-row"><button class="pp-b k" data-act="cert">'+L('墓位证明 TXT','Plot certificate TXT')+'</button></div>';
 if(p.st==='o'&&p.mt)f+='<p>'+L('维护：','Maintenance: ')+esc(p.mt)+'</p><button class="pp-b k" data-act="done">'+L('维护完成','Mark done')+'</button>';
 if(p.st==='m') f='<p>'+L('维护：','Maintenance: ')+esc(p.mt)+'</p><div class="pp-row"><button class="pp-b k" data-act="done">'+L('维护完成','Mark done')+'</button></div>';
 return '<div class="pp-cd"><h2>'+L('墓位 ','PLOT ')+p.id+' · '+esc(T(ST[p.st]))+'</h2>'+f+(p.st!=='m'&&p.st!=='o'?'':'')+(p.st!=='m'?'<div class="pp-row"><input id="mt" placeholder="'+L('维护事项，如：补种草皮','Job, e.g. reseed grass')+'" style="flex:1;min-width:160px;font:15px HD Space Mono;padding:5px;border:1px solid #8C97A8"><button class="pp-b" data-act="mt">'+L('登记维护','Log maintenance')+'</button></div>':'')+'<div class="pp-er" id="er"></div></div>'; }
function renderPage(){ var v=svg(), c={}; S.ps.forEach(function(p){ c[p.st]=(c[p.st]||0)+1; });
 $('#app').innerHTML=PX.ribbon(L('墓园、姓名与墓位均为虚构；不收取任何款项','Fictional cemetery, names and plots; no payment is taken'))+'<div class="pp-w"><div class="pp-sh"><div class="pp-top"><h1>PLOTPLAN</h1><span>'+L('松岭社区墓园 · 墓位总图','Pine Ridge Community Cemetery · plot plan')+'</span><span style="flex:1"></span><input id="q" placeholder="'+L('查找姓名…','Find a name…')+'" value="'+esc(S.q)+'"><span>'+(S.q?L('找到 '+v[1].length+' 处','Found '+v[1].length):'')+'</span></div><div class="pp-map">'+v[0]+'</div><div class="pp-lg">'+['a','r','o','m'].map(function(k){return '<span><i style="'+({a:'',r:'background:repeating-linear-gradient(45deg,#EAF2FF 0 1px,transparent 1px 5px)',o:'background:rgba(255,255,255,.45)',m:'border:1px dashed #FFD36B'})[k]+'"></i>'+esc(T(ST[k]))+' '+(c[k]||0)+'</span>';}).join('')+'<span style="flex:1"></span><button class="pp-b w" data-act="csv">CSV</button><button class="pp-b w" data-act="reset">'+L('恢复演示','Restore')+'</button></div>'+card()+'<div class="pp-tb"><div><b>'+L('图名','TITLE')+'</b>'+L('墓位总图','PLOT PLAN')+'</div><div><b>'+L('图号','SHEET')+'</b>PR-01</div><div><b>'+L('比例','SCALE')+'</b>1:200</div><div><b>'+L('更新','REV')+'</b>'+new Date().toLocaleDateString('sv')+'</div></div></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='q'){ S.q=e.target.value; save(); paint(); var q=$('#q'); q.focus(); q.setSelectionRange(q.value.length,q.value.length); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-p],[data-act]'); if(!b) return; var d=b.dataset||{}, p=P(S.sel), er=function(m){ $('#er').textContent=m; };
 var pid=b.getAttribute('data-p'); if(pid){ S.sel=pid; save(); paint(); return; }
 var a=b.getAttribute('data-act'), y=new Date().getFullYear();
 if(a==='res'){ var h=$('#hd').value.trim(), ph=$('#ph').value.trim(); if(!/^([A-Za-z]\.?){1,3}$/.test(h)) return er(L('缩写如 A.B.（不填全名）','Initials like A.B. (no full names)')); if(!/^\d{4}$/.test(ph)) return er(L('电话只填后四位数字','Phone: last 4 digits only')); p.st='r'; p.hd=h.toUpperCase(); p.ph=ph; PX.toast(L(p.id+' 已预订',p.id+' reserved')); }
 else if(a==='int'){ var n=$('#nm').value.trim(), by=+$('#by').value, dy=+$('#dy').value; if(n.length<2) return er(L('请填写姓名','Enter a name')); if(!Number.isInteger(by)||!Number.isInteger(dy)||!(by>=1850&&by<=y)||!(dy>=1850&&dy<=y)) return er(L('年份需在 1850–'+y+' 之间','Years must be 1850–'+y)); if(dy<by) return er(L('卒年不能早于生年','Year of death can’t be before birth')); if(dy-by>120) return er(L('年龄超过 120 岁，请核对','Over 120 years — please check')); p.st='o'; p.nm=n; p.by=String(by); p.dy=String(dy); p.hd=''; p.ph=''; }
 else if(a==='rel'){ PX.confirm(L('取消预订？','Release reservation?'),L(p.id+' 会恢复为可用。',p.id+' becomes available.'),L('取消预订','Release'),function(){ p.st='a'; p.hd=''; p.ph=''; save(); paint(); },true); return; }
 else if(a==='mt'){ var m=$('#mt').value.trim(); if(m.length<2) return er(L('请写维护事项','Describe the job')); if(p.st==='o'){ PX.toast(L('已记录维护（墓位仍为已安葬）：','Logged (plot stays interred): ')+m); p.mt=m; } else { p.pv=p.st; p.st='m'; p.mt=m; } }
 else if(a==='done'){ if(p.st==='m')p.st=p.pv||'a'; p.mt=''; delete p.pv; PX.toast(L('维护完成','Maintenance done')); }
 else if(a==='cert'){ HD.download('plot-'+p.id+'.txt',[L('松岭社区墓园 · 墓位证明','Pine Ridge Community Cemetery · plot certificate'),'',L('墓位：','Plot: ')+p.id+L('（'+p.id[0]+' 区）',' (Section '+p.id[0]+')'),L('安葬者：','Interred: ')+p.nm+' ('+p.by+'–'+p.dy+')','',L('演示文件：墓园与姓名均为虚构。','Demo document: fictional cemetery and names.')].join('\n')+'\n','text/plain'); return; }
 else if(a==='csv'){ PX.csv('plotplan-register.csv',[['plot','section','status','name','born','died','holder','phone_last4','maintenance']].concat(S.ps.map(function(x){return [x.id,x.id[0],T(ST[x.st]),x.nm,x.by,x.dy,x.hd,x.ph,x.mt];}))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('墓位登记会恢复。','The register will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'g.pl[data-p]',attr:'data-p',name:function(el){var p=P(el.getAttribute('data-p'));return L('选择墓位','Select plot')+' '+p.id+' · '+T(ST[p.st])+(p.nm?' · '+p.nm:p.hd?' · '+p.hd:'');},selected:function(el){return el.getAttribute('data-p')===S.sel;}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});
 var diagram=document.querySelector('.pp-map svg');if(diagram){diagram.setAttribute('role','group');diagram.setAttribute('aria-label',L('墓位选择图','Plot selection map'));}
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
