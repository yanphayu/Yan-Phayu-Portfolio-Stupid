import { useCallback, useEffect, useRef, useState } from 'react';
import ArrowIcon from '../components/ArrowIcon.jsx';
import { useTheme } from '../theme.jsx';

const PROJECTS = [
  {
    id: 'liquid-glass-portfolio',
    num: '01',
    title: 'Liquid Glass Portfolio',
    year: '2026',
    tags: ['WebGL', 'GLSL', 'React'],
    summary:
      'Real-time ping-pong FBO liquid-glass refraction, procedural Gold × Silver nebula, and a locked 60fps shader stage.',
    highlights: [
      'Custom GLSL liquid-glass hover with curved refraction & Fresnel rim',
      'Pre-baked periodic FBM noise & low-res nebula FBO for 60fps',
      'True multi-page zero-scroll architecture with persistent WebGL canvas',
    ],
    art: 'rings',
    githubUrl: 'https://github.com/yanphayu',
  },
  {
    id: 'glsl-shader-lab',
    num: '02',
    title: 'GLSL Shader Lab',
    year: '2026',
    tags: ['GLSL', 'WebGL', 'Math'],
    summary:
      'Interactive playground exploring fluid curl-noise, domain-warped FBM clouds, signed-distance geometry, and optical dispersion.',
    highlights: [
      'Real-time fragment shader experiments with live uniform tuning',
      'Signed-distance precision orbital rings and analytical anti-aliasing',
      'Zero external 3D engine overhead — pure WebGL 1/2 fundamentals',
    ],
    art: 'waves',
    githubUrl: 'https://github.com/yanphayu',
  },
  {
    id: 'dev-utility-kit',
    num: '03',
    title: 'Dev Utility Kit',
    year: '2026',
    tags: ['JavaScript', 'Tools'],
    summary:
      'Fast, lightweight browser utilities crafted for everyday coding, formatting, and zero-friction unit conversions.',
    highlights: [
      'Instant client-side processing with zero page reloads',
      'Keyboard-first shortcuts designed for daily developer workflows',
      'Clean minimalist interface focused on speed and clarity',
    ],
    art: 'grid',
    githubUrl: 'https://github.com/yanphayu',
  },
  {
    id: 'study-flow',
    num: '04',
    title: 'Study Flow Dial',
    year: '2026',
    tags: ['React', 'Productivity'],
    summary:
      'Distraction-free focus timer and session tracker designed around CS coursework, algorithms practice, and deep coding sprints.',
    highlights: [
      'Tactile circular dial display with calm visual pacing',
      'Lightweight session history stored locally in the browser',
      'Built to stay out of the way during long study blocks',
    ],
    art: 'dial',
    githubUrl: 'https://github.com/yanphayu',
  },
  {
    id: 'fintrack-sandbox',
    num: '05',
    title: 'FinTrack Sandbox',
    year: '2026',
    tags: ['React', 'Fintech UI'],
    summary:
      'Clean financial calculator and personal ledger interface inspired by modern digital banking systems and data clarity.',
    highlights: [
      'Real-time interest, savings, and cash-flow projections',
      'Clear numeric hierarchy inspired by modern banking dashboards',
      'Responsive non-cluttered layout built with modular React state',
    ],
    art: 'bars',
    githubUrl: 'https://github.com/yanphayu',
  },
  {
    id: 'micro-tools-vault',
    num: '06',
    title: 'Micro-Tools Vault',
    year: '2026',
    tags: ['Web', 'Creative Coding'],
    summary:
      'An evolving collection of small, fun, and genuinely useful browser tools built from scratch to solve everyday problems.',
    highlights: [
      'Focused single-purpose micro-apps that load instantly',
      'Combines playful interactive details with practical utility',
      'Continuously growing alongside ongoing CS studies at RUPP',
    ],
    art: 'spiral',
    githubUrl: 'https://github.com/yanphayu',
  },
];

