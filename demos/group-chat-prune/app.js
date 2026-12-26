/* PruneChat — for group-chat overload: a bonsai where every group chat is a branch, its leaves the daily message load.
   Each branch shows messages per day, how long since something useful, whether it @-mentions you. Tap one to tend it:
   keep, mute, fold into a once-a-day digest at a time you choose, or leave (family/work groups ask first, and a polite
   exit line is drafted to copy — nothing is sent). Pruned branches leave a stub you can regrow (undo). The pot shows
   notifications saved per day. Add a group with validation; trim log; CSV. Groups and numbers are fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var KIND={fam:LL('家人','Family'),work:LL('工作','Work'),hob:LL('兴趣','Hobby'),promo:LL('优惠/广告','Deals/ads'),old:LL('旧同学','Old classmates')};
var ACT={keep:LL('保留','Keep'),mute:LL('免打扰','Mute'),digest:LL('每日汇总','Daily digest'),leave:LL('已退群','Left')};
function seed(){ return {view:'tree',sel:'g2',err:null,dg:'21:00',log:[],groups:[
 {id:'g1',n:LL('相亲相爱一家人','Family, with love'),k:'fam',m:60,u:2,at:1,a:'keep'},
 {id:'g2',n:LL('618 省钱福利群','Big Sale Deals'),k:'promo',m:240,u:40,at:0,a:'keep'},
 {id:'g3',n:LL('项目 A 对接群','Project A sync'),k:'work',m:85,u:1,at:1,a:'keep'},
 {id:'g4',n:LL('高中 3 班','High school class 3'),k:'old',m:35,u:90,at:0,a:'keep'},
 {id:'g5',n:LL('周末骑行队','Weekend cycling'),k:'hob',m:20,u:3,at:1,a:'keep'},
 {id:'g6',n:LL('小区团购 2 群','Estate group-buy #2'),k:'promo',m:120,u:25,at:0,a:'mute'},
 {id:'g7',n:LL('读书会','Book club'),k:'hob',m:8,u:6,at:0,a:'keep'}]}; }
var st=PX.store('prunechat',seed,1),S=st.s; function save(){ st.save(); }
var ERR={n:LL('群名 1–16 个字，不能重复。','Group name: 1–16 characters, not a duplicate.'),m:LL('每天消息数填 0–999 的整数。','Messages per day: a whole number 0–999.'),u:LL('“多久没有用的消息”填 0–365 天。','Days since something useful: 0–365.'),t:LL('汇总时间格式 HH:MM。','Digest time must be HH:MM.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="pc-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function G(id){ return S.groups.filter(function(g){ return g.id===id; })[0]; }
function advice(g){ if(g.k==='fam'||g.k==='work') return g.m>50&&!g.at?'digest':'keep'; if(g.u>=30&&!g.at) return 'leave'; if(g.m>=100) return g.k==='promo'?'leave':'mute'; if(g.u>=14) return 'digest'; return 'keep'; }
function load(g){ return g.a==='keep'?g.m:g.a==='digest'?Math.min(1,g.m):0; }
function saved(){ return S.groups.reduce(function(s,g){ return s+(g.m-load(g)); },0); }
function exitLine(g){ return g.k==='old'?L('大家好，我在清理手机群聊，先退啦，有事随时私信我～','Hi all — tidying my chats so I’m stepping out. Message me any time!'):g.k==='promo'?L('（广告群可直接退出，无需留言）','(Deal groups: just leave, no message needed)'):L('最近消息有点多，我先退出群聊，有需要请私信我，谢谢理解！','Things are busy so I’m leaving the group for now — please message me directly if you need me. Thanks!'); }
function tree(){ var gs=S.groups; return '<div class="pc-stage"><div class="pc-tree">'+gs.map(function(g,i){ var left=i%2===0,top=40+i*(300/Math.max(gs.length,1)),cut=g.a==='leave',len=cut?40:110+Math.min(g.m,240)/2,leaves=cut?0:g.a==='mute'?2:Math.max(1,Math.min(9,Math.round(g.m/25)));
  var lv=''; for(var k=0;k<leaves;k++) lv+='<i style="--k:'+k+'" class="'+(g.a==='mute'?'dry':'')+'"></i>';
  return '<button class="pc-br '+(left?'l':'r')+(cut?' cut':'')+(S.sel===g.id?' sel':'')+'" data-sel="'+g.id+'" style="top:'+top+'px;--len:'+len+'px" aria-label="'+esc(T(g.n))+'"><span class="pc-wood"></span><span class="pc-lv">'+lv+'</span><span class="pc-tag">'+esc(T(g.n))+'<small>'+(cut?T(ACT.leave):g.m+L(' 条/天',' /day'))+'</small></span></button>'; }).join('')+'<span class="pc-trunk"></span></div><div class="pc-pot"><b>'+saved()+'</b><span>'+L('每天少收的提醒','fewer pings a day')+'</span></div></div>'; }
function panel(){ var g=G(S.sel); if(!g) return '<section class="pc-card"><p class="pc-mut">'+L('点一根枝条来修剪。','Tap a branch to tend it.')+'</p></section>'; var ad=advice(g),warm=g.k==='fam'||g.k==='work';
 return '<section class="pc-card"><h2>'+esc(T(g.n))+'</h2><p class="pc-meta">'+T(KIND[g.k])+' · '+g.m+L(' 条/天',' msgs/day')+' · '+(g.u?L(g.u+' 天没看到有用消息',g.u+' days since anything useful'):L('今天就有有用消息','useful today'))+(g.at?' · '+L('常 @ 我','often @s me'):'')+'</p><p class="pc-adv">'+L('园丁建议：','Gardener suggests: ')+'<b>'+T(ACT[ad])+'</b></p>'
 +'<div class="pc-acts">'+['keep','mute','digest','leave'].map(function(a){ return '<button class="pc-b'+(g.a===a?' on':'')+(a==='leave'?' cut':'')+'" data-a="'+a+'">'+(a==='leave'&&g.a!=='leave'?L('剪掉（退群）','Prune (leave)'):T(ACT[a]))+'</button>'; }).join('')+'</div>'
 +(g.a==='digest'?'<form id="pcD" class="pc-row" novalidate><label>'+L('每天汇总时间','Digest time')+'<input id="dT" value="'+esc(S.dg)+'" maxlength="5"></label><button class="pc-b">'+L('保存','Save')+'</button></form>'+errP(['t']):'')
 +(g.a==='leave'?'<div class="pc-exit"><p>'+esc(exitLine(g))+'</p><button class="pc-b" data-act="copy">'+L('复制退群留言','Copy exit line')+'</button><button class="pc-lk" data-a="keep">'+L('重新长回来（撤销）','Regrow (undo)')+'</button></div>':'')
 +(warm&&g.a!=='leave'?'<p class="pc-mut">'+L('家人和工作群更适合“免打扰 + 汇总”，退群前会再确认。','Family and work groups suit mute + digest; leaving asks again.')+'</p>':'')+'</section>'
 +'<section class="pc-card"><h3>'+L('嫁接一根新枝','Graft a new branch')+'</h3><form id="pcA" class="pc-row" novalidate><label>'+L('群名','Group')+'<input id="aN" maxlength="30"></label><label>'+L('类型','Type')+'<select id="aK">'+Object.keys(KIND).map(function(k){ return '<option value="'+k+'">'+T(KIND[k])+'</option>'; }).join('')+'</select></label><label>'+L('每天消息','Msgs/day')+'<input id="aM" inputmode="numeric" value="30"></label><label>'+L('多久没用（天）','Days since useful')+'<input id="aU" inputmode="numeric" value="7"></label><button class="pc-b">'+L('加上','Add')+'</button></form>'+errP(['n','m','u'])+'</section>'; }
function logV(){ return '<section class="pc-card wide"><h2>'+L('修剪记录','Trim log')+'</h2>'+(S.log.length?'<ol class="pc-log">'+S.log.slice().reverse().map(function(x){ return '<li><b>'+esc(T(x.n))+'</b> → '+T(ACT[x.a])+' <small>'+new Date(x.t).toLocaleString(HD.lang==='en'?'en-GB':'zh-CN')+'</small></li>'; }).join('')+'</ol>':'<p class="pc-mut">'+L('还没修剪过。去盆景里点一根枝条试试。','Nothing trimmed yet — tap a branch on the bonsai.')+'</p>')+'<table class="pc-tab"><thead><tr><th>'+L('群','Group')+'</th><th>'+L('现在','Now')+'</th><th>'+L('每天提醒','Pings/day')+'</th></tr></thead><tbody>'+S.groups.map(function(g){ return '<tr><td>'+esc(T(g.n))+'</td><td>'+T(ACT[g.a])+'</td><td>'+load(g)+' / '+g.m+'</td></tr>'; }).join('')+'</tbody></table></section>'; }
function paint(){ var tabs=[['tree',L('盆景','Bonsai')],['log',L('记录','Log')]];
 $('#app').innerHTML=PX.ribbon(L('群聊与数字虚构；不会读取或发送任何消息','Groups and numbers are fictional; nothing is read or sent'))+'<div class="pc-wrap"><header class="pc-h"><div><h1>PruneChat</h1><p>'+L('群聊太多？像修盆景一样，一根一根剪','Too many group chats? Prune them like a bonsai, one branch at a time')+'</p></div><nav class="pc-tabs">'+tabs.map(function(t){ return '<button aria-pressed="'+(S.view===t[0])+'" data-view="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav></header>'
 +(S.view==='log'?logV():'<div class="pc-main">'+tree()+'<div class="pc-side">'+panel()+'</div></div>')+'<div class="pc-foot"><button class="pc-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="pc-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function setA(g,a){ g.a=a; S.log.push({n:g.n,a:a,t:Date.now()}); if(a==='leave') PX.toast(L('已剪掉这根枝','Branch pruned')); }
document.addEventListener('submit',function(e){ e.preventDefault(); var f=e.target; S.err=null;
 if(f.id==='pcA'){ var n=$('#aN').value.trim(),m=$('#aM').value.trim(),u=$('#aU').value.trim(); if(!n||Array.from(n).length>16||S.groups.some(function(g){ return T(g.n)===n; })) S.err='n'; else if(!/^\d{1,3}$/.test(m)) S.err='m'; else if(!/^\d{1,3}$/.test(u)||+u>365) S.err='u'; else { var g={id:PX.uid('g'),n:n,k:$('#aK').value,m:+m,u:+u,at:0,a:'keep'}; S.groups.push(g); S.sel=g.id; } }
 else if(f.id==='pcD'){ var v=$('#dT').value.trim(); if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) S.err='t'; else { S.dg=v; PX.toast(L('每天 '+v+' 汇总一次','Digest daily at '+v)); } }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-view],[data-act],[data-sel],[data-a]'); if(!t||t.disabled) return; var d=t.dataset; S.err=null;
 if(d.view) S.view=d.view;
 else if(d.sel) S.sel=d.sel;
 else if(d.a){ var g=G(S.sel); if(d.a==='leave'&&(g.k==='fam'||g.k==='work')&&g.a!=='leave'){ PX.confirm(L('真的退出这个群？','Really leave this group?'),L('家人/工作群退出后可能需要别人重新拉你。也可以先试试免打扰 + 每日汇总。','You may need someone to re-add you. Mute + digest is an option too.'),L('退群','Leave'),function(){ setA(g,'leave'); save(); paint(); }); return; } setA(g,d.a); }
 else if(d.act==='copy'){ PX.copy(exitLine(G(S.sel)),function(){ PX.toast(L('已复制，由你自己发送','Copied — send it yourself')); }); return; }
 else if(d.act==='csv'){ PX.csv('prunechat.csv',[[L('群','Group'),L('类型','Type'),L('每天消息','Msgs/day'),L('多久没用（天）','Days since useful'),L('现在','Now'),L('建议','Suggested'),L('每天提醒','Pings/day')]].concat(S.groups.map(function(g){ return [T(g.n),T(KIND[g.k]),g.m,g.u,T(ACT[g.a]),T(ACT[advice(g)]),load(g)]; })).concat([[],[L('群','Group'),L('修剪时间','Trim time'),L('动作','Action')]],S.log.map(function(x){return [T(x.n),new Date(x.t).toISOString(),T(ACT[x.a])];}))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('盆景和记录回到示例。','The bonsai and log return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
