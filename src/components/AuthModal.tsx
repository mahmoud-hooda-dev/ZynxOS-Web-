import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Copy, ExternalLink, Mail, X } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  createAccountWithEmail,
  requestPasswordReset,
  signInWithApplePopup,
  signInWithEmail,
  signInWithGooglePopup,
} from '../firebase';
import { ZynxLogoEmblem } from './ZynxLogoEmblem';

interface AuthModalProps {
  onClose: () => void;
}

interface FormattedAuthError {
  message: string;
  actionType?: 'unauthorized-domain' | 'provider-disabled';
}

function formatAuthError(err: unknown): FormattedAuthError {
  if (!(err instanceof Error)) {
    return { message: 'Authentication could not be completed. Please try again.' };
  }
  const msg = err.message;
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

  if (msg.includes('auth/popup-closed-by-user')) {
    return { message: 'Sign-in window was closed before completing.' };
  }
  if (msg.includes('auth/cancelled-popup-request')) {
    return { message: 'Only one sign-in window can be open at a time. Please try again.' };
  }
  if (msg.includes('auth/popup-blocked')) {
    return {
      message:
        'Popup was blocked by your browser. Please allow popups for this site and try again.',
    };
  }
  if (msg.includes('auth/operation-not-allowed')) {
    return {
      message:
        'This sign-in provider is not yet enabled in Firebase Console (Authentication → Sign-in method). Enable it there to activate it.',
      actionType: 'provider-disabled',
    };
  }
  if (msg.includes('auth/unauthorized-domain')) {
    return {
      message: `Domain "${host}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`,
      actionType: 'unauthorized-domain',
    };
  }
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
    return {
      message:
        'Invalid email or password. Double-check your credentials or reset your password.',
    };
  }
  if (msg.includes('auth/user-not-found')) {
    return { message: 'No ZynxOS account was found for that email address.' };
  }
  if (msg.includes('auth/email-already-in-use')) {
    return { message: 'An account already exists with this email. Try signing in instead.' };
  }
  if (msg.includes('auth/weak-password')) {
    return { message: 'Please choose a stronger password (at least 6 characters).' };
  }
  if (msg.includes('auth/invalid-email')) {
    return { message: 'Please enter a valid email address.' };
  }
  return { message: msg };
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingProvider, setLoadingProvider] = useState<
    null | 'google' | 'apple' | 'email' | 'reset'
  >(null);
  const [errorState, setErrorState] = useState<FormattedAuthError | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleGoogle = async () => {
    setErrorState(null);
    setInfoMsg(null);
    setLoadingProvider('google');
    try {
      const signedUser = await signInWithGooglePopup();
      if (signedUser) onClose();
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleApple = async () => {
    setErrorState(null);
    setInfoMsg(null);
    setLoadingProvider('apple');
    try {
      const signedUser = await signInWithApplePopup();
      if (signedUser) onClose();
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorState(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorState({
        message: 'Please enter both your email address and password.',
      });
      return;
    }

    setLoadingProvider('email');
    try {
      if (mode === 'signup') {
        await createAccountWithEmail(displayName, email, password);
      } else {
        await signInWithEmail(email, password);
      }
      onClose();
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleResetPassword = async () => {
    setErrorState(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorState({
        message: 'Enter your email address above first so we can send a reset link.',
      });
      return;
    }
    setLoadingProvider('reset');
    try {
      await requestPasswordReset(email);
      setInfoMsg('Password reset instructions sent if an account exists for that email.');
    } catch (err) {
      setErrorState(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ZynxOS Account Authentication"
      onClick={onClose}
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 dark:bg-black/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-spring liquid-glass-elevated w-full max-w-[460px] max-h-[90dvh] overflow-y-auto rounded-[22px] sm:rounded-[28px] p-5 sm:p-8 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/8 dark:border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <ZynxLogoEmblem variant="glass" size="md" />
            <div>
              <p className="text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
                ZynxOS Account
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                {mode === 'signin' ? 'Sign In to ZynxOS' : 'Create ZynxOS Account'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 dark:border-white/12 text-[#475467] hover:text-[#0E1116] hover:bg-black/5 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="mt-5 grid grid-cols-2 rounded-full border border-black/10 dark:border-white/12 p-1 bg-black/[0.03] dark:bg-white/[0.03]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorState(null);
              setInfoMsg(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#0E1116] text-white dark:bg-white/16 dark:text-[#F5F5F7]'
                : 'text-[#475467] hover:text-[#0E1116] dark:text-[#9E9EA8] dark:hover:text-white'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorState(null);
              setInfoMsg(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#0E1116] text-white dark:bg-white/16 dark:text-[#F5F5F7]'
                : 'text-[#475467] hover:text-[#0E1116] dark:text-[#9E9EA8] dark:hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={loadingProvider !== null}
            className="w-full flex items-center justify-center gap-3 rounded-full bg-[#0E1116] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1F242D] active:scale-[0.99] dark:bg-[#F5F5F7] dark:text-[#000000] dark:hover:bg-white transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.49a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.5Z"
              />
              <path
                fill="currentColor"
                d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.91.61-2.08.98-3.47.98-2.67 0-4.93-1.8-5.74-4.22H2.85v2.64A10 10 0 0 0 12 22Z"
              />
              <path
                fill="currentColor"
                d="M6.26 13.73a6 6 0 0 1 0-3.46V7.63H2.85a10 10 0 0 0 0 8.74l3.41-2.64Z"
              />
              <path
                fill="currentColor"
                d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 3 14.76 2 12 2a10 10 0 0 0-9.15 5.63l3.41 2.64c.81-2.42 3.07-4.22 5.74-4.22Z"
              />
            </svg>
            <span>
              {loadingProvider === 'google' ? 'Connecting Google...' : 'Continue with Google'}
            </span>
          </button>

          {/* Continue with Apple */}
          <button
            type="button"
            onClick={handleApple}
            disabled={loadingProvider !== null}
            className="liquid-glass w-full flex items-center justify-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-[#0E1116] hover:border-black/25 active:scale-[0.99] dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
              <path d="M16.36 12.76c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.63-1.7-3.19-1.73-1.35-.14-2.65.8-3.34.8-.69 0-1.76-.78-2.9-.76-1.49.02-2.87.87-3.63 2.2-1.56 2.7-.4 6.7 1.11 8.88.74 1.07 1.62 2.27 2.78 2.23 1.12-.05 1.54-.72 2.9-.72 1.35 0 1.73.72 2.9.69 1.2-.02 1.96-1.08 2.69-2.16.85-1.24 1.2-2.44 1.22-2.5-.03-.01-2.4-.92-2.42-3.62ZM14.17 6.32c.61-.74 1.03-1.77.91-2.8-.88.04-1.95.59-2.58 1.33-.56.65-1.06 1.7-.92 2.71.98.08 1.98-.5 2.59-1.24Z" />
            </svg>
            <span>
              {loadingProvider === 'apple' ? 'Connecting Apple...' : 'Continue with Apple'}
            </span>
          </button>

          {/* Continue with Email Trigger */}
          <button
            type="button"
            onClick={() => {
              setShowEmailForm((prev) => !prev);
              setErrorState(null);
            }}
            className="liquid-glass w-full flex items-center justify-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold text-[#0E1116] hover:border-black/25 active:scale-[0.99] dark:text-[#F5F5F7] dark:hover:border-white/25 transition-all duration-200 cursor-pointer"
          >
            <Mail className="h-4 w-4 shrink-0" />
            <span>Continue with Email</span>
          </button>
        </div>

        {/* Expandable Email Form */}
        {showEmailForm && (
          <form
            onSubmit={handleEmailSubmit}
            className="mt-5 space-y-3.5 border-t border-black/8 dark:border-white/10 pt-5"
          >
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-display-name"
                  className="block text-xs font-medium text-[#475467] dark:text-[#B4B4BC] mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="auth-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Mahmoud"
                  className="w-full rounded-2xl border border-black/12 dark:border-white/14 bg-white/80 dark:bg-[#0D0D0F] px-4 py-2.5 text-sm text-[#0E1116] dark:text-[#F5F5F7] focus:outline-none focus:border-black/30 dark:focus:border-white/30"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[#475467] dark:text-[#B4B4BC] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-2xl border border-black/12 dark:border-white/14 bg-white/80 dark:bg-[#0D0D0F] px-4 py-2.5 text-sm text-[#0E1116] dark:text-[#F5F5F7] focus:outline-none focus:border-black/30 dark:focus:border-white/30"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[#475467] dark:text-[#B4B4BC]"
                >
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    disabled={loadingProvider !== null}
                    className="text-xs font-medium text-[#475467] hover:text-[#0E1116] dark:text-[#9E9EA8] dark:hover:text-white cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-2xl border border-black/12 dark:border-white/14 bg-white/80 dark:bg-[#0D0D0F] px-4 py-2.5 text-sm text-[#0E1116] dark:text-[#F5F5F7] focus:outline-none focus:border-black/30 dark:focus:border-white/30"
              />
            </div>

            <button
              type="submit"
              disabled={loadingProvider !== null}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0E1116] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-all duration-200 cursor-pointer disabled:opacity-60"
            >
              <span>
                {loadingProvider === 'email'
                  ? mode === 'signup'
                    ? 'Creating Account...'
                    : 'Signing In...'
                  : mode === 'signup'
                    ? 'Create Account with Email'
                    : 'Log In with Email'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {errorState && (
          <div
            role="alert"
            className="mt-4 space-y-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
          >
            <p>{errorState.message}</p>

            {errorState.actionType === 'unauthorized-domain' && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.hostname);
                      setCopiedDomain(true);
                      setTimeout(() => setCopiedDomain(false), 1800);
                    } catch {
                      // Ignore clipboard denial
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 px-2.5 py-1 text-[11px] font-semibold hover:bg-amber-500/15 cursor-pointer"
                >
                  {copiedDomain ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedDomain ? 'Domain Copied' : `Copy ${window.location.hostname}`}</span>
                </button>
                <a
                  href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold hover:bg-amber-500/30"
                >
                  <span>Authorize in Firebase</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {errorState.actionType === 'provider-disabled' && (
              <div className="pt-1">
                <a
                  href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold hover:bg-amber-500/30"
                >
                  <span>Enable Provider in Firebase Console</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        )}

        {infoMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs leading-relaxed text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