function ProjectArtwork({ type, id, isLight = false }) {
  const gradId = `gs-${id}`;
  const stop1 = isLight ? '#ffffff' : '#e2e8f4';
  const stop2 = isLight ? '#cde3fc' : '#f5e6c4';
  const stop3 = isLight ? '#78b0f2' : '#f4be4c';
  const dotMain = isLight ? '#9ac6fa' : '#f4be4c';
  const dotAlt = isLight ? '#ffffff' : '#e6ecf6';
  const glow1 = isLight ? '#5a98e6' : '#f4be4c';
  const glow2 = isLight ? '#9ac4f5' : '#d8e2f0';
  const glowEnd = isLight ? '#0c1a30' : '#060608';

  return (
    <svg className="spiral-art" viewBox="0 0 480 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="480" y2="300">
          <stop offset="0%" stopColor={stop1} stopOpacity="0.96" />
          <stop offset="50%" stopColor={stop2} stopOpacity="0.90" />
          <stop offset="100%" stopColor={stop3} stopOpacity="0.96" />
        </linearGradient>
        <radialGradient id={`${gradId}-glow`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={glow1} stopOpacity={isLight ? '0.24' : '0.22'} />
          <stop offset="55%" stopColor={glow2} stopOpacity="0.06" />
          <stop offset="100%" stopColor={glowEnd} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="300" fill={`url(#${gradId}-glow)`} />

      {type === 'rings' && (
        <g stroke={`url(#${gradId})`}>
          <circle cx="240" cy="150" r="108" strokeWidth="1" strokeOpacity="0.35" strokeDasharray="4 6" />
          <circle cx="240" cy="150" r="78" strokeWidth="1.4" strokeOpacity="0.85" />
          <circle cx="240" cy="150" r="46" strokeWidth="1" strokeOpacity="0.55" />
          <ellipse cx="240" cy="150" rx="138" ry="44" strokeWidth="1" strokeOpacity="0.45" transform="rotate(-18 240 150)" />
          <circle cx="312" cy="120" r="4" fill={dotMain} stroke="none" />
          <circle cx="168" cy="180" r="3" fill={dotAlt} stroke="none" />
        </g>
      )}

      {type === 'waves' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.2">
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <path
              key={k}
              d={`M -20 ${95 + k * 18} C 110 ${50 + k * 14}, 210 ${225 - k * 10}, 340 ${110 + k * 12} S 450 ${195 - k * 8}, 500 ${120 + k * 14}`}
              strokeOpacity={0.22 + k * 0.1}
            />
          ))}
        </g>
      )}

      {type === 'grid' && (
        <g stroke={`url(#${gradId})`}>
          {[80, 160, 240, 320, 400].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="270" strokeWidth="0.8" strokeOpacity="0.22" />
          ))}
          {[70, 150, 230].map((y) => (
            <line key={y} x1="40" y1={y} x2="440" y2={y} strokeWidth="0.8" strokeOpacity="0.22" />
          ))}
          <rect x="160" y="70" width="160" height="160" strokeWidth="1.3" strokeOpacity="0.8" transform="rotate(45 240 150)" />
          <rect x="195" y="105" width="90" height="90" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="240" cy="150" r="4.5" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'dial' && (
        <g stroke={`url(#${gradId})`}>
          <circle cx="240" cy="150" r="96" strokeWidth="1.3" strokeOpacity="0.7" />
          <circle cx="240" cy="150" r="76" strokeWidth="0.9" strokeOpacity="0.35" strokeDasharray="2 7" />
          <path d="M 240 54 A 96 96 0 0 1 336 150" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="240" y1="150" x2="292" y2="108" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="240" y1="150" x2="240" y2="92" strokeWidth="1" strokeOpacity="0.6" strokeLinecap="round" />
          <circle cx="240" cy="150" r="5" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'bars' && (
        <g stroke={`url(#${gradId})`}>
          <line x1="65" y1="224" x2="415" y2="224" strokeWidth="1" strokeOpacity="0.35" />
          {[58, 92, 74, 128, 108, 156, 142, 178].map((h, i) => (
            <line
              key={i}
              x1={100 + i * 40}
              y1="224"
              x2={100 + i * 40}
              y2={224 - h}
              strokeWidth="2"
              strokeOpacity={0.3 + i * 0.08}
              strokeLinecap="round"
            />
          ))}
          <path
            d="M 100 166 L 140 132 L 180 150 L 220 96 L 260 116 L 300 68 L 340 82 L 380 46"
            strokeWidth="1.5"
            strokeOpacity="0.95"
          />
          <circle cx="380" cy="46" r="4.5" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'spiral' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.3">
          <path
            d="M 240 150 m 0 -10 a 10 10 0 1 1 -10 10 a 20 20 0 1 1 20 20 a 36 36 0 1 1 -36 -36 a 58 58 0 1 1 58 58 a 88 88 0 1 1 -88 -88 a 124 124 0 0 1 138 78"
            strokeOpacity="0.88"
            strokeLinecap="round"
          />
          <circle cx="240" cy="150" r="3.5" fill={dotMain} stroke="none" />
          <circle cx="322" cy="130" r="3" fill={dotAlt} stroke="none" />
        </g>
      )}
    </svg>
  );
}

function wrapIndex(i, n) {
  return ((i % n) + n) % n;
}

