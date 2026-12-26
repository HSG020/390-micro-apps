/* LedgerGrid — receipt import as a real spreadsheet: paste receipt text (simulated OCR) and it lands as rows; cells are selectable with mouse/arrow keys, edit inline or in the formula bar; validation colours bad dates/amounts/missing vendors and flags duplicates; category rules on the Rules sheet auto-fill column F; Summary sheet pivots by category × month with totals; foreign currency converted at 7.1; CSV export of any sheet. All receipts are fictional; OCR is simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var COLS=[LL('日期','Date'),LL('商户','Vendor'),LL('金额','Amount'),LL('币种','Cur'),LL('人民币','CNY'),LL('类别','Category'),LL('备注','Note')];
function seed(){ return {r:[['2026-10-02','Didi','46.50','CNY','',''],['2026-10-03','Starbucks','38','CNY','',''],['2026-10-05','AWS','120.00','USD','Oct invoice',''],['2026-10-08','Hanting Hotel','389','CNY','Client visit',''],['2026-10-02','Didi','46.50','CNY','',''],['2026-10-11','JD.com','1299','CNY','Monitor',''],['2026-10-13','Figma','15','USD','',''],['2026-10-15','Lawson','2x.5','CNY','',''],['2026-10-17','','88','CNY','',''],['2026-09-28','Hanting Hotel','412','CNY','','']],
 rules:[['Didi',LL('交通','Transport')],['Hotel',LL('住宿','Lodging')],['Figma',LL('软件','Software')],['Starbucks',LL('餐饮','Meals')],['Lawson',LL('餐饮','Meals')],['AWS',LL('软件','Software')],['JD',LL('设备','Equipment')]],tab:'r',sel:[0,0]}; }
var st=PX.store('ledgergrid',seed,2),S=st.s,U={ed:false}; function save(){ return st.save(); }
function rate(c){ return c==='USD'?7.1:c==='EUR'?7.7:1; }
function cat(row){ if(row[5]) return row[5]; for(var i=0;i<S.rules.length;i++) if(row[1].toLowerCase().indexOf(S.rules[i][0].toLowerCase())>=0) return T(S.rules[i][1]); return ''; }
function okD(s){ if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;var d=new Date(s+'T00:00');return !isNaN(d)&&d.toLocaleDateString('sv')===s; }
function okA(s){ return /^[+-]?\d+(\.\d{1,2})?$/.test(s)&&Number.isSafeInteger(Math.round(Number(s)*100)); }
function validRow(r){return okD(r[0])&&r[1].trim()&&okA(r[2])&&/^(CNY|USD|EUR)$/.test(r[3]);}
function cny(row){ return okA(row[2])&&/^(CNY|USD|EUR)$/.test(row[3])?(+row[2]*rate(row[3])).toFixed(2):'#VALUE!'; }
function dupIdx(){ var seen={},d={}; S.r.forEach(function(r,i){ var k=r[0]+'|'+r[1].toLowerCase()+'|'+r[2]+'|'+r[3].toUpperCase(); if(seen[k]!=null){ d[i]=1; } else seen[k]=i; }); return d; }
function rowView(r){ return [r[0],r[1],r[2],r[3],cny(r),cat(r),r[4]]; }
function problems(){ var p=[],d=dupIdx(); S.r.forEach(function(r,i){ if(!okD(r[0])) p.push([i,0]); if(!r[1].trim()) p.push([i,1]); if(!okA(r[2])) p.push([i,2]); if(!/^(CNY|USD|EUR)$/.test(r[3])) p.push([i,3]); if(d[i]) p.push([i,9]); }); return p; }
function grid(){ var d=dupIdx(), sel=S.sel;
 if(S.tab==='r') return '<table class="rx-g"><thead><tr><th class="rn"></th>'+COLS.map(function(c,k){return '<th>'+String.fromCharCode(65+k)+' · '+esc(T(c))+'</th>';}).join('')+'</tr></thead><tbody>'+S.r.map(function(r,i){ var v=rowView(r); return '<tr><th class="rn">'+(i+2)+'</th>'+v.map(function(c,k){ var bad=(k===0&&!okD(r[0]))||(k===1&&!r[1].trim())||(k===2&&!okA(r[2]))||(k===3&&!/^(CNY|USD|EUR)$/.test(r[3]))||(k===4&&c==='#VALUE!'), on=sel[0]===i&&sel[1]===k; return '<td class="'+([2,4].indexOf(k)>=0?'n ':'')+(bad?'bad ':d[i]?'dup ':'')+(on?'sel':'')+'" tabindex="'+(on?0:-1)+'" data-c="'+i+','+k+'"'+(k===1||k===6?' data-noi18n':'')+'>'+(on&&U.ed&&k!==4?'<input id="ce" value="'+esc(k===5?r[4+1]:k===6?r[4]:r[k])+'">':esc(c))+'</td>'; }).join('')+'</tr>'; }).join('')+'<tr><th class="rn">'+(S.r.length+2)+'</th><td colspan="4" class="h">'+L('合计','Total')+'</td><td class="n h">'+S.r.reduce(function(a,r){return a+(validRow(r)?+r[2]*rate(r[3]):0);},0).toFixed(2)+'</td><td colspan="2" class="h"></td></tr></tbody></table>';
 if(S.tab==='k') return '<table class="rx-g"><thead><tr><th class="rn"></th><th>A · '+L('商户包含','Vendor contains')+'</th><th>B · '+L('类别','Category')+'</th><th></th></tr></thead><tbody>'+S.rules.map(function(r,i){return '<tr><th class="rn">'+(i+2)+'</th><td data-noi18n>'+esc(r[0])+'</td><td>'+esc(T(r[1]))+'</td><td><button class="rx-b" data-rdel="'+i+'">✕</button></td></tr>';}).join('')+'<tr><th class="rn">+</th><td><input id="rk" placeholder="'+L('关键词','keyword')+'" style="border:0;font:inherit;width:100%"></td><td><input id="rv" placeholder="'+L('类别','category')+'" style="border:0;font:inherit;width:100%"></td><td><button class="rx-b p" data-act="radd">'+L('加规则','Add rule')+'</button></td></tr></tbody></table>';
 var pv=pivot(); return '<table class="rx-g"><thead><tr><th class="rn"></th><th>A · '+L('类别','Category')+'</th>'+pv.ms.map(function(m,k){return '<th>'+String.fromCharCode(66+k)+' · '+m+'</th>';}).join('')+'<th>'+L('合计','Total')+'</th></tr></thead><tbody>'+pv.cs.map(function(c,i){return '<tr><th class="rn">'+(i+2)+'</th><td>'+esc(c||L('（未分类）','(uncategorised)'))+'</td>'+pv.ms.map(function(m){return '<td class="n">'+(pv.v[c+'|'+m]||0).toFixed(2)+'</td>';}).join('')+'<td class="n h">'+pv.ms.reduce(function(a,m){return a+(pv.v[c+'|'+m]||0);},0).toFixed(2)+'</td></tr>';}).join('')+'</tbody></table>'; }
function pivot(){ var v={},ms=[],cs=[]; S.r.forEach(function(r){ if(!validRow(r)) return; var m=r[0].slice(0,7),c=cat(r); if(ms.indexOf(m)<0) ms.push(m); if(cs.indexOf(c)<0) cs.push(c); v[c+'|'+m]=(v[c+'|'+m]||0)+ +r[2]*rate(r[3]); }); ms.sort(); return {v:v,ms:ms,cs:cs}; }
function fbar(){ if(S.tab!=='r') return ['',''];var i=S.sel[0],k=S.sel[1],r=S.r[i]; if(!r) return ['','']; var addr=String.fromCharCode(65+k)+(i+2); if(k===4) return [addr,'=C'+(i+2)+'*RATE(D'+(i+2)+')']; if(k===5) return [addr,r[5]||'=RULE(B'+(i+2)+')']; return [addr,k===6?r[4]:r[k]]; }
function paint(){ var pr=problems(), fb=fbar();
 $('#app').innerHTML=PX.ribbon(L('收据全部虚构；OCR 识别为模拟','All receipts fictional; OCR is simulated'))+'<div class="rx-mn"><b>▦ LedgerGrid</b><span>'+L('十月报销.xlsx','October expenses.xlsx')+'</span><span style="color:#6B7280">'+L('文件 编辑 视图 插入 数据','File Edit View Insert Data')+'</span></div><div class="rx-tb"><button class="rx-b p" data-act="imp">⤓ '+L('粘贴收据导入','Paste receipts')+'</button><button class="rx-b" data-act="addrow">+ '+L('插入行','Insert row')+'</button><button class="rx-b" data-act="delrow">− '+L('删除行','Delete row')+'</button><button class="rx-b" data-act="dedupe">'+L('去除重复','Remove duplicates')+'</button><button class="rx-b" data-act="next">⚠ '+L('下一个问题','Next issue')+' ('+pr.length+')</button><button class="rx-b" data-act="csv">CSV</button><button class="rx-b" data-act="reset">'+L('恢复','Restore')+'</button></div>'+
 '<div class="rx-fx"><div class="rx-nb">'+fb[0]+'</div><div class="f">fx</div><input id="fx" value="'+esc(fb[1])+'"'+(S.tab!=='r'||S.sel[1]===4?' readonly':'')+' aria-label="formula bar"></div><div class="rx-gw">'+grid()+'</div><div class="rx-tabs">'+[['r',L('收据','Receipts')],['k',L('分类规则','Rules')],['s',L('汇总','Summary')]].map(function(t){return '<button class="rx-tab'+(S.tab===t[0]?' on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div><div class="rx-st"><span>'+L('行数 ','Rows ')+S.r.length+'</span><span style="color:#B91C1C">■ '+L('格式错误','Invalid')+'</span><span style="color:#B45309">■ '+L('疑似重复','Possible duplicate')+'</span><span>'+L('汇率 USD 7.1 · EUR 7.7（演示）','Rates USD 7.1 · EUR 7.7 (demo)')+'</span><span>'+L('双击或回车编辑，方向键移动','Double-click or Enter to edit; arrows move')+'</span></div>';
 if(U.ed){ var ce=$('#ce'); if(ce){ ce.focus(); ce.select(); } } }
function setCell(i,k,v){ var r=S.r[i]; if(!r||k===4) return; if(k===5) r[5]=v; else if(k===6) r[4]=v; else r[k]=k===3?v.toUpperCase().trim():v.trim(); }
function commit(keepEditing){ var ce=$('#ce'),fx=$('#fx'); if(ce&&U.ed){ setCell(S.sel[0],S.sel[1],ce.value); } else if(fx&&!fx.readOnly&&fx.value!==fbar()[1]){ setCell(S.sel[0],S.sel[1],fx.value); } U.ed=!!(keepEditing&&ce&&U.ed); return save(); }
function amountText(s){
 var v=s.trim().replace(/^([+-]?)\s*(?:USD|EUR|CNY|RMB|[¥￥$€])\s*/i,'$1').replace(/\s*(?:USD|EUR|CNY|RMB|元)$/i,'').trim();
 // Only unambiguous thousands groups are normalized; preserve other text for review.
 return /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(v)?v.replace(/,/g,''):v;
}
function ocr(txt){ var out=[]; txt.split(/\n\s*\n|\n(?=\S+.*\d{4}-\d{2}-\d{2})/).forEach(function(b){
 b=b.trim(); if(!b) return; var d=(b.match(/\d{4}-\d{2}-\d{2}/)||[''])[0], total=b.match(/(?:\btotal\b|合计|金额)[ \t]*[:：]?[ \t]*([^\r\n]*)/i), a='';
 if(total) a=amountText(total[1]); else { var amounts=b.split(/\r?\n/).map(amountText).filter(function(v){return /^[+-]?\d[\d,.]*$/.test(v);}); if(amounts.length===1)a=amounts[0]; }
 var cur=/\$|\bUSD\b/i.test(b)?'USD':/€|\bEUR\b/i.test(b)?'EUR':'CNY',v=b.split('\n')[0].replace(/\d{4}-\d{2}-\d{2}/,'').trim().slice(0,30);
 out.push([d,v,a,cur,b,'']); }); return out; }
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=e.target.closest('[data-c],[data-act],[data-tab],[data-rdel]'); if(!t) return; var d=t.dataset;
 if(d.c){ if(e.target.id==='ce') return; commit(); var p=d.c.split(','); S.sel=[+p[0],+p[1]]; if(e.detail===2&&S.sel[1]!==4) U.ed=true; }
 else if(d.tab){ commit(); S.tab=d.tab; }
 else if(d.rdel!=null){ S.rules.splice(+d.rdel,1); }
 else if(d.act==='radd'){ var k=$('#rk').value.trim(),v=$('#rv').value.trim(); if(!k||!v){ PX.toast(L('关键词和类别都要填','Fill keyword and category')); return; } S.rules.push([k,v]); }
 else if(d.act==='addrow'){ commit(); var at=S.tab==='r'?S.sel[0]+1:S.r.length; S.r.splice(at,0,[new Date().toLocaleDateString('sv'),'','','CNY','','']); S.tab='r'; S.sel=[at,1]; U.ed=true; }
 else if(d.act==='delrow'){ if(S.tab!=='r'||!S.r.length) return; S.r.splice(S.sel[0],1); S.sel=[Math.max(0,Math.min(S.sel[0],S.r.length-1)),S.sel[1]]; PX.toast(L('已删除 1 行','Deleted 1 row')); }
 else if(d.act==='dedupe'){ commit(); var dd=dupIdx(),n=Object.keys(dd).length; if(!n){ PX.toast(L('没有重复行','No duplicates')); return; } PX.confirm(L('删除 '+n+' 行重复？','Remove '+n+' duplicate rows?'),L('日期、商户、金额完全相同的后出现者会被删除。','Later rows with the same date, vendor and amount will be removed.'),L('删除','Remove'),function(){ S.r=S.r.filter(function(_,i){return !dd[i];}); S.sel=[0,0]; save(); paint(); },true); return; }
 else if(d.act==='next'){ var pr=problems(); if(!pr.length){ PX.toast(L('没有问题了 ✓','No issues left ✓')); return; } var cur=S.sel[0]*10+S.sel[1], nx=pr.filter(function(p){return p[0]*10+(p[1]===9?1:p[1])>cur;})[0]||pr[0]; S.tab='r'; S.sel=[nx[0],Math.min(nx[1],6)===6?1:nx[1]]; if(nx[1]===9) PX.toast(L('第 '+(nx[0]+2)+' 行与前面某行重复','Row '+(nx[0]+2)+' duplicates an earlier row')); }
 else if(d.act==='imp'){ commit(); PX.modal(L('粘贴收据文字（模拟 OCR）','Paste receipt text (simulated OCR)'),'<div class="rx-fm"><textarea id="it" rows="9">Meituan 2026-10-18\nTotal 64.00\n\nNotion 2026-10-19\nUSD total $10.00</textarea><small>'+L('每张收据之间空一行；支持千分位及负数退款。超出两位小数或格式不明确的金额保留原文并标错；原收据保存在备注中。','Leave a blank line between receipts. Signed amounts (including refunds) and thousands groups are supported. More than two decimals or ambiguous amounts stay unchanged and are marked invalid; the original text is kept in Note.')+'</small><p id="ie" style="color:#B91C1C"></p></div>','<button class="px-btn primary" id="iok">'+L('导入','Import')+'</button>',{wide:1});
  $('#iok').onclick=function(){ var rows=ocr($('#it').value); if(!rows.length){ $('#ie').textContent=L('没有识别到内容','Nothing recognised'); return; } S.r=S.r.concat(rows); S.tab='r'; S.sel=[S.r.length-rows.length,0]; PX.close(); var saved=save(); paint(); PX.toast(saved?L('导入 '+rows.length+' 行，请检查红色单元格','Imported '+rows.length+' rows — check red cells'):L('已识别 '+rows.length+' 行，但尚未保存；请重试或下载备份','Recognised '+rows.length+' rows, but not saved; retry or download a backup')); }; return; }
 else if(d.act==='csv'){ commit(true); var rows; if(S.tab==='s'){ var pv=pivot(); rows=[['category'].concat(pv.ms,['total'])].concat(pv.cs.map(function(c){ var tt=0; return [c||'uncategorised'].concat(pv.ms.map(function(m){ var x=pv.v[c+'|'+m]||0; tt+=x; return x.toFixed(2); }),[tt.toFixed(2)]); })); } else if(S.tab==='k') rows=[['vendor_contains','category']].concat(S.rules.map(function(r){return [r[0],T(r[1])];})); else rows=[['date','vendor','amount','currency','cny','category','note','issue']].concat(S.r.map(function(r,i){ var p=problems().filter(function(x){return x[0]===i;}).length; return rowView(r).concat([p?'check':'']); })); PX.csv('ledgergrid-'+({r:'receipts',k:'rules',s:'summary'})[S.tab]+'.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示表格？','Restore demo sheet?'),L('导入和修改会丢失。','Imports and edits will be lost.'),L('恢复','Restore'),function(){ S=st.reset(); U.ed=false; paint(); },true); return; }
 save(); paint(); if(d.c&&!U.ed)focusCell(); });
