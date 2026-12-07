'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAt: string;
}

const CONSENT_COOKIE = 'atelier_cookie_consent';
const OPTIONAL_COOKIES = ['atelier_last_subject', 'atelier_pyq_marks'];
const SIX_MONTHS_SECONDS = 60 * 60 * 24 * 180;

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export default function CookieConsentBanner() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [preferences, setPreferences] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const raw = readCookie(CONSENT_COOKIE);
    if (!raw) {
      setIsOpen(true);
    } else {
      try {
        const parsed = JSON.parse(raw) as CookieConsentState;
        setPreferences(Boolean(parsed.preferences));
        setAnalytics(Boolean(parsed.analytics));
      } catch {
        setIsOpen(true);
      }
    }
    setMounted(true);
  }, []);

  const persistConsent = (nextPrefs: boolean, nextAnalytics: boolean) => {
    const payload: CookieConsentState = {
      essential: true,
      preferences: nextPrefs,
      analytics: nextAnalytics,
      decidedAt: new Date().toISOString(),
    };

    writeCookie(
      CONSENT_COOKIE,
      JSON.stringify(payload),
      SIX_MONTHS_SECONDS
    );

    // Enforce user choice immediately: remove study preference cookies if disabled
    if (!nextPrefs) {
      OPTIONAL_COOKIES.forEach(deleteCookie);
    }

    setPreferences(nextPrefs);
    setAnalytics(nextAnalytics);
    setShowCustomize(false);
    setIsOpen(false);
  };

  if (!mounted) return null;

  return (
    <>
      {/* Optional discrete re-open pill once user has already chosen */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Cookie settings"
          className="fixed bottom-4 right-4 z-40 rounded-full border border-[#2E2D2B] bg-[#141413]/95 px-3 py-1.5 text-[11px] font-medium text-[#B4B2AC] shadow-lg backdrop-blur transition-colors hover:border-[#4A4845] hover:text-[#FAF9F5]"
        >
          Cookie settings
        </button>
      )}

      {/* Claude-style Bottom-Right Floating Cookie Card */}
      {isOpen && (
        <aside
             role="dialog"
             aria-labelledby="cookie-settings-title"
             style={{ maxWidth: '400px' }}
            className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl border border-[#2E2D2B] bg-[#141413] p-6 text-[#FAF9F5] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
          <h2
            id="cookie-settings-title"
            className="font-serif text-[22px] font-normal leading-tight tracking-[-0.01em] text-[#FAF9F5]"
            style={{
              fontFamily:
                'Georgia, "Times New Roman", Times, ui-serif, serif',
            }}
          >
            Cookie settings
          </h2>

          <p className="mt-3 text-[13px] leading-[1.55] text-[#B4B2AC]">
            We use cookies to deliver and improve our services, analyze site
            usage, and if you agree, to customize or personalize your
            experience and market our services to you. You can read our Cookie
            Policy{' '}
            <Link
              href="/#overview"
              onClick={() => setShowCustomize(true)}
              className="text-[#D4D2CC] underline decoration-[#6E6C66] underline-offset-2 transition-colors hover:text-[#FAF9F5]"
            >
              here
            </Link>
            .
          </p>

          {/* Expandable Granular Preferences */}
          {showCustomize && (
            <div className="mt-4 space-y-2.5 rounded-xl border border-[#2A2927] bg-[#1B1A19] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-[#FAF9F5]">
                    Strictly Necessary
                  </p>
                  <p className="text-[11px] text-[#8E8C86]">
                    Authentication session &amp; admin security
                  </p>
                </div>
                <span className="rounded-md bg-[#282725] px-2 py-0.5 font-mono text-[10px] text-[#B4B2AC]">
                  Always on
                </span>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#2A2927] pt-2.5">
                <div>
                  <p className="font-medium text-[#FAF9F5]">
                    Study Preferences
                  </p>
                  <p className="text-[11px] text-[#8E8C86]">
                    Remembers last opened subject &amp; PYQ filters
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences}
                  onChange={(e) => setPreferences(e.target.checked)}
                  className="h-4 w-4 accent-[#FAF9F5]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#2A2927] pt-2.5">
                <div>
                  <p className="font-medium text-[#FAF9F5]">Usage Analytics</p>
                  <p className="text-[11px] text-[#8E8C86]">
                    Anonymous page performance metrics
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="h-4 w-4 accent-[#FAF9F5]"
                />
              </label>

              <button
                type="button"
                onClick={() => persistConsent(preferences, analytics)}
                className="mt-1 w-full rounded-lg border border-[#3A3936] bg-[#262523] py-2 text-xs font-medium text-[#FAF9F5] transition-colors hover:bg-[#302F2C]"
              >
                Save my choices
              </button>
            </div>
          )}

          {/* Action Buttons matching Claude's exact layout */}
          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={() => setShowCustomize((prev) => !prev)}
              className="w-full rounded-lg border border-[#343330] bg-[#21201E] px-4 py-2.5 text-[13px] font-medium text-[#FAF9F5] transition-colors hover:border-[#4A4844] hover:bg-[#2A2926]"
            >
              Customize cookie settings
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => persistConsent(false, false)}
                className="rounded-lg border border-[#343330] bg-[#21201E] px-3 py-2.5 text-[13px] font-medium text-[#FAF9F5] transition-colors hover:border-[#4A4844] hover:bg-[#2A2926]"
              >
                Reject all cookies
              </button>

              <button
                type="button"
                onClick={() => persistConsent(true, true)}
                className="rounded-lg bg-[#FAF9F5] px-3 py-2.5 text-[13px] font-medium text-[#141413] transition-opacity hover:opacity-90"
              >
                Accept all cookies
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}