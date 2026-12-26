/* BeadBoard — perler / fuse-bead pattern maker on a pegboard. Paint beads on a 24×24 (or 16×16) board with a colour box palette; tools: bead, eraser, fill, eyedropper; mirror mode for symmetric designs; undo. Templates to start from. The colour box counts beads per colour, adds a 10% spare, and estimates bags needed (1000 per bag) and cost. Export bead counts CSV and the pattern as a text grid; restore demo. Fictional prices; all local. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var PAL=[['K',LL('黑','Black'),'#1E1E1E'],['W',LL('白','White'),'#F7F7F2'],['R',LL('红','Red'),'#E23B3B'],['O',LL('橙','Orange'),'#F28C28'],['Y',LL('黄','Yellow'),'#F7D02C'],['G',LL('绿','Green'),'#3FA34D'],['B',LL('蓝','Blue'),'#2F6FDE'],['P',LL('粉','Pink'),'#F49AC1'],['N',LL('棕','Brown'),'#8B5A2B'],['S',LL('灰','Grey'),'#9AA0A6']];
var PRICE=12;
var TPL={heart:['......RR..RR......','.....RRRRRRRR.....','.....RRRRRRRR.....','......RRRRRR......','.......RRRR.......','........RR........'],cat:['..K......K..','..KK....KK..','..KKKKKKKK..','..KYKKKKYK..','..KKKKKKKK..','..KKKPPKKK..','...KKKKKK...']};
function blank(n){ var g=[]; for(var i=0;i<n*n;i++) g.push(''); return g; }
function stamp(g,n,rows){ var oy=Math.floor((n-rows.length)/2),ox=Math.floor((n-rows[0].length)/2); rows.forEach(function(r,y){ r.split('').forEach(function(c,x){ if(c!=='.') g[(oy+y)*n+ox+x]=c; }); }); return g; }
function seed(){ return {n:24,g:stamp(blank(24),24,TPL.cat),col:'K',tool:'bead',mir:0,undo:[]}; }
var st=PX.store('beadboard',seed,1),S=st.s; function save(){ st.save(); }
function C(k){ return PAL.filter(function(p){return p[0]===k;})[0]; }
function push(){ S.undo.push(S.g.join(',')); if(S.undo.length>30) S.undo.shift(); }
function setB(i,v){ S.g[i]=v; if(S.mir){ var n=S.n,x=i%n,y=Math.floor(i/n); S.g[y*n+(n-1-x)]=v; } }
function fill(i,v){ var n=S.n,from=S.g[i]; if(from===v) return; var q=[i],seen={}; while(q.length){ var k=q.pop(); if(seen[k]||S.g[k]!==from) continue; seen[k]=1; S.g[k]=v; var x=k%n; if(x>0) q.push(k-1); if(x<n-1) q.push(k+1); if(k>=n) q.push(k-n); if(k<n*n-n) q.push(k+n); } }
function counts(){ var c={}; S.g.forEach(function(k){ if(k) c[k]=(c[k]||0)+1; }); return c; }
function board(){ var n=S.n,h=''; for(var i=0;i<n*n;i++){ var k=S.g[i],p=k&&C(k); h+='<button class="pb-peg'+(k?' on':'')+'" data-i="'+i+'" style="'+(p?'--c:'+p[2]:'')+'" aria-label="'+(i%n+1)+','+(Math.floor(i/n)+1)+(p?' '+esc(T(p[1])):'')+'"></button>'; } return '<div class="pb-board" style="--n:'+n+'">'+h+'</div>'; }
function paint(){ var c=counts(),tot=0,ks=Object.keys(c); ks.forEach(function(k){ tot+=c[k]; }); var spare=ks.reduce(function(n,k){ return n+Math.ceil(c[k]*1.1); },0),bags=Math.max(ks.length?1:0,0),cost=0; ks.forEach(function(k){ cost+=Math.ceil(c[k]*1.1/1000)*PRICE; });
 $('#app').innerHTML=PX.ribbon(L('价格虚构；图纸只存在本机','Prices are fictional; patterns stay on this device'))
 +'<div class="pb-w"><header><h1>BeadBoard</h1><span>'+L('拼豆图纸与用量','Fuse-bead patterns & bead counts')+'</span></header><div class="pb-g">'
 +'<section class="pb-tray"><div class="pb-tools">'+[['bead',L('豆子','Bead')],['erase',L('橡皮','Eraser')],['fill',L('填充','Fill')],['pick',L('吸色','Pick')]].map(function(t){ return '<button class="'+(S.tool===t[0]?'on':'')+'" data-tool="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'<button class="'+(S.mir?'on':'')+'" data-act="mir" aria-pressed="'+!!S.mir+'">'+L('镜像','Mirror')+'</button><button data-act="undo"'+(S.undo.length?'':' disabled')+'>'+L('撤销','Undo')+'</button></div>'+board()
 +'<div class="pb-tools"><select id="sz" aria-label="'+L('板子大小','Board size')+'"><option value="16"'+(S.n===16?' selected':'')+'>16 × 16</option><option value="24"'+(S.n===24?' selected':'')+'>24 × 24</option></select><button data-tpl="heart">'+L('模板：爱心','Template: heart')+'</button><button data-tpl="cat">'+L('模板：黑猫','Template: cat')+'</button><button data-act="clear">'+L('清空','Clear')+'</button></div></section>'
 +'<aside class="pb-box"><h2>'+L('色盒','Colour box')+'</h2><div class="pb-pal">'+PAL.map(function(p){ return '<button class="pb-sw'+(S.col===p[0]?' on':'')+'" data-col="'+p[0]+'" style="--c:'+p[2]+'"><i></i><span>'+T(p[1])+'</span><b>'+(c[p[0]]||0)+'</b></button>'; }).join('')+'</div>'
 +'<dl class="pb-sum"><dt>'+L('总豆数','Total beads')+'</dt><dd>'+tot+'</dd><dt>'+L('含 10% 备用','With 10% spare')+'</dt><dd>'+spare+'</dd><dt>'+L('用到颜色','Colours used')+'</dt><dd>'+ks.length+'</dd><dt>'+L('预计花费（每色按 1000 颗/袋 ¥'+PRICE+'）','Est. cost (1000/bag, ¥'+PRICE+' per colour bag)')+'</dt><dd>¥'+cost+'</dd></dl>'
 +'<div class="pb-row"><button class="pb-b" data-act="csv">'+L('导出用量 CSV','Export counts CSV')+'</button><button class="pb-b o" data-act="txt">'+L('导出图纸 TXT','Export pattern TXT')+'</button><button class="pb-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
var down=false,last=-1;
function act(i){ if(i===last) return; last=i; if(S.tool==='pick'){ if(S.g[i]){ S.col=S.g[i]; S.tool='bead'; } save(); paint(); return; } if(S.tool==='fill'){ push(); fill(i,S.col); save(); paint(); return; } setB(i,S.tool==='erase'?'':S.col); save(); var el=document.querySelector('[data-i="'+i+'"]'); paint(); }
document.addEventListener('pointerdown',function(e){ var p=e.target.closest('[data-i]'); if(!p) return; e.preventDefault(); down=true; last=-1; if(S.tool==='bead'||S.tool==='erase') push(); act(+p.dataset.i); });
document.addEventListener('pointerover',function(e){ if(!down||(S.tool!=='bead'&&S.tool!=='erase')) return; var p=e.target.closest('[data-i]'); if(p) act(+p.dataset.i); });
document.addEventListener('pointerup',function(){ down=false; });
document.addEventListener('keydown',function(e){ var p=e.target.closest&&e.target.closest('[data-i]'); if(p&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); push(); last=-1; act(+p.dataset.i); var q=document.querySelector('[data-i="'+p.dataset.i+'"]'); q&&q.focus(); } });
document.addEventListener('change',function(e){ if(e.target.id==='sz'){ var n=+e.target.value; push(); S.n=n; S.g=blank(n); S.undo=[]; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-tool],[data-col],[data-tpl],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.tool) S.tool=d.tool; else if(d.col){ S.col=d.col; if(S.tool!=='fill') S.tool='bead'; }
 else if(d.tpl){ push(); S.g=stamp(blank(S.n),S.n,TPL[d.tpl].map(function(r){return r.slice(0,S.n);})); }
 else if(d.act==='mir') S.mir=S.mir?0:1;
 else if(d.act==='undo'){ var u=S.undo.pop(); if(u!=null){ S.g=u.split(','); S.n=Math.round(Math.sqrt(S.g.length)); } }
 else if(d.act==='clear'){ PX.confirm(L('清空板子？','Clear the board?'),L('可以用撤销找回。','You can undo this.'),L('清空','Clear'),function(){ push(); S.g=blank(S.n); save(); paint(); },true); return; }
 else if(d.act==='csv'){ var c=counts(); PX.csv('beadboard-counts.csv',[[L('颜色','Colour'),L('代码','Code'),L('颗数','Beads'),L('含备用','With spare')]].concat(Object.keys(c).map(function(k){ return [T(C(k)[1]),k,c[k],Math.ceil(c[k]*1.1)]; }))); return; }
 else if(d.act==='txt'){ var n=S.n,t=L('BeadBoard 图纸 ','BeadBoard pattern ')+n+'×'+n+'\n'+PAL.map(function(p){return p[0]+'='+T(p[1]);}).join(' ')+'\n\n'; for(var y=0;y<n;y++){ t+=S.g.slice(y*n,y*n+n).map(function(k){return k||'.';}).join('')+'\n'; } HD.download('beadboard-pattern.txt',new Blob([t],{type:'text/plain'})); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('板子恢复为黑猫示例。','The board returns to the cat sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
