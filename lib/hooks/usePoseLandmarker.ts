'use client';

import { useCallback, useRef, useState } from 'react';
import type { PoseLandmarker, PoseLandmarkerOptions, PoseLandmarkerResult } from '@mediapipe/tasks-vision';

export type PoseState = 'idle' | 'loading' | 'ready' | 'no-person' | 'multiple' | 'adjust' | 'error';

export type PoseEvaluation = {
  state: PoseState;
  ready: boolean;
  message: string;
  personCount: number;
  visiblePoints: number;
  frontFacing: boolean;
  centered: boolean;
  fullBody: boolean;
  points: { x: number; y: number; v: number }[];
};

const POINTS = [0, 11, 12, 23, 24, 25, 26, 27, 28];

export function evaluatePose(result: Pick<PoseLandmarkerResult, 'landmarks'> | null | undefined): PoseEvaluation {
  const poses = Array.isArray(result?.landmarks) ? result.landmarks : [];
  const empty = { ready: false, personCount: poses.length, visiblePoints: 0, frontFacing: false, centered: false, fullBody: false, points: [] };
  if (poses.length === 0) return { ...empty, state: 'no-person', message: '未检测到人体，请进入画面并保持全身可见。' };
  if (poses.length > 1) return { ...empty, state: 'multiple', message: '检测到多人，请画面中只保留一位试衣者。' };
  const lm = poses[0];
  if (!Array.isArray(lm) || lm.length < 29) return { ...empty, state: 'adjust', message: '人体关键点不完整，请后退并保持全身入镜。' };
  const visible = (index: number) => Boolean(lm[index]) && typeof lm[index].visibility === 'number' && lm[index].visibility >= 0.6;
  const need = [11, 12, 23, 24, 25, 26, 27, 28];
  const visiblePoints = need.filter(visible).length;
  const points = POINTS.map(index => ({ x: Number(lm[index]?.x || 0), y: Number(lm[index]?.y || 0), v: Number(lm[index]?.visibility || 0) }));
  const fullBody = visiblePoints >= 8;
  const shouldersVisible = visible(11) && visible(12);
  const hipsVisible = visible(23) && visible(24);
  const noseVisible = visible(0);
  const frontFacing = shouldersVisible && hipsVisible && noseVisible;
  const hipX = (Number(lm[23]?.x || 0) + Number(lm[24]?.x || 0)) / 2;
  const shoulderY = (Number(lm[11]?.y || 0) + Number(lm[12]?.y || 0)) / 2;
  const ankleY = (Number(lm[27]?.y || 0) + Number(lm[28]?.y || 0)) / 2;
  const centered = hipX > 0.18 && hipX < 0.82 && (ankleY - shoulderY) > 0.32;
  const ready = fullBody && frontFacing && centered;
  const state: PoseState = ready ? 'ready' : 'adjust';
  const message = ready
    ? '人体检测通过：全身可见、基本正面、位置正常。可以拍摄。'
    : !fullBody
      ? '请后退，确保肩、髋、膝、脚都进入画面。'
      : !frontFacing
        ? '请转身面向摄像头，保持面部和肩髋可见。'
        : '请将身体移到画面中央，保持全身入镜。';
  return { state, ready, message, personCount: 1, visiblePoints, frontFacing, centered, fullBody, points };
}

export function usePoseLandmarker() {
  const landmarker = useRef<PoseLandmarker | null>(null);
  const [status, setStatus] = useState<PoseState>('idle');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (landmarker.current) { setStatus('ready'); return true; }
    setStatus('loading'); setError('');
    try {
      const vision = await import('@mediapipe/tasks-vision');
      const fileset = await vision.FilesetResolver.forVisionTasks('/mediapipe/wasm');
      const options: PoseLandmarkerOptions = {
        baseOptions: { modelAssetPath: '/mediapipe/pose_landmarker_lite.task', delegate: 'GPU' },
        runningMode: 'VIDEO',
        numPoses: 2,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      };
      let instance: PoseLandmarker;
      try { instance = await vision.PoseLandmarker.createFromOptions(fileset, options); }
      catch { instance = await vision.PoseLandmarker.createFromOptions(fileset, { ...options, baseOptions: { ...options.baseOptions, delegate: 'CPU' } }); }
      landmarker.current = instance;
      setStatus('ready');
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'MediaPipe 模型加载失败');
      setStatus('error');
      return false;
    }
  }, []);

  const detect = useCallback(async (video: HTMLVideoElement) => {
    if (!landmarker.current || !video || video.readyState < 2) return null;
    try { return landmarker.current.detectForVideo(video, performance.now()); }
    catch { return null; }
  }, []);

  const close = useCallback(() => {
    try { landmarker.current?.close?.(); } catch { /* already closed */ }
    landmarker.current = null;
    setStatus('idle');
  }, []);

  return { status, error, load, detect, close };
}
