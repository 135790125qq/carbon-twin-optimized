export async function onRequest({ request }) {
  const path = new URL(request.url).pathname;
  const retired = path.startsWith('/api/decart');
  return new Response(JSON.stringify({ configured: false, error: retired ? '旧试衣接口已停用，请使用当前 AI 试衣页面。' : '该接口不存在。站内搜索在浏览器本地运行。' }), {
    status: retired ? 410 : 404,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
