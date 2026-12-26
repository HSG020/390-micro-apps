/* Rolodex — a spinning card file for the people you need to call back. Flip through the wheel, filter by tag or "due", snooze a follow-up or mark it done (next one in 30 days). Paste CSV to import; bad rows are listed with their row number and skipped. Export everything as CSV. Today is a simulated date. Fictional contacts. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
function TAGS(){ return {client:L('客户','Client'),supplier:L('供应商','Supplier'),press:L('媒体','Press'),friend:L('朋友','Friend')}; }
function seed(){ var c=function(n,co,t,due,note){ return {id:PX.uid('c'),n:n,co:co,t:t,due:due,note:note}; };
 return {today:0,idx:0,tag:'',dueOnly:false,imp:null,cs:[
  c({zh:'韩一鸣',en:'Ian Han'},{zh:'青禾家具',en:'Qinghe Furniture'},['client'],-2,{zh:'等报价回复',en:'Waiting on quote reply'}),
  c({zh:'苏晓棠',en:'Shirley Su'},{zh:'晨光印务',en:'Dawn Print'},['supplier'],0,{zh:'确认纸张交期',en:'Confirm paper lead time'}),
  c({zh:'孟凡',en:'Fan Meng'},{zh:'城市周刊',en:'City Weekly'},['press'],5,{zh:'约采访时间',en:'Book the interview'}),
  c({zh:'罗佳',en:'Jia Luo'},{zh:'个人',en:'Personal'},['friend'],12,{zh:'还书',en:'Return the book'}),
  c({zh:'钱子墨',en:'Zimo Qian'},{zh:'北岸咖啡',en:'North Shore Coffee'},['client','press'],1,{zh:'试吃活动跟进',en:'Tasting event follow-up'}),
  c({zh:'邓宁',en:'Ning Deng'},{zh:'远帆物流',en:'Farsail Logistics'},['supplier'],-6,{zh:'对账单有差额',en:'Statement doesn’t match'})]}; }
var st=PX.store('rolodex',seed,1),S=st.s; function save(){ st.save(); }
function day(d){ var t=new Date(2026,9,20+d); return L((t.getMonth()+1)+'月'+t.getDate()+'日',['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][t.getMonth()]+' '+t.getDate()); }
function rel(d){ var x=d-S.today; return x<0?L('逾期 '+(-x)+' 天',(-x)+' d overdue'):x===0?L('今天','Today'):L(x+' 天后','in '+x+' d'); }
function list(){ return S.cs.filter(function(c){ return (!S.tag||c.t.indexOf(S.tag)>=0)&&(!S.dueOnly||c.due<=S.today); }).sort(function(a,b){return a.due-b.due;}); }
function csvRows(text){var rows=[],cells=[],cell='',quoted=false,line=1,start=1;for(var i=0;i<text.length;i++){var ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){cells.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){cells.push(cell);rows.push({cells:cells,line:start});cells=[];cell='';if(ch==='\r'&&text[i+1]==='\n')i++;line++;start=line;}else{cell+=ch;if(ch==='\n')line++;}}if(cell||cells.length){cells.push(cell);rows.push({cells:cells,line:start});}return rows;}
function impText(){ var m=S.imp; if(!m) return ''; return '<div class="rx-imp"><b>'+L('导入了 '+m.ok+' 张卡片','Imported '+m.ok+' cards')+'</b>'+(m.bad.length?'<ul>'+m.bad.map(function(b){return '<li>'+L('第 '+b[0]+' 行：','Row '+b[0]+': ')+({name:L('缺少姓名','missing name'),days:L('跟进天数不是数字','follow-up days isn’t a number'),cols:L('列数不够','not enough columns')})[b[1]]+'</li>';}).join('')+'</ul>':'')+'</div>'; }
var KEEP={};
function paint(){ ['rN','rC','rD','rI'].forEach(function(id){ var e=document.getElementById(id); if(e&&e.dataset.ed) KEEP[id]=e.value; }); var T=TAGS(),ls=list(),n=ls.length; if(S.idx>=n) S.idx=Math.max(0,n-1); var due=S.cs.filter(function(c){return c.due<=S.today;}).length;
 var wheel=n?ls.map(function(c,i){ var o=i-S.idx; if(Math.abs(o)>3) return ''; return '<article class="rx-card'+(o===0?' cur':'')+(c.due<=S.today?' due':'')+'" style="--o:'+o+'" data-go="'+i+'"><div class="rx-tab">'+tx(c.n).slice(0,1)+'</div><h3>'+PX.esc(tx(c.n))+'</h3><p class="rx-co">'+PX.esc(tx(c.co))+'</p><p class="rx-tags">'+c.t.map(function(t){return '<span>'+(T[t]||PX.esc(t))+'</span>';}).join('')+'</p><p class="rx-note">'+PX.esc(tx(c.note))+'</p><p class="rx-due"><b>'+L('跟进：','Follow up: ')+day(c.due)+'</b> · '+rel(c.due)+'</p></article>'; }).join(''):'<div class="rx-empty">'+(S.cs.length?L('这个筛选下没有卡片。','No cards match this filter.'):L('卡片盒是空的。新建一张，或者粘贴 CSV 导入。','The card file is empty. Add a card or paste a CSV.'))+'</div>';
 var cur=ls[S.idx];
 $('#app').innerHTML=PX.ribbon(L('演示：联系人虚构，日期为模拟','Demo: fictional contacts; dates are simulated'))
 +'<div class="rx-w"><header><h1>Rolodex</h1><span>'+L('转一转，看今天该给谁回电话','Spin it to see who to call back today')+'</span><div class="rx-today">'+L('今天 ','Today ')+'<b>'+day(S.today)+'</b><button class="rx-b o" data-act="nextday">'+L('下一天','Next day')+'</button></div></header>'
 +'<div class="rx-bar"><button data-tag="" aria-pressed="'+(!S.tag)+'">'+L('全部','All')+'</button>'+Object.keys(T).map(function(k){return '<button data-tag="'+k+'" aria-pressed="'+(S.tag===k)+'">'+T[k]+'</button>';}).join('')+'<label class="rx-chk"><input type="checkbox" data-due'+(S.dueOnly?' checked':'')+'> '+L('只看到期（'+due+'）','Due only ('+due+')')+'</label></div>'
 +'<div class="rx-g"><section class="rx-stage"><div class="rx-wheel">'+wheel+'<div class="rx-axle" aria-hidden="true"></div></div>'
 +'<div class="rx-nav"><button class="rx-b o" data-act="prev"'+(S.idx>0?'':' disabled')+' aria-label="'+L('上一张','Previous')+'">▲</button><span>'+(n?(S.idx+1)+' / '+n:'0 / 0')+'</span><button class="rx-b o" data-act="next"'+(S.idx<n-1?'':' disabled')+' aria-label="'+L('下一张','Next')+'">▼</button></div>'
 +(cur?'<div class="rx-acts"><button class="rx-b" data-act="done">'+L('已跟进 · 30 天后再联系','Done · next in 30 days')+'</button><button class="rx-b o" data-act="s3">'+L('推迟 3 天','Snooze 3 d')+'</button><button class="rx-b o" data-act="s7">'+L('推迟 1 周','Snooze 1 wk')+'</button><button class="rx-b o" data-act="del">'+L('删除','Delete')+'</button></div>':'')+'</section>'
 +'<section class="rx-side"><div class="rx-panel"><h2>'+L('新建卡片','New card')+'</h2><input id="rN" placeholder="'+L('姓名','Name')+'" aria-label="'+L('姓名','Name')+'"><input id="rC" placeholder="'+L('公司','Company')+'" aria-label="'+L('公司','Company')+'"><select id="rT" aria-label="'+L('标签','Tag')+'">'+Object.keys(T).map(function(k){return '<option value="'+k+'">'+T[k]+'</option>';}).join('')+'</select><input id="rD" type="number" value="3" min="0" max="365" aria-label="'+L('几天后跟进','Follow up in days')+'"><button class="rx-b" data-act="add">'+L('放进卡片盒','Add to file')+'</button><p class="rx-err" id="rE"></p></div>'
 +'<div class="rx-panel"><h2>'+L('粘贴 CSV 导入','Paste CSV to import')+'</h2><p class="rx-hint">'+L('格式：姓名,公司,标签,几天后跟进','Format: name,company,tag,days until follow-up')+'</p><textarea id="rI" rows="4" aria-label="CSV">'+L('魏蓝,山海设计,client,2\n,无名公司,client,4\n高原,远山茶园,supplier,abc','Lana Wei,Shanhai Design,client,2\n,No Name Ltd,client,4\nGao Yuan,Far Hill Tea,supplier,abc')+'</textarea><button class="rx-b" data-act="imp">'+L('导入','Import')+'</button>'+impText()+'</div>'
 +'<div class="rx-btns"><button class="rx-b o" data-act="csv"'+(S.cs.length?'':' disabled')+'>'+L('导出 CSV','Export CSV')+'</button><button class="rx-b o" data-act="clear"'+(S.cs.length?'':' disabled')+'>'+L('清空','Clear all')+'</button><button class="rx-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; Object.keys(KEEP).forEach(function(id){ var e=document.getElementById(id); e.value=KEEP[id]; e.dataset.ed=1; }); }
document.addEventListener('input',function(ev){ if(/^r[NCDI]$/.test(ev.target.id)) ev.target.dataset.ed=1; });
document.addEventListener('change',function(ev){ if(ev.target.hasAttribute('data-due')){ S.dueOnly=ev.target.checked; S.idx=0; save(); paint(); } });
document.addEventListener('keydown',function(ev){if(ev.target.closest('input,textarea,select')||!['ArrowUp','ArrowDown'].includes(ev.key))return;ev.preventDefault();S.idx=Math.max(0,Math.min(Math.max(0,list().length-1),S.idx+(ev.key==='ArrowDown'?1:-1)));save();paint();});
document.addEventListener('wheel',function(ev){ if(!ev.target.closest('.rx-wheel')) return; ev.preventDefault(); var n=list().length; S.idx=Math.max(0,Math.min(Math.max(0,n-1),S.idx+(ev.deltaY>0?1:-1))); save(); paint(); },{passive:false});
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-go],[data-tag],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,cur=list()[S.idx];
 if(d.go!=null) S.idx=+d.go;
 else if(d.tag!=null){ S.tag=d.tag; S.idx=0; }
 else if(d.act==='prev') S.idx--; else if(d.act==='next') S.idx++;
 else if(d.act==='nextday') S.today++;
 else if(d.act==='done'){ cur.due=S.today+30; PX.toast(L('已记下，30 天后提醒','Logged. Reminder in 30 days')); }
 else if(d.act==='s3'||d.act==='s7'){ cur.due=Math.max(cur.due,S.today)+(d.act==='s3'?3:7); }
 else if(d.act==='del'){ PX.confirm(L('删除卡片？','Delete card?'),PX.esc(tx(cur.n)),L('删除','Delete'),function(){ S.cs=S.cs.filter(function(c){return c!==cur;}); save(); paint(); },true); return; }
 else if(d.act==='add'){ var nm=$('#rN').value.trim(),dd=$('#rD').value; if(!nm){ $('#rE').textContent=L('请填写姓名','Please enter a name'); return; } if(dd===''||!Number.isInteger(+dd)||+dd<0||+dd>365){ $('#rE').textContent=L('跟进天数要是 0 或以上的数字','Days must be a number, 0 or more'); return; } S.cs.push({id:PX.uid('c'),n:nm,co:$('#rC').value.trim()||'—',t:[$('#rT').value],due:S.today+Math.round(+dd),note:'—'}); KEEP={}; S.tag=''; S.dueOnly=false; PX.toast(L('已加入卡片盒','Card added')); }
 else if(d.act==='imp'){ var rows=csvRows($('#rI').value),ok=0,bad=[];
  rows.forEach(function(entry){var r=entry.cells,i=entry.line;if(r.length===1&&!r[0].trim())return;if(r.length<4){bad.push([i,'cols']);return;}if(!r[0].trim()){bad.push([i,'name']);return;}if(!/^\d+$/.test(r[3].trim())||+r[3]>365){bad.push([i,'days']);return;}S.cs.push({id:PX.uid('c'),n:r[0].trim(),co:r[1].trim()||'—',t:[r[2].trim()||'client'],due:S.today+ +r[3],note:'—'});ok++;});
  S.imp={ok:ok,bad:bad}; S.tag=''; S.dueOnly=false; }
 else if(d.act==='csv'){ var T=TAGS(); PX.csv('rolodex.csv',[[L('姓名','Name'),L('公司','Company'),L('标签','Tags'),L('跟进日期','Follow-up'),L('备注','Note')]].concat(S.cs.map(function(c){return [tx(c.n),tx(c.co),c.t.map(function(t){return T[t]||t;}).join(' / '),day(c.due),tx(c.note)];}))); return; }
 else if(d.act==='clear'){ PX.confirm(L('清空卡片盒？','Clear the card file?'),L('所有卡片都会删除。','Every card will be removed.'),L('清空','Clear'),function(){ S.cs=[]; S.imp=null; save(); paint(); },true); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('卡片和日期回到示例。','Cards and date return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
