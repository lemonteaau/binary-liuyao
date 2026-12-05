import { createContext, createElement, useContext } from 'react'
import type { ReactNode } from 'react'
import { UNSAFE_LocationContext } from 'react-router-dom'
import type { TrigramKey } from '@/data/trigrams'
import type {
  Branch,
  Element,
  HexStateInfo,
  InputMethod,
  LineTransform,
  PalaceRank,
  SixRelation,
  SixSpirit,
  Stem,
} from '@/types'

export type Locale = 'zh' | 'en'

/** URL-driven locale: `/en` and `/en/...` are English; everything else defaults to Chinese. */
export function localeFromPath(pathname: string): Locale {
  const lower = pathname.toLowerCase()
  return lower === '/en' || lower.startsWith('/en/') ? 'en' : 'zh'
}

/** Remove a leading `/en` locale prefix while keeping root `/` intact. */
export function stripLocalePrefix(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '') || '/'
  if (cleaned.toLowerCase() === '/en') return '/'
  if (cleaned.toLowerCase().startsWith('/en/')) return cleaned.slice(3) || '/'
  return cleaned
}

/** Split a relative URL into pathname + suffix (`?search#hash`). */
function splitPathSuffix(target: string): [string, string] {
  const index = target.search(/[?#]/)
  if (index === -1) return [target, '']
  return [target.slice(0, index), target.slice(index)]
}

/** Prefix or unprefix an internal path for the given locale while keeping query/hash intact. */
export function localizePath(target: string, locale: Locale): string {
  const [rawPath, suffix] = splitPathSuffix(target)
  const basePath = stripLocalePrefix(rawPath || '/')
  if (locale === 'zh') return `${basePath}${suffix}`
  return `${basePath === '/' ? '/en' : `/en${basePath}`}${suffix}`
}

/** Switch cleanly between `/` <-> `/en`, `/gua/13` <-> `/en/gua/13`, `/result#...` <-> `/en/result#...`. */
export function switchLocalePath(
  pathname: string,
  search: string,
  hash: string,
  targetLocale: Locale,
): string {
  const basePath = stripLocalePrefix(pathname || '/')
  const nextPath = targetLocale === 'en'
    ? (basePath === '/' ? '/en' : `/en${basePath}`)
    : basePath
  return `${nextPath}${search}${hash}`
}

const LocaleOverrideContext = createContext<Locale | null>(null)

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return createElement(LocaleOverrideContext.Provider, { value: locale }, children)
}

/** Derives active locale from the current router pathname; defaults to `'zh'` outside a Router. */
export function useLocale(): Locale {
  const override = useContext(LocaleOverrideContext)
  const locationContext = useContext(UNSAFE_LocationContext)
  if (override) return override
  if (locationContext?.location?.pathname) {
    return localeFromPath(locationContext.location.pathname)
  }
  return 'zh'
}

export const TRIGRAM_EN: Record<
  TrigramKey,
  { name: string; symbol: string; element: string }
> = {
  qian: { name: 'Qian', symbol: 'Heaven', element: 'Metal' },
  dui: { name: 'Dui', symbol: 'Lake', element: 'Metal' },
  li: { name: 'Li', symbol: 'Fire', element: 'Fire' },
  zhen: { name: 'Zhen', symbol: 'Thunder', element: 'Wood' },
  xun: { name: 'Xun', symbol: 'Wind', element: 'Wood' },
  kan: { name: 'Kan', symbol: 'Water', element: 'Water' },
  gen: { name: 'Gen', symbol: 'Mountain', element: 'Earth' },
  kun: { name: 'Kun', symbol: 'Earth', element: 'Earth' },
}

export const ELEMENT_EN: Record<Element, string> = {
  金: 'Metal',
  木: 'Wood',
  水: 'Water',
  火: 'Fire',
  土: 'Earth',
}

export const STEM_PINYIN: Record<Stem, string> = {
  甲: 'Jia',
  乙: 'Yi',
  丙: 'Bing',
  丁: 'Ding',
  戊: 'Wu',
  己: 'Ji',
  庚: 'Geng',
  辛: 'Xin',
  壬: 'Ren',
  癸: 'Gui',
}

export const BRANCH_PINYIN: Record<Branch, string> = {
  子: 'Zi',
  丑: 'Chou',
  寅: 'Yin',
  卯: 'Mao',
  辰: 'Chen',
  巳: 'Si',
  午: 'Wu',
  未: 'Wei',
  申: 'Shen',
  酉: 'You',
  戌: 'Xu',
  亥: 'Hai',
}

export const SIX_RELATION_EN: Record<SixRelation, string> = {
  父母: 'Parents',
  兄弟: 'Siblings',
  子孙: 'Offspring',
  妻财: 'Wealth',
  官鬼: 'Officer',
}

export const SIX_SPIRIT_EN: Record<SixSpirit, string> = {
  青龙: 'Azure Dragon',
  朱雀: 'Vermilion Bird',
  勾陈: 'Gou Chen',
  腾蛇: 'Flying Serpent',
  白虎: 'White Tiger',
  玄武: 'Black Tortoise',
}

/** Strictly neutral structural labels for moving-line transformations (no auspice judgments). */
export const LINE_TRANSFORM_EN: Record<LineTransform, string> = {
  回头生: 'Back-Generation',
  回头克: 'Back-Control',
  化进神: 'Advancing Spirit',
  化退神: 'Retreating Spirit',
}

export const LINE_TRANSFORM_NOTES_EN: Record<LineTransform, string> = {
  回头生: 'Changed line element generates the original line element',
  回头克: 'Changed line element controls the original line element',
  化进神: 'Same element; Earthly Branch advances one step',
  化退神: 'Same element; Earthly Branch retreats one step',
}

export const PALACE_RANK_EN: Record<PalaceRank, string> = {
  首卦: 'Head Hexagram',
  一世: '1st Generation',
  二世: '2nd Generation',
  三世: '3rd Generation',
  四世: '4th Generation',
  五世: '5th Generation',
  游魂: 'Wandering Soul',
  归魂: 'Returning Soul',
}

export const PALACE_RANK_SHORT_EN: Record<PalaceRank, string> = {
  首卦: 'Head',
  一世: '1st Gen',
  二世: '2nd Gen',
  三世: '3rd Gen',
  四世: '4th Gen',
  五世: '5th Gen',
  游魂: 'Wandering',
  归魂: 'Returning',
}

export const HEX_ATTR_EN: Record<'六冲' | '六合', string> = {
  六冲: 'Six-Clash',
  六合: 'Six-Harmony',
}

export const LINE_NAMES_EN = ['Line 1', 'Line 2', 'Line 3', 'Line 4', 'Line 5', 'Line 6'] as const
export const LINE_SHORT_EN = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'] as const

export const SHEN_SHA_EN: Record<string, string> = {
  yima: 'Traveling Horse',
  taohua: 'Peach Blossom',
  rilu: 'Day Salary',
  guiren: 'Nobleman',
  tianxi: 'Heavenly Joy',
  tianyi: 'Heavenly Doctor',
  zaisha: 'Calamity Star',
  jiehsa: 'Robbery Star',
  mouxing: 'Strategist Star',
  huagai: 'Canopy Star',
  jiangxing: 'General Star',
  wenchang: 'Academic Star',
  yangren: 'Goat Blade',
}

export const INPUT_METHOD_LABELS_EN: Record<InputMethod, string> = {
  entropy: 'Random Cast',
  coin: 'Coin Toss',
  manual: 'Manual Lines',
  hexagram: 'By Hexagram',
  number: 'By Numbers',
  time: 'By Time',
  hanzi: 'By Characters',
  link: 'Shared Link',
}

const PALACE_NAME_TO_KEY: Record<string, TrigramKey> = {
  乾宫: 'qian',
  兑宫: 'dui',
  离宫: 'li',
  震宫: 'zhen',
  巽宫: 'xun',
  坎宫: 'kan',
  艮宫: 'gen',
  坤宫: 'kun',
}

export function palaceLabelEn(palace: string): string {
  const key = PALACE_NAME_TO_KEY[palace]
  return key ? `${TRIGRAM_EN[key].name} Palace` : palace
}

export function hexStateMetaEn(state: HexStateInfo): string {
  return [
    palaceLabelEn(state.palace),
    PALACE_RANK_SHORT_EN[state.palaceRank],
    state.attribute ? HEX_ATTR_EN[state.attribute] : null,
  ].filter(Boolean).join('\u00a0· ')
}

export function formatStemBranchEn(stemBranch: string): string {
  const stem = stemBranch[0] as Stem | undefined
  const branch = stemBranch[1] as Branch | undefined
  if (!stem || !branch || !(stem in STEM_PINYIN) || !(branch in BRANCH_PINYIN)) {
    return stemBranch
  }
  return `${STEM_PINYIN[stem]}-${BRANCH_PINYIN[branch]} (${stemBranch})`
}

export function formatBranchEn(branch: Branch): string {
  return `${BRANCH_PINYIN[branch]} (${branch})`
}
