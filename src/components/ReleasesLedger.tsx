import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import {
  CategoryFilter,
  ECOSYSTEM_APPS,
  EcosystemApp,
  RELEASE_LEDGER,
  ReleaseLedgerEntry,
} from '../data/ecosystem';
import { useI18n } from '../i18n/translations';
import { LiquidGlassCard } from './LiquidGlassCard';
import { ScrollReveal } from './ScrollReveal';

interface ReleasesLedgerProps {
  activeCategory: CategoryFilter;
  onDownloadApk: (app: EcosystemApp, customEntry?: ReleaseLedgerEntry) => void;
  onViewChangelog: (app: EcosystemApp) => void;
}

export const ReleasesLedger: React.FC<ReleasesLedgerProps> = ({
  activeCategory,
  onDownloadApk,
  onViewChangelog,
}) => {
  const { t } = useI18n();
  const [channelFilter, setChannelFilter] = useState<'All' | 'Stable' | 'Release Candidate'>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const entries = useMemo(() => {
    return RELEASE_LEDGER.filter((item) => {
      if (channelFilter !== 'All' && item.channel !== channelFilter) {
        return false;
      }
      return true;
    });
  }, [channelFilter]);

  if (
    activeCategory !== 'All' &&
    activeCategory !== 'APK Releases' &&
    activeCategory !== 'Apps'
  ) {
    return null;
  }

  const handleCopySha = async (entry: ReleaseLedgerEntry) => {
    try {
      await navigator.clipboard.writeText(entry.sha256);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section id="releases" className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-10 sm:py-14">
      <ScrollReveal>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-black/8 dark:border-white/9 pb-6 sm:pb-8">
          <div>
            <p className="text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
              {t('ledgerEyebrow')}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
              {t('ledgerTitle')}
            </h2>
          </div>

          <div className="liquid-glass inline-flex items-center gap-1 rounded-full p-1 self-start sm:self-auto max-w-full overflow-x-auto no-scrollbar">
            {(['All', 'Stable', 'Release Candidate'] as const).map((channel) => {
              const selected = channelFilter === channel;
              const channelLabel =
                channel === 'All'
                  ? t('channelAll')
                  : channel === 'Stable'
                    ? t('channelStable')
                    : t('channelRc');
              return (
                <button
                  key={channel}
                  type="button"
                  onClick={() => setChannelFilter(channel)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#0E1116] text-white dark:bg-white/15 dark:text-[#F5F5F7]'
                      : 'text-[#475467] hover:text-[#0E1116] dark:text-[#9E9EA8] dark:hover:text-white'
                  }`}
                >
                  {channelLabel}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* Mobile Phone Card Layout (< md) — Zero Horizontal Cutoff */}
      <div className="mt-6 space-y-3.5 md:hidden">
        {entries.map((entry, idx) => {
          const matchedApp =
            ECOSYSTEM_APPS.find((a) => a.id === entry.appId) || ECOSYSTEM_APPS[0];
          const isCopied = copiedId === entry.id;

          return (
            <ScrollReveal key={entry.id} delayMs={idx * 40}>
              <LiquidGlassCard className="rounded-[22px] p-4 sm:p-5" interactive={false}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="font-display text-sm font-bold text-[#0E1116] dark:text-[#F5F5F7]">
                      {entry.packageName}
                    </span>
                    {entry.isVerified ? (
                      <>
                        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-cyan-300">
                          <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                          <span>{t('verifiedBadge')}</span>
                        </span>
                        <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-200">
                          {t('betaBadge')}
                        </span>
                      </>
                    ) : (
                      <span className="inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300/80">
                        {t('unofficialBadge')}
                      </span>
                    )}
                  </div>

                  <span className="font-mono-tabular text-[11px] font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                    {entry.version} <span className="text-[#667085] dark:text-[#8E8E98]">#{entry.build}</span>
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-y border-black/6 dark:border-white/8 py-2.5 text-xs">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#667085] dark:text-[#8E8E98]">
                      {t('labelTarget')}
                    </span>
                    <span className="text-[#0E1116] dark:text-[#E5E5EA] font-medium">
                      {entry.targetSdk}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#667085] dark:text-[#8E8E98]">
                      {t('labelPackageDate')}
                    </span>
                    <span className="font-mono-tabular text-[#0E1116] dark:text-[#E5E5EA]">
                      {entry.size} · {entry.date}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopySha(entry)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/12 px-2.5 py-1.5 font-mono-tabular text-[11px] text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white transition-colors cursor-pointer"
                    title="Copy full SHA-256 checksum"
                  >
                    <span>SHA: {entry.sha256.slice(0, 10)}…</span>
                    {isCopied ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>

                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => onViewChangelog(matchedApp)}
                      aria-label={`View changelog for ${entry.packageName}`}
                      className="inline-flex items-center gap-1 rounded-full border border-black/15 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <FileText className="h-3 w-3" />
                      <span>{t('notesBtn')}</span>
                    </button>

                    {entry.id === 'rel-rabbit-30' ? (
                      <a
                        href="/app-release.apk"
                        download="Rabbit-AI.apk"
                        className="inline-flex items-center gap-1 rounded-full bg-[#0E1116] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
                      >
                        <Download className="h-3 w-3" />
                        <span>{t('apkBtn')}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onDownloadApk(matchedApp, entry)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#0E1116] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
                      >
                        <Download className="h-3 w-3" />
                        <span>{t('apkBtn')}</span>
                      </button>
                    )}
                  </div>
                </div>
              </LiquidGlassCard>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Tablet & Desktop Table Layout (md+) */}
      <ScrollReveal delayMs={60} className="hidden md:block">
        <LiquidGlassCard className="mt-8 rounded-[26px] overflow-hidden" interactive={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/8 dark:border-white/9 text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
                  <th className="py-4 pl-5 pr-3 lg:pl-6 lg:pr-4 whitespace-nowrap">{t('colPackage')}</th>
                  <th className="py-4 px-3 lg:px-4 whitespace-nowrap">{t('colVersionBuild')}</th>
                  <th className="hidden lg:table-cell py-4 px-4 whitespace-nowrap">{t('colCompatibility')}</th>
                  <th className="py-4 px-3 lg:px-4 whitespace-nowrap">{t('colSize')}</th>
                  <th className="py-4 px-3 lg:px-4 whitespace-nowrap">SHA-256</th>
                  <th className="py-4 pl-3 pr-5 lg:pl-4 lg:pr-6 text-right whitespace-nowrap">{t('colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/6 dark:divide-white/8 text-sm">
                {entries.map((entry) => {
                  const matchedApp =
                    ECOSYSTEM_APPS.find((a) => a.id === entry.appId) || ECOSYSTEM_APPS[0];
                  const isCopied = copiedId === entry.id;

                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-black/[0.025] dark:hover:bg-white/[0.025] transition-colors"
                    >
                      <td className="py-4 pl-5 pr-3 lg:pl-6 lg:pr-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#0E1116] dark:text-[#F5F5F7] whitespace-nowrap">
                            {entry.packageName}
                          </span>
                          {entry.isVerified ? (
                            <>
                              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-cyan-300 whitespace-nowrap">
                                <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                                <span>{t('verifiedBadge')}</span>
                              </span>
                              <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-200 whitespace-nowrap">
                                {t('betaBadge')}
                              </span>
                            </>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300/80 whitespace-nowrap">
                              {t('unofficialBadge')}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#667085] dark:text-[#8E8E98] whitespace-nowrap mt-0.5">
                          {entry.channel} · {entry.date}
                          <span className="lg:hidden"> · {entry.targetSdk}</span>
                        </div>
                      </td>

                      <td className="py-4 px-3 lg:px-4 font-mono-tabular whitespace-nowrap">
                        <span className="font-medium text-[#0E1116] dark:text-[#F5F5F7]">
                          {entry.version}
                        </span>
                        <span className="ml-1.5 text-xs text-[#667085] dark:text-[#8E8E98]">
                          #{entry.build}
                        </span>
                      </td>

                      <td className="hidden lg:table-cell py-4 px-4 text-xs text-[#475467] dark:text-[#B4B4BC] whitespace-nowrap">
                        {entry.targetSdk}
                      </td>

                      <td className="py-4 px-3 lg:px-4 font-mono-tabular text-xs text-[#475467] dark:text-[#B4B4BC] whitespace-nowrap">
                        {entry.size}
                      </td>

                      <td className="py-4 px-3 lg:px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleCopySha(entry)}
                          className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white transition-colors cursor-pointer"
                          title="Copy full SHA-256 checksum"
                        >
                          <span>{entry.sha256.slice(0, 10)}...</span>
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </td>

                      <td className="py-4 pl-3 pr-5 lg:pl-4 lg:pr-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewChangelog(matchedApp)}
                            aria-label={`View changelog for ${entry.packageName}`}
                            className="inline-flex items-center gap-1 rounded-full border border-black/15 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            <FileText className="h-3 w-3" />
                            <span>{t('notesBtn')}</span>
                          </button>

                          {entry.id === 'rel-rabbit-30' ? (
                            <a
                              href="/app-release.apk"
                              download="Rabbit-AI.apk"
                              className="inline-flex items-center gap-1 rounded-full bg-[#0E1116] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
                            >
                              <Download className="h-3 w-3" />
                              <span>{t('apkBtn')}</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onDownloadApk(matchedApp, entry)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#0E1116] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
                            >
                              <Download className="h-3 w-3" />
                              <span>{t('apkBtn')}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </LiquidGlassCard>
      </ScrollReveal>
    </section>
  );
};
