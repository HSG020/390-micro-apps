/* PopSheet — write down what is pressing on you and how heavy it feels; you get a sheet of bubble wrap with that many rows.
   Pop every bubble (or just enough), then pick one small next step. Sheets are kept as a short diary. Purely for fun —
   not a mental-health tool. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var NX=[LL('找朋友说两句','Text a friend'),LL('听一首歌','Play one song'),LL('下楼走 10 分钟','Walk for 10 minutes'),LL('喝杯水','Drink a glass of water'),LL('先睡一觉','Sleep on it')];
function seed(){ return {err:null,draft:null,cur:null,
 log:[{id:'a',w:LL('周报还没写','Weekly report not written'),lv:3,popped:18,of:18,nx:2},{id:'b',w:LL('房租要涨','Rent is going up'),lv:4,popped:15,of:24,nx:0}]}; }
var st=PX.store('popsheet',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function sheet(c){ var n=c.lv*6,cols=6,rows=c.lv,h='<svg viewBox="0 0 360 '+(rows*58+24)+'" class="hl-svg" role="group" aria-label="'+L('气泡膜 '+c.p.length+'/'+n,'Bubble wrap '+c.p.length+'/'+n)+'"><rect x="0" y="0" width="360" height="'+(rows*58+24)+'" rx="16" fill="#DCEFFA"/>';
 for(var i=0;i<n;i++){ var x=36+(i%cols)*58,y=41+Math.floor(i/cols)*58,pp=c.p.indexOf(i)>=0; h+='<g role="button" tabindex="0" aria-label="'+L('气泡 '+(i+1)+(pp?' 已捏破':''),'Bubble '+(i+1)+(pp?' popped':''))+'" aria-pressed="'+pp+'" data-b="'+i+'" class="hl-bub'+(pp?' pp':'')+'"><circle cx="'+x+'" cy="'+y+'" r="24" fill="'+(pp?'#C7DDEA':'#fff')+'" stroke="#0284C7" stroke-width="2" opacity="'+(pp?.6:1)+'"/>'+(pp?'<path d="M'+(x-10)+' '+(y-6)+' L'+(x+10)+' '+(y+6)+' M'+(x-10)+' '+(y+6)+' L'+(x+10)+' '+(y-6)+'" stroke="#0284C7" stroke-width="2"/>':'<circle cx="'+(x-8)+'" cy="'+(y-8)+'" r="6" fill="#E0F2FE"/>')+'</g>'; }
 return h+'</svg>'; }
function paint(){ var dr=S.draft||{},c=S.cur,tot=S.log.reduce(function(a,x){ return a+x.popped; },0);
 $('#app').innerHTML=PX.ribbon(L('只是个解压小玩具，不是心理测评','Just a stress toy, not a mental-health test'))+'<div class="hl-wrap"><header class="hl-h"><h1>PopSheet</h1><p>'+L('写下压着你的那件事，给它打个重量 1–5，就得到同样行数的一张气泡膜。一个个捏破，不用捏完也行；最后挑一件小事去做。','Write down the thing pressing on you and weigh it 1–5, and you get a sheet of bubble wrap with that many rows. Pop them one by one — you don\'t have to finish — then pick one small thing to do next.')+'</p></header>'
 +'<div class="hl-kpi"><div><b>'+S.log.length+'</b><span>'+L('张气泡膜','Sheets')+'</span></div><div><b>'+tot+'</b><span>'+L('捏破的泡','Bubbles popped')+'</span></div><div><b>'+(c?c.p.length+'/'+c.lv*6:'—')+'</b><span>'+L('这一张','This sheet')+'</span></div></div>'
 +'<div class="hl-main"><section class="hl-card">'+(c?'<h2>'+esc(c.w)+'</h2>'+sheet(c)+'<div class="hl-row"><button class="hl-b o" data-act="all">'+L('一把全捏','Pop the rest')+'</button></div><h2>'+L('接下来做哪件小事？','One small next step?')+'</h2><div class="hl-nx">'+NX.map(function(x,i){ return '<button class="hl-b o" data-nx="'+i+'">'+T(x)+'</button>'; }).join('')+'</div>'
 :'<h2>'+L('什么压着你？','What\'s pressing on you?')+'</h2><form id="wf" class="hl-form" novalidate><label>'+L('一句话','One line')+'<input id="w-w" maxlength="24" value="'+esc(dr.w||'')+'"></label><fieldset class="hl-lv"><legend>'+L('有多重','How heavy')+'</legend>'+[1,2,3,4,5].map(function(n){ return '<label><input type="radio" name="lv" value="'+n+'"'+(+dr.lv===n?' checked':'')+'> '+n+'</label>'; }).join('')+'</fieldset><button class="hl-b">'+L('铺一张气泡膜','Lay out a sheet')+'</button></form>')+(S.err?'<p class="hl-err" role="alert">'+T(S.err)+'</p>':'')+'</section>'
 +'<section class="hl-card"><h2>'+L('捏过的','Popped sheets')+'</h2>'+(S.log.length?'<ol class="hl-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+esc(tx(x.w))+'</b><span>'+L('重 '+x.lv+' · 捏了 '+x.popped+'/'+x.of+' · 然后：'+NX[x.nx].zh,'weight '+x.lv+' · popped '+x.popped+'/'+x.of+' · then: '+NX[x.nx].en)+'</span><button class="hl-lk" data-del="'+x.id+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="hl-note">'+L('还没有捏过。','Nothing popped yet.')+'</p>')+'</section></div>'
 +'<div class="hl-foot"><button class="hl-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="hl-lk" data-act="reset">'+L('清空重来','Start over')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='wf') return; e.preventDefault();
 var w=$('#w-w').value.trim(),r=document.querySelector('input[name=lv]:checked'); S.draft={w:w,lv:r?r.value:''};
 if(w.length<2) S.err=LL('写一句是什么事','Write one line about it');
 else if(!r) S.err=LL('选一下有多重','Pick how heavy it is');
 else { S.cur={w:w,lv:+r.value,p:[]}; S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('keydown',function(e){var g=e.target.closest('[data-b]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}));var next=document.querySelector('[data-b="'+g.dataset.b+'"]');if(next)next.focus();}});
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var g=ev.target.closest('[data-b]');
 if(g&&S.cur){ var i=+g.getAttribute('data-b'); if(S.cur.p.indexOf(i)<0){ S.cur.p.push(i); save(); paint(); } return; }
 var b=ev.target.closest('[data-act],[data-nx],[data-del]'); if(!b) return; var d=b.dataset;
 if(d.nx!=null&&S.cur){ if(!S.cur.p.length){ S.err=LL('至少捏破一个泡','Pop at least one bubble'); save(); paint(); return; } S.log.push({id:PX.uid(),w:S.cur.w,lv:S.cur.lv,popped:S.cur.p.length,of:S.cur.lv*6,nx:+d.nx}); S.cur=null; S.err=null; PX.toast(L('收好了','Put away')); save(); paint(); return; }
 if(d.del){ S.log=S.log.filter(function(x){ return x.id!==d.del; }); save(); paint(); return; }
 if(d.act==='all'&&S.cur){ for(var k=0;k<S.cur.lv*6;k++) if(S.cur.p.indexOf(k)<0) S.cur.p.push(k); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('事','Thing'),L('重量','Weight'),L('捏破','Popped'),L('总数','Total'),L('接下来','Next step')]]; S.log.forEach(function(x){ rows.push([tx(x.w),x.lv,x.popped,x.of,T(NX[x.nx])]); }); PX.csv('popsheet.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('清空重来？','Start over?'),L('记录回到示例。','The diary returns to the sample.'),L('清空','Start over'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
