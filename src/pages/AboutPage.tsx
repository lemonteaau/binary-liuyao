import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import '@fontsource/cookie/latin-400.css'
import { FeedbackForm } from '@/components/FeedbackForm'
import { trackEvent } from '@/lib/analytics'
import { useLocale } from '@/lib/i18n'
import { markSupportIntent } from '@/lib/support-nudge'

const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/lemonteaau'

export function AboutPage() {
  const locale = useLocale()
  const isEn = locale === 'en'
  const [searchParams] = useSearchParams()
  const feedbackSectionRef = useRef<HTMLElement>(null)
  const supportSectionRef = useRef<HTMLElement>(null)
  const shouldFocusFeedback = searchParams.get('feedback') === '1'
  const shouldFocusSupport = searchParams.get('support') === '1'

  useEffect(() => {
    if (!shouldFocusFeedback) return
    const frame = window.requestAnimationFrame(() => {
      feedbackSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [shouldFocusFeedback])

  useEffect(() => {
    if (!shouldFocusSupport) return
    const frame = window.requestAnimationFrame(() => {
      const section = supportSectionRef.current
      if (!section) return
      section.querySelector('h2')?.focus({ preventScroll: true })
      section.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [shouldFocusSupport])

  return (
    <div className="pt-6 text-base leading-relaxed">
      <h1 className="mb-6 text-2xl font-bold tracking-[0.2em]">
        {isEn ? 'About HEX//64' : '关于 HEX//64'}
      </h1>

      <Section excludeFromSnippet tag={isEn ? 'Support' : '支持项目'} id="support" sectionRef={supportSectionRef}>
        <h2 tabIndex={-1} className="text-lg font-bold tracking-[0.16em] text-ink">
          {isEn ? 'Support the Author' : '支持作者'}
        </h2>
        <p className="mt-2 text-fog">
          {isEn
            ? 'If HEX//64 has been useful to you, consider leaving a tip. Every contribution helps keep the tool free, open-source, and completely ad-free.'
            : '如果 HEX//64 有帮到你，欢迎打赏本站，每笔打赏都能帮助本站保持免费、无广告的持续运营。'}
        </p>
        {isEn ? (
          <>
            <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:gap-x-4">
              <a
                className="bmc-button"
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('点击打赏方式', { 方式: 'Buy Me a Coffee' })
                  markSupportIntent()
                }}
              >
                <CoffeeCup />
                <span>Buy me a coffee</span>
              </a>
              <span className="text-center text-[0.875rem] text-balance text-fog sm:text-left">
                Supports card, Apple Pay, and Google Pay internationally.
              </span>
            </div>
            <div className="mt-5 border-t border-edge pt-4">
              <p className="mb-3 text-[0.875rem] text-fog">WeChat Pay & Alipay QR codes:</p>
              <div className="grid max-w-[46.25rem] gap-5 sm:grid-cols-2">
                {[
                  { name: 'WeChat Pay', file: 'wechat.jpg', width: 1152, height: 1152 },
                  { name: 'Alipay', file: 'alipay.jpg', width: 1708, height: 2125 },
                ].map(({ name, file, width, height }) => (
                  <figure key={file} className="relative z-1 mx-auto aspect-square w-full max-w-72 overflow-hidden rounded-sm border border-edge bg-surface sm:mx-0 sm:max-w-[22.5rem]">
                    <div className="absolute inset-3">
                      <img
                        src={`${import.meta.env.BASE_URL}support/${file}`}
                        alt={`${name} QR code`}
                        width={width}
                        height={height}
                        loading="lazy"
                        className="block size-full object-contain"
                      />
                    </div>
                  </figure>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mt-4 grid max-w-[46.25rem] gap-5 sm:grid-cols-2">
              {[
                { name: '微信赞赏', file: 'wechat.jpg', width: 1152, height: 1152 },
                { name: '支付宝', file: 'alipay.jpg', width: 1708, height: 2125 },
              ].map(({ name, file, width, height }) => (
                <figure key={file} className="relative z-1 mx-auto aspect-square w-full max-w-72 overflow-hidden rounded-sm border border-edge bg-surface sm:mx-0 sm:max-w-[22.5rem]">
                  <div className="absolute inset-3">
                    <img
                      src={`${import.meta.env.BASE_URL}support/${file}`}
                      alt={`${name}赞赏码`}
                      width={width}
                      height={height}
                      loading="lazy"
                      className="block size-full object-contain"
                    />
                  </div>
                </figure>
              ))}
            </div>
            <p className="mt-3 text-[0.875rem] text-fog">
              手机上：{['长按保存', '微信/支付宝扫一扫', '从相册选取'].map((step, index) => (
                <span key={step} className="whitespace-nowrap">{index > 0 && ' → '}{step}</span>
              ))}
            </p>
            <div className="mt-5 flex flex-col items-center gap-2 border-t border-edge pt-4 sm:flex-row sm:flex-wrap sm:gap-x-4">
              <a
                className="bmc-button"
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('点击打赏方式', { 方式: 'Buy Me a Coffee' })
                  markSupportIntent()
                }}
              >
                <CoffeeCup />
                <span>Buy me a coffee</span>
              </a>
              <span className="text-center text-[0.875rem] text-balance text-fog sm:text-left">海外用户可用银行卡或 Apple Pay / Google Pay 支付。</span>
            </div>
          </>
        )}
      </Section>

      <Section excludeFromSnippet tag={isEn ? 'Feedback' : '反馈'} id="feedback" sectionRef={feedbackSectionRef}>
        <div className="mb-4 max-w-2xl">
          <h2 className="text-lg font-bold tracking-[0.16em] text-ink">
            {isEn ? 'Write to the Author' : '写给作者'}
          </h2>
        </div>
        <FeedbackForm
          source={shouldFocusFeedback ? 'invite' : 'about'}
          focusOnMount={shouldFocusFeedback}
        />
      </Section>

      <Section tag={isEn ? 'Overview' : '产品说明'}>
        {isEn ? (
          <>
            <p className="mt-2">
              HEX//64 is an ad-free online Liu Yao (Wen Wang Gua / I Ching) charting tool with no popups or distractions — built for focused casting, charting, and study. No installation or registration required; works directly in mobile and desktop browsers.
            </p>
            <p className="mt-2">
              It is free and open-source under the MIT license. You can inspect every charting algorithm, modify the code, or self-host your own copy from the{' '}
              <a className="text-signal underline underline-offset-4" href="https://github.com/lemonteaau/binary-liuyao" target="_blank" rel="noopener noreferrer">
                GitHub repository
              </a>.
            </p>
            <p className="mt-2">
              All calculations run 100% locally in your browser. Your questions, numbers, characters, and hexagrams are never uploaded to any server. Self-hosted Umami collects anonymous page-view metrics while stripping all private share-link fragment parameters. A random local browser ID distinguishes returning visits without storing personal data and can be cleared anytime.
            </p>
          </>
        ) : (
          <>
            <p className="mt-2">
              HEX//64 是无广告的在线六爻排盘工具，没有弹窗广告，适合专注起卦、排盘与学习研究。
              绿色使用：无需下载安装、无捆绑、无需注册，手机和电脑浏览器直接打开即可使用。
            </p>
            <p className="mt-2">
              HEX//64 是免费开源的六爻排盘工具，采用 MIT 许可证。你可以查看源码与排盘算法、修改代码，
              也可以自行部署。源码见{' '}
              <a className="text-signal underline underline-offset-4" href="https://github.com/lemonteaau/binary-liuyao" target="_blank" rel="noopener noreferrer">
                GitHub 开源仓库
              </a>。
            </p>
            <p className="mt-2">
              所有排盘计算均在浏览器本地完成。本应用不会将起卦内容、输入数字、汉字或卦象上传至任何服务器；
              仅使用自托管 Umami 进行匿名访问统计，且不统计分享链接中的片段参数。
              为了区分新访客和回访，浏览器本地会保存一个随机编号，它不含任何个人信息，清除浏览器数据即可重置。
            </p>
          </>
        )}
      </Section>

      <Section tag={isEn ? 'Quick Return' : '再次访问'}>
        <div className="bookmark-help">
          <h2 className="text-lg font-bold tracking-[0.16em] text-ink">
            {isEn ? 'Keep HEX//64 Within Reach' : '把本站留在手边'}
          </h2>
          {isEn ? (
            <>
              <p className="mt-2 text-fog">
                On desktop browsers, press <kbd>⌘ D</kbd> (macOS) or <kbd>Ctrl D</kbd> (Windows / Linux) to bookmark this page. Shortcuts may vary by browser.
              </p>
              <p className="mt-2 text-fog">
                On mobile, open your browser’s Share or menu sheet and choose "Add Bookmark" or "Add to Home Screen".
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-fog">
                桌面浏览器可按 <kbd>⌘ D</kbd>（macOS）或 <kbd>Ctrl D</kbd>（Windows / Linux）加入书签。
                快捷键可能因浏览器设置而不同。
              </p>
              <p className="mt-2 text-fog">
                在手机上，可从浏览器的分享或菜单中选择“添加书签”或“添加到主屏幕”。
              </p>
            </>
          )}
        </div>
      </Section>

      <Section tag={isEn ? 'Casting Algorithms' : '输入算法'}>
        {isEn ? (
          <dl className="space-y-3">
            <div>
              <dt className="text-signal">Random Cast (Cryptographic)</dt>
              <dd className="text-fog">
                Samples three virtual coins per line via <code>crypto.getRandomValues()</code>, reproducing the exact three-coin probabilities: Old Yin 1/8 · Young Yang 3/8 · Young Yin 3/8 · Old Yang 1/8.
              </dd>
            </div>
            <div>
              <dt className="text-signal">Coin Toss (Three Coins)</dt>
              <dd className="text-fog">
                Start and stop three coins line by line from Line 1 to Line 6. At the moment you stop, Web Crypto samples three coins (Heads = 3, Tails = 2; total 6/7/8/9). The animation is purely visual and never alters the random draw.
              </dd>
            </div>
            <div>
              <dt className="text-signal">By Numbers (Meihua)</dt>
              <dd className="text-fog">
                Accepts 1 to 3 numbers. Upper & lower trigrams use mod 8, moving line uses mod 6 (remainder 0 maps to Kun / Line 6). One number splits digits in half (second half gets the extra digit when odd); two numbers map to upper/lower and sum for moving line; three numbers map directly to upper, lower, and moving line.
              </dd>
            </div>
            <div>
              <dt className="text-signal">By Time (Meihua)</dt>
              <dd className="text-fog">
                Upper = (Lunar Year Branch + Month + Day) mod 8; Lower = (Upper Sum + Hour Branch) mod 8; Moving Line = Total mod 6. Branch indices: Zi = 1 … Hai = 12; leap months use their base month number.
              </dd>
            </div>
            <div>
              <dt className="text-signal">By Characters (Hanzi)</dt>
              <dd className="text-fog">
                Single Chinese characters split structurally (left/right or top/bottom) by stroke count; 2–10 characters split into front/back stroke totals; 11+ characters use character counts instead of strokes. Remainder 0 maps to Kun / Line 6.
              </dd>
            </div>
          </dl>
        ) : (
          <dl className="space-y-3">
            <div>
              <dt className="text-signal">电脑起卦</dt>
              <dd className="text-fog">
                每爻通过 <code>crypto.getRandomValues()</code> 生成三枚虚拟铜钱，自然得到
                老阴 1/8 · 少阳 3/8 · 少阴 3/8 · 老阳 1/8 的概率。
              </dd>
            </div>
            <div>
              <dt className="text-signal">摇币起卦</dt>
              <dd className="text-fog">
                用户逐轮开始并停止三枚铜钱，从初爻到上爻累计六次。停止瞬间使用 Web Crypto
                采样；正面记 3、反面记 2，合计 6 / 7 / 8 / 9。动画只表现摇动过程，不参与随机计算。
              </dd>
            </div>
            <div>
              <dt className="text-signal">数字起卦</dt>
              <dd className="text-fog">
                可报一至三个数，每个数单独填写。上下卦 ➗ 8、动爻 ➗ 6 取余，余数 0 取坤卦 / 上爻。
                一个数：按位分成前后两半（奇数位时后半多一位），两半各位之和分定上下卦，总和定动爻；
                只有一位数时三者都取这个数。两个数：分定上下卦，两数之和定动爻。
                三个数：依次定上卦、下卦、动爻。
              </dd>
            </div>
            <div>
              <dt className="text-signal">时间起卦</dt>
              <dd className="text-fog">
                梅花式：上卦 = (农历年支数 + 月 + 日) ➗ 8；下卦 = (上式和 + 时支数) ➗ 8；
                动爻 = 总和 ➗ 6。年支数 子=1…亥=12，时支数同。闰月按本月数。
              </dd>
            </div>
            <div>
              <dt className="text-signal">汉字起卦</dt>
              <dd className="text-fog">
                单字按字形左右或上下拆分，第一部分笔画为上卦、第二部分笔画为下卦、总笔画定动爻。
                2–10 字前后分组，奇数时后组多一字，以两组笔画定上下卦、总笔画定动爻；
                11 字起以同样的分组字数代替笔画数。余数 0 取坤卦 / 上爻。
              </dd>
            </div>
          </dl>
        )}
      </Section>

      <Section tag={isEn ? 'Charting Engine' : '排盘引擎'}>
        <p className="text-fog">
          {isEn
            ? 'The engine computes Solar & Lunar dates, Four Pillars (switching at the 24 Solar Terms, with Late Zi hour at 23:00 advancing the Day Pillar), Empty Branches (Xun Kong), Najia stems & branches, Six Relations (against the Primary Palace element), Six Spirits (by Day Stem), Jing Fang Eight Palaces & Shi/Ying, Hidden Spirits (Fu Shen), Hexagram Body (Gua Shen), and Spirit Stars (Shen Sha). All fields are included in the Copy Chart plain-text export.'
            : '排盘引擎完整计算并输出：公历 / 农历 / 四柱干支（节气为界，晚子时日柱按次日）/ 旬空 / 纳甲 / 六亲（以本宫五行为准）/ 六神（按日干）/ 世应（京房八宫）/ 伏神 / 卦身 / 神煞。全部结果包含在「复制排盘」文本中，可直接交给 AI 或六爻使用者解读。'}
        </p>
      </Section>

      <Section tag={isEn ? 'Six Spirits & Shen Sha Schools' : '六神与神煞流派'}>
        <p className="text-fog">
          {isEn
            ? 'Six Spirits start at Line 1 by Day Stem: Jia/Yi Azure Dragon, Bing/Ding Vermilion Bird, Wu Gou Chen, Ji Flying Serpent, Geng/Xin White Tiger, Ren/Gui Black Tortoise. Shen Sha uses a modular rule table: Nobleman follows the "Geng/Xin → Yin/Wu" verse; Heavenly Joy follows Day Branch season; Heavenly Doctor steps back one from Day Branch; Goat Blade applies to Yang stems only; remaining stars follow the Day Branch Three-Harmony group.'
            : '六神起法：甲乙青龙、丙丁朱雀、戊勾陈、己腾蛇、庚辛白虎、壬癸玄武，自初爻向上排。神煞为可插拔规则表：贵人用「庚辛逢虎马」歌；天喜按日支季节；天医取日支退一位；羊刃仅阳干。其余按日支三合组推导。流派差异在传统实践中真实存在，如需其他流派可在规则表中增删。'}
        </p>
      </Section>

      <Section tag={isEn ? 'Share Links' : '分享链接'}>
        <p className="text-fog">
          {isEn
            ? 'Share links encode the hexagram, original casting timestamp, timezone, input method, and chart ID inside the URL fragment (#) so nothing is sent to servers while opening the link restores the exact chart. Legacy links remain supported using the viewer’s current calendar time.'
            : '分享链接会在 URL Hash 中保存卦象、原起卦时间、时区、起卦方式与排盘编号，打开后可还原本次排盘；旧版分享链接仍可打开，其历法信息会按查看者本地时刻计算。'}
        </p>
      </Section>
    </div>
  )
}

function CoffeeCup() {
  return (
    <svg className="bmc-button-cup" viewBox="0 0 24 32" aria-hidden="true">
      <path d="M5 1.5h14l1 2.5H4z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M2.5 4h19v3.5h-19z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M3.8 7.5h16.4L17 30.5H7z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5.3 13h13.4l-1.5 11H6.8z" fill="#FFDD00" />
    </svg>
  )
}

function Section({
  tag,
  children,
  id,
  sectionRef,
  excludeFromSnippet = false,
}: {
  tag: string
  children: React.ReactNode
  id?: string
  sectionRef?: React.Ref<HTMLElement>
  excludeFromSnippet?: boolean
}) {
  return (
    <section ref={sectionRef} id={id} data-nosnippet={excludeFromSnippet ? '' : undefined} className="panel mb-4 scroll-mt-4 p-4 sm:p-5">
      <span className="panel-tag">{tag}</span>
      {children}
    </section>
  )
}
