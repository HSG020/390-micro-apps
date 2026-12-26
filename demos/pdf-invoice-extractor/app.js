/* LeafBinder — expense invoices filed into a ring binder. Paste invoice text (or pick a sample), extract number/date/seller/amount/tax/total, check total = amount + tax and duplicate numbers, pick a tab, punch it in. Tabs total per category; mark a batch as submitted; CSV. Fictional, no OCR service — parsing runs in the page. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var TABS=['travel','meal','hotel','office','other'];
function TN(k){ return {travel:L('交通','Travel'),meal:L('餐饮','Meals'),hotel:L('住宿','Hotel'),office:L('办公','Office'),other:L('其他','Other')}[k]; }
var TC={travel:'#2F6F8F',meal:'#B5652B',hotel:'#6A4C93',office:'#3F7D4E',other:'#7A7268'};
function samples(){ return [
 L('增值税电子普通发票\n发票号码：24117000000381265\n开票日期：2026年10月08日\n销售方名称：青石出行科技有限公司（虚构）\n项目：网约车服务费\n金额：¥86.79\n税额：¥2.60\n价税合计：¥89.39','E-invoice\nInvoice No.: 24117000000381265\nDate: 2026-10-08\nSeller: Bluestone Rides Ltd (fictional)\nItem: ride-hailing fare\nAmount: 86.79\nTax: 2.60\nTotal: 89.39'),
 L('发票号码：24447000000192030\n开票日期：2026-10-12\n销售方名称：半山小馆餐饮店（虚构）\n项目：餐饮服务\n金额：318.00\n税额：19.08\n价税合计：337.08','Invoice No.: 24447000000192030\nDate: 2026-10-12\nSeller: Hillside Bistro (fictional)\nItem: catering\nAmount: 318.00\nTax: 19.08\nTotal: 337.08'),
 L('发票号码：24317000000555812\n开票日期：2026-10-15\n销售方名称：云栖酒店管理有限公司（虚构）\n项目：住宿费 2 晚\n金额：735.85\n税额：44.15\n价税合计：790.00','Invoice No.: 24317000000555812\nDate: 2026-10-15\nSeller: Cloudrest Hotels (fictional)\nItem: lodging, 2 nights\nAmount: 735.85\nTax: 44.15\nTotal: 790.00'),
 L('发票号码：24117000000777001\n开票日期：2026-10-18\n销售方名称：方格文具店（虚构）\n项目：办公用品\n金额：120.00\n税额：15.60\n价税合计：140.60','Invoice No.: 24117000000777001\nDate: 2026-10-18\nSeller: Grid Stationers (fictional)\nItem: office supplies\nAmount: 120.00\nTax: 15.60\nTotal: 140.60')]; }
function seed(){ return {sheets:[
 {id:'s1',no:'24117000000300118',date:'2026-10-02',seller:L('青石出行科技有限公司（虚构）','Bluestone Rides Ltd (fictional)'),amt:52.43,tax:1.57,tot:54,tab:'travel',sub:1},
 {id:'s2',no:'24447000000180552',date:'2026-10-03',seller:L('半山小馆餐饮店（虚构）','Hillside Bistro (fictional)'),amt:146.23,tax:8.77,tot:155,tab:'meal',sub:1},
 {id:'s3',no:'24117000000310904',date:'2026-10-09',seller:L('城铁票务中心（虚构）','Metro Rail Tickets (fictional)'),amt:504.59,tax:45.41,tot:550,tab:'travel',sub:0},
 {id:'s4',no:'24117000000770615',date:'2026-10-11',seller:L('方格文具店（虚构）','Grid Stationers (fictional)'),amt:88.5,tax:11.5,tot:100,tab:'office',sub:0}],tab:'all',draft:null,batch:2}; }
var st=PX.store('leafbinder',seed,1),S=st.s; function save(){ st.save(); }
function num(re,t){ var m=t.match(re); return m?parseFloat(m[1].replace(/,/g,'')):null; }
function parse(t){ var o={};
 var m=t.match(/(?:发票号码|Invoice No\.?)\s*[:：]\s*(\d{8,20})/i); o.no=m?m[1]:'';
 m=t.match(/(?:开票日期|Date)\s*[:：]\s*(\d{4})[年\-\/.](\d{1,2})[月\-\/.](\d{1,2})/i); o.date=m?m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2):'';
 m=t.match(/(?:销售方名称|销售方|Seller)\s*[:：]\s*(.+)/i); o.seller=m?m[1].trim():'';
 o.amt=num(/(?:^|\n)\s*(?:金额|Amount)\s*[:：]\s*[¥￥]?\s*([\d,.]+)/i,t); o.tax=num(/(?:税额|Tax)\s*[:：]\s*[¥￥]?\s*([\d,.]+)/i,t); o.tot=num(/(?:价税合计|Total)\s*[:：]\s*[¥￥]?\s*([\d,.]+)/i,t);
 var s=t; o.tab=/车|铁|机票|出行|ride|rail|taxi|flight|fare/i.test(s)?'travel':/餐|饭|食|bistro|catering|meal|restaurant/i.test(s)?'meal':/住宿|酒店|hotel|lodging/i.test(s)?'hotel':/办公|文具|office|station/i.test(s)?'office':'other';
 return o; }
function issues(o,self){ var e=[];
 if(o.no&&!/^\d{8,20}$/.test(o.no)) e.push(['invalid',L('发票号码必须是8–20位数字','Invoice number must contain8–20digits')]);
 if(o.date){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(o.date),dt=m?new Date(+m[1],+m[2]-1,+m[3]):null; if(!m||dt.getFullYear()!==+m[1]||dt.getMonth()!==+m[2]-1||dt.getDate()!==+m[3]) e.push(['invalid',L('开票日期无效','Invalid invoice date')]); }
 ['amt','tax','tot'].forEach(function(k){ if(o[k]!=null&&(!Number.isFinite(o[k])||o[k]<0||Math.abs(o[k]*100-Math.round(o[k]*100))>0.000001))e.push(['invalid',L('金额必须为非负数且最多两位小数','Amounts must be nonnegative with at most2decimals')]); });

 if(!o.no) e.push(['miss',L('发票号码','invoice number')]); if(!o.date) e.push(['miss',L('开票日期','date')]); if(!o.seller) e.push(['miss',L('销售方','seller')]);
 if(o.amt==null) e.push(['miss',L('金额','amount')]); if(o.tax==null) e.push(['miss',L('税额','tax')]); if(o.tot==null) e.push(['miss',L('价税合计','total')]);
 if(o.amt!=null&&o.tax!=null&&o.tot!=null&&Math.abs(o.amt+o.tax-o.tot)>0.011) e.push(['sum',L('金额 + 税额 = ','Amount + tax = ')+(o.amt+o.tax).toFixed(2)+L('，但价税合计写的是 ',', but the total says ')+o.tot.toFixed(2)]);
 if(o.no&&S.sheets.some(function(x){return x.no===o.no&&x.id!==self;})) e.push(['dup',L('这张发票已经在夹子里了（号码重复）','This invoice is already in the binder (duplicate number)')]);
 return e; }
function m2(v){ return v==null?'—':'¥'+v.toFixed(2); }
function paint(){ var tabs=['all'].concat(TABS),list=S.sheets.filter(function(x){return S.tab==='all'||x.tab===S.tab;}),D=S.draft,iss=D?issues(D):[];
 var tot=function(k){ return S.sheets.filter(function(x){return (k==='all'||x.tab===k);}).reduce(function(a,x){return a+x.tot;},0); };
 var pend=S.sheets.filter(function(x){return !x.sub;});
 $('#app').innerHTML=PX.ribbon(L('演示：识别在本页用规则完成，不上传任何文件','Demo: parsing runs in this page with rules; nothing is uploaded'))
 +'<div class="lb-w"><header><h1>LeafBinder</h1><span>'+L('报销发票夹：贴进来、核一遍、打孔归档','Expense binder: paste in, check, punch and file')+'</span></header><div class="lb-g">'
 +'<section class="lb-tray"><h2>'+L('收件托盘','Intake tray')+'</h2><p class="lb-mute">'+L('粘贴发票上的文字，或点一张示例：','Paste the text from an invoice, or pick a sample:')+'</p><div class="lb-smp">'+samples().map(function(_,i){return '<button class="lb-b o" data-smp="'+i+'">'+L('示例 ','Sample ')+(i+1)+'</button>';}).join('')+'</div>'
 +'<textarea id="lbT" rows="8" placeholder="'+L('发票号码：… 开票日期：… 金额：…','Invoice No.: … Date: … Amount: …')+'"></textarea><div class="lb-btns"><button class="lb-b" data-act="parse">'+L('识别','Extract')+'</button><button class="lb-b o" data-act="clearT">'+L('清空','Clear')+'</button></div>'
 +(D?'<div class="lb-draft"><h3>'+L('识别结果（可修改）','Extracted (editable)')+'</h3><div class="lb-f">'
  +[['no',L('发票号码','Invoice No.')],['date',L('开票日期','Date')],['seller',L('销售方','Seller')],['amt',L('金额','Amount')],['tax',L('税额','Tax')],['tot',L('价税合计','Total')]].map(function(f){return '<label>'+f[1]+'<input data-f="'+f[0]+'" value="'+HD.esc(D[f[0]]==null?'':String(D[f[0]]))+'"></label>';}).join('')
  +'<label>'+L('分到','Tab')+'<select data-f="tab">'+TABS.map(function(k){return '<option value="'+k+'"'+(D.tab===k?' selected':'')+'>'+TN(k)+'</option>';}).join('')+'</select></label></div>'
  +(iss.length?'<ul class="lb-iss">'+iss.map(function(x){return '<li class="'+x[0]+'">'+(x[0]==='miss'?L('缺少：','Missing: '):'')+x[1]+'</li>';}).join('')+'</ul>':'<p class="lb-okm">✓ '+L('核对通过，可以归档','All checks pass; ready to file')+'</p>')
  +'<div class="lb-btns"><button class="lb-b" data-act="file"'+(iss.length?' disabled':'')+'>'+L('打孔归档','Punch & file')+'</button><button class="lb-b o" data-act="drop">'+L('放弃','Discard')+'</button></div></div>':'')+'</section>'
 +'<section class="lb-binder"><div class="lb-tabs" role="tablist">'+tabs.map(function(k){return '<button role="tab" aria-selected="'+(S.tab===k)+'" data-tab="'+k+'" style="--c:'+(TC[k]||'#2B2A28')+'">'+(k==='all'?L('全部','All'):TN(k))+'<small>'+m2(tot(k))+'</small></button>';}).join('')+'</div>'
 +'<div class="lb-page"><div class="lb-rings"><i></i><i></i><i></i></div><div class="lb-sheets">'+(list.length?list.map(function(x){return '<article class="lb-sh'+(x.sub?' sub':'')+'" style="--c:'+TC[x.tab]+'"><div class="lb-holes"><i></i><i></i><i></i></div><div><b>'+HD.esc(PX.T(x.seller))+'</b><span>'+x.date+' · №'+x.no.slice(-6)+' · '+TN(x.tab)+'</span></div><strong>'+m2(x.tot)+'</strong>'+(x.sub?'<em>'+L('已提交','Submitted')+'</em>':'<button class="lb-x" data-del="'+x.id+'" aria-label="'+L('取出','Remove')+'">×</button>')+'</article>';}).join(''):'<p class="lb-empty">'+L('这一格还是空的。从左边托盘识别一张发票，打孔放进来。','This tab is empty. Extract an invoice in the tray and punch it in.')+'</p>')+'</div></div>'
 +'<div class="lb-foot"><span>'+L('待报销 ','To claim: ')+pend.length+L(' 张 · ',' · ')+m2(pend.reduce(function(a,x){return a+x.tot;},0))+'</span><button class="lb-b" data-act="submit"'+(pend.length?'':' disabled')+'>'+L('生成第 '+S.batch+' 批报销单','Create claim batch '+S.batch)+'</button><button class="lb-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="lb-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('input',function(e){ var f=e.target.dataset&&e.target.dataset.f; if(!f||!S.draft) return; var v=e.target.value; S.draft[f]=/^(amt|tax|tot)$/.test(f)?(v.trim()===''||isNaN(+v)?null:+v):v.trim(); save(); var p=document.activeElement,pos=p.selectionStart; paint(); var n=document.querySelector('[data-f="'+f+'"]'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(x){} } });
document.addEventListener('change',function(e){ if(e.target.dataset&&e.target.dataset.f==='tab'&&S.draft){ S.draft.tab=e.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-smp],[data-act],[data-tab],[data-del]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.smp!=null){ $('#lbT').value=samples()[+d.smp]; S.smpI=+d.smp; return; }
 if(d.tab){ S.tab=d.tab; save(); paint(); return; }
 if(d.del){ S.sheets=S.sheets.filter(function(x){return x.id!==d.del;}); save(); paint(); PX.toast(L('已从夹子里取出','Removed from the binder')); return; }
 var a=d.act;
 if(a==='parse'){ var t=$('#lbT').value.trim(); if(!t){ PX.toast(L('托盘是空的，先粘贴文字或点示例','The tray is empty—paste text or pick a sample')); return; } var o=parse(t); if(!o.no&&o.amt==null&&!o.date){ PX.toast(L('没认出发票字段，请检查文字','No invoice fields found—check the text')); return; } if(S.smpI!=null&&t===samples()[S.smpI]) o.smp=S.smpI; S.draft=o; }
 else if(a==='clearT'){ $('#lbT').value=''; return; }
 else if(a==='drop'){ S.draft=null; }
 else if(a==='file'){ var o=S.draft; if(issues(o).length) return; var sl=o.seller; if(o.smp!=null){ var bs=PX.both(function(){return parse(samples()[o.smp]).seller;}); if(bs[HD.lang]===o.seller) sl=bs; } S.sheets.unshift({id:PX.uid('s'),no:o.no,date:o.date,seller:sl,amt:o.amt,tax:o.tax,tot:o.tot,tab:o.tab,sub:0}); S.draft=null; S.tab=o.tab; PX.toast(L('已打孔放进「'+TN(o.tab)+'」','Punched into “'+TN(o.tab)+'”')); }
 else if(a==='submit'){ var n=S.sheets.filter(function(x){return !x.sub;}).length; PX.confirm(L('生成报销单？','Create claim batch?'),L(n+' 张待报销发票会标为已提交（模拟，不会发给财务）。',n+' pending invoices will be marked submitted (simulated; nothing is sent to finance).'),L('生成','Create'),function(){ S.sheets.forEach(function(x){x.sub=1;}); S.batch++; save(); paint(); PX.toast(L('已生成报销单','Claim batch created')); }); return; }
 else if(a==='csv'){ var rows=[[L('发票号码','Invoice No.'),L('开票日期','Date'),L('销售方','Seller'),L('分类','Tab'),L('金额','Amount'),L('税额','Tax'),L('价税合计','Total'),L('状态','Status')]]; S.sheets.forEach(function(x){ rows.push([x.no,x.date,PX.T(x.seller),TN(x.tab),x.amt,x.tax,x.tot,x.sub?L('已提交','submitted'):L('待报销','pending')]); }); PX.csv('leafbinder.csv',rows); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('夹子回到示例发票。','The binder returns to the sample invoices.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
