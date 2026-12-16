import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { fetchSkills } from '../api/portfolioApi.js';
import ArrowIcon from '../components/ArrowIcon.jsx';
import { SkillGlyph } from '../components/SkillGlyph.jsx';
import { SKILLS_COLLECTION } from '../data/skills.js';
import { getSkillsStyleMeta } from '../data/skillStyles.js';
import { useTheme } from '../theme.jsx';

export { SkillGlyph };

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const TWO_PI = Math.PI * 2;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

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

function wrapIndex(i, n) {
  return ((i % n) + n) % n;
}

export default function SkillsPage({ skillsStyle = 'sphere' }) {
  const { theme } = useTheme();
  const isLight = theme === 'sapphire';
  const styleMeta = getSkillsStyleMeta(skillsStyle);
  const activeStyle = styleMeta.id;
  const activeStyleRef = useRef(activeStyle);
  const [skills, setSkills] = useState(SKILLS_COLLECTION);
  const N = skills.length;
  const basePoints = useMemo(() => buildFibonacciPoints(N), [N]);

  useEffect(() => {
    activeStyleRef.current = activeStyle;
  }, [activeStyle]);

  useEffect(() => {
    let active = true;
    fetchSkills()
      .then((remote) => {
        if (active && Array.isArray(remote) && remote.length > 0) {
          setSkills(remote);
        }
      })
      .catch(() => {
        // Fallback smoothly to bundled skills if API server is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const stageRef = useRef(null);
  const tileRefs = useRef([]);

  // Initial slight pitch + yaw so the front of the sphere feels immediately balanced
  const quatRef = useRef(
    quatNormalize(
      quatMul(quatFromAxisAngle(1, 0, 0, 0.22), quatFromAxisAngle(0, 1, 0, -0.35))
    )
  );
  const phaseRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const cursorRef = useRef({ x: 0, y: 0, active: false });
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
      if (N === 0) return;
      setSelectedIndex((prev) => (prev === null ? null : wrapIndex(prev + delta, N)));
    },
    [N]
  );

  const handleTileClick = useCallback((idx) => {
    if (dragRef.current.moved) return;
    setSelectedIndex(idx);
  }, []);

  // Locked-60fps 3D spatial choreography loop across all 6 WebGL Shader styles (auto-pauses cleanly in detail view)
  useLayoutEffect(() => {
    tileRefs.current.length = N;
    if (selectedIndex !== null) return undefined;

    let rafId = 0;
    const startNow = performance.now();
    let last = startNow;

    const renderLayout = (now) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w < 720;
      const t = (now - startNow) / 1000;
      const style = activeStyleRef.current;
      const phase = phaseRef.current;
      const tilt = tiltRef.current;

      if (style === 'sphere') {
        const radius = isMobile
          ? Math.min(w * 0.31, h * 0.22, 136)
          : Math.min(w * 0.215, h * 0.245, 198);
        const focal = radius * 3.25;
        const q = quatRef.current;

        for (let i = 0; i < N; i++) {
          const el = tileRefs.current[i];
          if (!el) continue;

          const p = quatRotateVec(q, basePoints[i]);
          const depth = (p.z + 1) * 0.5;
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
        return;
      }

      if (style === 'aurora-helix') {
        const spanX = isMobile ? w * 0.92 : Math.min(w * 0.8, 980);
        const ampY = isMobile ? Math.min(h * 0.16, 110) : Math.min(h * 0.195, 144);

        for (let i = 0; i < N; i++) {
          const el = tileRefs.current[i];
          if (!el) continue;

          const strand = i % 2 === 0 ? 1 : -1;
          const u = ((i / Math.max(1, N) + phase / TWO_PI) % 1 + 1) % 1;
          const uSigned = u - 0.5;
          const angle = u * Math.PI * 3.0 + (strand < 0 ? Math.PI : 0);
          const sx = uSigned * spanX;
          const sy = Math.sin(angle) * ampY + tilt.y * 20;
          const pz = Math.cos(angle);
          const depth = (pz + 1) * 0.5;
          const edgeFade = 1 - smoothstep(0.37, 0.5, Math.abs(uSigned));
          const scale = (isMobile ? 0.54 : 0.58) + 0.44 * depth;
          const rotY = uSigned * 22 + Math.sin(angle) * 14;
          const rotX = -pz * 10;
          const rotZ = pz * 5.5 * strand;
          const opacity = Math.max(0.04, (0.24 + 0.76 * Math.pow(depth, 1.2)) * edgeFade);
          const zIndex = Math.round(100 + pz * 55);

          el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          const isFront = depth > 0.66 && edgeFade > 0.6 ? 'true' : 'false';
          if (el.dataset.front !== isFront) el.dataset.front = isFront;
          const canClick = opacity > 0.22 ? 'auto' : 'none';
          if (el.style.pointerEvents !== canClick) el.style.pointerEvents = canClick;
        }
        return;
      }

      if (style === 'cyber-grid') {
        const rx = isMobile ? Math.min(w * 0.42, 175) : Math.min(w * 0.37, 455);
        const ry = isMobile ? Math.min(h * 0.085, 62) : Math.min(h * 0.095, 74);

        for (let i = 0; i < N; i++) {
          const el = tileRefs.current[i];
          if (!el) continue;

          const theta = (i / Math.max(1, N)) * TWO_PI + phase;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);
          const depth = (cosT + 1) * 0.5;
          const sx = sinT * rx;
          const sy = (1 - cosT) * -ry + (isMobile ? 16 : 22) + tilt.y * 24;
          const scale = (isMobile ? 0.48 : 0.52) + 0.54 * Math.pow(depth, 1.18);
          const rotY = -sinT * (isMobile ? 34 : 42);
          const rotX = (1 - depth) * 10 - tilt.y * 8;
          const opacity = 0.14 + 0.86 * Math.pow(depth, 1.4);
          const zIndex = Math.round(100 + cosT * 60);

          el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          const isFront = depth > 0.82 ? 'true' : 'false';
          if (el.dataset.front !== isFront) el.dataset.front = isFront;
          const canClick = depth > 0.3 ? 'auto' : 'none';
          if (el.style.pointerEvents !== canClick) el.style.pointerEvents = canClick;
        }
        return;
      }

      if (style === 'orbital-rings') {
        const innerCount = Math.min(N, Math.max(4, Math.floor(N * 0.36)));
        const outerCount = Math.max(1, N - innerCount);
        const rxIn = isMobile ? Math.min(w * 0.27, 114) : Math.min(w * 0.205, h * 0.28, 226);
        const rxOut = isMobile ? Math.min(w * 0.44, 182) : Math.min(w * 0.36, h * 0.46, 420);

        for (let i = 0; i < N; i++) {
          const el = tileRefs.current[i];
          if (!el) continue;

          const isInner = i < innerCount;
          const localIdx = isInner ? i : i - innerCount;
          const ringTotal = isInner ? innerCount : outerCount;
          const rx = isInner ? rxIn : rxOut;
          const ry = rx * (isMobile ? 0.62 : 0.54);
          const ang = isInner
            ? (localIdx / ringTotal) * TWO_PI + phase * 1.25
            : (localIdx / ringTotal) * TWO_PI - phase * 0.8 + 0.42;

          const cosA = Math.cos(ang);
          const sinA = Math.sin(ang);
          const depth = (sinA + 1) * 0.5;
          const sx = cosA * rx + tilt.x * (isInner ? 18 : 28);
          const sy = sinA * ry + tilt.y * (isInner ? 12 : 20);
          const scale = (isInner ? 0.56 : 0.52) + 0.44 * depth;
          const rotY = cosA * 18 + tilt.x * 10;
          const rotX = -sinA * 14 + tilt.y * 10;
          const opacity = 0.24 + 0.76 * Math.pow(depth, 1.15);
          const zIndex = Math.round(100 + sinA * 55 + (isInner ? 6 : 0));

          el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          const isFront = depth > 0.68 ? 'true' : 'false';
          if (el.dataset.front !== isFront) el.dataset.front = isFront;
          const canClick = depth > 0.22 ? 'auto' : 'none';
          if (el.style.pointerEvents !== canClick) el.style.pointerEvents = canClick;
        }
        return;
      }

      if (style === 'liquid-wave') {
        const cols = isMobile ? 3 : N <= 10 ? 5 : N <= 15 ? 5 : 6;
        const rows = Math.max(1, Math.ceil(N / cols));
        const usableW = isMobile ? Math.min(w * 0.86, 330) : Math.min(w * 0.76, 860);
        const usableH = isMobile ? Math.min(h * 0.58, 430) : Math.min(h * 0.56, 390);
        const stepX = cols > 1 ? usableW / (cols - 1) : 0;
        const stepY = rows > 1 ? usableH / (rows - 1) : 0;
        const baseScale = isMobile ? 0.68 : Math.min(0.86, Math.max(0.7, usableW / (cols * 195)));
        const cur = cursorRef.current;

        for (let i = 0; i < N; i++) {
          const el = tileRefs.current[i];
          if (!el) continue;

          const row = Math.floor(i / cols);
          const col = i % cols;
          const rowCount = row === rows - 1 ? N - row * cols : cols;
          const xNorm = rowCount > 1 ? col - (rowCount - 1) * 0.5 : 0;
          const yNorm = rows > 1 ? row - (rows - 1) * 0.5 : 0;
          const bx = xNorm * stepX;
          const by = yNorm * stepY;

          const nx = bx / Math.max(1, w);
          const ny = by / Math.max(1, h);
          const distM = cur.active ? Math.hypot(nx - cur.x, ny - cur.y) : 1.0;
          const ripple = cur.active
            ? Math.sin(distM * 18 - t * 4.6) * Math.exp(-distM * 4.2) * 1.15
            : 0;
          const wave = Math.sin(col * 0.85 + t * 1.4 + phase * 0.6) * Math.cos(row * 0.95 - t * 1.1);
          const zLift = wave * 0.55 + ripple * 0.75;

          const sx = bx + tilt.x * 26;
          const sy = by + wave * (isMobile ? 7 : 10) - ripple * 16 + tilt.y * 22;
          const scale = baseScale * (0.94 + 0.14 * Math.max(-0.5, zLift));
          const rotY = Math.cos(col * 0.85 + t * 1.4) * 9 + tilt.x * 16;
          const rotX = Math.sin(row * 0.95 - t * 1.1) * 9 - tilt.y * 14 + ripple * 12;
          const opacity = 0.78 + 0.22 * Math.min(1, Math.max(0, 0.55 + zLift * 0.45));
          const zIndex = Math.round(110 + zLift * 40);

          el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          const isFront = zLift > 0.35 ? 'true' : 'false';
          if (el.dataset.front !== isFront) el.dataset.front = isFront;
          if (el.style.pointerEvents !== 'auto') el.style.pointerEvents = 'auto';
        }
        return;
      }

      // 6. vortex-tunnel — Infinite 3D spiral warp tunnel pulling cards smoothly toward the viewer
      const maxR = isMobile ? Math.min(w * 0.44, 185) : Math.min(w * 0.38, h * 0.44, 425);
      for (let i = 0; i < N; i++) {
        const el = tileRefs.current[i];
        if (!el) continue;

        const u = ((i / Math.max(1, N) + phase / TWO_PI) % 1 + 1) % 1;
        const ang = i * GOLDEN_ANGLE + u * 2.4 + phase * 0.28;
        const r = maxR * (0.18 + Math.pow(u, 1.42) * 0.95);
        const sx = Math.cos(ang) * r + tilt.x * 52 * u;
        const sy = Math.sin(ang) * r * (isMobile ? 0.92 : 0.72) + tilt.y * 36 * u;
        const scale = (isMobile ? 0.24 : 0.28) + Math.pow(u, 1.38) * (isMobile ? 0.72 : 0.8);
        const fadeIn = smoothstep(0.0, 0.24, u);
        const fadeOut = 1 - smoothstep(0.86, 1.0, u);
        const opacity = Math.max(0.03, fadeIn * fadeOut * (0.28 + 0.72 * u));
        const rotY = -Math.cos(ang) * 20 * u;
        const rotX = Math.sin(ang) * 15 * u;
        const rotZ = Math.cos(ang + 0.8) * 5;
        const zIndex = Math.round(40 + u * 160);

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        const isFront = u > 0.66 && u < 0.9 ? 'true' : 'false';
        if (el.dataset.front !== isFront) el.dataset.front = isFront;
        const canClick = u > 0.16 && u < 0.95 ? 'auto' : 'none';
        if (el.style.pointerEvents !== canClick) el.style.pointerEvents = canClick;
      }
    };

    const tick = (now) => {
      const dt = Math.min(2, (now - last) / 16.667);
      last = now;

      const d = dragRef.current;
      const v = velRef.current;
      const tilt = tiltRef.current;
      const style = activeStyleRef.current;

      tilt.x += (tilt.tx - tilt.x) * Math.min(1, 0.08 * dt);
      tilt.y += (tilt.ty - tilt.y) * Math.min(1, 0.08 * dt);

      if (!d.active) {
        const decay = Math.pow(0.93, dt);
        v.x *= decay;
        v.y *= decay;

        const speed = Math.hypot(v.x, v.y);
        if (style === 'sphere') {
          if (speed > 0.00015) {
            const qy = quatFromAxisAngle(0, 1, 0, v.x * dt);
            const qx = quatFromAxisAngle(1, 0, 0, v.y * dt);
            quatRef.current = quatNormalize(quatMul(qx, quatMul(qy, quatRef.current)));
          } else {
            v.x = 0;
            v.y = 0;
            if (!hoveredRef.current) {
              const qAutoY = quatFromAxisAngle(0, 1, 0, 0.0024 * dt);
              const qAutoX = quatFromAxisAngle(1, 0, 0, 0.00045 * dt);
              quatRef.current = quatNormalize(quatMul(qAutoX, quatMul(qAutoY, quatRef.current)));
            }
          }
        } else {
          if (speed > 0.00015) {
            phaseRef.current += (v.x + v.y * 0.6) * dt;
          } else {
            v.x = 0;
            v.y = 0;
            if (!hoveredRef.current) {
              const autoDrift =
                style === 'vortex-tunnel'
                  ? 0.0042
                  : style === 'aurora-helix'
                    ? 0.0028
                    : style === 'cyber-grid'
                      ? 0.0026
                      : style === 'orbital-rings'
                        ? 0.0032
                        : 0.002;
              phaseRef.current += autoDrift * dt;
            }
          }
        }
      }

      renderLayout(now);
      rafId = requestAnimationFrame(tick);
    };

    renderLayout(startNow);
    rafId = requestAnimationFrame(tick);
    const onResize = () => renderLayout(performance.now());
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [skills, N, basePoints, selectedIndex, activeStyle]);

  // Unified drag/swipe, wheel, pointer ripple/tilt, and keyboard controls across all 6 styles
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
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      cursorRef.current = { x: nx, y: ny, active: true };

      const d = dragRef.current;
      if (!d.active) {
        tiltRef.current.tx = nx * 0.9;
        tiltRef.current.ty = ny * 0.9;
        return;
      }

      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.totalDist += Math.hypot(dx, dy);
      if (d.totalDist > 7) d.moved = true;

      const style = activeStyleRef.current;
      if (style === 'sphere') {
        const sens = 0.0052;
        const angY = dx * sens;
        const angX = -dy * sens;
        const qy = quatFromAxisAngle(0, 1, 0, angY);
        const qx = quatFromAxisAngle(1, 0, 0, angX);
        quatRef.current = quatNormalize(quatMul(qx, quatMul(qy, quatRef.current)));
        velRef.current.x = angY * 0.85;
        velRef.current.y = angX * 0.85;
      } else if (style === 'liquid-wave') {
        tiltRef.current.tx = Math.max(-1.2, Math.min(1.2, tiltRef.current.tx + dx * 0.005));
        tiltRef.current.ty = Math.max(-1.2, Math.min(1.2, tiltRef.current.ty + dy * 0.005));
        phaseRef.current += dx * 0.004;
      } else {
        const delta = style === 'vortex-tunnel' ? (dy + dx * 0.5) * 0.0065 : dx * 0.0058;
        phaseRef.current += delta;
        velRef.current.x = delta * 0.85;
        velRef.current.y = 0;
        tiltRef.current.ty = Math.max(-0.9, Math.min(0.9, ny * 0.9));
      }
    };

    const onPointerUp = () => {
      dragRef.current.active = false;
    };

    const onPointerLeave = () => {
      cursorRef.current.active = false;
      tiltRef.current.tx = 0;
      tiltRef.current.ty = 0;
    };

    const onWheel = (e) => {
      if (selectedRef.current !== null) return;
      e.preventDefault();
      const style = activeStyleRef.current;
      if (style === 'sphere') {
        velRef.current.x += (e.deltaX || e.deltaY) * 0.00018;
        velRef.current.y += (e.deltaX ? e.deltaY : 0) * 0.00014;
      } else {
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        velRef.current.x += delta * 0.00024;
      }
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
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [stepDetail]);

  const selected =
    selectedIndex !== null && selectedIndex < skills.length ? skills[selectedIndex] : null;

  return (
    <main
      ref={stageRef}
      className={`skills-page skills-page--${activeStyle}${selected ? ' has-detail' : ''}`}
      data-skills-style={activeStyle}
      aria-label={`Skills ${styleMeta.name}`}
    >
      <div className="spiral-header" aria-hidden={Boolean(selected)}>
        <span>Skills</span>
      </div>

      <div className="sphere-viewport" aria-hidden={Boolean(selected)}>
        <div className="sphere-stage">
          {skills.map((skill, idx) => (
            <article
              key={skill.slug || skill.id}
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
                <SkillGlyph type={skill.glyph} id={skill.slug || skill.id} isLight={isLight} />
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
        <span>{styleMeta.hint}</span>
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
                  <span>Back to Skills</span>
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
