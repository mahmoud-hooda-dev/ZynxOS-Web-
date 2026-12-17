import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import {
  CategoryFilter,
  ECOSYSTEM_APPS,
  EcosystemApp,
  RELEASE_LEDGER,
  ReleaseLedgerEntry,
} from '../data/ecosystem';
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
    <section id="releases" className="mx-auto w-full max-w-[1200px] px-6 py-14">
      <ScrollReveal>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-black/8 dark:border-white/9 pb-8">
          <div>
            <p className="text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
              Signed Distribution · SHA-256 Verified
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
              APK Releases &amp; Checksum Ledger
            </h2>
          </div>

          <div className="liquid-glass inline-flex items-center gap-1 rounded-full p-1 self-start sm:self-auto">
            {(['All', 'Stable', 'Release Candidate'] as const).map((channel) => {
              const selected = channelFilter === channel;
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
                  {channel}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal delayMs={60}>
        <LiquidGlassCard className="mt-8 rounded-[26px] overflow-hidden" interactive={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/8 dark:border-white/9 text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
                  <th className="py-4 pl-6 pr-4 whitespace-nowrap">Package</th>
                  <th className="py-4 px-4 whitespace-nowrap">Version &amp; Build</th>
                  <th className="py-4 px-4 whitespace-nowrap">Compatibility</th>
                  <th className="py-4 px-4 whitespace-nowrap">Size</th>
                  <th className="py-4 px-4 whitespace-nowrap">SHA-256</th>
                  <th className="py-4 pl-4 pr-6 text-right whitespace-nowrap">Actions</th>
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
                      <td className="py-4 pl-6 pr-4">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <span className="font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                            {entry.packageName}
                          </span>
                          {entry.isVerified ? (
                            <>
                              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-cyan-300">
                                <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                                <span>Verified</span>
                              </span>
                              <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-200">
                                Beta
                              </span>
                            </>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300/80">
                              Unofficial
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#667085] dark:text-[#8E8E98] whitespace-nowrap mt-0.5">
                          {entry.channel} · {entry.date}
                        </div>
                      </td>

                      <td className="py-4 px-4 font-mono-tabular whitespace-nowrap">
                        <span className="font-medium text-[#0E1116] dark:text-[#F5F5F7]">
                          {entry.version}
                        </span>
                        <span className="ml-2 text-xs text-[#667085] dark:text-[#8E8E98]">
                          #{entry.build}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-xs text-[#475467] dark:text-[#B4B4BC] whitespace-nowrap">
                        {entry.targetSdk}
                      </td>

                      <td className="py-4 px-4 font-mono-tabular text-xs text-[#475467] dark:text-[#B4B4BC] whitespace-nowrap">
                        {entry.size}
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleCopySha(entry)}
                          className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white transition-colors cursor-pointer"
                          title="Copy full SHA-256 checksum"
                        >
                          <span>{entry.sha256.slice(0, 12)}...</span>
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </td>

                      <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewChangelog(matchedApp)}
                            aria-label={`View changelog for ${entry.packageName}`}
                            className="inline-flex items-center gap-1 rounded-full border border-black/15 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Notes</span>
                          </button>

                          {entry.id === 'rel-rabbit-30' ? (
                            <a
                              href="/app-release.apk"
                              download="Rabbit-AI.apk"
                              className="inline-flex items-center gap-1 rounded-full bg-[#0E1116] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
                            >
                              <Download className="h-3 w-3" />
                              <span>APK</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onDownloadApk(matchedApp, entry)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#0E1116] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
                            >
                              <Download className="h-3 w-3" />
                              <span>APK</span>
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
