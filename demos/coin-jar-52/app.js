/* CoinJar — a savings challenge drawn as a glass jar that fills with coin stacks. Choose 52-week (week n saves n × base), reverse 52-week (big weeks first) or a 365-cell grid (tick any number, any day). Tap a cell to drop that amount in, tap again to take it out; “pick for me” chooses a remaining cell. Progress, average per week, the jar level and CSV. Fictional, no bank connection. */
(function(){
'use strict';
var L=PX.L,$=PX.$;
var MODES={w52:[L.bind(null,'52 周','52 weeks'),52],r52:[L.bind(null,'倒序 52 周','Reverse 52'),52],d365:[L.bind(null,'365 格','365 grid'),365]};
function seed(){ var d={}; [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42].forEach(function(n){d[n]=1;}); return {mode:'w52',base:10,done:{w52:d,r52:{},d365:{}},log:[]}; }
var st=PX.store('coinjar',seed,1),S=st.s; function save(){ st.save(); }
function n(){ return MODES[S.mode][1]; }
function amt(i){ if(S.mode==='w52') return i*S.base; if(S.mode==='r52') return (53-i)*S.base; return i*(S.base/10); }
function goal(){ var g=0; for(var i=1;i<=n();i++) g+=amt(i); return Math.round(g*100)/100; }
function saved(){ var s=0,d=S.done[S.mode]; for(var k in d) s+=amt(+k); return Math.round(s*100)/100; }
function cnt(){ return Object.keys(S.done[S.mode]).length; }
function money(v){ return '¥'+(Math.round(v*100)/100).toLocaleString('en-US'); }
function jar(p){ var h=Math.round(200*p),coins='',rows=Math.ceil(h/10); for(var r=0;r<rows;r++){ var y=262-r*10; for(var c=0;c<6;c++){ coins+='<ellipse cx="'+(78+c*25+(r%2?12:0))+'" cy="'+y+'" rx="12" ry="5" fill="'+(r%3?'#E8B93C':'#D9A62E')+'" stroke="#9C7416" stroke-width="1"/>'; } }
 return '<svg viewBox="0 0 300 300" class="cj-jar" aria-label="'+L('存钱罐 ','Jar ')+Math.round(p*100)+'%"><defs><clipPath id="cjc"><path d="M60 60 H240 Q256 60 256 80 V256 Q256 276 236 276 H64 Q44 276 44 256 V80 Q44 60 60 60Z"/></clipPath></defs><rect x="80" y="28" width="140" height="26" rx="6" fill="#7A8A92"/><rect x="128" y="34" width="44" height="6" rx="3" fill="#2B3338"/><g clip-path="url(#cjc)">'+coins+'</g><path d="M60 60 H240 Q256 60 256 80 V256 Q256 276 236 276 H64 Q44 276 44 256 V80 Q44 60 60 60Z" fill="#ffffff22" stroke="#AFC3CC" stroke-width="4"/><path d="M66 80 V240" stroke="#fff" stroke-width="8" opacity=".5" stroke-linecap="round"/><text x="150" y="160" text-anchor="middle" font-size="34" font-family="HD Fredoka" fill="#2B3338" opacity=".85">'+Math.round(p*100)+'%</text></svg>'; }
function paint(){ var g=goal(),s=saved(),p=g?s/g:0,d=S.done[S.mode],left=n()-cnt();
 $('#app').innerHTML=PX.ribbon(L('演示：只在本页记录，不连接任何银行或支付','Demo: tracked on this page only; no bank or payment connection'))
 +'<div class="cj-w"><header><h1>CoinJar</h1><span>'+L('存钱挑战：点一格，往罐里放一次','Savings challenge: tap a cell, drop it in the jar')+'</span></header><div class="cj-g">'
 +'<section class="cj-left">'+jar(p)+'<div class="cj-stats"><div><small>'+L('已存','Saved')+'</small><b>'+money(s)+'</b></div><div><small>'+L('目标','Goal')+'</small><b>'+money(g)+'</b></div><div><small>'+L('已完成','Done')+'</small><b>'+cnt()+' / '+n()+'</b></div><div><small>'+L('还差','To go')+'</small><b>'+money(g-s)+'</b></div></div>'
 +(p>=1?'<p class="cj-done">'+L('罐子满了！挑战完成 🎉','The jar is full! Challenge complete 🎉')+'</p>':'')
 +'<div class="cj-ctl"><div class="cj-seg" role="radiogroup" aria-label="'+L('挑战','Challenge')+'">'+Object.keys(MODES).map(function(k){return '<button role="radio" aria-checked="'+(S.mode===k)+'" data-mode="'+k+'">'+MODES[k][0]()+'</button>';}).join('')+'</div>'
 +'<label>'+L('基数','Base')+' <select id="base">'+[1,5,10,20].map(function(v){return '<option value="'+v+'"'+(S.base===v?' selected':'')+'>¥'+v+'</option>';}).join('')+'</select></label><p class="cj-mute">'+(S.mode==='d365'?L('第 n 格存 n × 基数 / 10','Cell n saves n × base / 10'):S.mode==='r52'?L('第 n 周存 (53 − n) × 基数，先难后易','Week n saves (53 − n) × base, hardest first'):L('第 n 周存 n × 基数','Week n saves n × base'))+'</p></div>'
 +'<div class="cj-btns"><button class="cj-b" data-act="pick"'+(left?'':' disabled')+'>'+L('帮我挑一格','Pick one for me')+'</button><button class="cj-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="cj-b o" data-act="clear"'+(cnt()?'':' disabled')+'>'+L('清空这个挑战','Clear this challenge')+'</button><button class="cj-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section>'
 +'<section class="cj-card"><h2>'+MODES[S.mode][0]()+' <small>'+L('剩 ','')+left+L(' 格',' left')+'</small></h2>'+(cnt()?'':'<p class="cj-mute">'+L('罐子还是空的。点任意一格开始。','The jar is empty. Tap any cell to start.')+'</p>')
 +'<div class="cj-grid '+S.mode+'">'+Array.apply(null,{length:n()}).map(function(_,i){ var k=i+1,on=!!d[k]; return '<button class="cj-c'+(on?' on':'')+'" data-c="'+k+'" aria-pressed="'+on+'" aria-label="'+(S.mode==='d365'?L('第 '+k+' 格','Cell '+k):L('第 '+k+' 周','Week '+k))+' '+money(amt(k))+'"><span>'+k+'</span>'+(S.mode==='d365'?'':'<small>'+money(amt(k))+'</small>')+'</button>'; }).join('')+'</div></section></div></div>'; }
function drop(k){ var d=S.done[S.mode]; if(d[k]){ delete d[k]; PX.toast(L('拿出 ','Took out ')+money(amt(k))); } else { d[k]=1; S.log.unshift({m:S.mode,k:k,v:amt(k),t:new Date().toISOString().slice(0,10)}); PX.toast(L('放进 ','Dropped in ')+money(amt(k))); } save(); paint(); }
document.addEventListener('change',function(e){ if(e.target.id==='base'){ S.base=+e.target.value; save(); paint(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-c],[data-mode],[data-act]'); if(!b||b.disabled) return; var d=b.dataset;
 if(d.c){ drop(+d.c); return; }
 if(d.mode) S.mode=d.mode;
 else if(d.act==='pick'){ var free=[]; for(var i=1;i<=n();i++) if(!S.done[S.mode][i]) free.push(i); var k=free[Math.floor(Math.random()*free.length)]; drop(k); var el=document.querySelector('[data-c="'+k+'"]'); if(el){ el.scrollIntoView({block:'nearest'}); el.focus(); } return; }
 else if(d.act==='clear'){ PX.confirm(L('清空这个挑战？','Clear this challenge?'),L('只清空当前模式的格子。','Only the current mode is cleared.'),L('清空','Clear'),function(){ S.done[S.mode]={}; save(); paint(); },true); return; }
 else if(d.act==='csv'){ var rows=[[L('格 / 周','Cell / week'),L('金额','Amount'),L('已存','Saved')]]; for(var j=1;j<=n();j++) rows.push([j,amt(j),S.done[S.mode][j]?L('是','yes'):'']); rows.push([],[L('合计','Total'),saved(),cnt()+'/'+n()]); PX.csv('coinjar-'+S.mode+'.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('三个挑战都恢复为示例。','All three challenges return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
