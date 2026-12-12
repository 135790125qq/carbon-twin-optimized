/** Only return bounded, known service messages; never render arbitrary upstream bodies. */
export function textServiceFailure(error: unknown): string {
  const value = error as { message?: unknown; status?: number; statusCode?: number; response?: { status?: number } } | null;
  let status = value?.status ?? value?.statusCode ?? value?.response?.status;
  const message = typeof value?.message === 'string' ? value.message : '';
  try {
    const parsed = JSON.parse(message);
    if (typeof parsed?.error === 'string' && parsed.error.length <= 250 && /^(AI |请求|请输入|提问|活动量|对话|缺少)/.test(parsed.error)) return parsed.error;
  } catch { /* Network and stream errors are plain text. */ }
  if (!status) status = Number(/HTTP\s*(\d{3})/.exec(message)?.[1]) || undefined;
  if (status === 401) return 'AI 服务认证失败，请检查服务端凭证。';
  if (status === 402) return 'AI 服务额度不足，本地计算与知识库仍可使用。';
  if (status === 403) return 'AI 服务拒绝请求，请检查服务权限。';
  if (status === 429) return 'AI 服务请求频率或额度受限，请稍后重试。';
  if (status === 503) return 'AI 问答暂未配置或暂不可用，站内搜索和碳排放计算仍可使用。';
  if (status === 504 || /timeout|timed out|超时/i.test(message)) return 'AI 响应超时，请稍后重试。';
  if (/network|fetch|连接中断/i.test(message)) return 'AI 网络连接中断，请检查网络后重试。';
  return 'AI 服务暂不可用，请稍后重试；本地计算与知识库仍可使用。';
}
