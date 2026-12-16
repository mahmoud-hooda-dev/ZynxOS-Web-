import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, LogOut, Moon, Sun, User as UserIcon } from 'lucide-react';
import { CATEGORY_TABS, CategoryFilter } from '../data/ecosystem';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface HeaderProps {
  user: User | null;
  authReady: boolean;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const TopNavigation: React.FC<HeaderProps> = ({
  user,
  authReady,
  onOpenAuthModal,
  onSignOut,
  onNavigateSection,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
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
    <header className="relative z-30 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-8 px-6 py-5">
      {/* Zone 1: Single-line ZynxOS wordmark with Liquid Glass logo */}
      <a
        href="#top"
        className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7] whitespace-nowrap shrink-0"
      >
        <ZynxLogoEmblem variant="glass" size="xs" />
        <span>ZynxOS</span>
      </a>

      {/* Zone 2: Concise single-line navigation links */}
      <nav
        aria-label="Primary"
        className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475467] dark:text-[#B4B4BC]"
      >
        <button
          type="button"
          onClick={() => onNavigateSection('showcase')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Showcase
        </button>
        <button
          type="button"
          onClick={() => onNavigateSection('architecture')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Architecture
        </button>
        <button
          type="button"
          onClick={() => onNavigateSection('releases')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Releases
        </button>
        <button
          type="button"
          onClick={() => onNavigateSection('news')}
          className="hover:text-[#0E1116] dark:hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          News
        </button>
      </nav>

      {/* Zone 3: Sleek Liquid Glass Account / Log In / Sign Up Button */}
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
              <span className="max-w-[120px] truncate">{displayName}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>

            {menuOpen && (
              <div className="animate-modal-spring liquid-glass-elevated absolute right-0 mt-2 w-60 rounded-2xl p-3 shadow-2xl">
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
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="liquid-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#0E1116] hover:border-black/25 active:scale-[0.98] dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <UserIcon className="h-3.5 w-3.5" />
            <span>Log In / Sign Up</span>
          </button>
        )}
      </div>
    </header>
  );
};

interface StickyCategoryBarProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const StickyCategoryBar: React.FC<StickyCategoryBarProps> = ({
  activeCategory,
  onSelectCategory,
  isDark,
  onToggleTheme,
}) => {
  const railRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measureIndicator = useCallback(() => {
    const activeBtn = btnRefs.current[activeCategory];
    const rail = railRef.current;
    if (!activeBtn || !rail) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [activeCategory]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator]);

  useEffect(() => {
    const handleResize = () => measureIndicator();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [measureIndicator]);

  return (
    <div className="sticky top-[14px] z-40 mx-auto w-full max-w-[820px] px-4 pointer-events-none">
      <div className="liquid-glass-elevated pointer-events-auto flex items-center justify-between gap-2 rounded-full p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.12)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.75)]">
        <div
          ref={railRef}
          role="tablist"
          aria-label="ZynxOS ecosystem categories"
          className="relative flex items-center gap-0.5 overflow-x-auto no-scrollbar"
        >
          {indicator.ready && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                width: `${indicator.width}px`,
              }}
              className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-[#0E1116] dark:bg-white/14 border border-black/10 dark:border-white/18 transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                className={`relative z-10 px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? 'text-white dark:text-[#F5F5F7]'
                    : 'text-[#475467] hover:text-[#0E1116] dark:text-[#9E9EA8] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="h-5 w-px bg-black/10 dark:bg-white/10 shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to Light Mist Mode' : 'Switch to Pure OLED Dark Mode'}
          title={isDark ? 'Switch to Light Mist Mode' : 'Switch to Pure OLED Dark Mode'}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#475467] hover:text-[#0E1116] hover:bg-black/5 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
};
