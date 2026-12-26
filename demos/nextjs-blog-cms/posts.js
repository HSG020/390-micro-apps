/* Fictional demo posts (EN + 中文). */
window.SEED_POSTS=[
{
"slug": "choosing-a-headless-cms-2026",
"tags": [
"CMS",
"Architecture"
],
"author": "Rhea Collins",
"date": "2026-10-16",
"color": "#6366f1",
"status": "published",
"en": {
"title": "Choosing a headless CMS in 2026: a practical checklist",
"excerpt": "Editors want a friendly UI, developers want clean APIs. Here is the checklist we use before picking a CMS for a client site.",
"body": "## Start with the editors\n\nThe best CMS is the one your content team actually **enjoys** using. Before comparing APIs, sit with an editor for 30 minutes and watch them publish a post.\n\n## The checklist\n\n1. **Content modelling** — can you express references, repeatable blocks and localisation?\n2. **Preview** — draft content visible on the real site before publishing\n3. **Roles & workflow** — writer → editor → publish\n4. **Delivery** — CDN-cached API, webhooks for rebuilds\n5. **Exit plan** — can you export everything as JSON?\n\n> Rule of thumb: if migration out would take more than a week, negotiate harder.\n\n## Static or dynamic?\n\nFor marketing sites we pre-render pages and revalidate on publish. Dashboards and personalised pages render on the server per request.\n\n```js\nexport const revalidate = 60; // regenerate at most once a minute\n```\n"
},
"zh": {
"title": "2026 年怎么选 Headless CMS：一份实用清单",
"excerpt": "编辑想要好用的界面，开发想要干净的 API。这是我们给客户网站选 CMS 之前必过的清单。",
"body": "## 先从编辑出发\n\n最好的 CMS，是内容团队**真心愿意用**的那个。比较 API 之前，先坐在编辑旁边 30 分钟，看他发一篇文章。\n\n## 清单\n\n1. **内容建模** — 能不能表达引用、可重复区块和多语言？\n2. **预览** — 发布前能在真实网站上看到草稿\n3. **角色与流程** — 作者 → 编辑 → 发布\n4. **分发** — 带 CDN 缓存的 API，发布时用 webhook 触发重建\n5. **退出方案** — 能不能把全部内容导出成 JSON？\n\n> 经验法则：如果迁出要超过一周，就要更用力地谈判。\n\n## 静态还是动态？\n\n营销类网站我们预渲染页面，发布时再重新生成。仪表盘和个性化页面则每次请求在服务器渲染。\n\n```js\nexport const revalidate = 60; // 最多每分钟重新生成一次\n```\n"
}
},
{
"slug": "core-web-vitals-quick-wins",
"tags": [
"Performance",
"SEO"
],
"author": "Marco Lindqvist",
"date": "2026-10-12",
"color": "#0ea5e9",
"status": "published",
"en": {
"title": "9 quick wins for Core Web Vitals",
"excerpt": "Most sites can fix LCP and CLS in an afternoon. These are the nine changes that move the needle the most.",
"body": "## Largest Contentful Paint\n\n- Serve hero images in **AVIF/WebP** with explicit width and height\n- Preload the hero image and the main font\n- Move render-blocking scripts to `defer`\n\n## Cumulative Layout Shift\n\n- Reserve space for ads and embeds\n- Use `font-display: optional` for decorative fonts\n\n## Interaction to Next Paint\n\nBreak up long tasks; anything over 50 ms blocks input.\n"
},
"zh": {
"title": "提升 Core Web Vitals 的 9 个速效方法",
"excerpt": "大多数网站一个下午就能修好 LCP 和 CLS。这是效果最明显的九项改动。",
"body": "## 最大内容绘制（LCP）\n\n- 首屏大图用 **AVIF/WebP**，并写明宽高\n- 预加载首屏图片和主字体\n- 阻塞渲染的脚本改成 `defer`\n\n## 累计布局偏移（CLS）\n\n- 给广告和嵌入内容预留位置\n- 装饰性字体用 `font-display: optional`\n\n## 交互到下一次绘制（INP）\n\n拆分长任务；任何超过 50 毫秒的任务都会卡住输入。\n"
}
},
{
"slug": "designing-a-blog-that-converts",
"tags": [
"Design",
"Marketing"
],
"author": "Aiko Tanaka",
"date": "2026-10-07",
"color": "#f43f5e",
"status": "published",
"en": {
"title": "Designing a blog that actually converts readers",
"excerpt": "Traffic is nice, sign-ups are better. Layout patterns that turn readers into subscribers without annoying them.",
"body": "## One clear call to action\n\nPick **one** goal per article — newsletter, demo, or download — and repeat it twice: mid-article and at the end.\n\n## Readable by default\n\n- 65–75 characters per line\n- 18 px body text, 1.6 line height\n- Real subheadings every 300 words\n"
},
"zh": {
"title": "设计一个真正能转化读者的博客",
"excerpt": "流量不错，注册更好。这些版式能把读者变成订阅者，又不惹人烦。",
"body": "## 只放一个明确的行动号召\n\n每篇文章只选**一个**目标 — 订阅、预约演示或下载 — 并重复两次：文章中间一次，结尾一次。\n\n## 默认就好读\n\n- 每行 65–75 个字符\n- 正文 18 px，行高 1.6\n- 每 300 字左右一个真正的小标题\n"
}
},
{
"slug": "markdown-for-content-teams",
"tags": [
"Writing",
"CMS"
],
"author": "Rhea Collins",
"date": "2026-10-03",
"color": "#10b981",
"status": "published",
"en": {
"title": "Markdown for content teams: a 5-minute guide",
"excerpt": "Bold, links, lists, quotes and code — everything an editor needs to know about Markdown on one page.",
"body": "## The basics\n\n- `**bold**` → **bold**\n- `*italic*` → *italic*\n- `[link](https://example.com)` → [link](https://example.com)\n\n## Lists and quotes\n\n> Quotes start with a greater-than sign.\n"
},
"zh": {
"title": "写给内容团队的 Markdown 五分钟指南",
"excerpt": "加粗、链接、列表、引用和代码 — 编辑需要知道的 Markdown 都在这一页。",
"body": "## 基础\n\n- `**加粗**` → **加粗**\n- `*斜体*` → *斜体*\n- `[链接](https://example.com)` → [链接](https://example.com)\n\n## 列表和引用\n\n> 引用以大于号开头。\n"
}
},
{
"slug": "i18n-routing-with-next",
"tags": [
"Next.js",
"i18n"
],
"author": "Marco Lindqvist",
"date": "2026-09-27",
"color": "#f59e0b",
"status": "published",
"en": {
"title": "Internationalised routing without the headaches",
"excerpt": "Locale prefixes, hreflang, translated slugs and fallbacks — a pattern that scales from 2 to 20 languages.",
"body": "## URL structure\n\nUse `/en/`, `/de/` prefixes and keep slugs translatable.\n\n## SEO\n\nEvery page needs `hreflang` alternates and an `x-default`.\n"
},
"zh": {
"title": "不头疼的多语言路由",
"excerpt": "语言前缀、hreflang、可翻译的 slug 和回退 — 一套能从 2 种语言扩到 20 种的做法。",
"body": "## URL 结构\n\n使用 `/en/`、`/de/` 这样的前缀，并让 slug 可以翻译。\n\n## SEO\n\n每个页面都需要 `hreflang` 备用链接和一个 `x-default`。\n"
}
},
{
"slug": "image-optimisation-pipeline",
"tags": [
"Performance"
],
"author": "Aiko Tanaka",
"date": "2026-09-18",
"color": "#8b5cf6",
"status": "published",
"en": {
"title": "An image pipeline your editors will never notice",
"excerpt": "Upload one big JPEG, serve five perfect sizes. How we automate responsive images for content sites.",
"body": "## Upload once\n\nEditors upload a single original; the pipeline generates widths 480–2048 and modern formats.\n"
},
"zh": {
"title": "编辑完全无感的图片处理流水线",
"excerpt": "上传一张大 JPEG，自动输出五种合适尺寸。我们如何为内容网站自动化响应式图片。",
"body": "## 只传一次\n\n编辑只上传一张原图；流水线自动生成 480–2048 的多种宽度和新格式。\n"
}
},
{
"slug": "draft-roadmap-q1",
"tags": [
"Planning"
],
"author": "Rhea Collins",
"date": "2026-10-18",
"color": "#64748b",
"status": "draft",
"en": {
"title": "DRAFT: Content roadmap Q1",
"excerpt": "Internal draft — not visible on the public blog.",
"body": "- Case study: logistics client\n- Guide: migrating from WordPress"
},
"zh": {
"title": "草稿：第一季度内容规划",
"excerpt": "内部草稿 — 公开博客上看不到。",
"body": "- 案例研究：物流客户\n- 指南：从 WordPress 迁移\n"
}
}
];
