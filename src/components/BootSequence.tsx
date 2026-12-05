import { useCallback, useEffect, useState } from 'react'
import { useLocale } from '@/lib/i18n'

const BOOT_LINES_ZH = [
  '系统初始化…',
  '历法同步…',
  '随机源就绪',
  '卦象映射已载入',
  '排盘引擎就绪',
]

const BOOT_LINES_EN = [
  'INITIALIZING SYSTEM…',
  'SYNCING SOLAR-LUNAR CALENDAR…',
  'CRYPTO ENTROPY READY',
  '64-HEXAGRAM MATRIX LOADED',
  'NAJIA ENGINE READY',
]

export function BootSequence({ onDone }: { onDone: () => void }) {
  const locale = useLocale()
  const lines = locale === 'en' ? BOOT_LINES_EN : BOOT_LINES_ZH
  const [lineCount, setLineCount] = useState(0)

  useEffect(() => {
    if (lineCount >= lines.length) {
      const t = setTimeout(onDone, 220)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setLineCount((c) => c + 1), lineCount === 0 ? 90 : 150)
    return () => clearTimeout(t)
  }, [lineCount, lines.length, onDone])

  return (
    <div
      className="crt-power-on absolute inset-0 z-10 flex cursor-pointer flex-col justify-end bg-void p-6"
      onClick={onDone}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onDone()
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={locale === 'en' ? 'System booting, skip startup animation' : '系统正在启动，跳过启动动画'}
    >
      <div className="text-base leading-6 text-fog">
        {lines.slice(0, lineCount).map((line, i) => (
          <p key={i} className={i === lines.length - 1 ? 'caret text-signal' : ''}>
            {line}
          </p>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-1/2 text-center">
        <span className="flicker-in text-4xl font-bold tracking-[0.3em] text-signal">HEX//64</span>
      </div>
    </div>
  )
}

/** 每个浏览器会话只播一次；动画关闭时直接跳过 */
export function useBootOnce(enabled: boolean): { booting: boolean; finish: () => void } {
  const [booting, setBooting] = useState(() => {
    if (!enabled || typeof window === 'undefined') return false
    if (typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    try {
      return !sessionStorage.getItem('hex64.booted')
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!booting) return
    try {
      sessionStorage.setItem('hex64.booted', '1')
    } catch {
      /* ignore */
    }
  }, [booting])

  const finish = useCallback(() => setBooting(false), [])
  return { booting, finish }
}
