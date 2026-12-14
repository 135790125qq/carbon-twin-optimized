import { providerInfo } from '../../_lib/aidge.js';

export async function onRequestGet(context) {
  const env = context.env || {};
  const info = providerInfo(env);
  return new Response(JSON.stringify({
    configured: info.configured,
    provider: info.provider,
    model: info.model,
    region: info.region,
    endpointRegion: info.endpointRegion,
    workspaceConfigured: false,
    publicBase: env.PUBLIC_SITE_URL || new URL(context.request.url).origin,
    humanDetection: info.humanDetection,
    imageTransport: info.imageTransport,
    quota: info.quota,
    reason: info.reason,
    notice: info.configured ? '用户确认的照片通过私有 OSS 临时传输。请求结束后系统尝试删除照片，清理失败时可能暂时保留。' : '云端试衣尚未配置，照片不会上传。',
    keyPresent: Boolean(env.AIDGE_ACCESS_KEY_ID && env.AIDGE_ACCESS_KEY_SECRET),
    checkedAt: new Date().toISOString(),
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
