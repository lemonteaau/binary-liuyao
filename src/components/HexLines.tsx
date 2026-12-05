import { cn } from '@/lib/cn'
import { LINE_SHORT_EN, useLocale, type Locale } from '@/lib/i18n'
import { LINE_NAMES } from '@/lib/reading-marks'

interface HexLinesProps {
  /** 6-bit，bit0 = 初爻 */
  bits: number
  /** 可选动爻掩码 */
  mask?: number
  /** 爻位标签 初爻..上爻 */
  showLabels?: boolean
  /** 动爻右侧文字；紧凑双栏中可仅用红色爻线表达 */
  showMutationLabels?: boolean
  compact?: boolean
}

export function HexLines({
  bits,
  mask = 0,
  showLabels = true,
  showMutationLabels = true,
  compact = false,
}: HexLinesProps) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const rows = [5, 4, 3, 2, 1, 0]

  return (
    <div
      className={cn('flex flex-col', compact ? 'gap-[6px]' : 'gap-[10px]')}
      role="img"
      aria-label={ariaLabel(bits, mask, locale)}
    >
      {rows.map((i) => {
        const yang = (bits >> i) & 1
        const mutating = (mask >> i) & 1

        return (
          <div
            key={i}
            className={cn(
              'hex-line flex items-center',
              compact ? 'gap-2' : 'gap-3',
              mutating ? 'mutating' : null,
            )}
          >
            {showLabels && (
              <span className="w-10 shrink-0 text-right text-[0.875rem] text-fog sm:w-16">
                {isEn ? LINE_SHORT_EN[i] : LINE_NAMES[i]}
              </span>
            )}
            <div className={cn('flex flex-1 gap-[14%]', mutating ? 'flux-pulse' : null)}>
              {yang ? (
                <div className="hex-bar w-full" />
              ) : (
                <>
                  <div className="hex-bar w-[43%]" />
                  <div className="hex-bar w-[43%]" />
                </>
              )}
            </div>
            {mutating && showMutationLabels ? (
              <span className="w-10 shrink-0 text-[0.875rem] font-bold text-flux sm:w-16">
                <span className="sm:hidden">{isEn ? '◉ M' : '◉ 动'}</span>
                <span className="hidden tracking-widest sm:inline">{isEn ? '◉ Move' : '◉ 动爻'}</span>
              </span>
            ) : showLabels ? (
              <span className="w-10 shrink-0 sm:w-16" />
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

function ariaLabel(bits: number, mask: number, locale: Locale): string {
  const parts: string[] = []
  for (let i = 5; i >= 0; i--) {
    const yang = (bits >> i) & 1
    const mutating = (mask >> i) & 1
    if (locale === 'en') {
      parts.push(`Line ${i + 1}: ${yang ? 'Yang' : 'Yin'}${mutating ? ', moving' : ''}`)
    } else {
      parts.push(`第 ${i + 1} 爻：${yang ? '阳' : '阴'}${mutating ? '，动爻' : ''}`)
    }
  }
  return parts.join('; ')
}
