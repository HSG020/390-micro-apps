/* RelayBaton — turns pasted meeting notes into per-person relay lanes. A rule parser (no AI) reads each line: "@Name task", "Name: task" or "TODO/待办 task", and due dates like 2026-10-24, 10月24日, 周五/Fri, 明天/tomorrow, 下周一/next Mon. Each person gets a lane; each action is a baton with its due date, coloured overdue / due soon / no date relative to today. Lines with an action word but no owner land in the unassigned tray. Check batons off, pass a baton to another lane, edit due dates, export CSV. Notes and people are fictional; nothing is sent to anyone. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
function tx(v){ return typeof v==='string'?v:L(v.zh,v.en); }
var TODAY=PX.today(); // Tuesday
var NOTES_ZH='周二产品例会 10/20\n@小周 整理用户访谈纪要 周五前\n阿青：更新报价单发给销售 10月22日\n@老韩 确认服务器续费 2026-10-18\n小周：评估新版登录页埋点 下周一\n待办 找法务看合同模板\n阿青：准备月度复盘 PPT\n讨论了 Q4 目标，没有新结论';
var NOTES_EN='Tue product sync 10/20\n@Zoe write up the user interview notes by Fri\nQing: update the price sheet for sales 2026-10-22\n@Han confirm the server renewal 2026-10-18\nZoe: review tracking on the new login page next Mon\nTODO get legal to check the contract template\nQing: prepare the monthly review deck\nDiscussed Q4 goals, no new decisions';
function seed(){ return {notes:'',err:null,step:0,it:[
 {id:'a1',who:{zh:'小周',en:'Zoe'},t:{zh:'整理用户访谈纪要',en:'Write up the user interview notes'},due:'2026-10-23',done:0},
 {id:'a2',who:{zh:'阿青',en:'Qing'},t:{zh:'更新报价单发给销售',en:'Update the price sheet for sales'},due:'2026-10-22',done:0},
 {id:'a3',who:{zh:'老韩',en:'Han'},t:{zh:'确认服务器续费',en:'Confirm the server renewal'},due:'2026-10-18',done:0},
 {id:'a4',who:{zh:'小周',en:'Zoe'},t:{zh:'评估新版登录页埋点',en:'Review tracking on the new login page'},due:'2026-10-26',done:0},
 {id:'a5',who:'',t:{zh:'找法务看合同模板',en:'Get legal to check the contract template'},due:'',done:0},
 {id:'a6',who:{zh:'阿青',en:'Qing'},t:{zh:'准备月度复盘 PPT',en:'Prepare the monthly review deck'},due:'',done:1}]}; }
var st=PX.store('relaybaton',seed,1),S=st.s; function save(){ st.save(); }
function addD(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
function dow(d){ return new Date(d+'T00:00:00Z').getUTCDay(); }
var WZ={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'日':0,'天':0},WE={mon:1,tue:2,wed:3,thu:4,fri:5,sat:6,sun:0};
function nextDow(w,skip){ var d=TODAY; while(dow(d)!==w) d=addD(d,1); return skip?addD(d,7):d; }
function validDue(d,r){var t=new Date(d+'T00:00:00Z');return {d:d,r:r,invalid:!Number.isFinite(t.getTime())||t.toISOString().slice(0,10)!==d};}
function parseDue(s){ var m;
 if((m=s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) return validDue(m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2),m[0]);
 if((m=s.match(/(\d{1,2})月(\d{1,2})[日号]/))) return validDue(TODAY.slice(0,4)+'-'+('0'+m[1]).slice(-2)+'-'+('0'+m[2]).slice(-2),m[0]);
 if((m=s.match(/明天|tomorrow/i))) return {d:addD(TODAY,1),r:m[0]};
 if((m=s.match(/今天|today/i))) return {d:TODAY,r:m[0]};
 if((m=s.match(/下(?:周|星期)([一二三四五六日天])/))) { var w=WZ[m[1]],d=addD(TODAY,7-((dow(TODAY)+6)%7)); while(dow(d)!==w) d=addD(d,1); return {d:d,r:m[0]}; }
 if((m=s.match(/(?:周|星期)([一二三四五六日天])前?/))) return {d:nextDow(WZ[m[1]]),r:m[0]};
 if((m=s.match(/\bnext (mon|tue|wed|thu|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?\b/i))) { var w2=WE[m[1].toLowerCase()],d2=addD(TODAY,7-((dow(TODAY)+6)%7)); while(dow(d2)!==w2) d2=addD(d2,1); return {d:d2,r:m[0]}; }
 if((m=s.match(/\b(?:by )?(mon|tue|wed|thu|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?\b/i))) return {d:nextDow(WE[m[1].toLowerCase()]),r:m[0]};
 return {d:'',r:''}; }
function parse(text){ var out=[]; text.split(/\n/).forEach(function(line){ var s=line.trim(),m,who=null,t; if(!s) return;
 if((m=s.match(/^@(\S+)\s+(.+)$/))){ who=m[1]; t=m[2]; }
 else if((m=s.match(/^([^\s:：]{1,12})[:：]\s*(.+)$/))&&!/^(todo|待办|action)$/i.test(m[1])){ who=m[1]; t=m[2]; }
 else if((m=s.match(/^(?:todo|待办|action)[:：]?\s*(.+)$/i))){ who=''; t=m[1]; }
 else return;
 var du=parseDue(t); if(du.r) t=t.replace(du.r,'').replace(/\s*(前|之前|by)\s*$/i,'').replace(/\s+by\s*$/i,'').trim();
 if(du.invalid){out.invalid=true;return;}if(!t.trim())return;out.push({id:PX.uid(),who:who,t:t,due:du.d,done:0}); }); return out; }
function status(i){ if(i.done) return 'done'; if(!i.due) return 'nodate'; if(i.due<TODAY) return 'late'; if(i.due<=addD(TODAY,2)) return 'soon'; return 'ok'; }
function SL(k){ return {done:L('已完成','Done'),nodate:L('没写截止日','No due date'),late:L('已逾期','Overdue'),soon:L('两天内到期','Due within 2 days'),ok:L('按计划','On track')}[k]; }
function errText(){ return {empty:L('先贴上会议纪要','Paste some meeting notes first'),none:L('没找到行动项。写成「@名字 任务」「名字：任务」或「待办 任务」','No actions found. Use “@Name task”, “Name: task” or “TODO task”'),due:L('日期格式不对','That date isn’t valid')}[S.err]||''; }
function people(){ var p=[],seen=Object.create(null); S.it.forEach(function(i){ if(i.who){ var k=tx(i.who); if(!seen[k]){ seen[k]=1; p.push(k); } } }); return p; }
function baton(i,ps){ var s=status(i);
 return '<div class="mr-bt '+s+'"><label class="mr-ck"><input type="checkbox" data-done="'+i.id+'"'+(i.done?' checked':'')+'><span>'+PX.esc(tx(i.t))+'</span></label><div class="mr-meta"><span class="mr-st">'+SL(s)+'</span><input type="date" data-due="'+i.id+'" value="'+i.due+'" aria-label="'+L('截止日','Due date')+'"><select data-pass="'+i.id+'" aria-label="'+L('交棒给','Pass to')+'"><option value="">'+L('交棒给…','Pass to…')+'</option>'+ps.filter(function(p){return p!==tx(i.who||'');}).map(function(p){return '<option>'+PX.esc(p)+'</option>';}).join('')+'<option value="__new__">'+L('输入新负责人…','New owner…')+'</option></select></div></div>'; }
function paint(){ var ps=people(),un=S.it.filter(function(i){return !i.who;}),late=S.it.filter(function(i){return status(i)==='late';}).length;
 var lanes=ps.map(function(p){ var its=S.it.filter(function(i){return i.who&&tx(i.who)===p;}),d=its.filter(function(i){return i.done;}).length;
  return '<div class="mr-lane"><div class="mr-run"><b>'+PX.esc(p)+'</b><small>'+d+'/'+its.length+'</small><div class="mr-prog"><i style="width:'+(its.length?d/its.length*100:0)+'%"></i></div></div><div class="mr-track">'+its.map(function(i){return baton(i,ps);}).join('')+'</div></div>'; }).join('');
 $('#app').innerHTML=PX.ribbon(L('演示：纪要和人员虚构，按规则解析，不用 AI，不会发送给任何人','Demo: fictional notes and people, parsed by rules (no AI); nothing is sent to anyone'))
 +'<div class="mr-w"><header><h1>RelayBaton</h1><span>'+L('今天 '+TODAY+'（'+new Date(TODAY+'T12:00:00').toLocaleDateString('zh-CN',{weekday:'short'})+'）· 会开完了，棒交到谁手上？','Today '+TODAY+' ('+new Date(TODAY+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short'})+') · the meeting’s over; who’s holding the baton?')+'</span></header>'
 +'<div class="mr-g"><section class="mr-in"><h2>'+L('贴会议纪要','Paste meeting notes')+'</h2><textarea id="mN" rows="10" spellcheck="false" placeholder="'+L('@名字 任务 周五前','@Name task by Fri')+'">'+PX.esc(S.notes)+'</textarea>'+(S.err?'<p class="mr-err" role="alert">'+errText()+'</p>':'')
 +'<div class="mr-btns"><button class="mr-b" data-act="parse">'+L('拆成接力棒','Split into batons')+'</button><button class="mr-b o" data-act="sample">'+L('填入示例纪要','Fill in sample notes')+'</button></div><p class="mr-hint">'+L('识别：@名字 / 名字： / 待办；日期：2026-10-24、10月24日、周五、下周一、明天','Recognised: @Name / Name: / TODO; dates: 2026-10-24, Fri, next Mon, tomorrow')+'</p>'
 +'<div class="mr-btns"><button class="mr-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="mr-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section>'
 +'<section class="mr-field"><div class="mr-sum"><span>'+L('行动项 ','Actions ')+'<b>'+S.it.length+'</b></span><span>'+L('已完成 ','Done ')+'<b>'+S.it.filter(function(i){return i.done;}).length+'</b></span><span class="'+(late?'r':'')+'">'+L('逾期 ','Overdue ')+'<b>'+late+'</b></span></div>'
 +(S.it.length?lanes+(un.length?'<div class="mr-lane un"><div class="mr-run"><b>'+L('没人接的棒','Unclaimed batons')+'</b><small>'+un.length+'</small></div><div class="mr-track">'+un.map(function(i){return baton(i,ps);}).join('')+'</div></div>':''):'<p class="mr-empty">'+L('还没有行动项。在左边贴纪要，或填入示例。','No actions yet. Paste notes on the left or fill in the sample.')+'</p>')+'</section></div></div>'; }
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-act]'); if(!b) return; var d=b.dataset;
 if(d.act==='parse'){ var t=$('#mN').value; S.notes=t; if(!t.trim()) S.err='empty'; else { var r=parse(t),rz=parse(NOTES_ZH),re=parse(NOTES_EN); if(t===NOTES_ZH||t===NOTES_EN){ r=rz.map(function(a,i){ var b=re[i]; return {id:a.id,who:a.who?{zh:a.who,en:b.who}:'',t:{zh:a.t,en:b.t},due:a.due,done:0}; }); } if(r.invalid) S.err='due'; else if(!r.length) S.err='none'; else { var go=function(){ S.err=null; S.it=r; save(); paint(); PX.toast(L('拆出 '+r.length+' 根接力棒','Split into '+r.length+' batons')); }; if(S.it.length){ PX.confirm(L('替换现有接力棒？','Replace current batons?'),L('当前的 '+S.it.length+' 项会被新纪要替换。','The current '+S.it.length+' actions will be replaced.'),L('替换','Replace'),go,true); return; } go(); return; } } }
 else if(d.act==='sample'){ S.notes=L(NOTES_ZH,NOTES_EN); S.err=null; }
 else if(d.act==='csv'){ PX.csv('relaybaton-actions.csv',[[L('负责人','Owner'),L('任务','Action'),L('截止','Due'),L('状态','Status')]].concat(S.it.map(function(i){ return [i.who?tx(i.who):L('未认领','Unclaimed'),tx(i.t),i.due,SL(status(i))]; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('接力棒回到示例。','Batons return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
document.addEventListener('change',function(ev){ var e=ev.target,d=e.dataset,i;
 if(d.done){ i=S.it.filter(function(x){return x.id===d.done;})[0]; i.done=e.checked?1:0; }
 else if(d.due){ i=S.it.filter(function(x){return x.id===d.due;})[0]; i.due=e.value; }
 else if(d.pass){ if(!e.value) return; i=S.it.filter(function(x){return x.id===d.pass;})[0]; if(e.value==='__new__'){var modal=PX.modal(L('交棒给新负责人','Pass to a new owner'),'<label>'+L('负责人','Owner')+'<input id="mr-owner" maxlength="12"></label><p id="mr-owner-error" role="alert"></p>','<button id="mr-save" class="px-btn">'+L('交棒','Pass')+'</button>');modal.querySelector('#mr-save').onclick=function(){var name=document.getElementById('mr-owner').value.trim();if(!name||name.length>12){document.getElementById('mr-owner-error').textContent=L('填写1至12字负责人','Enter an owner of 1–12 characters');return;}i.who=name;PX.close();save();paint();};return;} var to=e.value,src=S.it.filter(function(x){return x.who&&tx(x.who)===to;})[0]; i.who=src?src.who:to; PX.toast(L('棒已交给 ','Baton passed to ')+to); }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); paint();
})();
