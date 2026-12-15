'use client';
import { useEffect, useRef } from 'react';
import { useUIStore } from '@/lib/stores/UIStore';
import { visualDynamics } from '@/lib/visualDynamics';
/** Velocity is a visual cue, never a carbon measurement. */
export default function InteractionAtmosphere() {
  const ref = useRef<HTMLDivElement>(null), reduced = useUIStore(s => s.reduced);
  useEffect(() => {
    if (reduced) return;
    const surface = ref.current;
    let frame = 0, previous = { x: 0, y: 0, time: 0 }, lastInput = 0;
    const move = (e: PointerEvent) => { const time = performance.now(), dt = time - previous.time;
      if (dt > 0 && dt < 160) visualDynamics.velocity = Math.min(1, Math.hypot(e.clientX - previous.x,e.clientY - previous.y) / dt / 3);
      previous = { x: e.clientX, y: e.clientY, time };
      wake();
    };
    const input = (e: Event) => { if (!(e.target instanceof HTMLInputElement) || e.target.type !== 'range') return;
      const now = performance.now(); visualDynamics.impulse = Math.min(1, .25 + 150 / Math.max(40, now - lastInput)); lastInput = now;
      wake();
    };
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      visualDynamics.velocity = 0;
      visualDynamics.impulse = 0;
      if (surface) {
        surface.style.setProperty('--speed', '0');
        surface.dataset.speed = '0.00';
      }
    }
    function loop() {
      frame = 0;
      visualDynamics.velocity *= .94;
      visualDynamics.impulse *= .965;
      const energy = Math.max(visualDynamics.velocity,visualDynamics.impulse);
      if (energy < .0005 || document.hidden) { reset(); return; }
      if (surface) { surface.style.setProperty('--speed', energy.toFixed(3)); surface.dataset.speed = energy.toFixed(2); }
      frame = requestAnimationFrame(loop);
    }
    function wake() {
      if (!frame && !document.hidden && (visualDynamics.velocity || visualDynamics.impulse)) frame = requestAnimationFrame(loop);
    }
    function visibility() { if (document.hidden) reset(); else wake(); }
    wake();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('carbon-visual-impulse', wake);
    document.addEventListener('input', input, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    return () => {
      reset();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('carbon-visual-impulse', wake);
      document.removeEventListener('input', input);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [reduced]);
  return <div ref={ref} className="interaction-atmosphere" aria-hidden="true"><i/><i/><i/></div>;
}
