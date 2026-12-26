/* BoardCode — a rack of colour-coded boards: green vegetables, yellow raw meat, blue seafood, white ready-to-eat.
   Every prep job picks a food type and a board; the wrong colour is refused, a board that has been used must be washed and
   sanitised before its next job, and deep cuts retire it. Fictional kitchen. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var B={g:{n:LL('绿板 · 蔬果','Green · produce'),c:'#22A34A'},y:{n:LL('黄板 · 生肉禽','Yellow · raw meat'),c:'#EAB308'},b:{n:LL('蓝板 · 水产','Blue · seafood'),c:'#2563EB'},w:{n:LL('白板 · 熟食即食','White · ready-to-eat'),c:'#F8FAFC'}};
var TY={g:LL('蔬菜水果','Vegetables or fruit'),y:LL('生肉禽类','Raw meat or poultry'),b:LL('鱼虾贝类','Fish or shellfish'),w:LL('熟食、凉菜、即食','Cooked, cold dish or ready-to-eat')};
function seed(){ return {err:null,draft:null,
 bd:{g:{dirty:false,uses:4,cut:false},y:{dirty:true,uses:6,cut:false},b:{dirty:false,uses:2,cut:false},w:{dirty:false,uses:3,cut:false}},
 log:[{id:'a',f:LL('拍黄瓜','Smashed cucumber'),t:'w',b:'w'},{id:'b',f:LL('鸡腿去骨','Deboning chicken legs'),t:'y',b:'y'}],rej:[{f:LL('白切鸡改刀','Slicing poached chicken'),t:'w',b:'y',why:LL('颜色不对：熟食要用白板','Wrong colour: ready-to-eat needs the white board')}]}; }
var st=PX.store('boardcode',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function rack(){ var h='<svg viewBox="0 0 400 230" class="qm-svg" role="img" aria-label="'+L('砧板架','Board rack')+'"><rect x="10" y="196" width="380" height="18" rx="6" fill="#8B5E34"/>';
 ['g','y','b','w'].forEach(function(k,i){ var x=22+i*94,o=S.bd[k]; h+='<rect x="'+x+'" y="'+(o.cut?60:30)+'" width="80" height="'+(o.cut?136:166)+'" rx="10" fill="'+B[k].c+'" stroke="#1F2A1F" stroke-width="2" opacity="'+(o.cut?.35:1)+'"/><circle cx="'+(x+40)+'" cy="'+(o.cut?76:46)+'" r="7" fill="#F3F7F2" stroke="#1F2A1F" stroke-width="2"/>'+(o.dirty?'<circle cx="'+(x+26)+'" cy="120" r="9" fill="#9B1C1C" opacity=".55"/><circle cx="'+(x+52)+'" cy="150" r="6" fill="#9B1C1C" opacity=".55"/><circle cx="'+(x+44)+'" cy="104" r="5" fill="#9B1C1C" opacity=".55"/>':'')+(o.cut?'<path d="M'+(x+14)+' 100 L'+(x+66)+' 170" stroke="#1F2A1F" stroke-width="4"/>':''); });
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},dirty=Object.keys(S.bd).filter(function(k){ return S.bd[k].dirty; }).length;
 $('#app').innerHTML=PX.ribbon(L('后厨与菜品为虚构示例','The kitchen and dishes are fictional'))+'<div class="qm-wrap"><header class="qm-h"><h1>BoardCode</h1><p>'+L('绿板切蔬果、黄板切生肉、蓝板切水产、白板只给熟食和凉菜。每次备料先选食材类别和砧板：颜色不对不让切；砧板用过一次要洗消后才能再用；刀痕太深就停用。','Green for produce, yellow for raw meat, blue for seafood, white only for cooked food and cold dishes. Each prep job picks a food type and a board: the wrong colour is refused, a board must be washed and sanitised after each job, and a deeply scored board is retired.')+'</p></header>'
 +'<div class="qm-kpi"><div><b>'+S.log.length+'</b><span>'+L('已备料','Prep jobs')+'</span></div><div class="'+(S.rej.length?'bad':'')+'"><b>'+S.rej.length+'</b><span>'+L('被拦下','Refused')+'</span></div><div class="'+(dirty?'bad':'')+'"><b>'+dirty+'</b><span>'+L('待洗消','Need washing')+'</span></div></div>'
 +'<div class="qm-main"><section class="qm-card">'+rack()+'<ul class="qm-list">'+['g','y','b','w'].map(function(k){ var o=S.bd[k]; return '<li><i style="background:'+B[k].c+'"></i><b>'+T(B[k].n)+'</b><span>'+(o.cut?L('已停用','Retired'):o.dirty?L('用过未洗','Used, not washed'):L('干净','Clean'))+' · '+L('用了 '+o.uses+' 次','used '+o.uses+(o.uses===1?' time':' times'))+'</span>'+(o.cut?'<button class="qm-b o" data-new="'+k+'">'+L('换新板','Replace')+'</button>':(o.dirty?'<button class="qm-b o" data-wash="'+k+'">'+L('洗消','Wash and sanitise')+'</button>':'')+'<button class="qm-b o" data-cut="'+k+'">'+L('刀痕太深','Deep cuts')+'</button>')+'</li>'; }).join('')+'</ul></section>'
 +'<section class="qm-card"><h2>'+L('备料','Prep job')+'</h2><form id="pf" class="qm-form" novalidate><label>'+L('切什么','What are you cutting')+'<input id="p-f" maxlength="16" value="'+esc(dr.f||'')+'"></label><div class="qm-two"><label>'+L('食材类别','Food type')+'<select id="p-t">'+Object.keys(TY).map(function(k){ return '<option value="'+k+'"'+(dr.t===k?' selected':'')+'>'+T(TY[k])+'</option>'; }).join('')+'</select></label><label>'+L('用哪块板','Board')+'<select id="p-b">'+Object.keys(B).map(function(k){ return '<option value="'+k+'"'+(dr.b===k?' selected':'')+'>'+T(B[k].n)+'</option>'; }).join('')+'</select></label></div><button class="qm-b">'+L('开切','Start cutting')+'</button></form>'+(S.err?'<p class="qm-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('备料记录','Prep log')+'</h2>'+(S.log.length?'<ol class="qm-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.f))+'</b><span>'+T(B[x.b].n)+'</span></li>'; }).join('')+'</ol>':'<p class="qm-note">'+L('还没有备料。','No prep jobs yet.')+'</p>')
 +'<h2>'+L('被拦下','Refused')+'</h2>'+(S.rej.length?'<ol class="qm-log bad">'+S.rej.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.f))+'</b><span>'+T(x.why)+'</span></li>'; }).join('')+'</ol>':'<p class="qm-note">'+L('没有被拦下的。','Nothing refused.')+'</p>')+'</section></div>'
 +'<div class="qm-foot"><button class="qm-b o" data-act="csv">'+L('导出备料记录 CSV','Export prep log CSV')+'</button><button class="qm-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='pf') return; e.preventDefault();
 var f=$('#p-f').value.trim(),t=$('#p-t').value,b=$('#p-b').value,o=S.bd[b],why=null; S.draft={f:f,t:t,b:b};
 if(f.length<2){ S.err=LL('写一下切什么','Enter what you are cutting'); save(); paint(); return; }
 if(t!==b) why=LL('颜色不对：应该用'+B[t].n.zh,'Wrong colour: use '+B[t].n.en);
 else if(o.cut) why=LL('这块板已停用，先换新板','This board is retired — replace it first');
 else if(o.dirty) why=LL('这块板用过还没洗消','This board has not been washed since its last job');
 if(why){ S.rej.push({f:f,t:t,b:b,why:why}); S.err=why; } else { S.log.push({id:PX.uid(),f:f,t:t,b:b}); o.dirty=true; o.uses++; S.err=null; S.draft=null; PX.toast(L('记下了，切完记得洗消','Logged — wash the board afterwards')); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-wash],[data-cut],[data-new]'); if(!b) return; var d=b.dataset;
 if(d.wash){ S.bd[d.wash].dirty=false; save(); paint(); return; }
 if(d.cut){ S.bd[d.cut].cut=true; save(); paint(); return; }
 if(d['new']){ S.bd[d['new']]={dirty:false,uses:0,cut:false}; save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('结果','Result'),L('食材','Food'),L('类别','Type'),L('砧板','Board'),L('原因','Reason')]]; S.log.forEach(function(x){ rows.push([L('已切','Cut'),tx(x.f),T(TY[x.t]),T(B[x.b].n),'']); }); S.rej.forEach(function(x){ rows.push([L('拦下','Refused'),tx(x.f),T(TY[x.t]),T(B[x.b].n),T(x.why)]); }); PX.csv('boardcode-prep.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('砧板和记录回到示例。','Boards and logs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
