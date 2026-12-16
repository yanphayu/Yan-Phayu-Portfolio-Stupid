import { memo } from 'react';
import { SKILL_GLYPH_MAP } from '../data/skillGlyphs.js';

function renderLang(v, g, d, ft) {
  switch (v) {
    case 0: // c-arc
      return (
        <g stroke={g} strokeWidth="1.5" strokeLinecap="round">
          <path d="M77 28 A24 24 0 1 0 77 62" strokeOpacity="0.92" />
          <path d="M70 35 A15 15 0 1 0 70 55" strokeWidth="1" strokeOpacity="0.48" />
          <circle cx="62" cy="45" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 1: // cpp-plus
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinecap="round">
          <path d="M58 29 A21 21 0 1 0 58 61" strokeOpacity="0.92" />
          <line x1="65" y1="45" x2="77" y2="45" strokeOpacity="0.9" />
          <line x1="71" y1="39" x2="71" y2="51" strokeOpacity="0.9" />
          <line x1="82" y1="45" x2="94" y2="45" strokeOpacity="0.9" />
          <line x1="88" y1="39" x2="88" y2="51" strokeOpacity="0.9" />
        </g>
      );
    case 2: // cup (Java)
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <path d="M53 16 C49 22, 57 26, 53 32" strokeOpacity="0.72" />
          <path d="M64 14 C60 20, 68 24, 64 31" strokeOpacity="0.92" />
          <path d="M38 38 H74 V54 C74 62, 66 67, 56 67 C46 67, 38 62, 38 54 Z" strokeOpacity="0.92" />
          <path d="M74 42 H81 C85 42, 87 45, 87 49 C87 53, 85 56, 81 56 H74" strokeOpacity="0.75" />
          <line x1="34" y1="73" x2="82" y2="73" strokeOpacity="0.58" />
        </g>
      );
    case 3: // wave (Python)
      return (
        <g stroke={g} strokeWidth="1.25">
          <path d="M22 36 C38 18, 52 54, 68 36 S92 22, 98 38" strokeOpacity="0.92" />
          <path d="M22 50 C38 32, 52 68, 68 50 S92 36, 98 52" strokeOpacity="0.55" />
          <circle cx="60" cy="45" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 4: // spark (JS)
      return (
        <g stroke={g} strokeWidth="1.25">
          <path d="M60 14 L67 38 L91 45 L67 52 L60 76 L53 52 L29 45 L53 38 Z" strokeOpacity="0.9" />
          <circle cx="60" cy="45" r="22" strokeWidth="0.85" strokeDasharray="3 4" strokeOpacity="0.45" />
          <circle cx="60" cy="45" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 5: // ts-badge
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <rect x="30" y="18" width="60" height="54" rx="6" strokeOpacity="0.82" />
          <line x1="40" y1="34" x2="58" y2="34" />
          <line x1="49" y1="34" x2="49" y2="58" />
          <path d="M77 37 C74 34, 65 34, 65 40 C65 46, 78 46, 78 53 C78 59, 68 59, 64 56" />
        </g>
      );
    case 6: // rust-gear
      return (
        <g stroke={g} strokeWidth="1.25">
          <circle cx="60" cy="45" r="22" strokeOpacity="0.88" />
          <circle cx="60" cy="45" r="10" strokeOpacity="0.65" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="60" y1="16" x2="60" y2="23" transform={`rotate(${a} 60 45)`} strokeWidth="2.2" strokeLinecap="round" />
          ))}
          <circle cx="60" cy="45" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 7: // go-bolt
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round">
          <line x1="22" y1="34" x2="44" y2="34" strokeOpacity="0.55" />
          <line x1="18" y1="45" x2="40" y2="45" strokeOpacity="0.85" />
          <line x1="24" y1="56" x2="44" y2="56" strokeOpacity="0.55" />
          <circle cx="68" cy="45" r="20" strokeOpacity="0.92" />
          <path d="M68 45 H88" strokeOpacity="0.92" />
          <circle cx="68" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    case 8: // swift-wing
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M28 56 C46 58, 72 48, 88 22 C84 44, 72 64, 44 68 C34 69, 26 62, 28 56 Z" fill={ft} />
          <path d="M36 32 C50 40, 64 46, 82 54" strokeOpacity="0.72" />
          <circle cx="84" cy="26" r="2.5" fill={d} stroke="none" />
        </g>
      );
    case 9: // kotlin-kite
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="34,20 86,20 60,45 86,70 34,70" strokeOpacity="0.92" />
          <line x1="34" y1="70" x2="86" y2="20" strokeOpacity="0.6" />
          <line x1="34" y1="45" x2="60" y2="20" strokeOpacity="0.55" />
          <circle cx="60" cy="45" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 10: // ruby-gem
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinejoin="round">
          <polygon points="40,22 80,22 92,38 60,72 28,38" strokeOpacity="0.92" />
          <line x1="28" y1="38" x2="92" y2="38" strokeOpacity="0.65" />
          <polyline points="40,22 48,38 60,72 72,38 80,22" strokeOpacity="0.55" />
          <circle cx="60" cy="38" r="2.5" fill={d} stroke="none" />
        </g>
      );
    case 11: // csharp-hash
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinecap="round">
          <path d="M56 28 A21 21 0 1 0 56 62" />
          <line x1="68" y1="32" x2="64" y2="58" />
          <line x1="80" y1="32" x2="76" y2="58" />
          <line x1="60" y1="40" x2="86" y2="40" />
          <line x1="58" y1="50" x2="84" y2="50" />
        </g>
      );
    case 12: // dart-arrow
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="30,45 64,20 90,45 64,70" strokeOpacity="0.9" />
          <polyline points="44,45 64,30 84,45" strokeOpacity="0.55" />
          <line x1="30" y1="45" x2="90" y2="45" strokeOpacity="0.45" />
          <circle cx="64" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    case 13: // lua-moon
      return (
        <g stroke={g} strokeWidth="1.3">
          <circle cx="56" cy="48" r="24" strokeOpacity="0.9" />
          <circle cx="65" cy="38" r="6" fill={ft} />
          <circle cx="86" cy="24" r="4" fill={d} stroke="none" />
        </g>
      );
    case 14: // shell-prompt
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <rect x="26" y="20" width="68" height="50" rx="6" strokeOpacity="0.78" />
          <polyline points="38,37 48,45 38,53" />
          <line x1="54" y1="53" x2="74" y2="53" />
          <circle cx="82" cy="31" r="2.2" fill={d} stroke="none" />
        </g>
      );
    case 15: // binary-bits
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round">
          <rect x="34" y="24" width="12" height="18" rx="6" />
          <line x1="60" y1="24" x2="60" y2="42" />
          <rect x="74" y="24" width="12" height="18" rx="6" />
          <line x1="40" y1="50" x2="40" y2="68" />
          <rect x="54" y="50" width="12" height="18" rx="6" fill={ft} />
          <line x1="80" y1="50" x2="80" y2="68" />
        </g>
      );
    case 16: // cpu-chip
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="40" y="25" width="40" height="40" rx="3" strokeOpacity="0.92" />
          <rect x="49" y="34" width="22" height="22" fill={ft} strokeOpacity="0.65" />
          {[33, 45, 57].map((p) => (
            <g key={p} strokeOpacity="0.7">
              <line x1="30" y1={p} x2="40" y2={p} />
              <line x1="80" y1={p} x2="90" y2={p} />
            </g>
          ))}
          {[48, 60, 72].map((p) => (
            <g key={p} strokeOpacity="0.7">
              <line x1={p} y1="15" x2={p} y2="25" />
              <line x1={p} y1="65" x2={p} y2="75" />
            </g>
          ))}
        </g>
      );
    case 17: // memory-ram
      return (
        <g stroke={g} strokeWidth="1.25">
          <rect x="24" y="30" width="72" height="30" rx="3" />
          {[34, 52, 70].map((x) => (
            <rect key={x} x={x} y="37" width="12" height="16" fill={ft} strokeOpacity="0.82" />
          ))}
          {[32, 42, 52, 68, 78, 88].map((x) => (
            <line key={x} x1={x} y1="60" x2={x} y2="68" strokeOpacity="0.7" />
          ))}
        </g>
      );
    case 18: // pointer-ref
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="34" cy="45" r="10" />
          <line x1="44" y1="45" x2="84" y2="45" />
          <polyline points="74,35 84,45 74,55" />
          <circle cx="34" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    default: // algo-tree
      return (
        <g stroke={g} strokeWidth="1.2">
          <line x1="60" y1="22" x2="36" y2="46" strokeOpacity="0.7" />
          <line x1="60" y1="22" x2="84" y2="46" strokeOpacity="0.7" />
          <line x1="36" y1="46" x2="26" y2="68" strokeOpacity="0.6" />
          <line x1="36" y1="46" x2="48" y2="68" strokeOpacity="0.6" />
          <line x1="84" y1="46" x2="72" y2="68" strokeOpacity="0.6" />
          <line x1="84" y1="46" x2="94" y2="68" strokeOpacity="0.6" />
          {[[60, 22, 4], [36, 46, 3.4], [84, 46, 3.4], [26, 68, 2.8], [48, 68, 2.8], [72, 68, 2.8], [94, 68, 2.8]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={d} stroke="none" />
          ))}
        </g>
      );
  }
}

