/* TreadCheck — tyre inspection sheet for a tyre shop. Each car is drawn from above with four tyres coloured by verdict:
   tread under 1.6 mm or a sidewall bulge means replace now, under 4 mm replace soon, pressure more than 20% off spec is
   flagged. The sheet lists a verdict per tyre and a replacement quote. Fictional customers; nothing is sent. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var POS={fl:LL('左前','Front left'),fr:LL('右前','Front right'),rl:LL('左后','Rear left'),rr:LL('右后','Rear right')};
var V={ok:{n:LL('良好','Good'),c:'#2E7D32'},soon:{n:LL('尽早更换','Replace soon'),c:'#E09F1F'},now:{n:LL('立即更换','Replace now'),c:'#C62828'},none:{n:LL('未检测','Not checked'),c:'#9AA5B1'}};
function tire(d,p,b){ return {d:d,p:p,b:!!b}; }
function seed(){ return {sel:'k1',err:null,draft:null,price:420,spec:2.4,
 cars:[{id:'k1',pl:LL('苏E·82M17','SE-82M17'),m:LL('白色轿车','White saloon'),t:{fl:tire(3.2,2.3),fr:tire(1.4,2.2),rl:tire(5.1,1.8),rr:tire(4.8,2.4,1)},log:[{a:LL('右后胎侧鼓包','Bulge on rear-right sidewall')}]},
 {id:'k2',pl:LL('苏E·3Q605','SE-3Q605'),m:LL('灰色 SUV','Grey SUV'),t:{fl:tire(6.2,2.5),fr:tire(6.0,2.5),rl:tire(5.8,2.4),rr:tire(5.9,2.4)},log:[]},
 {id:'k3',pl:LL('苏E·7N231','SE-7N231'),m:LL('红色两厢车','Red hatchback'),t:{fl:null,fr:null,rl:null,rr:null},log:[]}]}; }
var st=PX.store('treadcheck',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function car(){ return S.cars.filter(function(c){ return c.id===S.sel; })[0]; }
function verdict(t){ if(!t) return 'none'; if(t.d<1.6||t.b) return 'now'; if(t.d<4) return 'soon'; return 'ok'; }
function pflag(t){ return t&&Math.abs(t.p-S.spec)/S.spec>0.2; }
function svg(c){ var xy={fl:[110,80],fr:[290,80],rl:[110,250],rr:[290,250]};
 return '<svg viewBox="0 0 400 330" class="lu-svg" role="group" aria-label="'+L('四条轮胎状态','Four tyre verdicts')+'"><rect x="130" y="30" width="140" height="270" rx="50" fill="#CBD2D9"/><rect x="150" y="80" width="100" height="56" rx="12" fill="#E4F0FB"/><rect x="150" y="210" width="100" height="44" rx="12" fill="#E4F0FB"/>'
 +Object.keys(xy).map(function(k){ var t=c.t[k],v=verdict(t),p=xy[k]; return '<g class="lu-tire'+(S.pos===k?' on':'')+'" data-pos="'+k+'" role="button" tabindex="0" aria-pressed="'+((S.pos||'fl')===k)+'" aria-label="'+T(POS[k])+' '+T(V[v].n)+'"><rect x="'+(p[0]-26)+'" y="'+(p[1]-46)+'" width="52" height="92" rx="14" fill="#1F2933" stroke="'+V[v].c+'" stroke-width="8"/>'+[0,1,2,3,4].map(function(i){ return '<line x1="'+(p[0]-16)+'" y1="'+(p[1]-34+i*17)+'" x2="'+(p[0]+16)+'" y2="'+(p[1]-28+i*17)+'" stroke="#52606D" stroke-width="'+(t?Math.max(1,Math.min(6,t.d)):2)+'"/>'; }).join('')+(pflag(t)?'<circle cx="'+(p[0]+(k[1]==='l'?-40:40))+'" cy="'+p[1]+'" r="10" fill="#E09F1F"/>':'')+'</g>'; }).join('')+'</svg>'; }
function paint(){var focused=document.activeElement, focusId=focused&&focused.matches('g[data-pos],button.lu-pick')?focused.getAttribute('data-pos'):null, focusTag=focused&&focused.tagName;  var c=car(),dr=S.draft||{},pos=S.pos||'fl',t=c&&c.t[pos];
 var now=c?Object.keys(POS).filter(function(k){ return verdict(c.t[k])==='now'; }).length:0;
 $('#app').innerHTML=PX.ribbon(L('客户与车辆为虚构示例；建议仅供演示，以实际检测为准','Customers and cars are fictional; advice is for illustration only'))+'<div class="lu-wrap"><header class="lu-h"><h1>TreadCheck</h1><p>'+L('点一条胎，量花纹深度和胎压，看胎侧有没有鼓包。低于 1.6 mm 或鼓包标红“立即更换”，低于 4 mm 标黄“尽早更换”，胎压偏离标准 20% 以上打点提醒。','Tap a tyre, measure tread depth and pressure, check the sidewall. Under 1.6 mm or a bulge shows red “replace now”, under 4 mm amber “replace soon”, and pressure more than 20% off spec gets a dot.')+'</p></header>'
 +'<div class="lu-cars" role="tablist">'+S.cars.map(function(x){ var n=Object.keys(POS).filter(function(k){ return verdict(x.t[k])==='now'; }).length; return '<button role="tab" aria-selected="'+(x.id===S.sel)+'" class="lu-car'+(x.id===S.sel?' on':'')+'" data-car="'+x.id+'"><b>'+esc(tx(x.pl))+'</b><span>'+esc(tx(x.m))+'</span>'+(n?'<em>'+L(n+' 条要换',n+' to replace')+'</em>':'')+'</button>'; }).join('')+'</div>'
 +(c?'<div class="lu-main"><section class="lu-card">'+svg(c)+'<ul class="lu-list">'+Object.keys(POS).map(function(k){ var x=c.t[k],v=verdict(x); return '<li data-pos="'+k+'" class="'+(pos===k?'on':'')+'"><button type="button" class="lu-pick" data-pos="'+k+'" aria-pressed="'+(pos===k)+'"><b>'+T(POS[k])+'</b><span>'+(x?x.d.toFixed(1)+' mm · '+x.p.toFixed(1)+' bar'+(x.b?L(' · 鼓包',' · bulge'):''):'—')+'</span><em style="color:'+V[v].c+'">'+T(V[v].n)+(pflag(x)?L('，胎压异常',', pressure off'):'')+'</em></button></li>'; }).join('')+'</ul></section>'
 +'<section class="lu-card"><h2>'+L('检测 · ','Inspect · ')+T(POS[pos])+'</h2><form id="tf" class="lu-form" novalidate><div class="lu-two"><label>'+L('花纹深度 (mm)','Tread depth (mm)')+'<input id="t-d" inputmode="decimal" value="'+esc(dr.d!=null?dr.d:(t?t.d:''))+'"></label><label>'+L('胎压 (bar)','Pressure (bar)')+'<input id="t-p" inputmode="decimal" value="'+esc(dr.p!=null?dr.p:(t?t.p:''))+'"></label></div><label class="lu-chk"><input type="checkbox" id="t-b"'+((dr.b!=null?dr.b:t&&t.b)?' checked':'')+'>'+L('胎侧有鼓包或割伤','Bulge or cut on the sidewall')+'</label><button class="lu-b">'+L('记下这条胎','Save this tyre')+'</button></form>'+(S.err?'<p class="lu-err" role="alert">'+T(S.err)+'</p>':'')
 +'<div class="lu-quote"><b>'+L('报价','Quote')+'</b><span>'+L('立即更换 '+now+' 条 × ¥'+S.price,'Replace now: '+now+' × ¥'+S.price)+'</span><strong>¥'+(now*S.price)+'</strong></div>'
 +(c.log.length?'<ul class="lu-log">'+c.log.slice(-4).reverse().map(function(x){ return '<li>'+esc(tx(x.a))+'</li>'; }).join('')+'</ul>':'')+'</section></div>':'<p class="lu-empty">'+L('还没有车，先登记一台。','No cars yet — register one.')+'</p>')
 +'<section class="lu-card"><h2>'+L('登记新车','Register a car')+'</h2><form id="cf" class="lu-form lu-row" novalidate><label>'+L('车牌','Plate')+'<input id="c-p" maxlength="10" value="'+esc(S.cd&&S.cd.p||'')+'"></label><label>'+L('车型颜色','Model and colour')+'<input id="c-m" maxlength="16" value="'+esc(S.cd&&S.cd.m||'')+'"></label><button class="lu-b">'+L('登记','Register')+'</button></form>'+(S.cerr?'<p class="lu-err" role="alert">'+T(S.cerr)+'</p>':'')+'</section>'
 +'<div class="lu-foot"><button class="lu-b o" data-act="csv">'+L('导出检测单 CSV','Export sheet CSV')+'</button>'+(c?'<button class="lu-lk" data-act="del">'+L('删除这台车','Delete this car')+'</button>':'')+'<button class="lu-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>';  if(focusId!=null){var next=Array.from(document.querySelectorAll('g[data-pos],button.lu-pick')).filter(function(el){return el.tagName===focusTag&&el.getAttribute('data-pos')===focusId;})[0];if(next)next.focus({preventScroll:true});}}
function num(v){ return v===''||isNaN(+v)?null:+v; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='tf'&&id!=='cf') return; e.preventDefault();
 if(id==='tf'){ var c=car(),pos=S.pos||'fl',dv=$('#t-d').value.trim(),pv=$('#t-p').value.trim(),b=$('#t-b').checked,d=num(dv),p=num(pv); S.draft={d:dv,p:pv,b:b};
  if(d===null||d<0||d>12) S.err=LL('花纹深度填 0 到 12 mm','Tread depth must be 0 to 12 mm');
  else if(p===null||p<0.5||p>4) S.err=LL('胎压填 0.5 到 4 bar','Pressure must be 0.5 to 4 bar');
  else { c.t[pos]={d:d,p:p,b:b}; var v=verdict(c.t[pos]); if(v!=='ok') c.log.push({a:LL(POS[pos].zh+'：'+V[v].n.zh+'（'+d+' mm）',POS[pos].en+': '+V[v].n.en+' ('+d+' mm)')}); S.err=null; S.draft=null; var ks=Object.keys(POS),nx=ks.filter(function(k){ return !c.t[k]; })[0]; if(nx) S.pos=nx; }
 } else { var pl=$('#c-p').value.trim(),m=$('#c-m').value.trim(); S.cd={p:pl,m:m};
  if(pl.length<4) S.cerr=LL('车牌至少 4 位','Plate needs at least 4 characters');
  else if(S.cars.some(function(x){ return tx(x.pl).toUpperCase()===pl.toUpperCase(); })) S.cerr=LL('这台车已经登记过','That car is already registered');
  else if(!m) S.cerr=LL('写一下车型颜色，方便找车','Add model and colour so the car is easy to find');
  else { var n={id:PX.uid(),pl:pl,m:m,t:{fl:null,fr:null,rl:null,rr:null},log:[]}; S.cars.push(n); S.sel=n.id; S.pos='fl'; S.cerr=null; S.cd=null; S.err=null; S.draft=null; } }
 save(); paint(); });
document.addEventListener('keydown',function(e){var t=e.target.closest('g[data-pos],button.lu-pick');if(!t||e.target!==t||t.closest('.hd-bar,.hd-panel,.px-modal')||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();if(!e.repeat)t.dispatchEvent(new MouseEvent('click',{bubbles:true}));});
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-car],[data-pos],[data-act]'); if(!t) return; var d=t.dataset;
 if(d.car){ S.sel=d.car; S.pos='fl'; S.err=null; S.draft=null; save(); paint(); return; }
 if(d.pos){ S.pos=d.pos; S.err=null; S.draft=null; save(); paint(); return; }
 if(d.act==='del'){ var c=car(); PX.confirm(L('删除 '+esc(tx(c.pl))+'？','Delete '+esc(tx(c.pl))+'?'),L('这台车的检测记录也会删除。','Its inspection record goes too.'),L('删除','Delete'),function(){ S.cars=S.cars.filter(function(x){ return x!==c; }); S.sel=S.cars[0]&&S.cars[0].id; save(); paint(); },true); return; }
 if(d.act==='csv'){ var rows=[[L('车牌','Plate'),L('车型','Model'),L('位置','Position'),L('花纹 mm','Tread mm'),L('胎压 bar','Pressure bar'),L('鼓包','Bulge'),L('结论','Verdict')]]; S.cars.forEach(function(c){ Object.keys(POS).forEach(function(k){ var x=c.t[k]; rows.push([tx(c.pl),tx(c.m),T(POS[k]),x?x.d:'',x?x.p:'',x&&x.b?L('是','Yes'):'',T(V[verdict(x)].n)]); }); }); PX.csv('treadcheck-sheet.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('车辆和检测回到示例。','Cars and inspections return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.cerr=null; paint(); }); paint();
})();
