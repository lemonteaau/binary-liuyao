import { HOMEPAGE_FAQ_ITEMS, HOMEPAGE_FAQ_ITEMS_EN } from '@/components/HomepageGuide'
import {
  GUIDE_INDEX_PATH,
  GUIDE_SLUGS,
  clusterById,
  guideBySlug,
  guidePath,
  guideSlugFromPath,
} from '@/data/guides'
import { GUA_INDEX_PATH, GUA_NUMBERS, guaFaqItems, guaNumberFromPath, guaPath, guaProfile, palaceRankLabel } from './gua'
import { hexagramEnFullName } from './gua-en'
import {
  ELEMENT_EN,
  SIX_RELATION_EN,
  localeFromPath,
  localizePath,
  palaceLabelEn,
  stripLocalePrefix,
  type Locale,
} from './i18n'

export const CANONICAL_URL = 'https://liuyao.lemontea.xyz/'
export const EN_HOME_URL = 'https://liuyao.lemontea.xyz/en'

export const GUIDE_ROUTES: readonly string[] = [GUIDE_INDEX_PATH, ...GUIDE_SLUGS.map((slug) => guidePath(slug, 'zh'))]
export const GUA_ROUTES: readonly string[] = [GUA_INDEX_PATH, ...GUA_NUMBERS.map((num) => guaPath(num, 'zh'))]

const ZH_PUBLIC_ROUTES: readonly string[] = ['/', '/ai-guide', '/about', ...GUIDE_ROUTES, ...GUA_ROUTES]
const EN_PUBLIC_ROUTES: readonly string[] = ZH_PUBLIC_ROUTES.map((route) => localizePath(route, 'en'))

export const PUBLIC_ROUTES: readonly string[] = [...ZH_PUBLIC_ROUTES, ...EN_PUBLIC_ROUTES]
export const APP_ROUTES: readonly string[] = [
  ...PUBLIC_ROUTES,
  '/settings',
  '/result',
  '/history',
  '/en/settings',
  '/en/result',
  '/en/history',
]

export function normalizePagePath(pathname: string): string {
  return pathname.replace(/\/+$/, '').toLowerCase() || '/'
}

export function canonicalUrl(pathname: string): string {
  const path = normalizePagePath(pathname)
  if (APP_ROUTES.includes(path)) {
    return new URL(path.slice(1), CANONICAL_URL).href
  }
  return localeFromPath(path) === 'en' ? EN_HOME_URL : CANONICAL_URL
}

export function alternateUrls(pathname: string): { zh: string; en: string; xDefault: string } {
  const path = normalizePagePath(pathname)
  if (!APP_ROUTES.includes(path)) {
    return { zh: CANONICAL_URL, en: EN_HOME_URL, xDefault: CANONICAL_URL }
  }
  const basePath = stripLocalePrefix(path)
  const zh = canonicalUrl(basePath)
  const en = canonicalUrl(localizePath(basePath, 'en'))
  return { zh, en, xDefault: zh }
}

export function robotsContent(pathname: string): string {
  return PUBLIC_ROUTES.includes(normalizePagePath(pathname))
    ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
    : 'noindex,follow'
}

export function routeLastmod(pathname: string): string {
  const basePath = stripLocalePrefix(normalizePagePath(pathname))
  const slug = guideSlugFromPath(basePath)
  if (slug) return guideBySlug(slug)!.updatedAt
  switch (basePath) {
    case '/':
    case '/ai-guide':
    case '/about':
    case GUIDE_INDEX_PATH:
    case GUA_INDEX_PATH:
      return '2026-12-05'
    default:
      return guaNumberFromPath(basePath) !== null ? '2026-12-05' : '2026-12-05'
  }
}

const DEFAULT_DESCRIPTION_ZH =
  'HEX//64 免费六爻在线排盘工具：支持摇币、电脑、手动、卦名、数字、时间、汉字七种起卦方式，自动纳甲装卦，排出六亲、六神、世应、伏神、卦身、旬空、神煞与四柱，附周易卦辞爻辞。开源无广告，无需注册，本地计算，可一键复制排盘交给 AI 解卦。'

