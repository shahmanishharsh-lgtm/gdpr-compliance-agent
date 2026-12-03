import { finding } from '../finding.js';
import { NON_ESSENTIAL_COOKIES } from '../knowledge/trackers.js';

const MAX_LIFETIME_DAYS = 395; // 13 months, CNIL guidance on audience-measurement cookies

export function classifyCookie(name) {
  const hit = NON_ESSENTIAL_COOKIES.find((c) => c.pattern.test(name));
  return hit ? { essential: false, provider: hit.name } : { essential: true, provider: null };
}

export function checkCookies({ page }) {
  const out = [];
  const cookies = page.cookies;

  const nonEssential = cookies.filter((c) => !classifyCookie(c.name).essential);
  if (nonEssential.length) {
    out.push(finding({
      id: 'cookies.pre-consent',
      category: 'cookies',
      status: 'fail',
      severity: 'critical',
      title: `${nonEssential.length} non-essential cookie(s) set before any consent`,
      article: 'ePrivacy Directive Art. 5(3); GDPR Art. 6(1)(a), Art. 7',
      evidence: nonEssential.map((c) => `${c.name} (${classifyCookie(c.name).provider}) - set by server on first page load`),
      recommendation: 'Only strictly necessary cookies may be set before consent. Set analytics/marketing cookies only after the visitor clicks "Accept", and not at all after "Reject".',
      fix: "// Server: only set tracking cookies when the consent cookie allows it\nif (req.cookies.consent?.includes('analytics')) {\n  res.cookie('_ga', id, { maxAge: 395 * 864e5, secure: true, sameSite: 'lax' });\n}",
    }));
  } else {
    out.push(finding({ id: 'cookies.pre-consent', category: 'cookies', status: 'pass', severity: 'critical', title: 'No non-essential cookies set by the server before consent', article: 'ePrivacy Directive Art. 5(3)', evidence: cookies.length ? cookies.map((c) => `${c.name} (classified essential)`) : ['No Set-Cookie headers on first load'], recommendation: 'Cookies set by JavaScript are not visible to a static scan; verify them in a browser with storage cleared.' }));
  }

  const longLived = cookies.filter((c) => c.lifetimeDays !== null && c.lifetimeDays > MAX_LIFETIME_DAYS);
  if (longLived.length) {
    out.push(finding({ id: 'cookies.lifetime', category: 'cookies', status: 'warn', severity: 'medium', title: 'Cookies with a lifetime longer than 13 months', article: 'Art. 5(1)(e) storage limitation; CNIL cookie guidelines', evidence: longLived.map((c) => `${c.name}: ${c.lifetimeDays} days`), recommendation: 'Limit cookie lifetime to 13 months at most and re-ask for consent when it expires.' }));
  }

  const insecure = cookies.filter((c) => !c.secure || !c.sameSite);
  if (insecure.length && page.finalUrl.startsWith('https://')) {
    out.push(finding({ id: 'cookies.attributes', category: 'cookies', status: 'warn', severity: 'low', title: 'Cookies missing Secure or SameSite attributes', article: 'Art. 32 - security of processing', evidence: insecure.map((c) => `${c.name}: Secure=${c.secure}, SameSite=${c.sameSite ?? 'unset'}, HttpOnly=${c.httpOnly}`), recommendation: 'Set Secure and SameSite on every cookie, and HttpOnly on session cookies.', fix: 'Set-Cookie: session=...; Secure; HttpOnly; SameSite=Lax; Path=/' }));
  } else if (insecure.length) {
    out.push(finding({ id: 'cookies.attributes', category: 'cookies', status: 'warn', severity: 'low', title: 'Cookies missing Secure or SameSite attributes', article: 'Art. 32 - security of processing', evidence: insecure.map((c) => `${c.name}: Secure=${c.secure}, SameSite=${c.sameSite ?? 'unset'}, HttpOnly=${c.httpOnly}`), recommendation: 'Set Secure and SameSite on every cookie in production, and HttpOnly on session cookies.', fix: 'Set-Cookie: session=...; Secure; HttpOnly; SameSite=Lax; Path=/' }));
  }

  return out;
}
