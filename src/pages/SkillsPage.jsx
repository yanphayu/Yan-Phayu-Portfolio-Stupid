import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ArrowIcon from '../components/ArrowIcon.jsx';
import { SKILLS_COLLECTION } from '../data/skills.js';
import { useTheme } from '../theme.jsx';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function buildFibonacciPoints(count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    pts.push({
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
    });
  }
  return pts;
}

// Lightweight 4-float unit quaternion helpers for gimbal-lock-free 360-degree sphere orbit
function quatFromAxisAngle(ax, ay, az, angle) {
  const half = angle * 0.5;
  const s = Math.sin(half);
  return [ax * s, ay * s, az * s, Math.cos(half)];
}

function quatMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

function quatNormalize(q) {
  const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
}

function quatRotateVec(q, v) {
  const qx = q[0];
  const qy = q[1];
  const qz = q[2];
  const qw = q[3];
  const ix = qw * v.x + qy * v.z - qz * v.y;
  const iy = qw * v.y + qz * v.x - qx * v.z;
  const iz = qw * v.z + qx * v.y - qy * v.x;
  const iw = -qx * v.x - qy * v.y - qz * v.z;
  return {
    x: ix * qw + iw * -qx + iy * -qz - iz * -qy,
    y: iy * qw + iw * -qy + iz * -qx - ix * -qz,
    z: iz * qw + iw * -qz + ix * -qy - iy * -qx,
  };
}

