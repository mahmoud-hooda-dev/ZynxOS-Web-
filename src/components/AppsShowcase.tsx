import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  RefreshCw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  CategoryFilter,
  ECOSYSTEM_APPS,
  EcosystemApp,
  PLATFORM_FILTERS,
  PlatformFilter,
} from '../data/ecosystem';
import { useI18n } from '../i18n/translations';
import { LiquidGlassCard } from './LiquidGlassCard';
import { ScrollReveal } from './ScrollReveal';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface AppsShowcaseProps {
  activeCategory: CategoryFilter;
  onDownloadApk: (app: EcosystemApp) => void;
  onCheckOta: (app: EcosystemApp) => void;
  onViewChangelog: (app: EcosystemApp) => void;
  onLaunchWebPreview: (app: EcosystemApp) => void;
}

export const AppsShowcase: React.FC<AppsShowcaseProps> = ({
  activeCategory,
  onDownloadApk,
  onCheckOta,
  onViewChangelog,
  onLaunchWebPreview,
}) => {
  const { t } = useI18n();
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('All Platforms');

  const filteredApps = useMemo(() => {
    return ECOSYSTEM_APPS.filter((app) => {
      const categoryMatch =
        activeCategory === 'All' ||
        (activeCategory === 'Apps' && app.category === 'Apps') ||
        (activeCategory === 'APK Releases' && app.hasApk) ||
        app.category === activeCategory;

      const platformMatch =
        platformFilter === 'All Platforms' ||
        app.platforms.includes(platformFilter);

      return categoryMatch && platformMatch;
    });
  }, [activeCategory, platformFilter]);

  if (activeCategory === 'System News') {
    return null;
  }

  return (
    <section id="showcase" className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 pt-10 sm:pt-16 pb-10 sm:pb-12">
      <ScrollReveal>
        <div className="flex flex-col gap-5 sm:gap-6 md:flex-row md:items-end md:justify-between border-b border-black/8 dark:border-white/9 pb-6 sm:pb-8">
          <div>
            <p className="text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
              {t('showcaseEyebrow')}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7] [text-wrap:balance]">
              {t('showcaseTitle')}
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter releases by platform"
            className="liquid-glass inline-flex items-center gap-1 rounded-full p-1 overflow-x-auto no-scrollbar max-w-full self-start md:self-auto"
          >
            {PLATFORM_FILTERS.map((platform) => {
              const selected = platformFilter === platform;
              const label =
                platform === 'All Platforms'
                  ? t('platAll')
                  : platform === 'ZynxOS Core'
                    ? t('platCore')
                    : platform;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setPlatformFilter(platform)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#0E1116] text-white dark:bg-white/15 dark:text-[#F5F5F7]'
                      : 'text-[#475467] hover:text-[#0E1116] dark:text-[#9E9EA8] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {filteredApps.length === 0 ? (
        <ScrollReveal>
          <LiquidGlassCard className="mt-8 rounded-3xl p-10 text-center" interactive={false}>
            <p className="text-sm text-[#475467] dark:text-[#B4B4BC]">
              {t('noPackagesMatch')}
            </p>
            <button
              type="button"
              onClick={() => setPlatformFilter('All Platforms')}
              className="mt-4 rounded-full px-4 py-2 text-xs font-semibold bg-[#0E1116] text-white dark:bg-[#F5F5F7] dark:text-black cursor-pointer"
            >
              {t('resetPlatformFilter')}
            </button>
          </LiquidGlassCard>
        </ScrollReveal>
      ) : (
        <div className="mt-7 sm:mt-8 grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2">
          {filteredApps.map((app, index) => {
            const isRabbitFlagship =
              app.id === 'rabbit-ai-android' || app.id === 'rabbit-ai-pwa';

            return (
              <ScrollReveal key={app.id} delayMs={index * 55}>
                <LiquidGlassCard
                  id={`app-${app.id}`}
                  className="rounded-[24px] sm:rounded-[26px] p-5 sm:p-7 h-full flex flex-col justify-between scroll-mt-24"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085] dark:text-[#8E8E98]">
                      <span>
                        {app.subtitle} <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono-tabular text-[#0E1116] dark:text-[#E5E5EA] font-medium">
                          {app.version}
                        </span>
                      </span>
                      <span className="font-mono-tabular">
                        {app.releaseDate} <span aria-hidden="true">·</span> {app.packageSize}
                      </span>
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <ZynxLogoEmblem variant="glass" size="sm" className="mt-0.5" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                              {app.name}
                            </h3>

                            {app.isVerified ? (
                              <>
                                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-cyan-300 whitespace-nowrap shrink-0">
                                  <Check className="h-3 w-3 stroke-[2.5]" />
                                  <span>{t('verifiedBadge')}</span>
                                </span>
                                <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-200 whitespace-nowrap shrink-0">
                                  {t('betaBadge')}
                                </span>
                              </>
                            ) : (
                              <span className="inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300/80 whitespace-nowrap shrink-0">
                                {t('unofficialBadge')}
                              </span>
                            )}
                          </div>

                          <p className="mt-1.5 text-xs font-medium text-[#475467] dark:text-[#B4B4BC] flex items-center gap-1.5">
                            {isRabbitFlagship ? (
                              <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <Smartphone className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>{app.compatibility}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#475467] dark:text-[#B4B4BC]">
                      {app.summary}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-black/8 dark:border-white/9 pt-4">
                      {app.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed text-[#0E1116] dark:text-[#E5E5EA]"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475467] dark:text-[#9E9EA8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {app.voices && (
                      <div className="mt-4 text-xs text-[#667085] dark:text-[#8E8E98]">
                        <span>{t('neuralVoicesLabel')} </span>
                        <span className="font-medium text-[#0E1116] dark:text-[#E5E5EA]">
                          {app.voices.join(' · ')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-2 sm:gap-2.5 border-t border-black/8 dark:border-white/9 pt-4 sm:pt-5">
                    {app.hasApk &&
                      (app.id === 'rabbit-ai-android' ? (
                        <>
                          <a
                            href="/app-release.apk"
                            download="Rabbit-AI.apk"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F242D] active:scale-[0.98] dark:bg-[#F5F5F7] dark:text-[#000000] dark:hover:bg-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>{t('downloadApk')}</span>
                          </a>

                          <a
                            href="/app-release.apk"
                            download="Rabbit-AI.apk"
                            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 px-4 py-2 text-xs font-semibold text-emerald-700 hover:border-cyan-500/60 active:scale-[0.98] dark:text-cyan-200 dark:hover:border-cyan-400/60 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>{t('updateNow')}</span>
                          </a>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDownloadApk(app)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F242D] active:scale-[0.98] dark:bg-[#F5F5F7] dark:text-[#000000] dark:hover:bg-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>{t('downloadApk')}</span>
                        </button>
                      ))}

                    {app.webAppUrl ? (
                      <a
                        href={app.webAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F242D] active:scale-[0.98] dark:bg-[#F5F5F7] dark:text-[#000000] dark:hover:bg-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{t('launchWebApp')}</span>
                      </a>
                    ) : app.hasWebPreview ? (
                      <button
                        type="button"
                        onClick={() => onLaunchWebPreview(app)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F242D] active:scale-[0.98] dark:bg-[#F5F5F7] dark:text-[#000000] dark:hover:bg-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{t('launchWebApp')}</span>
                      </button>
                    ) : null}

                    {app.hasOtaScan && (
                      <button
                        type="button"
                        onClick={() => onCheckOta(app)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/15 dark:border-white/15 px-3.5 sm:px-4 py-2 text-xs font-medium text-[#0E1116] hover:bg-black/5 active:scale-[0.98] dark:text-[#F5F5F7] dark:hover:bg-white/10 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>{t('checkUpdates')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onViewChangelog(app)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/15 dark:border-white/15 px-3.5 sm:px-4 py-2 text-xs font-medium text-[#475467] hover:text-[#0E1116] hover:bg-black/5 active:scale-[0.98] dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{t('viewChangelog')}</span>
                    </button>
                  </div>
                </LiquidGlassCard>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </section>
  );
};
