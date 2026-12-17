import React from 'react';
import { ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import { CategoryFilter, SYSTEM_NEWS, SystemNewsDispatch } from '../data/ecosystem';
import { useI18n } from '../i18n/translations';
import { LiquidGlassCard } from './LiquidGlassCard';
import { ScrollReveal } from './ScrollReveal';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface NewsDispatchesProps {
  activeCategory: CategoryFilter;
  onSelectArticle: (article: SystemNewsDispatch) => void;
}

export const NewsDispatches: React.FC<NewsDispatchesProps> = ({
  activeCategory,
  onSelectArticle,
}) => {
  const { t } = useI18n();
  if (activeCategory !== 'All' && activeCategory !== 'System News') {
    return null;
  }

  return (
    <section id="news" className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-10 sm:py-14">
      <ScrollReveal>
        <div className="border-b border-black/8 dark:border-white/9 pb-6 sm:pb-8">
          <p className="text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
            {t('newsEyebrow')}
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
            {t('newsTitle')}
          </h2>
        </div>
      </ScrollReveal>

      <div className="mt-7 sm:mt-8 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
        {SYSTEM_NEWS.map((article, idx) => {
          if (article.isOwnerVerified) {
            return (
              <ScrollReveal key={article.id} delayMs={0} className="md:col-span-2">
                <LiquidGlassCard
                  id="news-owner"
                  elevated
                  className="rounded-[24px] sm:rounded-[28px] p-5 sm:p-8 scroll-mt-24"
                >
                  {/* Author Signature at Top + Verified by Owner badge */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/8 dark:border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <ZynxLogoEmblem variant="glass" size="sm" />
                      <div>
                        <p className="font-display text-sm sm:text-base font-bold text-[#0E1116] dark:text-[#F5F5F7]">
                          {article.authorSignature}
                        </p>
                        <p className="text-xs text-[#667085] dark:text-[#8E8E98]">
                          {article.publishedAt} <span aria-hidden="true">·</span> {t('officialBulletin')}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-gradient-to-r from-emerald-500/18 to-cyan-500/18 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-cyan-200 whitespace-nowrap shrink-0">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{t('verifiedByOwner')}</span>
                      <Check className="h-3 w-3 stroke-[2.75]" />
                    </span>
                  </div>

                  {/* Exact Title & Body */}
                  <div className="mt-5">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                      {article.title}
                    </h3>

                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#0E1116] dark:text-[#E5E5EA] max-w-3xl">
                      {article.excerpt}
                    </p>

                    {article.highlightedNote && (
                      <div className="mt-5 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3.5 text-xs sm:text-sm font-medium leading-relaxed text-amber-800 dark:text-amber-200">
                        {article.highlightedNote}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 border-t border-black/8 dark:border-white/10 pt-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(article)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E1116] hover:opacity-75 dark:text-[#F5F5F7] transition-opacity cursor-pointer"
                    >
                      <span>{t('openFullDispatch')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </LiquidGlassCard>
              </ScrollReveal>
            );
          }

          return (
            <ScrollReveal key={article.id} delayMs={idx * 60}>
              <LiquidGlassCard className="rounded-[24px] sm:rounded-[26px] p-5 sm:p-7 h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#667085] dark:text-[#8E8E98]">
                    <span>{article.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7] [text-wrap:balance]">
                    {article.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#475467] dark:text-[#B4B4BC]">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-6 border-t border-black/8 dark:border-white/9 pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E1116] hover:opacity-75 dark:text-[#F5F5F7] transition-opacity cursor-pointer"
                  >
                    <span>{t('readDispatch')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </LiquidGlassCard>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
};
