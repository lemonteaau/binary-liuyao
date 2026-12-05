import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'

// Post-build SEO audit gate: verifies every prerendered page in dist/, metadata
// lengths (preventing Bing short-description warnings), structured data,
// internal links, sitemap parity and llms.txt coverage.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
})

const errors = []
const warnings = []

try {
  const { APP_ROUTES, PUBLIC_ROUTES, canonicalUrl, robotsContent } = await server.ssrLoadModule('/src/lib/seo.ts')
  const { GUIDE_ARTICLES, guidePath } = await server.ssrLoadModule('/src/data/guides.ts')
  const distDir = resolve('dist')
  const validRoutes = new Set(APP_ROUTES)
  const seenTitles = new Map()

  for (const route of APP_ROUTES) {
    const file = resolve(distDir, route === '/' ? 'index.html' : `${route.slice(1)}.html`)
    let html
    try {
      html = await readFile(file, 'utf8')
    } catch {
      errors.push(`Missing built HTML for ${route}: ${file}`)
      continue
    }

    const dom = new JSDOM(html)
    const { document } = dom.window
    const isPublic = PUBLIC_ROUTES.includes(route)

    const title = document.title.trim()
    if (!title) {
      errors.push(`${route}: empty <title>`)
    } else {
      if (seenTitles.has(title)) {
        errors.push(`${route}: duplicate <title> with ${seenTitles.get(title)} ("${title}")`)
      }
      seenTitles.set(title, route)
      if (title.length < 10) warnings.push(`${route}: short title (${title.length} chars)`)
    }

    const description = document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ?? ''
    if (description.length < 55) {
      errors.push(`${route}: meta description too short (${description.length} chars < 55)`)
    } else if (description.length > 170) {
      warnings.push(`${route}: meta description long (${description.length} chars)`)
    }

    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href')
    if (canonical !== canonicalUrl(route)) {
      errors.push(`${route}: canonical "${canonical}" !== "${canonicalUrl(route)}"`)
    }

    const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content')
    if (robots !== robotsContent(route)) {
      errors.push(`${route}: robots "${robots}" !== "${robotsContent(route)}"`)
    }

    const ldScripts = document.querySelectorAll('script[type="application/ld+json"]')
    if (ldScripts.length !== 1) {
      errors.push(`${route}: expected 1 JSON-LD script, found ${ldScripts.length}`)
    } else {
      const schema = JSON.parse(ldScripts[0].textContent || '{}')
      const graph = Array.isArray(schema['@graph']) ? schema['@graph'] : []
      const types = new Set(graph.map((node) => node['@type']))
      const ids = new Set(graph.map((node) => node['@id']))
      if (ids.size !== graph.length) errors.push(`${route}: duplicate @id in JSON-LD @graph`)
      if (route === '/' && !types.has('FAQPage')) errors.push('/: missing FAQPage JSON-LD')
      if (route === '/ai-guide' && (!types.has('HowTo') || !types.has('BreadcrumbList'))) {
        errors.push('/ai-guide: missing HowTo or BreadcrumbList JSON-LD')
      }
      if (route.startsWith('/guide/') && (!types.has('Article') || !types.has('BreadcrumbList'))) {
        errors.push(`${route}: missing Article or BreadcrumbList JSON-LD`)
      }
      if (route.startsWith('/gua/') && (!types.has('Article') || !types.has('BreadcrumbList') || !types.has('FAQPage'))) {
        errors.push(`${route}: missing Article, BreadcrumbList, or FAQPage JSON-LD`)
      }
    }

    if (isPublic) {
      const root = document.getElementById('root')
      if (!root?.hasAttribute('data-prerendered') || !root.innerHTML.trim()) {
        errors.push(`${route}: public page is not prerendered`)
      }
      const h1s = document.querySelectorAll('#root h1')
      if (h1s.length !== 1) {
        errors.push(`${route}: expected 1 <h1>, found ${h1s.length}`)
      }
      if (document.querySelector('noscript')) {
        errors.push(`${route}: prerendered public page still contains <noscript>`)
      }
      for (const anchor of document.querySelectorAll('#root a[href]')) {
        const href = anchor.getAttribute('href') || ''
        if (!href.startsWith('/')) continue
        const targetPath = href.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/'
        if (!validRoutes.has(targetPath)) {
          errors.push(`${route}: broken internal link "${href}"`)
        }
      }
    }

    dom.window.close()
  }

  const sitemap = await readFile(resolve(distDir, 'sitemap.xml'), 'utf8')
  const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  const expectedLocs = PUBLIC_ROUTES.map(canonicalUrl)
  if (JSON.stringify(sitemapLocs) !== JSON.stringify(expectedLocs)) {
    errors.push(`dist/sitemap.xml URLs (${sitemapLocs.length}) do not match PUBLIC_ROUTES (${expectedLocs.length})`)
  }

  const llms = await readFile(resolve(distDir, 'llms.txt'), 'utf8')
  for (const article of GUIDE_ARTICLES) {
    const url = canonicalUrl(guidePath(article.slug))
    if (!llms.includes(url)) {
      errors.push(`dist/llms.txt missing guide URL ${url}`)
    }
  }

  console.log(`SEO audit checked ${APP_ROUTES.length} routes (${PUBLIC_ROUTES.length} public), ${sitemapLocs.length} sitemap URLs.`)
  if (warnings.length > 0) {
    console.warn(`Warnings (${warnings.length}):\n- ${warnings.join('\n- ')}`)
  }
  if (errors.length > 0) {
    console.error(`Errors (${errors.length}):\n- ${errors.join('\n- ')}`)
    process.exitCode = 1
  } else {
    console.log('PASS: All SEO audit checks passed.')
  }
} finally {
  await server.close()
}
