/* ContactSheet — for photo anxiety (freezing up in group photos, hating how you look, dreading untagged posts). A film
   contact sheet: each frame is an upcoming or past photo moment. Pick one under the loupe to plan it: where to stand,
   which angle and smile feel like you, a retake limit, a polite "not this one" line and a "please ask before posting"
   line to copy (nothing is sent). After the photo, log anxiety before/after (0–10) and circle three kind or neutral notes
   in green instead of hunting flaws. A practice ladder (unedited selfie → photo of a friend → small group → big group)
   tracks small exposures. Add a moment with validation; CSV. Moments are fictional; no photos are taken or uploaded. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var POS={edge:LL('站边上','On the edge'),back:LL('后排','Back row'),mid:LL('中间','In the middle'),cam:LL('我来拍','I’ll take it')};
var ANG={q:LL('四分之三侧脸','Three-quarter angle'),f:LL('正脸','Straight on'),l:LL('看向别处','Looking away')};
var SM={c:LL('闭嘴微笑','Closed smile'),t:LL('露齿笑','Big smile'),n:LL('自然不笑','Neutral')};
var LAD=[LL('拍一张不修图的自拍，只看 3 秒','Take one unedited selfie, look for 3 seconds'),LL('给朋友拍一张，再让 TA 给你拍一张','Photograph a friend, then let them take one of you'),LL('三四个人的小合照','A small group of three or four'),LL('聚会大合照，不躲','A big group photo without hiding')];
function seed(){ return {view:'sheet',sel:'f1',err:null,lad:[1,1,0,0],moments:[
 {id:'f1',n:LL('周六同学聚会大合照','Saturday reunion group photo'),d:'10-25',a:7,pos:'edge',ang:'q',sm:'c',re:3,done:false,after:null,kind:[]},
 {id:'f2',n:LL('公司团建集体照','Team outing photo'),d:'11-02',a:5,pos:'back',ang:'q',sm:'n',re:2,done:false,after:null,kind:[]},
 {id:'f3',n:LL('闺蜜生日自拍','Best friend’s birthday selfie'),d:'10-12',a:6,pos:'mid',ang:'f',sm:'t',re:3,done:true,after:3,kind:[LL('笑得很真','My smile looked real'),LL('那天的外套好看','Nice jacket that day'),LL('大家都在笑','Everyone was laughing')]},
 {id:'f4',n:LL('毕业五周年照','Five-year grad photo'),d:'12-14',a:8,pos:'cam',ang:'l',sm:'c',re:2,done:false,after:null,kind:[]}]}; }
var st=PX.store('contactsheet',seed,1),S=st.s; function save(){ st.save(); }
var ERR={n:LL('名称 1–20 个字。','Name: 1–20 characters.'),d:LL('日期格式 MM-DD。','Date must be MM-DD.'),a:LL('焦虑度 0–10。','Anxiety: 0–10.'),k:LL('友善备注 2–30 个字，最多 3 条。','Kind note: 2–30 characters, up to 3.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="cs-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function M(id){ return S.moments.filter(function(m){ return m.id===id; })[0]; }
var NO=LL('这张我先不入镜啦，我帮大家拍！','I’ll sit this one out — let me take it for you!');
var ASK=LL('发朋友圈前给我看一眼好吗？我想挑一张自己舒服的～','Could you show me before posting? I’d like to pick one I’m comfy with.');
function chips(k,map,v){ return '<div class="cs-chips">'+Object.keys(map).map(function(x){ return '<button class="cs-chip'+(v===x?' on':'')+'" data-set="'+k+':'+x+'">'+T(map[x])+'</button>'; }).join('')+'</div>'; }
function sheet(){ return '<section class="cs-film"><div class="cs-holes"></div><div class="cs-frames">'+S.moments.map(function(m,i){ return '<button class="cs-frame'+(S.sel===m.id?' sel':'')+(m.done?' done':'')+'" data-sel="'+m.id+'"><span class="cs-no">'+(i+1)+'A</span><span class="cs-sil" aria-hidden="true">'+(m.pos==='cam'?'📷':'👥')+'</span><b>'+esc(T(m.n))+'</b><small>'+m.d+' · '+L('紧张 ','nerves ')+m.a+'/10'+(m.done?' → '+m.after:'')+'</small></button>'; }).join('')+'</div><div class="cs-holes"></div><p class="cs-edge">SAFETY FILM 400 · '+L('印样','CONTACT SHEET')+'</p></section>'; }
function loupe(){ var m=M(S.sel); if(!m) return '<section class="cs-loupe"><p>'+L('选一格放到放大镜下。','Pick a frame for the loupe.')+'</p></section>';
 return '<section class="cs-loupe"><h2>'+esc(T(m.n))+'</h2><p class="cs-mut">'+m.d+' · '+L('事前紧张 ','Nerves before ')+m.a+'/10</p>'
 +'<h3>'+L('站位','Where to stand')+'</h3>'+chips('pos',POS,m.pos)+'<h3>'+L('角度','Angle')+'</h3>'+chips('ang',ANG,m.ang)+'<h3>'+L('表情','Expression')+'</h3>'+chips('sm',SM,m.sm)
 +'<h3>'+L('重拍上限','Retake limit')+'</h3><div class="cs-chips">'+[1,2,3,5].map(function(n){ return '<button class="cs-chip'+(m.re===n?' on':'')+'" data-set="re:'+n+'">'+n+L(' 张',' shots')+'</button>'; }).join('')+'</div><p class="cs-mut">'+L('到上限就停，不再“再来一张”。','Stop at the limit — no “just one more”.')+'</p>'
 +'<div class="cs-lines"><p>“'+T(NO)+'”</p><button class="cs-b o" data-copy="no">'+L('复制婉拒','Copy opt-out')+'</button><p>“'+T(ASK)+'”</p><button class="cs-b o" data-copy="ask">'+L('复制发图前请示','Copy ask-first')+'</button></div>'
 +(m.done?'<div class="cs-after"><h3>'+L('拍完了：事后紧张 ','After: nerves ')+m.after+'/10</h3><ul>'+m.kind.map(function(k){ return '<li>◯ '+esc(T(k))+'</li>'; }).join('')+'</ul>'+(m.kind.length<3?'<form id="csK" class="cs-row" novalidate><input id="kN" maxlength="40" placeholder="'+L('一条友善或中性的观察','A kind or neutral observation')+'" aria-label="'+L('友善备注','Kind note')+'"><button class="cs-b">'+L('用绿笔圈上','Circle in green')+'</button></form>':'')+errP(['k'])+'</div>'
 :'<form id="csF" class="cs-row" novalidate><label>'+L('拍完后紧张度','Nerves after')+'<input id="fA" inputmode="numeric" placeholder="0–10"></label><button class="cs-b">'+L('标记已拍','Mark as taken')+'</button></form>'+errP(['a']))+'</section>'; }
function ladder(){ var done=S.lad.filter(Boolean).length; return '<section class="cs-card"><h2>'+L('练习阶梯','Practice ladder')+' · '+done+'/4</h2><ol class="cs-lad">'+LAD.map(function(x,i){ return '<li class="'+(S.lad[i]?'ok':'')+'"><label><input type="checkbox" data-lad="'+i+'"'+(S.lad[i]?' checked':'')+'> '+T(x)+'</label></li>'; }).join('')+'</ol><p class="cs-mut">'+L('一步一步来，不用一次到最上面。','One rung at a time; no need to reach the top at once.')+'</p></section>'
 +'<section class="cs-card"><h2>'+L('加一格','Add a frame')+'</h2><form id="csA" class="cs-row" novalidate><label>'+L('场合','Moment')+'<input id="aN" maxlength="30"></label><label>'+L('日期 MM-DD','Date MM-DD')+'<input id="aD" maxlength="5" placeholder="11-20"></label><label>'+L('紧张度 0–10','Nerves 0–10')+'<input id="aA" inputmode="numeric" value="5"></label><button class="cs-b">'+L('加到印样','Add to sheet')+'</button></form>'+errP(['n','d','a'])+'</section>'; }
function paint(){ var tabs=[['sheet',L('印样','Contact sheet')],['ladder',L('练习','Practice')]];
 $('#app').innerHTML=PX.ribbon(L('场合虚构；不拍照、不上传、不发送','Moments are fictional; nothing is photographed, uploaded or sent'))+'<div class="cs-wrap"><header class="cs-h"><div><h1>ContactSheet</h1><p>'+L('怕拍照、怕合照？先在印样上把每一格安排好','Dread photos? Plan each frame on the contact sheet first')+'</p></div><nav class="cs-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='ladder'?'<div class="cs-main">'+ladder()+'</div>':'<div class="cs-main">'+sheet()+loupe()+'</div>')+'<div class="cs-foot"><button class="cs-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="cs-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('change',function(e){ var c=e.target.closest('[data-lad]'); if(c){ S.lad[+c.dataset.lad]=c.checked?1:0; save(); paint(); } });
document.addEventListener('submit',function(e){ e.preventDefault(); var f=e.target,m=M(S.sel); S.err=null;
 if(f.id==='csF'){ var a=$('#fA').value.trim(); if(!/^(10|\d)$/.test(a)) S.err='a'; else { m.done=true; m.after=+a; PX.toast(m.after<m.a?L('比预想的轻松','Easier than expected'):L('辛苦了，已记下','Logged — well done')); } }
 else if(f.id==='csK'){ var k=$('#kN').value.trim(); if(Array.from(k).length<2||Array.from(k).length>30||m.kind.length>=3) S.err='k'; else m.kind.push(k); }
 else if(f.id==='csA'){ var n=$('#aN').value.trim(),d=$('#aD').value.trim(),aa=$('#aA').value.trim(); if(!n||Array.from(n).length>20) S.err='n'; else if(!/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d)||new Date('2000-'+d+'T00:00:00Z').toISOString().slice(5,10)!==d) S.err='d'; else if(!/^(10|\d)$/.test(aa)) S.err='a'; else { var x={id:PX.uid('f'),n:n,d:d,a:+aa,pos:'edge',ang:'q',sm:'c',re:3,done:false,after:null,kind:[]}; S.moments.push(x); S.sel=x.id; S.view='sheet'; } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sel],[data-set],[data-copy]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.sel) S.sel=d.sel;
 else if(d.set){ var p=d.set.split(':'),m=M(S.sel); m[p[0]]=p[0]==='re'?+p[1]:p[1]; }
 else if(d.copy){ PX.copy(T(d.copy==='no'?NO:ASK),function(){ PX.toast(L('已复制，由你自己发','Copied — send it yourself')); }); return; }
 else if(d.act==='csv'){ PX.csv('contactsheet.csv',[[L('场合','Moment'),L('日期','Date'),L('站位','Position'),L('角度','Angle'),L('表情','Expression'),L('重拍上限','Retakes'),L('事前紧张','Before'),L('事后紧张','After'),L('友善备注','Kind notes')]].concat(S.moments.map(function(m){ return [T(m.n),m.d,T(POS[m.pos]),T(ANG[m.ang]),T(SM[m.sm]),m.re,m.a,m.after==null?'':m.after,m.kind.map(T).join(' / ')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('印样和练习回到示例。','The sheet and practice return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
