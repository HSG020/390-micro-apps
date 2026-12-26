/* JuryBox — five rule-based "jurors" review a code change and vote. Each juror checks one thing (secrets, tests, size, debug leftovers, docs). Toggle hunks of the diff in or out and watch the votes move; overrule any juror with a reason; the majority decides. Votes and reasons are computed live from the included hunks, so they always follow the current language. Sample diffs are fictional; no real model is called. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var PRS={
 pay:{t:['给结账加优惠码','Add promo codes to checkout'],h:[
  {f:'src/checkout/promo.js',l:['+export function applyPromo(cart, code) {','+  const rule = RULES[code.toUpperCase()];','+  if (!rule) return cart;','+  return { ...cart, total: cart.total * (1 - rule.off) };','+}'],api:1},
  {f:'src/checkout/promo.test.js',l:['+test("10% off", () => {','+  expect(applyPromo({total:100},"save10").total).toBe(90);','+});'],test:1},
  {f:'src/checkout/index.js',l:['+  console.log("promo", code);','+  cart = applyPromo(cart, code);'],dbg:1},
  {f:'README.md',l:['+## Promo codes','+Pass `code` to `applyPromo(cart, code)`.'],doc:1}]},
 mail:{t:['接入邮件发送服务','Wire up the mail service'],h:[
  {f:'src/mail/client.js',l:['+const KEY = "sk_live_51Hx…demo";','+export const send = (to, body) => post(API, { to, body, key: KEY });'],secret:1,api:1},
  {f:'src/mail/templates.js',l:['+export const welcome = name => `Hi ${name}, welcome aboard`;','+console.log("template loaded");'],api:1,dbg:1},
  {f:'src/mail/client.test.js',l:['+it("sends", async () => { await send("a@example.com", "hi"); });'],test:1}]},
 big:{t:['重写报表模块','Rewrite the reports module'],h:[
  {f:'src/reports/build.js',l:['+// 240 lines: new aggregation pipeline','+export function build(rows) { /* … */ }'],big:240,api:1},
  {f:'src/reports/legacy.js',l:['-// 180 lines removed'],big:180},
  {f:'src/reports/debug.js',l:['+debugger;','+window.__reports = build;'],dbg:1}]}};
var J=['sec','test','size','dbg','doc'];
function JN(){ return {sec:[L('安检员','Gatekeeper'),L('不许把密钥写进代码','No secrets in code')],test:[L('测试官','Tester'),L('改了代码就要有测试','Code changes need tests')],size:[L('尺子','Ruler'),L('一次改动不超过 300 行','Under 300 lines per change')],dbg:[L('清洁工','Sweeper'),L('不留调试代码','No debug leftovers')],doc:[L('图书管理员','Librarian'),L('改了接口就要更新文档','API changes need docs')]}; }
function seed(){ return {pr:'pay',off:{},over:{},why:{}}; }
var st=PX.store('jurybox',seed,1),S=st.s; function save(){ st.save(); }
function inc(){ var p=PRS[S.pr]; return p.h.filter(function(h,i){ return !S.off[S.pr+i]; }); }
function size(hs){ return hs.reduce(function(a,h){ return a+(h.big||h.l.length); },0); }
function judge(k,hs){ var code=hs.filter(function(h){return !h.test&&!h.doc;});
 if(!hs.length) return null;
 if(k==='sec'){ var s=hs.filter(function(h){return h.secret;}); return s.length?[0,L('发现疑似密钥：'+s[0].f,'Looks like a secret in '+s[0].f)]:[1,L('没看到密钥','No secrets found')]; }
 if(k==='test'){ if(!code.length) return [1,L('没有代码改动','No code changed')]; return hs.some(function(h){return h.test;})?[1,L('有对应测试','Tests included')]:[0,L('改了 '+code.length+' 处代码却没有测试','Changed '+code.length+' code hunks with no tests')]; }
 if(k==='size'){ var n=size(hs); return n<=300?[1,L('共 '+n+' 行，尺寸合适',n+' lines, fine')]:[0,L('共 '+n+' 行，建议拆开',n+' lines; please split it')]; }
 if(k==='dbg'){ var d=hs.filter(function(h){return h.dbg;}); return d.length?[0,L('留有调试代码：'+d[0].f,'Debug code left in '+d[0].f)]:[1,L('很干净','Clean')]; }
 if(k==='doc'){ var a=hs.some(function(h){return h.api;}); if(!a) return [1,L('没有改接口','No API changes')]; return hs.some(function(h){return h.doc;})?[1,L('文档已更新','Docs updated')]:[0,L('接口变了，文档没跟上','API changed but docs didn’t')]; } }
