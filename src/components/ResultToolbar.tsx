import type { Ref } from 'react'
import { Link } from 'react-router-dom'
import { CopyButton } from '@/components/CopyButton'
import { ShareImageButton } from '@/components/ShareImageButton'
import { noteStatusText } from '@/components/ReadingNotesPanel'
import type { NoteDraft } from '@/components/ReadingNotesPanel'
import { localizePath, useLocale } from '@/lib/i18n'
import { READING_QUESTION_MAX_LENGTH } from '@/lib/reading-storage'
import type { ChartData } from '@/types'

interface ChartOutputProps {
  chart: ChartData
  sessionId: string
  ordinal?: number | null
  getRawText: () => string
  onCopied: () => void
}

/** 结果页顶部：所问之事、全部操作与复制附带项集中在一处。 */
export function ResultToolbar({
  ref,
  question,
  questionReadOnly = false,
  getShareUrl,
  onEdit,
  onStartOver,
  includeQuestion,
  onIncludeQuestionChange,
  aiInstruction,
  onAiInstructionChange,
  ...output
}: ChartOutputProps & {
  ref?: Ref<HTMLElement>
  question: NoteDraft
  questionReadOnly?: boolean
  getShareUrl: () => string
  onEdit: () => void
  onStartOver: () => void
  includeQuestion: boolean
  onIncludeQuestionChange: (on: boolean) => void
  aiInstruction: boolean
  onAiInstructionChange: (on: boolean) => void
}) {
  const locale = useLocale()
  const isEn = locale === 'en'

  return (
    <section
      ref={ref}
      className={`result-toolbar panel mt-4${questionReadOnly ? ' is-shared' : ''}`}
      aria-label={isEn ? 'Question and actions' : '所问与操作'}
    >
      <span className="panel-tag">{isEn ? 'Question // Actions' : '所问 // 操作'}</span>

      {questionReadOnly ? (
        <section className="result-shared-question" aria-labelledby="shared-question-title">
          <h2 id="shared-question-title">{isEn ? 'Question' : '所问何事'}</h2>
          <p className={question.value.trim() ? undefined : 'text-fog'}>
            {question.value.trim() || (isEn ? 'No question included' : '未附上所问之事')}
          </p>
        </section>
      ) : (
        <div className="result-question">
          <div className="result-question-head">
            <label htmlFor="reading-question">{isEn ? 'Question' : '所问何事'}</label>
            <p id="reading-question-hint">
              {isEn
                ? 'Saved locally in this browser; check "Question" below to include it when copying chart text or link.'
                : '保存在当前浏览器；勾选下方「所问」后，复制排盘与复制链接都会带上。'}
            </p>
            <span role="status" aria-live="polite">{noteStatusText(question, locale)}</span>
          </div>
          <input
            id="reading-question"
            type="text"
            value={question.value}
            maxLength={READING_QUESTION_MAX_LENGTH}
            onChange={(event) => question.change(event.target.value)}
            onBlur={question.flush}
            placeholder={isEn ? 'e.g., Will I pass this interview?' : '例如：这次面试能否通过'}
            autoComplete="off"
            aria-describedby="reading-question-hint"
          />
        </div>
      )}

      <div className="result-actions">
        <div className="result-actions-primary">
          <CopyChartButton {...output} />
          <ShareImageButton
            chart={output.chart}
            sessionId={output.sessionId}
            ordinal={output.ordinal}
            className="result-primary-button"
          />
        </div>
        <div className="result-actions-secondary">
          <span className="result-copy">
            <CopyButton
              label={isEn ? 'Copy Link' : '复制链接'}
              getText={getShareUrl}
              className="result-secondary-button"
            />
          </span>
          <button type="button" className="btn result-secondary-button" onClick={onEdit}>
            {isEn ? 'Edit Lines' : '修改排盘'}
          </button>
          <button type="button" className="btn result-secondary-button" onClick={onStartOver}>
            {isEn ? 'Cast Again' : '再起一卦'}
          </button>
          <Link to={localizePath('/history', locale)} className="btn result-secondary-button no-underline">
            {isEn ? 'History' : '历史记录'}
          </Link>
        </div>
      </div>

      <div className="result-copy-options" role="group" aria-label={isEn ? 'Include when copying' : '复制时附带'}>
        <span>{isEn ? 'Include when copying' : '复制时附带'}</span>
        <label>
          <input
            type="checkbox"
            checked={includeQuestion}
            onChange={(event) => onIncludeQuestionChange(event.target.checked)}
          />
          {isEn ? 'Question' : '所问'}
        </label>
        <label>
          <input
            type="checkbox"
            checked={aiInstruction}
            onChange={(event) => onAiInstructionChange(event.target.checked)}
          />
          {isEn ? 'AI Prompt' : 'AI 指令'}
        </label>
        <Link to={localizePath('/settings', locale)}>
          {isEn ? 'Edit prompt →' : '编辑提示词 →'}
        </Link>
      </div>
    </section>
  )
}

/** 顶部工具栏滚出视野后出现；手机上贴底，桌面端停在页尾。 */
export function ResultDock({
  visible,
  onStartOver,
  ...output
}: ChartOutputProps & {
  visible: boolean
  onStartOver: () => void
}) {
  const locale = useLocale()
  const isEn = locale === 'en'

  return (
    <nav className="result-dock" hidden={!visible} aria-label={isEn ? 'Quick chart actions' : '排盘快捷操作'}>
      <CopyChartButton {...output} />
      <ShareImageButton
        chart={output.chart}
        sessionId={output.sessionId}
        ordinal={output.ordinal}
        className="result-primary-button"
      />
      <button type="button" className="btn result-primary-button result-dock-restart" onClick={onStartOver}>
        {isEn ? 'Cast Again' : '再起一卦'}
      </button>
    </nav>
  )
}

function CopyChartButton({ getRawText, onCopied }: Pick<ChartOutputProps, 'getRawText' | 'onCopied'>) {
  const locale = useLocale()
  const label = locale === 'en' ? 'Copy Chart' : '复制排盘'

  return (
    <span className="result-copy">
      <CopyButton
        label={label}
        getText={getRawText}
        className="result-primary-button result-copy-chart"
        onCopied={onCopied}
      >
        <CopyIcon />
        <span>{label}</span>
      </CopyButton>
    </span>
  )
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1em] fill-none stroke-current">
      <rect x="8" y="8" width="11" height="11" rx="1" strokeWidth="1.8" />
      <path d="M16 8V5H5v11h3" strokeWidth="1.8" />
    </svg>
  )
}
