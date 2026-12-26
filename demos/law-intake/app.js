/* ConflictWeb — law-firm conflict-of-interest check as a relationship network. Existing matters live on the canvas as nodes (clients = filled, adverse parties = hollow, related companies = squares) joined by labelled edges (client-of, adverse-to, subsidiary, director). Type a prospective matter (client + adverse parties + related names): fuzzy matching (case/space/"有限公司|Ltd" insensitive, pinyin-free) drops the new names onto the web and lights paths: direct hit (new adverse party is our client = red), indirect (one hop via subsidiary/director = amber), name-alike (amber dashed). Decide: clear / clear with waiver (needs both clients' written consent tick) / decline; every decision is logged with reasons; export log CSV. Fictional data; not legal advice. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
function seed(){ return {nodes:[
 {id:'n1',name:L('华拓科技有限公司','Huatuo Tech Ltd'),t:'client',x:22,y:30},{id:'n2',name:L('华拓云服务','Huatuo Cloud'),t:'rel',x:10,y:58},{id:'n3',name:L('赵明','Zhao Ming'),t:'rel',x:34,y:62},
 {id:'n4',name:L('鼎新地产','Dingxin Property'),t:'adv',x:48,y:22},{id:'n5',name:L('青禾餐饮集团','Qinghe Catering Group'),t:'client',x:72,y:34},{id:'n6',name:L('青禾外卖','Qinghe Delivery'),t:'rel',x:86,y:58},
 {id:'n7',name:L('林晓雨','Lin Xiaoyu'),t:'client',x:60,y:72},{id:'n8',name:L('林氏贸易','Lin Trading'),t:'adv',x:40,y:86}],
 edges:[['n1','n2','sub'],['n3','n1','dir'],['n3','n2','dir'],['n1','n4','adv'],['n5','n6','sub'],['n7','n8','adv']],
 q:{client:L('鼎新地产','Dingxin Property'),adv:L('青禾外卖','Qinghe Delivery'),rel:L('赵明','Zhao Ming')},res:null,sel:null,log:[]}; }
var st=PX.store('conflictweb',seed,1),S=st.s; function save(){ st.save(); }
var ET=function(k){ return {sub:L('子公司','subsidiary'),dir:L('董事','director'),adv:L('对方','adverse'),cli:L('委托','client')}[k]; };
function norm(s){ return (s||'').toLowerCase().replace(/\s+/g,'').replace(/(有限责任公司|股份有限公司|有限公司|集团|公司|ltd\.?|limited|inc\.?|co\.?|group|llc)+$/g,''); }
function sim(a,b){ a=norm(a); b=norm(b); if(!a||!b) return 0; if(a===b) return 1; if(a.indexOf(b)>=0||b.indexOf(a)>=0) return .8; var m=0; for(var i=0;i<a.length-1;i++) if(b.indexOf(a.substr(i,2))>=0) m++; return m/Math.max(1,Math.max(a.length,b.length)-1); }
function nb(id){ return S.edges.filter(function(e){return e[0]===id||e[1]===id;}).map(function(e){return {id:e[0]===id?e[1]:e[0],t:e[2]};}); }
function node(id){ return S.nodes.filter(function(n){return n.id===id;})[0]; }
function check(){ var q=S.q, hits=[], parts=[['client',q.client],['adv',q.adv],['rel',q.rel]];
 parts.forEach(function(p){ (p[1]||'').split(/[,，、;；\n]/).map(function(s){return s.trim();}).filter(Boolean).forEach(function(name){
  S.nodes.forEach(function(n){ var s=sim(name,n.name); if(s<.6) return;
   var lvl, why;
   if(p[0]==='adv'&&n.t==='client'){ lvl='red'; why=L('新案对方「'+name+'」是本所现有客户','New adverse party “'+name+'” is our existing client'); }
   else if(p[0]==='client'&&n.t==='adv'){ lvl='amber'; why=L('新客户「'+name+'」曾是本所案件的对方','New client “'+name+'” was adverse in one of our matters'); }
   else if(p[0]==='adv'&&n.t==='rel'){ var c=nb(n.id).filter(function(x){return node(x.id).t==='client';})[0]; lvl='amber'; why=c?L('对方「'+name+'」是客户「'+node(c.id).name+'」的'+ET(c.t),'Adverse “'+name+'” is the '+ET(c.t)+' of our client “'+node(c.id).name+'”'):L('对方与本所关联方同名','Adverse party matches a related name'); }
   else if(p[0]==='rel'){ var c2=nb(n.id).filter(function(x){return node(x.id).t==='client';}).map(function(x){return node(x.id).name;}); lvl='amber'; why=L('关联人「'+name+'」与现有客户有关：'+(c2.join('、')||n.name),'Related “'+name+'” is linked to existing clients: '+(c2.join(', ')||n.name)); }
   else { lvl='amber'; why=L('「'+name+'」与已有名称相近：'+n.name,'“'+name+'” resembles '+n.name); }
   if(s<1&&lvl==='red'){lvl='amber';why+=L('（名称近似 '+Math.round(s*100)+'%，请人工确认）',' (name '+Math.round(s*100)+'% similar — verify)');}
   hits.push({node:n.id,lvl:lvl,why:why,sim:s,role:p[0],name:name}); }); }); });
 return {hits:hits,worst:hits.some(function(h){return h.lvl==='red';})?'red':hits.length?'amber':'green',at:new Date().toLocaleString()}; }
function web(){ var hit={}; (S.res?S.res.hits:[]).forEach(function(h){ if(!hit[h.node]||h.lvl==='red') hit[h.node]=h.lvl; });
 var h='<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="cw-edges">'+S.edges.map(function(e){ var a=node(e[0]),b=node(e[1]); if(!a||!b) return ''; var hot=hit[e[0]]&&hit[e[1]]; return '<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" class="cw-e '+e[2]+(hot?' hot':'')+'"/>'; }).join('')+'</svg>';
 h+=S.edges.map(function(e){ var a=node(e[0]),b=node(e[1]); return '<span class="cw-el" style="left:'+((a.x+b.x)/2)+'%;top:'+((a.y+b.y)/2)+'%">'+ET(e[2])+'</span>'; }).join('');
 h+=S.nodes.map(function(n){ return '<button class="cw-n '+n.t+(hit[n.id]?' hit-'+hit[n.id]:'')+(S.sel===n.id?' sel':'')+'" style="left:'+n.x+'%;top:'+n.y+'%" data-sel="'+n.id+'"><i></i><span data-noi18n>'+esc(n.name)+'</span></button>'; }).join('');
 return '<div class="cw-web" role="img" aria-label="'+L('利益关系网','Relationship web')+'">'+h+'</div>'; }
function paint(){ var R=S.res, sel=S.sel&&node(S.sel);
 $('#app').innerHTML=PX.ribbon(L('数据虚构；匹配为本地规则，不构成法律意见','Fictional data; local rule matching, not legal advice'))
 +'<div class="cw-w"><header class="cw-top"><h1>ConflictWeb</h1><span>'+L('律所新案利益冲突检查 · 关系网','Law-firm conflict check · relationship web')+'</span><div class="cw-leg"><span><i class="client"></i>'+L('现有客户','Client')+'</span><span><i class="adv"></i>'+L('案件对方','Adverse')+'</span><span><i class="rel"></i>'+L('关联方','Related')+'</span></div></header>'
 +'<div class="cw-g"><section class="cw-q"><h2>'+L('新案登记','New matter')+'</h2><label>'+L('拟委托客户','Prospective client')+'<input id="qc" data-noi18n value="'+esc(S.q.client)+'"></label><label>'+L('案件对方（多个用逗号）','Adverse parties (comma-separated)')+'<input id="qa" data-noi18n value="'+esc(S.q.adv)+'"></label><label>'+L('关联人 / 关联公司','Related people / companies')+'<input id="qr" data-noi18n value="'+esc(S.q.rel)+'"></label><button class="cw-b" data-act="run">'+L('在关系网中检查','Check against the web')+'</button>'
 +(R?'<div class="cw-res '+R.worst+'"><b>'+({red:L('直接冲突','Direct conflict'),amber:L('需要人工复核','Needs review'),green:L('未发现冲突','No conflict found')})[R.worst]+'</b>'+(R.hits.length?'<ul>'+R.hits.map(function(h){return '<li class="'+h.lvl+'" data-noi18n>'+esc(h.why)+'</li>';}).join('')+'</ul>':'<p>'+L('名称、对方和关联人都没有命中现有记录。','No names, adverse parties or related names matched.')+'</p>')
   +'<div class="cw-dec"><label class="cw-ck"><input type="checkbox" id="wv"> '+L('双方客户已书面同意豁免','Both clients have given written waivers')+'</label><textarea id="note" placeholder="'+L('决定理由（必填）','Reason for the decision (required)')+'" maxlength="200"></textarea><div class="cw-btns"><button class="cw-b g" data-dec="clear">'+L('无冲突，立案','Clear — open matter')+'</button><button class="cw-b y" data-dec="waiver">'+L('豁免后立案','Open with waiver')+'</button><button class="cw-b r" data-dec="decline">'+L('拒绝接案','Decline')+'</button></div></div></div>':'<p class="cw-tip">'+L('填好后点检查，命中的节点会在关系网上亮起。','Fill it in and check — matched nodes light up on the web.')+'</p>')+'</section>'
 +'<section class="cw-c">'+web()+(sel?'<div class="cw-info"><b data-noi18n>'+esc(sel.name)+'</b> · '+({client:L('现有客户','client'),adv:L('案件对方','adverse'),rel:L('关联方','related')})[sel.t]+'<br>'+nb(sel.id).map(function(x){return ET(x.t)+'：'+esc(node(x.id).name);}).join(' · ')+'</div>':'')+'</section>'
 +'<section class="cw-log"><h2>'+L('决定记录','Decision log')+'</h2>'+(S.log.length?S.log.slice().reverse().map(function(l){return '<div class="cw-li '+l.dec+'"><b>'+({clear:L('立案','Opened'),waiver:L('豁免立案','Opened (waiver)'),decline:L('拒绝','Declined')})[l.dec]+'</b> <span data-noi18n>'+esc(l.client)+' vs '+esc(l.adv)+'</span><small data-noi18n>'+esc(l.at)+' · '+esc(l.note)+'</small></div>';}).join(''):'<p class="cw-tip">'+L('还没有决定','No decisions yet')+'</p>')+'<div class="cw-btns"><button class="cw-b o" data-act="csv">'+L('导出记录 CSV','Export log CSV')+'</button><button class="cw-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('input',function(e){ var m={qc:'client',qa:'adv',qr:'rel'}[e.target.id]; if(m){ S.q[m]=e.target.value; S.res=null;var old=document.querySelector('.cw-res');if(old){old.className='cw-res';old.querySelector('b').textContent=L('输入已变更，请重新检查','Inputs changed — check again');old.querySelectorAll('[data-dec]').forEach(function(b){b.disabled=true;});}save(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-sel],[data-dec]'); if(!b) return; var d=b.dataset;
 if(d.sel){ S.sel=S.sel===d.sel?null:d.sel; }
 else if(d.act==='run'){ if(!S.q.client.trim()||!S.q.adv.trim()){ PX.toast(L('客户和对方都要填写','Enter both the client and an adverse party')); return; } S.res=check(); }
 else if(d.dec){ var note=($('#note').value||'').trim(), R=S.res;if(!R){PX.toast(L('输入已变更，请重新检查','Inputs changed — run the check again'));return;}
  if(!note){ PX.toast(L('请写决定理由','Write the reason')); return; }
  if(d.dec==='clear'&&R.worst!=='green'){ PX.toast(L('有命中记录，不能直接立案，请选择豁免或拒绝','There are hits — choose waiver or decline')); return; }
  if(d.dec==='waiver'&&!$('#wv').checked){ PX.toast(L('豁免立案需要双方书面同意','A waiver needs both clients’ written consent')); return; }
  if(d.dec==='waiver'&&R.hits.some(function(h){return h.lvl==='red'&&h.sim===1&&h.role==='adv';})){ PX.toast(L('对方就是现有客户，按本所规则不可豁免','Adverse party is an existing client — not waivable under firm rules')); return; }
  S.log.push({dec:d.dec,client:S.q.client,adv:S.q.adv,worst:R.worst,hits:R.hits.length,note:note,at:new Date().toLocaleString()});
  if(d.dec!=='decline'){ var x=10+Math.random()*80, y=12+Math.random()*76, id=PX.uid('n'); S.nodes.push({id:id,name:S.q.client,t:'client',x:x,y:y}); S.q.adv.split(/[,，、]/).map(function(s){return s.trim();}).filter(Boolean).forEach(function(a){ var aid=PX.uid('n'); S.nodes.push({id:aid,name:a,t:'adv',x:Math.min(92,x+8),y:Math.min(90,y+10)}); S.edges.push([id,aid,'adv']); }); }
  S.res=null; PX.toast(L('已记录决定','Decision logged')); }
 else if(d.act==='csv'){ if(!S.log.length){ PX.toast(L('还没有记录','No decisions yet')); return; } PX.csv('conflictweb-log.csv',[[L('时间','Time'),L('客户','Client'),L('对方','Adverse'),L('检查结果','Result'),L('命中数','Hits'),L('决定','Decision'),L('理由','Reason')]].concat(S.log.map(function(l){return [l.at,l.client,l.adv,l.worst,l.hits,l.dec,l.note];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('关系网和记录恢复为示例。','Web and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_conflictweb_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