function renderFe(v, g, d, ft) {
  switch (v) {
    case 0: // layers (HTML5)
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="60,18 90,32 60,46 30,32" strokeOpacity="0.92" />
          <polyline points="30,45 60,59 90,45" strokeOpacity="0.68" />
          <polyline points="30,58 60,72 90,58" strokeOpacity="0.44" />
        </g>
      );
    case 1: // grid (CSS3)
      return (
        <g stroke={g} strokeWidth="1.1">
          <rect x="30" y="19" width="60" height="52" strokeOpacity="0.72" />
          <line x1="50" y1="19" x2="50" y2="71" strokeOpacity="0.42" />
          <line x1="70" y1="19" x2="70" y2="71" strokeOpacity="0.42" />
          <line x1="30" y1="36" x2="90" y2="36" strokeOpacity="0.42" />
          <line x1="30" y1="54" x2="90" y2="54" strokeOpacity="0.42" />
          <rect x="50" y="36" width="20" height="18" fill={ft} strokeOpacity="0.95" />
        </g>
      );
    case 2: // columns (Bootstrap)
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="26" y="20" width="68" height="50" rx="4" strokeOpacity="0.62" />
          <rect x="33" y="28" width="16" height="34" rx="2" strokeOpacity="0.88" />
          <rect x="52" y="28" width="16" height="34" rx="2" fill={ft} strokeOpacity="0.94" />
          <rect x="71" y="28" width="16" height="34" rx="2" strokeOpacity="0.88" />
        </g>
      );
    case 3: // orbit (React)
      return (
        <g stroke={g} strokeWidth="1.15">
          <ellipse cx="60" cy="45" rx="30" ry="12" strokeOpacity="0.78" />
          <ellipse cx="60" cy="45" rx="30" ry="12" transform="rotate(60 60 45)" strokeOpacity="0.68" />
          <ellipse cx="60" cy="45" rx="30" ry="12" transform="rotate(120 60 45)" strokeOpacity="0.68" />
          <circle cx="60" cy="45" r="4" fill={d} stroke="none" />
        </g>
      );
    case 4: // chevron (Vue)
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="28,22 60,72 92,22" strokeOpacity="0.92" />
          <polyline points="41,22 60,52 79,22" strokeOpacity="0.68" />
          <circle cx="60" cy="30" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 5: // tailwind-breeze
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinecap="round">
          <path d="M28 40 C34 26, 48 26, 56 36 C64 46, 78 46, 86 32" />
          <path d="M34 56 C40 42, 54 42, 62 52 C70 62, 84 62, 92 48" strokeOpacity="0.72" />
        </g>
      );
    case 6: // svelte-flame
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M74 24 C64 16, 46 22, 42 36 C38 48, 52 54, 62 50 C70 47, 76 54, 72 64 C68 74, 48 76, 40 66" />
          <circle cx="60" cy="45" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 7: // angular-shield
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="60,15 88,26 82,60 60,74 38,60 32,26" strokeOpacity="0.88" />
          <polyline points="46,58 60,28 74,58" />
          <line x1="51" y1="49" x2="69" y2="49" />
        </g>
      );
    case 8: // nextjs-tri
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="60" cy="45" r="27" strokeOpacity="0.78" />
          <polyline points="46,60 46,30 78,64" />
          <line x1="72" y1="30" x2="72" y2="48" />
        </g>
      );
    case 9: // vite-bolt
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinejoin="round">
          <polygon points="65,14 38,48 58,48 53,76 82,42 62,42" fill={ft} />
          <circle cx="60" cy="45" r="28" strokeWidth="0.85" strokeOpacity="0.34" />
        </g>
      );
    case 10: // sass-curl
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round">
          <path d="M36 62 C36 38, 62 20, 78 28 C90 34, 82 50, 66 50 C52 50, 48 64, 60 68 C70 71, 82 64, 84 56" />
          <circle cx="66" cy="50" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 11: // browser-win
      return (
        <g stroke={g} strokeWidth="1.25">
          <rect x="24" y="20" width="72" height="50" rx="5" />
          <line x1="24" y1="32" x2="96" y2="32" strokeOpacity="0.55" />
          <circle cx="33" cy="26" r="1.8" fill={d} stroke="none" />
          <circle cx="40" cy="26" r="1.8" fill={d} fillOpacity="0.55" stroke="none" />
          <rect x="33" y="40" width="24" height="22" rx="2" fill={ft} />
          <line x1="65" y1="45" x2="86" y2="45" strokeOpacity="0.72" />
          <line x1="65" y1="54" x2="80" y2="54" strokeOpacity="0.5" />
        </g>
      );
    case 12: // responsive-dev
      return (
        <g stroke={g} strokeWidth="1.25">
          <rect x="24" y="22" width="52" height="38" rx="4" />
          <line x1="38" y1="68" x2="62" y2="68" strokeLinecap="round" />
          <line x1="50" y1="60" x2="50" y2="68" />
          <rect x="70" y="34" width="24" height="36" rx="4" fill={ft} />
          <circle cx="82" cy="64" r="1.6" fill={d} stroke="none" />
        </g>
      );
    case 13: // palette-ui
      return (
        <g stroke={g} strokeWidth="1.25">
          <path d="M60 18 C38 18, 28 32, 28 46 C28 60, 40 72, 56 72 C64 72, 66 66, 63 61 C60 56, 64 52, 70 52 H78 C86 52, 92 46, 92 38 C92 26, 78 18, 60 18 Z" />
          <circle cx="44" cy="40" r="3" fill={d} stroke="none" />
          <circle cx="56" cy="30" r="3" fill={d} stroke="none" />
          <circle cx="72" cy="32" r="3" fill={d} stroke="none" />
        </g>
      );
    case 14: // pen-vector
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="60,16 78,52 60,72 42,52" />
          <line x1="60" y1="16" x2="60" y2="46" strokeOpacity="0.72" />
          <circle cx="60" cy="48" r="3.4" fill={d} stroke="none" />
          <line x1="46" y1="74" x2="74" y2="74" strokeOpacity="0.65" />
        </g>
      );
    case 15: // figma-nodes
      return (
        <g stroke={g} strokeWidth="1.25">
          <rect x="44" y="16" width="16" height="19" rx="8" />
          <rect x="60" y="16" width="16" height="19" rx="8" fill={ft} />
          <rect x="44" y="35" width="16" height="19" rx="8" />
          <circle cx="68" cy="44.5" r="9.5" />
          <rect x="44" y="54" width="16" height="19" rx="8" />
        </g>
      );
    case 16: // motion-curve
      return (
        <g stroke={g} strokeWidth="1.25">
          <path d="M26 66 C48 66, 72 24, 94 24" strokeWidth="1.5" />
          <line x1="26" y1="66" x2="54" y2="66" strokeOpacity="0.5" strokeDasharray="2 3" />
          <line x1="66" y1="24" x2="94" y2="24" strokeOpacity="0.5" strokeDasharray="2 3" />
          <circle cx="26" cy="66" r="3.2" fill={d} stroke="none" />
          <circle cx="94" cy="24" r="3.2" fill={d} stroke="none" />
          <circle cx="54" cy="66" r="2.5" />
          <circle cx="66" cy="24" r="2.5" />
        </g>
      );
    case 17: // type-serif
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="36,68 60,20 84,68" />
          <line x1="45" y1="52" x2="75" y2="52" />
          <line x1="28" y1="68" x2="44" y2="68" />
          <line x1="76" y1="68" x2="92" y2="68" />
        </g>
      );
    case 18: // layout-split
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="26" y="20" width="68" height="50" rx="4" />
          <line x1="50" y1="20" x2="50" y2="70" />
          <line x1="50" y1="45" x2="94" y2="45" />
          <rect x="55" y="25" width="34" height="15" rx="2" fill={ft} stroke="none" />
        </g>
      );
    default: // a11y-ring
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <circle cx="60" cy="45" r="27" strokeOpacity="0.7" />
          <circle cx="60" cy="30" r="4" fill={d} stroke="none" />
          <line x1="42" y1="41" x2="78" y2="41" />
          <polyline points="50,62 60,42 70,62" />
        </g>
      );
  }
}

