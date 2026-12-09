// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import { generateChart } from '@/engine'
import { formatRawText } from '@/formatters/rawText'
import { wallTimeInZone, zonedWallTimeToDate } from '@/lib/cast-time'
import { buildShareUrl, parseShareLink } from '@/lib/share-link'

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('指定时区墙上时间换算', () => {
  it('按排盘时区解释，而不是浏览器时区', () => {
    expect(zonedWallTimeToDate('2026-03-01T08:30', 'Asia/Shanghai')?.toISOString())
      .toBe('2026-03-01T00:30:00.000Z')
    expect(zonedWallTimeToDate('2026-03-01T08:30', 'Australia/Adelaide')?.toISOString())
      .toBe('2026-02-28T22:00:00.000Z')
    expect(wallTimeInZone(new Date('2026-03-01T00:30:00Z'), 'Asia/Shanghai')).toBe('2026-03-01T08:30')
  })

  it('夏令时：重复的一小时取较早一次，跳过的时刻顺延', () => {
    // 纽约 2026-11-01 01:30 出现两次
    expect(zonedWallTimeToDate('2026-11-01T01:30', 'America/New_York')?.toISOString())
      .toBe('2026-11-01T05:30:00.000Z')
    // 纽约 2026-03-08 02:30 不存在
    const skipped = zonedWallTimeToDate('2026-03-08T02:30', 'America/New_York')
    expect(skipped?.toISOString()).toBe('2026-03-08T07:30:00.000Z')
  })

  it('拒绝无效日期、超出范围和无效时区', () => {
    expect(zonedWallTimeToDate('2026-02-30T08:00', 'Asia/Shanghai')).toBeNull()
    expect(zonedWallTimeToDate('1899-12-31T08:00', 'Asia/Shanghai')).toBeNull()
    expect(zonedWallTimeToDate('', 'Asia/Shanghai')).toBeNull()
    expect(zonedWallTimeToDate('2026-03-01T08:30', 'Not/AZone')).toBeNull()
  })
})

describe('指定时间的排盘', () => {
  const chart = generateChart({
    inputMethod: 'manual',
    rawLines: [7, 8, 7, 8, 7, 9],
    when: new Date('2026-03-01T00:30:00Z'),
    timezone: 'Asia/Shanghai',
    timeSpecified: true,
  })

  it('复制排盘时注明指定时间', () => {
    const text = formatRawText(chart, { includeAiInstruction: false })
    expect(text).toContain('公历时间：2026年03月01日 08时30分（指定时间）')
    const en = formatRawText(chart, { includeAiInstruction: false, locale: 'en' })
    expect(en).toContain('[set manually]')
  })

  it('分享链接带上指定时间标记并能还原', () => {
    const url = new URL(buildShareUrl(chart, 'https://example.com/'))
    const parsed = parseShareLink(new URLSearchParams(url.hash.slice(1)))
    expect(parsed?.timeSpecified).toBe(true)
    expect(parsed?.when?.toISOString()).toBe('2026-03-01T00:30:00.000Z')

    const live = generateChart({ inputMethod: 'manual', rawLines: [7, 8, 7, 8, 7, 9], timezone: 'Asia/Shanghai' })
    const liveUrl = new URL(buildShareUrl(live, 'https://example.com/'))
    expect(parseShareLink(new URLSearchParams(liveUrl.hash.slice(1)))?.timeSpecified).toBeUndefined()
  })
})

describe('起卦页的起卦时间开关', () => {
  function setup() {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline in test')))
    localStorage.setItem('hex64.settings.v1', JSON.stringify({ animation: false, timezone: 'Asia/Shanghai' }))
    render(<App />)
  }

  it('手动排卦可按指定时间排盘，结果页标注指定时间', async () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: /手动排卦/ }))
    const group = screen.getByRole('group', { name: '起卦时间' })
    expect(within(group).getByRole('button', { name: '此刻' }).getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(within(group).getByRole('button', { name: '指定时间' }))
    const input = screen.getByLabelText('指定起卦时间') as HTMLInputElement
    expect(input.value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)

    fireEvent.change(input, { target: { value: '' } })
    expect(screen.getByRole('button', { name: '生成排盘 →' })).toHaveProperty('disabled', true)

    fireEvent.change(input, { target: { value: '2025-06-15T09:20' } })
    fireEvent.click(screen.getByRole('button', { name: '生成排盘 →' }))
    await waitFor(() => expect(window.location.pathname).toBe('/result'))
    expect(screen.getAllByText('2025-06-15 09:20:00').length).toBeGreaterThan(0)
    expect(screen.getAllByText('指定时间').length).toBeGreaterThan(0)
  })

  it('切换起卦方式后保留指定时间，时间起卦按指定时间推演', async () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: /手动排卦/ }))
    fireEvent.click(within(screen.getByRole('group', { name: '起卦时间' })).getByRole('button', { name: '指定时间' }))
    fireEvent.change(screen.getByLabelText('指定起卦时间'), { target: { value: '2025-06-15T09:20' } })

    fireEvent.click(screen.getByRole('button', { name: /时间起卦/ }))
    expect(screen.getByText('使用指定时间')).toBeTruthy()
    expect(screen.getAllByText('2025-06-15 09:20:00').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: '点击以指定时间起卦' }))
    await waitFor(() => expect(window.location.pathname).toBe('/result'))
    expect(screen.getAllByText('2025-06-15 09:20:00').length).toBeGreaterThan(0)
  })
})
