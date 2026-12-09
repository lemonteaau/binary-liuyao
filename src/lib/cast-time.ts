/**
 * 指定起卦时间：用户在 <input type="datetime-local"> 里填的是“某时区的墙上时间”，
 * 这里负责它和真实时刻之间的换算。浏览器本身的时区不参与，只认排盘所用的 IANA 时区。
 */

/** 农历库可靠覆盖的范围，超出就不让排 */
export const CAST_TIME_MIN = '1901-01-01T00:00'
export const CAST_TIME_MAX = '2099-12-31T23:59'

const WALL_TIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/

const formatterCache = new Map<string, Intl.DateTimeFormat>()

function formatterFor(timezone: string): Intl.DateTimeFormat {
  let formatter = formatterCache.get(timezone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
    formatterCache.set(timezone, formatter)
  }
  return formatter
}

function zonedParts(date: Date, timezone: string): Record<string, number> {
  const parts = formatterFor(timezone).formatToParts(date)
  return Object.fromEntries(
    parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]),
  )
}

/** 该时区在这一刻相对 UTC 的偏移（毫秒） */
function offsetAt(date: Date, timezone: string): number {
  const p = zonedParts(date, timezone)
  const asUtc = Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!, p.second!)
  return asUtc - Math.floor(date.getTime() / 1000) * 1000
}

/** 某一刻在指定时区的墙上时间，格式与 datetime-local 一致：YYYY-MM-DDTHH:mm */
export function wallTimeInZone(date: Date, timezone: string): string {
  try {
    const p = zonedParts(date, timezone)
    const pad = (value: number | undefined) => String(value ?? 0).padStart(2, '0')
    return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`
  } catch {
    return date.toISOString().slice(0, 16)
  }
}

/**
 * 把指定时区的墙上时间换算成真实时刻；格式不对、超出范围或时区无效时返回 null。
 * 夏令时回拨重复的那一小时取较早的一次；拨快跳过、实际不存在的时刻顺延到拨快之后。
 */
export function zonedWallTimeToDate(value: string, timezone: string): Date | null {
  const match = WALL_TIME_PATTERN.exec(value.trim())
  if (!match) return null
  const normalized = value.trim().slice(0, 16)
  if (normalized < CAST_TIME_MIN || normalized > CAST_TIME_MAX) return null

  const [, year, month, day, hour, minute, second = '0'] = match
  const wall = Date.UTC(
    Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second),
  )
  // 2 月 30 日之类会被 Date.UTC 进位，进位了就是无效日期
  const check = new Date(wall)
  if (check.getUTCDate() !== Number(day) || check.getUTCMonth() !== Number(month) - 1) return null

  try {
    const first = wall - offsetAt(new Date(wall), timezone)
    const refined = wall - offsetAt(new Date(first), timezone)
    const candidates = [Math.min(first, refined), Math.max(first, refined)]
    const exact = candidates.find((time) => wallTimeInZone(new Date(time), timezone) === normalized)
    return new Date(exact ?? candidates[1]!)
  } catch {
    return null
  }
}