function renderBe(v, g, d, ft) {
  switch (v) {
    case 0: // brackets (PHP)
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="44,24 28,45 44,66" strokeOpacity="0.9" />
          <polyline points="76,24 92,45 76,66" strokeOpacity="0.9" />
          <line x1="65" y1="22" x2="55" y2="68" strokeOpacity="0.65" />
        </g>
      );
    case 1: // cube (Laravel)
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="60,16 86,30 86,60 60,74 34,60 34,30" strokeOpacity="0.88" />
          <polyline points="34,30 60,44 86,30" strokeOpacity="0.65" />
          <line x1="60" y1="44" x2="60" y2="74" strokeOpacity="0.65" />
          <circle cx="60" cy="44" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 2: // node-hex
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="60,15 86,30 86,60 60,75 34,60 34,30" />
          <polygon points="60,26 76,35 76,55 60,64 44,55 44,35" fill={ft} strokeOpacity="0.65" />
          <circle cx="60" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    case 3: // express-route
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <line x1="24" y1="45" x2="48" y2="45" />
          <path d="M48 45 C58 45, 58 28, 72 28 H94" />
          <path d="M48 45 C58 45, 58 62, 72 62 H94" strokeOpacity="0.68" />
          <circle cx="48" cy="45" r="3.4" fill={d} stroke="none" />
          <circle cx="94" cy="28" r="2.8" fill={d} stroke="none" />
          <circle cx="94" cy="62" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 4: // django-arch
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round">
          <path d="M36 68 V42 A24 24 0 0 1 84 42 V68" />
          <path d="M48 68 V44 A12 12 0 0 1 72 44 V68" fill={ft} strokeOpacity="0.72" />
          <circle cx="60" cy="38" r="2.5" fill={d} stroke="none" />
        </g>
      );
    case 5: // spring-leaf
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <path d="M32 64 C32 34, 56 18, 86 20 C84 52, 66 70, 32 64 Z" fill={ft} />
          <path d="M32 64 C48 50, 64 38, 80 26" />
          <circle cx="72" cy="34" r="2.5" fill={d} stroke="none" />
        </g>
      );
    case 6: // graphql-hex
      return (
        <g stroke={g} strokeWidth="1.15">
          <polygon points="60,16 85,30 85,60 60,74 35,60 35,30" strokeOpacity="0.75" />
          <polygon points="60,16 85,60 35,60" strokeOpacity="0.92" />
          {[[60, 16], [85, 30], [85, 60], [60, 74], [35, 60], [35, 30]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3" fill={d} stroke="none" />
          ))}
        </g>
      );
    case 7: // rest-bridge
      return (
        <g stroke={g} strokeWidth="1.25">
          <circle cx="32" cy="45" r="8" />
          <circle cx="88" cy="45" r="8" />
          <path d="M40 42 Q60 22 80 42" />
          <path d="M40 48 Q60 68 80 48" strokeOpacity="0.52" />
          <circle cx="60" cy="32" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 8: // webhook-hook
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <circle cx="60" cy="28" r="9" />
          <circle cx="40" cy="60" r="9" />
          <circle cx="80" cy="60" r="9" />
          <line x1="60" y1="37" x2="46" y2="53" />
          <line x1="49" y1="60" x2="71" y2="60" />
          <circle cx="60" cy="28" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 9: // socket-pulse
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20,45 40,45 48,26 58,64 68,32 76,45 100,45" />
          <circle cx="48" cy="26" r="2.6" fill={d} stroke="none" />
          <circle cx="68" cy="32" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 10: // auth-key
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="42" cy="45" r="13" fill={ft} />
          <line x1="55" y1="45" x2="90" y2="45" />
          <line x1="78" y1="45" x2="78" y2="55" />
          <line x1="88" y1="45" x2="88" y2="53" />
          <circle cx="42" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    case 11: // jwt-seal
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          {[0, 36, 72, 108, 144].map((a) => (
            <line key={a} x1="60" y1="18" x2="60" y2="72" transform={`rotate(${a} 60 45)`} strokeOpacity={a % 72 === 0 ? 0.92 : 0.48} />
          ))}
          <circle cx="60" cy="45" r="6" fill={d} stroke="none" />
        </g>
      );
    case 12: // queue-flow
      return (
        <g stroke={g} strokeWidth="1.25">
          {[26, 46, 66].map((x, i) => (
            <rect key={x} x={x} y="30" width="14" height="30" rx="3" fill={i === 2 ? ft : 'none'} />
          ))}
          <line x1="84" y1="45" x2="98" y2="45" strokeLinecap="round" />
          <polyline points="92,39 98,45 92,51" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 13: // cron-clock
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <circle cx="60" cy="45" r="24" />
          <line x1="60" y1="45" x2="60" y2="30" />
          <line x1="60" y1="45" x2="73" y2="51" />
          <circle cx="60" cy="45" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 14: // micro-mesh
      return (
        <g stroke={g} strokeWidth="1.2">
          {[[36, 28], [84, 28], [36, 62], [84, 62]].map(([x, y], i) => (
            <g key={i}>
              <rect x={x - 10} y={y - 8} width="20" height="16" rx="3" fill={i === 0 ? ft : 'none'} />
              <line x1="60" y1="45" x2={x} y2={y} strokeOpacity="0.48" />
            </g>
          ))}
          <circle cx="60" cy="45" r="4" fill={d} stroke="none" />
        </g>
      );
    case 15: // cache-flash
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinejoin="round">
          <polygon points="62,18 42,48 58,48 54,72 78,42 62,42" fill={ft} />
          <path d="M30 28 A34 34 0 0 1 88 26" strokeOpacity="0.45" strokeDasharray="3 4" />
          <path d="M90 62 A34 34 0 0 1 32 64" strokeOpacity="0.45" strokeDasharray="3 4" />
        </g>
      );
    case 16: // proxy-gate
      return (
        <g stroke={g} strokeWidth="1.25">
          <line x1="60" y1="16" x2="60" y2="74" strokeDasharray="4 4" strokeOpacity="0.65" />
          <rect x="26" y="34" width="22" height="22" rx="3" />
          <rect x="72" y="34" width="22" height="22" rx="3" fill={ft} />
          <line x1="48" y1="45" x2="72" y2="45" />
          <circle cx="60" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    case 17: // mail-plane
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="24,44 92,22 72,68 56,50" fill={ft} />
          <line x1="92" y1="22" x2="56" y2="50" />
        </g>
      );
    case 18: // pdf-doc
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinejoin="round">
          <path d="M40 18 H70 L82 30 V72 H40 Z" />
          <polyline points="70,18 70,30 82,30" strokeOpacity="0.68" />
          <line x1="48" y1="44" x2="72" y2="44" strokeOpacity="0.72" />
          <line x1="48" y1="54" x2="68" y2="54" strokeOpacity="0.52" />
          <line x1="48" y1="62" x2="60" y2="62" strokeOpacity="0.38" />
        </g>
      );
    default: // upload-cloud
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 60 H82 C89 60 93 55 93 49 C93 43 88 38 82 38 C80 27 71 20 60 20 C49 20 41 27 39 37 C32 38 27 43 27 49 C27 55 31 60 36 60 Z" />
          <line x1="60" y1="54" x2="60" y2="34" />
          <polyline points="52,42 60,34 68,42" />
        </g>
      );
  }
}

