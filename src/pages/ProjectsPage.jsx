import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fetchProjects } from '../api/portfolioApi.js';
import ArrowIcon from '../components/ArrowIcon.jsx';
import { ProjectArtwork } from '../components/ProjectArtwork.jsx';
import { PROJECTS_COLLECTION } from '../data/projects.js';
import { getProjectsStyleMeta } from '../data/projectStyles.js';
import { useTheme } from '../theme.jsx';

export { ProjectArtwork };

function wrapIndex(i, n) {
  return ((i % n) + n) % n;
}

export default function ProjectsPage({ projectsStyle = 'spiral' }) {
  const { theme } = useTheme();
  const isLight = theme === 'sapphire';
  const styleMeta = getProjectsStyleMeta(projectsStyle);
  const activeStyle = styleMeta.id;
  const activeStyleRef = useRef(activeStyle);
  const [projects, setProjects] = useState(PROJECTS_COLLECTION);
  const N = projects.length;
  const stageRef = useRef(null);
  const itemRefs = useRef([]);
  const innerItemRefs = useRef([]);
  const outerClipRef = useRef(null);
  const innerClipRef = useRef(null);
  const detailFrameRef = useRef(null);
  const morphFromRef = useRef(null);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const zoomRef = useRef(0);
  const zoomTargetRef = useRef(0);
  const snapTimerRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startTarget: 0, moved: false });

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [inspectWall, setInspectWall] = useState(null); // null | 'outer' | 'inner'
  const inspectWallRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const selectedRef = useRef(null);
  const innerOffset = Math.round(N * 0.5);

  useEffect(() => {
    activeStyleRef.current = activeStyle;
    if (activeStyle !== 'museum-rotunda') {
      setInspectWall(null);
      zoomRef.current = 0;
      zoomTargetRef.current = 0;
      window.__ypSetProjectsCamera?.(0, 0);
    }
  }, [activeStyle]);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((remote) => {
        if (active && Array.isArray(remote) && remote.length > 0) {
          setProjects(remote);
          setActiveIndex((prev) => (prev < remote.length ? prev : 0));
          setSelectedIndex((prev) => (prev !== null && prev < remote.length ? prev : null));
        }
      })
      .catch(() => {
        // Fallback smoothly to bundled projects if API server is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    selectedRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    inspectWallRef.current = inspectWall;
    zoomTargetRef.current = inspectWall === 'inner' ? -1 : inspectWall === 'outer' ? 1 : 0;
    wakeSpiralRef.current();
  }, [inspectWall]);

  // Smooth shared-element FLIP morph from the focused 3D plate into the left Detail artwork column
  useLayoutEffect(() => {
    if (selectedIndex === null) return undefined;
    const fromRect = morphFromRef.current;
    const el = detailFrameRef.current;
    morphFromRef.current = null;
    if (!fromRect || !el) return undefined;

    const toRect = el.getBoundingClientRect();
    if (!toRect.width || !toRect.height) return undefined;

    const dx = fromRect.left + fromRect.width * 0.5 - (toRect.left + toRect.width * 0.5);
    const dy = fromRect.top + fromRect.height * 0.5 - (toRect.top + toRect.height * 0.5);
    const sx = Math.max(0.25, fromRect.width / toRect.width);
    const sy = Math.max(0.25, fromRect.height / toRect.height);

    el.style.transition = 'none';
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    // Force style flush so the browser animates from the exact plate rect into the detail column
    el.getBoundingClientRect();
    el.style.transition = 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';

    const clearTimer = window.setTimeout(() => {
      if (el) {
        el.style.transition = '';
        el.style.transform = '';
      }
    }, 520);

    return () => {
      window.clearTimeout(clearTimer);
    };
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
        const isInnerDetail =
          activeStyleRef.current === 'museum-rotunda' && inspectWallRef.current === 'inner';
        const nextSelected = isInnerDetail
          ? wrapIndex(nextTarget - innerOffset, N)
          : wrapIndex(nextTarget, N);
        setSelectedIndex(nextSelected);
      }
    },
    [N, innerOffset]
  );

  const focusIndex = useCallback(
    (targetMod) => {
      window.clearTimeout(snapTimerRef.current);
      const cur = Math.round(targetRef.current);
      const curMod = wrapIndex(cur, N);
      let diff = targetMod - curMod;
      if (diff > N / 2) diff -= N;
      if (diff < -N / 2) diff += N;
      targetRef.current = cur + diff;
      wakeSpiralRef.current();
    },
    [N]
  );

  const handlePlateClick = useCallback(
    (idx, wall = 'outer') => {
      if (dragRef.current.moved) return;
      if (activeStyleRef.current === 'museum-rotunda') {
        const isInner = wall === 'inner';
        const relWall = isInner
          ? ((idx - progressRef.current + innerOffset) % N + N + N * 0.5) % N - N * 0.5
          : ((idx - progressRef.current) % N + N + N * 0.5) % N - N * 0.5;
        const targetMod = isInner ? wrapIndex(idx + innerOffset, N) : idx;

        if (inspectWallRef.current === wall && Math.abs(relWall) < 0.35) {
          const el = isInner ? innerItemRefs.current[idx] : itemRefs.current[idx];
          if (el) morphFromRef.current = el.getBoundingClientRect();
          focusIndex(targetMod);
          setSelectedIndex(idx);
        } else {
          focusIndex(targetMod);
          setInspectWall(wall);
        }
        return;
      }

      const rel = ((idx - progressRef.current) % N + N + N * 0.5) % N - N * 0.5;
      if (Math.abs(rel) < 0.35) {
        const el = itemRefs.current[idx];
        if (el) morphFromRef.current = el.getBoundingClientRect();
        focusIndex(idx);
        setSelectedIndex(idx);
      } else {
        focusIndex(idx);
      }
    },
    [N, innerOffset, focusIndex]
  );

  // On-demand 60fps 3D Spiral Gallery loop (sleeps completely at rest for zero idle CPU/GPU work!)
  const wakeSpiralRef = useRef(() => {});

  useLayoutEffect(() => {
    itemRefs.current.length = N;
    innerItemRefs.current.length = N;
    let rafId = 0;
    let running = false;
    let last = 0;

    const applyTransforms = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w < 720;
      const style = activeStyleRef.current;

      if (style === 'museum-rotunda') {
        // Synchronized pinhole 3D projection matching SPIRAL_BG_FS Mode 6
        // Responsive aspect adaptation keeps both walls framed cleanly on desktop, tablet, and phone portrait
        const aspect = w / Math.max(1, h);
        const narrow = Math.max(0, Math.min(1, (1.35 - aspect) / 0.85));
        const focal = 1.08 + (0.64 - 1.08) * narrow;
        const yawWalk = -2.06 - 0.14 * narrow;

        // Signed zoom: 0 = walk-round corridor, +1 = focus RIGHT outer wall (R=4.60), -1 = focus LEFT inner column (R=2.25)
        const signedZoom = zoomRef.current;
        const outZoom = Math.max(0, signedZoom);
        const inZoom = Math.max(0, -signedZoom);
        const rOut = 4.6;
        const rInSurf = 2.25;
        const camR = 3.22 + (2.48 - 3.22) * outZoom + (4.18 - 3.22) * inZoom;
        const yaw = yawWalk + -yawWalk * outZoom + (-Math.PI - yawWalk) * inZoom;
        const cy = Math.cos(yaw);
        const sy = Math.sin(yaw);
        const focalPx = focal * h;
        const angleStepWalk = 0.28 + 0.2 * narrow;
        const angleStepFocus = 0.34;
        const angleStep = angleStepWalk + (angleStepFocus - angleStepWalk) * outZoom;
        const basePhi = (-1.22 - 0.12 * narrow) * (1 - outZoom);
        const plateY = 0.08 - 0.02 * narrow;
        const outerScaleCoeff = 1.98 + 1.12 * narrow;
        const outerScaleMax = 0.94 + 0.04 * narrow;

        // Exact sub-pixel screen X of BOTH vertical silhouettes of the curved left inner column
        const alphaSil = Math.asin(Math.min(0.99, rInSurf / camR));
        const deltaRight = -(Math.PI - alphaSil) - yaw;
        const deltaLeft = -(Math.PI + alphaSil) - yaw;
        const colRightX =
          deltaRight < -1.32
            ? -w
            : deltaRight > 1.32
              ? w * 2
              : w * 0.5 + Math.tan(deltaRight) * focalPx;
        const colLeftX =
          deltaLeft < -1.32
            ? -w
            : deltaLeft > 1.32
              ? w * 2
              : w * 0.5 + Math.tan(deltaLeft) * focalPx;

        const outerFadeInZoom = Math.max(0, 1 - inZoom * 2.2);
        const innerFadeOutZoom = Math.max(0, 1 - outZoom * 2.1);

        if (outerClipRef.current) {
          if (outerFadeInZoom <= 0.01) {
            outerClipRef.current.style.clipPath = 'inset(0 100% 0 0)';
          } else {
            const leftClip = Math.max(0, Math.min(w, colRightX));
            outerClipRef.current.style.clipPath =
              leftClip > 1 ? `inset(0 0 0 ${leftClip.toFixed(1)}px)` : 'none';
          }
        }
        if (innerClipRef.current) {
          if (innerFadeOutZoom <= 0.01 || colRightX <= 1 || colLeftX >= w - 1) {
            innerClipRef.current.style.clipPath = 'inset(0 100% 0 0)';
          } else {
            const leftClip = Math.max(0, Math.min(w, colLeftX));
            const rightClip = Math.max(0, Math.min(w, w - colRightX));
            innerClipRef.current.style.clipPath =
              leftClip > 1 || rightClip > 1
                ? `inset(0 ${rightClip.toFixed(1)}px 0 ${leftClip.toFixed(1)}px)`
                : 'none';
          }
        }

        window.__ypSetProjectsCamera?.(progressRef.current * angleStep, signedZoom);

        for (let i = 0; i < N; i++) {
          const el = itemRefs.current[i];
          if (!el) continue;

          if (outerFadeInZoom <= 0.01) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            if (el.dataset.active !== 'false') el.dataset.active = 'false';
            continue;
          }

          const rel = ((i - progressRef.current) % N + N + N * 0.5) % N - N * 0.5;
          const phi = basePhi - rel * angleStep;

          const wx = Math.sin(phi) * rOut;
          const wz = Math.cos(phi) * rOut;
          const vx = wx;
          const vy = plateY - 0.04;
          const vz = wz - camR;

          // World -> Camera space (matching GLSL rotY(yaw))
          const cx = vx * cy - vz * sy;
          const cz = vx * sy + vz * cy;

          if (cz < 0.65) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            continue;
          }

          const sx = (cx / cz) * focalPx;
          const syPx = -(vy / cz) * focalPx;

          // Wall inward normal -> exact CSS rotateY so every plate hugs the curved museum wall
          const nwx = -Math.sin(phi);
          const nwz = -Math.cos(phi);
          const ncx = nwx * cy - nwz * sy;
          const ncz = nwx * sy + nwz * cy;
          const rawRotY = Math.atan2(ncx, -ncz) * (180 / Math.PI);
          const rotY = Math.max(-72, Math.min(72, rawRotY));

          const scaleBase = outerScaleCoeff / cz;
          const scale = Math.max(0.32, Math.min(outerScaleMax, scaleBase));

          // Outer plates are physically clipped behind the left column edge by outerClipRef; keep Look-Closer fades symmetrical
          const edgeCoord = outZoom > 0.01 ? Math.abs(sx) * outZoom + sx * (1 - outZoom) : sx;
          const edgeFade = 1 - Math.max(0, Math.min(1, (edgeCoord - w * (0.54 + 0.22 * outZoom)) / 160));
          const distFade = Math.max(0.32, Math.min(1, 1.38 - cz * 0.11));
          const opacity = Math.max(0, Math.min(1, edgeFade * distFade * outerFadeInZoom));
          const zIndex = Math.round(220 - cz * 26);

          el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${syPx.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          const isFocused = outZoom > 0.55 && Math.abs(rel) < 0.35;
          const isActive = isFocused ? 'true' : 'false';
          if (el.dataset.active !== isActive) el.dataset.active = isActive;
          const isBehindColumn = w * 0.5 + sx < colRightX - 24;
          const canClick = opacity > 0.16 && !isBehindColumn ? 'auto' : 'none';
          if (el.style.pointerEvents !== canClick) el.style.pointerEvents = canClick;
        }

        // Companion plates mounted flush along the LEFT curved inner column wall (R_in = 2.25)
        // Clipped strictly at [colLeftX, colRightX] by innerClipRef so edges never poke past either curved column corner!
        const rIn = 2.255;
        const innerStepWalk = 0.38 + 0.1 * narrow;
        const innerStepFocus = 0.62 + 0.16 * narrow;
        const innerStep = innerStepWalk + (innerStepFocus - innerStepWalk) * inZoom;
        const basePhiIn = (-0.32 - 0.1 * narrow) * (1 - inZoom);
        const innerScaleCoeff = 1.08 + 0.14 * narrow + (0.68 + 0.24 * narrow) * inZoom;
        const innerScaleMax = 0.94 + 0.04 * narrow;

        for (let i = 0; i < N; i++) {
          const el = innerItemRefs.current[i];
          if (!el) continue;

          if (innerFadeOutZoom <= 0.01 || colRightX <= 1) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            if (el.dataset.active !== 'false') el.dataset.active = 'false';
            continue;
          }

          const relIn = ((i - progressRef.current + innerOffset) % N + N + N * 0.5) % N - N * 0.5;
          const phiIn = basePhiIn - relIn * innerStep;

          const wx = Math.sin(phiIn) * rIn;
          const wz = Math.cos(phiIn) * rIn;
          const vx = wx;
          const vy = plateY - 0.04;
          const vz = wz - camR;

          const cx = vx * cy - vz * sy;
          const cz = vx * sy + vz * cy;

          // Outward column surface normal
          const nwx = Math.sin(phiIn);
          const nwz = Math.cos(phiIn);
          const ncx = nwx * cy - nwz * sy;
          const ncz = nwx * sy + nwz * cy;

          // True geometric cylinder backface cull: normal dot vector-to-camera = camR*cos(phiIn) - rIn
          const distCam = Math.hypot(vx, vz);
          const cosIncidence = (camR * Math.cos(phiIn) - rIn) / Math.max(0.001, distCam);

          // Cull plates once they have wrapped past the true cylinder tangent horizon onto the back face
          if (cz < 0.48 || cosIncidence <= 0.015) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            if (el.dataset.active !== 'false') el.dataset.active = 'false';
            continue;
          }

          const sx = (cx / cz) * focalPx;
          const syPx = -(vy / cz) * focalPx;
          // True cylinder tangent foreshortening so the frame curves naturally into both column corners
          const rawRotY = Math.atan2(ncx, Math.max(0.06, -ncz)) * (180 / Math.PI);
          const rotY = Math.max(-78, Math.min(78, rawRotY));
          const scale = Math.max(0.32, Math.min(innerScaleMax, innerScaleCoeff / cz));

          // Keep solid museum contrast across the entire column face; only fade gently at the true tangent crease
          const wrapFade = Math.min(1, Math.max(0, (cosIncidence - 0.015) / 0.085));
          const sideEdgeFade = 1 - Math.max(0, Math.min(1, (Math.abs(sx) - w * 0.62) / 140));
          const opacity = Math.max(0, Math.min(1, wrapFade * sideEdgeFade * innerFadeOutZoom));
          const zIndex = Math.round(250 - cz * 26);

          el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${sx.toFixed(1)}px, ${syPx.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          const isFocused = inZoom > 0.55 && Math.abs(relIn) < 0.35;
          const isActive = isFocused ? 'true' : 'false';
          if (el.dataset.active !== isActive) el.dataset.active = isActive;
          const screenX = w * 0.5 + sx;
          const isOutsideColumn = screenX > colRightX + 20 || screenX < colLeftX - 20;
          const canClick = opacity > 0.18 && !isOutsideColumn ? 'auto' : 'none';
          if (el.style.pointerEvents !== canClick) el.style.pointerEvents = canClick;
        }
        return;
      }

      for (let i = 0; i < N; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const rel = ((i - progressRef.current) % N + N + N * 0.5) % N - N * 0.5;
        const absRel = Math.abs(rel);

        let x = 0;
        let y = 0;
        let z = 0;
        let rotX = 0;
        let rotY = 0;
        let rotZ = 0;
        let scale = 0.76;
        let opacity = 1;
        let zIndex = 100;

        if (style === 'spiral') {
          const rx = isMobile ? Math.min(w * 0.42, 185) : Math.min(w * 0.255, h * 0.44, 335);
          const ry = isMobile ? Math.min(h * 0.125, 94) : Math.min(h * 0.115, 92);
          const rz = isMobile ? 210 : 250;
          const theta = rel * 0.86;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);
          const frontness = Math.max(0, (cosT + 1) * 0.5);

          x = sinT * rx;
          y = rel * ry - (1 - cosT) * (isMobile ? 12 : 16);
          z = (cosT + 1) * (rz * 0.5) + 14;
          rotY = -theta * (isMobile ? 26 : 31);
          rotZ = -rel * (isMobile ? 3.4 : 4.0);
          scale = isMobile ? 0.54 + 0.28 * frontness : 0.5 + 0.26 * frontness;
          opacity = Math.max(0.08, Math.pow(frontness, 1.38));
          zIndex = Math.round(100 + cosT * 50);
        } else if (style === 'prism-deck') {
          // 1. Prism Horizon Deck — Symmetrical 3D Coverflow Stage
          const sgn = rel === 0 ? 0 : rel > 0 ? 1 : -1;
          const baseSpread = isMobile ? Math.min(w * 0.34, 150) : Math.min(w * 0.21, 260);
          const extraSpread = isMobile ? Math.min(w * 0.16, 68) : Math.min(w * 0.115, 138);
          const focus = Math.max(0, 1 - absRel * 0.38);

          x = sgn * (Math.min(absRel, 1) * baseSpread + Math.max(0, absRel - 1) * extraSpread);
          y = Math.min(absRel, 2.2) * (isMobile ? 6 : 8);
          z = focus * (isMobile ? 160 : 220);
          rotY = -sgn * Math.min(48, Math.pow(absRel, 0.78) * (isMobile ? 32 : 38));
          scale = (isMobile ? 0.54 : 0.52) + 0.3 * Math.pow(focus, 1.15);
          opacity = Math.max(0.1, Math.pow(focus, 1.32));
          zIndex = Math.round(150 - absRel * 28);
        } else if (style === 'architect-planes') {
          // 2. Architectural Planes — Diagonal Isometric 3D Depth Cascade
          const stepX = isMobile ? Math.min(w * 0.26, 108) : Math.min(w * 0.165, 205);
          const stepY = isMobile ? Math.min(h * 0.11, 74) : Math.min(h * 0.115, 86);
          const focus = Math.max(0, 1 - absRel * 0.36);

          x = rel * stepX;
          y = -rel * stepY;
          z = 210 - absRel * (isMobile ? 85 : 105);
          rotY = (isMobile ? -14 : -20) - rel * 4.5;
          rotX = 5.5;
          rotZ = -1.8;
          scale = (isMobile ? 0.52 : 0.50) + 0.31 * Math.pow(focus, 1.1);
          opacity = Math.max(0.09, Math.pow(focus, 1.35));
          zIndex = Math.round(150 - absRel * 28);
        } else if (style === 'celestial-arc') {
          // 3. Celestial Ring Stage — Wide Sweeping 3D Amphitheater Arc
          const theta = rel * (isMobile ? 0.68 : 0.62);
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);
          const frontness = Math.max(0, (cosT + 1) * 0.5);
          const rx = isMobile ? Math.min(w * 0.48, 210) : Math.min(w * 0.355, 430);
          const ry = isMobile ? Math.min(h * 0.13, 86) : Math.min(h * 0.145, 110);

          x = sinT * rx;
          y = (1 - cosT) * -ry + (isMobile ? 16 : 22);
          z = frontness * (isMobile ? 190 : 250);
          rotY = -theta * (isMobile ? 34 : 42);
          rotX = (1 - frontness) * 10;
          scale = (isMobile ? 0.5 : 0.48) + 0.32 * Math.pow(frontness, 1.2);
          opacity = Math.max(0.08, Math.pow(frontness, 1.4));
          zIndex = Math.round(100 + cosT * 55);
        } else if (style === 'liquid-ribbon') {
          // 4. Liquid Silk Wave — Undulating 3D Sinusoidal Wave Ribbon
          const stepX = isMobile ? Math.min(w * 0.38, 165) : Math.min(w * 0.22, 265);
          const ampY = isMobile ? Math.min(h * 0.12, 82) : Math.min(h * 0.145, 108);
          const focus = Math.max(0, 1 - absRel * 0.36);

          x = rel * stepX;
          y = Math.sin(rel * 1.35) * ampY;
          z = (Math.cos(rel * 0.95) + 1) * (isMobile ? 80 : 115) + 20;
          rotY = -Math.sin(rel * 1.1) * (isMobile ? 20 : 26);
          rotX = -Math.sin(rel * 1.35) * 6;
          rotZ = Math.cos(rel * 1.35) * (isMobile ? 4.5 : 6.2);
          scale = (isMobile ? 0.54 : 0.52) + 0.28 * Math.pow(focus, 1.1);
          opacity = Math.max(0.1, Math.pow(focus, 1.3));
          zIndex = Math.round(150 - absRel * 26);
        } else {
          // 5. Tesla Arc Field — Electromagnetic 3D Levitation Stage along charged polarity rail
          const sgn = rel === 0 ? 0 : rel > 0 ? 1 : -1;
          const focus = Math.max(0, 1 - absRel * 0.34);
          const spanX = isMobile ? Math.min(w * 0.38, 165) : Math.min(w * 0.23, 285);
          const levY = isMobile ? Math.min(h * 0.095, 64) : Math.min(h * 0.11, 82);

          x = rel * spanX;
          y = Math.sin(rel * 1.95) * levY;
          z = focus * (isMobile ? 200 : 275) + (1 - focus) * 24;
          rotY = -sgn * Math.min(34, absRel * (isMobile ? 20 : 24));
          rotX = -Math.sin(rel * 1.95) * 8;
          rotZ = Math.sin(rel * 2.1) * (isMobile ? 3.5 : 4.8);
          scale = (isMobile ? 0.52 : 0.50) + 0.32 * Math.pow(focus, 1.12);
          opacity = Math.max(0.12, Math.pow(focus, 1.25));
          zIndex = Math.round(150 - absRel * 26);
        }

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        if (el.style.pointerEvents !== 'auto') el.style.pointerEvents = 'auto';
        const isActive = absRel < 0.35 ? 'true' : 'false';
        if (el.dataset.active !== isActive) el.dataset.active = isActive;
      }
    };

    const tick = (now) => {
      const dt = Math.min(2, (now - last) / 16.667);
      last = now;

      const diff = targetRef.current - progressRef.current;
      const zDiff = zoomTargetRef.current - zoomRef.current;
      let settled = true;
      if (Math.abs(diff) < 0.0008 && !dragRef.current.active) {
        progressRef.current = targetRef.current;
      } else {
        progressRef.current += diff * Math.min(1, 0.14 * dt);
        settled = false;
      }

      if (Math.abs(zDiff) < 0.0008) {
        zoomRef.current = zoomTargetRef.current;
      } else {
        zoomRef.current += zDiff * Math.min(1, 0.13 * dt);
        settled = false;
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
  }, [projects, N, innerOffset, activeStyle]);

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
      if (e.key === 'Escape') {
        if (selectedRef.current !== null) {
          e.preventDefault();
          setSelectedIndex(null);
        } else if (inspectWallRef.current !== null) {
          e.preventDefault();
          setInspectWall(null);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepTo(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepTo(-1);
      } else if (e.key === 'Enter' && selectedRef.current === null) {
        e.preventDefault();
        if (activeStyleRef.current === 'museum-rotunda' && inspectWallRef.current === null) {
          setInspectWall('outer');
        } else {
          const isInner =
            activeStyleRef.current === 'museum-rotunda' && inspectWallRef.current === 'inner';
          const idx = isInner
            ? wrapIndex(activeIndexRef.current - innerOffset, N)
            : activeIndexRef.current;
          const el = isInner ? innerItemRefs.current[idx] : itemRefs.current[idx];
          if (el) morphFromRef.current = el.getBoundingClientRect();
          setSelectedIndex(idx);
        }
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
  }, [N, innerOffset, scheduleSnap, stepTo]);

  const current = projects[activeIndex] || projects[0];
  const selected =
    selectedIndex !== null && selectedIndex < projects.length ? projects[selectedIndex] : null;

  const isRotunda = activeStyle === 'museum-rotunda';
  const isLookingCloser = isRotunda && inspectWall !== null;

  return (
    <main
      ref={stageRef}
      className={`projects-page projects-page--${activeStyle}${isLookingCloser ? ' is-inspecting' : ''}${selected ? ' has-detail' : ''}`}
      data-projects-style={activeStyle}
      data-inspect-wall={inspectWall || ''}
      aria-label={`Projects ${styleMeta.name}`}
      onClick={(e) => {
        if (
          isLookingCloser &&
          !selected &&
          !dragRef.current.moved &&
          !e.target.closest('.spiral-plate, button, a')
        ) {
          setInspectWall(null);
        }
      }}
    >
      {!isRotunda && (
        <div className="spiral-header">
          <span>Selected Works</span>
        </div>
      )}

      <div className="spiral-viewport" aria-hidden={Boolean(selected)}>
        {isRotunda ? (
          <>
            <div ref={outerClipRef} className="rotunda-wall-clip rotunda-wall-clip--outer">
              <div className="spiral-track">
                {projects.map((project, idx) => (
                  <article
                    key={project.slug || project.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    className="spiral-plate"
                    onClick={() => handlePlateClick(idx, 'outer')}
                  >
                    <div className="spiral-plate-visual">
                      <ProjectArtwork
                        type={project.art}
                        id={project.slug || project.id}
                        isLight={isLight}
                      />
                      <span className="spiral-plate-num">{project.num}</span>
                      <span className="spiral-plate-year">{project.year}</span>
                    </div>
                    <div className="spiral-plate-foot">
                      <h2 className="spiral-plate-title">{project.title}</h2>
                      <span className="spiral-plate-tags">{project.tags.join(' · ')}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div ref={innerClipRef} className="rotunda-wall-clip rotunda-wall-clip--inner">
              <div className="spiral-track">
                {projects.map((project, idx) => (
                  <article
                    key={`${project.slug || project.id}-left`}
                    ref={(el) => {
                      innerItemRefs.current[idx] = el;
                    }}
                    className="spiral-plate spiral-plate--rotunda-left"
                    onClick={() => handlePlateClick(idx, 'inner')}
                  >
                    <div className="spiral-plate-visual">
                      <ProjectArtwork
                        type={project.art}
                        id={`${project.slug || project.id}-left`}
                        isLight={isLight}
                      />
                      <span className="spiral-plate-num">{project.num}</span>
                      <span className="spiral-plate-year">{project.year}</span>
                    </div>
                    <div className="spiral-plate-foot">
                      <h2 className="spiral-plate-title">{project.title}</h2>
                      <span className="spiral-plate-tags">{project.tags.join(' · ')}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="spiral-track">
            {projects.map((project, idx) => (
              <article
                key={project.slug || project.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="spiral-plate"
                onClick={() => handlePlateClick(idx)}
              >
                <div className="spiral-plate-visual">
                  <ProjectArtwork
                    type={project.art}
                    id={project.slug || project.id}
                    isLight={isLight}
                  />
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
        )}
      </div>

      {!isRotunda && (
        <div className="spiral-micro-hint" aria-hidden={Boolean(selected)}>
          <span className="spiral-micro-count">
            {current ? current.num : '00'} / {String(N).padStart(2, '0')}
          </span>
          <span className="spiral-micro-sep" aria-hidden="true" />
          <span>{styleMeta.hint}</span>
        </div>
      )}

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
              <div ref={detailFrameRef} className="project-detail-frame">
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
                  <span>Back to Projects</span>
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
