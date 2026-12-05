import { Link, useParams } from 'react-router-dom'
import { HexLines } from '@/components/HexLines'
import { HexagramClassic } from '@/components/ZhouyiClassics'
import { GUIDE_INDEX_PATH, guidePath } from '@/data/guides'
import { TRIGRAMS, type TrigramKey } from '@/data/trigrams'
import { placementOf } from '@/engine/hexagrams'
import { trackEvent } from '@/lib/analytics'
import { GUA_INDEX_PATH, guaFaqItems, guaNumberFromPath, guaPath, guaProfile, palaceGroups, palaceRankLabel } from '@/lib/gua'
import { hexagramDisplayName, hexagramEnFullName } from '@/lib/gua-en'
import {
  BRANCH_PINYIN,
  ELEMENT_EN,
  HEX_ATTR_EN,
  LINE_NAMES_EN,
  PALACE_RANK_EN,
  PALACE_RANK_SHORT_EN,
  SIX_RELATION_EN,
  STEM_PINYIN,
  TRIGRAM_EN,
  localizePath,
  palaceLabelEn,
  useLocale,
  type Locale,
} from '@/lib/i18n'
import { NotFoundPage } from '@/pages/NotFoundPage'
import type { HexagramRecord, PalaceRank } from '@/types'

const LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'] as const
const RANK_NAMES: readonly PalaceRank[] = ['首卦', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂']

function trigramLabel(key: TrigramKey, locale: Locale): string {
  if (locale === 'en') {
    const en = TRIGRAM_EN[key]
    return `${en.name} (${TRIGRAMS[key].name} · ${en.symbol})`
  }
  return `${TRIGRAMS[key].name}（${TRIGRAMS[key].symbol}）`
}

function GuaLink({ record, locale }: { record: HexagramRecord; locale: Locale }) {
  return (
    <Link to={guaPath(record.kingWenNumber, locale)} className="text-signal underline underline-offset-4">
      {hexagramDisplayName(record, locale, true)}
    </Link>
  )
}

export function GuaIndexPage() {
  const locale = useLocale()
  const isEn = locale === 'en'
  const homePath = localizePath('/', locale)
  const guideIndexPath = localizePath(GUIDE_INDEX_PATH, locale)

  return (
    <article className="gua-page pt-6 text-base leading-relaxed">
      <header className="mb-6">
        <p className="gua-kicker">THE 64 HEXAGRAMS</p>
        <h1 className="text-2xl font-bold tracking-[0.2em]">
          {isEn ? '64 I Ching Hexagrams' : '六十四卦'}
        </h1>
        <p className="mt-2 text-fog">
          {isEn
            ? 'All 64 Zhouyi hexagrams organized by Jing Fang’s Eight Palaces — from each Pure Head hexagram through 1st–5th Generation, Wandering Soul, and Returning Soul. Open any hexagram for its Najia table, Shi/Ying, Six Relations, Hidden Spirits (Fu Shen), related hexagrams, and classical Zhouyi text.'
            : '《周易》六十四卦按京房八宫排列：每宫自首卦起，依次为一世至五世、游魂、归魂。点开各卦可查看卦辞爻辞原文，以及纳甲装卦、世应、六亲、伏神与错综互卦。'}
        </p>
      </header>

      {palaceGroups().map(({ palaceKey, members }) => (
        <section key={palaceKey} className="panel mb-4 p-4 sm:p-5" aria-labelledby={`palace-${palaceKey}`}>
          <span className="panel-tag">
            {isEn
              ? `Element: ${TRIGRAM_EN[palaceKey].element} (${TRIGRAMS[palaceKey].element})`
              : `五行属${TRIGRAMS[palaceKey].element}`}
          </span>
          <h2 id={`palace-${palaceKey}`} className="text-lg font-bold tracking-[0.16em] text-ink">
            {isEn
              ? `${TRIGRAM_EN[palaceKey].name} Palace (${TRIGRAMS[palaceKey].name}宫 · ${TRIGRAM_EN[palaceKey].symbol})`
              : `${TRIGRAMS[palaceKey].name}宫八卦`}
          </h2>
          <ol className="gua-palace-list">
            {members.map((record, rank) => (
              <li key={record.kingWenNumber}>
                <span>{isEn ? PALACE_RANK_SHORT_EN[RANK_NAMES[rank]!] : RANK_NAMES[rank]}</span>
                <GuaLink record={record} locale={locale} />
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="mt-6 text-fog">
        {isEn ? (
          <>
            To cast a live chart with a specific hexagram, visit the <Link to={homePath} className="text-signal underline underline-offset-4">Casting page</Link> and select "By Hexagram". For Eight-Palace, Najia, and Hidden Spirit rules, see <Link to={guideIndexPath} className="text-signal underline underline-offset-4">Liu Yao Guides</Link>.
          </>
        ) : (
          <>
            想用某一卦排盘，可回到<Link to={homePath} className="text-signal underline underline-offset-4">起卦页</Link>选择「卦名起卦」；如需查阅八宫定世应、纳甲装卦与伏神规则，见<Link to={guideIndexPath} className="text-signal underline underline-offset-4">六爻指南</Link>。
          </>
        )}
      </p>
    </article>
  )
}

export function GuaDetailPage() {
  const { number = '' } = useParams()
  const kingWenNumber = guaNumberFromPath(`${GUA_INDEX_PATH}/${number}`)
  // 与未知路径一致：显示 404 页面，服务器端同样返回 404 状态。
  if (kingWenNumber === null) return <NotFoundPage />
  return <GuaDetail kingWenNumber={kingWenNumber} />
}

function GuaDetail({ kingWenNumber }: { kingWenNumber: number }) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const gua = guaProfile(kingWenNumber)
  const { record, state } = gua
  const rows = [...gua.lines].reverse()
  const shiLine = gua.lines.find((line) => line.shiYing === '世')!
  const yingLine = gua.lines.find((line) => line.shiYing === '应')!
  const palaceKey = placementOf(record.bits).palaceKey
  const palaceMembers = palaceGroups().find((group) => group.palaceKey === palaceKey)!.members
  const previous = kingWenNumber > 1 ? guaProfile(kingWenNumber - 1).record : null
  const next = kingWenNumber < 64 ? guaProfile(kingWenNumber + 1).record : null
  const guaIndexPath = localizePath(GUA_INDEX_PATH, locale)
  const homePath = localizePath('/', locale)
  const aiGuidePath = localizePath('/ai-guide', locale)
  const enFull = hexagramEnFullName(kingWenNumber)
  const guaShenOnChart = gua.lines.some((line) => line.najia.branch === gua.guaShen)

  return (
    <article className="gua-page pt-6 text-base leading-relaxed">
      <nav aria-label={isEn ? 'Breadcrumb' : '页面位置'} className="mb-4 text-[0.875rem] tracking-[0.12em] text-fog">
        <Link to={guaIndexPath} className="text-fog underline underline-offset-4 hover:text-signal">
          {isEn ? '64 Hexagrams' : '六十四卦'}
        </Link>
        {' / '}
        <span>{isEn ? `Hexagram ${kingWenNumber}` : `第 ${kingWenNumber} 卦`}</span>
      </nav>

      <header className="gua-hero">
        <div>
          <p className="gua-kicker">
            {isEn
              ? `HEX ${String(kingWenNumber).padStart(2, '0')} · King Wen #${kingWenNumber}`
              : `HEX ${String(kingWenNumber).padStart(2, '0')} · 周易第 ${kingWenNumber} 卦`}
          </p>
          <h1 className="text-2xl font-bold tracking-[0.2em]">
            {isEn ? (
              <>
                {enFull}
                <span className="ml-2 text-lg text-fog">({record.chineseName})</span>
              </>
            ) : (
              <>
                {record.chineseName}
                <span className="ml-2 text-lg text-fog">（{record.shortName}卦）</span>
              </>
            )}
          </h1>
          <p className="mt-3 text-fog">
            {isEn ? (
              `${enFull} (${record.chineseName}) combines upper trigram ${trigramLabel(gua.upper, 'en')} over lower trigram ${trigramLabel(gua.lower, 'en')}. In Jing Fang’s Eight Palaces it is ${palaceRankLabel(state, 'en')} (${ELEMENT_EN[gua.palaceElement]} element${state.attribute ? `, ${HEX_ATTR_EN[state.attribute]}` : ''}). Shi (世) sits on ${LINE_NAMES_EN[shiLine.index]} and Ying (应) on ${LINE_NAMES_EN[yingLine.index]}.`
            ) : (
              [
                `${record.chineseName}，上卦为${trigramLabel(gua.upper, 'zh')}，下卦为${trigramLabel(gua.lower, 'zh')}。`,
                `京房八宫属${palaceRankLabel(state)}，五行属${gua.palaceElement}${state.attribute ? `，为${state.attribute}卦` : ''}。`,
                `世爻在${LINE_NAMES[shiLine.index]}，应爻在${LINE_NAMES[yingLine.index]}。`,
              ].join('')
            )}
          </p>
        </div>
        <div className="gua-hero-figure">
          <HexLines bits={record.bits} showLabels={false} />
        </div>
      </header>

      <dl className="gua-facts">
        <Fact label={isEn ? 'Upper Trigram' : '上卦'} value={trigramLabel(gua.upper, locale)} />
        <Fact label={isEn ? 'Lower Trigram' : '下卦'} value={trigramLabel(gua.lower, locale)} />
        <Fact
          label={isEn ? 'Palace' : '宫位'}
          value={isEn
            ? `${palaceLabelEn(state.palace)} · ${ELEMENT_EN[gua.palaceElement]}`
            : `${state.palace} · 五行属${gua.palaceElement}`}
        />
        <Fact
          label={isEn ? 'Rank' : '卦别'}
          value={isEn
            ? (state.attribute ? `${PALACE_RANK_EN[state.palaceRank]} · ${HEX_ATTR_EN[state.attribute]}` : PALACE_RANK_EN[state.palaceRank])
            : (state.attribute ? `${state.palaceRank} · ${state.attribute}` : state.palaceRank)}
        />
        <Fact
          label={isEn ? 'Shi / Ying' : '世应'}
          value={isEn
            ? `Shi ${LINE_NAMES_EN[shiLine.index]} · Ying ${LINE_NAMES_EN[yingLine.index]}`
            : `世${LINE_NAMES[shiLine.index]} · 应${LINE_NAMES[yingLine.index]}`}
        />
        <Fact
          label={isEn ? 'Hexagram Body' : '卦身'}
          value={isEn
            ? `${BRANCH_PINYIN[gua.guaShen]} (${gua.guaShen} · ${guaShenOnChart ? 'In Chart' : 'Absent'})`
            : `${gua.guaShen}（${guaShenOnChart ? '已上卦' : '未上卦'}）`}
        />
      </dl>

      <section className="panel mt-6 p-4 sm:p-5" aria-labelledby="gua-classic-title">
        <span className="panel-tag">{isEn ? 'Zhouyi Text' : '周易原文'}</span>
        <h2 id="gua-classic-title" className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn
            ? `${enFull} — Classical Zhouyi Statements`
            : `${record.chineseName}卦辞与爻辞`}
        </h2>
        <div className="zhouyi-classics">
          <div className="zhouyi-classics-grid" data-single="true">
            <HexagramClassic label={isEn ? 'Hexagram & 6 Lines' : '卦辞 · 六爻'} state={state} mutationMask={0} primary />
          </div>
        </div>
        <p className="mt-3 text-[0.875rem] text-fog">
          {isEn
            ? 'Original classical Chinese Zhouyi hexagram and line texts (excluding Tuan & Xiang commentaries).'
            : '仅录《周易》卦辞与爻辞，不含彖传、象传。'}
        </p>
      </section>

      <section className="panel mt-6 p-4 sm:p-5" aria-labelledby="gua-najia-title">
        <span className="panel-tag">{isEn ? 'Najia Table' : '纳甲装卦'}</span>
        <h2 id="gua-najia-title" className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn ? `${enFull} — Najia Chart` : `${record.chineseName}纳甲装卦`}
        </h2>
        <p className="mt-2 text-fog">
          {isEn
            ? `Six Relations are derived against ${palaceLabelEn(state.palace)} (${ELEMENT_EN[gua.palaceElement]}). Inner lines (L1–L3) take ${TRIGRAM_EN[gua.lower].name} inner stems/branches; outer lines (L4–L6) take ${TRIGRAM_EN[gua.upper].name} outer stems/branches.`
            : `以本宫${TRIGRAMS[palaceKey].name}宫五行${gua.palaceElement}为「我」定六亲；内卦纳${TRIGRAMS[gua.lower].name}卦干支，外卦纳${TRIGRAMS[gua.upper].name}卦干支。`}
        </p>
        <div className="gua-table-wrap">
          <table className="gua-table">
            <thead>
              <tr>
                <th scope="col">{isEn ? 'Line' : '爻位'}</th>
                <th scope="col">{isEn ? 'Polarity' : '爻象'}</th>
                <th scope="col">{isEn ? 'Six Relation' : '六亲'}</th>
                <th scope="col">{isEn ? 'Stem-Branch' : '纳甲'}</th>
                <th scope="col">{isEn ? 'Element' : '五行'}</th>
                <th scope="col">{isEn ? 'Shi / Ying' : '世应'}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((line) => (
                <tr key={line.index}>
                  <th scope="row">{isEn ? LINE_NAMES_EN[line.index] : LINE_NAMES[line.index]}</th>
                  <td>{isEn ? (line.yang ? 'Yang ⚊' : 'Yin ⚋') : (line.yang ? '阳 ⚊' : '阴 ⚋')}</td>
                  <td>{isEn ? `${SIX_RELATION_EN[line.relation]} (${line.relation})` : line.relation}</td>
                  <td>
                    {isEn
                      ? `${STEM_PINYIN[line.najia.stem]}-${BRANCH_PINYIN[line.najia.branch]} (${line.najia.stem}${line.najia.branch})`
                      : `${line.najia.stem}${line.najia.branch}`}
                  </td>
                  <td>{isEn ? `${ELEMENT_EN[line.najia.element]} (${line.najia.element})` : line.najia.element}</td>
                  <td className="text-signal">
                    {line.shiYing
                      ? (isEn ? (line.shiYing === '世' ? 'Shi (世)' : 'Ying (应)') : line.shiYing)
                      : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-fog">
          {gua.fuShen.length > 0 ? (
            isEn
              ? `Hidden Spirit (Fu Shen): Missing ${gua.fuShen.map((entry) => SIX_RELATION_EN[entry.relation]).join(', ')} — borrowed from Palace Head ${hexagramDisplayName(palaceMembers[0]!, 'en', true)}: ${gua.fuShen.map((entry) => `${SIX_RELATION_EN[entry.relation]} ${STEM_PINYIN[entry.najia.stem]}-${BRANCH_PINYIN[entry.najia.branch]} ${ELEMENT_EN[entry.najia.element]} (${entry.najia.stem}${entry.najia.branch}${entry.najia.element}) under ${LINE_NAMES_EN[entry.index]}`).join('; ')}.`
              : `伏神：本卦六亲不全，缺${gua.fuShen.map((entry) => entry.relation).join('、')}，取本宫首卦${palaceMembers[0]!.chineseName}：${gua.fuShen.map((entry) => `${entry.relation}${entry.najia.stem}${entry.najia.branch}${entry.najia.element}伏于${LINE_NAMES[entry.index]}`).join('；')}。`
          ) : (
            isEn
              ? 'Hidden Spirit (Fu Shen): All five Six Relations appear directly in the primary lines — no Fu Shen.'
              : '伏神：本卦五类六亲俱全，无伏神。'
          )}
        </p>
        <p className="mt-2 text-[0.875rem] text-fog">
          {isEn
            ? 'Six Spirits depend on the casting Day Stem; Empty Branches (Xun Kong) and Spirit Stars (Shen Sha) depend on the casting time and appear in live charts.'
            : '六神随起卦日干而定，旬空、神煞随起卦时间而定，需起卦后在完整排盘中查看。'}
        </p>
      </section>

      <section className="panel mt-6 p-4 sm:p-5" aria-labelledby="gua-related-title">
        <span className="panel-tag">{isEn ? 'Related' : '卦变'}</span>
        <h2 id="gua-related-title" className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn
            ? `${enFull} — Opposite (Cuo), Inverted (Zong) & Nuclear (Hu)`
            : `${record.chineseName}的错卦、综卦与互卦`}
        </h2>
        <dl className="gua-related">
          <div>
            <dt>{isEn ? 'Opposite (Cuo / 错卦)' : '错卦'}</dt>
            <dd>
              <GuaLink record={gua.cuo} locale={locale} />
              <span>{isEn ? 'All six lines flip polarity' : '六爻阴阳全反'}</span>
            </dd>
          </div>
          <div>
            <dt>{isEn ? 'Inverted (Zong / 综卦)' : '综卦'}</dt>
            <dd>
              {gua.zong.bits === record.bits
                ? (
                  <>
                    <span className="text-ink">{hexagramDisplayName(record, locale, true)}</span>
                    <span>{isEn ? 'Self-symmetric when turned upside down' : '上下颠倒后仍为本卦'}</span>
                  </>
                )
                : (
                  <>
                    <GuaLink record={gua.zong} locale={locale} />
                    <span>{isEn ? 'Turned upside down (L1↔L6)' : '上下颠倒'}</span>
                  </>
                )}
            </dd>
          </div>
          <div>
            <dt>{isEn ? 'Nuclear (Hu / 互卦)' : '互卦'}</dt>
            <dd>
              <GuaLink record={gua.hu} locale={locale} />
              <span>{isEn ? 'Lines 2–4 as lower, Lines 3–5 as upper' : '二三四爻为下卦，三四五爻为上卦'}</span>
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel mt-6 p-4 sm:p-5" aria-labelledby="gua-palace-title">
        <span className="panel-tag">{isEn ? 'Same Palace' : '同宫'}</span>
        <h2 id="gua-palace-title" className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn ? `${palaceLabelEn(state.palace)} (${state.palace})` : `${state.palace}八卦`}
        </h2>
        <ol className="gua-palace-list">
          {palaceMembers.map((member, rank) => (
            <li key={member.kingWenNumber}>
              <span>{isEn ? PALACE_RANK_SHORT_EN[RANK_NAMES[rank]!] : RANK_NAMES[rank]}</span>
              {member.bits === record.bits
                ? <strong className="text-ink" aria-current="page">{hexagramDisplayName(member, locale, true)}</strong>
                : <GuaLink record={member} locale={locale} />}
            </li>
          ))}
        </ol>
      </section>

      <section className="panel mt-6 p-4 sm:p-5" aria-labelledby="gua-faq-title">
        <span className="panel-tag">{isEn ? 'Structure FAQ' : '装卦要点'}</span>
        <h2 id="gua-faq-title" className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn ? `${enFull} — Structural Q&A` : `${record.chineseName}常见结构问答`}
        </h2>
        <div className="homepage-guide-faq mt-2">
          {guaFaqItems(kingWenNumber, locale).map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p className="text-fog">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-3 text-[0.875rem] text-fog">
          {isEn ? 'Related rules: ' : '延伸规则：'}
          <Link to={guidePath('najia-charting-table', locale)} className="text-signal underline underline-offset-4">
            {isEn ? 'Najia Table' : '纳甲装卦口诀'}
          </Link>
          {' · '}
          <Link to={guidePath('jingfang-eight-palaces-shiying', locale)} className="text-signal underline underline-offset-4">
            {isEn ? 'Jing Fang Eight Palaces' : '京房八宫与世应'}
          </Link>
          {gua.fuShen.length > 0 && (
            <>
              {' · '}
              <Link to={guidePath('six-relations-fushen', locale)} className="text-signal underline underline-offset-4">
                {isEn ? 'Six Relations & Fu Shen' : '六亲与伏神找法'}
              </Link>
            </>
          )}
          {' · '}
          <Link to={guidePath('how-to-read-liuyao-chart', locale)} className="text-signal underline underline-offset-4">
            {isEn ? 'How to Read a Chart' : '排盘结果怎么看'}
          </Link>
        </p>
      </section>

      <section className="panel guide-cta mt-6 p-4 sm:p-5" aria-labelledby="gua-cast-cta">
        <span className="panel-tag">{isEn ? 'Cast Now' : '立即排盘'}</span>
        <h2 id="gua-cast-cta" className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn
            ? `Cast a Full Liu Yao Chart with "${enFull}"`
            : `用「${record.chineseName}」排出完整六爻盘`}
        </h2>
        <p className="mt-2 text-fog">
          {isEn
            ? 'Adds live Four Pillars, Six Spirits, Empty Branches, and Spirit Stars — plus moving lines, transformed hexagram, and neutral transformation labels ready for AI export.'
            : '结合当前时刻的四柱干支、六神、旬空与神煞，并可指定动爻查看变卦、回头生克与进退神；排盘结果可一键复制交给 AI 分析。'}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to={homePath}
            state={{ initialMode: 'hexagram', initialHexagramBits: record.bits }}
            className="btn btn-primary"
            onClick={() => trackEvent('点击卦页起卦', { 卦号: kingWenNumber, 卦名: record.chineseName })}
          >
            {isEn ? `Cast with "${enFull}"` : `用「${record.chineseName}」排盘`}
          </Link>
          <Link to={homePath} className="btn">
            {isEn ? 'Cast New Hexagram' : '重新起一卦'}
          </Link>
          <Link to={aiGuidePath} className="btn">
            {isEn ? 'AI Reading Guide' : 'AI 解卦教程'}
          </Link>
        </div>
      </section>

      <nav aria-label={isEn ? 'Previous and next hexagram' : '上一卦与下一卦'} className="gua-pager">
        {previous ? (
          <Link to={guaPath(previous.kingWenNumber, locale)}>
            {isEn
              ? `← #${previous.kingWenNumber} ${hexagramDisplayName(previous, 'en', true)}`
              : `← 第 ${previous.kingWenNumber} 卦 ${previous.chineseName}`}
          </Link>
        ) : <span />}
        <Link to={guaIndexPath}>{isEn ? '64 Hexagrams' : '六十四卦'}</Link>
        {next ? (
          <Link to={guaPath(next.kingWenNumber, locale)}>
            {isEn
              ? `#${next.kingWenNumber} ${hexagramDisplayName(next, 'en', true)} →`
              : `第 ${next.kingWenNumber} 卦 ${next.chineseName} →`}
          </Link>
        ) : <span />}
      </nav>

      <p className="mt-6 text-fog">
        {isEn ? (
          <>
            Static hexagram pages display time-independent Najia structure. Visit the{' '}
            <Link to={homePath} className="text-signal underline underline-offset-4">Casting page</Link>{' '}
            to generate a live chart with Four Pillars, Six Spirits, Empty Branches, Spirit Stars, and moving lines.
          </>
        ) : (
          <>
            卦象的吉凶需结合所问之事、动爻与起卦时间判断。可到<Link to={homePath} className="text-signal underline underline-offset-4">起卦页</Link>起卦，得到含六神、旬空、神煞与变卦的完整排盘。
          </>
        )}
      </p>
    </article>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
