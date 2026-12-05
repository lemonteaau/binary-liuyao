import { HEXAGRAMS } from '@/data/hexagrams'
import { hexagramEn } from '@/lib/gua-en'
import type { HexagramRecord, LineValue } from '@/types'

function normalizeSearchToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

/**
 * 按卦名选择本卦（SELECT PRIMARY HEXAGRAM）：
 * 支持中文名包含匹配、核心卦名匹配、文王序号精确匹配、英文拼音与卦名匹配。
 */
export function searchHexagrams(query: string): HexagramRecord[] {
  const q = query.trim()
  if (q === '') return HEXAGRAMS
  if (/^\d{1,2}$/.test(q)) {
    const byNumber = HEXAGRAMS.find((h) => h.kingWenNumber === Number(q))
    if (byNumber) return [byNumber]
  }
  const lower = q.toLowerCase()
  const compact = normalizeSearchToken(q)
  return HEXAGRAMS.filter((h) => {
    if (h.chineseName.includes(q) || h.shortName.includes(q)) return true
    const en = hexagramEn(h.kingWenNumber)
    if (en.pinyin.toLowerCase().includes(lower) || en.title.toLowerCase().includes(lower)) {
      return true
    }
    if (compact.length > 0 && normalizeSearchToken(en.pinyin).includes(compact)) {
      return true
    }
    return false
  })
}

/** 由卦记录构造无动爻 rawLines */
export function rawLinesFromRecord(record: HexagramRecord):
  [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue] {
  return [0, 1, 2, 3, 4, 5].map((i) => ((record.bits >> i) & 1 ? 7 : 8)) as [
    LineValue, LineValue, LineValue, LineValue, LineValue, LineValue,
  ]
}
