/* PressPoster — a restaurant turns guest reviews into replies and letterpress-style posters. Review queue on the left (stars, platform). Selecting one opens the composing stick: a drafted reply (simulated AI, template-based) the owner edits; tone buttons swap phrasing. For the poster: choose a pull-quote, pick a type case; the poster can only be "printed" (exported PNG) if the guest's consent is ticked; "anonymise" replaces the name with initials. Low-star reviews cannot be postered at all (only replied to). Export replies CSV; restore demo. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
function seed(){ return {sel:'r1',r:[
 {id:'r1',who:['王女士','Ms Wang'],p:'Dianping',s:5,t:['红烧肉入口即化，服务员还记得我不吃香菜，下次带爸妈来。','The braised pork melted in my mouth, and the waiter remembered I skip coriander. Bringing my parents next time.'],rep:'',tone:'warm',q:0,ok:0,anon:0,done:0},
 {id:'r2',who:['Leo','Leo'],p:'Google',s:4,t:['味道很好，就是周五晚上等位 40 分钟。','Great flavours, but a 40-minute wait on Friday night.'],rep:'',tone:'warm',q:0,ok:0,anon:0,done:0},
 {id:'r3',who:['匿名用户','Anonymous'],p:'Meituan',s:2,t:['鱼不新鲜，结账时也没人处理。','The fish was not fresh, and nobody handled it at checkout.'],rep:'',tone:'sorry',q:0,ok:0,anon:1,done:0},
 {id:'r4',who:['陈先生','Mr Chen'],p:'Dianping',s:5,t:['招牌酸菜鱼一绝，汤底可以直接喝。','The signature pickled-fish is superb; you can drink the broth.'],rep:'',tone:'warm',q:0,ok:1,anon:0,done:1}],font:'serif'}; }
var st=PX.store('pressposter',seed,1),S=st.s; function save(){ st.save(); }
function T(v){ return Array.isArray(v)?L(v[0],v[1]):v; }
function cur(){ return S.r.filter(function(x){return x.id===S.sel;})[0]; }
function nm(r){ var n=T(r.who); return r.anon?(n.slice(0,1)+'**'):n; }
function draft(r,tone){ var n=T(r.who); if(r.s<=2||tone==='sorry') return L(n+'您好，非常抱歉这次让您失望了。我们已和后厨核查当天的进货，也会培训结账同事。欢迎私信店长，我们想当面弥补。','Hi '+n+', we are truly sorry we let you down. We are checking that day\'s delivery with the kitchen and retraining the checkout team. Please message the manager; we would like to make it right.');
 if(tone==='brief') return L('谢谢'+n+'！期待再见。','Thank you, '+n+'! See you again soon.');
 if(r.s===4) return L('谢谢'+n+'的好评！周五确实忙，我们已经开通线上取号，下次可以先排再来。','Thanks, '+n+'! Fridays are busy; we now have online queueing so you can join the line before you arrive.');
 return L('谢谢'+n+'！能被记住口味是我们最开心的事，期待您和家人再来。','Thank you, '+n+'! Remembering your taste is what we love most. We look forward to seeing your family.'); }
function quotes(r){ return T(r.t).split(/[，。,.]\s*/).filter(function(x){return x.length>3;}); }
function paint(){ var r=cur(), q=r?quotes(r):[], canP=r&&r.s>=4;
 $('#app').innerHTML=PX.ribbon(L('评价与顾客均为虚构；AI 回复为模板模拟；不会发布到任何平台','Reviews and guests are fictional; AI replies are template-simulated; nothing is posted'))
 +'<div class="pp-w"><header><h1>PressPoster</h1><span>'+L('餐厅评价回复 · 铅字海报','Restaurant review replies · letterpress posters')+'</span></header><div class="pp-g">'
 +'<nav class="pp-q">'+S.r.map(function(x){ return '<button class="pp-rv'+(x===r?' on':'')+(x.done?' done':'')+'" data-r="'+x.id+'"><span class="pp-st">'+'★★★★★'.slice(0,x.s)+'<i>'+'★★★★★'.slice(x.s)+'</i></span><b>'+esc(nm(x))+' · '+x.p+'</b><small>'+esc(T(x.t)).slice(0,40)+'…</small>'+(x.done?'<em>'+L('已回复','Replied')+'</em>':'')+'</button>'; }).join('')+'</nav>'
 +(r?'<main class="pp-m"><blockquote>'+esc(T(r.t))+'<cite>— '+esc(nm(r))+'</cite></blockquote>'
  +'<div class="pp-stick"><div class="pp-tones">'+[['warm','温暖','Warm'],['brief','简短','Brief'],['sorry','致歉','Apologetic']].map(function(t){ return '<button class="pp-t'+(r.tone===t[0]?' on':'')+'" data-tone="'+t[0]+'">'+L(t[1],t[2])+'</button>'; }).join('')+'<button class="pp-t" data-act="ai">'+L('AI 起草（模拟）','AI draft (simulated)')+'</button></div><textarea id="rep" maxlength="300" placeholder="'+L('在此写回复…','Write your reply…')+'">'+esc(r.rep)+'</textarea><div class="pp-row"><span>'+(r.rep||'').length+'/300</span><button class="pp-b" data-act="send">'+L('标记已回复','Mark replied')+'</button></div></div></main>'
  +'<aside class="pp-press"><h2>'+L('铅字海报','Letterpress poster')+'</h2>'+(canP?'<div class="pp-opts"><label>'+L('引用句','Pull-quote')+'<select id="qs">'+q.map(function(x,i){ return '<option value="'+i+'"'+(r.q===i?' selected':'')+'>'+esc(x).slice(0,30)+'</option>'; }).join('')+'</select></label><label>'+L('字盘','Type case')+'<select id="fc">'+[['serif','Garamond'],['slab','Typewriter'],['cond','Condensed']].map(function(f){ return '<option value="'+f[0]+'"'+(S.font===f[0]?' selected':'')+'>'+f[1]+'</option>'; }).join('')+'</select></label><label class="pp-ck"><input type="checkbox" id="ok"'+(r.ok?' checked':'')+'> '+L('顾客已书面同意展示','Guest gave written consent to display')+'</label><label class="pp-ck"><input type="checkbox" id="an"'+(r.anon?' checked':'')+'> '+L('匿名（只显示姓氏首字）','Anonymise (initial only)')+'</label></div>'
   +'<div class="pp-poster f-'+S.font+(r.ok?'':' locked')+'" id="poster"><span class="pp-orn">❦</span><p>“'+esc(q[r.q]||q[0]||'')+'”</p><span class="pp-by">'+esc(nm(r))+'</span><span class="pp-stars">'+'★'.repeat(r.s)+'</span><span class="pp-shop">'+L('老街小馆','Old Lane Bistro')+'</span>'+(r.ok?'':'<b class="pp-lock">'+L('需要顾客同意','Needs guest consent')+'</b>')+'</div><button class="pp-b" data-act="print"'+(r.ok?'':' disabled')+'>'+L('印刷（导出 PNG）','Print (export PNG)')+'</button>'
   :'<p class="pp-no">'+L('3 星及以下的评价不能做成海报，只做回复。','Reviews of 3 stars or less cannot become posters, only replies.')+'</p>')+'</aside>':'<main class="pp-m"><p>'+L('没有评价','No reviews')+'</p></main>')
 +'</div><div class="pp-row pp-foot"><button class="pp-b o" data-act="csv">'+L('导出回复 CSV','Export replies CSV')+'</button><button class="pp-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function png(r){ var c=document.createElement('canvas'),W=800,H=1000; c.width=W; c.height=H; var x=c.getContext('2d'); x.fillStyle='#F3EAD6'; x.fillRect(0,0,W,H); x.fillStyle='#2A1E14'; x.textAlign='center'; x.font='60px serif'; x.fillText('❦',W/2,160);
 var q='“'+(quotes(r)[r.q]||'')+'”', f=S.font==='slab'?'"HD Special Elite",monospace':S.font==='cond'?'"HD Barlow Condensed",sans-serif':'"HD Cormorant Garamond",serif'; x.font='bold 52px '+f; var line='',y=320,cj=/[\u4e00-\u9fff]/.test(q),tok=cj?q.split(''):q.split(' ');
 tok.forEach(function(w){ var t=line+(cj||!line?'':' ')+w; if(x.measureText(t).width>W-140){ x.fillText(line,W/2,y); y+=72; line=w; } else line=t; }); x.fillText(line,W/2,y);
 x.font='30px '+f; x.fillText('— '+nm(r)+'  '+'★'.repeat(r.s),W/2,y+110); x.fillStyle='#A0341F'; x.font='bold 34px '+f; x.fillText(L('老街小馆','Old Lane Bistro'),W/2,H-90);
 c.toBlob(function(b){ if(!b){PX.toast(L('PNG 导出失败，请重试','PNG export failed — please retry'));return;} HD.download?HD.download('poster-'+r.id+'.png',b):(function(){ var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='poster-'+r.id+'.png'; a.click(); })(); }); }
