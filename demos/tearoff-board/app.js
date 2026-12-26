/* TearOff — a cork notice board for people new to a city. Each poster is a small recurring group (hiking, language swap, board games, running). The bottom of each poster has tear-off strips; tearing one puts that group into "my pocket" with its meetup code and next date. Strips run out (group full). Post your own poster with a strip count; take a strip back; filter by category; expired posters fade. Export pocket CSV, restore demo. All groups fictional; nobody is contacted. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CAT={hike:LL('徒步','Hiking'),lang:LL('语言交换','Language swap'),game:LL('桌游','Board games'),run:LL('夜跑','Night run'),cook:LL('做饭','Cooking')};
var COL=['#FFF4A8','#FFD6E0','#CDEBFF','#D7F5C9','#FFE0B8'];
function seed(){ return {f:'all',pocket:['p2'],posters:[
 {id:'p1',c:'hike',t:LL('周六山脊线 · 新手友好','Saturday ridge walk · beginners'),d:'10/24',w:LL('地铁 3 号线终点集合','Meet at Line 3 terminus'),tabs:6,torn:2,code:'HK-24',col:0,exp:0},
 {id:'p2',c:'lang',t:LL('中英咖啡角，每周三','Chinese–English café, Wednesdays'),d:'10/21',w:LL('图书馆一楼咖啡区','Library ground-floor café'),tabs:8,torn:5,code:'LG-21',col:2,exp:0},
 {id:'p3',c:'game',t:LL('桌游夜：卡坦与阿瓦隆','Board game night: Catan & Avalon'),d:'10/23',w:LL('社区活动室 B','Community room B'),tabs:5,torn:5,code:'BG-23',col:1,exp:0},
 {id:'p4',c:'run',t:LL('河边 5 公里慢跑','5 km riverside jog'),d:'10/22',w:LL('南桥下','Under South Bridge'),tabs:7,torn:1,code:'RN-22',col:3,exp:0},
 {id:'p5',c:'cook',t:LL('一起包饺子','Dumpling-making afternoon'),d:'10/10',w:LL('共享厨房','Shared kitchen'),tabs:6,torn:3,code:'CK-10',col:4,exp:1}]}; }
var st=PX.store('tearoff',seed,1),S=st.s; function save(){ st.save(); }
function today(offset){ var d=new Date(); d.setDate(d.getDate()+(offset||0)); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function expired(p){ return !!p.exp||(p.date||'2026-'+p.d.replace('/','-'))<today(); }
function P(id){ return S.posters.filter(function(x){return x.id===id;})[0]; }
function poster(p,i){ var left=p.tabs-p.torn,mine=S.pocket.indexOf(p.id)>=0,tabs='';
 for(var k=0;k<p.tabs;k++){ var gone=k<p.torn; tabs+='<button class="to-tab'+(gone?' gone':'')+'" '+(gone||mine||expired(p)?'disabled':'data-tear="'+p.id+'"')+' aria-label="'+L('撕下一条','Tear a strip')+'"><span>'+p.code+'</span></button>'; }
 return '<article class="to-p'+(expired(p)?' exp':'')+'" style="--c:'+COL[p.col%5]+';--r:'+((i%3)-1)*1.4+'deg"><i class="to-pin"></i><em>'+T(CAT[p.c])+'</em><h3>'+esc(T(p.t))+'</h3><p>'+p.d+' · '+esc(T(p.w))+'</p><p class="to-left">'+(p.exp?L('已过期','Expired'):left?L('还剩 '+left+' 条','Strips left: '+left):L('已满','Full'))+(mine?' · '+L('在我口袋里','in my pocket'):'')+'</p>'+(p.mine?'<button class="to-x" data-del="'+p.id+'">'+L('撤下','Take down')+'</button>':'')+'<div class="to-tabs">'+tabs+'</div></article>'; }
function paint(){ var list=S.posters.filter(function(p){return S.f==='all'||p.c===S.f;}),pk=S.pocket.map(P).filter(Boolean);
 $('#app').innerHTML=PX.ribbon(L('小组与地点均为虚构；撕条只记在本机，不联系任何人','Fictional groups; strips are saved locally only'))
 +'<div class="to-w"><header><h1>TearOff</h1><span>'+L('刚到新城市？撕一条，去认识人','New in town? Tear a strip, meet people')+'</span></header>'
 +'<nav class="to-f">'+['all'].concat(Object.keys(CAT)).map(function(k){ return '<button data-f="'+k+'" class="'+(S.f===k?'on':'')+'">'+(k==='all'?L('全部','All'):T(CAT[k]))+'</button>'; }).join('')+'</nav>'
 +'<div class="to-g"><section class="to-board">'+(list.length?list.map(poster).join(''):'<p class="to-empty">'+L('这个分类还没有海报，贴一张吧','No posters here yet; pin one')+'</p>')+'</section><aside>'
 +'<div class="to-card"><h2>'+L('我的口袋','My pocket')+' ('+pk.length+')</h2>'+(pk.length?pk.map(function(p){ return '<div class="to-strip"><b>'+p.code+'</b><span>'+esc(T(p.t))+'<br>'+p.d+' · '+esc(T(p.w))+'</span><button data-back="'+p.id+'">'+L('放回','Put back')+'</button></div>'; }).join(''):'<p class="to-mute">'+L('口袋是空的，去撕一条','Empty; go tear a strip')+'</p>')+'</div>'
 +'<form id="pin" class="to-card"><h2>'+L('贴一张海报','Pin a poster')+'</h2><input name="t" maxlength="30" placeholder="'+L('标题，例如：周日早晨羽毛球','Title, e.g. Sunday badminton')+'"><input name="w" maxlength="24" placeholder="'+L('公共地点','Public place')+'"><div class="to-row"><select name="c">'+Object.keys(CAT).map(function(k){return '<option value="'+k+'">'+T(CAT[k])+'</option>';}).join('')+'</select><input name="d" type="date" value="'+today(2)+'" aria-label="'+L('日期','Date')+'"><select name="n" aria-label="'+L('撕条数','Strips')+'"><option>4</option><option selected>6</option><option>8</option></select></div><button class="to-b">'+L('钉上去','Pin it')+'</button></form>'
 +'<div class="to-row"><button class="to-b o" data-act="csv">'+L('导出口袋 CSV','Export pocket CSV')+'</button><button class="to-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('submit',function(ev){ if(ev.target.id!=='pin') return; ev.preventDefault(); var f=ev.target,t=f.t.value.trim(),w=f.w.value.trim();
 if(!t||!w){ PX.toast(L('标题和地点都要填','Title and place are required')); return; } if(!f.d.value||f.d.value<today()){ PX.toast(L('日期不能早于今天','Date can’t be in the past')); return; }
 var c=f.c.value; S.posters.unshift({id:PX.uid('p'),c:c,t:t,date:f.d.value,d:f.d.value.slice(5).replace('-','/'),w:w,tabs:+f.n.value,torn:0,code:c.slice(0,2).toUpperCase()+'-'+f.d.value.slice(8),col:S.posters.length,exp:0,mine:1}); S.f='all'; save(); paint(); PX.toast(L('已钉上（演示）','Pinned (demo)')); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-tear],[data-back],[data-f],[data-del],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.tear){ var p=P(d.tear); p.torn++; S.pocket.push(p.id); PX.toast(L('撕下 '+p.code+'，已放进口袋','Tore '+p.code+'; it’s in your pocket')); }
 else if(d.back){ var q=P(d.back); q.torn=Math.max(0,q.torn-1); S.pocket=S.pocket.filter(function(x){return x!==d.back;}); }
 else if(d.f){ S.f=d.f; }
 else if(d.del){ PX.confirm(L('撤下海报？','Take down poster?'),L('海报会从公告栏移除。','It will be removed from the board.'),L('撤下','Take down'),function(){ S.posters=S.posters.filter(function(x){return x.id!==d.del;}); S.pocket=S.pocket.filter(function(x){return x!==d.del;}); save(); paint(); },true); return; }
 else if(d.act==='csv'){ PX.csv('tearoff-pocket.csv',[[L('代码','Code'),L('小组','Group'),L('分类','Category'),L('日期','Date'),L('地点','Place')]].concat(S.pocket.map(P).filter(Boolean).map(function(p){ return [p.code,T(p.t),T(CAT[p.c]),p.d,T(p.w)]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('公告栏和口袋恢复为示例。','Board and pocket return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
