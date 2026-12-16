import { useEffect, useState } from 'react';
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
  EcosystemApp,
  ReleaseLedgerEntry,
  SystemNewsDispatch,
} from './data/ecosystem';
import { auth, signOutAccount, testFirestoreConnection } from './firebase';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('zynxos-theme');
    return saved ? saved === 'dark' : true;
  });

  const [scrollProgress, setScrollProgress] = useState(0);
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

  // Razor-thin top scroll-progress bar
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        setScrollProgress(pct);
      });
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    if (cat === 'System News') {
      setTimeout(() => scrollToSection('news'), 40);
    } else if (cat !== 'All') {
      setTimeout(() => scrollToSection('showcase'), 40);
    }
  };

  return (
    <div className="min-h-screen bg-[#ECEEF2] text-[#0E1116] dark:bg-[#000000] dark:text-[#F5F5F7] transition-colors duration-300">
      {/* Razor-thin top iridescent scroll-progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none bg-transparent"
      >
        <div
          style={{
            transform: `scaleX(${scrollProgress})`,
            transformOrigin: 'left center',
          }}
          className="h-full w-full scroll-progress-prism transition-transform duration-75"
        />
      </div>

      {/* 3-Zone Top Bar */}
      <TopNavigation
        user={currentUser}
        authReady={authReady}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onSignOut={() => void signOutAccount()}
        onNavigateSection={scrollToSection}
      />

      <main>
        <HeroSection
          onExploreClick={() => scrollToSection('showcase')}
          onOpenOtaModal={() => setOtaModalApp(null)}
        />

        <StickyCategoryBar
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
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
      <footer className="mt-16 border-t border-black/8 dark:border-white/9">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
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
