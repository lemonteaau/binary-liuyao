import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { hexagramEn } from '@/lib/gua-en'
import { useLocale, type Locale } from '@/lib/i18n'
import type { ChartData } from '@/types'

type ExportState = 'idle' | 'rendering' | 'shared' | 'downloaded' | 'failed'

export function ShareImageButton({
  chart,
  sessionId,
  ordinal,
  className,
}: {
  chart: ChartData
  sessionId?: string
  ordinal?: number | null
  className?: string
}) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const [state, setState] = useState<ExportState>('idle')
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => () => {
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current)
  }, [])

  async function exportImage() {
    if (state === 'rendering') return
    setState('rendering')
    try {
      const {
        createReadingShareImage,
        shareOrDownloadImage,
      } = await import('@/lib/share-image')
      const blob = await createReadingShareImage(chart, { sessionId, ordinal, locale })
      const filename = shareImageFilename(chart, locale)
      const result = await shareOrDownloadImage(blob, filename)
      setState(result === 'cancelled' ? 'idle' : result)
    } catch {
      setState('failed')
    }
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current)
    resetTimerRef.current = window.setTimeout(() => {
      resetTimerRef.current = null
      setState((current) => (current === 'rendering' ? current : 'idle'))
    }, 2_000)
  }

  const label = state === 'rendering'
    ? (isEn ? 'Rendering…' : '正在生成…')
    : state === 'shared'
      ? (isEn ? 'Shared ✓' : '已分享 ✓')
      : state === 'downloaded'
        ? (isEn ? 'Saved ✓' : '已导出 ✓')
        : state === 'failed'
          ? (isEn ? 'Export failed' : '导出失败')
          : (isEn ? 'Save Image' : '导出分享图')

  return (
    <button
      type="button"
      className={cn('btn btn-primary', className)}
      onClick={exportImage}
      disabled={state === 'rendering'}
      aria-live="polite"
    >
      <ShareImageIcon />
      <span>{label}</span>
    </button>
  )
}

function ShareImageIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-[1em] fill-none stroke-current"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <rect x="3" y="5" width="18" height="15" />
      <path d="m6 16 4-4 3 3 2-2 3 3" />
      <path d="M12 3v8M9 6l3-3 3 3" />
    </svg>
  )
}

function shareImageFilename(chart: ChartData, locale: Locale): string {
  const date = chart.calendar.gregorian.slice(0, 10).replaceAll('-', '')
  if (locale === 'en') {
    const slug = hexagramEn(chart.primary.record.kingWenNumber).pinyin.toLowerCase().replace(/\s+/g, '-')
    return `liuyao-hex${chart.primary.record.kingWenNumber}-${slug}-${date}.png`
  }
  return `liuyao-${chart.primary.record.chineseName}-${date}.png`
}
