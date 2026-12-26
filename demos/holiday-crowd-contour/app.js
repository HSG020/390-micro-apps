/* QuietPeak — for holiday crowds. A fictional scenic area drawn as a contour (heat) map where contour rings = crowd
   density; a time slider (08:00–20:00) and a day picker (holiday day 1–7 / after holiday) reshape the rings. Each spot
   shows its predicted wait; "find my quiet window" scans the day and suggests the lowest-crowd hour for each spot.
   Build a route of up to 4 spots; route order is checked against the forecast and flagged when you'd arrive at a peak.
   Add a spot (name + x/y on map + peak hour) with validation; plans list; CSV. All crowd data is fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var DAYS=[LL('假期第 1 天','Holiday day 1'),LL('第 2 天','Day 2'),LL('第 3 天','Day 3'),LL('第 4 天','Day 4'),LL('第 5 天','Day 5'),LL('第 6 天','Day 6'),LL('第 7 天','Day 7'),LL('节后周末','Weekend after')];
var DF=[1,1,.95,.85,.75,.6,.45,.3];
var BASE=[{id:'s1',n:LL('山门广场','Main gate plaza'),x:22,y:70,pk:10,cap:1},{id:'s2',n:LL('古塔','Old pagoda'),x:48,y:32,pk:11,cap:.9},{id:'s3',n:LL('湖边栈道','Lakeside boardwalk'),x:72,y:58,pk:15,cap:.8},{id:'s4',n:LL('索道站','Cable car station'),x:40,y:52,pk:13,cap:1},{id:'s5',n:LL('观景台','Lookout'),x:80,y:22,pk:17,cap:.7}];
function seed(){ return {view:'map',h:11,d:0,route:['s1','s2','s3'],start:9,custom:[],err:null,plans:[]}; }
var st=PX.store('quietpeak',seed,1),S=st.s; function save(){ st.save(); }
var ERR={n:LL('地点名 1–16 个字，不能重复。','Spot name: 1–16 characters, not a duplicate.'),xy:LL('坐标 X 填 5–95、Y 填 5–85 的整数。','Coordinates: X 5–95, Y 5–85; whole numbers.'),p:LL('高峰时刻填 8–20。','Peak hour: 8–20.'),r:LL('路线最多 4 个点。','Four stops at most.'),e:LL('路线里至少放 1 个点。','Add at least one stop.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="qp-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function spots(){ return BASE.concat(S.custom); }
function P(id){ return spots().filter(function(s){ return s.id===id; })[0]; }
function crowd(s,h,d){ var dh=h-s.pk; return Math.max(.05,s.cap*DF[d]*Math.exp(-dh*dh/8)); }
function wait(c){ return Math.round(c*90); }
function lvl(c){ return c>.7?'hi':c>.4?'mid':'lo'; }
function best(s){ var b=8; for(var h=8;h<=20;h++) if(crowd(s,h,S.d)<crowd(s,b,S.d)) b=h; return b; }
function hh(h){ return (h<10?'0':'')+h+':00'; }
function map(){ var rings=spots().map(function(s){ var c=crowd(s,S.h,S.d),out=''; for(var k=5;k>=1;k--){ if(c*5>=k-0.5) out+='<circle cx="'+s.x+'" cy="'+s.y+'" r="'+(2+k*2.6*c+k*.6)+'" class="r'+k+'"/>'; } return out; }).join('');
 var rt=S.route.map(P).filter(Boolean),path=rt.map(function(s){ return s.x+','+s.y; }).join(' ');
 return '<svg viewBox="0 0 100 90" class="qp-svg" role="img" aria-label="'+L('景区人流等高线图','Crowd contour map')+'"><rect width="100" height="90" class="bg"/><path d="M58 40 Q75 38 88 50 Q90 70 70 74 Q56 70 58 40Z" class="lake"/>'+rings+(rt.length>1?'<polyline points="'+path+'" class="rt"/>':'')+spots().map(function(s){ var i=S.route.indexOf(s.id); return '<g class="pin"><circle cx="'+s.x+'" cy="'+s.y+'" r="1.6"/>'+'</g>'; }).join('')+'</svg>'+spots().map(function(s){ var i=S.route.indexOf(s.id); return '<span class="qp-lab'+(i>=0?' on':'')+'" style="left:'+s.x+'%;top:'+(s.y/90*100)+'%">'+(i>=0?(i+1)+' · ':'')+esc(T(s.n))+'</span>'; }).join(''); }
function mapv(){ var rt=S.route.map(P).filter(Boolean),t=S.start;
 return '<div class="qp-main"><section class="qp-mapc"><div class="qp-ctl"><label>'+L('哪一天','Day')+'<select id="dS">'+DAYS.map(function(d,i){ return '<option value="'+i+'"'+(S.d===i?' selected':'')+'>'+T(d)+'</option>'; }).join('')+'</select></label><label class="qp-sl">'+L('时刻 ','Time ')+'<b>'+hh(S.h)+'</b><input type="range" id="hS" min="8" max="20" value="'+S.h+'"></label></div>'+'<div class="qp-mapw">'+map()+'</div><div class="qp-leg"><span class="lo">'+L('松','Quiet')+'</span><span class="mid">'+L('中','Busy')+'</span><span class="hi">'+L('挤','Packed')+'</span><small>'+L('圈越多越密 = 人越多（虚构预测）','More rings = more people (fictional forecast)')+'</small></div></section>'
 +'<aside class="qp-side"><section class="qp-card"><h2>'+L('各点此刻','Spots right now')+'</h2><ul class="qp-list">'+spots().map(function(s){ var c=crowd(s,S.h,S.d),inR=S.route.indexOf(s.id)>=0; return '<li><span class="dot '+lvl(c)+'"></span><span class="nm">'+esc(T(s.n))+'<small>'+L('排队约 ','Wait ~')+wait(c)+L(' 分钟',' min')+' · '+L('最松 ','quietest ')+hh(best(s))+'</small></span><button class="qp-lk" data-rt="'+s.id+'">'+(inR?L('移出','Remove'):L('加入路线','Add'))+'</button></li>'; }).join('')+'</ul>'+errP(['r'])+'</section>'
 +'<section class="qp-card"><h2>'+L('我的路线','My route')+'</h2><label class="qp-in">'+L('出发时间','Start')+'<select id="tS">'+[7,8,9,10,11,12,13,14].map(function(h){ return '<option value="'+h+'"'+(S.start===h?' selected':'')+'>'+hh(h)+'</option>'; }).join('')+'</select></label>'+(rt.length?'<ol class="qp-rt">'+rt.map(function(s){ var h=Math.min(20,t),c=crowd(s,h,S.d),line='<li class="'+lvl(c)+'">'+hh(h)+' '+esc(T(s.n))+' · '+L('约 ','~')+wait(c)+L(' 分钟',' min')+(c>.7?' ⚠ '+L('撞上高峰，建议 ','at peak — try ')+hh(best(s)):'')+'</li>'; t+=1+Math.ceil(wait(c)/60); return line; }).join('')+'</ol><div class="qp-row"><button class="qp-b" data-act="opt">'+L('按人少排顺序','Reorder for quiet')+'</button><button class="qp-b o" data-act="savep">'+L('存成方案','Save plan')+'</button></div>':'<p class="qp-mut">'+L('还没加点。从上面的列表加入。','No stops yet — add from the list above.')+'</p>')+errP(['e'])+'</section></aside></div>'; }
function more(){ return '<div class="qp-main"><section class="qp-card"><h2>'+L('已存方案','Saved plans')+'</h2>'+(S.plans.length?'<ul class="qp-log">'+S.plans.map(function(p){ return '<li><b>'+T(DAYS[p.d])+' '+hh(p.s)+'</b> · '+p.r.map(function(id){ var s=P(id); return s?esc(T(s.n)):''; }).join(' → ')+'<button class="qp-lk" data-loadp="'+p.id+'">'+L('载入路线','Load route')+'</button><button class="qp-lk" data-delp="'+p.id+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ul>':'<p class="qp-mut">'+L('还没有方案。在地图页排好路线后保存。','No plans yet. Build a route on the map and save it.')+'</p>')+'</section>'
 +'<section class="qp-card"><h2>'+L('添加地点','Add a spot')+'</h2><form id="qpA" class="qp-form" novalidate><label>'+L('名称','Name')+'<input id="aN" maxlength="30"></label><div class="qp-row"><label>X<input id="aX" inputmode="numeric" value="50"></label><label>Y<input id="aY" inputmode="numeric" value="50"></label><label>'+L('高峰时刻','Peak hour')+'<input id="aP" inputmode="numeric" value="14"></label></div><button class="qp-b">'+L('添加','Add')+'</button></form>'+errP(['n','xy','p'])+'</section></div>'; }
function paint(){ var tabs=[['map',L('地图','Map')],['more',L('方案','Plans')]];
 $('#app').innerHTML=PX.ribbon(L('景区与人流预测均为虚构','The scenic area and crowd forecast are fictional'))+'<div class="qp-wrap"><header class="qp-h"><div><h1>QuietPeak</h1><p>'+L('看着人流等高线，挑一个人少的时刻出门','Read the crowd contours and pick a quiet hour to go')+'</p></div><nav class="qp-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='more'?more():mapv())+'<div class="qp-foot"><button class="qp-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="qp-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='hS'){ S.h=+e.target.value; save(); paint(); var r=$('#hS'); if(r) r.focus(); } });
document.addEventListener('change',function(e){ if(e.target.id==='dS'){ S.d=+e.target.value; save(); paint(); } if(e.target.id==='tS'){ S.start=+e.target.value; save(); paint(); } });
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id!=='qpA') return; S.err=null; var n=$('#aN').value.trim(),x=$('#aX').value.trim(),y=$('#aY').value.trim(),p=$('#aP').value.trim();
 if(!n||Array.from(n).length>16||spots().some(function(s){ return T(s.n)===n; })) S.err='n'; else if(!/^\d+$/.test(x)||!/^\d+$/.test(y)||+x<5||+x>95||+y<5||+y>85) S.err='xy'; else if(!/^\d+$/.test(p)||+p<8||+p>20) S.err='p';
 else { S.custom.push({id:PX.uid('s'),n:n,x:+x,y:+y,pk:+p,cap:.8}); S.view='map'; PX.toast(L('地点已添加','Spot added')); } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-rt],[data-delp],[data-loadp]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.rt){ var i=S.route.indexOf(d.rt); if(i>=0) S.route.splice(i,1); else if(S.route.length>=4) S.err='r'; else S.route.push(d.rt); }
 else if(d.loadp){var plan=S.plans.filter(function(p){return p.id===d.loadp;})[0];if(plan){S.d=plan.d;S.start=plan.s;S.route=plan.r.slice();S.view='map';}}
 else if(d.delp) S.plans=S.plans.filter(function(p){ return p.id!==d.delp; });
 else if(d.act==='opt'){ var bestRoute=S.route.slice(),cost=Infinity; function visit(prefix,remaining){if(!remaining.length){var time=S.start,sum=0;prefix.forEach(function(id){var w=wait(crowd(P(id),Math.min(20,time),S.d));sum+=w;time+=1+Math.ceil(w/60);});if(sum<cost){cost=sum;bestRoute=prefix.slice();}return;}remaining.forEach(function(id,i){visit(prefix.concat(id),remaining.filter(function(_,j){return j!==i;}));});}visit([],S.route);S.route=bestRoute;PX.toast(L('已按到达时刻选择总排队最少的顺序','Reordered for the lowest total wait at arrival times')); }
 else if(d.act==='savep'){ if(!S.route.length) S.err='e'; else { S.plans.unshift({id:PX.uid('p'),d:S.d,s:S.start,r:S.route.slice()}); PX.toast(L('方案已保存','Plan saved')); } }
 else if(d.act==='csv'){ var rows=[[L('地点','Spot'),L('时刻','Hour'),L('拥挤度','Crowd'),L('排队分钟','Wait min')]]; spots().forEach(function(s){ for(var h=8;h<=20;h++) rows.push([T(s.n),hh(h),crowd(s,h,S.d).toFixed(2),wait(crowd(s,h,S.d))]); }); PX.csv('quietpeak.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('路线、方案和自定义地点回到示例。','Route, plans and custom spots return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
