import { HOMEPAGE_FAQ_ITEMS } from '@/components/HomepageGuide'
import {
  GUIDE_INDEX_PATH,
  GUIDE_SLUGS,
  clusterById,
  guideBySlug,
  guidePath,
  guideSlugFromPath,
} from '@/data/guides'
import { GUA_INDEX_PATH, GUA_NUMBERS, guaFaqItems, guaNumberFromPath, guaPath, guaProfile, palaceRankLabel } from './gua'

export const CANONICAL_URL = 'https://liuyao.lemontea.xyz/'
export const GUIDE_ROUTES: readonly string[] = [GUIDE_INDEX_PATH, ...GUIDE_SLUGS.map(guidePath)]
export const GUA_ROUTES: readonly string[] = [GUA_INDEX_PATH, ...GUA_NUMBERS.map(guaPath)]
export const PUBLIC_ROUTES: readonly string[] = ['/', '/ai-guide', '/about', ...GUIDE_ROUTES, ...GUA_ROUTES]
export const APP_ROUTES: readonly string[] = [...PUBLIC_ROUTES, '/settings', '/result', '/history']

export function normalizePagePath(pathname: string): string {
  return pathname.replace(/\/+$/, '').toLowerCase() || '/'
}

export function canonicalUrl(pathname: string): string {
  const path = normalizePagePath(pathname)
  return new URL(APP_ROUTES.some((route) => route === path) ? path.slice(1) : '', CANONICAL_URL).href
}

export function robotsContent(pathname: string): string {
  return PUBLIC_ROUTES.some((route) => route === normalizePagePath(pathname))
    ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
    : 'noindex,follow'
}

export function routeLastmod(pathname: string): string {
  const path = normalizePagePath(pathname)
  const slug = guideSlugFromPath(path)
  if (slug) return guideBySlug(slug)!.updatedAt
  switch (path) {
    case '/':
    case '/ai-guide':
    case '/about':
    case GUIDE_INDEX_PATH:
    case GUA_INDEX_PATH:
      return '2026-12-05'
    default:
      return guaNumberFromPath(path) !== null ? '2026-12-05' : '2026-12-05'
  }
}

const DEFAULT_DESCRIPTION =
  'HEX//64 免费六爻在线排盘工具：支持摇币、电脑、手动、卦名、数字、时间、汉字七种起卦方式，自动纳甲装卦，排出六亲、六神、世应、伏神、卦身、旬空、神煞与四柱，附周易卦辞爻辞。开源无广告，无需注册，本地计算，可一键复制排盘交给 AI 解卦。'

function guaMetadata(kingWenNumber: number): { title: string; description: string } {
  const { record, state, classic, fuShen } = guaProfile(kingWenNumber)
  const statement = classic.statement.length > 28 ? `${classic.statement.slice(0, 27)}…` : classic.statement
  const fuShenNote = fuShen.length > 0
    ? `含${fuShen.map((entry) => entry.relation).join('、')}伏神`
    : '五类六亲俱全无伏神'
  return {
    title: `${record.chineseName}（${record.shortName}卦）卦辞爻辞与纳甲装卦 - 周易第${kingWenNumber}卦 - HEX//64`,
    description: `《周易》第${kingWenNumber}卦${record.chineseName}：卦辞「${statement}」及六爻爻辞原文。京房八宫属${palaceRankLabel(state)}，${fuShenNote}，附纳甲装卦表、世应、六亲、错综互卦与在线排盘入口。`,
  }
}

function guideMetadata(slug: string): { title: string; description: string } {
  const article = guideBySlug(slug)!
  return {
    title: `${article.seoTitle} - HEX//64`,
    description: article.description,
  }
}

