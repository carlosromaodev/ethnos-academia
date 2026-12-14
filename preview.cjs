const http = require('node:http');
const { randomBytes } = require('node:crypto');
const serve = require('serve-static')('dist');
const portal = require('./api/portal');

process.env.ETHNOS_SESSION_KEY = randomBytes(32).toString('hex');
const port = Number(process.env.PORT || 49828);
http
  .createServer(async (req, res) => {
    if (req.url !== '/api/portal') {
      return serve(req, res, () => res.writeHead(404).end());
    }
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 8192) return res.writeHead(413).end();
    }
    try {
      req.body = body ? JSON.parse(body) : {};
    } catch {
      return res.writeHead(400).end();
    }
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    };
    portal(req, res);
  })
  .listen(port, '127.0.0.1', () => console.log('ETHNOS · http://127.0.0.1:' + port));
