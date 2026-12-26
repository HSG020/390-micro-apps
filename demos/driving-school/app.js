/* PracticeYard (redo of DriveSlot) — driving-school booking drawn as a top-down practice yard. Subject 2 shows the yard
   stations (reverse parking, parallel parking, hill start, right-angle turn, S-curve); Subject 3 shows the road route.
   Each coach car is parked in its bay; pick a car to see its 7-day slot strip. Booking rules: max 3 slots per week,
   cancel ≥12h before, full slots offer a waitlist (auto-promoted when someone cancels). Stations light up with your
   practised hours. CSV. School, coaches and slots are fictional; payments simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$,D=864e5,H=36e5;
var ST={2:[['rev',LL('倒车入库','Reverse parking'),18,30],['par',LL('侧方停车','Parallel parking'),50,18],['hill',LL('坡道定点','Hill start'),82,32],['ang',LL('直角转弯','Right-angle turn'),70,72],['s',LL('曲线行驶','S-curve'),30,74]],
 3:[['go',LL('起步','Pull away'),12,80],['lane',LL('变更车道','Lane change'),40,60],['cross',LL('路口直行','Junction'),60,40],['u',LL('掉头','U-turn'),85,25],['stop',LL('靠边停车','Pull over'),88,75]]};
var COACH=[{id:'k1',n:LL('张教练','Coach Zhang'),car:'#E35D3A',sub:2},{id:'k2',n:LL('李教练','Coach Li'),car:'#2F7DD1',sub:2},{id:'k3',n:LL('何教练','Coach He'),car:'#2FA36B',sub:3}];
var SLOTS=['08:00','10:00','14:00','16:00'];
function base(){ var d=new Date(); d.setHours(0,0,0,0); return d.getTime(); }
function seed(){ var b=base(); return {view:'yard',sub:2,coach:'k1',mine:[{id:'b1',k:'k1',t:b+D+8*H,st:'rev'},{id:'b2',k:'k1',t:b+3*D+14*H,st:'par'}],full:{},wait:[],hours:{rev:4,par:2,hill:1,ang:3,s:2,go:0,lane:0,cross:0,u:0,stop:0},focus:'rev',err:null}; }
var st=PX.store('practiceyard',seed,1),S=st.s; function save(){ st.save(); }
var ERR={w:LL('每周最多约 3 节。','At most 3 sessions a week.'),c:LL('距开始不足 12 小时，不能取消。','Less than 12 hours to go — can’t cancel.'),x:LL('这个时段你已经约过了。','You already booked this slot.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="py-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function K(){ return COACH.filter(function(c){ return c.id===S.coach; })[0]; }
function isFull(k,t){ return S.full[k+t]!=null?S.full[k+t]:((t/H+k.charCodeAt(1))%5===0); }
function slotT(i,s){ return base()+(i+1)*D+parseInt(SLOTS[s])*H; }
function stn(id){ return ST[2].concat(ST[3]).filter(function(x){ return x[0]===id; })[0]; }
function yardSvg(){ var sts=ST[S.sub],mx=Math.max.apply(null,sts.map(function(s){ return S.hours[s[0]]; }).concat([1]));
 return '<svg viewBox="0 0 100 70" class="py-svg" role="img" aria-label="'+L('练车场俯视图','Practice yard map')+'"><rect width="100" height="70" class="grass"/>'+(S.sub===2?'<rect x="6" y="5" width="88" height="56" rx="5" class="tar"/><path d="M14 35 H86 M50 10 V60" class="ln"/>':'<path d="M8 57 Q40 56 42 41 T62 27 T90 15 M62 27 Q80 42 90 53" class="road"/><path d="M8 57 Q40 56 42 41 T62 27 T90 15 M62 27 Q80 42 90 53" class="mid"/>')
 +sts.map(function(s){ var h=S.hours[s[0]]; return '<g class="stn'+(S.focus===s[0]?' on':'')+'"><circle cx="'+s[2]+'" cy="'+(s[3]*.7)+'" r="'+(4+h/mx*3)+'" style="--g:'+(0.2+h/mx*0.8)+'"/></g>'; }).join('')
 +COACH.filter(function(c){ return c.sub===S.sub; }).map(function(c,i){ return '<rect x="'+(8+i*9)+'" y="'+(S.sub===2?62:2)+'" width="5" height="7" rx="1.5" fill="'+c.car+'" class="car'+(S.coach===c.id?' on':'')+'"/>'; }).join('')+'</svg>'
 +sts.map(function(s){ return '<button class="py-lab'+(S.focus===s[0]?' on':'')+'" data-focus="'+s[0]+'" style="left:'+s[2]+'%;top:'+s[3]+'%">'+T(s[1])+' · '+S.hours[s[0]]+'h</button>'; }).join(''); }
function weekStart(t){var d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime();}
function wk(t){var w=weekStart(t==null?Date.now():t);return S.mine.concat(S.finished||[]).filter(function(m){return weekStart(m.t)===w;}).length;}
function yard(){ var k=K(),cs=COACH.filter(function(c){ return c.sub===S.sub; });
 return '<div class="py-main"><section class="py-card"><div class="py-subs">'+[2,3].map(function(n){ return '<button aria-pressed="'+(S.sub===n)+'" data-sub="'+n+'">'+L('科目'+(n===2?'二':'三'),'Subject '+n)+'</button>'; }).join('')+'</div><div class="py-yard">'+yardSvg()+'</div><p class="py-mut">'+L('圆越大越亮 = 练得越多。点项目名设为下次练习重点。','Bigger, brighter circles = more practice. Tap a station to make it your next focus.')+'</p></section>'
 +'<aside class="py-side"><section class="py-card"><h2>'+L('选车','Pick a car')+'</h2><div class="py-cars">'+cs.map(function(c){ return '<button data-coach="'+c.id+'" aria-pressed="'+(S.coach===c.id)+'"><i style="background:'+c.car+'"></i>'+T(c.n)+'</button>'; }).join('')+'</div>'
 +(k.sub!==S.sub?'<p class="py-mut">'+L('先在上面选一辆本科目的车。','Pick a car for this subject above.')+'</p>':'<h3>'+L('未来 7 天','Next 7 days')+' · '+L('本周已约 ','booked this week ')+wk()+'/3 · '+L('重点：','focus: ')+T(stn(S.focus)[1])+'</h3><div class="py-grid"><span></span>'+SLOTS.map(function(s){ return '<span class="hd">'+s+'</span>'; }).join('')+[0,1,2,3,4,5,6].map(function(i){ var d=new Date(base()+(i+1)*D); return '<span class="hd">'+(d.getMonth()+1)+'/'+d.getDate()+'</span>'+SLOTS.map(function(_,s){ var t=slotT(i,s),m=S.mine.filter(function(x){ return x.k===k.id&&x.t===t; })[0],f=isFull(k.id,t),w=S.wait.filter(function(x){ return x.k===k.id&&x.t===t; })[0]; return '<button class="py-s'+(m?' mine':f?' full':'')+(w?' wt':'')+'" data-slot="'+t+'">'+(m?L('我的','Mine'):w?L('候补中','Waitlisted'):f?L('满·候补','Full·wait'):L('可约','Open'))+'</button>'; }).join(''); }).join('')+'</div>')+errP(['w','x'])+'</section></aside></div>'; }
function mine(){ var ms=S.mine.slice().sort(function(a,b){ return a.t-b.t; }),tot=Object.keys(S.hours).reduce(function(a,k){ return a+S.hours[k]; },0);
 return '<div class="py-main"><section class="py-card"><h2>'+L('我的预约','My bookings')+'</h2>'+(ms.length?'<ul class="py-list">'+ms.map(function(m){ var c=COACH.filter(function(x){ return x.id===m.k; })[0],d=new Date(m.t),left=(m.t-Date.now())/H; return '<li><i style="background:'+c.car+'"></i><span>'+(d.getMonth()+1)+'/'+d.getDate()+' '+d.toTimeString().slice(0,5)+' · '+T(c.n)+' · '+T(stn(m.st)[1])+'<small>'+(left<12?L('不足 12 小时，不可取消','Under 12 h — locked'):L('可取消','Can cancel'))+'</small></span><button class="py-lk" data-cancel="'+m.id+'">'+L('取消','Cancel')+'</button><button class="py-lk" data-done="'+m.id+'">'+L('模拟练完 +2h','Simulate done +2h')+'</button></li>'; }).join('')+'</ul>':'<p class="py-mut">'+L('还没有预约。去场地图里选车约一节。','No bookings — pick a car on the yard map.')+'</p>')+errP(['c'])
 +'<h3>'+L('候补','Waitlist')+'</h3>'+(S.wait.length?'<ul class="py-list">'+S.wait.map(function(w){ var d=new Date(w.t); return '<li><span>'+(d.getMonth()+1)+'/'+d.getDate()+' '+d.toTimeString().slice(0,5)+' · '+T(COACH.filter(function(x){ return x.id===w.k; })[0].n)+'</span><button class="py-lk" data-promote="'+w.id+'">'+L('模拟有人退出','Simulate a drop-out')+'</button></li>'; }).join('')+'</ul>':'<p class="py-mut">'+L('没有候补。','Nothing waitlisted.')+'</p>')+'</section>'
 +'<aside class="py-card"><h2>'+L('学时','Hours')+' · '+tot+'h</h2>'+[2,3].map(function(n){ return '<h3>'+L('科目'+(n===2?'二':'三'),'Subject '+n)+'</h3>'+ST[n].map(function(s){ return '<div class="py-bar"><span>'+T(s[1])+'</span><i style="width:'+Math.min(100,S.hours[s[0]]*10)+'%"></i><b>'+S.hours[s[0]]+'h</b></div>'; }).join(''); }).join('')+'</aside></div>'; }
function paint(){ var tabs=[['yard',L('场地','Yard')],['mine',L('我的','Mine')]];
 $('#app').innerHTML=PX.ribbon(L('驾校、教练与时段均为虚构；支付为模拟','School, coaches and slots are fictional; payments simulated'))+'<div class="py-wrap"><header class="py-h"><div><h1>PracticeYard</h1><p>'+L('在练车场地图上挑车、挑时段、挑要练的项目','Pick the car, the slot and the station on the yard map')+'</p></div><nav class="py-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='mine'?mine():yard())+'<div class="py-foot"><button class="py-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="py-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sub],[data-coach],[data-slot],[data-focus],[data-cancel],[data-done],[data-promote]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.sub){ S.sub=+d.sub; var c=COACH.filter(function(x){ return x.sub===S.sub; })[0]; S.coach=c.id; S.focus=ST[S.sub][0][0]; }
 else if(d.coach) S.coach=d.coach; else if(d.focus) S.focus=d.focus;
 else if(d.slot){ var tt=+d.slot,k=S.coach,m=S.mine.filter(function(x){ return x.t===tt; })[0],w=S.wait.filter(function(x){ return x.t===tt; })[0];
  if(m) S.err='x'; else if(w){ S.wait=S.wait.filter(function(x){ return x!==w; }); PX.toast(L('已退出候补','Left the waitlist')); }
  else if(isFull(k,tt)){ S.wait.push({id:PX.uid('w'),k:k,t:tt,st:S.focus}); PX.toast(L('已加入候补','Added to the waitlist')); }
  else if(wk(tt)>=3) S.err='w'; else { S.mine.push({id:PX.uid('b'),k:k,t:tt,st:S.focus}); PX.toast(L('已预约（模拟）','Booked (simulated)')); } }
 else if(d.cancel){ var b=S.mine.filter(function(x){ return x.id===d.cancel; })[0]; if((b.t-Date.now())/H<12) S.err='c'; else { S.mine=S.mine.filter(function(x){ return x!==b; }); S.full[b.k+b.t]=false; PX.toast(L('已取消','Cancelled')); } }
 else if(d.done){ var b2=S.mine.filter(function(x){ return x.id===d.done; })[0]; S.hours[b2.st]+=2;S.finished=S.finished||[];S.finished.push(b2); S.mine=S.mine.filter(function(x){ return x!==b2; }); }
 else if(d.promote){var w2=S.wait.filter(function(x){return x.id===d.promote;})[0];if(wk(w2.t)>=3)S.err='w';else if(S.mine.some(function(x){return x.t===w2.t;}))S.err='x';else{S.wait=S.wait.filter(function(x){return x!==w2;});var coach=COACH.filter(function(c){return c.id===w2.k;})[0];S.mine.push({id:PX.uid('b'),k:w2.k,t:w2.t,st:w2.st||ST[coach.sub][0][0]});S.full[w2.k+w2.t]=true;PX.toast(L('候补转正！','Promoted from the waitlist!'));}}
 else if(d.act==='csv'){ PX.csv('practiceyard.csv',[[L('项目','Station'),L('学时','Hours')]].concat(ST[2].concat(ST[3]).map(function(s){ return [T(s[1]),S.hours[s[0]]]; }),[[''],[L('预约时间','Booking'),L('教练','Coach'),L('项目','Station'),L('状态','Status')]],S.mine.concat(S.finished||[]).map(function(m){ return [new Date(m.t).toLocaleString(HD.lang==='zh'?'zh-CN':'en-GB'),T(COACH.filter(function(x){ return x.id===m.k; })[0].n),T(stn(m.st)[1]),(S.finished||[]).indexOf(m)>=0?L('已完成','Completed'):L('预约中','Booked')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('预约、候补和学时回到示例。','Bookings, waitlist and hours return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
