/* PlaceIt — "see it in my room" as an isometric diorama: set room size (50 cm grid), pick a catalogue piece, tap a floor cell to place it, rotate or remove; checks for overlap, walls, the door swing and a 1-cell walkway; shopping list with prices (fictional, CNY). Real AR / camera placement is simulated by the iso view; no camera is used. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var CAT={sofa:[['三人沙发','3-seat sofa'],4,2,'#9C7BC4',2999],bed:[['双人床','Double bed'],3,4,'#E9A6A6',2399],table:[['餐桌','Dining table'],3,2,'#C89B6D',1299],shelf:[['书架','Bookshelf'],2,1,'#7FB8A4',599],desk:[['书桌','Desk'],2,1,'#E8C170',799],rug:[['地毯','Rug'],3,3,'#F2D7A7',459],plant:[['落地绿植','Floor plant'],1,1,'#79B47A',189]};
var H={sofa:.9,bed:.7,table:.9,shelf:2.2,desk:.9,rug:.08,plant:1.4};
function seed(){ return {w:10,d:8,pick:'sofa',sel:null,items:[{id:'a',k:'sofa',x:1,y:5,r:0},{id:'b',k:'shelf',x:8,y:0,r:0},{id:'c',k:'rug',x:2,y:2,r:0}]}; }
var st=PX.store('placeit',seed,1),S=st.s; function save(){ st.save(); }
function dims(it){ var c=CAT[it.k]; return it.r?[c[2],c[1]]:[c[1],c[2]]; }
var TW=44,TH=22; function P(x,y,z){ return [(x-y)*TW/2+ S.d*TW/2+20, (x+y)*TH/2 - (z||0)*TH*1.6 + 112]; }
function pts(a){ return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' '); }
function door(){ return {x:S.w-3,y:S.d-0,len:2}; }
function issues(){ var out=[], occ={}, dz={}; for(var dx=0;dx<2;dx++) for(var dy=0;dy<2;dy++) dz[(S.w-2+dx)+','+(S.d-2+dy)]=1;
 S.items.forEach(function(it){ var d=dims(it), nm=L(CAT[it.k][0][0],CAT[it.k][0][1]); if(it.x+d[0]>S.w||it.y+d[1]>S.d) out.push(nm+L(' 超出墙体',' goes through a wall'));
  for(var i=0;i<d[0];i++) for(var j=0;j<d[1];j++){ var key=(it.x+i)+','+(it.y+j); if(it.k!=='rug'){ if(occ[key]&&occ[key]!==it.id) out.push(nm+L(' 与其他家具重叠',' overlaps another piece')); occ[key]=it.id; if(dz[key]) out.push(nm+L(' 挡住门的开合范围',' blocks the door swing')); } } });
 var free=0; for(var y=0;y<S.d;y++){ var row=0; for(var x=0;x<S.w;x++) if(!occ[x+','+y]) row++; if(row===S.w) free++; } for(var xx=0;xx<S.w;xx++){var column=0;for(var yy=0;yy<S.d;yy++)if(!occ[xx+','+yy])column++;if(column===S.d)free++;} if(S.items.some(function(i){return i.k!=='rug';})&&free===0) out.push(L('没有贯通的横向或纵向通道（至少留 50 cm 走道）','No full horizontal or vertical walkway (leave at least 50 cm)'));
 return out.filter(function(v,i,a){return a.indexOf(v)===i;}); }
function svg(){ var o='', W=(S.w+S.d)*TW/2+40, Hh=(S.w+S.d)*TH/2+130;
 o+='<polygon points="'+pts([P(0,0,0),P(S.w,0,0),P(S.w,0,3),P(0,0,3)])+'" fill="#F3ECF9" stroke="#CDB8E0"/><polygon points="'+pts([P(0,0,0),P(0,S.d,0),P(0,S.d,3),P(0,0,3)])+'" fill="#EADFF4" stroke="#CDB8E0"/>';
 for(var y=0;y<S.d;y++) for(var x=0;x<S.w;x++) o+='<polygon class="cell" data-c="'+x+','+y+'" points="'+pts([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)])+'" fill="#FBF8F3" stroke="#E2D6EC"/>';
 var c=P(S.w-2,S.d,0); o+='<path d="M'+pts([P(S.w-2,S.d)])+' L'+pts([P(S.w,S.d)])+'" stroke="#5B2A86" stroke-width="4"/><path d="M'+pts([P(S.w,S.d)])+' Q'+pts([P(S.w,S.d-2)])+' '+pts([P(S.w-2,S.d-2)])+'" fill="none" stroke="#B48ED6" stroke-dasharray="4 3"/>';
 S.items.slice().sort(function(a,b){return (a.k==='rug'?-99:0)+(a.x+a.y)-((b.k==='rug'?-99:0)+(b.x+b.y));}).forEach(function(it){ var d=dims(it), z=H[it.k], col=CAT[it.k][3], x=it.x,y=it.y,X=x+d[0],Y=y+d[1], sel=it.id===S.sel;
  o+='<g class="it" data-it="'+it.id+'"><polygon points="'+pts([P(X,y,0),P(X,Y,0),P(X,Y,z),P(X,y,z)])+'" fill="'+col+'" style="filter:brightness(.8)"/><polygon points="'+pts([P(x,Y,0),P(X,Y,0),P(X,Y,z),P(x,Y,z)])+'" fill="'+col+'" style="filter:brightness(.9)"/><polygon points="'+pts([P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z)])+'" fill="'+col+'" stroke="'+(sel?'#2D1B3D':'rgba(0,0,0,.15)')+'" stroke-width="'+(sel?3:1)+'"/></g>'; });
 return '<svg viewBox="0 0 '+W.toFixed(0)+' '+Hh.toFixed(0)+'" role="img" aria-label="'+L('等距房间','Isometric room')+'">'+o+'</svg>'; }
function total(){ return S.items.reduce(function(a,i){return a+CAT[i.k][4];},0); }
function renderPage(){ var iss=issues(), sel=S.items.filter(function(i){return i.id===S.sel;})[0];
 $('#app').innerHTML=PX.ribbon(L('家具、尺寸与价格均为虚构；AR 摆放以等距视图模拟，不调用摄像头','Fictional furniture and prices; AR placement is simulated with an iso view — no camera is used'))+'<div class="ri-w"><div class="ri-hd"><h1>PlaceIt</h1><span style="font-size:15px">'+L('放到我家看看 · 每格 50 cm','See it in my room · 50 cm per cell')+'</span></div>'
 +'<div class="ri-tape">'+L('房间','Room')+' <input id="rw" type="number" min="4" max="14" value="'+S.w+'"> × <input id="rd" type="number" min="4" max="14" value="'+S.d+'"> '+L('格','cells')+' = '+(S.w*.5).toFixed(1)+' m × '+(S.d*.5).toFixed(1)+' m <button class="ri-b o" data-act="size">'+L('量好了','Apply')+'</button></div>'
 +'<div class="ri-main"><div><div class="ri-stage">'+svg()+'</div><div class="ri-cat">'+Object.keys(CAT).map(function(k){var c=CAT[k];return '<button class="ri-chip'+(S.pick===k?' on':'')+'" data-pick="'+k+'"><i style="background:'+c[3]+'"></i><span><b>'+L(c[0][0],c[0][1])+'</b><br>'+c[1]*50+'×'+c[2]*50+' cm · ¥'+c[4]+'</span></button>';}).join('')+'</div><p style="font-size:14px;margin:0">'+L('选好家具后点地板格子放置；点家具可选中。','Pick a piece, then tap a floor cell to place it; tap a piece to select it.')+'</p></div>'
 +'<div class="ri-side"><h2>'+L('摆放检查','Placement check')+'</h2>'+(iss.length?iss.map(function(m){return '<div class="ri-warn">⚠ '+esc(m)+'</div>';}).join(''):'<div class="ri-ok">✓ '+L('没有冲突，门能正常开合','No conflicts; the door opens freely')+'</div>')
 +(sel?'<h2 style="margin-top:12px">'+L(CAT[sel.k][0][0],CAT[sel.k][0][1])+'</h2><button class="ri-b o" data-act="rot">'+L('旋转 90°','Rotate 90°')+'</button><button class="ri-b o" data-act="del">'+L('移除','Remove')+'</button>':'')
 +'<h2 style="margin-top:12px">'+L('购物清单','Shopping list')+'</h2>'+(S.items.length?'<ul class="ri-ls">'+S.items.map(function(i){return '<li><span>'+L(CAT[i.k][0][0],CAT[i.k][0][1])+'</span><b>¥'+CAT[i.k][4]+'</b></li>';}).join('')+'<li><span>'+L('合计','Total')+'</span><b>¥'+total()+'</b></li></ul>':'<p style="font-size:14px">'+L('房间是空的，选一件家具放进来。','The room is empty — place a piece.')+'</p>')
 +'<button class="ri-b" data-act="csv">CSV</button><button class="ri-b o" data-act="txt">'+L('清单 TXT','List TXT')+'</button><button class="ri-b o" data-act="clear">'+L('清空','Clear')+'</button><button class="ri-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div>'; }
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-pick],[data-c],[data-it]'); if(!b) return; var d=b.dataset;
 if(d.pick){ S.pick=d.pick; S.sel=null; }
 else if(d.it){ S.sel=d.it; }
 else if(d.c){ var xy=d.c.split(',').map(Number), it={id:'i'+PX.uid(),k:S.pick,x:xy[0],y:xy[1],r:0}, dd=dims(it); if(it.x+dd[0]>S.w||it.y+dd[1]>S.d){ PX.toast(L('放不下：会穿墙，换个位置或旋转','Does not fit here — it would go through a wall')); return; } S.items.push(it); S.sel=it.id; }
 else if(d.act==='size'){ var w=+$('#rw').value, dp=+$('#rd').value; if(!(w>=4&&w<=14&&dp>=4&&dp<=14)||w%1||dp%1){ PX.toast(L('房间 4–14 格（2–7 米），整数','Room 4–14 cells (2–7 m), whole numbers')); return; } S.w=w; S.d=dp; }
 else if(d.act==='rot'){ var s1=S.items.filter(function(i){return i.id===S.sel;})[0]; if(s1) s1.r=s1.r?0:1; }
 else if(d.act==='del'){ S.items=S.items.filter(function(i){return i.id!==S.sel;}); S.sel=null; }
 else if(d.act==='clear'){ if(!S.items.length){ PX.toast(L('已经是空房间','Already empty')); return; } PX.confirm(L('清空房间？','Clear the room?'),L('所有家具会被移除。','All pieces will be removed.'),L('清空','Clear'),function(){ S.items=[]; S.sel=null; save(); paint(); },true); return; }
 else if(d.act==='csv'){ PX.csv('placeit-layout.csv',[['item','x_cm','y_cm','w_cm','d_cm','rotated','price_cny']].concat(S.items.map(function(i){var dd=dims(i);return [CAT[i.k][0][1],i.x*50,i.y*50,dd[0]*50,dd[1]*50,i.r?'yes':'',CAT[i.k][4]];}))); return; }
 else if(d.act==='txt'){ var iss=issues(); HD.download('placeit-list.txt',[L('PlaceIt 购物清单','PlaceIt shopping list'),L('房间 ','Room ')+(S.w*.5)+' m × '+(S.d*.5)+' m',''].concat(S.items.map(function(i){return '- '+L(CAT[i.k][0][0],CAT[i.k][0][1])+'  ¥'+CAT[i.k][4];}),['',L('合计 ¥','Total ¥')+total(),iss.length?L('注意：','Warnings: ')+iss.join('; '):L('摆放检查通过','Placement check passed'),'',L('演示：家具与价格虚构。','Demo: fictional furniture and prices.')]).join('\n')+'\n','text/plain'); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('房间和家具会恢复。','Room and furniture will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'polygon.cell[data-c]',attr:'data-c',name:function(el){var xy=el.getAttribute('data-c').split(',').map(Number);return L('放置','Place')+' '+L(CAT[S.pick][0][0],CAT[S.pick][0][1])+' · '+L('第 '+(xy[0]+1)+' 列，第 '+(xy[1]+1)+' 行','column '+(xy[0]+1)+', row '+(xy[1]+1));}},{selector:'g.it[data-it]',attr:'data-it',name:function(el){var i=S.items.filter(function(x){return x.id===el.getAttribute('data-it');})[0];return L('选择家具','Select furniture')+' · '+L(CAT[i.k][0][0],CAT[i.k][0][1])+' · '+i.x*50+','+i.y*50+' cm';},selected:function(el){return el.getAttribute('data-it')===S.sel;}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});
 var diagram=document.querySelector('.ri-stage svg');if(diagram)diagram.setAttribute('role','group');
 if(previous){var def=cardActions[previous.index],target=Array.prototype.find.call(document.querySelectorAll(def.selector),function(card){return card.getAttribute(def.attr)===previous.value;});if(target&&target.getAttribute('role')==='button')target.focus({preventScroll:true});else if(def.fallback){var fallback=document.querySelector(def.fallback);if(fallback)fallback.focus();}}
}
document.addEventListener('keydown',function(e){
 if(e.target.closest('.hd-bar,.hd-panel,.px-modal,button,input,select,textarea,a,[contenteditable="true"]'))return;
 if(e.key!=='Enter'&&e.key!==' ')return;
 var card=null;cardActions.some(function(def){card=e.target.closest(def.selector);return card&&card.getAttribute('role')==='button';});
 if(!card||card.getAttribute('role')!=='button')return;
 e.preventDefault();if(e.repeat)return;
 card.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
});
HD.onLang(paint); paint();
})();
