/* SoleTicket — a shoe-cleaning intake ticket. At the counter the shop records the material and every existing defect with the
   customer's agreement, then picks a method; methods that do not suit the material (wet wash on suede or leather, bleach on mesh)
   are blocked. Tickets move through washing to ready, and at pick-up the customer inspects them: new damage
   that was not on the ticket is logged as the shop's responsibility. Fictional shop and customers. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var MAT={cv:LL('帆布','Canvas'),me:LL('网面','Mesh'),le:LL('光面皮','Smooth leather'),su:LL('麂皮','Suede')};
var MET={wet:LL('水洗','Wet wash'),hand:LL('手工擦洗','Hand clean'),dry:LL('干洗护理','Dry clean'),bl:LL('漂白','Bleach')};
var OK={cv:['wet','hand','bl'],me:['wet','hand'],le:['hand'],su:['dry']};
var DM={glue:LL('开胶','Sole lifting'),worn:LL('磨损','Scuffs'),yel:LL('发黄','Yellowing'),fade:LL('掉色','Fading')};
var STL={in:LL('在洗','Washing'),ready:LL('可取','Ready'),done:LL('已取','Collected'),claim:LL('店方责任','Shop at fault')};
function seed(){ return {err:null,perr:null,draft:null,sel:'t2',no:104,
 t:[{id:'t1',no:101,n:LL('陈同学','Chen'),m:'cv',me:'wet',d:['yel'],s:'done'},{id:'t2',no:102,n:LL('马女士','Ms Ma'),m:'su',me:'dry',d:['worn'],s:'ready'},{id:'t3',no:103,n:LL('老吴','Wu'),m:'le',me:'hand',d:[],s:'in'}],
 log:[{no:101,ok:true}]}; }
var st=PX.store('soleticket',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function cur(){ return S.t.filter(function(x){ return x.id===S.sel; })[0]; }
function shoe(x){ var d=x?x.d:[],c=x&&x.m==='su'?'#A16207':x&&x.m==='le'?'#3F2A1E':'#F5F5F4';
 return '<svg viewBox="0 0 400 180" class="qs-svg" role="img" aria-label="'+L('鞋面瑕疵示意','Shoe defect sketch')+'"><rect width="400" height="180" fill="#F6EDE4"/><path d="M60 120 Q70 60 150 62 L210 70 Q250 90 300 100 Q350 108 350 128 L60 128 Z" fill="'+c+'" stroke="#2B1D14" stroke-width="4"/><rect x="56" y="128" width="298" height="18" rx="8" fill="#fff" stroke="#2B1D14" stroke-width="4"/>'
 +(d.indexOf('glue')>=0?'<path d="M300 130 q20 8 50 0" stroke="#DC2626" stroke-width="4" fill="none" stroke-dasharray="6 4"/>':'')+(d.indexOf('worn')>=0?'<circle cx="110" cy="96" r="12" fill="none" stroke="#DC2626" stroke-width="3"/>':'')+(d.indexOf('yel')>=0?'<rect x="80" y="132" width="90" height="10" fill="#FACC15" opacity=".7"/>':'')+(d.indexOf('fade')>=0?'<circle cx="230" cy="88" r="14" fill="#fff" opacity=".6"/>':'')+'</svg>'; }
function paint(){ var dr=S.draft||{},x=cur(),cl=S.t.filter(function(z){ return z.s==='claim'; }).length;
 $('#app').innerHTML=PX.ribbon(L('洗鞋店和顾客为虚构示例','A fictional shop and customers'))+'<div class="qs-wrap"><header class="qs-h"><h1>SoleTicket</h1><p>'+L('收鞋时当着顾客记下材质和原有瑕疵并确认；按材质选洗法，麂皮、皮鞋不能水洗，网面不能漂白，选错直接拦下。洗好通知取鞋，顾客当场验收：单上没记的新问题算店方责任并记录。','At the counter, record the material and every existing defect with the customer agreeing; pick a method by material — no wet wash for suede or leather, no bleach on mesh — and the wrong one is blocked. At pick-up the customer inspects, and any new damage not on the ticket is logged as the shop\'s responsibility.')+'</p></header>'
 +'<div class="qs-kpi"><div><b>'+S.t.filter(function(z){ return z.s==='in'; }).length+'</b><span>'+L('在洗','Washing')+'</span></div><div><b>'+S.t.filter(function(z){ return z.s==='ready'; }).length+'</b><span>'+L('可取','Ready')+'</span></div><div class="'+(cl?'bad':'')+'"><b>'+cl+'</b><span>'+L('店方责任','Shop at fault')+'</span></div></div>'
 +'<div class="qs-main"><section class="qs-card"><div class="qs-tabs">'+S.t.map(function(z){ return '<button class="qs-tab'+(z.id===S.sel?' on':'')+(z.s==='claim'?' bad':'')+(z.s==='done'?' done':'')+'" data-sel="'+z.id+'">#'+z.no+' '+esc(tx(z.n))+'</button>'; }).join('')+'</div>'
 +(x?shoe(x)+'<h2>#'+x.no+' '+esc(tx(x.n))+' <span class="qs-st">'+T(STL[x.s])+'</span></h2><p class="qs-note">'+T(MAT[x.m])+' · '+T(MET[x.me])+' · '+L('收件时已有：','On intake: ')+(x.d.length?x.d.map(function(k){ return T(DM[k]); }).join(L('、',', ')):L('无','none'))+'</p>'
  +(x.s==='in'?'<button class="qs-b" data-act="ready">'+L('洗好了，通知取鞋','Done — notify customer')+'</button>':'')
  +(x.s==='ready'?'<form id="pf" class="qs-form" novalidate><label>'+L('顾客验收','Customer inspection')+'<select id="p-r"><option value="">'+L('请选择','Choose')+'</option><option value="ok">'+L('和收件时一样，满意','Same as at intake, satisfied')+'</option><option value="new">'+L('有单上没记的新问题','New damage not on the ticket')+'</option></select></label><label>'+L('新问题说明（有的话）','New damage note (if any)')+'<input id="p-n" maxlength="24"></label><button class="qs-b">'+L('完成取鞋','Complete pick-up')+'</button></form>':'')
  +(S.perr?'<p class="qs-err" role="alert">'+T(S.perr)+'</p>':''):'<p class="qs-note">'+L('还没有收件单。','No tickets yet.')+'</p>')+'</section>'
 +'<section class="qs-card"><h2>'+L('收一双鞋','Take in a pair')+'</h2><form id="tf" class="qs-form" novalidate><div class="qs-two"><label>'+L('顾客称呼','Customer')+'<input id="t-n" maxlength="12" value="'+esc(dr.n||'')+'"></label><label>'+L('材质','Material')+'<select id="t-m">'+Object.keys(MAT).map(function(k){ return '<option value="'+k+'"'+(dr.m===k?' selected':'')+'>'+T(MAT[k])+'</option>'; }).join('')+'</select></label></div><fieldset class="qs-dmg"><legend>'+L('原有瑕疵（当面确认）','Existing defects (agreed in person)')+'</legend>'+Object.keys(DM).map(function(k){ return '<label><input type="checkbox" name="dm" value="'+k+'"'+((dr.d||[]).indexOf(k)>=0?' checked':'')+'> '+T(DM[k])+'</label>'; }).join('')+'</fieldset><label>'+L('洗法','Method')+'<select id="t-x">'+Object.keys(MET).map(function(k){ return '<option value="'+k+'"'+(dr.x===k?' selected':'')+'>'+T(MET[k])+'</option>'; }).join('')+'</select></label><label class="qs-chk"><input type="checkbox" id="t-c"'+(dr.c?' checked':'')+'> '+L('顾客已看过并确认瑕疵记录','Customer has seen and agreed the defect record')+'</label><button class="qs-b">'+L('开收件单','Issue ticket')+'</button></form>'+(S.err?'<p class="qs-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('取鞋验收','Pick-up record')+'</h2>'+(S.log.length?'<ol class="qs-log">'+S.log.slice().reverse().map(function(z){ return '<li class="'+(z.ok?'':'bad')+'"><b>#'+z.no+' · '+(z.ok?L('验收满意','Accepted'):L('店方责任','Shop at fault'))+'</b>'+(z.ok?'':'<span>'+esc(tx(z.why))+'</span>')+'</li>'; }).join('')+'</ol>':'<p class="qs-note">'+L('还没有取鞋记录。','No pick-ups yet.')+'</p>')+'</section></div>'
 +'<div class="qs-foot"><button class="qs-b o" data-act="csv">'+L('导出收件单 CSV','Export tickets CSV')+'</button><button class="qs-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='tf'&&id!=='pf') return; e.preventDefault(); var x=cur();
 if(id==='tf'){ var n=$('#t-n').value.trim(),m=$('#t-m').value,me=$('#t-x').value,c=$('#t-c').checked,d=[].map.call(document.querySelectorAll('input[name=dm]:checked'),function(i){ return i.value; }); S.draft={n:n,m:m,x:me,c:c,d:d};
  if(n.length<1) S.err=LL('写一下顾客称呼','Enter the customer name');
  else if(OK[m].indexOf(me)<0) S.err=LL(('“'+MAT[m].zh+'”不能用“'+MET[me].zh+'”，可用：'+OK[m].map(function(k){ return MET[k].zh; }).join('、')),MAT[m].en+' cannot take '+MET[me].en.toLowerCase()+'; use: '+OK[m].map(function(k){ return MET[k].en.toLowerCase(); }).join(', '));
  else if(!c) S.err=LL('先请顾客确认瑕疵记录','Have the customer agree the defect record first');
  else { S.no++; var nid=PX.uid(); S.t.push({id:nid,no:S.no,n:n,m:m,me:me,d:d,s:'in'}); S.sel=nid; S.err=null; S.draft=null; PX.toast(L('收件单 #'+S.no,'Ticket #'+S.no)); } }
 else { var r=$('#p-r').value,nt=$('#p-n').value.trim();
  if(!r) S.perr=LL('选一下验收结果','Choose the inspection result');
  else if(r==='new'&&nt.length<2) S.perr=LL('写一下新问题是什么','Describe the new damage');
  else if(r==='new'){ x.s='claim'; S.log.push({no:x.no,ok:false,why:nt}); S.perr=null; PX.toast(L('已记为店方责任','Logged as shop at fault')); }
  else { x.s='done'; S.log.push({no:x.no,ok:true}); S.perr=null; PX.toast(L('取鞋完成','Picked up')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-sel]'); if(!b) return; var d=b.dataset;
 if(d.sel){ S.sel=d.sel; S.perr=null; save(); paint(); return; }
 if(d.act==='ready'){ cur().s='ready'; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('单号','Ticket'),L('顾客','Customer'),L('材质','Material'),L('洗法','Method'),L('原有瑕疵','Existing defects'),L('状态','Status'),L('新问题说明','New damage note')]]; S.t.forEach(function(z){ rows.push([z.no,tx(z.n),T(MAT[z.m]),T(MET[z.me]),z.d.map(function(k){ return T(DM[k]); }).join(' / '),T(STL[z.s]),S.log.filter(function(x){return x.no===z.no&&!x.ok;}).map(function(x){return tx(x.why);}).join(' / ')]); }); PX.csv('soleticket-tickets.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('收件单和记录回到示例。','Tickets and records return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.perr=null; paint(); }); paint();
})();
