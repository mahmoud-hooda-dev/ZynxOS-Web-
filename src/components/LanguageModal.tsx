import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Globe, Search, X } from 'lucide-react';
import { ALL_LANGUAGES } from '../i18n/languages';
import { useI18n } from '../i18n/translations';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface LanguageModalProps {
  onClose: () => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({ onClose }) => {
  const { language, setLanguageCode, t } = useI18n();
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 50);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [onClose]);

  const normalizedQuery = query.trim().toLowerCase();

  const popularLanguages = useMemo(
    () => ALL_LANGUAGES.filter((l) => l.popular),
    []
  );

  const filteredLanguages = useMemo(() => {
    if (!normalizedQuery) return ALL_LANGUAGES;
    return ALL_LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(normalizedQuery) ||
        lang.nativeName.toLowerCase().includes(normalizedQuery) ||
        lang.code.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const handleSelect = (code: string) => {
    setLanguageCode(code);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('langModalTitle')}
        className="animate-modal-spring zynx-chat-glass w-full max-w-[640px] max-h-[86dvh] flex flex-col overflow-hidden rounded-[26px] sm:rounded-[30px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-black/8 dark:border-white/10 px-5 sm:px-6 py-4 sm:py-5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <ZynxLogoEmblem variant="glass" size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-cyan-600 dark:text-cyan-300 shrink-0" />
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0E1116] dark:text-[#F5F5F7] truncate">
                  {t('langModalTitle')}
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-[#667085] dark:text-[#8E8E98] truncate">
                {t('langModalSubtitle')} · {ALL_LANGUAGES.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close language modal"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 dark:border-white/12 text-[#475467] hover:text-[#0E1116] hover:bg-black/5 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="border-b border-black/8 dark:border-white/10 px-5 sm:px-6 py-3 shrink-0">
          <div className="flex items-center gap-2.5 rounded-full border border-black/12 dark:border-white/14 bg-white/75 dark:bg-[#0B0B0D] px-4 py-2">
            <Search className="h-4 w-4 text-[#667085] dark:text-[#8E8E98] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('langSearchPlaceholder')}
              aria-label={t('langSearchPlaceholder')}
              className="w-full bg-transparent text-sm text-[#0E1116] placeholder:text-[#667085] dark:text-[#F5F5F7] dark:placeholder:text-[#7C7C85] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear language search"
                className="text-[#667085] hover:text-[#0E1116] dark:text-[#8E8E98] dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Language Catalog */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-5">
          {!normalizedQuery && (
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#667085] dark:text-[#8E8E98]">
                {t('langPopular')}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {popularLanguages.map((lang) => {
                  const isActive = language.code === lang.code;
                  return (
                    <button
                      key={`pop-${lang.code}`}
                      type="button"
                      onClick={() => handleSelect(lang.code)}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-left transition-all cursor-pointer active:scale-[0.98] ${
                        isActive
                          ? 'border-cyan-500/45 bg-cyan-500/12 text-[#0E1116] dark:text-white'
                          : 'border-black/10 dark:border-white/10 bg-black/[0.025] dark:bg-white/[0.03] text-[#0E1116] dark:text-[#E5E5EA] hover:border-black/25 dark:hover:border-white/25'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{lang.nativeName}</p>
                        <p className="text-[11px] text-[#667085] dark:text-[#8E8E98] truncate">
                          {lang.name}
                        </p>
                      </div>
                      {isActive && (
                        <Check className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#667085] dark:text-[#8E8E98]">
              {t('langAll')} ({filteredLanguages.length})
            </p>

            {filteredLanguages.length === 0 ? (
              <div className="rounded-2xl border border-black/8 dark:border-white/10 p-6 text-center text-xs text-[#667085] dark:text-[#8E8E98]">
                {t('langNoResults')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredLanguages.map((lang) => {
                  const isActive = language.code === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelect(lang.code)}
                      className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all cursor-pointer active:scale-[0.99] ${
                        isActive
                          ? 'border-cyan-500/45 bg-cyan-500/12 text-[#0E1116] dark:text-white'
                          : 'border-black/8 dark:border-white/8 bg-black/[0.02] dark:bg-white/[0.025] text-[#0E1116] dark:text-[#E5E5EA] hover:border-black/22 dark:hover:border-white/22'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-semibold truncate">
                            {lang.nativeName}
                          </span>
                          {lang.rtl && (
                            <span className="rounded border border-black/12 dark:border-white/15 px-1 py-0.2 text-[9px] font-mono-tabular uppercase text-[#667085] dark:text-[#8E8E98]">
                              RTL
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#667085] dark:text-[#8E8E98] truncate">
                          {lang.name} · <span className="font-mono-tabular uppercase">{lang.code}</span>
                        </p>
                      </div>

                      {isActive && (
                        <Check className="h-4 w-4 text-cyan-600 dark:text-cyan-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