function renderDb(v, g, d, ft) {
  switch (v) {
    case 0: // stack (MySQL)
      return (
        <g stroke={g} strokeWidth="1.2">
          <ellipse cx="60" cy="26" rx="26" ry="9" strokeOpacity="0.92" />
          <path d="M34 26 V45 C34 50, 86 50, 86 45 V26" strokeOpacity="0.68" />
          <path d="M34 45 V64 C34 69, 86 69, 86 64 V45" strokeOpacity="0.48" />
        </g>
      );
    case 1: // vault (PostgreSQL)
      return (
        <g stroke={g} strokeWidth="1.2">
          <ellipse cx="60" cy="24" rx="24" ry="8" strokeOpacity="0.92" />
          <path d="M36 24 V60 C36 65, 84 65, 84 60 V24" strokeOpacity="0.72" />
          <path d="M36 42 C36 47, 84 47, 84 42" strokeOpacity="0.5" />
          <polygon points="60,34 69,43 60,52 51,43" fill={ft} strokeOpacity="0.94" />
          <circle cx="60" cy="43" r="2" fill={d} stroke="none" />
        </g>
      );
    case 2: // sqlite-feather
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <path d="M38 72 C42 46, 58 26, 86 18 C78 46, 62 62, 38 72 Z" fill={ft} />
          <path d="M38 72 L78 26" />
        </g>
      );
    case 3: // mongo-leaf
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <path d="M60 16 C74 30, 76 52, 60 68 C44 52, 46 30, 60 16 Z" fill={ft} />
          <line x1="60" y1="22" x2="60" y2="75" />
        </g>
      );
    case 4: // redis-cube
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="60,18 88,30 60,42 32,30" fill={ft} />
          <polyline points="32,42 60,54 88,42" />
          <polyline points="32,54 60,66 88,54" strokeOpacity="0.65" />
          <circle cx="60" cy="30" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 5: // table-schema
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="26" y="20" width="68" height="50" rx="4" />
          <line x1="26" y1="34" x2="94" y2="34" />
          <line x1="54" y1="34" x2="54" y2="70" strokeOpacity="0.6" />
          <line x1="26" y1="52" x2="94" y2="52" strokeOpacity="0.45" />
          <rect x="26" y="20" width="68" height="14" rx="4" fill={ft} stroke="none" />
        </g>
      );
    case 6: // query-lens
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round">
          <circle cx="53" cy="40" r="18" fill={ft} />
          <line x1="66" y1="53" x2="84" y2="70" strokeWidth="2.2" />
          <circle cx="53" cy="40" r="3" fill={d} stroke="none" />
        </g>
      );
    case 7: // index-btree
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="44" y="18" width="32" height="14" rx="3" fill={ft} />
          <rect x="22" y="56" width="24" height="14" rx="3" />
          <rect x="50" y="56" width="22" height="14" rx="3" />
          <rect x="76" y="56" width="22" height="14" rx="3" />
          <line x1="52" y1="32" x2="34" y2="56" strokeOpacity="0.65" />
          <line x1="60" y1="32" x2="61" y2="56" strokeOpacity="0.65" />
          <line x1="68" y1="32" x2="87" y2="56" strokeOpacity="0.65" />
        </g>
      );
    case 8: // chart-bar
      return (
        <g stroke={g} strokeWidth="1.3">
          <line x1="26" y1="68" x2="94" y2="68" strokeOpacity="0.55" />
          <rect x="32" y="46" width="12" height="22" />
          <rect x="54" y="34" width="12" height="34" fill={ft} />
          <rect x="76" y="22" width="12" height="46" />
        </g>
      );
    case 9: // chart-line
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="24,62 44,44 60,52 78,28 94,34" />
          <line x1="24" y1="70" x2="94" y2="70" strokeOpacity="0.4" />
          <circle cx="78" cy="28" r="3" fill={d} stroke="none" />
        </g>
      );
    case 10: // chart-pie
      return (
        <g stroke={g} strokeWidth="1.3">
          <circle cx="60" cy="45" r="24" />
          <path d="M60 45 L60 21 A24 24 0 0 1 84 45 Z" fill={ft} />
          <line x1="60" y1="45" x2="42" y2="62" strokeOpacity="0.6" />
        </g>
      );
    case 11: // pipeline-etl
      return (
        <g stroke={g} strokeWidth="1.25">
          <circle cx="28" cy="45" r="9" />
          <rect x="50" y="35" width="20" height="20" rx="3" fill={ft} />
          <polygon points="84,35 98,45 84,55" />
          <line x1="37" y1="45" x2="50" y2="45" />
          <line x1="70" y1="45" x2="84" y2="45" />
        </g>
      );
    case 12: // warehouse-hub
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="60,16 90,32 90,66 30,66 30,32" />
          <rect x="44" y="42" width="32" height="24" fill={ft} />
          <line x1="44" y1="54" x2="76" y2="54" />
        </g>
      );
    case 13: // stream-kafka
      return (
        <g stroke={g} strokeWidth="1.25">
          <circle cx="44" cy="45" r="9" fill={ft} />
          <circle cx="76" cy="26" r="6" />
          <circle cx="76" cy="64" r="6" />
          <circle cx="44" cy="22" r="5" />
          <line x1="52" y1="40" x2="70" y2="29" />
          <line x1="52" y1="50" x2="70" y2="61" />
          <line x1="44" y1="36" x2="44" y2="27" />
        </g>
      );
    case 14: // spreadsheet
      return (
        <g stroke={g} strokeWidth="1.15">
          <rect x="28" y="20" width="64" height="50" rx="3" />
          {[36, 52].map((y) => <line key={y} x1="28" y1={y} x2="92" y2={y} strokeOpacity="0.55" />)}
          {[50, 72].map((x) => <line key={x} x1={x} y1="20" x2={x} y2="70" strokeOpacity="0.55" />)}
          <rect x="50" y="36" width="22" height="16" fill={ft} stroke="none" />
        </g>
      );
    case 15: // json-braces
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinecap="round">
          <path d="M44 22 C36 22, 36 34, 36 40 C36 44, 30 45, 28 45 C30 45, 36 46, 36 50 C36 56, 36 68, 44 68" />
          <path d="M76 22 C84 22, 84 34, 84 40 C84 44, 90 45, 92 45 C90 45, 84 46, 84 50 C84 56, 84 68, 76 68" />
          <circle cx="52" cy="45" r="2.4" fill={d} stroke="none" />
          <circle cx="60" cy="45" r="2.4" fill={d} stroke="none" />
          <circle cx="68" cy="45" r="2.4" fill={d} stroke="none" />
        </g>
      );
    case 16: // graph-db
      return (
        <g stroke={g} strokeWidth="1.2">
          <line x1="36" y1="32" x2="82" y2="28" />
          <line x1="36" y1="32" x2="54" y2="66" />
          <line x1="82" y1="28" x2="54" y2="66" />
          <line x1="82" y1="28" x2="88" y2="60" strokeOpacity="0.55" />
          <circle cx="36" cy="32" r="6" fill={ft} />
          <circle cx="82" cy="28" r="7" fill={ft} />
          <circle cx="54" cy="66" r="6" />
          <circle cx="88" cy="60" r="4" fill={d} stroke="none" />
        </g>
      );
    case 17: // backup-sync
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 44 A24 24 0 0 1 78 29" />
          <polyline points="72,22 80,29 72,34" />
          <path d="M84 46 A24 24 0 0 1 42 61" />
          <polyline points="48,68 40,61 48,56" />
          <circle cx="60" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    case 18: // fintech-coin
      return (
        <g stroke={g} strokeWidth="1.3">
          <circle cx="60" cy="45" r="24" fill={ft} />
          <circle cx="60" cy="45" r="17" strokeDasharray="3 3" strokeOpacity="0.65" />
          <line x1="60" y1="32" x2="60" y2="58" strokeLinecap="round" />
          <path d="M66 36 C62 34, 54 34, 54 39 C54 45, 66 44, 66 50 C66 55, 57 55, 53 53" strokeLinecap="round" />
        </g>
      );
    default: // bank-pillar
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinejoin="round">
          <polygon points="60,16 90,32 30,32" fill={ft} />
          {[40, 53, 67, 80].map((x) => (
            <line key={x} x1={x} y1="36" x2={x} y2="62" strokeWidth="1.6" />
          ))}
          <line x1="28" y1="64" x2="92" y2="64" />
          <line x1="24" y1="71" x2="96" y2="71" />
        </g>
      );
  }
}

