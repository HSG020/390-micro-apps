/* NeonHall — self-service karaoke seen as its corridor of doors. Pick a day, party size and a run of hours on the hour strip
   (12:00–02:00, day / evening / prime / late pricing); every door's neon number lights if that room is free for the whole run, fits
   the party and meets its minimum (medium and party rooms need 2 h). Pay (simulated) to get a door key card with a 6-digit code; the
   door can be opened from 10 minutes before start (demo fast-forward), extend by an hour if the next slot is free, cancel with a
   time-based refund (≥3 h 100%, ≥1 h 50%). Inside: song queue with play next / remove. Venue, prices and songs are fictional. */
(function(){
'use strict';
var L=PX.L,$=PX.$,esc=PX.esc,T=PX.T,LL=PX.LL,H=3600e3,DAY=864e5,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var KIND={mini:{n:LL('迷你仓','Mini booth'),cap:2,min:1,base:38},s:{n:LL('小包','Small room'),cap:4,min:1,base:58},m:{n:LL('中包','Medium room'),cap:8,min:2,base:88},p:{n:LL('派对包','Party room'),cap:15,min:2,base:138}};
var DOORS=[{id:'101',k:'mini'},{id:'102',k:'mini'},{id:'201',k:'s'},{id:'202',k:'s'},{id:'301',k:'m'},{id:'501',k:'p'}];
var HRS=[12,13,14,15,16,17,18,19,20,21,22,23,24,25];
function rate(k,h){ return Math.round(KIND[k].base*(h<17?.7:h<19?1:h<23?1.4:1.1)); }
function band(h){ return h<17?'d':h<19?'e':h<23?'p':'l'; }
function bandN(b){ return {d:L('白天','Day'),e:L('傍晚','Evening'),p:L('黄金档','Prime'),l:L('深夜','Late')}[b]; }
function d0(o){ var d=new Date(); d.setHours(0,0,0,0); return d.getTime()+o*DAY; }
function now(){ return Date.now()+(S.skew||0); }
function seed(){ var busy={}; for(var o=0;o<7;o++) DOORS.forEach(function(r,ri){ HRS.forEach(function(h,hi){ if((o*5+ri*3+hi*7)%6===0||(h>=20&&h<=22&&(o+ri)%3===0)) busy[d0(o)+'|'+r.id+'|'+h]=1; }); });
 var ch=new Date().getHours(),day=d0(0),h0=Math.max(12,ch+2); if(h0>24){ day=d0(1); h0=19; } [h0,h0+1].forEach(function(h){ delete busy[day+'|201|'+h]; });
 return {view:'hall',day:d0(0),ppl:4,sel:[],door:'',skew:0,busy:busy,
  bk:[{id:'k1',door:'201',day:day,hrs:[h0,h0+1],ppl:3,paid:rate('s',h0)+rate('s',h0+1),code:'482916',st:'ok',open:false}],
  songs:[{t:L('后来','Later'),a:L('示例歌手','Sample artist')},{t:L('夜空中最亮的星','Brightest Star'),a:L('示例乐队','Sample band')},{t:L('情歌王','Love Song King'),a:L('示例歌手','Sample artist')},{t:L('海阔天空','Wide Sky'),a:L('示例乐队','Sample band')}]}; }
var st=PX.store('neonhall',seed,1),S=st.s,paying=false,generation=0; function save(){ st.save(); }
if(S.day<d0(0)){ S.day=d0(0); S.sel=[]; }
function dr(id){ return DOORS.filter(function(d){ return d.id===id; })[0]; }
function hh(h){ return ('0'+h%24).slice(-2)+':00'; }
function run(){ if(!S.sel.length) return []; var a=[]; for(var h=S.sel[0];h<=S.sel[S.sel.length-1];h++) a.push(h); return a; }
function taken(day,id,h,skip){ return !!S.busy[day+'|'+id+'|'+h]||S.bk.some(function(b){ return b!==skip&&b.st==='ok'&&b.day===day&&b.door===id&&b.hrs.indexOf(h)>=0; }); }
function past(day,h){ return day+h*H<=now(); }
function startAt(b){ return b.day+b.hrs[0]*H; } function endAt(b){ return b.day+(b.hrs[b.hrs.length-1]+1)*H; }
function why(d,hrs,day,party){ if(!d)return L('请选择包厢','Pick a room'); day=day==null?S.day:day;party=party==null?S.ppl:party;var k=KIND[d.k]; if(party>k.cap) return L('坐不下','Too small'); if(!hrs.length) return ''; if(hrs.length<k.min) return L('至少 2 小时','2 h minimum'); if(hrs.some(function(h){return past(day,h);}))return L('时段已开始','Time has started'); if(hrs.some(function(h){ return taken(day,d.id,h); })) return L('已被订','Booked'); return ''; }
function cost(k,hrs){ return hrs.reduce(function(a,h){ return a+rate(k,h); },0); }
function fdate(t){ var o=Math.round((t-d0(0))/DAY),d=new Date(t); return o===0?L('今天','Today'):o===1?L('明天','Tomorrow'):(d.getMonth()+1)+'/'+d.getDate(); }
function refund(b){ var lead=startAt(b)-now(); return lead>=3*H?1:lead>=H?.5:0; }
function door(d){ var hrs=run(),w=why(d,hrs),k=KIND[d.k],ok=!w;
 return '<button class="nh-door'+(ok?' lit':' off')+(S.door===d.id?' sel':'')+'" data-door="'+d.id+'" aria-pressed="'+(S.door===d.id)+'"><span class="nh-no">'+d.id+'</span><span class="nh-slit"></span><span class="nh-hd"></span><span class="nh-pl"><b>'+esc(T(k.n))+'</b><small>'+L('最多 ','Up to ')+k.cap+L(' 人',' people')+'</small><em>'+(w||(hrs.length?'¥'+cost(d.k,hrs):L('先选时段','Pick hours')))+'</em></span></button>'; }
function strip(){ var sel=run();
 return '<div class="nh-strip" role="group" aria-label="'+L('时段','Hours')+'">'+HRS.map(function(h){ var p=past(S.day,h),b=band(h); return '<button class="nh-hr b'+b+(sel.indexOf(h)>=0?' on':'')+'" data-hr="'+h+'"'+(p?' disabled':'')+' aria-pressed="'+(sel.indexOf(h)>=0)+'"><b>'+hh(h)+'</b><small>'+bandN(b)+'</small></button>'; }).join('')+'</div>'; }
function hall(){ var hrs=run(),d=dr(S.door),w=d?why(d,hrs):'',days='';
 for(var o=0;o<7;o++) days+='<option value="'+d0(o)+'"'+(d0(o)===S.day?' selected':'')+'>'+fdate(d0(o))+'</option>';
 var sum='<div class="nh-sum">';
 if(!hrs.length) sum+='<p class="nh-mut">'+L('在时段条上点开始和结束的小时，亮着霓虹门牌的就是整段都空着、坐得下的包厢。','Tap the first and last hour on the strip – rooms whose neon number is lit are free for the whole run and fit your party.')+'</p>';
 else if(!d) sum+='<p class="nh-mut">'+fdate(S.day)+' '+hh(hrs[0])+'–'+hh(hrs[hrs.length-1]+1)+' · '+hrs.length+L(' 小时 · 点一扇亮着的门',' h · tap a lit door')+'</p>';
 else sum+='<div class="nh-sl"><small>'+L('包厢 ','Room ')+d.id+' · '+esc(T(KIND[d.k].n))+'</small><b>'+fdate(S.day)+' '+hh(hrs[0])+'–'+hh(hrs[hrs.length-1]+1)+'</b><span>'+hrs.map(function(h){ return hh(h)+' ¥'+rate(d.k,h); }).join(' · ')+'</span></div><div class="nh-sr"><b>¥'+cost(d.k,hrs)+'</b>'+(w?'<p class="nh-warn">'+w+'</p>':'')+'<div class="nh-busy" id="nhBusy" hidden><i class="nh-spin"></i>'+L('正在生成门卡…','Cutting your key…')+'</div><button class="nh-b" data-act="pay"'+(w?' disabled':'')+'>'+L('支付并拿门卡（模拟）','Pay & get key (simulated)')+'</button></div>';
 sum+='</div>';
 return '<section class="nh-ctl"><label>'+L('日期','Day')+'<select id="nhDay">'+days+'</select></label><div class="nh-ppl"><span>'+L('人数','Party')+'</span><button data-ppl="-1" aria-label="'+L('减少','Fewer')+'">−</button><b>'+S.ppl+'</b><button data-ppl="1" aria-label="'+L('增加','More')+'">+</button></div><button class="nh-lk" data-act="clr">'+L('清空时段','Clear hours')+'</button></section>'+strip()
 +'<section class="nh-hall" aria-label="'+L('包厢走廊','Corridor')+'"><div class="nh-doors">'+DOORS.map(door).join('')+'</div><div class="nh-floor"></div></section>'+sum; }
function keys(){ var bs=S.bk.filter(function(b){ return b.st!=='cx'; }).sort(function(a,b){ return startAt(a)-startAt(b); });
 return '<section class="nh-keys"><div class="nh-kh"><p class="nh-mut">'+L('门卡在开场前 10 分钟可以开门。演示里可以快进时间。','Keys open the door from 10 minutes before start. In the demo you can fast-forward.')+'</p><button class="nh-b o" data-act="ff">'+L('快进到下一场开场前 10 分钟（演示）','Fast-forward to 10 min before next start (demo)')+'</button></div>'
 +(bs.length?bs.map(function(b){ var d=dr(b.door),t=now(),can=b.st==='ok'&&t>=startAt(b)-10*60e3&&t<endAt(b),gone=t>=endAt(b),nx=b.hrs[b.hrs.length-1]+1,ext=b.st==='ok'&&!gone&&nx<=25&&!taken(b.day,b.door,nx,b);
  return '<article class="nh-key'+(b.open?' open':'')+(gone?' gone':'')+'"><div class="nh-kn">'+b.door+'</div><div class="nh-kb"><small>'+esc(T(KIND[d.k].n))+' · '+b.ppl+L(' 人',' people')+'</small><b>'+fdate(b.day)+' '+hh(b.hrs[0])+'–'+hh(nx)+'</b><span>'+L('门卡码 ','Code ')+'<code>'+b.code.replace(/(\d{3})/,'$1 ')+'</code> · ¥'+b.paid+'</span>'+(gone?'<em>'+L('已结束','Finished')+'</em>':b.open?'<em class="ok">'+L('门已打开，玩得开心','Door open – enjoy')+'</em>':'<em>'+(can?L('现在可以开门','Ready to open'):L('开场前 10 分钟可开门','Opens 10 min before start'))+'</em>')+'</div><div class="nh-ka">'+(gone?'':'<button class="nh-b" data-open="'+b.id+'"'+(can&&!b.open?'':' disabled')+'>'+L('开门','Open door')+'</button><button class="nh-b o" data-ext="'+b.id+'"'+(ext?'':' disabled')+'>'+L('续 1 小时 ¥','+1 h ¥')+(nx<=25?rate(d.k,nx):'—')+'</button>'+(b.open?'':'<button class="nh-b o" data-cx="'+b.id+'">'+L('取消','Cancel')+'</button>'))+'</div></article>'; }).join(''):'<p class="nh-empty">'+L('还没有门卡。去走廊挑一间。','No keys yet – pick a room in the corridor.')+'</p>')
 +'<p class="nh-mut">'+L('取消规则：开场前 3 小时以上全退，1–3 小时退一半，不足 1 小时不退。','Cancellation: 3 h or more before start – full refund; 1–3 h – half; under 1 h – none.')+'</p></section>'; }
function inroom(){ var b=S.bk.filter(function(x){ return x.open&&x.st==='ok'&&now()<endAt(x); })[0];
 if(!b) return '<section class="nh-in nh-none"><h3>'+L('你还不在包厢里','You are not in a room yet')+'</h3><p class="nh-mut">'+L('到「我的门卡」开门后，这里就是点歌台。','Open your door under My keys and this becomes the song queue.')+'</p><button class="nh-b" data-view="keys">'+L('去我的门卡','Go to My keys')+'</button></section>';
 var q=S.songs;
 return '<section class="nh-in"><div class="nh-now"><small>'+L('包厢 ','Room ')+b.door+' · '+L('正在唱','Now singing')+'</small>'+(q.length?'<h3>'+esc(q[0].t)+'</h3><p>'+esc(q[0].a)+'</p><div class="nh-eq" aria-hidden="true">'+'<i></i>'.repeat(14)+'</div><button class="nh-b" data-act="next">'+L('切歌','Next song')+'</button>':'<h3>'+L('点一首歌吧','Add a song')+'</h3>')+'</div><div class="nh-q"><h3>'+L('已点 ','Queue · ')+Math.max(0,q.length-1)+'</h3><ol>'+q.slice(1).map(function(s,i){ return '<li><div><b>'+esc(s.t)+'</b><span>'+esc(s.a)+'</span></div><button class="nh-lk" data-top="'+(i+1)+'">'+L('顶到下一首','Play next')+'</button><button class="nh-lk" data-del="'+(i+1)+'">'+L('删除','Remove')+'</button></li>'; }).join('')+'</ol><form id="nhSong" class="nh-add"><input id="nhT" maxlength="30" placeholder="'+L('歌名','Song title')+'"><input id="nhA" maxlength="20" placeholder="'+L('歌手（可不填）','Artist (optional)')+'"><button class="nh-b">'+L('点歌','Add')+'</button></form><p class="nh-err" id="nhErr"></p></div></section>'; }
function paint(){ var tabs=[['hall',L('走廊','Corridor')],['keys',L('我的门卡','My keys')],['room',L('包厢里','In the room')]],hrs=run(),free=DOORS.filter(function(d){ return !why(d,hrs.length?hrs:[]); }).length,act=S.bk.filter(function(b){ return b.st==='ok'&&now()<endAt(b); }).length;
 $('#app').innerHTML=PX.ribbon(L('场馆、价格与歌曲均为虚构，支付和门锁为模拟','Venue, prices and songs are fictional; payment and lock simulated'))+'<div class="nh-wrap"><header class="nh-h"><div><h1>NeonHall</h1><p>'+L('自助 KTV：沿着走廊看哪扇门的霓虹门牌亮着','Self-service karaoke: walk the corridor, find a lit door')+'</p></div><nav class="nh-tabs" role="tablist">'+tabs.map(function(t){ return '<button role="tab" aria-selected="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +'<div class="nh-kpi"><div><small>'+L('可订包厢','Rooms free')+'</small><b>'+free+'<span>/'+DOORS.length+'</span></b></div><div><small>'+L('所选时长','Hours picked')+'</small><b>'+hrs.length+'h</b></div><div><small>'+L('人数','Party')+'</small><b>'+S.ppl+'</b></div><div><small>'+L('有效门卡','Active keys')+'</small><b>'+act+'</b></div></div>'
 +(S.view==='hall'?hall():S.view==='keys'?keys():inroom())+'<footer class="nh-foot"><button class="nh-lk" data-act="csv">'+L('导出预订记录 CSV','Export bookings CSV')+'</button><button class="nh-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></footer></div>'; }
function rp(){ var y=window.scrollY; paint(); window.scrollTo(0,y); }
document.addEventListener('change',function(ev){ if(ev.target.id==='nhDay'){ S.day=+ev.target.value; S.sel=[]; S.door=''; save(); rp(); } });
document.addEventListener('submit',function(ev){ if(ev.target.id!=='nhSong') return; ev.preventDefault(); var t=$('#nhT').value.trim(),a=$('#nhA').value.trim(); if(!t){ $('#nhErr').textContent=L('请输入歌名。','Please enter a song title.'); $('#nhT').focus(); return; } S.songs.push({t:t,a:a||L('未填歌手','Unknown artist')}); save(); rp(); PX.toast(L('已点歌','Song added')); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-door],[data-hr],[data-ppl],[data-open],[data-ext],[data-cx],[data-top],[data-del],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,bk=function(id){ return S.bk.filter(function(x){ return x.id===id; })[0]; };
 if(d.view) S.view=d.view;
 else if(d.door) S.door=d.door;
 else if(d.hr){ var h=+d.hr; if(S.sel.length!==1){ S.sel=[h]; } else if(h>S.sel[0]){ var okr=true; for(var x=S.sel[0];x<=h;x++) if(past(S.day,x)) okr=false; S.sel=okr?[S.sel[0],h]:[h]; } else S.sel=[h]; }
 else if(d.ppl){ S.ppl=Math.min(15,Math.max(1,S.ppl+(+d.ppl))); }
 else if(d.open){ var o=bk(d.open);if(!o||o.st!=='ok'||o.open||now()<startAt(o)-10*60e3||now()>=endAt(o))return; o.open=true; S.view='room'; PX.toast(L('滴 —— 门开了（模拟）','Beep – door open (simulated)')); }
 else if(d.ext){ var e=bk(d.ext),k=dr(e.door).k,n=e.hrs[e.hrs.length-1]+1; PX.confirm(L('续 1 小时','Add 1 hour'),hh(n)+'–'+hh(n+1)+' · ¥'+rate(k,n)+L('（模拟支付）',' (simulated payment)'),L('支付','Pay'),function(){if(e.st!=='ok'||now()>=endAt(e)||n>25||e.hrs[e.hrs.length-1]+1!==n||taken(e.day,e.door,n,e))return; e.hrs.push(n); e.paid+=rate(k,n); save(); rp(); PX.toast(L('已续到 ','Extended to ')+hh(n+1)); }); return; }
 else if(d.cx){ var c=bk(d.cx),r=refund(c); PX.confirm(L('取消这张门卡？','Cancel this key?'),L('按规则退 ','Refund under the rules: ')+Math.round(r*100)+'% · ¥'+(Math.round(c.paid*r*100)/100).toFixed(2)+L('（模拟退款）',' (simulated)'),L('取消预订','Cancel booking'),function(){if(c.st!=='ok'||c.open)return;c.refundAmount=Math.round(c.paid*refund(c)*100)/100;c.refundedAt=now(); c.st='cx'; save(); rp(); PX.toast(L('已取消，模拟退款 ¥','Cancelled, simulated refund ¥')+c.refundAmount.toFixed(2)); },true); return; }
 else if(d.top){ var i=+d.top,s=S.songs.splice(i,1)[0]; S.songs.splice(1,0,s); }
 else if(d.del){ S.songs.splice(+d.del,1); }
 else if(d.act==='clr'){ S.sel=[]; S.door=''; }
 else if(d.act==='next'){ S.songs.shift(); }
 else if(d.act==='ff'){ var up=S.bk.filter(function(x){ return x.st==='ok'&&startAt(x)-10*60e3>now(); }).sort(function(a,b2){ return startAt(a)-startAt(b2); })[0]; if(!up){ PX.toast(L('没有待开场的门卡','No upcoming keys')); return; } S.skew+=startAt(up)-10*60e3-now(); PX.toast(L('已快进（演示）','Fast-forwarded (demo)')); }
 else if(d.act==='pay'){ var dd=dr(S.door),hrs=run(),day=S.day,party=S.ppl,gen=generation;if(paying||!hrs.length||why(dd,hrs,day,party))return;var amt=cost(dd.k,hrs); PX.confirm(L('模拟支付 ¥','Simulated payment ¥')+amt,L('包厢 ','Room ')+dd.id+' · '+fdate(S.day)+' '+hh(hrs[0])+'–'+hh(hrs[hrs.length-1]+1)+L('，不会产生真实扣款。',' – no real charge.'),L('支付','Pay'),function(){if(paying||gen!==generation)return;paying=true; var bx=$('#nhBusy'); if(bx) bx.hidden=false; setTimeout(function(){if(gen!==generation)return;paying=false;var reason=why(dd,hrs,day,party);if(reason){paint();PX.toast(reason);return;}var code=100000+Math.floor(Math.random()*900000);while(S.bk.some(function(b){return b.code===String(code);}))code=100000+(code-100000+1)%900000;code=String(code); S.bk.push({id:'key'+code,door:dd.id,day:day,hrs:hrs,ppl:party,paid:amt,code:code,st:'ok',open:false}); S.sel=[]; S.door=''; S.view='keys'; save(); paint(); PX.toast(L('门卡已生成','Key ready')); },RM?0:800); }); return; }
 else if(d.act==='csv'){ PX.csv('neonhall-bookings.csv',[[L('包厢','Room'),L('类型','Type'),L('日期','Date'),L('时段','Hours'),L('人数','Party'),L('金额','Paid'),L('状态','Status'),L('模拟退款','Simulated refund')]].concat(S.bk.map(function(b){ var dt=new Date(b.day); return [b.door,T(KIND[dr(b.door).k].n),dt.getFullYear()+'-'+('0'+(dt.getMonth()+1)).slice(-2)+'-'+('0'+dt.getDate()).slice(-2),hh(b.hrs[0])+'-'+hh(b.hrs[b.hrs.length-1]+1),b.ppl,b.paid,b.st==='cx'?L('已取消','Cancelled'):now()>=endAt(b)?L('已结束','Finished'):b.open?L('已开门','Opened'):L('有效','Active'),b.refundAmount==null?'':b.refundAmount]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('门卡、时段和歌单回到示例。','Keys, hours and songs return to the sample.'),L('恢复','Restore'),function(){generation++;paying=false; S=st.reset(); paint(); },true); return; }
 else return; save(); rp(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
