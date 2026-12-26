/* Facade — a shop theme customiser where the theme is the shop's front. The awning carries the brand colour, the sign the heading font and shop name, the door the button colour, and the shop windows are the homepage sections (banner, products, reviews, newsletter) — reorder them with up/down buttons or hide one. Every text/background pair is checked against the WCAG 4.5:1 contrast ratio and a failing pair is flagged on the facade itself. Switch between street (desktop) and phone width, start from three presets, and export the result as CSS variables or a theme.json snippet. Fictional shop; nothing is installed on a real site. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var FONTS=[['Lora','HD Lora'],['Space Grotesk','HD Space Grotesk'],['Oswald','HD Oswald'],['Cormorant Garamond','HD Cormorant Garamond'],['Plus Jakarta Sans','HD Plus Jakarta Sans']];
var SEC=['banner','products','reviews','news'];
function SN(k){ return {banner:L('橱窗大图','Banner'),products:L('商品陈列','Products'),reviews:L('顾客评价','Reviews'),news:L('订阅邮件','Newsletter')}[k]; }
var PRE={bakery:{name:{zh:'麦芽烘焙',en:'Malt Bakery'},brand:'#B4532A',bg:'#FFF8F0',ink:'#3A2A20',btn:'#2F5D50',btnInk:'#FFFFFF',font:0},tea:{name:{zh:'青山茶铺',en:'Green Hill Tea'},brand:'#3F6B4A',bg:'#F4F1E8',ink:'#24302A',btn:'#C9A227',btnInk:'#FFFFFF',font:3},bike:{name:{zh:'快轮单车',en:'Swift Cycles'},brand:'#1F3B73',bg:'#F2F5FA',ink:'#111827',btn:'#F97316',btnInk:'#111827',font:2}};
function seed(){ var p=PRE.tea; return {pre:'tea',name:p.name,brand:p.brand,bg:p.bg,ink:p.ink,btn:p.btn,btnInk:p.btnInk,font:p.font,order:SEC.slice(),hide:{},view:'d',err:null}; }
var st=PX.store('facade',seed,1),S=st.s; function save(){ st.save(); }
function lum(h){ h=h.replace('#',''); var c=[0,2,4].map(function(i){ var v=parseInt(h.substr(i,2),16)/255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*c[0]+.7152*c[1]+.0722*c[2]; }
function ratio(a,b){ var x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
function pairs(){ return [['body',L('正文 / 背景','Text / background'),S.ink,S.bg],['sign',L('招牌字 / 雨棚','Sign text / awning'),'#FFFFFF',S.brand],['door',L('按钮字 / 按钮','Button text / button'),S.btnInk,S.btn]].map(function(p){ var r=ratio(p[2],p[3]); return {k:p[0],n:p[1],r:r,ok:r>=4.5}; }); }
function errText(){ return {name:L('店名为 1–16 个字','Shop name must be 1–16 characters'),hex:L('颜色要是 #RRGGBB 格式','Colours must be #RRGGBB')}[S.err]||''; }
function win(k){ var c='';
 if(k==='banner') c='<div class="fc-ban" style="background:'+S.brand+'"><b style="color:#fff">'+L('秋季新品','Autumn arrivals')+'</b></div>';
 else if(k==='products') c='<div class="fc-pr">'+[1,2,3].map(function(i){return '<span><i style="background:'+S.brand+';opacity:'+(0.35+i*0.2)+'"></i>'+L('商品 '+i,'Item '+i)+'</span>';}).join('')+'</div>';
 else if(k==='reviews') c='<p class="fc-rv">★★★★★ '+L('“包装很用心，回购第三次。”','“Lovely packaging, my third order.”')+'</p>';
 else c='<div class="fc-nw"><span>'+L('邮箱','Email')+'</span><em style="background:'+S.btn+';color:'+S.btnInk+'">'+L('订阅','Subscribe')+'</em></div>';
 return '<div class="fc-win"><small>'+SN(k)+'</small>'+c+'</div>'; }
function paint(){ var P=pairs(),bad=P.filter(function(p){return !p.ok;}),F=FONTS[S.font],vis=S.order.filter(function(k){return !S.hide[k];});
 var facade='<div class="fc-street '+S.view+'"><div class="fc-shop" style="background:'+S.bg+';color:'+S.ink+'"><div class="fc-awn" style="--b:'+S.brand+'"></div><div class="fc-sign" style="background:'+S.brand+';font-family:\''+F[1]+'\',var(--zh-serif,serif)">'+PX.esc(tx(S.name))+(P[1].ok?'':'<em class="fc-warn">'+L('对比度不足','Low contrast')+'</em>')+'</div>'
  +'<div class="fc-body"><div class="fc-wins">'+(vis.length?vis.map(win).join(''):'<p class="fc-emptyw">'+L('橱窗全被隐藏了。','Every window is hidden.')+'</p>')+'</div><div class="fc-doorw"><div class="fc-door" style="background:'+S.btn+';color:'+S.btnInk+'">'+L('进店逛逛','Shop now')+'</div>'+(P[2].ok?'':'<em class="fc-warn">'+L('按钮对比度不足','Low button contrast')+'</em>')+'</div></div>'
  +'<p class="fc-txt">'+L('欢迎光临，营业时间 9:00–19:00。','Welcome in, open 9:00–19:00.')+(P[0].ok?'':' <em class="fc-warn">'+L('正文对比度不足','Low text contrast')+'</em>')+'</p></div><div class="fc-pave"></div></div>';
 var col=function(id,lab,v){ return '<label class="fc-col">'+lab+'<span><input type="color" id="'+id+'c" value="'+v+'" aria-label="'+lab+'"><input id="'+id+'" value="'+v+'" maxlength="7" spellcheck="false" aria-label="'+lab+' HEX"></span></label>'; };
 $('#app').innerHTML=PX.ribbon(L('演示：店铺虚构，只生成主题代码，不会安装到任何网站','Demo: fictional shop; only theme code is generated, nothing is installed on a site'))
 +'<div class="fc-w"><header><h1>Facade</h1><span>'+L('店铺主题定制：主题就是店门面','A shop theme customiser where the theme is the shopfront')+'</span><div class="fc-seg" role="group" aria-label="'+L('预览宽度','Preview width')+'"><button data-view="d" aria-pressed="'+(S.view==='d')+'">'+L('街景（桌面）','Street (desktop)')+'</button><button data-view="m" aria-pressed="'+(S.view==='m')+'">'+L('手机','Phone')+'</button></div></header>'
 +'<div class="fc-g"><section class="fc-prev">'+facade+'<div class="fc-chk">'+P.map(function(p){ return '<span class="'+(p.ok?'ok':'bad')+'">'+p.n+' <b>'+p.r.toFixed(2)+':1</b> '+(p.ok?'✓':L('✗ 需 ≥ 4.5','✗ needs ≥ 4.5'))+'</span>'; }).join('')+'</div></section>'
 +'<aside class="fc-panel"><h2>'+L('预设','Presets')+'</h2><div class="fc-pre">'+Object.keys(PRE).map(function(k){ return '<button class="fc-b o'+(S.pre===k?' on':'')+'" data-pre="'+k+'"><i style="background:'+PRE[k].brand+'"></i>'+tx(PRE[k].name)+'</button>'; }).join('')+'</div>'
 +'<h2>'+L('招牌','Sign')+'</h2><label class="fc-l">'+L('店名','Shop name')+'<input id="fN" maxlength="20" value="'+PX.esc(tx(S.name))+'"></label><label class="fc-l">'+L('招牌字体（标题字体）','Sign font (heading font)')+'<select id="fF">'+FONTS.map(function(f,i){return '<option value="'+i+'"'+(i===S.font?' selected':'')+'>'+f[0]+'</option>';}).join('')+'</select></label>'
 +'<h2>'+L('颜色','Colours')+'</h2>'+col('kBrand',L('雨棚 / 品牌色','Awning / brand'),S.brand)+col('kBg',L('墙面 / 背景','Wall / background'),S.bg)+col('kInk',L('正文字','Body text'),S.ink)+col('kBtn',L('门 / 按钮','Door / button'),S.btn)+col('kBtnInk',L('按钮字','Button text'),S.btnInk)
 +(S.err?'<p class="fc-err" role="alert">'+errText()+'</p>':'')+'<button class="fc-b" data-act="apply">'+L('应用','Apply')+'</button>'
 +'<h2>'+L('橱窗顺序（首页区块）','Window order (homepage sections)')+'</h2><ol class="fc-ord">'+S.order.map(function(k,i){ return '<li class="'+(S.hide[k]?'off':'')+'"><span>'+SN(k)+'</span><button class="fc-b o sm" data-up="'+i+'"'+(i?'':' disabled')+' aria-label="'+L('上移 ','Move up ')+SN(k)+'">↑</button><button class="fc-b o sm" data-dn="'+i+'"'+(i<S.order.length-1?'':' disabled')+' aria-label="'+L('下移 ','Move down ')+SN(k)+'">↓</button><button class="fc-b o sm" data-hide="'+k+'" aria-pressed="'+!!S.hide[k]+'">'+(S.hide[k]?L('显示','Show'):L('隐藏','Hide'))+'</button></li>'; }).join('')+'</ol>'
 +'<h2>'+L('导出','Export')+'</h2><div class="fc-btns"><button class="fc-b o" data-act="css">'+L('CSS 变量','CSS variables')+'</button><button class="fc-b o" data-act="json">theme.json</button><button class="fc-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'+(bad.length?'<p class="fc-mut">'+L('还有 '+bad.length+' 组颜色对比度不足，导出的文件里会写上提醒。',bad.length+' colour pair(s) fail contrast; the export will include a warning.')+'</p>':'')+'</aside></div></div>'; }
function H(v){ return /^#[0-9a-fA-F]{6}$/.test(v); }
function css(){ var F=FONTS[S.font],w=pairs().filter(function(p){return !p.ok;}); return (w.length?'/* '+L('提醒：','Warning: ')+w.map(function(p){return p.n+' '+p.r.toFixed(2)+':1';}).join('; ')+' */\n':'')+':root{\n  --shop-brand:'+S.brand+';\n  --shop-bg:'+S.bg+';\n  --shop-ink:'+S.ink+';\n  --shop-button:'+S.btn+';\n  --shop-button-ink:'+S.btnInk+';\n  --shop-heading-font:"'+F[0]+'",serif;\n}\n/* '+L('首页区块顺序：','Homepage sections: ')+S.order.filter(function(k){return !S.hide[k];}).join(', ')+' */\n'; }
function json(){var sectionOrder=S.order.filter(function(k){return !S.hide[k];});return JSON.stringify({$schema:'https://schemas.wp.org/trunk/theme.json',version:3,settings:{color:{palette:[{name:'Brand',slug:'brand',color:S.brand},{name:'Base',slug:'base',color:S.bg},{name:'Contrast',slug:'contrast',color:S.ink},{name:'Button',slug:'button',color:S.btn},{name:'Button text',slug:'button-ink',color:S.btnInk}]},typography:{fontFamilies:[{name:FONTS[S.font][0],slug:'heading',fontFamily:'"'+FONTS[S.font][0]+'", serif'}]},custom:{facade:{shopName:tx(S.name),sectionOrder:sectionOrder,contrastWarnings:pairs().filter(function(p){return !p.ok;}).map(function(p){return p.n+' '+p.r.toFixed(2)+':1';})}}},styles:{color:{background:S.bg,text:S.ink},elements:{heading:{typography:{fontFamily:'var:preset|font-family|heading'}},button:{color:{background:S.btn,text:S.btnInk}}}}},null,2);}

