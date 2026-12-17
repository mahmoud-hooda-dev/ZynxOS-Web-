import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n/translations';
import { DisplayMotionProfile } from '../utils/refreshRate';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface HeroSectionProps {
  motionProfile: DisplayMotionProfile;
  onExploreClick: () => void;
  onOpenOtaModal: () => void;
}

interface HeroGeometry {
  w: number;
  h: number;
  zx: number;
  zy: number;
  zs: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  motionProfile,
  onExploreClick,
  onOpenOtaModal,
}) => {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxLayerRef = useRef<HTMLDivElement>(null);
  const zBoxRef = useRef<HTMLDivElement>(null);

  const [geom, setGeom] = useState<HeroGeometry>({
    w: 1200,
    h: 800,
    zx: 350,
    zy: 150,
    zs: 500,
  });
  const [splashesDone, setSplashesDone] = useState(false);
  const [titleRevealed, setTitleRevealed] = useState(false);
  const [actionsRevealed, setActionsRevealed] = useState(false);

  // Measure viewport & Z emblem rect so corner splashes launch from true screen corners into Z bevels
  useLayoutEffect(() => {
    const updateGeometry = () => {
      const box = zBoxRef.current;
      if (!box) return;
      const boxRect = box.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw > 0 && vh > 0 && boxRect.width > 0) {
        setGeom({
          w: vw,
          h: vh,
          zx: boxRect.left,
          zy: boxRect.top,
          zs: boxRect.width,
        });
      }
    };

    updateGeometry();
    const ro = new ResizeObserver(updateGeometry);
    if (sectionRef.current) ro.observe(sectionRef.current);
    if (zBoxRef.current) ro.observe(zBoxRef.current);
    window.addEventListener('resize', updateGeometry);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateGeometry);
    };
  }, []);

  useEffect(() => {
    if (motionProfile.reducedMotion || window.scrollY > 40) {
      setSplashesDone(true);
      setTitleRevealed(true);
      setActionsRevealed(true);
      return;
    }
    const timer = window.setTimeout(() => setSplashesDone(true), 1350);
    return () => window.clearTimeout(timer);
  }, [motionProfile.reducedMotion]);

  // Frame-rate adaptive scroll inertia on Z emblem (120 FPS ready)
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

  // 4 sweeping Bezier arcs launching from screen corners & pouring into Z rims & diagonal inner fold
  const splashPaths = useMemo(() => {
    const { w, h, zx, zy, zs } = geom;

    const tlX = zx + zs * 0.215;
    const tlY = zy + zs * 0.21;
    const trX = zx + zs * 0.775;
    const trY = zy + zs * 0.22;
    const midX = zx + zs * 0.5;
    const midY = zy + zs * 0.5;
    const blX = zx + zs * 0.225;
    const blY = zy + zs * 0.77;
    const brX = zx + zs * 0.785;
    const brY = zy + zs * 0.785;

    return {
      // Top-Left corner -> arcs inward into top-left tip & pours across upper beveled rim
      topLeft: `M -24 -24 C ${(w * 0.12).toFixed(1)} ${(h * 0.26).toFixed(1)}, ${(tlX - zs * 0.22).toFixed(1)} ${(tlY - zs * 0.04).toFixed(1)}, ${tlX.toFixed(1)} ${tlY.toFixed(1)} Q ${(zx + zs * 0.52).toFixed(1)} ${(zy + zs * 0.195).toFixed(1)} ${(trX - zs * 0.02).toFixed(1)} ${(trY + zs * 0.015).toFixed(1)} L ${(zx + zs * 0.67).toFixed(1)} ${(zy + zs * 0.31).toFixed(1)}`,

      // Top-Right corner -> arcs into top-right bevel & pours down diagonal inner fold
      topRight: `M ${(w + 24).toFixed(1)} -24 C ${(w * 0.86).toFixed(1)} ${(h * 0.24).toFixed(1)}, ${(trX + zs * 0.22).toFixed(1)} ${(trY - zs * 0.02).toFixed(1)}, ${(trX - zs * 0.015).toFixed(1)} ${(trY + zs * 0.03).toFixed(1)} L ${(midX + zs * 0.015).toFixed(1)} ${(midY - zs * 0.015).toFixed(1)} L ${(blX + zs * 0.055).toFixed(1)} ${(blY - zs * 0.03).toFixed(1)}`,

      // Bottom-Left corner -> arcs upward into bottom-left arch & pours up diagonal inner fold
      bottomLeft: `M -24 ${(h + 24).toFixed(1)} C ${(w * 0.14).toFixed(1)} ${(h * 0.74).toFixed(1)}, ${(blX - zs * 0.22).toFixed(1)} ${(blY + zs * 0.03).toFixed(1)}, ${blX.toFixed(1)} ${(blY - zs * 0.01).toFixed(1)} L ${(midX - zs * 0.01).toFixed(1)} ${(midY + zs * 0.015).toFixed(1)} L ${(zx + zs * 0.71).toFixed(1)} ${(zy + zs * 0.275).toFixed(1)}`,

      // Bottom-Right corner -> arcs inward into bottom-right crystal foot & pours along lower rim
      bottomRight: `M ${(w + 24).toFixed(1)} ${(h + 24).toFixed(1)} C ${(w * 0.88).toFixed(1)} ${(h * 0.74).toFixed(1)}, ${(brX + zs * 0.22).toFixed(1)} ${(brY + zs * 0.04).toFixed(1)}, ${brX.toFixed(1)} ${brY.toFixed(1)} Q ${(zx + zs * 0.5).toFixed(1)} ${(zy + zs * 0.805).toFixed(1)} ${(blX + zs * 0.02).toFixed(1)} ${(blY + zs * 0.015).toFixed(1)} L ${(zx + zs * 0.31).toFixed(1)} ${(zy + zs * 0.695).toFixed(1)}`,
    };
  }, [geom]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[calc(100dvh-68px)] sm:min-h-[calc(100dvh-76px)] w-full flex-col items-center justify-center overflow-hidden bg-[#ECEEF2] dark:bg-[#000000] px-4 sm:px-6 pb-16 pt-6 sm:pt-8 text-center"
    >
      {/* Pure Pitch-Black Background Smoked-Crystal Z Emblem — Zero Glow or Fog */}
      <div
        ref={parallaxLayerRef}
        aria-hidden="true"
        style={{ willChange: 'transform, opacity' }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          ref={zBoxRef}
          className="relative flex items-center justify-center"
        >
          <div className="animate-crystal-z-lock">
            <div className="animate-zynx-breathe">
              <ZynxLogoEmblem
                variant="hero"
                className="h-[260px] w-[260px] sm:h-[390px] sm:w-[390px] md:h-[470px] md:w-[470px] lg:h-[540px] lg:w-[540px] opacity-95"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Sleek Razor-Sharp Prismatic Light Splashes from Screen Corners into Z Bevels */}
      {!splashesDone && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${Math.max(1, Math.round(geom.w))} ${Math.max(1, Math.round(geom.h))}`}
          className="pointer-events-none fixed inset-0 z-[5] h-screen w-screen"
        >
          <defs>
            <linearGradient id="splashTopLeft" x1="0%" y1="0%" x2="100%" y2="55%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#E2E8F0" />
              <stop offset="68%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#D8B4FE" />
            </linearGradient>

            <linearGradient id="splashTopRight" x1="100%" y1="0%" x2="15%" y2="90%">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="32%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#6EE7B7" />
            </linearGradient>

            <linearGradient id="splashBottomLeft" x1="0%" y1="100%" x2="90%" y2="15%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="34%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#D8B4FE" />
              <stop offset="100%" stopColor="#67E8F9" />
            </linearGradient>

            <linearGradient id="splashBottomRight" x1="100%" y1="100%" x2="10%" y2="60%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="34%" stopColor="#FDE68A" />
              <stop offset="68%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>

          {/* Outer razor-sharp prismatic stream per corner */}
          <path
            d={splashPaths.topLeft}
            pathLength={1000}
            fill="none"
            stroke="url(#splashTopLeft)"
            strokeWidth={3.2}
            strokeLinecap="round"
            className="animate-corner-splash-ribbon"
          />
          <path
            d={splashPaths.topRight}
            pathLength={1000}
            fill="none"
            stroke="url(#splashTopRight)"
            strokeWidth={3.2}
            strokeLinecap="round"
            className="animate-corner-splash-ribbon"
          />
          <path
            d={splashPaths.bottomLeft}
            pathLength={1000}
            fill="none"
            stroke="url(#splashBottomLeft)"
            strokeWidth={3.2}
            strokeLinecap="round"
            className="animate-corner-splash-ribbon"
          />
          <path
            d={splashPaths.bottomRight}
            pathLength={1000}
            fill="none"
            stroke="url(#splashBottomRight)"
            strokeWidth={3.2}
            strokeLinecap="round"
            className="animate-corner-splash-ribbon"
          />

          {/* Razor-sharp silver-white optical specular core */}
          <path
            d={splashPaths.topLeft}
            pathLength={1000}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.3}
            strokeLinecap="round"
            className="animate-corner-splash-filament"
          />
          <path
            d={splashPaths.topRight}
            pathLength={1000}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.3}
            strokeLinecap="round"
            className="animate-corner-splash-filament"
          />
          <path
            d={splashPaths.bottomLeft}
            pathLength={1000}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.3}
            strokeLinecap="round"
            className="animate-corner-splash-filament"
          />
          <path
            d={splashPaths.bottomRight}
            pathLength={1000}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.3}
            strokeLinecap="round"
            className="animate-corner-splash-filament"
          />
        </svg>
      )}

      {/* Clean Centered Title & Action Buttons Only — Staggered iOS Falling-Down Reveal */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-col items-center">
        <h1
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && e.animationName === 'ios-fall-reveal') {
              setTitleRevealed(true);
            }
          }}
          style={{ fontSize: 'clamp(1.45rem, 5.8vw, 4.75rem)', letterSpacing: '-0.035em' }}
          className={`${
            titleRevealed ? '' : 'animate-ios-fall-title'
          } font-display font-extrabold leading-[1.16] pb-1 whitespace-nowrap max-w-full text-[#0E1116] dark:text-[#F5F5F7]`}
        >
          <span>ZynxOS</span>{' '}
          <span className="font-light text-[#667085] dark:text-white/35" aria-hidden="true">
            |
          </span>{' '}
          <span className="mahmoud-perspective-shimmer">By Mahmoud</span>
        </h1>

        <div
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && e.animationName === 'ios-fall-reveal') {
              setActionsRevealed(true);
            }
          }}
          className={`${
            actionsRevealed ? '' : 'animate-ios-fall-actions'
          } mt-7 sm:mt-9 flex w-full max-w-[420px] sm:max-w-none flex-col sm:flex-row items-center justify-center gap-3 sm:gap-3.5`}
        >
          <button
            type="button"
            onClick={onExploreClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#0E1116] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1F242D] active:scale-[0.98] dark:bg-[#F5F5F7] dark:text-[#000000] dark:hover:bg-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>{t('heroExplore')}</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenOtaModal}
            className="liquid-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-[#0E1116] hover:border-black/25 active:scale-[0.98] dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('heroCheckOta')}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
