// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { CrtFx } from '@/App'
import { DEFAULT_AI_INSTRUCTION } from '@/formatters/rawText'
import { SettingsPage } from '@/pages/SettingsPage'
import { SettingsProvider, useSettings } from '@/store/settings'

const STORAGE_KEY = 'hex64.settings.v1'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  delete document.documentElement.dataset.fontSize
  delete document.documentElement.dataset.motion
  delete document.documentElement.dataset.screenFx
  delete document.documentElement.dataset.typeface
})

function SettingsProbe() {
  const { settings, setFontSize } = useSettings()

  return (
    <div>
      <output aria-label="当前字号">{settings.fontSize}</output>
      <button type="button" onClick={() => setFontSize('small')}>
        使用小字号
      </button>
    </div>
  )
}

describe('SettingsProvider 字号设置', () => {
  it('默认使用标准字号，并同步到根节点和本地存储', async () => {
    render(
      <SettingsProvider>
        <SettingsProbe />
      </SettingsProvider>,
    )

    expect(screen.getByLabelText('当前字号').textContent).toBe('standard')
    expect(document.documentElement.dataset.fontSize).toBe('standard')

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { fontSize?: string }
      expect(stored.fontSize).toBe('standard')
    })
  })

  it('旧版设置缺少字号时回退为标准字号', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ timezone: 'UTC', animation: false }))

    render(
      <SettingsProvider>
        <SettingsProbe />
      </SettingsProvider>,
    )

    expect(screen.getByLabelText('当前字号').textContent).toBe('standard')
    expect(document.documentElement.dataset.fontSize).toBe('standard')
  })

  it('切换字号后立即应用、持久化，并在重新挂载时恢复', async () => {
    const firstRender = render(
      <SettingsProvider>
        <SettingsProbe />
      </SettingsProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: '使用小字号' }))

    expect(screen.getByLabelText('当前字号').textContent).toBe('small')
    expect(document.documentElement.dataset.fontSize).toBe('small')

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { fontSize?: string }
      expect(stored.fontSize).toBe('small')
    })

    firstRender.unmount()
    render(
      <SettingsProvider>
        <SettingsProbe />
      </SettingsProvider>,
    )

    expect(screen.getByLabelText('当前字号').textContent).toBe('small')
    expect(document.documentElement.dataset.fontSize).toBe('small')
  })
})

describe('动效设置', () => {
  it('关闭动效时立即移除动态 CRT 光带，但保留静态扫描线', () => {
    const { container } = render(
      <SettingsProvider>
        <CrtFx />
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    expect(container.querySelector('.fx-roll')).toBeTruthy()
    expect(container.querySelector('.fx-flicker')).toBeTruthy()
    expect(container.querySelector('.fx-scanlines')).toBeTruthy()

    const animationControls = screen.getByRole('group', { name: '动画开关' })
    fireEvent.click(within(animationControls).getByRole('button', { name: '关' }))

    expect(container.querySelector('.fx-roll')).toBeNull()
    expect(container.querySelector('.fx-flicker')).toBeNull()
    expect(container.querySelector('.fx-scanlines')).toBeTruthy()
  })
})

describe('正文字体设置', () => {
  it('默认像素字体，旧版或无效设置也回退为像素字体', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ typeface: 'comic' }))

    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    const controls = screen.getByRole('group', { name: '正文字体' })
    expect(within(controls).getByRole('button', { name: '像素' }).getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.typeface).toBe('pixel')
  })

  it('切换为清晰字体后立即应用、持久化，并在重新挂载时恢复', async () => {
    const firstRender = render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    fireEvent.click(within(screen.getByRole('group', { name: '正文字体' })).getByRole('button', { name: '清晰' }))

    expect(document.documentElement.dataset.typeface).toBe('clear')
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { typeface?: string }
      expect(stored.typeface).toBe('clear')
    })

    firstRender.unmount()
    delete document.documentElement.dataset.typeface
    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    expect(document.documentElement.dataset.typeface).toBe('clear')
  })
})

describe('音效设置', () => {
  it('默认关闭，旧版设置缺少该项时也保持关闭', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ timezone: 'UTC', animation: true }))

    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    const controls = screen.getByRole('group', { name: '音效开关' })
    expect(within(controls).getByRole('button', { name: '关' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('打开后持久化，并在重新挂载时恢复', async () => {
    const firstRender = render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    // jsdom 没有 Web Audio，打开音效也不应报错
    fireEvent.click(within(screen.getByRole('group', { name: '音效开关' })).getByRole('button', { name: '开' }))
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { sound?: boolean }
      expect(stored.sound).toBe(true)
    })

    firstRender.unmount()
    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    const controls = screen.getByRole('group', { name: '音效开关' })
    expect(within(controls).getByRole('button', { name: '开' }).getAttribute('aria-pressed')).toBe('true')
  })
})

describe('AI 指令设置', () => {
  it('旧版设置自动补上默认提示词', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ aiInstruction: true }))

    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    expect((screen.getByLabelText('自定义提示词') as HTMLTextAreaElement).value).toBe(DEFAULT_AI_INSTRUCTION)
  })

  it('自定义提示词会持久化，并在重新挂载时恢复', async () => {
    const firstRender = render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    fireEvent.change(screen.getByLabelText('自定义提示词'), {
      target: { value: '请先用白话总结，再逐项分析。' },
    })

    expect(screen.getByRole('status').textContent).toBe('正在保存…')

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as {
        aiInstructionPrompt?: string
      }
      expect(stored.aiInstructionPrompt).toBe('请先用白话总结，再逐项分析。')
      expect(screen.getByRole('status').textContent).toBe('已保存')
    })

    firstRender.unmount()
    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    expect((screen.getByLabelText('自定义提示词') as HTMLTextAreaElement).value)
      .toBe('请先用白话总结，再逐项分析。')
  })

  it('附上变卦完整六爻默认关闭，开启后写入本地存储', () => {
    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    const group = screen.getByRole('group', { name: '附上变卦完整六爻开关' })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).includeFullResult).toBe(false)

    fireEvent.click(within(group).getByRole('button', { name: '开' }))
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).includeFullResult).toBe(true)
  })

  it('本地存储不可用时明确提示保存失败', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage unavailable')
    })

    render(
      <SettingsProvider>
        <MemoryRouter><SettingsPage /></MemoryRouter>
      </SettingsProvider>,
    )

    fireEvent.change(screen.getByLabelText('自定义提示词'), {
      target: { value: '无法保存的提示词' },
    })

    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe('保存失败')
    })
    expect(screen.getByText(/浏览器当前无法写入本地存储/)).toBeTruthy()
  })
})
