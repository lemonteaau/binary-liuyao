import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CaretDown } from '@phosphor-icons/react/dist/icons/CaretDown'
import { CaretLeft } from '@phosphor-icons/react/dist/icons/CaretLeft'
import { CaretRight } from '@phosphor-icons/react/dist/icons/CaretRight'
import { Minus } from '@phosphor-icons/react/dist/icons/Minus'
import { Plus } from '@phosphor-icons/react/dist/icons/Plus'
import { Solar } from 'lunar-typescript'
import { buildCalendar } from '@/calendar/solar-lunar'
import { shichenRange } from '@/components/CurrentGanzhi'
import { BRANCHES } from '@/data/trigrams'
import { CAST_TIME_MAX, CAST_TIME_MIN, wallTimeInZone, zonedWallTimeToDate } from '@/lib/cast-time'
import { cn } from '@/lib/cn'
import { BRANCH_PINYIN, useLocale } from '@/lib/i18n'
import type { Branch } from '@/types'

/**
 * 起卦用的日期时间选择器：终端风格的月历 + 时、分微调 + 十二时辰速选。
 * 值与 datetime-local 同格式（YYYY-MM-DDTHH:mm，排盘时区的墙上时间）。
 * 月历每格附农历日，逢节气直接写节气名——月建按节气交接，补录时一眼能看到。
 */

interface WallTime {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

const MIN_YEAR = Number(CAST_TIME_MIN.slice(0, 4))
const MAX_YEAR = Number(CAST_TIME_MAX.slice(0, 4))

const WEEKDAYS_ZH = ['一', '二', '三', '四', '五', '六', '日'] as const
const WEEKDAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

const pad = (value: number) => String(value).padStart(2, '0')

function parseWallTime(value: string): WallTime | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!match) return null
  const [, year, month, day, hour, minute] = match.map(Number) as [number, number, number, number, number, number]
  return { year, month, day, hour, minute }
}

function formatWallTime({ year, month, day, hour, minute }: WallTime): string {
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** 按天平移，跨月跨年由 Date.UTC 进位 */
function shiftDay(time: WallTime, days: number): WallTime {
  const date = new Date(Date.UTC(time.year, time.month - 1, time.day + days))
  return { ...time, year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() }
}

/** 按月平移，日子超出新月份时落在月末 */
function shiftMonth(time: WallTime, months: number): WallTime {
  const index = time.year * 12 + (time.month - 1) + months
  const year = Math.floor(index / 12)
  const month = (index % 12) + 1
  return { ...time, year, month, day: Math.min(time.day, daysInMonth(year, month)) }
}

function inRange(time: WallTime): boolean {
  return time.year >= MIN_YEAR && time.year <= MAX_YEAR
}

const sameDay = (a: WallTime, b: WallTime) => a.year === b.year && a.month === b.month && a.day === b.day

/** 子时取 00:00 而不是 23:00：23 点后日柱已换成次日，留在所选这一天更直观 */
function branchStartHour(index: number): number {
  return index === 0 ? 0 : index * 2 - 1
}

function branchIndexOfHour(hour: number): number {
  return Math.floor(((hour + 1) % 24) / 2)
}

interface DayCell {
  time: WallTime
  inMonth: boolean
  /** 农历日；初一写月名，逢节气写节气 */
  lunar: string
  solarTerm: boolean
}

function monthCells(year: number, month: number): DayCell[] {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const lead = (first.getUTCDay() + 6) % 7 // 周一为一周之首
  const total = Math.ceil((lead + daysInMonth(year, month)) / 7) * 7
  const cells: DayCell[] = []
  for (let offset = 0; offset < total; offset++) {
    const date = new Date(Date.UTC(year, month - 1, 1 - lead + offset))
    const time: WallTime = {
      year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), hour: 0, minute: 0,
    }
    let lunar = ''
    let solarTerm = false
    try {
      const lunarDay = Solar.fromYmd(time.year, time.month, time.day).getLunar()
      const term = lunarDay.getJieQi()
      if (term) {
        lunar = term
        solarTerm = true
      } else {
        lunar = lunarDay.getDay() === 1 ? `${lunarDay.getMonthInChinese()}月` : lunarDay.getDayInChinese()
      }
    } catch {
      /* 超出农历库范围的格子不写农历 */
    }
    cells.push({ time, inMonth: time.month === month, lunar, solarTerm })
  }
  return cells
}

