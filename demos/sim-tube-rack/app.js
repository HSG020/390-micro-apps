/* RackTuner — balancing the upgrade curve of a block-world "simulator" game: each test tube is an upgrade tier, liquid level = minutes a typical player needs to afford it; tune base cost, cost growth, coins per click, clicks per second and the rebirth multiplier; checks: every tier 0.5–120 min, times must grow, first rebirth between 60 and 180 minutes; export a config table (our own Lua-like format) and CSV. Fictional game; no platform account, no paid passes. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var COL=['#5BC0EB','#9BC53D','#FDE74C','#FA7921','#E55934','#9B5DE5','#00BBF9','#F15BB5'];
var NM=[['木桶','Wooden bucket'],['铁桶','Iron bucket'],['水泵','Pump'],['水塔','Water tower'],['小水库','Reservoir'],['水坝','Dam'],['云朵机','Cloud maker'],['海洋核心','Ocean core']];
function seed(){ return {sel:3,p:{base:50,grow:2.6,cpc:1,cps:4,boost:1.6,rb:6}}; }
var st=PX.store('racktuner',seed,1),S=st.s; function save(){ st.save(); }
function sim(){ var p=S.p, out=[], coins=0, mult=1, t=0;
 for(var i=0;i<8;i++){ var cost=Math.round(p.base*Math.pow(p.grow,i)), rate=p.cpc*mult*p.cps; var sec=cost/rate; t+=sec; out.push({i:i,cost:cost,min:sec/60,cum:t/60}); mult*=p.boost; }
 return out; }
function checks(R){ var o=[]; R.forEach(function(r,i){ if(r.min<0.5) o.push([i,L(NM[i][0]+' 太快（'+r.min.toFixed(1)+' 分钟）',NM[i][1]+' is too quick ('+r.min.toFixed(1)+' min)')]); if(r.min>120) o.push([i,L(NM[i][0]+' 太慢（'+Math.round(r.min)+' 分钟）',NM[i][1]+' is too slow ('+Math.round(r.min)+' min)')]); if(i&&r.min<=R[i-1].min) o.push([i,L(NM[i][0]+' 没有比上一级更慢',NM[i][1]+' does not take longer than the previous tier')]); });
 var rb=R[S.p.rb-1].cum; if(rb<60||rb>180) o.push([S.p.rb-1,L('第一次重生在 '+Math.round(rb)+' 分钟，建议 60–180','First rebirth at '+Math.round(rb)+' min; aim for 60–180')]); return o; }
function paint(){ var R=sim(), C=checks(R), bad={}; C.forEach(function(c){bad[c[0]]=1;}); var mx=Math.max.apply(null,R.map(function(r){return r.min;}).concat([1])), s=R[S.sel], p=S.p;
 $('#app').innerHTML=PX.ribbon(L('游戏、数值与名称均为虚构；不连接任何游戏平台账号，不含付费通行证','Fictional game and numbers; no platform account is connected and no paid passes'))+'<div class="sr-w"><div class="sr-hd"><h1>RackTuner</h1><span style="font-size:14px">'+L('模拟器类游戏升级曲线试管架 · 液面 = 攒够这级要几分钟','Upgrade-curve test rack · liquid level = minutes to afford each tier')+'</span></div>'
 +'<div class="sr-main"><div class="sr-rack"><div class="sr-grad"></div><div class="sr-tubes">'+R.map(function(r,i){ var h=Math.max(4,Math.min(100,Math.sqrt(r.min/mx)*100)); return '<button class="sr-tube'+(i===S.sel?' on':'')+(bad[i]?' bad':'')+'" data-t="'+i+'" aria-label="'+L(NM[i][0],NM[i][1])+'"><i style="height:'+h.toFixed(0)+'%;background:'+COL[i]+'"></i></button>';}).join('')+'</div><div class="sr-bar"></div><div class="sr-lb">'+R.map(function(r,i){return '<span>T'+(i+1)+(i===p.rb-1?'↺':'')+'</span>';}).join('')+'</div>'
 +'<table class="sr-tb"><tr><th>'+L(NM[S.sel][0],NM[S.sel][1])+'</th><th>'+L('价格','Cost')+'</th><th>'+L('本级','This tier')+'</th><th>'+L('累计','Total')+'</th></tr><tr><td>T'+(S.sel+1)+'</td><td>'+s.cost.toLocaleString()+'</td><td>'+s.min.toFixed(1)+' min</td><td>'+s.cum.toFixed(0)+' min</td></tr></table></div>'
 +'<div class="sr-nb"><h2>'+L('实验记录本','Lab notebook')+'</h2>'+[['base',L('第 1 级价格','Tier 1 cost'),1,1e6],['grow',L('每级价格倍数','Cost growth per tier'),1.1,10],['cpc',L('每次点击金币','Coins per click'),1,1000],['cps',L('每秒点击（自动化后）','Clicks per second'),1,20],['boost',L('每级收益倍数','Income boost per tier'),1,5],['rb',L('第几级开放重生','Rebirth unlocks at tier'),2,8]].map(function(f){return '<div class="sr-f"><label for="p_'+f[0]+'">'+f[1]+'</label><input id="p_'+f[0]+'" type="number" step="any" data-p="'+f[0]+'" data-mn="'+f[2]+'" data-mx="'+f[3]+'" value="'+p[f[0]]+'"></div>';}).join('')
 +'<div class="sr-ph" aria-hidden="true">'+R.map(function(r,i){return '<span style="background:'+(bad[i]?'#D23B3B':'#3DBE6B')+'"></span>';}).join('')+'</div>'
 +(C.length?C.map(function(c){return '<div class="sr-msg">⚠ '+esc(c[1])+'</div>';}).join(''):'<div class="sr-msg sr-ok">✓ '+L('曲线通过：每级都在 0.5–120 分钟内且逐级变慢','Curve passes: every tier 0.5–120 min and growing')+'</div>')
 +'<button class="sr-b" data-act="cfg">'+L('导出配置表','Export config')+'</button><button class="sr-b o" data-act="csv">CSV</button><button class="sr-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div>'; }
document.addEventListener('change',function(e){ var k=e.target.dataset&&e.target.dataset.p; if(!k) return; var v=+e.target.value, mn=+e.target.dataset.mn, mx=+e.target.dataset.mx; if(!(v>=mn&&v<=mx)||(k==='rb'&&v%1)){ PX.toast(L('范围 '+mn+'–'+mx,'Range '+mn+'–'+mx)); e.target.value=S.p[k]; return; } S.p[k]=v; save(); paint(); });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-t]'); if(!b) return; var d=b.dataset;
 if(d.t!=null) S.sel=+d.t;
 else if(d.act==='cfg'){ var R=sim(), C=checks(R); if(C.length){ PX.toast(L('还有 '+C.length+' 项没通过，先调好再导出','Fix '+C.length+' failing check(s) before exporting')); return; } HD.download('upgrades.config.txt',['-- RackTuner export (demo format)','return {','  rebirthTier = '+S.p.rb+',','  coinsPerClick = '+S.p.cpc+',','  clicksPerSecond = '+S.p.cps+',','  baseCost = '+S.p.base+',','  costGrowth = '+S.p.grow+',','  tiers = {'].concat(R.map(function(r,i){return '    { name = "'+NM[i][1]+'", cost = '+r.cost+', boost = '+S.p.boost+' },';}),['  }','}']).join('\n')+'\n','text/plain'); return; }
 else if(d.act==='csv'){ PX.csv('racktuner.csv',[['tier','name','cost','minutes','cumulative_minutes']].concat(sim().map(function(r,i){return [i+1,NM[i][1],r.cost,r.min.toFixed(2),r.cum.toFixed(1)];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('参数会恢复为初始值。','Parameters will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(paint); paint();
})();
