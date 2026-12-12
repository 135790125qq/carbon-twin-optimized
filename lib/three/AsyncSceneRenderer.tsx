'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { SceneResourceScope } from './resource-scope';

/** Use in a plain Canvas, inside its asset Suspense; composers own their own render loop. */
export default function AsyncSceneRenderer({ scope, onError }: { scope: SceneResourceScope; onError: (error: unknown) => void }) {
  const { gl, scene, camera, invalidate } = useThree();
  const version = useSyncExternalStore(scope.subscribe, scope.snapshot, scope.snapshot);
  const compiled = useRef(-1);
  const [restored, setRestored] = useState(0);
  useEffect(() => {
    const reset = () => { compiled.current = -1; setRestored(value => value + 1); };
    gl.domElement.addEventListener('webglcontextrestored', reset);
    return () => gl.domElement.removeEventListener('webglcontextrestored', reset);
  }, [gl]);
  useEffect(() => {
    let active = true;
    compiled.current = -1;
    gl.domElement.dataset.shaderReady = 'false';
    // Allow material/environment effects to settle before compiling their final variants.
    const timer = setTimeout(() => {
      if (scope.pending.length || gl.getContext().isContextLost()) return;
      void Promise.resolve().then(() => gl.compileAsync(scene, camera)).then(() => {
        if (!active || scope.snapshot() !== version) return;
        compiled.current = version;
        gl.domElement.dataset.shaderReady = 'true';
        invalidate();
      }).catch(error => { if (active) onError(error); });
    }, 0);
    return () => { active = false; clearTimeout(timer); };
  }, [gl, scene, camera, scope, version, restored, invalidate, onError]);
  useFrame(() => {
    if (compiled.current === scope.snapshot() && !gl.getContext().isContextLost()) gl.render(scene, camera);
  }, 1);
  return null;
}