export function routeMetadata(pathname: string): { title: string; description: string } {
  const path = normalizePagePath(pathname)
  const kingWenNumber = guaNumberFromPath(path)
  if (kingWenNumber !== null) return guaMetadata(kingWenNumber)
  const slug = guideSlugFromPath(path)
  if (slug !== null) return guideMetadata(slug)
  if (!APP_ROUTES.includes(path)) {
    return {
      title: '页面不存在 - HEX//64',
      description: '找不到请求的页面，可以回到 HEX//64 免费在线六爻排盘首页起卦，或浏览六爻指南与京房八宫六十四卦纳甲参考。',
    }
  }
  switch (path) {
    case '/result':
      return {
        title: '六爻排盘结果 - HEX//64',
        description: '查看 HEX//64 本地生成的完整六爻排盘结果，包含本卦、动爻、变卦、回头生克、周易卦辞爻辞、纳甲、六亲、六神、世应、伏神、卦身、旬空、神煞与四柱。',
      }
    case '/settings':
      return {
        title: '设置 - HEX//64 六爻排盘',
        description: '配置 HEX//64 在线六爻排盘的起卦时区、字号、清晰字体、起卦动效、音效以及复制排盘时的文本格式与附加 AI 解卦指令，全部保存在本地浏览器。',
      }
    case '/history':
      return {
        title: '历史排盘 - HEX//64 六爻排盘',
        description: '查看和管理保存在当前浏览器本地的六爻起卦与排盘记录，支持记录所问之事与应验反馈，并可随时导出或导入 JSON 备份文件。',
      }
    case '/ai-guide':
      return {
        title: '用 AI 解读六爻排盘：ChatGPT 与 Agent Skill 图文教程 - HEX//64',
        description: '完整图文教程：免费下载并安装开源「八讲六爻解读」Skill，支持 ChatGPT 网页端及 Claude Code、Codex、OpenCode，一键配置自动附带提示词，把 HEX//64 本地排盘交给 AI 准确分析。',
      }
    case GUIDE_INDEX_PATH:
      return {
        title: '六爻指南：铜钱摇卦、纳甲装卦、看盘入门与 AI 解卦教程 - HEX//64',
        description: '系统整理六爻排盘实用知识库：覆盖三枚铜钱摇卦、数字时间汉字起卦、京房八宫世应、纳甲装卦对照表、六亲伏神、六神旬空、动爻回头生克及 AI 解卦提问方法。',
      }
    case GUA_INDEX_PATH:
      return {
        title: '六十四卦列表：京房八宫卦序、卦辞爻辞与纳甲装卦 - HEX//64',
        description: '《周易》六十四卦按京房八宫排列，从首卦、一世至五世到游魂、归魂一目了然；每卦均附卦辞爻辞原文、纳甲干支、世应、六亲、伏神、错综互卦与一键排盘入口。',
      }
    case '/about':
      return {
        title: '关于 HEX//64：免费开源无广告在线六爻排盘算法与规则说明',
        description: '详细了解 HEX//64 免费开源在线六爻排盘的七种起卦算法、京房八宫排盘引擎、节气与晚子时历法口径、六神与神煞流派及本地计算隐私说明，采用 MIT 许可可自行部署。',
      }
    default:
      return {
        title: '六爻排盘｜免费在线起卦、纳甲装卦，开源无广告 - HEX//64',
        description: DEFAULT_DESCRIPTION,
      }
  }
}

interface BreadcrumbItem {
  name: string
  url: string
}

