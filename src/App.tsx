import { useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { TaijiIcon } from '@/components/TaijiIcon'
import { UpdateNotice, useAppUpdate } from '@/components/UpdateNotice'
import { BookmarkInvitation } from '@/components/BookmarkInvitation'
import { BootSequence, useBootOnce } from '@/components/BootSequence'
import { FeedbackInvitation } from '@/components/FeedbackInvitation'
import { HomepageGuide } from '@/components/HomepageGuide'
import { LegacyRouteRedirect } from '@/components/LegacyRouteRedirect'
import { APP_VERSION } from '@/lib/app-version'
import { localeFromPath, localizePath, switchLocalePath } from '@/lib/i18n'
import type { Locale } from '@/lib/i18n'
import { recordSupportClick } from '@/lib/support-nudge'
import { updatePageMetadata } from '@/lib/seo'
import { GeneratorPage } from '@/pages/GeneratorPage'
import { ResultPage } from '@/pages/ResultPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { AboutPage } from '@/pages/AboutPage'
import { AiGuidePage } from '@/pages/AiGuidePage'
import { GuaDetailPage, GuaIndexPage } from '@/pages/GuaPage'
import { GuideDetailPage, GuideIndexPage } from '@/pages/GuidePage'
import { HistoryPage } from '@/pages/HistoryPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ReadingProvider } from '@/store/reading'
import { SettingsProvider, useDisplaySettings } from '@/store/settings'

export function App() {
  return (
    <SettingsProvider>
      <ReadingProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <LegacyRouteRedirect />
          <Shell />
        </BrowserRouter>
      </ReadingProvider>
    </SettingsProvider>
  )
}

function CrtFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="crt-room">
      <div className="crt-bezel">
        <div className="crt-screen">{children}</div>
        <span className="crt-led" aria-hidden="true" />
      </div>
    </div>
  )
}

export function CrtFx() {
  const { animation } = useDisplaySettings()

  return (
    <div className="crt-fx" aria-hidden="true">
      <div className="fx-grille" />
      <div className="fx-scanlines" />
      <div className="fx-vignette" />
      {animation && (
        <>
          <div className="fx-roll" />
          <div className="fx-flicker" />
        </>
      )}
    </div>
  )
}

