export type CategoryFilter =
  | 'All'
  | 'Apps'
  | 'ZynxOS 3'
  | 'APK Releases'
  | 'System News';

export type PlatformFilter =
  | 'All Platforms'
  | 'Android'
  | 'Web / PWA'
  | 'Desktop'
  | 'ZynxOS Core';

export interface ChangelogRelease {
  version: string;
  build: string;
  date: string;
  channel: 'Stable' | 'Release Candidate';
  added: string[];
  refined: string[];
  fixed: string[];
}

export interface EcosystemApp {
  id: string;
  name: string;
  subtitle: string;
  version: string;
  buildNumber: string;
  category: Exclude<CategoryFilter, 'All' | 'System News'>;
  platforms: Exclude<PlatformFilter, 'All Platforms'>[];
  isVerified: boolean;
  compatibility: string;
  packageSize: string;
  releaseDate: string;
  sha256: string;
  packageId: string;
  downloadFilename?: string;
  hasApk: boolean;
  hasWebPreview?: boolean;
  webAppUrl?: string;
  hasOtaScan?: boolean;
  summary: string;
  highlights: string[];
  voices?: string[];
  changelog: ChangelogRelease[];
  knownInstalledPresets: string[];
}

export interface ReleaseLedgerEntry {
  id: string;
  appId: string;
  packageName: string;
  isVerified: boolean;
  version: string;
  build: string;
  targetSdk: string;
  size: string;
  channel: 'Stable' | 'Release Candidate';
  date: string;
  sha256: string;
  filename: string;
}

export interface SystemNewsDispatch {
  id: string;
  title: string;
  topic: 'ZynxOS 3' | 'Rabbit AI' | 'Engineering' | 'Releases';
  publishedAt: string;
  readTime: string;
  isOwnerVerified?: boolean;
  authorSignature?: string;
  highlightedNote?: string;
  excerpt: string;
  body: string[];
}

export const CATEGORY_TABS: CategoryFilter[] = [
  'All',
  'Apps',
  'ZynxOS 3',
  'APK Releases',
  'System News',
];

export const PLATFORM_FILTERS: PlatformFilter[] = [
  'All Platforms',
  'Android',
  'Web / PWA',
  'Desktop',
  'ZynxOS Core',
];

export const NEURAL_VOICES = [
  {
    name: 'Aoede',
    tone: 'Warm & Conversational',
    pitch: 1.06,
    rate: 0.98,
    sample: 'Hello Mahmoud, ZynxOS 3.0 Liquid Glass is tuned and ready.',
  },
  {
    name: 'Zephyr',
    tone: 'Crisp & Breezy',
    pitch: 1.12,
    rate: 1.04,
    sample: 'Smart Route calculated without API keys. Turning onto coastal avenue.',
  },
  {
    name: 'Puck',
    tone: 'Energetic & Direct',
    pitch: 0.96,
    rate: 1.08,
    sample: 'Hey Rabbit active. Ready for instant image generation and voice queries.',
  },
  {
    name: 'Charon',
    tone: 'Deep & Analytical',
    pitch: 0.82,
    rate: 0.94,
    sample: 'System checksum verified. Zero background telemetry detected.',
  },
] as const;

