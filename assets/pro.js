/* 汇点 AI · pro.js — small helpers for the product demos (needs hd.js first).
   Everything is local: fictional data, simulated AI/payments, localStorage persistence. */
(function(){
  'use strict';
  var P = window.PX = {};
  P.L = function(z,e){ return HD.lang==='zh' ? z : e; };
  /* bilingual seed values: LL('中','en') -> {zh,en}; T(x) picks the current language; user-typed strings stay as typed */
  P.LL = function(z,e){ return {zh:z,en:e}; };
  /* run a text builder once per language -> {zh,en}, so runtime-generated text also follows a language switch */
  P.both = function(f){ var o=HD.lang,z,e; try{ HD.lang='zh'; z=f(); HD.lang='en'; e=f(); } finally{ HD.lang=o; } return {zh:z,en:e}; };
  P.T = function(x){ return (x && typeof x==='object' && 'zh' in x) ? (HD.lang==='zh'?x.zh:x.en) : (x==null?'':x); };
  P.esc = function(s){ return HD.esc(P.T(s)); };
  P.$ = function(s,r){ return (r||document).querySelector(s); };
  P.$$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  P.uid = function(p){ return (p||'id')+Math.random().toString(36).slice(2,8); };
  P.clamp = function(v,a,b){ return Math.max(a,Math.min(b,v)); };
  P.today = function(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  /* Persistent save/recovery feedback lives outside the app's repaint root. */
  P.storageNotice = function(st, recovery){
    function show(){
      var id='px-storage-notice-'+st.key, box=document.getElementById(id);
      if(!box){ box=document.createElement('section'); box.id=id; box.className='px-storage-notice'; box.setAttribute('role','alert'); document.body.prepend(box); }
      box.replaceChildren();
      var msg=document.createElement('p');
      msg.textContent=recovery?P.L('部分本地记录无法读取，已加载示例。原始数据仍保留，请下载备份。','Some local records could not be read. Samples are loaded; your original data is retained. Please download a backup.'):
        P.L('本次修改尚未保存。请重试或下载备份，关闭页面前请保留数据。','Your changes have not been saved. Retry or download a backup before closing this page.');
      box.appendChild(msg);
      var download=document.createElement('button'); download.type='button'; download.textContent=P.L('下载备份','Download backup');
      download.onclick=function(){ HD.download(st.key+'-backup.json',recovery?st.recovery.raw:JSON.stringify(st.s,null,2),'application/json'); }; box.appendChild(download);
      if(!recovery){ var retry=document.createElement('button'); retry.type='button'; retry.textContent=P.L('重试保存','Retry saving'); retry.onclick=function(){st.save();}; box.appendChild(retry); }
    }
    if(document.body) show(); else document.addEventListener('DOMContentLoaded',show,{once:true});
  };
  /* Validate containers and the common shape of sample records, allowing user text
     in bilingual fields. Never silently overwrite an unreadable original. */
  function storedShape(value, sample, nested, optional){
    if(sample==null) return true;
    if(Array.isArray(sample)){
      if(!Array.isArray(value)) return false;
      if(!sample.length) return true;
      /* Records can have legitimately different fields. A sample is not a schema. */
      return true;
    }
    if(typeof sample==='object'){
      if('zh' in sample&&'en' in sample) return typeof value==='string'||!!(value&&typeof value==='object'&&'zh' in value&&'en' in value);
      if(nested&&value===null)return true;
      if(!value||typeof value!=='object'||Array.isArray(value)) return false;
      /* Nested maps (roof cells, check-ins, votes) may add/remove their sample keys. */
      if(nested)return true;
      return Object.keys(sample).every(function(k){return sample[k]===undefined||optional&&optional.indexOf(k)!==-1||Object.prototype.hasOwnProperty.call(value,k)&&storedShape(value[k],sample[k],true);});
    }
    return true;
  }
  P.store = function(key, seed, ver, options){
    var k='px_'+key+'_v'+(ver||1), v=null, raw=null, readError=null, recovery=null, initial=seed();
    try{ raw=localStorage.getItem(k); if(raw!==null) v=JSON.parse(raw); }catch(e){readError=e;}
    if(raw!==null&&(readError||!storedShape(v,initial,false,options&&options.optional))){
      recovery={raw:raw,backupKey:k+'_recovery_'+Date.now()+'_'+P.uid(''),backedUp:false};
      try{localStorage.setItem(recovery.backupKey,raw);recovery.backedUp=true;}catch(e){}
      v=initial;
    }
    /* language-follow for sample data: any string still equal to the sample text in the other language
       (same path; array items matched by id when present) is swapped to the current language.
       User-edited text, added items and other changes are left alone. */
    function seedIn(l){ var o0=HD.lang; try{ HD.lang=l; return seed(); }catch(e){ return null; } finally{ HD.lang=o0; } }
    function tr(c,a,b){ if(c==null||a==null||b==null) return c;
      if(typeof c==='string') return (typeof a==='string'&&typeof b==='string'&&c===a)?b:c;
      if(Array.isArray(c)){ if(!Array.isArray(a)||!Array.isArray(b)) return c;
        for(var i=0;i<c.length;i++){ var x=c[i],ai=a[i],bi=b[i];
          if(x&&typeof x==='object'&&x.id!=null){ ai=bi=null; for(var j=0;j<a.length;j++) if(a[j]&&a[j].id===x.id){ ai=a[j]; bi=b[j]; break; } if(ai==null){ ai=a[i]; bi=b[i]; } }
          c[i]=tr(x,ai,bi); } return c; }
      if(typeof c==='object'&&typeof a==='object'&&typeof b==='object'){ for(var q in c) if(Object.prototype.hasOwnProperty.call(c,q)) c[q]=tr(c[q],a[q],b[q]); }
      return c; }
    function follow(x,to){ var fr=to==='zh'?'en':'zh', a=seedIn(fr), b=seedIn(to); try{ return tr(x,a,b); }catch(e){ return x; } }
    if(v==null) v = initial; else if(window.HD&&HD.lang) v = follow(v,HD.lang);
    if(window.HD&&HD.onLang) HD.onLang(function(l){ var b0=JSON.stringify(o.s); o.s=follow(o.s,l||HD.lang); if(JSON.stringify(o.s)!==b0&&raw!==null&&!recovery) o.save(); if(!o.saved)P.storageNotice(o,false);else if(recovery)P.storageNotice(o,true); });
    var o={key:k,s:v,recovery:recovery,saved:!readError,lastError:readError,
      save:function(){
        try{
          if(recovery&&!recovery.backedUp){localStorage.setItem(recovery.backupKey,recovery.raw);recovery.backedUp=true;}
          raw=JSON.stringify(o.s); localStorage.setItem(k,raw); o.saved=true; o.lastError=null;
        }catch(e){o.saved=false;o.lastError=e;P.storageNotice(o,false);return false;}
        var notice=document.getElementById('px-storage-notice-'+k);if(recovery)P.storageNotice(o,true);else if(notice)notice.remove();
        if(o.ch)try{o.ch.postMessage({t:'state',s:o.s});}catch(e){}
        return true;
      },
      reset:function(){o.s=seed();o.save();return o.s;}
    };
    if(recovery) P.storageNotice(o,true);
    else if(readError) P.storageNotice(o,false);
    return o;
  };
  /* two-window sync via BroadcastChannel (e.g. host console ↔ big screen) */
  P.sync = function(st, name, onUpdate){
    if(!('BroadcastChannel' in window)) return;
    st.ch = new BroadcastChannel('px-'+name);
    st.ch.onmessage = function(e){ if(e.data && e.data.t==='state'){ st.s=e.data.s; onUpdate && onUpdate(e.data); } else onUpdate && onUpdate(e.data); };
    addEventListener('storage', function(){});
  };
  P.send = function(st, msg){ if(st.ch) try{ st.ch.postMessage(msg); }catch(e){} };
  /* formatting */
  P.num = function(n,d){ return Number(n||0).toLocaleString(HD.locale(), {minimumFractionDigits:d||0, maximumFractionDigits:d||0}); };
  P.money = function(n, cur){ cur=cur||'USD'; try{ return new Intl.NumberFormat(HD.locale(),{style:'currency',currency:cur,maximumFractionDigits:cur==='JPY'?0:2,minimumFractionDigits:(Math.round(n)===n?0:2)}).format(n); }catch(e){ return cur+' '+n; } };
  P.time = function(t){ return new Date(t).toLocaleTimeString(HD.locale(),{hour:'2-digit',minute:'2-digit'}); };
  P.date = function(t,o){ return new Date(t).toLocaleDateString(HD.locale(), o||{month:'short',day:'numeric'}); };
  P.ago = function(t){ var s=Math.round((Date.now()-t)/1000); if(s<45) return P.L('刚刚','just now'); var m=Math.round(s/60); if(m<60) return P.L(m+' 分钟前', m+'m ago'); var h=Math.round(m/60); if(h<24) return P.L(h+' 小时前', h+'h ago'); var d=Math.round(h/24); return P.L(d+' 天前', d+'d ago'); };
  P.mmss = function(sec){ sec=Math.max(0,Math.round(sec)); var m=Math.floor(sec/60), s=sec%60; return (m<10?'0':'')+m+':'+(s<10?'0':'')+s; };
  /* icons (hand-drawn simple strokes) */
  var IC = {
    home:'M3 10.5 10 4l7 6.5V17a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1z',
    grid:'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z',
    list:'M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01',
    users:'M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1.5 17c.6-3 2.8-5 5.5-5s4.9 2 5.5 5M13.5 9a2.5 2.5 0 1 0 0-5M14.5 12c2 .4 3.4 2.2 4 5',
    cal:'M3 5h14v12H3zM3 8.5h14M7 3v4M13 3v4',
    gift:'M3 8h14v3H3zM4 11h12v6H4zM10 8v9M10 8S8.5 3.5 6.5 4.5 7.5 8 10 8zM10 8s1.5-4.5 3.5-3.5S12.5 8 10 8z',
    gear:'M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM10 2v2.2M10 15.8V18M2 10h2.2M15.8 10H18M4.3 4.3l1.6 1.6M14.1 14.1l1.6 1.6M4.3 15.7l1.6-1.6M14.1 5.9l1.6-1.6',
    play:'M6 4l10 6-10 6z', pause:'M6 4h3v12H6zM11 4h3v12h-3z', stop:'M5 5h10v10H5z',
    plus:'M10 4v12M4 10h12', minus:'M4 10h12', x:'M5 5l10 10M15 5 5 15', check:'M4 10.5 8 14l8-8',
    screen:'M2.5 4h15v10h-15zM7 17h6M10 14v3', phone:'M6 2.5h8v15H6zM9 15h2',
    chart:'M3 17h14M5 14V9M9 14V5M13 14v-3M17 14V7', bolt:'M11 2 4 11h5l-1 7 7-9h-5z',
    msg:'M3 4h14v10H8l-4 3v-3H3z', bell:'M5 14V9a5 5 0 0 1 10 0v5l1.5 2h-13zM8.5 17.5a1.6 1.6 0 0 0 3 0',
    clock:'M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM10 6v4l3 2', dl:'M10 3v10M6 9l4 4 4-4M4 16h12',
    trophy:'M6 3h8v4a4 4 0 0 1-8 0zM6 5H3a3 3 0 0 0 3 3M14 5h3a3 3 0 0 1-3 3M10 11v3M7 17h6M8 14h4',
    lock:'M5 9h10v8H5zM7 9V6a3 3 0 0 1 6 0v3', eye:'M1.5 10S5 4 10 4s8.5 6 8.5 6-3.5 6-8.5 6S1.5 10 1.5 10zM10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    heart:'M10 16.5S3 12.5 3 7.5A3.5 3.5 0 0 1 10 6a3.5 3.5 0 0 1 7 1.5c0 5-7 9-7 9z', star:'M10 2.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2L10 14.3l-4.6 2.5.9-5.2L2.5 8l5.2-.7z',
    cart:'M2 3h2.5l2 10h9l2-7H5.2M8 17h.01M15 17h.01', bag:'M4 6h12l-1 11H5zM7 6a3 3 0 0 1 6 0',
    wallet:'M3 5h13v11H3zM3 8h14M13 12h.01', truck:'M2 5h10v8H2zM12 8h3.5L18 11v2h-6M5 15.5a1.5 1.5 0 1 0 0-.01M15 15.5a1.5 1.5 0 1 0 0-.01',
    wrench:'M14.5 2.5a4 4 0 0 0-4.8 5.3L3 14.5 5.5 17l6.7-6.7a4 4 0 0 0 5.3-4.8l-2.4 2.4-2.3-.6-.6-2.3z',
    map:'M2.5 5l5-2 5 2 5-2v12l-5 2-5-2-5 2zM7.5 3v12M12.5 5v12', pin:'M10 18s6-5.3 6-10a6 6 0 0 0-12 0c0 4.7 6 10 6 10zM10 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    mic:'M8 3h4v8H8zM5 9.5a5 5 0 0 0 10 0M10 14.5V17', key:'M7 12a4 4 0 1 1 0-.01M10 9.5 17 9.5M14 9.5V12M16.5 9.5V11.5',
    image:'M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 4M13 7.5h.01', send:'M3 10 17 3l-4 14-3-6z',
    dice:'M4 4h12v12H4zM7.5 7.5h.01M12.5 12.5h.01M12.5 7.5h.01M7.5 12.5h.01', layers:'M10 3 2 7l8 4 8-4zM2 11l8 4 8-4',
    flag:'M4 18V3M4 4h10l-2 3.5L14 11H4', copy:'M7 7h10v10H7zM3 13V3h10', link:'M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5L10 5M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1',
    search:'M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM13.5 13.5 18 18', refresh:'M16 4v4h-4M4 16v-4h4M15.3 8A6 6 0 0 0 5 6.3M4.7 12A6 6 0 0 0 15 13.7',
    menu:'M3 5h14M3 10h14M3 15h14', ext:'M11 3h6v6M17 3l-8 8M14 12v5H3V6h5', sparkle:'M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8z',
    shield:'M10 2 3 5v5c0 4 3 7 7 8 4-1 7-4 7-8V5z', tv:'M3 5h14v9H3zM7 17h6', ticket:'M3 6h14v3a1.5 1.5 0 0 0 0 3v3H3v-3a1.5 1.5 0 0 0 0-3z'
  };
  P.ic = function(n, cls){ return '<svg class="ic '+(cls||'')+'" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(IC[n]||IC.grid)+'"/></svg>'; };
  /* demo ribbon */
  P.ribbon = function(extra){
    return '<div class="px-demo" role="note"><b>'+P.L('演示','DEMO')+'</b><span>'+P.L('数据全部虚构','Fictional data')+'</span><span class="sep">·</span><span class="lg">'+(extra||P.L('AI 与支付均为浏览器内模拟','AI & payments are simulated in your browser'))+'</span><span class="sm">'+P.L('AI/支付为模拟','AI & payments simulated')+'</span></div>';
  };
  /* modal */
  var host, modalOpen=false, modalReturnFocus=null, modalBackground=[];
  P.isModalOpen=function(){return modalOpen;};
  function modalTargets(){return Array.prototype.slice.call(host.querySelectorAll('a[href],button,input,textarea,select,[tabindex="0"]')).filter(function(el){return !el.disabled&&!el.hidden&&el.getClientRects().length;});}
  P.modal = function(title, body, foot, opts){
    opts=opts||{};
    if(window.HD&&HD.explain&&document.querySelector('.hd-panel.on'))HD.explain(false);
    if(!host){ host=document.createElement('div'); host.className='px-modal'; host.setAttribute('role','dialog'); host.setAttribute('aria-modal','true'); document.body.appendChild(host);
      host.addEventListener('click', function(e){ if(e.target===host || (e.target.closest && e.target.closest('[data-close]'))) P.close(); });
      addEventListener('keydown',function(e){
        if(!modalOpen)return;
        if(e.key==='Escape'){e.preventDefault();P.close();return;}
        if(e.key==='Tab'){var items=modalTargets(),first=items[0],last=items[items.length-1];if(!first)return;
          if(e.shiftKey&&(document.activeElement===first||!host.contains(document.activeElement))){e.preventDefault();last.focus();}
          else if(!e.shiftKey&&(document.activeElement===last||!host.contains(document.activeElement))){e.preventDefault();first.focus();}}
      });
      document.addEventListener('focusin',function(e){if(modalOpen&&host.classList.contains('on')&&!host.contains(e.target)){var first=modalTargets()[0];if(first)first.focus();}});
    }
    if(!modalOpen){modalReturnFocus=document.activeElement;modalBackground=Array.from(document.body.children).filter(function(el){return el!==host&&!/^(SCRIPT|STYLE|LINK)$/.test(el.tagName);}).map(function(el){var previous=el.inert;el.inert=true;return {el:el,previous:previous};});}
    modalOpen=true;host.hidden=false;host.inert=false;host.setAttribute('aria-hidden','false');host.setAttribute('aria-labelledby','pxDialogTitle');
    host.innerHTML='<div class="px-dlg '+(opts.wide?'wide':'')+'"><div class="px-dlg-h"><h3 id="pxDialogTitle">'+title+'</h3><button class="px-x" data-close aria-label="'+P.L('关闭','Close')+'">×</button></div><div class="px-dlg-b">'+body+'</div>'+(foot?'<div class="px-dlg-f">'+foot+'</div>':'')+'</div>';
    requestAnimationFrame(function(){if(!modalOpen)return;host.classList.add('on');var f=!opts.nofocus&&host.querySelector('input:not([type="hidden"]):not([disabled]),textarea:not([disabled]),select:not([disabled])')||host.querySelector('[data-close]');if(f)f.focus();});
    return host.querySelector('.px-dlg');
  };
  P.close = function(){if(!host||!modalOpen)return;modalOpen=false;host.classList.remove('on');host.hidden=true;host.inert=true;host.setAttribute('aria-hidden','true');modalBackground.forEach(function(x){x.el.inert=x.previous;});modalBackground=[];if(modalReturnFocus&&modalReturnFocus.isConnected)modalReturnFocus.focus();};
  addEventListener('hashchange', function(){ P.close(); });
  P.confirm = function(title, text, okLabel, cb, danger){
    var d=P.modal(title,'<p style="margin:0;color:var(--ui-ink-2)">'+text+'</p>','<button class="px-btn sec" data-close>'+P.L('取消','Cancel')+'</button><button class="px-btn '+(danger?'bad':'')+'" id="pxOk">'+okLabel+'</button>',{nofocus:1});
    d.querySelector('#pxOk').onclick=function(){ P.close(); cb(); };
  };
  P.toast = function(m){ HD.toast(m); };
  /* Copy-only demo actions report success only after the browser confirms it. */
  P.copy = function(text, onCopied){
    function failed(){
      var dlg=P.modal(P.L('复制未完成','Copy did not complete'),'<p>'+P.L('浏览器未允许自动复制。请选择下面的文字手动复制。','The browser did not allow copying. Select the text below and copy it manually.')+'</p><textarea id="pxCopyText" readonly aria-label="'+P.L('待复制内容','Text to copy')+'" style="width:100%;min-height:160px">'+P.esc(text)+'</textarea>','<button class="px-btn sec" data-close>'+P.L('关闭','Close')+'</button>');
      var field=dlg.querySelector('textarea');field.focus();field.select();return false;
    }
    try{
      if(!navigator.clipboard||!navigator.clipboard.writeText)return Promise.resolve(failed());
      return Promise.resolve(navigator.clipboard.writeText(String(text))).then(function(){if(onCopied)onCopied();return true;},failed);
    }catch(e){return Promise.resolve(failed());}
  };
  /* CSV */
  P.csv = function(name, rows){
    var t='\ufeff'+rows.map(function(r){ return r.map(function(c){
      var numeric=typeof c==='number'; c=c==null?'':String(c);
      var numberText=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(c);
      if(!numeric&&!numberText&&(/^[\s\uFEFF]*[=+\-@]/.test(c)||/^[\t\r\n]/.test(c)))c="'"+c;
      return /[",\r\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;
    }).join(','); }).join('\r\n');
    HD.download(name, t, 'text/csv;charset=utf-8');
  };
  /* charts */
  P.spark = function(vals, w, h, color){
    w=w||120; h=h||36; color=color||'currentColor'; if(!vals.length) return '';
    var mx=Math.max.apply(null,vals), mn=Math.min.apply(null,vals), r=(mx-mn)||1;
    var pts=vals.map(function(v,i){ return [(i/(vals.length-1||1))*w, h-3-((v-mn)/r)*(h-6)]; });
    var d=pts.map(function(p,i){ return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); }).join(' ');
    return '<svg width="100%" height="'+h+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+' L'+w+' '+h+' L0 '+h+'Z" fill="'+color+'" opacity=".12"/><path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>';
  };
  P.bars = function(items, h, color){ /* items:[{l,v}] */
    h=h||160; var mx=Math.max.apply(null, items.map(function(i){return i.v;}).concat([1]));
    return '<div style="display:flex;align-items:flex-end;gap:8px;height:'+h+'px">'+items.map(function(i){ var p=Math.max(2,Math.round(i.v/mx*(h-28))); return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0"><span class="px-num px-bl" style="color:var(--ui-mute)">'+i.v+'</span><div style="width:100%;max-width:38px;height:'+p+'px;border-radius:6px 6px 3px 3px;background:'+(i.c||color||'var(--brand)')+'"></div><span class="px-bl" style="color:var(--ui-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">'+i.l+'</span></div>'; }).join('')+'</div>';
  };
  P.donut = function(parts, size){ /* parts:[{v,c}] */
    size=size||120; var tot=parts.reduce(function(a,p){return a+p.v;},0)||1, a0=0, R=size/2-8, C=2*Math.PI*R;
    return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+R+'" fill="none" stroke="var(--ui-hover)" stroke-width="14"/>'+parts.map(function(p){ var len=p.v/tot*C, s='<circle cx="'+size/2+'" cy="'+size/2+'" r="'+R+'" fill="none" stroke="'+p.c+'" stroke-width="14" stroke-dasharray="'+len+' '+(C-len)+'" stroke-dashoffset="'+(-a0)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/>'; a0+=len; return s; }).join('')+'</svg>';
  };
  /* app shell: nav items [{id,zh,en,ic,ct}] */
  P.shell = function(o){
    var navH = o.nav.map(function(n){ if(n.h) return '<div class="px-nh">'+P.L(n.zh,n.en)+'</div>'; return '<a href="#'+n.id+'" data-nav="'+n.id+'">'+P.ic(n.ic)+'<span>'+P.L(n.zh,n.en)+'</span>'+(n.ct!=null&&n.ct!==''?'<span class="ct">'+n.ct+'</span>':'')+'</a>'; }).join('');
    var tabs = (o.tabs||[]).map(function(id){ var n=o.nav.filter(function(x){return x.id===id;})[0]; return '<a href="#'+id+'" data-nav="'+id+'">'+P.ic(n.ic)+'<span>'+P.L(n.zhS||n.zh,n.enS||n.en)+'</span></a>'; }).join('');
    return P.ribbon(o.ribbon)+'<div class="px-shell"><aside class="px-side"><a class="px-brand" href="#'+o.nav.filter(function(n){return !n.h;})[0].id+'"><span class="mk">'+o.mark+'</span><span>'+o.name+'<small>'+P.L(o.subZh,o.subEn)+'</small></span></a><nav class="px-nav">'+navH+'</nav><div class="px-foot">'+(o.foot||P.L('演示工作区 · 本地保存','Demo workspace · saved locally'))+'</div></aside><div class="px-scrim"></div><div class="px-main"><header class="px-top"><button class="px-menu" aria-label="'+P.L('菜单','Menu')+'">'+P.ic('menu')+'</button><h1 id="pxTitle"></h1><span class="grow"></span><div class="px-acts" id="pxTopActs">'+(o.top||'')+'</div></header><main class="px-page '+(o.wide?'wide':'')+'" id="pxPage"></main></div></div>'+(tabs?'<nav class="px-tabbar">'+tabs+'</nav>':'');
  };
  P.bindShell = function(){
    document.addEventListener('click', function(e){
      if(e.target.closest('.px-menu')) document.body.classList.toggle('px-open');
      else if(e.target.classList.contains('px-scrim') || e.target.closest('.px-side a')) document.body.classList.remove('px-open');
    });
  };
  P.markNav = function(id){ P.$$('[data-nav]').forEach(function(a){ a.classList.toggle('on', a.getAttribute('data-nav')===id); }); };
  /* hash router */
  var lastKey=null; P.anim = function(key){ var a = key!==lastKey; lastKey=key; return a ? 'px-in-a' : ''; };
  P.route = function(def){ var h=(location.hash||'').slice(1).split('/'); return { v:h[0]||def, a:h[1]||'', b:h[2]||'' }; };
  P.confetti = function(el, n){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el=el||document.body; var c=document.createElement('canvas'); c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95'; document.body.appendChild(c);
    var x=c.getContext('2d'), W=c.width=innerWidth*devicePixelRatio, H=c.height=innerHeight*devicePixelRatio, ps=[], cols=['#F1C98A','#E2574C','#2F7A55','#35608F','#ffffff','#C9A227'];
    for(var i=0;i<(n||160);i++) ps.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*26,vy:-Math.random()*26-6,r:4+Math.random()*6,c:cols[i%cols.length],a:Math.random()*6,s:(Math.random()-.5)*.3});
    var t=0; (function f(){ x.clearRect(0,0,W,H); ps.forEach(function(p){ p.vy+=.55; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.a+=p.s; x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.fillStyle=p.c; x.fillRect(-p.r,-p.r/2,p.r*2,p.r); x.restore(); }); if(++t<160) requestAnimationFrame(f); else c.remove(); })();
  };
})();
;(function(){ if(window.HD&&HD.onLang&&window.PX) HD.onLang(function(){ try{ var h=document.querySelector('.px-modal.on'); if(h&&PX.close) PX.close(); }catch(e){} }); })();
