import { Link } from 'react-router-dom'
import { GUIDE_INDEX_PATH, guidePath } from '@/data/guides'
import { GUA_INDEX_PATH } from '@/lib/gua'
import { localizePath, useLocale } from '@/lib/i18n'
import { recordSupportClick } from '@/lib/support-nudge'
import './homepage-guide.css'

const HIGHLIGHTS = [
  {
    title: '七种起卦方式',
    body: '摇币、电脑、手动、卦名、数字、时间与汉字起卦，逐爻摇币或一键完成。',
  },
  {
    title: '完整纳甲装卦',
    body: '本卦、变卦、世应、六亲、六神、伏神、卦身、旬空、神煞与四柱，附周易卦辞爻辞。',
  },
  {
    title: '本地计算 · 无广告',
    body: '起卦内容不上传，无需下载注册，手机和电脑浏览器打开即用。',
  },
]

const HIGHLIGHTS_EN = [
  {
    title: '7 Casting Methods',
    body: 'Three-coin toss, cryptographic random cast, manual lines, by hexagram, numbers, time, or Chinese characters.',
  },
  {
    title: 'Full Najia Charting',
    body: 'Primary & changed hexagrams, Shi/Ying, Six Relations, Six Spirits, Fu Shen, Gua Shen, Xun Kong, Shen Sha, Four Pillars, and Zhouyi texts.',
  },
  {
    title: 'Local-First · Ad-Free',
    body: '100% client-side calculation with no account required, no ads, and open-source MIT code.',
  },
]

const FEATURED_GUIDES = [
  {
    slug: 'coin-divination-rules',
    title: '三枚铜钱摇卦正反面与画卦顺序',
    summary: '老阳老阴、少阳少阴口诀与从初爻到上爻的记录方式。',
  },
  {
    slug: 'najia-charting-table',
    title: '六爻纳甲装卦口诀与干支对照表',
    summary: '八卦内外卦纳干纳支规律、京房八宫世应与六亲排法。',
  },
  {
    slug: 'how-to-read-liuyao-chart',
    title: '六爻排盘结果怎么看',
    summary: '读懂四柱旬空、动爻变卦、回头生克与化进退神标记。',
  },
  {
    slug: 'ai-liuyao-prompt-guide',
    title: '用 AI 辅助解读六爻排盘',
    summary: '导出纯文本排盘、写出清晰问题四要素，配合专用 Skill 分析。',
  },
] as const

const FEATURED_GUIDES_EN = [
  {
    slug: 'coin-divination-rules',
    title: 'Three-Coin I Ching Toss Rules & Line Order',
    summary: '6/7/8/9 values, moving vs. static lines, and recording hexagrams bottom-up.',
  },
  {
    slug: 'najia-charting-table',
    title: 'Najia Stem-Branch Charting Table',
    summary: 'Inner & outer trigram stems and branches, Jing Fang palaces, and Six Relations.',
  },
  {
    slug: 'how-to-read-liuyao-chart',
    title: 'How to Read a Liu Yao Chart',
    summary: 'Four Pillars, Xun Kong emptiness, Back-Generation/Control, and Advancing/Retreating Spirit.',
  },
  {
    slug: 'ai-liuyao-prompt-guide',
    title: 'Interpreting Liu Yao Charts with AI',
    summary: 'Export verified plain-text charts and ask structured questions in ChatGPT, Claude, or DeepSeek.',
  },
] as const