document.addEventListener('input',function(ev){ var r=cur(); if(ev.target.id==='rep'&&r){ r.rep=ev.target.value; r.done=0; save(); var s=ev.target.parentNode.querySelector('.pp-row span'); if(s) s.textContent=r.rep.length+'/300'; } });
document.addEventListener('change',function(ev){ var r=cur(),id=ev.target.id; if(!r) return; if(id==='qs') r.q=+ev.target.value; else if(id==='fc') S.font=ev.target.value; else if(id==='ok') r.ok=ev.target.checked?1:0; else if(id==='an') r.anon=ev.target.checked?1:0; else return; save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-r],[data-tone],[data-act]'); if(!b) return; var d=b.dataset,r=cur();
 if(d.r) S.sel=d.r;
 else if(d.tone){ r.tone=d.tone; r.rep=draft(r,d.tone); r.done=0; }
 else if(d.act==='ai'){ r.rep=draft(r,r.tone); r.done=0; PX.toast(L('已生成草稿（模板模拟），请检查后再用','Draft generated (template-simulated); review before using')); }
 else if(d.act==='send'){ if((r.rep||'').length>300){PX.toast(L('回复不能超过300字','Reply must be at most300characters'));return;}if(!(r.rep||'').trim()){ PX.toast(L('回复不能为空','Reply cannot be empty')); return; } r.done=1; PX.toast(L('已标记回复（未发布到平台）','Marked replied (not posted anywhere)')); }
 else if(d.act==='print'){ if(r.s<=3){PX.toast(L('低星评价不能印刷','Low-star reviews cannot be printed'));return;}if(!r.ok){ PX.toast(L('没有顾客同意，不能印刷','No consent, cannot print')); return; } png(r); return; }
 else if(d.act==='csv'){ PX.csv('pressposter-replies.csv',[[L('顾客','Guest'),L('平台','Platform'),L('星级','Stars'),L('评价','Review'),L('回复','Reply'),L('已回复','Replied'),L('同意展示','Consent')]].concat(S.r.map(function(x){ return [nm(x),x.p,x.s,T(x.t),x.rep,x.done?'Y':'N',x.ok?'Y':'N']; }))); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('评价、回复和海报设置恢复为示例。','Reviews, replies and poster settings return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ try{ if(!localStorage.getItem('px_pressposter_v1')) S=st.s=seed(); }catch(_){} paint(); }); paint();
})();
