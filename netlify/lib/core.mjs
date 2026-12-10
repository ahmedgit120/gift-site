import { scryptSync, randomBytes, timingSafeEqual, randomUUID } from 'node:crypto';

const NO_STORE = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: NO_STORE });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MAX_MEDIA = 4.6 * 1024 * 1024; // Netlify sync functions cap the request body at ~6 MB (base64)
const MAX_CONFIG = 600 * 1024;
const MEDIA_TYPE = /^(image\/(jpeg|png|webp|gif)|audio\/(mpeg|mp3|mp4|x-m4a|m4a|aac|wav|x-wav|ogg|webm)|video\/(mp4|webm))$/;

function hashPw(pw, salt) {
  return scryptSync(String(pw), salt, 32);
}

/**
 * getStore: () => blobs store (get/set/setJSON/getWithMetadata/list/delete)
 * env: object with optional DASH_PASSWORD (fixed password, overrides the in-dashboard one)
 */
export function createHandler(getStore, env = process.env) {
  return async function handler(req) {
    const store = getStore();
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/(\.netlify\/functions\/api|api)/, '') || '/';
    const method = req.method.toUpperCase();
    const fixed = env.DASH_PASSWORD ? String(env.DASH_PASSWORD) : '';

    async function hasAuth() {
      return !!fixed || !!(await store.get('auth', { type: 'json' }));
    }
    async function checkPw(pw) {
      if (!pw) return false;
      if (fixed) {
        const a = Buffer.from(String(pw)), b = Buffer.from(fixed);
        return a.length === b.length && timingSafeEqual(a, b);
      }
      const rec = await store.get('auth', { type: 'json' });
      if (!rec) return false;
      const got = hashPw(pw, Buffer.from(rec.salt, 'hex'));
      const want = Buffer.from(rec.hash, 'hex');
      return got.length === want.length && timingSafeEqual(got, want);
    }
    async function authed() {
      const ok = await checkPw(req.headers.get('x-password'));
      if (!ok) await sleep(400);
      return ok;
    }
    const denied = () => json({ error: 'unauthorized' }, 401);
    async function storePw(pw) {
      const salt = randomBytes(16);
      await store.setJSON('auth', { salt: salt.toString('hex'), hash: hashPw(pw, salt).toString('hex') });
    }

    try {
      if (method === 'GET' && path === '/status') {
        return json({ setup: await hasAuth(), fixed: !!fixed });
      }

      if (method === 'POST' && path === '/setup') {
        if (await hasAuth()) return json({ error: 'already_setup' }, 409);
        const { password } = await req.json().catch(() => ({}));
        if (!password || String(password).length < 6) return json({ error: 'short_password' }, 400);
        await storePw(password);
        return json({ ok: true });
      }

      if (method === 'POST' && path === '/login') {
        const { password } = await req.json().catch(() => ({}));
        if (!(await checkPw(password))) { await sleep(400); return denied(); }
        return json({ ok: true });
      }

      if (method === 'POST' && path === '/password') {
        if (fixed) return json({ error: 'fixed_password' }, 400);
        if (!(await authed())) return denied();
        const { password } = await req.json().catch(() => ({}));
        if (!password || String(password).length < 6) return json({ error: 'short_password' }, 400);
        await storePw(password);
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/config') {
        const cfg = await store.get('config', { type: 'json' });
        return json({ cfg: cfg || null });
      }

      if (method === 'PUT' && path === '/config') {
        if (!(await authed())) return denied();
        const text = await req.text();
        if (text.length > MAX_CONFIG) return json({ error: 'too_large' }, 413);
        let cfg;
        try { cfg = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
        if (!cfg || typeof cfg !== 'object' || !cfg.theme || !Array.isArray(cfg.letter)) return json({ error: 'bad_shape' }, 400);
        if (/data:(image|audio|video)\//.test(text)) return json({ error: 'inline_media' }, 400);
        await store.setJSON('config', cfg);
        // drop media nobody references any more
        try {
          const { blobs } = await store.list({ prefix: 'media/' });
          for (const b of blobs) {
            const id = b.key.slice('media/'.length);
            if (!text.includes('/api/media/' + id)) await store.delete(b.key);
          }
        } catch { /* cleanup is best effort */ }
        return json({ ok: true });
      }

      if (method === 'POST' && path === '/media') {
        if (!(await authed())) return denied();
        const type = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
        if (!MEDIA_TYPE.test(type)) return json({ error: 'bad_type' }, 415);
        const buf = await req.arrayBuffer();
        if (!buf.byteLength) return json({ error: 'empty' }, 400);
        if (buf.byteLength > MAX_MEDIA) return json({ error: 'too_large' }, 413);
        const id = randomUUID();
        await store.set('media/' + id, buf, { metadata: { type } });
        return json({ id, url: '/api/media/' + id });
      }

      const m = /^\/media\/([0-9a-f-]{36})$/.exec(path);
      if (method === 'GET' && m) {
        const rec = await store.getWithMetadata('media/' + m[1], { type: 'arrayBuffer' });
        if (!rec) return new Response('not found', { status: 404 });
        const data = new Uint8Array(rec.data);
        const type = (rec.metadata && rec.metadata.type) || 'application/octet-stream';
        const base = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable' };
        const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
        if (rg && (rg[1] || rg[2])) {
          let start, end;
          if (rg[1] === '') { start = Math.max(0, data.length - Number(rg[2])); end = data.length - 1; }
          else { start = Number(rg[1]); end = rg[2] === '' ? data.length - 1 : Math.min(Number(rg[2]), data.length - 1); }
          if (start >= data.length || start > end) {
            return new Response(null, { status: 416, headers: { ...base, 'content-range': `bytes */${data.length}` } });
          }
          return new Response(data.slice(start, end + 1), {
            status: 206,
            headers: { ...base, 'content-range': `bytes ${start}-${end}/${data.length}`, 'content-length': String(end - start + 1) },
          });
        }
        return new Response(data, { status: 200, headers: { ...base, 'content-length': String(data.length) } });
      }

      if (method === 'POST' && path === '/replies') {
        const { text } = await req.json().catch(() => ({}));
        const val = String(text || '').trim();
        if (!val || val.length > 2000) return json({ error: 'bad' }, 400);
        const list = (await store.get('replies', { type: 'json' })) || [];
        list.unshift({ id: randomUUID(), text: val, at: new Date().toISOString() });
        await store.setJSON('replies', list.slice(0, 300));
        return json({ ok: true });
      }

      if (method === 'GET' && path === '/replies') {
        if (!(await authed())) return denied();
        const list = (await store.get('replies', { type: 'json' })) || [];
        return json({ replies: list });
      }

      if (method === 'DELETE' && path === '/replies') {
        if (!(await authed())) return denied();
        const id = url.searchParams.get('id');
        const list = (await store.get('replies', { type: 'json' })) || [];
        await store.setJSON('replies', list.filter((r) => r.id !== id));
        return json({ ok: true });
      }

      return json({ error: 'not_found' }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: 'server_error' }, 500);
    }
  };
}
