/* OnAir — multi-platform copywriting as a tabletop radio. Fill the brief (product, audience, selling points, tone); each platform is a station on the dial (RedNote, Weibo, X, WeChat Moments) with its own length limits. "Broadcast" writes three takes for the tuned station (template-simulated AI). Each take has a VU meter for length vs the station limit and a CLIP lamp that lights for over-length or risky absolute claims banned by ad rules. Edit inline, keep takes on the tape shelf, export TXT/CSV, restore demo. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
var ST=[{k:'xhs',f:'88.1',n:LL('小红书','RedNote'),t:20,b:1000},{k:'wb',f:'94.6',n:LL('微博','Weibo'),t:0,b:2000},{k:'x',f:'101.3',n:LL('X 推文','X post'),t:0,b:280},{k:'mo',f:'106.8',n:LL('朋友圈','Moments'),t:0,b:300}];
var BAN=['最','第一','顶级','国家级','100%','万能','绝对','秒杀','best ever','guaranteed','No.1','#1','cure'];
var TONE={warm:LL('亲切','Warm'),pro:LL('专业','Expert'),fun:LL('俏皮','Playful')};
function seed(){ return {st:0,br:{p:LL('雾川冷萃咖啡液','MistRiver cold brew'),a:LL('通勤上班族','commuters'),s:LL('3 秒冲好，低酸不苦，一盒 12 杯','ready in 3 seconds, low acid, 12 cups a box'),tone:'warm'},takes:[],shelf:[]}; }
// Shared legacy slots are read-only. Copy this app's complete shape into its own slot.
function legacyObject(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function legacyText(v){return typeof v==='string'||legacyObject(v)&&typeof v.zh==='string'&&typeof v.en==='string';}
function legacyFlag(v){return v===0||v===1||v===false||v===true;}
function isLegacyState(o){
 function station(v){return Number.isInteger(v)&&v>=0&&v<ST.length;}
 function take(t){return legacyObject(t)&&typeof t.id==='string'&&station(t.st)&&typeof t.t==='string'&&typeof t.b==='string';}
 return legacyObject(o)&&station(o.st)&&legacyObject(o.br)&&legacyText(o.br.p)&&legacyText(o.br.a)&&legacyText(o.br.s)&&Object.prototype.hasOwnProperty.call(TONE,o.br.tone)
  &&Array.isArray(o.takes)&&o.takes.every(take)&&Array.isArray(o.shelf)&&o.shelf.every(take);
}
try{if(localStorage.getItem('px_ai-content-studio_v1')===null){
 var legacyKey='px_onair_v1',prefix=legacyKey+'_recovery_',raw=null,candidates=[];
 function matchingRaw(key){try{var value=localStorage.getItem(key);return value&&isLegacyState(JSON.parse(value))?value:null;}catch(ignore){return null;}}
 raw=matchingRaw(legacyKey);
 if(raw===null){
  for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(prefix)===0){var match=/^(\d+)_/.exec(key.slice(prefix.length));if(match&&Number.isSafeInteger(+match[1]))candidates.push({key:key,time:+match[1]});}}
  candidates.sort(function(a,b){return b.time-a.time||b.key.localeCompare(a.key);});
  for(var j=0;j<candidates.length&&raw===null;j++)raw=matchingRaw(candidates[j].key);
 }
 if(raw!==null)localStorage.setItem('px_ai-content-studio_v1',raw);
}}catch(ignore){}
var st=PX.store('ai-content-studio',seed,1),S=st.s; function save(){ st.save(); }
function stn(){ return ST[S.st]; }
function pts(){ return T(S.br.s).split(/[,，、;；]/).map(function(x){return x.trim();}).filter(Boolean); }
function gen(){ var p=T(S.br.p),a=T(S.br.a),ps=pts(),zh=HD.lang==='zh',tn=S.br.tone,s=stn(),out=[];
 var H=zh?{warm:['挖到宝了：','早八人的快乐：','最近离不开的'],pro:['实测一周：','认真聊聊','数据说话：'],fun:['谁懂啊！','救命，','咖啡因已就位：']}:{warm:['Little find:','My new morning ritual:','Lately I keep reaching for'],pro:['One-week test:','An honest look at','By the numbers:'],fun:['Okay hear me out:','Plot twist:','Caffeine loaded:']};
 for(var i=0;i<3;i++){ var t=zh?(H[tn][i]+p):(H[tn][i]+' '+p), b;
  if(s.k==='x') b=(zh?t+'。'+ps.slice(0,2).join('，')+'。给'+a+'的一点小方便。':t+'. '+ps.slice(0,2).join(', ')+'. A small win for '+a+'.');
  else b=(zh?(a+'看过来～\n'+ps.map(function(x,j){return '①②③④⑤'[j]+' '+x;}).join('\n')+'\n'+['你们早上都怎么解决咖啡？','有同款的来交流！','评论区说说你的做法'][i]):('For '+a+':\n'+ps.map(function(x){return '• '+x;}).join('\n')+'\n'+['How do you do your morning coffee?','Anyone else tried it?','Tell me your routine below.'][i]));
  out.push({id:PX.uid('t'),st:S.st,t:s.t?t:'',b:b}); }
 return out; }
function risky(x){ var l=x.toLowerCase(); return BAN.filter(function(w){return l.indexOf(w.toLowerCase())>=0;}); }
function chk(tk){ var s=ST[tk.st],tl=tk.t.length,bl=tk.b.length,r=risky(tk.t+' '+tk.b); return {s:s,tl:tl,bl:bl,r:r,clip:(s.t&&tl>s.t)||bl>s.b||r.length>0,lv:Math.min(1.15,bl/s.b)}; }
function vu(c){ var n=20,on=Math.round(c.lv*n/1.15); return '<div class="oa-vu" aria-label="'+L('长度','Length')+' '+c.bl+'/'+c.s.b+'">'+Array.apply(null,{length:n}).map(function(_,i){ return '<i class="'+(i<on?(i>=17?'r':i>=13?'y':'g'):'')+'"></i>'; }).join('')+'</div>'; }
function take(tk,i,shelf){ var c=chk(tk); return '<article class="oa-take'+(c.clip?' clip':'')+'"><header><b>'+(shelf?esc(T(c.s.n))+' · FM '+c.s.f:L('第 '+(i+1)+' 条','Take '+(i+1)))+'</b><span class="oa-lamp'+(c.clip?' on':'')+'">CLIP</span></header>'
 +(c.s.t?'<input data-tt="'+tk.id+'" value="'+esc(tk.t)+'" maxlength="60" aria-label="'+L('标题','Title')+'">':'')+'<textarea data-tb="'+tk.id+'" rows="5" aria-label="'+L('正文','Body')+'">'+esc(tk.b)+'</textarea>'+vu(c)
 +'<p class="oa-m">'+(c.s.t?'<span class="'+(c.tl>c.s.t?'bad':'')+'">'+L('标题 ','Title ')+c.tl+'/'+c.s.t+'</span>':'')+'<span class="'+(c.bl>c.s.b?'bad':'')+'">'+L('正文 ','Body ')+c.bl+'/'+c.s.b+'</span>'+(c.r.length?'<span class="bad">'+L('极限词：','Risky: ')+esc(c.r.join(' / '))+'</span>':'')+'</p>'
 +'<div class="oa-row">'+(shelf?'<button class="oa-b o" data-unshelf="'+tk.id+'">'+L('取下','Remove')+'</button>':'<button class="oa-b" data-shelf="'+tk.id+'">'+L('放上磁带架','Keep on shelf')+'</button>')+'<button class="oa-b o" data-copy="'+tk.id+'">'+L('复制','Copy')+'</button></div></article>'; }
function paint(){ var s=stn();
 $('#app').innerHTML=PX.ribbon(L('文案由模板模拟生成，不会发布到任何平台','Copy is template-simulated; nothing is posted'))
 +'<div class="oa-w"><header class="oa-h"><h1>OnAir</h1><span>'+L('多平台文案电台','Multi-platform copy radio')+'</span></header>'
 +'<section class="oa-radio"><div class="oa-grill"></div><div class="oa-face"><div class="oa-dial"><div class="oa-scale">'+ST.map(function(x,i){ return '<button class="oa-stn'+(i===S.st?' on':'')+'" data-st="'+i+'" style="left:'+(8+i*28)+'%"><b>'+x.f+'</b><small>'+T(x.n)+'</small></button>'; }).join('')+'<i class="oa-needle" style="left:'+(12+S.st*28)+'%"></i></div></div>'
 +'<div class="oa-ctl"><button class="oa-knob" data-act="prev" aria-label="'+L('上一个电台','Previous station')+'">◀</button><div class="oa-lcd">FM '+s.f+' · '+T(s.n)+' · '+(s.t?L('标题≤'+s.t+' ','title≤'+s.t+' '):'')+L('正文≤'+s.b,'body≤'+s.b)+'</div><button class="oa-knob" data-act="next" aria-label="'+L('下一个电台','Next station')+'">▶</button></div></div></section>'
 +'<div class="oa-g"><form id="br" class="oa-brief"><h2>'+L('节目单（简报）','Run sheet (brief)')+'</h2><label>'+L('产品','Product')+'<input name="p" maxlength="30" value="'+esc(T(S.br.p))+'"></label><label>'+L('听众','Audience')+'<input name="a" maxlength="30" value="'+esc(T(S.br.a))+'"></label><label>'+L('卖点（逗号分隔，2–5 个）','Selling points (comma-separated, 2–5)')+'<textarea name="s" rows="3" maxlength="160">'+esc(T(S.br.s))+'</textarea></label><div class="oa-tone">'+Object.keys(TONE).map(function(k){ return '<label><input type="radio" name="tone" value="'+k+'"'+(S.br.tone===k?' checked':'')+'> '+T(TONE[k])+'</label>'; }).join('')+'</div><button class="oa-b on">● '+L('开播：写 3 条','On air: write 3 takes')+'</button></form>'
 +'<section class="oa-takes">'+(S.takes.length?S.takes.map(function(t,i){return take(t,i);}).join(''):'<div class="oa-empty"><b>'+L('还没开播','Not on air yet')+'</b><p>'+L('调到一个电台，填好节目单，点“开播”。','Tune a station, fill the run sheet, press On air.')+'</p></div>')+'</section></div>'
 +'<section class="oa-shelf"><h2>'+L('磁带架','Tape shelf')+' ('+S.shelf.length+')</h2>'+(S.shelf.length?'<div class="oa-sg">'+S.shelf.map(function(t){return take(t,0,1);}).join('')+'</div>':'<p class="oa-m">'+L('满意的文案放上来，再导出。','Keep the takes you like here, then export.')+'</p>')
 +'<div class="oa-row"><button class="oa-b o" data-act="txt">'+L('导出 TXT','Export TXT')+'</button><button class="oa-b o" data-act="csv">'+L('导出 CSV','Export CSV')+'</button><button class="oa-b o" data-act="reset">'+L('恢复演示','Restore demo')+'</button></div></section></div>'; }
function find(id){ return S.takes.concat(S.shelf).filter(function(t){return t.id===id;}); }
document.addEventListener('submit',function(ev){ if(ev.target.id!=='br') return; ev.preventDefault(); var f=ev.target,p=f.p.value.trim(),a=f.a.value.trim(),s=f.s.value.trim();
 if(!p||!a){ PX.toast(L('产品和听众都要填','Fill in product and audience')); return; } var n=s.split(/[,，、;；]/).filter(function(x){return x.trim();}).length; if(n<2||n>5){ PX.toast(L('卖点需要 2–5 个','Need 2–5 selling points')); return; }
 S.br={p:p,a:a,s:s,tone:(f.querySelector('[name=tone]:checked')||{}).value||'warm'}; S.takes=gen(); save(); paint(); PX.toast(L('已生成 3 条（模板模拟）','3 takes written (template-simulated)')); });
document.addEventListener('input',function(ev){ var d=ev.target.dataset,id=d.tt||d.tb; if(!id) return; find(id).forEach(function(t){ if(d.tt) t.t=ev.target.value; else t.b=ev.target.value; }); save(); var art=ev.target.closest('.oa-take'),t=find(id)[0],c=chk(t); art.classList.toggle('clip',c.clip); art.querySelector('.oa-lamp').classList.toggle('on',c.clip); art.querySelector('.oa-vu').outerHTML=vu(c); art.querySelector('.oa-m').innerHTML=(c.s.t?'<span class="'+(c.tl>c.s.t?'bad':'')+'">'+L('标题 ','Title ')+c.tl+'/'+c.s.t+'</span>':'')+'<span class="'+(c.bl>c.s.b?'bad':'')+'">'+L('正文 ','Body ')+c.bl+'/'+c.s.b+'</span>'+(c.r.length?'<span class="bad">'+L('极限词：','Risky: ')+esc(c.r.join(' / '))+'</span>':''); });
document.addEventListener('change',function(ev){ if(ev.target.name==='tone'){ S.br.tone=ev.target.value; save(); } });
document.addEventListener('click',function(ev){ if(ev.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=ev.target.closest('[data-st],[data-act],[data-shelf],[data-unshelf],[data-copy]'); if(!b) return; var d=b.dataset;
 if(d.st!=null){ S.st=+d.st; S.takes=[]; }
 else if(d.act==='prev'){ S.st=(S.st+3)%4; S.takes=[]; } else if(d.act==='next'){ S.st=(S.st+1)%4; S.takes=[]; }
 else if(d.shelf){ var t=find(d.shelf)[0]; if(S.shelf.some(function(x){return x.id===t.id;})){ PX.toast(L('已经在架上','Already on the shelf')); return; } if(chk(t).clip&&!confirm(L('这条还亮着 CLIP（超长或有极限词），仍然放上去？','This take is clipping (too long or risky words). Keep anyway?'))) return; S.shelf.push(JSON.parse(JSON.stringify(t))); PX.toast(L('已放上磁带架','Kept on the shelf')); }
 else if(d.unshelf){ S.shelf=S.shelf.filter(function(x){return x.id!==d.unshelf;}); }
 else if(d.copy){ var t2=find(d.copy)[0]; PX.copy((t2.t?t2.t+'\n':'')+t2.b,function(){ PX.toast(L('已复制','Copied')); }); return; }
 else if(d.act==='txt'||d.act==='csv'){ if(!S.shelf.length){ PX.toast(L('磁带架是空的','The shelf is empty')); return; }
  if(d.act==='csv'){ PX.csv('onair-takes.csv',[[L('平台','Platform'),L('标题','Title'),L('正文','Body'),L('正文字数','Body length'),L('上限','Limit'),'CLIP']].concat(S.shelf.map(function(t){ var c=chk(t); return [T(c.s.n),t.t,t.b,c.bl,c.s.b,c.clip?'Y':'N']; }))); return; }
  var txt=S.shelf.map(function(t){ var c=chk(t); return '['+T(c.s.n)+']\n'+(t.t?t.t+'\n':'')+t.b; }).join('\n\n----\n\n'); HD.download('onair-takes.txt',new Blob([txt],{type:'text/plain'})); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('简报、文案和磁带架都会恢复为示例。','Brief, takes and shelf return to the sample.'),L('恢复','Restore'),function(){ S=st.reset(); paint(); },true); return; }
 save(); paint(); });
HD.onLang(function(){ paint(); }); paint();
})();
