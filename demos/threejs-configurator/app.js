/* Kubo — a modular sofa configurator drawn in isometric view (CSS 3D, no WebGL needed). Pick a module (seat, corner, chaise, ottoman), tap the floor grid to place it, tap a module to rotate or remove it. Fabric changes every block's colour; room size limits the grid. Checks: overlap and out-of-room are refused, separate pieces are flagged, a quote needs at least one seat. Dimensions, seats, price and a parts list CSV. Fictional products and prices. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var CELL=80;
function MOD(){ return {seat:[L('单人座','Seat'),1,1,1690,1],corner:[L('转角','Corner'),1,1,1890,1],chaise:[L('贵妃位','Chaise'),1,2,2890,1],otto:[L('脚凳','Ottoman'),1,1,890,0]}; }
function FAB(){ return {oat:[L('燕麦色棉麻','Oat linen'),'#D8CBB4','#B9A98E',0],moss:[L('苔绿灯芯绒','Moss corduroy'),'#7E8B63','#5F6B48',260],ink:[L('墨蓝羊毛','Ink wool'),'#3D4D66','#2B384D',480],rust:[L('铁锈皮革','Rust leather'),'#A0573A','#7C3F28',980]}; }
var ROOMS={s:[6,4],m:[8,5],l:[10,6]};
function seed(){ return {room:'m',fab:'oat',pick:'seat',view:'iso',mods:[{id:'a',k:'corner',x:1,y:1,r:0},{id:'b',k:'seat',x:2,y:1,r:0},{id:'c',k:'seat',x:3,y:1,r:0},{id:'d',k:'chaise',x:1,y:2,r:0},{id:'e',k:'otto',x:4,y:3,r:0}],sel:null,hist:[]}; }
var st=PX.store('kubo',seed,1),S=st.s; function save(){ st.save(); }
function size(m){ var M=MOD()[m.k],w=M[1],h=M[2]; return m.r%2?[h,w]:[w,h]; }
function cells(m){ var s=size(m),o=[]; for(var i=0;i<s[0];i++) for(var j=0;j<s[1];j++) o.push((m.x+i)+','+(m.y+j)); return o; }
function fits(m,skip){ var R=ROOMS[S.room],s=size(m); if(m.x<0||m.y<0||m.x+s[0]>R[0]||m.y+s[1]>R[1]) return 'room'; var taken={}; S.mods.forEach(function(o){ if(o.id!==skip) cells(o).forEach(function(c){taken[c]=1;}); }); return cells(m).some(function(c){return taken[c];})?'overlap':''; }
function groups(){ var sofa=S.mods.filter(function(m){return m.k!=='otto';}),seen={},n=0,idx={}; sofa.forEach(function(m){ cells(m).forEach(function(c){idx[c]=m.id;}); });
 sofa.forEach(function(m){ if(seen[m.id]) return; n++; var q=[m]; seen[m.id]=1; while(q.length){ var a=q.pop(); cells(a).forEach(function(c){ var p=c.split(',').map(Number); [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var id=idx[(p[0]+d[0])+','+(p[1]+d[1])]; if(id&&!seen[id]){ seen[id]=1; q.push(sofa.filter(function(z){return z.id===id;})[0]); } }); }); } }); return n; }
function money(v){ return '¥'+v.toLocaleString('en-US'); }
function totals(){ var M=MOD(),F=FAB()[S.fab],p=0,seats=0,xs=[],ys=[]; S.mods.forEach(function(m){ p+=M[m.k][3]+F[3]; seats+=M[m.k][4]; if(m.k!=='otto'){ var s=size(m); xs.push(m.x,m.x+s[0]); ys.push(m.y,m.y+s[1]); } });
 return {p:p,seats:seats,w:xs.length?(Math.max.apply(null,xs)-Math.min.apply(null,xs))*CELL:0,d:ys.length?(Math.max.apply(null,ys)-Math.min.apply(null,ys))*CELL:0}; }
function paint(){ var M=MOD(),F=FAB(),R=ROOMS[S.room],T=totals(),g=groups(),fc=F[S.fab],sel=S.mods.filter(function(m){return m.id===S.sel;})[0];
 var floor=''; for(var y=0;y<R[1];y++) for(var x=0;x<R[0];x++) floor+='<button class="ku-c" data-cx="'+x+'" data-cy="'+y+'" style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'" aria-label="'+L('放在 ','Place at ')+(x+1)+','+(y+1)+'"></button>';
 var blocks=S.mods.map(function(m){ var s=size(m),h=m.k==='otto'?.5:1; return '<button class="ku-b k-'+m.k+(m.id===S.sel?' sel':'')+'" data-m="'+m.id+'" style="grid-column:'+(m.x+1)+' / span '+s[0]+';grid-row:'+(m.y+1)+' / span '+s[1]+';--h:'+h+';--r:'+m.r+'" aria-label="'+M[m.k][0]+'"><span>'+M[m.k][0]+'</span></button>'; }).join('');
 $('#app').innerHTML=PX.ribbon(L('演示：产品与价格虚构，下单为模拟','Demo: fictional products and prices; ordering is simulated'))
 +'<div class="ku-w" style="--f1:'+fc[1]+';--f2:'+fc[2]+'"><header><h1>Kubo</h1><span>'+L('模块沙发定制：在自家客厅尺寸里拼出来','Modular sofa builder: piece it together at your room’s size')+'</span></header><div class="ku-g">'
 +'<section class="ku-side"><h2>'+L('模块','Modules')+'</h2><div class="ku-mods">'+Object.keys(M).map(function(k){return '<button data-pick="'+k+'" aria-pressed="'+(S.pick===k)+'"><b>'+M[k][0]+'</b><small>'+M[k][1]*CELL+'×'+M[k][2]*CELL+' cm · '+money(M[k][3])+'</small></button>';}).join('')+'</div>'
 +'<h2>'+L('面料','Fabric')+'</h2><div class="ku-fab">'+Object.keys(F).map(function(k){return '<button data-fab="'+k+'" aria-pressed="'+(S.fab===k)+'" style="--s:'+F[k][1]+'"><i></i><span>'+F[k][0]+'<small>'+(F[k][3]?'+'+money(F[k][3])+L(' / 块',' / module'):L('基础款','included'))+'</small></span></button>';}).join('')+'</div>'
 +'<h2>'+L('客厅','Room')+'</h2><div class="ku-seg">'+Object.keys(ROOMS).map(function(k){return '<button data-room="'+k+'" aria-pressed="'+(S.room===k)+'">'+ROOMS[k][0]*CELL/100+'×'+ROOMS[k][1]*CELL/100+' m</button>';}).join('')+'</div></section>'
 +'<section class="ku-stage"><div class="ku-top"><div class="ku-seg">'+['iso','top'].map(function(v){return '<button data-view="'+v+'" aria-pressed="'+(S.view===v)+'">'+(v==='iso'?L('立体','3D view'):L('俯视','Top view'))+'</button>';}).join('')+'</div><span>'+L('点地面放「','Tap the floor to place “')+M[S.pick][0]+L('」，点模块可旋转或移除','”; tap a module to rotate or remove')+'</span></div>'
 +'<div class="ku-scene '+S.view+'"><div class="ku-floor" style="--cw:'+R[0]+';--ch:'+R[1]+'">'+floor+blocks+'</div></div>'
 +(sel?'<div class="ku-selbar"><b>'+M[sel.k][0]+'</b><button class="ku-b2" data-act="rot">'+L('旋转 90°','Rotate 90°')+'</button><button class="ku-b2 o" data-act="del">'+L('移除','Remove')+'</button><button class="ku-b2 o" data-act="desel">'+L('完成','Done')+'</button></div>':'')+'</section>'
 +'<section class="ku-quote"><h2>'+L('报价单','Quote')+'</h2><dl><dt>'+L('外形尺寸','Footprint')+'</dt><dd>'+T.w+' × '+T.d+' cm</dd><dt>'+L('座位','Seats')+'</dt><dd>'+T.seats+'</dd><dt>'+L('模块','Modules')+'</dt><dd>'+S.mods.length+'</dd><dt>'+L('面料','Fabric')+'</dt><dd>'+fc[0]+'</dd></dl><p class="ku-price">'+money(T.p)+'</p>'
 +(g>1?'<p class="ku-warn">'+L('沙发分成了 '+g+' 块，不相连的部分要单独摆放。','The sofa is in '+g+' separate pieces that won’t join up.')+'</p>':'')+(!S.mods.length?'<p class="ku-empty">'+L('地上还是空的。选一个模块，点地面放下。','The floor is empty. Pick a module and tap the floor.')+'</p>':'')
 +'<div class="ku-btns"><button class="ku-b2" data-act="order"'+(T.seats?'':' disabled')+'>'+L('提交报价（模拟）','Request quote (simulated)')+'</button><button class="ku-b2 o" data-act="undo"'+(S.hist.length?'':' disabled')+'>'+L('撤销','Undo')+'</button><button class="ku-b2 o" data-act="csv"'+(S.mods.length?'':' disabled')+'>'+L('零件清单 CSV','Parts list CSV')+'</button><button class="ku-b2 o" data-act="clear"'+(S.mods.length?'':' disabled')+'>'+L('清空','Clear')+'</button><button class="ku-b2 o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
function snap(){ S.hist.push(JSON.stringify({mods:S.mods,room:S.room})); if(S.hist.length>20) S.hist.shift(); }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-cx],[data-m],[data-pick],[data-fab],[data-room],[data-view],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.cx!=null){ var m={id:PX.uid('m'),k:S.pick,x:+d.cx,y:+d.cy,r:0},f=fits(m); if(f){ PX.toast(f==='room'?L('超出客厅范围了','That goes outside the room'):L('这里已经有模块了','Something is already there')); return; } snap(); S.mods.push(m); S.sel=null; }
 else if(d.m){ S.sel=S.sel===d.m?null:d.m; }
 else if(d.pick) S.pick=d.pick; else if(d.fab) S.fab=d.fab; else if(d.view) S.view=d.view;
 else if(d.room){ var old=S.room; S.room=d.room; var bad=S.mods.filter(function(m){return fits(m,m.id)==='room';}); if(bad.length){ S.room=old; PX.toast(L('有 '+bad.length+' 个模块会放不下，先挪一挪','Move '+bad.length+' modules first—they won’t fit')); return; } }
 else if(d.act==='rot'){ var s=S.mods.filter(function(m){return m.id===S.sel;})[0],t={id:s.id,k:s.k,x:s.x,y:s.y,r:(s.r+1)%4},f2=fits(t,s.id); if(f2){ PX.toast(L('转过去会撞到东西或出界','Rotating would collide or leave the room')); return; } snap(); s.r=t.r; }
 else if(d.act==='del'){ snap(); S.mods=S.mods.filter(function(m){return m.id!==S.sel;}); S.sel=null; }
 else if(d.act==='desel') S.sel=null;
 else if(d.act==='undo'){ var previous=JSON.parse(S.hist.pop()); S.mods=Array.isArray(previous)?previous:previous.mods; if(!Array.isArray(previous))S.room=previous.room; else if(S.mods.some(function(m){return fits(m,m.id)==='room';})){ S.room=Object.keys(ROOMS).filter(function(k){return S.mods.every(function(m){var z=size(m);return m.x+z[0]<=ROOMS[k][0]&&m.y+z[1]<=ROOMS[k][1];});})[0]||'l'; } S.sel=null; }
 else if(d.act==='clear'){ snap(); S.mods=[]; S.sel=null; }
 else if(d.act==='order'){ var T=totals(); PX.confirm(L('提交报价？','Request a quote?'),L(T.seats+' 座，'+money(T.p)+'。模拟提交，不会联系你。',T.seats+' seats, '+money(T.p)+'. Simulated; nobody will contact you.'),L('提交','Submit'),function(){ PX.toast(L('报价已生成（模拟）','Quote created (simulated)')); PX.confetti(); }); return; }
 else if(d.act==='csv'){ var M=MOD(),F=FAB()[S.fab],c={}; S.mods.forEach(function(m){c[m.k]=(c[m.k]||0)+1;}); var rows=[[L('模块','Module'),L('数量','Qty'),L('单价','Unit'),L('面料加价','Fabric extra'),L('小计','Subtotal')]]; Object.keys(c).forEach(function(k){ rows.push([M[k][0],c[k],M[k][3],F[3],c[k]*(M[k][3]+F[3])]); }); rows.push([],[L('面料','Fabric'),F[0]],[L('合计','Total'),'','','',totals().p]); PX.csv('kubo-parts.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('沙发回到示例组合。','The sofa returns to the sample layout.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
