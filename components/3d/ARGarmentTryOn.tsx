'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Camera, Check, Loader2, RefreshCw, ScanFace, Sparkles, X } from 'lucide-react';
import { GARMENTS, annualGarmentAllocation } from '@/lib/wardrobe';
import { askEvidence } from '@/lib/visualDynamics';
import { BAILIAN_GARMENTS, getBailianGarment, type BailianGarmentId } from '@/lib/tryon/bailianGarments';
import { evaluatePose, usePoseLandmarker, type PoseEvaluation } from '@/lib/hooks/usePoseLandmarker';

type Health = {
  configured: boolean;
  provider?: string;
  model?: string;
  region?: string;
  quota?: string;
  imageTransport?: string;
  reason?: string;
  notice?: string;
};
type GenerationState = 'idle' | 'submitting' | 'pending' | 'running' | 'succeeded' | 'failed';

const CAPTURE_WINDOW_MS = 10000;

export default function ARGarmentTryOn() {
  const [selectedId, setSelectedId] = useState<BailianGarmentId>('nike-black-tee');
  const selected = getBailianGarment(selectedId) || BAILIAN_GARMENTS[0];
  const carbonItem = GARMENTS.find(item => item.id === selected.carbonId) || GARMENTS[0];
  const [quantity, setQuantity] = useState(1);
  const [years, setYears] = useState(3);
  const annual = annualGarmentAllocation(carbonItem.kg, quantity, years);

  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const poseBusyRef = useRef(false);
  const poseEvalRef = useRef<PoseEvaluation | null>(null);
  const captureTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const aliveRef = useRef(true);

  const [health, setHealth] = useState<Health | null>(null);
  const [healthError, setHealthError] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [poseEval, setPoseEval] = useState<PoseEvaluation | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [photo, setPhoto] = useState('');
  const [consent, setConsent] = useState(false);
  const [generation, setGeneration] = useState<GenerationState>('idle');
  const [taskId, setTaskId] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [generationError, setGenerationError] = useState('');
  const [generationCount, setGenerationCount] = useState(0);
  const [lastGeneration, setLastGeneration] = useState('尚未生成');

  const { status: poseStatus, error: poseError, load: loadPose, detect: detectPose, close: closePose } = usePoseLandmarker();
  const busy = generation === 'submitting' || generation === 'pending' || generation === 'running';
  const healthReady = health?.configured === true;

  useEffect(() => {
    aliveRef.current = true;
    let active = true;
    fetch('/api/tryon/health', { cache: 'no-store' })
      .then(async response => {
        const data = await response.json().catch(() => null);
        if (!active) return;
        if (!response.ok || !data) { setHealthError(`Aidge 健康检查不可用（HTTP ${response.status}）`); setHealth({ configured: false }); return; }
        setHealth(data);
      })
      .catch(() => { if (active) { setHealthError('无法连接服务端健康检查'); setHealth({ configured: false }); } });
    return () => { active = false; };
  }, []);

  const clearCaptureTimers = useCallback(() => {
    if (captureTimerRef.current) { clearTimeout(captureTimerRef.current); captureTimerRef.current = null; }
    if (countdownTimerRef.current) { clearInterval(countdownTimerRef.current); countdownTimerRef.current = null; }
    setCountdown(null);
  }, []);

  const stopCamera = useCallback(() => {
    clearCaptureTimers();
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) { videoRef.current.onplaying = null; videoRef.current.pause(); videoRef.current.srcObject = null; }
    closePose();
    poseEvalRef.current = null;
    setPoseEval(null);
    setCameraOn(false);
  }, [clearCaptureTimers, closePose]);

  useEffect(() => {
    const onHide = () => { if (document.hidden) stopCamera(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', stopCamera);
    return () => { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', stopCamera); stopCamera(); };
  }, [stopCamera]);

  const startCamera = async () => {
    if (cameraBusy) return;
    setCameraBusy(true); setCameraError(''); setGenerationError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('浏览器不支持摄像头，请使用 Chrome/Edge 或手机浏览器。');
      streamRef.current?.getTracks().forEach(track => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } },
      });
      streamRef.current = stream;
      stream.getVideoTracks().forEach(track => track.addEventListener('ended', () => { if (aliveRef.current) { stopCamera(); setCameraError('摄像头已断开，请重新打开。'); } }, { once: true }));
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCameraOn(true);
      await loadPose();
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      const message = name === 'NotAllowedError' ? '摄像头权限被拒绝。请在浏览器地址栏允许摄像头后重新点击打开；也可在系统隐私设置中允许浏览器使用摄像头。'
        : name === 'NotFoundError' ? '未找到摄像头，请连接设备后重试。'
        : name === 'NotReadableError' ? '摄像头被其他应用占用或无法读取，请关闭占用程序后重试。'
        : error instanceof Error ? error.message : '无法打开摄像头，请检查浏览器与系统权限。';
      setCameraError(message); setCameraOn(false);
      streamRef.current?.getTracks().forEach(track => track.stop()); streamRef.current = null;
    } finally { setCameraBusy(false); }
  };

  const drawOverlay = (evaluation: PoseEvaluation) => {
    const canvas = overlayRef.current, video = videoRef.current;
    if (!canvas || !video || !video.videoWidth) return;
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const points = evaluation.points;
    if (!points.length) return;
    context.lineWidth = Math.max(2, canvas.width / 320);
    context.strokeStyle = evaluation.ready ? '#b8e986' : '#e8b45c';
    context.fillStyle = context.strokeStyle;
    const line = (a: number, b: number) => {
      if (!points[a] || !points[b]) return;
      context.beginPath(); context.moveTo(points[a].x * canvas.width, points[a].y * canvas.height); context.lineTo(points[b].x * canvas.width, points[b].y * canvas.height); context.stroke();
    };
    line(1, 2); line(1, 3); line(2, 4); line(3, 4); line(3, 5); line(4, 6); line(5, 7); line(6, 8);
    points.forEach(point => { if (point.v >= 0.6) { context.beginPath(); context.arc(point.x * canvas.width, point.y * canvas.height, Math.max(3, canvas.width / 220), 0, Math.PI * 2); context.fill(); } });
  };

  useEffect(() => {
    if (!cameraOn) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const tick = async () => {
      if (cancelled) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2 || poseBusyRef.current) { timer = setTimeout(tick, 250); return; }
      poseBusyRef.current = true;
      const result = await detectPose(video);
      poseBusyRef.current = false;
      if (cancelled) return;
      if (result) {
        const evaluation = evaluatePose(result);
        poseEvalRef.current = evaluation;
        setPoseEval(evaluation);
        drawOverlay(evaluation);
      }
      timer = setTimeout(tick, 220);
    };
    tick();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [cameraOn, detectPose]);

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) return;
    context.translate(canvas.width, 0); context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    let image = canvas.toDataURL('image/jpeg', 0.9);
    if (image.length * 0.75 > 4.5 * 1024 * 1024) image = canvas.toDataURL('image/jpeg', 0.72);
    setPhoto(image); setConsent(false); setResultUrl(''); setTaskId(''); setGeneration('idle'); setGenerationError('');
    setLastGeneration('照片已拍摄，等待确认');
  };

  const beginCapture = () => {
    if (!cameraOn || photo) return;
    if (countdown !== null) return;
    clearCaptureTimers();
    setGenerationError('');
    const started = Date.now();
    const tick = () => {
      if (Date.now() - started >= CAPTURE_WINDOW_MS) {
        clearCaptureTimers();
        setGenerationError('10 秒内未获得合格全身画面，本次不会上传或调用 Aidge。请调整姿势或光线后重试。');
        return;
      }
      if (poseEvalRef.current?.ready) { clearCaptureTimers(); captureFrame(); return; }
      setCountdown(Math.max(0, Math.ceil((CAPTURE_WINDOW_MS - (Date.now() - started)) / 1000)));
    };
    tick();
    countdownTimerRef.current = setInterval(tick, 250);
  };

  const resetShot = () => {
    clearCaptureTimers();
    setPhoto(''); setConsent(false); setResultUrl(''); setTaskId(''); setGeneration('idle'); setGenerationError(''); setLastGeneration('已取消本次结果');
  };

  const pollTask = async (id: string) => {
    const started = Date.now();
    while (aliveRef.current && Date.now() - started < 300000) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      if (!aliveRef.current) return;
      try {
        const response = await fetch(`/api/tryon/status?taskId=${encodeURIComponent(id)}`, { cache: 'no-store' });
        const data = await response.json().catch(() => null);
        if (!response.ok || !data) { setGeneration('failed'); setGenerationError(data?.error || `任务状态查询失败（HTTP ${response.status}）`); return; }
        const status = String(data.status || data.taskStatus || '').toUpperCase();
        if (status === 'SUCCEEDED') {
          if (!data.imageUrl) { setGeneration('failed'); setGenerationError('任务成功但未返回图片地址，未显示伪造结果。'); return; }
          setResultUrl(data.imageUrl); setGeneration('succeeded'); setLastGeneration('生成成功 · 图片已返回'); return;
        }
        if (status === 'FAILED' || status === 'CANCELED' || status === 'ERROR') {
          setGeneration('failed'); setGenerationError(data.error || data.message || 'Aidge 任务失败，请稍后重试。'); setLastGeneration('生成失败'); return;
        }
        setGeneration(status === 'RUNNING' ? 'running' : 'pending');
      } catch {
        if (aliveRef.current) { setGeneration('failed'); setGenerationError('任务状态网络中断；已保留 Task ID，不会重复提交。'); }
        return;
      }
    }
    if (aliveRef.current) {
      setGeneration('pending');
      setGenerationError('Aidge 仍在处理该请求；本页不会自动重复提交。请稍后再试并核对控制台额度。');
      setLastGeneration('处理中 / 已超时等待');
    }
  };

  const generate = async () => {
    if (!photo || !consent || busy) return;
    if (!healthReady) { setGenerationError('Aidge 服务端未配置 AccessKey 或 OSS Bucket，本次不会上传照片，也不会产生费用。'); return; }
    if (taskId) return;
    setGeneration('submitting'); setGenerationError(''); setLastGeneration('正在提交 Aidge 试穿');
    try {
      const response = await fetch('/api/tryon/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ garmentId: selected.id, personImage: photo }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setGeneration('failed');
        setGenerationError(data?.error || `Aidge 试穿调用失败（HTTP ${response.status}）`);
        setLastGeneration('调用失败');
        return;
      }
      if (data?.imageUrl) {
        setResultUrl(String(data.imageUrl));
        setTaskId(String(data.requestId || data.taskId || ''));
        setGenerationCount(count => count + 1);
        setGeneration('succeeded');
        setLastGeneration(`Aidge 生成成功 · ${String(data.requestId || '').slice(0, 8)}…`);
        return;
      }
      if (data?.taskId) {
        setTaskId(String(data.taskId)); setGenerationCount(count => count + 1); setGeneration('pending');
        setLastGeneration(`已提交 · ${String(data.taskId).slice(0, 8)}…`);
        void pollTask(String(data.taskId));
        return;
      }
      setGeneration('failed');
      setGenerationError('Aidge 未返回图片地址，未显示伪造结果。');
      setLastGeneration('返回异常');
    } catch {
      setGeneration('failed'); setGenerationError('网络中断，任务可能未提交；请检查网络后再决定是否重试，不会自动重试。'); setLastGeneration('网络失败');
    }
  };

  const chooseGarment = (id: BailianGarmentId) => {
    if (busy) return;
    setSelectedId(id); resetShot();
  };

  const statusColor = healthReady ? '#b8e986' : '#e0b45c';
  const generationLabel: Record<GenerationState, string> = {
    idle: '等待用户确认', submitting: '正在提交任务', pending: '等待云端生成', running: '正在生成试衣图片', succeeded: '生成成功', failed: '生成失败',
  };

  return <section className="ar-lab wardrobe-atelier" data-tracking={generation}>
    <header className="interactive-heading"><div><span className="section-kicker">THE FOOTPRINT MIRROR / 03</span><h1>Wear a little.<br /><i>Mean a lot.</i></h1><p className="atelier-subtitle">看见衣橱里的碳。让每一次穿着，更有分量。</p></div><span className="local-record-badge"><span className="live-dot" /> AI VIRTUAL TRY-ON / AIDGE + MEDIAPIPE</span></header>
    <div className="ar-layout">
      <div className="mirror-column">
        <div className="ar-viewport" data-active-garment={selected.id} style={{ position: 'relative', minHeight: 420, background: '#0b0f10' }}>
          <video ref={videoRef} playsInline muted autoPlay className="ar-live-video" aria-label="用户摄像头实时预览" style={{ transform: 'scaleX(-1)', display: cameraOn && !photo && !resultUrl ? 'block' : 'none', width: '100%', height: '100%', objectFit: 'cover' }} />
          <canvas ref={overlayRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', pointerEvents: 'none', display: cameraOn && !photo && !resultUrl ? 'block' : 'none' }} />
          {photo && !resultUrl && <Image unoptimized width={720} height={960} src={photo} alt="确认前的拍摄照片" style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#050707' }} />}
          {resultUrl && <Image unoptimized width={720} height={960} src={resultUrl} alt="Aidge AI 试衣生成结果" style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#050707' }} />}
          {!cameraOn && !photo && !resultUrl && <div style={{ display: 'grid', placeItems: 'center', minHeight: 420, padding: 28, textAlign: 'center' }}>
            <div><ScanFace size={40} style={{ color: '#b8e986', marginBottom: 12 }} /><p style={{ letterSpacing: '.14em', color: '#8a8f98', fontSize: 12 }}>CAMERA OFF · NO UPLOAD</p><p style={{ color: '#d7dce2', maxWidth: 480 }}>点击“打开摄像头”后才会申请权限。画面默认只在本地显示；只有你拍摄、勾选同意并点击生成，照片才会临时上传到私有阿里云 OSS 并发送至 Aidge。</p></div>
          </div>}
          <div className="mirror-frame" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="mirror-meta"><span><span className="live-dot" />{cameraOn ? 'LOCAL CAMERA / MEDIAPIPE' : 'CAMERA OFF'}</span><span>{resultUrl ? `AI RESULT · ${selected.name}` : photo ? 'CAPTURED / WAITING CONFIRMATION' : poseEval?.ready ? 'BODY CHECK PASSED' : poseEval ? 'BODY CHECK ADJUST' : 'NO CLOUD CALL'}</span></div>
          {countdown !== null && <div style={{ position: 'absolute', left: 16, top: 16, background: 'rgba(5,8,9,.85)', border: '1px solid #b8e986', color: '#b8e986', padding: '8px 12px', fontSize: 12 }} role="status">10 秒采集窗口 · 剩余 {countdown}s · 等待合格全身画面</div>}
        </div>

        <div className="mirror-toolbar" style={{ flexWrap: 'wrap', gap: 8 }}>
          {!cameraOn ? <button type="button" className="atelier-button light" onClick={() => void startCamera()} disabled={cameraBusy}><Camera size={17} />{cameraBusy ? '正在打开…' : '打开摄像头'}</button>
            : <button type="button" className="atelier-button" onClick={stopCamera}><X size={16} />关闭摄像头</button>}
          {cameraOn && !cameraBusy && <button type="button" className="atelier-button light" onClick={() => void startCamera()}><RefreshCw size={16} />重新打开</button>}
          <button type="button" className="atelier-button light" onClick={beginCapture} disabled={!cameraOn || cameraBusy || Boolean(photo) || countdown !== null}><Camera size={16} />拍摄照片（10 秒）</button>
          {photo && !resultUrl && <button type="button" className="atelier-button" onClick={resetShot} disabled={busy}><RefreshCw size={16} />重新拍摄</button>}
          {photo && !resultUrl && <button type="button" className="atelier-button light" onClick={() => void generate()} disabled={!consent || !healthReady || busy}><Sparkles size={16} />{busy ? '生成中…' : '确认并生成试衣'}</button>}
          {resultUrl && <button type="button" className="atelier-button" onClick={resetShot}><RefreshCw size={16} />重新拍摄 / 更换</button>}
          <button type="button" className="atelier-button" onClick={() => askEvidence(`请解释当前 AI 试衣的服务边界：使用阿里云 Aidge AiTryOn，基于一张人物照片和所选服装参考图生成；不是实时视频换装，也不代表真实合身度。当前服装：${selected.name}。`)}>向 Carbon-E 追问 <ArrowUpRight size={15} /></button>
        </div>

        <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
          <div style={{ border: '1px solid rgba(184,233,134,.22)', background: 'rgba(10,16,16,.72)', padding: '12px 14px', fontSize: 12, lineHeight: 1.75 }} role="status" aria-live="polite">
            <strong style={{ color: '#b8e986', letterSpacing: '.12em' }}>MEDIAPIPE · LOCAL BODY CHECK</strong>
            <div style={{ color: poseEval?.ready ? '#b8e986' : '#c8a96a', marginTop: 4 }}>{poseStatus === 'error' ? `模型错误：${poseError}` : poseStatus === 'loading' ? '正在加载本地模型与 WASM…' : poseEval ? poseEval.message : cameraOn ? '正在检测人体…' : '打开摄像头后开始本地检测；不上传视频帧。'}</div>
            {poseEval && <div style={{ color: '#8a8f98' }}>人数：{poseEval.personCount} · 可见关键点：{poseEval.visiblePoints}/8 · 正面：{poseEval.frontFacing ? '是' : '否'} · 居中/全身：{poseEval.centered ? '是' : '否'} · 画面仅本地处理</div>}
          </div>
          {cameraError && <p className="atelier-notice ar-error-notice" role="alert">{cameraError}</p>}
          {photo && !resultUrl && <div style={{ border: '1px solid rgba(224,180,92,.35)', padding: '12px 14px', fontSize: 12, lineHeight: 1.7 }}>
            <strong style={{ color: '#e0b45c' }}>确认与隐私</strong>
            <p>本次试衣需要将确认后的照片临时上传至私有阿里云 OSS，再与所选服装图片一起发送至 Aidge 进行 AI 图像处理。照片仅用于本次请求，生成后立即删除，不写入普通日志；请勿拍摄他人或未成年人。</p>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} disabled={busy} /><span>我已阅读并同意：将这张照片与所选服装临时发送至阿里云 Aidge 进行 AI 试衣处理；我理解生成需要时间，并会消耗 Aidge 免费额度。</span></label>
            <p style={{ color: '#8a8f98' }}>额度：Aidge 虚拟试穿 30 张/90 天，已开启“用完即停”；当前服务端状态：{healthReady ? '已配置' : '未配置（不会发起调用）'}。每次仅提交 1 张照片、1 个服装，不自动重试/批量生成。</p>
          </div>}
          {generationError && <p className="atelier-notice ar-error-notice" role="alert">{generationError}</p>}
          {generation !== 'idle' && <p className="mirror-status" role="status"><Loader2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />{generationLabel[generation]}{taskId ? ` · Task ${taskId.slice(0, 8)}…` : ''}</p>}
          {resultUrl && <p className="mirror-status" role="status"><Check size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />已取得 Aidge 返回的真实试穿图片。可重新拍摄或更换服装后再由你确认生成。</p>}
        </div>
      </div>

      <aside className="ar-sidebar">
        <div className="wardrobe-section-label"><span>01 / SEVEN GARMENTS</span><span>{selected.brand}</span></div>
        <div className="garment-options" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
          {BAILIAN_GARMENTS.map(item => <button key={item.id} type="button" aria-pressed={selected.id === item.id} disabled={busy} onClick={() => chooseGarment(item.id)} style={{ display: 'flex', gap: 8, alignItems: 'center', textAlign: 'left', padding: 6 }}>
            <span style={{ width: 44, height: 44, flex: '0 0 44px', position: 'relative', background: '#0b0f10', border: '1px solid rgba(184,233,134,.18)' }}>
              <Image src={item.imagePath} alt={item.name} fill sizes="44px" style={{ objectFit: 'contain' }} />
            </span>
            <span style={{ fontSize: 11, lineHeight: 1.35 }}>{item.name}{selected.id === item.id && <Check size={12} style={{ display: 'inline', marginLeft: 4 }} />}</span>
          </button>)}
        </div>

        <div className="wardrobe-result" style={{ marginTop: 12 }}>
          <div className="wardrobe-section-label"><span>02 / SELECTED</span><span>{selected.category === 'top' ? '上装' : '下装'}</span></div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ width: 92, height: 92, position: 'relative', background: '#0b0f10' }}><Image src={selected.imagePath} alt={selected.name} fill sizes="92px" style={{ objectFit: 'contain' }} /></span>
            <div><strong style={{ fontSize: 16 }}>{selected.name}</strong><p style={{ fontSize: 11, color: '#8a8f98' }}>ID: {selected.id}<br />类别：{selected.description}<br />试衣输入：{selected.category === 'top' ? '上装' : '下装'}</p></div>
          </div>
          <div className="wardrobe-number" style={{ marginTop: 8 }}><strong>{annual.toFixed(2)}</strong><span>kg CO₂e / 年</span></div>
          <p className="wardrobe-number-caption">{quantity} 件 × {carbonItem.kg} kg ÷ {years} 年 · 全生命周期年度分摊</p>
          <div className="wardrobe-inputs"><label>拥有件数<input aria-label="衣物拥有件数" type="number" min="1" max="50" value={quantity} onChange={event => setQuantity(Math.min(50, Math.max(1, Number(event.target.value) || 1)))} /></label><label>使用寿命 / 年<input aria-label="使用寿命" type="number" min="1" max="20" value={years} onChange={event => setYears(Math.min(20, Math.max(1, Number(event.target.value) || 1)))} /></label></div>
        </div>

        <div style={{ marginTop: 12, border: `1px solid ${healthReady ? 'rgba(184,233,134,.38)' : 'rgba(224,180,92,.38)'}`, background: 'rgba(10,16,16,.78)', padding: '12px 14px', fontSize: 11, lineHeight: 1.8 }} aria-live="polite">
          <div className="wardrobe-section-label"><span>AIDGE AI TRY-ON</span><span style={{ color: statusColor }}>{health?.configured ? 'CONNECTED' : 'UNAVAILABLE'}</span></div>
          <div>Provider：Alibaba Cloud Aidge</div>
          <div>Try-on Model：{health?.model || 'AiTryOn'}</div>
          <div>Human Detection：MediaPipe Pose Landmarker</div>
          <div>Service Status：{health?.configured ? 'Configured（AccessKey + 私有 OSS 已配置）' : '未配置 AccessKey / OSS Bucket'}</div>
          <div>Last Generation：{lastGeneration}</div>
          <div>Generation Count：{generationCount}（本次会话）</div>
          <div>Model Region：{health?.region || 'cn-beijing'}</div>
          <div>Image Transport：{health?.imageTransport || '私有 OSS + 15 分钟预签名 URL'}</div>
          <div>Camera Status：{cameraOn ? 'ON / local only' : 'OFF'}</div>
          {health?.quota && <div>Free Quota：{health.quota}</div>}
          {!health?.configured && <p style={{ color: '#e0b45c', marginTop: 6 }}>{health?.reason || healthError || '服务端未配置 Aidge AccessKey 或 OSS Bucket，生成按钮不可用；不会伪造结果，也不会调用收费接口。'}</p>}
          {health?.notice && <p style={{ color: '#8a8f98', marginTop: 4 }}>{health.notice}</p>}
        </div>

        <div className="wardrobe-reference" style={{ marginTop: 12 }}><span>服务边界</span><p>MediaPipe 只做本地人体检测与拍摄质量判断，不产生 AI 试衣；试衣图片由阿里云 Aidge AiTryOn 生成。AI 生成不是实时视频换装，也不能保证真实合身度；请以实际穿着为准。</p><a href="https://help.aliyun.com/zh/aidge/api-aidge-2026-04-28-aitryon" target="_blank" rel="noreferrer">Aidge AiTryOn 官方文档 <ArrowUpRight size={13} /></a></div>
      </aside>
    </div>
    <div className="wardrobe-method"><span>THE SMALL PRINT / 方法与边界</span><p>公开碳基准来自法国 ADEME Impact CO₂ / Base Empreinte。AI 试衣由阿里云 Aidge 生成，每次只提交一张确认照片；照片经私有 OSS 临时传输，请求结束后尝试删除；删除失败时可能暂时保留。MediaPipe 在浏览器本地检测人体，摄像头画面默认不上传。Aidge 是否可用、免费额度以阿里云账户实际状态为准；未配置 AccessKey/OSS 时不会发起请求。</p></div>
  </section>;
}
