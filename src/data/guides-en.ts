import type { GuideArticle, GuideCluster } from './guides'

export const GUIDE_CLUSTERS_EN: readonly GuideCluster[] = [
  {
    id: 'casting',
    name: 'Casting Methods',
    kicker: 'CASTING METHODS',
    summary: 'Step-by-step rules for three-coin I Ching casting, Meihua number & time divination, and Chinese character stroke casting.',
  },
  {
    id: 'najia',
    name: 'Najia & Eight Palaces',
    kicker: 'NAJIA & PALACES',
    summary: 'Complete reference tables for Jing Fang Eight Palaces, Shi/Ying placement, Najia stems & branches, Six Relations, Fu Shen, Six Spirits, and Xun Kong.',
  },
  {
    id: 'reading',
    name: 'Reading a Chart',
    kicker: 'CHART BASICS',
    summary: 'How to read primary and changed hexagrams, moving-line transformations (Back-Generation, Back-Control, Advancing/Retreating Spirit), and core calendar rules.',
  },
  {
    id: 'ai',
    name: 'AI-Assisted Reading',
    kicker: 'AI WORKFLOW',
    summary: 'How to export deterministic plain-text charts and frame clear, verifiable questions for ChatGPT, Claude, or DeepSeek.',
  },
]

export const GUIDE_ARTICLES_EN: readonly GuideArticle[] = [
  {
    slug: 'coin-divination-rules',
    cluster: 'casting',
    title: 'Three-Coin I Ching Toss Rules: Heads/Tails, Moving Lines, and Bottom-Up Order',
    seoTitle: 'Three-Coin I Ching Toss Rules: 6/7/8/9 Values & Line Order',
    description: 'Complete guide to the traditional three-coin Liu Yao (Wen Wang Gua) casting method: how heads and tails map to 6, 7, 8, and 9, moving vs. static lines, and bottom-up recording.',
    targetKeyword: 'three-coin I Ching toss rules',
    keywords: ['three-coin I Ching toss', 'Liu Yao coin casting', '6 7 8 9 I Ching lines', 'moving lines', 'Wen Wang Gua'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 4,
    quickAnswer: 'In the traditional three-coin method, toss three coins six times while keeping one consistent heads/tails convention throughout the cast. Score each coin as 3 (heads / front) or 2 (tails / back), or count tails directly: 7 = Young Yang (⚊, static), 8 = Young Yin (⚋, static), 9 = Old Yang (⚊ ○, moving to Yin), and 6 = Old Yin (⚋ ×, moving to Yang). Always record lines from bottom to top, starting at Line 1 (bottom) and ending at Line 6 (top).',
    sections: [
      {
        id: 'front-back',
        heading: 'How to Distinguish Coin Sides (Antique vs. Modern Coins)',
        paragraphs: [
          'Traditional Qing-dynasty square-hole coins (such as Qianlong Tongbao) feature Chinese reign characters on the obverse ("letter side") and Manchu script or patterns on the reverse ("back side"). Classic Wen Wang Gua manuals treat the letter side as Yin (2) and the reverse side as Yang (3), counting reverse faces to determine each line.',
          'Modern coins work identically: designate the denomination side as one face (e.g., 2) and the emblem/portrait side as the other (e.g., 3). Because both outcomes are symmetric (1/8, 3/8, 3/8, 1/8), the only strict requirement is keeping the exact same face convention across all six throws of a reading.',
        ],
      },
      {
        id: 'four-results',
        heading: 'The Four Line Values: 6, 7, 8, 9 and Exact Probabilities',
        paragraphs: [
          'Tossing three fair coins yields four possible totals. Totals of 7 and 8 produce static (unchanging) lines, while 6 and 9 produce moving (mutating) lines that flip in the Transformed Hexagram:',
        ],
        table: {
          headers: ['3-Coin Outcome', 'Score', 'Name', 'Line Symbol & State', 'Transformed Line', 'Probability'],
          rows: [
            ['1 Yang, 2 Yin', '7', 'Young Yang (少阳)', 'Yang ⚊ (Static)', 'Remains Yang ⚊', '3/8 (37.5%)'],
            ['2 Yang, 1 Yin', '8', 'Young Yin (少阴)', 'Yin ⚋ (Static)', 'Remains Yin ⚋', '3/8 (37.5%)'],
            ['3 Yang, 0 Yin', '9', 'Old Yang (老阳)', 'Yang ⚊ ○ (Moving)', 'Changes to Yin ⚋', '1/8 (12.5%)'],
            ['0 Yang, 3 Yin', '6', 'Old Yin (老阴)', 'Yin ⚋ × (Moving)', 'Changes to Yang ⚊', '1/8 (12.5%)'],
          ],
        },
        note: 'Scoring 3 for heads and 2 for tails naturally produces 6 (1/8), 7 (3/8), 8 (3/8), and 9 (1/8). HEX//64 Coin Toss mode samples three independent virtual coins using Web Crypto with this exact 3/2 distribution.',
      },
      {
        id: 'recording-order',
        heading: 'Worked Example: Why Hexagrams Are Built Bottom-Up',
        paragraphs: [
          'The most common beginner mistake is writing the first throw at the top. In I Ching and Liu Yao charting, hexagrams always grow from the ground upward: Throws 1–3 form the Lower (Inner) Trigram (Lines 1, 2, 3), and Throws 4–6 form the Upper (Outer) Trigram (Lines 4, 5, 6).',
          'For example, tossing Line 1 Young Yang, Line 2 Young Yin, Line 3 Young Yang, Line 4 Old Yang (moving), Line 5 Young Yang, Line 6 Young Yang builds Lower Trigram Li (Fire) and Upper Trigram Qian (Heaven) — Hexagram 13, Tong Ren (Fellowship). Because Line 4 mutates from Yang to Yin, the Upper Trigram changes from Qian to Xun (Wind), producing Transformed Hexagram 37, Jia Ren (The Family).',
        ],
      },
    ],
    relatedGua: [13, 37, 1, 2],
    faqs: [
      {
        question: 'What if none of the six lines are moving (a static hexagram)? Should I recast?',
        answer: 'No. Each throw has a 6/8 (75%) chance of producing a static line, so an all-static hexagram occurs roughly (3/4)^6 ≈ 17.8% of the time. It is completely normal and charted directly without a transformed hexagram.',
      },
      {
        question: 'What if a physical coin rolls out of sight or gets bumped?',
        answer: 'If you can clearly see how it landed before disturbance, record it. If the outcome is genuinely ambiguous, discard only that single throw and re-toss that line rather than restarting the entire hexagram.',
      },
      {
        question: 'Does online virtual coin casting match the probability of physical coins?',
        answer: 'Yes, provided the software simulates three independent 50/50 coins (giving 1/8, 3/8, 3/8, 1/8) rather than picking uniformly from four outcomes (1/4 each). HEX//64 uses browser Web Crypto to sample three independent virtual coins per line.',
      },
    ],
    cta: {
      title: 'Cast with Three Virtual Coins in Your Browser',
      description: 'No coins on hand, or want instant Najia, Six Relations, Six Spirits, Shi/Ying, and Fu Shen charting? Open Coin Toss or Manual Lines to chart locally.',
      primaryLabel: 'Open Coin Toss',
      primaryTo: '/en',
      initialMode: 'coin',
      secondaryLabel: 'Inspect Hexagram 13 (Tong Ren)',
      secondaryTo: '/en/gua/13',
    },
    relatedSlugs: ['number-time-hanzi-casting', 'najia-charting-table', 'how-to-read-liuyao-chart'],
  },
  {
    slug: 'number-time-hanzi-casting',
    cluster: 'casting',
    title: 'Meihua Number, Time, and Character Casting: Remainder Formulas Explained',
    seoTitle: 'Meihua Number, Time & Character Casting Formulas (Mod 8 & Mod 6)',
    description: 'Complete formulas for Meihua Yishu number casting (1, 2, or 3 numbers), lunar time casting, and Chinese character stroke casting, with the Earlier Heaven (Xiantian) trigram table.',
    targetKeyword: 'Meihua number and time divination',
    keywords: ['Meihua Yishu number casting', 'I Ching time divination', 'Xiantian trigram numbers', 'mod 8 mod 6 hexagram', 'Chinese character stroke casting'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 5,
    quickAnswer: 'Number, Time, and Character casting all share the same Meihua remainder rule: derive an upper value, lower value, and moving-line value; divide the upper and lower values by 8 (treating remainder 0 as 8) to map to the Earlier Heaven (Xiantian) trigrams (1 Qian, 2 Dui, 3 Li, 4 Zhen, 5 Xun, 6 Kan, 7 Gen, 8 Kun); then divide the moving-line value by 6 (treating remainder 0 as 6) to pick the single moving line (Line 1 to Line 6).',
    sections: [
      {
        id: 'xiantian-table',
        heading: 'Step 1: Earlier Heaven (Xiantian) Trigram Numbers',
        paragraphs: [
          'Every numerical casting method ends with modulo 8 for trigrams and modulo 6 for the moving line. Always remember the zero-remainder edge case: divisible by 8 yields Trigram 8 (Kun / Earth), and divisible by 6 yields Line 6 (top line).',
        ],
        table: {
          headers: ['Remainder', '1', '2', '3', '4', '5', '6', '7', '8 (rem 0)'],
          rows: [
            ['Trigram', 'Qian (乾 · Heaven)', 'Dui (兑 · Lake)', 'Li (离 · Fire)', 'Zhen (震 · Thunder)', 'Xun (巽 · Wind)', 'Kan (坎 · Water)', 'Gen (艮 · Mountain)', 'Kun (坤 · Earth)'],
            ['Lines (L1→L3)', 'Yang-Yang-Yang', 'Yang-Yang-Yin', 'Yang-Yin-Yang', 'Yang-Yin-Yin', 'Yin-Yang-Yang', 'Yin-Yang-Yin', 'Yin-Yin-Yang', 'Yin-Yin-Yin'],
          ],
        },
      },
      {
        id: 'number-rules',
        heading: 'Number Casting: 1, 2, or 3 Numbers',
        paragraphs: [
          'HEX//64 supports entering one, two, or three numbers following standard Meihua / Liu Yao conventions:',
        ],
        bullets: [
          '1 number: Split the digits into front and back halves (when the digit count is odd, the second half receives the extra digit). Sum the first half for the Upper Trigram, sum the second half for the Lower Trigram, and sum all digits for the moving line. A single 1-digit number is used for all three.',
          '2 numbers: First number determines the Upper Trigram, second number determines the Lower Trigram, and their sum determines the moving line.',
          '3 numbers: First = Upper Trigram, second = Lower Trigram, third = moving line directly.',
        ],
        note: 'Worked example: Entering 13 and 25 gives Upper = 13 mod 8 = 5 (Xun / Wind) and Lower = 25 mod 8 = 1 (Qian / Heaven) → Hexagram 9, Xiao Chu (Small Taming). Moving line = (13 + 25) = 38; 38 mod 6 = 2 → Line 2 moves. For single number 384 (split into 3 and 84): Upper = 3 (Li), Lower = (8 + 4) = 12 mod 8 = 4 (Zhen) → Hexagram 21, Shi He; Moving = 15 mod 6 = 3 → Line 3 moves.',
      },
      {
        id: 'time-rules',
        heading: 'Time Casting (Meihua Method): Lunar Year Branch, Month, Day & Hour',
        paragraphs: [
          'Time casting converts the current lunar calendar moment into integers using the Earthly Branch index (Zi=1, Chou=2, Yin=3 … Hai=12), lunar month, lunar day, and two-hour Shichen branch index (Zi 23:00–00:59 = 1, Chou 01:00–02:59 = 2, etc.):',
        ],
        bullets: [
          'Upper Trigram = (Lunar Year Branch + Lunar Month + Lunar Day) mod 8.',
          'Lower Trigram = (Upper Sum + Hour Branch) mod 8.',
          'Moving Line = (Upper Sum + Hour Branch) mod 6.',
        ],
        note: 'Calendar detail: Leap lunar months use their base month number (e.g., leap month 6 uses 6). While Meihua time casting reads the lunar calendar year, the chart’s Four Pillars (Ganzhi) switch year/month at the 24 Solar Terms (Li Chun, etc.) and advance the Day Pillar at Late Zi hour (23:00).',
      },
      {
        id: 'hanzi-rules',
        heading: 'Chinese Character Casting: Single Character, Phrase, and Long Text',
        paragraphs: [
          'Character casting derives numbers from Chinese character structure and stroke counts in three tiers:',
        ],
        bullets: [
          'Single character (1 char): Split structurally (left/right or top/bottom); part 1 strokes → Upper, part 2 strokes → Lower, total strokes → Moving Line.',
          'Short phrase (2–10 chars): Split into front and back halves (extra character in the second half when odd); front total strokes → Upper, back total strokes → Lower, total strokes → Moving Line.',
          'Long sentence (11+ chars): Same front/back split, using character counts instead of stroke counts.',
        ],
      },
    ],
    relatedGua: [9, 21, 1, 2],
    faqs: [
      {
        question: 'Why does number or time casting always produce exactly one moving line?',
        answer: 'Because Meihua remainder casting calculates a single moving line via modulo 6. If you want readings that can yield zero moving lines or multiple moving lines, use Three-Coin Toss or Random Cast.',
      },
      {
        question: 'Should I use Beijing time or my local timezone for Time Casting?',
        answer: 'Use the local wall-clock timezone where you are casting. HEX//64 automatically detects your browser timezone (falling back to Asia/Shanghai if unavailable) and lets you choose any IANA timezone in Settings.',
      },
      {
        question: 'Does character casting use simplified or Kangxi stroke counts?',
        answer: 'Schools vary; practical modern tools calculate standard stroke counts for the written characters entered. Staying consistent with one rule is what matters.',
      },
    ],
    cta: {
      title: 'Cast Directly by Numbers, Time, or Characters',
      description: 'HEX//64 displays each division and remainder step transparently before generating your complete Najia Liu Yao chart.',
      primaryLabel: 'Open Number Casting',
      primaryTo: '/en',
      initialMode: 'number',
      secondaryLabel: 'Inspect Hexagram 9 (Xiao Chu)',
      secondaryTo: '/en/gua/9',
    },
    relatedSlugs: ['coin-divination-rules', 'jingfang-eight-palaces-shiying', 'how-to-read-liuyao-chart'],
  },
  {
    slug: 'jingfang-eight-palaces-shiying',
    cluster: 'najia',
    title: 'Jing Fang Eight Palaces & Shi/Ying Lines: Complete Placement Rules',
    seoTitle: 'Jing Fang Eight Palaces & Shi/Ying Placement Guide (Wandering & Returning Soul)',
    description: 'Learn how Jing Fang organizes the 64 hexagrams into Eight Palaces, how to find the palace and Shi (Self) / Ying (Other) lines for any hexagram, plus Wandering Soul and Returning Soul rules.',
    targetKeyword: 'Jing Fang Eight Palaces Shi Ying',
    keywords: ['Jing Fang Eight Palaces', 'Shi and Ying lines', 'Wandering Soul hexagram', 'Returning Soul hexagram', 'Ba Gong Liu Yao'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 5,
    quickAnswer: 'All 64 hexagrams belong to Eight Palaces (Qian, Dui, Li, Zhen, Xun, Kan, Gen, Kun), with 8 hexagrams per palace. Starting from each Pure Head hexagram, mutating upward from Line 1 to Line 5 produces the 1st through 5th Generation hexagrams; reversing Line 4 yields the Wandering Soul (游魂) hexagram; restoring all three inner lines yields the Returning Soul (归魂) hexagram. Shi (世) sits on Line 6 (Head), Lines 1–5 (1st–5th Gen), Line 4 (Wandering Soul), or Line 3 (Returning Soul). Ying (应) is always three positions away from Shi.',
    sections: [
      {
        id: 'palace-sequence',
        heading: 'Eight-Palace Progression & Shi/Ying Quick Reference',
        paragraphs: [
          'Identifying a hexagram’s palace is the foundation of Najia charting: the palace determines the governing Five Element ("Self"), which in turn defines all Six Relations and any Hidden Spirits (Fu Shen). Every palace follows this exact 8-step pattern:',
        ],
        table: {
          headers: ['Order', 'Palace Rank', 'Lines Changed vs. Head', 'Shi (世)', 'Ying (应)', 'Qian Palace Example'],
          rows: [
            ['1st', 'Head (Pure / 首卦)', 'None', 'Line 6', 'Line 3', '1 Qian (乾为天)'],
            ['2nd', '1st Gen (一世)', 'Line 1', 'Line 1', 'Line 4', '44 Gou (天风姤)'],
            ['3rd', '2nd Gen (二世)', 'Lines 1–2', 'Line 2', 'Line 5', '33 Dun (天山遁)'],
            ['4th', '3rd Gen (三世)', 'Lines 1–3', 'Line 3', 'Line 6', '12 Pi (天地否)'],
            ['5th', '4th Gen (四世)', 'Lines 1–4', 'Line 4', 'Line 1', '20 Guan (风地观)'],
            ['6th', '5th Gen (五世)', 'Lines 1–5', 'Line 5', 'Line 2', '23 Bo (山地剥)'],
            ['7th', 'Wandering Soul (游魂)', 'Lines 1, 2, 3, 5 (L4 restored)', 'Line 4', 'Line 1', '35 Jin (火地晋)'],
            ['8th', 'Returning Soul (归魂)', 'Line 5 only (Inner restored)', 'Line 3', 'Line 6', '14 Da You (火天大有)'],
          ],
        },
      },
      {
        id: 'find-palace-method',
        heading: 'How to Identify Palace and Shi/Ying for Any Hexagram',
        paragraphs: [
          'Compare the three corresponding pairs between the Lower and Upper Trigrams — Heaven pair (L3 vs. L6), Human pair (L2 vs. L5), and Earth pair (L1 vs. L4) — to identify rank and palace in one step:',
        ],
        bullets: [
          'All three pairs match → Pure Head hexagram; Shi on Line 6; either trigram is the Palace.',
          'Only Heaven pair matches (L3 = L6) → 2nd Generation; Shi on Line 2; Palace = Upper Trigram.',
          'Only Earth pair matches (L1 = L4) → 4th Generation; Shi on Line 4; Palace = inverted-polarity Lower Trigram.',
          'Only Human pair matches (L2 = L5) → Wandering Soul; Shi on Line 4; Palace = inverted-polarity Lower Trigram.',
          'Only Human pair differs (L2 ≠ L5) → Returning Soul; Shi on Line 3; Palace = Lower Trigram.',
          'Only Earth pair differs (L1 ≠ L4) → 1st Generation; Shi on Line 1; Palace = Upper Trigram.',
          'Only Heaven pair differs (L3 ≠ L6) → 5th Generation; Shi on Line 5; Palace = inverted-polarity Lower Trigram.',
          'All three pairs differ → 3rd Generation; Shi on Line 3; Palace = Upper Trigram.',
        ],
      },
      {
        id: 'examples',
        heading: 'Worked Examples: Tong Ren (#13) and Jin (#35)',
        paragraphs: [
          'Example 1 — Hexagram 13, Tong Ren (天火同人): Upper = Qian (Yang-Yang-Yang), Lower = Li (Yang-Yin-Yang). Comparing pairs: L1=L4 (Yang), L3=L6 (Yang), and only L2 (Yin) ≠ L5 (Yang). Only the Human pair differs → Returning Soul, so Shi is on Line 3, Ying on Line 6, and the Lower Trigram (Li / Fire) is the Palace (Li Palace Returning Soul, Fire element).',
          'Example 2 — Hexagram 35, Jin (火地晋): Upper = Li (Yang-Yin-Yang), Lower = Kun (Yin-Yin-Yin). Comparing pairs: L1≠L4, L3≠L6, and only L2=L5 (Yin). Only the Human pair matches → Wandering Soul, so Shi is on Line 4 and Ying on Line 1. Flipping every line of Lower Trigram Kun gives Qian → Qian Palace Wandering Soul, Metal element.',
        ],
      },
    ],
    relatedGua: [13, 35, 1, 14],
    faqs: [
      {
        question: 'What are Wandering Soul (游魂) and Returning Soul (归魂) hexagrams structurally?',
        answer: 'After mutating up to Line 5 (5th Generation), Jing Fang’s system leaves Line 6 (the ancestral temple line) untouched, stepping back to flip Line 4 (Wandering Soul) and then restoring all three inner lines to the original palace trigram (Returning Soul). In a chart, these labels specify the palace rank and Shi/Ying coordinates.',
      },
      {
        question: 'Why does a Returning Soul hexagram take its palace from the Lower Trigram while 3rd Generation uses the Upper Trigram?',
        answer: 'In Generations 1–3 only the inner trigram has mutated, leaving the outer trigram identical to the Palace Head. By Generations 4–5 and Wandering Soul all three inner lines have flipped once, so inverting the inner trigram recovers the Palace Head. Returning Soul restores the inner trigram back to the Head, making the Lower Trigram the Palace directly.',
      },
    ],
    cta: {
      title: 'Browse All 64 Hexagrams by Jing Fang Eight Palaces',
      description: 'Explore every hexagram organized across all eight palaces, complete with Shi/Ying positions, Najia tables, and Hidden Spirits.',
      primaryLabel: 'Browse 64 Hexagrams',
      primaryTo: '/en/gua',
      secondaryLabel: 'Cast by Hexagram',
      secondaryTo: '/en',
    },
    relatedSlugs: ['najia-charting-table', 'six-relations-fushen', 'how-to-read-liuyao-chart'],
  },
  {
    slug: 'najia-charting-table',
    cluster: 'najia',
    title: 'Liu Yao Najia Charting Table: Trigram Stems, Branches & Five Elements',
    seoTitle: 'Liu Yao Najia Charting Table: Inner & Outer Trigram Stems and Branches',
    description: 'Full Jing Fang Najia stem-branch assignment table for all eight trigrams in inner (Lines 1–3) and outer (Lines 4–6) positions, with Yang forward / Yin reverse rules and worked charting steps.',
    targetKeyword: 'Liu Yao Najia charting table',
    keywords: ['Najia table', 'Liu Yao stem branch assignment', 'Wen Wang Gua Najia', 'trigram Earthly Branches', 'I Ching Najia'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 5,
    quickAnswer: 'Najia (纳甲) assigns a Heavenly Stem, Earthly Branch, and Five Element to each of the six lines based on the hexagram’s Lower (Inner) and Upper (Outer) trigrams. Lines 1–3 take the Lower Trigram’s inner stems and branches; Lines 4–6 take the Upper Trigram’s outer stems and branches. The four Yang trigrams (Qian, Zhen, Kan, Gen) step forward through Yang branches; the four Yin trigrams (Kun, Xun, Li, Dui) step backward through Yin branches.',
    sections: [
      {
        id: 'trigram-table',
        heading: 'Complete Eight-Trigram Najia Stem & Branch Table',
        paragraphs: [
          'Look up the Lower Trigram in the Inner columns (L1→L3) and the Upper Trigram in the Outer columns (L4→L6), then assign each branch’s Five Element (Zi/Hai = Water, Yin/Mao = Wood, Si/Wu = Fire, Shen/You = Metal, Chen/Xu/Chou/Wei = Earth):',
        ],
        table: {
          headers: ['Trigram', 'Polarity & Order', 'Inner Stem', 'Inner Branches (L1→L3)', 'Outer Stem', 'Outer Branches (L4→L6)'],
          rows: [
            ['Qian (乾 · Heaven)', 'Yang · Forward', 'Jia (甲)', 'Zi 子, Yin 寅, Chen 辰', 'Ren (壬)', 'Wu 午, Shen 申, Xu 戌'],
            ['Zhen (震 · Thunder)', 'Yang · Forward', 'Geng (庚)', 'Zi 子, Yin 寅, Chen 辰', 'Geng (庚)', 'Wu 午, Shen 申, Xu 戌'],
            ['Kan (坎 · Water)', 'Yang · Forward', 'Wu (戊)', 'Yin 寅, Chen 辰, Wu 午', 'Wu (戊)', 'Shen 申, Xu 戌, Zi 子'],
            ['Gen (艮 · Mountain)', 'Yang · Forward', 'Bing (丙)', 'Chen 辰, Wu 午, Shen 申', 'Bing (丙)', 'Xu 戌, Zi 子, Yin 寅'],
            ['Kun (坤 · Earth)', 'Yin · Reverse', 'Yi (乙)', 'Wei 未, Si 巳, Mao 卯', 'Gui (癸)', 'Chou 丑, Hai 亥, You 酉'],
            ['Xun (巽 · Wind)', 'Yin · Reverse', 'Xin (辛)', 'Chou 丑, Hai 亥, You 酉', 'Xin (辛)', 'Wei 未, Si 巳, Mao 卯'],
            ['Li (离 · Fire)', 'Yin · Reverse', 'Ji (己)', 'Mao 卯, Chou 丑, Hai 亥', 'Ji (己)', 'You 酉, Wei 未, Si 巳'],
            ['Dui (兑 · Lake)', 'Yin · Reverse', 'Ding (丁)', 'Si 巳, Mao 卯, Chou 丑', 'Ding (丁)', 'Hai 亥, You 酉, Wei 未'],
          ],
        },
        note: 'Memory pattern: Qian and Zhen share identical branches starting at Zi (forward); Kan starts at Yin, Gen at Chen. The four Yin trigrams step backward: Kun starts at Wei, Xun at Chou, Li at Mao, Dui at Si. Only Qian (inner Jia / outer Ren) and Kun (inner Yi / outer Gui) change stems between inner and outer positions.',
      },
      {
        id: 'step-by-step',
        heading: 'Worked Example: Charting Hexagram 13 (Tong Ren / 天火同人)',
        paragraphs: [
          'Tong Ren has Upper Trigram Qian and Lower Trigram Li. Three steps complete its Najia chart:',
        ],
        bullets: [
          'Step 1 (Inner / Lower = Li): Assign Li’s inner stems/branches → L1 Ji-Mao Wood (己卯木), L2 Ji-Chou Earth (己丑土), L3 Ji-Hai Water (己亥水).',
          'Step 2 (Outer / Upper = Qian): Assign Qian’s outer stems/branches → L4 Ren-Wu Fire (壬午火), L5 Ren-Shen Metal (壬申金), L6 Ren-Xu Earth (壬戌土).',
          'Step 3 (Palace & Six Relations): Tong Ren is Li Palace Returning Soul (Palace Element = Fire, Shi on L3, Ying on L6). Relative to Fire: L1 Wood→Parents, L2 Earth→Offspring, L3 Water→Officer (Shi), L4 Fire→Siblings, L5 Metal→Wealth, L6 Earth→Offspring (Ying).',
        ],
      },
      {
        id: 'common-mistakes',
        heading: 'Three Common Manual Charting Pitfalls',
        paragraphs: [
          'When charting by hand, most mistakes happen in three places:',
        ],
        bullets: [
          'Using the Transformed Hexagram’s palace for its Six Relations: Transformed lines MUST still derive their Six Relations from the Primary Hexagram’s palace element.',
          'Forgetting Qian and Kun’s split stems: Qian uses Jia inside and Ren outside; Kun uses Yi inside and Gui outside.',
          'Mixing up Earth branches: Earth has four branches (Chen, Xu, Chou, Wei), whereas Water (Zi, Hai), Wood (Yin, Mao), Fire (Si, Wu), and Metal (Shen, You) each have two.',
        ],
      },
    ],
    relatedGua: [13, 1, 2, 29],
    faqs: [
      {
        question: 'Which palace element determines the Six Relations of the Transformed Hexagram?',
        answer: 'Always the Primary Hexagram’s palace element. First assign the Transformed Hexagram’s branches from its own upper and lower trigrams, then compare each transformed line’s Five Element against the Primary Hexagram’s palace element.',
      },
      {
        question: 'Why do Qian and Zhen have the exact same Earthly Branches?',
        answer: 'In Jing Fang’s Najia system, Zhen (the Eldest Son) inherits the Earthly Branch sequence of Qian (the Father): Zi, Yin, Chen, Wu, Shen, Xu. Only their Heavenly Stems differ (Qian takes Jia/Ren; Zhen takes Geng).',
      },
    ],
    cta: {
      title: 'Verify Your Manual Charting with Manual Lines Mode',
      description: 'Toggle each line’s polarity and movement in HEX//64 to inspect instant Najia, Six Relations, Hidden Spirits, and Shi/Ying calculations.',
      primaryLabel: 'Open Manual Lines',
      primaryTo: '/en',
      initialMode: 'manual',
      secondaryLabel: 'Inspect Hexagram 1 (Qian)',
      secondaryTo: '/en/gua/1',
    },
    relatedSlugs: ['jingfang-eight-palaces-shiying', 'six-relations-fushen', 'six-spirits-xunkong'],
  },
  {
    slug: 'six-relations-fushen',
    cluster: 'najia',
    title: 'Six Relations (Liu Qin) & Hidden Spirits (Fu Shen / 伏神) Explained',
    seoTitle: 'Liu Yao Six Relations & Hidden Spirit (Fu Shen) Lookup Guide',
    description: 'How to derive Parents, Siblings, Offspring, Wealth, and Officer from the Palace Element, and how to locate missing Hidden Spirits (Fu Shen) and Flying Spirits (Fei Shen) from the Palace Head hexagram.',
    targetKeyword: 'Liu Yao Six Relations Fu Shen',
    keywords: ['Six Relations Liu Yao', 'Fu Shen hidden spirit', 'Fei Shen flying spirit', 'Liu Qin Five Elements', 'Wen Wang Gua hidden spirit'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 4,
    quickAnswer: 'The Six Relations (Liu Qin) compare each line’s Five Element against the Primary Hexagram’s Palace Element ("Self"): Same as Self = Siblings (兄弟), Generated by Self = Offspring (子孙), Generates Self = Parents (父母), Controlled by Self = Wealth (妻财), Controls Self = Officer (官鬼). Whenever any of these five relations is absent from the Primary Hexagram, borrow it from the Palace Head (Pure) hexagram at the exact same line position — the borrowed line is the Hidden Spirit (Fu Shen / 伏神), and the visible line above it is the Flying Spirit (Fei Shen / 飞神).',
    sections: [
      {
        id: 'six-relations-rule',
        heading: 'Five Elements to Six Relations Lookup Table',
        paragraphs: [
          'Although traditionally called "Six Relations" (counting Self plus the five relatives), five relation labels appear on the lines. Using the standard Generating cycle (Metal→Water→Wood→Fire→Earth→Metal) and Controlling cycle (Metal→Wood→Earth→Water→Fire→Metal):',
        ],
        table: {
          headers: ['Palace Element (Self)', 'Siblings (Same)', 'Offspring (Self→)', 'Parents (→Self)', 'Wealth (Self ✕)', 'Officer (✕ Self)'],
          rows: [
            ['Qian / Dui (Metal)', 'Metal', 'Water', 'Earth', 'Wood', 'Fire'],
            ['Zhen / Xun (Wood)', 'Wood', 'Fire', 'Water', 'Earth', 'Metal'],
            ['Kan (Water)', 'Water', 'Wood', 'Metal', 'Fire', 'Earth'],
            ['Li (Fire)', 'Fire', 'Earth', 'Wood', 'Metal', 'Water'],
            ['Kun / Gen (Earth)', 'Earth', 'Metal', 'Fire', 'Water', 'Wood'],
          ],
        },
      },
      {
        id: 'fushen-method',
        heading: 'How to Find Hidden Spirits (Fu Shen) in 3 Steps — Example: Hexagram 44 (Gou)',
        paragraphs: [
          'Pure Head hexagrams and many compound hexagrams already contain all five relations and therefore have no Hidden Spirits. When one or two relations are missing:',
        ],
        bullets: [
          'Step 1: List the Six Relations across all six lines of the Primary Hexagram and note which of the five categories are missing.',
          'Step 2: Open the Najia chart of that Palace’s Pure Head hexagram and locate the line(s) carrying the missing relation(s).',
          'Step 3: Write that Head hexagram line’s relation and stem-branch beside the matching line position in your Primary Hexagram. That hidden line is the Fu Shen (伏神); the Primary line occupying that slot is the Fei Shen (飞神).',
        ],
        note: 'Worked example — Hexagram 44, Gou (天风姤, Qian Palace 1st Gen, Metal): Its six lines are L1 Chou Earth (Parents), L2 Hai Water (Offspring), L3 You Metal (Siblings), L4 Wu Fire (Officer), L5 Shen Metal (Siblings), L6 Xu Earth (Parents). Wealth (Wood) is missing. Checking Qian Palace Head (Hexagram 1, Qian): L2 is Jia-Yin Wood (Wealth). Therefore Wealth Jia-Yin Wood (妻财甲寅木) sits as the Hidden Spirit under Gou’s Line 2 Offspring Xin-Hai Water (the Flying Spirit).',
      },
      {
        id: 'duplicate-fushen',
        heading: 'When a Missing Relation Appears Twice in the Palace Head',
        paragraphs: [
          'Because a Pure Head hexagram has six lines covering five relations, one relation necessarily appears twice. Standard charting convention selects the first matching line counting upward from Line 1, while practitioners may also note the second occurrence during detailed interpretation. HEX//64 automatically displays every missing relation and its Fu Shen line on both static hexagram pages and live charts.',
        ],
      },
    ],
    relatedGua: [44, 1, 13, 2],
    faqs: [
      {
        question: 'If a missing relation appears in a Transformed (Changed) line, do we still chart a Hidden Spirit?',
        answer: 'Yes. Charting always checks whether all five Six Relations appear in the Primary Hexagram. During interpretation, a reader will consider both the Hidden Spirit and any relevant Changed line together.',
      },
      {
        question: 'Why do none of the eight Pure Head hexagrams have Hidden Spirits?',
        answer: 'Each of the eight Pure hexagrams (Qian, Dui, Li, Zhen, Xun, Kan, Gen, Kun) covers all five elements across its six Earthly Branches, so all five Six Relations are already present.',
      },
    ],
    cta: {
      title: 'Inspect Hexagram 44 (Gou) with Hidden Spirit Highlighted',
      description: 'Every HEX//64 static hexagram page and live reading automatically calculates missing Six Relations and Hidden Spirits.',
      primaryLabel: 'Inspect Hexagram 44 (Gou)',
      primaryTo: '/en/gua/44',
      secondaryLabel: 'Cast a Hexagram',
      secondaryTo: '/en',
    },
    relatedSlugs: ['najia-charting-table', 'jingfang-eight-palaces-shiying', 'six-spirits-xunkong'],
  },
  {
    slug: 'six-spirits-xunkong',
    cluster: 'najia',
    title: 'Six Spirits (Liu Shen) & Empty Branches (Xun Kong / 旬空) Lookup Guide',
    seoTitle: 'Six Spirits (Liu Shen) & Xun Kong Empty Branches Reference Tables',
    description: 'Complete Day Stem table for assigning the Six Spirits (Azure Dragon to Black Tortoise) from Line 1 to Line 6, plus the 60 Jiazi Six-Decade table for Xun Kong (Empty Branches).',
    targetKeyword: 'Six Spirits Liu Shen Xun Kong',
    keywords: ['Six Spirits Liu Yao', 'Liu Shen table', 'Xun Kong empty branches', '60 Jiazi emptiness', 'Azure Dragon White Tiger I Ching'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 4,
    quickAnswer: 'The Six Spirits (Liu Shen / Six Beasts) depend solely on the Heavenly Stem of the casting day, cycling upward from Line 1 to Line 6 in fixed order: Azure Dragon → Vermilion Bird → Gou Chen → Flying Serpent → White Tiger → Black Tortoise (Jia/Yi start Azure Dragon, Bing/Ding Vermilion Bird, Wu Gou Chen, Ji Flying Serpent, Geng/Xin White Tiger, Ren/Gui Black Tortoise). Empty Branches (Xun Kong / 旬空) depend solely on the Day Pillar’s 10-day decade (Xun): the two Earthly Branches left unpaired in that decade are Empty.',
    sections: [
      {
        id: 'six-spirits-table',
        heading: 'Six Spirits Assignment Table by Day Stem',
        paragraphs: [
          'The Six Spirits always follow the same six-step cycle from Line 1 up to Line 6; the Day Stem only sets which spirit starts on Line 1:',
        ],
        table: {
          headers: ['Day Stem', 'Line 1', 'Line 2', 'Line 3', 'Line 4', 'Line 5', 'Line 6'],
          rows: [
            ['Jia / Yi (甲、乙)', 'Azure Dragon (青龙)', 'Vermilion Bird (朱雀)', 'Gou Chen (勾陈)', 'Flying Serpent (腾蛇)', 'White Tiger (白虎)', 'Black Tortoise (玄武)'],
            ['Bing / Ding (丙、丁)', 'Vermilion Bird', 'Gou Chen', 'Flying Serpent', 'White Tiger', 'Black Tortoise', 'Azure Dragon'],
            ['Wu (戊)', 'Gou Chen', 'Flying Serpent', 'White Tiger', 'Black Tortoise', 'Azure Dragon', 'Vermilion Bird'],
            ['Ji (己)', 'Flying Serpent', 'White Tiger', 'Black Tortoise', 'Azure Dragon', 'Vermilion Bird', 'Gou Chen'],
            ['Geng / Xin (庚、辛)', 'White Tiger', 'Black Tortoise', 'Azure Dragon', 'Vermilion Bird', 'Gou Chen', 'Flying Serpent'],
            ['Ren / Gui (壬、癸)', 'Black Tortoise', 'Azure Dragon', 'Vermilion Bird', 'Gou Chen', 'Flying Serpent', 'White Tiger'],
          ],
        },
        note: 'Classic mnemonic: Jia/Yi → Azure Dragon; Bing/Ding → Vermilion Bird; Wu → Gou Chen; Ji → Flying Serpent; Geng/Xin → White Tiger; Ren/Gui → Black Tortoise.',
      },
      {
        id: 'xunkong-table',
        heading: 'Empty Branches (Xun Kong): The Six 10-Day Decades',
        paragraphs: [
          'Pairing 10 Heavenly Stems with 12 Earthly Branches leaves 2 Earthly Branches unpaired in each 10-day cycle (Xun). Find the decade containing the casting Day Pillar to read its Empty Branches:',
        ],
        table: {
          headers: ['Decade (Xun)', 'Ten Day Pillars in Decade', 'Empty Branches (Xun Kong)'],
          rows: [
            ['Jia-Zi (甲子旬)', '甲子, 乙丑, 丙寅, 丁卯, 戊辰, 己巳, 庚午, 辛未, 壬申, 癸酉', 'Xu, Hai (戌、亥)'],
            ['Jia-Xu (甲戌旬)', '甲戌, 乙亥, 丙子, 丁丑, 戊寅, 己卯, 庚辰, 辛巳, 壬午, 癸未', 'Shen, You (申、酉)'],
            ['Jia-Shen (甲申旬)', '甲申, 乙酉, 丙戌, 丁亥, 戊子, 己丑, 庚寅, 辛卯, 壬辰, 癸巳', 'Wu, Wei (午、未)'],
            ['Jia-Wu (甲午旬)', '甲午, 乙未, 丙申, 丁酉, 戊戌, 己亥, 庚子, 辛丑, 壬寅, 癸卯', 'Chen, Si (辰、巳)'],
            ['Jia-Chen (甲辰旬)', '甲辰, 乙巳, 丙午, 丁未, 戊申, 己酉, 庚戌, 辛亥, 壬子, 癸丑', 'Yin, Mao (寅、卯)'],
            ['Jia-Yin (甲寅旬)', '甲寅, 乙卯, 丙辰, 丁巳, 戊午, 己未, 庚申, 辛酉, 壬戌, 癸亥', 'Zi, Chou (子、丑)'],
          ],
        },
        note: 'Quick mental trick: Count backward from the Day Stem to Jia, stepping the Day Branch back by the same number to find the Decade Head. The two branches immediately before that Decade Head are Empty (e.g., Ding-Mao steps back 3 to Jia-Zi → Xu and Hai are Empty).',
      },
      {
        id: 'calendar-boundary',
        heading: 'Late Zi Hour (23:00–23:59): Which Day Pillar Applies?',
        paragraphs: [
          'Mainstream Liu Yao charting advances the Day Pillar at 23:00 (Late Zi hour / 晚子时), meaning readings cast after 23:00 already use the next day’s Stem and Branch for Six Spirits and Empty Branches. Year and Month Pillars switch at the exact 24 Solar Terms rather than lunar month boundaries.',
        ],
      },
    ],
    relatedGua: [1, 29, 11, 12],
    faqs: [
      {
        question: 'Why are Six Spirits and Empty Branches omitted from static 64-hexagram pages?',
        answer: 'Najia stems/branches, Six Relations, Shi/Ying, and Hidden Spirits are fixed structural properties of each hexagram. Six Spirits, Empty Branches, and Spirit Stars (Shen Sha) depend on the casting date and time, so they appear once you cast a live chart.',
      },
      {
        question: 'Do Six Spirits determine whether a line is favorable or unfavorable?',
        answer: 'No. In classical Liu Yao analysis, Five-Element strength and interactions with the Month and Day branches drive the core judgment; Six Spirits add descriptive imagery and nuance rather than standalone positive/negative verdicts.',
      },
    ],
    cta: {
      title: 'Generate Four Pillars, Six Spirits & Empty Branches Automatically',
      description: 'HEX//64 computes solar-term Four Pillars for your timezone and automatically maps Six Spirits, Xun Kong, and Shen Sha.',
      primaryLabel: 'Cast a Chart Now',
      primaryTo: '/en',
      initialMode: 'entropy',
      secondaryLabel: 'Read Engine & Calendar Rules',
      secondaryTo: '/en/about',
    },
    relatedSlugs: ['najia-charting-table', 'how-to-read-liuyao-chart', 'ai-liuyao-prompt-guide'],
  },
  {
    slug: 'how-to-read-liuyao-chart',
    cluster: 'reading',
    title: 'How to Read a Liu Yao Chart: Moving Lines, Back-Generation/Control & Advancing Spirits',
    seoTitle: 'How to Read a Liu Yao Chart: Four Pillars, Moving Lines & Transformations',
    description: 'Beginner-friendly order for reading a Liu Yao (Wen Wang Gua) chart: Four Pillars and Xun Kong, Primary vs. Transformed hexagrams, Shi/Ying, Six Relations, and neutral moving-line transformations.',
    targetKeyword: 'how to read a Liu Yao chart',
    keywords: ['how to read Liu Yao chart', 'Wen Wang Gua reading order', 'Back-Generation Back-Control', 'Advancing Retreating Spirit', 'Six-Clash Six-Harmony hexagram'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 5,
    quickAnswer: 'Read a Liu Yao chart from outside in across four layers: (1) Calendar context — check the casting time, Month and Day Earthly Branches, and Empty Branches (Xun Kong); (2) Hexagram frame — note the Primary and Transformed hexagrams, Jing Fang Palace, and structural attributes (Six-Clash, Six-Harmony, Wandering/Returning Soul); (3) Subject & roles — identify the Significator (Yong Shen) among the Six Relations alongside Shi, Ying, and any Hidden Spirit; (4) Moving lines — examine each moving line’s Changed line for structural relations such as Back-Generation, Back-Control, Advancing Spirit, or Retreating Spirit.',
    sections: [
      {
        id: 'reading-order',
        heading: 'The Four Structural Blocks of a Liu Yao Chart',
        paragraphs: [
          'Breaking a full chart into four layers makes every element easy to locate:',
        ],
        bullets: [
          'Time & Calendar Layer (Four Pillars, Xun Kong, Shen Sha): The Month Branch and Day Branch set the external seasonal/daily reference frame for line strength; Xun Kong flags the two temporarily empty branches.',
          'Hexagram Structure Layer (Primary, Transformed, Palace, Attributes): Shows the Jing Fang Palace, generation rank, and whether the hexagram is Six-Clash (六冲) or Six-Harmony (六合).',
          'Line-by-Line Matrix (Six Spirits, Fu Shen, Primary Najia/Relation, Shi/Ying, Moving State, Changed Najia/Relation): Listed from Line 6 at the top down to Line 1 at the bottom.',
          'Classical Zhouyi Text: Original Hexagram Statement and Line Statements, with moving lines highlighted for textual reference.',
        ],
      },
      {
        id: 'moving-line-transforms',
        heading: 'Four Structural Moving-Line Transformations',
        paragraphs: [
          'When a moving line mutates into a Changed line in the same slot, classical Wen Wang Gua evaluates how the Changed line acts back on the original moving line:',
        ],
        table: {
          headers: ['Label', 'Structural Definition', 'Branch Examples'],
          rows: [
            ['Back-Generation (回头生)', 'Changed line’s element generates the original line’s element', 'Yin Wood → Zi Water (Water generates Wood); Shen Metal → Chen Earth (Earth generates Metal)'],
            ['Back-Control (回头克)', 'Changed line’s element controls the original line’s element', 'Yin Wood → Shen Metal (Metal controls Wood); Zi Water → Wei Earth (Earth controls Water)'],
            ['Advancing Spirit (化进神)', 'Same Five Element; branch steps forward one slot', 'Hai→Zi, Yin→Mao, Si→Wu, Shen→You, Chou→Chen, Chen→Wei, Wei→Xu, Xu→Chou'],
            ['Retreating Spirit (化退神)', 'Same Five Element; branch steps backward one slot', 'Zi→Hai, Mao→Yin, Wu→Si, You→Shen, Chen→Chou, Wei→Chen, Xu→Wei, Chou→Xu'],
          ],
        },
        note: 'Important: These four badges describe strictly neutral Five-Element mechanics — never fixed "good" or "bad" outcomes. Whether Back-Generation or Back-Control helps or hinders depends entirely on whether that moving line acts as the Significator (Yong Shen), Resource (Yuan Shen), or Opposing line (Ji Shen) for the question asked. HEX//64 therefore renders all transformation badges in neutral styling without auspice colors.',
      },
      {
        id: 'chong-he',
        heading: 'Six-Clash (六冲) and Six-Harmony (六合) Hexagrams',
        paragraphs: [
          'A Six-Clash hexagram has all three inner/outer line pairs (L1–L4, L2–L5, L3–L6) forming Earthly Branch clashes (Zi–Wu, Chou–Wei, Yin–Shen, Mao–You, Chen–Xu, Si–Hai). All eight Pure Head hexagrams plus Wu Wang (#25) and Da Zhuang (#34) — ten hexagrams in total — are Six-Clash.',
          'A Six-Harmony hexagram has all three pairs forming Six-Harmony combinations (Zi–Chou, Yin–Hai, Mao–Xu, Chen–You, Si–Shen, Wu–Wei). Eight hexagrams (such as Tai #11, Pi #12, Lv #56, and Jie #60) are Six-Harmony. Both tags are purely structural attributes interpreted in context of the question.',
        ],
      },
    ],
    relatedGua: [1, 11, 12, 25],
    faqs: [
      {
        question: 'What do Shi (世) and Ying (应) typically represent?',
        answer: 'Generally, Shi represents the querent or self-side position, while Ying represents the counterpart, other party, target role, or external situation. Detailed readings always pair Shi/Ying with the appropriate Six Relation Significator for the topic.',
      },
      {
        question: 'Why do some moving lines show no transformation badge?',
        answer: 'A moving line may instead generate or control its own changed line, repeat the same branch (Fu Yin), or share an element without being an adjacent Advancing/Retreating pair. HEX//64 leaves those unlabeled rather than over-annotating.',
      },
    ],
    cta: {
      title: 'Generate a Structured Liu Yao Chart Locally',
      description: 'HEX//64 automatically annotates moving-line transformations, Empty Branches, Hidden Spirits, and Shen Sha — ready to read, copy, or share as an image.',
      primaryLabel: 'Cast a Chart Now',
      primaryTo: '/en',
      initialMode: 'coin',
      secondaryLabel: 'Read the AI Interpretation Guide',
      secondaryTo: '/en/ai-guide',
    },
    relatedSlugs: ['six-relations-fushen', 'six-spirits-xunkong', 'ai-liuyao-prompt-guide'],
  },
  {
    slug: 'ai-liuyao-prompt-guide',
    cluster: 'ai',
    title: 'How to Interpret a Liu Yao Chart with ChatGPT, Claude, or DeepSeek',
    seoTitle: 'How to Interpret Liu Yao Charts with ChatGPT, Claude & DeepSeek',
    description: 'Practical workflow for AI-assisted I Ching / Liu Yao reading: why deterministic software must handle charting, the 4-part question formula, and how to copy clean plain-text charts.',
    targetKeyword: 'interpret Liu Yao with ChatGPT Claude DeepSeek',
    keywords: ['AI I Ching reading', 'ChatGPT Liu Yao', 'Claude Wen Wang Gua', 'DeepSeek Liu Yao prompt', 'plain text Liu Yao chart'],
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    readingMinutes: 4,
    quickAnswer: 'The golden rule of AI-assisted Liu Yao is: let deterministic code calculate the chart, then hand the verified plain-text chart to AI for analysis. LLMs frequently miscalculate solar-term Four Pillars, Jing Fang palaces, Hidden Spirits, and transformed-line Six Relations when asked to cast from scratch. Copy the complete plain-text chart from HEX//64 and state four clear facts — who is asking, the concrete situation, the specific outcome of interest, and the timeframe.',
    sections: [
      {
        id: 'why-separate',
        heading: 'Why You Should Never Ask an LLM to Cast and Chart from Scratch',
        paragraphs: [
          'Large language models excel at structured synthesis and step-by-step reasoning, but struggle with exact sexagenary calendar conversions and binary Najia mappings. Asking an AI directly to "cast a hexagram for right now and build the Najia chart" routinely produces wrong solar-term pillars, misplaced Shi/Ying lines, missing Fu Shen, or transformed Six Relations computed against the wrong palace.',
          'By generating the chart locally in HEX//64 and copying the plain-text export, the model receives 100% verified Four Pillars, Xun Kong, Primary/Transformed hexagrams, Six Relations, Six Spirits, Shi/Ying, Fu Shen, Shen Sha, and moving-line summaries — letting it focus entirely on interpretation.',
        ],
      },
      {
        id: 'prompt-formula',
        heading: 'The 4-Part Question Formula (with Reusable Examples)',
        paragraphs: [
          'Vague prompts like "How is my luck lately?" produce generic answers. After pasting your chart, include these four elements:',
        ],
        table: {
          headers: ['Element', 'Why It Matters', 'Example'],
          rows: [
            ['1. Who is asking', 'Sets the Shi perspective (self vs. proxy reading)', 'Asking for myself / asking on behalf of my mother'],
            ['2. Concrete situation', 'Determines the correct Six Relation Significator', 'Completed the final interview for a software role'],
            ['3. Specific outcome', 'Anchors the analysis to a verifiable question', 'Will I receive a job offer from this company?'],
            ['4. Timeframe', 'Helps evaluate Month/Day interactions and timing', 'Before next Friday / within this month'],
          ],
        },
        note: 'For relationship or interpersonal questions, stating the roles and genders of the people involved helps clarify Shi/Ying and Significator assignment.',
      },
      {
        id: 'skill-and-copy',
        heading: 'Streamlining Repeat Readings with Auto-Appended Prompts & Skills',
        paragraphs: [
          'If you regularly read charts with ChatGPT, Claude Code, Codex, or OpenCode, two quick settings save repetitive typing:',
        ],
        bullets: [
          'Enable "Append AI instruction" in HEX//64 Settings (or on the AI Guide page) so every Copy Chart click automatically attaches your preferred prompt and optional Question.',
          'Install the open-source "Eight-Lesson Liu Yao Interpreter" Agent Skill to keep a consistent traditional analysis framework across sessions.',
        ],
      },
    ],
    relatedGua: [13, 44, 11, 63],
    faqs: [
      {
        question: 'Is it better to paste the plain-text chart or upload a screenshot to AI?',
        answer: 'Always prefer the plain-text "Copy Chart" export. Plain text gives zero-OCR-error input for every stem, branch, Shi/Ying marker, and Hidden Spirit; save the Share Image for personal archives or sharing with friends.',
      },
      {
        question: 'Can I use AI interpretation without a paid ChatGPT subscription?',
        answer: 'Yes. Paste the plain-text chart from HEX//64 into Claude, DeepSeek, Gemini, or free ChatGPT along with your 4-part question and ask for a clear plain-language summary followed by step-by-step Six Relations and moving-line analysis.',
      },
    ],
    cta: {
      title: 'Follow the Illustrated AI Setup Guide',
      description: 'Install the open-source Liu Yao Skill and configure one-click AI prompt appending in HEX//64.',
      primaryLabel: 'Open AI Guide',
      primaryTo: '/en/ai-guide',
      secondaryLabel: 'Cast a Hexagram First',
      secondaryTo: '/en',
    },
    relatedSlugs: ['how-to-read-liuyao-chart', 'coin-divination-rules', 'six-relations-fushen'],
  },
]
