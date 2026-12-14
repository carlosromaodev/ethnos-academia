const { createClient } = require('@supabase/supabase-js');

const endpoint = '/api/ethnos-google';
const tokenCookie = '__Secure-ethnos-google';
const pkceCookie = '__Secure-ethnos-google-pkce';
const cookieFlags = '; Path=' + endpoint + '; HttpOnly; Secure; SameSite=Lax';

function cookie(name, value, age) {
  return name + '=' + encodeURIComponent(value) + '; Max-Age=' + age + cookieFlags;
}

function readCookie(req, name) {
  const item = (req.headers.cookie || '').split(';').map(part => part.trim())
    .find(part => part.startsWith(name + '='));
  try { return item ? decodeURIComponent(item.slice(name.length + 1)) : ''; }
  catch { return ''; }
}

function config(env) {
  try {
    if (env.VERCEL_ENV !== 'preview') return null;
    const origin = new URL(env.ETHNOS_GOOGLE_PREVIEW_ORIGIN);
    const supabase = new URL(env.ETHNOS_GOOGLE_SUPABASE_URL);
    const key = env.ETHNOS_GOOGLE_SUPABASE_KEY;
    if (origin.origin !== origin.href.slice(0, -1) || origin.protocol !== 'https:' ||
        supabase.origin !== supabase.href.slice(0, -1) || supabase.protocol !== 'https:' ||
        !/^[a-z0-9]+\.supabase\.co$/.test(supabase.hostname) ||
        !/^sb_publishable_[\w-]+$/.test(key || '')) return null;
    return { origin, supabase, key };
  } catch { return null; }
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char =>
    ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}

function redirect(res, location) {
  res.setHeader('Location', location);
  return res.status(303).end();
}

function page(res, content) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  return res.status(200).end('<!doctype html><html lang="pt-AO"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ETHNOS Academia · Login de teste</title><style>body{font:1rem/1.55 system-ui,sans-serif;margin:0;background:#faf6ef;color:#1a1611}main{max-width:34rem;margin:10vh auto;padding:1.5rem}a,button{color:#75271d}button{font:inherit;padding:.55rem;background:transparent;border:1px solid currentColor;cursor:pointer}a:focus-visible,button:focus-visible{outline:2px solid currentColor;outline-offset:4px}</style><main><p>ETHNOS Academia · Ambiente de teste</p><h1>Acesso com Google</h1>' + content + '<p><a href="/academia.html#entrar">Voltar à Academia</a></p></main></html>');
}

function handler(makeClient = createClient, env = process.env) {
  return async function googlePreview(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const settings = config(env);
    if (!settings || req.headers.host !== settings.origin.host) return res.status(404).end();
    const params = new URL(req.url, settings.origin).searchParams;
    const action = params.get('action') || 'status';
    if (req.method === 'POST' && action === 'logout') {
      if (req.headers.origin !== settings.origin.origin) return res.status(403).end();
      res.setHeader('Set-Cookie', [cookie(tokenCookie, '', 0), cookie(pkceCookie, '', 0)]);
      return redirect(res, endpoint);
    }
    if (req.method !== 'GET') return res.status(405).end();
    if (action === 'available') return res.status(204).end();
    const values = new Map();
    const verifier = readCookie(req, pkceCookie);
    const storageKey = 'ethnos-preview-google';
    const verifierKey = storageKey + '-code-verifier';
    if (verifier) values.set(verifierKey, verifier);
    const client = makeClient(settings.supabase.origin, settings.key, { auth: {
      flowType: 'pkce', autoRefreshToken: false, detectSessionInUrl: false,
      persistSession: true, storageKey, storage: {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
        removeItem: key => values.delete(key)
      }
    }});
    const failed = () => redirect(res, endpoint + '?failed=1');
    try {
      if (action === 'start') {
        const { data, error } = await client.auth.signInWithOAuth({ provider: 'google', options: {
          redirectTo: settings.origin.origin + endpoint + '?action=callback', skipBrowserRedirect: true
        }});
        const proof = values.get(verifierKey);
        if (error || !data?.url || !proof || new URL(data.url).origin !== settings.supabase.origin) return failed();
        res.setHeader('Set-Cookie', cookie(pkceCookie, proof, 600));
        return redirect(res, data.url);
      }
      if (action === 'callback') {
        res.setHeader('Set-Cookie', cookie(pkceCookie, '', 0));
        const code = params.get('code');
        if (!code || code.length > 1024 || !verifier) return failed();
        const { data, error } = await client.auth.exchangeCodeForSession(code);
        const session = data?.session;
        if (error || !session?.access_token || !session.user?.id) return failed();
        const duration = Math.min(600, Math.floor(Number(session.expires_in)));
        if (!Number.isFinite(duration) || duration <= 0) return failed();
        res.setHeader('Set-Cookie', [cookie(pkceCookie, '', 0), cookie(tokenCookie, session.access_token, duration)]);
        return redirect(res, endpoint);
      }
      if (action !== 'status') return res.status(404).end();
      const token = readCookie(req, tokenCookie);
      if (token) {
        const { data, error } = await client.auth.getUser(token);
        if (!error && data?.user?.id) return page(res, '<p>Sessão de teste iniciada para <strong>' +
          escapeHtml(data.user.email || 'a tua conta Google') +
          '</strong>.</p><p>Este teste não dá acesso a cursos pagos ou à administração.</p><form method="post" action="' +
          endpoint + '?action=logout"><button>Terminar sessão de teste</button></form>');
        res.setHeader('Set-Cookie', cookie(tokenCookie, '', 0));
      }
      return page(res, (params.has('failed') ? '<p role="alert">Não foi possível entrar. Tenta novamente.</p>' : '') +
        '<p>Usa apenas uma conta autorizada para este teste.</p><p><a href="' + endpoint + '?action=start">Entrar com Google</a></p>');
    } catch { return action === 'status' ? res.status(503).end() : failed(); }
  };
}

module.exports = handler();
module.exports.handler = handler;
