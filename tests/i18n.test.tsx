// @vitest-environment jsdom

import html from '../index.html?raw'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import { GUIDE_ARTICLES, guidePath } from '@/data/guides'
import { generateChart } from '@/engine'
import { searchHexagrams } from '@/features/hexagram-search/search'
import { DEFAULT_AI_INSTRUCTION_EN, RAW_TEXT_SOURCE_LINE_EN, formatRawText } from '@/formatters/rawText'
import { GUA_NUMBERS } from '@/lib/gua'
import { HEXAGRAM_EN_BY_KING_WEN } from '@/lib/gua-en'
import { localeFromPath, localizePath, stripLocalePrefix, switchLocalePath } from '@/lib/i18n'
import {
  APP_ROUTES,
  CANONICAL_URL,
  EN_HOME_URL,
  PUBLIC_ROUTES,
  alternateUrls,
  canonicalUrl,
  robotsContent,
  routeMetadata,
  updatePageMetadata,
} from '@/lib/seo'
import { buildShareImageModel } from '@/lib/share-image'
import { renderPublicPage } from '../src/prerender'

const parseHtml = () => new DOMParser().parseFromString(html, 'text/html')

beforeEach(() => {
  document.head.innerHTML = parseHtml().head.innerHTML
  document.documentElement.lang = 'zh-CN'
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
  document.head.innerHTML = ''
  document.documentElement.lang = 'zh-CN'
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('URL locale helpers', () => {
  it('derives locale from pathname and maps paths symmetrically', () => {
    expect(localeFromPath('/')).toBe('zh')
    expect(localeFromPath('/gua/13')).toBe('zh')
    expect(localeFromPath('/en')).toBe('en')
    expect(localeFromPath('/en/')).toBe('en')
    expect(localeFromPath('/en/gua/13')).toBe('en')
    expect(localeFromPath('/english')).toBe('zh')

    expect(stripLocalePrefix('/en')).toBe('/')
    expect(stripLocalePrefix('/en/')).toBe('/')
    expect(stripLocalePrefix('/en/gua/13')).toBe('/gua/13')
    expect(stripLocalePrefix('/gua/13')).toBe('/gua/13')

    expect(localizePath('/', 'en')).toBe('/en')
    expect(localizePath('/gua/13', 'en')).toBe('/en/gua/13')
    expect(localizePath('/about?support=1', 'en')).toBe('/en/about?support=1')
    expect(localizePath('/en/gua/13', 'zh')).toBe('/gua/13')
    expect(localizePath('/en', 'zh')).toBe('/')
  })

  it('switches locales while preserving search params and private #hash', () => {
    const hash = '#v=2&s=101010&m=001000&t=1787553757&z=Asia%2FShanghai&i=coin'
    expect(switchLocalePath('/', '', '', 'en')).toBe('/en')
    expect(switchLocalePath('/en', '', '', 'zh')).toBe('/')
    expect(switchLocalePath('/result', '', hash, 'en')).toBe(`/en/result${hash}`)
    expect(switchLocalePath('/en/result', '', hash, 'zh')).toBe(`/result${hash}`)
    expect(switchLocalePath('/about', '?support=1', '#support', 'en')).toBe('/en/about?support=1#support')
    expect(switchLocalePath('/en/gua/13', '', '', 'zh')).toBe('/gua/13')
  })
})

describe('SEO-safe bilingual metadata, hreflang, and prerendering', () => {
  it('never auto-redirects Chinese `/` even when browser prefers English', () => {
    localStorage.setItem('hex64.settings.v1', JSON.stringify({ animation: false }))
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline in test')))
    Object.defineProperty(window.navigator, 'language', { value: 'en-US', configurable: true })

    window.history.replaceState(null, '', '/')
    render(<App />)

    expect(window.location.pathname).toBe('/')
    expect(document.documentElement.lang).toBe('zh-CN')
    expect(screen.getByRole('heading', { level: 1, name: '六爻排盘' })).toBeTruthy()
  })

  it('sets <html lang>, og:locale, canonical, bidirectional hreflang, and JSON-LD inLanguage on paired routes', () => {
    const pairs: Array<[string, string]> = [
      ['/', '/en'],
      ['/about', '/en/about'],
      ['/ai-guide', '/en/ai-guide'],
      ['/guide', '/en/guide'],
      ['/guide/coin-divination-rules', '/en/guide/coin-divination-rules'],
      ['/gua', '/en/gua'],
      ['/gua/13', '/en/gua/13'],
      ['/settings', '/en/settings'],
      ['/result', '/en/result'],
      ['/history', '/en/history'],
    ]

    for (const [zhPath, enPath] of pairs) {
      expect(APP_ROUTES).toContain(zhPath)
      expect(APP_ROUTES).toContain(enPath)

      updatePageMetadata(enPath)
      expect(document.documentElement.lang).toBe('en')
      expect(document.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('en_US')
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonicalUrl(enPath))

      const alts = alternateUrls(enPath)
      expect(alts.zh).toBe(canonicalUrl(zhPath))
      expect(alts.en).toBe(canonicalUrl(enPath))
      expect(alts.xDefault).toBe(canonicalUrl(zhPath))
      expect(document.querySelector('link[rel="alternate"][hreflang="zh-CN"]')?.getAttribute('href')).toBe(alts.zh)
      expect(document.querySelector('link[rel="alternate"][hreflang="en"]')?.getAttribute('href')).toBe(alts.en)
      expect(document.querySelector('link[rel="alternate"][hreflang="x-default"]')?.getAttribute('href')).toBe(alts.xDefault)

      const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)
      const graph = schema['@graph'] as Array<Record<string, unknown>>
      for (const node of graph) {
        if (typeof node.inLanguage === 'string') {
          expect(node.inLanguage).toBe('en')
        }
      }

      updatePageMetadata(zhPath)
      expect(document.documentElement.lang).toBe('zh-CN')
      expect(document.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('zh_CN')
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonicalUrl(zhPath))
      expect(document.querySelector('link[rel="alternate"][hreflang="en"]')?.getAttribute('href')).toBe(alts.en)
    }
  })

  it('gives all 64 hexagrams and all 8 guides unique English metadata >= 55 chars', () => {
    expect(Object.keys(HEXAGRAM_EN_BY_KING_WEN)).toHaveLength(64)
    const titles = new Set<string>()
    for (const route of APP_ROUTES) {
      const meta = routeMetadata(route)
      expect(titles.has(meta.title), `Duplicate title on ${route}: ${meta.title}`).toBe(false)
      titles.add(meta.title)
      expect(meta.description.length, `Short description on ${route}`).toBeGreaterThanOrEqual(55)
    }
    for (const num of GUA_NUMBERS) {
      expect(PUBLIC_ROUTES).toContain(`/en/gua/${num}`)
    }
    for (const article of GUIDE_ARTICLES) {
      expect(PUBLIC_ROUTES).toContain(guidePath(article.slug, 'en'))
    }
    expect(robotsContent('/en/unknown')).toBe('noindex,follow')
    expect(canonicalUrl('/en/unknown')).toBe(EN_HOME_URL)
    expect(canonicalUrl('/unknown')).toBe(CANONICAL_URL)
  })

  it('prerenders complete English HTML without JavaScript and keeps internal links in /en', () => {
    const homeHtml = renderPublicPage('/en')
    expect(homeHtml).toMatch(/<h1[^>]*>Liu Yao Charting<\/h1>/)
    for (const mode of ['Coin Toss', 'Random Cast', 'Manual Lines', 'By Hexagram', 'By Numbers', 'By Time', 'By Characters']) {
      expect(homeHtml).toContain(mode)
    }
    expect(homeHtml).toContain('href="/en/guide"')
    expect(homeHtml).toContain('href="/en/gua"')
    expect(homeHtml).toContain('href="/"')
    expect(homeHtml).toContain('>中文<')

    const guaHtml = renderPublicPage('/en/gua/13')
    expect(guaHtml).toContain('Tong Ren — Fellowship')
    expect(guaHtml).toContain('href="/en/gua"')
    expect(guaHtml).toContain('href="/gua/13"')

    const guideHtml = renderPublicPage('/en/guide/coin-divination-rules')
    expect(guideHtml).toContain('Three-Coin I Ching Toss Rules')
    expect(guideHtml).toContain('href="/en/guide"')
    expect(guideHtml).toContain('href="/guide/coin-divination-rules"')

    const notFoundHtml = renderPublicPage('/en/does-not-exist')
    expect(notFoundHtml).toMatch(/<h1[^>]*>Page Not Found<\/h1>/)
    expect(notFoundHtml).toContain('href="/en"')
  })
})

describe('Manual language switching & English UX', () => {
  it('switches cleanly between `/` and `/en` via footer link and preserves `#hash` on `/result`', async () => {
    localStorage.setItem('hex64.settings.v1', JSON.stringify({ animation: false, timezone: 'Asia/Shanghai' }))
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline in test')))

    const sharedHash = '#v=2&s=101010&m=001000&t=1787553757&z=Asia%2FShanghai&i=coin&r=A1B2C3&o=864'
    window.history.replaceState(null, '', `/result${sharedHash}`)
    render(<App />)
    await waitFor(() => expect(screen.getByText('来自分享链接')).toBeTruthy())

    fireEvent.click(screen.getByRole('link', { name: 'Switch to English interface' }))
    await waitFor(() => expect(window.location.pathname).toBe('/en/result'))
    expect(window.location.hash).toBe(sharedHash)
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByText('From Shared Link')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Copy Chart' })).toBeTruthy()

    fireEvent.click(screen.getByRole('link', { name: '切换到中文界面' }))
    await waitFor(() => expect(window.location.pathname).toBe('/result'))
    expect(window.location.hash).toBe(sharedHash)
    expect(document.documentElement.lang).toBe('zh-CN')
  })

  it('provides a dedicated Language switcher inside Settings', async () => {
    localStorage.setItem('hex64.settings.v1', JSON.stringify({ animation: false }))
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline in test')))

    window.history.replaceState(null, '', '/settings')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '参数配置' })).toBeTruthy()

    fireEvent.click(screen.getByRole('link', { name: 'English' }))
    await waitFor(() => expect(window.location.pathname).toBe('/en/settings'))
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
  })

  it('supports searching 64 hexagrams by English name, Pinyin, Chinese, and King Wen number', () => {
    expect(searchHexagrams('Fellowship').map((h) => h.kingWenNumber)).toContain(13)
    expect(searchHexagrams('Tong Ren').map((h) => h.kingWenNumber)).toContain(13)
    expect(searchHexagrams('tongren').map((h) => h.kingWenNumber)).toContain(13)
    expect(searchHexagrams('13').map((h) => h.kingWenNumber)).toEqual([13])
    expect(searchHexagrams('同人').map((h) => h.kingWenNumber)).toContain(13)
  })

  it('formats neutral English plain-text charts and share image models without auspice judgments', () => {
    const chart = generateChart({
      inputMethod: 'coin',
      rawLines: [6, 9, 8, 8, 7, 8],
      when: new Date('2026-08-24T14:42:37+08:00'),
      timezone: 'Asia/Shanghai',
    })

    const raw = formatRawText(chart, {
      includeAiInstruction: true,
      includeSource: true,
      question: 'Will the release go smoothly?',
      locale: 'en',
    })
    expect(raw).toContain('Question: Will the release go smoothly?')
    expect(raw).toContain('Casting Method: Coin Toss')
    expect(raw).toContain('Back-Control')
    expect(raw).toContain(RAW_TEXT_SOURCE_LINE_EN)
    expect(raw).toContain(DEFAULT_AI_INSTRUCTION_EN)
    expect(raw).not.toMatch(/\b(auspicious|inauspicious|lucky|unlucky)\b/i)

    const model = buildShareImageModel(chart, { sessionId: 'ABC123', ordinal: 864, locale: 'en' })
    expect(model.title).toBe('HEX//64 LIU YAO CHART')
    expect(model.session).toBe('Chart ABC123')
    expect(model.ordinal).toBe('Global Cast #864')
    expect(model.lines[4]?.transform).toBe('Back-Control')
    expect(model.footer).toBe('liuyao.lemontea.xyz/en')
  })
})
