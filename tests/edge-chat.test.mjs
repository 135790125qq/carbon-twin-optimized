import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/chat.js';
import { retrieve, calculateEmissions } from '../functions/_lib/knowledge.mjs';

let sequence = 0;
function request(body, extra = {}) {
  return new Request('https://example.test/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': `test-${sequence++}`, ...extra }, body: JSON.stringify(body) });
}
const body = (question, extra = {}) => ({ messages: [{ role: 'user', parts: [{ type: 'text', text: question }] }], identity: 'student', requestId: 'test-request', ...extra });
const events = text => text.split('\n').filter(line => line.startsWith('data: ') && line !== 'data: [DONE]').map(line => JSON.parse(line.slice(6)));

test('local introduction is labelled and works without a provider', async () => {
  const response = await onRequestPost({ request: request(body('你好')), env: {} });
  assert.equal(response.status, 200);
  const rows = events(await response.text()), final = rows.find(row => row.type === 'message-metadata').messageMetadata;
  assert.equal(final.mode, 'intro'); assert.equal(final.provider, 'local'); assert.equal(final.validated, true);
});
test('empty retrieval abstains without pretending to have sources', async () => {
  const response = await onRequestPost({ request: request(body('xyzqv987654')), env: {} });
  const rows = events(await response.text()); assert.match(rows.find(r => r.type === 'text-delta').delta, /当前检索资料不足/);
  assert.equal(rows.find(r => r.type === 'message-metadata').messageMetadata.validated, false);
});
test('invalid values and malformed requests are rejected before calling a provider', async () => {
  for (const value of [null, [], body('Scope 2', { activities: { electricity: -1, gasoline: 0, beef: 0 } }), body('Scope 2', { activities: { electricity: 1e99, gasoline: 0, beef: 0 } })]) {
    assert.equal((await onRequestPost({ request: request(value), env: {} })).status, 400);
  }
  assert.equal((await onRequestPost({ request: request(body('Scope 2'), { origin: 'https://elsewhere.test' }), env: {} })).status, 403);
  assert.equal((await onRequestPost({ request: request(body('Scope 2'), { 'content-length': '120001' }), env: {} })).status, 413);
});
test('missing provider is an explicit error for a knowledge question', async () => {
  assert.ok(retrieve('Scope 2 购入电力').length);
  assert.equal((await onRequestPost({ request: request(body('Scope 2 购入电力')), env: {} })).status, 503);
});

test('provider authentication, balance and rate errors retain actionable status without leaking bodies', async () => {
  const original = globalThis.fetch;
  try {
    for (const [status, phrase] of [[401, '认证失败'], [402, '额度不足'], [403, '拒绝请求'], [429, '频率或额度受限'], [500, '暂不可用']]) {
      globalThis.fetch = async () => new Response('private upstream detail', { status });
      const response = await onRequestPost({ request: request(body('Scope 2 购入电力')), env: { DEEPSEEK_API_KEY: 'test-placeholder' } });
      assert.equal(response.status, status === 500 ? 502 : status);
      const text = await response.text();
      assert.ok(text.includes(phrase));
      assert.ok(!text.includes('private upstream detail'));
    }
  } finally { globalThis.fetch = original; }
});
test('streams chunks before completion, validates citations, and shares deterministic math', async () => {
  const original = globalThis.fetch;
  let source, payload;
  globalThis.fetch = async (_url, init) => { payload = JSON.parse(init.body); return new Response(new ReadableStream({ start(c) { source = c; } })); };
  try {
    const activities = { electricity: 180, gasoline: 40, beef: .5 };
    const response = await onRequestPost({ request: request(body('Scope 2 购入电力', { activities })), env: { DEEPSEEK_API_KEY: 'test-placeholder' } });
    const reader = response.body.getReader(); await reader.read(); await reader.read();
    const raw = JSON.stringify({ speech: '购入电力需要先界定报告主体与核算边界。[1]', action: { type: 'NONE' }, question: '' });
    const split = 28, encode = new TextEncoder();
    const frame = content => encode.encode(`data: ${JSON.stringify({ choices: [{ delta: { content, reasoning_content: 'DO_NOT_FORWARD' } }] })}\n\n`);
    source.enqueue(frame(raw.slice(0, split)));
    const first = new TextDecoder().decode((await reader.read()).value);
    assert.match(first, /text-delta/); assert.doesNotMatch(first, /DO_NOT_FORWARD/);
    source.enqueue(frame(raw.slice(split))); source.enqueue(encode.encode('data: [DONE]\n\n')); source.close();
    let rest = ''; for (;;) { const next = await reader.read(); if (next.done) break; rest += new TextDecoder().decode(next.value); }
    const metadata = events(rest).find(r => r.type === 'message-metadata').messageMetadata;
    assert.equal(metadata.validated, true); assert.equal(metadata.calculatedAnnual, calculateEmissions(activities).annual);
    assert.ok(metadata.citations.length); assert.equal(payload.stream, true);
    assert.match(payload.messages[0].content, /\[1\]/); assert.match(metadata.calculationSummary, /非 AI 生成/);
  } finally { globalThis.fetch = original; }
});
test('unknown citations and executable actions never become verified answers', async () => {
  const original = globalThis.fetch;
  try {
    for (const output of [{ speech: '没有依据。[99]', action: { type: 'NONE' }, question: '' }, { speech: '已改动。[1]', action: { type: 'CHANGE_THEME', target: 'dark' }, question: '' }]) {
      globalThis.fetch = async () => new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: JSON.stringify(output) } }] })}\n\ndata: [DONE]\n\n`);
      const response = await onRequestPost({ request: request(body('Scope 2 购入电力')), env: { DEEPSEEK_API_KEY: 'test-placeholder' } });
      assert.equal(events(await response.text()).find(r => r.type === 'message-metadata').messageMetadata.validated, false);
    }
  } finally { globalThis.fetch = original; }
});
test('truncated upstream stream cannot be marked complete', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('data: {"choices":[{"delta":{"content":"partial"}}]}\n\n');
  try {
    const response = await onRequestPost({ request: request(body('Scope 2 购入电力')), env: { DEEPSEEK_API_KEY: 'test-placeholder' } });
    const rows = events(await response.text()); assert.ok(rows.some(r => r.type === 'error')); assert.ok(!rows.some(r => r.type === 'finish'));
  } finally { globalThis.fetch = original; }
});

test('a busy client is rate limited with a retry hint', async () => {
  for (let index = 0; index < 12; index++) {
    const response = await onRequestPost({ request: request(body('你好'), { 'cf-connecting-ip': 'rate-test' }), env: {} });
    assert.equal(response.status, 200); await response.text();
  }
  const response = await onRequestPost({ request: request(body('你好'), { 'cf-connecting-ip': 'rate-test' }), env: {} });
  assert.equal(response.status, 429); assert.equal(response.headers.get('Retry-After'), '60');
});

test('cancelling the client stream aborts the upstream request', async () => {
  const original = globalThis.fetch;
  let upstreamSignal;
  globalThis.fetch = async (_url, init) => {
    upstreamSignal = init.signal;
    return new Response(new ReadableStream({ start(controller) { init.signal.addEventListener('abort', () => controller.close(), { once: true }); } }));
  };
  try {
    const response = await onRequestPost({ request: request(body('Scope 2 购入电力')), env: { DEEPSEEK_API_KEY: 'test-placeholder' } });
    const reader = response.body.getReader(); await reader.read(); await reader.cancel();
    assert.equal(upstreamSignal.aborted, true);
  } finally { globalThis.fetch = original; }
});
