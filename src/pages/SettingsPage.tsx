import { memo } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { enableSoundNow } from '@/features/sound'
import { RAW_TEXT_SOURCE_LINE, RAW_TEXT_SOURCE_LINE_EN } from '@/formatters/rawText'
import { detectTimezoneDetail } from '@/calendar/solar-lunar'
import type { DetectedTimezone } from '@/calendar/solar-lunar'
import { TimezonePicker } from '@/components/TimezonePicker'
import { localizePath, switchLocalePath, useLocale, type Locale } from '@/lib/i18n'
import { formatTimezone } from '@/lib/timezone-display'
import { useSettings } from '@/store/settings'
import type { FontSize, Typeface } from '@/store/settings'

const FONT_SIZE_OPTIONS_ZH: Array<{ value: FontSize; label: string }> = [
  { value: 'small', label: '小' },
  { value: 'standard', label: '标准' },
  { value: 'large', label: '大' },
]

const FONT_SIZE_OPTIONS_EN: Array<{ value: FontSize; label: string }> = [
  { value: 'small', label: 'Small' },
  { value: 'standard', label: 'Standard' },
  { value: 'large', label: 'Large' },
]

const TYPEFACE_OPTIONS_ZH: Array<{ value: Typeface; label: string }> = [
  { value: 'pixel', label: '像素' },
  { value: 'clear', label: '清晰' },
]

const TYPEFACE_OPTIONS_EN: Array<{ value: Typeface; label: string }> = [
  { value: 'pixel', label: 'Pixel' },
  { value: 'clear', label: 'Clear' },
]

let detectedTimezone: DetectedTimezone | null = null

function getDetectedTimezone(): DetectedTimezone {
  detectedTimezone ??= detectTimezoneDetail()
  return detectedTimezone
}