function SkillGlyph({ type, id, large = false, isLight = false }) {
  const gradId = `sk-${id}`;
  const stop1 = isLight ? '#ffffff' : '#e2e8f4';
  const stop2 = isLight ? '#cde3fc' : '#f5e6c4';
  const stop3 = isLight ? '#78b0f2' : '#f4be4c';
  const dotMain = isLight ? '#9ac6fa' : '#f4be4c';
  const fillTint = isLight ? 'rgba(136, 186, 246, 0.20)' : 'rgba(244, 190, 76, 0.16)';
  const glow1 = isLight ? '#5a98e6' : '#f4be4c';
  const glow2 = isLight ? '#9ac4f5' : '#d8e2f0';
  const glowEnd = isLight ? '#0c1a30' : '#060608';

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

      {type === 'c-arc' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.5" strokeLinecap="round">
          <path d="M77 28 A24 24 0 1 0 77 62" strokeOpacity="0.92" />
          <path d="M70 35 A15 15 0 1 0 70 55" strokeWidth="1" strokeOpacity="0.48" />
          <circle cx="62" cy="45" r="2.8" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'cpp-plus' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round">
          <path d="M58 29 A21 21 0 1 0 58 61" strokeOpacity="0.92" />
          <line x1="65" y1="45" x2="77" y2="45" strokeOpacity="0.9" />
          <line x1="71" y1="39" x2="71" y2="51" strokeOpacity="0.9" />
          <line x1="82" y1="45" x2="94" y2="45" strokeOpacity="0.9" />
          <line x1="88" y1="39" x2="88" y2="51" strokeOpacity="0.9" />
        </g>
      )}

      {type === 'cup' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <path d="M53 16 C49 22, 57 26, 53 32" strokeOpacity="0.72" />
          <path d="M64 14 C60 20, 68 24, 64 31" strokeOpacity="0.92" />
          <path d="M38 38 H74 V54 C74 62, 66 67, 56 67 C46 67, 38 62, 38 54 Z" strokeOpacity="0.92" />
          <path d="M74 42 H81 C85 42, 87 45, 87 49 C87 53, 85 56, 81 56 H74" strokeOpacity="0.75" />
          <line x1="34" y1="73" x2="82" y2="73" strokeOpacity="0.58" />
        </g>
      )}

      {type === 'cube' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.25">
          <polygon points="60,16 86,30 86,60 60,74 34,60 34,30" strokeOpacity="0.88" />
          <polyline points="34,30 60,44 86,30" strokeOpacity="0.65" />
          <line x1="60" y1="44" x2="60" y2="74" strokeOpacity="0.65" />
          <circle cx="60" cy="44" r="2.6" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'orbit' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.15">
          <ellipse cx="60" cy="45" rx="30" ry="12" strokeOpacity="0.78" />
          <ellipse cx="60" cy="45" rx="30" ry="12" transform="rotate(60 60 45)" strokeOpacity="0.68" />
          <ellipse cx="60" cy="45" rx="30" ry="12" transform="rotate(120 60 45)" strokeOpacity="0.68" />
          <circle cx="60" cy="45" r="4" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'chevron' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="28,22 60,72 92,22" strokeOpacity="0.92" />
          <polyline points="41,22 60,52 79,22" strokeOpacity="0.68" />
          <circle cx="60" cy="30" r="2.6" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'spark' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.25">
          <path d="M60 14 L67 38 L91 45 L67 52 L60 76 L53 52 L29 45 L53 38 Z" strokeOpacity="0.9" />
          <circle cx="60" cy="45" r="22" strokeWidth="0.85" strokeDasharray="3 4" strokeOpacity="0.45" />
          <circle cx="60" cy="45" r="2.6" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'layers' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.25">
          <polygon points="60,18 90,32 60,46 30,32" strokeOpacity="0.92" />
          <polyline points="30,45 60,59 90,45" strokeOpacity="0.68" />
          <polyline points="30,58 60,72 90,58" strokeOpacity="0.44" />
        </g>
      )}

      {type === 'grid' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.1">
          <rect x="30" y="19" width="60" height="52" strokeOpacity="0.72" />
          <line x1="50" y1="19" x2="50" y2="71" strokeOpacity="0.42" />
          <line x1="70" y1="19" x2="70" y2="71" strokeOpacity="0.42" />
          <line x1="30" y1="36" x2="90" y2="36" strokeOpacity="0.42" />
          <line x1="30" y1="54" x2="90" y2="54" strokeOpacity="0.42" />
          <rect x="50" y="36" width="20" height="18" fill={fillTint} strokeOpacity="0.95" />
        </g>
      )}

      {type === 'columns' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.2">
          <rect x="26" y="20" width="68" height="50" rx="4" strokeOpacity="0.62" />
          <rect x="33" y="28" width="16" height="34" rx="2" strokeOpacity="0.88" />
          <rect x="52" y="28" width="16" height="34" rx="2" fill={fillTint} strokeOpacity="0.94" />
          <rect x="71" y="28" width="16" height="34" rx="2" strokeOpacity="0.88" />
        </g>
      )}

      {type === 'wave' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.25">
          <path d="M22 36 C38 18, 52 54, 68 36 S92 22, 98 38" strokeOpacity="0.92" />
          <path d="M22 50 C38 32, 52 68, 68 50 S92 36, 98 52" strokeOpacity="0.55" />
          <circle cx="60" cy="45" r="2.6" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'stack' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.2">
          <ellipse cx="60" cy="26" rx="26" ry="9" strokeOpacity="0.92" />
          <path d="M34 26 V45 C34 50, 86 50, 86 45 V26" strokeOpacity="0.68" />
          <path d="M34 45 V64 C34 69, 86 69, 86 64 V45" strokeOpacity="0.48" />
        </g>
      )}

      {type === 'vault' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.2">
          <ellipse cx="60" cy="24" rx="24" ry="8" strokeOpacity="0.92" />
          <path d="M36 24 V60 C36 65, 84 65, 84 60 V24" strokeOpacity="0.72" />
          <path d="M36 42 C36 47, 84 47, 84 42" strokeOpacity="0.5" />
          <polygon points="60,34 69,43 60,52 51,43" fill={fillTint} strokeOpacity="0.94" />
          <circle cx="60" cy="43" r="2" fill={dotMain} stroke="none" />
        </g>
      )}

      {type === 'brackets' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="44,24 28,45 44,66" strokeOpacity="0.9" />
          <polyline points="76,24 92,45 76,66" strokeOpacity="0.9" />
          <line x1="65" y1="22" x2="55" y2="68" strokeOpacity="0.65" />
        </g>
      )}
    </svg>
  );
}

function wrapIndex(i, n) {
  return ((i % n) + n) % n;
}

