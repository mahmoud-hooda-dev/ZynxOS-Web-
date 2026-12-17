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
import { LanguageModal } from './components/LanguageModal';
import { NewsDispatches } from './components/NewsDispatches';
import { ReleasesLedger } from './components/ReleasesLedger';
import { ZynxLogoEmblem } from './components/ZynxLogoEmblem';
import { useI18n } from './i18n/translations';
import {
  CategoryFilter,
  ECOSYSTEM_APPS,
  EcosystemApp,
  ReleaseLedgerEntry,
  SystemNewsDispatch,
} from './data/ecosystem';
import {
  auth,
  completeRedirectSignIn,
  signOutAccount,
  testFirestoreConnection,
} from './firebase';
import {
  detectScreenRefreshCap,
  DisplayMotionProfile,
  getInitialMotionProfile,
} from './utils/refreshRate';

export default function App() {
  const { t } = useI18n();
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('zynxos-theme');
    return saved ? saved === 'dark' : true;
  });

  const [motionProfile, setMotionProfile] = useState<DisplayMotionProfile>(() =>
    getInitialMotionProfile()
  );
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [languageModalOpen, setLanguageModalOpen] = useState(false);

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

  // Firebase Auth state, redirect completion, & startup connection check
  useEffect(() => {
    void testFirestoreConnection();
    void completeRedirectSignIn();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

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
      {/* 3-Zone Top Bar */}
      <TopNavigation
        user={currentUser}
        authReady={authReady}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onOpenLanguageModal={() => setLanguageModalOpen(true)}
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
                {t('footerTagline')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#475467] dark:text-[#B4B4BC]">
            <button
              type="button"
              onClick={() => scrollToSection('showcase')}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              {t('catApps')}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('releases')}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              {t('footerApkChecksums')}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('news')}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              {t('catSystemNews')}
            </button>
            <button
              type="button"
              onClick={() => setOtaModalApp(null)}
              className="hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
            >
              {t('footerOtaChecker')}
            </button>
          </div>
        </div>
      </footer>

      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}

      {languageModalOpen && (
        <LanguageModal onClose={() => setLanguageModalOpen(false)} />
      )}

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