export const ECOSYSTEM_APPS: EcosystemApp[] = [
  {
    id: 'rabbit-ai-android',
    name: 'Rabbit AI — Android App',
    subtitle: 'Flagship Mobile Assistant',
    version: 'V3.0',
    buildNumber: '3042',
    category: 'Apps',
    platforms: ['Android'],
    isVerified: true,
    compatibility: 'Android 6.0 – 17',
    packageSize: '42.8 MB APK',
    releaseDate: 'Dec 14, 2026',
    sha256: 'e94b8c71d2f04a1b9c6e2f8015a3d74e90b1c2d3e4f5061728394a5b6c7d8e91',
    packageId: 'com.zynxos.rabbitai',
    downloadFilename: 'Rabbit-AI.apk',
    hasApk: true,
    hasOtaScan: true,
    summary:
      'Pure OLED Liquid Glass AI companion engineered for Android 6.0 through 17, combining zero-surroundings morphing input with real Gemini neural voices and keyless 3D routing.',
    highlights: [
      'Zero-surroundings morphing "Ask Rabbit AI..." command pill with spring expansion',
      'Real Gemini neural voices (Aoede, Zephyr, Puck, Charon) with inline Speaker read-aloud',
      'Unlimited $0 AI image generation with instant gallery save and prompt remixing',
      'Hands-free "Hey Rabbit" wake phrase & keyless Smart Route + Satellite/3D maps',
    ],
    voices: ['Aoede', 'Zephyr', 'Puck', 'Charon'],
    knownInstalledPresets: ['v2.8.4', 'v2.9.2', 'V3.0'],
    changelog: [
      {
        version: 'V3.0',
        build: 'Build 3042',
        date: 'Dec 14, 2026',
        channel: 'Stable',
        added: [
          'Introduced pure OLED #000000 Liquid Glass shell with 22px neutral charcoal blur cards.',
          'Added real Gemini neural voice engine supporting Aoede, Zephyr, Puck, and Charon with inline Speaker read-aloud.',
          'Shipped keyless Smart Route + Satellite and 3D terrain maps directly inside assistant cards.',
          'Enabled "Hey Rabbit" low-power wake phrase listener and unlimited $0 AI image generation.',
        ],
        refined: [
          'Redesigned morphing "Ask Rabbit AI..." pill with zero surrounding chrome until interaction.',
          'Expanded legacy compatibility floor back to Android 6.0 Marshmallow through Android 17.',
        ],
        fixed: [
          'Resolved audio focus handoff when switching between inline read-aloud and system media.',
          'Eliminated keyboard inset stutter on edge-to-edge Android 15–17 gesture navigation.',
        ],
      },
      {
        version: 'v2.9.2',
        build: 'Build 2918',
        date: 'Oct 28, 2026',
        channel: 'Stable',
        added: [
          'Added batch prompt queue for multi-image visual synthesis.',
        ],
        refined: [
          'Reduced cold launch latency to 240ms on mid-tier ARM64 chipsets.',
        ],
        fixed: [
          'Fixed dark-surface contrast drift on older Android WebView runtimes.',
        ],
      },
    ],
  },
  {
    id: 'rabbit-ai-pwa',
    name: 'Rabbit AI — Cross-Device Web App / PWA',
    subtitle: 'Instant Browser & Home-Screen App',
    version: 'V1.0.0',
    buildNumber: '1008',
    category: 'Apps',
    platforms: ['Web / PWA', 'Desktop'],
    isVerified: true,
    compatibility: 'iOS Safari · Android Chrome · Windows · macOS · Linux',
    packageSize: '3.4 MB Cached',
    releaseDate: 'Dec 11, 2026',
    sha256: '7a3d91c4e82b501f6d2c3b4a908172635445566778899aabbccddeeff0011223',
    packageId: 'app.zynxos.rabbit.pwa',
    hasApk: false,
    hasWebPreview: true,
    webAppUrl: 'https://rabbit-ai-web.vercel.app',
    hasOtaScan: true,
    summary:
      'Zero-store, installable Progressive Web App delivering the full Rabbit AI Liquid Glass surface, neural voice playback, and adaptive workspace across phones, tablets, and desktops.',
    highlights: [
      'One-tap Add to Home Screen on iOS Safari and native desktop install on Chrome/Edge',
      'Adaptive morphing "Ask Rabbit AI..." prompt bar synced with Aoede, Zephyr, Puck, and Charon',
      'Offline-ready service worker shell with instant dark/light mist surface switching',
      'Keyboard-first command palette on Windows, macOS, and Linux viewports',
    ],
    voices: ['Aoede', 'Zephyr', 'Puck', 'Charon'],
    knownInstalledPresets: ['v0.9.4-rc', 'V1.0.0'],
    changelog: [
      {
        version: 'V1.0.0',
        build: 'Build 1008',
        date: 'Dec 11, 2026',
        channel: 'Stable',
        added: [
          'First public cross-device PWA release supporting iOS Safari, Android Chrome, Windows, macOS, and Linux.',
          'Full Liquid Glass CSS refraction engine with pointer-reactive edge highlights.',
          'Inline Speaker read-aloud and neural voice selector matching Rabbit AI Android V3.0.',
        ],
        refined: [
          'Tuned service worker precache manifest for sub-second repeat loads.',
        ],
        fixed: [
          'Fixed iOS Safari safe-area bottom inset padding when launched in standalone mode.',
        ],
      },
    ],
  },
  {
    id: 'zynxos-core-3',
    name: 'ZynxOS 3.0 — Liquid Glass System Shell',
    subtitle: 'Core Operating Environment',
    version: 'V3.0.2',
    buildNumber: '3020',
    category: 'ZynxOS 3',
    platforms: ['ZynxOS Core'],
    isVerified: false,
    compatibility: 'ZynxOS 3.0 Supported Devices · Android 15–17 Base',
    packageSize: '1.42 GB OTA',
    releaseDate: 'Dec 15, 2026',
    sha256: 'c4f190ab283e7d651029384756abcdef11223344556677889900aabbccddeeff',
    packageId: 'os.zynx.system.shell',
    hasApk: false,
    hasOtaScan: true,
    summary:
      'The complete ZynxOS 3.0 visual and motion architecture engineered for pure #000000 OLED surfaces, neutral charcoal blur panels, and 120Hz spring-physics choreography.',
    highlights: [
      'Pure neutral OLED dark palette with zero artificial blue background tint',
      'System-wide 22px backdrop blur & 150% saturation Liquid Glass compositor',
      'Scroll-choreographed blur-to-sharp transitions across Control Center and Recents',
      'Verified signed OTA delta delivery with zero third-party telemetry services',
    ],
    knownInstalledPresets: ['V2.6.0', 'V3.0.0', 'V3.0.2'],
    changelog: [
      {
        version: 'V3.0.2',
        build: 'Build 3020',
        date: 'Dec 15, 2026',
        channel: 'Stable',
        added: [
          'Introduced dynamic prismatic edge reflections on Quick Settings tiles and lock-screen widgets.',
          'Added Light Mist (#ECEEF2 / #E4E7EC) adaptive daylight theme scheduler.',
        ],
        refined: [
          'Tightened spring-physics settle curves (0.22, 1, 0.36, 1) across app open/close animations.',
          'Reduced idle compositor memory footprint by 18% during split-screen multitasking.',
        ],
        fixed: [
          'Fixed rare frame dip when swiping rapidly through the frosted notification shade at 120Hz.',
        ],
      },
    ],
  },
  {
    id: 'zynxos-launcher-apk',
    name: 'ZynxOS Glass Dock & Launcher',
    subtitle: 'Spatial Home & App Drawer',
    version: 'V3.0.1',
    buildNumber: '3014',
    category: 'Apps',
    platforms: ['Android', 'ZynxOS Core'],
    isVerified: false,
    compatibility: 'Android 8.0 – 17',
    packageSize: '18.4 MB APK',
    releaseDate: 'Dec 09, 2026',
    sha256: '4b92e1a70c5f83d29104e8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7',
    packageId: 'com.zynxos.launcher',
    downloadFilename: 'ZynxOS-GlassLauncher-v3.0.1.apk',
    hasApk: true,
    hasOtaScan: true,
    summary:
      'Bring the signature ZynxOS 3.0 frosted dock, stackable glass folders, and velocity-responsive app drawer to any Android 8.0–17 device.',
    highlights: [
      'Frosted Liquid Glass dock with adaptive icon refraction and 1px hairline rim',
      'Instant swipe-up morphing search wired directly into Rabbit AI Android V3.0',
      'Custom grid density presets and gesture velocity curve tuning',
    ],
    knownInstalledPresets: ['v2.5.0', 'V3.0.1'],
    changelog: [
      {
        version: 'V3.0.1',
        build: 'Build 3014',
        date: 'Dec 09, 2026',
        channel: 'Stable',
        added: [
          'Added stackable 2x2 and 3x3 frosted glass folder previews.',
          'Direct intent handoff to Rabbit AI "Ask Rabbit AI..." overlay.',
        ],
        refined: [
          'Improved wallpaper luminance sampling so icon labels remain crisp on both OLED black and light mist wallpapers.',
        ],
        fixed: [
          'Resolved widget resize handle clipping on narrow aspect-ratio screens.',
        ],
      },
    ],
  },
  {
    id: 'zynxos-prism-camera',
    name: 'ZynxOS Prism Optics Camera',
    subtitle: 'Zero-Lag Computational Capture',
    version: 'V2.4.0',
    buildNumber: '2409',
    category: 'APK Releases',
    platforms: ['Android'],
    isVerified: false,
    compatibility: 'Android 10 – 17',
    packageSize: '31.2 MB APK',
    releaseDate: 'Dec 02, 2026',
    sha256: '9f8e7d6c5b4a3210fedcba98765432100123456789abcdef1029384756abcdef',
    packageId: 'com.zynxos.prismcam',
    downloadFilename: 'ZynxOS-PrismCamera-v2.4.0.apk',
    hasApk: true,
    hasOtaScan: false,
    summary:
      'Minimalist OLED-safe camera module with manual exposure dials, focus peaking, and neutral ZynxOS color-science profiles.',
    highlights: [
      '14-bit DNG RAW burst capture with zero shutter lag on supported Camera2 devices',
      'Neutral Monochrome & Smoked Glass editorial color LUT presets',
      'Distraction-free #000000 viewfinder bezel with tactile haptic dial feedback',
    ],
    knownInstalledPresets: ['v2.3.1', 'V2.4.0'],
    changelog: [
      {
        version: 'V2.4.0',
        build: 'Build 2409',
        date: 'Dec 02, 2026',
        channel: 'Stable',
        added: [
          'Added Smoked Glass neutral highlight roll-off LUT and focus peaking overlay.',
        ],
        refined: [
          'Cut viewfinder startup time by 32% on Camera2 FULL-level hardware.',
        ],
        fixed: [
          'Fixed EXIF orientation tag when shooting ultra-wide portraits.',
        ],
      },
    ],
  },
  {
    id: 'zynxos-vault-notes',
    name: 'ZynxOS Notes & Encrypted Vault',
    subtitle: 'Local-First Markdown Studio',
    version: 'V1.8.0',
    buildNumber: '1805',
    category: 'Apps',
    platforms: ['Android', 'Web / PWA'],
    isVerified: false,
    compatibility: 'Android 8.0 – 17 · Modern Browsers',
    packageSize: '14.6 MB APK',
    releaseDate: 'Nov 24, 2026',
    sha256: '1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f809',
    packageId: 'com.zynxos.vault',
    downloadFilename: 'ZynxOS-VaultNotes-v1.8.0.apk',
    hasApk: true,
    hasOtaScan: false,
    summary:
      'Encrypted on-device note canvas and release scratchpad designed with frosted glass cards and zero cloud lock-in.',
    highlights: [
      'AES-256-GCM local vault encryption unlocked via system biometrics',
      'Clean markdown blocks with instant JSON/Markdown snapshot export',
      'Seamless Dark OLED and Light Mist surface parity',
    ],
    knownInstalledPresets: ['v1.7.2', 'V1.8.0'],
    changelog: [
      {
        version: 'V1.8.0',
        build: 'Build 1805',
        date: 'Nov 24, 2026',
        channel: 'Stable',
        added: [
          'Added frosted split-view pinboard and biometric folder locking.',
        ],
        refined: [
          'Upgraded typography spacing for long-form technical notes.',
        ],
        fixed: [
          'Fixed markdown code fence horizontal scroll on small screens.',
        ],
      },
    ],
  },
];

