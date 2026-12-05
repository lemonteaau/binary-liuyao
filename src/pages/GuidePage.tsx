import { Link, useParams } from 'react-router-dom'
import {
  GUIDE_ARTICLES,
  GUIDE_INDEX_PATH,
  clusterById,
  guideBySlug,
  guideClustersFor,
  guidePath,
  guidesByCluster,
  type GuideArticle,
} from '@/data/guides'
import { trackEvent } from '@/lib/analytics'
import { GUA_INDEX_PATH, guaPath, guaProfile } from '@/lib/gua'
import { hexagramDisplayName } from '@/lib/gua-en'
import { localizePath, useLocale } from '@/lib/i18n'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function GuideIndexPage() {
  const locale = useLocale()
  const isEn = locale === 'en'
  const clusters = guideClustersFor(locale)
  const homePath = localizePath('/', locale)
  const guaIndexPath = localizePath(GUA_INDEX_PATH, locale)
  const aiGuidePath = localizePath('/ai-guide', locale)

  return (
    <article className="guide-page pt-6 text-base leading-relaxed">
      <header className="mb-6">
        <p className="gua-kicker">{isEn ? 'LIUYAO GUIDES · WEN WANG GUA REFERENCE' : 'LIUYAO GUIDES · 六爻排盘知识库'}</p>
        <h1 className="text-2xl font-bold tracking-[0.2em]">
          {isEn ? 'Liu Yao Guides' : '六爻指南'}
        </h1>
        <p className="mt-2 max-w-3xl text-fog">
          {isEn
            ? 'Practical references covering casting methods, Jing Fang Eight Palaces & Najia charting, reading basics, and AI-assisted workflows. Every table and formula matches the HEX//64 engine directly.'
            : '围绕起卦方法、京房八宫纳甲装卦、排盘阅读入门与 AI 辅助解卦四个主题整理实用指南。所有规则均与 HEX//64 排盘引擎一致，适合查规则、核对手排或配合在线排盘使用。'}
        </p>
      </header>

      {clusters.map((cluster) => {
        const articles = guidesByCluster(cluster.id, locale)
        if (articles.length === 0) return null
        return (
          <section key={cluster.id} className="panel mb-5 p-4 sm:p-5" aria-labelledby={`cluster-${cluster.id}`}>
            <span className="panel-tag">{cluster.kicker}</span>
            <h2 id={`cluster-${cluster.id}`} className="text-lg font-bold tracking-[0.16em] text-ink">
              {cluster.name}
            </h2>
            <p className="mt-1 text-[0.9375rem] text-fog">{cluster.summary}</p>
            <ul className="guide-card-list mt-4">
              {articles.map((article) => (
                <li key={article.slug}>
                  <Link to={guidePath(article.slug, locale)} className="guide-card">
                    <span className="guide-card-title">{article.title}</span>
                    <span className="guide-card-desc">{article.description}</span>
                    <span className="guide-card-meta">
                      {isEn
                        ? `${article.readingMinutes} min read · Updated ${article.updatedAt}`
                        : `约 ${article.readingMinutes} 分钟 · 更新于 ${article.updatedAt}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      <section className="panel mt-6 p-4 sm:p-5" aria-labelledby="guide-hub-tools">
        <span className="panel-tag">{isEn ? 'Tools & Reference' : '工具与参考'}</span>
        <h2 id="guide-hub-tools" className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn ? 'Companion Online Tools' : '配套在线工具'}
        </h2>
        <p className="mt-2 text-fog">
          {isEn
            ? 'Ready to put the rules into practice? Cast a live hexagram, browse all 64 static Najia tables, or set up your AI reading workflow:'
            : '看完规则后可以直接在线起卦、查阅六十四卦纳甲表，或按图文教程配置 AI 解卦工作流：'}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to={homePath} className="btn btn-primary">
            {isEn ? 'Open Liu Yao Charting' : '打开在线六爻排盘'}
          </Link>
          <Link to={guaIndexPath} className="btn">
            {isEn ? 'Browse 64 Hexagrams' : '浏览六十四卦八宫表'}
          </Link>
          <Link to={aiGuidePath} className="btn">
            {isEn ? 'AI Reading Guide' : 'AI 解卦图文教程'}
          </Link>
        </div>
      </section>
    </article>
  )
}

export function GuideDetailPage() {
  const locale = useLocale()
  const { slug = '' } = useParams()
  const article = guideBySlug(slug.toLowerCase(), locale)
  if (!article) return <NotFoundPage />
  return <GuideDetail article={article} />
}

function GuideDetail({ article }: { article: GuideArticle }) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const cluster = clusterById(article.cluster, locale)
  const relatedArticles = article.relatedSlugs
    .map((slug) => guideBySlug(slug, locale))
    .filter((item): item is GuideArticle => Boolean(item))
  const relatedGuaRecords = article.relatedGua.map((num) => guaProfile(num).record)
  const homePath = localizePath('/', locale)
  const guideIndexPath = localizePath(GUIDE_INDEX_PATH, locale)
  const guaIndexPath = localizePath(GUA_INDEX_PATH, locale)

  return (
    <article className="guide-page pt-6 text-base leading-relaxed">
      <nav aria-label={isEn ? 'Breadcrumb' : '页面位置'} className="mb-4 text-[0.875rem] tracking-[0.12em] text-fog">
        <Link to={homePath} className="text-fog underline underline-offset-4 hover:text-signal">
          {isEn ? 'Home' : '首页'}
        </Link>
        {' / '}
        <Link to={guideIndexPath} className="text-fog underline underline-offset-4 hover:text-signal">
          {isEn ? 'Liu Yao Guides' : '六爻指南'}
        </Link>
        {' / '}
        <span>{cluster.name}</span>
      </nav>

      <header className="mb-6">
        <p className="gua-kicker">{isEn ? cluster.kicker : `${cluster.kicker} · ${cluster.name}`}</p>
        <h1 className="text-2xl leading-snug font-bold tracking-[0.08em] text-ink">
          {article.title}
        </h1>
        <p className="mt-2 text-[0.875rem] tracking-[0.08em] text-fog">
          {isEn ? (
            <>
              {article.readingMinutes} min read · Updated <time dateTime={article.updatedAt}>{article.updatedAt}</time>
            </>
          ) : (
            <>
              约 {article.readingMinutes} 分钟阅读 · 更新于 <time dateTime={article.updatedAt}>{article.updatedAt}</time>
            </>
          )}
        </p>
      </header>

      <section className="panel guide-answer mb-6 p-4 sm:p-5" aria-labelledby="guide-quick-answer">
        <span className="panel-tag">{isEn ? 'Quick Answer' : '快速结论'}</span>
        <h2 id="guide-quick-answer" className="sr-only">{isEn ? 'Summary' : '直接答案'}</h2>
        <p className="text-ink">{article.quickAnswer}</p>
      </section>

      {article.sections.map((section) => (
        <section key={section.id} className="panel mb-5 p-4 sm:p-5" aria-labelledby={`sec-${section.id}`}>
          <h2 id={`sec-${section.id}`} className="text-lg font-bold tracking-[0.12em] text-ink">
            {section.heading}
          </h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index} className="mt-3 text-fog">
              {paragraph}
            </p>
          ))}
          {section.bullets && section.bullets.length > 0 && (
            <ul className="guide-bullets mt-3">
              {section.bullets.map((bullet, index) => (
                <li key={index}>{bullet}</li>
              ))}
            </ul>
          )}
          {section.table && (
            <div className="gua-table-wrap">
              <table className="gua-table">
                <thead>
                  <tr>
                    {section.table.headers.map((header) => (
                      <th key={header} scope="col">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        cellIndex === 0
                          ? <th key={cellIndex} scope="row">{cell}</th>
                          : <td key={cellIndex}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {section.note && (
            <p className="guide-note mt-3 text-[0.9375rem] text-fog">
              {section.note}
            </p>
          )}
        </section>
      ))}

      {relatedGuaRecords.length > 0 && (
        <section className="panel mb-5 p-4 sm:p-5" aria-labelledby="guide-related-gua">
          <span className="panel-tag">{isEn ? 'Examples' : '对照卦例'}</span>
          <h2 id="guide-related-gua" className="text-lg font-bold tracking-[0.12em] text-ink">
            {isEn ? 'Related 64-Hexagram Static References' : '相关六十四卦静态参考'}
          </h2>
          <p className="mt-2 text-[0.9375rem] text-fog">
            {isEn
              ? 'Open any hexagram below to verify its full Najia table, Shi/Ying lines, Hidden Spirits, and classical Zhouyi text:'
              : '点击下方卦例，可直接核对完整纳甲装卦表、世应位置、伏神与《周易》原文：'}
          </p>
          <ul className="guide-gua-chips mt-3">
            {relatedGuaRecords.map((record) => (
              <li key={record.kingWenNumber}>
                <Link to={guaPath(record.kingWenNumber, locale)} className="text-signal underline underline-offset-4">
                  {isEn
                    ? `#${record.kingWenNumber} · ${hexagramDisplayName(record, 'en', true)}`
                    : `第 ${record.kingWenNumber} 卦 · ${record.chineseName}`}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {article.faqs.length > 0 && (
        <section className="panel mb-5 p-4 sm:p-5" aria-labelledby="guide-faq-title">
          <span className="panel-tag">{isEn ? 'FAQ' : '常见问题'}</span>
          <h2 id="guide-faq-title" className="text-lg font-bold tracking-[0.12em] text-ink">
            {isEn ? 'Frequently Asked Questions' : '相关问题解答'}
          </h2>
          <div className="homepage-guide-faq mt-2">
            {article.faqs.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p className="text-fog">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="panel guide-cta mb-6 p-4 sm:p-5" aria-labelledby="guide-cta-title">
        <span className="panel-tag">{isEn ? 'Try It Now' : '立即使用'}</span>
        <h2 id="guide-cta-title" className="text-lg font-bold tracking-[0.12em] text-ink">
          {article.cta.title}
        </h2>
        <p className="mt-2 text-fog">{article.cta.description}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to={localizePath(article.cta.primaryTo, locale)}
            state={article.cta.initialMode ? { initialMode: article.cta.initialMode } : undefined}
            className="btn btn-primary"
            onClick={() => trackEvent('点击指南起卦入口', { 文章: article.slug, 目标: article.cta.primaryTo })}
          >
            {article.cta.primaryLabel}
          </Link>
          {article.cta.secondaryLabel && article.cta.secondaryTo && (
            <Link to={localizePath(article.cta.secondaryTo, locale)} className="btn">
              {article.cta.secondaryLabel}
            </Link>
          )}
        </div>
      </section>

      {relatedArticles.length > 0 && (
        <section className="panel mb-5 p-4 sm:p-5" aria-labelledby="guide-related-articles">
          <span className="panel-tag">{isEn ? 'Further Reading' : '延伸阅读'}</span>
          <h2 id="guide-related-articles" className="text-lg font-bold tracking-[0.12em] text-ink">
            {isEn ? 'Related Guides' : '相关指南'}
          </h2>
          <ul className="guide-related-links mt-3">
            {relatedArticles.map((related) => (
              <li key={related.slug}>
                <Link to={guidePath(related.slug, locale)} className="text-signal underline underline-offset-4">
                  {related.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label={isEn ? 'Guide navigation' : '指南导航'} className="gua-pager">
        <Link to={guideIndexPath}>{isEn ? '← All Guides' : '← 返回六爻指南'}</Link>
        <Link to={guaIndexPath}>{isEn ? '64 Hexagrams' : '六十四卦'}</Link>
        <Link to={homePath}>{isEn ? 'Start Casting →' : '开始起卦 →'}</Link>
      </nav>
    </article>
  )
}

export { GUIDE_ARTICLES }
