import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useI18n } from '../i18n/translations';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

export interface ZynxNavTargetInfo {
  id: string;
  label: string;
}

const NAV_LABELS: Record<string, string> = {
  'app-rabbit-ai-android': 'Rabbit AI — Android V3.0',
  'app-rabbit-ai-pwa': 'Rabbit AI — Web App / PWA',
  'app-zynxos-core-3': 'ZynxOS 3.0 System Shell',
  'app-zynxos-launcher-apk': 'ZynxOS Glass Launcher',
  'app-zynxos-prism-camera': 'ZynxOS Prism Optics Camera',
  'app-zynxos-vault-notes': 'ZynxOS Notes & Vault',
  'section-showcase': 'Apps & Releases',
  'section-architecture': 'Live Rabbit AI & Optics',
  'section-releases': 'APK Checksum Ledger',
  'section-news': 'System News',
  'news-owner': "Mahmoud Mohamed's Owner Post",
  'modal-ota': 'OTA Update Checker',
  'modal-auth': 'Log In / Sign Up',
  'modal-download-rabbit': 'Rabbit AI V3.0 APK Download',
};

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  navTarget?: string;
  isError?: boolean;
}

interface ZynxSupportChatProps {
  originRect: DOMRect | null;
  getOriginRect: () => DOMRect | null;
  onCloseComplete: () => void;
  onNavigateSection: (sectionId: string) => void;
  onNavigateTarget: (target: string) => void;
  onOpenOtaModal: () => void;
}