document.addEventListener('input',function(ev){ var t=ev.target; if(t.type==='color'){ var h=document.getElementById(t.id.slice(0,-1)); if(h) h.value=t.value; } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-pre],[data-up],[data-dn],[data-hide],[data-view]'); if(!b||b.disabled) return; var d=b.dataset,o=S.order; S.err=null;
 if(d.view){ S.view=d.view; }
 else if(d.pre){ var p=PRE[d.pre]; S.pre=d.pre; S.name=p.name; S.brand=p.brand; S.bg=p.bg; S.ink=p.ink; S.btn=p.btn; S.btnInk=p.btnInk; S.font=p.font; }
 else if(d.up!=null){ var i=+d.up; o.splice(i-1,0,o.splice(i,1)[0]); }
 else if(d.dn!=null){ var j=+d.dn; o.splice(j+1,0,o.splice(j,1)[0]); }
 else if(d.hide){ S.hide[d.hide]=S.hide[d.hide]?0:1; }
 else if(d.act==='apply'){ var n=$('#fN').value.trim(),v={brand:$('#kBrand').value.trim(),bg:$('#kBg').value.trim(),ink:$('#kInk').value.trim(),btn:$('#kBtn').value.trim(),btnInk:$('#kBtnInk').value.trim()};
  if(!n||n.length>16) S.err='name'; else if(!Object.keys(v).every(function(k){return H(v[k]);})) S.err='hex'; else { if(n!==tx(S.name)) S.name=n; Object.keys(v).forEach(function(k){ S[k]=v[k].toUpperCase(); }); S.font=+$('#fF').value; S.pre=''; PX.toast(L('已应用到门面','Applied to the facade')); } }
 else if(d.act==='css'){ HD.download('facade-theme.css',css(),'text/css'); return; }
 else if(d.act==='json'){ HD.download('theme.json',json(),'application/json'); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('门面回到“青山茶铺”预设。','The facade returns to the Green Hill Tea preset.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