const DEFAULT_DESCRIPTION_EN =
  'Free, open-source online Liu Yao (Wen Wang Gua / I Ching) charting tool: 7 casting modes, Jing Fang Eight Palaces, Najia, Six Relations, Six Spirits, Shi/Ying, Fu Shen, and AI export.'

function guaMetadata(kingWenNumber: number, locale: Locale): { title: string; description: string } {
  const { record, state, classic, fuShen, palaceElement } = guaProfile(kingWenNumber)
  if (locale === 'en') {
    const enName = hexagramEnFullName(kingWenNumber)
    const fuShenNote = fuShen.length > 0
      ? `Hidden Spirit (Fu Shen): ${fuShen.map((entry) => SIX_RELATION_EN[entry.relation]).join(', ')}`
      : 'all five Six Relations present'
    return {
      title: `Hexagram ${kingWenNumber}: ${enName} (${record.chineseName}) Najia Chart & Zhouyi - HEX//64`,
      description: `I Ching Hexagram ${kingWenNumber} ${enName} (${record.chineseName}): ${palaceRankLabel(state, 'en')} (${ELEMENT_EN[palaceElement]} element), ${fuShenNote}. Full Najia stems & branches, Shi/Ying, Cuo/Zong/Hu hexagrams, and original Zhouyi text.`,
    }
  }
  const statement = classic.statement.length > 28 ? `${classic.statement.slice(0, 27)}…` : classic.statement
  const fuShenNote = fuShen.length > 0
    ? `含${fuShen.map((entry) => entry.relation).join('、')}伏神`
    : '五类六亲俱全无伏神'
  return {
    title: `${record.chineseName}（${record.shortName}卦）卦辞爻辞与纳甲装卦 - 周易第${kingWenNumber}卦 - HEX//64`,
    description: `《周易》第${kingWenNumber}卦${record.chineseName}：卦辞「${statement}」及六爻爻辞原文。京房八宫属${palaceRankLabel(state)}，${fuShenNote}，附纳甲装卦表、世应、六亲、错综互卦与在线排盘入口。`,
  }
}

function guideMetadata(slug: string, locale: Locale): { title: string; description: string } {
  const article = guideBySlug(slug, locale)!
  return {
    title: `${article.seoTitle} - HEX//64`,
    description: article.description,
  }
}

