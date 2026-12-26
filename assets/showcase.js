/* always start at the top on refresh (no restored mid-page position); deep links (#id) still work */
try{ if('scrollRestoration' in history) history.scrollRestoration='manual'; }catch(e){}
if(!location.hash){ window.scrollTo(0,0); addEventListener('load',function(){ try{ window.ScrollTrigger && ScrollTrigger.clearScrollMemory('manual'); }catch(e){} window.scrollTo(0,0); requestAnimationFrame(function(){ window.scrollTo(0,0); }); setTimeout(function(){ if(!location.hash) window.scrollTo(0,0); },60); }); addEventListener('pageshow',function(e){ if(e.persisted) window.scrollTo(0,0); }); }
/* 汇点 AI · Demo showcase — v4 (image-first, one accent, quiet motion) */
(function () {
  'use strict';
  const I18N = {
    zh: {
      skip: '跳到案例', brandSub: 'Demo 合集',
      h1: ['390 个|开发 Demo，', '点开就能试。'],
      lead: '汇点 AI 的作品 Demo 集：业务系统、电商、网站、AI 工具、机器人与 3D。给雇主快速看清我们能交付什么——每个都能在浏览器里直接试用。',
      enter: '浏览全部 390 个',
      discLine: '全部为演示：数据虚构，AI 与支付为模拟。', discMore: '完整说明',
      discLead: '本页 390 个案例全部是按常见开发需求制作的演示样品（Demo），不是客户交付项目。',
      disc: [
        '所有页面都是纯前端：需要“后端”的功能在浏览器里模拟，数据存在本机，清缓存会重置。',
        '公司、人名、订单、价格等业务数据全部虚构。',
        '标注「离线模拟 AI」的功能没有接入真实 AI 服务。',
        '涉及支付的界面均为测试模式或模拟，不会处理真实付款。',
        '机器人面板（Discord / Telegram / Slack / WhatsApp）没有连接真实平台。'
      ],
      search: '搜索：预约、网店、机器人…', searchBtn: '搜索', searchClose: '关闭搜索',
      all: '全部',
      subAll: '全部子类', subLbl: '细分',
      subs: { food:'餐饮', beauty:'美业', fitness:'运动健身', medical:'医疗与母婴', edu:'教培与育儿', property:'物业与租房', retail:'零售与库存', fun:'娱乐与活动', home:'家装与上门', pet:'宠物', finance:'财务与对账', mkt:'营销与内容', pro:'专业服务', store:'店铺与结账', leads:'获客', app:'移动 App', digital:'数字商品', site:'官网与内容', learn:'课程与考试', ops:'运营与看板', life:'生活与情绪', party:'聚会与活动', fan:'粉丝与直播', game:'游戏与开发者', aigen:'AI 生成与客服', data:'表格与数据', doc:'票据与文档', collect:'采集、监控与审核', bot:'聊天机器人', api:'接口与运维', viz:'3D 与可视化', img:'图像与动画' },
      loading: '正在打开合集', skipIntro: '跳过',
      cats: { business: '业务系统', commerce: '电商与获客', web: '网站与内容', ai_tools: 'AI 与工具', backend: '后端与机器人', graphics: '3D / 动效' },
      none: '没有找到相关案例，换个关键词试试。',
      endT: '以上全部为演示样品', endP: '数据虚构 · AI 与支付为模拟 · 纯前端，后端在浏览器中模拟。', endA: '回到顶部 ↑',
      footBig: ['390 个演示样品，点开就能试。', '不是客户项目，但每一个都是我们能交付的方向。'],
      note: 'Demo-only 静态包：不含真实客户项目、不含联系方式。', foot: '纯前端 · 后端在浏览器中模拟',
      close: '关闭', open: '打开演示', goHint: '在当前窗口打开；演示左下角可返回合集',
      tDemo: '演示样品', tAi: '离线模拟 AI', tPay: '测试支付（假钱）', tBot: '未接真实平台',
      what: '这是什么', who: '适合谁用', feat: '主要功能', steps: '怎么试', real: '正式交付版还会加上', stack: '技术栈',
      hon: '演示样品，不是客户项目；数据虚构；纯前端，后端在浏览器中模拟。',
      title: '汇点 AI · Demo 合集（390 个可在线试用）'
    },
    en: {
      skip: 'Skip to demos', brandSub: 'Demo showcase',
      h1: ['390 development |demos,', 'open and try.'],
      lead: 'Huidian AI\'s demo collection: business systems, commerce, sites, AI tools, bots and 3D. A quick way for employers to see what we deliver — every one runs in the browser.',
      enter: 'Browse all 390',
      discLine: 'All demos: fictional data, AI and payments simulated.', discMore: 'Full note',
      discLead: 'All 390 items are demo samples built around common development requests – not client projects.',
      disc: [
        'Every page is frontend-only: backend behaviour is simulated in your browser and stored locally.',
        'Companies, people, orders and prices are fictional.',
        '"Offline AI" features use no live AI provider.',
        'Payment screens are test-mode or simulated and never process real money.',
        'Bot panels are not connected to Discord / Telegram / Slack / WhatsApp.'
      ],
      search: 'Search: booking, store, bot…', searchBtn: 'Search', searchClose: 'Close search',
      all: 'All',
      subAll: 'All', subLbl: 'Filter',
      subs: { food:'Food & drink', beauty:'Beauty', fitness:'Fitness & sport', medical:'Health & maternity', edu:'Education & childcare', property:'Property & rentals', retail:'Retail & stock', fun:'Leisure & events', home:'Home services', pet:'Pets', finance:'Finance & reconciliation', mkt:'Marketing & content', pro:'Professional services', store:'Stores & checkout', leads:'Lead gen', app:'Mobile apps', digital:'Digital goods', site:'Sites & content', learn:'Courses & exams', ops:'Ops & dashboards', life:'Life & wellbeing', party:'Parties & events', fan:'Fans & streaming', game:'Games & devs', aigen:'AI writing & support', data:'Sheets & data', doc:'Receipts & documents', collect:'Scraping, monitoring & moderation', bot:'Chat bots', api:'APIs & ops', viz:'3D & visualisation', img:'Images & animation' },
      loading: 'Opening the collection', skipIntro: 'Skip',
      cats: { business: 'Business systems', commerce: 'Commerce & leads', web: 'Sites & content', ai_tools: 'AI & tools', backend: 'Back ends & bots', graphics: '3D / motion' },
      none: 'Nothing found – try another word.',
      endT: 'Everything above is a demo', endP: 'Fictional data · AI and payments simulated · frontend-only, backend simulated in the browser.', endA: 'Back to top ↑',
      footBig: ['390 demo samples, ready to try.', 'Not client work, but each one is something we can deliver.'],
      note: 'Demo-only static pack: no real client projects, no contact details.', foot: 'Frontend-only · backend simulated in the browser',
      close: 'Close', open: 'Open demo', goHint: 'Opens in this window; use the bar at the bottom left to come back',
      tDemo: 'Demo sample', tAi: 'Offline AI (simulated)', tPay: 'Test payments (fake)', tBot: 'Not linked to real platforms',
      what: 'What it is', who: 'Who it is for', feat: 'Key features', steps: 'Try it', real: 'A delivered version would add', stack: 'Stack',
      hon: 'Demo sample, not client work; fictional data; frontend-only with the backend simulated in your browser.',
      title: 'Huidian AI · Demo showcase (390 live demos)'
    }
  };

  const ORDER = ['business', 'commerce', 'web', 'ai_tools', 'backend', 'graphics'];
  const DATA = (window.SHOWCASE_DATA || []).slice().sort((a, b) => ORDER.indexOf(a.cat) - ORDER.indexOf(b.cat));
  const EX = Object.assign({}, window.HD_EXPLAIN_LITE || {}, window.HD_EXPLAIN || {});
  let exFull = !!window.HD_EXPLAIN, exP = null;
  /* full explanations (≈430KB) load only when needed: detail panel, search, or idle on desktop */
  function loadEX() {
    if (exFull) return Promise.resolve(true);
    if (!exP) exP = new Promise((res) => { const sc = document.createElement('script'); sc.src = 'assets/explain.js'; sc.async = true;
      sc.onload = () => { Object.assign(EX, window.HD_EXPLAIN || {}); exFull = true; res(true); }; sc.onerror = () => { exP = null; res(false); }; document.head.appendChild(sc); });
    return exP;
  }
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches; /* touch devices: no hover, no scroll-reveal, no tweens on cards */
  let tapX = 0, tapY = 0, tapMoved = false, tapAt = 0;
  addEventListener('touchstart', (e) => { const p = e.touches[0]; tapX = p.clientX; tapY = p.clientY; tapMoved = false; tapAt = scrollY; }, { passive: true });
  addEventListener('touchmove', (e) => { const p = e.touches[0]; if (Math.abs(p.clientX - tapX) > 10 || Math.abs(p.clientY - tapY) > 10) tapMoved = true; }, { passive: true });
  const wasSwipe = () => tapMoved || Math.abs(scrollY - tapAt) > 10;
  const G = window.gsap && !reduce ? window.gsap : null;
  if (G) { window.ScrollTrigger && G.registerPlugin(ScrollTrigger); if (window.ScrollTrigger && !location.hash) ScrollTrigger.clearScrollMemory('manual'); window.ScrollTrigger && ScrollTrigger.config({ ignoreMobileResize: true }); window.Flip && G.registerPlugin(Flip); }

  function initialLang() {
    let l = null;
    try { l = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (l !== 'zh' && l !== 'en') { try { l = localStorage.getItem('hd_lang'); } catch (e) {} }
    return l === 'en' ? 'en' : 'zh';
  }
  let lang = initialLang(), filter = 'all', sub = 'all', query = '', lastFocus = null, detailBackground = [], detailOverflow = '';
  const t = (k) => I18N[lang][k];
  const ex = (x) => { const e = EX[x.id]; return e ? (e[lang] || e.zh) : null; };
  const title = (x) => { const e = ex(x); return e ? e.title : (lang === 'zh' ? x.title_cn : x.title_en); };
  const blurb = (x) => { const e = ex(x); return e && e.what ? e.what : (lang === 'zh' ? x.one_cn : x.one_en); };
  const short = (x) => (lang === 'zh' ? (x.one_cn || x.one_en) : (x.one_en || x.one_cn)) || '';
  const href = (x) => x.try + (x.try.includes('?') ? '&' : '?') + 'lang=' + lang;
  const thumbSrc = (x, l) => `https://demo.kanyebow.com/thumbs/v4-${x.id}-${l || lang}.jpg`;
  const shotSrc = (x) => `https://demo.kanyebow.com/shots/${x.id}-${lang}.jpg`;
  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

  /* ---------- static copy ---------- */
  function paintCopy() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('title');
    $$('[data-i]').forEach((el) => { const v = t(el.dataset.i); if (typeof v === 'string') el.textContent = v; });
    $('#h1').innerHTML = t('h1').map((s) => `<span class="ln"><span>${s.split('|').map(esc).join('<br class="m">')}</span></span>`).join('');
    $('#h1').setAttribute('aria-label', t('h1').join(' ').replace(/\|/g, ''));
    $('.foot-big').innerHTML = t('footBig').map((s) => `<span>${esc(s)}</span>`).join('');
    $('#discList').innerHTML = t('disc').map((s) => `<li>${esc(s)}</li>`).join('');
    $('#q').placeholder = t('search');
    $('#q').setAttribute('aria-label', t('searchBtn'));
    $('#qbtn').setAttribute('aria-label', $('#search').classList.contains('on') ? t('searchClose') : t('searchBtn'));
    $$('.lang button').forEach((b) => { b.classList.toggle('on', b.dataset.l === lang); b.setAttribute('aria-pressed', b.dataset.l === lang); });
  }

  function paintFilters() {
    const cats = ['all', ...ORDER.filter((c) => DATA.some((x) => x.cat === c))];
    $('#filters').innerHTML = cats.map((c) => {
      const n = c === 'all' ? DATA.length : DATA.filter((x) => x.cat === c).length;
      return `<button type="button" data-f="${c}" class="${filter === c ? 'on' : ''}" aria-pressed="${filter === c}">${c === 'all' ? t('all') : t('cats')[c]}<span class="n">${n}</span></button>`;
    }).join('');
    $$('#filters button').forEach((b) => (b.onclick = () => setFilter(b.dataset.f)));
    fitCats(); paintSubs();
  }
  const SUBORDER = Object.keys(I18N.zh.subs);
  function paintSubs() {
    const box = $('#subs');
    if (filter === 'all') { box.hidden = true; box.innerHTML = ''; return; }
    const inCat = DATA.filter((x) => x.cat === filter);
    const subs = SUBORDER.filter((k) => inCat.some((x) => x.sub === k));
    box.hidden = false;
    box.setAttribute('aria-label', t('subLbl'));
    box.innerHTML = `<button type="button" data-s="all" class="${sub === 'all' ? 'on' : ''}" aria-pressed="${sub === 'all'}">${esc(t('subAll'))}<span class="n">${inCat.length}</span></button>` + subs.map((k) => `<button type="button" data-s="${k}" class="${sub === k ? 'on' : ''}" aria-pressed="${sub === k}">${esc(t('subs')[k])}<span class="n">${inCat.filter((x) => x.sub === k).length}</span></button>`).join('');
    $$('#subs button').forEach((b) => (b.onclick = () => setSub(b.dataset.s)));
  }
  function setSub(k) { if (k === sub) return; sub = k; paintSubs(); regrid(); }
  function fitCats() { const c = $('#filters'); c.classList.toggle('over', c.scrollWidth > c.clientWidth + 2); }

  /* ---------- grid ---------- */
  function list() {
    const q = query.trim().toLowerCase();
    return DATA.filter((x) => (filter === 'all' || x.cat === filter) && (sub === 'all' || x.sub === sub) && (!q ||
      [title(x), blurb(x), x.title_en, x.title_cn, x.one_cn, x.one_en, (x.stack || []).join(' '), x.id, ...((ex(x) || {}).features || [])].join(' ').toLowerCase().includes(q)));
  }
  const card = (x) => `<a class="card" href="#${x.id}" id="${x.id}" data-id="${x.id}" data-flip-id="${x.id}" aria-label="${esc(title(x))} — ${esc(t('cats')[x.cat])}">
      <div class="fig"><img class="px" src="${thumbSrc(x)}" alt="" width="960" height="640" loading="lazy" decoding="async" data-thumb-zh="${thumbSrc(x, 'zh')}" data-thumb-en="${thumbSrc(x, 'en')}"></div>
      <div class="meta">
        <div class="row"><h3>${esc(title(x))}</h3><span class="cat">${esc(x.sub ? t('subs')[x.sub] : t('cats')[x.cat])}</span></div>
        <p class="blurb">${esc(short(x))}</p>
      </div></a>`;

  function cols() { return getComputedStyle($('#grid')).gridTemplateColumns.split(' ').filter(Boolean).length || 1; }
  function fitEndcap() {
    const e = $('#grid .endcap'); if (!e) return;
    const n = $$('#grid .card').length, c = cols(), r = n % c;
    if (!r || c === 1) { e.hidden = true; return; }
    e.hidden = false; e.style.gridColumn = `span ${c - r}`;
  }
  function paintGrid() {
    const items = list();
    $('#grid').innerHTML = items.map(card).join('') + (items.length ? `<div class="endcap" data-flip-id="endcap"><div><b>${esc(t('endT'))}</b>${esc(t('endP'))}</div><a href="#top" class="totop">${esc(t('endA'))}</a></div>` : '');
    $('#empty').hidden = !!items.length;
    $$('#grid .card').forEach((c) => (c.onclick = (e) => { if (!FINE && e.detail !== 0 && wasSwipe()) { e.preventDefault(); return; } if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openDetail(c.dataset.id, c); }));
    const tt = $('#grid .totop'); if (tt) tt.onclick = (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); };
    fitEndcap();
  }

  function setFilter(f) {
    if (f === filter) return;
    filter = f; sub = 'all';
    $$('#filters button').forEach((b) => { b.classList.toggle('on', b.dataset.f === f); b.setAttribute('aria-pressed', b.dataset.f === f); });
    paintSubs(); regrid();
  }
  function regrid() {
    const barTop = $('#bar').getBoundingClientRect().top;
    if (G && window.Flip) {
      const state = Flip.getState('#grid .card, #grid .endcap');
      paintGrid();
      Flip.from(state, { duration: 0.6, ease: 'power3.inOut', absolute: true, nested: false, prune: true,
        onEnter: (els) => G.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', delay: 0.15, stagger: 0.025 }),
        onLeave: (els) => G.to(els, { opacity: 0, duration: 0.25 }), onComplete: () => { revealAll(true); FX.watch(); } });
    } else { paintGrid(); FX.watch(); }
    if (barTop <= 1) window.scrollTo({ top: $('#work').offsetTop - $('#bar').offsetHeight, behavior: 'auto' });
  }

  /* ---------- detail panel ---------- */
  function tagList(x) {
    const out = [t('tDemo')];
    (x.tags || []).forEach((g) => { if (g === 'ai') out.push(t('tAi')); if (g === 'pay') out.push(t('tPay')); if (g === 'bot') out.push(t('tBot')); });
    return out.map((s) => `<li>${esc(s)}</li>`).join('');
  }
  function openDetail(id, from, again) {
    const x = DATA.find((d) => d.id === id); if (!x) return;
    if (!exFull) loadEX().then((loaded) => { const m = $('#modal'); if (m.classList.contains('on') && m.dataset.id === id) {
      if (loaded) { const sc = $('#dlg').scrollTop; openDetail(id, null, true); $('#dlg').scrollTop = sc; }
      else { const status = $('#pLoadStatus'); status.hidden = false; status.innerHTML = '<p>'+ (lang === 'zh' ? '详细说明暂时未能载入，演示仍可打开。' : 'Details could not load. You can still open the demo.') +'</p><button type="button" id="pRetry">'+(lang === 'zh' ? '重新加载说明' : 'Retry details')+'</button>'; $('#pRetry').onclick = () => openDetail(id, null, true); }
    } });
    const e = ex(x), li = (a) => (a || []).map((s) => `<li>${esc(s)}</li>`).join('');
    $('#dlg').innerHTML = `
      <div class="p-top"><span>${esc(t('cats')[x.cat])}${x.sub ? ' · ' + esc(t('subs')[x.sub]) : ''}</span><button type="button" class="p-x" id="px">${esc(t('close'))}<i aria-hidden="true">×</i></button></div>
      <h2 id="pTitle">${esc(title(x))}</h2>
      <p class="p-lead">${esc(short(x))}</p>
      <div class="p-shot"><img src="${shotSrc(x)}" alt="${esc(title(x))}" width="1200" height="750"></div>
      <div class="p-go"><a class="go" href="${href(x)}">${esc(t('open'))}${arrow}</a><small>${esc(t('goHint'))}</small></div>
      <ul class="p-tags">${tagList(x)}</ul><div class="p-sec" id="pLoadStatus" role="status" hidden></div>
      ${e && e.what ? `<div class="p-sec"><h4>${esc(t('what'))}</h4><p>${esc(e.what)}</p></div>
      <div class="p-sec"><h4>${esc(t('who'))}</h4><p>${esc(e.who)}</p></div>
      <div class="p-sec p-two"><div><h4>${esc(t('feat'))}</h4><ul>${li(e.features)}</ul></div><div><h4>${esc(t('steps'))}</h4><ol>${li(e.steps)}</ol></div></div>
      <div class="p-sec"><h4>${esc(t('real'))}</h4><ul>${li(e.real)}</ul></div>` : `<div class="p-sec"><p>${esc(blurb(x))}</p></div>`}
      <div class="p-sec"><h4>${esc(t('stack'))}</h4><p class="p-stack">${esc((x.stack || []).join(' · '))}</p></div>
      <p class="p-hon">${esc(t('hon'))}</p>`;
    const m = $('#modal');
    if (!m.classList.contains('on')) {
      lastFocus = from || document.activeElement; detailOverflow = document.documentElement.style.overflow;
      detailBackground = [...document.body.children].filter(el => el !== m && !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName)).map(el => { const previous = !!el.inert; el.inert = true; return {el, previous}; });
    }
    m.inert = false;
    m.dataset.id = id; m.classList.add('on'); m.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    if (!again) $('#dlg').scrollTop = 0;
    $('#px').onclick = closeDetail;
    setTimeout(() => m.classList.contains('on') && m.dataset.id === id && $('#px') && $('#px').focus({ preventScroll: true }), 50);
    if (G && FINE && !reduce && !again) G.fromTo('#dlg > *', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.035, delay: 0.12 });
    try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (err) {}
  }
  function closeDetail() {
    const m = $('#modal'); if (!m.classList.contains('on')) return;
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true'); m.inert = true;
    detailBackground.forEach(({el, previous}) => {el.inert = previous;}); detailBackground = [];
    document.documentElement.style.overflow = detailOverflow;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {}
    const target = lastFocus && lastFocus.isConnected ? lastFocus : document.getElementById(m.dataset.id);
    if (target && target.focus) target.focus({ preventScroll: true });
  }

  /* ---------- language ---------- */
  function setLang(l) {
    if (l === lang) return;
    lang = l;
    try { localStorage.setItem('hd_lang', l); } catch (e) {}
    try { const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u); } catch (e) {}
    paintCopy(); paintFilters(); paintGrid(); FX.watch();
    if (G) G.fromTo('#h1 .ln > span', { yPercent: 105 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 });
    revealAll(true);
    if ($('#modal').classList.contains('on')) openDetail($('#modal').dataset.id);
  }

  /* ---------- motion ---------- */
  /* opening: counter + tile curtain + headline rise (own implementation) */
  function intro(skip) {
    const ov = $('#intro');
    if (!G || skip) { ov && ov.remove(); heroWall(); return; }
    const cols = innerWidth < 700 ? 5 : 10, rows = innerWidth < 700 ? 8 : 6;
    ov.querySelector('.tiles').style.gridTemplateColumns = `repeat(${cols},1fr)`;
    ov.querySelector('.tiles').innerHTML = '<i></i>'.repeat(cols * rows);
    ov.querySelector('.ld').textContent = t('loading');
    ov.querySelector('.sk').textContent = t('skipIntro');
    const num = ov.querySelector('.num'), o = { v: 0 };
    G.set('.a-fade', { opacity: 0, y: 14 });
    G.set('#h1 .ln > span', { yPercent: 110 });
    const tl = G.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => ov.remove() });
    tl.to(o, { v: DATA.length, duration: 0.9, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(o.v)).padStart(3, '0')) })
      .to(ov.querySelector('.ct'), { yPercent: -60, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.95)
      .to(ov.querySelectorAll('.tiles i'), { scaleY: 0, duration: 0.7, ease: 'expo.inOut', stagger: { grid: [rows, cols], from: 'center', amount: 0.45 } }, 1.0)
      .fromTo('#h1 .ln > span', { yPercent: 110, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.12 }, 1.35)
      .to('.a-fade', { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 1.6)
      .add(heroWall, 1.3);
    ov.querySelector('.sk').onclick = () => tl.progress(1);
  }
  /* floating thumbnail wall behind the hero: depth layers, pointer + scroll parallax */
  function heroWall() {
    const w = $('#wall'); if (!w || w.dataset.on) return; w.dataset.on = 1;
    const mob = innerWidth < 700, n = mob ? 6 : 12;
    const pick = [], step = Math.floor(DATA.length / n);
    for (let i = 0; i < n; i++) pick.push(DATA[(i * step + 7) % DATA.length]);
    const pos = mob ? [[62,4],[80,30],[56,56],[84,78],[-8,70],[70,104]] : [[58,2],[76,10],[90,40],[66,34],[50,62],[82,70],[94,96],[62,92],[40,100],[100,-6],[30,-10],[72,124]];
    w.innerHTML = pick.map((x, i) => `<figure style="left:${pos[i][0]}%;top:${pos[i][1]}%;--d:${(i % 3) + 1}"><img src="${thumbSrc(x)}" alt="" width="640" height="400" decoding="async"></figure>`).join('');
    const figs = [...w.children];
    if (!G) { figs.forEach((f) => (f.style.opacity = 1)); return; }
    G.fromTo(figs, { opacity: 0, scale: 0.6, y: 80 }, { opacity: 1, scale: 1, y: 0, duration: 1.4, ease: 'expo.out', stagger: 0.05 });
    if (FINE) figs.forEach((f, i) => G.to(f, { y: '+=' + (10 + (i % 4) * 6), rotate: (i % 2 ? 1 : -1) * 1.5, duration: 3 + (i % 3), ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 }));
    if (window.ScrollTrigger && FINE) {
      G.to(w, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      G.to('#h1', { scale: 0.92, opacity: 0.35, transformOrigin: 'left top', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    if (!mob && matchMedia('(pointer:fine)').matches) {
      const qx = figs.map((f) => G.quickTo(f, 'x', { duration: 1.2, ease: 'power3.out' }));
      addEventListener('pointermove', (e) => { if (scrollY > innerHeight) return; const dx = e.clientX / innerWidth - 0.5; figs.forEach((f, i) => qx[i](-dx * 40 * (+f.style.getPropertyValue('--d')))); }, { passive: true });
    }
  }
  /* scroll-linked card depth: images drift (parallax) and settle from 1.14 to 1.0 as they reach mid-screen */
  const FX = (() => {
    const on = false; /* image parallax/zoom removed: it cropped the preview */
    const vis = new Set(); let raf = 0, io = null;
    function tick() {
      raf = 0; const vh = innerHeight;
      vis.forEach((img) => {
        const r = img.parentNode.getBoundingClientRect();
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
        img.style.transform = `translate3d(0,${(p * 7).toFixed(2)}%,0) scale(${(1.08 + Math.abs(p) * 0.06).toFixed(3)})`;
      });
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
    if (on) { addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); }
    return { watch() {
      if (!on) return; io && io.disconnect(); vis.clear();
      io = new IntersectionObserver((es) => { es.forEach((e) => { const im = e.target.querySelector('img'); e.isIntersecting ? vis.add(im) : vis.delete(im); }); req(); }, { rootMargin: '10% 0px' });
      $$('#grid .fig').forEach((f) => io.observe(f));
    } };
  })();
  function revealAll(instant) {
    if (!G || !window.ScrollTrigger) return;
    ScrollTrigger.getAll().forEach((s) => s.vars && s.vars.id === 'card' && s.kill());
    const cards = $$('#grid .card');
    if (instant || !FINE || reduce) { G.set(cards, { opacity: 1, y: 0, clearProps: 'transform' }); return; }
    G.set(cards, { opacity: 0, y: 70, scale: 0.88, rotateX: 8, transformPerspective: 900, transformOrigin: '50% 100%' });
    ScrollTrigger.batch(cards, { id: 'card', start: 'top 96%', once: true,
      onEnter: (b) => G.to(b, { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true, clearProps: 'transform,transformPerspective' }) });
  }

  /* ---------- search ---------- */
  function toggleSearch(force) {
    const s = $('#search'), on = force != null ? force : !s.classList.contains('on');
    s.classList.toggle('on', on); $('#bar').classList.toggle('searching', on);
    $('#qbtn').setAttribute('aria-expanded', on); $('#qbtn').setAttribute('aria-label', on ? t('searchClose') : t('searchBtn'));
    const q = $('#q'); q.tabIndex = on ? 0 : -1;
    if (on) setTimeout(() => s.classList.contains('on') && q.focus(), 60);
    else if (document.activeElement === q) $('#qbtn').focus();
    if (!on && q.value) { q.value = ''; query = ''; paintGrid(); revealAll(true); FX.watch(); }
  }

  /* ---------- wire ---------- */
  $$('.lang button').forEach((b) => (b.onclick = () => setLang(b.dataset.l)));
  $('#qbtn').onclick = () => toggleSearch();
  $('#q').oninput = (e) => { if (!exFull) loadEX().then(() => { if (query) { paintGrid(); revealAll(true); } }); query = e.target.value; paintGrid(); revealAll(true); FX.watch(); };
  $('#q').onkeydown = (e) => { if (e.key === 'Escape') toggleSearch(false); };
  $('#scrim').onclick = closeDetail;
  $('#modal').inert = true;
  document.addEventListener('focusin', e => { if ($('#modal').classList.contains('on') && !$('#dlg').contains(e.target)) $('#px').focus(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDetail();
    if (e.key === 'Tab' && $('#modal').classList.contains('on')) {
      const f = $$('#dlg a[href], #dlg button'); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !$('#dlg').contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !$('#dlg').contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });
  addEventListener('storage', (e) => { if (e.key === 'hd_lang' && (e.newValue === 'zh' || e.newValue === 'en') && e.newValue !== lang) setLang(e.newValue); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { fitEndcap(); fitCats(); }, 120); });
  const bar = $('#bar');
  if ('IntersectionObserver' in window) {
    const sentinel = document.createElement('div'); sentinel.style.height = '1px'; bar.before(sentinel);
    new IntersectionObserver(([en]) => bar.classList.toggle('stuck', !en.isIntersecting)).observe(sentinel);
  }
  try { localStorage.setItem('hd_lang', lang); } catch (e) {}

  if (FINE) addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(loadEX), 4000));
  /* ---------- boot ---------- */
  document.body.id = 'top';
  paintCopy(); paintFilters(); paintGrid();
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = location.hash.slice(1); }
  intro(!!h); revealAll(false); FX.watch();
  if (h && document.getElementById(h) && DATA.some((d) => d.id === h)) {
    const c = document.getElementById(h);
    setTimeout(() => { c.scrollIntoView({ block: 'center' }); if (G) G.set(c, { opacity: 1, y: 0 }); c.classList.add('hl'); setTimeout(() => c.classList.remove('hl'), 2400); }, 120);
  }
})();

/* hover preview: enlarged floating card with the full-page screenshot, slowly scrolling.
   Per-hover token: old images can never paint into a new card; small thumb shows at once, full page fades in on load. */
(() => {
  const mq = matchMedia('(hover:hover) and (pointer:fine) and (min-width:760px)');
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return; /* touch: never create the floating preview */
  const hv = document.createElement('div'); hv.id = 'hov'; hv.setAttribute('aria-hidden', 'true');
  const ph = new Image(); ph.className = 'ph'; ph.alt = '';
  const im = new Image(); im.className = 'fu'; im.alt = '';
  const ld = document.createElement('div'); ld.className = 'ld'; ld.innerHTML = '<i class="sp"></i><span></span>';
  hv.append(ph, im, ld); document.body.appendChild(hv);
  let cur = null, tmr = 0, tok = 0;
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'zh');
  const full = (id) => `https://demo.kanyebow.com/full/f-${id}-${lang()}.jpg`;
  function clear() { tok++; clearTimeout(tmr); im.onload = im.onerror = null; im.removeAttribute('src'); im.classList.remove('in'); im.style.transition = 'opacity .3s'; im.style.transform = 'translateY(0)'; ph.removeAttribute('src'); hv.classList.remove('ld-on'); }
  function hide() { cur = null; clear(); hv.classList.remove('on'); }
  function place(fig) {
    const r = fig.getBoundingClientRect(), w = Math.min(innerWidth - 24, Math.max(r.width * 1.25, 360)), h = w * 10 / 16, m = 12;
    let x = r.left + r.width / 2 - w / 2, y = r.top + r.height / 2 - h / 2;
    x = Math.max(m, Math.min(innerWidth - w - m, x)); y = Math.max(m, Math.min(innerHeight - h - m, y));
    Object.assign(hv.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    return h;
  }
  document.addEventListener('mouseover', (e) => {
    if (!mq.matches) return; const c = e.target.closest && e.target.closest('#grid .card'); if (!c || c === cur) return;
    const fig = c.querySelector('.fig'); if (!fig) return;
    clear(); cur = c; const t = tok, id = c.dataset.id, h = place(fig);
    const th = fig.querySelector('img'); ph.src = (th && th.currentSrc) || `https://demo.kanyebow.com/thumbs/v4-${id}-${lang()}.jpg`;
    hv.classList.add('on'); ld.lastChild.textContent = lang() === 'en' ? 'Loading full preview…' : '加载完整预览…'; hv.classList.add('ld-on');
    const n = new Image();
    n.onload = () => { if (t !== tok) return; im.src = n.src; im.classList.add('in'); hv.classList.remove('ld-on');
      tmr = setTimeout(() => { if (t !== tok) return; const d = im.getBoundingClientRect().height - h;
        if (d > 4 && !matchMedia('(prefers-reduced-motion: reduce)').matches) { im.style.transition = `transform ${Math.min(14, 2 + d / 90)}s linear, opacity .3s`; requestAnimationFrame(() => { if (t === tok) im.style.transform = `translateY(${-d}px)`; }); } }, 700); };
    n.onerror = () => { if (t === tok) hv.classList.remove('ld-on'); };
    n.src = full(id);
  });
  document.addEventListener('mouseout', (e) => { if (cur && !cur.contains(e.relatedTarget)) hide(); });
  addEventListener('scroll', () => { if (cur) hide(); }, { passive: true });
  addEventListener('blur', hide);
  /* warm the cache for cards on screen (desktop only) */
  if (mq.matches && 'IntersectionObserver' in window) {
    const seen = new Set(); const io = new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting) return; const id = x.target.dataset.id, u = full(id); if (seen.has(u)) return; seen.add(u); (window.requestIdleCallback || setTimeout)(() => { new Image().src = u; }); }), { rootMargin: '200px 0px' });
    const watch = () => document.querySelectorAll('#grid .card').forEach((c) => io.observe(c));
    watch(); new MutationObserver(watch).observe(document.getElementById('grid'), { childList: true });
  }
})();
