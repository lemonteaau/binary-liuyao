import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'

// Automatically syncs public/sitemap.xml and public/llms.txt from the canonical
// route definitions and guide catalog so adding a new article never drifts.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
})

try {
  const { CANONICAL_URL, EN_HOME_URL, PUBLIC_ROUTES, alternateUrls, canonicalUrl, routeLastmod } =
    await server.ssrLoadModule('/src/lib/seo.ts')
  const {
    GUIDE_ARTICLES,
    GUIDE_CLUSTERS,
    GUIDE_INDEX_PATH,
    guideArticlesFor,
    guideClustersFor,
    guidePath,
  } = await server.ssrLoadModule('/src/data/guides.ts')
  const { GUA_INDEX_PATH } = await server.ssrLoadModule('/src/lib/gua.ts')

  const urlEntries = PUBLIC_ROUTES.map((route) => {
    const alts = alternateUrls(route)
    return [
      '  <url>',
      `    <loc>${canonicalUrl(route)}</loc>`,
      `    <lastmod>${routeLastmod(route)}</lastmod>`,
      `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${alts.zh}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${alts.en}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${alts.xDefault}" />`,
      '  </url>',
    ].join('\n')
  }).join('\n')

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urlEntries,
    '</urlset>',
    '',
  ].join('\n')

  const guideSectionsZh = GUIDE_CLUSTERS.map((cluster) => {
    const items = GUIDE_ARTICLES
      .filter((article) => article.cluster === cluster.id)
      .map((article) => `- [${article.title}](${canonicalUrl(guidePath(article.slug, 'zh'))}): ${article.description}`)
    if (items.length === 0) return null
    return `### ${cluster.name}\n\n${items.join('\n')}`
  }).filter(Boolean).join('\n\n')

  const guideArticlesEn = guideArticlesFor('en')
  const guideSectionsEn = guideClustersFor('en').map((cluster) => {
    const items = guideArticlesEn
      .filter((article) => article.cluster === cluster.id)
      .map((article) => `- [${article.title}](${canonicalUrl(guidePath(article.slug, 'en'))}): ${article.description}`)
    if (items.length === 0) return null
    return `### ${cluster.name}\n\n${items.join('\n')}`
  }).filter(Boolean).join('\n\n')

  const llmsTxt = [
    '# HEX//64 六爻排盘 · Online Liu Yao (I Ching / Wen Wang Gua) Charting',
    '',
    '> 免费开源、无广告的在线六爻排盘与纳甲装卦工具（MIT 许可），支持摇币、电脑、手动、卦名、数字、时间、汉字七种起卦方式。所有计算均在浏览器本地完成，无需注册，提供完整纳甲、六亲、六神、世应、伏神、卦身、旬空、神煞、四柱与《周易》卦辞爻辞，可一键复制纯文本排盘交给 AI 解读。',
    '> Free, open-source, ad-free online Liu Yao (Wen Wang Gua / I Ching) Najia charting tool (MIT license) with 7 casting modes, local client-side computation, and one-click plain-text export for AI interpretation.',
    '',
    '## 核心页面（中文 / Chinese）',
    '',
    `- [在线六爻排盘首页](${CANONICAL_URL}): 七种起卦方式与即时本地纳甲排盘`,
    `- [AI 解卦图文教程](${canonicalUrl('/ai-guide')}): 下载并安装「八讲六爻解读」Skill，配合 ChatGPT / Claude Code / Codex / OpenCode 解卦`,
    `- [六爻指南知识库](${canonicalUrl(GUIDE_INDEX_PATH)}): 起卦方法、纳甲装卦、排盘入门与 AI 解卦系统教程`,
    `- [京房八宫六十四卦表](${canonicalUrl(GUA_INDEX_PATH)}): 按京房八宫列出全部 64 卦，每卦提供独立静态纳甲表与《周易》原文（/gua/1 至 /gua/64）`,
    `- [关于与排盘算法说明](${canonicalUrl('/about')}): 公开起卦算法、节气与晚子时历法口径、六神与神煞流派以及 GitHub 开源地址`,
    '',
    '## Core Pages (English)',
    '',
    `- [Online Liu Yao Charting Home](${EN_HOME_URL}): 7 casting methods with instant client-side Najia charting`,
    `- [AI Interpretation Guide](${canonicalUrl('/en/ai-guide')}): Install the open-source Liu Yao Skill for ChatGPT, Claude Code, Codex, and OpenCode`,
    `- [Liu Yao Guides](${canonicalUrl('/en/guide')}): Three-coin rules, Meihua formulas, Jing Fang Eight Palaces, Najia tables, and AI prompts`,
    `- [64 I Ching Hexagrams](${canonicalUrl('/en/gua')}): All 64 hexagrams by Jing Fang Eight Palaces with static Najia tables and Zhouyi text (/en/gua/1 to /en/gua/64)`,
    `- [About & Charting Rules](${canonicalUrl('/en/about')}): Open algorithms, 24 Solar Terms & Late Zi calendar rules, and MIT repository`,
    '',
    '## 六爻指南文章（中文）',
    '',
    guideSectionsZh,
    '',
    '## Liu Yao Guides (English)',
    '',
    guideSectionsEn,
    '',
    '## 源码与规范 / Source & Standards',
    '',
    '- GitHub Repository: https://github.com/lemonteaau/binary-liuyao',
    '- AI Interpreter Skill Repository: https://github.com/lemonteaau/liuyao-eight-lesson-interpreter',
    `- Sitemap: ${CANONICAL_URL}sitemap.xml`,
    '',
  ].join('\n')

  await writeFile(resolve('public/sitemap.xml'), sitemapXml, 'utf8')
  await writeFile(resolve('public/llms.txt'), llmsTxt, 'utf8')
  console.log(`Synced public/sitemap.xml (${PUBLIC_ROUTES.length} URLs) and public/llms.txt (${GUIDE_ARTICLES.length} zh + ${guideArticlesEn.length} en guides).`)
} finally {
  await server.close()
}
