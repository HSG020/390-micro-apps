/* RowKeep 95 — a small-shop inventory manager drawn as a retro desktop OS: desktop icons open draggable windows (Inventory grid, Import, Chart, Recycle Bin, Log). The grid sorts, filters, edits a cell on double-click (Enter saves, validation for qty/price), deletes rows to the Recycle Bin (restore or empty), finds duplicates; Import previews pasted CSV rows with errors; Chart shows stock value by category; Log records every change. CSV export, restore demo. Data fictional, stays in this browser. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var CAT={st:LL('文具','Stationery'),dr:LL('饮料','Drinks'),sn:LL('零食','Snacks'),dy:LL('日用','Household')};
function categoryCode(v){ var text=v.trim(),lower=text.toLowerCase(); return Object.keys(CAT).filter(function(k){return k===lower||CAT[k].zh===text||CAT[k].en.toLowerCase()===lower;})[0]||null; }
var COLS=[['sku','SKU'],['n',LL('品名','Item')],['c',LL('分类','Category')],['q',LL('库存','Qty')],['p',LL('单价','Price')]];
function seed(){ return {rows:[
 {id:'r1',sku:'ST-001',n:LL('中性笔 0.5 黑','Gel pen 0.5 black'),c:'st',q:120,p:2.5},{id:'r2',sku:'ST-002',n:LL('A5 笔记本','A5 notebook'),c:'st',q:36,p:8},{id:'r3',sku:'DR-001',n:LL('矿泉水 550ml','Water 550ml'),c:'dr',q:240,p:2},
 {id:'r4',sku:'DR-002',n:LL('柠檬茶','Lemon tea'),c:'dr',q:4,p:4.5},{id:'r5',sku:'SN-001',n:LL('海苔脆片','Seaweed crisps'),c:'sn',q:18,p:6},{id:'r6',sku:'SN-002',n:LL('牛肉干','Beef jerky'),c:'sn',q:0,p:15},
 {id:'r7',sku:'DY-001',n:LL('纸巾 10 包','Tissues 10-pack'),c:'dy',q:22,p:12.9},{id:'r8',sku:'DR-001',n:LL('矿泉水 550ml（重复）','Water 550ml (dup)'),c:'dr',q:12,p:2}],
 bin:[],log:[{t:'10/20 09:12',m:LL('打开 RowKeep 95','Opened RowKeep 95')}],win:{inv:{x:150,y:20,o:1,z:2},imp:{x:260,y:80,o:0,z:1},ch:{x:700,y:30,o:0,z:1},bin:{x:320,y:140,o:0,z:1},log:{x:200,y:160,o:0,z:1}},sort:'sku',dir:1,f:'',edit:null,z:3}; }
var st=PX.store('rowkeep95',seed,1),S=st.s; function save(){ st.save(); }
var WN={inv:[LL('库存.db','Inventory.db'),'🗂'],imp:[LL('导入 CSV','Import CSV'),'📥'],ch:[LL('图表','Chart'),'📊'],bin:[LL('回收站','Recycle Bin'),'🗑'],log:[LL('日志','Log'),'📜']};
function now(){ var d=new Date(); return (d.getMonth()+1)+'/'+d.getDate()+' '+d.toTimeString().slice(0,5); }
function log(f){ S.log.unshift({t:now(),m:PX.both(f)}); S.log=S.log.slice(0,60); }
function nm(r){ return T(r.n); }
function dups(){ var c={}; S.rows.forEach(function(r){ c[r.sku]=(c[r.sku]||0)+1; }); return c; }
function inv(){ var f=S.f.toLowerCase(),dp=dups(),rows=S.rows.filter(function(r){ return !f||(r.sku+' '+nm(r)+' '+T(CAT[r.c])).toLowerCase().indexOf(f)>=0; }).sort(function(a,b){ var k=S.sort,x=k==='n'?nm(a):k==='c'?T(CAT[a.c]):a[k],y=k==='n'?nm(b):k==='c'?T(CAT[b.c]):b[k]; return (x>y?1:x<y?-1:0)*S.dir; });
 return '<div class="dk-tool"><input id="flt" value="'+esc(S.f)+'" placeholder="'+L('筛选…','Filter…')+'" aria-label="'+L('筛选','Filter')+'"><button class="dk-btn" data-act="add">'+L('新行','New row')+'</button><button class="dk-btn" data-act="csv">'+L('导出 CSV','Export CSV')+'</button></div>'
 +'<div class="dk-grid"><table><thead><tr>'+COLS.map(function(c){ return '<th><button data-sort="'+c[0]+'">'+T(c[1])+(S.sort===c[0]?(S.dir>0?' ▲':' ▼'):'')+'</button></th>'; }).join('')+'<th></th></tr></thead><tbody>'
 +(rows.length?rows.map(function(r){ return '<tr class="'+(r.q===0?'out':r.q<5?'low':'')+(dp[r.sku]>1?' dup':'')+'">'+COLS.map(function(c){ var k=c[0],v=k==='n'?nm(r):k==='c'?T(CAT[r.c]):k==='p'?r.p.toFixed(2):r[k],ed=S.edit===r.id+'.'+k;
  if(ed) return '<td>'+(k==='c'?'<select id="ed" data-ed="'+r.id+'.'+k+'">'+Object.keys(CAT).map(function(x){return '<option value="'+x+'"'+(x===r.c?' selected':'')+'>'+T(CAT[x])+'</option>';}).join('')+'</select>':'<input id="ed" data-ed="'+r.id+'.'+k+'" value="'+esc(v)+'">')+'</td>';
  return '<td tabindex="0" data-cell="'+r.id+'.'+k+'">'+esc(v)+'</td>'; }).join('')+'<td><button class="dk-x" data-del="'+r.id+'" aria-label="'+L('删除','Delete')+'">✕</button></td></tr>'; }).join(''):'<tr><td colspan="6" class="dk-mute">'+L('没有匹配的行','No matching rows')+'</td></tr>')+'</tbody></table></div><div class="dk-status">'+L(rows.length+' 行 · 双击单元格编辑 · 黄色=低库存 · 红色=缺货 · 斜纹=SKU 重复',rows.length+' rows · double-click to edit · yellow = low · red = out · striped = duplicate SKU')+'</div>'; }
function parseImport(t){ var rows=[],row=[],cell='',quoted=false; for(var i=0;i<t.length;i++){var c=t[i];if(c==='"'){if(quoted&&t[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&t[i+1]==='\n')i++;row.push(cell);if(row.some(function(v){return v.trim();}))rows.push(row);row=[];cell='';}else cell+=c;} if(quoted)return null;if(cell||row.length){row.push(cell);rows.push(row);}return rows; }
function imp(){ return '<p class="dk-mute">'+L('粘贴 CSV：sku,品名,分类(st/dr/sn/dy 或中英文名称),库存,单价。仅接受这五列；库存为安全范围内的非负整数，单价最多两位小数。','Paste CSV: sku,item,category(st/dr/sn/dy or Chinese/English name),qty,price. Exactly five columns; nonnegative safe-integer qty and price with at most two decimals.')+'</p><textarea id="imt" rows="5">SN-003,'+L('薄荷糖','Mints')+',sn,30,3.5\nDR-009,'+L('苏打水','Soda')+',dr,-2,3\n</textarea><div class="dk-tool"><button class="dk-btn" data-act="imp">'+L('预览并导入','Preview & import')+'</button></div>'; }
function chart(){ var tot={},mx=1; Object.keys(CAT).forEach(function(k){ tot[k]=0; }); S.rows.forEach(function(r){ tot[r.c]+=r.q*r.p; }); Object.keys(tot).forEach(function(k){ mx=Math.max(mx,tot[k]); });
 return '<div class="dk-bars">'+Object.keys(CAT).map(function(k){ return '<div><span>'+T(CAT[k])+'</span><i style="width:'+Math.round(tot[k]/mx*100)+'%"></i><b>¥'+tot[k].toFixed(2)+'</b></div>'; }).join('')+'</div><p class="dk-mute">'+L('库存金额 = 库存 × 单价','Stock value = qty × price')+'</p>'; }
function bin(){ return S.bin.length?'<ul class="dk-list">'+S.bin.map(function(r){ return '<li>'+esc(r.sku+' '+nm(r))+' <button class="dk-btn" data-res="'+r.id+'">'+L('还原','Restore')+'</button></li>'; }).join('')+'</ul><div class="dk-tool"><button class="dk-btn" data-act="empty">'+L('清空回收站','Empty bin')+'</button></div>':'<p class="dk-mute">'+L('回收站是空的','The bin is empty')+'</p>'; }
function lg(){ return '<ul class="dk-list mono">'+S.log.slice(0,14).map(function(l){ return '<li>'+l.t+'  '+esc(T(l.m))+'</li>'; }).join('')+'</ul>'; }
var BODY={inv:inv,imp:imp,ch:chart,bin:bin,log:lg};
function paint(){ var focus=document.activeElement&&document.activeElement.id;
 $('#app').innerHTML=PX.ribbon(L('库存数据虚构，只存在本浏览器','Fictional inventory, stored in this browser only'))
 +'<div class="dk-desk"><div class="dk-icons">'+Object.keys(WN).map(function(k){ return '<button class="dk-ic" data-open="'+k+'"><span aria-hidden="true">'+WN[k][1]+'</span>'+T(WN[k][0])+(k==='bin'&&S.bin.length?' ('+S.bin.length+')':'')+'</button>'; }).join('')+'</div>'
 +Object.keys(WN).filter(function(k){return S.win[k].o;}).map(function(k){ var w=S.win[k]; return '<section class="dk-win w-'+k+'" style="--x:'+w.x+'px;--y:'+w.y+'px;z-index:'+w.z+'" data-win="'+k+'"><header class="dk-tb" data-drag="'+k+'"><span>'+WN[k][1]+' '+T(WN[k][0])+'</span><button class="dk-cl" data-close="'+k+'" aria-label="'+L('关闭','Close')+'">×</button></header><div class="dk-body">'+BODY[k]()+'</div></section>'; }).join('')
 +'<footer class="dk-task"><button class="dk-start" data-act="reset">⊞ '+L('恢复演示','Restore demo')+'</button>'+Object.keys(WN).filter(function(k){return S.win[k].o;}).map(function(k){ return '<button class="dk-tk" data-open="'+k+'">'+T(WN[k][0])+'</button>'; }).join('')+'<span class="dk-clock">RowKeep 95</span></footer></div>';
 if(focus==='flt'){ var f=$('#flt'); f.focus(); f.setSelectionRange(f.value.length,f.value.length); } var e=$('#ed'); if(e){ e.focus(); if(e.select) e.select(); } }
function front(k){ S.win[k].z=++S.z; }
function commit(){ var e=$('#ed'); if(!e) return; var p=e.dataset.ed.split('.'),r=S.rows.filter(function(x){return x.id===p[0];})[0],k=p[1],v=e.value.trim(); S.edit=null; if(!r) return;
 var old=k==='n'?nm(r):r[k];
 if(k==='q'){ if(!/^\d+$/.test(v)){ PX.toast(L('库存必须是 0 或正整数','Qty must be a whole number ≥ 0')); paint(); return; } v=+v; }
 else if(k==='p'){ if(!/^\d+(\.\d{1,2})?$/.test(v)){ PX.toast(L('单价格式不对','Invalid price')); paint(); return; } v=+v; }
 else if(k==='sku'){ if(!/^[A-Z]{2}-\d{3}$/.test(v)){ PX.toast(L('SKU 格式：两个大写字母-三位数','SKU format: AB-123')); paint(); return; } }
 else if(k==='n'&&!v){ PX.toast(L('品名不能为空','Item name is required')); paint(); return; }
 if(String(old)!==String(v)){ r[k]=v; log(function(){ return r.sku+' · '+T(COLS.filter(function(c){return c[0]===k;})[0][1])+' → '+(k==='c'?T(CAT[v]):v); }); } save(); paint(); }
document.addEventListener('dblclick',function(ev){ var c=ev.target.closest('[data-cell]'); if(c){ S.edit=c.dataset.cell; paint(); } });
document.addEventListener('keydown',function(ev){ if(ev.target.id==='ed'){ if(ev.key==='Enter') commit(); if(ev.key==='Escape'){ S.edit=null; paint(); } } else if(ev.target.dataset&&ev.target.dataset.cell&&ev.key==='Enter'){ S.edit=ev.target.dataset.cell; paint(); } });
document.addEventListener('focusout',function(ev){ if(ev.target.id==='ed') setTimeout(function(){ if($('#ed')===ev.target) commit(); },0); });
document.addEventListener('input',function(ev){ if(ev.target.id==='flt'){ S.f=ev.target.value; save(); paint(); } });
var drag=null; document.addEventListener('pointerdown',function(ev){ var h=ev.target.closest('[data-drag]'); if(!h||ev.target.closest('button')||innerWidth<821) return; var k=h.dataset.drag; front(k); drag={k:k,x:ev.clientX-S.win[k].x,y:ev.clientY-S.win[k].y,el:h.parentNode}; h.parentNode.style.zIndex=S.win[k].z; });
document.addEventListener('pointermove',function(ev){ if(!drag) return; var w=S.win[drag.k]; w.x=Math.max(0,Math.min(innerWidth-200,ev.clientX-drag.x)); w.y=Math.max(0,Math.min(innerHeight-120,ev.clientY-drag.y)); drag.el.style.setProperty('--x',w.x+'px'); drag.el.style.setProperty('--y',w.y+'px'); });
document.addEventListener('pointerup',function(){ if(drag){ drag=null; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-open],[data-close],[data-sort],[data-del],[data-res],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.open){ S.win[d.open].o=1; front(d.open); }
 else if(d.close){ S.win[d.close].o=0; }
 else if(d.sort){ S.dir=S.sort===d.sort?-S.dir:1; S.sort=d.sort; }
 else if(d.del){ var r=S.rows.filter(function(x){return x.id===d.del;})[0]; S.rows=S.rows.filter(function(x){return x!==r;}); S.bin.unshift(r); log(function(){ return L('删除 ','Deleted ')+r.sku+' '+nm(r); }); }
 else if(d.res){ var q=S.bin.filter(function(x){return x.id===d.res;})[0]; S.bin=S.bin.filter(function(x){return x!==q;}); S.rows.push(q); log(function(){ return L('还原 ','Restored ')+q.sku; }); }
 else if(d.act==='empty'){ PX.confirm(L('清空回收站？','Empty the bin?'),L('里面的行会永久删除。','Rows in it are deleted for good.'),L('清空','Empty'),function(){ var n=S.bin.length; S.bin=[]; log(function(){ return L('清空回收站 ','Emptied bin ')+n; }); save(); paint(); },true); return; }
 else if(d.act==='add'){ var id=PX.uid('r'); S.rows.unshift({id:id,sku:'NW-'+String(S.rows.length+100).slice(-3),n:LL('新商品','New item'),c:'dy',q:0,p:0}); S.edit=id+'.n'; S.f=''; log(function(){ return L('新增一行','Added a row'); }); }
 else if(d.act==='csv'){ PX.csv('rowkeep-inventory.csv',[COLS.map(function(c){return T(c[1]);})].concat(S.rows.map(function(r){ return [r.sku,nm(r),T(CAT[r.c]),r.q,r.p]; }))); return; }
 else if(d.act==='imp'){ var lines=parseImport($('#imt').value),ok=[],bad=[]; if(!lines){PX.toast(L('CSV 引号未闭合','CSV has an unclosed quote'));return;} lines.forEach(function(l,i){ var c=l.map(function(x){return x.trim();}); if(i===0&&c[0].toLowerCase()==='sku')return; var category=categoryCode(c[2]||''); if(c.length!==5||!c[1]||!/^[A-Z]{2}-\d{3}$/.test(c[0])||!category||!/^\d+$/.test(c[3])||!Number.isSafeInteger(+c[3])||!/^\d+(\.\d{1,2})?$/.test(c[4])||!Number.isSafeInteger(Math.round(Number(c[4])*100))) bad.push(i+1); else ok.push({id:PX.uid('r'),sku:c[0],n:c[1],c:category,q:+c[3],p:+c[4]}); });
  PX.confirm(L('导入预览','Import preview'),L('可导入 '+ok.length+' 行'+(bad.length?'；第 '+bad.join('、')+' 行有错误，将跳过':''),ok.length+' row(s) OK'+(bad.length?'; line(s) '+bad.join(', ')+' have errors and will be skipped':'')),L('导入','Import'),function(){ S.rows=S.rows.concat(ok); log(function(){ return L('导入 '+ok.length+' 行','Imported '+ok.length+' rows'); }); S.win.inv.o=1; front('inv'); save(); paint(); }); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('库存、回收站和窗口位置恢复为示例。','Inventory, bin and windows return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