export default function SkillsPage() {
  const { theme } = useTheme();
  const isLight = theme === 'sapphire';
  const N = SKILLS_COLLECTION.length;
  const basePoints = useMemo(() => buildFibonacciPoints(N), [N]);

  const stageRef = useRef(null);
  const tileRefs = useRef([]);

  // Initial slight pitch + yaw so the front of the sphere feels immediately balanced
  const quatRef = useRef(
    quatNormalize(
      quatMul(quatFromAxisAngle(1, 0, 0, 0.22), quatFromAxisAngle(0, 1, 0, -0.35))
    )
  );
  const velRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, totalDist: 0, moved: false });
  const hoveredRef = useRef(false);

  const [selectedIndex, setSelectedIndex] = useState(null);
  const selectedRef = useRef(null);

  useEffect(() => {
    selectedRef.current = selectedIndex;
  }, [selectedIndex]);

  const stepDetail = useCallback(
    (delta) => {
      setSelectedIndex((prev) => (prev === null ? null : wrapIndex(prev + delta, N)));
    },
    [N]
  );

  const handleTileClick = useCallback((idx) => {
    if (dragRef.current.moved) return;
    setSelectedIndex(idx);
  }, []);

  // Locked-60fps quaternion 3D Fibonacci Sphere orbit loop (auto-pauses cleanly while detail view is open)
  useEffect(() => {
    if (selectedIndex !== null) return undefined;

    let rafId = 0;
    let last = performance.now();

    const renderSphere = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w < 720;
      const radius = isMobile
        ? Math.min(w * 0.31, h * 0.22, 136)
        : Math.min(w * 0.215, h * 0.245, 198);
      const focal = radius * 3.25;
      const q = quatRef.current;

      for (let i = 0; i < N; i++) {
        const el = tileRefs.current[i];
        if (!el) continue;

        const p = quatRotateVec(q, basePoints[i]);
        const depth = (p.z + 1) * 0.5; // 0 = back, 1 = front
        const persp = focal / (focal - p.z * radius);
        const sx = p.x * radius * persp;
        const sy = p.y * radius * persp;
        const rotY = p.x * (isMobile ? 22 : 28);
        const rotX = -p.y * (isMobile ? 18 : 22);
        const scale = 0.54 + 0.48 * depth;

        const opacity = 0.16 + 0.84 * Math.pow(depth, 1.38);
        const zIndex = Math.round(100 + p.z * 60);

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);

        const isFront = depth > 0.62 ? 'true' : 'false';
        if (el.dataset.front !== isFront) el.dataset.front = isFront;

        const canClick = depth > 0.36 ? 'auto' : 'none';
        if (el.style.pointerEvents !== canClick) el.style.pointerEvents = canClick;
      }
    };

    const tick = (now) => {
      const dt = Math.min(2, (now - last) / 16.667);
      last = now;

      const d = dragRef.current;
      const v = velRef.current;

      if (!d.active) {
        const decay = Math.pow(0.93, dt);
        v.x *= decay;
        v.y *= decay;

        const speed = Math.hypot(v.x, v.y);
        if (speed > 0.00015) {
          const qy = quatFromAxisAngle(0, 1, 0, v.x * dt);
          const qx = quatFromAxisAngle(1, 0, 0, v.y * dt);
          quatRef.current = quatNormalize(quatMul(qx, quatMul(qy, quatRef.current)));
        } else {
          v.x = 0;
          v.y = 0;
          // Calm, subtle continuous globe orbit when untouched
          if (!hoveredRef.current) {
            const qAutoY = quatFromAxisAngle(0, 1, 0, 0.0024 * dt);
            const qAutoX = quatFromAxisAngle(1, 0, 0, 0.00045 * dt);
            quatRef.current = quatNormalize(quatMul(qAutoX, quatMul(qAutoY, quatRef.current)));
          }
        }
      }

      renderSphere();
      rafId = requestAnimationFrame(tick);
    };

    renderSphere();
    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', renderSphere, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', renderSphere);
    };
  }, [N, basePoints, selectedIndex]);

  // 360-degree drag/swipe orbit, wheel spin, and keyboard controls
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const onPointerDown = (e) => {
      if (selectedRef.current !== null) return;
      if (e.target.closest('button, a')) return;
      dragRef.current = {
        active: true,
        lastX: e.clientX,
        lastY: e.clientY,
        totalDist: 0,
        moved: false,
      };
      velRef.current = { x: 0, y: 0 };
    };

    const onPointerMove = (e) => {
      const d = dragRef.current;
      if (!d.active) return;
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.totalDist += Math.hypot(dx, dy);
      if (d.totalDist > 7) d.moved = true;

      const sens = 0.0052;
      const angY = dx * sens;
      const angX = -dy * sens;
      const qy = quatFromAxisAngle(0, 1, 0, angY);
      const qx = quatFromAxisAngle(1, 0, 0, angX);
      quatRef.current = quatNormalize(quatMul(qx, quatMul(qy, quatRef.current)));

      velRef.current.x = angY * 0.85;
      velRef.current.y = angX * 0.85;
    };

    const onPointerUp = () => {
      dragRef.current.active = false;
    };

    const onWheel = (e) => {
      if (selectedRef.current !== null) return;
      e.preventDefault();
      velRef.current.x += (e.deltaX || e.deltaY) * 0.00018;
      velRef.current.y += (e.deltaX ? e.deltaY : 0) * 0.00014;
    };

    const onKeyDown = (e) => {
      if (selectedRef.current !== null) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setSelectedIndex(null);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          stepDetail(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          stepDetail(-1);
        }
      } else {
        if (e.key === 'ArrowRight') velRef.current.x -= 0.032;
        else if (e.key === 'ArrowLeft') velRef.current.x += 0.032;
        else if (e.key === 'ArrowUp') velRef.current.y -= 0.028;
        else if (e.key === 'ArrowDown') velRef.current.y += 0.028;
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [stepDetail]);

  const selected = selectedIndex !== null ? SKILLS_COLLECTION[selectedIndex] : null;

  return (
    <main
      ref={stageRef}
      className={`skills-page${selected ? ' has-detail' : ''}`}
      aria-label="Skills 3D Sphere Gallery"
    >
      <div className="spiral-header" aria-hidden={Boolean(selected)}>
        <span>Skills</span>
      </div>

      <div className="sphere-viewport" aria-hidden={Boolean(selected)}>
        <div className="sphere-stage">
          {SKILLS_COLLECTION.map((skill, idx) => (
            <article
              key={skill.id}
              ref={(el) => {
                tileRefs.current[idx] = el;
              }}
              className="sphere-tile"
              onMouseEnter={() => {
                hoveredRef.current = true;
              }}
              onMouseLeave={() => {
                hoveredRef.current = false;
              }}
              onClick={() => handleTileClick(idx)}
            >
              <div className="sphere-tile-head">
                <span className="sphere-tile-num">{skill.num}</span>
                <span className="sphere-tile-cat">{skill.category}</span>
              </div>
              <div className="sphere-tile-glyph">
                <SkillGlyph type={skill.glyph} id={skill.id} isLight={isLight} />
              </div>
              <div className="sphere-tile-foot">
                <h2 className="sphere-tile-name">{skill.name}</h2>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="spiral-micro-hint" aria-hidden={Boolean(selected)}>
        <span className="spiral-micro-count">
          {String(N).padStart(2, '0')} SKILLS
        </span>
        <span className="spiral-micro-sep" aria-hidden="true" />
        <span>Drag to orbit · Click any skill for detail</span>
      </div>

      {selected && (
        <div
          className="project-detail-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIndex(null);
          }}
        >
          <div className="project-detail-layout" key={selected.id}>
            <div className="project-detail-visual">
              <div className="project-detail-frame skill-detail-frame">
                <SkillGlyph type={selected.glyph} id={`${selected.id}-detail`} large isLight={isLight} />
                <span className="spiral-plate-num">{selected.num}</span>
                <span className="spiral-plate-year">{selected.category}</span>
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
                  <span>Back to Sphere</span>
                </button>
                <span className="spiral-counter">
                  {selected.num} / {String(N).padStart(2, '0')}
                </span>
              </div>

              <h1 className="editorial-title project-detail-title">{selected.name}</h1>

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
                    <h2 className="editorial-label">Capabilities</h2>
                    <ul className="project-detail-list">
                      {selected.capabilities.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </article>

                <div className="editorial-split">
                  <div className="editorial-col">
                    <div className="editorial-col-head">
                      <span className="editorial-num editorial-num--sm">03</span>
                      <h2 className="editorial-label">Focus</h2>
                    </div>
                    <p className="editorial-body editorial-body--sm">{selected.focus}</p>
                  </div>

                  <div className="editorial-col">
                    <div className="editorial-col-head">
                      <span className="editorial-num editorial-num--sm">04</span>
                      <h2 className="editorial-label">Tools</h2>
                    </div>
                    <p className="editorial-body editorial-body--sm">
                      {selected.tools.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="project-detail-nav">
                <button
                  type="button"
                  className="project-detail-step"
                  onClick={() => stepDetail(-1)}
                >
                  <ArrowIcon dir="left" size={12} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="project-detail-step"
                  onClick={() => stepDetail(1)}
                >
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
