/* PageCart — builds an indie game store page (itch.io-style) from a pocket game console: the screen previews the page section by section; D-pad up/down (or keyboard arrows) moves the cursor, A (or Enter) edits the section, B steps back, Select cycles four pixel palettes, Start exports a standalone HTML page. The cartridge label is a launch checklist (tagline length, tags count, 3 screenshots, price or pay-what-you-want, controls, system requirements). The game and studio are fictional; nothing is uploaded to any store. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var PAL=[['#0F380F','#306230','#8BAC0F','#9BBC0F','Pea'],['#1B1B3A','#693668','#D74E09','#F2BB05','Dusk'],['#222034','#45283C','#5FCDE4','#CBDBFC','Ice'],['#2E222F','#3E3546','#F9C22B','#FBFF86','Amber']];
var SECS=['cover','pitch','shots','tags','price','ctrl','reqs'];
var SN={cover:LL('封面','Cover'),pitch:LL('一句话','Tagline'),shots:LL('截图','Screenshots'),tags:LL('标签','Tags'),price:LL('价格','Price'),ctrl:LL('操作说明','Controls'),reqs:LL('配置要求','System reqs')};
function seed(){ return {title:'Moss & Lantern',studio:'Tiny Fern Games',pitch:'A cozy cave-crawler where your lantern is also your health bar.',shots:['Lantern puzzle','Moss garden'],tags:['cozy','puzzle','pixel-art','roguelite'],price:'5',pwyw:true,ctrl:'Arrows move · Z jump · X lantern',reqs:'',pal:0,cur:0}; }
var st=PX.store('pagecart',seed,1),S=st.s; function save(){ st.save(); }
function checks(){ return [[!!S.title.trim(),L('标题','Title')],[S.pitch.length>=20&&S.pitch.length<=80,L('一句话 20–80 字符（现 '+S.pitch.length+'）','Tagline 20–80 chars (now '+S.pitch.length+')')],[S.shots.length>=3,L('至少 3 张截图（现 '+S.shots.length+'）','3+ screenshots (now '+S.shots.length+')')],[S.tags.length>=3&&S.tags.length<=10,L('标签 3–10 个（现 '+S.tags.length+'）','3–10 tags (now '+S.tags.length+')')],[S.pwyw||+S.price>=0&&S.price!=='',L('定价或随心付','Price or pay-what-you-want')],[!!S.ctrl.trim(),L('操作说明','Controls')],[!!S.reqs.trim(),L('配置要求','System requirements')]]; }
function sec(k,p){ var on=SECS[S.cur]===k, c='class="sec'+(on?' cur':'')+'"';
 if(k==='cover') return '<div '+c+'><div class="cov" style="background:'+p[1]+';color:'+p[3]+'">'+esc(S.title||'???')+'</div><div style="margin-top:4px">by '+esc(S.studio)+'</div></div>';
 if(k==='pitch') return '<div '+c+'>&gt; '+esc(S.pitch||L('（还没写）','(empty)'))+'</div>';
 if(k==='shots') return '<div '+c+'><div class="ss">'+Array.from({length:Math.max(3,S.shots.length)},function(_,i){return i;}).map(function(i){return '<div style="background:'+(S.shots[i]?p[1]:'transparent')+';border:1px dashed '+p[2]+'">'+(S.shots[i]?esc(S.shots[i]).slice(0,14):'+')+'</div>';}).join('')+'</div></div>';
 if(k==='tags') return '<div '+c+'>'+(S.tags.length?S.tags.map(function(t){return '<span class="tg">#'+esc(t)+'</span>';}).join(''):L('无标签','no tags'))+'</div>';
 if(k==='price') return '<div '+c+'>'+(S.pwyw?L('随心付 · 建议 $','Name your price · suggested $')+esc(S.price||'0'):'$'+esc(S.price||'0'))+' (≈¥'+Math.round((+S.price||0)*7.1)+')<br>[ '+L('下载','DOWNLOAD')+' ]</div>';
 if(k==='ctrl') return '<div '+c+'>'+L('操作：','CONTROLS: ')+esc(S.ctrl||'—')+'</div>';
 return '<div '+c+'>'+L('配置：','REQS: ')+esc(S.reqs||L('（未填）','(missing)'))+'</div>'; }
function paint(){ var p=PAL[S.pal], ck=checks(), ok=ck.filter(function(x){return x[0];}).length;
 $('#app').innerHTML=PX.ribbon(L('游戏与工作室虚构；不会上传到任何商店','Fictional game and studio; nothing is uploaded to any store'))+'<div class="ip-w"><div class="ip-con"><div class="ip-bz"><div class="lb"><span><i></i> POWER</span><span>'+esc(T(SN[SECS[S.cur]]))+' '+(S.cur+1)+'/'+SECS.length+'</span></div><div class="ip-scr" id="scr" tabindex="0" role="group" aria-label="'+L('游戏页面预览：方向键选择，回车编辑','Game page preview: arrows select, Enter edits')+'" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Enter Backspace" style="background:'+p[3]+';color:'+p[0]+'">'+SECS.map(function(k){return sec(k,p);}).join('')+'</div></div><div class="ip-brand">PageCart <small style="font-size:14px">COLOR</small></div><div class="ip-ctl"><div class="ip-dp"><button class="u" data-k="up" aria-label="up">▲</button><button class="l" data-k="up" aria-label="left">◀</button><span class="c"></span><button class="r" data-k="down" aria-label="right">▶</button><button class="d" data-k="down" aria-label="down">▼</button></div><div class="ip-ab"><button data-k="b" aria-label="B">B</button><button data-k="a" aria-label="A">A</button></div></div><div class="ip-ss"><button data-k="sel"><i></i>SELECT</button><button data-k="start"><i></i>START</button></div></div>'+
 '<div class="ip-cart"><div class="ip-lbl"><h2>'+esc(S.title||'???')+'</h2><div style="font-size:14px;margin-bottom:8px">'+L('上架检查 ','Launch check ')+ok+'/'+ck.length+' · '+L('配色 ','Palette ')+p[4]+'</div>'+ck.map(function(x){return '<div class="ip-ck'+(x[0]?'':' no')+'"><b>'+(x[0]?'✓':'✗')+'</b>'+esc(x[1])+'</div>';}).join('')+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"><button class="ip-b" data-k="start">'+L('导出 HTML','Export HTML')+'</button><button class="ip-b g" data-act="md">Markdown</button><button class="ip-b g" data-act="reset">'+L('恢复','Restore')+'</button></div></div><div class="ip-hint">'+L('▲▼ 选区块 · A 编辑 · B 回到顶部 · SELECT 换配色 · START 导出。聚焦预览屏后也可使用方向键和回车。','▲▼ pick a section · A edit · B back to top · SELECT palette · START export. Focus the preview screen to use arrow keys and Enter.')+'</div></div></div>';
 var cu=document.querySelector('.sec.cur'); if(cu) cu.scrollIntoView({block:'nearest'}); }
function edit(){ var k=SECS[S.cur], f='';
 if(k==='cover') f='<label>'+L('游戏名','Game title')+'<input id="f1" maxlength="40" value="'+esc(S.title)+'"></label><label>'+L('工作室','Studio')+'<input id="f2" maxlength="40" value="'+esc(S.studio)+'"></label>';
 else if(k==='pitch') f='<label>'+L('一句话卖点（20–80 字符）','Tagline (20–80 chars)')+'<input id="f1" maxlength="120" value="'+esc(S.pitch)+'"></label>';
 else if(k==='shots') f='<label>'+L('截图说明，每行一张（最多 6）','Screenshot captions, one per line (max 6)')+'<textarea id="f1" rows="5">'+esc(S.shots.join('\n'))+'</textarea></label>';
 else if(k==='tags') f='<label>'+L('标签，逗号分隔（小写英文、数字、连字符）','Tags, comma separated (lowercase, digits, hyphen)')+'<input id="f1" value="'+esc(S.tags.join(', '))+'"></label>';
 else if(k==='price') f='<label>'+L('价格 USD','Price USD')+'<input id="f1" type="number" min="0" max="200" step="0.5" value="'+esc(S.price)+'"></label><label><input id="f2" type="checkbox" style="display:inline;width:auto"'+(S.pwyw?' checked':'')+'> '+L('随心付（价格作为建议）','Pay what you want (price is suggested)')+'</label>';
 else if(k==='ctrl') f='<label>'+L('操作说明','Controls')+'<input id="f1" maxlength="100" value="'+esc(S.ctrl)+'"></label>';
 else f='<label>'+L('配置要求','System requirements')+'<input id="f1" maxlength="100" placeholder="Windows 10 · 2 GB RAM · any GPU" value="'+esc(S.reqs)+'"></label>';
 PX.modal(L('编辑 · ','Edit · ')+esc(T(SN[k])),'<div class="ip-fm">'+f+'<p id="fE" style="color:#B91C1C;font-size:14px"></p></div>','<button class="px-btn primary" id="fOk">'+L('保存','Save')+'</button>');
 var i1=$('#f1'); i1&&i1.focus();
 $('#fOk').onclick=function(){ var v=$('#f1').value, er='';
  if(k==='cover'){ if(!v.trim()) er=L('游戏名不能为空','Title is required'); else { S.title=v.trim(); S.studio=$('#f2').value.trim()||'—'; } }
  else if(k==='pitch'){ if(v.trim().length<20||v.trim().length>80) er=L('一句话需 20–80 字符','Tagline must be 20–80 chars'); else S.pitch=v.trim(); }
  else if(k==='shots'){ var a=v.split('\n').map(function(x){return x.trim();}).filter(Boolean); if(a.length>6) er=L('最多 6 张','Max 6'); else S.shots=a; }
  else if(k==='tags'){ var tg=v.split(',').map(function(x){return x.trim();}).filter(Boolean); if(tg.some(function(x){return !/^[a-z0-9-]{2,20}$/.test(x);})) er=L('标签只能用小写英文、数字、连字符','Tags: lowercase letters, digits, hyphen'); else if(tg.length>10) er=L('最多 10 个标签','Max 10 tags'); else S.tags=tg.filter(function(x,i){return tg.indexOf(x)===i;}); }
  else if(k==='price'){ if(v===''||+v<0||+v>200) er=L('价格 0–200','Price 0–200'); else { S.price=String(+v); S.pwyw=$('#f2').checked; } }
  else if(k==='ctrl') S.ctrl=v.trim(); else S.reqs=v.trim();
  if(er){ $('#fE').textContent=er; return; } PX.close(); save(); paint(); }; }
function html(){ var p=PAL[S.pal]; return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(S.title)+'</title><style>body{margin:0;background:'+p[3]+';color:'+p[0]+';font:16px/1.6 monospace}main{max-width:760px;margin:auto;padding:24px}h1{background:'+p[1]+';color:'+p[3]+';padding:40px;text-align:center}.t{display:inline-block;border:1px solid;padding:0 6px;margin:2px}.s{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.s div{background:'+p[1]+';color:'+p[3]+';padding:30px 6px;text-align:center}</style><main><h1>'+esc(S.title)+'</h1><p>by '+esc(S.studio)+'</p><p><b>'+esc(S.pitch)+'</b></p><div class="s">'+S.shots.map(function(s){return '<div>'+esc(s)+'</div>';}).join('')+'</div><p>'+S.tags.map(function(t){return '<span class="t">#'+esc(t)+'</span>';}).join(' ')+'</p><p>'+(S.pwyw?'Name your price (suggested $'+esc(S.price)+')':'$'+esc(S.price))+'</p><p>Controls: '+esc(S.ctrl)+'</p><p>Requirements: '+esc(S.reqs)+'</p><p><small>Demo page made with PageCart. Fictional game.</small></p></main></html>'; }
function key(k){ if(PX.isModalOpen&&PX.isModalOpen()) return;
 if(k==='up') S.cur=(S.cur-1+SECS.length)%SECS.length; else if(k==='down') S.cur=(S.cur+1)%SECS.length; else if(k==='a'){ edit(); return; } else if(k==='b') S.cur=0; else if(k==='sel'){ S.pal=(S.pal+1)%PAL.length; PX.toast(L('配色：','Palette: ')+PAL[S.pal][4]); }
 else if(k==='start'){ var miss=checks().filter(function(x){return !x[0];}); if(miss.length){ PX.confirm(L('还有 '+miss.length+' 项没通过','Checklist has '+miss.length+' open items'),esc(miss.map(function(x){return x[1];}).join('；')),L('仍然导出','Export anyway'),function(){ HD.download('store-page.html',html(),'text/html'); }); return; } HD.download('store-page.html',html(),'text/html'); PX.toast(L('已导出 HTML','HTML exported')); return; }
 save(); paint(); }
document.addEventListener('keydown',function(e){
 if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||(PX.isModalOpen&&PX.isModalOpen()))return;
 if(!e.target.matches||!e.target.matches('#scr'))return;
 var m={ArrowUp:'up',ArrowLeft:'up',ArrowDown:'down',ArrowRight:'down',Enter:'a',Backspace:'b'}[e.key];
 if(m){e.preventDefault();key(m);if(!(PX.isModalOpen&&PX.isModalOpen())){var screen=$('#scr');if(screen)screen.focus();}}
});
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=e.target.closest('[data-k],[data-act]'); if(!t) return;
 if(t.dataset.k){ key(t.dataset.k); return; }
 if(t.dataset.act==='md'){ HD.download('store-page.md','# '+S.title+'\nby '+S.studio+'\n\n**'+S.pitch+'**\n\n'+S.shots.map(function(s){return '- Screenshot: '+s;}).join('\n')+'\n\nTags: '+S.tags.join(', ')+'\n\nPrice: '+(S.pwyw?'pay what you want, suggested $':'$')+S.price+'\n\nControls: '+S.ctrl+'\n\nRequirements: '+(S.reqs||'-')+'\n\n_Demo, fictional game._\n','text/markdown'); return; }
 if(t.dataset.act==='reset') PX.confirm(L('恢复演示？','Restore demo?'),L('编辑会丢失。','Edits will be lost.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); });
HD.onLang(paint); paint();
})();