export function SettingsPage() {
  const locale = useLocale()
  const isEn = locale === 'en'
  const location = useLocation()
  const {
    settings,
    saveStatus,
    resolvedTimezone,
    setTimezone,
    setFontSize,
    setTypeface,
    setAiInstruction,
    setAiInstructionPrompt,
    setIncludeSource,
    setIncludeQuestion,
    setIncludeFullResult,
    setAnimation,
    setScreenFx,
    setSound,
  } = useSettings()
  const detected = getDetectedTimezone()
  const fontSizeOptions = isEn ? FONT_SIZE_OPTIONS_EN : FONT_SIZE_OPTIONS_ZH
  const typefaceOptions = isEn ? TYPEFACE_OPTIONS_EN : TYPEFACE_OPTIONS_ZH
  const onLabel = isEn ? 'On' : '开'
  const offLabel = isEn ? 'Off' : '关'
  const sourceLine = isEn ? RAW_TEXT_SOURCE_LINE_EN : RAW_TEXT_SOURCE_LINE

  const zhUrl = switchLocalePath(location.pathname, location.search, location.hash, 'zh')
  const enUrl = switchLocalePath(location.pathname, location.search, location.hash, 'en')

  return (
    <div className="pt-6">
      <h1 className="mb-6 text-2xl font-bold tracking-[0.2em]">
        {isEn ? 'Settings' : '参数配置'}
      </h1>

      <section className="panel mb-4 p-4 sm:p-5">
        <span className="panel-tag">{isEn ? 'Language' : '语言'}</span>
        <SettingRow
          title={isEn ? 'Interface Language' : '界面语言'}
          description={isEn
            ? 'Switch manually between Chinese (default) and English. Your local charts and settings stay shared.'
            : '手动切换中文（默认）或英文界面；本地保存的排盘记录与设置保持共用。'}
        >
          <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Interface language' : '界面语言'}>
            <Link
              to={zhUrl}
              lang="zh-CN"
              hrefLang="zh-CN"
              aria-current={!isEn ? 'true' : undefined}
              className={`inline-flex min-h-11 items-center border px-4 py-2 text-[0.9375rem] tracking-[0.14em] no-underline transition-[transform,border-color,color] active:translate-y-px ${
                !isEn ? 'border-signal text-signal' : 'border-edge text-fog hover:border-edge-bright'
              }`}
            >
              中文
            </Link>
            <Link
              to={enUrl}
              lang="en"
              hrefLang="en"
              aria-current={isEn ? 'true' : undefined}
              className={`inline-flex min-h-11 items-center border px-4 py-2 text-[0.9375rem] tracking-[0.12em] no-underline transition-[transform,border-color,color] active:translate-y-px ${
                isEn ? 'border-signal text-signal' : 'border-edge text-fog hover:border-edge-bright'
              }`}
            >
              English
            </Link>
          </div>
        </SettingRow>
      </section>

      <TimezoneSection
        timezone={settings.timezone}
        resolvedTimezone={resolvedTimezone}
        detected={detected}
        locale={locale}
        onTimezoneChange={setTimezone}
      />

      <section className="panel mt-4 p-4 sm:p-5">
        <span className="panel-tag">{isEn ? 'Display' : '显示'}</span>
        <SettingRow
          title={isEn ? 'Font Size' : '界面字号'}
          description={isEn
            ? 'Mobile screens tighten spacing slightly at each scale to keep the chart readable.'
            : '手机端会在同一档位下稍微收紧，为排盘留出更多空间。'}
        >
          <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Font size' : '界面字号'}>
            {fontSizeOptions.map((option) => (
              <ToggleBtn
                key={option.value}
                active={settings.fontSize === option.value}
                onClick={() => setFontSize(option.value)}
              >
                {option.label}
              </ToggleBtn>
            ))}
          </div>
        </SettingRow>
        <SettingRow
          title={isEn ? 'Body Typeface' : '正文字体'}
          description={isEn
            ? 'Switch to Clear if pixel text feels soft: body text uses system fonts while the logo and headings keep pixel styling.'
            : '文字发虚时可切换为清晰字体：正文改用系统字体，Logo 与标题保留像素风格。'}
        >
          <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Body typeface' : '正文字体'}>
            {typefaceOptions.map((option) => (
              <ToggleBtn
                key={option.value}
                active={settings.typeface === option.value}
                onClick={() => setTypeface(option.value)}
              >
                {option.label}
              </ToggleBtn>
            ))}
          </div>
        </SettingRow>
        <SettingRow
          title={isEn ? 'Motion & Animations' : '系统动效'}
          description={isEn
            ? 'Controls the startup sequence and casting animations; your OS "Reduce Motion" setting always takes priority.'
            : '控制启动序列与界面动画；系统的“减少动态效果”设置始终优先。'}
        >
          <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Animation toggle' : '动画开关'}>
            <ToggleBtn active={settings.animation} onClick={() => setAnimation(true)}>
              {onLabel}
            </ToggleBtn>
            <ToggleBtn active={!settings.animation} onClick={() => setAnimation(false)}>
              {offLabel}
            </ToggleBtn>
          </div>
        </SettingRow>
        <SettingRow
          title={isEn ? 'CRT Screen Effects' : 'CRT 屏幕效果'}
          description={isEn
            ? 'Scanlines, aperture grille, phosphor glow, refresh roll, flicker, and vignette.'
            : '扫描线、荫罩、荧光辉光、刷新光带、亮度波动与暗角。'}
        >
          <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'CRT screen effects toggle' : 'CRT 屏幕效果开关'}>
            <ToggleBtn active={settings.screenFx} onClick={() => setScreenFx(true)}>
              {onLabel}
            </ToggleBtn>
            <ToggleBtn active={!settings.screenFx} onClick={() => setScreenFx(false)}>
              {offLabel}
            </ToggleBtn>
          </div>
        </SettingRow>
        <SettingRow
          title={isEn ? 'Sound Effects' : '音效'}
          description={isEn
            ? 'Subtle synthesized sounds for coins landing, compass dial turns, random sampling, and completion. Off by default.'
            : '铜钱落桌、罗盘转动、电脑取数与成卦时的声音。默认关闭。'}
        >
          <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Sound effects toggle' : '音效开关'}>
            <ToggleBtn
              active={settings.sound}
              onClick={() => {
                setSound(true)
                enableSoundNow()
              }}
            >
              {onLabel}
            </ToggleBtn>
            <ToggleBtn active={!settings.sound} onClick={() => setSound(false)}>
              {offLabel}
            </ToggleBtn>
          </div>
        </SettingRow>
      </section>

      <section className="panel mt-4 p-4 sm:p-5">
        <span className="panel-tag">{isEn ? 'Copy Format' : '复制格式'}</span>
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
          <p className="text-[0.9375rem] leading-relaxed text-fog">
            {isEn
              ? 'Append AI Prompt — attach the prompt below to the end of copied plain-text charts.'
              : '附加 AI 指令 — 复制排盘时，将下面的提示词附加在内容末尾。'}
            <br />
            {isEn ? 'Current: ' : '当前设置：'}
            <span className={settings.aiInstruction ? 'text-signal' : 'text-flux'}>
              {settings.aiInstruction ? onLabel : offLabel}
            </span>
          </p>
          <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'AI instruction toggle' : 'AI 指令开关'}>
            <ToggleBtn active={settings.aiInstruction} onClick={() => setAiInstruction(true)}>
              {onLabel}
            </ToggleBtn>
            <ToggleBtn active={!settings.aiInstruction} onClick={() => setAiInstruction(false)}>
              {offLabel}
            </ToggleBtn>
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-3">
          <label className="block text-[0.875rem] tracking-[0.12em] text-fog" htmlFor="ai-instruction-prompt">
            {isEn ? 'Custom AI Prompt' : '自定义提示词'}
          </label>
          <span
            role="status"
            aria-live="polite"
            className={`shrink-0 text-[0.8125rem] tracking-[0.08em] ${
              saveStatus === 'error' ? 'text-flux' : 'text-signal'
            }`}
          >
            {saveStatus === 'saving'
              ? (isEn ? 'Saving…' : '正在保存…')
              : saveStatus === 'saved'
                ? (isEn ? 'Saved' : '已保存')
                : (isEn ? 'Save failed' : '保存失败')}
          </span>
        </div>
        <textarea
          id="ai-instruction-prompt"
          value={settings.aiInstructionPrompt}
          onChange={(event) => setAiInstructionPrompt(event.target.value)}
          rows={4}
          spellCheck={false}
          className="mt-2 w-full resize-y border border-edge bg-void px-3 py-2 text-base leading-relaxed text-ink focus:border-signal focus:outline-none"
        />
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-fog">
          {isEn
            ? 'Saved automatically in this browser and preserved across updates. Leave blank to omit.'
            : '自动保存在当前浏览器中，网站更新不会覆盖。留空时不附加任何提示词。'}
          {saveStatus === 'error' && (isEn
            ? ' Local storage is currently unavailable — check your browser privacy settings.'
            : ' 浏览器当前无法写入本地存储，请检查隐私设置。')}
        </p>
        <div className="mt-2 border-t border-edge pt-2">
          <SettingRow
            title={isEn ? 'Include Source Line' : '注明排盘来源'}
            description={isEn
              ? `Appends "${sourceLine}" at the end of copied charts so you can find the tool later.`
              : `复制排盘时在卦爻之后附上一行“${sourceLine}”，方便日后找回本站。`}
          >
            <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Include source toggle' : '注明排盘来源开关'}>
              <ToggleBtn active={settings.includeSource} onClick={() => setIncludeSource(true)}>
                {onLabel}
              </ToggleBtn>
              <ToggleBtn active={!settings.includeSource} onClick={() => setIncludeSource(false)}>
                {offLabel}
              </ToggleBtn>
            </div>
          </SettingRow>
          <SettingRow
            title={isEn ? 'Include Question' : '附上所问之事'}
            description={isEn
              ? 'Includes your question when copying charts or links. Appends after a trailing colon in the AI prompt, or places it on the first line.'
              : '复制排盘与复制链接时带上结果页填写的「所问何事」。提示词以冒号结尾时接在冒号后，否则放在排盘第一行；对方打开链接也能看到所问。'}
          >
            <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Include question toggle' : '附上所问之事开关'}>
              <ToggleBtn active={settings.includeQuestion} onClick={() => setIncludeQuestion(true)}>
                {onLabel}
              </ToggleBtn>
              <ToggleBtn active={!settings.includeQuestion} onClick={() => setIncludeQuestion(false)}>
                {offLabel}
              </ToggleBtn>
            </div>
          </SettingRow>
          <SettingRow
            title={isEn ? 'Include All 6 Transformed Lines' : '附上变卦完整六爻'}
            description={isEn
              ? 'By default only moving lines show their transformed line. Enable to append all six transformed lines for reference (omitted on static hexagrams).'
              : '默认只复制动爻变出的那一爻。开启后在排盘末尾另列变卦全部六爻，没有动的爻位也写上，并注明仅作对照；六爻安静时没有变卦，不会附上。'}
          >
            <div className="flex shrink-0 gap-1" role="group" aria-label={isEn ? 'Include all transformed lines toggle' : '附上变卦完整六爻开关'}>
              <ToggleBtn active={settings.includeFullResult} onClick={() => setIncludeFullResult(true)}>
                {onLabel}
              </ToggleBtn>
              <ToggleBtn active={!settings.includeFullResult} onClick={() => setIncludeFullResult(false)}>
                {offLabel}
              </ToggleBtn>
            </div>
          </SettingRow>
        </div>
      </section>

      <section className="panel mt-4 p-4 sm:p-5">
        <span className="panel-tag">{isEn ? 'History' : '排盘记录'}</span>
        <SettingRow
          title={isEn ? 'Reading History' : '历史排盘'}
          description={isEn
            ? 'Review past charts, questions, and outcome logs, or export a local JSON backup. Stored only in this browser.'
            : '查看最近的排盘、所问之事与应验备注，并可导出为备份文件。记录只保存在当前浏览器。'}
        >
          <Link to={localizePath('/history', locale)} className="btn shrink-0 no-underline">
            {isEn ? '[ Open History ]' : '[ 打开记录 ]'}
          </Link>
        </SettingRow>
      </section>

    </div>
  )
}

