// @vitest-environment jsdom

import html from '../index.html?raw'
import llms from '../public/llms.txt?raw'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import { GUIDE_ARTICLES, GUIDE_INDEX_PATH, guidePath, guideSlugFromPath } from '@/data/guides'
import { APP_ROUTES, PUBLIC_ROUTES, canonicalUrl, robotsContent, routeMetadata, updatePageMetadata } from '@/lib/seo'
import { renderPublicPage } from '../src/prerender'

const parseHtml = () => new DOMParser().parseFromString(html, 'text/html')

beforeEach(() => {
  document.head.innerHTML = parseHtml().head.innerHTML
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
  document.head.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('六爻指南与结构化 SEO', () => {
  it('每篇指南都有合法路径、完整元信息、结构化数据与 llms.txt 收录', () => {
    expect(GUIDE_ARTICLES.length).toBeGreaterThanOrEqual(8)
    const titles = new Set<string>()

    for (const article of GUIDE_ARTICLES) {
      const path = guidePath(article.slug)
      expect(guideSlugFromPath(path)).toBe(article.slug)
      expect(PUBLIC_ROUTES).toContain(path)
      expect(robotsContent(path)).toMatch(/^index,/)
      expect(canonicalUrl(path)).toBe(`https://liuyao.lemontea.xyz${path}`)

      const meta = routeMetadata(path)
      expect(titles.has(meta.title)).toBe(false)
      titles.add(meta.title)
      expect(meta.description.length).toBeGreaterThanOrEqual(55)
      expect(llms).toContain(canonicalUrl(path))

      updatePageMetadata(path)
      const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)
      const types = new Set((schema['@graph'] as Array<Record<string, unknown>>).map((node) => node['@type']))
      expect(types.has('Article')).toBe(true)
      expect(types.has('BreadcrumbList')).toBe(true)
      expect(types.has('FAQPage')).toBe(true)

      const rendered = renderPublicPage(path)
      expect(rendered).toContain(`>${article.title}<`)
      expect(rendered).toContain(article.quickAnswer)
      expect(rendered).toContain('href="/guide"')
      for (const guaNum of article.relatedGua) {
        expect(rendered).toContain(`href="/gua/${guaNum}"`)
      }
      for (const relatedSlug of article.relatedSlugs) {
        expect(rendered).toContain(`href="${guidePath(relatedSlug)}"`)
      }
    }
  })

  it('全部应用路由的 meta description 均满足 Bing 最低长度要求', () => {
    for (const route of APP_ROUTES) {
      const { description } = routeMetadata(route)
      expect(description.length, `${route} description too short`).toBeGreaterThanOrEqual(55)
    }
  })

  it('首页、AI 教程、六十四卦输出对应 JSON-LD 节点', () => {
    const checkTypes = (route: string, expected: string[]) => {
      updatePageMetadata(route)
      const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)
      const types = new Set((schema['@graph'] as Array<Record<string, unknown>>).map((node) => node['@type']))
      for (const type of expected) expect(types.has(type), `${route} missing ${type}`).toBe(true)
    }

    checkTypes('/', ['WebPage', 'WebSite', 'WebApplication', 'FAQPage'])
    checkTypes('/ai-guide', ['WebPage', 'HowTo', 'BreadcrumbList'])
    checkTypes('/guide', ['CollectionPage', 'BreadcrumbList'])
    checkTypes('/gua', ['CollectionPage', 'BreadcrumbList'])
    checkTypes('/gua/13', ['Article', 'BreadcrumbList', 'FAQPage'])
    checkTypes('/about', ['AboutPage', 'BreadcrumbList'])
  })

  it('无效指南路径渲染 404 并标记 noindex', () => {
    const path = `${GUIDE_INDEX_PATH}/does-not-exist`
    expect(guideSlugFromPath(path)).toBeNull()
    expect(robotsContent(path)).toBe('noindex,follow')
    const rendered = renderPublicPage(path)
    expect(rendered).toMatch(/<h1[^>]*>页面不存在<\/h1>/)
    expect(rendered).toContain('没有找到这篇指南')
    expect(rendered).toContain('href="/guide"')
  })

  it('直接访问内容页时不播放启动动画，避免阻塞搜索落地与爬虫', () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline in test')))
    window.history.replaceState(null, '', guidePath('coin-divination-rules'))
    render(<App />)
    expect(screen.queryByRole('button', { name: '系统正在启动，跳过启动动画' })).toBeNull()
    expect(screen.getByRole('heading', { level: 1, name: /三枚铜钱摇卦怎么看正反面/ })).toBeTruthy()
  })

  it('从卦页和指南页的 CTA 可直接带着对应模式或卦象进入起卦页', async () => {
    localStorage.setItem('hex64.settings.v1', JSON.stringify({ animation: false }))
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline in test')))

    window.history.replaceState(null, '', '/gua/13')
    render(<App />)
    fireEvent.click(screen.getByRole('link', { name: '用「天火同人」排盘' }))
    await waitFor(() => expect(window.location.pathname).toBe('/'))
    expect(screen.getByRole('button', { name: /卦名起卦/ }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getAllByText(/天火同人/).length).toBeGreaterThan(0)
    cleanup()

    window.history.replaceState(null, '', guidePath('number-time-hanzi-casting'))
    render(<App />)
    fireEvent.click(screen.getByRole('link', { name: '打开数字起卦' }))
    await waitFor(() => expect(window.location.pathname).toBe('/'))
    expect(screen.getByRole('button', { name: /数字起卦/ }).getAttribute('aria-pressed')).toBe('true')
  })
})
