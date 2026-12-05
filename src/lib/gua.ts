import { HEXAGRAMS, PURE_BITS, hexagramByBits, hexagramByKingWen } from '@/data/hexagrams'
import { TRIGRAMS, TRIGRAM_KEYS, type TrigramKey } from '@/data/trigrams'
import { zhouyiTextByKingWen, type ZhouyiHexagramText } from '@/data/zhouyi'
import { fuShenOf } from '@/engine/fushen'
import { guaShenOf } from '@/engine/gua-shen'
import { hexStateInfoOf, placementOf, shiYingOf } from '@/engine/hexagrams'
import { najiaForHexagram } from '@/engine/najia'
import { relationOf } from '@/engine/six-relations'
import type { Branch, Element, FuShenEntry, HexStateInfo, HexagramRecord, NajiaLine, SixRelation } from '@/types'

/** 六十四卦静态页：只含与起卦时间无关的内容（不含六神、旬空、神煞）。 */
export const GUA_INDEX_PATH = '/gua'
export const GUA_NUMBERS = Array.from({ length: 64 }, (_, index) => index + 1)

export function guaPath(kingWenNumber: number): string {
  return `${GUA_INDEX_PATH}/${kingWenNumber}`
}

/** `/gua/13` → 13；其他路径返回 null。 */
export function guaNumberFromPath(pathname: string): number | null {
  const match = /^\/gua\/([1-9]\d?)$/.exec(pathname)
  const number = match ? Number(match[1]) : NaN
  return number >= 1 && number <= 64 ? number : null
}

/** 「离宫归魂卦」「坤宫首卦」：首卦本身带「卦」字 */
export function palaceRankLabel(state: HexStateInfo): string {
  return `${state.palace}${state.palaceRank}${state.palaceRank === '首卦' ? '' : '卦'}`
}

export interface GuaLine {
  /** 0 = 初爻 */
  index: number
  yang: boolean
  najia: NajiaLine
  relation: SixRelation
  shiYing: '世' | '应' | null
}

export interface GuaProfile {
  record: HexagramRecord
  state: HexStateInfo
  classic: ZhouyiHexagramText
  upper: TrigramKey
  lower: TrigramKey
  palaceElement: Element
  lines: GuaLine[]
  fuShen: FuShenEntry[]
  guaShen: Branch
  /** 错卦（六爻全反） */
  cuo: HexagramRecord
  /** 综卦（上下颠倒） */
  zong: HexagramRecord
  /** 互卦（二三四爻为下卦，三四五爻为上卦） */
  hu: HexagramRecord
}

function reverseSixBits(bits: number): number {
  let reversed = 0
  for (let i = 0; i < 6; i++) reversed |= ((bits >> i) & 1) << (5 - i)
  return reversed
}

export function guaProfile(kingWenNumber: number): GuaProfile {
  const record = hexagramByKingWen(kingWenNumber)
  if (!record) throw new Error(`no hexagram for King Wen number ${kingWenNumber}`)
  const { bits } = record
  const { palaceKey, rank } = placementOf(bits)
  const palaceElement = TRIGRAMS[palaceKey].element
  const { shi, ying } = shiYingOf(rank)
  const najia = najiaForHexagram(record)
  const lines = najia.map((line, index): GuaLine => ({
    index,
    yang: Boolean((bits >> index) & 1),
    najia: line,
    relation: relationOf(line.element, palaceElement),
    shiYing: index === shi ? '世' : index === ying ? '应' : null,
  }))

  return {
    record,
    state: hexStateInfoOf(bits),
    classic: zhouyiTextByKingWen(kingWenNumber),
    upper: record.upperKey,
    lower: record.lowerKey,
    palaceElement,
    lines,
    fuShen: fuShenOf(PURE_BITS[palaceKey], palaceElement, lines.map((line) => line.relation)),
    guaShen: guaShenOf(shi, lines[shi]!.yang),
    cuo: hexagramByBits(bits ^ 0b111111)!,
    zong: hexagramByBits(reverseSixBits(bits))!,
    hu: hexagramByBits(((bits >> 1) & 0b111) | (((bits >> 2) & 0b111) << 3))!,
  }
}