function buildBreadcrumbNode(id: string, items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': id,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

function buildFaqNode(id: string, items: ReadonlyArray<{ question: string; answer: string }>): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': id,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

const PUBLISHER_REF = {
  '@type': 'Organization',
  name: 'HEX//64 六爻排盘',
  url: CANONICAL_URL,
}

function extraGraphNodesForRoute(pathname: string, metadata: { title: string; description: string }): Record<string, unknown>[] {
  const path = normalizePagePath(pathname)
  const canonical = canonicalUrl(path)
  const imageRef = { '@id': `${CANONICAL_URL}#primaryimage` }
  const websiteRef = { '@id': `${CANONICAL_URL}#website` }
  const appRef = { '@id': `${CANONICAL_URL}#app` }

  if (path === '/') {
    return [buildFaqNode(`${CANONICAL_URL}#faq`, HOMEPAGE_FAQ_ITEMS)]
  }

  const slug = guideSlugFromPath(path)
  if (slug !== null) {
    const article = guideBySlug(slug)!
    const cluster = clusterById(article.cluster)
    const nodes: Record<string, unknown>[] = [
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        url: canonical,
        headline: article.title,
        name: metadata.title,
        description: article.description,
        articleSection: cluster.name,
        keywords: article.keywords.join(', '),
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        inLanguage: 'zh-CN',
        author: PUBLISHER_REF,
        publisher: PUBLISHER_REF,
        isPartOf: websiteRef,
        about: appRef,
        mainEntityOfPage: canonical,
        image: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: '首页', url: CANONICAL_URL },
        { name: '六爻指南', url: canonicalUrl(GUIDE_INDEX_PATH) },
        { name: article.title, url: canonical },
      ]),
    ]
    if (article.faqs.length > 0) {
      nodes.push(buildFaqNode(`${canonical}#faq`, article.faqs))
    }
    return nodes
  }

  const kingWenNumber = guaNumberFromPath(path)
  if (kingWenNumber !== null) {
    const { record, state } = guaProfile(kingWenNumber)
    return [
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        url: canonical,
        headline: `${record.chineseName}（${record.shortName}卦）卦辞爻辞与纳甲装卦`,
        name: metadata.title,
        description: metadata.description,
        articleSection: `${state.palace}八卦`,
        datePublished: '2026-09-27',
        dateModified: routeLastmod(path),
        inLanguage: 'zh-CN',
        author: PUBLISHER_REF,
        publisher: PUBLISHER_REF,
        isPartOf: websiteRef,
        about: appRef,
        mainEntityOfPage: canonical,
        image: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: '首页', url: CANONICAL_URL },
        { name: '六十四卦', url: canonicalUrl(GUA_INDEX_PATH) },
        { name: `第${kingWenNumber}卦 ${record.chineseName}`, url: canonical },
      ]),
      buildFaqNode(`${canonical}#faq`, guaFaqItems(kingWenNumber)),
    ]
  }

  if (path === GUIDE_INDEX_PATH) {
    return [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage: 'zh-CN',
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: '首页', url: CANONICAL_URL },
        { name: '六爻指南', url: canonical },
      ]),
    ]
  }

  if (path === GUA_INDEX_PATH) {
    return [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage: 'zh-CN',
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: '首页', url: CANONICAL_URL },
        { name: '六十四卦', url: canonical },
      ]),
    ]
  }

  if (path === '/ai-guide') {
    return [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage: 'zh-CN',
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      {
        '@type': 'HowTo',
        '@id': `${canonical}#howto`,
        name: '用 AI 解读六爻排盘',
        description: metadata.description,
        inLanguage: 'zh-CN',
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: '安装「八讲六爻解读」Skill',
            text: '下载开源 Skill 压缩包，在 ChatGPT 网页端 Plugins → Skills 上传 ZIP，或复制指令一键安装到 Codex、Claude Code、OpenCode。',
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: '开启复制排盘自动附加 AI 指令',
            text: '点击教程页的一键设置按钮或前往设置页开启「附加 AI 指令」，写入调用六爻解读 Skill 的推荐提示词。',
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: '在线起卦并复制完整排盘',
            text: '在 HEX//64 首页任选一种起卦方式完成起卦，进入结果页后点击「复制排盘」获取包含四柱、纳甲、六亲、六神、伏神与卦辞的纯文本。',
          },
          {
            '@type': 'HowToStep',
            position: 4,
            name: '粘贴排盘并写清具体问题',
            text: '将排盘粘贴到 AI 对话框，在末尾补全谁在问、问什么事、最关心的结果与时间范围后发送，即可获得结构化解读。',
          },
        ],
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: '首页', url: CANONICAL_URL },
        { name: 'AI 解卦教程', url: canonical },
      ]),
    ]
  }

  if (path === '/about') {
    return [
      {
        '@type': 'AboutPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage: 'zh-CN',
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: '首页', url: CANONICAL_URL },
        { name: '关于 HEX//64', url: canonical },
      ]),
    ]
  }

  if (canonical !== CANONICAL_URL) {
    return [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage: 'zh-CN',
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
    ]
  }

  return []
}

const BASE_GRAPH_IDS = new Set([
  `${CANONICAL_URL}#webpage`,
  `${CANONICAL_URL}#primaryimage`,
  `${CANONICAL_URL}#website`,
  `${CANONICAL_URL}#app`,
])

/** Update only the document head; never include reading inputs or URL parameters. */
export function updatePageMetadata(pathname: string, document: Document = window.document): void {
  const metadata = routeMetadata(pathname)
  document.title = metadata.title

  const tags: Record<string, string> = {
    'meta[name="description"]': metadata.description,
    'meta[name="robots"]': robotsContent(pathname),
    'meta[property="og:url"]': canonicalUrl(pathname),
    'meta[property="og:title"]': metadata.title,
    'meta[property="og:description"]': metadata.description,
    'meta[name="twitter:title"]': metadata.title,
    'meta[name="twitter:description"]': metadata.description,
  }

  for (const [selector, content] of Object.entries(tags)) {
    document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content)
  }

  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"], link[rel="alternate"][hreflang]')) {
    link.setAttribute('href', canonicalUrl(pathname))
  }

  const script = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
  if (script?.textContent) {
    const schema = JSON.parse(script.textContent)
    // Keep the homepage/app base nodes stable and replace only route-specific structured data.
    const baseGraph = (schema['@graph'] as Array<Record<string, unknown>>).filter(
      (node) => typeof node['@id'] === 'string' && BASE_GRAPH_IDS.has(node['@id']),
    )
    schema['@graph'] = [...baseGraph, ...extraGraphNodesForRoute(pathname, metadata)]
    script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c')
  }
}
