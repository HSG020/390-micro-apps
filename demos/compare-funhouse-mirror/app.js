/* Funhouse — for the sting of scrolling past other people's highlights (upward comparison). The page is a carnival hall of
   mirrors: each post that stung hangs as a warped mirror. Step up to one and work through it — how much it stung, what the
   frame cuts out (the other 364 days, the cost, the bad takes), then the one question that matters: do I actually want this?
   If yes, it becomes one small step of your own; if no, it's their goal, not yours, and you let it go. Then the glass clears.
   A "quiet wins" jar collects the things you'd never post, and a feed-diet card tallies which kinds of posts sting most and
   plans a mute / unfollow / "show 3 days" step (only a plan; nothing connects to any app). CSV export. Posts and people are
   fictional; not therapy. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TODAY=PX.today();
var CUT=[['days',LL('没拍出来的其他 364 天','The other 364 days not in the frame')],['cost',LL('背后的代价：加班、贷款、运气','The cost behind it: overtime, loans, luck')],['takes',LL('删掉的那几十张废片','The dozens of deleted takes')],['filter',LL('滤镜、角度和修图','Filters, angles and edits')],['ask',LL('他们也可能在羡慕别人','They may be envying someone too')]];
var SRC=[['career',LL('升职加薪','Career wins')],['travel',LL('旅行度假','Travel')],['home',LL('买房装修','Homes')],['body',LL('身材颜值','Looks and fitness')],['love',LL('恋爱结婚','Relationships')],['kids',LL('孩子成绩','Kids')]];
var PLAN=[['keep',LL('照常看','Keep as is')],['mute',LL('静音 30 天','Mute 30 days')],['three',LL('自己也设三天可见','Set mine to 3-day visible')],['less',LL('每天只刷一次','Scroll once a day')]];
function seed(){ return {cur:'p1',err:null,
 posts:[{id:'p1',t:L('大学室友晒升职，配图是新工牌和落地窗','College roommate’s promotion post: new badge, floor-to-ceiling window'),src:'career',st:4,cut:['days','cost'],want:null,step:'',clear:0},
  {id:'p2',t:L('前同事晒在冰岛看极光','Ex-colleague watching the northern lights in Iceland'),src:'travel',st:3,cut:['takes','filter'],want:false,step:'',clear:1},
  {id:'p3',t:L('表妹晒新房钥匙','Cousin holding the keys to a new flat'),src:'home',st:5,cut:[],want:null,step:'',clear:0}],
 wins:[{id:'w1',t:L('今天按时吃了午饭，没有边吃边回消息','Ate lunch on time without answering messages')},{id:'w2',t:L('把拖了两周的报销交了','Finally filed the expense claim I’d put off for two weeks')}],
 plan:{career:'mute',travel:'keep',home:'keep',body:'keep',love:'keep',kids:'keep'}}; }
var st=PX.store('funhouse',seed,1),S=st.s; function save(){ st.save(); }
var ERR={none:LL('写一句是哪条帖子让你不舒服。','Write which post stung.'),long:LL('一句话就好（60 字以内）。','One line is enough (60 characters).'),step:LL('写一个这周就能做的小步。','Write one small step you could take this week.'),win:LL('写一件小事，再小都算。','Write a small win — any size counts.')};
function cur(){ return S.posts.filter(function(x){ return x.id===S.cur; })[0]; }
function sn(k){ return T((SRC.filter(function(s){ return s[0]===k; })[0]||SRC[0])[1]); }
function mirror(x,i){ var w=['stretch','squash','wave'][i%3]; return '<button class="fh-mir '+w+(x.clear?' clear':'')+(x.id===S.cur?' on':'')+'" data-post="'+x.id+'" aria-pressed="'+(x.id===S.cur)+'"><span class="fh-glass"><span class="fh-ref">'+(x.clear?L('只是一面镜子','just a mirror'):esc(x.t))+'</span></span><span class="fh-plate"><b>'+sn(x.src)+'</b><small>'+(x.clear?L('已看清','Seen clearly'):L('刺痛 ','Sting ')+x.st+'/5')+'</small></span></button>'; }
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="fh-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function booth(){ var x=cur(); if(!x) return '<div class="fh-booth"><p class="fh-mut">'+L('选一面镜子走近看看，或者挂一面新的。','Step up to a mirror, or hang a new one.')+'</p></div>';
 var s1='<div class="fh-q"><h4>'+L('① 有多扎心','① How much it stung')+' <b>'+x.st+'/5</b></h4><input type="range" id="fhSt" min="1" max="5" value="'+x.st+'" aria-label="'+L('刺痛程度','Sting')+'"></div>';
 var s2='<div class="fh-q"><h4>'+L('② 这面镜子没照出来的','② What this mirror leaves out')+'</h4>'+CUT.map(function(c){ return '<label class="fh-chk"><input type="checkbox" data-cut="'+c[0]+'"'+(x.cut.indexOf(c[0])>=0?' checked':'')+'> '+esc(c[1])+'</label>'; }).join('')+'</div>';
 var s3='<div class="fh-q"><h4>'+L('③ 我真的想要这个吗？','③ Do I actually want this?')+'</h4><div class="fh-yn" role="radiogroup" aria-label="'+L('想不想要','Want it?')+'"><button role="radio" aria-checked="'+(x.want===true)+'" data-want="1">'+L('想要','Yes, I do')+'</button><button role="radio" aria-checked="'+(x.want===false)+'" data-want="0">'+L('其实不想','Not really')+'</button></div>'
  +(x.want===true?'<form id="fhS" class="fh-row" novalidate><input id="fhStep" maxlength="50" value="'+esc(x.step)+'" placeholder="'+L('这周能做的一小步','One small step this week')+'" aria-label="'+L('一小步','Small step')+'"><button class="fh-b">'+L('记下','Save')+'</button></form>'+errP(['step']):x.want===false?'<p class="fh-let">'+L('那是他们的目标，不是你的。刺痛是真的，但不用追。','That’s their goal, not yours. The sting is real, but you don’t have to chase it.')+'</p>':'')+'</div>';
 var can=x.cut.length>0&&(x.want===false||(x.want===true&&x.step));
 return '<div class="fh-booth"><small class="fh-tag">'+sn(x.src)+'</small><h3>'+esc(x.t)+'</h3>'+s1+s2+s3+'<div class="fh-row"><button class="fh-b gold" data-act="clear"'+(can&&!x.clear?'':' disabled')+'>'+(x.clear?L('镜子已经擦干净了','Mirror already cleared'):L('擦干净这面镜子','Clear this mirror'))+'</button>'+(!can&&!x.clear?'<span class="fh-mut">'+L('先勾一项②，再回答③','Tick something in ② and answer ③ first')+'</span>':'')+'<button class="fh-lk" data-act="del">'+L('取下这面','Take it down')+'</button></div></div>'; }
function paint(){ var cnt={}; S.posts.forEach(function(p){ cnt[p.src]=(cnt[p.src]||0)+1; }); var cl=S.posts.filter(function(p){ return p.clear; }).length;
 $('#app').innerHTML=PX.ribbon(L('帖子与人物虚构，不是心理治疗','Fictional posts and people; not therapy'))+'<div class="fh-wrap"><header class="fh-h"><div class="fh-tent" aria-hidden="true"></div><h1>Funhouse</h1><p>'+L('朋友圈里的高光，是哈哈镜：走近看清楚，再决定要不要追','Other people’s highlights are funhouse mirrors: look closely, then decide if you want it')+'</p><div class="fh-kpi"><span><b>'+S.posts.length+'</b>'+L('面镜子','mirrors')+'</span><span><b>'+cl+'</b>'+L('已看清','cleared')+'</span><span><b>'+S.wins.length+'</b>'+L('件小确幸','quiet wins')+'</span></div></header>'
 +'<section class="fh-hall" aria-label="'+L('镜子长廊','Hall of mirrors')+'">'+(S.posts.length?S.posts.map(mirror).join(''):'<div class="fh-none"><b>'+L('长廊空了','The hall is empty')+'</b><p>'+L('今天哪条帖子让你心里一沉？挂上来看看。','Which post made your stomach drop today? Hang it here.')+'</p></div>')+'</section>'
 +'<form id="fhA" class="fh-add" novalidate><input id="fhT" maxlength="80" placeholder="'+L('哪条帖子扎到你了','Which post stung')+'" aria-label="'+L('帖子','Post')+'"><select id="fhSrc" aria-label="'+L('类型','Kind')+'">'+SRC.map(function(s){ return '<option value="'+s[0]+'">'+esc(s[1])+'</option>'; }).join('')+'</select><button class="fh-b">'+L('挂上一面镜子','Hang a mirror')+'</button></form>'+errP(['none','long'])
 +'<div class="fh-grid">'+booth()+'<div class="fh-side"><section class="fh-jar"><h3>'+L('小确幸罐子','Quiet wins jar')+'</h3><p class="fh-mut">'+L('不会发朋友圈、但你自己知道的小事。','Small things you’d never post, but you know.')+'</p><ul>'+(S.wins.length?S.wins.map(function(w){ return '<li>'+esc(w.t)+'<button class="fh-x" data-rmw="'+w.id+'" aria-label="'+L('删除','Delete')+'">×</button></li>'; }).join(''):'<li class="fh-mut">'+L('罐子还空着。','The jar is empty.')+'</li>')+'</ul><form id="fhW" class="fh-row" novalidate><input id="fhWt" maxlength="50" placeholder="'+L('今天的一件小事','A small win today')+'" aria-label="'+L('小确幸','Quiet win')+'"><button class="fh-b">'+L('投进去','Drop it in')+'</button></form>'+errP(['win'])+'</section>'
 +'<section class="fh-diet"><h3>'+L('信息流节食','Feed diet')+'</h3><p class="fh-mut">'+L('哪类帖子最常扎到你，给它定个计划（只是计划，不会改任何 App）。','Which kinds sting most, and a plan for each (just a plan; no app is changed).')+'</p><table><tbody>'+SRC.map(function(s){ return '<tr><th>'+esc(s[1])+'<small>'+(cnt[s[0]]||0)+'</small></th><td><select data-plan="'+s[0]+'" aria-label="'+esc(s[1])+'">'+PLAN.map(function(p){ return '<option value="'+p[0]+'"'+(S.plan[s[0]]===p[0]?' selected':'')+'>'+esc(p[1])+'</option>'; }).join('')+'</select></td></tr>'; }).join('')+'</tbody></table><p class="fh-src">'+L('调查：51% 的受访者“已疲于伪装自己一切都好”（《2024 年幸福感报告》，转引自钛媒体）。','Survey: 51% say they are “tired of pretending everything is fine” (2024 Happiness Report, via TMTPost).')+'</p></section></div></div>'
 +'<div class="fh-foot"><button class="fh-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="fh-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('input',function(e){ if(e.target.id==='fhSt'){ var x=cur(); x.st=+e.target.value; save(); paint(); var el=$('#fhSt'); el&&el.focus(); } });
document.addEventListener('change',function(e){ var t=e.target,x=cur(); if(t.dataset.cut&&x){ x.clear=0; var k=x.cut.indexOf(t.dataset.cut); if(t.checked&&k<0) x.cut.push(t.dataset.cut); if(!t.checked&&k>=0) x.cut.splice(k,1); } else if(t.dataset.plan){ S.plan[t.dataset.plan]=t.value; } else return; save(); paint(); });
document.addEventListener('submit',function(e){ e.preventDefault(); var id=e.target.id,x=cur(); S.err=null;
 if(id==='fhA'){ var t=$('#fhT').value.trim(); if(!t) S.err='none'; else if(Array.from(t).length>60) S.err='long'; else { var n={id:PX.uid('p'),t:t,src:$('#fhSrc').value,st:3,cut:[],want:null,step:'',clear:0}; S.posts.unshift(n); S.cur=n.id; } }
 else if(id==='fhS'&&x){ var s=$('#fhStep').value.trim(); if(!s) S.err='step'; else { x.step=s; x.clear=0; PX.toast(L('变成你自己的一小步了','Now it’s a small step of your own')); } }
 else if(id==='fhW'){ var w=$('#fhWt').value.trim(); if(!w) S.err='win'; else S.wins.unshift({id:PX.uid('w'),t:w}); }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-post],[data-want],[data-rmw],[data-act]'); if(!b||b.disabled) return; var d=b.dataset,x=cur(); S.err=null;
 if(d.post){ S.cur=d.post; }
 else if(d.want!=null&&x){ x.want=d.want==='1'; x.clear=0; }
 else if(d.rmw){ S.wins=S.wins.filter(function(w){ return w.id!==d.rmw; }); }
 else if(d.act==='clear'&&x){ x.clear=1; PX.toast(L('镜子擦干净了','Mirror cleared')); if(S.posts.every(function(p){ return p.clear; })) PX.confetti&&PX.confetti(); }
 else if(d.act==='del'&&x){ PX.confirm(L('取下这面镜子？','Take this mirror down?'),esc(x.t),L('取下','Take down'),function(){ S.posts=S.posts.filter(function(p){ return p.id!==x.id; }); S.cur=S.posts[0]?S.posts[0].id:null; save(); paint(); },true); return; }
 else if(d.act==='csv'){ PX.csv('funhouse-mirrors.csv',[[L('帖子','Post'),L('类型','Kind'),L('刺痛 1–5','Sting 1–5'),L('没照出来的','Left out'),L('想要吗','Want it'),L('我的一小步','My small step'),L('已看清','Cleared')]].concat(S.posts.map(function(p){ return [T(p.t),sn(p.src),p.st,p.cut.map(function(c){ return T(CUT.filter(function(k){ return k[0]===c; })[0][1]); }).join(' / '),p.want==null?'':p.want?L('想要','yes'):L('不想','no'),p.step,p.clear?L('是','yes'):L('否','no')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('镜子、罐子和计划回到示例。','Mirrors, jar and plan return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