export const HOMEPAGE_FAQ_ITEMS = [
  {
    question: '六爻排盘是免费的吗？',
    answer: '完全免费，没有广告，也不需要注册账号，源码以 MIT 许可证公开在 GitHub。如果它帮到了你，欢迎前往关于页支持作者，帮助本站持续保持免费、无广告的运营。',
  },
  {
    question: '起卦内容会上传到服务器吗？',
    answer: '不会。起卦与排盘都在浏览器本地计算，输入的数字、汉字和卦象不会上传。',
  },
  {
    question: '排盘依据什么规则？',
    answer: '世应按京房八宫，六亲以本宫五行为准，六神按日干起，四柱以节气为界。各起卦方式的算法与神煞流派见关于页。',
  },
  {
    question: '怎样用 AI 解读排盘？',
    answer: '排盘完成后复制完整排盘文本，按 AI 解卦教程安装六爻解读 Skill，再把排盘和问题一起交给 AI 分析。',
  },
] as const

export const HOMEPAGE_FAQ_ITEMS_EN = [
  {
    question: 'Is HEX//64 free to use?',
    answer: 'Yes. It is completely free, ad-free, requires no account, and is open-source under the MIT license on GitHub. If you find it helpful, you can support the author on the About page.',
  },
  {
    question: 'Are my hexagrams or questions uploaded to a server?',
    answer: 'No. All casting and Najia charting runs locally in your browser; your numbers, characters, questions, and hexagrams are never sent to a server.',
  },
  {
    question: 'Which traditional Liu Yao (Wen Wang Gua) rules are used?',
    answer: 'Shi/Ying follows Jing Fang Eight Palaces, Six Relations follow the primary palace element, Six Spirits follow the Day Stem, and Four Pillars follow the 24 Solar Terms with Late Zi hour advancing at 23:00. Full algorithm details are documented on the About page.',
  },
  {
    question: 'How do I interpret a chart with ChatGPT, Claude, or DeepSeek?',
    answer: 'After casting, click Copy Chart for a clean plain-text export, follow the AI Guide to optionally install the open-source Liu Yao Skill, and paste the chart together with your concrete question.',
  },
] as const

