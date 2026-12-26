/* SortBin — household waste sorting, as the four coloured bins at the building's drop-off point (recyclable blue,
   hazardous red, kitchen green, residual grey). An item card waits at the top: toss it into a bin and get an
   explanation if you're wrong. "Where does this go?" looks up items, unknown words show an error with tips, and you
   can add your own city's items. Mistakes are listed for review; score, streak, drop-off hours, CSV export.
   Rules differ between cities — the list is a fictional sample based on common national categories. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var BIN=[{id:'rec',n:LL('可回收物','Recyclable'),c:'#2B6CB0'},{id:'haz',n:LL('有害垃圾','Hazardous'),c:'#C53030'},{id:'kit',n:LL('厨余垃圾','Kitchen'),c:'#2F855A'},{id:'res',n:LL('其他垃圾','Residual'),c:'#4A5568'}];
var IT=[['bat',LL('用完的干电池','Used AA battery'),'haz',LL('含重金属的电池按有害垃圾投放；很多城市的普通干电池其实算其他垃圾，以当地规定为准。','Batteries with heavy metals are hazardous; many cities now treat ordinary alkaline cells as residual — check local rules.')],
['bone',LL('大骨头','Big pork bone'),'res',LL('大骨头太硬，粉碎不了，算其他垃圾；鸡骨鱼刺等小骨头才算厨余。','Big bones are too hard to grind, so they are residual; small chicken or fish bones count as kitchen waste.')],
['tea',LL('泡过的茶叶渣','Used tea leaves'),'kit',LL('茶叶渣是易腐的，算厨余垃圾；茶包的纸袋算其他垃圾。','Tea leaves rot, so they are kitchen waste; the paper tea bag is residual.')],
['box',LL('压扁的快递纸箱','Flattened delivery box'),'rec',LL('干净的纸箱是可回收物，撕掉胶带和面单更好。','Clean cardboard is recyclable — peel off tape and the label if you can.')],
['tissue',LL('用过的纸巾','Used tissue'),'res',LL('纸巾遇水即溶，回收不了，算其他垃圾。','Tissue dissolves in water and can’t be recycled, so it is residual.')],
['pill',LL('过期的药片','Expired pills'),'haz',LL('过期药品算有害垃圾，最好连包装一起投放。','Expired medicine is hazardous; drop it with its packaging.')],
['peel',LL('西瓜皮','Watermelon rind'),'kit',LL('果皮果核都是厨余垃圾。','Peels and fruit cores are kitchen waste.')],
['bottle',LL('喝完的塑料饮料瓶','Empty plastic drink bottle'),'rec',LL('倒空、压扁后投可回收物。','Empty and flatten it, then recycle.')],
['cup',LL('外卖奶茶杯（带残渣）','Takeaway bubble-tea cup with leftovers'),'res',LL('先把残渣倒进厨余，脏污的杯子本身算其他垃圾。','Pour the leftovers into kitchen waste first; the dirty cup itself is residual.')],
['bulb',LL('坏掉的节能灯管','Broken fluorescent tube'),'haz',LL('荧光灯管含汞，算有害垃圾，小心别再打碎。','Fluorescent tubes contain mercury — hazardous; avoid breaking them further.')],
['shell',LL('榴莲壳','Durian husk'),'res',LL('榴莲壳太硬，很多城市算其他垃圾；果肉算厨余。','Durian husks are too hard and count as residual in many cities; the flesh is kitchen waste.')],
['cloth',LL('旧 T 恤','Old T-shirt'),'rec',LL('旧衣服属于可回收物，可以投进旧衣回收箱。','Old clothes are recyclable — use the textile bin.')]];
var HRS=LL('小区定时投放：早 7:00–9:00，晚 18:00–20:00（示例）','Drop-off hours: 7–9 am and 6–8 pm (sample)');
function seed(){ return {q:0,score:7,tries:9,streak:2,miss:[{k:'bone',to:'kit',t:Date.now()-864e5},{k:'cup',to:'rec',t:Date.now()-36e5}],own:[],last:null,find:'',ferr:null,err:null,draft:null}; }
var st=PX.store('sortbin',seed,1),S=st.s; function save(){ st.save(); }
function all(){ return IT.map(function(x){ return {k:x[0],n:x[1],b:x[2],why:x[3]}; }).concat(S.own.map(function(o){ return {k:o.k,n:o.n,b:o.b,why:LL('你自己添加的条目。','An item you added.'),own:1}; })); }
function nm(x){ return typeof x.n==='string'?x.n:T(x.n); }
function bn(id){ return BIN.filter(function(b){ return b.id===id; })[0]; }
function cur(){ var a=all(); return a[S.q%a.length]; }
function binSvg(b,hi){ return '<svg viewBox="0 0 120 150" class="gb-svg" aria-hidden="true"><rect x="14" y="30" width="92" height="112" rx="8" fill="'+b.c+'"/><rect x="8" y="'+(hi?10:20)+'" width="104" height="16" rx="5" fill="'+b.c+'" stroke="#1A202C" stroke-opacity=".25" transform="'+(hi?'rotate(-12 8 26)':'')+'"/><rect x="48" y="'+(hi?2:14)+'" width="24" height="8" rx="3" fill="#1A202C" opacity=".3"/><circle cx="60" cy="80" r="22" fill="#fff" opacity=".9"/><path d="'+{rec:'M50 86 l10 -18 l10 18 z',haz:'M60 66 v18 M60 90 v3',kit:'M52 88 q8 -26 16 -18 q-2 14 -16 18',res:'M50 74 h20 l-3 20 h-14 z'}[b.id]+'" stroke="'+b.c+'" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
function paint(){ var c=cur(),a=all(),fr=S.find?a.filter(function(x){ return nm(x).toLowerCase().indexOf(S.find.toLowerCase())>=0||T(x.n).toLowerCase().indexOf(S.find.toLowerCase())>=0; }):[],dr=S.draft||{},acc=S.tries?Math.round(S.score/S.tries*100):0;
 $('#app').innerHTML=PX.ribbon(L('物品清单为虚构示例；各城市分类规则不同，请以当地规定为准','The item list is a fictional sample; rules differ by city — follow your local guidance'))+'<div class="gb-wrap"><header class="gb-h"><h1>SortBin</h1><p>'+L('楼下四个桶，手里这一袋到底扔哪个','Four bins downstairs — which one does this go in?')+'</p></header>'
 +'<section class="gb-yard"><div class="gb-item"><span>'+L('手里这件','In your hand')+'</span><b>'+esc(nm(c))+'</b>'+(S.last?'<p class="gb-fb '+(S.last.ok?'ok':'no')+'" role="status">'+(S.last.n?esc(typeof S.last.n==='string'?S.last.n:T(S.last.n))+' · ':'')+(S.last.ok?L('✓ 扔对了：','✓ Right: '):L('✗ 应该是「','✗ It belongs in “')+T(bn(S.last.b).n)+L('」。','”. '))+esc(typeof S.last.why==='string'?S.last.why:T(S.last.why))+'</p>':'<p class="gb-fb">'+L('点下面的桶把它扔进去。','Tap a bin below to toss it in.')+'</p>')+'</div>'
 +'<div class="gb-bins">'+BIN.map(function(b){ return '<button class="gb-bin" data-bin="'+b.id+'" style="--c:'+b.c+'">'+binSvg(b,S.last&&S.last.b===b.id)+'<b>'+T(b.n)+'</b></button>'; }).join('')+'</div><p class="gb-hrs">'+T(HRS)+'</p></section>'
 +'<div class="gb-main"><section class="gb-card"><h2>'+L('这个扔哪？','Where does this go?')+'</h2><form id="ff" class="gb-row"><input id="fq" maxlength="20" value="'+esc(S.find)+'" placeholder="'+L('输入物品，如：纸巾','Type an item, e.g. tissue')+'" aria-label="'+L('物品','Item')+'"><button class="gb-b">'+L('查一下','Look up')+'</button></form>'
 +(S.ferr?'<p class="gb-err" role="alert">'+T(S.ferr)+'</p>':'')+(S.find&&fr.length?'<ul class="gb-res">'+fr.map(function(x){ var b=bn(x.b); return '<li><i style="background:'+b.c+'"></i><div><b>'+esc(nm(x))+'</b><span>'+esc(T(x.why))+'</span></div><em style="color:'+b.c+'">'+T(b.n)+'</em>'+(x.own?'<button class="gb-x" data-del="'+x.k+'" aria-label="'+L('删除','Delete')+'">×</button>':'')+'</li>'; }).join('')+'</ul>':'')
 +'<h3>'+L('添加本地条目','Add a local item')+'</h3><form id="af" class="gb-row"><input id="an" maxlength="20" value="'+esc(dr.n||'')+'" placeholder="'+L('物品名','Item name')+'" aria-label="'+L('物品名','Item name')+'"><select id="ab" aria-label="'+L('分类','Category')+'"><option value="">'+L('选分类','Category')+'</option>'+BIN.map(function(b){ return '<option value="'+b.id+'"'+(dr.b===b.id?' selected':'')+'>'+T(b.n)+'</option>'; }).join('')+'</select><button class="gb-b o">'+L('添加','Add')+'</button></form>'+(S.err?'<p class="gb-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="gb-card"><h2>'+L('成绩','Score')+'</h2><div class="gb-kpi"><div><b>'+S.score+'/'+S.tries+'</b><span>'+L('扔对','Correct')+'</span></div><div><b>'+acc+'%</b><span>'+L('正确率','Accuracy')+'</span></div><div><b>'+S.streak+'</b><span>'+L('连续扔对','Streak')+'</span></div></div>'
 +'<h3>'+L('错题本','Mistakes to review')+'</h3>'+(S.miss.length?'<ul class="gb-miss">'+S.miss.slice().reverse().map(function(m){ var x=a.filter(function(y){ return y.k===m.k; })[0]; if(!x) return ''; return '<li><b>'+esc(nm(x))+'</b><span>'+L('扔进了 ','You chose ')+T(bn(m.to).n)+' → '+L('应为 ','should be ')+'<em style="color:'+bn(x.b).c+'">'+T(bn(x.b).n)+'</em></span></li>'; }).join('')+'</ul><button class="gb-lk" data-act="clrmiss">'+L('清空错题本','Clear mistakes')+'</button>':'<p class="gb-empty">'+L('没有错题，继续保持。','No mistakes — keep it up.')+'</p>')+'</section></div>'
 +'<div class="gb-foot"><button class="gb-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="gb-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='ff'&&id!=='af') return; e.preventDefault();
 if(id==='ff'){ var q=$('#fq').value.trim(); S.find=q; if(!q) S.ferr=LL('请输入要查的物品','Type an item to look up'); else { var a=all(),hit=a.some(function(x){ return nm(x).toLowerCase().indexOf(q.toLowerCase())>=0; }); S.ferr=hit?null:LL('没找到这个物品。可以换个说法，或在下面按当地规定添加。','Item not found. Try another word, or add it below using your local rules.'); } }
 else { var n=$('#an').value.trim(),b=$('#ab').value; S.draft={n:n,b:b}; if(!n) S.err=LL('请输入物品名','Enter an item name'); else if(!b) S.err=LL('请选择分类','Choose a category'); else if(all().some(function(x){ return nm(x)===n; })) S.err=LL('清单里已有这个物品','That item is already on the list'); else { S.err=null; S.draft=null; S.own.push({k:PX.uid('o'),n:n,b:b}); S.find=n; S.ferr=null; PX.toast(L('已添加','Added')); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-bin],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.bin){ var c=cur(),ok=c.b===d.bin; S.tries++; if(ok){ S.score++; S.streak++; } else { S.streak=0; S.miss.push({k:c.k,to:d.bin,t:Date.now()}); } S.last={ok:ok,n:c.n,b:c.b,why:c.why}; S.q++; }
 else if(d.del){ var o=S.own.filter(function(x){ return x.k===d.del; })[0]; PX.confirm(L('删除这个条目？','Delete this item?'),esc(o.n),L('删除','Delete'),function(){ S.own=S.own.filter(function(x){ return x!==o; }); S.miss=S.miss.filter(function(m){ return m.k!==o.k; }); save(); paint(); },true); return; }
 else if(d.act==='clrmiss'){ S.miss=[]; }
 else if(d.act==='csv'){ var a=all(),rows=[[L('物品','Item'),L('正确分类','Correct bin'),L('说明','Why'),L('错题：扔进了','Mistake: chose')]]; a.forEach(function(x){ var m=S.miss.filter(function(y){ return y.k===x.k; }).map(function(y){ return T(bn(y.to).n); }).join(' / '); rows.push([nm(x),T(bn(x.b).n),T(x.why),m]); }); PX.csv('sortbin.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('成绩、错题和自定义条目回到示例。','Score, mistakes and custom items return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
