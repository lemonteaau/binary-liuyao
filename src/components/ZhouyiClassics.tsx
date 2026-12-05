import { useId, useState } from 'react'
import { zhouyiTextByKingWen } from '@/data/zhouyi'
import { hexagramDisplayName } from '@/lib/gua-en'
import { LINE_SHORT_EN, useLocale, type Locale } from '@/lib/i18n'
import { LINE_NAMES } from '@/lib/reading-marks'
import type { ChartData, HexStateInfo } from '@/types'

export function ZhouyiClassics({ chart }: { chart: ChartData }) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const hasTransformation = chart.primary.bits !== chart.result.bits
  // 手机上默认只留卦辞与动爻爻辞，其余爻辞按需展开；桌面端始终完整显示
  const [expanded, setExpanded] = useState(false)
  const gridId = useId()

  return (
    <section
      className="zhouyi-classics"
      data-collapsed={!expanded}
      aria-labelledby="zhouyi-classics-title"
    >
      <header className="zhouyi-classics-header">
        <h3 id="zhouyi-classics-title">{isEn ? 'Classical Zhouyi Text (周易原文)' : '周易原文'}</h3>
      </header>

      <div id={gridId} className="zhouyi-classics-grid" data-single={!hasTransformation}>
        <HexagramClassic
          label={isEn
            ? (hasTransformation ? 'Primary' : 'Primary · Static')
            : (hasTransformation ? '本卦' : '本卦 · 无变爻')}
          state={chart.primary}
          mutationMask={chart.mutationMask}
          primary
        />
        {hasTransformation && (
          <HexagramClassic
            label={isEn ? 'Changed' : '变卦'}
            state={chart.result}
            mutationMask={chart.mutationMask}
          />
        )}
      </div>

      <footer className="zhouyi-classics-footer">
        <button
          type="button"
          className="zhouyi-classics-toggle"
          aria-expanded={expanded}
          aria-controls={gridId}
          onClick={() => setExpanded((value) => !value)}
        >
          {isEn
            ? (expanded ? 'Collapse static line texts' : 'Show all line texts')
            : (expanded ? '收起其余爻辞' : '展开全部爻辞')}
        </button>
        <p className="zhouyi-classics-note">
          {isEn
            ? 'Original classical Chinese Zhouyi hexagram and line texts (excluding Tuan & Xiang commentaries).'
            : '仅录《周易》卦辞与爻辞，不含彖传、象传。'}
        </p>
      </footer>
    </section>
  )
}

export function HexagramClassic({
  label,
  state,
  mutationMask,
  primary = false,
}: {
  label: string
  state: HexStateInfo
  mutationMask: number
  primary?: boolean
}) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const classic = zhouyiTextByKingWen(state.record.kingWenNumber)
  const lines = classic.lines.map((line, index) => ({ line, index })).reverse()
  const specialActive = primary && mutationMask === 0b111111
  const displayName = hexagramDisplayName(state.record, locale, true)

  return (
    <article
      className="zhouyi-hexagram"
      aria-label={isEn
        ? `${label} ${displayName} classical Zhouyi text`
        : `${label}《${state.record.chineseName}》周易原文`}
    >
      <header className="zhouyi-hexagram-header">
        <span>{label} / HEX {String(state.record.kingWenNumber).padStart(2, '0')}</span>
        <h4>{displayName}</h4>
      </header>

      <div className="zhouyi-statement">
        <span>{isEn ? 'Text · 卦辞' : '卦辞'}</span>
        <p lang="zh-Hans">{classic.statement}</p>
      </div>

      <ol className="zhouyi-line-texts" reversed>
        {lines.map(({ line, index }) => {
          const mutating = primary && Boolean((mutationMask >> index) & 1)
          return (
            <li key={line.label} data-mutating={mutating}>
              <LineTextLabel label={line.label} index={index} mutating={mutating} locale={locale} />
              <p lang="zh-Hans">{line.text}</p>
            </li>
          )
        })}
      </ol>

      {classic.special && (
        <div className="zhouyi-special" data-active={specialActive}>
          <LineTextLabel label={classic.special.label} mutating={specialActive} locale={locale} />
          <p lang="zh-Hans">{classic.special.text}</p>
        </div>
      )}
    </article>
  )
}

function LineTextLabel({
  label,
  index,
  mutating = false,
  locale,
}: {
  label: string
  index?: number
  mutating?: boolean
  locale: Locale
}) {
  return (
    <div className="zhouyi-line-label">
      {index !== undefined && <span>{locale === 'en' ? LINE_SHORT_EN[index] : LINE_NAMES[index]}</span>}
      <strong>{label}</strong>
      {mutating && <em>{locale === 'en' ? 'Moving' : '动爻'}</em>}
    </div>
  )
}
