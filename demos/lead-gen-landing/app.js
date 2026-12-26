/* SunRoof — home-solar lead page drawn as a top-down roof. Tap roof tiles to lay panels (shaded tiles yield less), drag the month dial to move the sun, see kWh, bill savings and payback; then a 3-step enquiry form with validation and duplicate-phone blocking. Leads are scored, move through statuses and export to CSV; a headline A/B card shows a simple significance check. Fictional tariffs and leads; nothing is submitted. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var COLS=8,ROWS=5,SHADE={'0-6':1,'0-7':1,'1-7':1,'4-0':1},CHIM={'1-2':1};
var SUN=[.55,.62,.8,.92,1,1.05,1.08,1.04,.92,.78,.6,.52],KW=0.42,PRICE=0.62,COST=3.4;
function seed(){ var p={}; [[1,4],[1,5],[2,3],[2,4],[2,5],[2,6],[3,3],[3,4],[3,5],[3,6]].forEach(function(a){p[a[0]+'-'+a[1]]=1;}); return {p:p,m:6,step:0,f:{},leads:[
 {id:'l1',n:LL('陈先生','Mr Chen'),ph:'13800138011',d:LL('浦东','Pudong'),roof:'flat',kw:4.2,s:'new',score:82},
 {id:'l2',n:'Lina W.',ph:'13900139022',d:LL('闵行','Minhang'),roof:'tile',kw:2.5,s:'called',score:61},
 {id:'l3',n:LL('王阿姨','Auntie Wang'),ph:'13700137033',d:LL('松江','Songjiang'),roof:'metal',kw:1.3,s:'lost',score:34}],ab:{a:[412,19],b:[398,31]}}; }
var st=PX.store('sunroof',seed,1),S=st.s; function save(){ st.save(); }
var MON=function(m){ return L(['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'][m],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m]); };
var ROOF={flat:LL('平顶','Flat'),tile:LL('瓦片坡顶','Tiled pitch'),metal:LL('彩钢顶','Metal sheet')};
var STS={new:LL('新线索','New'),called:LL('已回电','Called'),visit:LL('约上门','Site visit'),won:LL('已签约','Signed'),lost:LL('无意向','Lost')};
function calc(){ var n=0,eff=0; for(var k in S.p){ n++; eff+=SHADE[k]?.45:1; } var kw=Math.round(n*KW*10)/10,year=0; SUN.forEach(function(s){ year+=eff*KW*s*110; }); var mon=Math.round(eff*KW*SUN[S.m]*110),save1=Math.round(year*PRICE);
 return {n:n,kw:kw,mon:mon,year:Math.round(year),save:save1,cost:Math.round(kw*COST*1000),pay:save1?Math.round(kw*COST*1000/save1*10)/10:0}; }
function roof(){ var a=(S.m/11)*Math.PI,sx=200-170*Math.cos(a),sy=70-Math.sin(a)*40-SUN[S.m]*20,h='';
 for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++){ var k=r+'-'+c,x=40+c*40,y=90+r*40;
  if(CHIM[k]){ h+='<rect x="'+x+'" y="'+y+'" width="36" height="36" fill="#7A5C4F"/><text x="'+(x+18)+'" y="'+(y+24)+'" text-anchor="middle" font-size="16" fill="#fff">▦</text>'; continue; }
  h+='<rect class="sr-t" data-k="'+k+'" tabindex="0" role="button" aria-pressed="'+(S.p[k]?'true':'false')+'" aria-label="'+L('屋顶格 ','Roof tile ')+(r+1)+'-'+(c+1)+(SHADE[k]?L('（有树荫）',' (shaded)'):'')+'" x="'+x+'" y="'+y+'" width="36" height="36" rx="3" fill="'+(S.p[k]?'#1F3B73':'#C9B9A4')+'" stroke="'+(S.p[k]?'#8FB3FF':'#B19F88')+'"/>'+(S.p[k]?'<path d="M'+(x+12)+' '+y+'V'+(y+36)+'M'+(x+24)+' '+y+'V'+(y+36)+'M'+x+' '+(y+18)+'H'+(x+36)+'" stroke="#8FB3FF" stroke-width="1"/>':'')+(SHADE[k]?'<rect x="'+x+'" y="'+y+'" width="36" height="36" fill="#2F4A2A" opacity=".35" pointer-events="none"/>':''); }
 return '<svg viewBox="0 0 400 310" class="sr-roof" aria-label="'+L('屋顶俯视图','Roof plan')+'"><circle cx="372" cy="104" r="34" fill="#4E7A3E" opacity=".75"/><circle cx="350" cy="86" r="24" fill="#5E8D4B" opacity=".8"/><path d="M30 280 Q200 '+(20-SUN[S.m]*30)+' 370 280" fill="none" stroke="#F2B53A" stroke-dasharray="4 5"/><circle cx="'+sx+'" cy="'+sy+'" r="16" fill="#F2B53A"/>'+h+'<text x="200" y="300" text-anchor="middle" font-size="14" fill="#5A4A3A">'+L('南 ↓','South ↓')+'</text></svg>'; }
function sig(){ var a=S.ab.a,b=S.ab.b,p1=a[1]/a[0],p2=b[1]/b[0],p=(a[1]+b[1])/(a[0]+b[0]),se=Math.sqrt(p*(1-p)*(1/a[0]+1/b[0])),z=se?(p2-p1)/se:0; return {p1:p1,p2:p2,z:z}; }
function form(){ var f=S.f,s=S.step;
 var steps=[L('屋顶','Roof'),L('联系方式','Contact'),L('确认','Confirm')];
 var h='<ol class="sr-steps">'+steps.map(function(t,i){return '<li class="'+(i===s?'on':i<s?'done':'')+'">'+(i+1)+'. '+t+'</li>';}).join('')+'</ol>';
 if(s===0) h+='<label>'+L('区','District')+'<select name="d">'+['浦东|Pudong','闵行|Minhang','松江|Songjiang','嘉定|Jiading'].map(function(x){var p=x.split('|');return '<option value="'+x+'"'+(f.d===x?' selected':'')+'>'+L(p[0],p[1])+'</option>';}).join('')+'</select></label><label>'+L('屋顶类型','Roof type')+'<select name="roof">'+Object.keys(ROOF).map(function(k){return '<option value="'+k+'"'+(f.roof===k?' selected':'')+'>'+T(ROOF[k])+'</option>';}).join('')+'</select></label>';
 else if(s===1) h+='<label>'+L('称呼','Name')+'<input name="n" maxlength="20" value="'+esc(f.n||'')+'" autocomplete="off"></label><label>'+L('手机号（11 位）','Mobile (11 digits)')+'<input name="ph" inputmode="numeric" maxlength="11" value="'+esc(f.ph||'')+'" autocomplete="off"></label>';
 else { var c=calc(); h+='<p class="sr-mute">'+esc(f.n)+' · '+esc(f.ph)+' · '+T(ROOF[f.roof])+'</p><p>'+L('装机 ','System ')+c.kw+' kW · '+L('年省约 ','≈ saves ')+'¥'+c.save+L('',' a year')+'</p><label class="sr-ck"><input type="checkbox" name="ok"'+(f.ok?' checked':'')+'> '+L('同意顾问回电（演示，不会真的打）','I agree to a call-back (demo, no real call)')+'</label>'; }
 return h+'<div class="sr-btns">'+(s?'<button type="button" class="sr-b o" data-act="back">'+L('上一步','Back')+'</button>':'')+'<button class="sr-b">'+(s<2?L('下一步','Next'):L('提交咨询（模拟）','Send enquiry (simulated)'))+'</button></div>'; }
function paint(){ var c=calc(),g=sig();
 $('#app').innerHTML=PX.ribbon(L('演示：电价、发电量和线索均为虚构估算，表单不会真的提交','Demo: fictional tariffs, yields and leads; the form is never submitted'))
 +'<div class="sr-w"><header><h1>SunRoof</h1><span>'+L('在自家屋顶上摆一摆，看能省多少电费','Lay panels on your roof and see the savings')+'</span></header><div class="sr-g">'
 +'<section class="sr-card">'+roof()+'<label class="sr-dial">'+L('月份','Month')+' <b>'+MON(S.m)+'</b><input type="range" min="0" max="11" id="m" value="'+S.m+'" aria-label="'+L('月份','Month')+'"></label>'
 +'<div class="sr-btns"><button class="sr-b o" data-act="fill">'+L('铺满无遮挡','Fill unshaded')+'</button><button class="sr-b o" data-act="empty">'+L('清空屋顶','Clear roof')+'</button></div>'
 +'<div class="sr-stats"><div><small>'+L('板数','Panels')+'</small><b>'+c.n+'</b></div><div><small>'+L('装机','System')+'</small><b>'+c.kw+' kW</b></div><div><small>'+MON(S.m)+L('发电',' output')+'</small><b>'+c.mon+' kWh</b></div><div><small>'+L('年省电费','Saved / yr')+'</small><b>¥'+c.save+'</b></div><div><small>'+L('回本','Payback')+'</small><b>'+(c.n?c.pay+L(' 年',' yrs'):'—')+'</b></div></div>'
 +(c.n?'':'<p class="sr-empty">'+L('屋顶还空着。点格子铺板，阴影格只有一半发电。','The roof is empty. Tap tiles to add panels; shaded tiles yield about half.')+'</p>')+'</section>'
 +'<aside class="sr-side"><form id="lead" class="sr-card sr-form" novalidate><h2>'+L('免费上门评估','Free site check')+'</h2>'+form()+'</form>'
 +'<div class="sr-card"><h2>'+L('线索','Leads')+' <small>'+S.leads.length+'</small></h2>'+(S.leads.length?S.leads.map(function(l){ return '<div class="sr-lead"><span class="sr-sc" style="--s:'+l.score+'">'+l.score+'</span><div><b>'+esc(T(l.n))+'</b><small>'+esc(l.ph.slice(0,3)+'****'+l.ph.slice(7))+' · '+esc(T(l.d))+' · '+l.kw+' kW</small></div><select data-ls="'+l.id+'" aria-label="'+L('状态','Status')+'">'+Object.keys(STS).map(function(k){return '<option value="'+k+'"'+(l.s===k?' selected':'')+'>'+T(STS[k])+'</option>';}).join('')+'</select></div>'; }).join(''):'<p class="sr-mute">'+L('还没有线索','No leads yet')+'</p>')
 +'<div class="sr-ab"><h3>'+L('标题 A/B','Headline A/B')+'</h3><p>A「'+L('屋顶闲着也是闲着','Your roof is idle anyway')+'」 '+(g.p1*100).toFixed(1)+'% · B「'+L('每年少交一个月电费','One month of bills free each year')+'」 '+(g.p2*100).toFixed(1)+'%</p><p class="'+(Math.abs(g.z)>=1.96?'sr-ok':'sr-mute')+'">z = '+g.z.toFixed(2)+' · '+(Math.abs(g.z)>=1.96?L('差异显著（95%）','Significant at 95%'):L('还不显著，继续测','Not significant yet'))+'</p><button class="sr-b o" data-act="visit">'+L('模拟 50 个访客','Simulate 50 visitors')+'</button></div>'
 +'<div class="sr-btns"><button class="sr-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="sr-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></aside></div></div>'; }
function toggle(k){ if(S.p[k]) delete S.p[k]; else S.p[k]=1; save(); paint(); var el=document.querySelector('[data-k="'+k+'"]'); el&&el.focus(); }
document.addEventListener('keydown',function(e){ var t=e.target; if(t.dataset&&t.dataset.k&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); toggle(t.dataset.k); } });
document.addEventListener('input',function(e){ if(e.target.id==='m'){ S.m=+e.target.value; save(); paint(); var m=$('#m'); m&&m.focus(); } else if(e.target.closest('#lead')){ var t=e.target; S.f[t.name]=t.type==='checkbox'?t.checked:t.value; save(); } });
document.addEventListener('change',function(e){ var t=e.target; if(t.closest('#lead')){ S.f[t.name]=t.type==='checkbox'?t.checked:t.value; save(); } else if(t.dataset.ls){ S.leads.filter(function(l){return l.id===t.dataset.ls;})[0].s=t.value; save(); PX.toast(L('状态已更新','Status updated')); } });
document.addEventListener('submit',function(e){ if(e.target.id!=='lead') return; e.preventDefault(); var f=S.f;
 if(S.step===0){ if(!calc().n){ PX.toast(L('先在屋顶上铺几块板','Lay some panels on the roof first')); return; } f.d=f.d||'浦东|Pudong'; f.roof=f.roof||'flat'; S.step=1; }
 else if(S.step===1){ if(!(f.n||'').trim()){ PX.toast(L('请填写称呼','Please enter a name')); return; } if(!/^1[3-9]\d{9}$/.test(f.ph||'')){ PX.toast(L('手机号应为 1 开头的 11 位数字','Mobile must be 11 digits starting with 1')); return; } if(S.leads.some(function(l){return l.ph===f.ph;})){ PX.toast(L('这个号码已经咨询过了，顾问会联系你','This number already has an enquiry')); return; } S.step=2; }
 else { if(!calc().n){ PX.toast(L('先在屋顶上铺几块板','Lay some panels on the roof first')); return; } if(S.leads.some(function(l){return l.ph===f.ph;})){ PX.toast(L('这个号码已经咨询过了','This number already has an enquiry')); return; } if(!f.ok){ PX.toast(L('请勾选同意回电','Please tick the call-back box')); return; } var c=calc(),p=f.d.split('|'),sc=Math.min(99,30+Math.round(c.kw*8)+(f.roof==='flat'?15:f.roof==='tile'?8:0)); S.leads.unshift({id:PX.uid('l'),n:f.n.trim(),ph:f.ph,d:LL(p[0],p[1]),roof:f.roof,kw:c.kw,s:'new',score:sc}); S.ab.b[1]++; S.ab.b[0]++; S.f={}; S.step=0; PX.toast(L('已收到（模拟），线索分 ','Received (simulated), lead score ')+sc); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-k]'); if(t){ toggle(t.dataset.k); return; } var b=ev.target.closest('[data-act]'); if(!b) return; var a=b.dataset.act;
 if(a==='back') S.step=Math.max(0,S.step-1);
 else if(a==='fill'){ for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++){ var k=r+'-'+c; if(!SHADE[k]&&!CHIM[k]) S.p[k]=1; } }
 else if(a==='empty') S.p={};
 else if(a==='visit'){ for(var i=0;i<50;i++){ var v=Math.random()<.5?'a':'b'; S.ab[v][0]++; if(Math.random()<(v==='a'?.045:.075)) S.ab[v][1]++; } }
 else if(a==='csv'){ PX.csv('sunroof-leads.csv',[[L('称呼','Name'),L('手机','Mobile'),L('区','District'),L('屋顶','Roof'),'kW',L('分数','Score'),L('状态','Status')]].concat(S.leads.map(function(l){return [T(l.n),l.ph,T(l.d),T(ROOF[l.roof]),l.kw,l.score,T(STS[l.s])];}))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('屋顶、表单、线索和 A/B 数据恢复为示例。','Roof, form, leads and A/B data return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
