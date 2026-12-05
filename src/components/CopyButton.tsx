import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { useLocale } from '@/lib/i18n'

interface CopyButtonProps {
  label: string
  getText: () => string
  variant?: 'primary' | 'default'
  className?: string
  onCopyAttempt?: () => void
  onCopied?: () => void
  children?: ReactNode
}

type CopyState = 'idle' | 'ok' | 'fail'

export function CopyButton({
  label,
  getText,
  variant = 'default',
  className,
  onCopyAttempt,
  onCopied,
  children,
}: CopyButtonProps) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const [state, setState] = useState<CopyState>('idle')
  const [fallbackText, setFallbackText] = useState<string | null>(null)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => () => {
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current)
  }, [])

  async function copy() {
    onCopyAttempt?.()
    const text = getText()
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard')
      await navigator.clipboard.writeText(text)
      setState('ok')
      setFallbackText(null)
      onCopied?.()
    } catch {
      setState('fail')
      setFallbackText(text)
    }
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current)
    resetTimerRef.current = window.setTimeout(() => {
      resetTimerRef.current = null
      setState((current) => (current === 'ok' ? 'idle' : current))
    }, 1600)
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={cn('btn', variant === 'primary' && 'btn-primary', className)}
        aria-live="polite"
      >
        {state === 'ok'
          ? (isEn ? '[ Copied ✓ ]' : '[ 已复制 ✓ ]')
          : state === 'fail'
            ? (isEn ? '[ Copy failed ]' : '[ 复制失败 ]')
            : (children ?? label)}
      </button>
      {state === 'fail' && fallbackText !== null && (
        <div className="panel p-3" role="alert">
          <p className="mb-2 text-[0.9375rem] tracking-widest text-flux">
            {isEn ? 'Copy failed // Select text manually' : '复制失败 // 请手动选择文本'}
          </p>
          <textarea
            aria-label={isEn ? 'Text to copy manually' : '可手动复制的文本'}
            readOnly
            value={fallbackText}
            onFocus={(e) => e.currentTarget.select()}
            rows={8}
            className="w-full resize-y border border-edge bg-void p-2 font-mono text-[0.9375rem] leading-relaxed text-ink"
          />
        </div>
      )}
    </>
  )
}