function votes(){ var hs=inc(); return J.map(function(k){ var r=judge(k,hs); if(!r) return null; var o=S.over[S.pr+k]; return {k:k,v:o!=null?o:r[0],auto:r[0],why:r[1],over:o!=null}; }); }
function paint(){ var p=PRS[S.pr],N=JN(),V=votes(),hs=inc(),yes=V.filter(function(v){return v&&v.v;}).length,valid=V[0]!==null;
 $('#app').innerHTML=PX.ribbon(L('演示：示例代码虚构，评审员是写死的规则，不调用 AI','Demo: fictional sample code; jurors are fixed rules, no AI is called'))
 +'<div class="jb-w"><header><h1>JuryBox</h1><span>'+L('五位评审员给代码改动投票，少数服从多数','Five jurors vote on a code change; the majority rules')+'</span></header>'
 +'<div class="jb-prs">'+Object.keys(PRS).map(function(k){return '<button data-pr="'+k+'" aria-pressed="'+(S.pr===k)+'">'+L(PRS[k].t[0],PRS[k].t[1])+'</button>';}).join('')+'</div>'
 +'<div class="jb-g"><section class="jb-diff"><h2>'+L('改动','Diff')+' <small>'+L('勾掉某块，看投票怎么变','Untick a hunk to see the votes change')+'</small></h2>'+p.h.map(function(h,i){ var on=!S.off[S.pr+i]; return '<div class="jb-hunk'+(on?'':' off')+'"><label><input type="checkbox" data-hk="'+i+'"'+(on?' checked':'')+'><code>'+PX.esc(h.f)+'</code><small>'+(h.big||h.l.length)+L(' 行',' lines')+'</small></label><pre>'+h.l.map(function(x){return '<span class="'+(x[0]==='-'?'del':'add')+'">'+PX.esc(x)+'</span>';}).join('\n')+'</pre></div>'; }).join('')+'</section>'
 +'<section class="jb-bench"><div class="jb-verdict '+(valid?(yes>=3?'ok':'no'):'none')+'">'+(valid?'<b>'+(yes>=3?L('通过','Approved'):L('驳回','Rejected'))+'</b><span>'+yes+' : '+(5-yes)+'</span>':'<b>'+L('没有可评审的改动','Nothing to judge')+'</b><span>'+L('至少勾选一块改动','Tick at least one hunk')+'</span>')+'</div>'
 +'<ol class="jb-jury">'+J.map(function(k,i){ var v=V[i]; return '<li class="'+(v?(v.v?'y':'n'):'')+'"><div class="jb-face" aria-hidden="true">'+(v?(v.v?'✓':'✗'):'·')+'</div><div><b>'+N[k][0]+'</b><small>'+N[k][1]+'</small>'+(v?'<p>'+v.why+(v.over?' <em>'+L('（已被推翻：','(overruled: ')+(S.why[S.pr+k]==='ctx'?L('有上下文，例外处理','context makes it an exception'):L('稍后补上','will follow up'))+L('）',')')+'</em>':'')+'</p>':'')+'</div>'+(v?(v.over?'<button class="jb-b o" data-undo="'+k+'">'+L('撤销推翻','Undo overrule')+'</button>':'<button class="jb-b o" data-over="'+k+'">'+L('推翻','Overrule')+'</button>'):'')+'</li>'; }).join('')+'</ol>'
 +'<div class="jb-btns"><button class="jb-b" data-act="csv"'+(valid?'':' disabled')+'>'+L('导出评审 CSV','Export verdict CSV')+'</button><button class="jb-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div></div>'; }
document.addEventListener('change',function(ev){ var t=ev.target; if(t.dataset.hk!=null){ var k=S.pr+t.dataset.hk; if(t.checked) delete S.off[k]; else S.off[k]=1; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-pr],[data-over],[data-undo],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.pr) S.pr=d.pr;
 else if(d.over){ var k=d.over,N=JN(); PX.modal(L('推翻「'+N[k][0]+'」','Overrule the '+N[k][0]),'<p style="font-size:15px">'+L('选一个理由：','Pick a reason:')+'</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="px-btn" data-why="ctx">'+L('有上下文，例外处理','Context makes it an exception')+'</button><button class="px-btn sec" data-why="later">'+L('稍后补上','Will follow up')+'</button></div>');
  document.querySelectorAll('[data-why]').forEach(function(x){ x.addEventListener('click',function(){ var a=votes()[J.indexOf(k)].auto; S.over[S.pr+k]=a?0:1; S.why[S.pr+k]=x.dataset.why; PX.close(); save(); paint(); }); }); return; }
 else if(d.undo){ delete S.over[S.pr+d.undo]; delete S.why[S.pr+d.undo]; }
 else if(d.act==='csv'){ var N2=JN(),V=votes(),y=V.filter(function(v){return v.v;}).length; PX.csv('jurybox-'+S.pr+'.csv',[[L('评审员','Juror'),L('规则','Rule'),L('投票','Vote'),L('理由','Reason'),L('被推翻','Overruled')]].concat(V.map(function(v){return [N2[v.k][0],N2[v.k][1],v.v?L('通过','Approve'):L('驳回','Reject'),v.why,v.over?(S.why[S.pr+v.k]==='ctx'?L('有上下文，例外处理','Context makes it an exception'):L('稍后补上','Will follow up')):''];})).concat([[],[L('结论','Verdict'),y>=3?L('通过','Approved'):L('驳回','Rejected'),y+':'+(5-y)]])); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('勾选和推翻全部清除。','All ticks and overrules are cleared.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
