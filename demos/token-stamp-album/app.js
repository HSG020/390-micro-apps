/* StampHall — a compliant take on a "virtual-coin game hall": tickets are free only (3 per day by postmark check-in; cannot be bought, transferred or cashed out), each ticket plays a skill round (three arithmetic questions); 2+ correct earns the next stamp in the album in a fixed order (no random rewards); a small leaderboard with fictional players ranks by stamps; the operator compliance sheet lists risky switches (sell tokens, cash-out, random prize boxes, player-to-player transfer, wagering against others) — turning any on marks the config non-compliant and blocks export; export stamp log CSV and the hall config JSON. No real money anywhere. */
(function(){
'use strict';
var L=PX.L,esc=PX.esc,$=PX.$;
var ST=[['🌋','#C8553D'],['🗼','#2B5C9E'],['🐋','#1F7A8C'],['🌸','#C76B98'],['🚂','#6B4E2E'],['🛰️','#3B3F6B'],['🦉','#7A6A2E'],['🏯','#9E2A2B']];
function SN(i){ return [L('火山','Volcano'),L('塔楼','Tower'),L('鲸鱼','Whale'),L('樱花','Blossom'),L('火车','Train'),L('卫星','Satellite'),L('猫头鹰','Owl'),L('城楼','Gatehouse')][i]; }
function RK(){ return [{k:'sell',t:L('出售代币（充值）','Sell tokens (top-up)')},{k:'cash',t:L('代币兑现/兑换实物','Cash out tokens / redeem goods')},{k:'box',t:L('随机奖励宝箱','Random prize boxes')},{k:'xfer',t:L('玩家间转赠代币','Player-to-player transfer')},{k:'bet',t:L('玩家对赌代币','Wagering tokens against others')}]; }
function seed(){ return {day:'',tk:0,got:0,log:[],q:null,qi:0,ok:0,sw:{}}; }
var st=PX.store('stamphall',seed,1),S=st.s; function save(){ st.save(); }
var ROS=[['Kite',5],['Momo',3],['Rui',2]];
function today(){ var d=new Date(Date.now()+(S.demoDay||0)*864e5); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function mkq(n){ var a=7+(n*13)%40,b=3+(n*7)%25; return n%2?[a+' × '+(b%9+2),a*(b%9+2)]:[a+' + '+b,a+b]; }
function bad(){ return RK().filter(function(r){return S.sw[r.k];}); }
function paint(){ var B=bad(), lb=ROS.concat([[L('你','You'),S.got]]).sort(function(a,b){return b[1]-a[1];});
 $('#app').innerHTML=PX.ribbon(L('只有免费代币：不可购买、转赠或兑现，奖励按固定顺序发放；玩家与数据虚构','Free tokens only: no purchase, transfer or cash-out; rewards follow a fixed order; players and data are fictional'))+'<div class="ta-w"><div class="ta-hd"><h1>StampHall</h1><div style="font-size:14px">'+L('技巧闯关 · 集邮册','Skill rounds · stamp album')+'</div></div><div class="ta-g"><div class="ta-al">'
 +[0,1].map(function(r){return '<div class="ta-row">'+ST.slice(r*4,r*4+4).map(function(s,j){var i=r*4+j;return '<div class="ta-st'+(i<S.got?' on':'')+'"><div class="im" style="--c:'+s[1]+'">'+s[0]+'</div>'+SN(i)+'</div>';}).join('')+'</div>';}).join('')
 +'<div>'+L('已集 ','Collected ')+S.got+' / 8'+(S.got>=8?' · '+L('集满！','Album complete!'):'')+'</div></div><div class="ta-c"><h3>'+L('邮局柜台','Post counter')+'</h3>'
 +(S.day!==today()?'<button class="ta-b" data-act="ci">'+L('盖今日邮戳 · 领 3 张免费票','Postmark today · get 3 free tickets')+'</button>':'<span class="ta-pm">'+L('今日已领','TODAY')+'<br>'+S.tk+' 🎟</span>')
 +(S.q?'<div class="ta-q">'+(S.qi+1)+'/3 · '+mkq(S.q+S.qi)[0]+' = ?</div><input id="ans" type="number"><button class="ta-b" data-act="ans">'+L('提交','Submit')+'</button>'
  :'<div><button class="ta-b" data-act="play">'+L('用 1 张票闯关','Use 1 ticket for a round')+'</button></div><div>'+(S.tk?'':L('票用完了，明天再来（不能购买）。','Out of tickets — come back tomorrow (they cannot be bought).'))+'</div>')
 +'<button class="ta-b o" data-act="nextday"'+(S.q?' disabled':'')+'>'+L('演示：下一天','Demo: next day')+'</button><small>'+L('演示日期：','Demo date: ')+today()+'</small><table class="ta-lb">'+lb.map(function(x,i){return '<tr><td>'+(i+1)+'</td><td data-noi18n>'+esc(x[0])+'</td><td>'+x[1]+' '+L('枚','stamps')+'</td></tr>';}).join('')+'</table></div></div>'
 +'<div class="ta-cp"><b>'+L('运营合规检查单','Operator compliance sheet')+'</b>'+RK().map(function(r){return '<label><input type="checkbox" data-sw="'+r.k+'"'+(S.sw[r.k]?' checked':'')+'> '+r.t+(S.sw[r.k]?' <span class="bad">'+L('不合规','Non-compliant')+'</span>':'')+'</label>';}).join('')
 +'<div class="'+(B.length?'bad':'')+'">'+(B.length?L('配置不合规：'+B.length+' 项会让代币具有真钱或赌博属性，导出已锁定。','Non-compliant: '+B.length+' switch(es) give tokens money or gambling value; export is locked.'):'✓ '+L('合规：免费、不可兑现、无随机付费','Compliant: free, no cash-out, no paid randomness'))+'</div>'
 +'<button class="ta-b o" data-act="json">'+L('馆规配置 JSON','Hall config JSON')+'</button><button class="ta-b o" data-act="csv">'+L('集邮记录 CSV','Stamp log CSV')+'</button><button class="ta-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></div>'; }
document.addEventListener('change',function(e){ if(e.target.dataset.sw){ S.sw[e.target.dataset.sw]=e.target.checked; save(); paint(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-act]'); if(!b||b.disabled)return;var a=b.dataset.act;
 if(a==='ci'){if(S.day===today())return;S.day=today();S.tk+=3;}
 else if(a==='nextday'){if(S.q)return;S.demoDay=(S.demoDay||0)+1;}
 else if(a==='play'){if(S.q)return;if(!S.tk){ PX.toast(L('没有票了','No tickets left')); return; } S.tk--; S.q=S.log.length*3+5; S.qi=0; S.ok=0; }
 else if(a==='ans'){if(!S.q)return;var v=$('#ans').value; if(v===''){ PX.toast(L('请输入答案','Enter an answer')); return; } if(+v===mkq(S.q+S.qi)[1]) S.ok++; S.qi++; if(S.qi>=3){ var win=S.ok>=2&&S.got<8; if(win) S.got++; S.log.push({at:new Date().toLocaleString(),ok:S.ok,stamp:win?SN(S.got-1):''}); PX.toast(win?L('答对 '+S.ok+'/3，获得邮票：','Scored '+S.ok+'/3, stamp: ')+SN(S.got-1):L('答对 '+S.ok+'/3，未获得邮票','Scored '+S.ok+'/3, no stamp')); S.q=null; } }
 else if(a==='json'){ if(bad().length){ PX.toast(L('配置不合规，无法导出','Config is non-compliant; export blocked')); return; } HD.download('stamphall-config.json',JSON.stringify({tokens:{source:'daily-free',perDay:3,purchasable:false,transferable:false,cashOut:false},rewards:{type:'stamp',order:'fixed',random:false},rounds:{type:'skill-arithmetic',questions:3,passMark:2}},null,2),'application/json'); return; }
 else if(a==='csv'){if(bad().length){PX.toast(L('配置不合规，无法导出','Config is non-compliant; export blocked'));return;}if(!S.log.length){ PX.toast(L('还没有闯关记录','No rounds yet')); return; } PX.csv('stamphall-log.csv',[['round','time','correct','stamp']].concat(S.log.map(function(x,i){return [i+1,x.at,x.ok+'/3',x.stamp];}))); return; }
 else if(a==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('邮票、票和开关清零。','Stamps, tickets and switches reset.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(paint); paint();
})();
