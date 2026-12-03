import * as cheerio from 'cheerio';

const UA = 'gdpr-compliance-agent/1.0 (+https://github.com/; automated compliance scan)';

/**
 * Fetch a page as a first-time visitor would: no cookies, no consent given.
 * Returns the parsed document plus the raw transport facts the checks need.
 */
export async function fetchPage(url, { timeoutMs = 20000 } = {}) {
  const started = Date.now();
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml', 'accept-language': 'en-GB,en;q=0.9' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const html = await res.text();
  const headers = Object.fromEntries([...res.headers.entries()].map(([k, v]) => [k.toLowerCase(), v]));
  const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  return {
    requestedUrl: url,
    finalUrl: res.url || url,
    status: res.status,
    headers,
    cookies: setCookies.map(parseSetCookie),
    html,
    $: cheerio.load(html),
    elapsedMs: Date.now() - started,
  };
}

export function parseSetCookie(raw) {
  const [pair, ...attrs] = raw.split(';').map((s) => s.trim());
  const eq = pair.indexOf('=');
  const cookie = { name: pair.slice(0, eq), value: pair.slice(eq + 1), raw, secure: false, httpOnly: false, sameSite: null, maxAge: null, expires: null };
  for (const a of attrs) {
    const [k, ...v] = a.split('=');
    const key = k.toLowerCase();
    const val = v.join('=');
    if (key === 'secure') cookie.secure = true;
    else if (key === 'httponly') cookie.httpOnly = true;
    else if (key === 'samesite') cookie.sameSite = val;
    else if (key === 'max-age') cookie.maxAge = Number(val);
    else if (key === 'expires') cookie.expires = val;
  }
  cookie.lifetimeDays = lifetimeDays(cookie);
  return cookie;
}

function lifetimeDays(c) {
  if (Number.isFinite(c.maxAge)) return Math.round(c.maxAge / 86400);
  if (c.expires) {
    const t = Date.parse(c.expires);
    if (!Number.isNaN(t)) return Math.round((t - Date.now()) / 86400000);
  }
  return null; // session cookie
}

/** Visible text of a document, whitespace-collapsed, without scripts/styles. */
export function visibleText($) {
  const clone = cheerio.load($.html());
  clone('script, style, noscript, template, svg').remove();
  return clone('body').text().replace(/\s+/g, ' ').trim();
}
