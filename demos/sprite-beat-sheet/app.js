/* FrameBeat — the delivery spec for a pixel-art character's animations written as a music score: each animation is a stave (idle, run, jump, attack), each frame a note on a beat, its hold length = how many ticks it stays on screen; the metronome sets the game's tick rate (fps) and Play moves a playhead while the pixel stage previews the procedurally drawn sprite; add/remove frames, change holds, set loop; a spec checklist (frame size power-of-two ≤ 64, 2–12 frames, total length rules per animation, loop for idle/run, naming snake_case) must pass; export spec JSON and a frame CSV for the artist. Character and studio are fictional. */
(function(){
'use strict';
var L=PX.L,LL=PX.LL,T=PX.T,esc=PX.esc,$=PX.$;
function seed(){ return {fps:12,sz:32,sel:'run',play:0,an:[{id:'idle',lp:1,f:[3,1,3,1]},{id:'run',lp:1,f:[1,1,1,1,1,1]},{id:'jump',lp:0,f:[1,2,4,2]},{id:'attack',lp:0,f:[1,1,2,1,3,1,1,1,1,1,1,1,1]}]}; }
var st=PX.store('framebeat',seed,1),S=st.s; function save(){ st.save(); }
var NAME={idle:LL('待机','Idle'),run:LL('跑步','Run'),jump:LL('跳跃','Jump'),attack:LL('攻击','Attack')};
function A(id){ return S.an.filter(function(a){return a.id===id;})[0]; }
function ticks(a){ return a.f.reduce(function(x,y){return x+y;},0); }
function rules(a){ var r=[], ms=Math.round(ticks(a)/S.fps*1000); if(a.f.length<2||a.f.length>12) r.push(L('帧数需 2–12（现 '+a.f.length+'）','2–12 frames (now '+a.f.length+')')); if((a.id==='idle'||a.id==='run')&&!a.lp) r.push(L('待机/跑步必须循环','Idle/run must loop')); if(a.id==='attack'&&ms>600) r.push(L('攻击总时长需 ≤ 600ms（现 '+ms+'ms）','Attack ≤ 600ms (now '+ms+'ms)')); if(a.id==='run'&&(ms<300||ms>800)) r.push(L('跑步一圈 300–800ms（现 '+ms+'ms）','Run cycle 300–800ms (now '+ms+'ms)')); return r; }
function glob(){ var r=[]; if([16,32,64].indexOf(S.sz)<0) r.push(L('帧尺寸需为 16/32/64','Frame size must be 16/32/64')); if(S.fps<6||S.fps>24) r.push(L('帧率 6–24','fps 6–24')); return r; }
var PH=0, TM=null;
function stave(a){ var W=820, per=40, x0=60, tot=ticks(a), w=x0+tot*per+20, cx=x0, notes='', bars='', k=0;
 a.f.forEach(function(h,i){ var y=[28,20,12,24,16][i%5]; notes+='<g data-fr="'+a.id+':'+i+'"><ellipse cx="'+(cx+10)+'" cy="'+y+'" rx="8" ry="6" fill="'+(h>1?'none':'#211A14')+'" stroke="#211A14" stroke-width="2" transform="rotate(-20 '+(cx+10)+' '+y+')"/><line x1="'+(cx+17)+'" y1="'+y+'" x2="'+(cx+17)+'" y2="'+(y-26)+'" stroke="#211A14" stroke-width="1.6"/>'+(h>1?'<line x1="'+(cx+22)+'" y1="'+y+'" x2="'+(cx+h*per-6)+'" y2="'+y+'" stroke="#211A14" stroke-dasharray="3 3"/>':'')+'<text x="'+(cx+4)+'" y="52" font-size="14" font-family="HD JetBrains Mono" fill="#6B5D48">'+(i+1)+'</text></g>'; cx+=h*per; });
 for(var t=0;t<=tot;t+=4) bars+='<line x1="'+(x0+t*per)+'" y1="0" x2="'+(x0+t*per)+'" y2="32" stroke="#211A14" stroke-width="'+(t===0?2:1)+'"/>';
 var ph=S.play&&S.sel===a.id?'<line x1="'+(x0+(PH%tot)*per+10)+'" y1="-8" x2="'+(x0+(PH%tot)*per+10)+'" y2="40" stroke="#B42318" stroke-width="3"/>':'';
 return '<svg viewBox="0 -14 '+Math.max(W,w)+' 72"><g>'+[0,8,16,24,32].map(function(y){return '<line x1="0" y1="'+y+'" x2="'+Math.max(W,w)+'" y2="'+y+'" stroke="#8A7B60" stroke-width="1"/>';}).join('')+'</g><text x="4" y="30" font-size="40" font-family="serif" fill="#211A14">𝄞</text>'+bars+notes+(a.lp?'<text x="'+(w-14)+'" y="22" font-size="22" fill="#211A14">𝄇</text>':'<line x1="'+(w-8)+'" y1="0" x2="'+(w-8)+'" y2="32" stroke="#211A14" stroke-width="4"/>')+ph+'</svg>'; }
function frameAt(a,t){ t=t%ticks(a); for(var i=0;i<a.f.length;i++){ if(t<a.f[i]) return i; t-=a.f[i]; } return 0; }
function draw(){ var c=$('#cv'); if(!c) return; var a=A(S.sel), g=c.getContext('2d'), n=16, i=frameAt(a,PH), ph=i/a.f.length*Math.PI*2; g.clearRect(0,0,n,n);
 var bob=a.id==='idle'?Math.round(Math.sin(ph)):a.id==='jump'?-[0,2,5,2][i%4]:a.id==='run'?(i%2):0; function px(x,y,col){ g.fillStyle=col; g.fillRect(x,y,1,1); }
 for(var y=0;y<4;y++) for(var x=0;x<4;x++) px(6+x,3+y+bob,'#F2C9A0'); for(x=0;x<4;x++) px(6+x,2+bob,'#3B2A1E'); px(7,4+bob,'#211A14'); px(9,4+bob,'#211A14');
 for(y=0;y<4;y++) for(x=0;x<4;x++) px(6+x,7+y+bob,'#3C6FB4');
 var sw=a.id==='run'?Math.round(Math.sin(ph)*2):0; px(5-(a.id==='attack'&&i>2&&i<6?0:0),8+bob,'#F2C9A0'); px(10,8+bob,'#F2C9A0'); if(a.id==='attack'&&i>=2&&i<=5){ for(x=11;x<15;x++) px(x,8+bob,'#D9D9D9'); }
 px(6+Math.max(0,sw),11+bob,'#2B2B2B'); px(6+Math.max(0,sw),12+bob,'#2B2B2B'); px(9-Math.max(0,-sw),11+bob,'#2B2B2B'); px(9-Math.max(0,-sw),12+bob,'#2B2B2B'); }
function tick(){ PH++; var a=A(S.sel); if(!a.lp&&PH>=ticks(a)){ stop(); PX.toast(L('非循环动画播放完毕','One-shot animation finished')); return; } paint(); }
function stop(){ clearInterval(TM); TM=null; S.play=0; PH=0; paint(); }
function renderPage(){ var a=A(S.sel), gr=glob(), all=S.an.map(function(x){return [x,rules(x)];}), bad=gr.length+all.reduce(function(n,x){return n+x[1].length;},0);
 $('#app').innerHTML=PX.ribbon(L('角色、工作室与规范数值均为虚构示例','Fictional character, studio and spec values'))+'<div class="sb-w"><div class="sb-pg"><div class="sb-tt"><h1>'+L('《小铁匠》动画总谱','“Little Smith” animation score')+'</h1><div><span>'+L('角色：Pip · 帧尺寸 '+S.sz+'×'+S.sz,'Character: Pip · frame '+S.sz+'×'+S.sz)+'</span><span>♩ = '+S.fps+' fps</span></div></div>'
 +S.an.map(function(x){ var r=rules(x); return '<div class="sb-sv'+(x.id===S.sel?' on':'')+'" data-an="'+x.id+'"><div class="h"><b>'+esc(T(NAME[x.id]))+'</b><span style="font:14px HD JetBrains Mono">pip_'+x.id+' · '+x.f.length+L(' 帧 · ',' frames · ')+Math.round(ticks(x)/S.fps*1000)+'ms'+(x.lp?' · loop':'')+'</span>'+(r.length?'<span class="w">✗ '+esc(r[0])+'</span>':'')+'</div>'+stave(x)+'</div>'; }).join('')+'</div>'
 +'<div class="sb-sd"><div class="sb-mt"><div class="bd"><div class="pd'+(S.play?' go':'')+'" style="--bt:'+(60/(S.fps*5)).toFixed(2)+'s"></div></div><b>'+S.fps+' fps</b><div class="sb-row" style="justify-content:center"><button class="sb-b o" data-act="fm" aria-label="slower">−</button><button class="sb-b" data-act="play">'+(S.play?L('停止','Stop'):L('播放 ▶','Play ▶'))+'</button><button class="sb-b o" data-act="fp" aria-label="faster">+</button></div></div>'
 +'<div class="sb-st"><canvas id="cv" width="16" height="16"></canvas><div style="font-size:14px;margin-top:4px">'+esc(T(NAME[a.id]))+' · '+L('第 ','frame ')+(frameAt(a,PH)+1)+'/'+a.f.length+'</div></div>'
 +'<div class="sb-p"><h2>'+esc(T(NAME[a.id]))+'</h2><div class="sb-row"><button class="sb-b o" data-act="add">'+L('+ 帧','+ frame')+'</button><button class="sb-b o" data-act="del">'+L('− 帧','− frame')+'</button><label style="font-size:14px"><input type="checkbox" id="lp"'+(a.lp?' checked':'')+' style="width:auto"> '+L('循环','Loop')+'</label></div><div class="sb-row"><span style="font-size:14px">'+L('最后一帧停留','Last frame hold')+'</span><input id="hd" type="number" min="1" max="8" value="'+a.f[a.f.length-1]+'"><button class="sb-b o" data-act="hold">OK</button></div><div class="sb-row"><span style="font-size:14px">'+L('帧尺寸','Frame size')+'</span><select id="sz">'+[16,24,32,48,64].map(function(z){return '<option'+(z===S.sz?' selected':'')+'>'+z+'</option>';}).join('')+'</select></div></div>'
 +'<div class="sb-p sb-ck"><h2>'+L('交付检查','Spec check')+' '+(bad?'✗ '+bad:'✓')+'</h2>'+gr.map(function(m){return '<div class="n">✗ '+esc(m)+'</div>';}).join('')+all.map(function(x){return x[1].length?x[1].map(function(m){return '<div class="n">✗ '+esc(T(NAME[x[0].id]))+'：'+esc(m)+'</div>';}).join(''):'<div class="y">✓ '+esc(T(NAME[x[0].id]))+'</div>';}).join('')+'<div class="sb-row"><button class="sb-b" data-act="json">'+L('规范 JSON','Spec JSON')+'</button><button class="sb-b o" data-act="csv">CSV</button><button class="sb-b o" data-act="reset">'+L('恢复演示','Restore')+'</button></div></div></div></div>'; draw(); }
document.addEventListener('change',function(e){ var a=A(S.sel); if(e.target.id==='lp'){ a.lp=e.target.checked?1:0; save(); paint(); } else if(e.target.id==='sz'){ S.sz=+e.target.value; save(); paint(); } });
document.addEventListener('click',function(e){ if(e.target.closest('.hd-bar,.hd-panel,.px-modal')) return; var b=e.target.closest('[data-an],[data-act]'); if(!b) return; var d=b.dataset, a=A(S.sel);
 if(d.an){ if(S.sel!==d.an){ S.sel=d.an; PH=0; } }
 else if(d.act==='play'){ if(S.play){ stop(); return; } S.play=1; PH=0; TM=setInterval(tick,1000/S.fps); }
 else if(d.act==='fm'||d.act==='fp'){ var n=S.fps+(d.act==='fp'?2:-2); if(n<6||n>24){ PX.toast(L('帧率 6–24','fps 6–24')); return; } S.fps=n; if(TM){ clearInterval(TM); TM=setInterval(tick,1000/S.fps); } }
 else if(d.act==='add'){ if(a.f.length>=16){ PX.toast(L('最多 16 帧','At most 16 frames')); return; } a.f.push(1); }
 else if(d.act==='del'){ if(a.f.length<=1){ PX.toast(L('至少保留 1 帧','Keep at least 1 frame')); return; } a.f.pop(); PH=0; }
 else if(d.act==='hold'){ var h=+$('#hd').value; if(!(h>=1&&h<=8)||h!==Math.round(h)){ PX.toast(L('停留 1–8 拍','Hold 1–8 ticks')); return; } a.f[a.f.length-1]=h; }
 else if(d.act==='json'){ var bad=glob().length+S.an.reduce(function(n,x){return n+rules(x).length;},0); if(bad){ PX.toast(L('还有 '+bad+' 项不合规范，先修好再导出','Fix '+bad+' spec issue(s) before exporting')); return; } HD.download('pip-animation-spec.json',JSON.stringify({character:'pip',frameSize:S.sz,fps:S.fps,animations:S.an.map(function(x){return {name:'pip_'+x.id,loop:!!x.lp,frames:x.f.map(function(h,i){return {file:'pip_'+x.id+'_'+('0'+(i+1)).slice(-2)+'.png',holdTicks:h};}),durationMs:Math.round(ticks(x)/S.fps*1000)};}),note:'demo, fictional'},null,1)+'\n','application/json'); return; }
 else if(d.act==='csv'){ var rows=[['animation','frame','file','hold_ticks','ms','loop']]; S.an.forEach(function(x){ x.f.forEach(function(h,i){ rows.push(['pip_'+x.id,i+1,'pip_'+x.id+'_'+('0'+(i+1)).slice(-2)+'.png',h,Math.round(h/S.fps*1000),x.lp?'yes':'']); }); }); PX.csv('pip-frames.csv',rows); return; }
 else if(d.act==='reset'){ PX.confirm(L('恢复演示？','Restore demo?'),L('总谱会恢复。','The score will be restored.'),L('恢复','Restore'),function(){ if(TM) clearInterval(TM); TM=null; PH=0; S=st.reset(); paint(); },true); return; }
 save(); paint(); });

// Only existing non-native click targets receive button semantics; native controls keep their own behavior.
var cardActions = [{selector:'.sb-sv[data-an]',attr:'data-an',name:function(el){var a=A(el.getAttribute('data-an'));return L('选择动画','Select animation')+' · '+T(NAME[a.id])+' · pip_'+a.id+' · '+a.f.length+L(' 帧',' frames')+' · '+Math.round(ticks(a)/S.fps*1000)+'ms';},selected:function(el){return el.getAttribute('data-an')===S.sel;}}];
function paint(){
 var active=document.activeElement,previous=null;
 cardActions.some(function(def,index){var card=active&&active.closest&&active.closest(def.selector);if(card&&card.getAttribute('role')==='button'){previous={index:index,value:card.getAttribute(def.attr)};return true;}return false;});
 renderPage();
 cardActions.forEach(function(def){document.querySelectorAll(def.selector).forEach(function(card){
  if(def.enabled&&!def.enabled(card))return;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.setAttribute('aria-label',def.name(card));
  if(def.selected)card.setAttribute('aria-pressed',String(!!def.selected(card)));
 });});

 if(previous){var def=cardActions[previous.index],target=Array.prototype.find.call(document.querySelectorAll(def.selector),function(card){return card.getAttribute(def.attr)===previous.value;});if(target&&target.getAttribute('role')==='button')target.focus({preventScroll:true});else if(def.fallback){var fallback=document.querySelector(def.fallback);if(fallback)fallback.focus();}}
}
document.addEventListener('keydown',function(e){
 if(e.target.closest('.hd-bar,.hd-panel,.px-modal,button,input,select,textarea,a,[contenteditable="true"]'))return;
 if(e.key!=='Enter'&&e.key!==' ')return;
 var card=null;cardActions.some(function(def){card=e.target.closest(def.selector);return card&&card.getAttribute('role')==='button';});
 if(!card||card.getAttribute('role')!=='button')return;
 e.preventDefault();if(e.repeat)return;
 card.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
});
HD.onLang(function(){ paint(); }); S.play=0; paint();
})();
