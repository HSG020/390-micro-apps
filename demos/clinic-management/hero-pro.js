/* Mature product hero (prototype). Config: window.HP={t:{bg,ink,mut,line,acc,accInk,panel,hfont,bfont,dark},zh:{...},en:{...}}. Skips with ?app=1 or #app. */
(function(){
var H=window.HP; if(!H||/[?&](?:app=1|screen=|overlay=)/.test(location.search)||location.hash==='#app') return;
function lg(){ return (window.HD&&HD.lang==='en')?'en':'zh'; }
var el=document.createElement('section'); el.className='hp'+(H.t.dark?' dark':'')+(H.l?' l'+H.l:''); el.setAttribute('aria-label','intro');
var t=H.t; el.style.cssText='--bg:'+t.bg+';--ink:'+t.ink+';--mut:'+t.mut+';--line:'+t.line+';--acc:'+t.acc+';--acc-ink:'+t.accInk+';--panel:'+t.panel+';--hf:'+t.hfont+';--bf:'+t.bfont;
function enter(){ el.classList.add('out'); document.body.classList.remove('hp-on'); setTimeout(function(){ el.remove(); scrollTo(0,0); },380); }
function paint(){ var c=H[lg()],L=lg();
 el.innerHTML='<div class="hp-grid" aria-hidden="true"></div><header class="hp-nav"><div class="hp-in"><b class="hp-brand">'+c.brand+'</b><span class="hp-tag">'+c.tag+'</span><nav><a href="#hp-f">'+c.nav[0]+'</a><a href="#hp-m">'+c.nav[1]+'</a><button type="button" class="hp-link" data-go>'+c.nav[2]+' →</button></nav></div></header>'
 +'<div class="hp-in hp-main"><div class="hp-copy"><p class="hp-eye">'+c.eye+'</p><h1>'+c.h+'</h1><p class="hp-lead">'+c.p+'</p><div class="hp-cta"><button type="button" class="hp-btn" data-go>'+c.cta+'</button><a class="hp-sec" href="#hp-f">'+c.cta2+' ↓</a></div><ul class="hp-trust">'+c.trust.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>'
 +'<div class="hp-stage"><figure class="hp-win"><div class="hp-bar"><i></i><i></i><i></i><span>'+c.url+'</span></div><img src="https://demo.kanyebow.com/demos/clinic-management/hero/app-d-'+L+'.jpg" alt="'+c.alt+'" width="1280" height="800"></figure><figure class="hp-phone"><img src="https://demo.kanyebow.com/demos/clinic-management/hero/app-m-'+L+'.jpg" alt="" width="390" height="780"></figure>'+(c.chip?'<div class="hp-chip"><small>'+c.chip[0]+'</small><b>'+c.chip[1]+'</b><span>'+c.chip[2]+'</span></div>':'')+'</div></div>'
 +'<div class="hp-in"><dl class="hp-metrics" id="hp-m">'+c.metrics.map(function(m){return '<div><dt>'+m[1]+'</dt><dd>'+m[0]+'</dd></div>';}).join('')+'</dl><p class="hp-fn">'+c.fn+'</p>'
 +'<div class="hp-feat" id="hp-f">'+c.feat.map(function(f,i){return '<article><span>0'+(i+1)+'</span><h2>'+f[0]+'</h2><p>'+f[1]+'</p></article>';}).join('')+'</div>'
 +'<footer class="hp-foot"><span>'+c.note+'</span><button type="button" class="hp-btn" data-go>'+c.cta+'</button></footer></div>';
 [].forEach.call(el.querySelectorAll('[data-go]'),function(b){ b.onclick=enter; });
 [].forEach.call(el.querySelectorAll('a[href^="#hp-"]'),function(a){ a.onclick=function(e){ e.preventDefault(); var x=el.querySelector(a.getAttribute('href')); x&&x.scrollIntoView({behavior:'smooth',block:'start'}); }; }); }
paint(); document.body.classList.add('hp-on'); document.body.prepend(el);
if(window.HD&&HD.onLang) HD.onLang(function(){ if(el.isConnected) paint(); });
})();
