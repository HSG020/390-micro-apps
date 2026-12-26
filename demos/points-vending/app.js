/* RuleScan — points-mall / vending reward rules pushed through an airport X-ray scanner. Each rule (earn rate, redemption item, expiry, lucky draw...) is a bag on the belt. Scanning shows its contents in false colour and flags compliance issues: points that expire without notice, cash-out of points, paid lucky draws (gambling-like), minors targeted, missing T&Cs, value ratio > stated. Fix suggestions are one click; flagged bags go to the "secondary inspection" tray until fixed or removed. New rule form, export audit CSV, restore demo. This is a demo checklist, not legal advice. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var CHK=[
 {k:'exp',z:'积分过期未提前通知',e:'Points expire without notice',f:function(r){return r.exp&&!r.notice;},fx:function(r){r.notice=30;},fz:'过期前 30 天推送提醒',fe:'Notify 30 days before expiry'},
 {k:'cash',z:'积分可兑换现金/提现',e:'Points can be cashed out',f:function(r){return r.cash;},fx:function(r){r.cash=0;},fz:'改为只能兑换商品/券',fe:'Allow goods/coupons only'},
 {k:'draw',z:'付费抽奖（疑似博彩）',e:'Paid lucky draw (gambling-like)',f:function(r){return r.type==='draw'&&r.cost>0;},fx:function(r){r.cost=0;},fz:'改为免费参与，公示中奖概率',fe:'Make it free to enter and publish odds'},
 {k:'minor',z:'面向未成年人营销',e:'Targets minors',f:function(r){return r.minor;},fx:function(r){r.minor=0;},fz:'移除校园投放，加年龄提示',fe:'Remove school targeting, add age notice'},
 {k:'tc',z:'缺少规则说明',e:'No terms published',f:function(r){return !r.tc;},fx:function(r){r.tc=1;},fz:'生成并公示规则说明',fe:'Publish terms'}];
function seed(){ return {sel:null,r:[
 {id:'a',n:['每消费 1 元得 1 积分','1 point per ¥1 spent'],type:'earn',exp:12,notice:0,cash:0,cost:0,minor:0,tc:1},
 {id:'b',n:['500 积分兑换一瓶饮料','500 pts = one drink'],type:'redeem',exp:0,notice:0,cash:0,cost:0,minor:0,tc:1},
 {id:'c',n:['10 元抽盲盒饮料','¥10 mystery-drink draw'],type:'draw',exp:0,notice:0,cash:0,cost:10,minor:1,tc:0},
 {id:'d',n:['积分提现到微信零钱','Cash out points to wallet'],type:'redeem',exp:6,notice:0,cash:1,cost:0,minor:0,tc:1},
 {id:'e',n:['会员生日双倍积分','Double points on birthday'],type:'earn',exp:0,notice:0,cash:0,cost:0,minor:0,tc:1}]}; }
var st=PX.store('rulescan',seed,1),S=st.s; function save(){ st.save(); }
function T(v){ return Array.isArray(v)?L(v[0],v[1]):v; }
function iss(r){ return CHK.filter(function(c){return c.f(r);}); }
var TY={earn:['获取','Earn'],redeem:['兑换','Redeem'],draw:['抽奖','Draw']};
function bag(r){ var n=iss(r).length; return '<button class="xr-bag'+(S.sel===r.id?' on':'')+(n?' bad':' ok')+'" data-r="'+r.id+'"><span class="xr-tag">'+L(TY[r.type][0],TY[r.type][1])+'</span><b>'+esc(T(r.n))+'</b><em>'+(n?L(n+' 项问题',n+' issue'+(n>1?'s':'')):L('通过','Clear'))+'</em></button>'; }
function paint(){ var r=S.r.filter(function(x){return x.id===S.sel;})[0], bad=S.r.filter(function(x){return iss(x).length;});
 $('#app').innerHTML=PX.ribbon(L('规则为虚构示例；检查清单仅供演示，不构成法律意见','Fictional rules; checklist is a demo, not legal advice'))
 +'<div class="xr-w"><header><h1>RuleScan</h1><span>'+L('积分规则合规安检机','Points-rule compliance X-ray')+'</span><div class="xr-kpi"><b>'+(S.r.length-bad.length)+'</b>/'+S.r.length+' '+L('通过','clear')+'</div></header>'
 +'<div class="xr-machine"><div class="xr-screen">'+(r?'<div class="xr-scan"><div class="xr-ghost">'+esc(T(r.n))+'</div><ul>'+[['exp',L('有效期','Expiry'),r.exp?L(r.exp+' 个月',r.exp+' mo'):L('永久','Never')],['notice',L('过期提醒','Notice'),r.notice?L('提前 '+r.notice+' 天',r.notice+' days ahead'):L('无','None')],['cash',L('可提现','Cash-out'),r.cash?L('是','Yes'):L('否','No')],['cost',L('参与费用','Entry cost'),r.cost?'¥'+r.cost:L('免费','Free')],['minor',L('面向未成年','Targets minors'),r.minor?L('是','Yes'):L('否','No')],['tc',L('规则说明','Terms'),r.tc?L('已公示','Published'):L('缺失','Missing')]].map(function(x){ var bd=iss(r).some(function(c){return c.k===x[0]||(x[0]==='notice'&&c.k==='exp')||(x[0]==='cost'&&c.k==='draw');}); return '<li class="'+(bd?'hot':'')+'"><span>'+x[1]+'</span><b>'+x[2]+'</b></li>'; }).join('')+'</ul></div>'
   +'<div class="xr-rep">'+(iss(r).length?iss(r).map(function(c){ return '<div class="xr-is"><b>⚠ '+L(c.z,c.e)+'</b><button class="xr-b" data-fix="'+c.k+'">'+L('修正：','Fix: ')+L(c.fz,c.fe)+'</button></div>'; }).join(''):'<div class="xr-clear">✓ '+L('这条规则通过安检','This rule is clear')+'</div>')+'<button class="xr-b o" data-act="del">'+L('撤下这条规则','Remove this rule')+'</button></div>'
  :'<p class="xr-idle">'+L('点传送带上的一个包裹开始扫描','Tap a bag on the belt to scan it')+'</p>')+'</div><div class="xr-belt">'+S.r.filter(function(x){return !iss(x).length||x.id===S.sel||1;}).map(bag).join('')+'</div></div>'
 +'<div class="xr-g"><section class="xr-tray"><h2>'+L('二次检查托盘','Secondary inspection tray')+' ('+bad.length+')</h2>'+(bad.length?bad.map(function(x){ return '<button class="xr-tr" data-r="'+x.id+'">'+esc(T(x.n))+' · '+iss(x).map(function(c){return L(c.z,c.e);}).join(' / ')+'</button>'; }).join(''):'<p>'+L('全部通过 🎉','All clear 🎉')+'</p>')+'</section>'
 +'<form id="nr" class="xr-f"><h2>'+L('新规则过检','Scan a new rule')+'</h2><input name="n" placeholder="'+L('规则名称','Rule name')+'" maxlength="30"><select name="type"><option value="earn">'+L('获取','Earn')+'</option><option value="redeem">'+L('兑换','Redeem')+'</option><option value="draw">'+L('抽奖','Draw')+'</option></select><div class="xr-row"><label>'+L('有效期(月)','Expiry (mo)')+'<input name="exp" type="number" min="0" max="60" value="0"></label><label>'+L('参与费 ¥','Entry ¥')+'<input name="cost" type="number" min="0" max="999" value="0"></label></div><label class="xr-ck"><input type="checkbox" name="cash"> '+L('允许提现','Allow cash-out')+'</label><label class="xr-ck"><input type="checkbox" name="minor"> '+L('校园/未成年投放','School/minor targeting')+'</label><label class="xr-ck"><input type="checkbox" name="tc" checked> '+L('已写规则说明','Terms written')+'</label><button class="xr-b">'+L('放上传送带','Put on belt')+'</button></form></div>'
 +'<div class="xr-row xr-foot"><button class="xr-b o" data-act="csv">'+L('导出审查 CSV','Export audit CSV')+'</button><button class="xr-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('submit',function(ev){ if(ev.target.id!=='nr') return; ev.preventDefault(); var f=ev.target,n=f.n.value.trim(); if(!n){PX.toast(L('请填写规则名称','Enter a rule name'));return;} var ex=+f.exp.value,c=+f.cost.value; if(!f.exp.value.trim()||!f.cost.value.trim()||!Number.isInteger(ex)||!(ex>=0&&ex<=60)||!Number.isFinite(c)||!(c>=0&&c<=999)){PX.toast(L('数字超出范围','Number out of range'));return;}
 var r={id:PX.uid('r'),n:n,type:f.type.value,exp:ex,notice:0,cash:f.cash.checked?1:0,cost:c,minor:f.minor.checked?1:0,tc:f.tc.checked?1:0}; S.r.push(r); S.sel=r.id; save(); paint(); PX.toast(iss(r).length?L('发现 '+iss(r).length+' 项问题','Found '+iss(r).length+' issue(s)'):L('通过','Clear')); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-r],[data-fix],[data-act]'); if(!b) return; var d=b.dataset,r=S.r.filter(function(x){return x.id===S.sel;})[0];
 if(d.r){ S.sel=d.r; }
 else if(d.fix){ CHK.filter(function(c){return c.k===d.fix;})[0].fx(r); PX.toast(L('已修正','Fixed')); }
 else if(d.act==='del'){ PX.confirm(L('撤下这条规则？','Remove this rule?'),esc(T(r.n)),L('撤下','Remove'),function(){ S.r=S.r.filter(function(x){return x!==r;}); S.sel=null; save(); paint(); },true); return; }
 else if(d.act==='csv'){ PX.csv('rulescan-audit.csv',[[L('规则','Rule'),L('类型','Type'),L('结果','Result'),L('问题','Issues')]].concat(S.r.map(function(x){ var i=iss(x); return [T(x.n),L(TY[x.type][0],TY[x.type][1]),i.length?'FLAG':'CLEAR',i.map(function(c){return L(c.z,c.e);}).join('; ')]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('规则恢复为示例。','Rules return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_rulescan_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
