'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const Viewport = dynamic(() => import('./TwinViewport'), { ssr: false, loading: Placeholder });
function Placeholder() {
  return <div className="twin-canvas" data-deferred-city="true"><div className="twin-loading-cover" role="status">正在准备城市空间…</div></div>;
}

/** Preserve layout and controls; allocate the city only when readers approach it. */
export default function DeferredTwinViewport({ rotationMode }: { rotationMode: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) timer = setTimeout(() => { setReady(true); observer.disconnect(); }, 160);
    }, { rootMargin: '200px' });
    observer.observe(node);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, []);
  return <div ref={root}>{ready ? <Viewport rotationMode={rotationMode} /> : <Placeholder />}</div>;
}