/** A short, below-the-fold introduction for first-time visitors on the idle homepage. */
export function HomepageGuide() {
  const locale = useLocale()
  const isEn = locale === 'en'
  const highlights = isEn ? HIGHLIGHTS_EN : HIGHLIGHTS
  const featured = isEn ? FEATURED_GUIDES_EN : FEATURED_GUIDES
  const guideIndexTo = localizePath(GUIDE_INDEX_PATH, locale)
  const guaIndexTo = localizePath(GUA_INDEX_PATH, locale)
  const aiGuideTo = localizePath('/ai-guide', locale)
  const aboutTo = localizePath('/about', locale)
  const supportTo = localizePath('/about?support=1', locale)

  return (
    <section className="homepage-guide" aria-labelledby="homepage-guide-title">
      <h2 id="homepage-guide-title" className="homepage-guide-title">
        {isEn ? 'Free Online Liu Yao (I Ching) Charting' : '免费在线六爻排盘'}
      </h2>
      <p className="homepage-guide-lead">
        {isEn
          ? 'HEX//64 is a free, open-source Wen Wang Gua / Liu Yao charting tool based on Jing Fang’s Eight Palaces and Najia system. Choose a casting method above to generate a complete chart locally — ready to copy as plain text, export as a shareable image, or analyze with AI.'
          : 'HEX//64 是免费开源的六爻在线排盘工具，按京房八宫纳甲法自动装卦。在上方选择起卦方式，即可得到完整的六爻排盘，可复制文本、保存分享图，或交给 AI 解读。'}
      </p>

      <div className="homepage-guide-grid">
        {highlights.map((item) => (
          <div key={item.title} className="homepage-guide-card">
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </div>
        ))}
      </div>

      <h2 className="homepage-guide-title">
        {isEn ? 'Liu Yao Guides & 64 Hexagram Reference' : '六爻入门指南与卦象速查'}
      </h2>
      <div className="homepage-guide-links">
        {featured.map((item) => {
          const to = guidePath(item.slug, locale)
          return (
            <Link key={to} to={to} className="homepage-guide-link-card">
              <span>{item.title}</span>
              <p>{item.summary}</p>
            </Link>
          )
        })}
      </div>
      <p className="homepage-guide-more">
        {isEn ? (
          <>
            Explore all <Link to={guideIndexTo}>Liu Yao Guides</Link>, browse the <Link to={guaIndexTo}>64 Hexagrams Najia Table</Link>, or follow the <Link to={aiGuideTo}>AI Interpretation Guide</Link>.
          </>
        ) : (
          <>
            查看全部<Link to={guideIndexTo}>六爻指南</Link>、按京房八宫浏览<Link to={guaIndexTo}>六十四卦纳甲表</Link>，或前往<Link to={aiGuideTo}>AI 解卦教程</Link>。
          </>
        )}
      </p>

      <h2 className="homepage-guide-title">{isEn ? 'Frequently Asked Questions' : '常见问题'}</h2>
      <div className="homepage-guide-faq">
        {isEn ? (
          <>
            <details>
              <summary>{HOMEPAGE_FAQ_ITEMS_EN[0].question}</summary>
              <p>
                Yes. It is completely free, ad-free, requires no account, and is open-source under the MIT license on{' '}
                <a href="https://github.com/lemonteaau/binary-liuyao" target="_blank" rel="noopener noreferrer">GitHub</a>.{' '}
                If you find it helpful, you can{' '}
                <Link to={supportTo} onClick={() => recordSupportClick('首页问答')}>support the author</Link>
                {' '}to help keep the site free and ad-free.
              </p>
            </details>
            <details>
              <summary>{HOMEPAGE_FAQ_ITEMS_EN[1].question}</summary>
              <p>{HOMEPAGE_FAQ_ITEMS_EN[1].answer}</p>
            </details>
            <details>
              <summary>{HOMEPAGE_FAQ_ITEMS_EN[2].question}</summary>
              <p>
                Shi/Ying follows Jing Fang Eight Palaces, Six Relations follow the primary palace element, Six Spirits follow the Day Stem, and Four Pillars follow the 24 Solar Terms with Late Zi hour advancing at 23:00. Full algorithm details are documented on the{' '}
                <Link to={aboutTo}>About page</Link>.
              </p>
            </details>
            <details>
              <summary>{HOMEPAGE_FAQ_ITEMS_EN[3].question}</summary>
              <p>
                After casting, click Copy Chart for a clean plain-text export, follow the{' '}
                <Link to={aiGuideTo}>AI Guide</Link> to optionally install the open-source Liu Yao Skill, and paste the chart together with your concrete question.
              </p>
            </details>
          </>
        ) : (
          <>
            <details>
              <summary>六爻排盘是免费的吗？</summary>
              <p>
                完全免费，没有广告，也不需要注册账号，源码以 MIT 许可证公开在<a href="https://github.com/lemonteaau/binary-liuyao" target="_blank" rel="noopener noreferrer">GitHub</a>。{''}
                如果它帮到了你，欢迎<Link to={supportTo} onClick={() => recordSupportClick('首页问答')}>打赏作者</Link>，帮助本站持续保持免费、无广告的运营。
              </p>
            </details>
            <details>
              <summary>起卦内容会上传到服务器吗？</summary>
              <p>不会。起卦与排盘都在浏览器本地计算，输入的数字、汉字和卦象不会上传。</p>
            </details>
            <details>
              <summary>排盘依据什么规则？</summary>
              <p>
                世应按京房八宫，六亲以本宫五行为准，六神按日干起，四柱以节气为界。{''}
                各起卦方式的算法与神煞流派见<Link to={aboutTo}>关于页</Link>。
              </p>
            </details>
            <details>
              <summary>怎样用 AI 解读排盘？</summary>
              <p>
                排盘完成后复制完整排盘文本，按<Link to={aiGuideTo}>AI 解卦教程</Link>安装六爻解读 Skill，再把排盘和问题一起交给 AI 分析。
              </p>
            </details>
          </>
        )}
      </div>
    </section>
  )
}