export function Shell() {
  const { animation } = useDisplaySettings()
  const { booting, finish } = useBootOnce(animation)
  const update = useAppUpdate()
  const location = useLocation()
  const locale = localeFromPath(location.pathname)
  const isEn = locale === 'en'
  const showBoot = booting && (location.pathname === '/' || location.pathname === '/en')
  const feedbackCooldownTimerRef = useRef<number>(0)
  const [bookmarkInvitationVisible, setBookmarkInvitationVisible] = useState(false)
  const [feedbackInvitationDeferred, setFeedbackInvitationDeferred] = useState(false)

  const deferFeedbackInvitation = useCallback(() => {
    window.clearTimeout(feedbackCooldownTimerRef.current)
    setFeedbackInvitationDeferred(true)
    feedbackCooldownTimerRef.current = window.setTimeout(() => {
      setFeedbackInvitationDeferred(false)
    }, 60_000)
  }, [])

  useEffect(() => () => window.clearTimeout(feedbackCooldownTimerRef.current), [])

  useEffect(() => {
    updatePageMetadata(location.pathname)
  }, [location.pathname])

  const targetLocale: Locale = isEn ? 'zh' : 'en'
  const switchTo = switchLocalePath(location.pathname, location.search, location.hash, targetLocale)

  return (
    <CrtFrame>
      {showBoot && <BootSequence onDone={finish} />}
      {/*
        iOS WebKit may keep the stale backing store of a programmatically reset
        overflow scroller until the user scrolls again. A new route gets a new
        native scroll layer instead, which both starts at zero and paints the
        incoming page immediately.
      */}
      <div key={location.key} className="crt-content">
        <div className="mx-auto flex min-h-full max-w-5xl flex-col px-4 sm:px-6">
          <Header locale={locale} />
          <main id="main-content" tabIndex={-1} className="flex-1 pb-10">
            <Routes>
              <Route path="/" element={<><GeneratorPage /><HomepageGuide /></>} />
              <Route path="/result" element={<ResultPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/ai-guide" element={<AiGuidePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/guide" element={<GuideIndexPage />} />
              <Route path="/guide/:slug" element={<GuideDetailPage />} />
              <Route path="/gua" element={<GuaIndexPage />} />
              <Route path="/gua/:number" element={<GuaDetailPage />} />

              <Route path="/en" element={<><GeneratorPage /><HomepageGuide /></>} />
              <Route path="/en/result" element={<ResultPage />} />
              <Route path="/en/settings" element={<SettingsPage />} />
              <Route path="/en/history" element={<HistoryPage />} />
              <Route path="/en/ai-guide" element={<AiGuidePage />} />
              <Route path="/en/about" element={<AboutPage />} />
              <Route path="/en/guide" element={<GuideIndexPage />} />
              <Route path="/en/guide/:slug" element={<GuideDetailPage />} />
              <Route path="/en/gua" element={<GuaIndexPage />} />
              <Route path="/en/gua/:number" element={<GuaDetailPage />} />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-edge py-3 text-[0.875rem] leading-none tracking-[0.18em] text-fog">
            <div className="flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span>
                By lemontea, with
                <svg
                  className="footer-pixel-heart"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={isEn ? 'heart' : '爱心'}
                >
                  <path d="M3 2H6V3H7V4H9V3H10V2H13V3H14V4H15V8H14V10H12V12H10V14H9V15H7V14H6V12H4V10H2V8H1V4H2V3H3Z" />
                </svg>
              </span>
              <a
                href="https://github.com/lemonteaau/binary-liuyao"
                target="_blank"
                rel="noreferrer"
                aria-label={isEn ? 'View binary-liuyao on GitHub' : '在 GitHub 查看 binary-liuyao 项目'}
                title="GitHub · binary-liuyao"
                className="inline-flex items-center text-fog transition-colors hover:text-signal"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="block size-4 fill-current"
                >
                  <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.23c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.78 1.2 1.78 1.2 1.04 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.74-1.55-2.57-.3-5.27-1.29-5.27-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.28 5.68.42.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z" />
                </svg>
              </a>
              <Link to={localizePath('/guide', locale)} className="text-fog no-underline transition-colors hover:text-signal">
                {isEn ? 'Guides' : '六爻指南'}
              </Link>
              <Link to={localizePath('/gua', locale)} className="text-fog no-underline transition-colors hover:text-signal">
                {isEn ? '64 Hexagrams' : '六十四卦'}
              </Link>
              <Link
                to={switchTo}
                hrefLang={isEn ? 'zh-CN' : 'en'}
                lang={isEn ? 'zh-CN' : 'en'}
                aria-label={isEn ? '切换到中文界面' : 'Switch to English interface'}
                className="text-fog no-underline transition-colors hover:text-signal"
              >
                {isEn ? '中文' : 'EN'}
              </Link>
            </div>
            <span className="text-fog/60 tabular-nums">{`v${APP_VERSION}`}</span>
          </footer>
        </div>
      </div>
      {/* 三种提示共用右下角位置，新版本提示优先 */}
      {update.available ? (
        <UpdateNotice notes={update.notes} onDismiss={update.dismiss} />
      ) : (
        <BookmarkInvitation
          onDismiss={deferFeedbackInvitation}
          onVisibilityChange={setBookmarkInvitationVisible}
        />
      )}
      <FeedbackInvitation
        suppressed={update.available || bookmarkInvitationVisible || feedbackInvitationDeferred}
      />
      <CrtFx />
    </CrtFrame>
  )
}

function Header({ locale }: { locale: Locale }) {
  const isEn = locale === 'en'
  return (
    <header className="app-header border-b border-edge py-4">
      <Link
        to={localizePath('/', locale)}
        className="app-logo chroma text-lg font-bold tracking-[0.28em] text-signal no-underline"
      >
        <TaijiIcon />
        <span>HEX//64</span>
      </Link>
      <nav
        className={`app-nav flex items-center gap-1 text-[0.9375rem] ${
          isEn ? 'tracking-[0.06em]' : 'tracking-[0.16em]'
        }`}
      >
        <HeaderNavLink to={localizePath('/', locale)}>{isEn ? 'Cast' : '起卦'}</HeaderNavLink>
        <HeaderNavLink to={localizePath('/history', locale)}>{isEn ? 'History' : '记录'}</HeaderNavLink>
        <HeaderNavLink to={localizePath('/ai-guide', locale)}>{isEn ? 'AI Guide' : 'AI解卦'}</HeaderNavLink>
        <HeaderNavLink to={localizePath('/settings', locale)}>{isEn ? 'Settings' : '设置'}</HeaderNavLink>
        <HeaderNavLink to={localizePath('/about', locale)}>{isEn ? 'About' : '关于'}</HeaderNavLink>
      </nav>
      <Link
        to={localizePath('/about?support=1', locale)}
        onClick={() => recordSupportClick('页头')}
        className="app-header-support support-link relative inline-flex h-8 items-center rounded-sm border border-signal/40 bg-signal/5 px-3 text-[0.875rem] font-bold tracking-[0.14em] whitespace-nowrap text-signal no-underline transition-colors hover:border-signal hover:bg-signal/10 focus-visible:border-signal focus-visible:bg-signal/10"
      >
        <svg className="support-link-orbit" aria-hidden="true" focusable="false">
          <rect x="0.5" y="0.5" rx="2" pathLength="100" />
        </svg>
        {isEn ? 'Support' : '支持作者'}
      </Link>
    </header>
  )
}

function HeaderNavLink({ to, children }: { to: string; children: string }) {
  return (
    <NavLink
      to={to}
      end={to === '/' || to === '/en'}
      className={({ isActive }) =>
        `app-nav-link inline-flex min-h-11 items-center px-2 no-underline ${
          isActive ? 'text-signal' : 'text-fog'
        }`
      }
    >
      [{children}]
    </NavLink>
  )
}
