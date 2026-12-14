'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Keep heavy children unmounted until visible; mobile users choose when to load. */
export default function LightweightScene({ children, label }: { children: (explicitlyRequested: boolean) => ReactNode; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false), [requested, setRequested] = useState(false), [near, setNear] = useState(false);
  const [explicitlyRequested, setExplicitlyRequested] = useState(false);
  useEffect(() => {
    setReady(true);
    setRequested(!window.matchMedia('(max-width: 767px)').matches);
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '160px' });
    observer.observe(element); return () => observer.disconnect();
  }, []);
  return <div ref={root} className="scene-load-gate">{ready && requested && near ? children(explicitlyRequested) : <div className="scene-lightweight">
    <svg viewBox="0 0 320 140" aria-hidden="true"><path d="M15 125H305M35 125V65H85V125M100 125V30H160V125M175 125V50H220V125M240 125V80H282V125M48 78H70M48 94H70M112 45H145M112 64H145M112 83H145M188 65H207M188 84H207" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M26 125V107M292 125V100" stroke="currentColor" strokeWidth="3" /><circle cx="26" cy="100" r="10" fill="currentColor" opacity=".35" /><circle cx="292" cy="93" r="12" fill="currentColor" opacity=".35" /></svg>
    <strong>{label}</strong><p>先阅读内容，也可以打开三维场景，旋转观察空间细节。下方的参数和计算可以直接使用。</p>
    <button type="button" onClick={() => { setExplicitlyRequested(true); setRequested(true); setNear(true); }}>加载三维场景</button>
  </div>}</div>;
}
