/* Prompt Deck — a team prompt library as a deck of cards: filter by suit (use case), flip a card to read its template, cast it into the tray to fill {variables} with validation and preview the assembled prompt, simulated test run, rating, version history when edited, forge new cards, export JSON / CSV. Prompts and team are fictional; the AI output is simulated. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SU={wr:[LL('文案','Copy'),'✒️','#F8D9C4'],an:[LL('分析','Analysis'),'🔭','#CFE3F5'],cs:[LL('客服','Support'),'🛡️','#D6EFD8'],dv:[LL('开发','Code'),'⚙️','#E5DAF5']};
function seed(){ var C=[
['wr','Launch email',LL('产品发布邮件','Launch email'),'Write a launch email for {product} aimed at {audience}.\nTone: {tone}. Keep it under 150 words.\nEnd with one clear call to action.',4.6,38],
['wr','Rewrite plain',LL('白话改写','Plain-language rewrite'),'Rewrite the text below for a reader with no background in {field}.\nKeep every fact. Use short sentences.\n\nText:\n{text}',4.4,21],
['an','Interview synth',LL('访谈归纳','Interview synthesis'),'You are a user researcher. From these interview notes about {topic}, list the top 3 pains with one quote each, then 2 open questions.\n\nNotes:\n{notes}',4.8,17],
['an','Competitor grid',LL('竞品对比','Competitor grid'),'Compare {product} with {competitors} on price, onboarding and integrations.\nReturn a markdown table, then a 2-line takeaway.',4.1,12],
['cs','Refund reply',LL('退款回复','Refund reply'),'Draft a reply to a customer asking for a refund on {order}.\nPolicy: {policy}.\nBe warm, do not promise anything outside the policy.',4.7,44],
['cs','Bug triage',LL('工单分级','Ticket triage'),'Classify this ticket as P1/P2/P3 and name the product area.\nExplain in one sentence.\n\nTicket:\n{ticket}',4.3,29],
['dv','Code review',LL('代码审查','Code review'),'Review this {language} diff for bugs, security and naming.\nList issues by severity. Do not rewrite the whole file.\n\n{diff}',4.5,33],
['dv','SQL explain',LL('SQL 讲解','SQL explainer'),'Explain what this SQL query returns, in plain words, then suggest one index.\n\n{sql}',4.2,15]];
 return {cards:C.map(function(c,k){return {id:'c'+k,su:c[0],nm:c[2],tp:c[3],rt:c[4],uses:c[5],v:[{n:1,d:'2026-09-'+(10+k),tp:c[3]}]};}),fl:{c2:true},cast:null,vals:{},suit:'all',q:''}; }
var st=PX.store('promptdeck',seed,2),S=st.s,U={out:''}; function save(){ st.save(); }
function vars(tp){ var m=tp.match(/\{[a-z_]+\}/g)||[]; return m.filter(function(x,i){return m.indexOf(x)===i;}).map(function(x){return x.slice(1,-1);}); }
function nm(c){ return typeof c.nm==='string'?c.nm:T(c.nm); }
function hl(tp){ return esc(tp).replace(/\{([a-z_]+)\}/g,'<i>{$1}</i>'); }
function list(){ var q=S.q.toLowerCase(); return S.cards.filter(function(c){ return (S.suit==='all'||c.su===S.suit)&&(!q||(nm(c)+' '+c.tp).toLowerCase().indexOf(q)>=0); }); }
function card(c){ var s=SU[c.su]; return '<section class="pdk-card-wrap"><button type="button" class="pdk-bt g pdk-flip" data-turn="'+c.id+'" aria-pressed="'+!!S.fl[c.id]+'">'+L('翻面：','Flip: ')+esc(nm(c))+'</button><div class="pdk-c'+(S.fl[c.id]?' fl':'')+'" data-flip="'+c.id+'"><div class="pdk-f" aria-hidden="'+!!S.fl[c.id]+'"><div class="art" style="background:'+s[2]+'">'+s[1]+'</div><h3>'+esc(nm(c))+'</h3><div class="ty">'+esc(T(s[0]))+' · v'+c.v.length+'</div><div class="st"><span>★ '+c.rt.toFixed(1)+'</span><span>'+c.uses+L(' 次',' uses')+'</span></div></div><div class="pdk-b"'+(S.fl[c.id]?'':' inert')+' aria-hidden="'+!S.fl[c.id]+'"><pre data-noi18n>'+hl(c.tp)+'</pre><div style="display:flex;gap:6px"><button class="pdk-bt" data-cast="'+c.id+'">'+L('施放','Cast')+'</button><button class="pdk-bt g" data-edit="'+c.id+'">'+L('改','Edit')+'</button><button class="pdk-bt g" data-hist="'+c.id+'">'+L('版本','History')+'</button></div></div></div></section>'; }
function filled(c){ return c.tp.replace(/\{([a-z_]+)\}/g,function(m,k){ return S.vals[k]||m; }); }
function tray(){ var c=S.cards.filter(function(x){return x.id===S.cast;})[0];
 if(!c) return '<div class="pdk-tray"><h2>'+L('施法台','Casting tray')+'</h2><p style="font-size:15px">'+L('翻开一张卡，点「施放」，在这里填变量、拼出完整提示词。','Flip a card and press “Cast” to fill its variables here and assemble the full prompt.')+'</p></div>';
 return '<div class="pdk-tray"><h2>'+L('施法台','Casting tray')+' · '+esc(nm(c))+'</h2><div class="pdk-vars">'+vars(c.tp).map(function(k){ var long=/text|notes|diff|sql|ticket/.test(k); return '<label data-noi18n>{'+k+'}'+(long?'<textarea rows="3" data-var="'+k+'">'+esc(S.vals[k]||'')+'</textarea>':'<input data-var="'+k+'" value="'+esc(S.vals[k]||'')+'">')+'</label>'; }).join('')+'</div><div class="pdk-out" id="pout" data-noi18n>'+esc(filled(c))+'</div><div class="pdk-err" id="perr"></div><div class="pdk-row"><button class="pdk-bt" data-act="copy">'+L('复制','Copy')+'</button><button class="pdk-bt" data-act="test">'+L('模拟试跑','Simulated test run')+'</button><button class="pdk-bt g" data-rate="5">★5</button><button class="pdk-bt g" data-rate="3">★3</button><button class="pdk-bt g" data-act="clear">'+L('清空变量','Clear')+'</button></div>'+(U.out?'<div class="pdk-out">'+esc(U.out)+'</div>':'')+'</div>'; }
function paint(){ var ls=list();
 $('#app').innerHTML=PX.ribbon(L('提示词与团队虚构；试跑结果为模拟，不调用 AI','Fictional prompts and team; test runs are simulated, no AI is called'))+'<div class="pdk-top"><h1>Prompt Deck</h1><input id="pq" placeholder="'+L('搜卡名或内容','Search cards')+'" value="'+esc(S.q)+'"><button class="pdk-ch'+(S.suit==='all'?' on':'')+'" data-suit="all">'+L('全部','All')+' '+S.cards.length+'</button>'+Object.keys(SU).map(function(k){return '<button class="pdk-ch'+(S.suit===k?' on':'')+'" data-suit="'+k+'">'+SU[k][1]+' '+esc(T(SU[k][0]))+'</button>';}).join('')+'<span style="flex:1"></span><button class="pdk-bt" data-act="new">+ '+L('锻造新卡','Forge card')+'</button><button class="pdk-bt g" data-act="json">JSON</button><button class="pdk-bt g" data-act="csv">CSV</button><button class="pdk-bt g" data-act="reset">'+L('恢复','Restore')+'</button></div>'+
 (ls.length?'<div class="pdk-hand">'+ls.map(card).join('')+'</div>':'<p style="padding:30px 22px;font-size:16px">'+L('牌堆里没有匹配的卡。换个关键词或花色。','No cards match. Try another word or suit.')+'</p>')+tray(); }
function form(c){ var o=c||{su:'wr',nm:'',tp:''};
 PX.modal(c?L('改写卡牌','Edit card'):L('锻造新卡','Forge a card'),'<div class="pdk-fm"><label>'+L('卡名','Name')+'<input id="cn" maxlength="30" value="'+esc(c?nm(c):'')+'"></label><label>'+L('花色','Suit')+'<select id="cs">'+Object.keys(SU).map(function(k){return '<option value="'+k+'"'+(o.su===k?' selected':'')+'>'+esc(T(SU[k][0]))+'</option>';}).join('')+'</select></label><label>'+L('模板（变量写成 {小写英文}）','Template (variables as {lowercase})')+'<textarea id="ct" rows="6">'+esc(o.tp)+'</textarea></label><p id="ce" style="color:#B91C1C;font-size:14px"></p></div>','<button class="px-btn primary" id="csave">'+L('保存','Save')+'</button>');
 $('#csave').onclick=function(){ var n=$('#cn').value.trim(),tp=$('#ct').value.trim(),er='';
  if(!n) er=L('请写卡名','Name the card'); else if(tp.length<20) er=L('模板至少 20 个字符','Template needs 20+ characters'); else if(/\{[^}]*[^a-z_}][^}]*\}/.test(tp)) er=L('变量名只能用小写英文和下划线','Variable names: lowercase letters and _ only'); else if(S.cards.some(function(x){return x!==c&&nm(x).toLowerCase()===n.toLowerCase();})) er=L('已有同名卡','A card with that name exists');
  if(er){ $('#ce').textContent=er; return; }
  if(c){ if(tp!==c.tp) c.v.push({n:c.v.length+1,d:new Date().toLocaleDateString('sv'),tp:tp}); c.nm=n; c.tp=tp; c.su=$('#cs').value; }
  else S.cards.unshift({id:PX.uid(),su:$('#cs').value,nm:n,tp:tp,rt:0,uses:0,v:[{n:1,d:new Date().toLocaleDateString('sv'),tp:tp}]});
  PX.close(); save(); paint(); PX.toast(L('已保存','Saved')); }; }
document.addEventListener('input',function(e){ if(e.target.id==='pq'){ S.q=e.target.value; var p=e.target.selectionStart; paint(); var q=$('#pq'); q.focus(); q.setSelectionRange(p,p); }
 else if(e.target.dataset.var){ S.vals[e.target.dataset.var]=e.target.value; var c=S.cards.filter(function(x){return x.id===S.cast;})[0]; $('#pout').textContent=filled(c); save(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=e.target.closest('[data-suit],[data-act],[data-cast],[data-edit],[data-hist],[data-rate],[data-turn],[data-flip]'); if(!t) return; var d=t.dataset;
 function byId(id){ return S.cards.filter(function(x){return x.id===id;})[0]; }
 if(d.suit){ S.suit=d.suit; }
 else if(d.cast){ S.cast=d.cast; U.out=''; setTimeout(function(){ var tr=document.querySelector('.pdk-tray'); tr&&tr.scrollIntoView({behavior:'smooth'}); },50); }
 else if(d.edit){ form(byId(d.edit)); return; }
 else if(d.hist){ var c=byId(d.hist); PX.modal(L('版本记录','Version history')+' · '+esc(nm(c)),c.v.slice().reverse().map(function(v){return '<div style="margin-bottom:10px"><b>v'+v.n+'</b> · '+v.d+'<pre style="white-space:pre-wrap;font-size:14px;background:#f3f4f6;padding:8px;border-radius:6px" data-noi18n>'+esc(v.tp)+'</pre></div>';}).join(''),''); return; }
 else if(d.rate){ var c2=byId(S.cast); c2.rt=Math.round(((c2.rt*c2.uses+ +d.rate)/(c2.uses+1))*10)/10; c2.uses++; PX.toast(L('已评分','Rated')); }
 else if(d.turn||d.flip){
  var flip=d.turn||d.flip,wrap=t.closest('.pdk-card-wrap'),node=wrap&&wrap.querySelector('.pdk-c');if(!node||!byId(flip))return;
  var front=node.querySelector('.pdk-f'),back=node.querySelector('.pdk-b'),toggle=wrap.querySelector('[data-turn]'),on=!S.fl[flip],returnFocus=!on&&back.contains(document.activeElement);
  // Establish the current rendered transform, then animate the same element.
  node.getBoundingClientRect();S.fl[flip]=on;node.classList.toggle('fl',on);
  front.setAttribute('aria-hidden',String(on));back.setAttribute('aria-hidden',String(!on));back.toggleAttribute('inert',!on);toggle.setAttribute('aria-pressed',String(on));
  if(d.turn||returnFocus)toggle.focus();save();return;
 }
 else if(d.act==='new'){ form(null); return; }
 else if(d.act==='clear'){ S.vals={}; U.out=''; }
 else if(d.act==='copy'||d.act==='test'){ var c3=byId(S.cast), miss=vars(c3.tp).filter(function(k){return !(S.vals[k]||'').trim();});
  if(miss.length){ $('#perr').textContent=L('还有变量没填：','Fill these first: ')+miss.map(function(k){return '{'+k+'}';}).join(' '); return; }
  if(d.act==='copy'){ PX.copy(filled(c3),function(){c3.uses++;save();paint();PX.toast(L('已复制完整提示词','Prompt copied'));});return; }
  else { c3.uses++; U.out=L('【模拟输出 · 非真实 AI】\n','[Simulated output · not real AI]\n')+L('已按「'+nm(c3)+'」模板生成 '+(3+filled(c3).length%4)+' 段草稿，长度约 '+Math.min(150,40+filled(c3).length/3|0)+' 词，语气与变量一致。真实使用时请替换为你们自己的模型接口。','Drafted '+(3+filled(c3).length%4)+' paragraphs from “'+nm(c3)+'”, about '+Math.min(150,40+filled(c3).length/3|0)+' words, matching the variables and tone. Connect your own model to use this for real.'); } }
 else if(d.act==='json'){ HD.download('prompt-deck.json',JSON.stringify(S.cards.map(function(c){return {name:nm(c),suit:c.su,template:c.tp,variables:vars(c.tp),rating:c.rt,uses:c.uses,versions:c.v.length};}),null,2),'application/json'); return; }
 else if(d.act==='csv'){ PX.csv('prompt-deck.csv',[['name','suit','variables','rating','uses','versions','template']].concat(S.cards.map(function(c){return [nm(c),T(SU[c.su][0]),vars(c.tp).join(' '),c.rt,c.uses,c.v.length,c.tp];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示牌组？','Restore demo deck?'),L('新卡与修改会删除。','New and edited cards will be removed.'),L('恢复','Restore'),function(){ S=st.reset(); U.out=''; paint(); },true); return; }
 save(); paint(); });
HD.onLang(paint); paint();
})();
