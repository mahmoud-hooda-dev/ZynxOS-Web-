import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, RefreshCw } from 'lucide-react';
import { DisplayMotionProfile } from '../utils/refreshRate';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface HeroSectionProps {
  motionProfile: DisplayMotionProfile;
  onExploreClick: () => void;
  onOpenOtaModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  motionProfile,
  onExploreClick,
  onOpenOtaModal,
}) => {
  const parallaxLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (motionProfile.reducedMotion) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let lastFrameTime = 0;
    let prevStepTime = performance.now();

    const step = (now: number) => {
      const elapsedSinceDraw = now - lastFrameTime;
      if (elapsedSinceDraw >= motionProfile.minFrameIntervalMs * 0.92) {
        const dt = Math.min((now - prevStepTime) / 1000, 0.05);
        prevStepTime = now;
        lastFrameTime = now;

        // Frame-rate independent exponential spring damping (identical feel at 60/90/120 FPS)
        const factor = 1 - Math.exp(-14 * dt);
        currentY += (targetY - currentY) * factor;

        const el = parallaxLayerRef.current;
        if (el) {
          const progress = Math.min(Math.max(currentY / 760, 0), 1.3);
          const glideY = currentY * 0.28;
          const scale = 1 + progress * 0.14;
          const opacity = Math.max(0.14, 1 - progress * 0.85);
          el.style.transform = `translate3d(0, ${glideY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
        }
      }

      if (Math.abs(targetY - currentY) > 0.15) {
        rafId = requestAnimationFrame(step);
      } else {
        currentY = targetY;
        rafId = 0;
      }
    };

    const handleScroll = () => {
      targetY = window.scrollY;
      if (!rafId) {
        prevStepTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [motionProfile]);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100dvh-68px)] sm:min-h-[calc(100dvh-76px)] w-full flex-col items-center justify-center overflow-hidden px-4 sm:px-6 pb-20 pt-6 sm:pt-8 text-center"
    >
      {/* Background Smoked-Glass Z Logo with Breathing Scale + 120 FPS Adaptive Scroll Inertia */}
      <div
        ref={parallaxLayerRef}
        aria-hidden="true"
        style={{ willChange: 'transform, opacity' }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="relative flex items-center justify-center">
          <div className="animate-zynx-breathe">
            <ZynxLogoEmblem
              variant="hero"
              className="h-[260px] w-[260px] sm:h-[390px] sm:w-[390px] md:h-[470px] md:w-[470px] lg:h-[540px] lg:w-[540px] opacity-90 drop-shadow-[0_18px_48px_rgba(0,0,0,0.22)] dark:drop-shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
            />
          </div>
        </div>
      </div>

      {/* Centered Foreground Copy & Actions */}
      <div className="relative z-10 mx-auto flex max-w-[940px] flex-col items-center">
        <div className="animate-glass-reveal liquid-glass mb-5 sm:mb-7 inline-flex items-center rounded-full px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-medium tracking-wide text-[#0E1116] dark:text-[#E5E5EA]">
          <span>ZynxOS 3.0 · Official Ecosystem &amp; Release Hub</span>
        </div>

        <h1
          style={{ fontSize: 'clamp(2.15rem, 6vw, 4.8rem)', letterSpacing: '-0.035em' }}
          className="animate-glass-reveal-delay-1 font-display font-extrabold leading-[1.16] pb-1 text-[#0E1116] dark:text-[#F5F5F7] [text-wrap:balance]"
        >
          <span>ZynxOS</span>{' '}
          <span className="font-light text-[#667085] dark:text-white/35" aria-hidden="true">
            |
          </span>{' '}
          <span className="mahmoud-perspective-shimmer">By Mahmoud</span>
        </h1>

        <p className="animate-glass-reveal-delay-2 mt-4 sm:mt-5 max-w-[580px] text-sm sm:text-lg leading-relaxed text-[#475467] dark:text-[#B4B4BC] px-1">
          Pure OLED Liquid Glass software, Rabbit AI across Android and the web, and cryptographically verified system releases in one unified portal.
        </p>

        <div className="animate-glass-reveal-delay-2 mt-7 sm:mt-9 flex w-full max-w-[420px] sm:max-w-none flex-col sm:flex-row items-center justify-center gap-3 sm:gap-3.5">
          <button
            type="button"
            onClick={onExploreClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#0E1116] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1F242D] active:scale-[0.98] dark:bg-[#F5F5F7] dark:text-[#000000] dark:hover:bg-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Explore Apps &amp; Releases</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenOtaModal}
            className="liquid-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-[#0E1116] hover:border-black/25 active:scale-[0.98] dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Check OTA Update</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onExploreClick}
        aria-label="Scroll to ZynxOS ecosystem showcase"
        className="animate-cue-float absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-xs font-medium text-[#667085] hover:text-[#0E1116] dark:text-[#8E8E98] dark:hover:text-white transition-colors cursor-pointer"
      >
        <span>Scroll</span>
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
    </section>
  );
};
