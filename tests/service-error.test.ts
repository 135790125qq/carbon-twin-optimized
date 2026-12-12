import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textServiceFailure } from '../lib/ai/service-error';

test('AI SDK JSON error bodies preserve the known configuration error', () => {
  const message = 'AI 问答暂未配置，站内搜索、学术档案和碳排放计算仍可使用。';
  assert.equal(textServiceFailure(new Error(JSON.stringify({ error: message }))), message);
});
test('service errors cover balance, timeout and malformed upstream bodies', () => {
  assert.match(textServiceFailure({ status: 402 }), /额度不足/);
  assert.match(textServiceFailure(new Error('HTTP 401')), /认证失败/);
  assert.match(textServiceFailure(new Error('fetch failed')), /网络/);
  assert.match(textServiceFailure({ status: 504 }), /超时/);
  assert.ok(!textServiceFailure(new Error('{"error":"secret raw upstream response"}')).includes('secret'));
});
