import type { Locale } from './i18n'

const cachedLongFormatter: Map<string, Intl.DateTimeFormat> = new Map()

function getLongFormatter(timezone: string, intlLocale: string): Intl.DateTimeFormat | null {
  const key = `${intlLocale}|${timezone}`
  const cached = cachedLongFormatter.get(key)
  if (cached) return cached
  try {
    const formatter = new Intl.DateTimeFormat(intlLocale, {
      timeZone: timezone,
      timeZoneName: 'long',
    })
    cachedLongFormatter.set(key, formatter)
    return formatter
  } catch {
    return null
  }
}

/**
 * 获取时区的本地化长名称，例如 Asia/Shanghai -> 中国标准时间 (zh-CN) / China Standard Time (en-US)
 * 失败或不支持时返回 null
 */
export function getTimezoneLocaleName(
  timezone: string,
  locale: Locale = 'zh',
  date: Date = new Date(),
): string | null {
  const formatter = getLongFormatter(timezone, locale === 'en' ? 'en-US' : 'zh-CN')
  if (!formatter) return null
  try {
    const parts = formatter.formatToParts(date)
    const tzPart = parts.find((p) => p.type === 'timeZoneName')
    if (tzPart?.value) return tzPart.value
    return null
  } catch {
    return null
  }
}

/**
 * 获取时区的中文长名称，例如 Asia/Shanghai -> 中国标准时间
 * 失败或不支持时返回 null
 */
export function getTimezoneZhName(timezone: string, date: Date = new Date()): string | null {
  return getTimezoneLocaleName(timezone, 'zh', date)
}

/**
 * 用于下拉/标题等场景：本地化名称 + IANA
 * 例: Asia/Shanghai -> 中国标准时间 (Asia/Shanghai) 或 China Standard Time (Asia/Shanghai)
 */
export function formatTimezone(
  timezone: string,
  date: Date = new Date(),
  locale: Locale = 'zh',
): string {
  const name = getTimezoneLocaleName(timezone, locale, date)
  if (!name || name === timezone) return timezone
  if (name.includes(timezone)) return name
  return `${name} (${timezone})`
}

/**
 * 用于排盘元数据：本地化名称 + 偏移 + IANA
 * 例: Asia/Shanghai +08:00 -> 中国标准时间 +08:00 (Asia/Shanghai)
 */
export function formatTimezoneWithOffset(
  timezone: string,
  offset: string,
  date: Date = new Date(),
  locale: Locale = 'zh',
): string {
  const name = getTimezoneLocaleName(timezone, locale, date)
  if (!name || name === timezone) return `${timezone} ${offset}`
  if (name.includes(timezone)) return `${name} ${offset}`
  return `${name} ${offset} (${timezone})`
}

/**
 * 尝试从 gregorian 字符串解析日期，用于让夏令时名称与排盘当时一致
 * 使用排盘保存的 UTC 偏移，避免查看者时区影响夏令时名称。
 * 解析失败则回退到 now；省略偏移时兼容原来的本地时间解析。
 */
export function parseGregorianToDate(gregorian: string, utcOffset?: string): Date {
  const offset = utcOffset?.match(/^UTC([+-]\d{2}:\d{2})$/)?.[1] ?? ''
  const iso = gregorian.replace(' ', 'T') + offset
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? new Date() : d
}
