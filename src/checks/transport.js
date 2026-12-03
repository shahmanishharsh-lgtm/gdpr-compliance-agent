import { finding } from '../finding.js';

export function checkTransport({ page, isLocal }) {
  const out = [];
  const https = page.finalUrl.startsWith('https://');

  if (https) {
    out.push(finding({ id: 'transport.https', category: 'transport', status: 'pass', severity: 'high', title: 'Site is served over HTTPS', article: 'Art. 32(1)(a) - security of processing', evidence: [page.finalUrl], recommendation: 'Keep TLS enabled on every page and subdomain.' }));
  } else if (isLocal) {
    out.push(finding({ id: 'transport.https', category: 'transport', status: 'warn', severity: 'info', title: 'Scanned over plain HTTP (local target, HTTPS check skipped)', article: 'Art. 32(1)(a) - security of processing', evidence: [page.finalUrl], recommendation: 'Make sure production is served over HTTPS only.' }));
  } else {
    out.push(finding({ id: 'transport.https', category: 'transport', status: 'fail', severity: 'high', title: 'Site is not served over HTTPS', article: 'Art. 32(1)(a) - security of processing', evidence: [`Final URL: ${page.finalUrl}`], recommendation: 'Serve every page over HTTPS and redirect HTTP to HTTPS. Personal data in forms and cookies is otherwise sent in clear text.', fix: '# nginx\nserver { listen 80; return 301 https://$host$request_uri; }' }));
  }

  if (https || !isLocal) {
    const hsts = page.headers['strict-transport-security'];
    out.push(hsts
      ? finding({ id: 'transport.hsts', category: 'transport', status: 'pass', severity: 'low', title: 'HSTS header present', article: 'Art. 32 - security of processing', evidence: [`Strict-Transport-Security: ${hsts}`], recommendation: 'Keep a max-age of at least 1 year.' })
      : finding({ id: 'transport.hsts', category: 'transport', status: 'warn', severity: 'low', title: 'No HSTS header', article: 'Art. 32 - security of processing', evidence: ['Strict-Transport-Security header missing'], recommendation: 'Send an HSTS header so browsers never downgrade to HTTP.', fix: 'Strict-Transport-Security: max-age=31536000; includeSubDomains' }));
  }

  const rp = page.headers['referrer-policy'];
  const leaky = !rp || /unsafe-url|no-referrer-when-downgrade/i.test(rp);
  out.push(leaky
    ? finding({ id: 'transport.referrer-policy', category: 'transport', status: 'warn', severity: 'low', title: 'Referrer-Policy may leak full URLs to third parties', article: 'Art. 5(1)(c) data minimisation, Art. 25 data protection by design', evidence: [rp ? `Referrer-Policy: ${rp}` : 'Referrer-Policy header missing'], recommendation: 'Full URLs (which can contain search terms, IDs or emails) are sent to every third-party resource. Restrict the referrer.', fix: 'Referrer-Policy: strict-origin-when-cross-origin' })
    : finding({ id: 'transport.referrer-policy', category: 'transport', status: 'pass', severity: 'low', title: 'Referrer-Policy restricts URL leakage', article: 'Art. 25 data protection by design', evidence: [`Referrer-Policy: ${rp}`], recommendation: '' }));

  return out;
}
