/* ShellHear — a beach of kind words. Each time someone says something warm to you, pick who it was (family, friend,
   colleague, stranger) and write what they said; it washes up as a shell, its shape set by who said it. Tap a shell to hold
   it to your ear and read it again. You can also note one person you want to say something kind to tomorrow. Shells can be
   deleted or exported to CSV; nothing is sent to anyone. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var WHO={fam:LL('家人','Family'),fr:LL('朋友','A friend'),co:LL('同事同学','Colleague or classmate'),st:LL('陌生人','A stranger')};
var COL={fam:'#F59E0B',fr:'#EC4899',co:'#0EA5E9',st:'#84CC16'};
function seed(){ return {err:null,rerr:null,draft:null,open:0,
 sh:[{w:'st',t:LL('快递员说：“下雨了，我给你放门里面了。”','The courier: "It\'s raining, I put it inside your door."'),x:70,y:150},{w:'co',t:LL('组长说：“今天那个方案讲得很清楚。”','My lead: "You explained that plan really clearly today."'),x:200,y:130},{w:'fam',t:LL('妈妈说：“别太累，周末回来吃饭。”','Mum: "Don\'t overdo it, come home for dinner this weekend."'),x:320,y:158}],
 back:[{p:LL('楼下保安大叔','The guard downstairs'),s:LL('谢谢他每天帮我收快递','Thank him for taking in my parcels')}]}; }
var st=PX.store('shellhear',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function shape(s,i){ var c=COL[s.w],tr='translate('+s.x+' '+s.y+')',a=' class="xs-sh" tabindex="0" role="button" data-open="'+i+'" aria-label="'+L('贝壳：','Shell: ')+T(WHO[s.w])+'"';
 if(s.w==='fam') return '<g'+a+' transform="'+tr+'"><path d="M-20 8 Q0 -26 20 8 Z" fill="'+c+'" stroke="#12303A" stroke-width="2"/><path d="M0 8 L0 -14 M-10 8 L-5 -10 M10 8 L5 -10" stroke="#12303A" stroke-width="1.5"/></g>';
 if(s.w==='fr') return '<g'+a+' transform="'+tr+'"><path d="M-18 6 Q-14 -18 14 -12 Q22 -2 10 8 Z" fill="'+c+'" stroke="#12303A" stroke-width="2"/><path d="M-6 2 q8 -8 14 -4" stroke="#12303A" stroke-width="1.5" fill="none"/></g>';
 if(s.w==='co') return '<g'+a+' transform="'+tr+'"><ellipse rx="16" ry="11" fill="'+c+'" stroke="#12303A" stroke-width="2"/><path d="M-10 0 h20 M-8 -5 h16 M-8 5 h16" stroke="#12303A" stroke-width="1.2"/></g>';
 return '<g'+a+' transform="'+tr+'"><path d="M-14 6 Q-16 -14 0 -16 Q18 -12 14 6 Q0 14 -14 6 Z" fill="'+c+'" stroke="#12303A" stroke-width="2"/><circle r="4" fill="#fff" opacity=".7"/></g>'; }
function beach(){ return '<svg viewBox="0 0 400 200" class="xs-svg" role="img" aria-label="'+L('海滩上 '+S.sh.length+' 个贝壳','Beach with '+S.sh.length+' shells')+'"><rect width="400" height="90" fill="#BDE3EA"/><path d="M0 90 Q50 76 100 90 T200 90 T300 90 T400 90 V200 H0 Z" fill="#F3E3C3"/><path d="M0 92 Q50 80 100 92 T200 92 T300 92 T400 92" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>'+S.sh.map(shape).join('')+'</svg>'; }
function paint(){ var dr=S.draft||{},o=S.sh[S.open];
 $('#app').innerHTML=PX.ribbon(L('不会发送给任何人，内容只存在浏览器里','Nothing is sent to anyone; it stays in your browser'))+'<div class="xs-wrap"><header class="xs-h"><h1>ShellHear</h1><p>'+L('每当有人对你说了一句暖心的话，选是谁说的——家人、朋友、同事同学还是陌生人——再把那句话写下来，它就被冲上沙滩变成一个贝壳，形状按说话的人来。点一个贝壳贴到耳边，再听一遍。也可以记下明天想对谁说句好话。','Whenever someone says something warm to you, choose who it was — family, a friend, a colleague or a stranger — and write down what they said. It washes up on the beach as a shell shaped by who said it. Tap a shell to hold it to your ear and hear it again. You can also note someone you want to say something kind to tomorrow.')+'</p></header>'
 +'<div class="xs-kpi"><div><b>'+S.sh.length+'</b><span>'+L('贝壳','Shells')+'</span></div><div><b>'+Object.keys(WHO).filter(function(k){ return S.sh.some(function(s){ return s.w===k; }); }).length+' / 4</b><span>'+L('来自几类人','Kinds of people')+'</span></div><div><b>'+S.back.length+'</b><span>'+L('想回一句','To say back')+'</span></div></div>'
 +'<div class="xs-main"><section class="xs-card">'+beach()+(o?'<p class="xs-ear">'+T(WHO[o.w])+L('：',': ')+esc(tx(o.t))+'</p><button class="xs-lk" data-del="'+S.open+'">'+L('把这个贝壳放回海里','Put this shell back in the sea')+'</button>':'<p class="xs-note">'+(S.sh.length?L('点一个贝壳听听。','Tap a shell to listen.'):L('沙滩上还没有贝壳。','No shells on the beach yet.'))+'</p>')
 +'<h2>'+L('明天想对谁说句好话','Someone to say something kind to tomorrow')+'</h2><form id="bf" class="xs-form" novalidate><div class="xs-two"><label>'+L('谁','Who')+'<input id="b-p" maxlength="12"></label><label>'+L('想说什么','What to say')+'<input id="b-s" maxlength="20"></label></div><button class="xs-b o">'+L('记下','Note it')+'</button></form>'+(S.rerr?'<p class="xs-err" role="alert">'+T(S.rerr)+'</p>':'')
 +(S.back.length?'<ol class="xs-log">'+S.back.map(function(b,i){ return '<li><b>'+esc(tx(b.p))+'</b><span>'+esc(tx(b.s))+'</span><button class="xs-lk" data-said="'+i+'">'+L('说过了，划掉','Said it, cross off')+'</button></li>'; }).join('')+'</ol>':'')+'</section>'
 +'<section class="xs-card"><h2>'+L('捡一个贝壳','Pick up a shell')+'</h2><form id="sf" class="xs-form" novalidate><fieldset class="xs-who"><legend>'+L('谁说的','Who said it')+'</legend>'+Object.keys(WHO).map(function(k){ return '<label><input type="radio" name="w" value="'+k+'"'+(dr.w===k?' checked':'')+'> '+T(WHO[k])+'</label>'; }).join('')+'</fieldset><label>'+L('那句话','What they said')+'<input id="s-t" maxlength="40" value="'+esc(dr.t||'')+'"></label><button class="xs-b">'+L('放到沙滩上','Put it on the beach')+'</button></form>'+(S.err?'<p class="xs-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('所有贝壳','All shells')+'</h2>'+(S.sh.length?'<ol class="xs-log">'+S.sh.slice().reverse().map(function(s,i){ var k=S.sh.length-1-i; return '<li><b>'+T(WHO[s.w])+'</b><span>'+esc(tx(s.t))+'</span><button class="xs-lk" data-del="'+k+'">'+L('删除','Delete')+'</button></li>'; }).join('')+'</ol>':'<p class="xs-note">'+L('还没有贝壳。','No shells yet.')+'</p>')+'</section></div>'
 +'<div class="xs-foot"><button class="xs-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="xs-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function spot(){ for(var n=0;n<40;n++){ var x=30+Math.round(Math.random()*340),y=118+Math.round(Math.random()*64); if(!S.sh.some(function(s){ return Math.abs(s.x-x)<40&&Math.abs(s.y-y)<26; })) return [x,y]; } return [30+Math.round(Math.random()*340),118+Math.round(Math.random()*64)]; }
document.addEventListener('submit',function(e){ var id=e.target.id; if(id!=='sf'&&id!=='bf') return; e.preventDefault();
 if(id==='sf'){ var r=document.querySelector('input[name=w]:checked'),t=$('#s-t').value.trim(); S.draft={w:r?r.value:'',t:t};
  if(!r) S.err=LL('选一下是谁说的','Choose who said it');
  else if(t.length<2) S.err=LL('写下那句话','Write what they said');
  else if(S.sh.length>=24) S.err=LL('沙滩满了（24 个），先放回几个','The beach is full (24); put some back first');
  else { var p=spot(); S.sh.push({w:r.value,t:t,x:p[0],y:p[1]}); S.open=S.sh.length-1; S.err=null; S.draft=null; PX.toast(L('冲上沙滩了','Washed up on the beach')); } }
 else { var who=$('#b-p').value.trim(),say=$('#b-s').value.trim();
  if(who.length<1||say.length<2) S.rerr=LL('写下是谁和想说什么','Write who and what to say');
  else { S.back.push({p:who,s:say}); S.rerr=null; } }
 save(); paint(); });
function open(i){ S.open=i; save(); paint(); }
document.addEventListener('keydown',function(e){ var g=e.target.closest&&e.target.closest('[data-open]'); if(g&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); open(+g.dataset.open); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act],[data-open],[data-del],[data-said]'); if(!b) return; var d=b.dataset;
 if(d.open!=null){ open(+d.open); return; }
 if(d.del!=null){ var removed=+d.del; S.sh.splice(removed,1); if(S.open>removed) S.open--; S.open=S.sh.length?Math.min(S.open,S.sh.length-1):null; save(); paint(); return; }
 if(d.said!=null){ S.back.splice(+d.said,1); PX.toast(L('划掉了','Crossed off')); save(); paint(); return; }
 if(d.act==='csv'){ var rows=[[L('谁说的','Who'),L('那句话','What they said')]]; S.sh.forEach(function(s){ rows.push([T(WHO[s.w]),tx(s.t)]); }); PX.csv('shellhear.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('沙滩回到示例。','The beach returns to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; S.rerr=null; paint(); }); paint();
})();
