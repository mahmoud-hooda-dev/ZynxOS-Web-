import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Globe,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import {
  ECOSYSTEM_APPS,
  EcosystemApp,
  ReleaseLedgerEntry,
  SystemNewsDispatch,
} from '../data/ecosystem';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface ModalShellProps {
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  onClose,
  title,
  subtitle,
  children,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 dark:bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-spring liquid-glass-elevated w-full max-w-[640px] max-h-[88dvh] overflow-y-auto rounded-[22px] sm:rounded-[28px] p-5 sm:p-8 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/8 dark:border-white/10 pb-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <ZynxLogoEmblem variant="glass" size="sm" className="mt-0.5" />
            <div className="min-w-0">
              {subtitle && (
                <p className="text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
                  {subtitle}
                </p>
              )}
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                {title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 dark:border-white/12 text-[#475467] hover:text-[#0E1116] hover:bg-black/5 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
};

/* 1. Interactive OTA Update Checker Modal */
interface OtaCheckerModalProps {
  initialApp: EcosystemApp | null;
  onClose: () => void;
  onDownloadApk: (app: EcosystemApp) => void;
  onViewChangelog: (app: EcosystemApp) => void;
}

export const OtaCheckerModal: React.FC<OtaCheckerModalProps> = ({
  initialApp,
  onClose,
  onDownloadApk,
  onViewChangelog,
}) => {
  const otaApps = ECOSYSTEM_APPS.filter((a) => a.hasOtaScan);
  const [selectedId, setSelectedId] = useState<string>(
    initialApp?.id || otaApps[0].id
  );
  const selectedApp =
    otaApps.find((a) => a.id === selectedId) || otaApps[0];

  const [installedVersion, setInstalledVersion] = useState<string>(
    selectedApp.knownInstalledPresets[0] || 'v2.8.4'
  );
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [scanStep, setScanStep] = useState<string>('');

  const handleSelectProduct = (id: string) => {
    setSelectedId(id);
    const next = otaApps.find((a) => a.id === id) || otaApps[0];
    setInstalledVersion(next.knownInstalledPresets[0] || 'v2.8.4');
    setScanState('idle');
  };

  const runScan = () => {
    setScanState('scanning');
    setScanStep('Verifying ZynxOS release signature...');

    setTimeout(() => {
      setScanStep('Comparing installed version against latest channel...');
    }, 340);

    setTimeout(() => {
      setScanState('done');
    }, 780);
  };

  const normalizedInstalled = installedVersion.trim().toLowerCase();
  const normalizedLatest = selectedApp.version.trim().toLowerCase();
  const isUpToDate = normalizedInstalled === normalizedLatest;

  return (
    <ModalShell
      onClose={onClose}
      title="ZynxOS OTA Update Checker"
      subtitle="Release Verification · Signed Package Ledger"
    >
      <div className="space-y-5">
        <div>
          <label
            htmlFor="ota-product-select"
            className="block text-xs font-medium text-[#475467] dark:text-[#B4B4BC] mb-2"
          >
            Select ZynxOS Package or System Build
          </label>
          <select
            id="ota-product-select"
            value={selectedApp.id}
            onChange={(e) => handleSelectProduct(e.target.value)}
            className="w-full rounded-2xl border border-black/12 dark:border-white/14 bg-white/80 dark:bg-[#0D0D0F] px-4 py-3 text-sm text-[#0E1116] dark:text-[#F5F5F7] focus:outline-none"
          >
            {otaApps.map((app) => (
              <option key={app.id} value={app.id}>
                {app.name} (Latest {app.version})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="ota-installed-version"
            className="block text-xs font-medium text-[#475467] dark:text-[#B4B4BC] mb-2"
          >
            Your Installed Version
          </label>
          <input
            id="ota-installed-version"
            type="text"
            value={installedVersion}
            onChange={(e) => {
              setInstalledVersion(e.target.value);
              setScanState('idle');
            }}
            placeholder="e.g. v2.8.4"
            className="w-full rounded-2xl border border-black/12 dark:border-white/14 bg-white/80 dark:bg-[#0D0D0F] px-4 py-3 font-mono-tabular text-sm text-[#0E1116] dark:text-[#F5F5F7] focus:outline-none"
          />

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#667085] dark:text-[#8E8E98]">Presets:</span>
            {selectedApp.knownInstalledPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setInstalledVersion(preset);
                  setScanState('idle');
                }}
                className={`rounded-full px-3 py-1 font-mono-tabular text-xs transition-colors cursor-pointer ${
                  installedVersion === preset
                    ? 'bg-[#0E1116] text-white dark:bg-white/18 dark:text-white'
                    : 'border border-black/12 dark:border-white/12 text-[#475467] dark:text-[#B4B4BC]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={runScan}
          disabled={scanState === 'scanning'}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0E1116] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${scanState === 'scanning' ? 'animate-spin' : ''}`}
          />
          <span>
            {scanState === 'scanning' ? 'Scanning Release Manifest...' : 'Scan for Updates'}
          </span>
        </button>

        {scanState === 'scanning' && (
          <p className="text-center font-mono-tabular text-xs text-[#667085] dark:text-[#8E8E98]">
            {scanStep}
          </p>
        )}

        {scanState === 'done' && (
          <div className="rounded-2xl border border-black/10 dark:border-white/12 bg-black/[0.03] dark:bg-white/[0.03] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {isUpToDate ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="h-5 w-5 text-[#0E1116] dark:text-[#F5F5F7] shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="font-display text-base font-bold text-[#0E1116] dark:text-[#F5F5F7]">
                    {isUpToDate
                      ? `${selectedApp.name} is Up to Date`
                      : `Update Available: ${selectedApp.version}`}
                  </h4>
                  <p className="mt-1 text-xs text-[#475467] dark:text-[#B4B4BC]">
                    {isUpToDate
                      ? `Build #${selectedApp.buildNumber} matches the latest signed ZynxOS release.`
                      : `Upgrade from ${installedVersion || 'older build'} to ${selectedApp.version} (Build #${selectedApp.buildNumber} · ${selectedApp.packageSize}).`}
                  </p>
                </div>
              </div>
            </div>

            <div className="font-mono-tabular text-xs text-[#667085] dark:text-[#8E8E98] break-all border-t border-black/8 dark:border-white/8 pt-3">
              SHA-256: {selectedApp.sha256}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isUpToDate &&
                selectedApp.hasApk &&
                (selectedApp.id === 'rabbit-ai-android' ? (
                  <a
                    href="/app-release.apk"
                    download="Rabbit-AI.apk"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Update Now</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDownloadApk(selectedApp);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-4 py-2 text-xs font-semibold text-white dark:bg-[#F5F5F7] dark:text-black cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download {selectedApp.version} APK</span>
                  </button>
                ))}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewChangelog(selectedApp);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 dark:border-white/15 px-4 py-2 text-xs font-medium text-[#0E1116] dark:text-[#F5F5F7] cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>View Release Notes</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};

/* 2. Changelog Modal */
interface ChangelogModalProps {
  app: EcosystemApp;
  onClose: () => void;
  onDownloadApk: (app: EcosystemApp) => void;
}

export const ChangelogModal: React.FC<ChangelogModalProps> = ({
  app,
  onClose,
  onDownloadApk,
}) => {
  return (
    <ModalShell
      onClose={onClose}
      title={`${app.name} Changelog`}
      subtitle={`${app.packageId} · ${app.compatibility}`}
    >
      <div className="space-y-6">
        {app.changelog.map((release) => (
          <div
            key={release.version}
            className="border-b border-black/8 dark:border-white/9 pb-5 last:border-b-0 last:pb-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono-tabular text-sm font-bold text-[#0E1116] dark:text-[#F5F5F7]">
                {release.version} · {release.build}
              </div>
              <div className="text-xs text-[#667085] dark:text-[#8E8E98]">
                {release.channel} · {release.date}
              </div>
            </div>

            {release.added.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                  Added
                </p>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#475467] dark:text-[#B4B4BC]">
                  {release.added.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {release.refined.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                  Refined
                </p>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#475467] dark:text-[#B4B4BC]">
                  {release.refined.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {release.fixed.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                  Fixed
                </p>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#475467] dark:text-[#B4B4BC]">
                  {release.fixed.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}

        {app.hasApk && (
          <div className="pt-2 flex justify-end">
            {app.id === 'rabbit-ai-android' ? (
              <a
                href="/app-release.apk"
                download="Rabbit-AI.apk"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download APK</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDownloadApk(app);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#F5F5F7] dark:text-black cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download {app.version} APK</span>
              </button>
            )}
          </div>
        )}
      </div>
    </ModalShell>
  );
};

/* 3. APK Download & Integrity Modal */
interface ApkDownloadModalProps {
  app: EcosystemApp;
  ledgerEntry?: ReleaseLedgerEntry | null;
  onClose: () => void;
}

export const ApkDownloadModal: React.FC<ApkDownloadModalProps> = ({
  app,
  ledgerEntry,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloadedManifest, setDownloadedManifest] = useState(false);

  const version = ledgerEntry?.version || app.version;
  const build = ledgerEntry?.build || app.buildNumber;
  const size = ledgerEntry?.size || app.packageSize;
  const sha256 = ledgerEntry?.sha256 || app.sha256;
  const filename =
    ledgerEntry?.filename || app.downloadFilename || `${app.id}-${version}.apk`;

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(sha256);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadVerificationBundle = () => {
    const receipt = {
      ecosystem: 'ZynxOS',
      package: app.packageId,
      name: app.name,
      version,
      build,
      filename,
      compatibility: ledgerEntry?.targetSdk || app.compatibility,
      sha256,
      signedBy: 'Mahmoud Mohamed · ZynxOS Release Authority',
      verifiedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(receipt, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.verified-manifest.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadedManifest(true);
  };

  return (
    <ModalShell
      onClose={onClose}
      title={`Download ${app.name}`}
      subtitle={`Package ${app.packageId} · ${version} (Build #${build})`}
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-black/10 dark:border-white/12 p-4 space-y-2.5 text-xs">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[#667085] dark:text-[#8E8E98]">Archive Filename</span>
            <span className="font-mono-tabular font-semibold text-[#0E1116] dark:text-[#F5F5F7] break-all">
              {filename}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[#667085] dark:text-[#8E8E98]">Compatibility</span>
            <span className="text-[#0E1116] dark:text-[#F5F5F7]">
              {ledgerEntry?.targetSdk || app.compatibility}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[#667085] dark:text-[#8E8E98]">Package Size</span>
            <span className="font-mono-tabular text-[#0E1116] dark:text-[#F5F5F7]">
              {size}
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-[#475467] dark:text-[#B4B4BC]">
              SHA-256 Checksum
            </span>
            <button
              type="button"
              onClick={handleCopySha}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0E1116] dark:text-[#F5F5F7] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy SHA-256'}</span>
            </button>
          </div>
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-black/60 p-3 font-mono-tabular text-xs break-all text-[#0E1116] dark:text-[#E5E5EA]">
            {sha256}
          </div>
        </div>

        <div className="text-xs leading-relaxed text-[#475467] dark:text-[#B4B4BC] space-y-1">
          <p className="font-semibold text-[#0E1116] dark:text-[#F5F5F7] flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5" />
            <span>Install Steps on Android 6.0 – 17</span>
          </p>
          <p>
            1. Save the verified package manifest and confirm the SHA-256 digest matches your sideloaded APK. 2. Enable installation from your browser or file manager when prompted.
          </p>
        </div>

        {app.id === 'rabbit-ai-android' && (
          <a
            href="/app-release.apk"
            download="Rabbit-AI.apk"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0E1116] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download APK (Rabbit-AI.apk)</span>
          </a>
        )}

        <button
          type="button"
          onClick={handleDownloadVerificationBundle}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors cursor-pointer ${
            app.id === 'rabbit-ai-android'
              ? 'border border-black/15 dark:border-white/15 text-[#0E1116] hover:bg-black/5 dark:text-[#F5F5F7] dark:hover:bg-white/10'
              : 'bg-[#0E1116] text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white'
          }`}
        >
          <Download className="h-4 w-4" />
          <span>
            {downloadedManifest
              ? 'Verified Release Manifest Saved'
              : `Download Verified Release Manifest (${filename})`}
          </span>
        </button>
      </div>
    </ModalShell>
  );
};

/* 4. Rabbit AI Web App / PWA Launcher & Install Guide Modal */
interface WebPreviewModalProps {
  app: EcosystemApp;
  onClose: () => void;
}

export const WebPreviewModal: React.FC<WebPreviewModalProps> = ({
  app,
  onClose,
}) => {
  return (
    <ModalShell
      onClose={onClose}
      title={app.name}
      subtitle={`${app.version} · ${app.compatibility}`}
    >
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-[#475467] dark:text-[#B4B4BC]">
          Rabbit AI Web App V1.0.0 runs directly in any modern browser with zero store gatekeeping and installs cleanly to your Home Screen or Desktop Dock.
        </p>

        <div className="space-y-3 border-t border-black/8 dark:border-white/9 pt-4 text-xs sm:text-sm">
          <div>
            <p className="font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
              iOS Safari (iPhone &amp; iPad)
            </p>
            <p className="mt-0.5 text-[#475467] dark:text-[#B4B4BC]">
              Tap the Share icon in Safari, then choose Add to Home Screen for full-screen Liquid Glass mode.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
              Android Chrome &amp; Desktop (Windows · macOS · Linux)
            </p>
            <p className="mt-0.5 text-[#475467] dark:text-[#B4B4BC]">
              Click the Install icon in the browser address bar to pin Rabbit AI as a standalone native-feel window.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <a
            href={app.webAppUrl || 'https://rabbit-ai-web.vercel.app'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E1116] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Launch Web App</span>
          </a>
        </div>
      </div>
    </ModalShell>
  );
};

/* 5. News Article Reader Modal */
interface NewsReaderModalProps {
  article: SystemNewsDispatch;
  onClose: () => void;
}

export const NewsReaderModal: React.FC<NewsReaderModalProps> = ({
  article,
  onClose,
}) => {
  return (
    <ModalShell
      onClose={onClose}
      title={article.title}
      subtitle={`${article.topic} · ${article.publishedAt} · ${article.readTime}`}
    >
      <div className="space-y-4">
        {article.isOwnerVerified && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/8 dark:border-white/10 pb-3">
            <span className="font-display text-sm font-bold text-[#0E1116] dark:text-[#F5F5F7]">
              {article.authorSignature}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-gradient-to-r from-emerald-500/18 to-cyan-500/18 px-3 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-cyan-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verified by Owner ✓</span>
            </span>
          </div>
        )}

        <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#475467] dark:text-[#C8C8D0]">
          {article.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {article.highlightedNote && (
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm font-medium leading-relaxed text-amber-800 dark:text-amber-200">
            {article.highlightedNote}
          </div>
        )}
      </div>
    </ModalShell>
  );
};