export const RELEASE_LEDGER: ReleaseLedgerEntry[] = [
  {
    id: 'rel-rabbit-30',
    appId: 'rabbit-ai-android',
    packageName: 'Rabbit AI Android',
    isVerified: true,
    version: 'V3.0',
    build: '3042',
    targetSdk: 'Android 6.0 – 17',
    size: '42.8 MB',
    channel: 'Stable',
    date: '2026-12-14',
    sha256: 'e94b8c71d2f04a1b9c6e2f8015a3d74e90b1c2d3e4f5061728394a5b6c7d8e91',
    filename: 'Rabbit-AI.apk',
  },
  {
    id: 'rel-launcher-301',
    appId: 'zynxos-launcher-apk',
    packageName: 'ZynxOS Glass Launcher',
    isVerified: false,
    version: 'V3.0.1',
    build: '3014',
    targetSdk: 'Android 8.0 – 17',
    size: '18.4 MB',
    channel: 'Stable',
    date: '2026-12-09',
    sha256: '4b92e1a70c5f83d29104e8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7',
    filename: 'ZynxOS-GlassLauncher-v3.0.1.apk',
  },
  {
    id: 'rel-camera-240',
    appId: 'zynxos-prism-camera',
    packageName: 'ZynxOS Prism Camera',
    isVerified: false,
    version: 'V2.4.0',
    build: '2409',
    targetSdk: 'Android 10 – 17',
    size: '31.2 MB',
    channel: 'Stable',
    date: '2026-12-02',
    sha256: '9f8e7d6c5b4a3210fedcba98765432100123456789abcdef1029384756abcdef',
    filename: 'ZynxOS-PrismCamera-v2.4.0.apk',
  },
  {
    id: 'rel-vault-180',
    appId: 'zynxos-vault-notes',
    packageName: 'ZynxOS Notes & Vault',
    isVerified: false,
    version: 'V1.8.0',
    build: '1805',
    targetSdk: 'Android 8.0 – 17',
    size: '14.6 MB',
    channel: 'Stable',
    date: '2026-11-24',
    sha256: '1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f809',
    filename: 'ZynxOS-VaultNotes-v1.8.0.apk',
  },
  {
    id: 'rel-rabbit-310-rc',
    appId: 'rabbit-ai-android',
    packageName: 'Rabbit AI Nightly Core',
    isVerified: true,
    version: 'V3.1.0-rc1',
    build: '3101',
    targetSdk: 'Android 8.0 – 17',
    size: '43.1 MB',
    channel: 'Release Candidate',
    date: '2026-12-16',
    sha256: '66778899aabbccddeeff00112233445566778899aabbccddeeff001122334455',
    filename: 'RabbitAI-v3.1.0-rc1-zynxos.apk',
  },
];

