import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  FEEDBACK_PROMPT_ACTIVE_MS,
  FEEDBACK_STATE_CHANGED_EVENT,
  isFeedbackPromptEligible,
  loadFeedbackPromptState,
  saveFeedbackPromptState,
  snoozeFeedbackPrompt,
} from '@/lib/feedback'
import { IS_DEV_SERVER } from '@/lib/dev-server'
import { localizePath, stripLocalePrefix, useLocale } from '@/lib/i18n'

const TRACK_INTERVAL_MS = 15_000

export function FeedbackInvitation({ suppressed = false }: { suppressed?: boolean }) {
  const location = useLocation()
  const locale = useLocale()
  const isEn = locale === 'en'
  const isLocalPreview = import.meta.env.DEV &&
    new URLSearchParams(location.search).get('feedback-preview') === '1'
  const [previewDismissed, setPreviewDismissed] = useState(false)
  const [visible, setVisible] = useState(() =>
    isFeedbackPromptEligible(loadFeedbackPromptState()),
  )

  useEffect(() => {
    function syncVisibility() {
      setVisible(isFeedbackPromptEligible(loadFeedbackPromptState()))
    }

    window.addEventListener(FEEDBACK_STATE_CHANGED_EVENT, syncVisibility)
    window.addEventListener('storage', syncVisibility)
    return () => {
      window.removeEventListener(FEEDBACK_STATE_CHANGED_EVENT, syncVisibility)
      window.removeEventListener('storage', syncVisibility)
    }
  }, [])

  useEffect(() => {
    const initial = loadFeedbackPromptState()
    if (initial.submitted || (initial.dismissedUntil ?? 0) > Date.now()) return

    let activeMs = initial.activeMs
    let lastTick = Date.now()

    function recordActiveTime() {
      const now = Date.now()
      const elapsed = Math.min(Math.max(now - lastTick, 0), TRACK_INTERVAL_MS * 2)
      lastTick = now
      if (document.visibilityState === 'hidden') return

      const latest = loadFeedbackPromptState()
      if (latest.submitted || (latest.dismissedUntil ?? 0) > now) return

      activeMs = Math.max(activeMs, latest.activeMs) + elapsed
      saveFeedbackPromptState({ ...latest, activeMs })
      if (activeMs >= FEEDBACK_PROMPT_ACTIVE_MS) setVisible(true)
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') recordActiveTime()
      lastTick = Date.now()
    }

    const interval = window.setInterval(recordActiveTime, TRACK_INTERVAL_MS)
    window.addEventListener('pagehide', recordActiveTime)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      window.clearInterval(interval)
      recordActiveTime()
      window.removeEventListener('pagehide', recordActiveTime)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  function closeInvitation() {
    if (isLocalPreview) {
      setPreviewDismissed(true)
      return
    }
    snoozeFeedbackPrompt()
    setVisible(false)
  }

  // 本地开发时不自动弹出，需要调试样式时用 ?feedback-preview=1
  const shouldShow = (visible && !IS_DEV_SERVER) || (isLocalPreview && !previewDismissed)
  if (suppressed || !shouldShow || stripLocalePrefix(location.pathname) === '/about') return null

  return (
    <aside className="feedback-invitation" aria-labelledby="feedback-invitation-title">
      <div className="feedback-invitation-signal" aria-hidden="true" />
      <button
        type="button"
        className="feedback-invitation-close"
        aria-label={isEn ? 'Close feedback prompt for 30 days' : '关闭反馈邀请，30 天内不再提示'}
        title={isEn ? 'Hide for 30 days' : '30 天内不再提示'}
        onClick={closeInvitation}
      >
        ×
      </button>
      <h2 id="feedback-invitation-title">
        {isEn ? 'How is HEX//64 working for you?' : '用了一阵子，还顺手吗？'}
      </h2>
      <p>
        {isEn
          ? 'If anything feels unclear or you have a feature idea, your feedback is always welcome.'
          : '如果有哪里让你困惑，或者有很想要的功能，欢迎留下你的建议。'}
      </p>
      <div className="feedback-invitation-actions">
        <button type="button" className="feedback-invitation-later" onClick={closeInvitation}>
          {isEn ? 'Later' : '以后再说'}
        </button>
        <Link
          to={localizePath('/about?feedback=1', locale)}
          className="btn btn-primary"
          onClick={closeInvitation}
        >
          {isEn ? 'Send Note' : '写两句'}
        </Link>
      </div>
    </aside>
  )
}
