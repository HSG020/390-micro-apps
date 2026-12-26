/* GymDeck — for gym intimidation ("gymtimidation"): not knowing the machines, feeling watched, unsure of etiquette.
   A deck of flip cards, one per machine: front shows the machine and the zone, back gives three setup steps, a common
   mistake and a "quiet alternative" if it's taken. A quiet-hours strip shows when the fictional gym is usually busy.
   Build a first-visit plan by dealing up to five cards into your hand (order by zone to avoid crossing the room),
   check off etiquette basics, then log the visit (comfort 1–5); the confidence meter grows with each visit and each card
   you've used three times becomes a "known" gold card. Add a custom card with validation; CSV. Gym and data are fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var ZONE={car:LL('有氧区','Cardio'),mac:LL('器械区','Machines'),fw:LL('自由重量区','Free weights'),str:LL('拉伸区','Stretch')};
var CARDS=[['c1','🚶','car',LL('跑步机','Treadmill'),[LL('先夹好安全夹','Clip the safety key on'),LL('从 4 km/h 起步','Start at 4 km/h'),LL('坡度 0–3 慢慢加','Raise incline 0–3 slowly')],LL('一上来就跑太快','Starting too fast'),LL('椭圆机','Elliptical')],
 ['c2','🦵','mac',LL('腿举机','Leg press'),[LL('调靠背让膝盖成 90°','Set the seat so knees are at 90°'),LL('脚掌全贴踏板','Feet flat on the plate'),LL('推到快伸直别锁膝','Push almost straight; don’t lock knees')],LL('重量过大、臀部离座','Too heavy, hips lifting'),LL('徒手深蹲','Bodyweight squats')],
 ['c3','💪','mac',LL('高位下拉','Lat pulldown'),[LL('大腿压在护垫下','Thighs under the pad'),LL('握距略宽于肩','Grip a bit wider than shoulders'),LL('拉到下巴附近','Pull to about chin height')],LL('身体后仰借力','Leaning back to swing'),LL('弹力带下拉','Band pulldown')],
 ['c4','🏋️','fw',LL('哑铃','Dumbbells'),[LL('先从轻的拿起','Start light'),LL('用完放回原位','Put them back after'),LL('镜子前别挡人','Don’t block the mirror')],LL('在架子前训练挡路','Training right in front of the rack'),LL('器械版本','Machine version')],
 ['c5','🧘','str',LL('瑜伽垫拉伸','Mat stretching'),[LL('垫子自己擦','Wipe your mat'),LL('每个动作 20–30 秒','Hold each 20–30 s'),LL('不弹振','No bouncing')],LL('训练前长时间静态拉伸','Long static stretches before lifting'),LL('靠墙拉伸','Wall stretches')],
 ['c6','🚴','car',LL('动感单车','Stationary bike'),[LL('坐垫与髋同高','Seat at hip height'),LL('阻力先放低','Low resistance first'),LL('骑 10 分钟热身','Ride 10 min to warm up')],LL('坐垫太低膝盖疼','Seat too low, sore knees'),LL('划船机','Rowing machine')]];
var ETQ=[LL('自带毛巾，用完擦器械','Bring a towel, wipe equipment'),LL('组间休息别占着器械刷手机','Don’t sit on a machine scrolling between sets'),LL('想用正被用的器械，就问“还有几组？”','If it’s in use, ask “how many sets left?”'),LL('重量放回原位','Re-rack your weights')];
var BUSY=[1,1,2,2,3,2,2,3,5,5,4,2];
function seed(){ return {view:'deck',flip:{},hand:['c6','c3','c2'],etq:[1,0,0,0],visits:[{t:Date.now()-5*864e5,c:2,cards:['c1','c6']},{t:Date.now()-2*864e5,c:3,cards:['c1','c6','c2']}],custom:[],err:null}; }
var st=PX.store('gymdeck',seed,1),S=st.s; function save(){ st.save(); }
var ERR={n:LL('器械名 1–16 个字，不能重复。','Machine name: 1–16 characters, not a duplicate.'),s:LL('三步每步 2–30 个字。','Each of the three steps: 2–30 characters.'),h:LL('手里最多 5 张卡。','Five cards in hand at most.'),e:LL('先在手里放至少 1 张卡。','Put at least one card in your hand first.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="gd-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function all(){ return CARDS.map(function(c){ return {id:c[0],e:c[1],z:c[2],n:c[3],st:c[4],mis:c[5],alt:c[6]}; }).concat(S.custom); }
function C(id){ return all().filter(function(c){ return c.id===id; })[0]; }
function uses(id){ return S.visits.filter(function(v){ return v.cards.indexOf(id)>=0; }).length; }
function conf(){ return Math.min(100,S.visits.length*15+all().filter(function(c){ return uses(c.id)>=3; }).length*10); }
function card(c){ var f=S.flip[c.id],gold=uses(c.id)>=3,inH=S.hand.indexOf(c.id)>=0; return '<div class="gd-card'+(f?' f':'')+(gold?' gold':'')+'"><button class="gd-face" data-flip="'+c.id+'" aria-label="'+esc(T(c.n))+'">'+(f?'<b>'+esc(T(c.n))+'</b><ol>'+c.st.map(function(s){ return '<li>'+esc(T(s))+'</li>'; }).join('')+'</ol><p>⚠ '+esc(T(c.mis))+'</p><p>↺ '+L('被占用时：','If taken: ')+esc(T(c.alt))+'</p>':'<span class="gd-e">'+c.e+'</span><b>'+esc(T(c.n))+'</b><small>'+T(ZONE[c.z])+(gold?' · ★ '+L('已熟悉','Known'):' · '+L('用过 ','used ')+uses(c.id)+'/3')+'</small><em>'+L('点我翻面','Tap to flip')+'</em>')+'</button><button class="gd-take'+(inH?' on':'')+'" data-hand="'+c.id+'">'+(inH?L('✓ 在计划里','✓ In plan'):L('+ 放进计划','+ Add to plan'))+'</button></div>'; }
function deck(){ var hand=S.hand.map(C).filter(Boolean).sort(function(a,b){ return Object.keys(ZONE).indexOf(a.z)-Object.keys(ZONE).indexOf(b.z); });
 return '<div class="gd-main"><section><div class="gd-busy"><b>'+L('人流（虚构）','Crowd (fictional)')+'</b><div class="gd-bars">'+BUSY.map(function(v,i){ return '<span style="--v:'+v+'" class="'+(v<=2?'q':'')+'"><i></i><small>'+(i*2)+'</small></span>'; }).join('')+'</div><p class="gd-mut">'+L('绿色时段人少，适合第一次去。','Green hours are quiet — good for a first visit.')+'</p></div><div class="gd-grid">'+all().map(card).join('')+'</div></section>'
 +'<aside class="gd-side"><section class="gd-hand"><h2>'+L('这次的手牌','This visit’s hand')+' · '+hand.length+'/5</h2>'+(hand.length?'<ol>'+hand.map(function(c){ return '<li>'+c.e+' '+esc(T(c.n))+' <small>'+T(ZONE[c.z])+'</small></li>'; }).join('')+'</ol><p class="gd-mut">'+L('已按区域排序，少在场地里来回穿。','Sorted by zone so you don’t criss-cross the floor.')+'</p>':'<p class="gd-mut">'+L('还没放牌。翻一张看看怎么用，再放进计划。','No cards yet — flip one to see how it works, then add it.')+'</p>')+errP(['h','e'])+'<h3>'+L('礼仪清单','Etiquette')+'</h3>'+ETQ.map(function(x,i){ return '<label class="gd-ck"><input type="checkbox" data-etq="'+i+'"'+(S.etq[i]?' checked':'')+'> '+T(x)+'</label>'; }).join('')
 +'<form id="gdV" class="gd-row" novalidate><label>'+L('去完感觉（1–5）','How it felt (1–5)')+'<select id="vC">'+[1,2,3,4,5].map(function(n){ return '<option'+(n===3?' selected':'')+'>'+n+'</option>'; }).join('')+'</select></label><button class="gd-b">'+L('记下这次','Log this visit')+'</button></form></section>'
 +'<section class="gd-meter"><b>'+L('底气','Confidence')+' '+conf()+'%</b><div><i style="width:'+conf()+'%"></i></div><small>'+S.visits.length+L(' 次到访',' visits')+'</small></section></aside></div>'; }
function more(){ return '<div class="gd-main"><section class="gd-card2"><h2>'+L('到访记录','Visits')+'</h2>'+(S.visits.length?'<ul class="gd-log">'+S.visits.slice().reverse().map(function(v){ return '<li>'+new Date(v.t).toLocaleDateString(HD.lang==='en'?'en-GB':'zh-CN')+' · '+'●'.repeat(v.c)+'○'.repeat(5-v.c)+' · '+v.cards.map(function(id){ var c=C(id); return c?esc(T(c.n)):''; }).join(L('、',', '))+'</li>'; }).join('')+'</ul>':'<p class="gd-mut">'+L('还没去过。','No visits yet.')+'</p>')+'</section><section class="gd-card2"><h2>'+L('自制一张卡','Make a card')+'</h2><form id="gdA" class="gd-form" novalidate><label>'+L('器械名','Machine')+'<input id="aN" maxlength="30"></label><label>'+L('区域','Zone')+'<select id="aZ">'+Object.keys(ZONE).map(function(k){ return '<option value="'+k+'">'+T(ZONE[k])+'</option>'; }).join('')+'</select></label>'+[1,2,3].map(function(i){ return '<label>'+L('第 '+i+' 步','Step '+i)+'<input id="aS'+i+'" maxlength="40"></label>'; }).join('')+'<button class="gd-b">'+L('加进牌组','Add to deck')+'</button></form>'+errP(['n','s'])+'</section></div>'; }
function paint(){ var tabs=[['deck',L('牌组','Deck')],['more',L('记录','Log')]];
 $('#app').innerHTML=PX.ribbon(L('健身房、人流与记录均为虚构；不是医疗或训练建议','Gym, crowd data and logs are fictional; not medical or training advice'))+'<div class="gd-wrap"><header class="gd-h"><div><h1>GymDeck</h1><p>'+L('第一次去健身房？先把器械当卡牌认一遍','First time at the gym? Learn the machines as a deck of cards')+'</p></div><nav class="gd-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='more'?more():deck())+'<div class="gd-foot"><button class="gd-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="gd-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('change',function(e){ var c=e.target.closest('[data-etq]'); if(c){ S.etq[+c.dataset.etq]=c.checked?1:0; save(); } });
document.addEventListener('submit',function(e){ e.preventDefault(); var f=e.target; S.err=null;
 if(f.id==='gdV'){ if(!S.hand.length) S.err='e'; else { S.visits.push({t:Date.now(),c:+$('#vC').value,cards:S.hand.slice()}); PX.toast(L('记下了，底气 +','Logged — confidence up')); } }
 else if(f.id==='gdA'){ var n=$('#aN').value.trim(),ss=[1,2,3].map(function(i){ return $('#aS'+i).value.trim(); }); if(!n||Array.from(n).length>16||all().some(function(c){ return T(c.n)===n; })) S.err='n'; else if(!ss.every(function(s){ var l=Array.from(s).length; return l>=2&&l<=30; })) S.err='s'; else { S.custom.push({id:PX.uid('c'),e:'🃏',z:$('#aZ').value,n:n,st:ss,mis:LL('—','—'),alt:LL('问问教练','Ask a coach')}); S.view='deck'; PX.toast(L('新卡已加入','Card added')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-flip],[data-hand]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.flip) S.flip[d.flip]=!S.flip[d.flip];
 else if(d.hand){ var i=S.hand.indexOf(d.hand); if(i>=0) S.hand.splice(i,1); else if(S.hand.length>=5) S.err='h'; else S.hand.push(d.hand); }
 else if(d.act==='csv'){ PX.csv('gymdeck.csv',[[L('器械','Machine'),L('区域','Zone'),L('用过次数','Times used'),L('已熟悉','Known'),L('在计划里','In plan')]].concat(all().map(function(c){ return [T(c.n),T(ZONE[c.z]),uses(c.id),uses(c.id)>=3?L('是','yes'):'',S.hand.indexOf(c.id)>=0?L('是','yes'):'']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('牌组、手牌和记录回到示例。','Deck, hand and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
