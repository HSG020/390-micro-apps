/* Tracewise — suspicious-review screening for a marketplace listing as evidence bags: each review is bagged with an item number; signals (review burst within 48 h, near-duplicate wording, single-review account, unverified purchase, 5★ with no detail) add to a risk score; the loupe panel shows the selected bag's signals; the analyst marks "suspicious" or "looks fine" (wording stays "suspected", never an accusation); filter, report TXT and CSV. Listing, reviewers and texts are fictional; no marketplace is connected and nothing is reported anywhere. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var R0=[['r1','Mara K.',5,'2026-09-02',1,14,'Pour-over kettle heats fast and the gooseneck gives real control. Lid is a bit loose.'],['r2','user88213',5,'2026-09-28',0,1,'Amazing product best kettle ever highly recommend to everyone'],['r3','user88250',5,'2026-09-28',0,1,'Amazing product best kettle ever, highly recommend to everyone!'],['r4','Dev P.',3,'2026-09-10',1,6,'Works, but the base wobbles on my counter and the handle gets warm.'],['r5','user88301',5,'2026-09-29',0,1,'Best kettle ever highly recommend amazing product'],['r6','Lena O.',4,'2026-09-15',1,22,'Nice temperature hold. Took a while to learn the presets.'],['r7','qq_buyer',5,'2026-09-29',1,2,'Great!'],['r8','Ravi S.',2,'2026-08-30',1,9,'Second unit leaked at the seam after three weeks; support replaced it.']];
function seed(){ return {sel:'r2',flt:'all',v:{}}; }
var st=PX.store('tracewise',seed,1),S=st.s; function save(){ st.save(); }
function tok(s){ return s.toLowerCase().replace(/[^a-z ]/g,'').split(/\s+/).filter(Boolean); }
function jac(a,b){ var A={},B={},i=0,u=0; tok(a).forEach(function(w){A[w]=1;}); tok(b).forEach(function(w){B[w]=1;}); for(var k in A){ u++; if(B[k]) i++; } for(var k2 in B) if(!A[k2]) u++; return u?i/u:0; }
function day(s){ return Date.parse(s)/864e5; }
function sig(r){ var out=[], burst=R0.filter(function(x){return x!==r&&Math.abs(day(x[3])-day(r[3]))<=2&&x[2]===5;}).length;
 out.push(['burst',L('48 小时内同星级扎堆','Same-rating burst within 48 h'),r[2]===5&&burst>=2,25]);
 var dup=R0.filter(function(x){return x!==r&&jac(x[6],r[6])>=.6;}).length; out.push(['dup',L('措辞高度相似','Near-duplicate wording'),dup>0,30]);
 out.push(['one',L('账号只有这一条评价','Account has only this review'),r[5]<=1,15]);
 out.push(['unv',L('未验证购买','Unverified purchase'),!r[4],20]);
 out.push(['thin',L('5 星但没有具体细节','5★ with no detail'),r[2]===5&&tok(r[6]).length<5,10]);
 return out; }
function score(r){ return sig(r).reduce(function(a,s){return a+(s[2]?s[3]:0);},0); }
function list(){ return R0.filter(function(r){ var sc=score(r), v=S.v[r[0]]; return S.flt==='all'||(S.flt==='hi'&&sc>=50)||(S.flt==='open'&&!v)||(S.flt==='s'&&v==='s'); }); }
function paint(){ var ls=list(), r=R0.filter(function(x){return x[0]===S.sel;})[0], sg=sig(r), sc=score(r), hi=R0.filter(function(x){return score(x)>=50;}).length, done=Object.keys(S.v).length;
 $('#app').innerHTML=PX.ribbon(L('商品、评价人与评价均为虚构；不连接任何电商平台，结论只是「疑似」，不会提交或举报','Fictional listing, reviewers and reviews; no marketplace is connected; findings are only “suspected” and nothing is reported'))+'<div class="rv-w"><div class="rv-hd"><h1>TRACEWISE</h1><span style="font-size:14px">'+L('案卷：Gooseneck 手冲壶 · 8 条评价','Case file: Gooseneck pour-over kettle · 8 reviews')+'</span><span style="flex:1"></span><div class="rv-sum"><div>'+L('高风险','High risk')+'<b>'+hi+'</b></div><div>'+L('已鉴定','Reviewed')+'<b>'+done+'/8</b></div></div></div>'
 +'<div class="rv-flt">'+[['all',L('全部','All')],['hi',L('高风险 ≥50','High risk ≥50')],['open',L('未鉴定','Not reviewed')],['s',L('已标存疑','Marked suspicious')]].map(function(f){return '<button data-f="'+f[0]+'" class="'+(S.flt===f[0]?'on':'')+'">'+f[1]+'</button>';}).join('')+'</div>'
 +'<div class="rv-main"><div class="rv-bags">'+(ls.length?ls.map(function(x,i){ var s2=score(x), v=S.v[x[0]]; return '<button class="rv-bag'+(x[0]===S.sel?' on':'')+(s2>=50?' hi':'')+'" data-r="'+x[0]+'"><span class="tag">E-'+String(R0.indexOf(x)+1).padStart(3,'0')+'</span><b data-noi18n>'+esc(x[1])+'</b> <span class="st">'+'★'.repeat(x[2])+'</span><p data-noi18n>'+esc(x[6])+'</p><span style="color:#555">'+x[3]+'</span>'+(v?' <span class="vd '+v+'">'+(v==='s'?L('存疑','Suspicious'):L('正常','Looks fine'))+'</span>':'')+'<span class="sc">'+s2+'</span></button>';}).join(''):'<p style="color:#fff;font-size:15px">'+L('这个筛选下没有证物袋。','No bags under this filter.')+'</p>')+'</div>'
 +'<div class="rv-lp"><h2>'+L('放大镜','Loupe')+' · E-'+String(R0.indexOf(r)+1).padStart(3,'0')+'</h2><div class="rv-lens" style="color:'+(sc>=50?'#FF8A80':sc>=25?'#F2C94C':'#9BE3B0')+'">'+sc+'</div><ul class="rv-sg">'+sg.map(function(s){return '<li class="'+(s[2]?'y':'')+'"><span>'+s[1]+'</span><b>'+(s[2]?'+'+s[3]:'—')+'</b></li>';}).join('')+'</ul><p style="font-size:14px;color:#BBB">'+L('分数只用于排序复核，不能单凭分数判定。','Scores only order the review queue; never decide on the score alone.')+'</p>'
 +'<button class="rv-b" data-v="s">'+L('标为存疑','Mark suspicious')+'</button><button class="rv-b g" data-v="n">'+L('看起来正常','Looks fine')+'</button>'+(S.v[r[0]]?'<button class="rv-b o" data-v="">'+L('撤销','Undo')+'</button>':'')
 +'<div style="margin-top:10px"><button class="rv-b o" data-act="txt">'+L('鉴定报告 TXT','Report TXT')+'</button><button class="rv-b o" data-act="csv">CSV</button><button class="rv-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div></div></div>'; }
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act],[data-r],[data-v],[data-f]'); if(!b) return; var d=b.dataset;
 if(d.r) S.sel=d.r;
 else if(d.f) S.flt=d.f;
 else if(d.v!=null){ if(d.v) S.v[S.sel]=d.v; else delete S.v[S.sel]; }
 else if(d.act==='txt'){ var n=Object.keys(S.v).length; if(!n){ PX.toast(L('还没有鉴定任何一条','Nothing reviewed yet')); return; } HD.download('tracewise-report.txt',[L('Tracewise 评价异常鉴定（演示）','Tracewise review screening (demo)'),L('案卷：Gooseneck 手冲壶','Case: Gooseneck pour-over kettle'),''].concat(R0.map(function(x,i){ var v=S.v[x[0]]; return 'E-'+String(i+1).padStart(3,'0')+' '+x[1]+' '+x[2]+'★ score '+score(x)+' — '+(v==='s'?L('疑似异常','suspected inauthentic'):v==='n'?L('看起来正常','looks fine'):L('未鉴定','not reviewed'))+(score(x)?' ['+sig(x).filter(function(s){return s[2];}).map(function(s){return s[0];}).join(',')+']':''); }),['',L('说明：结论为「疑似」，需结合平台数据人工复核；演示数据虚构。','Note: findings are “suspected” and need human review with platform data; fictional demo data.')]).join('\n')+'\n','text/plain'); return; }
 else if(d.act==='csv'){ PX.csv('tracewise.csv',[['item','reviewer','stars','date','verified','score','signals','verdict']].concat(R0.map(function(x,i){return ['E-'+String(i+1).padStart(3,'0'),x[1],x[2],x[3],x[4]?'yes':'no',score(x),sig(x).filter(function(s){return s[2];}).map(function(s){return s[0];}).join(' '),S.v[x[0]]==='s'?'suspected':S.v[x[0]]==='n'?'fine':''];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('鉴定结果会清空。','Verdicts will be cleared.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(paint); paint();
})();