const TimezoneSection = memo(function TimezoneSection({
  timezone,
  resolvedTimezone,
  detected,
  locale,
  onTimezoneChange,
}: {
  timezone: string
  resolvedTimezone: string
  detected: DetectedTimezone
  locale: Locale
  onTimezoneChange: (timezone: string) => void
}) {
  const isEn = locale === 'en'
  return (
    <section className="panel p-4 sm:p-5">
      <span className="panel-tag">{isEn ? 'Timezone' : '时区'}</span>
      <p className="mb-3 text-[0.9375rem] leading-relaxed text-fog">
        {isEn
          ? 'Charts use local wall-clock time in the selected timezone. Auto detects your browser timezone (falling back to Asia/Shanghai). Active: '
          : '排盘使用所选时区的当地墙上时间。自动 = 浏览器当前时区，浏览器不提供时按北京时间。当前生效：'}
        <span className="text-signal">{formatTimezone(resolvedTimezone, undefined, locale)}</span>
      </p>
      <TimezonePicker
        value={timezone}
        detected={detected.timezone}
        fellBack={detected.fellBack}
        onChange={onTimezoneChange}
      />
    </section>
  )
})

function ToggleBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 border px-4 py-2 text-[0.9375rem] tracking-[0.16em] transition-[transform,border-color,color] active:translate-y-px ${
        active ? 'border-signal text-signal' : 'border-edge text-fog hover:border-edge-bright'
      }`}
    >
      {children}
    </button>
  )
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="settings-row">
      <div>
        <h2 className="text-[1rem] font-bold tracking-[0.12em] text-ink">{title}</h2>
        <p className="mt-1 max-w-[62ch] text-[0.875rem] leading-relaxed text-fog">{description}</p>
      </div>
      {children}
    </div>
  )
}
