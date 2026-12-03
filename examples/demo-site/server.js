// Tiny demo server for a fictional shop, "Brewly Coffee".
//   /before/  -> the site with typical GDPR mistakes
//   /after/   -> the same site after applying the report's fixes
// Run: node examples/demo-site/server.js   (listens on http://localhost:4173)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4173;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const m = url.pathname.match(/^\/(before|after)\/(.*)$/);
  if (!m) { res.writeHead(302, { location: '/before/' }); return res.end(); }
  const [, variant, rest] = m;
  const file = path.join(here, variant, rest === '' ? 'index.html' : rest.replace(/\.\./g, ''));

  const headers = { 'content-type': 'text/html; charset=utf-8' };
  if (variant === 'before' && rest === '') {
    // Mistakes: analytics cookie before consent, 2-year lifetime, no Secure/SameSite.
    headers['set-cookie'] = [
      'sessionid=abc123; Path=/',
      `_ga=GA1.1.1234567890.1700000000; Max-Age=${730 * 86400}; Path=/`,
      `_fbp=fb.1.1700000000.987654321; Max-Age=${90 * 86400}; Path=/`,
    ];
  }
  if (variant === 'after') {
    headers['set-cookie'] = ['sessionid=abc123; Path=/; HttpOnly; Secure; SameSite=Lax'];
    headers['referrer-policy'] = 'strict-origin-when-cross-origin';
    headers['strict-transport-security'] = 'max-age=31536000; includeSubDomains';
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, headers);
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
  }
});

server.listen(PORT, () => console.log(`Brewly demo site on http://localhost:${PORT}/before/ and /after/`));
