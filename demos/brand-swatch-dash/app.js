/* BrandFan — a bookkeeping firm white-labels the monthly dashboard it gives its clients: fan through a swatch deck to pick a primary and an accent colour (or type a hex), set the firm's initials and name; a contrast meter checks white text on the primary and the accent on white against WCAG AA (4.5:1) and blocks "publish" if either fails; the proof sheet on the right renders a client's dashboard (cash, receivables, profit, 6-month revenue bars) in the brand; switch between the firm's clients, publish the theme (simulated link), export the theme JSON and the clients' KPI CSV. Firm, clients and numbers are fictional; nothing is shared. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var SW=[['#0B3D91','Navy 281'],['#1F6F5C','Pine 342'],['#6B2D5C','Plum 2425'],['#C8102E','Red 186'],['#E87722','Orange 158'],['#F2C14E','Saffron 1225'],['#7FB3D5','Sky 543'],['#2E2E2E','Graphite 447'],['#8DB600','Lime 376'],['#5B4B8A','Iris 2105']];
function seed(){ return {pr:'#1F6F5C',ac:'#C8102E',pick:'pr',ini:'LB',nm:'Ledger & Bean',cl:'c1',pub:'',cls:[{id:'c1',n:'Moss Café',k:[48200,12600,8900],m:[31,34,29,38,41,44]},{id:'c2',n:'Ridge Physio',k:[91500,30400,15800],m:[52,55,58,54,60,63]},{id:'c3',n:'Pixel Print Co.',k:[12300,8800,-2100],m:[22,19,24,18,17,21]}]}; }
var st=PX.store('brandfan',seed,1),S=st.s; function save(){ st.save(); }
function lum(h){ var c=[1,3,5].map(function(i){ var v=parseInt(h.substr(i,2),16)/255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*c[0]+.7152*c[1]+.0722*c[2]; }
function cr(a,b){ var x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
function money(n){ return (n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US'); }
function renderPage(){ var c1=cr('#FFFFFF',S.pr), c2=cr(S.ac,'#FFFFFF'), ok1=c1>=4.5, ok2=c2>=3, cl=S.cls.filter(function(x){return x.id===S.cl;})[0], cur=S[S.pick];
 var fan=SW.map(function(s,i){ var ang=-54+i*12; return '<div class="bl'+(s[0]===cur?' on':'')+'" data-sw="'+s[0]+'" style="transform:rotate('+ang+'deg);z-index:'+(i+1)+'"><div class="c" style="background:'+s[0]+'"></div><div class="t">'+s[1]+'<br>'+s[0]+'</div></div>'; }).join('');
 var mx=Math.max.apply(null,cl.m);
 $('#app').innerHTML=PX.ribbon(L('记账公司、客户和数字均为虚构；发布链接为模拟，不会分享给任何人','Fictional firm, clients and numbers; the publish link is simulated and nothing is shared'))+'<div class="bf-w"><div class="bf-h"><h1>BrandFan</h1><span>'+L('记账公司白标仪表盘 · 色卡打样','White-label client dashboard · swatch proof')+'</span><span style="flex:1"></span>'+(S.pub?'<span style="font-size:14px">'+L('已发布 ','Published ')+esc(S.pub)+'</span>':'')+'</div>'
 +'<div><div class="bf-tg"><button class="bf-t'+(S.pick==='pr'?' on':'')+'" data-pk="pr">'+L('主色','Primary')+' <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:'+S.pr+'"></span></button><button class="bf-t'+(S.pick==='ac'?' on':'')+'" data-pk="ac">'+L('强调色','Accent')+' <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:'+S.ac+'"></span></button></div><div class="bf-fan">'+fan+'<span class="bf-rv"></span></div>'
 +'<div class="bf-cm"><b>'+L('对比度检查（WCAG AA）','Contrast check (WCAG AA)')+'</b><div>'+L('主色上的白字 ','White on primary ')+c1.toFixed(2)+':1 '+(ok1?'✓':'✗ '+L('需 ≥ 4.5','needs ≥ 4.5'))+'</div><div class="bar"><i style="width:'+Math.min(100,c1/7*100)+'%;background:'+(ok1?'#2E7D32':'#C62828')+'"></i></div><div>'+L('白底上的强调色（图形） ','Accent on white (graphics) ')+c2.toFixed(2)+':1 '+(ok2?'✓':'✗ '+L('需 ≥ 3','needs ≥ 3'))+'</div><div class="bar"><i style="width:'+Math.min(100,c2/7*100)+'%;background:'+(ok2?'#2E7D32':'#C62828')+'"></i></div></div>'
 +'<div class="bf-p"><h2>'+L('品牌','Brand')+'</h2><div class="bf-row"><input id="hex" value="'+cur+'" style="width:100px"><button class="bf-b o" data-act="hex">'+L('用这个色值','Use hex')+'</button></div><div class="bf-row"><input id="ini" value="'+esc(S.ini)+'" style="width:60px"><input id="nm" value="'+esc(S.nm)+'" style="flex:1;min-width:140px"><button class="bf-b o" data-act="nm">'+L('保存','Save')+'</button></div><div class="bf-row"><button class="bf-b" data-act="pub">'+L('发布主题（模拟）','Publish theme (simulated)')+'</button><button class="bf-b o" data-act="json">JSON</button><button class="bf-b o" data-act="csv">CSV</button><button class="bf-b o" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div></div>'
 +'<div><div class="bf-pf"><div class="bf-pl"><span>'+L('打样 · ','PROOF · ')+esc(cl.n)+'</span><span>'+S.pr+' / '+S.ac+'</span></div><div class="cd-top" style="background:'+S.pr+';color:#fff"><span class="cd-lg" style="background:#fff;color:'+S.pr+'">'+esc(S.ini)+'</span><b data-noi18n>'+esc(S.nm)+'</b><span style="flex:1"></span><span style="font-size:14px">'+L('月度报告 · ','Monthly report · ')+esc(cl.n)+'</span></div><div class="cd-b"><div class="cd-k">'+[[L('现金余额','Cash'),cl.k[0]],[L('应收账款','Receivables'),cl.k[1]],[L('本月利润','Profit this month'),cl.k[2]]].map(function(x,i){return '<div style="'+(i===2?'border-color:'+S.ac:'')+'"><small>'+x[0]+'</small><b style="color:'+(x[1]<0?'#C62828':'#1D1D1F')+'">'+money(x[1])+'</b><small>≈¥'+Math.round(x[1]*7.1).toLocaleString('en-US')+'</small></div>';}).join('')+'</div><div class="cd-bars">'+cl.m.map(function(v,i){return '<i title="'+v+'k" style="height:'+Math.round(v/mx*100)+'%;background:'+(i===5?S.ac:S.pr)+';opacity:'+(i===5?1:.75)+'"></i>';}).join('')+'</div><small>'+L('近 6 个月营收（千美元），最后一根为本月','Revenue, last 6 months ($k); last bar is this month')+'</small></div></div>'
 +'<div class="bf-p"><h2>'+L('客户','Clients')+'</h2>'+S.cls.map(function(x){return '<button class="bf-cl'+(x.id===S.cl?' on':'')+'" data-cl="'+x.id+'"><span data-noi18n>'+esc(x.n)+'</span><span>'+money(x.k[2])+'</span></button>';}).join('')+'</div></div></div>'; }
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-sw],[data-pk],[data-cl],[data-act]'); if(!b) return; var d=b.dataset;
 if(d.sw){ S[S.pick]=d.sw; S.pub=''; }
 else if(d.pk) S.pick=d.pk;
 else if(d.cl) S.cl=d.cl;
 else if(d.act==='hex'){ var h=$('#hex').value.trim(); if(/^#?[0-9a-fA-F]{6}$/.test(h)){ S[S.pick]=(h[0]==='#'?h:'#'+h).toUpperCase(); S.pub=''; } else { PX.toast(L('色值格式如 #1F6F5C','Hex like #1F6F5C')); return; } }
 else if(d.act==='nm'){ var i=$('#ini').value.trim(), n=$('#nm').value.trim(); if(!/^[A-Za-z]{1,3}$/.test(i)){ PX.toast(L('缩写 1–3 个字母','Initials: 1–3 letters')); return; } if(n.length<2||n.length>40){ PX.toast(L('公司名 2–40 字','Firm name 2–40 characters')); return; } S.ini=i.toUpperCase(); S.nm=n; S.pub=''; }
 else if(d.act==='pub'){ if(cr('#FFFFFF',S.pr)<4.5||cr(S.ac,'#FFFFFF')<3){ PX.toast(L('对比度不达标，不能发布','Contrast check failed — can’t publish')); return; } S.pub='dash.example/'+S.ini.toLowerCase()+'-'+Math.random().toString(36).slice(2,6); PX.toast(L('已生成模拟链接（未分享）','Simulated link created (not shared)')); }
 else if(d.act==='json'){ HD.download('brandfan-theme.json',JSON.stringify({firm:S.nm,initials:S.ini,primary:S.pr,accent:S.ac,contrast:{whiteOnPrimary:+cr('#FFFFFF',S.pr).toFixed(2),accentOnWhite:+cr(S.ac,'#FFFFFF').toFixed(2)},note:'demo, fictional'},null,1)+'\n','application/json'); return; }
 else if(d.act==='csv'){ PX.csv('brandfan-clients.csv',[['client','cash_usd','receivables_usd','profit_usd','profit_cny_approx','rev_6m_k']].concat(S.cls.map(function(x){return [x.n,x.k[0],x.k[1],x.k[2],Math.round(x.k[2]*7.1),x.m.join(' ')];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('品牌设置会恢复。','Brand settings will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'.bl[data-sw]',attr:'data-sw',name:function(el){var hex=el.getAttribute('data-sw'),sw=SW.filter(function(x){return x[0]===hex;})[0];return L('选择','Choose')+' '+(S.pick==='pr'?L('主色','primary colour'):L('强调色','accent colour'))+' · '+sw[1]+' '+hex;},selected:function(el){return el.getAttribute('data-sw')===S[S.pick];}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});

 if(previous){var def=cardActions[previous.index],target=Array.prototype.find.call(document.querySelectorAll(def.selector),function(card){return card.getAttribute(def.attr)===previous.value;});if(target&&target.getAttribute('role')==='button')target.focus({preventScroll:true});else if(def.fallback){var fallback=document.querySelector(def.fallback);if(fallback)fallback.focus();}}
}
document.addEventListener('keydown',function(e){
 if(e.target.closest('.hd-bar,.hd-panel,.px-modal,button,input,select,textarea,a,[contenteditable="true"]'))return;
 if(e.key!=='Enter'&&e.key!==' ')return;
 var card=null;cardActions.some(function(def){card=e.target.closest(def.selector);return card&&card.getAttribute('role')==='button';});
 if(!card||card.getAttribute('role')!=='button')return;
 e.preventDefault();if(e.repeat)return;
 card.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
});
HD.onLang(paint); paint();
})();
