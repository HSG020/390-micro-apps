/* GaugeRound — a shop's monthly fire-extinguisher round. Six extinguishers at fixed spots; each month every one needs a check:
   gauge needle zone, safety pin and seal, hose, nothing blocking it, and the checker's name. Red or yellow needle, a broken
   seal or a cracked hose sends it for refill or repair and leaves the spot uncovered until a spare is put there; dry-powder
   units past 10 years from manufacture are retired. Fictional shop; not a substitute for a licensed fire-safety inspection. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SP=[LL('后厨灶台旁','By the kitchen range'),LL('收银台','Cash desk'),LL('后门','Back door'),LL('仓库','Storeroom'),LL('二楼走廊','Upstairs corridor'),LL('楼梯口','Stairwell')];
var TY={dp:LL('干粉 4kg','Dry powder 4 kg'),co:LL('二氧化碳 3kg','CO₂ 3 kg'),wb:LL('水基 3L','Water-based 3 L')};
var ZN={g:LL('绿区','Green'),r:LL('红区（压力不足）','Red (low)'),y:LL('黄区（压力过高）','Yellow (high)')};
function seed(){ return {m:'2026-10',err:null,sel:0,spare:1,rep:1,
 u:[{t:'dp',y:2019,last:'2026-10',z:'g',s:'ok'},{t:'co',y:2022,last:'2026-09',z:'g',s:'ok'},{t:'dp',y:2015,last:'2026-09',z:'g',s:'ok'},{t:'dp',y:2021,last:'2026-09',z:'r',s:'away'},{t:'wb',y:2023,last:'2026-10',z:'g',s:'ok'},{t:'dp',y:2020,last:'2026-09',z:'g',s:'ok'}],
 log:[{k:0,m:'2026-10',z:'g',ok:true,by:'Liu'},{k:3,m:'2026-09',z:'r',ok:false,by:'Liu'},{k:4,m:'2026-10',z:'g',ok:true,by:'Liu'}]}; }
var st=PX.store('gaugeround',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function inventories(){
 if(!Array.isArray(S.repairs)){ S.repairs=S.u.filter(function(x){ return x.s==='away'; }).map(function(x){return {t:x.t,y:x.y};}); while(S.repairs.length<S.rep) S.repairs.push({t:'dp',y:+S.m.slice(0,4)-1}); }
 if(!Array.isArray(S.spares)){ S.spares=[]; while(S.spares.length<S.spare) S.spares.push({t:'dp',y:+S.m.slice(0,4)}); }
 S.rep=S.repairs.length; S.spare=S.spares.length;
}
inventories();
function yr(){ return +S.m.slice(0,4); }
function old(x){ return x.t==='dp'&&yr()-x.y>=10; }
function due(x){ return x.s==='ok'&&x.last!==S.m; }
function nextM(m){ var y=+m.slice(0,4),n=+m.slice(5)+1; if(n>12){ n=1; y++; } return y+'-'+(n<10?'0':'')+n; }
function gauge(x){ var a=x.z==='g'?0:x.z==='r'?-60:60,r=a*Math.PI/180;
 return '<svg viewBox="0 0 400 216" class="qf-svg" role="img" aria-label="'+L('压力表指针在'+T(ZN[x.z]),'Gauge needle: '+ZN[x.z].en)+'"><rect width="400" height="216" fill="#F7ECEA"/><circle cx="200" cy="120" r="88" fill="#fff" stroke="#2A1515" stroke-width="5"/>'
 +'<path d="M128 70 A88 88 0 0 1 166 42 L178 64 A62 62 0 0 0 150 84 Z" fill="#DC2626"/><path d="M166 42 A88 88 0 0 1 234 42 L222 64 A62 62 0 0 0 178 64 Z" fill="#16A34A"/><path d="M234 42 A88 88 0 0 1 272 70 L250 84 A62 62 0 0 0 222 64 Z" fill="#EAB308"/>'
 +'<line x1="200" y1="120" x2="'+(200+Math.sin(r)*74).toFixed(1)+'" y2="'+(120-Math.cos(r)*74).toFixed(1)+'" stroke="#2A1515" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="120" r="8" fill="#2A1515"/><text x="200" y="168" font-size="15" text-anchor="middle" fill="#2A1515">MPa</text></svg>'; }
function paint(){ var x=S.u[S.sel],dueN=S.u.filter(due).length,away=S.u.filter(function(z){ return z.s!=='ok'; }).length;
 $('#app').innerHTML=PX.ribbon(L('门店为虚构示例，不能代替有资质的消防检查','A fictional shop; not a substitute for a licensed fire-safety inspection'))+'<div class="qf-wrap"><header class="qf-h"><h1>GaugeRound</h1><p>'+L('店里 6 个灭火器，每月每个都要查：压力表指针在哪个区、保险销和铅封、喷管、前面有没有被挡，查的人签名。指针在红区或黄区、铅封断、喷管裂，就送去充装维修，那个位置在放上备用瓶之前标成“无灭火器”；干粉灭火器出厂满 10 年直接报废。','Six extinguishers in the shop, each checked every month: where the gauge needle sits, the safety pin and seal, the hose, whether anything blocks it, and who checked. A red or yellow needle, a broken seal or a cracked hose sends it for refill or repair, and the spot shows "no extinguisher" until a spare goes there; dry-powder units 10 years past manufacture are retired.')+'</p></header>'
 +'<div class="qf-kpi"><div><b>'+S.m+'</b><span>'+L('本月','This month')+'</span></div><div class="'+(dueN?'bad':'')+'"><b>'+dueN+'</b><span>'+L('本月还没查','Not yet checked')+'</span></div><div class="'+(away?'bad':'')+'"><b>'+away+'</b><span>'+L('位置空着','Spots uncovered')+'</span></div></div>'
 +'<div class="qf-main"><section class="qf-card"><div class="qf-tabs">'+S.u.map(function(z,i){ return '<button class="qf-tab'+(i===S.sel?' on':'')+(z.s!=='ok'?' bad':'')+(due(z)?' due':'')+'" data-sel="'+i+'">'+(i+1)+'. '+T(SP[i])+'</button>'; }).join('')+'</div>'
 +(x.s==='ok'?gauge(x):'<p class="qf-flags" role="alert">'+(x.s==='away'?L('这个位置没有灭火器：送修中','No extinguisher here: away for repair'):L('这个位置没有灭火器：已报废','No extinguisher here: retired'))+'</p>')
 +'<h2>'+(S.sel+1)+'. '+T(SP[S.sel])+'</h2><p class="qf-note">'+T(TY[x.t])+' · '+L('出厂 '+x.y+' 年','made '+x.y)+' · '+L('上次检查 '+x.last,'last checked '+x.last)+(old(x)&&x.s==='ok'?L(' · 已满 10 年',' · 10 years old'):'')+'</p>'
 +(x.s!=='ok'?'<button class="qf-b" data-act="spare"'+(S.spare?'':' disabled')+'>'+L('放上备用瓶（剩 '+S.spare+' 个）','Put a spare here ('+S.spare+' left)')+'</button>':old(x)?'<button class="qf-b warn" data-act="retire">'+L('满 10 年，报废','10 years old: retire')+'</button>':due(x)?'<form id="cf" class="qf-form" novalidate><fieldset class="qf-zone"><legend>'+L('压力表指针','Gauge needle')+'</legend>'+Object.keys(ZN).map(function(k){ return '<label><input type="radio" name="z" value="'+k+'"> '+T(ZN[k])+'</label>'; }).join('')+'</fieldset><label class="qf-chk"><input type="checkbox" id="c-p"> '+L('保险销和铅封完好','Pin and seal intact')+'</label><label class="qf-chk"><input type="checkbox" id="c-h"> '+L('喷管无裂口、无堵塞','Hose not cracked or blocked')+'</label><label class="qf-chk"><input type="checkbox" id="c-b"> '+L('前面没被货物挡住','Nothing stacked in front')+'</label><label>'+L('检查人','Checked by')+'<input id="c-w" maxlength="12"></label><button class="qf-b">'+L('记下本月检查','Record this month')+'</button></form>':'<p class="qf-ok">'+L('本月已查，正常。','Checked this month: OK.')+'</p>')
 +(S.err?'<p class="qf-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="qf-card"><div class="qf-row"><button class="qf-b o" data-act="month">'+L('到下个月','Next month')+'</button><button class="qf-b o" data-act="back"'+(S.rep?'':' disabled')+'>'+L('修好拿回来一个（在修 '+S.rep+'）','A repaired unit is back ('+S.rep+' at repair)')+'</button></div>'
 +'<h2>'+L('检查记录','Check log')+'</h2>'+(S.log.length?'<ol class="qf-log">'+S.log.slice().reverse().map(function(z){ return '<li class="'+(z.ok?'':'bad')+'"><b>'+z.m+' · '+(z.k+1)+'. '+T(SP[z.k])+'</b><span>'+(z.ev?T(z.ev):(z.ok?L('正常','OK'):L('送修','Sent for repair'))+' · '+T(ZN[z.z])+' · '+esc(tx(z.by)))+'</span></li>'; }).join('')+'</ol>':'<p class="qf-note">'+L('还没有记录。','No log yet.')+'</p>')+'</section></div>'
 +'<div class="qf-foot"><button class="qf-b o" data-act="csv">'+L('导出检查记录 CSV','Export check log CSV')+'</button><button class="qf-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='cf') return; e.preventDefault(); var x=S.u[S.sel];
 var z=document.querySelector('input[name=z]:checked'),p=$('#c-p').checked,h=$('#c-h').checked,b=$('#c-b').checked,w=$('#c-w').value.trim();
 if(!z) S.err=LL('看一下指针在哪个区','Note which zone the needle is in');
 else if(w.length<1) S.err=LL('写一下检查人','Enter who checked');
 else if(z.value==='g'&&p&&h&&!b) S.err=LL('先移开遮挡物，再确认本月检查','Clear the obstruction before completing this month’s check');
 else { x.last=S.m; x.z=z.value; var ok=z.value==='g'&&p&&h;
  S.log.push({k:S.sel,m:S.m,z:z.value,ok:ok,by:w,pin:p,hose:h,clear:b}); S.err=null;
  if(!ok){ x.s='away'; S.repairs.push({t:x.t,y:x.y}); S.rep=S.repairs.length; PX.toast(L('已送修，位置空着','Sent for repair; spot uncovered')); }
  else PX.toast(L('正常','OK')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-sel]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.sel!=null){ S.sel=+d.sel; S.err=null; save(); paint(); return; }
 if(d.act==='month'){ S.m=nextM(S.m); S.err=null; save(); paint(); return; }
 if(d.act==='spare'){ var x=S.u[S.sel]; if(!S.spare) return; var spare=S.spares.shift(); S.spare=S.spares.length; if(old(spare)){ S.log.push({k:S.sel,m:S.m,z:'g',ok:false,by:'—',ev:LL('备用瓶满 10 年报废，位置仍空着','Spare retired at 10 years; spot still uncovered')}); save(); paint(); return; } S.u[S.sel]={t:spare.t,y:spare.y,last:S.m,z:'g',s:'ok'}; S.log.push({k:S.sel,m:S.m,z:'g',ok:true,by:'—',ev:LL('放上备用瓶','Spare put in place')}); save(); paint(); return; }
 if(d.act==='back'){ if(!S.rep) return; var repaired=S.repairs.shift(); S.rep=S.repairs.length; if(old(repaired)){ S.log.push({k:S.sel,m:S.m,z:'g',ok:false,by:'—',ev:LL('维修期间满 10 年，报废','Reached 10 years during repair; retired')}); save(); paint(); return; } var i=-1; S.u.forEach(function(z,k){ if(i<0&&z.s!=='ok') i=k; }); if(i>=0){ S.u[i]={t:repaired.t,y:repaired.y,last:S.m,z:'g',s:'ok'}; S.log.push({k:i,m:S.m,z:'g',ok:true,by:'—',ev:LL('修好的放到这里','Repaired unit put here')}); } else { S.spares.push(repaired); S.spare=S.spares.length; S.log.push({k:S.sel,m:S.m,z:'g',ok:true,by:'—',ev:LL('修好的留作备用瓶','Repaired unit kept as a spare')}); } save(); paint(); return; }
 if(d.act==='retire'){ PX.confirm(L('报废这个灭火器？','Retire this extinguisher?'),L(T(SP[S.sel])+'会空着，直到放上备用瓶。',SP[S.sel].en+' stays uncovered until a spare is put there.'),L('报废','Retire'),function(){ S.u[S.sel].s='gone'; S.log.push({k:S.sel,m:S.m,z:'g',ok:false,by:'—',ev:LL('满 10 年报废','Retired at 10 years')}); save(); paint(); },true); return; }
 if(d.act==='csv'){ var rows=[[L('月份','Month'),L('位置','Spot'),L('指针','Needle'),L('结果','Result'),L('检查人','Checked by'),L('保险销铅封','Pin and seal'),L('喷管完好','Hose sound'),L('无物品遮挡','Unobstructed')]]; S.log.forEach(function(z){ rows.push([z.m,T(SP[z.k]),T(ZN[z.z]),z.ev?T(z.ev):(z.ok?L('正常','OK'):L('送修','Sent for repair')),tx(z.by),z.pin===undefined?'':z.pin?L('是','Yes'):L('否','No'),z.hose===undefined?'':z.hose?L('是','Yes'):L('否','No'),z.clear===undefined?'':z.clear?L('是','Yes'):L('否','No')]); }); PX.csv('gaugeround-checks.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('灭火器和记录回到示例。','Extinguishers and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); inventories(); save(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
