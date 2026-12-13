import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], .spiral-plate, .sphere-tile';
const DRAG_STAGE_SELECTOR = '.projects-page:not(.has-detail), .skills-page:not(.has-detail)';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    document.documentElement.classList.add('has-custom-cursor');

    let visible = false;
    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let rafId = 0;
    let running = false;
    let last = 0;

    const setVisibility = (next) => {
      if (visible === next) return;
      visible = next;
      const val = next ? 'true' : 'false';
      dot.dataset.visible = val;
      ring.dataset.visible = val;
    };

    const updateMode = (target) => {
      if (!(target instanceof Element)) return;
      let mode = 'default';
      if (target.closest(INTERACTIVE_SELECTOR)) {
        mode = 'pointer';
      } else if (target.closest(DRAG_STAGE_SELECTOR)) {
        mode = 'drag';
      }
      if (dot.dataset.mode !== mode) dot.dataset.mode = mode;
      if (ring.dataset.mode !== mode) ring.dataset.mode = mode;
    };

    const tick = (now) => {
      const dt = Math.min(2, (now - last) / 16.667);
      last = now;

      const dx = tx - rx;
      const dy = ty - ry;
      if (Math.hypot(dx, dy) < 0.18) {
        rx = tx;
        ry = ty;
        ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        running = false;
        rafId = 0;
        return;
      }

      const ease = Math.min(1, 0.34 * dt);
      rx += dx * ease;
      ry += dy * ease;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!running) {
        running = true;
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        rx = tx;
        ry = ty;
        ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        setVisibility(true);
      }
      dot.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      updateMode(e.target);
      wake();
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      dot.dataset.pressed = 'true';
      ring.dataset.pressed = 'true';
      updateMode(e.target);
    };

    const onPointerUp = () => {
      dot.dataset.pressed = 'false';
      ring.dataset.pressed = 'false';
    };

    const onHide = () => {
      setVisibility(false);
      dot.dataset.pressed = 'false';
      ring.dataset.pressed = 'false';
    };

    const onMouseOut = (e) => {
      if (!e.relatedTarget) onHide();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('mouseout', onMouseOut, { passive: true });
    window.addEventListener('blur', onHide);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('blur', onHide);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        className="luxury-cursor-ring"
        data-visible="false"
        data-mode="default"
        data-pressed="false"
        aria-hidden="true"
      >
        <span className="luxury-cursor-ring-inner" />
      </div>
      <div
        ref={dotRef}
        className="luxury-cursor-dot"
        data-visible="false"
        data-mode="default"
        data-pressed="false"
        aria-hidden="true"
      />
    </>
  );
}
