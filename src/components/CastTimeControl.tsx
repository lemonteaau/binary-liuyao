import { createContext, useContext, useMemo, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import { CAST_TIME_MAX, CAST_TIME_MIN, wallTimeInZone, zonedWallTimeToDate } from '@/lib/cast-time'
import { cn } from '@/lib/cn'
import { useLocale } from '@/lib/i18n'
import { formatTimezone } from '@/lib/timezone-display'

/**
 * 起卦时间：默认取起卦当下；补录、复盘时可改成指定时间。
 * 状态放在起卦页一层，切换起卦方式时保留用户填好的时间。
 */
interface CastTimeState {
  custom: boolean
  /** datetime-local 的值：排盘时区的墙上时间 */
  value: string
}

type CastTimeContextValue = [CastTimeState, Dispatch<SetStateAction<CastTimeState>>]

const DEFAULT_STATE: CastTimeState = { custom: false, value: '' }

const CastTimeContext = createContext<CastTimeContextValue | null>(null)

export function CastTimeProvider({ children }: { children: ReactNode }) {
  const value = useState<CastTimeState>(DEFAULT_STATE)
  return <CastTimeContext.Provider value={value}>{children}</CastTimeContext.Provider>
}

export interface CastTimeChoice {
  /** 缺省表示用起卦当下 */
  when?: Date
  timeSpecified: boolean
}

export function useCastTime(timezone: string) {
  const context = useContext(CastTimeContext)
  const [state, setState] = context ?? [DEFAULT_STATE, () => {}]
  const customDate = useMemo(
    () => (state.custom ? zonedWallTimeToDate(state.value, timezone) : null),
    [state.custom, state.value, timezone],
  )
  return {
    state,
    setState,
    customDate,
    invalid: state.custom && customDate === null,
    /** 本次起卦用的时间；指定时间填得不对时返回 null，不能起卦 */
    resolve(): CastTimeChoice | null {
      if (!state.custom) return { timeSpecified: false }
      return customDate ? { when: customDate, timeSpecified: true } : null
    },
  }
}

export function CastTimeControl({ timezone, disabled = false }: { timezone: string; disabled?: boolean }) {
  const locale = useLocale()
  const isEn = locale === 'en'
  const { state, setState, invalid, customDate } = useCastTime(timezone)
  // 时区名称按指定的那天取，夏令时与否才对得上
  const zoneName = formatTimezone(timezone, customDate ?? undefined, locale)

  function choose(custom: boolean) {
    setState((previous) => ({
      custom,
      // 第一次切到指定时间时先填上此刻，用户只需改动差的部分
      value: custom && !previous.value ? wallTimeInZone(new Date(), timezone) : previous.value,
    }))
  }

  return (
    <div className="cast-time" role="group" aria-label={isEn ? 'Casting time' : '起卦时间'}>
      <div className="cast-time-row">
        <span className="cast-time-label">{isEn ? 'Casting Time' : '起卦时间'}</span>
        <span className="cast-time-options">
          <button
            type="button"
            className="cast-time-option"
            aria-pressed={!state.custom}
            disabled={disabled}
            onClick={() => choose(false)}
          >
            {isEn ? 'Now' : '此刻'}
          </button>
          <button
            type="button"
            className="cast-time-option"
            aria-pressed={state.custom}
            disabled={disabled}
            onClick={() => choose(true)}
          >
            {isEn ? 'Set Time' : '指定时间'}
          </button>
        </span>
      </div>
      {state.custom && (
        <>
          <input
            type="datetime-local"
            className={cn('cast-time-input', invalid && 'cast-time-input-invalid')}
            value={state.value}
            min={CAST_TIME_MIN}
            max={CAST_TIME_MAX}
            step={60}
            disabled={disabled}
            aria-invalid={invalid}
            aria-label={isEn ? 'Specified casting time' : '指定起卦时间'}
            onChange={(event) => {
              const value = event.target.value
              setState((previous) => ({ ...previous, value }))
            }}
          />
          {invalid ? (
            <p className="cast-time-note cast-time-note-error" role="alert">
              {isEn
                ? 'Enter a valid date and time between 1901 and 2099.'
                : '请填写 1901—2099 年间的有效日期和时间。'}
            </p>
          ) : (
            <p className="cast-time-note">
              {isEn
                ? `Interpreted in ${zoneName}. The chart will be marked “Set Time”.`
                : `按${zoneName}计算；排盘会注明“指定时间”。`}
            </p>
          )}
        </>
      )}
    </div>
  )
}
