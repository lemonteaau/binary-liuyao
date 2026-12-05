import { useState } from 'react'
import { ZhouyiClassics } from '@/components/ZhouyiClassics'
import { LINE_TRANSFORM_NOTES, lineTransformOf } from '@/engine'
import { cn } from '@/lib/cn'
import { hexagramDisplayName } from '@/lib/gua-en'
import {
  BRANCH_PINYIN,
  LINE_SHORT_EN,
  LINE_TRANSFORM_EN,
  LINE_TRANSFORM_NOTES_EN,
  SHEN_SHA_EN,
  SIX_RELATION_EN,
  SIX_SPIRIT_EN,
  useLocale,
  type Locale,
} from '@/lib/i18n'
import { isXunKong, LINE_NAMES, shenshaPosition } from '@/lib/reading-marks'
import { formatTimezoneWithOffset, parseGregorianToDate } from '@/lib/timezone-display'
import type { Branch, ChartData, ChartLine, HexStateInfo, NajiaLine, ShenShaEntry } from '@/types'

const READING_MODE_KEY = 'hex64.reading-mode.v1'

type ReadingMode = 'structured' | 'plain'

function loadReadingMode(): ReadingMode {
  try {
    return localStorage.getItem(READING_MODE_KEY) === 'plain' ? 'plain' : 'structured'
  } catch {
    return 'structured'
  }
}

function saveReadingMode(mode: ReadingMode): void {
  try {
    localStorage.setItem(READING_MODE_KEY, mode)
  } catch {
    /* 只是个人偏好，写不进去时下次回到默认的结构化视图 */
  }
}

export function FullReading({ chart, rawText }: { chart: ChartData; rawText: string }) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const [mode, setMode] = useState<ReadingMode>(loadReadingMode)
  const rows = [...chart.lines].sort((a, b) => b.index - a.index)
  const hasMutation = chart.mutationMask !== 0
  const visibleShensha = chart.shensha.filter((entry) => entry.branches.length > 0)

  function changeMode(next: ReadingMode) {
    setMode(next)
    saveReadingMode(next)
  }

  return (
    <section
      id="full-reading"
      className="full-reading panel mt-4 p-4 sm:p-5"
      aria-labelledby="full-reading-title"
    >
      <span className="panel-tag">{isEn ? 'Full Chart' : '完整排盘'}</span>

      <header className="full-reading-header">
        <h2 id="full-reading-title">
          {mode === 'structured'
            ? (isEn ? 'Structured Liu Yao Chart' : '结构化六爻排盘')
            : (isEn ? 'Plain-Text Chart' : '纯文字排盘')}
        </h2>
        <div className="full-reading-mode" role="group" aria-label={isEn ? 'Chart display mode' : '排盘显示模式'}>
          <ModeButton active={mode === 'structured'} onClick={() => changeMode('structured')}>
            {isEn ? 'Structured' : '结构化'}
          </ModeButton>
          <ModeButton active={mode === 'plain'} onClick={() => changeMode('plain')}>
            {isEn ? 'Plain Text' : '纯文字'}
          </ModeButton>
        </div>
      </header>

      {mode === 'structured' ? (
        <>
          <section className="reading-context" aria-label={isEn ? 'Chart time and calendar' : '排盘时间与历法'}>
            <dl className="reading-context-grid">
              <ReadingDatum label={isEn ? 'Solar' : '公历'} value={chart.calendar.gregorian} />
              <ReadingDatum
                label={isEn ? 'Lunar' : '农历'}
                value={isEn
                  ? `${chart.calendar.lunarText} · ${BRANCH_PINYIN[chart.calendar.hourZhi]} (${chart.calendar.hourZhi}时)`
                  : `${chart.calendar.lunarText}日 · ${chart.calendar.hourZhi}时`}
              />
              <ReadingDatum
                label={isEn ? 'Timezone' : '时区'}
                value={formatTimezoneWithOffset(
                  chart.calendar.timezone,
                  chart.calendar.utcOffset,
                  parseGregorianToDate(chart.calendar.gregorian, chart.calendar.utcOffset),
                  locale,
                )}
              />
            </dl>
            <dl className="reading-pillars" aria-label={isEn ? 'Four Pillars, Xun Kong & Gua Shen' : '四柱干支、旬空与卦身'}>
              <Pillar label={isEn ? 'Year' : '年柱'} value={chart.calendar.ganzhi.year} />
              <Pillar label={isEn ? 'Month' : '月柱'} value={chart.calendar.ganzhi.month} />
              <Pillar label={isEn ? 'Day' : '日柱'} value={chart.calendar.ganzhi.day} />
              <Pillar label={isEn ? 'Hour' : '时柱'} value={chart.calendar.ganzhi.hour} />
              <Pillar
                label={isEn ? 'Empty' : '旬空'}
                value={chart.calendar.xunKong.join('')}
              />
              <Pillar
                label={isEn ? 'Body' : '卦身'}
                value={chart.guaShen.branch}
                note={chart.guaShen.onHexagram
                  ? (isEn ? 'In' : '已上卦')
                  : (isEn ? 'Out' : '未上卦')}
              />
            </dl>
          </section>

          <section
            className="reading-matrix"
            data-static={!hasMutation}
            aria-label={isEn
              ? (hasMutation ? 'Primary and Transformed hexagram line-by-line chart' : 'Primary hexagram line-by-line chart')
              : (hasMutation ? '本卦与变卦逐爻排盘' : '本卦逐爻排盘')}
          >
            <div className="reading-matrix-head">
              <span className="reading-axis-head">{isEn ? 'Line / Spirit' : '爻位 / 六神'}</span>
              <HexReadingHead
                label={isEn ? 'Primary' : '本卦'}
                state={chart.primary}
                locale={locale}
                note={hasMutation ? undefined : (isEn ? 'Static · No Change' : '六爻安静 · 无变卦')}
              />
              {hasMutation && (
                <>
                  <span className="reading-change-head">{isEn ? 'Chg' : '变化'}</span>
                  <HexReadingHead label={isEn ? 'Changed' : '变卦'} state={chart.result} locale={locale} />
                </>
              )}
            </div>

            <div className="reading-line-list">
              {rows.map((line) => (
                <ReadingLineRow key={line.index} chart={chart} line={line} showResult={hasMutation} locale={locale} />
              ))}
            </div>
          </section>

          <section className="reading-supplement" aria-label={isEn ? 'Spirit Stars (Shen Sha)' : '神煞与附加信息'}>
            <div className="reading-shensha">
              <div className="reading-section-title">
                <span>{isEn ? 'Spirit Stars (Shen Sha / 神煞)' : '神煞'}</span>
                <span>{isEn ? `${visibleShensha.length} items` : `${visibleShensha.length} 项`}</span>
              </div>
              {visibleShensha.length > 0 ? (
                <ul>
                  {visibleShensha.map((entry) => (
                    <ShenshaItem key={entry.id} entry={entry} chart={chart} locale={locale} />
                  ))}
                </ul>
              ) : (
                <p className="text-fog">{isEn ? 'No Spirit Stars matched.' : '本次无神煞命中。'}</p>
              )}
            </div>
          </section>
        </>
      ) : (
        <section className="reading-plain" aria-label={isEn ? 'Plain-text chart' : '纯文字排盘'}>
          <pre>{rawText}</pre>
        </section>
      )}

      <ZhouyiClassics chart={chart} />
    </section>
  )
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button type="button" aria-pressed={active} data-active={active} onClick={onClick}>
      {children}
    </button>
  )
}

