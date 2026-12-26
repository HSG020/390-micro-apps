/* LockerDesk — a gym's locker wall at the front desk. Each door shows free, in use, overdue or out of order. Members
   take a locker with a wristband; valuables can be declared and kept at the desk against a receipt. Lockers still
   occupied at closing are cleared into a lost-and-found log. Fictional gym; no payment or messages. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var N=24,CLOSE=22*60;
function seed(){ var lk=[]; for(var i=1;i<=N;i++) lk.push({n:i,u:null,bad:false});
 lk[2].u={who:LL('陈女士','Ms Chen'),band:'B07',t:1080}; lk[5].u={who:LL('小吴','Wu'),band:'B12',t:1020}; lk[8].u={who:LL('赵先生','Mr Zhao'),band:'B03',t:900}; lk[13].u={who:LL('Lily','Lily'),band:'B21',t:1110}; lk[19].bad=true;
 return {lk:lk,t:1140,sel:3,err:null,draft:null,desk:[{id:'v1',who:LL('赵先生','Mr Zhao'),it:LL('手表','Watch'),no:'D-018',back:false}],lost:[{it:LL('蓝色水杯（17 号柜）','Blue water bottle (locker 17)'),d:LL('昨天','Yesterday'),ok:false}]}; }
// Shared legacy slots can hold a different demo. Copy only a complete own
// archive; prefer the new key, then legacy main, then newest matching backup.
// The legacy main slot and all recovery files are left byte-for-byte unchanged.
function isLegacyGymLocker(o){
 function obj(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
 function text(v){return typeof v==='string'||obj(v)&&typeof v.zh==='string'&&typeof v.en==='string';}
 function integer(v,min,max){return Number.isSafeInteger(v)&&v>=min&&v<=max;}
 function user(v){return v===null||obj(v)&&text(v.who)&&/^B(0[1-9]|[1-3][0-9]|40)$/.test(v.band)&&integer(v.t,0,CLOSE);}
 return obj(o)&&integer(o.t,0,CLOSE)&&integer(o.sel,1,N)&&(o.err===null||text(o.err))
  &&(o.draft===null||obj(o.draft)&&typeof o.draft.w==='string'&&typeof o.draft.b==='string'&&typeof o.draft.v==='boolean'&&typeof o.draft.i==='string')
  &&Array.isArray(o.lk)&&o.lk.length===N&&o.lk.every(function(x,i){return obj(x)&&x.n===i+1&&typeof x.bad==='boolean'&&user(x.u);})
  &&Array.isArray(o.desk)&&o.desk.every(function(x){return obj(x)&&typeof x.id==='string'&&x.id.length>0&&text(x.who)&&text(x.it)&&typeof x.no==='string'&&typeof x.back==='boolean';})
  &&Array.isArray(o.lost)&&o.lost.every(function(x){return obj(x)&&text(x.it)&&text(x.d)&&typeof x.ok==='boolean';});
}
try{if(localStorage.getItem('px_gym-locker_v1')===null){
 var legacyKey='px_lockerdesk_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyGymLocker(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_gym-locker_v1',raw);
}}catch(ignore){}
var st=PX.store('gym-locker',seed,1),S=st.s; function save(){ st.save(); }
function tx(v){ return typeof v==='string'?v:T(v); }
function clock(m){ return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2); }
function over(l){ return l.u&&(S.t-l.u.t>180); }
function state(l){ return l.bad?'bad':!l.u?'free':over(l)?'over':'use'; }
var SN={free:LL('空闲','Free'),use:LL('使用中','In use'),over:LL('超 3 小时','Over 3 hours'),bad:LL('待维修','Out of order')};
function paint(){
 var cur=S.lk[S.sel-1],dr=S.draft||{},cnt={free:0,use:0,over:0,bad:0}; S.lk.forEach(function(x){ cnt[state(x)]++; });
 $('#app').innerHTML=PX.ribbon(L('健身房与会员为虚构示例；不收费也不发消息','The gym and members are fictional; no charges or messages'))+'<div class="cg-wrap"><header class="cg-h"><h1>LockerDesk</h1><p>'+L('一面柜墙：绿色空闲，蓝色在用，橙色超过 3 小时，灰色待修。会员凭手环开柜；手表、现金这类贵重物品可以当面声明、交前台保管拿号牌。打烊时没清的柜子统一清出，物品进失物登记。','One wall of lockers: green free, blue in use, orange over three hours, grey out of order. Members open a locker with their wristband; watches, cash and other valuables can be declared and kept at the desk against a tag. At closing, uncleared lockers are emptied into the lost-and-found log.')+'</p></header>'
 +'<div class="cg-kpi"><div><b>'+clock(S.t)+'</b><span>'+L('现在 · '+clock(CLOSE)+' 打烊','Now · closes '+clock(CLOSE))+'</span></div><div><b>'+cnt.free+'</b><span>'+T(SN.free)+'</span></div><div><b>'+(cnt.use+cnt.over)+'</b><span>'+T(SN.use)+'</span></div><div class="'+(cnt.over?'warn':'')+'"><b>'+cnt.over+'</b><span>'+T(SN.over)+'</span></div></div>'
 +'<div class="cg-main"><section class="cg-card"><div class="cg-wall" role="grid">'+S.lk.map(function(x){ var s=state(x); return '<button class="cg-door '+s+(x.n===S.sel?' on':'')+'" data-lk="'+x.n+'" aria-label="'+L(x.n+' 号柜 ',' Locker '+x.n+' ')+T(SN[s])+'"><span>'+x.n+'</span><i></i></button>'; }).join('')+'</div><div class="cg-row"><button class="cg-b o" data-act="t30">'+L('过 30 分钟','Plus 30 minutes')+'</button><button class="cg-b o" data-act="close">'+L('打烊清柜','Close and clear')+'</button></div></section>'
 +'<section class="cg-card"><h2>'+L(S.sel+' 号柜 · ','Locker '+S.sel+' · ')+T(SN[state(cur)])+'</h2>'
 +(cur.bad?'<p class="cg-note">'+L('这个柜子报修了，暂不分配。','This locker is reported broken and will not be assigned.')+'</p><button class="cg-b o" data-act="fix">'+L('修好了','Repaired')+'</button>'
 :cur.u?'<p class="cg-note">'+L('会员 ','Member ')+'<b>'+esc(tx(cur.u.who))+'</b> · '+L('手环 ','band ')+esc(cur.u.band)+' · '+L(clock(cur.u.t)+' 开柜','opened '+clock(cur.u.t))+(over(cur)?' · <b class="cg-o">'+L('已超 3 小时','over 3 hours')+'</b>':'')+'</p><div class="cg-row"><button class="cg-b" data-act="out">'+L('退柜','Check out')+'</button><button class="cg-lk" data-act="broke">'+L('报修','Report broken')+'</button></div>'
 :'<form id="af" class="cg-form" novalidate><div class="cg-two"><label>'+L('会员称呼','Member')+'<input id="a-w" maxlength="12" value="'+esc(dr.w||'')+'"></label><label>'+L('手环号（B01–B40）','Wristband (B01–B40)')+'<input id="a-b" maxlength="3" value="'+esc(dr.b||'')+'"></label></div><label class="cg-chk"><input type="checkbox" id="a-v"'+(dr.v?' checked':'')+'>'+L('有贵重物品要交前台','Has valuables for the desk')+'</label><label>'+L('贵重物品（勾选后必填）','Valuables (required if ticked)')+'<input id="a-i" maxlength="16" value="'+esc(dr.i||'')+'"></label><button class="cg-b">'+L('开柜','Assign locker')+'</button></form><button class="cg-lk" data-act="broke">'+L('报修','Report broken')+'</button>')
 +(S.err?'<p class="cg-err" role="alert">'+T(S.err)+'</p>':'')
 +'<h2>'+L('前台保管','Kept at the desk')+'</h2>'+(S.desk.filter(function(v){ return !v.back; }).length?'<ul class="cg-list">'+S.desk.filter(function(v){ return !v.back; }).map(function(v){ return '<li><b>'+esc(v.no)+'</b><span>'+esc(tx(v.who))+' · '+esc(tx(v.it))+'</span><button class="cg-b o" data-back="'+v.id+'">'+L('已归还','Returned')+'</button></li>'; }).join('')+'</ul>':'<p class="cg-note">'+L('前台没有代管物品。','Nothing kept at the desk.')+'</p>')+'</section></div>'
 +'<section class="cg-card"><h2>'+L('失物登记','Lost and found')+'</h2>'+(S.lost.length?'<ul class="cg-list">'+S.lost.slice().reverse().map(function(x,i){ var k=S.lost.length-1-i; return '<li class="'+(x.ok?'ok':'')+'"><span>'+esc(tx(x.it))+'</span><small>'+esc(tx(x.d))+'</small>'+(x.ok?'<em>'+L('已认领','Claimed')+'</em>':'<button class="cg-b o" data-claim="'+k+'">'+L('认领','Claimed')+'</button>')+'</li>'; }).join('')+'</ul>':'<p class="cg-note">'+L('没有失物。','Nothing in lost and found.')+'</p>')+'</section>'
 +'<div class="cg-foot"><button class="cg-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="cg-lk" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(e){ if(e.target.id!=='af') return; e.preventDefault(); var w=$('#a-w').value.trim(),b=$('#a-b').value.trim().toUpperCase(),v=$('#a-v').checked,it=$('#a-i').value.trim(),cur=S.lk[S.sel-1]; S.draft={w:w,b:b,v:v,i:it};
 if(!w) S.err=LL('写一下会员称呼','Enter the member\'s name');
 else if(!/^B(0[1-9]|[1-3][0-9]|40)$/.test(b)) S.err=LL('手环号是 B01 到 B40','Wristband must be B01 to B40');
 else if(S.lk.some(function(x){ return x.u&&x.u.band===b; })) S.err=LL('这个手环已经开着一个柜','That wristband already has a locker');
 else if(v&&it.length<2) S.err=LL('勾了贵重物品就写一下是什么','You ticked valuables — say what they are');
 else if(S.t>=CLOSE-30) S.err=LL('打烊前 30 分钟不再开新柜','No new lockers in the last 30 minutes');
 else { cur.u={who:w,band:b,t:S.t}; if(v){ var no='D-'+('00'+(S.desk.length+19)).slice(-3); S.desk.push({id:PX.uid(),who:w,it:it,no:no,back:false}); PX.toast(L('前台号牌 '+no,'Desk tag '+no)); } S.err=null; S.draft=null; }
 save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-lk],[data-act],[data-back],[data-claim]'); if(!t) return; var d=t.dataset,cur=S.lk[S.sel-1];
 if(d.lk){ S.sel=+d.lk; S.err=null; S.draft=null; save(); paint(); return; }
 if(d.back){ S.desk.forEach(function(v){ if(v.id===d.back) v.back=true; }); save(); paint(); return; }
 if(d.claim!=null){ S.lost[+d.claim].ok=true; save(); paint(); return; }
 if(d.act==='t30'){ if(S.t>=CLOSE){ PX.toast(L('已经打烊','Already closed')); return; } S.t+=30; save(); paint(); return; }
 if(d.act==='out'){ cur.u=null; save(); paint(); return; }
 if(d.act==='broke'){ cur.bad=true; save(); paint(); return; }
 if(d.act==='fix'){ cur.bad=false; save(); paint(); return; }
 if(d.act==='close'){ var occ=S.lk.filter(function(x){ return x.u; }); PX.confirm(L('打烊清柜？','Close and clear?'),L('还有 '+occ.length+' 个柜在用，会清出物品并登记失物。',occ.length+' lockers still in use will be emptied into lost and found.'),L('清柜','Clear'),function(){ occ.forEach(function(x){ S.lost.push({it:LL(x.n+' 号柜：'+(x.u.who.zh||x.u.who)+' 的物品',(x.u.who.en||x.u.who)+'\'s things (locker '+x.n+')'),d:LL('今天打烊','Today at closing'),ok:false}); x.u=null; }); S.t=CLOSE; save(); paint(); },true); return; }
 if(d.act==='csv'){ var rows=[[L('柜号','Locker'),L('状态','Status'),L('会员','Member'),L('手环','Band'),L('开柜','Opened')]]; S.lk.forEach(function(x){ rows.push([x.n,T(SN[state(x)]),x.u?tx(x.u.who):'',x.u?x.u.band:'',x.u?clock(x.u.t):'']); }); rows.push([], [L('前台号牌','Desk tag'),L('会员','Member'),L('贵重物品','Valuables'),L('状态','Status')]); S.desk.forEach(function(v){rows.push([v.no,tx(v.who),tx(v.it),v.back?L('已归还','Returned'):L('前台保管','At desk')]);}); rows.push([], [L('失物','Lost item'),L('登记时间','Recorded'),L('状态','Status')]); S.lost.forEach(function(x){rows.push([tx(x.it),tx(x.d),x.ok?L('已认领','Claimed'):L('待认领','Unclaimed')]);}); PX.csv('lockerdesk.csv',rows); return; }
 if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('柜墙和登记回到示例。','The wall and logs return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); } });
HD.onLang(function(){ S=st.s; S.err=null; paint(); }); paint();
})();