document.addEventListener('change',function(e){ if(e.target.id==='fx'&&S.tab==='r'){ setCell(S.sel[0],S.sel[1],e.target.value); save(); paint(); } });
function focusCell(){ var c=$('[data-c="'+S.sel.join(',')+'"]'); if(c)c.focus(); }
document.addEventListener('keydown',function(e){
 if(S.tab!=='r'||e.target.closest('.px-modal,.hd-panel,.hd-bar'))return;
 if(e.target.id==='fx'){
  if(e.key==='Enter'){e.preventDefault();setCell(S.sel[0],S.sel[1],e.target.value);U.ed=false;save();paint();focusCell();}
  else if(e.key==='Escape'){e.preventDefault();e.target.value=fbar()[1];focusCell();}
  return;
 }
 if(e.target.id==='ce'&&U.ed){
  if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();commit();S.sel=e.key==='Tab'?[S.sel[0],Math.max(0,Math.min(6,S.sel[1]+(e.shiftKey?-1:1)))]:[Math.min(S.r.length-1,S.sel[0]+1),S.sel[1]];paint();focusCell();}
  else if(e.key==='Escape'){e.preventDefault();U.ed=false;paint();focusCell();}
  return;
 }
 // Only focused grid cells own grid shortcuts; native controls keep their defaults.
 if(!e.target.matches('td[data-c]')||!S.r.length)return;
 var mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
 if(mv){e.preventDefault();S.sel=[Math.max(0,Math.min(S.r.length-1,S.sel[0]+mv[0])),Math.max(0,Math.min(6,S.sel[1]+mv[1]))];paint();focusCell();}
 else if(e.key==='Enter'&&S.sel[1]!==4){e.preventDefault();U.ed=true;paint();}
});
HD.onLang(paint); paint();
})();
