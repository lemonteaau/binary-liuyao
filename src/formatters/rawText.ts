import type { ChartData } from '@/types'
import { INPUT_METHOD_LABELS, lineTransformOf } from '@/engine'
import { CANONICAL_URL } from '@/lib/seo'

export const DEFAULT_AI_INSTRUCTION = '请根据以上六爻排盘进行分析。'
export const RAW_TEXT_SOURCE_LINE = `排盘来源：HEX//64 六爻排盘 ${new URL(CANONICAL_URL).host}`

export interface RawTextOptions {
  /** 是否在末尾附加 AI 指令 */
  includeAiInstruction: boolean
  /** 用户自定义的 AI 指令 */
  aiInstructionPrompt?: string
  /** 是否在排盘内容后注明来源网址 */
  includeSource?: boolean
  /** 用户填写的所问之事；为空时不输出 */
  question?: string
  /** 是否在动爻汇总后列出变卦全部六爻（含静爻所在之位）；静卦无变卦时不输出 */
  includeFullResult?: boolean
}

const LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'] as const

/** "2026-08-24 15:42:37" → { date: "2026-08-24", hhmmss: "15:42:37" } */
function splitGregorian(gregorian: string): { date: string; time: string } {
  const [date = '', time = ''] = gregorian.split(' ')
  return { date, time }
}

export function formatRawText(chart: ChartData, options: RawTextOptions): string {
  const method = INPUT_METHOD_LABELS[chart.inputMethod]
  const { calendar, lines } = chart
  const { date, time } = splitGregorian(calendar.gregorian)
  const [y, mo, d] = date.split('-')
  const [hh, mi] = time.split(':')

  // 各爻逐条描述（自上爻至初爻），纯文本、非表格
  const lineLines: string[] = []
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i]!
    const p = line.primary
    const parts: string[] = []
    if (p.spirit) parts.push(p.spirit)
    parts.push(`${p.relation}${p.najia.stem}${p.najia.branch}${p.najia.element}`)
    const fu = chart.fuShen.find((f) => f.index === i)
    if (fu) {
      parts.push(`伏神${fu.relation}${fu.najia.stem}${fu.najia.branch}${fu.najia.element}`)
    }
    if (p.shiYing) parts.push(p.shiYing)
    parts.push(line.yang ? (line.mutating ? '老阳动' : '少阳') : (line.mutating ? '老阴动' : '少阴'))
    if (line.mutating) {
      const r = line.result
      parts.push('变')
      const transform = lineTransformOf(line)
      parts.push(`${r.relation}${r.najia.stem}${r.najia.branch}${r.najia.element}${transform ? `（${transform}）` : ''}`)
    }
    lineLines.push(`${LINE_NAMES[i]}：${parts.join(' ')}`)
  }

  // 宫位 · 世数（含游魂、归魂）· 六冲六合，与结果页和分享图写法一致
  const attrOf = (info: ChartData['primary']): string =>
    [info.palace, info.palaceRank, info.attribute].filter(Boolean).join(' · ')

  const shenshaLines = chart.shensha
    .filter((s) => s.branches.length > 0)
    .map((s) => `${s.name}—${s.branches.join('')}`)

  const question = options.question?.trim().replace(/\s+/g, ' ') ?? ''
  const aiInstructionPrompt = (options.aiInstructionPrompt ?? DEFAULT_AI_INSTRUCTION).trim()
  const includeAiInstruction = options.includeAiInstruction && aiInstructionPrompt.length > 0
  // 提示词以冒号收尾（如“要分析的问题是：”）时，问题直接接在冒号后；否则放在排盘第一行
  const questionInPrompt = Boolean(question) && includeAiInstruction && /[:：]$/.test(aiInstructionPrompt)

  const out: string[] = []
  if (question && !questionInPrompt) {
    out.push(`所问之事：${question}`)
    out.push('')
  }
  out.push(`起卦方式：${method}`)
  out.push('')
  out.push(`公历时间：${y}年${mo}月${d}日 ${hh}时${mi}分`)
  out.push(`农历时间：${calendar.lunarText}日 ${calendar.hourZhi}时`)
  out.push('')
  out.push(`干支：${calendar.ganzhi.year}年 ${calendar.ganzhi.month}月 ${calendar.ganzhi.day}日 ${calendar.ganzhi.hour}时`)
  out.push(`日空：${calendar.xunKong.join('')}`)
  out.push('')
  if (shenshaLines.length > 0) {
    out.push('神煞：')
    out.push(...shenshaLines)
    out.push('')
  }
  out.push(`卦身：${chart.guaShen.branch}`)
  out.push('')
  out.push(`本卦：${chart.primary.record.chineseName}（${attrOf(chart.primary)}）`)
  out.push(`变卦：${chart.result.record.chineseName}（${attrOf(chart.result)}）`)
  out.push('')
  out.push('卦爻：')
  out.push(...lineLines)
  // 与卦爻同样自上而下列出，静卦写明无动爻
  const movingNames = [...lines]
    .filter((line) => line.mutating)
    .sort((a, b) => b.index - a.index)
    .map((line) => LINE_NAMES[line.index])
  out.push(`动爻汇总：${movingNames.length > 0 ? movingNames.join('、') : '无（六爻安静）'}`)

  // 变卦完整六爻：静爻之位按传统不作化出论，标题注明仅作对照，避免读者或 AI 当成变化去断
  if (options.includeFullResult && movingNames.length > 0) {
    out.push('')
    out.push('变卦六爻（静爻之位仅作对照，不作化出论）：')
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i]!
      const r = line.result
      const mark = line.mutating ? '（动爻所化）' : ''
      out.push(`${LINE_NAMES[i]}：${r.relation}${r.najia.stem}${r.najia.branch}${r.najia.element}${mark}`)
    }
  }

  if (options.includeSource) {
    out.push('')
    out.push(RAW_TEXT_SOURCE_LINE)
  }

  if (includeAiInstruction) {
    out.push('')
    out.push(questionInPrompt ? `${aiInstructionPrompt}${question}` : aiInstructionPrompt)
  }

  return out.join('\n')
}
