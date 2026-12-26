/* NightKey — a designated-driver order card. Before taking the keys the driver logs a breath test (must read 0),
   a licence class that covers the car, and a walk-around of all four corners. The fare follows the posted board:
   ¥39 covers the first 10 km, then ¥3 per km (simulated). Fictional platform, drivers and customers. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var BASE=39,INC=10,PER=3;
var CARS=[{n:LL('小型轿车','Small car'),need:'C1'},{n:LL('7 座 SUV','7-seat SUV'),need:'C1'},{n:LL('19 座中巴','19-seat minibus'),need:'B1'}];
var LIC=['C1','B1','A1'],COV={C1:['C1'],B1:['C1','B1'],A1:['C1','B1','A1']};
var CORN=[LL('左前','Front left'),LL('右前','Front right'),LL('左后','Rear left'),LL('右后','Rear right')];
function fare(km){ return km<=INC?BASE:BASE+Math.ceil(km-INC)*PER; }
function seed(){ return {trip:null,err:null,log:[{no:'D-301',car:0,km:14,ok:1},{no:'D-302',car:2,km:0,ok:0,why:LL('驾照 C1 不能开中巴','Licence C1 does not cover the minibus')}],n:303}; }
var st=PX.store('nightkey',seed,1),S=st.s; function save(){ st.save(); }
function car(){ var t=S.trip,c=t?t.c:[0,0,0,0],xy=[[70,40],[230,40],[70,170],[230,170]],h='<svg viewBox="0 0 300 210" class="qd-svg" role="img" aria-label="'+L('车身检查 '+c.filter(Boolean).length+' / 4','Walk-around '+c.filter(Boolean).length+' of 4')+'"><rect width="300" height="210" fill="#ECECF8"/><rect x="95" y="20" width="110" height="170" rx="34" fill="#fff" stroke="#16163A" stroke-width="3"/><rect x="110" y="48" width="80" height="34" rx="8" fill="#C7D2FE"/><rect x="110" y="128" width="80" height="30" rx="8" fill="#C7D2FE"/>';
 xy.forEach(function(p,i){ h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="16" fill="'+(c[i]?'#4F46E5':'#fff')+'" stroke="#16163A" stroke-width="2"/>'+(c[i]?'<path d="M'+(p[0]-7)+' '+p[1]+' l5 5 l9 -10" stroke="#fff" stroke-width="3" fill="none"/>':''); });
 return h+'<text x="150" y="112" font-size="15" font-weight="700" text-anchor="middle" fill="#16163A">'+(t?t.km+' km':'—')+'</text></svg>'; }
function paint(){ var t=S.trip;
 $('#app').innerHTML=PX.ribbon(L('代驾平台、司机和乘客均为虚构，车费只是模拟','Fictional platform, drivers and riders; fares are simulated'))+'<div class="qd-wrap"><header class="qd-h"><h1>NightKey</h1><p>'+L('接钥匙之前三件事：司机自己吹一次酒精（读数必须是 0）、驾照准驾车型覆盖这辆车、绕车四角检查一遍。车费只按价目牌算：10 公里内 ¥39，之后每公里 ¥3（模拟），不加价目牌外的钱。','Three things before taking the keys: the driver\'s own breath test (must read 0), a licence that covers this vehicle, and a walk-around of all four corners. The fare follows only the posted board: ¥39 up to 10 km, then ¥3 per km (simulated), nothing extra.')+'</p></header>'
 +'<div class="qd-kpi"><div><b>'+S.log.filter(function(x){ return x.ok; }).length+'</b><span>'+L('完成订单','Trips done')+'</span></div><div class="'+(S.log.some(function(x){ return !x.ok; })?'bad':'')+'"><b>'+S.log.filter(function(x){ return !x.ok; }).length+'</b><span>'+L('拒绝接单','Refused')+'</span></div><div><b>¥'+(t?fare(t.km):0)+'</b><span>'+L('本单车费（模拟）','This fare (simulated)')+'</span></div></div>'
 +'<div class="qd-main"><section class="qd-card">'+car()+'<p class="qd-board">'+L('价目牌：10 公里内 ¥39 · 超出每公里 ¥3 · 不足 1 公里按 1 公里','Board: ¥39 up to 10 km · ¥3 per extra km · part-km counts as 1')+'</p>'
 +(t?'<div class="qd-chk">'+CORN.map(function(c,i){ return '<label><input type="checkbox" data-corner="'+i+'"'+(t.c[i]?' checked':'')+(t.go?' disabled':'')+'>'+T(c)+L('无新划痕','no new scratches').replace(/^/, ' ')+'</label>'; }).join('')+'</div><div class="qd-row">'+(t.go?'<button class="qd-b o" data-act="km">'+L('开 3 公里','Drive 3 km')+'</button><button class="qd-b" data-act="end">'+L('到达，结算','Arrive and settle')+'</button>':'<button class="qd-b" data-act="go">'+L('四角查完，出发','Walk-around done — go')+'</button><button class="qd-lk" data-act="cancel">'+L('取消','Cancel')+'</button>')+'</div>':'')+(S.err&&t?'<p class="qd-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="qd-card"><h2>'+L('接单前自检','Pre-trip check')+'</h2>'+(t?'<p class="qd-note">'+L('订单 '+t.no+' · '+T(CARS[t.car].n)+' · 已过酒精和驾照检查','Order '+t.no+' · '+T(CARS[t.car].n)+' · breath and licence checks passed')+'</p>':'<form id="of" class="qd-form" novalidate><div class="qd-two"><label>'+L('客户的车','Customer\'s vehicle')+'<select id="o-c">'+CARS.map(function(c,i){ return '<option value="'+i+'">'+T(c.n)+'</option>'; }).join('')+'</select></label><label>'+L('我的驾照','My licence')+'<select id="o-l">'+LIC.map(function(x){ return '<option>'+x+'</option>'; }).join('')+'</select></label></div><label>'+L('酒精检测读数 mg/100ml','Breath reading mg/100ml')+'<input id="o-b" inputmode="decimal" maxlength="5" placeholder="0"></label><button class="qd-b">'+L('自检接单','Check and accept')+'</button></form>'+(S.err?'<p class="qd-err" role="alert">'+T(S.err)+'</p>':''))
 +'<h2>'+L('订单记录','Orders')+'</h2>'+(S.log.length?'<ol class="qd-log">'+S.log.slice().reverse().map(function(x){ return '<li class="'+(x.ok?'':'bad')+'"><b>'+x.no+' · '+T(CARS[x.car].n)+'</b><span>'+(x.ok?L(x.km+' 公里 · ¥'+fare(x.km)+'（模拟）',x.km+' km · ¥'+fare(x.km)+' (simulated)'):L('拒绝：','Refused: ')+T(x.why))+'</span></li>'; }).join('')+'</ol>':'<p class="qd-note">'+L('还没有订单。','No orders yet.')+'</p>')+'</section></div>'
 +'<div class="qd-foot"><button class="qd-b o" data-act="csv">'+L('导出记录 CSV','Export CSV')+'</button><button class="qd-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='of') return; e.preventDefault(); var c=+$('#o-c').value,l=$('#o-l').value,bs=$('#o-b').value.trim(),b=+bs,no='D-'+S.n;
 if(bs===''||isNaN(b)||b<0||b>500){ S.err=LL('请填酒精检测读数（数字）','Enter the breath reading as a number'); }
 else if(b>0){ S.log.push({no:no,car:c,km:0,ok:0,why:LL('司机酒精读数 '+b+'，不能接单','Driver reading '+b+', cannot drive')}); S.n++; S.err=null; PX.toast(L('读数不是 0，已拒单','Reading not 0 — refused')); }
 else if(COV[l].indexOf(CARS[c].need)<0){ S.log.push({no:no,car:c,km:0,ok:0,why:LL('驾照 '+l+' 不能开这辆车','Licence '+l+' does not cover this vehicle')}); S.n++; S.err=null; }
 else { S.trip={no:no,car:c,km:0,c:[0,0,0,0],go:0}; S.n++; S.err=null; }
 save(); paint(); });
document.addEventListener('change',function(e){ var k=e.target.dataset&&e.target.dataset.corner; if(k===undefined||!S.trip) return; S.trip.c[+k]=e.target.checked?1:0; save(); var sv=$('.qd-svg'); if(sv) sv.outerHTML=car(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset,t=S.trip;
 if(d.act==='go'){ if(t.c.indexOf(0)>=0) S.err=LL('四个角都要查完再出发','Check all four corners before leaving'); else { t.go=1; S.err=null; } save(); paint(); return; }
 if(d.act==='km'){ t.km+=3; save(); paint(); return; }
 if(d.act==='end'){ if(!t.km){ S.err=LL('还没开就结算？先开一段','Drive some distance first'); save(); paint(); return; } S.log.push({no:t.no,car:t.car,km:t.km,ok:1}); PX.toast(L('车费 ¥'+fare(t.km)+'（模拟）','Fare ¥'+fare(t.km)+' (simulated)')); S.trip=null; S.err=null; save(); paint(); return; }
 if(d.act==='cancel'){ S.trip=null; S.err=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('订单','Order'),L('车型','Vehicle'),L('公里','km'),L('车费（模拟）','Fare (simulated)'),L('结果','Result')]]; S.log.forEach(function(x){ rows.push([x.no,T(CARS[x.car].n),x.km,x.ok?fare(x.km):0,x.ok?L('完成','Done'):T(x.why)]); }); PX.csv('nightkey-orders.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('订单回到示例。','Orders return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
