const { createHmac, timingSafeEqual, createHash } = require('node:crypto');
const academy = require('../lib/academy.json');
const cookieName = 'ethnos_session';
function same(a, b) {
  const hash = value => createHash('sha256').update(String(value)).digest();
  return timingSafeEqual(hash(a), hash(b));
}
function sign(expiry) {
  return createHmac('sha256', process.env.ETHNOS_SESSION_KEY).update(expiry).digest('base64url');
}
module.exports = function portal(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!process.env.ETHNOS_SESSION_KEY) return res.status(503).json({error:'A academia está temporariamente indisponível.'});
  if (req.method === 'GET') {
    const token = (req.headers.cookie || '').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'=')) || '';
    const match = /^ethnos_session=(\d{10,14})\.([\w-]+)$/.exec(token);
    if (!match || Number(match[1]) <= Date.now() || !same(match[2],sign(match[1]))) return res.status(401).json({authenticated:false});
    return res.status(200).json(academy);
  }
  if (req.method !== 'POST') {res.setHeader('Allow','GET, POST'); return res.status(405).end();}
  const body = req.body || {};
  const flags = '; Path=/; HttpOnly; Secure; SameSite=Lax';
  if (body.action === 'logout') {
    res.setHeader('Set-Cookie',cookieName+'=; Max-Age=0'+flags);
    return res.status(200).json({authenticated:false});
  }
  const phone = String(body.phone || '').replace(/[\s()+-]/g,'').replace(/^244/,'');
  if (body.action === 'demo-login') {
    // Apenas a conta pública de ensaio usa estas credenciais.
    const known = (phone === '940000000' && phone === academy.student.phone) || phone.toLowerCase() === 'aluna@example.com';
    if (!known || typeof body.password !== 'string' || !same(body.password,'00000')) {
      return res.status(401).json({error:'Verifique o e-mail ou telefone e a palavra-passe.'});
    }
  } else if (body.action !== 'login' || !process.env.ETHNOS_PASSWORD || !same(phone,academy.student.phone) || !same(body.password,process.env.ETHNOS_PASSWORD)) {
    return res.status(401).json({error:'Verifique o telemóvel e a palavra-passe.'});
  }
  const seconds = body.remember ? 2592000 : 28800;
  const expiry = String(Date.now()+seconds*1000);
  res.setHeader('Set-Cookie',cookieName+'='+expiry+'.'+sign(expiry)+flags+(body.remember?'; Max-Age='+seconds:''));
  return res.status(200).json(academy);
};
