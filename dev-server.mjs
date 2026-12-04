// 로컬 미리보기용 가짜 서버 (배포에는 쓰이지 않음). 데이터는 메모리에만 있어 껐다 켜면 초기화돼요.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const PORT = 5180;
const ym = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; })();
let n = 0;
const ev = (day, title, who, color, slot = '') =>
  ({ id: 'demo' + (++n), date: `${ym}-${String(day).padStart(2, '0')}`, title, who, color, slot, createdAt: n });
let events = [
  ev(new Date().getDate(), '샘플 일정', 'a', 'pink', 'pm'),
];
const types = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/data') {
    if (req.method === 'POST') {
      let raw = ''; for await (const c of req) raw += c;
      const b = JSON.parse(raw || '{}');
      if (b.action === 'save' && b.event) { events = events.filter(e => e.id !== b.event.id); events.push(b.event); }
      if (b.action === 'remove') events = events.filter(e => e.id !== b.id);
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, data: { events } }));
  }
  const f = path.join(root, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname));
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log(`미리보기: http://localhost:${PORT}`));