export function routeMetadata(pathname: string): { title: string; description: string } {
  const path = normalizePagePath(pathname)
  const locale = localeFromPath(path)
  const basePath = stripLocalePrefix(path)

  const kingWenNumber = guaNumberFromPath(basePath)
  if (kingWenNumber !== null) return guaMetadata(kingWenNumber, locale)

  const slug = guideSlugFromPath(basePath)
  if (slug !== null) return guideMetadata(slug, locale)

  if (!APP_ROUTES.includes(path)) {
    if (locale === 'en') {
      return {
        title: 'Page Not Found - HEX//64',
        description: 'The requested page could not be found. Return to the HEX//64 free online Liu Yao charting tool, browse the English guides, or inspect all 64 hexagrams.',
      }
    }
    return {
      title: '页面不存在 - HEX//64',
      description: '找不到请求的页面，可以回到 HEX//64 免费在线六爻排盘首页起卦，或浏览六爻指南与京房八宫六十四卦纳甲参考。',
    }
  }

  if (locale === 'en') {
    switch (basePath) {
      case '/result':
        return {
          title: 'Liu Yao Chart Result - HEX//64',
          description: 'View your locally generated HEX//64 Liu Yao chart with Primary and Transformed hexagrams, moving-line transformations, Najia stems & branches, Six Relations, Six Spirits, Shi/Ying, Fu Shen, Xun Kong, Shen Sha, and Zhouyi text.',
        }
      case '/settings':
        return {
          title: 'Settings - HEX//64 Liu Yao Charting',
          description: 'Configure HEX//64 casting timezone, interface language, font size, clear typeface, animations, CRT screen effects, sound, and plain-text / AI prompt copy formatting — all saved locally in your browser.',
        }
      case '/history':
        return {
          title: 'Reading History - HEX//64 Liu Yao Charting',
          description: 'Browse, annotate, and manage your locally stored HEX//64 Liu Yao charts with questions, interpretations, outcome logs, and JSON backup export or import.',
        }
      case '/ai-guide':
        return {
          title: 'Interpret Liu Yao Charts with AI: ChatGPT & Agent Skill Guide - HEX//64',
          description: 'Step-by-step guide to installing the open-source Liu Yao interpreter Skill in ChatGPT, Claude Code, Codex, and OpenCode, and copying verified HEX//64 charts for accurate AI readings.',
        }
      case GUIDE_INDEX_PATH:
        return {
          title: 'Liu Yao Guides: Coin Toss, Najia Charting, Reading Basics & AI - HEX//64',
          description: 'Practical English reference for Liu Yao (Wen Wang Gua): three-coin casting, Meihua number & time formulas, Jing Fang Eight Palaces, Najia tables, Six Relations, Fu Shen, Six Spirits, Xun Kong, and AI prompts.',
        }
      case GUA_INDEX_PATH:
        return {
          title: '64 I Ching Hexagrams: Jing Fang Eight Palaces & Najia Tables - HEX//64',
          description: 'Explore all 64 I Ching hexagrams organized by Jing Fang’s Eight Palaces, from Pure Head to Returning Soul, each with Najia stems & branches, Shi/Ying, Six Relations, Hidden Spirits, and Zhouyi text.',
        }
      case '/about':
        return {
          title: 'About HEX//64: Free, Open-Source Online Liu Yao Charting Rules',
          description: 'Learn how HEX//64 computes all 7 casting methods, Jing Fang Eight Palaces & Najia engine, 24 Solar Terms & Late Zi calendar rules, Six Spirits, Shen Sha schools, and local-first privacy under the MIT license.',
        }
      default:
        return {
          title: 'Liu Yao Charting (I Ching / Wen Wang Gua) | Free, Open-Source - HEX//64',
          description: DEFAULT_DESCRIPTION_EN,
        }
    }
  }

  switch (basePath) {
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
        description: DEFAULT_DESCRIPTION_ZH,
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

function publisherRef(locale: Locale) {
  return {
    '@type': 'Organization',
    name: locale === 'en' ? 'HEX//64 Liu Yao Charting' : 'HEX//64 六爻排盘',
    url: locale === 'en' ? EN_HOME_URL : CANONICAL_URL,
  }
}

function baseGraphForEnglish(): Record<string, unknown>[] {
  const homeMeta = routeMetadata('/en')
  return [
    {
      '@type': 'WebPage',
      '@id': `${EN_HOME_URL}#webpage`,
      url: EN_HOME_URL,
      name: homeMeta.title,
      description: homeMeta.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${EN_HOME_URL}#website` },
      mainEntity: { '@id': `${EN_HOME_URL}#app` },
      primaryImageOfPage: { '@id': `${EN_HOME_URL}#primaryimage` },
    },
    {
      '@type': 'ImageObject',
      '@id': `${EN_HOME_URL}#primaryimage`,
      url: 'https://liuyao.lemontea.xyz/og-liuyao.png',
      contentUrl: 'https://liuyao.lemontea.xyz/og-liuyao.png',
      width: 1200,
      height: 630,
      caption: 'HEX//64 Free Online Liu Yao (I Ching) Charting',
    },
    {
      '@type': 'WebSite',
      '@id': `${EN_HOME_URL}#website`,
      url: EN_HOME_URL,
      name: 'HEX//64 Liu Yao Charting',
      alternateName: ['HEX//64', 'Online Liu Yao Charting', 'Wen Wang Gua Calculator'],
      description: 'Free, open-source online Liu Yao (Wen Wang Gua / I Ching) Najia charting tool. Client-side calculation with no ads or registration.',
      inLanguage: 'en',
    },
    {
      '@type': 'WebApplication',
      '@id': `${EN_HOME_URL}#app`,
      url: EN_HOME_URL,
      name: 'HEX//64 Liu Yao Charting',
      image: { '@id': `${EN_HOME_URL}#primaryimage` },
      mainEntityOfPage: { '@id': `${EN_HOME_URL}#webpage` },
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      inLanguage: 'en',
      isAccessibleForFree: true,
      license: 'https://opensource.org/license/mit/',
      sameAs: 'https://github.com/lemonteaau/binary-liuyao',
      description: DEFAULT_DESCRIPTION_EN,
      featureList: [
        'MIT open-source and self-hostable',
        'Ad-free with no popups or account required',
        '7 I Ching / Liu Yao casting modes',
        'Jing Fang Eight Palaces, Najia stems & branches, Six Relations, Six Spirits, Shi/Ying',
        'Hidden Spirits (Fu Shen), Hexagram Body (Gua Shen), Empty Branches (Xun Kong), Shen Sha & Four Pillars',
        '100% local client-side computation',
        'Plain-text AI export, shareable PNG image & private fragment links',
      ],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      isPartOf: {
        '@id': `${EN_HOME_URL}#website`,
      },
    },
  ]
}

function extraGraphNodesForRoute(pathname: string, metadata: { title: string; description: string }): Record<string, unknown>[] {
  const path = normalizePagePath(pathname)
  const locale = localeFromPath(path)
  const basePath = stripLocalePrefix(path)
  const canonical = canonicalUrl(path)
  const homeUrl = locale === 'en' ? EN_HOME_URL : CANONICAL_URL
  const inLanguage = locale === 'en' ? 'en' : 'zh-CN'
  const imageRef = { '@id': `${homeUrl}#primaryimage` }
  const websiteRef = { '@id': `${homeUrl}#website` }
  const appRef = { '@id': `${homeUrl}#app` }
  const publisher = publisherRef(locale)
  const homeName = locale === 'en' ? 'Home' : '首页'
  const guideHubName = locale === 'en' ? 'Liu Yao Guides' : '六爻指南'
  const guaHubName = locale === 'en' ? '64 Hexagrams' : '六十四卦'

  if (basePath === '/') {
    return [buildFaqNode(`${homeUrl}#faq`, locale === 'en' ? HOMEPAGE_FAQ_ITEMS_EN : HOMEPAGE_FAQ_ITEMS)]
  }

  const slug = guideSlugFromPath(basePath)
  if (slug !== null) {
    const article = guideBySlug(slug, locale)!
    const cluster = clusterById(article.cluster, locale)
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
        inLanguage,
        author: publisher,
        publisher,
        isPartOf: websiteRef,
        about: appRef,
        mainEntityOfPage: canonical,
        image: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: homeName, url: homeUrl },
        { name: guideHubName, url: canonicalUrl(localizePath(GUIDE_INDEX_PATH, locale)) },
        { name: article.title, url: canonical },
      ]),
    ]
    if (article.faqs.length > 0) {
      nodes.push(buildFaqNode(`${canonical}#faq`, article.faqs))
    }
    return nodes
  }

  const kingWenNumber = guaNumberFromPath(basePath)
  if (kingWenNumber !== null) {
    const { record, state } = guaProfile(kingWenNumber)
    const headline = locale === 'en'
      ? `Hexagram ${kingWenNumber}: ${hexagramEnFullName(kingWenNumber)} (${record.chineseName}) Najia Chart & Zhouyi`
      : `${record.chineseName}（${record.shortName}卦）卦辞爻辞与纳甲装卦`
    const articleSection = locale === 'en' ? palaceLabelEn(state.palace) : `${state.palace}八卦`
    const crumbName = locale === 'en'
      ? `Hexagram ${kingWenNumber} ${hexagramEnFullName(kingWenNumber)}`
      : `第${kingWenNumber}卦 ${record.chineseName}`
    return [
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        url: canonical,
        headline,
        name: metadata.title,
        description: metadata.description,
        articleSection,
        datePublished: '2026-09-27',
        dateModified: routeLastmod(path),
        inLanguage,
        author: publisher,
        publisher,
        isPartOf: websiteRef,
        about: appRef,
        mainEntityOfPage: canonical,
        image: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: homeName, url: homeUrl },
        { name: guaHubName, url: canonicalUrl(localizePath(GUA_INDEX_PATH, locale)) },
        { name: crumbName, url: canonical },
      ]),
      buildFaqNode(`${canonical}#faq`, guaFaqItems(kingWenNumber, locale)),
    ]
  }

  if (basePath === GUIDE_INDEX_PATH) {
    return [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage,
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: homeName, url: homeUrl },
        { name: guideHubName, url: canonical },
      ]),
    ]
  }

  if (basePath === GUA_INDEX_PATH) {
    return [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage,
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: homeName, url: homeUrl },
        { name: guaHubName, url: canonical },
      ]),
    ]
  }

  if (basePath === '/ai-guide') {
    const howToSteps = locale === 'en'
      ? [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Install the Liu Yao Interpreter Skill',
            text: 'Download the open-source Skill ZIP archive and upload it in ChatGPT Plugins → Skills, or copy the one-line install prompt for Codex, Claude Code, or OpenCode.',
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Enable auto-appended AI instructions',
            text: 'Click the one-click setup button on the AI Guide page or toggle Append AI Instruction in Settings.',
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Cast a hexagram and copy the full plain-text chart',
            text: 'Use any of the 7 casting methods in HEX//64, then click Copy Chart on the result page for complete Four Pillars, Najia, Six Relations, Six Spirits, Fu Shen, and moving lines.',
          },
          {
            '@type': 'HowToStep',
            position: 4,
            name: 'Paste the chart and state your concrete question',
            text: 'Paste the chart into your AI chat, add who is asking, the concrete situation, desired outcome, and timeframe, and send.',
          },
        ]
      : [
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
        ]
    return [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage,
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      {
        '@type': 'HowTo',
        '@id': `${canonical}#howto`,
        name: locale === 'en' ? 'How to Interpret a Liu Yao Chart with AI' : '用 AI 解读六爻排盘',
        description: metadata.description,
        inLanguage,
        step: howToSteps,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: homeName, url: homeUrl },
        { name: locale === 'en' ? 'AI Guide' : 'AI 解卦教程', url: canonical },
      ]),
    ]
  }

  if (basePath === '/about') {
    return [
      {
        '@type': 'AboutPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage,
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
      buildBreadcrumbNode(`${canonical}#breadcrumb`, [
        { name: homeName, url: homeUrl },
        { name: locale === 'en' ? 'About HEX//64' : '关于 HEX//64', url: canonical },
      ]),
    ]
  }

  if (canonical !== homeUrl) {
    return [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage,
        isPartOf: websiteRef,
        about: appRef,
        primaryImageOfPage: imageRef,
      },
    ]
  }

  return []
}