interface DateTimePickerProps {
  value: string
  onChange: (value: string) => void
  timezone: string
  label: string
  disabled?: boolean
  invalid?: boolean
  /** 挂载时直接展开（刚切到“指定时间”时） */
  defaultOpen?: boolean
}

export function DateTimePicker({
  value,
  onChange,
  timezone,
  label,
  disabled = false,
  invalid = false,
  defaultOpen = false,
}: DateTimePickerProps) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const baseId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(defaultOpen && !disabled)

  const selected = useMemo(
    () => parseWallTime(value) ?? parseWallTime(wallTimeInZone(new Date(), timezone))!,
    [value, timezone],
  )
  const [view, setView] = useState(() => ({ year: selected.year, month: selected.month }))
  const [focusDay, setFocusDay] = useState<WallTime>(selected)
  const focusPendingRef = useRef(false)
  const today = useMemo(() => parseWallTime(wallTimeInZone(new Date(), timezone)), [timezone])

  const cells = useMemo(() => (open ? monthCells(view.year, view.month) : []), [open, view])

  const calendar = useMemo(() => {
    const date = zonedWallTimeToDate(value, timezone)
    return date ? buildCalendar(date, timezone) : null
  }, [value, timezone])

  useEffect(() => {
    if (!open) return
    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutside)
    return () => document.removeEventListener('pointerdown', closeOnOutside)
  }, [open])

  // 键盘移动后把焦点送到对应的日子上
  useEffect(() => {
    if (!open || !focusPendingRef.current) return
    const key = formatWallTime({ ...focusDay, hour: 0, minute: 0 }).slice(0, 10)
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${key}"]`)?.focus()
    focusPendingRef.current = false
  }, [open, focusDay, cells])

  function commit(next: WallTime) {
    if (!inRange(next)) return
    onChange(formatWallTime(next))
  }

  function openPicker() {
    setView({ year: selected.year, month: selected.month })
    setFocusDay(selected)
    focusPendingRef.current = true
    setOpen(true)
  }

  function close(restoreFocus: boolean) {
    setOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }

  function moveView(months: number) {
    const next = shiftMonth({ ...focusDay, year: view.year, month: view.month, day: 1 }, months)
    if (!inRange(next)) return
    setView({ year: next.year, month: next.month })
  }

  function moveFocus(next: WallTime) {
    if (!inRange(next)) return
    setFocusDay(next)
    setView({ year: next.year, month: next.month })
    focusPendingRef.current = true
  }

  function pickDay(day: WallTime) {
    if (!inRange(day)) return
    setFocusDay(day)
    if (day.month !== view.month || day.year !== view.year) setView({ year: day.year, month: day.month })
    commit({ ...selected, year: day.year, month: day.month, day: day.day })
  }

  function onGridKeyDown(event: KeyboardEvent) {
    const moves: Record<string, () => WallTime> = {
      ArrowLeft: () => shiftDay(focusDay, -1),
      ArrowRight: () => shiftDay(focusDay, 1),
      ArrowUp: () => shiftDay(focusDay, -7),
      ArrowDown: () => shiftDay(focusDay, 7),
      PageUp: () => shiftMonth(focusDay, event.shiftKey ? -12 : -1),
      PageDown: () => shiftMonth(focusDay, event.shiftKey ? 12 : 1),
      Home: () => shiftDay(focusDay, -((new Date(Date.UTC(focusDay.year, focusDay.month - 1, focusDay.day)).getUTCDay() + 6) % 7)),
      End: () => shiftDay(focusDay, 6 - ((new Date(Date.UTC(focusDay.year, focusDay.month - 1, focusDay.day)).getUTCDay() + 6) % 7)),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    moveFocus(move())
  }

  function onPanelKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    }
  }

  const weekdays = isEn ? WEEKDAYS_EN : WEEKDAYS_ZH
  const monthTitle = isEn
    ? `${MONTHS_EN[view.month - 1]} ${view.year}`
    : `${view.year}年${pad(view.month)}月`
  const activeBranch = branchIndexOfHour(selected.hour)
  const displayValue = `${selected.year}-${pad(selected.month)}-${pad(selected.day)} ${pad(selected.hour)}:${pad(selected.minute)}`
  const lunarMonthDay = calendar ? (calendar.lunarText.split(' ')[1] ?? calendar.lunarText) : ''
  const pillars = calendar
    ? `${calendar.ganzhi.year}${isEn ? ' ' : '年 '}${calendar.ganzhi.month}${isEn ? ' ' : '月 '}${calendar.ganzhi.day}${isEn ? ' ' : '日 '}${calendar.ganzhi.hour}${isEn ? '' : '时'}`
    : ''

  return (
    <div ref={rootRef} className="dt-picker" data-open={open} data-invalid={invalid || undefined}>
      <button
        ref={triggerRef}
        type="button"
        className="dt-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${baseId}-panel`}
        aria-label={`${label}${isEn ? ': ' : '：'}${displayValue}`}
        disabled={disabled}
        onClick={() => (open ? close(false) : openPicker())}
      >
        <span className="dt-picker-trigger-text">
          <span className="dt-picker-value">{displayValue}</span>
          {calendar && (
            <span className="dt-picker-detail">
              <span>{pillars}</span>
              <span className="dt-picker-detail-lunar">
                {/* 年份已在上面写明，农历只留月日 */}
                {isEn ? `Lunar ${lunarMonthDay}` : `农历${lunarMonthDay}`}
              </span>
            </span>
          )}
        </span>
        <CaretDown size={16} aria-hidden="true" className="dt-picker-caret" />
      </button>

      {open && (
        <div
          id={`${baseId}-panel`}
          className="dt-picker-panel"
          role="dialog"
          aria-label={label}
          onKeyDown={onPanelKeyDown}
        >
          <div className="dt-picker-body">
            <section className="dt-picker-calendar" aria-label={isEn ? 'Date' : '日期'}>
              <div className="dt-picker-nav">
                <button
                  type="button"
                  className="dt-picker-nav-btn"
                  aria-label={isEn ? 'Previous year' : '上一年'}
                  disabled={view.year <= MIN_YEAR}
                  onClick={() => moveView(-12)}
                >
                  «
                </button>
                <button
                  type="button"
                  className="dt-picker-nav-btn"
                  aria-label={isEn ? 'Previous month' : '上个月'}
                  disabled={view.year <= MIN_YEAR && view.month === 1}
                  onClick={() => moveView(-1)}
                >
                  <CaretLeft size={14} aria-hidden="true" />
                </button>
                <span className="dt-picker-month" aria-live="polite">{monthTitle}</span>
                <button
                  type="button"
                  className="dt-picker-nav-btn"
                  aria-label={isEn ? 'Next month' : '下个月'}
                  disabled={view.year >= MAX_YEAR && view.month === 12}
                  onClick={() => moveView(1)}
                >
                  <CaretRight size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="dt-picker-nav-btn"
                  aria-label={isEn ? 'Next year' : '下一年'}
                  disabled={view.year >= MAX_YEAR}
                  onClick={() => moveView(12)}
                >
                  »
                </button>
              </div>

              <div className="dt-picker-weekdays" aria-hidden="true">
                {weekdays.map((day) => <span key={day}>{day}</span>)}
              </div>
              <div
                ref={gridRef}
                className="dt-picker-grid"
                role="group"
                aria-label={monthTitle}
                onKeyDown={onGridKeyDown}
              >
                {cells.map((cell) => {
                  const key = formatWallTime(cell.time).slice(0, 10)
                  const isSelected = sameDay(cell.time, selected)
                  const isFocus = sameDay(cell.time, focusDay)
                  const isToday = today ? sameDay(cell.time, today) : false
                  const outOfRange = !inRange(cell.time)
                  return (
                    <button
                      key={key}
                      type="button"
                      data-day={key}
                      className={cn(
                        'dt-picker-day',
                        !cell.inMonth && 'is-outside',
                        isToday && 'is-today',
                        cell.solarTerm && 'is-term',
                      )}
                      aria-pressed={isSelected}
                      aria-label={isEn
                        ? `${MONTHS_EN[cell.time.month - 1]} ${cell.time.day}, ${cell.time.year}${cell.lunar ? ` · ${cell.lunar}` : ''}`
                        : `${cell.time.year}年${cell.time.month}月${cell.time.day}日${cell.lunar ? ` ${cell.solarTerm ? '' : '农历'}${cell.lunar}` : ''}`}
                      tabIndex={isFocus ? 0 : -1}
                      disabled={outOfRange}
                      onClick={() => pickDay(cell.time)}
                    >
                      <span className="dt-picker-day-num">{cell.time.day}</span>
                      <span className="dt-picker-day-lunar" aria-hidden="true">{cell.lunar}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="dt-picker-time" aria-label={isEn ? 'Time' : '时间'}>
              <div className="dt-picker-clock">
                <TimeSegment
                  label={isEn ? 'Hour' : '时'}
                  value={selected.hour}
                  max={23}
                  onChange={(hour) => commit({ ...selected, hour })}
                />
                <span className="dt-picker-colon" aria-hidden="true">:</span>
                <TimeSegment
                  label={isEn ? 'Minute' : '分'}
                  value={selected.minute}
                  max={59}
                  onChange={(minute) => commit({ ...selected, minute })}
                />
              </div>

              <div className="dt-picker-shichen-label">{isEn ? 'Double Hours' : '十二时辰'}</div>
              <div className="dt-picker-shichen" role="group" aria-label={isEn ? 'Double hours' : '十二时辰'}>
                {BRANCHES.map((branch: Branch, index) => (
                  <button
                    key={branch}
                    type="button"
                    className="dt-picker-branch"
                    aria-pressed={index === activeBranch}
                    aria-label={isEn
                      ? `${BRANCH_PINYIN[branch]} (${branch}) ${shichenRange(branch)}`
                      : `${branch}时 ${shichenRange(branch)}`}
                    onClick={() => commit({ ...selected, hour: branchStartHour(index), minute: 0 })}
                  >
                    <span className="dt-picker-branch-char">{branch}</span>
                    <span className="dt-picker-branch-range">{shichenRange(branch).replace(/:00/g, '')}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="dt-picker-footer">
            <button
              type="button"
              className="dt-picker-footer-btn"
              onClick={() => {
                const now = parseWallTime(wallTimeInZone(new Date(), timezone))
                if (!now) return
                commit(now)
                setView({ year: now.year, month: now.month })
                setFocusDay(now)
              }}
            >
              {isEn ? 'Now' : '回到此刻'}
            </button>
            <button type="button" className="dt-picker-footer-btn is-primary" onClick={() => close(true)}>
              {isEn ? 'Done' : '完成'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** 时、分各一格：两侧加减，中间可直接输入，上下方向键微调 */
function TimeSegment({
  label,
  value,
  max,
  onChange,
}: {
  label: string
  value: number
  max: number
  onChange: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const wrap = (next: number) => ((next % (max + 1)) + max + 1) % (max + 1)

  function commitDraft() {
    if (draft === null) return
    const parsed = Number(draft)
    if (draft !== '' && Number.isInteger(parsed) && parsed >= 0 && parsed <= max) onChange(parsed)
    setDraft(null)
  }

  return (
    <div className="dt-picker-segment">
      <span className="dt-picker-segment-label">{label}</span>
      <div className="dt-picker-segment-row">
        <button
          type="button"
          className="dt-picker-step"
          aria-label={`${label} −1`}
          onClick={() => onChange(wrap(value - 1))}
        >
          <Minus size={12} aria-hidden="true" />
        </button>
        <input
          className="dt-picker-segment-input"
          value={draft ?? pad(value)}
          inputMode="numeric"
          maxLength={2}
          aria-label={label}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 2))}
          onBlur={commitDraft}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commitDraft()
            } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault()
              setDraft(null)
              onChange(wrap(value + (event.key === 'ArrowUp' ? 1 : -1)))
            }
          }}
        />
        <button
          type="button"
          className="dt-picker-step"
          aria-label={`${label} +1`}
          onClick={() => onChange(wrap(value + 1))}
        >
          <Plus size={12} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
