/* Bracket Night — a gaming café's Friday 8-team knockout cup as a mirrored bracket: check teams in (a no-show forfeits its first match), shuffle or swap seeds before the first result, click a match to enter a best-of-3 score (2–0 or 2–1 only, no ties), winners flow inward to the central final and the trophy shows the champion; undo a result only if the next round hasn't been played; results CSV and an announcement TXT. Teams and the café are fictional; no prizes, no money, no entry fees. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var TEAMS=['Night Owls','Pixel Pandas','Byte Club','Lag Lords','Crit Happens','Neon Foxes','Respawn Inc','Final Boss'];
function seed(){ return {seeds:TEAMS.slice(),ci:{'Night Owls':1,'Pixel Pandas':1,'Byte Club':1,'Lag Lords':1,'Crit Happens':1,'Neon Foxes':1,'Respawn Inc':1,'Final Boss':0},res:{q0:[2,1],q1:[0,2]},sel:'q2'}; }
var st=PX.store('bracketnight',seed,1),S=st.s; function save(){ st.save(); }
var MS=['q0','q1','q2','q3','s0','s1','f'];
function src(m){ return {s0:['q0','q1'],s1:['q2','q3'],f:['s0','s1']}[m]; }
function win(m){ var t=teams(m), r=S.res[m]; if(!t[0]||!t[1])return m[0]!=='q'&&src(m).every(settled)?t[0]||t[1]||null:null; if(r) return r[0]>r[1]?t[0]:t[1]; if(m[0]==='q'){ var a=S.ci[t[0]],b=S.ci[t[1]]; if(S.ns&&S.ns[t[0]]&&!S.ns[t[1]]) return t[1]; if(S.ns&&S.ns[t[1]]&&!S.ns[t[0]]) return t[0]; } return null; }
function settled(m){if(S.res[m])return true;var t=teams(m);if(m[0]==='q')return !!(S.closed&&S.ns&&(S.ns[t[0]]||S.ns[t[1]]));return src(m).every(settled)&&(!t[0]||!t[1]);}
function teams(m){ if(m[0]==='q'){ var i=+m[1]; return [S.seeds[i*2],S.seeds[i*2+1]]; } var s=src(m); return [win(s[0]),win(s[1])]; }
function started(){ return Object.keys(S.res).length>0||(S.ns&&Object.keys(S.ns).length); }
var POS={q0:[10,40],q1:[10,300],q2:[880,40],q3:[880,300],s0:[220,170],s1:[670,170],f:[445,330]};
var RL={q:LL('八强','Quarter-final'),s:LL('半决赛','Semi-final'),f:LL('决赛','Final')};
function nextMatch(m){ return MS.filter(function(x){return src(x)&&src(x).indexOf(m)>=0;})[0]; }
function blockedReason(m){
 var t=teams(m),nx=nextMatch(m);
 if(m[0]==='q'&&S.closed&&S.ns&&(S.ns[t[0]]||S.ns[t[1]])) return L('此场已判弃权，不能录入比分','This match is a forfeit; scores are locked');
 if(!t[0]||!t[1]) return settled(m)?L('本场轮空，无需录入比分','This match is a bye; no score is needed'):L('双方还没确定，请先完成前一轮比赛','Both sides are not decided yet; complete the preceding matches first');
 if((S.res[m]||win(m))&&nx&&S.res[nx]) return L('下一轮已开打，不能改这场','The next round has already been played; this result is locked');
 return '';
}
function focusMatch(m){ var card=document.querySelector('.mt[data-m="'+m+'"]'); if(card)card.focus(); }
function announce(message){ var status=$('#ebStatus'); if(status)status.textContent=message; PX.toast(message); }
function mt(m){
 var t=teams(m),r=S.res[m],w=win(m),p=POS[m],reason=blockedReason(m),round=T(RL[m[0]])+(m==='f'?'':' '+(+m.slice(1)+1));
 var label=round+' · '+(t[0]||L('待定','TBD'))+L(' 对阵 ',' versus ')+(t[1]||L('待定','TBD'))+(r?' · '+r[0]+':'+r[1]:'')+' · '+(reason||(r?L('编辑比分','Edit score'):L('录入比分','Enter score')));
 return '<div class="mt'+(S.sel===m?' on':'')+(w?' dn':'')+'" data-m="'+m+'" role="button" tabindex="0" aria-haspopup="dialog" aria-disabled="'+!!reason+'" aria-label="'+esc(label)+'" style="left:'+p[0]+'px;top:'+p[1]+'px"><span class="lb">'+esc(round)+'</span>'+[0,1].map(function(k){var n=t[k];return '<div class="r '+(w?(w===n?'w':'l'):'')+'"><span data-noi18n>'+(n?esc(n):'<span style="color:#56608F">'+L('待定','TBD')+'</span>')+'</span><b>'+(r?r[k]:(S.ns&&S.ns[n]?'FF':''))+'</b></div>';}).join('')+'</div>';
}
function line(a,b){ var A=POS[a],B=POS[b], x1=A[0]+(A[0]<B[0]?190:0), y1=A[1]+34, x2=B[0]+(A[0]<B[0]?0:190), y2=B[1]+34, mx=(x1+x2)/2, on=win(a); return '<path d="M'+x1+' '+y1+' H'+mx+' V'+y2+' H'+x2+'" fill="none" stroke="'+(on?'#00E5FF':'#3A4580')+'" stroke-width="'+(on?3:2)+'"'+(on?' style="filter:drop-shadow(0 0 4px #00E5FF)"':'')+'/>'; }
function paint(){ var ch=win('f');
 $('#app').innerHTML=PX.ribbon(L('队伍与网咖均为虚构；无奖金、无报名费、不涉及任何真实金钱','Fictional teams and café; no prize money, no entry fees, no real money'))+'<div class="eb-w"><div class="eb-h"><h1>BRACKET <em>NIGHT</em></h1><span>'+L('像素网咖 · 周五 8 强杯 · BO3','Pixel Café · Friday 8-team cup · Bo3')+'</span><span style="flex:1"></span><button class="eb-b o" data-act="shuf">'+L('随机抽签','Shuffle seeds')+'</button><button class="eb-b o" data-act="csv">CSV</button><button class="eb-b o" data-act="txt">'+L('公告 TXT','Announcement TXT')+'</button><button class="eb-b o" data-act="reset">'+L('恢复演示','Restore')+'</button></div>'
 +'<div class="eb-ci"><span style="font-size:14px;color:#9AA6D6;align-self:center">'+L('签到：','Check-in:')+'</span>'+S.seeds.map(function(n,i){return '<button class="eb-c'+(S.ns&&S.ns[n]?' ns':S.ci[n]?' on':'')+'" data-ci="'+esc(n)+'">#'+(i+1)+' '+esc(n)+(S.ci[n]?' ✓':'')+'</button>';}).join('')+'<button class="eb-b o" data-act="ns">'+L('截止签到（未到判负）','Close check-in (no-shows forfeit)')+'</button></div>'
 +'<p class="eb-status" id="ebStatus" role="status" aria-live="polite" aria-atomic="true"></p><div class="eb-tr"><div class="eb-g"><svg viewBox="0 0 1080 520" style="width:1080px;height:520px">'+line('q0','s0')+line('q1','s0')+line('q2','s1')+line('q3','s1')+line('s0','f')+line('s1','f')+'</svg><div class="eb-cup"><div class="tr">🏆</div><div class="ch">'+(ch?esc(ch):L('冠军待定','Champion TBD'))+'</div></div>'+MS.map(mt).join('')+'</div></div></div>'; }
function pad(m){ var t=teams(m),reason=blockedReason(m),nx=nextMatch(m); if(reason){ announce(reason); return; }
 PX.modal(T(RL[m[0]])+' · BO3','<div class="eb-pad"><div data-noi18n><b>'+esc(t[0])+'</b></div><div></div><div data-noi18n><b>'+esc(t[1])+'</b></div><input id="a" aria-label="'+esc(t[0]+' · '+L('比分','Score'))+'" type="number" min="0" max="2" value="'+(S.res[m]?S.res[m][0]:'')+'"><span>:</span><input id="b" aria-label="'+esc(t[1]+' · '+L('比分','Score'))+'" type="number" min="0" max="2" value="'+(S.res[m]?S.res[m][1]:'')+'"></div><p id="pe" style="color:#B42318;font-size:14px;text-align:center"></p>','<button class="px-btn" id="pok">'+L('确认比分','Confirm score')+'</button>'+(S.res[m]?' <button class="px-btn" id="pun">'+L('撤销','Undo')+'</button>':''));
 $('#pok').onclick=function(){ var a=+$('#a').value,b=+$('#b').value; if(!(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&((a===2&&b<2)||(b===2&&a<2)))||$('#a').value===''||$('#b').value===''){ $('#pe').textContent=L('BO3 比分只能是 2:0、2:1、1:2、0:2','Bo3 score must be 2:0, 2:1, 1:2 or 0:2'); return; } S.res[m]=[a,b]; S.sel=nx||m; PX.close(); save(); paint(); focusMatch(S.sel); announce(m==='f'?'🏆 '+win('f'):L('比分已保存','Score saved')); };
 if($('#pun')) $('#pun').onclick=function(){ delete S.res[m]; PX.close(); save(); paint(); focusMatch(m); announce(L('比分已撤销','Score undone')); }; }
function activateMatch(m){
 if(MS.indexOf(m)<0)return;
 S.sel=m;save();
 document.querySelectorAll('.mt[data-m]').forEach(function(card){card.classList.toggle('on',card.dataset.m===m);});
 // Keep the focused opener connected so the shared dialog can return focus on close.
 focusMatch(m);pad(m);
}
document.addEventListener('keydown',function(e){
 if(e.target.closest('.hd-bar,.hd-panel,.px-modal'))return;
 var card=e.target.closest('.mt[data-m]');
 if(!card||(e.key!=='Enter'&&e.key!==' '))return;
 e.preventDefault();if(e.repeat)return;activateMatch(card.dataset.m);
});
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-m],[data-act],[data-ci]'); if(!b) return; var d=b.dataset;
 if(d.m){ activateMatch(d.m); return; }
 if(d.ci){ if(S.closed){ PX.toast(L('签到已截止','Check-in is closed')); return; } S.ci[d.ci]=S.ci[d.ci]?0:1; }
 else if(d.act==='ns'){ var miss=S.seeds.filter(function(n){return !S.ci[n];}); S.closed=1; S.ns={}; miss.forEach(function(n){ S.ns[n]=1; }); PX.toast(miss.length?L(miss.join('、')+' 未到，首轮判负',miss.join(', ')+' forfeit round one'):L('全部到齐','Everyone checked in')); }
 else if(d.act==='shuf'){ if(started()){ PX.toast(L('比赛已开始，不能重新抽签','Matches have started — can’t reshuffle')); return; } for(var i=S.seeds.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=S.seeds[i]; S.seeds[i]=S.seeds[j]; S.seeds[j]=t; } }
 else if(d.act==='csv'){ PX.csv('bracket-night.csv',[['round','match','team_a','team_b','score_a','score_b','winner']].concat(MS.map(function(m){ var t=teams(m),r=S.res[m]; return [T(RL[m[0]]),m,t[0]||'',t[1]||'',r?r[0]:(S.ns&&S.ns[t[0]]?'FF':''),r?r[1]:(S.ns&&S.ns[t[1]]?'FF':''),win(m)||'']; }))); return; }
 else if(d.act==='txt'){ var c=win('f'); if(!c){ PX.toast(L('决赛还没打完','The final isn’t finished')); return; } var f=S.res.f||['BYE','BYE'], t2=teams('f'); HD.download('bracket-night-champion.txt',[L('像素网咖 周五 8 强杯 · 赛果','Pixel Café Friday Cup · results'),'',L('冠军：','Champion: ')+c,L('决赛：','Final: ')+(t2[0]||'—')+' '+f[0]+' : '+f[1]+' '+(t2[1]||'—'),''].concat(MS.slice(0,6).map(function(m){ var t=teams(m),r=S.res[m]; return T(RL[m[0]])+'  '+(t[0]||'—')+' '+(r?r[0]:'FF')+' : '+(r?r[1]:'FF')+' '+(t[1]||'—'); }),['',L('友谊赛，无奖金。演示数据，队伍均为虚构。','Friendly cup, no prize money. Demo data, fictional teams.')]).join('\n')+'\n','text/plain'); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('对阵和比分会恢复。','Bracket and scores will be restored.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(paint); paint();
})();
