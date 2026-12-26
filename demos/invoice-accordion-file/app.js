/* FoldFile — filing work invoices for reimbursement in an accordion folder. One pocket per month; each pocket's tab shows how many invoices it holds and their total. File an invoice by number (8–20 digits, never the same number twice), seller, amount, date and type; it drops into its month's pocket. Open a pocket to see its slips, move each through Not submitted → Submitted → Reimbursed, filter by type and remove mistakes. The summary shows what's still owed to you. Export CSV. Fictional invoices. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var MON=['2026-07','2026-08','2026-09','2026-10'];
function TY(){ return {taxi:L('打车','Taxi'),meal:L('餐饮','Meals'),trip:L('差旅','Travel'),office:L('办公用品','Office')}; }
function SN(){ return [L('未提交','Not submitted'),L('已提交','Submitted'),L('已报销','Reimbursed')]; }
function seed(){ var v=function(no,s,a,d,t,st){return {id:PX.uid('v'),no:no,s:s,a:a,d:d,t:t,st:st};};
 return {open:'2026-10',flt:'all',err:null,vs:[
  v('04412890',{zh:'星途出行',en:'Startrip Rides'},46.5,'2026-07-08','taxi',2),v('11873420',{zh:'一品小馆',en:'Yipin Bistro'},238,'2026-07-21','meal',2),
  v('20019876',{zh:'安途酒店',en:'Antu Hotel'},560,'2026-08-12','trip',2),v('31230045',{zh:'晨光文具',en:'Morning Stationery'},89.9,'2026-08-30','office',1),
  v('44409811',{zh:'星途出行',en:'Startrip Rides'},32,'2026-09-03','taxi',1),v('51008822',{zh:'高铁客运',en:'Rail Passenger'},354,'2026-09-17','trip',0),
  v('60223419',{zh:'一品小馆',en:'Yipin Bistro'},186,'2026-10-09','meal',0),v('71554302',{zh:'星途出行',en:'Startrip Rides'},58.2,'2026-10-15','taxi',0)]}; }
var st=PX.store('foldfile',seed,1),S=st.s; function save(){ st.save(); }
function m(v){ return '¥'+v.toFixed(2); }
function mlab(k){ var n=+k.slice(5); return L(n+' 月',['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][n-1]); }
function errText(){ return {no:L('发票号码要 8–20 位数字','Invoice number must be 8–20 digits'),dup:L('这张发票已经归档过了（号码重复）','That invoice is already filed (same number)'),s:L('销售方必填','Seller is required'),a:L('金额要大于 0','Amount must be above 0'),d:L('请输入有效开票日期','Enter a valid invoice date')}[S.err]||''; }
function months(){return Array.from(new Set(MON.concat(S.vs.map(function(v){return v.d.slice(0,7);} )))).sort();}
function validDate(v){var d=new Date(v+'T00:00:00Z');return /^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;}
function paint(){ var T=TY(),SNa=SN(),owed=S.vs.filter(function(v){return v.st<2;}).reduce(function(t,v){return t+v.a;},0),done=S.vs.filter(function(v){return v.st===2;}).reduce(function(t,v){return t+v.a;},0);
 var tabs=months().map(function(k,i){ var vs=S.vs.filter(function(v){return v.d.slice(0,7)===k;}),t=vs.reduce(function(s,v){return s+v.a;},0); return '<button class="af-tab'+(S.open===k?' on':'')+'" data-open="'+k+'" style="--i:'+i+'"><b>'+mlab(k)+'</b><span>'+L(vs.length+' 张',vs.length+' slip'+(vs.length===1?'':'s'))+'</span><span>'+m(t)+'</span></button>'; }).join('');
 var vs=S.vs.filter(function(v){return v.d.slice(0,7)===S.open&&(S.flt==='all'||v.t===S.flt);}).sort(function(a,b){return a.d<b.d?-1:1;});
 var slips=vs.length?vs.map(function(v){ return '<li class="af-slip s'+v.st+'"><div><b>'+PX.esc(tx(v.s))+'</b><span class="af-no">No. '+v.no+'</span><span>'+v.d+' · '+T[v.t]+'</span></div><strong>'+m(v.a)+'</strong><div class="af-act"><span class="af-st">'+SNa[v.st]+'</span>'+(v.st<2?'<button class="af-b sm" data-adv="'+v.id+'">'+(v.st===0?L('提交报销','Submit'):L('已到账','Mark reimbursed'))+'</button>':'')+'<button class="af-b sm o" data-del="'+v.id+'">'+L('移除','Remove')+'</button></div></li>'; }).join(''):'<p class="af-empty">'+(S.flt==='all'?L('这个口袋还是空的。','This pocket is empty.'):L('这个口袋里没有这一类发票。','No invoices of this type in this pocket.'))+'</p>';
 $('#app').innerHTML=PX.ribbon(L('演示：发票信息虚构','Demo: fictional invoices'))
 +'<div class="af-w"><header><h1>FoldFile</h1><span>'+L('报销发票按月份塞进风琴夹，每个口袋多少张、多少钱、报没报，一眼看清','Reimbursement invoices filed by month in an accordion folder: count, total and status per pocket')+'</span></header>'
 +'<div class="af-sum"><div><span>'+L('还没报销到手','Still owed to you')+'</span><b>'+m(owed)+'</b></div><div><span>'+L('已报销','Reimbursed')+'</span><b>'+m(done)+'</b></div><div><span>'+L('总张数','Total slips')+'</span><b>'+S.vs.length+'</b></div></div>'
 +'<div class="af-g"><section class="af-folder"><div class="af-tabs">'+tabs+'</div><div class="af-pocket"><div class="af-flt">'+['all','taxi','meal','trip','office'].map(function(k){ return '<button class="af-chip'+(S.flt===k?' on':'')+'" data-flt="'+k+'">'+(k==='all'?L('全部','All'):T[k])+'</button>'; }).join('')+'</div><ul class="af-slips">'+slips+'</ul></div></section>'
 +'<section class="af-add"><h2>'+L('归档一张发票','File an invoice')+'</h2><label>'+L('发票号码','Invoice number')+'<input id="afN" inputmode="numeric" maxlength="20" placeholder="12345678"></label><label>'+L('销售方','Seller')+'<input id="afS" maxlength="24"></label><label>'+L('金额','Amount')+'<input id="afA" inputmode="decimal"></label><label>'+L('开票日期','Date')+'<input id="afD" type="date" value="'+PX.today()+'"></label><label>'+L('类型','Type')+'<select id="afT">'+Object.keys(T).map(function(k){return '<option value="'+k+'">'+T[k]+'</option>';}).join('')+'</select></label>'+(S.err?'<p class="af-err" role="alert">'+errText()+'</p>':'')+'<button class="af-b" data-act="add">'+L('放进对应月份的口袋','Drop into its month’s pocket')+'</button>'
 +'<div class="af-btns"><button class="af-b o" data-act="csv">'+L('导出发票 CSV','Export invoices CSV')+'</button><button class="af-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-open],[data-flt],[data-adv],[data-del],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.open){ S.open=d.open; }
 else if(d.flt) S.flt=d.flt;
 else if(d.adv){ S.vs.forEach(function(v){ if(v.id===d.adv&&v.st<2) v.st++; }); }
 else if(d.del){ var v=S.vs.filter(function(x){return x.id===d.del;})[0]; PX.confirm(L('移除这张发票？','Remove this invoice?'),'No. '+v.no,L('移除','Remove'),function(){ S.vs=S.vs.filter(function(x){return x!==v;}); save(); paint(); },true); return; }
 else if(d.act==='add'){ var no=$('#afN').value.trim(),s=$('#afS').value.trim(),a=Number($('#afA').value),dt=$('#afD').value,t=$('#afT').value;
  if(!/^\d{8,20}$/.test(no)) S.err='no'; else if(S.vs.some(function(v){return v.no===no;})) S.err='dup'; else if(!s) S.err='s'; else if(!Number.isFinite(a)||a<.01||a>1000000000||Math.abs(a*100-Math.round(a*100))>1e-7) S.err='a'; else if(!validDate(dt)) S.err='d';
  else { S.vs.push({id:PX.uid('v'),no:no,s:s,a:Math.round(a*100)/100,d:dt,t:t,st:0}); S.open=dt.slice(0,7); S.flt='all'; S.err=null; PX.toast(L('已放进 '+mlab(S.open)+' 的口袋','Filed in the '+mlab(S.open)+' pocket')); } }
 else if(d.act==='csv'){ var T=TY(),SNa=SN(); PX.csv('foldfile-invoices.csv',[[L('发票号码','Number'),L('销售方','Seller'),L('金额','Amount'),L('日期','Date'),L('类型','Type'),L('状态','Status')]].concat(S.vs.map(function(v){ return [v.no,tx(v.s),v.a.toFixed(2),v.d,T[v.t],SNa[v.st]]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('发票回到示例。','Invoices return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
