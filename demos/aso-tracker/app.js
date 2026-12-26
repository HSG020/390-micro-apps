/* ShotRank — App Store optimisation workspace for an indie app: edit the store screenshot set like a design tool (caption, subtitle, background, device position) for variant A and B, export the current artboard as PNG, run a simulated A/B test on conversion, and track keyword ranks over 30 days with add/remove and CSV. App, ranks and conversion numbers are fictional; no store is contacted. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var BG=['#0EA5E9','#6366F1','#F43F5E','#10B981','#F59E0B','#0F172A','#8B5CF6'];
function fr(h,s,bg,top){ return {h:h,s:s,bg:bg,top:!!top}; }
function seed(){ function hist(base,vol,trend){ var a=[],v=base; for(var i=0;i<30;i++){ v=Math.max(1,Math.round(v+trend+Math.sin(i*1.7+base)*vol)); a.push(v); } return a; }
 return {v:'A',cur:0,sets:{A:[fr(LL('三秒记一笔','Log a coffee in 3 seconds'),LL('最快的记账','The fastest expense tracker'),'#0EA5E9'),fr(LL('自动分好类','Sorted for you'),LL('拍小票自动识别（模拟）','Snap a receipt (simulated)'),'#6366F1'),fr(LL('月底不慌','No month-end panic'),LL('预算提醒','Budget alerts'),'#10B981',1)],
  B:[fr(LL('省下第一个一千','Save your first ¥1,000'),LL('看清钱花在哪','See where it goes'),'#F43F5E'),fr(LL('自动分好类','Sorted for you'),LL('拍小票自动识别（模拟）','Snap a receipt (simulated)'),'#0F172A'),fr(LL('月底不慌','No month-end panic'),LL('预算提醒','Budget alerts'),'#F59E0B',1)]},
  ab:null,kw:[{k:'expense tracker',h:hist(38,3,-.6)},{k:'budget app',h:hist(64,4,-.2)},{k:'receipt scanner',h:hist(21,2,.15)},{k:'money diary',h:hist(9,1.2,-.1)}]}; }
var st=PX.store('shotrank',seed,1),S=st.s,U={err:''}; function save(){ st.save(); }
function set(){ return S.sets[S.v]; } function cur(){ return set()[S.cur]||set()[0]; }
function mini(f,i){ return '<div class="sr-th'+(i===S.cur?' on':'')+'" data-fr="'+i+'" role="button" tabindex="0" aria-pressed="'+(i===S.cur)+'" aria-label="'+esc(L('方案 '+S.v+'，第 '+(i+1)+' 张：','Set '+S.v+', frame '+(i+1)+': ')+T(f.h))+'"><div class="mini" style="background:'+f.bg+'">'+esc(T(f.h))+'</div>'+(i+1)+'</div>'; }
function art(f){ return '<div class="sr-art'+(f.top?' top':'')+'" id="art" style="background:'+f.bg+';--a:'+f.bg+'"><h2 data-noi18n>'+esc(T(f.h))+'</h2><p data-noi18n>'+esc(T(f.s))+'</p><div class="sr-dev"><div class="sr-scr"><i></i><i></i><i></i><i></i><i></i></div></div></div>'; }
function score(set){ var s=0; set.forEach(function(f,i){ var h=T(f.h); s+=(i===0?3:1)*(/\d/.test(h)?1.4:1)*(h.length<=22?1.2:.8)*(f.bg==='#0F172A'?.9:1); }); return s; }
function runAB(){ var a=score(S.sets.A), b=score(S.sets.B), n=9000, ca=.031*(a/(a+b))*2, cb=.031*(b/(a+b))*2; var xa=Math.round(n*ca), xb=Math.round(n*cb), p1=xa/n, p2=xb/n, pp=(xa+xb)/(2*n), se=Math.sqrt(pp*(1-pp)*2/n), z=se?Math.abs(p1-p2)/se:0;
 S.ab={n:n,a:xa,b:xb,z:Math.round(z*100)/100,at:Date.now()}; }
function spark(h){ var mx=Math.max.apply(null,h), mn=Math.min.apply(null,h); return '<svg width="70" height="22" viewBox="0 0 70 22" aria-hidden="true"><path d="'+h.map(function(v,i){return (i?'L':'M')+(i/29*70).toFixed(1)+' '+(2+(v-mn)/((mx-mn)||1)*18).toFixed(1);}).join(' ')+'" fill="none" stroke="#38BDF8" stroke-width="1.6"/></svg>'; }
function paint(){var focused=document.activeElement, focusAttr=focused&&focused.hasAttribute('data-bg')?'data-bg':'data-fr', focusId=focused&&focused.matches('[data-fr],[data-bg]')?focused.getAttribute(focusAttr):null, focusTag=focused&&focused.tagName;  var f=cur(), ab=S.ab;
 $('#app').innerHTML=PX.ribbon(L('应用、排名与转化均为模拟数据，不连接应用商店','App, ranks and conversion are simulated; no app store is contacted'))+'<div class="sr-tb"><h1>ShotRank</h1><span style="font-size:14px;color:#B5B8C0">'+L('应用：Penny Diary 记账','App: Penny Diary')+'</span><span class="sp"></span><div class="sr-seg">'+['A','B'].map(function(k){return '<button class="'+(S.v===k?'on':'')+'" data-v="'+k+'">'+L('方案 ','Set ')+k+'</button>';}).join('')+'</div><button class="sr-b" data-act="dup">'+L('A 复制到 B','Copy A → B')+'</button><button class="sr-b p" data-act="png">'+L('导出 PNG','Export PNG')+'</button><button class="sr-b r" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div>'+
 '<div class="sr-ws"><div class="sr-fs">'+set().map(mini).join('')+(set().length<6?'<button class="sr-b" data-act="addf">'+L('＋ 加一张','＋ Add')+'</button>':'')+'</div><div class="sr-cv">'+art(f)+'</div>'+
 '<div class="sr-in"><h3>'+L('第 '+(S.cur+1)+' 张 · 方案 '+S.v,'Frame '+(S.cur+1)+' · Set '+S.v)+'</h3>'+(U.err?'<div class="sr-err">'+U.err+'</div>':'')+'<label class="sr-f">'+L('主标题（建议 ≤ 22 字符）','Headline (≤ 22 chars works best)')+'<input id="fh" maxlength="40" value="'+esc(T(f.h))+'"></label><label class="sr-f">'+L('副标题','Subtitle')+'<input id="fs" maxlength="40" value="'+esc(T(f.s))+'"></label><div class="sr-f">'+L('背景','Background')+'<div class="sr-sw">'+BG.map(function(c){return '<span class="'+(f.bg===c?'on':'')+'" style="background:'+c+'" data-bg="'+c+'" role="button" tabindex="0" aria-pressed="'+(f.bg===c)+'" aria-label="'+L('背景色 ','Background colour ')+c+'"></span>';}).join('')+'</div></div><label class="sr-f">'+L('手机位置','Device position')+'<select id="ft"><option value="0"'+(f.top?'':' selected')+'>'+L('标题在上','Caption on top')+'</option><option value="1"'+(f.top?' selected':'')+'>'+L('标题在下','Caption at bottom')+'</option></select></label>'+(set().length>1?'<button class="sr-b r" data-act="delf">'+L('删除这张','Delete frame')+'</button>':'')+
 '<h3>'+L('A/B 测试（模拟）','A/B test (simulated)')+'</h3>'+(ab?'<div class="sr-ab"><div class="'+(ab.a>ab.b&&ab.z>=1.96?'win':'')+'">A<b>'+(ab.a/ab.n*100).toFixed(2)+'%</b>'+ab.a+' / '+ab.n+'</div><div class="'+(ab.b>ab.a&&ab.z>=1.96?'win':'')+'">B<b>'+(ab.b/ab.n*100).toFixed(2)+'%</b>'+ab.b+' / '+ab.n+'</div></div><p>'+(ab.z>=1.96?L('差异显著（z='+ab.z+'），可以采用胜出方案。','Significant (z='+ab.z+') — ship the winner.'):L('差异不显著（z='+ab.z+'），再跑一段时间或拉大差别。','Not significant (z='+ab.z+') — run longer or make bolder changes.'))+'</p>':'<p style="color:#B5B8C0">'+L('还没跑过。首图标题带数字、更短，通常转化更好。','Not run yet. Shorter first-frame headlines with a number tend to convert better.')+'</p>')+'<button class="sr-b p" data-act="ab">'+L('跑 7 天测试','Run 7-day test')+'</button>'+
 '<h3>'+L('关键词排名 · 30 天','Keyword ranks · 30 days')+'</h3>'+(S.kw.length?S.kw.map(function(k,i){ var h=k.h, d=h[h.length-8]-h[h.length-1]; return '<div class="sr-kw"><span data-noi18n>'+esc(k.k)+'</span>'+spark(h)+'<span class="r '+(d>0?'up':d<0?'dn':'')+'">#'+h[h.length-1]+'</span><button class="sr-x" data-delk="'+i+'" aria-label="'+L('删除','Remove')+'">×</button></div>'; }).join(''):'<p style="color:#B5B8C0">'+L('没有追踪的关键词。','No keywords tracked.')+'</p>')+'<label class="sr-f" style="margin-top:8px">'+L('添加关键词','Add keyword')+'<input id="nk" maxlength="30" placeholder="spending log"></label><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="sr-b" data-act="addk">'+L('追踪','Track')+'</button><button class="sr-b" data-act="csv">'+L('排名 CSV','Ranks CSV')+'</button></div></div></div>';  if(focusId!=null){var next=Array.from(document.querySelectorAll('[data-fr],[data-bg]')).filter(function(el){return el.tagName===focusTag&&el.getAttribute(focusAttr)===focusId;})[0];if(next)next.focus({preventScroll:true});}}
function upd(k,v){ var f=cur(); f[k]=v; S.ab=null; save(); }
document.addEventListener('input',function(e){ var id=e.target.id; if(id==='fh'||id==='fs'){ var v=e.target.value; if(id==='fh'&&!v.trim()){ U.err=L('主标题不能为空','Headline can\u2019t be empty'); var ee=$('.sr-err'); if(!ee) { paint(); $('#fh').focus(); } return; } U.err=''; upd(id==='fh'?'h':'s',v); var a=$('#art'); a.outerHTML=art(cur()); var th=document.querySelector('.sr-th.on .mini'); if(th){th.textContent=T(cur().h);th.parentElement.setAttribute('aria-label',L('方案 '+S.v+'，第 '+(S.cur+1)+' 张：','Set '+S.v+', frame '+(S.cur+1)+': ')+T(cur().h));} var er=$('.sr-err'); if(er) er.remove(); } });
document.addEventListener('change',function(e){ if(e.target.id==='ft'){ upd('top',e.target.value==='1'); paint(); } });
document.addEventListener('keydown',function(e){var t=e.target.closest('[data-fr],[data-bg]');if(!t||e.target!==t||t.closest('.hd-bar,.hd-panel,.px-modal')||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();if(!e.repeat)t.dispatchEvent(new MouseEvent('click',{bubbles:true}));});
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel')) return; var t=e.target.closest('[data-v],[data-fr],[data-bg],[data-act],[data-delk]'); if(!t) return; var d=t.dataset;
 if(d.v){ S.v=d.v; S.cur=Math.min(S.cur,set().length-1); U.err=''; }
 else if(d.fr!=null){ S.cur=+d.fr; U.err=''; }
 else if(d.bg){ upd('bg',d.bg); }
 else if(d.delk!=null){ S.kw.splice(+d.delk,1); }
 else if(d.act==='addf'){S.ab=null; set().push(fr(L('新卖点','New benefit'),L('一句话说明','One-line detail'),BG[set().length%BG.length])); S.cur=set().length-1; }
 else if(d.act==='delf'){S.ab=null; set().splice(S.cur,1); S.cur=Math.max(0,S.cur-1); }
 else if(d.act==='dup'){ S.sets.B=JSON.parse(JSON.stringify(S.sets.A)); S.v='B'; S.cur=Math.min(S.cur,S.sets.B.length-1);S.ab=null; PX.toast(L('已把 A 复制到 B，改 B 来做对比','Copied A to B — now tweak B')); }
 else if(d.act==='ab'){ runAB(); PX.toast(L('模拟测试完成','Simulated test finished')); }
 else if(d.act==='addk'){ var k=$('#nk').value.trim().toLowerCase(); if(!k){ PX.toast(L('请输入关键词','Enter a keyword')); return; } if(S.kw.some(function(x){return x.k===k;})){ PX.toast(L('已在追踪','Already tracked')); return; } var base=20+(k.length*7)%80, h=[]; for(var i=0;i<30;i++) h.push(Math.max(1,Math.round(base-i*.3+Math.sin(i+k.length)*3))); S.kw.push({k:k,h:h}); }
 else if(d.act==='csv'){ if(!S.kw.length){ PX.toast(L('没有关键词','No keywords')); return; } var hd=['keyword']; for(var j=29;j>=0;j--) hd.push('d-'+j); PX.csv('shotrank-keyword-ranks.csv',[hd].concat(S.kw.map(function(x){return [x.k].concat(x.h);}))); return; }
 else if(d.act==='png'){ png(); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示数据？','Restore demo data?'),L('截图方案、测试结果和关键词都会恢复。','Screenshot sets, test results and keywords will reset.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
function wrap(x,text,width){
 var out=[];
 String(text).split(/\r\n?|\n/).forEach(function(paragraph){
  if(!paragraph.trim())return;
  var cjk=/[\u4e00-\u9fff]/.test(paragraph),tokens=cjk?Array.from(paragraph):paragraph.trim().split(/\s+/),line='';
  tokens.forEach(function(token){
   var next=line+(cjk||!line?'':' ')+token;
   if(line&&x.measureText(next).width>width){out.push(line);line='';}
   if(x.measureText(token).width>width){
    Array.from(token).forEach(function(ch){if(line&&x.measureText(line+ch).width>width){out.push(line);line='';}line+=ch;});
   }else line+=(cjk||!line?'':' ')+token;
  });
  if(line)out.push(line);
 });
 return out;
}
function captionBlock(x,text,font,size){
 x.font=font;
 var lines=wrap(x,text,1050),ascent=0,descent=0;
 function metric(m,actual,fontBox,fallback){return Number.isFinite(m[actual])?Math.max(0,m[actual]):Number.isFinite(m[fontBox])?Math.max(0,m[fontBox]):fallback;}
 lines.forEach(function(line){var m=x.measureText(line);ascent=Math.max(ascent,metric(m,'actualBoundingBoxAscent','fontBoundingBoxAscent',size));descent=Math.max(descent,metric(m,'actualBoundingBoxDescent','fontBoundingBoxDescent',size*.25));});
 var step=Math.max(size*1.2,ascent+descent+size*.2);
 return {font:font,lines:lines,ascent:ascent,step:step,height:lines.length?ascent+descent+(lines.length-1)*step:0};
}
function png(){
 var f=cur(),W=1242,H=2688,c=document.createElement('canvas'),filename='shotrank-'+S.v+'-'+(S.cur+1)+'.png';c.width=W;c.height=H;
 var x=c.getContext('2d');if(!x){PX.toast(L('浏览器无法创建画布','Canvas unavailable'));return;}
 x.textAlign='center';x.textBaseline='alphabetic';
 var title=captionBlock(x,T(f.h),'700 100px "HD Unbounded", sans-serif',100),subtitle=captionBlock(x,T(f.s),'56px "HD Inter", sans-serif',56);
 // Place the phone outside measured glyph bounds, not outside text baselines.
 var between=title.lines.length&&subtitle.lines.length?32:0,height=title.height+between+subtitle.height,margin=100,gap=80;
 var textTop=f.top?H-margin-height:margin,dx=110,dw=W-220,dy=f.top?margin:textTop+height+gap,phoneBottom=f.top?textTop-gap:H-margin,dh=phoneBottom-dy;
 if(dh<600){PX.toast(L('文字太长，缩短后再导出','Text is too long; shorten it before exporting'));return;}
 x.fillStyle=f.bg;x.fillRect(0,0,W,H);
 function draw(block,top,alpha){x.font=block.font;x.fillStyle='#fff';x.globalAlpha=alpha;block.lines.forEach(function(line,i){x.fillText(line,W/2,top+block.ascent+i*block.step);});}
 draw(title,textTop,1);draw(subtitle,textTop+title.height+between,.85);x.globalAlpha=1;
 x.fillStyle='#0B1220';x.fillRect(dx,dy,dw,dh);x.fillStyle='#F8FAFC';x.fillRect(dx+26,dy+26,dw-52,dh-52);
 var yy=dy+84,scale=Math.min(1,(dh-144)/926);
 for(var i=0;i<5;i++){x.fillStyle=(i===1||i===3)?f.bg:'#E2E8F0';var hh=(i===3?330:116)*scale;x.fillRect(dx+68,yy,(dw-136)*(i===1?.7:1),hh);yy+=hh+33*scale;}
 c.toBlob(function(blob){if(!blob){PX.toast(L('PNG 导出失败，请重试','PNG export failed; retry'));return;}var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},2000);PX.toast(L('已导出 1242×2688 PNG','Exported 1242×2688 PNG'));},'image/png');
}
HD.onLang(paint); paint();
})();
