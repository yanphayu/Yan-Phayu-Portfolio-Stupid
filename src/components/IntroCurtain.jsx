import { useEffect, useState } from 'react';
import { useTheme } from '../theme.jsx';

const MIN_HOLD_MS = 640;
const MAX_WAIT_MS = 1250;
const REVEAL_MS = 480;

function shouldPlayIntro() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export default function IntroCurtain() {
  const { theme } = useTheme();
  const isLight = theme === 'sapphire';
  const [phase, setPhase] = useState(() => (shouldPlayIntro() ? 'hold' : 'done'));

  // Phase 1: Display geometric YP monogram + metallic shimmer while fonts & portrait finish loading
  useEffect(() => {
    if (phase !== 'hold') return undefined;

    let cancelled = false;
    let startedReveal = false;

    const beginReveal = () => {
      if (cancelled || startedReveal) return;
      startedReveal = true;
      setPhase('revealing');
    };

    const minBeat = new Promise((resolve) => {
      window.setTimeout(resolve, MIN_HOLD_MS);
    });

    const fontsReady =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    const portraitReady = new Promise((resolve) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = resolve;
      img.src = '/portrait.png';
      if (img.complete) resolve();
    });

    const safetyCeiling = window.setTimeout(beginReveal, MAX_WAIT_MS);

    Promise.all([minBeat, fontsReady, portraitReady]).then(() => {
      window.clearTimeout(safetyCeiling);
      beginReveal();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyCeiling);
    };
  }, [phase]);

  // Phase 2: Unmount completely once the veil finishes lifting
  useEffect(() => {
    if (phase !== 'revealing') return undefined;
    const finishTimer = window.setTimeout(() => {
      setPhase('done');
    }, REVEAL_MS);
    return () => window.clearTimeout(finishTimer);
  }, [phase]);

  if (phase === 'done') return null;

  const stop1 = isLight ? '#0a182e' : '#f2f5fb';
  const stop2 = isLight ? '#1f447a' : '#fbf1d8';
  const stop3 = isLight ? '#4f7bb5' : '#f6c85e';
  const accentDot = isLight ? '#14386e' : '#f6c85e';
  const subtleRing = isLight ? 'rgba(24, 56, 104, 0.30)' : 'rgba(244, 214, 148, 0.34)';

  return (
    <div
      className={`intro-monogram${phase === 'revealing' ? ' is-revealing' : ''}`}
      onClick={() => setPhase('done')}
      aria-hidden="true"
    >
      <div className="intro-monogram-veil" />

      <div className="intro-monogram-stage">
        <div className="intro-emblem-wrap">
          <svg
            className="intro-emblem-svg"
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="yp-metal" gradientUnits="userSpaceOnUse" x1="14" y1="14" x2="106" y2="106">
                <stop offset="0%" stopColor={stop1} />
                <stop offset="50%" stopColor={stop2} />
                <stop offset="100%" stopColor={stop3} />
              </linearGradient>
              <radialGradient id="yp-core-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={isLight ? '#4f7bb5' : '#f4c152'} stopOpacity={isLight ? '0.14' : '0.18'} />
                <stop offset="65%" stopColor={isLight ? '#8aaad4' : '#e2e8f4'} stopOpacity="0.04" />
                <stop offset="100%" stopColor={isLight ? '#ffffff' : '#0a0a0e'} stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="60" cy="60" r="52" fill="url(#yp-core-glow)" />

            {/* Outer precision bezel & inner metallic ring */}
            <circle cx="60" cy="60" r="53" stroke={subtleRing} strokeWidth="1" />
            <circle cx="60" cy="60" r="47" stroke="url(#yp-metal)" strokeWidth="1.5" strokeOpacity="0.92" />

            {/* Cardinal diamond ticks */}
            <circle cx="60" cy="7" r="2" fill={accentDot} />
            <circle cx="60" cy="113" r="2" fill={accentDot} />

            {/* Geometric Y */}
            <path
              d="M30 38 L43.5 60 L57 38 M43.5 60 V83"
              stroke="url(#yp-metal)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Geometric P */}
            <path
              d="M64 83 V38 H77.5 C85.4 38 89.5 42.8 89.5 50 C89.5 57.2 85.4 62 77.5 62 H64"
              stroke="url(#yp-metal)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="intro-emblem-shimmer" />
        </div>
      </div>
    </div>
  );
}
