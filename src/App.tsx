import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AppsShowcase } from './components/AppsShowcase';
import { ArchitectureBento } from './components/ArchitectureBento';
import { AuthModal } from './components/AuthModal';
import {
  ApkDownloadModal,
  ChangelogModal,
  NewsReaderModal,
  OtaCheckerModal,
  WebPreviewModal,
} from './components/EcosystemModals';
import {
  StickyCategoryBar,
  TopNavigation,
} from './components/HeaderAndCategoryBar';
import { HeroSection } from './components/HeroSection';
import { NewsDispatches } from './components/NewsDispatches';
import { ReleasesLedger } from './components/ReleasesLedger';
import { ZynxLogoEmblem } from './components/ZynxLogoEmblem';
import {
  CategoryFilter,
  ECOSYSTEM_APPS,
  EcosystemApp,
  ReleaseLedgerEntry,
  SystemNewsDispatch,
} from './data/ecosystem';
import { auth, signOutAccount, testFirestoreConnection } from './firebase';
import {
  detectScreenRefreshCap,
  DisplayMotionProfile,
  getInitialMotionProfile,
} from './utils/refreshRate';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('zynxos-theme');
    return saved ? saved === 'dark' : true;
  });

  const [motionProfile, setMotionProfile] = useState<DisplayMotionProfile>(() =>
    getInitialMotionProfile()
  );
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [otaModalApp, setOtaModalApp] = useState<EcosystemApp | null | undefined>(
    undefined
  );
  const [changelogApp, setChangelogApp] = useState<EcosystemApp | null>(null);
  const [downloadTarget, setDownloadTarget] = useState<{
    app: EcosystemApp;
    entry?: ReleaseLedgerEntry | null;
  } | null>(null);
  const [webPreviewApp, setWebPreviewApp] = useState<EcosystemApp | null>(null);
  const [activeArticle, setActiveArticle] = useState<SystemNewsDispatch | null>(
    null
  );

  // Auto-detect device screen refresh rate & chip tier (capped at 120 FPS)
  useEffect(() => {
    return detectScreenRefreshCap(setMotionProfile);
  }, []);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    window.localStorage.setItem('zynxos-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Firebase Auth state & startup connection check
  useEffect(() => {
    void testFirestoreConnection();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Zero-rerender 120 FPS top scroll-progress bar driven via DOM ref
  useEffect(() => {
    let rafId = 0;
    let lastDraw = 0;

    const updateProgress = (now: number) => {
      if (now - lastDraw >= motionProfile.minFrameIntervalMs * 0.92) {
        lastDraw = now;
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scale3d(${pct.toFixed(4)}, 1, 1)`;
        }
      }
      rafId = 0;
    };

    const schedule = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [motionProfile]);

  const scrollToSection = useCallback((sectionId: string, block: ScrollLogicalPosition = 'start') => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block });
      el.classList.remove('zynx-nav-highlight');
      // Force reflow to restart highlight pulse cleanly
      void el.offsetWidth;
      el.classList.add('zynx-nav-highlight');
      setTimeout(() => {
        el.classList.remove('zynx-nav-highlight');
      }, 1700);
    }
  }, []);

  const handleSelectCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    if (cat === 'System News') {
      setTimeout(() => scrollToSection('news'), 40);
    } else if (cat !== 'All') {
      setTimeout(() => scrollToSection('showcase'), 40);
    }
  };

  // Direct "take me there" navigation handler invoked by Zynx AI
  const handleZynxNavigateTarget = useCallback(
    (target: string) => {
      if (target === 'modal-ota') {
        setOtaModalApp(null);
        return;
      }
      if (target === 'modal-auth') {
        setAuthModalOpen(true);
        return;
      }
      if (target === 'modal-download-rabbit') {
        const rabbitApp = ECOSYSTEM_APPS.find((a) => a.id === 'rabbit-ai-android');
        if (rabbitApp) setDownloadTarget({ app: rabbitApp });
        return;
      }

      if (target === 'section-showcase') {
        setActiveCategory('Apps');
        setTimeout(() => scrollToSection('showcase', 'start'), 60);
        return;
      }
      if (target === 'section-architecture') {
        setActiveCategory('All');
        setTimeout(() => scrollToSection('architecture', 'start'), 60);
        return;
      }
      if (target === 'section-releases') {
        setActiveCategory('APK Releases');
        setTimeout(() => scrollToSection('releases', 'start'), 60);
        return;
      }
      if (target === 'section-news' || target === 'news-owner') {
        setActiveCategory('System News');
        setTimeout(
          () => scrollToSection(target === 'news-owner' ? 'news-owner' : 'news', target === 'news-owner' ? 'center' : 'start'),
          70
        );
        return;
      }

      if (target.startsWith('app-')) {
        const appId = target.replace(/^app-/, '');
        const matched = ECOSYSTEM_APPS.find((a) => a.id === appId);
        if (matched) {
          setActiveCategory(matched.category);
          setTimeout(() => scrollToSection(target, 'center'), 80);
          return;
        }
      }

      setActiveCategory('All');
      setTimeout(() => scrollToSection(target, 'center'), 80);
    },
    [scrollToSection]
  );

  return (
    <div className="min-h-screen bg-[#ECEEF2] text-[#0E1116] dark:bg-[#000000] dark:text-[#F5F5F7] transition-colors duration-300">
      {/* Razor-thin top iridescent scroll-progress bar (zero React re-renders) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none bg-transparent"
      >
        <div
          ref={progressBarRef}
          style={{
            transform: 'scale3d(0, 1, 1)',
            transformOrigin: 'left center',
            willChange: 'transform',
          }}
          className="h-full w-full scroll-progress-prism"
        />
      </div>

      {/* 3-Zone Top Bar */}
      <TopNavigation
        user={currentUser}
        authReady={authReady}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onSignOut={() => void signOutAccount()}
        onNavigateSection={(id) => scrollToSection(id, 'start')}
      />

      <main>
        <HeroSection
          motionProfile={motionProfile}
          onExploreClick={() => scrollToSection('showcase')}
          onOpenOtaModal={() => setOtaModalApp(null)}
        />

        <StickyCategoryBar
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          motionProfile={motionProfile}
          onNavigateSection={(id) => scrollToSection(id, 'start')}
          onNavigateTarget={handleZynxNavigateTarget}
          onOpenOtaModal={() => setOtaModalApp(null)}
        />

        <AppsShowcase
          activeCategory={activeCategory}
          onDownloadApk={(app) => setDownloadTarget({ app })}
          onCheckOta={(app) => setOtaModalApp(app)}
          onViewChangelog={(app) => setChangelogApp(app)}
          onLaunchWebPreview={(app) => setWebPreviewApp(app)}
        />

        <ArchitectureBento activeCategory={activeCategory} />

        <ReleasesLedger
          activeCategory={activeCategory}
          onDownloadApk={(app, entry) => setDownloadTarget({ app, entry })}
          onViewChangelog={(app) => setChangelogApp(app)}
        />

        <NewsDispatches
          activeCategory={activeCategory}
          onSelectArticle={(article) => setActiveArticle(article)}
        />
      </main>

      {/* Quiet Footer with Liquid Glass ZynxOS Logo */}
      <footer className="mt-12 sm:mt-16 border-t border-black/8 dark:border-white/9">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 sm:px-6 py-8 sm:py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <ZynxLogoEmblem variant="glass" size="sm" />
            <div>
              <p className="font-display text-base font-bold text-[#0E1116] dark:text-[#F5F5F7]">
                ZynxOS
              </p>
              <p className="mt-0.5 text-xs text-[#667085] dark:text-[#8E8E98]">
                © 2026 ZynxOS. Official Ecosystem, Rabbit AI &amp; Release Portal.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#475467] dark:text-[#B4B4BC]">
            <button
              type="button"
              onClick={() => scrollToSection('showcase')}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              Apps
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('releases')}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              APK Checksums
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('news')}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              System News
            </button>
            <button
              type="button"
              onClick={() => setOtaModalApp(null)}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              OTA Checker
            </button>
          </div>
        </div>
      </footer>

      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}

      {otaModalApp !== undefined && (
        <OtaCheckerModal
          initialApp={otaModalApp}
          onClose={() => setOtaModalApp(undefined)}
          onDownloadApk={(app) => setDownloadTarget({ app })}
          onViewChangelog={(app) => setChangelogApp(app)}
        />
      )}

      {changelogApp && (
        <ChangelogModal
          app={changelogApp}
          onClose={() => setChangelogApp(null)}
          onDownloadApk={(app) => setDownloadTarget({ app })}
        />
      )}

      {downloadTarget && (
        <ApkDownloadModal
          app={downloadTarget.app}
          ledgerEntry={downloadTarget.entry}
          onClose={() => setDownloadTarget(null)}
        />
      )}

      {webPreviewApp && (
        <WebPreviewModal
          app={webPreviewApp}
          onClose={() => setWebPreviewApp(null)}
        />
      )}

      {activeArticle && (
        <NewsReaderModal
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
        />
      )}
    </div>
  );
}
