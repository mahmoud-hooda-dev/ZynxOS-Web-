import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronDown,
  Globe,
  Loader2,
  LogOut,
  MessageSquare,
  Moon,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { CATEGORY_TABS, CategoryFilter } from '../data/ecosystem';
import { TranslationKey, useI18n } from '../i18n/translations';
import { DisplayMotionProfile } from '../utils/refreshRate';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';
import { ZynxSupportChat } from './ZynxSupportChat';

const CATEGORY_LABEL_KEYS: Record<CategoryFilter, TranslationKey> = {
  All: 'catAll',
  Apps: 'catApps',
  'ZynxOS 3': 'catZynxOS3',
  'APK Releases': 'catApkReleases',
  'System News': 'catSystemNews',
};

interface HeaderProps {
  user: User | null;
  authReady: boolean;
  onOpenAuthModal: () => void;
  onOpenLanguageModal: () => void;
  onSignOut: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const TopNavigation: React.FC<HeaderProps> = ({
  user,
  authReady,
  onOpenAuthModal,
  onOpenLanguageModal,
  onSignOut,
  onNavigateSection,
}) => {
  const { language, t, isTranslating } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navRevealed, setNavRevealed] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 40
  );
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'ZynxOS Member';
  const initials = displayName.slice(0, 1).toUpperCase();
  const providerLabel = user?.providerData?.[0]?.providerId?.includes('google')
    ? 'Google Account'
    : user?.providerData?.[0]?.providerId?.includes('apple')
      ? 'Apple ID'
      : 'Email Account';

  return (
    <header
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && e.animationName === 'ios-fall-reveal') {
          setNavRevealed(true);
        }
      }}
      className={`${navRevealed ? '' : 'animate-ios-fall-nav'} relative z-30 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 sm:gap-6 px-4 sm:px-6 py-4 sm:py-5`}
    >
      <a
        href="#top"
        className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7] whitespace-nowrap shrink-0"
      >
        <ZynxLogoEmblem variant="glass" size="xs" />
        <span>ZynxOS</span>
      </a>

      <nav
        aria-label="Primary"
        className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#475467] dark:text-[#B4B4BC]"
      >
        <button
          type="button"
          onClick={() => onNavigateSection('showcase')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t('navShowcase')}
        </button>
        <button
          type="button"
          onClick={() => onNavigateSection('architecture')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t('navArchitecture')}
        </button>
        <button
          type="button"
          onClick={() => onNavigateSection('releases')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t('navReleases')}
        </button>
        <button
          type="button"
          onClick={() => onNavigateSection('news')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t('navNews')}
        </button>
      </nav>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenLanguageModal}
          aria-label={`${t('langButtonTitle')}: ${language.name}`}
          title={`${language.nativeName} (${language.name})`}
          className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#0E1116] hover:border-black/25 active:scale-[0.96] dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isTranslating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-600 dark:text-cyan-300 shrink-0" />
          ) : (
            <Globe className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="font-mono-tabular uppercase">{language.code}</span>
        </button>

        <div ref={menuRef} className="relative shrink-0">
          {!authReady ? (
            <div className="liquid-glass h-9 w-28 rounded-full opacity-50" />
          ) : user ? (
            <>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                className="liquid-glass inline-flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1.5 text-xs font-semibold text-[#0E1116] hover:border-black/25 dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0E1116] text-[11px] font-bold text-white dark:bg-[#F5F5F7] dark:text-black">
                    {initials}
                  </span>
                )}
                <span className="max-w-[105px] sm:max-w-[120px] truncate">{displayName}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {menuOpen && (
                <div className="animate-modal-spring liquid-glass-elevated absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-60 rounded-2xl p-3 shadow-2xl">
                  <div className="border-b border-black/8 dark:border-white/10 pb-2.5 px-1.5">
                    <p className="text-xs font-semibold text-[#0E1116] dark:text-[#F5F5F7] truncate">
                      {displayName}
                    </p>
                    {user.email && (
                      <p className="mt-0.5 text-[11px] text-[#667085] dark:text-[#8E8E98] truncate">
                        {user.email}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-[#475467] dark:text-[#B4B4BC]">
                      {providerLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="mt-2 w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[#475467] hover:bg-black/5 hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:bg-white/10 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t('signOut')}</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="liquid-glass inline-flex items-center gap-2 rounded-full px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#0E1116] hover:border-black/25 active:scale-[0.96] dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span className="max-w-[125px] sm:max-w-none truncate">{t('logInSignUp')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

interface StickyCategoryBarProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  motionProfile: DisplayMotionProfile;
  onNavigateSection: (sectionId: string) => void;
  onNavigateTarget: (target: string) => void;
  onOpenOtaModal: () => void;
}

export const StickyCategoryBar: React.FC<StickyCategoryBarProps> = ({
  activeCategory,
  onSelectCategory,
  isDark,
  onToggleTheme,
  motionProfile,
  onNavigateSection,
  onNavigateTarget,
  onOpenOtaModal,
}) => {
  const { language, t } = useI18n();
  const pillRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const zynxBtnRef = useRef<HTMLButtonElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [chatOpen, setChatOpen] = useState(false);
  const [chatOriginRect, setChatOriginRect] = useState<DOMRect | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  // Live damped spring physics state for bouncy touch/pointer & scroll interactions
  const springRef = useRef({
    tx: 0,
    ty: 0,
    vtx: 0,
    vty: 0,
    targetTx: 0,
    targetTy: 0,
    sx: 1,
    sy: 1,
    vsx: 0,
    vsy: 0,
    targetSx: 1,
    targetSy: 1,
    isPressed: false,
    startX: 0,
    startY: 0,
    rafId: 0,
    lastFrame: 0,
    prevStep: 0,
  });

  const kickSpringLoop = useCallback(() => {
    const s = springRef.current;
    if (s.rafId || motionProfile.reducedMotion) return;
    s.prevStep = performance.now();
    pillRef.current?.setAttribute('data-spring-active', 'true');

    const step = (now: number) => {
      if (now - s.lastFrame >= motionProfile.minFrameIntervalMs * 0.9) {
        const dt = Math.min((now - s.prevStep) / 1000, 0.032);
        s.prevStep = now;
        s.lastFrame = now;

        // Underdamped spring constants for juicy, bouncy liquid glass feel
        const stiffness = 290;
        const damping = 17;

        const ax = (s.targetTx - s.tx) * stiffness - s.vtx * damping;
        const ay = (s.targetTy - s.ty) * stiffness - s.vty * damping;
        s.vtx += ax * dt;
        s.vty += ay * dt;
        s.tx += s.vtx * dt;
        s.ty += s.vty * dt;

        const asx = (s.targetSx - s.sx) * stiffness - s.vsx * damping;
        const asy = (s.targetSy - s.sy) * stiffness - s.vsy * damping;
        s.vsx += asx * dt;
        s.vsy += asy * dt;
        s.sx += s.vsx * dt;
        s.sy += s.vsy * dt;

        const el = pillRef.current;
        if (el) {
          el.style.setProperty('--pill-tx', `${s.tx.toFixed(2)}px`);
          el.style.setProperty('--pill-ty', `${s.ty.toFixed(2)}px`);
          el.style.setProperty('--pill-scale-x', s.sx.toFixed(4));
          el.style.setProperty('--pill-scale-y', s.sy.toFixed(4));
        }
      }

      const settled =
        !s.isPressed &&
        Math.abs(s.targetTx - s.tx) < 0.04 &&
        Math.abs(s.targetTy - s.ty) < 0.04 &&
        Math.abs(s.vtx) < 0.15 &&
        Math.abs(s.vty) < 0.15 &&
        Math.abs(s.targetSx - s.sx) < 0.0008 &&
        Math.abs(s.targetSy - s.sy) < 0.0008 &&
        Math.abs(s.vsx) < 0.005 &&
        Math.abs(s.vsy) < 0.005;

      if (!settled) {
        s.rafId = requestAnimationFrame(step);
      } else {
        s.tx = s.targetTx;
        s.ty = s.targetTy;
        s.sx = s.targetSx;
        s.sy = s.targetSy;
        s.vtx = 0;
        s.vty = 0;
        s.vsx = 0;
        s.vsy = 0;
        if (pillRef.current) {
          pillRef.current.removeAttribute('data-spring-active');
          pillRef.current.style.removeProperty('--pill-tx');
          pillRef.current.style.removeProperty('--pill-ty');
          pillRef.current.style.removeProperty('--pill-scale-x');
          pillRef.current.style.removeProperty('--pill-scale-y');
        }
        s.rafId = 0;
      }
    };

    s.rafId = requestAnimationFrame(step);
  }, [motionProfile]);

  const measureIndicator = useCallback(() => {
    const activeBtn = btnRefs.current[activeCategory];
    if (!activeBtn) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [activeCategory]);

  useLayoutEffect(() => {
    measureIndicator();
    const raf = requestAnimationFrame(() => measureIndicator());
    return () => cancelAnimationFrame(raf);
  }, [measureIndicator, language.code]);

  useEffect(() => {
    const handleResize = () => measureIndicator();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [measureIndicator]);

  // Subtle vertical spring impulse on scroll without moving sheen lines
  useEffect(() => {
    if (motionProfile.reducedMotion) return;
    let lastScrollY = window.scrollY;
    let resetTimer = 0;

    const onScroll = () => {
      const scrollY = window.scrollY;
      const delta = scrollY - lastScrollY;
      lastScrollY = scrollY;

      const s = springRef.current;
      const normVel = Math.max(-1, Math.min(1, delta / 45));
      if (!s.isPressed) {
        s.targetTy = normVel * -3.5;
        s.targetSx = 1 + Math.abs(normVel) * 0.018;
        s.targetSy = 1 - Math.abs(normVel) * 0.012;
      }
      kickSpringLoop();

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        if (!springRef.current.isPressed) {
          springRef.current.targetTy = 0;
          springRef.current.targetSx = 1;
          springRef.current.targetSy = 1;
          kickSpringLoop();
        }
      }, 90);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(resetTimer);
    };
  }, [kickSpringLoop, motionProfile.reducedMotion]);

  useEffect(() => {
    return () => {
      if (springRef.current.rafId) {
        cancelAnimationFrame(springRef.current.rafId);
      }
    };
  }, []);

  const handlePillPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = springRef.current;
    s.isPressed = true;
    s.startX = e.clientX;
    s.startY = e.clientY;
    // Tactile squish + elastic widen
    s.targetSx = 1.028;
    s.targetSy = 0.945;
    kickSpringLoop();
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = springRef.current;
    if (!s.isPressed) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    s.targetTx = Math.max(-14, Math.min(14, dx * 0.22));
    s.targetTy = Math.max(-10, Math.min(10, dy * 0.24));
    s.targetSx = 1.032 + Math.min(0.025, Math.abs(dx) * 0.0006);
    s.targetSy = 0.945;
    kickSpringLoop();
  };

  const handlePillPointerRelease = () => {
    const s = springRef.current;
    if (!s.isPressed) return;
    s.isPressed = false;
    // Give a small upward/outward bounce impulse on release
    s.vsx += 0.28;
    s.vsy += 0.22;
    s.targetTx = 0;
    s.targetTy = 0;
    s.targetSx = 1;
    s.targetSy = 1;
    kickSpringLoop();
  };

  const handleToggleZynxChat = () => {
    const rect = zynxBtnRef.current?.getBoundingClientRect() || null;
    setChatOriginRect(rect);
    setChatOpen((prev) => !prev);
  };

  return (
    <div className="sticky top-[10px] sm:top-[14px] z-40 mx-auto w-full max-w-[920px] px-3 sm:px-4 pointer-events-none">
      <div
        ref={pillRef}
        onPointerDown={handlePillPointerDown}
        onPointerMove={handlePillPointerMove}
        onPointerUp={handlePillPointerRelease}
        onPointerCancel={handlePillPointerRelease}
        onPointerLeave={() => {
          if (springRef.current.isPressed) handlePillPointerRelease();
        }}
        className="sticky-pill-live pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-2 rounded-full p-1 sm:p-1.5"
      >
        <div
          ref={railRef}
          role="tablist"
          aria-label="ZynxOS ecosystem categories"
          className="relative z-10 min-w-0 flex-1 overflow-x-auto no-scrollbar"
        >
          <div className="relative flex w-max items-center gap-0.5">
            {indicator.ready && (
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${indicator.left}px, 0, 0)`,
                  width: `${indicator.width}px`,
                }}
                className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-[#0E1116] dark:bg-white/15 border border-black/10 dark:border-white/20 transition-[transform,width] duration-380 ease-[cubic-bezier(0.34,1.38,0.64,1)]"
              />
            )}

            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab;
              return (
                <button
                  key={tab}
                  ref={(el) => {
                    btnRefs.current[tab] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onSelectCategory(tab);
                    btnRefs.current[tab]?.scrollIntoView({
                      behavior: 'smooth',
                      inline: 'center',
                      block: 'nearest',
                    });
                  }}
                  className={`relative z-10 px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium rounded-full transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.9] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? 'text-white dark:text-[#F5F5F7]'
                      : 'text-[#475467] hover:text-[#0E1116] dark:text-[#9E9EA8] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {t(CATEGORY_LABEL_KEYS[tab])}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div className="h-5 w-px bg-black/10 dark:bg-white/12 shrink-0" aria-hidden="true" />

          {/* Zynx AI Button — morph-expands like opening an app */}
          <button
            ref={zynxBtnRef}
            type="button"
            onClick={handleToggleZynxChat}
            aria-expanded={chatOpen}
            aria-label="Open Zynx AI Customer Support Chat"
            className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.88] whitespace-nowrap shrink-0 cursor-pointer ${
              chatOpen
                ? 'bg-[#0E1116] text-white dark:bg-[#F5F5F7] dark:text-black shadow-lg'
                : 'border border-black/12 dark:border-white/16 text-[#0E1116] hover:bg-black/5 dark:text-[#F5F5F7] dark:hover:bg-white/10'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">AI</span>
            <span className="hidden sm:inline">Zynx AI</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t('themeToLight') : t('themeToDark')}
            title={isDark ? t('themeToLight') : t('themeToDark')}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#475467] hover:text-[#0E1116] hover:bg-black/5 active:scale-[0.88] dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* App-open Morphing Zynx AI Customer Support Chat */}
      {chatOpen && (
        <ZynxSupportChat
          originRect={chatOriginRect}
          getOriginRect={() => zynxBtnRef.current?.getBoundingClientRect() || null}
          onCloseComplete={() => setChatOpen(false)}
          onNavigateSection={onNavigateSection}
          onNavigateTarget={onNavigateTarget}
          onOpenOtaModal={onOpenOtaModal}
        />
      )}
    </div>
  );
};
