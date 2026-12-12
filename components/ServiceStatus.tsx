'use client';

import { useEffect, useState } from 'react';

type State = 'checking' | 'connected' | 'missing' | 'error';

export default function ServiceStatus() {
  const [deepseek, setDeepseek] = useState<State>('checking');
  const [tts, setTts] = useState<State>('checking');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fetch('/api/ai/status', { cache: 'no-store' });
        if (!response.ok) throw new Error(`status ${response.status}`);
        const data = await response.json();
        if (!active) return;
        setDeepseek(data?.deepseek?.configured ? 'connected' : 'missing');
        setTts(data?.tts?.configured ? 'connected' : 'missing');
      } catch {
        if (active) { setDeepseek('error'); setTts('error'); }
      }
    })();
    return () => { active = false; };
  }, []);

  const label = (state: State) => state === 'connected' ? '已配置' : state === 'missing' ? '未配置' : state === 'error' ? '检查失败' : '检查中';
  const color = (state: State) => state === 'connected' ? '#b8e986' : state === 'missing' ? '#e0b45c' : '#8a8f98';

  return (
    <div title="配置存在不等于服务调用成功，以实际问答和朗读结果为准。" aria-live="polite" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', margin: '2px 0 4px', fontSize: '9px', letterSpacing: '0.12em', color: '#8a8f98' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
        <i style={{ width: 5, height: 5, borderRadius: '50%', background: color(deepseek), display: 'inline-block' }} />
        DEEPSEEK · {label(deepseek)}
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
        <i style={{ width: 5, height: 5, borderRadius: '50%', background: color(tts), display: 'inline-block' }} />
        DOUBAO TTS · {label(tts)}
      </span>
    </div>
  );
}