function parseNavDirective(rawText: string): { cleanText: string; navTarget?: string } {
  const navRegex = /\[\[NAV:([a-z0-9-]+)\]\]/i;
  const match = rawText.match(navRegex);
  // Also strip any partial trailing "[[NAV..." while streaming so raw tokens never flash
  let cleanText = rawText.replace(navRegex, '').replace(/\[\[NAV:?[a-z0-9-]*$/i, '').trim();
  if (!cleanText && match) {
    cleanText = `Taking you to ${NAV_LABELS[match[1]] || 'that section'} now.`;
  }
  return {
    cleanText,
    navTarget: match ? match[1] : undefined,
  };
}

export const ZynxSupportChat: React.FC<ZynxSupportChatProps> = ({
  originRect,
  getOriginRect,
  onCloseComplete,
  onNavigateSection,
  onNavigateTarget,
  onOpenOtaModal,
}) => {
  const { language, t } = useI18n();
  const boxRef = useRef<HTMLDivElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isClosingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const welcomeText = t('zynxAiWelcome');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 'zynx-welcome', role: 'assistant', text: welcomeText },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'zynx-welcome'
        ? [{ id: 'zynx-welcome', role: 'assistant', text: welcomeText }]
        : prev
    );
  }, [welcomeText]);

  // App-open morph expansion from exact Zynx AI button rect
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !originRect) {
      inputRef.current?.focus();
      return;
    }

    const targetRect = el.getBoundingClientRect();
    const dx =
      originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2);
    const dy =
      originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2);
    const sx = Math.max(0.12, originRect.width / Math.max(1, targetRect.width));
    const sy = Math.max(0.1, originRect.height / Math.max(1, targetRect.height));

    const anim = el.animate(
      [
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
          borderRadius: '999px',
          opacity: 0.72,
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1.015, 1.015)',
          borderRadius: '26px',
          opacity: 1,
          offset: 0.76,
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          borderRadius: '26px',
          opacity: 1,
        },
      ],
      {
        duration: 360,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    anim.onfinish = () => {
      if (!isClosingRef.current) {
        anim.cancel();
        inputRef.current?.focus();
      }
    };
  }, [originRect]);

  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const el = boxRef.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const latestOrigin = getOriginRect() || originRect;

    if (!el || prefersReduced || !latestOrigin) {
      onCloseComplete();
      return;
    }

    const targetRect = el.getBoundingClientRect();
    const dx =
      latestOrigin.left + latestOrigin.width / 2 - (targetRect.left + targetRect.width / 2);
    const dy =
      latestOrigin.top + latestOrigin.height / 2 - (targetRect.top + targetRect.height / 2);
    const sx = Math.max(0.12, latestOrigin.width / Math.max(1, targetRect.width));
    const sy = Math.max(0.1, latestOrigin.height / Math.max(1, targetRect.height));

    const anim = el.animate(
      [
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          borderRadius: '26px',
          opacity: 1,
        },
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
          borderRadius: '999px',
          opacity: 0,
        },
      ],
      {
        duration: 240,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'both',
      }
    );

    anim.onfinish = () => {
      onCloseComplete();
    };
  }, [getOriginRect, onCloseComplete, originRect]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') triggerClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      abortRef.current?.abort();
    };
  }, [triggerClose]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const assistantMsgId = `ai-${Date.now() + 1}`;
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/zynx-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
          languageCode: language.code,
          languageName: language.name,
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || !contentType.includes('text/event-stream')) {
        const rawText = await response.text();
        let parsedError = '';
        try {
          const parsed = JSON.parse(rawText) as { reply?: string; error?: string };
          parsedError = parsed.error || parsed.reply || '';
        } catch {
          parsedError = '';
        }

        const fallbackError =
          response.status === 404 || response.status === 405
            ? 'Zynx AI backend route (/api/zynx-ai) is unreachable on this host (HTTP ' +
              response.status +
              '). Redeploy with the /api/zynx-ai serverless route and GEMINI_API_KEY configured.'
            : 'Zynx AI returned HTTP ' + response.status + '. Please verify GEMINI_API_KEY is configured and try again.';

        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: 'assistant',
            text: parsedError || fallbackError,
            isError: true,
          },
        ]);
        setIsSending(false);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming reader unavailable');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let rawAccumulated = '';
      let bubbleCreated = false;
      let triggeredNav = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const payload = JSON.parse(jsonStr) as {
              delta?: string;
              done?: boolean;
              error?: string;
            };

            if (payload.error) {
              setMessages((prev) => [
                ...prev.filter((m) => m.id !== assistantMsgId),
                {
                  id: assistantMsgId,
                  role: 'assistant',
                  text: payload.error!,
                  isError: true,
                },
              ]);
              setIsSending(false);
              return;
            }

            if (payload.delta) {
              rawAccumulated += payload.delta;
              const { cleanText, navTarget } = parseNavDirective(rawAccumulated);

              if (!bubbleCreated) {
                bubbleCreated = true;
                setIsSending(false);
                setMessages((prev) => [
                  ...prev,
                  {
                    id: assistantMsgId,
                    role: 'assistant',
                    text: cleanText || '...',
                    navTarget,
                  },
                ]);
              } else {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, text: cleanText || '...', navTarget }
                      : m
                  )
                );
              }

              if (navTarget && !triggeredNav) {
                triggeredNav = true;
                onNavigateTarget(navTarget);
              }
            }

            if (payload.done) {
              const { cleanText, navTarget } = parseNavDirective(rawAccumulated);
              if (navTarget && !triggeredNav) {
                triggeredNav = true;
                onNavigateTarget(navTarget);
              }
              if (bubbleCreated) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, text: cleanText, navTarget }
                      : m
                  )
                );
              }
            }
          } catch {
            // Ignore malformed SSE chunk
          }
        }
      }

      if (!bubbleCreated) {
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: 'assistant',
            text: 'I am ready—ask me about ZynxOS apps, Rabbit AI V3.0 Beta, or where to find anything on the portal.',
          },
        ]);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          text: 'Connection to Zynx AI was interrupted. Please try sending your message again.',
          isError: true,
        },
      ]);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-label="Zynx AI Customer Support"
      className="zynx-chat-glass mt-2.5 sm:mt-3 ml-auto w-full max-w-[430px] max-h-[calc(100dvh-96px)] flex flex-col overflow-hidden rounded-[22px] sm:rounded-[26px] pointer-events-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-black/8 dark:border-white/10 px-4 sm:px-5 py-3 sm:py-3.5 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <ZynxLogoEmblem variant="glass" size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display text-sm font-bold text-[#0E1116] dark:text-[#F5F5F7] truncate">
                Zynx AI
              </h3>
              <Sparkles className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300 shrink-0" />
            </div>
            <p className="text-[11px] text-[#667085] dark:text-[#8E8E98] truncate">
              {t('zynxAiSubtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              setIsSending(false);
              setMessages([{ id: 'zynx-welcome', role: 'assistant', text: welcomeText }]);
            }}
            title="Reset conversation"
            aria-label="Reset Zynx AI conversation"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 dark:border-white/12 text-[#475467] hover:text-[#0E1116] hover:bg-black/5 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={triggerClose}
            aria-label="Close Zynx AI support chat"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 dark:border-white/12 text-[#475467] hover:text-[#0E1116] hover:bg-black/5 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Jump Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-black/6 dark:border-white/8 px-3.5 sm:px-4 py-2 text-[11px] shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigateSection('showcase');
            triggerClose();
          }}
          className="rounded-full border border-black/10 dark:border-white/12 px-2.5 py-1 text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
        >
          {t('catApps')}
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigateSection('releases');
            triggerClose();
          }}
          className="rounded-full border border-black/10 dark:border-white/12 px-2.5 py-1 text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
        >
          {t('zynxChipApkLedger')}
        </button>
        <button
          type="button"
          onClick={() => {
            onOpenOtaModal();
            triggerClose();
          }}
          className="rounded-full border border-black/10 dark:border-white/12 px-2.5 py-1 text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
        >
          {t('zynxChipOtaChecker')}
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigateSection('news');
            triggerClose();
          }}
          className="rounded-full border border-black/10 dark:border-white/12 px-2.5 py-1 text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
        >
          {t('navNews')}
        </button>
      </div>

      {/* Messages Feed */}
      <div className="max-h-[min(320px,40dvh)] min-h-[160px] flex-1 overflow-y-auto px-3.5 sm:px-4 py-3.5 sm:py-4 space-y-3">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const navLabel = msg.navTarget ? NAV_LABELS[msg.navTarget] : undefined;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                  isUser
                    ? 'animate-msg-send bg-[#0E1116] text-white dark:bg-[#F5F5F7] dark:text-[#000000] rounded-br-md'
                    : msg.isError
                      ? 'animate-msg-receive border border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200 rounded-bl-md'
                      : 'animate-msg-receive border border-black/10 dark:border-white/12 bg-black/[0.04] dark:bg-white/[0.06] text-[#0E1116] dark:text-[#F5F5F7] rounded-bl-md'
                }`}
              >
                {msg.text}

                {msg.navTarget && navLabel && (
                  <button
                    type="button"
                    onClick={() => onNavigateTarget(msg.navTarget!)}
                    className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-200 hover:bg-cyan-500/20 transition-colors cursor-pointer"
                  >
                    <span>{t('zynxOpenedPrefix')} {navLabel}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex justify-start">
            <div className="animate-msg-receive inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-black/10 dark:border-white/12 bg-black/[0.04] dark:bg-white/[0.06] px-4 py-3">
              <span className="animate-typing-dot-1 h-1.5 w-1.5 rounded-full bg-[#475467] dark:bg-[#B4B4BC]" />
              <span className="animate-typing-dot-2 h-1.5 w-1.5 rounded-full bg-[#475467] dark:bg-[#B4B4BC]" />
              <span className="animate-typing-dot-3 h-1.5 w-1.5 rounded-full bg-[#475467] dark:bg-[#B4B4BC]" />
            </div>
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Starter Prompt Chips */}
      {messages.length <= 2 && !isSending && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2.5">
          {[t('zynxQuick1'), t('zynxQuick2'), t('zynxQuick3'), t('zynxQuick4')].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void sendMessage(q)}
              className="rounded-full border border-black/10 dark:border-white/12 bg-black/[0.025] dark:bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-[#475467] hover:text-[#0E1116] hover:border-black/25 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:border-white/25 active:scale-95 transition-all cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-black/8 dark:border-white/10 px-3.5 py-3"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('zynxAiPlaceholder')}
          aria-label="Message Zynx AI"
          className="w-full rounded-full border border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#0B0B0D] px-4 py-2 text-xs sm:text-sm text-[#0E1116] placeholder:text-[#667085] dark:text-[#F5F5F7] dark:placeholder:text-[#7C7C85] focus:outline-none"
        />

        <button
          type="submit"
          disabled={!input.trim() || isSending}
          aria-label="Send message to Zynx AI"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E1116] text-white hover:bg-[#1F242D] active:scale-90 dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-all duration-150 shrink-0 cursor-pointer disabled:opacity-45"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
};
