/* PillTray — a pharmacy counting tray with a two-person check. The dispenser picks a drug from the shelf and counts it into the
   tray; a second pharmacist (not the same person) checks drug, strength and count against the prescription before it goes
   out. Look-alike/sound-alike pairs are flagged. Errors caught at the check are logged. Fictional pharmacy and patients. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var D={a:{n:LL('氨氯地平 5mg','Amlodipine 5 mg'),c:'#F1F5F9'},b:{n:LL('氨氯地平 10mg','Amlodipine 10 mg'),c:'#FDE68A'},c:{n:LL('二甲双胍 0.5g','Metformin 0.5 g'),c:'#FFFFFF'},d:{n:LL('甲硝唑 0.2g','Metronidazole 0.2 g'),c:'#E0F2FE'},e:{n:LL('阿莫西林 0.25g','Amoxicillin 0.25 g'),c:'#FECACA'}};
var LA={a:'b',b:'a',c:'d',d:'c'};
function seed(){ return {err:null,cerr:null,draft:null,sel:'r2',
 rx:[{id:'r1',p:LL('张阿姨','Mrs Zhang'),d:'a',q:28,fill:{d:'a',q:28,by:LL('药师甲','Pharmacist A')},chk:{by:LL('药师乙','Pharmacist B'),ok:true}},
  {id:'r2',p:LL('李先生','Mr Li'),d:'c',q:60,fill:null,chk:null},{id:'r3',p:LL('陈同学','Chen'),d:'e',q:24,fill:null,chk:null}],
 caught:[{p:LL('王大爷','Mr Wang'),why:LL('拿成氨氯地平 10mg（处方 5mg）','Picked amlodipine 10 mg (prescribed 5 mg)')}]}; }
var st=PX.store('pilltray',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function rx(id){ return S.rx.filter(function(x){ return x.id===id; })[0]; }
function tray(r){ var q=r&&r.fill?r.fill.q:0,c=r&&r.fill?D[r.fill.d].c:'#fff',h='<svg viewBox="0 0 400 220" class="yp-svg" role="img" aria-label="'+L('数药盘 '+q+' 粒','Counting tray '+q+' tablets')+'"><path d="M30 40 H330 L370 110 L330 180 H30 Z" fill="#CBD5E1" stroke="#16282C" stroke-width="3"/><path d="M330 40 L370 110 L330 180" fill="#94A3B8"/>';
 for(var i=0;i<q;i++){ var cols=q>60?20:12,rows=Math.ceil(q/cols),x=48+(i%cols)*(276/cols),y=58+Math.floor(i/cols)*(120/Math.max(rows,5)); h+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(q>60?5:9)+'" ry="'+(q>60?4:7)+'" fill="'+c+'" stroke="#475569" stroke-width="1.5"/>'; }
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},r=rx(S.sel),done=S.rx.filter(function(x){ return x.chk&&x.chk.ok; }).length;
 $('#app').innerHTML=PX.ribbon(L('药房与患者为虚构示例，不是用药指导','The pharmacy and patients are fictional; not medical advice'))+'<div class="yp-wrap"><header class="yp-h"><h1>PillTray</h1><p>'+L('调配人从药架上拿药、数进数药盘；另一位药师（不能是同一个人）对照处方核对药名、规格和数量，对上了才发出去。药名或外观相近的药会提醒；核对时拦下的差错都留记录。','The dispenser takes a drug from the shelf and counts it into the tray; a second pharmacist — never the same person — checks name, strength and count against the prescription before it goes out. Look-alike and sound-alike drugs are flagged, and every error caught at the check is logged.')+'</p></header>'
 +'<div class="yp-kpi"><div><b>'+S.rx.length+'</b><span>'+L('处方','Prescriptions')+'</span></div><div><b>'+done+'</b><span>'+L('核对发出','Checked and out')+'</span></div><div class="'+(S.caught.length?'bad':'')+'"><b>'+S.caught.length+'</b><span>'+L('核对拦下','Caught at check')+'</span></div></div>'
 +'<div class="yp-main"><section class="yp-card"><div class="yp-tabs">'+S.rx.map(function(x){ return '<button class="yp-tab'+(x.id===S.sel?' on':'')+(x.chk&&x.chk.ok?' done':'')+'" data-r="'+x.id+'">'+esc(tx(x.p))+'</button>'; }).join('')+'</div>'
 +(r?'<h2>'+esc(tx(r.p))+L(' · 处方：',' · Rx: ')+T(D[r.d].n)+' × '+r.q+'</h2>'+tray(r)+(LA[r.d]?'<p class="yp-warn">'+L('注意相近药：','Look-alike: ')+T(D[LA[r.d]].n)+'</p>':'')
 +(r.chk&&r.chk.ok?'<p class="yp-ok">'+L('已核对发出：调配 '+esc(tx(r.fill.by))+'，核对 '+esc(tx(r.chk.by)),'Out: dispensed by '+esc(tx(r.fill.by))+', checked by '+esc(tx(r.chk.by)))+'</p>'
 :(!r.fill?'<form id="ff" class="yp-form" novalidate><div class="yp-two"><label>'+L('从药架拿','Take from shelf')+'<select id="f-d">'+Object.keys(D).map(function(k){ return '<option value="'+k+'"'+(dr.d===k?' selected':'')+'>'+T(D[k].n)+'</option>'; }).join('')+'</select></label><label>'+L('数了几粒','Count')+'<input id="f-q" inputmode="numeric" value="'+esc(dr.q||'')+'"></label></div><label>'+L('调配人','Dispenser')+'<input id="f-b" maxlength="10" value="'+esc(dr.b||'')+'"></label><button class="yp-b">'+L('数好了，交核对','Counted — send to check')+'</button></form>'
 :'<p class="yp-note">'+L('盘里：'+D[r.fill.d].n.zh+' × '+r.fill.q+'，调配 '+esc(tx(r.fill.by)),'In tray: '+D[r.fill.d].n.en+' × '+r.fill.q+', dispensed by '+esc(tx(r.fill.by)))+'</p><form id="kf" class="yp-form yp-row" novalidate><label>'+L('核对人','Checker')+'<input id="k-b" maxlength="10"></label><button class="yp-b">'+L('对照处方核对','Check against Rx')+'</button></form>')):'<p class="yp-note">'+L('没有处方。','No prescriptions.')+'</p>')
 +(S.err?'<p class="yp-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="yp-card"><h2>'+L('核对拦下的差错','Errors caught at check')+'</h2>'+(S.caught.length?'<ol class="yp-log bad">'+S.caught.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.p))+'</b><span>'+T(x.why)+'</span></li>'; }).join('')+'</ol>':'<p class="yp-note">'+L('还没有拦下差错。','No errors caught yet.')+'</p>')
 +'<h2>'+L('加一张处方','Add a prescription')+'</h2><form id="rf" class="yp-form" novalidate><label>'+L('患者','Patient')+'<input id="r-p" maxlength="10"></label><div class="yp-two"><label>'+L('药品','Drug')+'<select id="r-d">'+Object.keys(D).map(function(k){ return '<option value="'+k+'">'+T(D[k].n)+'</option>'; }).join('')+'</select></label><label>'+L('数量','Quantity')+'<input id="r-q" inputmode="numeric"></label></div><button class="yp-b o">'+L('加入队列','Add to queue')+'</button></form>'+(S.cerr?'<p class="yp-err" role="alert">'+T(S.cerr)+'</p>':'')+'</section></div>'
 +'<div class="yp-foot"><button class="yp-b o" data-act="csv">'+L('导出核对记录 CSV','Export check log CSV')+'</button><button class="yp-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function int(v){ return /^\d+$/.test(v)?+v:null; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(['ff','kf','rf'].indexOf(id)<0) return; e.preventDefault(); var r=rx(S.sel);
 if(id==='ff'){ var d=$('#f-d').value,qs=$('#f-q').value.trim(),q=int(qs),b=$('#f-b').value.trim(); S.draft={d:d,q:qs,b:b};
  if(q===null||q<1||q>200) S.err=LL('数量填 1–200 的整数','Count must be a whole number from 1 to 200');
  else if(!b) S.err=LL('写一下调配人','Enter the dispenser');
  else { r.fill={d:d,q:q,by:b}; S.err=null; S.draft=null; }
 } else if(id==='kf'){ var k=$('#k-b').value.trim(),why=null;
  if(!k){ S.err=LL('写一下核对人','Enter the checker'); save(); paint(); return; }
  if(k===tx(r.fill.by)){ S.err=LL('核对人不能是调配人本人','The checker cannot be the dispenser'); save(); paint(); return; }
  if(r.fill.d!==r.d) why=LL('拿成'+D[r.fill.d].n.zh+'（处方 '+D[r.d].n.zh+'）','Picked '+D[r.fill.d].n.en+' (prescribed '+D[r.d].n.en+')');
  else if(r.fill.q!==r.q) why=LL('数量 '+r.fill.q+'，处方 '+r.q,'Count '+r.fill.q+', prescribed '+r.q);
  if(why){ S.caught.push({p:r.p,why:why}); r.fill=null; S.err=why; PX.toast(L('核对拦下，退回重配','Caught — back to dispensing')); }
  else { r.chk={by:k,ok:true}; S.err=null; PX.toast(L('核对通过，发出','Checked — out')); }
 } else { var p=$('#r-p').value.trim(),rq=int($('#r-q').value.trim());
  if(!p||rq===null||rq<1||rq>200) S.cerr=LL('写患者和 1–200 的数量','Enter the patient and a quantity of 1–200');
  else { var n={id:PX.uid(),p:p,d:$('#r-d').value,q:rq,fill:null,chk:null}; S.rx.push(n); S.sel=n.id; S.cerr=null; S.err=null; } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-r]'); if(!b) return; var d=b.dataset;
 if(d.r){ S.sel=d.r; S.err=null; S.draft=null; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('患者','Patient'),L('处方','Rx'),L('数量','Qty'),L('调配','Dispenser'),L('核对','Checker'),L('状态','Status')]]; S.rx.forEach(function(x){ rows.push([tx(x.p),T(D[x.d].n),x.q,x.fill?tx(x.fill.by):'',x.chk?tx(x.chk.by):'',x.chk?L('已发出','Out'):x.fill?L('待核对','Awaiting check'):L('待调配','Awaiting dispensing')]); }); S.caught.forEach(function(x){ rows.push([tx(x.p),'','','','',L('拦下：','Caught: ')+T(x.why)]); }); PX.csv('pilltray-log.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('处方和记录回到示例。','Prescriptions and logs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.cerr=null; paint(); }); paint();
})();
