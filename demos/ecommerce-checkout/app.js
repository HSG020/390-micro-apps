/* Bloomy — florist shop checkout drawn as a wrapping table: pick stems from the buckets and watch the bouquet build in the vase (max 25 stems), choose wrapping paper, write the card, pick delivery day + slot (same-day closes at 14:00 by the shop clock), apply coupon rules, pay with a simulated card (4242… succeeds, 4000 0000 0000 0002 is declined). Orders move through made → out for delivery → delivered; the shop's delivery sheet exports to CSV. Shop and orders fictional; no real payment. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var ST={rose:[LL('红玫瑰','Red rose'),12,'#D7263D'],sun:[LL('向日葵','Sunflower'),15,'#F6B800'],tul:[LL('粉郁金香','Pink tulip'),10,'#F49CBB'],lis:[LL('白桔梗','White lisianthus'),9,'#F4F1EA'],euc:[LL('尤加利叶','Eucalyptus'),5,'#7FA88B'],gyp:[LL('满天星','Baby’s breath'),6,'#FFFFFF']};
var WR={kraft:[LL('牛皮纸','Kraft'),0,'#C89B6D'],pink:[LL('雾粉','Blush'),8,'#F5C6CF'],ink:[LL('墨黑','Ink black'),12,'#2A2A2E']};
var SLOT=['10:00–12:00','14:00–16:00','18:00–20:00'];
var CP={BLOOM10:{min:150,f:function(s){return Math.round(s*.1);},d:LL('满 ¥150 打九折','10% off over ¥150')},FIRST20:{min:100,f:function(){return 20;},d:LL('满 ¥100 减 ¥20','¥20 off over ¥100')}};
function seed(){ return {b:{rose:5,euc:3,gyp:2},wr:'kraft',card:LL('生日快乐，愿你每天都像花一样。','Happy birthday — bloom every day.'),day:1,slot:1,clock:'13:20',cp:'',orders:[{id:'BL-1018',sum:186,day:'10/19',slot:SLOT[2],who:LL('林小姐','Ms Lin'),st:2,desc:LL('向日葵 × 9','Sunflower × 9')}]}; }
var st=PX.store('bloomy',seed,1),S=st.s; function save(){ st.save(); }
function cnt(){ var n=0; for(var k in S.b) n+=S.b[k]; return n; }
function sub(){ var s=WR[S.wr][1]; for(var k in S.b) s+=S.b[k]*ST[k][1]; return s; }
function disc(){ var c=CP[S.cp],s=sub(); return c&&s>=c.min?c.f(s):0; }
function fee(){ return sub()-disc()>=199?0:15; }
function total(){ return sub()-disc()+fee(); }
function slotOk(i){return S.day!==0||S.clock<SLOT[i].slice(0,5);}
function sameOk(){ return S.clock<'14:00'; }
function vase(){ var stems=[],i=0; Object.keys(S.b).forEach(function(k){ for(var j=0;j<S.b[k];j++) stems.push(k); }); var n=stems.length,h='';
 stems.forEach(function(k,i){ var a=(n<2?0:(i/(n-1)-.5))*80,r=k==='euc'||k==='gyp'?7:11,x=150+Math.sin(a*Math.PI/180)*120,y=170-Math.cos(a*Math.PI/180)*120+(i%3)*10;
  h+='<line x1="150" y1="250" x2="'+x.toFixed(0)+'" y2="'+y.toFixed(0)+'" stroke="#4F7F52" stroke-width="2"/><circle cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="'+r+'" fill="'+ST[k][2]+'" stroke="#0002"/>'+(k==='sun'?'<circle cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="4" fill="#6B3E1E"/>':''); });
 return '<svg viewBox="0 0 300 330" class="fl-vase" role="img" aria-label="'+L('花束预览','Bouquet preview')+'">'+h+'<path d="M80 200 L220 200 L190 320 L110 320z" fill="'+WR[S.wr][2]+'" stroke="#0003"/><path d="M80 200 L150 250 L220 200" fill="none" stroke="#0002"/>'+(n?'':'<text x="150" y="150" text-anchor="middle" font-size="16" fill="#8A7A6A">'+L('从花桶里挑花','Pick stems from the buckets')+'</text>')+'</svg>'; }
function paint(){ var n=cnt(),s=sub(),dc=disc(),f=fee(),dayLbl=[L('今天','Today'),L('明天','Tomorrow'),L('后天','In 2 days')];
 $('#app').innerHTML=PX.ribbon(L('花店与订单虚构；支付为模拟，不会扣款','Fictional shop and orders; payment is simulated, nothing is charged'))
 +'<div class="fl-w"><header><h1>Bloomy</h1><span>'+L('包花台：自己配一束花','The wrapping table: build your own bouquet')+'</span></header><div class="fl-g">'
 +'<section class="fl-buckets">'+Object.keys(ST).map(function(k){ var q=S.b[k]||0; return '<div class="fl-bk"><span class="fl-dot" style="background:'+ST[k][2]+'"></span><b>'+T(ST[k][0])+'</b><small>¥'+ST[k][1]+'</small><div class="fl-q"><button data-m="'+k+'" aria-label="−">−</button><span>'+q+'</span><button data-p="'+k+'" aria-label="+">+</button></div></div>'; }).join('')+'</section>'
 +'<section class="fl-table">'+vase()+'<div class="fl-row">'+Object.keys(WR).map(function(k){ return '<button class="fl-wr'+(S.wr===k?' on':'')+'" data-wr="'+k+'" style="--c:'+WR[k][2]+'">'+T(WR[k][0])+(WR[k][1]?' +¥'+WR[k][1]:'')+'</button>'; }).join('')+'</div><label class="fl-card">'+L('卡片（最多 60 字）','Card (max 60 chars)')+'<textarea id="card" maxlength="60" rows="2">'+esc(T(S.card))+'</textarea></label></section>'
 +'<aside class="fl-pay"><h2>'+L('结账','Checkout')+'</h2><p>'+L(n+' 枝 · ',n+' stems · ')+T(WR[S.wr][0])+'</p>'
 +'<div class="fl-row"><label>'+L('店铺时钟','Shop clock')+' <select id="clock">'+['09:30','13:20','14:30','17:00'].map(function(c){return '<option'+(c===S.clock?' selected':'')+'>'+c+'</option>';}).join('')+'</select></label></div>'
 +'<div class="fl-row">'+dayLbl.map(function(l,i){ var dis=i===0&&!sameOk(); return '<button class="fl-ch'+(S.day===i?' on':'')+'" data-day="'+i+'"'+(dis?' disabled title="'+L('14:00 后不接当日单','No same-day after 14:00')+'"':'')+'>'+l+'</button>'; }).join('')+'</div>'
 +'<div class="fl-row">'+SLOT.map(function(x,i){ return '<button class="fl-ch'+(S.slot===i?' on':'')+'" data-slot="'+i+'"'+(slotOk(i)?'':' disabled')+'>'+x+'</button>'; }).join('')+'</div>'
 +(!sameOk()?'<p class="fl-warn">'+L('已过 14:00，当日配送已截单','Past 14:00 — same-day delivery is closed')+'</p>':'')
 +'<div class="fl-row"><input id="cp" value="'+esc(S.cp)+'" placeholder="'+L('优惠码 BLOOM10 / FIRST20','Coupon BLOOM10 / FIRST20')+'"><button class="fl-b o" data-act="cp">'+L('使用','Apply')+'</button></div>'
 +'<dl class="fl-sum"><dt>'+L('小计','Subtotal')+'</dt><dd>¥'+s+'</dd>'+(dc?'<dt>'+L('优惠','Discount')+'</dt><dd>−¥'+dc+'</dd>':'')+'<dt>'+L('配送','Delivery')+'</dt><dd>'+(f?'¥'+f:L('免运费','Free'))+'</dd><dt class="t">'+L('合计','Total')+'</dt><dd class="t">¥'+total()+'</dd></dl>'
 +'<input id="who" maxlength="12" placeholder="'+L('收花人称呼','Recipient name')+'"><input id="cardno" inputmode="numeric" maxlength="19" placeholder="'+L('测试卡号 4242 4242 4242 4242','Test card 4242 4242 4242 4242')+'"><button class="fl-b" data-act="pay"'+(n?'':' disabled')+'>'+L('模拟支付 ¥'+total(),'Pay ¥'+total()+' (simulated)')+'</button></aside></div>'
 +'<section class="fl-orders"><h2>'+L('订单与配送单','Orders & delivery sheet')+'</h2>'+(S.orders.length?S.orders.map(function(o){ return '<div class="fl-o"><b>'+o.id+'</b><span>'+esc(T(o.who))+' · '+esc(T(o.desc))+' · '+o.day+' '+o.slot+' · ¥'+o.sum+(o.wr?' · '+T(WR[o.wr][0]):'')+(o.card?' · '+esc(T(o.card)):'')+'</span><ol class="fl-prog">'+[L('制作中','Making'),L('配送中','Out for delivery'),L('已签收','Delivered')].map(function(x,i){return '<li class="'+(o.st>=i?'on':'')+'">'+x+'</li>';}).join('')+'</ol>'+(o.st<2?'<button class="fl-b o" data-adv="'+o.id+'">'+L('推进','Advance')+'</button>':'')+'</div>'; }).join(''):'<p class="fl-mute">'+L('还没有订单','No orders yet')+'</p>')+'<div class="fl-row"><button class="fl-b o" data-act="csv">'+L('导出配送单 CSV','Export delivery sheet CSV')+'</button><button class="fl-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div>'; }
document.addEventListener('change',function(e){ if(e.target.id==='clock'){ S.clock=e.target.value; if(!sameOk()&&S.day===0) S.day=1; save(); paint(); } });
document.addEventListener('input',function(e){ if(e.target.id==='card'){ S.card=e.target.value; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-p],[data-m],[data-wr],[data-day],[data-slot],[data-adv],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.p){ if(cnt()>=25){ PX.toast(L('一束最多 25 枝','Max 25 stems per bouquet')); return; } S.b[d.p]=(S.b[d.p]||0)+1; }
 else if(d.m){ if(S.b[d.m]) S.b[d.m]--; if(!S.b[d.m]) delete S.b[d.m]; }
 else if(d.wr) S.wr=d.wr; else if(d.day) S.day=+d.day; else if(d.slot) S.slot=+d.slot;
 else if(d.adv){ var o=S.orders.filter(function(x){return x.id===d.adv;})[0]; o.st++; }
 else if(d.act==='cp'){ var c=$('#cp').value.trim().toUpperCase(); if(!c){ S.cp=''; } else if(!CP[c]){ PX.toast(L('优惠码无效','Invalid coupon')); return; } else if(sub()<CP[c].min){ PX.toast(L('未满足条件：','Not eligible: ')+T(CP[c].d)); return; } else { S.cp=c; PX.toast(L('已使用：','Applied: ')+T(CP[c].d)); } }
 else if(d.act==='pay'){ var who=$('#who').value.trim(),no=$('#cardno').value.replace(/\s/g,''); if(!cnt()) return; if(!who){ PX.toast(L('请填收花人称呼','Enter a recipient name')); return; } if(S.day===0&&!sameOk()){ PX.toast(L('当日配送已截单','Same-day is closed')); return; }
  if(!/^\d{16}$/.test(no)){ PX.toast(L('卡号需 16 位数字','Card number must be 16 digits')); return; } if(no==='4000000000000002'){ PX.toast(L('支付被拒（测试卡），请换一张','Payment declined (test card); try another')); return; }
  if(!slotOk(S.slot)){PX.toast(L('请选择尚未开始的配送时段','Choose a delivery slot that has not started'));return;} var dd=new Date(); dd.setDate(dd.getDate()+S.day); var desc=PX.both(function(){ return Object.keys(S.b).map(function(k){return T(ST[k][0])+' × '+S.b[k];}).join(L('、',', ')); });
  S.orders.unshift({id:'BL-'+(1019+S.orders.length),sum:total(),day:(dd.getMonth()+1)+'/'+dd.getDate(),slot:SLOT[S.slot],who:who,st:0,desc:desc,wr:S.wr,card:JSON.parse(JSON.stringify(S.card))}); S.b={}; S.cp=''; PX.toast(L('支付成功（模拟），订单已进入制作','Paid (simulated); order is being made')); }
 else if(d.act==='csv'){ PX.csv('bloomy-delivery.csv',[[L('订单','Order'),L('日期','Date'),L('时段','Slot'),L('收花人','Recipient'),L('内容','Contents'),L('金额','Amount'),L('状态','Status'),L('包装','Wrapping'),L('卡片','Card')]].concat(S.orders.map(function(o){ return [o.id,o.day,o.slot,T(o.who),T(o.desc),o.sum,[L('制作中','Making'),L('配送中','Out'),L('已签收','Delivered')][o.st],o.wr?T(WR[o.wr][0]):'',o.card?T(o.card):'']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('花束、订单恢复为示例。','Bouquet and orders return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
