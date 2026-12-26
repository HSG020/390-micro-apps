/* BlockScript — spreadsheet automation as snap-together blocks. One trigger, any number of conditions (all must match) and actions; the script runs against the sample order sheet, highlighting matched rows and applying changes; generated Apps Script code is shown alongside. Validation for a missing trigger/action or two triggers, undo last run, CSV export. Email is simulated. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function BL(){ return {
 t_edit:['t',L('当表格被编辑时','When the sheet is edited'),null],t_day:['t',L('每天早上 9 点','Every day at 9:00'),null],t_btn:['t',L('点按钮手动运行','When a button is clicked'),null],
 c_amt:['c',L('金额大于','Amount greater than'),'num'],c_st:['c',L('状态等于','Status is'),'st'],c_age:['c',L('下单超过 N 天','Ordered more than N days ago'),'num'],
 a_red:['a',L('整行标红','Highlight row red'),null],a_set:['a',L('把状态改成','Set status to'),'st'],a_mail:['a',L('给客户发提醒邮件（模拟）','Email the customer (simulated)'),null],a_note:['a',L('备注写入','Write note'),'txt']}; }
function STN(k){ return {new:L('新订单','New'),paid:L('已付款','Paid'),ship:L('已发货','Shipped'),late:L('逾期','Overdue')}[k]; }
var STS=['new','paid','ship','late'];
function rows0(){ var N=[[L('林女士','Ms Lin'),268,'new',1],[L('周记茶庄','Zhou Tea'),1280,'paid',3],[L('阿杰','Jay'),89,'new',9],[L('南湖书店','South Lake Books'),560,'new',12],[L('梅姐','Mei'),45,'ship',2],[L('青石咖啡','Bluestone Café'),2140,'new',6],[L('小王','Wang'),330,'paid',15],[L('桂园物业','Osmanthus Mgmt'),980,'new',20]];
 return N.map(function(r,i){return {id:'r'+(i+1),c:r[0],amt:r[1],st:r[2],age:r[3],red:0,note:'',mail:0};}); }
function seed(){ return {blocks:[{k:'t_day'},{k:'c_st',v:'new'},{k:'c_age',v:7},{k:'a_red'},{k:'a_mail'}],rows:rows0(),prev:null,last:null}; }
var st=PX.store('blockscript',seed,1),S=st.s; function save(){ st.save(); }
function errs(){ var B=BL(),t=S.blocks.filter(function(b){return B[b.k][0]==='t';}).length,a=S.blocks.filter(function(b){return B[b.k][0]==='a';}).length,e=[];
 if(!t) e.push(L('缺一个触发积木（绿色）','Needs a trigger block (green)')); if(t>1) e.push(L('只能有一个触发积木','Only one trigger allowed'));
 if(!a) e.push(L('至少要一个动作积木（橙色）','Needs at least one action block (orange)'));
 if(S.blocks.length&&B[S.blocks[0].k][0]!=='t'&&t===1) e.push(L('触发积木要放在最上面','Put the trigger at the top'));
 S.blocks.forEach(function(b){ var ty=B[b.k][2]; if(ty==='num'&&!(Number.isFinite(+b.v)&&+b.v>=0&&String(b.v).trim()!=='')) e.push(B[b.k][1]+L('：要填数字',': needs a number')); if(ty==='txt'&&!String(b.v||'').trim()) e.push(B[b.k][1]+L('：要填内容',': needs text')); });
 return e; }
function match(r){ var B=BL(); return S.blocks.every(function(b){ if(b.k==='c_amt') return r.amt>+b.v; if(b.k==='c_st') return r.st===b.v; if(b.k==='c_age') return r.age>+b.v; return true; }); }
function code(){ var B=BL(),t=S.blocks.filter(function(b){return B[b.k][0]==='t';})[0],c=S.blocks.filter(function(b){return B[b.k][0]==='c';}),a=S.blocks.filter(function(b){return B[b.k][0]==='a';});
 var fn=t&&t.k==='t_edit'?'onEdit(e)':'run()',lines=['function '+fn+' {','  const sh = SpreadsheetApp.getActive().getSheetByName("Orders");','  const rows = sh.getDataRange().getValues();','  rows.forEach((r, i) => {','    if (i === 0) return;'];
 var cond=c.map(function(b){ return b.k==='c_amt'?'r[1] > '+(+b.v||0):b.k==='c_st'?'r[2] === '+JSON.stringify(STN(b.v)):'Number(r[3]) > '+(+b.v||0); }); lines.push('    if ('+(cond.join(' && ')||'true')+') {');
 a.forEach(function(b){ lines.push('      '+(b.k==='a_red'?'sh.getRange(i+1,1,1,7).setBackground("#F4C7C3"); sh.getRange(i+1,5).setValue(1);':b.k==='a_set'?'sh.getRange(i+1,3).setValue('+JSON.stringify(STN(b.v))+');':b.k==='a_mail'?'sh.getRange(i+1,6).setValue(1); // simulated email; nothing sent':'sh.getRange(i+1,7).setValue('+JSON.stringify(String(b.v||''))+');')); });
 lines.push('    }','  });','}'); if(t&&t.k==='t_day') lines.push('// ScriptApp.newTrigger("run").timeBased().atHour(9).everyDays(1).create();'); return lines.join('\n'); }
function inp(b,i){ var ty=BL()[b.k][2]; if(ty==='num') return '<input class="bs-in" data-v="'+i+'" inputmode="numeric" value="'+HD.esc(b.v==null?'':String(b.v))+'" aria-label="N">'; if(ty==='st') return '<select class="bs-in" data-v="'+i+'">'+STS.map(function(s){return '<option value="'+s+'"'+(b.v===s?' selected':'')+'>'+STN(s)+'</option>';}).join('')+'</select>'; if(ty==='txt') return '<input class="bs-in" data-v="'+i+'" maxlength="30" value="'+HD.esc(b.v||'')+'" placeholder="'+L('如：已催款','e.g. chased')+'">'; return ''; }
function paint(){ var B=BL(),E=errs(),mt=E.length?[]:S.rows.filter(match).map(function(r){return r.id;});
 $('#app').innerHTML=PX.ribbon(L('演示：脚本只在本页的示例表上运行，邮件为模拟','Demo: scripts run on this page’s sample sheet; email is simulated'))
 +'<div class="bs-w"><header><h1>BlockScript</h1><span>'+L('表格自动化：把积木拼起来，就是脚本','Sheet automation: snap blocks together and you have a script')+'</span></header><div class="bs-g">'
 +'<section class="bs-pal"><h2>'+L('积木盒','Blocks')+'</h2>'+['t','c','a'].map(function(ty){return '<h3 class="k'+ty+'">'+{t:L('触发','Trigger'),c:L('条件（全部满足）','Conditions (all)'),a:L('动作','Actions')}[ty]+'</h3>'+Object.keys(B).filter(function(k){return B[k][0]===ty;}).map(function(k){return '<button class="bs-blk k'+ty+'" data-add="'+k+'">+ '+B[k][1]+'</button>';}).join('');}).join('')+'</section>'
 +'<section class="bs-stack"><h2>'+L('我的脚本','My script')+'</h2>'+(S.blocks.length?S.blocks.map(function(b,i){var ty=B[b.k][0];return '<div class="bs-pc k'+ty+'"><span>'+B[b.k][1]+'</span>'+inp(b,i)+'<div class="bs-ops"><button data-up="'+i+'" aria-label="'+L('上移','Up')+'"'+(i?'':' disabled')+'>↑</button><button data-down="'+i+'" aria-label="'+L('下移','Down')+'"'+(i<S.blocks.length-1?'':' disabled')+'>↓</button><button data-rm="'+i+'" aria-label="'+L('移除','Remove')+'">×</button></div></div>';}).join(''):'<p class="bs-empty">'+L('脚本是空的。从左边积木盒点一块触发积木开始。','The script is empty. Start with a trigger block from the box on the left.')+'</p>')
 +(E.length?'<ul class="bs-err">'+E.map(function(e){return '<li>'+e+'</li>';}).join('')+'</ul>':'<p class="bs-ok">✓ '+L('会命中 '+mt.length+' 行','Will match '+mt.length+' rows')+'</p>')
 +'<div class="bs-btns"><button class="bs-b" data-act="run"'+(E.length?' disabled':'')+'>'+L('运行','Run')+'</button><button class="bs-b o" data-act="undo"'+(S.prev?'':' disabled')+'>'+L('撤销上次运行','Undo last run')+'</button><button class="bs-b o" data-act="clear"'+(S.blocks.length?'':' disabled')+'>'+L('清空积木','Clear blocks')+'</button></div>'
 +'<details class="bs-code"><summary>'+L('生成的 Apps Script','Generated Apps Script')+'</summary><pre>'+HD.esc(code())+'</pre></details></section>'
 +'<section class="bs-sheet"><h2>Orders <small>'+(S.last!=null?L('上次运行：改了 '+S.last+' 行','Last run changed '+S.last+' rows'):L('还没运行过','Not run yet'))+'</small></h2><div class="bs-tw"><table><thead><tr><th>#</th><th>'+L('客户','Customer')+'</th><th>'+L('金额','Amount')+'</th><th>'+L('状态','Status')+'</th><th>'+L('天数','Days')+'</th><th>'+L('备注','Note')+'</th></tr></thead><tbody>'
 +S.rows.map(function(r,i){return '<tr class="'+(r.red?'red ':'')+(mt.indexOf(r.id)>=0?'hit':'')+'"><td>'+(i+2)+'</td><td>'+PX.esc(r.c)+'</td><td>'+r.amt+'</td><td>'+STN(r.st)+'</td><td>'+r.age+'</td><td>'+(r.mail?'✉ ':'')+HD.esc(r.note)+'</td></tr>';}).join('')+'</tbody></table></div>'
 +'<p class="bs-mute">'+L('蓝色描边 = 当前脚本会命中的行','Blue outline = rows the script will match')+'</p><div class="bs-btns"><button class="bs-b o" data-act="csv">'+L('导出表格 CSV','Export sheet CSV')+'</button><button class="bs-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('change',function(e){ var i=e.target.dataset&&e.target.dataset.v; if(i==null) return; S.blocks[+i].v=e.target.value; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-add],[data-up],[data-down],[data-rm],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,B=BL();
 if(d.add){ if(S.blocks.length>=10){ PX.toast(L('最多 10 块积木','Up to 10 blocks')); return; } var nb={k:d.add}; if(B[d.add][2]==='num') nb.v=100; if(B[d.add][2]==='st') nb.v='late'; if(B[d.add][2]==='txt') nb.v=''; if(B[d.add][0]==='t') S.blocks.unshift(nb); else S.blocks.push(nb); }
 else if(d.up){ var i=+d.up,x=S.blocks[i]; S.blocks[i]=S.blocks[i-1]; S.blocks[i-1]=x; }
 else if(d.down){ var j=+d.down,y=S.blocks[j]; S.blocks[j]=S.blocks[j+1]; S.blocks[j+1]=y; }
 else if(d.rm){ S.blocks.splice(+d.rm,1); }
 else if(d.act==='run'){ if(errs().length) return; S.prev=JSON.parse(JSON.stringify(S.rows)); var n=0,A=S.blocks.filter(function(b){return B[b.k][0]==='a';}); S.rows.forEach(function(r){ if(!match(r)) return; n++; A.forEach(function(a){ if(a.k==='a_red') r.red=1; if(a.k==='a_set') r.st=a.v; if(a.k==='a_mail') r.mail=1; if(a.k==='a_note') r.note=a.v; }); }); S.last=n; PX.toast(n?L('运行完成，改了 '+n+' 行','Done—'+n+' rows changed'):L('运行完成，没有行符合条件','Done—no rows matched')); }
 else if(d.act==='undo'){ S.rows=S.prev; S.prev=null; S.last=null; PX.toast(L('已撤销','Undone')); }
 else if(d.act==='clear'){ S.blocks=[]; }
 else if(d.act==='csv'){ var rows=[[L('客户','Customer'),L('金额','Amount'),L('状态','Status'),L('天数','Days'),L('标红','Red'),L('已发邮件','Emailed'),L('备注','Note')]]; S.rows.forEach(function(r){ rows.push([PX.T(r.c),r.amt,STN(r.st),r.age,r.red?1:0,r.mail?1:0,r.note]); }); PX.csv('blockscript-orders.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('积木和表格回到示例。','Blocks and sheet return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