const BASE_GRAPH_IDS_ZH = new Set([
  `${CANONICAL_URL}#webpage`,
  `${CANONICAL_URL}#primaryimage`,
  `${CANONICAL_URL}#website`,
  `${CANONICAL_URL}#app`,
])

function buildBaseGraphZh(): Record<string, unknown>[] {
  const homeMeta = routeMetadata('/')
  return [
    {
      '@type': 'WebPage',
      '@id': `${CANONICAL_URL}#webpage`,
      url: CANONICAL_URL,
      name: homeMeta.title,
      description: homeMeta.description,
      inLanguage: 'zh-CN',
      isPartOf: { '@id': `${CANONICAL_URL}#website` },
      mainEntity: { '@id': `${CANONICAL_URL}#app` },
      primaryImageOfPage: { '@id': `${CANONICAL_URL}#primaryimage` },
    },
    {
      '@type': 'ImageObject',
      '@id': `${CANONICAL_URL}#primaryimage`,
      url: 'https://liuyao.lemontea.xyz/og-liuyao.png',
      contentUrl: 'https://liuyao.lemontea.xyz/og-liuyao.png',
      width: 1200,
      height: 630,
      caption: 'HEX//64 免费在线六爻排盘',
    },
    {
      '@type': 'WebSite',
      '@id': `${CANONICAL_URL}#website`,
      url: CANONICAL_URL,
      name: 'HEX//64 六爻排盘',
      alternateName: ['HEX//64', '在线六爻排盘'],
      description: '免费在线六爻排盘与纳甲装卦工具，开源无广告，无需下载注册，排盘本地计算',
      inLanguage: 'zh-CN',
    },
    {
      '@type': 'WebApplication',
      '@id': `${CANONICAL_URL}#app`,
      url: CANONICAL_URL,
      name: 'HEX//64 六爻排盘',
      image: { '@id': `${CANONICAL_URL}#primaryimage` },
      mainEntityOfPage: { '@id': `${CANONICAL_URL}#webpage` },
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      inLanguage: 'zh-CN',
      isAccessibleForFree: true,
      license: 'https://opensource.org/license/mit/',
      sameAs: 'https://github.com/lemonteaau/binary-liuyao',
      description: '免费在线六爻排盘工具。支持摇币、电脑、手动、卦名、数字、时间和汉字起卦，自动纳甲装卦，生成六亲、六神、世应、伏神、卦身、神煞与四柱。开源无广告，无需下载注册，排盘在浏览器本地计算；采用 MIT 许可证，支持自行部署。',
      featureList: [
        'MIT 开源，源码公开，可自行部署',
        '无广告、无弹窗',
        '无需下载安装、无需注册，手机电脑浏览器直接打开',
        '七种起卦方式',
        '纳甲、六亲、六神与世应排盘',
        '伏神、卦身、神煞与四柱',
        '浏览器本地计算',
        '排盘文本、图片与链接分享',
      ],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'CNY',
      },
      isPartOf: {
        '@id': `${CANONICAL_URL}#website`,
      },
    },
  ]
}

