import type { HexagramRecord } from '@/types'
import type { Locale } from './i18n'

export interface HexagramEnInfo {
  pinyin: string
  title: string
}

/** Standard Pinyin and classical English titles for all 64 King Wen hexagrams (1..64). */
export const HEXAGRAM_EN_BY_KING_WEN: Readonly<Record<number, HexagramEnInfo>> = {
  1: { pinyin: 'Qian', title: 'The Creative' },
  2: { pinyin: 'Kun', title: 'The Receptive' },
  3: { pinyin: 'Zhun', title: 'Difficulty at the Beginning' },
  4: { pinyin: 'Meng', title: 'Youthful Folly' },
  5: { pinyin: 'Xu', title: 'Waiting' },
  6: { pinyin: 'Song', title: 'Conflict' },
  7: { pinyin: 'Shi', title: 'The Army' },
  8: { pinyin: 'Bi', title: 'Holding Together' },
  9: { pinyin: 'Xiao Chu', title: 'Small Taming' },
  10: { pinyin: 'Lv', title: 'Treading' },
  11: { pinyin: 'Tai', title: 'Peace' },
  12: { pinyin: 'Pi', title: 'Standstill' },
  13: { pinyin: 'Tong Ren', title: 'Fellowship' },
  14: { pinyin: 'Da You', title: 'Great Possession' },
  15: { pinyin: 'Qian', title: 'Modesty' },
  16: { pinyin: 'Yu', title: 'Enthusiasm' },
  17: { pinyin: 'Sui', title: 'Following' },
  18: { pinyin: 'Gu', title: 'Work on What Has Been Spoiled' },
  19: { pinyin: 'Lin', title: 'Approach' },
  20: { pinyin: 'Guan', title: 'Contemplation' },
  21: { pinyin: 'Shi He', title: 'Biting Through' },
  22: { pinyin: 'Bi', title: 'Grace' },
  23: { pinyin: 'Bo', title: 'Splitting Apart' },
  24: { pinyin: 'Fu', title: 'Return' },
  25: { pinyin: 'Wu Wang', title: 'Innocence' },
  26: { pinyin: 'Da Chu', title: 'Great Taming' },
  27: { pinyin: 'Yi', title: 'Corners of the Mouth' },
  28: { pinyin: 'Da Guo', title: 'Great Preponderance' },
  29: { pinyin: 'Kan', title: 'The Abysmal Water' },
  30: { pinyin: 'Li', title: 'The Clinging Fire' },
  31: { pinyin: 'Xian', title: 'Influence' },
  32: { pinyin: 'Heng', title: 'Duration' },
  33: { pinyin: 'Dun', title: 'Retreat' },
  34: { pinyin: 'Da Zhuang', title: 'Great Power' },
  35: { pinyin: 'Jin', title: 'Progress' },
  36: { pinyin: 'Ming Yi', title: 'Darkening of the Light' },
  37: { pinyin: 'Jia Ren', title: 'The Family' },
  38: { pinyin: 'Kui', title: 'Opposition' },
  39: { pinyin: 'Jian', title: 'Obstruction' },
  40: { pinyin: 'Jie', title: 'Deliverance' },
  41: { pinyin: 'Sun', title: 'Decrease' },
  42: { pinyin: 'Yi', title: 'Increase' },
  43: { pinyin: 'Guai', title: 'Breakthrough' },
  44: { pinyin: 'Gou', title: 'Coming to Meet' },
  45: { pinyin: 'Cui', title: 'Gathering Together' },
  46: { pinyin: 'Sheng', title: 'Pushing Upward' },
  47: { pinyin: 'Kun', title: 'Oppression' },
  48: { pinyin: 'Jing', title: 'The Well' },
  49: { pinyin: 'Ge', title: 'Revolution' },
  50: { pinyin: 'Ding', title: 'The Cauldron' },
  51: { pinyin: 'Zhen', title: 'The Arousing Thunder' },
  52: { pinyin: 'Gen', title: 'Keeping Still Mountain' },
  53: { pinyin: 'Jian', title: 'Development' },
  54: { pinyin: 'Gui Mei', title: 'The Marrying Maiden' },
  55: { pinyin: 'Feng', title: 'Abundance' },
  56: { pinyin: 'Lv', title: 'The Wanderer' },
  57: { pinyin: 'Xun', title: 'The Gentle Wind' },
  58: { pinyin: 'Dui', title: 'The Joyous Lake' },
  59: { pinyin: 'Huan', title: 'Dispersion' },
  60: { pinyin: 'Jie', title: 'Limitation' },
  61: { pinyin: 'Zhong Fu', title: 'Inner Truth' },
  62: { pinyin: 'Xiao Guo', title: 'Small Preponderance' },
  63: { pinyin: 'Ji Ji', title: 'After Completion' },
  64: { pinyin: 'Wei Ji', title: 'Before Completion' },
}

export function hexagramEn(kingWenNumber: number): HexagramEnInfo {
  return HEXAGRAM_EN_BY_KING_WEN[kingWenNumber] ?? { pinyin: `Hex ${kingWenNumber}`, title: '' }
}

/** e.g. `Tong Ren — Fellowship` */
export function hexagramEnFullName(kingWenNumber: number): string {
  const info = hexagramEn(kingWenNumber)
  return info.title ? `${info.pinyin} — ${info.title}` : info.pinyin
}

/** Display name in active locale: Chinese keeps `天火同人`; English shows `Tong Ren · Fellowship (天火同人)` or compact form. */
export function hexagramDisplayName(record: HexagramRecord, locale: Locale, compact = false): string {
  if (locale === 'zh') return record.chineseName
  const info = hexagramEn(record.kingWenNumber)
  if (compact) return `${info.pinyin} (${record.chineseName})`
  return `${info.pinyin} — ${info.title} (${record.chineseName})`
}
