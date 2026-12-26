/* PairPin (redo of MatchDesk) — a local card-shop tournament run from a corkboard. The sign-up sheet is pinned on the left
   (add players with validation, check in, drop mid-event). Each Swiss round pins index cards, one per table, with both
   names; tap a result chip (2-0, 2-1, 1-2, 0-2, 1-1) to report. Pairings avoid rematches and give the lowest-ranked player
   without a bye the bye. Standings are sticky notes ranked by points, then OMW%, GW%, OGW%. A kitchen-timer round clock,
   a top-4/top-8 single-elimination bracket of string and pins, a player lookup, and CSV export of standings.
   Players, decks and the shop are fictional; data stays in this browser. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var PN=['Aiden Zhou','Bella Lin','Caleb Wu','Daisy Chen','Ethan Ma','Fiona He','Gavin Xu','Hana Sato','Ivan Li','Jade Tang','Kai Huang','Luna Guo','Milo Song','Nina Park'];
var DECKS=['Izzet Prowess','Mono-Red Aggro','Azorius Control','Golgari Midrange','Dimir Tempo','Boros Energy','Mono-Green Ramp','Esper Pixie'];
function seed(){ return {view:'board',err:null,q:'',ev:{name:LL('周五摩登 · 港湾店','Friday Modern · Harbour'),roundMin:50,cut:8,players:PN.map(function(n,i){ return {id:'P'+(i+1),name:n,deck:DECKS[i%8],in:i<13,drop:false}; }),rounds:[],status:'reg',top:null},timer:null,fresh:1}; }
var st=PX.store('pairpin',seed,1),S=st.s; function save(){ st.save(); }
function pl(id){ return S.ev.players.filter(function(p){ return p.id===id; })[0]; }
function active(){ return S.ev.players.filter(function(p){ return p.in&&!p.drop; }); }
function maxR(){ var n=S.ev.players.filter(function(p){ return p.in; }).length; return n<=8?3:n<=16?4:5; }
function stats(){ var e=S.ev, M={}; e.players.forEach(function(p){ M[p.id]={p:p,mp:0,mw:0,ml:0,md:0,gw:0,gl:0,gd:0,opp:[],bye:0,played:0}; });
  e.rounds.forEach(function(r){ r.tables.forEach(function(t){ if(t.b==null){ var a=M[t.a]; a.mp+=3; a.mw++; a.bye++; a.gw+=2; a.played++; return; } if(!t.res) return; var g=t.res.split('-').map(Number), A=M[t.a], B=M[t.b]; A.opp.push(t.b); B.opp.push(t.a); A.played++; B.played++; A.gw+=g[0]; A.gl+=g[1]; B.gw+=g[1]; B.gl+=g[0]; var dr=g[2]||0; A.gd+=dr; B.gd+=dr; if(g[0]>g[1]){ A.mp+=3; A.mw++; B.ml++; } else if(g[1]>g[0]){ B.mp+=3; B.mw++; A.ml++; } else { A.mp++; B.mp++; A.md++; B.md++; } }); });
  function mwp(x){ var n=x.played-x.bye; if(n<=0) return .33; return Math.max(.33,(x.mp-3*x.bye)/(3*n)); }
  function gwp(x){ var g=x.gw+x.gl+x.gd; return g?(x.gw*3+x.gd)/(3*g):0; }
  Object.keys(M).forEach(function(k){ var x=M[k]; x.mwp=mwp(x); x.gwp=gwp(x); });
  Object.keys(M).forEach(function(k){ var x=M[k]; x.omw=x.opp.length? x.opp.reduce(function(a,o){return a+M[o].mwp;},0)/x.opp.length : 0; x.ogw=x.opp.length? x.opp.reduce(function(a,o){return a+Math.max(.33,M[o].gwp);},0)/x.opp.length : 0; });
  return M; }
function standings(){ var M=stats(); return Object.keys(M).map(function(k){return M[k];}).filter(function(x){return x.p.in;}).sort(function(a,b){ return (b.mp-a.mp)||(b.omw-a.omw)||(b.gwp-a.gwp)||(b.ogw-a.ogw)||a.p.name.localeCompare(b.p.name); }); }
function cur(){ var r=S.ev.rounds; return r[r.length-1]; }
function rdone(r){ return r&&r.tables.every(function(t){ return t.res; }); }
var ERR={name:LL('名字 2–24 个字符，不能和已报名的人重名。','Name: 2–24 characters, not already registered.'),deck:LL('卡组名 1–24 个字符。','Deck: 1–24 characters.'),few:LL('至少 4 位已签到选手才能配对。','At least 4 checked-in players are needed to pair.'),open:LL('本轮还有桌没报成绩。','Some tables have not reported yet.'),cut:LL('至少 4 人才能进淘汰赛。','At least 4 players are needed for a cut.')};
function errP(c){ return S.err&&c.indexOf(S.err)>=0?'<p class="pp-err" role="alert">'+T(ERR[S.err])+'</p>':''; }
function pair(){ var M=stats(),ps=active().slice(); ps.sort(function(a,b){ return (M[b.id].mp-M[a.id].mp)||(a.id<b.id?-1:1); }); var bye=null;
 if(ps.length%2){ for(var i=ps.length-1;i>=0;i--){ if(!M[ps[i].id].bye){ bye=ps.splice(i,1)[0]; break; } } if(!bye) bye=ps.pop(); }
 function met(a,b){ return M[a.id].opp.indexOf(b.id)>-1; }
 function solve(l){ if(!l.length) return []; for(var j=1;j<l.length;j++){ if(met(l[0],l[j])) continue; var r=solve(l.slice(1,j).concat(l.slice(j+1))); if(r) return [[l[0],l[j]]].concat(r); } return null; }
 var pr=solve(ps),re=false; if(!pr){ pr=[]; for(var k=0;k<ps.length;k+=2) pr.push([ps[k],ps[k+1]]); re=true; }
 var tb=pr.map(function(p,i){ return {n:i+1,a:p[0].id,b:p[1].id,res:null}; }); if(bye) tb.push({n:0,a:bye.id,b:null,res:'2-0'});
 S.ev.rounds.push({n:S.ev.rounds.length+1,tables:tb}); S.ev.status='swiss'; S.timer={start:Date.now(),acc:0,run:true}; if(re) PX.toast(L('无法完全避开重复对手','Could not avoid every rematch')); }
function left(){ var t=S.timer,full=S.ev.roundMin*60000; if(!t) return full; return full-(t.acc+(t.run?Date.now()-t.start:0)); }
function clock(ms){ var n=ms<0; ms=Math.abs(ms); var s=Math.floor(ms/1000); return (n?'-':'')+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }
function pct(x){ return (x*100).toFixed(1)+'%'; }
function sheet(){ var e=S.ev,reg=e.status==='reg',q=S.q.toLowerCase(); var list=e.players.filter(function(p){ return !q||(p.name+' '+p.deck).toLowerCase().indexOf(q)>=0; });
 return '<section class="pp-sheet"><span class="pp-pin"></span><h3>'+L('报名表','Sign-up sheet')+' <small>'+active().length+L(' 人已签到',' checked in')+'</small></h3><input class="pp-q" id="ppQ" placeholder="'+L('查选手或卡组','Find a player or deck')+'" value="'+esc(S.q)+'" aria-label="'+L('查询','Lookup')+'">'
 +(list.length?'<ol class="pp-names">'+list.map(function(p){ return '<li class="'+(p.drop?'drop':'')+'"><label><input type="checkbox" data-in="'+p.id+'"'+(p.in?' checked':'')+(reg?'':' disabled')+'> <b>'+esc(p.name)+'</b></label><small>'+esc(p.deck)+'</small>'+(!reg&&p.in?'<button class="pp-lk" data-drop="'+p.id+'">'+(p.drop?L('已退赛','Dropped'):L('退赛','Drop'))+'</button>':'')+'</li>'; }).join('')+'</ol>':'<p class="pp-empty">'+L('没有匹配的选手。','No matching players.')+'</p>')
 +(e.status==='reg'||e.status==='swiss'?'<form id="ppA" class="pp-form" novalidate><input id="aN" maxlength="30" placeholder="'+L('选手名','Player name')+'" aria-label="'+L('选手名','Player name')+'"><input id="aD" maxlength="30" placeholder="'+L('卡组','Deck')+'" aria-label="'+L('卡组','Deck')+'"><button class="pp-b sm">'+(reg?L('报名','Register'):L('补录迟到','Add late entry'))+'</button></form>'+errP(['name','deck']):'')+'</section>'; }
function cards(){ var e=S.ev,r=cur(); if(!r) return '<section class="pp-hint"><b>'+L('配对还没开始','No pairings yet')+'</b><p>'+L('勾选签到的选手，然后钉上第 1 轮的对阵卡。','Check players in, then pin up round 1.')+'</p><button class="pp-b" data-act="pair">'+L('配对第 1 轮','Pair round 1')+'</button>'+errP(['few'])+'</section>';
 var M=stats(); return '<section><div class="pp-rh"><h2>'+L('第 '+r.n+' 轮','Round '+r.n)+' <small>/ '+maxR()+'</small></h2><div class="pp-timer"><span id="ppT" class="'+(left()<0?'over':'')+'">'+clock(left())+'</span><button class="pp-b sm o" data-act="tm"'+(!S.timer?' disabled':'')+'>'+(S.timer&&S.timer.run?L('暂停','Pause'):L('继续','Resume'))+'</button></div></div><div class="pp-cards">'+r.tables.map(function(t,i){ var a=pl(t.a),b=t.b&&pl(t.b); return '<div class="pp-card" style="--r:'+((i%3)-1)*1.2+'deg"><span class="pp-pin"></span><small>'+(t.b?L('第 '+t.n+' 桌','Table '+t.n):L('轮空','Bye'))+'</small><div class="pp-vs"><b>'+esc(a.name)+'</b><i>'+M[a.id].mp+L(' 分',' pts')+'</i></div>'+(b?'<div class="pp-vs"><b>'+esc(b.name)+'</b><i>'+M[b.id].mp+L(' 分',' pts')+'</i></div><div class="pp-res">'+['2-0','2-1','1-1','1-2','0-2'].map(function(x){ return '<button data-res="'+r.n+':'+i+':'+x+'" class="'+(t.res===x?'on':'')+'"'+(r!==cur()||e.status!=='swiss'?' disabled':'')+'>'+x+'</button>'; }).join('')+'</div>':'<p class="pp-mut">'+L('自动记 2-0 胜','Counts as a 2-0 win')+'</p>')+'</div>'; }).join('')+'</div>'+errP(['open','cut'])
 +'<div class="pp-acts">'+(e.status==='swiss'?(e.rounds.length<maxR()?'<button class="pp-b" data-act="pair">'+L('配对第 '+(r.n+1)+' 轮','Pair round '+(r.n+1))+'</button>':'<button class="pp-b" data-act="cut">'+L('进入淘汰赛','Start the top cut')+'</button>'):'')+'</div></section>'; }
function notes(){ var s=standings(); if(!S.ev.rounds.length) return '';
 return '<section><h2 class="pp-h2">'+L('积分榜','Standings')+'</h2><div class="pp-notes">'+s.slice(0,8).map(function(x,i){ return '<div class="pp-note'+(x.p.drop?' drop':'')+'"><b>#'+(i+1)+' '+esc(x.p.name)+'</b><span>'+x.mp+L(' 分 · ',' pts · ')+x.mw+'-'+x.ml+'-'+x.md+'</span><small>OMW '+pct(x.omw)+' · GW '+pct(x.gwp)+' · OGW '+pct(x.ogw)+'</small></div>'; }).join('')+'</div><button class="pp-b o sm" data-act="csv">'+L('导出积分榜 CSV','Export standings CSV')+'</button></section>'; }
function bracket(){ var tp=S.ev.top; if(!tp) return ''; return '<section><h2 class="pp-h2">'+L('淘汰赛','Top cut')+' · '+tp.size+'</h2><div class="pp-br">'+tp.rounds.map(function(rd,ri){ return '<div class="pp-col">'+rd.map(function(m,mi){ return '<div class="pp-m">'+[m.a,m.b].map(function(id){ return '<button class="pp-mp'+(m.w===id?' w':'')+(m.w&&m.w!==id?' l':'')+'" data-win="'+ri+':'+mi+':'+id+'"'+(m.w||ri!==tp.rounds.length-1?' disabled':'')+'>'+esc(pl(id).name)+'</button>'; }).join('')+'</div>'; }).join('')+'</div>'; }).join('')+(S.ev.status==='done'?'<div class="pp-col"><div class="pp-champ">🏆 '+esc(pl(tp.rounds[tp.rounds.length-1][0].w).name)+'</div></div>':'')+'</div></section>'; }
function paint(){ var e=S.ev;
 $('#app').innerHTML=PX.ribbon(L('选手、卡组与店铺虚构；数据只存在本机浏览器','Players, decks and shop are fictional; data stays in this browser'))+'<div class="pp-wrap"><header class="pp-h"><div><h1>PairPin</h1><p>'+esc(T(e.name))+' · '+L('瑞士轮 ','Swiss ')+maxR()+L(' 轮 · 每轮 ',' rounds · ')+e.roundMin+L(' 分钟',' min each')+' · '+(e.status==='reg'?L('报名中','registration'):e.status==='swiss'?L('瑞士轮进行中','Swiss in progress'):e.status==='top'?L('淘汰赛','top cut'):L('已结束','finished'))+'</p></div></header>'
 +'<div class="pp-board"><div class="pp-left">'+sheet()+'</div><div class="pp-right">'+cards()+notes()+bracket()+'</div></div><div class="pp-foot"><button class="pp-b o" data-act="new">'+L('新开一场','New tournament')+'</button><button class="pp-lk light" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
function demo(){ if(!S.fresh) return; S.fresh=0; var R=['2-0','2-1','1-2','0-2','1-1']; pair(); cur().tables.forEach(function(t,i){ if(t.b) t.res=R[i%5]; }); pair(); var tb=cur().tables; tb.forEach(function(t,i){ if(t.b&&i<tb.length-3) t.res=R[(i+2)%5]; }); S.timer={start:0,acc:18*60000+25000,run:false}; save(); }
setInterval(function(){ var t=$('#ppT'); if(t&&S.timer&&S.timer.run){ var l=left(); t.textContent=clock(l); t.className=l<0?'over':''; } },1000);
document.addEventListener('input',function(e){ if(e.target.id==='ppQ'){ S.q=e.target.value; var pos=e.target.selectionStart; paint(); var q=$('#ppQ'); q.focus(); q.setSelectionRange(pos,pos); } });
document.addEventListener('change',function(e){ var c=e.target.closest('[data-in]'); if(c){ pl(c.dataset.in).in=c.checked; save(); paint(); } });
document.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id!=='ppA') return; var n=$('#aN').value.trim(),d=$('#aD').value.trim(); S.err=null;
 if(n.length<2||n.length>24||S.ev.players.some(function(p){ return p.name.toLowerCase()===n.toLowerCase(); })) S.err='name'; else if(!d||d.length>24) S.err='deck'; else { S.ev.players.push({id:PX.uid('P'),name:n,deck:d,in:true,drop:false}); PX.toast(L('已报名并签到','Registered and checked in')); } save(); paint(); });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var t=ev.target.closest('[data-act],[data-res],[data-drop],[data-win]'); if(!t||t.disabled) return; var d=t.dataset,e=S.ev; S.err=null;
 if(d.res){ var p=d.res.split(':'); e.rounds[+p[0]-1].tables[+p[1]].res=p[2]; }
 else if(d.drop){ var x=pl(d.drop); x.drop=!x.drop; }
 else if(d.win){ var w=d.win.split(':'),tp=e.top,rd=tp.rounds[+w[0]]; rd[+w[1]].w=w[2]; if(rd.every(function(m){ return m.w; })){ if(rd.length===1){ e.status='done'; PX.confetti(); } else { var nx=[]; for(var i=0;i<rd.length;i+=2) nx.push({a:rd[i].w,b:rd[i+1].w,w:null}); tp.rounds.push(nx); } } }
 else if(d.act==='pair'){ if(active().length<4) S.err='few'; else if(cur()&&!rdone(cur())) S.err='open'; else pair(); }
 else if(d.act==='tm'){ if(!S.timer||e.status!=='swiss')return; var tm=S.timer; if(tm.run){ tm.acc+=Date.now()-tm.start; tm.run=false; } else { tm.start=Date.now(); tm.run=true; } }
 else if(d.act==='cut'){ if(!rdone(cur())) S.err='open'; else { var s=standings().filter(function(x){ return !x.p.drop; }); if(s.length<4) S.err='cut'; else { var size=s.length>=8?8:4,sd=s.slice(0,size).map(function(x){ return x.p.id; }),o=size===8?[[0,7],[3,4],[1,6],[2,5]]:[[0,3],[1,2]]; e.top={size:size,rounds:[o.map(function(q){ return {a:sd[q[0]],b:sd[q[1]],w:null}; })]}; e.status='top'; S.timer=null; } } }
 else if(d.act==='csv'){ PX.csv('pairpin-standings.csv',[['#',L('选手','Player'),L('卡组','Deck'),L('积分','Points'),L('胜-负-平','W-L-D'),'OMW%','GW%','OGW%']].concat(standings().map(function(x,i){ return [i+1,x.p.name,x.p.deck,x.mp,x.mw+'-'+x.ml+'-'+x.md,pct(x.omw),pct(x.gwp),pct(x.ogw)]; }))); return; }
 else if(d.act==='new'){ PX.confirm(L('新开一场？','Start a new tournament?'),L('清空本场成绩，回到可签到的报名表。','Clear this event and return to registration.'),L('新开','Start'),function(){S=st.reset();S.fresh=0;save();paint();});return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('报名表、对阵和淘汰赛回到示例。','Sign-ups, pairings and the cut return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); demo(); paint(); },true); return; }
 else return; save(); paint(); });
HD.onLang(function(){ S=st.s; paint(); }); demo(); paint();
})();
