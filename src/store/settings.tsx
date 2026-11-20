import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { canonicalTimezone, detectTimezone } from '@/calendar/solar-lunar'
import { DEFAULT_AI_INSTRUCTION } from '@/formatters/rawText'
import { setSoundEnabled } from '@/features/sound'

export type FontSize = 'small' | 'standard' | 'large'
export type Typeface = 'pixel' | 'clear'
export type SettingsSaveStatus = 'saving' | 'saved' | 'error'

export interface Settings {
  /** 'auto' 或 IANA 时区名 */
  timezone: string
  fontSize: FontSize
  /** 正文字体；'clear' 时 Logo 与标题仍保留像素字体 */
  typeface: Typeface
  aiInstruction: boolean
  aiInstructionPrompt: string
  /** 复制排盘时附上来源网址 */
  includeSource: boolean
  /** 复制排盘时附上结果页填写的所问之事 */
  includeQuestion: boolean
  /** 复制排盘时附上变卦完整六爻（含静爻之位），默认关闭 */
  includeFullResult: boolean
  animation: boolean
  screenFx: boolean
  /** 起卦音效，默认关闭 */
  sound: boolean
}

const STORAGE_KEY = 'hex64.settings.v1'

function loadSettings(): Settings {
  const defaults: Settings = {
    timezone: 'auto',
    fontSize: 'standard',
    typeface: 'pixel',
    aiInstruction: false,
    aiInstructionPrompt: DEFAULT_AI_INSTRUCTION,
    includeSource: true,
    includeQuestion: false,
    includeFullResult: false,
    animation: true,
    screenFx: true,
    sound: false,
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const stored = JSON.parse(raw) as Partial<Settings> | null
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return defaults
    const fontSize = isFontSize(stored.fontSize) ? stored.fontSize : defaults.fontSize
    const typeface = isTypeface(stored.typeface) ? stored.typeface : defaults.typeface
    const aiInstructionPrompt = typeof stored.aiInstructionPrompt === 'string'
      ? stored.aiInstructionPrompt
      : defaults.aiInstructionPrompt
    let timezone = defaults.timezone
    if (typeof stored.timezone === 'string' && stored.timezone !== 'auto') {
      try {
        new Intl.DateTimeFormat('en', { timeZone: stored.timezone })
        timezone = canonicalTimezone(stored.timezone)
      } catch {
        /* 损坏或已失效的时区设置回退到自动检测 */
      }
    }
    return {
      timezone,
      fontSize,
      typeface,
      aiInstructionPrompt,
      aiInstruction: typeof stored.aiInstruction === 'boolean' ? stored.aiInstruction : defaults.aiInstruction,
      includeSource: typeof stored.includeSource === 'boolean' ? stored.includeSource : defaults.includeSource,
      includeQuestion: typeof stored.includeQuestion === 'boolean' ? stored.includeQuestion : defaults.includeQuestion,
      includeFullResult: typeof stored.includeFullResult === 'boolean'
        ? stored.includeFullResult
        : defaults.includeFullResult,
      animation: typeof stored.animation === 'boolean' ? stored.animation : defaults.animation,
      screenFx: typeof stored.screenFx === 'boolean' ? stored.screenFx : defaults.screenFx,
      sound: typeof stored.sound === 'boolean' ? stored.sound : defaults.sound,
    }
  } catch {
    return defaults
  }
}

function isFontSize(value: unknown): value is FontSize {
  return value === 'small' || value === 'standard' || value === 'large'
}

function isTypeface(value: unknown): value is Typeface {
  return value === 'pixel' || value === 'clear'
}

interface SettingsContextValue {
  settings: Settings
  saveStatus: SettingsSaveStatus
  resolvedTimezone: string
  setTimezone: (tz: string) => void
  setFontSize: (fontSize: FontSize) => void
  setTypeface: (typeface: Typeface) => void
  setAiInstruction: (on: boolean) => void
  setAiInstructionPrompt: (prompt: string) => void
  setIncludeSource: (on: boolean) => void
  setIncludeQuestion: (on: boolean) => void
  setIncludeFullResult: (on: boolean) => void
  setAnimation: (on: boolean) => void
  setScreenFx: (on: boolean) => void
  setSound: (on: boolean) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

interface DisplaySettingsContextValue {
  animation: boolean
  resolvedTimezone: string
}

const DisplaySettingsContext = createContext<DisplaySettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [saveStatus, setSaveStatus] = useState<SettingsSaveStatus>('saved')
  const settingsRef = useRef(settings)
  const saveStatusTimerRef = useRef<number | null>(null)
  const detected = useMemo(() => detectTimezone(), [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settingsRef.current))
    } catch {
      /* 首次加载时不打断使用；用户修改设置时会显示保存错误 */
    }
    return () => {
      if (saveStatusTimerRef.current !== null) window.clearTimeout(saveStatusTimerRef.current)
    }
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.fontSize = settings.fontSize
    document.documentElement.dataset.typeface = settings.typeface
    document.documentElement.dataset.motion = settings.animation ? 'on' : 'off'
    document.documentElement.dataset.screenFx = settings.screenFx ? 'on' : 'off'
  }, [settings.animation, settings.fontSize, settings.screenFx, settings.typeface])

  useEffect(() => {
    setSoundEnabled(settings.sound)
  }, [settings.sound])

  const update = useCallback((patch: Partial<Settings>) => {
    const next = { ...settingsRef.current, ...patch }
    settingsRef.current = next
    setSettings(next)
    setSaveStatus('saving')

    if (saveStatusTimerRef.current !== null) window.clearTimeout(saveStatusTimerRef.current)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      saveStatusTimerRef.current = window.setTimeout(() => setSaveStatus('saved'), 300)
    } catch {
      setSaveStatus('error')
    }
  }, [])

  const resolvedTimezone = settings.timezone === 'auto' ? detected : settings.timezone
  const setTimezone = useCallback((timezone: string) => update({ timezone }), [update])
  const setFontSize = useCallback((fontSize: FontSize) => update({ fontSize }), [update])
  const setTypeface = useCallback((typeface: Typeface) => update({ typeface }), [update])
  const setAiInstruction = useCallback(
    (aiInstruction: boolean) => update({ aiInstruction }),
    [update],
  )
  const setAiInstructionPrompt = useCallback(
    (aiInstructionPrompt: string) => update({ aiInstructionPrompt }),
    [update],
  )
  const setIncludeSource = useCallback(
    (includeSource: boolean) => update({ includeSource }),
    [update],
  )
  const setIncludeQuestion = useCallback(
    (includeQuestion: boolean) => update({ includeQuestion }),
    [update],
  )
  const setIncludeFullResult = useCallback(
    (includeFullResult: boolean) => update({ includeFullResult }),
    [update],
  )
  const setAnimation = useCallback((animation: boolean) => update({ animation }), [update])
  const setScreenFx = useCallback((screenFx: boolean) => update({ screenFx }), [update])
  const setSound = useCallback((sound: boolean) => update({ sound }), [update])

  const value = useMemo<SettingsContextValue>(
    () => ({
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
    }),
    [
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
    ],
  )
  const displayValue = useMemo<DisplaySettingsContextValue>(
    () => ({ animation: settings.animation, resolvedTimezone }),
    [settings.animation, resolvedTimezone],
  )

  return (
    <DisplaySettingsContext.Provider value={displayValue}>
      <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
    </DisplaySettingsContext.Provider>
  )
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}

export function useDisplaySettings(): DisplaySettingsContextValue {
  const ctx = useContext(DisplaySettingsContext)
  if (!ctx) throw new Error('useDisplaySettings must be used within SettingsProvider')
  return ctx
}
