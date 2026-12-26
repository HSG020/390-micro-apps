/* 汇点 AI Demo shared helper: language (zh/en), DOM translation, toast, explain panel, back link.
   Usage in a demo <head>:  <script src="../../assets/hd.js" data-demo="slug"></script><script src="i18n.js"></script>
   Language order: ?lang=zh|en  ->  localStorage 'hd_lang'  ->  'zh'.  All data in these demos is fictional. */
(function () {
  'use strict';
  var S = document.currentScript;
  var base = S ? S.src.replace(/assets\/hd\.js(\?.*)?$/, '') : '';
  var slug = S && S.getAttribute('data-demo') || '';
  var pos = S && S.getAttribute('data-pos') || 'bl';
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function initialLang() {
    var q = null; try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (q === 'zh' || q === 'en') { store('hd_lang', q); return q; }
    var v = store('hd_lang'); return v === 'en' || v === 'zh' ? v : 'zh';
  }
  var HD = window.HD = { lang: initialLang(), base: base, slug: slug, dict: {}, pats: [], terms: [], misses: {}, partial: {}, hooks: [] };
  document.documentElement.lang = HD.lang === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.setAttribute('data-lang', HD.lang);

  /* ---------- dictionary ---------- */
  var termRe = null;
  HD.add = function (o) {
    if (!o) return;
    var z = o.zh || {}; for (var k in z) HD.dict[k.trim()] = z[k];
    (o.pats || []).forEach(function (p) { HD.pats.push(p); });
    var t = o.terms || {}; for (var k2 in t) HD.terms.push([k2, t[k2]]);
    HD.terms.sort(function (a, b) { return b[0].length - a[0].length; });
    termRe = HD.terms.length ? new RegExp(HD.terms.map(function (x) {
      var e = x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return (/^\w/.test(x[0]) ? '\\b' : '') + e + (/\w$/.test(x[0]) ? '\\b' : '');
    }).join('|'), 'g') : null;
    if (document.body && HD.retranslate) HD.retranslate();
  };
  /* tokens that never need translating: e-mails, URLs, codes like B1065 / SKU-01, units */
  var IGN_TOKENS = /\S+@\S+|https?:\/\/\S+|\b[A-Z]{1,6}[-_]?\d[\w-]*\b|\b\d+[\w.]*\b|\b(?:min|km|kg|ml|px|ID|OK|PDF|CSV|JSON|API|URL|QR|SKU|PIN|VIP|AI|UI|HTML|CSS|JS|USD|GBP|EUR|CNY|VAT|ETA|FAQ|PWA|MRR|ARR|ARPU|KPI|CRM|POS|RSS|SEO|JWT|RBAC|SMS|iOS|Android|Chrome|Excel|Google|WhatsApp|Telegram|Slack|Discord|Stripe|PayPal|WordPress|WooCommerce|Shopify|Next\.js|React|Node\.js|Python|FastAPI|Three\.js|WebGL|WebSocket|Qt|SQLite|Markdown|GitHub|LinkedIn|Apps Script|Flutter|Material|n8n|Zapier|Make|Webhook|GET|POST|PUT|PATCH|DELETE|Bearer|ics|xlsx|vs|e\.g\.)\b/g;
  function ignorable(k) { if (/[\u4e00-\u9fff]/.test(k)) return true; if (!/\s/.test(k) && /[\/:_?=&@#.]/.test(k)) return true; if (/^[A-Z0-9][A-Z0-9 .&+_-]{1,15}$/.test(k)) return true; return !/[A-Za-z]{2,}/.test(k.replace(IGN_TOKENS, '').replace(/\b(?:XS|XL|XXL|S|M|L)\b/g, '')); }
  var termMap = function (m) { for (var i = 0; i < HD.terms.length; i++) if (HD.terms[i][0] === m) return HD.terms[i][1]; return m; };
  function core(key) {
    if (Object.prototype.hasOwnProperty.call(HD.dict, key)) return HD.dict[key];
    for (var i = 0; i < HD.pats.length; i++) {
      var p = HD.pats[i], re = p[0];
      var m = key.match(re);
      if (m && m[0] === key) {
        if (typeof p[1] === 'function') return p[1].apply(null, m.concat([HD.t]));
        return key.replace(re, function () { var a = arguments; return p[1].replace(/\$(\d)/g, function (_, n) { return HD.t(a[+n] || ''); }); });
      }
    }
    if (termRe) {
      termRe.lastIndex = 0; var r = key.replace(termRe, termMap); termRe.lastIndex = 0; var rest = key.replace(termRe, '');
      if (!/[A-Za-z]{2,}/.test(rest.replace(IGN_TOKENS, ''))) return r;
      if (r !== key) { HD.partial[key] = 1; return r; }
    }
    return null;
  }
  /* translate a string to the current language (identity in English) */
  HD.t = function (s, force) {
    if (s == null) return s; s = String(s);
    if ((HD.lang !== 'zh' && !force) || !/[A-Za-z]/.test(s)) return s;
    var key = s.trim(); if (!key) return s;
    var r = core(key);
    if (r == null && ignorable(key)) return s;
    if (r == null && /\n/.test(key)) { var parts = s.split('\n'); var ch = false; parts = parts.map(function (l) { var x = l.trim() ? core(l.trim()) : null; if (x != null) { ch = true; return l.replace(l.trim(), x); } return l; }); if (ch) return parts.join('\n'); }
    if (r == null) { if (key.length < 400) HD.misses[key] = 1; return s; }
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + r + trail;
  };
  HD.add({ zh: {
    'Cancel': '取消', 'Save': '保存', 'Delete': '删除', 'Edit': '编辑', 'Close': '关闭', 'Back': '返回', '← Back': '← 返回', 'Next': '下一步', 'Continue': '继续', 'Search': '搜索', 'Search…': '搜索…',
    'Today': '今天', 'Yesterday': '昨天', 'Tomorrow': '明天', 'All': '全部', 'Add': '添加', 'Remove': '移除', 'Reset': '重置', 'Submit': '提交', 'Send': '发送', 'Export CSV': '导出 CSV', 'Export': '导出', 'Import': '导入',
    'Name': '名称', 'Email': '邮箱', 'E-mail': '邮箱', 'Phone': '电话', 'Status': '状态', 'Date': '日期', 'Time': '时间', 'Total': '合计', 'Subtotal': '小计', 'Price': '价格', 'Qty': '数量', 'Quantity': '数量', 'Notes': '备注', 'Actions': '操作', 'Settings': '设置', 'Dashboard': '仪表盘', 'Overview': '概览', 'Reports': '报表', 'Logout': '退出登录', 'Log out': '退出登录', 'Login': '登录', 'Log in': '登录', 'Sign in': '登录', 'Password': '密码', 'Username': '用户名',
    'Yes': '是', 'No': '否', 'OK': '确定', 'Confirm': '确认', 'Loading…': '加载中…', 'Loading...': '加载中…', 'Saved': '已保存', 'Done': '完成', 'Open': '打开', 'View': '查看', 'Details': '详情', 'More': '更多', 'New': '新建', 'Create': '创建', 'Update': '更新', 'Clear': '清空', 'Filter': '筛选', 'Sort': '排序', 'Category': '分类', 'Description': '描述', 'Type': '类型', 'Amount': '金额', 'Tax': '税', 'Discount': '折扣', 'Paid': '已支付', 'Pending': '待处理', 'Active': '启用中', 'Inactive': '未启用', 'Draft': '草稿', 'Published': '已发布', 'Archived': '已归档', 'Demo': '演示', 'demo': '演示'
  } });
  /* pick by language: HD.L('中文','English') */
  HD.L = function (zh, en) { return HD.lang === 'zh' ? zh : en; };
  HD.locale = function () { return HD.lang === 'zh' ? 'zh-CN' : 'en-GB'; };

  /* ---------- DOM translation ---------- */
  var tmap = new WeakMap(), amap = new WeakMap();
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tip'];
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, svg: 0 };
  function skipEl(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentNode) {
      if (SKIP[e.nodeName]) return true;
      if (e.hasAttribute('data-noi18n') || e.getAttribute('translate') === 'no') return true;
      if (e.isContentEditable && e.nodeName !== 'BODY') return true;
    }
    return false;
  }
  function doText(n) {
    var cur = n.nodeValue; var rec = tmap.get(n);
    if (rec && cur === rec.a) return;
    if (!/[A-Za-z]/.test(cur)) { tmap.delete(n); return; }
    if (!n.isConnected || (n.parentNode && skipEl(n.parentNode))) return;
    var a = HD.t(cur); tmap.set(n, { o: cur, a: a });
    if (a !== cur) n.nodeValue = a;
  }
  function doAttrs(el) {
    if (el.nodeType !== 1 || !el.isConnected || skipEl(el)) return;
    var rec = amap.get(el) || {};
    var list = ATTRS.slice();
    if (el.nodeName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type)) list.push('value');
    for (var i = 0; i < list.length; i++) {
      var at = list[i]; if (!el.hasAttribute(at)) continue;
      var v = el.getAttribute(at); var r = rec[at];
      if (r && r.a === v) continue;
      var a = HD.t(v); rec[at] = { o: v, a: a }; if (a !== v) el.setAttribute(at, a);
    }
    amap.set(el, rec);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skipEl(root)) return; doAttrs(root); }
    var w = document.createTreeWalker(root, 5, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function restore(root) {
    var w = document.createTreeWalker(root, 5, null), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { var r = tmap.get(n); if (r && n.nodeValue === r.a) n.nodeValue = r.o; tmap.delete(n); }
      else { var ra = amap.get(n); if (ra) { for (var k in ra) if (n.getAttribute(k) === ra[k].a) n.setAttribute(k, ra[k].o); amap.delete(n); } }
    }
  }
  HD.retranslate = function () { if (HD.lang === 'zh') walk(document.documentElement); };
  var mo = new MutationObserver(function (muts) {
    if (HD.lang !== 'zh') return;
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['value']) });

  /* dialogs */
  var _a = window.alert, _c = window.confirm, _p = window.prompt;
  window.alert = function (m) { return _a.call(window, HD.t(m)); };
  window.confirm = function (m) { return _c.call(window, HD.t(m)); };
  window.prompt = function (m, d) { return _p.call(window, HD.t(m), d); };

  /* ---------- language switch ---------- */
  function pendingFields(){
    return Array.from(document.querySelectorAll('input,textarea,select')).filter(function(el){
      if(el.disabled||el.type==='file'||el.type==='hidden'||el.closest('.hd-bar,.hd-panel'))return false;
      if(el.type==='checkbox'||el.type==='radio')return el.checked!==el.defaultChecked;
      if(el.tagName==='SELECT'){
        if(el.multiple)return Array.from(el.options).some(function(o){return o.selected!==o.defaultSelected;});
        var initial=Array.from(el.options).findIndex(function(o){return o.defaultSelected;});
        return el.selectedIndex!==(initial<0?0:initial);
      }
      return el.value!==el.defaultValue;
    }).map(function(el){
      var form=el.closest('form'), all=form?Array.from(form.elements):[];
      return {id:el.id,name:el.name,form:form&&form.id,index:all.indexOf(el),tag:el.tagName,type:el.type,value:el.value,checked:el.checked,
        selectedIndex:el.selectedIndex, selected:el.multiple?Array.from(el.selectedOptions).map(function(o){return o.value;}):null,
        attributes:Array.from(el.attributes).filter(function(a){return a.name==='name'||a.name.indexOf('data-')===0&&a.name!=='data-px-field-name';}).map(function(a){return [a.name,a.value];})};
    });
  }
  function restoreFields(fields){fields.forEach(function(f){
    var el=f.id?document.getElementById(f.id):null, form=f.form&&document.getElementById(f.form);
    if(!el&&form){
      var named=f.name&&form.elements.namedItem(f.name);
      if(named&&named.tagName)el=named;
      else if(named){var group=Array.from(named).filter(function(x){return x.tagName===f.tag&&x.type===f.type;});var matching=group.filter(function(x){return x.value===f.value;});el=matching.length===1?matching[0]:form.elements[f.index];}
      else el=form.elements[f.index];
    }
    if(!el&&f.attributes.length){var candidates=Array.from(document.querySelectorAll(f.tag)).filter(function(x){return x.type===f.type&&f.attributes.every(function(a){return x.getAttribute(a[0])===a[1];});});if(candidates.length===1)el=candidates[0];else if(f.type==='checkbox'||f.type==='radio'){var matching=candidates.filter(function(x){return x.value===f.value;});if(matching.length===1)el=matching[0];}}
    if(!el||el.tagName!==f.tag||el.type!==f.type)return;
    if(f.type==='checkbox'||f.type==='radio')el.checked=f.checked;
    else if(f.selected)Array.from(el.options).forEach(function(o){o.selected=f.selected.indexOf(o.value)!==-1;});
    else if(f.tag==='SELECT'&&!Array.from(el.options).some(function(o){return o.value===f.value;}))el.selectedIndex=f.selectedIndex;
    else el.value=f.value;
  });}
  HD.setLang = function (l) {
    if (l !== 'zh' && l !== 'en' || l === HD.lang) return;
    var fields=pendingFields(); HD.lang = l; store('hd_lang', l);
    document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.setAttribute('data-lang', l);
    try { var u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(history.state, '', u.href); } catch (e) {}
    if (l === 'zh') walk(document.documentElement); else restore(document.documentElement);
    paintUI();
    HD.hooks.forEach(function (f) { try { f(l); } catch (e) { console.warn(e); } });
    restoreFields(fields);
  };
  HD.onLang = function (f) { HD.hooks.push(f); };

  /* keep ?lang on internal page links */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href'); if (!h || /^(#|javascript:|mailto:|tel:|blob:|data:)/i.test(h) || /^https?:/i.test(h)) return;
    if (!/\.html?(\?|#|$)/i.test(h)) return;
    try { var u = new URL(h, location.href); u.searchParams.set('lang', HD.lang); a.href = u.href; } catch (er) {}
  }, true);

  /* ---------- toast ---------- */
  var toastEl, toastT;
  HD.toast = function (msg, ms) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'hd-toast'; toastEl.setAttribute('data-noi18n', ''); document.body.appendChild(toastEl); }
    toastEl.textContent = HD.t(msg); toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 2200);
  };
  HD.sim = function (what) { HD.toast((what ? HD.t(what) + ' · ' : '') + HD.L('演示版：此操作已模拟', 'Demo: simulated')); };
  HD.download = function (name, text, type) {
    var b = new Blob([text], { type: type || 'text/plain;charset=utf-8' }); var a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 100);
    HD.toast(HD.L('已生成文件：', 'File generated: ') + name);
  };
  HD.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms == null ? 250 + Math.random() * 350 : ms); }); };
  HD.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- mock API (fetch interception for /api/...) ---------- */
  HD.mock = function (routes, opts) {
    opts = opts || {}; var real = window.fetch ? window.fetch.bind(window) : null;
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : input.url; init = init || {};
      var u; try { u = new URL(url, location.href); } catch (e) { u = null; }
      var p = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
      var mm = p.match(/(?:^|\/)(api\/.*)$/);
      if (!mm) return real ? real(input, init) : Promise.reject(new Error('offline'));
      var path = '/' + mm[1], method = (init.method || 'GET').toUpperCase();
      var q = {}; if (u) u.searchParams.forEach(function (v, k) { q[k] = v; });
      var body = null; try { body = init.body ? (typeof init.body === 'string' ? JSON.parse(init.body) : (init.body instanceof URLSearchParams ? Object.fromEntries(init.body) : init.body)) : null; } catch (e) { body = init.body; }
      var hdr = {}; if (init.headers) { if (init.headers.forEach) init.headers.forEach(function (v, k) { hdr[k.toLowerCase()] = v; }); else for (var k in init.headers) hdr[k.toLowerCase()] = init.headers[k]; }
      return HD.wait(opts.latency != null ? opts.latency : 120 + Math.random() * 280).then(function () {
        var out = { status: 404, body: { error: 'not found' } };
        for (var i = 0; i < routes.length; i++) {
          var r = routes[i]; if (r[0] !== method && r[0] !== '*') continue;
          var m = path.match(r[1]); if (!m) continue;
          try { var res = r[2]({ m: m, q: q, body: body, headers: hdr, method: method, path: path }); out = (res && typeof res.status === 'number' && 'body' in res) ? res : { status: 200, body: res }; }
          catch (e) { out = { status: e.status || 500, body: { error: e.message, detail: e.message } }; }
          break;
        }
        if (opts.log) opts.log(method, path, out.status);
        var txt = typeof out.body === 'string' ? out.body : JSON.stringify(out.body);
        if (out.status === 204 || out.status === 205 || out.status === 304) return new Response(null, { status: out.status });
        return new Response(txt, { status: out.status, headers: { 'Content-Type': out.type || 'application/json' } });
      });
    };
  };
  HD.err = function (status, msg) { var e = new Error(msg); e.status = status; return e; };
  HD.db = function (key, seed) { /* tiny localStorage store */
    var k = 'hd_' + slug + '_' + key, v = null; try { v = JSON.parse(localStorage.getItem(k)); } catch (e) {}
    if (v == null) { v = typeof seed === 'function' ? seed() : seed; }
    return { get: function () { return v; }, set: function (n) { v = n; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return v; }, save: function () { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, reset: function () { try { localStorage.removeItem(k); } catch (e) {} v = typeof seed === 'function' ? seed() : seed; return v; } };
  };

  /* ---------- floating UI: back, language, explain ---------- */
  var bar, panel, scrim, explainFocus, inertBackground=[];
  function ex() { var E = window.HD_EXPLAIN && window.HD_EXPLAIN[slug]; return E ? (E[HD.lang] || E.zh) : null; }
  function paintUI() {
    if (!bar) return;
    bar.querySelector('.hd-back').innerHTML = '<span aria-hidden="true">←</span><span class="hd-lbl">' + HD.L('案例合集', 'Showcase') + '</span>';
    bar.querySelector('.hd-back').setAttribute('aria-label', HD.L('返回案例合集', 'Back to showcase'));
    bar.querySelector('.hd-back').href = base + 'index.html?lang=' + HD.lang + (slug ? '#' + slug : '');
    bar.querySelectorAll('.hd-lang button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-l') === HD.lang); });
    bar.querySelector('.hd-what').textContent = HD.L('这是什么？', 'What is this?');
    if (panel) fillPanel();
  }
  function li(a) { if (typeof a === 'string') a = [a]; return (Array.isArray(a) ? a : []).map(function (x) { return '<li>' + x + '</li>'; }).join(''); }
  function fillPanel() {
    var e = ex(); var Z = HD.lang === 'zh';
    if (!e) { panel.querySelector('.hd-pbody').innerHTML = '<p>' + HD.L('演示样品，数据为虚构。', 'Demo sample with fictional data.') + '</p>'; return; }
    panel.querySelector('.hd-ptitle').textContent = e.title;
    panel.querySelector('.hd-pbody').innerHTML =
      '<p class="hd-lead">' + e.what + '</p>' +
      '<h4>' + (Z ? '适合谁用' : 'Who it is for') + '</h4><p>' + e.who + '</p>' +
      '<h4>' + (Z ? '主要功能' : 'Key features') + '</h4><ul>' + li(e.features) + '</ul>' +
      '<h4>' + (Z ? '怎么试（3–5 步）' : 'Try it (3–5 steps)') + '</h4><ol>' + li(e.steps) + '</ol>' +
      '<h4>' + (Z ? '正式交付版还会加上' : 'A real delivered version would add') + '</h4><ul>' + li(e.real) + '</ul>' +
      '<p class="hd-note">' + (Z ? '说明：这是演示样品，不是客户项目；数据全部虚构；本页是纯前端，后端在浏览器里模拟，刷新或清缓存可能重置数据。'
        : 'Note: this is a demo sample, not client work. All data is fictional. This page is frontend-only; the backend is simulated in your browser, so data may reset when you clear storage.') + '</p>';
  }
  HD.explain = function (open) {
    if (!panel) return;
    var on = open == null ? !panel.classList.contains('on') : open;
    if(on===panel.classList.contains('on'))return;
    if(on&&window.PX&&PX.isModalOpen&&PX.isModalOpen())PX.close();
    if(on){
      explainFocus=document.activeElement;
      panel.hidden=false; panel.inert=false; panel.setAttribute('aria-hidden','false'); fillPanel();
      inertBackground=Array.from(document.body.children).filter(function(el){return el!==panel&&el!==scrim&& !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName);}).map(function(el){var prev=el.inert;el.inert=true;return {el:el,prev:prev};});
    }
    panel.classList.toggle('on',on); if(scrim)scrim.classList.toggle('on',on);
    if(on)panel.querySelector('.hd-x').focus();
    else{
      inertBackground.forEach(function(x){x.el.inert=x.prev;});inertBackground=[];
      panel.inert=true;panel.hidden=true;panel.setAttribute('aria-hidden','true');
      var target=explainFocus&&explainFocus.isConnected&&explainFocus!==document.body?explainFocus:bar.querySelector('.hd-what');
      target.focus();
    }
  };
  function buildUI() {
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'assets/hd.css'; document.head.appendChild(css);
    document.body.classList.add('hd-has-bar');
    bar = document.createElement('div'); bar.className = 'hd-bar hd-' + pos; bar.setAttribute('data-noi18n', '');
    bar.innerHTML = '<a class="hd-back" href="#"></a><span class="hd-sep" aria-hidden="true"></span><span class="hd-lang"><button data-l="zh" type="button">中</button><button data-l="en" type="button">EN</button></span><button class="hd-what" type="button"></button>';
    document.body.appendChild(bar);
    bar.querySelectorAll('.hd-lang button').forEach(function (b) { b.onclick = function () { HD.setLang(b.getAttribute('data-l')); }; });
    bar.querySelector('.hd-what').onclick = function () { HD.explain(); };
    panel = document.createElement('aside'); panel.className = 'hd-panel'; panel.setAttribute('data-noi18n', '');
    panel.innerHTML = '<div class="hd-phead"><span class="hd-tag">DEMO</span><b class="hd-ptitle"></b><button class="hd-x" type="button" aria-label="close">×</button></div><div class="hd-pbody"></div><div class="hd-pfoot"><button class="hd-go" type="button"></button></div>';
    scrim = document.createElement('div'); scrim.className = 'hd-scrim'; scrim.onclick = function () { HD.explain(false); };
    document.body.appendChild(scrim);
    document.body.appendChild(panel);
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    panel.hidden=true;panel.inert=true;panel.setAttribute('aria-hidden','true');
    panel.querySelector('.hd-ptitle').id='hd-explain-title';panel.setAttribute('aria-labelledby','hd-explain-title');
    panel.querySelector('.hd-pbody').tabIndex=0;
    addEventListener('keydown', function(e){
      if(!panel.classList.contains('on'))return;
      if(e.key==='Escape'){e.preventDefault();HD.explain(false);return;}
      if(e.key==='Tab'){
        var targets=Array.from(panel.querySelectorAll('a[href],button,input,select,textarea,[tabindex="0"]')).filter(function(el){return !el.disabled&&!el.hidden&&el.getClientRects().length;});
        var first=targets[0],last=targets[targets.length-1];
        if(e.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){e.preventDefault();first.focus();}
      }
    });
    document.addEventListener('focusin',function(e){if(panel.classList.contains('on')&&!panel.contains(e.target))panel.querySelector('.hd-x').focus();});
    panel.querySelector('.hd-x').onclick = function () { HD.explain(false); };
    var go = panel.querySelector('.hd-go'); go.onclick = function () { HD.explain(false); };
    HD.onLang(function () { go.textContent = HD.L('开始体验 →', 'Start trying →'); });
    go.textContent = HD.L('开始体验 →', 'Start trying →');
    paintUI();
    var seenK = 'hd_seen_' + slug; var auto = true; try { var pageMode=new URLSearchParams(location.search); auto = !pageMode.has('noexplain')&&!pageMode.has('screen')&&!pageMode.has('overlay'); } catch (e) {}
    if (slug && auto && !store(seenK) && window.innerWidth > 0) { store(seenK, '1'); HD.explain(true); }
  }
  var embedded = false; try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  HD.embedded = embedded;
  addEventListener('storage', function (e) { if (e.key === 'hd_lang' && (e.newValue === 'zh' || e.newValue === 'en')) HD.setLang(e.newValue); });

  /* ---------- mobile readability: every px font-size under 14px gets a 14px floor at <=640px ---------- */
  HD.minFont = function () {
    var out = [], seen = {};
    function walk(rules) {
      for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (r.cssRules && r.conditionText !== undefined) { if (/min-width/.test(r.conditionText) || /print/.test(r.conditionText)) continue; walk(r.cssRules); continue; }
        if (!r.selectorText || !r.style) continue;
        var fs = r.style.getPropertyValue('font-size'); if (!/px$/.test(fs)) continue; var n = parseFloat(fs);
        if (!(n > 0 && n < 14)) continue;
        if (/(^|[\s>,])(svg|text|tspan)\b|\.stage|\.st-|\.tile|\.slot|\.dm\b|-proj|-scr|\.ok-canvas|#ov|\.w-|\.hv-map|\.pin|\.van|\.lb-img|\.wm\b/.test(r.selectorText)) continue;
        var k = r.selectorText; if (seen[k]) continue; seen[k] = 1;
        out.push(k + '{font-size:14px' + (r.style.getPropertyPriority('font-size') ? ' !important' : '') + '}');
      }
    }
    for (var j = 0; j < document.styleSheets.length; j++) { var sh = document.styleSheets[j]; if (sh.ownerNode && sh.ownerNode.id === 'hd-minfont') continue; try { walk(sh.cssRules); } catch (e) {} }
    var el = document.getElementById('hd-minfont'); if (!el) { el = document.createElement('style'); el.id = 'hd-minfont'; }
    el.textContent = '@media (max-width:640px){' + out.join('') + '}'; document.head.appendChild(el);
  };
  window.addEventListener('load', function () { if (!document.querySelector('link[href*="fonts.css"]')) return; HD.minFont(); setTimeout(HD.minFont, 800); });
  var outputPage=false; try { var outputParams=new URLSearchParams(location.search); outputPage=outputParams.has('screen')||outputParams.has('overlay'); } catch(e) {}
  function ready() { HD.retranslate(); if (!embedded&&!outputPage) buildUI(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  // load shared explanations (non-blocking)
  if (!window.HD_EXPLAIN) { var sc = document.createElement('script'); sc.src = base + 'assets/explain.js'; sc.onload = function () { if (panel) { fillPanel(); } }; document.head.appendChild(sc); }
})();