function HexReadingHead({
  label,
  state,
  locale,
  note,
}: {
  label: string
  state: HexStateInfo
  locale: Locale
  note?: string
}) {
  return (
    <div className="reading-hex-head">
      <span>{label}</span>
      <strong>{hexagramDisplayName(state.record, locale, true)}</strong>
      {note && <small>{note}</small>}
    </div>
  )
}

function ReadingLineRow({
  chart,
  line,
  showResult,
  locale,
}: {
  chart: ChartData
  line: ChartLine
  showResult: boolean
  locale: Locale
}) {
  const isEn = locale === 'en'
  const resultYang = Boolean((chart.result.bits >> line.index) & 1)
  const fuShen = chart.fuShen.filter((entry) => entry.index === line.index)
  const lineName = isEn ? (LINE_SHORT_EN[line.index] ?? `L${line.index + 1}`) : (LINE_NAMES[line.index] ?? `第${line.index + 1}爻`)
  const transform = lineTransformOf(line)
  const transformLabel = transform ? (isEn ? LINE_TRANSFORM_EN[transform] : transform) : null
  const transformNote = transform ? (isEn ? LINE_TRANSFORM_NOTES_EN[transform] : LINE_TRANSFORM_NOTES[transform]) : undefined
  const xunKong = chart.calendar.xunKong
  const isKong = (branch: Branch) => isXunKong(chart, branch)
  const spiritLabel = line.primary.spirit
    ? (isEn ? SIX_SPIRIT_EN[line.primary.spirit] : line.primary.spirit)
    : '—'
  const shiYingLabel = line.primary.shiYing
    ? (isEn ? (line.primary.shiYing === '世' ? 'Shi' : 'Ying') : line.primary.shiYing)
    : null

  return (
    <article
      className="reading-line-row"
      data-mutating={line.mutating}
      aria-label={isEn
        ? `${lineName}, ${line.mutating ? 'moving' : 'static'}${transformLabel ? `, ${transformLabel}` : ''}`
        : `${lineName}${line.mutating ? '，动爻' : '，静爻'}${transformLabel ? `，${transformLabel}` : ''}`}
    >
      <header className="reading-line-rail">
        <span>{lineName}</span>
        <strong title={isEn && line.primary.spirit ? `${spiritLabel} (${line.primary.spirit})` : undefined}>
          {spiritLabel}
        </strong>
        {shiYingLabel && (
          <b className="reading-shiying" title={isEn ? (line.primary.shiYing === '世' ? 'Shi (世)' : 'Ying (应)') : undefined}>
            {shiYingLabel}
          </b>
        )}
      </header>

      <div className="reading-side-cell reading-primary-cell">
        <LineGlyph yang={line.yang} mutating={line.mutating} />
        <div className="reading-line-detail">
          <NajiaValue
            relation={isEn ? SIX_RELATION_EN[line.primary.relation] : line.primary.relation}
            najia={line.primary.najia}
            kong={isKong(line.primary.najia.branch) ? xunKong : null}
            locale={locale}
          />
          {line.mutating && (
            <div className="reading-line-badges">
              <span>
                {isEn
                  ? (line.yang ? 'Old Yang · Moving' : 'Old Yin · Moving')
                  : (line.yang ? '老阳 · 动' : '老阴 · 动')}
              </span>
            </div>
          )}
          {fuShen.map((entry) => (
            <p className="reading-fushen" key={`${entry.index}-${entry.relation}`}>
              <span>{isEn ? 'Fu Shen' : '伏神'}</span>
              {isEn ? `${SIX_RELATION_EN[entry.relation]} ${najiaText(entry.najia)}` : `${entry.relation}${najiaText(entry.najia)}`}
              {isKong(entry.najia.branch) && <KongMark xunKong={xunKong} locale={locale} />}
            </p>
          ))}
        </div>
      </div>

      {showResult && (
        <>
          <div className="reading-change-cell" data-mutating={line.mutating} aria-hidden="true">
            {line.mutating && <span>{isEn ? '→' : '变'}</span>}
          </div>

          <div className="reading-side-cell reading-result-cell">
            <LineGlyph yang={resultYang} />
            <div className="reading-line-detail">
              <NajiaValue
                relation={isEn ? SIX_RELATION_EN[line.result.relation] : line.result.relation}
                najia={line.result.najia}
                kong={line.mutating && isKong(line.result.najia.branch) ? xunKong : null}
                locale={locale}
              />
              {transformLabel && (
                <div className="reading-line-badges">
                  <em className="reading-transform" title={transformNote}>
                    {transformLabel}
                  </em>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </article>
  )
}

function LineGlyph({ yang, mutating = false }: { yang: boolean; mutating?: boolean }) {
  return (
    <span className={cn('reading-line-glyph', mutating ? 'is-mutating' : null)} aria-hidden="true">
      {yang ? (
        <i className="reading-line-segment w-full" />
      ) : (
        <>
          <i className="reading-line-segment w-[43%]" />
          <i className="reading-line-segment w-[43%]" />
        </>
      )}
    </span>
  )
}

function NajiaValue({
  relation,
  najia,
  kong,
  locale,
}: {
  relation: string
  najia: NajiaLine
  kong: readonly Branch[] | null
  locale: Locale
}) {
  return (
    <p className="reading-najia">
      <strong>{relation}</strong>
      <span>{najiaText(najia)}</span>
      {kong && <KongMark xunKong={kong} locale={locale} />}
    </p>
  )
}

/** 地支落在日旬空亡：只做事实标注，不判吉凶。 */
function KongMark({ xunKong, locale }: { xunKong: readonly Branch[]; locale: Locale }) {
  return (
    <em
      className="reading-kong"
      title={locale === 'en' ? `Empty Branch (Xun Kong): ${xunKong.join('')}` : `旬空：${xunKong.join('')}`}
    >
      {locale === 'en' ? 'Empty' : '空'}
    </em>
  )
}

function ShenshaItem({ entry, chart, locale }: { entry: ShenShaEntry; chart: ChartData; locale: Locale }) {
  const position = shenshaPosition(entry, chart, locale)
  const label = locale === 'en' ? (SHEN_SHA_EN[entry.id] ?? entry.name) : entry.name

  return (
    <li data-hit={position !== null}>
      <span title={locale === 'en' ? `${label} (${entry.name})` : undefined}>{label}</span>
      <strong>{entry.branches.join('')}</strong>
      {position && (
        <em title={locale === 'en' ? `Appears on ${position}` : `落在${position}`}>
          {position}
        </em>
      )}
    </li>
  )
}

function ReadingDatum({ label, value }: { label: string; value: string }) {
  return (
    <div className="reading-datum">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function Pillar({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="reading-pillar">
      <dt>{label}</dt>
      <dd>
        <strong>{value}</strong>
        {note && <small>{note}</small>}
      </dd>
    </div>
  )
}

function najiaText(najia: NajiaLine): string {
  return `${najia.stem}${najia.branch}${najia.element}`
}
