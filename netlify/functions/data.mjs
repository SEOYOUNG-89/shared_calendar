// 공용 캘린더 - 저장 API (Netlify Functions + Netlify Blobs)
// GET  /api/data?code=...            -> { ok, data: { events } }
// POST /api/data { action, ..., code }  action: 'save' {event} | 'remove' {id}
import { getStore } from '@netlify/blobs';

const store = () => getStore({ name: 'calendar-events', consistency: 'strong' });
const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

export function cleanEvent(e) {
  if (!e) return null;
  const id = String(e.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const date = String(e.date || '');
  const title = String(e.title || '').trim().slice(0, 40);
  if (!id || !title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return {
    id, date, title,
    who: ['b', 'both'].includes(e.who) ? e.who : 'a',
    slot: ['am', 'pm', 'eve'].includes(e.slot) ? e.slot : '',
    groupId: String(e.groupId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20),
    color: ['pink', 'yellow', 'purple', 'blue', 'green', 'gray', 'sky', 'mint', 'orange', 'red'].includes(e.color) ? e.color : '',
    createdAt: Number(e.createdAt) || Date.now(),
  };
}

async function getAll(s) {
  const { blobs } = await s.list();
  const events = (await Promise.all(blobs.map(b => s.get(b.key, { type: 'json' })))).filter(Boolean);
  return { events };
}

export default async (req) => {
  const secret = process.env.CAL_CODE || '';
  const s = store();
  try {
    if (req.method === 'GET') {
      const code = new URL(req.url).searchParams.get('code') || '';
      if (secret && code !== secret) return json({ ok: false, error: 'auth' });
      return json({ ok: true, data: await getAll(s) });
    }
    if (req.method === 'POST') {
      let body = {};
      try { body = JSON.parse(await req.text()); } catch (e) {}
      if (secret && body.code !== secret) return json({ ok: false, error: 'auth' });
      if (body.action === 'save') {
        const ev = cleanEvent(body.event);
        if (!ev) return json({ ok: false, error: 'bad' }, 400);
        await s.setJSON(ev.id, ev);
      } else if (body.action === 'remove') {
        const id = String(body.id || '').replace(/[^A-Za-z0-9_-]/g, '');
        if (id) await s.delete(id);
      } else return json({ ok: false, error: 'unknown' }, 400);
      return json({ ok: true, data: await getAll(s) });
    }
    return json({ ok: false, error: 'method' }, 405);
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: 'server' }, 500);
  }
};

export const config = { path: '/api/data' };
