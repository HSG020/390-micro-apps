/* PawScale (redo of PawLog) — a pet's life read off a bathroom-scale dial and a stamped vaccine booklet.
   Multi-pet switcher; the dial needle shows the latest weight against a healthy band with a weigh-in trend strip.
   Today's log keeps minute-stamped records (meal, water, poop, medicine, walk, vomit) and medicine schedules with
   countdowns; the booklet stamps each vaccine/deworming with its next due date and flags overdue pages. Spending by
   category, family share via copy/paste code (nothing uploaded), CSV. Pets, records and amounts are fictional; not vet advice. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,D=864e5,H=36e5;
var KIND={feed:['🍚',LL('喂食','Meal')],water:['💧',LL('喝水','Water')],poop:['💩',LL('便便','Poop')],med:['💊',LL('喂药','Medicine')],walk:['🦮',LL('遛弯','Walk')],vomit:['🤢',LL('呕吐','Vomit')]};
var CAT={food:LL('粮食','Food'),vet:LL('看病','Vet'),toy:LL('玩具','Toys'),groom:LL('洗护','Grooming')};
function seed(){ var n=Date.now(); return {view:'scale',pet:'p1',pets:[{id:'p1',n:'Mochi',e:'🐱',lo:3.8,hi:4.6},{id:'p2',n:'Bobo',e:'🐶',lo:9,hi:11}],
 w:[{p:'p1',t:n-60*D,v:4.1},{p:'p1',t:n-40*D,v:4.3},{p:'p1',t:n-20*D,v:4.6},{p:'p1',t:n-3*D,v:4.8},{p:'p2',t:n-30*D,v:10.2},{p:'p2',t:n-5*D,v:10.0}],
 log:[{id:'g1',p:'p1',k:'feed',t:n-5*H},{id:'g2',p:'p1',k:'med',t:n-3*H},{id:'g3',p:'p2',k:'walk',t:n-2*H},{id:'g4',p:'p1',k:'poop',t:n-H}],
 meds:[{id:'m1',p:'p1',n:LL('益生菌','Probiotic'),every:12,last:n-3*H}],
 vac:[{id:'v1',p:'p1',n:LL('猫三联','FVRCP'),t:n-330*D,cyc:365},{id:'v2',p:'p1',n:LL('体内驱虫','Dewormer'),t:n-100*D,cyc:90},{id:'v3',p:'p2',n:LL('狂犬疫苗','Rabies'),t:n-200*D,cyc:365}],
 pay:[{p:'p1',c:'food',a:189},{p:'p1',c:'vet',a:260},{p:'p2',c:'food',a:240},{p:'p2',c:'toy',a:45}],err:null,code:''}; }
var st=PX.store('pawscale',seed,1),S=st.s; function save(){ st.save(); }
var ERR={w:LL('体重填 0.1–99.9 kg。','Weight: 0.1–99.9 kg.'),v:LL('名称 1–12 个字，周期 7–730 天。','Name 1–12 characters; cycle 7–730 days.'),a:LL('金额填 1–99999 的整数。','Amount: whole number 1–99999.'),c:LL('共享码无法识别。','That share code can’t be read.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="ps-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function pet(){ return S.pets.filter(function(p){ return p.id===S.pet; })[0]; }
function mine(a){ return S[a].filter(function(x){ return x.p===S.pet; }); }
function dailyLog(){return mine('log').filter(function(x){return new Date(x.t).toDateString()===new Date().toDateString();});}
function ago(t){ var m=Math.round((Date.now()-t)/6e4); return m<60?m+L(' 分钟前',' min ago'):Math.round(m/60)+L(' 小时前',' h ago'); }
function fmt(t){ var d=new Date(t); return (d.getMonth()+1)+'/'+d.getDate(); }
function dial(){ var p=pet(),ws=mine('w').sort(function(a,b){ return a.t-b.t; }),v=ws.length?ws[ws.length-1].v:0,mx=p.hi*1.5,ang=function(x){ return -120+Math.min(1,x/mx)*240; };
 function arc(a,b){ var r=80,f=function(d){ var q=(d-90)*Math.PI/180; return (100+r*Math.cos(q)).toFixed(1)+' '+(100+r*Math.sin(q)).toFixed(1); }; return 'M'+f(a)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+f(b); }
 var st2=v<p.lo?LL('偏轻','Under range'):v>p.hi?LL('偏重','Over range'):LL('在健康范围','In range');
 return '<div class="ps-dial"><svg viewBox="0 0 200 150" role="img" aria-label="'+L('体重秤表盘','Scale dial')+'"><path d="'+arc(-120,120)+'" class="trk"/><path d="'+arc(ang(p.lo),ang(p.hi))+'" class="ok"/><line x1="100" y1="100" x2="100" y2="34" class="ndl" transform="rotate('+ang(v)+' 100 100)"/><circle cx="100" cy="100" r="7" class="hub"/></svg><div class="ps-read"><b>'+v.toFixed(1)+'</b> kg<span class="'+(v<p.lo||v>p.hi?'bad':'')+'">'+T(st2)+' · '+p.lo+'–'+p.hi+' kg</span></div><div class="ps-strip">'+ws.map(function(w){ return '<span style="--h:'+(w.v/mx*100)+'%" title="'+w.v+'"><i></i><small>'+fmt(w.t)+'</small></span>'; }).join('')+'</div></div>'; }
function scale(){ var p=pet(),pay=mine('pay'),tot=pay.reduce(function(a,x){ return a+x.a; },0);
 return '<div class="ps-main"><section class="ps-card">'+dial()+'<form id="psW" class="ps-row" novalidate><label>'+L('今天称重 (kg)','Weigh-in (kg)')+'<input id="wV" inputmode="decimal"></label><button class="ps-b">'+L('上秤','Weigh')+'</button></form>'+errP(['w'])+'</section>'
 +'<section class="ps-card"><h2>'+L('今天','Today')+' · '+esc(p.n)+'</h2><div class="ps-kinds">'+Object.keys(KIND).map(function(k){ return '<button data-log="'+k+'">'+KIND[k][0]+' '+T(KIND[k][1])+'</button>'; }).join('')+'</div>'
 +(dailyLog().length?'<ul class="ps-log">'+dailyLog().sort(function(a,b){ return b.t-a.t; }).slice(0,8).map(function(x){ return '<li>'+KIND[x.k][0]+' '+T(KIND[x.k][1])+'<small>'+new Date(x.t).toTimeString().slice(0,5)+' · '+ago(x.t)+'</small><button class="ps-lk" data-dlog="'+x.id+'" aria-label="'+L('删除','Delete')+'">✕</button></li>'; }).join('')+'</ul>':'<p class="ps-mut">'+L('今天还没记录。点上面的按钮记一笔。','Nothing logged today — tap a button above.')+'</p>')
 +'<h3>'+L('用药提醒','Medicine schedule')+'</h3>'+(mine('meds').length?mine('meds').map(function(m){ var due=m.last+m.every*H-Date.now(); return '<div class="ps-med'+(due<=0?' late':'')+'">💊 '+esc(T(m.n))+' · '+L('每 ','every ')+m.every+'h<small>'+(due<=0?L('已到时间','Due now'):L('还有 ','in ')+Math.ceil(due/H)+'h')+'</small><button class="ps-lk" data-give="'+m.id+'">'+L('已喂','Given')+'</button></div>'; }).join(''):'<p class="ps-mut">'+L('没有用药计划。','No medicine schedule.')+'</p>')+'</section>'
 +'<section class="ps-card"><h2>'+L('花费','Spending')+' · ¥'+tot+'</h2>'+Object.keys(CAT).map(function(c){ var a=pay.filter(function(x){ return x.c===c; }).reduce(function(s,x){ return s+x.a; },0); return '<div class="ps-bar"><span>'+T(CAT[c])+'</span><i style="width:'+(tot?a/tot*100:0)+'%"></i><b>¥'+a+'</b></div>'; }).join('')+'<form id="psP" class="ps-row" novalidate><select id="pC">'+Object.keys(CAT).map(function(c){ return '<option value="'+c+'">'+T(CAT[c])+'</option>'; }).join('')+'</select><input id="pA" inputmode="numeric" placeholder="¥"><button class="ps-b">'+L('记账','Add')+'</button></form>'+errP(['a'])+'</section></div>'; }
function book(){ var vs=mine('vac');
 return '<div class="ps-main"><section class="ps-book"><h2>'+L('疫苗本','Vaccine booklet')+' · '+esc(pet().n)+'</h2>'+(vs.length?'<div class="ps-pages">'+vs.map(function(v){ var due=v.t+v.cyc*D,left=Math.ceil((due-Date.now())/D); return '<div class="ps-page'+(left<0?' over':left<30?' soon':'')+'"><b>'+esc(T(v.n))+'</b><span class="ps-stamp">'+fmt(v.t)+'</span><small>'+L('下次 ','Next ')+fmt(due)+' · '+(left<0?L('已过期 ','overdue ')+(-left)+L(' 天',' d'):left+L(' 天后',' d left'))+'</small><button class="ps-lk" data-stamp="'+v.id+'">'+L('今天已打，盖章','Done today — stamp')+'</button></div>'; }).join('')+'</div>':'<p class="ps-mut">'+L('还没有页。在右边加一项。','No pages yet — add one on the right.')+'</p>')+'</section>'
 +'<aside class="ps-side"><form id="psV" class="ps-card" novalidate><h2>'+L('加一页','Add a page')+'</h2><label>'+L('名称','Name')+'<input id="vN" maxlength="20"></label><label>'+L('周期（天）','Cycle (days)')+'<input id="vC" inputmode="numeric" value="365"></label><button class="ps-b">'+L('添加','Add')+'</button>'+errP(['v'])+'</form>'
 +'<section class="ps-card"><h2>'+L('家人共享','Family share')+'</h2><p class="ps-mut">'+L('复制共享码发给家人，对方粘贴导入。不上传任何数据。','Copy the code to a family member; they paste it to import. Nothing is uploaded.')+'</p><button class="ps-b o" data-act="copy">'+L('复制共享码','Copy share code')+'</button><label>'+L('粘贴共享码','Paste a code')+'<textarea id="cI" rows="2">'+esc(S.code)+'</textarea></label><button class="ps-b" data-act="imp">'+L('导入','Import')+'</button>'+errP(['c'])+'</section></aside></div>'; }
function paint(){ var tabs=[['scale',L('秤与日常','Scale & day')],['book',L('疫苗本','Booklet')]];
 $('#app').innerHTML=PX.ribbon(L('宠物与记录均为虚构；不是兽医建议','Pets and records are fictional; not vet advice'))+'<div class="ps-wrap"><header class="ps-h"><div><h1>PawScale</h1><p>'+L('称一称、记一笔、盖个章','Weigh it, log it, stamp it')+'</p></div><div class="ps-pets">'+S.pets.map(function(p){ return '<button aria-pressed="'+(S.pet===p.id)+'" data-pet="'+p.id+'">'+esc(p.e)+' '+esc(p.n)+'</button>'; }).join('')+'</div><nav class="ps-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='book'?book():scale())+'<div class="ps-foot"><button class="ps-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="ps-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function shareData(o,full){
 function arr(a){return Array.isArray(a)&&a.length<=5000;}
 function id(v){return typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v);}
 function text(v){return typeof v==='string'?v.length<=120:!!v&&typeof v.zh==='string'&&typeof v.en==='string'&&v.zh.length<=120&&v.en.length<=120;}
 function time(v){return typeof v==='number'&&v>=0&&Number.isFinite(new Date(v).getTime());}
 if(!o||!arr(o.pets)||!o.pets.length||o.pets.length>50||!arr(o.w)||!arr(o.vac))throw Error('shape');
 var ids=new Set();o.pets.forEach(function(p){if(!p||!id(p.id)||ids.has(p.id)||typeof p.n!=='string'||!p.n.trim()||p.n.length>40||typeof p.e!=='string'||p.e.length>20||!Number.isFinite(p.lo)||!Number.isFinite(p.hi)||p.lo<=0||p.hi<=p.lo)throw Error('pet');ids.add(p.id);});
 function ref(x){return x&&ids.has(x.p);}
 if(!o.w.every(function(x){return ref(x)&&Number.isFinite(x.v)&&x.v>=.1&&x.v<=99.9&&time(x.t);})||!o.vac.every(function(x){return ref(x)&&id(x.id)&&text(x.n)&&time(x.t)&&Number.isInteger(x.cyc)&&x.cyc>=7&&x.cyc<=730;}))throw Error('records');
 var log=full?o.log:S.log.filter(ref),meds=full?o.meds:S.meds.filter(ref),pay=full?o.pay:S.pay.filter(ref);
 if(!arr(log)||!arr(meds)||!arr(pay)||!log.every(function(x){return ref(x)&&id(x.id)&&Object.prototype.hasOwnProperty.call(KIND,x.k)&&time(x.t);})||!meds.every(function(x){return ref(x)&&id(x.id)&&text(x.n)&&Number.isFinite(x.every)&&x.every>0&&x.every<=730&&time(x.last);})||!pay.every(function(x){return ref(x)&&Object.prototype.hasOwnProperty.call(CAT,x.c)&&Number.isInteger(x.a)&&x.a>=1&&x.a<=99999;}))throw Error('details');
 return {pets:o.pets,w:o.w,vac:o.vac,log:log,meds:meds,pay:pay};
}
document.addEventListener('input',function(e){ if(e.target.id==='cI') S.code=e.target.value; });
document.addEventListener('submit',function(e){ e.preventDefault(); var f=e.target.id; S.err=null;
 if(f==='psW'){ var v=$('#wV').value.trim(); if(!/^\d{1,2}(\.\d)?$/.test(v)||+v<0.1) S.err='w'; else { S.w.push({p:S.pet,t:Date.now(),v:+v}); PX.toast(L('已记录体重','Weight saved')); } }
 if(f==='psP'){ var a=$('#pA').value.trim(); if(!/^\d{1,5}$/.test(a)||+a<1) S.err='a'; else S.pay.push({p:S.pet,c:$('#pC').value,a:+a}); }
 if(f==='psV'){ var n=$('#vN').value.trim(),c=$('#vC').value.trim(); if(!n||Array.from(n).length>12||!/^\d+$/.test(c)||+c<7||+c>730) S.err='v'; else S.vac.push({id:PX.uid('v'),p:S.pet,n:LL(n,n),t:Date.now(),cyc:+c}); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-pet],[data-log],[data-dlog],[data-give],[data-stamp]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view; else if(d.pet) S.pet=d.pet;
 else if(d.log){ S.log.push({id:PX.uid('g'),p:S.pet,k:d.log,t:Date.now()}); PX.toast(L('记下了','Logged')); }
 else if(d.dlog) S.log=S.log.filter(function(x){ return x.id!==d.dlog; });
 else if(d.give) S.meds.forEach(function(m){if(m.id===d.give){m.last=Date.now();S.log.push({id:PX.uid('g'),p:m.p,k:'med',t:m.last});}});
 else if(d.stamp){ S.vac.forEach(function(v){ if(v.id===d.stamp) v.t=Date.now(); }); PX.toast(L('已盖章','Stamped')); }
 else if(d.act==='copy'){var data={pets:S.pets,w:S.w,vac:S.vac,log:S.log,meds:S.meds,pay:S.pay};var code='PAW2:'+btoa(unescape(encodeURIComponent(JSON.stringify(data))));S.code=code;PX.copy(code,function(){PX.toast(L('共享码已复制','Share code copied'));});}
 else if(d.act==='imp'){try{if(!/^PAW[12]:/.test(S.code)||S.code.length>2000000)throw Error('code');var data=shareData(JSON.parse(decodeURIComponent(escape(atob(S.code.slice(5))))),S.code.indexOf('PAW2:')===0);PX.confirm(L('导入共享记录？','Import shared records?'),L('将替换宠物、体重和疫苗；新版也替换日常、用药和花费。旧版只保留仍有对应宠物的本地明细。','Replaces pets, weights and vaccines; new codes also replace logs, medicines and costs. Legacy codes retain only local details for matching pets.'),L('导入','Import'),function(){Object.keys(data).forEach(function(k){S[k]=data[k];});S.pet=S.pets[0].id;S.err=null;save();paint();PX.toast(L('已导入','Imported'));});return;}catch(e){S.err='c';}}
 else if(d.act==='csv'){ PX.csv('pawscale.csv',[[L('宠物','Pet'),L('类型','Type'),L('时间','Time'),L('数值','Value')]].concat(S.w.map(function(w){ return [S.pets.filter(function(p){ return p.id===w.p; })[0].n,L('体重','Weight'),new Date(w.t).toISOString().slice(0,10),w.v]; }),S.log.map(function(x){ return [S.pets.filter(function(p){ return p.id===x.p; })[0].n,T(KIND[x.k][1]),new Date(x.t).toISOString().slice(0,16),'']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('所有宠物记录回到示例。','All pet records return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