export const SYSTEM_NEWS: SystemNewsDispatch[] = [
  {
    id: 'news-owner-rabbit-v3',
    title: 'Rabbit AI V3.0',
    topic: 'Rabbit AI',
    publishedAt: 'December 16, 2026',
    readTime: '1 min read',
    isOwnerVerified: true,
    authorSignature: 'Mahmoud Mohamed | Developer ✓',
    highlightedNote:
      "! This Version doesn't include the Rabbit Ultra scooter update, only included in the Maps with the money per min. !",
    excerpt:
      'Enjoy the Beta program. Sit down and relax while telling the AI what to do in your phone, asking the AI about info, real time maps for live calculations for your ride, and more, enjoy..',
    body: [
      'Enjoy the Beta program. Sit down and relax while telling the AI what to do in your phone, asking the AI about info, real time maps for live calculations for your ride, and more, enjoy..',
    ],
  },
  {
    id: 'news-zynxos-3-portal',
    title: 'ZynxOS 3.0 Official Ecosystem & Release Hub Launches Under Pure Liquid Glass',
    topic: 'ZynxOS 3',
    publishedAt: 'December 15, 2026',
    readTime: '3 min read',
    excerpt:
      'Every ZynxOS system module, Rabbit AI build, SHA-256 verification digest, and OTA delta check now lives in one unified portal.',
    body: [
      'ZynxOS 3.0 marks a clean architectural milestone: a unified design and engineering standard built around pure #000000 OLED contrast, neutral #131314 translucent glass surfaces, and spring-choreographed motion that never stalls user input.',
      'With today’s launch of the official ZynxOS portal, users no longer need scattered mirror links to verify builds. Every APK release ships with an inspectable SHA-256 digest, target SDK range, and structured changelog.',
      'Dual-theme parity is built into the core specification—switching seamlessly between Pure OLED Dark Mode and calibrated Mist Light Mode (#ECEEF2 / #E4E7EC) while preserving 1px prismatic edge refraction.',
    ],
  },
  {
    id: 'news-rabbit-v3-android',
    title: 'Rabbit AI V3.0 Brings Morphing Surface, Four Neural Voices & Keyless 3D Maps to Android 6.0–17',
    topic: 'Rabbit AI',
    publishedAt: 'December 14, 2026',
    readTime: '4 min read',
    excerpt:
      'The flagship Android release pairs a zero-surroundings "Ask Rabbit AI..." command pill with Aoede, Zephyr, Puck, and Charon voice synthesis and $0 image generation.',
    body: [
      'Rabbit AI V3.0 strips away heavy chat clutter until the exact moment you speak or type. At rest, the morphing "Ask Rabbit AI..." pill floats cleanly over pure OLED black; on activation, it expands smoothly with spring physics.',
      'Inside the voice layer, users can switch in real time between four Gemini neural voices—Aoede, Zephyr, Puck, and Charon—and tap any response’s inline Speaker button for immediate read-aloud.',
      'Navigation and visual creation receive major upgrades as well: Smart Route with Satellite and 3D terrain maps operates without external user API keys, while unlimited $0 AI image generation runs directly from the command bar—all backward-compatible down to Android 6.0.',
    ],
  },
  {
    id: 'news-rabbit-pwa-v1',
    title: 'Rabbit AI Web App V1.0.0: One Liquid Glass Workspace Across iOS, Android, Windows & macOS',
    topic: 'Releases',
    publishedAt: 'December 11, 2026',
    readTime: '2 min read',
    excerpt:
      'Installable straight from Safari, Chrome, or Edge with offline shell caching and full keyboard command navigation.',
    body: [
      'Not every workflow happens on Android. Rabbit AI V1.0.0 Web App / PWA extends the exact ZynxOS Liquid Glass interface to iOS Safari, desktop browsers, and ChromeOS.',
      'Because the PWA caches its shell locally, opening it from a home screen or desktop dock feels instantaneous. Voice playback preferences and neural voice selections carry consistently across form factors.',
    ],
  },
  {
    id: 'news-neutral-oled',
    title: 'Why ZynxOS Eliminates Blue-Tinted Dark Modes in Favor of Neutral Charcoal Glass',
    topic: 'Engineering',
    publishedAt: 'November 29, 2026',
    readTime: '3 min read',
    excerpt:
      'A closer look at how #000000 canvas pixels and rgba(19, 19, 20, 0.72) surfaces improve legibility and preserve battery on OLED panels.',
    body: [
      'Many modern dark interfaces wash their surfaces in slate-blue or navy tints that keep OLED subpixels dimly illuminated and shift color perception at low brightness.',
      'In ZynxOS 3.0, the canvas remains true #000000 while elevated Liquid Glass containers sit in strictly neutral charcoal (#131314 at 72% opacity) with 22px backdrop blur and 150% saturation. Chromatic energy is reserved exclusively for subtle prismatic edge refraction as light glides across the glass rim.',
    ],
  },
];