function upsertAlternateLink(document: Document, hreflang: string, href: string): void {
  let link = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`)
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'alternate')
    link.setAttribute('hreflang', hreflang)
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical?.parentNode) {
      canonical.parentNode.insertBefore(link, canonical.nextSibling)
    } else {
      document.head.appendChild(link)
    }
  }
  link.setAttribute('href', href)
}

/** Update only the document head; never include reading inputs or URL parameters. */
export function updatePageMetadata(pathname: string, document: Document = window.document): void {
  const locale = localeFromPath(normalizePagePath(pathname))
  const metadata = routeMetadata(pathname)
  const canonical = canonicalUrl(pathname)
  const alternates = alternateUrls(pathname)

  document.documentElement.lang = locale === 'en' ? 'en' : 'zh-CN'
  document.title = metadata.title

  const tags: Record<string, string> = {
    'meta[name="description"]': metadata.description,
    'meta[name="robots"]': robotsContent(pathname),
    'meta[property="og:locale"]': locale === 'en' ? 'en_US' : 'zh_CN',
    'meta[property="og:url"]': canonical,
    'meta[property="og:title"]': metadata.title,
    'meta[property="og:description"]': metadata.description,
    'meta[name="twitter:title"]': metadata.title,
    'meta[name="twitter:description"]': metadata.description,
  }

  for (const [selector, content] of Object.entries(tags)) {
    document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content)
  }

  document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', canonical)
  upsertAlternateLink(document, 'zh-CN', alternates.zh)
  upsertAlternateLink(document, 'en', alternates.en)
  upsertAlternateLink(document, 'x-default', alternates.xDefault)

  const script = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
  if (script?.textContent) {
    const schema = JSON.parse(script.textContent)
    let baseGraph: Array<Record<string, unknown>>
    if (locale === 'en') {
      baseGraph = baseGraphForEnglish()
    } else {
      const existing = Array.isArray(schema['@graph'])
        ? (schema['@graph'] as Array<Record<string, unknown>>).filter(
            (node) => typeof node['@id'] === 'string' && BASE_GRAPH_IDS_ZH.has(node['@id']),
          )
        : []
      baseGraph = existing.length === BASE_GRAPH_IDS_ZH.size ? existing : buildBaseGraphZh()
    }
    schema['@graph'] = [...baseGraph, ...extraGraphNodesForRoute(pathname, metadata)]
    script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c')
  }
}