function renderOps(v, g, d, ft) {
  switch (v) {
    case 0: // git-branch
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <line x1="42" y1="22" x2="42" y2="68" />
          <path d="M42 54 C42 40, 78 44, 78 28" />
          <circle cx="42" cy="22" r="4" fill={d} stroke="none" />
          <circle cx="78" cy="28" r="4" fill={d} stroke="none" />
          <circle cx="42" cy="68" r="4" fill={d} stroke="none" />
        </g>
      );
    case 1: // github-octo
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <circle cx="60" cy="45" r="24" />
          <circle cx="52" cy="40" r="3" fill={d} stroke="none" />
          <circle cx="68" cy="40" r="3" fill={d} stroke="none" />
          <path d="M48 56 C52 52, 68 52, 72 56" />
          <polyline points="42,27 46,18 54,23" />
          <polyline points="78,27 74,18 66,23" />
        </g>
      );
    case 2: // docker-box
      return (
        <g stroke={g} strokeWidth="1.2">
          <path d="M24 50 H90 C88 64, 76 70, 56 70 C36 70, 26 62, 24 50 Z" fill={ft} />
          {[[34, 38], [46, 38], [58, 38], [70, 38], [46, 26], [58, 26]].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="10" height="10" />
          ))}
        </g>
      );
    case 3: // k8s-wheel
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="60,17 84,29 88,55 60,73 32,55 36,29" />
          <circle cx="60" cy="45" r="9" fill={ft} />
          {[0, 51, 102, 154, 205, 257, 308].map((a) => (
            <line key={a} x1="60" y1="22" x2="60" y2="36" transform={`rotate(${a} 60 45)`} />
          ))}
        </g>
      );
    case 4: // linux-core
      return (
        <g stroke={g} strokeWidth="1.25">
          <ellipse cx="60" cy="46" rx="20" ry="26" />
          <ellipse cx="60" cy="52" rx="11" ry="15" fill={ft} strokeOpacity="0.6" />
          <circle cx="54" cy="34" r="2.2" fill={d} stroke="none" />
          <circle cx="66" cy="34" r="2.2" fill={d} stroke="none" />
          <polygon points="56,39 64,39 60,44" fill={d} stroke="none" />
        </g>
      );
    case 5: // nginx-flow
      return (
        <g stroke={g} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="60,16 86,30 86,60 60,74 34,60 34,30" />
          <polyline points="47,58 47,32 73,58 73,32" strokeWidth="2" />
        </g>
      );
    case 6: // aws-cloud
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <path d="M34 58 H84 C91 58 95 53 95 47 C95 41 90 36 83 36 C81 25 72 18 60 18 C49 18 40 25 38 36 C31 37 26 42 26 48 C26 54 29 58 34 58 Z" fill={ft} />
          <path d="M40 66 Q60 76 80 66" strokeOpacity="0.82" />
        </g>
      );
    case 7: // vercel-delta
      return (
        <g stroke={g} strokeWidth="1.4" strokeLinejoin="round">
          <polygon points="60,18 90,68 30,68" fill={ft} />
          <polygon points="60,34 75,60 45,60" strokeOpacity="0.55" />
        </g>
      );
    case 8: // ci-loop
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round">
          <path d="M60 45 C48 26, 26 26, 26 45 C26 64, 48 64, 60 45 C72 26, 94 26, 94 45 C94 64, 72 64, 60 45 Z" />
          <circle cx="40" cy="45" r="2.8" fill={d} stroke="none" />
          <circle cx="80" cy="45" r="2.8" fill={d} stroke="none" />
        </g>
      );
    case 9: // test-flask
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinejoin="round">
          <line x1="48" y1="18" x2="72" y2="18" />
          <path d="M52 18 V36 L34 68 H86 L68 36 V18" />
          <path d="M42 54 H78 L86 68 H34 Z" fill={ft} stroke="none" />
          <circle cx="56" cy="59" r="2.5" fill={d} stroke="none" />
        </g>
      );
    case 10: // bug-radar
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinecap="round">
          <ellipse cx="60" cy="48" rx="14" ry="18" fill={ft} />
          <path d="M50 32 A10 10 0 0 1 70 32" />
          <line x1="34" y1="42" x2="46" y2="44" />
          <line x1="34" y1="54" x2="46" y2="52" />
          <line x1="86" y1="42" x2="74" y2="44" />
          <line x1="86" y1="54" x2="74" y2="52" />
          <line x1="60" y1="32" x2="60" y2="66" strokeOpacity="0.6" />
        </g>
      );
    case 11: // lock-shield
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M60 16 L86 26 V46 C86 60, 74 69, 60 74 C46 69, 34 60, 34 46 V26 Z" fill={ft} />
          <rect x="52" y="42" width="16" height="13" rx="2" />
          <path d="M55 42 V37 A5 5 0 0 1 65 37 V42" />
        </g>
      );
    case 12: // firewall-wall
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="28" y="22" width="64" height="46" rx="3" />
          <line x1="28" y1="37" x2="92" y2="37" />
          <line x1="28" y1="53" x2="92" y2="53" />
          <line x1="50" y1="22" x2="50" y2="37" />
          <line x1="72" y1="22" x2="72" y2="37" />
          <line x1="60" y1="37" x2="60" y2="53" />
          <line x1="50" y1="53" x2="50" y2="68" />
          <line x1="72" y1="53" x2="72" y2="68" />
          <rect x="60" y="37" width="32" height="16" fill={ft} stroke="none" />
        </g>
      );
    case 13: // ssl-cert
      return (
        <g stroke={g} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="60" cy="40" r="20" fill={ft} />
          <polyline points="51,40 57,46 70,33" strokeWidth="1.8" />
          <polyline points="48,57 44,74 60,67 76,74 72,57" />
        </g>
      );
    case 14: // webgl-prism
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="60,15 90,67 30,67" />
          <polygon points="60,29 77,60 43,60" fill={ft} strokeOpacity="0.6" />
          <line x1="20" y1="47" x2="46" y2="47" strokeOpacity="0.65" />
          <line x1="74" y1="44" x2="100" y2="38" />
          <line x1="74" y1="50" x2="100" y2="54" strokeOpacity="0.65" />
          <circle cx="60" cy="48" r="2.6" fill={d} stroke="none" />
        </g>
      );
    case 15: // shader-wave
      return (
        <g stroke={g} strokeWidth="1.2">
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M20 ${26 + k * 10} C42 ${16 + k * 8}, 64 ${56 - k * 4}, 100 ${28 + k * 9}`} strokeOpacity={0.3 + k * 0.16} />
          ))}
        </g>
      );
    case 16: // mesh-sphere
      return (
        <g stroke={g} strokeWidth="1.15">
          <circle cx="60" cy="45" r="26" />
          <ellipse cx="60" cy="45" rx="12" ry="26" strokeOpacity="0.7" />
          <ellipse cx="60" cy="45" rx="26" ry="10" strokeOpacity="0.7" />
          <circle cx="60" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
    case 17: // ai-brain
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinecap="round">
          <path d="M58 22 C44 20, 34 30, 36 44 C32 54, 42 68, 58 66 Z" fill={ft} />
          <path d="M62 22 C76 20, 86 30, 84 44 C88 54, 78 68, 62 66 Z" />
          <circle cx="48" cy="40" r="2.4" fill={d} stroke="none" />
          <circle cx="72" cy="48" r="2.4" fill={d} stroke="none" />
        </g>
      );
    case 18: // neural-net
      return (
        <g stroke={g} strokeWidth="1.1">
          {[28, 45, 62].map((y1) =>
            [32, 58].map((y2) => (
              <g key={`${y1}-${y2}`} strokeOpacity="0.52">
                <line x1="30" y1={y1} x2="60" y2={y2} />
                <line x1="60" y1={y2} x2="90" y2={45} />
              </g>
            ))
          )}
          {[28, 45, 62].map((y) => <circle key={y} cx="30" cy={y} r="3" fill={d} stroke="none" />)}
          {[32, 58].map((y) => <circle key={y} cx="60" cy={y} r="3.4" fill={d} stroke="none" />)}
          <circle cx="90" cy="45" r="4" fill={d} stroke="none" />
        </g>
      );
    default: // compass-star
      return (
        <g stroke={g} strokeWidth="1.25">
          <circle cx="60" cy="45" r="26" strokeOpacity="0.65" />
          <polygon points="60,18 65,40 87,45 65,50 60,72 55,50 33,45 55,40" fill={ft} />
          <circle cx="60" cy="45" r="3" fill={d} stroke="none" />
        </g>
      );
  }
}

export const SkillGlyph = memo(function SkillGlyph({ type, id, large = false, isLight = false }) {
  const gradId = `sk-${id}`;
  const stop1 = isLight ? '#ffffff' : '#e2e8f4';
  const stop2 = isLight ? '#cde3fc' : '#f5e6c4';
  const stop3 = isLight ? '#78b0f2' : '#f4be4c';
  const dotMain = isLight ? '#9ac6fa' : '#f4be4c';
  const fillTint = isLight ? 'rgba(136, 186, 246, 0.20)' : 'rgba(244, 190, 76, 0.16)';
  const glow1 = isLight ? '#5a98e6' : '#f4be4c';
  const glow2 = isLight ? '#9ac4f5' : '#d8e2f0';
  const glowEnd = isLight ? '#0c1a30' : '#060608';

  const spec = SKILL_GLYPH_MAP[type] || SKILL_GLYPH_MAP.spark;
  const gRef = `url(#${gradId})`;

  let content = null;
  switch (spec.group) {
    case 'lang':
      content = renderLang(spec.v, gRef, dotMain, fillTint);
      break;
    case 'fe':
      content = renderFe(spec.v, gRef, dotMain, fillTint);
      break;
    case 'be':
      content = renderBe(spec.v, gRef, dotMain, fillTint);
      break;
    case 'db':
      content = renderDb(spec.v, gRef, dotMain, fillTint);
      break;
    case 'ops':
      content = renderOps(spec.v, gRef, dotMain, fillTint);
      break;
    default:
      content = renderLang(4, gRef, dotMain, fillTint);
  }

  return (
    <svg
      className={large ? 'skill-detail-svg' : 'sphere-tile-svg'}
      viewBox="0 0 120 90"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="90">
          <stop offset="0%" stopColor={stop1} stopOpacity="0.96" />
          <stop offset="50%" stopColor={stop2} stopOpacity="0.90" />
          <stop offset="100%" stopColor={stop3} stopOpacity="0.96" />
        </linearGradient>
        <radialGradient id={`${gradId}-bg`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor={glow1} stopOpacity={isLight ? '0.22' : '0.18'} />
          <stop offset="60%" stopColor={glow2} stopOpacity="0.05" />
          <stop offset="100%" stopColor={glowEnd} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="120" height="90" fill={`url(#${gradId}-bg)`} />
      {content}
    </svg>
  );
});

export default SkillGlyph;
