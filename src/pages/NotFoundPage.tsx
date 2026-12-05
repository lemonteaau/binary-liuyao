import { Link, useLocation } from 'react-router-dom'
import { GUIDE_INDEX_PATH } from '@/data/guides'
import { GUA_INDEX_PATH } from '@/lib/gua'
import { localizePath, stripLocalePrefix, useLocale } from '@/lib/i18n'

/** Rendered in place for unknown paths; the address bar is left untouched. */
export function NotFoundPage() {
  const { pathname } = useLocation()
  const locale = useLocale()
  const isEn = locale === 'en'
  const basePath = stripLocalePrefix(pathname).toLowerCase()
  const isGuaPath = basePath.startsWith(`${GUA_INDEX_PATH}/`)
  const isGuidePath = basePath.startsWith(`${GUIDE_INDEX_PATH}/`)
  const guaBase = localizePath(GUA_INDEX_PATH, locale)
  const guideBase = localizePath(GUIDE_INDEX_PATH, locale)
  const homePath = localizePath('/', locale)

  return (
    <div className="pt-6">
      <h1 className="mb-2 text-2xl font-bold tracking-[0.2em]">
        {isEn ? 'Page Not Found' : '页面不存在'}
      </h1>
      <p className="mb-6 text-[0.9375rem] leading-relaxed text-fog">
        {isEn
          ? 'This address could not be found — the link may be mistyped or the page may have moved.'
          : '找不到这个地址，可能是链接有误，或页面已经移除。'}
      </p>

      <section className="panel p-4 sm:p-5">
        <span className="panel-tag">404</span>
        {isGuaPath && (
          <p className="mb-3 text-base leading-relaxed text-fog">
            {isEn ? (
              <>
                Hexagram numbers must be 1–64, such as{' '}
                <Link to={`${guaBase}/1`} className="text-signal">{guaBase}/1</Link>.
              </>
            ) : (
              <>
                卦号应为 1–64，如 <Link to={`${guaBase}/1`} className="text-signal">{guaBase}/1</Link>。
              </>
            )}
          </p>
        )}
        {isGuidePath && (
          <p className="mb-3 text-base leading-relaxed text-fog">
            {isEn ? (
              <>
                That guide was not found. Browse all articles in{' '}
                <Link to={guideBase} className="text-signal">Liu Yao Guides</Link>.
              </>
            ) : (
              <>
                没有找到这篇指南，可以前往 <Link to={guideBase} className="text-signal">六爻指南列表</Link> 查看全部文章。
              </>
            )}
          </p>
        )}
        <ul className="text-base leading-loose">
          <li>
            <Link to={homePath} className="text-signal">
              {isEn ? '→ Back to Casting' : '→ 回到起卦'}
            </Link>
          </li>
          <li>
            <Link to={guideBase} className="text-signal">
              {isEn ? '→ Liu Yao Guides' : '→ 六爻指南'}
            </Link>
          </li>
          <li>
            <Link to={guaBase} className="text-signal">
              {isEn ? '→ 64 Hexagrams' : '→ 六十四卦'}
            </Link>
          </li>
        </ul>
      </section>
    </div>
  )
}
