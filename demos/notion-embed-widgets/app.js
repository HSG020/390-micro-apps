/* FridgeKit — Notion embed widgets as fridge magnets. The fridge door holds your widgets (countdown, goal progress,
   world clock, habit tracker, focus timer, chart, quote, year progress), each a magnet rendered live. Tap one to edit
   it in the side panel; the magnet tray is the widget library. Each widget has an embed link that really renders on
   its own (?embed=1&c=…) for Notion's /embed block, plus a 3-step how-to. Duplicate, delete, simulated view counts,
   JSON export and CSV. No Notion account is connected; data is fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var KIND={count:{n:LL('倒计时','Countdown'),ic:'⏳'},goal:{n:LL('目标进度','Goal progress'),ic:'🎯'},clock:{n:LL('世界时钟','World clock'),ic:'🕐'},habit:{n:LL('习惯打卡','Habit tracker'),ic:'✅'},focus:{n:LL('专注计时','Focus timer'),ic:'🍅'},chart:{n:LL('数据图表','Chart'),ic:'📊'},quote:{n:LL('每日一句','Daily quote'),ic:'💬'},year:{n:LL('年度进度','Year progress'),ic:'📅'}};
var MAG=['#F7D046','#F28C8C','#8CC7F2','#9DDB9D','#C7A2F2','#F2B27A','#FFFFFF','#7ED3C7'];
function seed(){ return {view:'door',sel:'w1',err:null,
 w:[{id:'w1',k:'count',t:LL('新品发布倒计时','Launch countdown'),c:MAG[0],o:{date:'2026-12-31',done:LL('已经开始啦！','It’s live!')},views:1280},
 {id:'w2',k:'goal',t:LL('2026 阅读目标','2026 reading goal'),c:MAG[2],o:{cur:17,max:30,unit:LL('本','books'),style:'bar'},views:640},
 {id:'w3',k:'clock',t:LL('上海','Shanghai'),c:MAG[6],o:{tz:'Asia/Shanghai',sec:1},views:310},
 {id:'w4',k:'habit',t:LL('晨间习惯','Morning habits'),c:MAG[3],o:{items:LL('早起,运动,阅读,喝水','Early rise,Exercise,Read,Water'),ticks:{}},views:205},
 {id:'w5',k:'chart',t:LL('订阅收入图','Subscription revenue'),c:MAG[4],o:{data:'Jan,32\nFeb,41\nMar,38\nApr,52\nMay,61\nJun,74',pre:'$'},views:98},
 {id:'w6',k:'quote',t:LL('每日一句','Quote of the day'),c:MAG[1],o:{lines:LL('慢慢来，比较快。\n先完成，再完美。\n今天的努力是明天的底气。','Slow is smooth, smooth is fast.\nDone beats perfect.\nToday’s effort is tomorrow’s confidence.')},views:77}]}; }
var st=PX.store('fridgekit',seed,1),S=st.s; function save(){ st.save(); }
var ERR={t:LL('标题需 1–20 个字','Title must be 1–20 characters'),date:LL('日期格式不对','Invalid date'),tz:LL('时区无效','Invalid time zone'),num:LL('当前值和目标需为 0–100000，目标大于 0','Current and target must be 0–100000, target above 0'),items:LL('至少保留一项，最多 6 项','Keep 1–6 items'),data:LL('没有可用数据：每行「标签,数值」','No usable data: one “label,value” per line'),lines:LL('请至少填一句','Add at least one line')};
function err(k){ return S.err&&k.split(' ').indexOf(S.err)>=0?'<p class="fk-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function W(id){ return S.w.filter(function(x){ return x.id===id; })[0]; }
function val(v){ return v&&typeof v==='object'&&'zh' in v?T(v):v; }
function localDay(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function today(){ return PX.today(); }
function weekDays(){ var a=[],d=new Date(); d.setDate(d.getDate()-6); for(var i=0;i<7;i++){ a.push(localDay(d)); d.setDate(d.getDate()+1); } return a; }
function body(x){ var o=x.o;
 if(x.k==='count'){ var ms=new Date(o.date+'T00:00:00')-Date.now(); if(isNaN(ms)) return '<p class="fk-big">–</p>'; if(ms<=0) return '<p class="fk-big">'+esc(val(o.done))+'</p>'; var d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4); return '<div class="fk-cd"><span><b>'+d+'</b>'+L('天','d')+'</span><span><b>'+h+'</b>'+L('时','h')+'</span><span><b>'+m+'</b>'+L('分','m')+'</span></div><small>→ '+esc(o.date)+'</small>'; }
 if(x.k==='goal'){ var p=Math.min(100,Math.round(o.cur/o.max*100)); return o.style==='ring'?'<svg class="fk-ring" viewBox="0 0 80 80"><circle cx="40" cy="40" r="32" fill="none" stroke="#0001" stroke-width="10"/><circle cx="40" cy="40" r="32" fill="none" stroke="#2B2B2B" stroke-width="10" stroke-dasharray="'+(2.01*p)+' 201" transform="rotate(-90 40 40)"/><text x="40" y="46" text-anchor="middle" font-size="18" font-weight="800">'+p+'%</text></svg><small>'+o.cur+' / '+o.max+' '+esc(val(o.unit))+'</small>':'<div class="fk-bar"><i style="width:'+p+'%"></i></div><small>'+o.cur+' / '+o.max+' '+esc(val(o.unit))+' · '+p+'%</small>'; }
 if(x.k==='clock'){ var t; try{ t=new Date().toLocaleTimeString(L('zh-CN','en-GB'),{timeZone:o.tz,hour:'2-digit',minute:'2-digit',second:o.sec?'2-digit':undefined}); }catch(e){ t='–'; } return '<p class="fk-big fk-clk">'+t+'</p><small>'+esc(o.tz)+'</small>'; }
 if(x.k==='habit'){ var it=val(o.items).split(',').map(function(s){ return s.trim(); }).filter(Boolean).slice(0,6),wd=weekDays(),done=0; var rows=it.map(function(h,i){ return '<tr><th>'+esc(h)+'</th>'+wd.map(function(d){ var on=!!o.ticks[i+'|'+d]; if(on&&d===today()) done++; return '<td><button class="fk-tk" data-tick="'+x.id+'|'+i+'|'+d+'" aria-pressed="'+on+'" aria-label="'+esc(h)+' '+d+'">'+(on?'✓':'')+'</button></td>'; }).join('')+'</tr>'; }).join(''); return '<div class="fk-hw"><table class="fk-ht">'+rows+'</table></div><small>'+L('今天完成 ','Done today ')+done+'/'+it.length+'</small>'; }
 if(x.k==='focus'){ var f=FT[x.id]||{left:o.work*60,run:false,brk:false}; return '<p class="fk-big fk-clk">'+String(Math.floor(f.left/60)).padStart(2,'0')+':'+String(f.left%60).padStart(2,'0')+'</p><small>'+(f.brk?L('休息一下','Break time'):L('专注','Focus'))+'</small><div class="fk-row"><button class="fk-b s" data-ft="'+x.id+'">'+(f.run?L('暂停','Pause'):L('开始','Start'))+'</button><button class="fk-b s o" data-fr="'+x.id+'">'+L('重置','Reset')+'</button></div>'; }
 if(x.k==='chart'){ var rows2=parse(o.data); if(!rows2.length) return '<p class="fk-err">'+T(ERR.data)+'</p>'; var mx=Math.max.apply(null,rows2.map(function(r){ return r[1]; }))||1; return '<div class="fk-ch">'+rows2.map(function(r){ return '<div><span style="height:'+(r[1]/mx*100)+'%" title="'+esc(o.pre||'')+r[1]+'"></span><small>'+esc(r[0])+'</small></div>'; }).join('')+'</div><small>'+L('最新 ','Latest ')+esc(o.pre||'')+rows2[rows2.length-1][1]+'</small>'; }
 if(x.k==='quote'){ var ls=val(o.lines).split('\n').filter(function(s){ return s.trim(); }); var i=Math.floor(Date.now()/864e5)%Math.max(1,ls.length); return '<p class="fk-q">“'+esc(ls[i]||'')+'”</p>'; }
 if(x.k==='year'){ var n=new Date(),y0=new Date(n.getFullYear(),0,1),y1=new Date(n.getFullYear()+1,0,1),p2=Math.floor((n-y0)/(y1-y0)*100); return '<div class="fk-bar"><i style="width:'+p2+'%"></i></div><small>'+n.getFullYear()+' · '+p2+'%</small>'; }
 return ''; }
function parse(s){ return String(s||'').split('\n').map(function(l){ var p=l.split(','); return [p[0]&&p[0].trim(),parseFloat(p[1])]; }).filter(function(r){ return r[0]&&isFinite(r[1]); }).slice(0,12); }
var FT={};
function magnet(x,i){ return '<div class="fk-mag'+(S.sel===x.id?' sel':'')+'" data-w="'+x.id+'" style="--c:'+x.c+';--r:'+((i%3)-1)*1.5+'deg"><button class="fk-pick" data-sel="'+x.id+'" aria-label="'+L('编辑 ','Edit ')+esc(val(x.t))+'"></button><span class="fk-pin"></span><h3>'+KIND[x.k].ic+' '+esc(val(x.t))+'</h3><div class="fk-body">'+body(x)+'</div></div>'; }
function embedURL(x){ var c=btoa(unescape(encodeURIComponent(JSON.stringify({k:x.k,t:val(x.t),c:x.c,o:flat(x.o)})))); return location.href.split('?')[0].split('#')[0]+'?embed=1&c='+encodeURIComponent(c)+'&app=1&noexplain=1'; }
function flat(o){ var r={}; for(var k in o) r[k]=val(o[k]); return r; }
function editor(){ var x=W(S.sel); if(!x) return '<section class="fk-card"><h2>'+L('点冰箱上的一块磁贴','Tap a magnet on the fridge')+'</h2><p class="fk-note">'+L('或者从下面的磁贴盒里拿一块新的。','Or take a new one from the magnet tray below.')+'</p></section>'; var o=x.o,f='';
 function inp(id,lb,v,ml){ return '<label>'+lb+'<input id="'+id+'" value="'+esc(v)+'" maxlength="'+(ml||40)+'"></label>'; }
 if(x.k==='count') f=inp('oDate',L('日期（YYYY-MM-DD）','Date (YYYY-MM-DD)'),o.date,10)+inp('oDone',L('到期后显示','Shown when reached'),val(o.done),20);
 else if(x.k==='goal') f='<div class="fk-row">'+inp('oCur',L('当前','Current'),o.cur,6)+inp('oMax',L('目标','Target'),o.max,6)+inp('oUnit',L('单位','Unit'),val(o.unit),8)+'</div><label>'+L('样式','Style')+'<select id="oStyle"><option value="bar"'+(o.style==='bar'?' selected':'')+'>'+L('进度条','Bar')+'</option><option value="ring"'+(o.style==='ring'?' selected':'')+'>'+L('圆环','Ring')+'</option></select></label>';
 else if(x.k==='clock') f=inp('oTz',L('时区（如 Europe/London）','Time zone (e.g. Europe/London)'),o.tz,40)+'<label class="fk-ck"><input type="checkbox" id="oSec"'+(o.sec?' checked':'')+'> '+L('显示秒','Show seconds')+'</label>';
 else if(x.k==='habit') f=inp('oItems',L('习惯（逗号分隔，最多 6 个）','Habits (comma-separated, up to 6)'),val(o.items),60)+'<p class="fk-note">'+L('打卡记录保存在访问者自己的浏览器里。','Ticks are saved in each visitor’s own browser.')+'</p>';
 else if(x.k==='focus') f='<div class="fk-row">'+inp('oWork',L('专注分钟','Focus minutes'),o.work,3)+inp('oRest',L('休息分钟','Break minutes'),o.rest,3)+'</div>';
 else if(x.k==='chart') f=inp('oPre',L('数值前缀','Value prefix'),o.pre||'',3)+'<label>'+L('数据（每行：标签,数值；可从 Notion 表格复制）','Data (one “label,value” per line; paste from a Notion table)')+'<textarea id="oData" rows="5" maxlength="400">'+esc(o.data)+'</textarea></label>';
 else if(x.k==='quote') f='<label>'+L('句子（每行一句）','Lines (one per line)')+'<textarea id="oLines" rows="4" maxlength="400">'+esc(val(o.lines))+'</textarea></label>';
 return '<form id="fkE" class="fk-card"><h2>'+L('编辑磁贴','Edit magnet')+' · '+T(KIND[x.k].n)+'</h2>'+inp('oT',L('标题','Title'),val(x.t),20)+f+'<div class="fk-sw">'+MAG.map(function(c){ return '<button type="button" data-col="'+c+'" style="background:'+c+'" aria-pressed="'+(x.c===c)+'" aria-label="'+c+'"></button>'; }).join('')+'</div>'+err('t date tz num items data lines')+'<div class="fk-row"><button class="fk-b">'+L('保存','Save')+'</button><button type="button" class="fk-b o" data-dup="'+x.id+'">'+L('复制一份','Duplicate')+'</button><button type="button" class="fk-lk" data-del="'+x.id+'">'+L('删除','Delete')+'</button></div>'
 +'<div class="fk-emb"><b>'+L('嵌入链接','Embed link')+'</b><input id="emb" readonly value="'+esc(embedURL(x))+'" aria-label="'+L('嵌入链接','Embed link')+'"><div class="fk-row"><button type="button" class="fk-b o" data-copy="1">'+L('复制','Copy')+'</button><a class="fk-lk" href="'+esc(embedURL(x))+'" target="_blank" rel="noopener">'+L('单独打开预览','Open preview')+'</a></div><small>'+L('累计展示 ','Total views ')+x.views+L(' 次（模拟）',' (simulated)')+'</small></div></form>'; }
function tray(){ return '<section class="fk-card"><h2>'+L('磁贴盒 · 组件库','Magnet tray · library')+'</h2><p class="fk-note">'+L('8 种常用 Notion 小组件，拿一块贴到冰箱上。','Eight common Notion widgets — stick one on the fridge.')+'</p><div class="fk-tray">'+Object.keys(KIND).map(function(k,i){ return '<button class="fk-tm" data-new="'+k+'" style="--c:'+MAG[i]+'"><span>'+KIND[k].ic+'</span>'+T(KIND[k].n)+'</button>'; }).join('')+'</div></section>'; }
function how(){ return '<section class="fk-card"><h2>'+L('三步放进 Notion','Into Notion in three steps')+'</h2><ol class="fk-how"><li><b>'+L('1. 复制链接','1. Copy the link')+'</b> '+L('在冰箱上调好磁贴，点「复制」。','Tune the magnet on the fridge and press Copy.')+'</li><li><b>'+L('2. 在 Notion 输入 /embed','2. Type /embed in Notion')+'</b> '+L('选择「Embed」块，粘贴链接，回车。','Choose the Embed block, paste and press Enter.')+'</li><li><b>'+L('3. 拖动调整大小','3. Drag to resize')+'</b> '+L('改设置后重新粘贴新链接。','After changing settings, paste the new link.')+'</li></ol><p class="fk-note">'+L('演示说明：不需要登录，也不会读取你的 Notion 数据；展示次数为模拟数字。','Demo note: no login, and none of your Notion data is read; view counts are simulated.')+'</p></section>'; }
function door(){ return '<div class="fk-main"><section class="fk-fridge" aria-label="'+L('冰箱门','Fridge door')+'"><div class="fk-handle"></div><div class="fk-door">'+(S.w.length?S.w.map(magnet).join(''):'<p class="fk-empty">'+L('冰箱门上空空的。从磁贴盒拿一块吧。','The fridge door is bare. Take a magnet from the tray.')+'</p>')+'</div></section><div class="fk-col">'+editor()+'</div></div>'+tray(); }
function paint(){ var tabs=[['door',L('冰箱门','Fridge')],['how',L('嵌入教程','How to embed')]];
 $('#app').innerHTML=PX.ribbon(L('不连接 Notion 账号，展示次数为模拟','No Notion account connected; view counts simulated'))+'<div class="fk-wrap"><header class="fk-h"><div><h1>FridgeKit</h1><p>'+L('把 Notion 小组件做成冰箱贴，调好就能嵌进页面','Notion widgets as fridge magnets — tune one, then embed it')+'</p></div><nav class="fk-nav">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='how'?how():door())+'<div class="fk-foot"><button class="fk-b o" data-act="json">'+L('导出 JSON','Export JSON')+'</button><button class="fk-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="fk-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
/* standalone embed mode */
var qs=new URLSearchParams(location.search);
if(qs.get('embed')==='1'){ try{ var cfg=JSON.parse(decodeURIComponent(escape(atob(qs.get('c'))))); if(!KIND[cfg.k]||!cfg.o||!/^#[0-9a-f]{6}$/i.test(cfg.c)) throw 0; if(cfg.k==='habit') cfg.o.ticks=JSON.parse(localStorage.getItem('fk-ticks-'+qs.get('c'))||'{}'); var x0={id:'e',k:cfg.k,t:cfg.t,c:cfg.c,o:cfg.o};
  document.body.classList.add('fk-embed'); var draw=function(){ $('#app').innerHTML='<div class="fk-solo">'+magnet(x0,1)+'</div>'; }; S={sel:null,w:[x0]}; draw(); setInterval(function(){ if(cfg.k==='clock'||cfg.k==='count'||cfg.k==='focus') draw(); },1000);
  document.addEventListener('click',function(ev){ var b=ev.target.closest('[data-tick],[data-ft],[data-fr]'); if(!b) return; act(b.dataset,x0); if(cfg.k==='habit') localStorage.setItem('fk-ticks-'+qs.get('c'),JSON.stringify(x0.o.ticks)); draw(); }); }catch(e){ $('#app').innerHTML='<p class="fk-err" style="padding:20px">'+L('链接无效','Invalid link')+'</p>'; } return; }
function act(d,x){ if(d.tick){ var p=d.tick.split('|'),k=p[1]+'|'+p[2]; if(x.o.ticks[k]) delete x.o.ticks[k]; else x.o.ticks[k]=1; }
 else if(d.ft){ var f=FT[d.ft]||(FT[d.ft]={left:x.o.work*60,run:false,brk:false}); f.run=!f.run; if(f.run&&!f.iv) f.iv=setInterval(function(){ if(!f.run) return; f.left--; if(f.left<=0){ f.brk=!f.brk; f.left=(f.brk?x.o.rest:x.o.work)*60; PX.toast(f.brk?L('休息一下','Take a break'):L('开始专注','Back to focus')); } var el=document.querySelector('[data-ft="'+d.ft+'"]'); if(el) (S.w?paint2():0); },1000); }
 else if(d.fr){ var g=FT[d.fr]; if(g){ clearInterval(g.iv); } FT[d.fr]={left:x.o.work*60,run:false,brk:false}; } }
function paint2(){ if(qs.get('embed')==='1') return; (S.w||[]).forEach(function(x){ if(x.k==='clock'||x.k==='count'||x.k==='focus'){ var el=document.querySelector('.fk-mag[data-w="'+x.id+'"] .fk-body'); if(el) el.innerHTML=body(x); } }); }
setInterval(function(){ if(S.view==='door'&&S.w.some(function(x){ return x.k==='clock'||x.k==='count'; })) paint2(); },1000);
document.addEventListener('submit',function(e){ e.preventDefault(); S.err=null; var x=W(S.sel),o=x.o,v=function(id){ return ($('#'+id)||{}).value; },t=(v('oT')||'').trim();
 if(Array.from(t).length<1||Array.from(t).length>20){ S.err='t'; save(); paint(); return; }
 if(x.k==='count'){ var dt=v('oDate').trim(); if(!/^\d{4}-\d{2}-\d{2}$/.test(dt)||isNaN(new Date(dt))||new Date(dt+'T00:00:00Z').toISOString().slice(0,10)!==dt) S.err='date'; else { o.date=dt; var dn=v('oDone').trim()||'✓'; o.done=LL(dn,dn); } }
 else if(x.k==='goal'){ var c=v('oCur').trim(),m=v('oMax').trim(); if(!/^\d{1,6}$/.test(c)||!/^\d{1,6}$/.test(m)||+m<1||+c>100000||+m>100000) S.err='num'; else { o.cur=+c; o.max=+m; var u=v('oUnit').trim(); o.unit=LL(u,u); o.style=v('oStyle'); } }
 else if(x.k==='clock'){ var tz=v('oTz').trim(); try{ new Date().toLocaleTimeString('en',{timeZone:tz}); o.tz=tz; o.sec=$('#oSec').checked?1:0; }catch(er){ S.err='tz'; } }
 else if(x.k==='habit'){ var its=v('oItems').split(',').map(function(s){ return s.trim(); }).filter(Boolean); if(!its.length||its.length>6) S.err='items'; else { var j=its.join(','); o.items=LL(j,j); } }
 else if(x.k==='focus'){ var w=v('oWork').trim(),r=v('oRest').trim(); if(!/^\d{1,3}$/.test(w)||!/^\d{1,3}$/.test(r)||+w<1||+r<1||+w>180||+r>60) S.err='num'; else { o.work=+w; o.rest=+r; if(FT[x.id])clearInterval(FT[x.id].iv); delete FT[x.id]; } }
 else if(x.k==='chart'){ if(!parse(v('oData')).length) S.err='data'; else { o.data=v('oData'); o.pre=v('oPre').trim().slice(0,3); } }
 else if(x.k==='quote'){ var ls=v('oLines').trim(); if(!ls) S.err='lines'; else o.lines=LL(ls,ls); }
 if(!S.err){ x.t=LL(t,t); PX.toast(L('已保存，嵌入链接已更新','Saved — embed link updated')); }
 save(); paint(); });
function liveEditor(){var original=W(S.sel);if(!original||!$('#fkE'))return;var x=JSON.parse(JSON.stringify(original)),o=x.o,get=function(id){return $('#'+id)?$('#'+id).value:'';};x.t=get('oT').trim();if(!x.t)return;
 if(x.k==='count'){var date=get('oDate');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||isNaN(new Date(date))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)return;o.date=date;o.done=get('oDone');}
 else if(x.k==='goal'){var c=+get('oCur'),m=+get('oMax');if(!Number.isFinite(c)||!Number.isFinite(m)||c<0||m<=0||c>100000||m>100000)return;o.cur=c;o.max=m;o.unit=get('oUnit');o.style=get('oStyle');}
 else if(x.k==='clock'){try{new Date().toLocaleTimeString('en',{timeZone:get('oTz')});}catch(e){return;}o.tz=get('oTz');o.sec=$('#oSec').checked?1:0;}
 else if(x.k==='habit'){var items=get('oItems').split(',').map(function(s){return s.trim();}).filter(Boolean);if(!items.length||items.length>6)return;o.items=items.join(',');}
 else if(x.k==='quote'){if(!get('oLines').trim())return;o.lines=get('oLines');}
 else if(x.k==='chart'){if(!parse(get('oData')).length)return;o.data=get('oData');o.pre=get('oPre');}
 else if(x.k==='focus'){if(+get('oWork')<1||+get('oRest')<1)return;o.work=+get('oWork');o.rest=+get('oRest');}
 var el=$('.fk-mag[data-w="'+x.id+'"]');if(el){el.querySelector('h3').textContent=KIND[x.k].ic+' '+x.t;el.querySelector('.fk-body').innerHTML=body(x);}$('#emb').value=embedURL(x);var a=$('.fk-emb a');if(a)a.href=embedURL(x);
}
document.addEventListener('input',function(e){if(e.target.closest('#fkE')&&e.target.id!=='emb')liveEditor();});
document.addEventListener('change',function(e){if(e.target.closest('#fkE')&&e.target.id!=='emb')liveEditor();});
var DEF={count:function(){ return {date:'2027-01-01',done:LL('到啦！','Here!')}; },goal:function(){ return {cur:0,max:10,unit:LL('次','times'),style:'ring'}; },clock:function(){ return {tz:'Europe/London',sec:0}; },habit:function(){ return {items:LL('喝水,散步','Water,Walk'),ticks:{}}; },focus:function(){ return {work:25,rest:5}; },chart:function(){ return {data:'A,3\nB,5\nC,4',pre:''}; },quote:function(){ return {lines:LL('今天也要好好的。','Be kind to yourself today.')}; },year:function(){ return {}; }};
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-view],[data-act],[data-sel],[data-new],[data-dup],[data-del],[data-col],[data-copy],[data-tick],[data-ft],[data-fr]'); if(!b||b.disabled) return; var d=b.dataset; S.err=null;
 if(d.view) S.view=d.view; else if(d.sel) S.sel=d.sel;
 else if(d.tick){ var x=W(d.tick.split('|')[0]); act(d,x); }
 else if(d.ft||d.fr){ act(d,W(d.ft||d.fr)); }
 else if(d.new){ var id=PX.uid('w'); S.w.push({id:id,k:d.new,t:KIND[d.new].n,c:MAG[S.w.length%8],o:DEF[d.new](),views:0}); S.sel=id; PX.toast(L('已贴上，调整后复制嵌入链接','Stuck on — tune it, then copy the embed link')); }
 else if(d.dup){ var y=W(d.dup),c=JSON.parse(JSON.stringify(y)); c.id=PX.uid('w'); c.views=0; c.t=LL((y.t.zh||val(y.t))+' 副本',(y.t.en||val(y.t))+' copy'); S.w.push(c); S.sel=c.id; }
 else if(d.del){ PX.confirm(L('删除磁贴？','Delete magnet?'),L('已经嵌入 Notion 的旧链接仍可显示（设置在链接里），但这里不再能编辑。','Links already embedded in Notion keep working (settings live in the link), but you can’t edit them here.'),L('删除','Delete'),function(){ if(FT[d.del])clearInterval(FT[d.del].iv);delete FT[d.del];S.w=S.w.filter(function(q){ return q.id!==d.del; }); S.sel=S.w[0]?S.w[0].id:null; save(); paint(); },true); return; }
 else if(d.col){ W(S.sel).c=d.col; }
 else if(d.copy){ var e=$('#emb'); e.select(); if(navigator.clipboard) navigator.clipboard.writeText(e.value).then(function(){ PX.toast(L('已复制嵌入链接','Embed link copied')); },function(){ PX.toast(L('请手动复制已选中的链接','Copy the selected link manually')); }); return; }
 else if(d.act==='json'){ var bl=new Blob([JSON.stringify(S.w.map(function(q){ return {kind:q.k,title:val(q.t),color:q.c,options:flat(q.o)}; }),null,2)],{type:'application/json'}),a=document.createElement('a'); a.href=URL.createObjectURL(bl); a.download='fridgekit.json'; document.body.appendChild(a); a.click(); a.remove(); return; }
 else if(d.act==='csv'){ var rows=[[L('标题','Title'),L('类型','Type'),L('颜色','Colour'),L('展示次数（模拟）','Views (simulated)'),L('选项(JSON)','Options (JSON)'),L('嵌入链接','Embed URL')]]; S.w.forEach(function(q){ rows.push([val(q.t),T(KIND[q.k].n),q.c,q.views,JSON.stringify(flat(q.o)),embedURL(q)]); }); PX.csv('fridgekit.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('冰箱上的磁贴回到示例。','The magnets return to the sample.'),L('恢复','Restore'),function(){Object.keys(FT).forEach(function(k){clearInterval(FT[k].iv);});FT={};S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
