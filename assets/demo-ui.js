/* 汇点 AI · demo-ui.js — tiny helpers for the shared design system.
   - mobile drawer for .ui-app sidebars (adds menu button behaviour + scrim)
   - UI.busy(btn, promise): loading state on a button
   - UI.flash(el): brief highlight after an update                                 */
(function(){
  'use strict';
  var UI = window.UI = window.UI || {};
  function ready(f){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',f); else f(); }
  UI.nav = function(open){ document.body.classList.toggle('ui-nav-open', open==null ? !document.body.classList.contains('ui-nav-open') : !!open); };
  ready(function(){
    if(!document.querySelector('.ui-side')) return;
    if(!document.querySelector('.ui-scrim')){ var s=document.createElement('div'); s.className='ui-scrim'; document.body.appendChild(s); }
    document.addEventListener('click', function(e){
      var t=e.target;
      if(t.closest && t.closest('.ui-menu-btn')){ e.preventDefault(); UI.nav(); return; }
      if(t.classList && t.classList.contains('ui-scrim')){ UI.nav(false); return; }
      if(window.innerWidth<=900 && t.closest && t.closest('.ui-side a, .ui-side .ui-nav button')) UI.nav(false);
    });
    addEventListener('keydown', function(e){ if(e.key==='Escape') UI.nav(false); });
  });
  UI.busy = function(btn, p){
    if(!btn || !p || !p.then) return p;
    btn.classList.add('is-loading'); btn.setAttribute('aria-busy','true');
    var done=function(){ btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy'); };
    return p.then(function(v){ done(); return v; }, function(e){ done(); throw e; });
  };
  UI.flash = function(el){ if(!el) return; el.classList.remove('ui-flash'); void el.offsetWidth; el.classList.add('ui-flash'); };
  var st=document.createElement('style');
  st.textContent='@media (prefers-reduced-motion:no-preference){.ui-flash{animation:ui-flash 1.1s var(--ease)}@keyframes ui-flash{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--brand) 35%,transparent)}100%{box-shadow:0 0 0 10px transparent}}}';
  document.head.appendChild(st);
})();
