const headers = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
};
const cookieName = '__Host-jg-share';
const maxBody = 50_000;

function response(data, status = 200, type = 'application/json; charset=utf-8') {
  const body = type.startsWith('application/json') ? JSON.stringify(data) : data;
  return new Response(body, { status, headers: { ...headers, 'Content-Type': type } });
}

async function requestBody(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let bytes = 0;
  let body = '';
  const decoder = new TextDecoder();
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > maxBody) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(chunk.value, { stream: true });
  }
  body += decoder.decode();
  try { return JSON.parse(body); } catch { return null; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const secret = env.JG_SHARE_TOKEN;
    if (!env.DB || !secret || !/^[a-f0-9]{48}$/.test(secret))
      return response('联机入口正在配置。', 503, 'text/plain; charset=utf-8');
    const sharePath = '/play/' + secret;
    if (request.method === 'GET' && url.pathname === sharePath) {
      const room = url.searchParams.get('room');
      return new Response(null, { status: 303, headers: {
        ...headers,
        Location: /^\d{6}$/.test(room || '') ? '/?room=' + room : '/',
        'Set-Cookie': cookieName + '=' + secret + '; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax',
      } });
    }
    const allowed = (request.headers.get('Cookie') || '').split(';')
      .some(cookie => cookie.trim() === cookieName + '=' + secret);
    if (request.method === 'GET' && url.pathname === '/app' && allowed)
      return new Response(null, { status: 303, headers: { ...headers, Location: '/' } });
    const publicAssets = ['/app', '/app.js', '/app.webmanifest', '/app-sw.js', '/icons/192.png', '/icons/512.png'];
    if (!allowed && !(request.method === 'GET' && publicAssets.includes(url.pathname)))
      return response('请用朋友分享的《接梗》完整链接进游戏。', 404, 'text/plain; charset=utf-8');

    if (request.method === 'POST' && url.pathname === '/api') {
      const fetchSite = request.headers.get('Sec-Fetch-Site');
      if (fetchSite && fetchSite !== 'same-origin' ||
          !request.headers.get('Content-Type')?.startsWith('application/json'))
        return response({ error: '请求来源无效。' }, 403);
      const body = await requestBody(request);
      if (!body) return response({ error: '房间请求无效。' }, 400);
      try {
        const result = await roomApi(env.DB, body, sharePath);
        return result.busy ? response({ error: '房间连接繁忙，请重试。' }, 503) : response(result.data);
      } catch (error) {
        console.error('Room operation failed', error?.name, error?.message?.slice(0, 160));
        return response({ error: '房间服务暂时不可用，请重试。' }, 503);
      }
    }

    const asset = Object.hasOwn(assets, url.pathname) ? assets[url.pathname] : null;
    if (request.method !== 'GET' || !asset) return response('页面不存在。', 404, 'text/plain; charset=utf-8');
    const [type, content, binary] = asset;
    return response(binary ? Uint8Array.from(atob(content), char => char.charCodeAt(0)) : content, 200, type);
  },
};
