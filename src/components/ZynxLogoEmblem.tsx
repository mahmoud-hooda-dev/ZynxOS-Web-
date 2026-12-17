import React, { useState } from 'react';

interface ZynxLogoEmblemProps {
  className?: string;
  variant?: 'hero' | 'glass';
  size?: 'xs' | 'sm' | 'md';
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md', { box: string; img: string }> = {
  xs: { box: 'h-7 w-7 rounded-lg', img: 'h-5 w-5' },
  sm: { box: 'h-9 w-9 rounded-xl', img: 'h-6 w-6' },
  md: { box: 'h-11 w-11 rounded-2xl', img: 'h-8 w-8' },
};

const SmokedZGraphic: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src="/zynxos-logo.png"
        alt="ZynxOS smoked liquid-glass Z logo"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`select-none pointer-events-none object-contain ${className}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ZynxOS smoked liquid-glass Z emblem"
      className={`select-none pointer-events-none ${className}`}
    >
      <defs>
        <linearGradient id="smokedBody" x1="110" y1="90" x2="405" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
          <stop offset="22%" stopColor="rgba(42,42,48,0.74)" />
          <stop offset="52%" stopColor="rgba(16,16,18,0.88)" />
          <stop offset="78%" stopColor="rgba(52,52,60,0.70)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.28)" />
        </linearGradient>
        <linearGradient id="prismRim" x1="95" y1="100" x2="420" y2="415" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
          <stop offset="22%" stopColor="rgba(253,230,138,0.8)" />
          <stop offset="44%" stopColor="rgba(165,243,252,0.86)" />
          <stop offset="68%" stopColor="rgba(216,180,254,0.88)" />
          <stop offset="86%" stopColor="rgba(134,239,172,0.78)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.92)" />
        </linearGradient>
      </defs>

      <path
        d="M124 106C116 106 112 114 114 123C122 158 144 178 192 178C226 178 248 175 268 175C277 175 280 183 273 191L126 350C111 367 109 396 123 405C134 412 152 414 185 414H372C388 414 398 402 396 385C393 352 365 325 325 325C295 325 270 335 244 342C236 344 233 337 240 329L386 172C402 154 401 124 385 113C374 106 356 106 322 106H124Z"
        fill="url(#smokedBody)"
        stroke="url(#prismRim)"
        strokeWidth="4"
      />
    </svg>
  );
};

export const ZynxLogoEmblem: React.FC<ZynxLogoEmblemProps> = ({
  className = '',
  variant = 'hero',
  size = 'sm',
}) => {
  if (variant === 'glass') {
    const dims = SIZE_CLASSES[size];
    return (
      <span
        className={`liquid-glass-logo inline-flex items-center justify-center shrink-0 ${dims.box} ${className}`}
      >
        <SmokedZGraphic className={dims.img} />
      </span>
    );
  }

  return <SmokedZGraphic className={className} />;
};