export interface GuaFaqItem {
  question: string
  answer: string
}

const GUA_LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'] as const

/** 由引擎确定性推导每卦的结构问答（仅客观装卦事实，不作吉凶论断）；页面展示与 FAQPage JSON-LD 共用。 */
export function guaFaqItems(kingWenNumber: number): GuaFaqItem[] {
  const gua = guaProfile(kingWenNumber)
  const { record, state } = gua
  const shiLine = gua.lines.find((line) => line.shiYing === '世')!
  const yingLine = gua.lines.find((line) => line.shiYing === '应')!
  const palaceKey = placementOf(record.bits).palaceKey
  const headRecord = hexagramByBits(PURE_BITS[palaceKey])!
  const guaShenOnChart = gua.lines.some((line) => line.najia.branch === gua.guaShen)

  const fuShenAnswer = gua.fuShen.length > 0
    ? `${record.chineseName}六亲不全，缺少${gua.fuShen.map((entry) => entry.relation).join('、')}，需从本宫首卦${headRecord.chineseName}取伏神：${gua.fuShen.map((entry) => `${entry.relation}${entry.najia.stem}${entry.najia.branch}${entry.najia.element}伏于${GUA_LINE_NAMES[entry.index]}`).join('；')}。`
    : `${record.chineseName}的六爻已包含父母、兄弟、子孙、妻财、官鬼五类六亲，六亲俱全，因此没有伏神。`

  const traitAnswer = state.attribute === '六冲'
    ? `${record.chineseName}属于六冲卦：其内外卦三对对应爻（初与四、二与五、三与上）地支全部相冲。其卦身为${gua.guaShen}（${guaShenOnChart ? '已上卦' : '未上卦'}），错卦为${gua.cuo.chineseName}，互卦为${gua.hu.chineseName}。`
    : state.attribute === '六合'
      ? `${record.chineseName}属于六合卦：其内外卦三对对应爻（初与四、二与五、三与上）地支全部相合。其卦身为${gua.guaShen}（${guaShenOnChart ? '已上卦' : '未上卦'}），错卦为${gua.cuo.chineseName}，互卦为${gua.hu.chineseName}。`
      : `${record.chineseName}在京房八宫中为${palaceRankLabel(state)}（非六冲、非六合卦），卦身为${gua.guaShen}（${guaShenOnChart ? '已上卦' : '未上卦'}），错卦为${gua.cuo.chineseName}，综卦为${gua.zong.chineseName}，互卦为${gua.hu.chineseName}。`

  return [
    {
      question: `${record.chineseName}属于哪一宫，世爻和应爻在哪一爻？`,
      answer: `${record.chineseName}（《周易》第${kingWenNumber}卦）上卦为${TRIGRAMS[gua.upper].name}（${TRIGRAMS[gua.upper].symbol}），下卦为${TRIGRAMS[gua.lower].name}（${TRIGRAMS[gua.lower].symbol}），在京房八宫中属${palaceRankLabel(state)}，本宫五行属${gua.palaceElement}。世爻在${GUA_LINE_NAMES[shiLine.index]}（${shiLine.relation}${shiLine.najia.stem}${shiLine.najia.branch}${shiLine.najia.element}），应爻在${GUA_LINE_NAMES[yingLine.index]}（${yingLine.relation}${yingLine.najia.stem}${yingLine.najia.branch}${yingLine.najia.element}）。`,
    },
    {
      question: `${record.chineseName}有伏神吗？缺少哪些六亲？`,
      answer: fuShenAnswer,
    },
    {
      question: `${record.chineseName}的卦身、错综互卦和卦体属性是什么？`,
      answer: traitAnswer,
    },
  ]
}

/** 京房八宫：每宫自首卦至归魂的八卦。 */
export function palaceGroups(): { palaceKey: TrigramKey; members: HexagramRecord[] }[] {
  return TRIGRAM_KEYS.map((palaceKey) => ({
    palaceKey,
    members: HEXAGRAMS
      .filter((record) => placementOf(record.bits).palaceKey === palaceKey)
      .sort((a, b) => placementOf(a.bits).rank - placementOf(b.bits).rank),
  }))
}