export default function ProjectsPage() {
  const { theme } = useTheme();
  const isLight = theme === 'sapphire';
  const N = PROJECTS.length;
  const stageRef = useRef(null);
  const itemRefs = useRef([]);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const snapTimerRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startTarget: 0, moved: false });

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const selectedRef = useRef(null);

  useEffect(() => {
    selectedRef.current = selectedIndex;
  }, [selectedIndex]);

  const scheduleSnap = useCallback(() => {
    window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      targetRef.current = Math.round(targetRef.current);
      wakeSpiralRef.current();
    }, 150);
  }, []);

  const stepTo = useCallback(
    (delta) => {
      window.clearTimeout(snapTimerRef.current);
      const nextTarget = Math.round(targetRef.current) + delta;
      targetRef.current = nextTarget;
      wakeSpiralRef.current();
      if (selectedRef.current !== null) {
        setSelectedIndex(wrapIndex(nextTarget, N));
      }
    },
    [N]
  );

  const focusIndex = useCallback(
    (idx) => {
      window.clearTimeout(snapTimerRef.current);
      const cur = Math.round(targetRef.current);
      const curMod = wrapIndex(cur, N);
      let diff = idx - curMod;
      if (diff > N / 2) diff -= N;
      if (diff < -N / 2) diff += N;
      targetRef.current = cur + diff;
      wakeSpiralRef.current();
    },
    [N]
  );

  const handlePlateClick = useCallback(
    (idx) => {
      if (dragRef.current.moved) return;
      const rel = ((idx - progressRef.current) % N + N + N * 0.5) % N - N * 0.5;
      if (Math.abs(rel) < 0.35) {
        focusIndex(idx);
        setSelectedIndex(idx);
      } else {
        focusIndex(idx);
      }
    },
    [N, focusIndex]
  );

  // On-demand 60fps 3D Spiral Gallery loop (sleeps completely at rest for zero idle CPU/GPU work!)
  const wakeSpiralRef = useRef(() => {});

  useEffect(() => {
    let rafId = 0;
    let running = false;
    let last = 0;

    const applyTransforms = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w < 720;
      const rx = isMobile ? Math.min(w * 0.42, 185) : Math.min(w * 0.255, h * 0.44, 335);
      const ry = isMobile ? Math.min(h * 0.125, 94) : Math.min(h * 0.115, 92);
      const rz = isMobile ? 210 : 250;
      const angleStep = 0.86;

      for (let i = 0; i < N; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        let rel = ((i - progressRef.current) % N + N + N * 0.5) % N - N * 0.5;
        const theta = rel * angleStep;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const x = sinT * rx;
        const y = rel * ry - (1 - cosT) * (isMobile ? 12 : 16);
        const z = (cosT + 1) * (rz * 0.5) + 14;
        const rotY = -theta * (isMobile ? 26 : 31);
        const rotZ = -rel * (isMobile ? 3.4 : 4.0);
        const frontness = Math.max(0, (cosT + 1) * 0.5);
        const scale = isMobile ? 0.54 + 0.28 * frontness : 0.5 + 0.26 * frontness;
        const opacity = Math.max(0.08, Math.pow(frontness, 1.38));
        const zIndex = Math.round(100 + cosT * 50);

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        const isActive = Math.abs(rel) < 0.35 ? 'true' : 'false';
        if (el.dataset.active !== isActive) el.dataset.active = isActive;
      }
    };

    const tick = (now) => {
      const dt = Math.min(2, (now - last) / 16.667);
      last = now;

      const diff = targetRef.current - progressRef.current;
      let settled = false;
      if (Math.abs(diff) < 0.0008 && !dragRef.current.active) {
        progressRef.current = targetRef.current;
        settled = true;
      } else {
        progressRef.current += diff * Math.min(1, 0.14 * dt);
      }

      const nearest = wrapIndex(Math.round(progressRef.current), N);
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }

      applyTransforms();

      if (settled) {
        running = false;
        rafId = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!running) {
        running = true;
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    wakeSpiralRef.current = wake;
    applyTransforms();

    const onResize = () => applyTransforms();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(snapTimerRef.current);
    };
  }, [N]);

  // Mouse wheel, drag/swipe, and keyboard interactions
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const onWheel = (e) => {
      if (selectedRef.current !== null) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetRef.current += delta * 0.0022;
      wakeSpiralRef.current();
      scheduleSnap();
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && selectedRef.current !== null) {
        e.preventDefault();
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepTo(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepTo(-1);
      } else if (e.key === 'Enter' && selectedRef.current === null) {
        e.preventDefault();
        setSelectedIndex(activeIndexRef.current);
      }
    };

    const onPointerDown = (e) => {
      if (selectedRef.current !== null) return;
      if (e.target.closest('button, a')) return;
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        startTarget: targetRef.current,
        moved: false,
      };
      window.clearTimeout(snapTimerRef.current);
    };

    const onPointerMove = (e) => {
      const d = dragRef.current;
      if (!d.active) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.hypot(dx, dy) > 6) d.moved = true;
      const span = Math.max(220, window.innerWidth * 0.32);
      targetRef.current = d.startTarget - (dx + dy * 0.6) / span;
      wakeSpiralRef.current();
    };

    const onPointerUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      if (d.moved) {
        targetRef.current = Math.round(targetRef.current);
        wakeSpiralRef.current();
      }
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [scheduleSnap, stepTo]);

  const current = PROJECTS[activeIndex];
  const selected = selectedIndex !== null ? PROJECTS[selectedIndex] : null;

  return (
    <main
      ref={stageRef}
      className={`projects-page${selected ? ' has-detail' : ''}`}
      aria-label="Projects Spiral Gallery"
    >
      <div className="spiral-header">
        <span>Selected Works</span>
      </div>

      <div className="spiral-viewport" aria-hidden={Boolean(selected)}>
        <div className="spiral-track">
          {PROJECTS.map((project, idx) => (
            <article
              key={project.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className="spiral-plate"
              onClick={() => handlePlateClick(idx)}
            >
              <div className="spiral-plate-visual">
                <ProjectArtwork type={project.art} id={project.id} isLight={isLight} />
                <span className="spiral-plate-num">{project.num}</span>
                <span className="spiral-plate-year">{project.year}</span>
                <span className="spiral-plate-inspect" aria-hidden="true">
                  <span>View Detail</span>
                  <ArrowIcon dir="upRight" size={11} />
                </span>
              </div>
              <div className="spiral-plate-foot">
                <h2 className="spiral-plate-title">{project.title}</h2>
                <span className="spiral-plate-tags">{project.tags.join(' · ')}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="spiral-micro-hint" aria-hidden={Boolean(selected)}>
        <span className="spiral-micro-count">
          {current.num} / {String(N).padStart(2, '0')}
        </span>
        <span className="spiral-micro-sep" aria-hidden="true" />
        <span>Scroll or drag · Click front plate for detail</span>
      </div>

      {selected && (
        <div
          className="project-detail-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIndex(null);
          }}
        >
          <div className="project-detail-layout" key={selected.id}>
            <div className="project-detail-visual">
              <div className="project-detail-frame">
                <ProjectArtwork type={selected.art} id={`${selected.id}-detail`} isLight={isLight} />
                <span className="spiral-plate-num">{selected.num}</span>
                <span className="spiral-plate-year">{selected.year}</span>
              </div>
            </div>

            <section className="project-detail-copy">
              <div className="project-detail-top">
                <button
                  type="button"
                  className="project-detail-back"
                  onClick={() => setSelectedIndex(null)}
                >
                  <ArrowIcon dir="left" size={12} />
                  <span>Back to Spiral</span>
                </button>
                <span className="spiral-counter">
                  {selected.num} / {String(N).padStart(2, '0')}
                </span>
              </div>

              <h1 className="editorial-title project-detail-title">{selected.title}</h1>

              <div className="editorial-flow">
                <article className="editorial-row">
                  <span className="editorial-num">01</span>
                  <div className="editorial-content">
                    <h2 className="editorial-label">Overview</h2>
                    <p className="editorial-body">{selected.summary}</p>
                  </div>
                </article>

                <article className="editorial-row">
                  <span className="editorial-num">02</span>
                  <div className="editorial-content">
                    <h2 className="editorial-label">Highlights</h2>
                    <ul className="project-detail-list">
                      {selected.highlights.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </article>

                <div className="editorial-split">
                  <div className="editorial-col">
                    <div className="editorial-col-head">
                      <span className="editorial-num editorial-num--sm">03</span>
                      <h2 className="editorial-label">Stack</h2>
                    </div>
                    <p className="editorial-body editorial-body--sm">
                      {selected.tags.join(' · ')}
                    </p>
                  </div>

                  <div className="editorial-col">
                    <div className="editorial-col-head">
                      <span className="editorial-num editorial-num--sm">04</span>
                      <h2 className="editorial-label">Links</h2>
                    </div>
                    <div className="project-detail-links">
                      {selected.githubUrl && (
                        <a
                          href={selected.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="contact-link project-detail-ext"
                        >
                          <span>GitHub</span>
                          <ArrowIcon dir="upRight" size={13} />
                        </a>
                      )}
                      {selected.liveUrl && (
                        <a
                          href={selected.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="contact-link project-detail-ext"
                        >
                          <span>Live Demo</span>
                          <ArrowIcon dir="upRight" size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="project-detail-nav">
                <button type="button" className="project-detail-step" onClick={() => stepTo(-1)}>
                  <ArrowIcon dir="left" size={12} />
                  <span>Prev</span>
                </button>
                <button type="button" className="project-detail-step" onClick={() => stepTo(1)}>
                  <span>Next</span>
                  <ArrowIcon dir="right" size={12} />
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
