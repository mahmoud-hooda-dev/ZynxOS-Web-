export interface DisplayMotionProfile {
  targetFps: number;
  minFrameIntervalMs: number;
  chipTier: 'high' | 'balanced';
  reducedMotion: boolean;
}

const MAX_FPS_CAP = 120;

export function getInitialMotionProfile(): DisplayMotionProfile {
  if (typeof window === 'undefined') {
    return {
      targetFps: 120,
      minFrameIntervalMs: 1000 / 120,
      chipTier: 'high',
      reducedMotion: false,
    };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cores = navigator.hardwareConcurrency || 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const chipTier: 'high' | 'balanced' = cores >= 6 && mem >= 4 ? 'high' : 'balanced';

  document.documentElement.dataset.chipTier = chipTier;

  return {
    targetFps: MAX_FPS_CAP,
    minFrameIntervalMs: 1000 / MAX_FPS_CAP,
    chipTier,
    reducedMotion,
  };
}

/**
 * Samples display vsync intervals via requestAnimationFrame to auto-tune
 * frame pacing to the device screen's native refresh rate (capped at 120 FPS).
 */
export function detectScreenRefreshCap(
  onDetected: (profile: DisplayMotionProfile) => void
): () => void {
  const base = getInitialMotionProfile();
  if (typeof window === 'undefined' || base.reducedMotion) {
    onDetected(base);
    return () => {};
  }

  let rafId = 0;
  let lastTime = 0;
  const deltas: number[] = [];

  const sample = (now: number) => {
    if (lastTime > 0) {
      const dt = now - lastTime;
      if (dt > 4 && dt < 40) {
        deltas.push(dt);
      }
    }
    lastTime = now;

    if (deltas.length < 14) {
      rafId = requestAnimationFrame(sample);
      return;
    }

    const sorted = [...deltas].sort((a, b) => a - b);
    const medianDt = sorted[Math.floor(sorted.length / 2)] || 16.67;
    const rawHz = Math.round(1000 / medianDt);

    let targetFps = 60;
    if (rawHz >= 108) {
      targetFps = 120;
    } else if (rawHz >= 82) {
      targetFps = 90;
    }

    targetFps = Math.min(MAX_FPS_CAP, targetFps);
    const chipTier: 'high' | 'balanced' =
      base.chipTier === 'high' || targetFps >= 90 ? 'high' : 'balanced';

    document.documentElement.dataset.chipTier = chipTier;
    document.documentElement.dataset.targetFps = String(targetFps);

    onDetected({
      targetFps,
      minFrameIntervalMs: 1000 / targetFps,
      chipTier,
      reducedMotion: false,
    });
  };

  rafId = requestAnimationFrame(sample);
  return () => {
    if (rafId) cancelAnimationFrame(rafId);
  };
}
