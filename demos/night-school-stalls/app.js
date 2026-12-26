/* NightStall — compare evening classes as stalls at a night market. Each stall's lamp sign shows the course, price, weeks and which evening it runs. Set your budget and the evenings you're free: stalls that don't fit switch their lamps off and say why. Put up to three in your basket to compare price per hour side by side; two classes on the same evening at overlapping times are flagged. Export the comparison as CSV. Fictional schools and prices. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function WD(){ return [L('周一','Mon'),L('周二','Tue'),L('周三','Wed'),L('周四','Thu'),L('周五','Fri'),L('周六','Sat'),L('周日','Sun')]; }
function C(){ return [
 ['pot',L('陶艺拉坯','Pottery wheel'),L('泥巴工坊','Clay Works'),1680,8,2.5,1,19,'#D9733B'],
 ['py',L('Python 入门','Intro to Python'),L('码头夜校','Dockside Night School'),1280,10,2,2,19.5,'#3B7DD9'],
 ['gt',L('民谣吉他','Folk guitar'),L('弦上琴行','On the String'),980,8,1.5,3,20,'#8A5A2B'],
 ['en',L('英语口语','English speaking'),L('码头夜校','Dockside Night School'),1500,12,1.5,1,20,'#2E9E6E'],
 ['ph',L('手机摄影','Phone photography'),L('光圈小站','Aperture Hut'),690,6,2,5,14,'#B9417A'],
 ['ac',L('小店记账','Bookkeeping for small shops'),L('青石会计','Bluestone Accounting'),880,6,2,3,19,'#6B6B6B'],
 ['yg',L('下班瑜伽','After-work yoga'),L('呼吸馆','Breathe Studio'),1200,12,1,4,19.5,'#7A58C9'],
 ['jp',L('日语五十音','Japanese kana'),L('樱花语言','Sakura Languages'),1100,10,1.5,2,20,'#D94A5A']]; }
function seed(){ return {budget:1500,free:[1,2,3,4,5],basket:['py','jp'],err:null}; }
var st=PX.store('nightstall',seed,1),S=st.s; function save(){ st.save(); }
function by(id){ return C().filter(function(c){return c[0]===id;})[0]; }
function hrs(c){ return c[4]*c[5]; }
function why(c){ var W=WD(),r=[]; if(c[3]>S.budget) r.push(L('超预算 ¥'+(c[3]-S.budget),'¥'+(c[3]-S.budget)+' over budget')); if(S.free.indexOf(c[6])<0) r.push(L(W[c[6]]+'没空',W[c[6]]+' not free')); return r; }
function hm(h){ var m=Math.round((h%1)*60); return Math.floor(h)+':'+(m<10?'0':'')+m; }
function clash(){ var b=S.basket.map(by),o=[]; for(var i=0;i<b.length;i++) for(var j=i+1;j<b.length;j++){ var x=b[i],y=b[j]; if(x[6]===y[6]&&x[7]<y[7]+y[5]&&y[7]<x[7]+x[5]) o.push([x,y]); } return o; }
function errText(){ return {num:L('预算要填 100 到 20000 之间的数字','Budget must be a number from 100 to 20000'),full:L('篮子最多放 3 门，先拿掉一门','Up to 3 in the basket—remove one first'),free:L('至少选一个有空的晚上','Pick at least one free evening')}[S.err]||''; }
function paint(){ var W=WD(),cs=C(),cl=clash(),b=S.basket.map(by),maxph=Math.max.apply(null,b.map(function(c){return c[3]/hrs(c);}).concat([1]));
 var stalls=cs.map(function(c){ var w=why(c),on=!w.length,inb=S.basket.indexOf(c[0])>=0; return '<article class="ns-stall'+(on?' on':' off')+(inb?' inb':'')+'" style="--c:'+c[8]+'"><div class="ns-sign"><b>'+c[1]+'</b><small>'+c[2]+'</small></div><div class="ns-awning" aria-hidden="true"></div><dl><dt>'+L('学费','Fee')+'</dt><dd>¥'+c[3]+'</dd><dt>'+L('时长','Length')+'</dt><dd>'+L(c[4]+' 周 · 每次 '+c[5]+' 小时',c[4]+' wks · '+c[5]+' h each')+'</dd><dt>'+L('时间','When')+'</dt><dd>'+W[c[6]]+' '+hm(c[7])+'</dd><dt>'+L('每小时','Per hour')+'</dt><dd>¥'+(c[3]/hrs(c)).toFixed(0)+'</dd></dl>'+(on?'':'<p class="ns-why">'+w.join(' · ')+'</p>')+'<button class="ns-b'+(inb?' o':'')+'" data-bk="'+c[0]+'">'+(inb?L('拿出篮子','Remove'):L('放进篮子','Add to basket'))+'</button></article>'; }).join('');
 var lit=cs.filter(function(c){return !why(c).length;}).length;
 $('#app').innerHTML=PX.ribbon(L('演示：学校与学费虚构，不能报名付款','Demo: fictional schools and fees; no real sign-up or payment'))
 +'<div class="ns-w"><header><h1>NightStall</h1><span>'+L('夜校选课：逛一条亮着灯的夜市','Pick an evening class by strolling a lit-up night market')+'</span></header>'
 +'<div class="ns-bar"><label>'+L('学费预算 ¥','Budget ¥')+'<input id="nsB" inputmode="numeric" value="'+S.budget+'"></label><div class="ns-days"><span>'+L('有空的晚上','Free evenings')+'</span>'+W.map(function(d,i){return '<label><input type="checkbox" data-wd="'+i+'"'+(S.free.indexOf(i)>=0?' checked':'')+'><span>'+d+'</span></label>';}).join('')+'</div><p class="ns-lit">'+L('亮灯 '+lit+' / '+cs.length+' 个摊位',lit+' of '+cs.length+' stalls lit')+'</p></div>'
 +(S.err?'<p class="ns-err" role="alert">'+errText()+'</p>':'')
 +'<div class="ns-g"><section class="ns-street">'+(lit?'':'<p class="ns-dark">'+L('整条街都熄灯了：放宽预算或多选一个晚上试试。','The whole street is dark: raise the budget or free up another evening.')+'</p>')+stalls+'</section>'
 +'<aside class="ns-basket"><h2>'+L('我的篮子','My basket')+' <small>'+b.length+' / 3</small></h2>'+(b.length?b.map(function(c){ var ph=c[3]/hrs(c); return '<div class="ns-item" style="--c:'+c[8]+'"><b>'+c[1]+'</b><span>¥'+c[3]+' · '+W[c[6]]+' '+hm(c[7])+'</span><div class="ns-ph"><i style="width:'+(ph/maxph*100).toFixed(0)+'%"></i><em>¥'+ph.toFixed(0)+L(' / 小时',' / h')+'</em></div></div>'; }).join(''):'<p class="ns-empty">'+L('篮子是空的。把想比较的课放进来。','The basket is empty. Add classes to compare.')+'</p>')
 +(cl.length?cl.map(function(p){return '<p class="ns-clash">'+L('时间冲突：'+p[0][1]+' 和 '+p[1][1]+' 都在'+W[p[0][6]],'Clash: '+p[0][1]+' and '+p[1][1]+' are both on '+W[p[0][6]])+'</p>';}).join(''):'')
 +(b.length?'<p class="ns-total">'+L('合计 ¥','Total ¥')+b.reduce(function(t,c){return t+c[3];},0)+(b.reduce(function(t,c){return t+c[3];},0)>S.budget?' <em>'+L('超出预算','over budget')+'</em>':'')+'</p>':'')
 +'<div class="ns-btns"><button class="ns-b" data-act="csv"'+(b.length?'':' disabled')+'>'+L('导出对比 CSV','Export comparison CSV')+'</button><button class="ns-b o" data-act="empty"'+(b.length?'':' disabled')+'>'+L('清空篮子','Empty basket')+'</button><button class="ns-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></aside></div></div>'; }
document.addEventListener('change',function(e){ var t=e.target;
 if(t.id==='nsB'){ var v=Number(t.value); if(isNaN(v)||v<100||v>20000) S.err='num'; else { S.budget=v; S.err=null; } }
 else if(t.dataset.wd!=null){ var i=+t.dataset.wd; if(t.checked){ if(S.free.indexOf(i)<0) S.free.push(i); S.err=null; } else { if(S.free.length===1){ S.err='free'; save(); paint(); return; } S.free=S.free.filter(function(x){return x!==i;}); } }
 else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-bk],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.bk){ var i=S.basket.indexOf(d.bk); if(i>=0){ S.basket.splice(i,1); S.err=null; } else if(S.basket.length>=3) S.err='full'; else { S.basket.push(d.bk); S.err=null; } }
 else if(d.act==='empty'){ S.basket=[]; }
 else if(d.act==='csv'){ var W=WD(); PX.csv('nightstall-compare.csv',[[L('课程','Class'),L('机构','School'),L('学费','Fee'),L('周数','Weeks'),L('每次小时','Hours each'),L('总小时','Total hours'),L('每小时','Per hour'),L('时间','When')]].concat(S.basket.map(by).map(function(c){return [c[1],c[2],c[3],c[4],c[5],hrs(c),(c[3]/hrs(c)).toFixed(1),W[c[6]]+' '+hm(c[7])];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('预算、空闲时间和篮子回到示例。','Budget, evenings and basket return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
