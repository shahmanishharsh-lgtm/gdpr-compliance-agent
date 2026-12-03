import { finding } from '../finding.js';
import { POLICY_REQUIREMENTS, PRIVACY_LINK_HINT } from '../knowledge/policy.js';

/** Find the most likely privacy policy URL linked from the page. */
export function findPolicyUrl($, baseUrl) {
  const candidates = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    const label = `${$(el).text()} ${href}`;
    if (!PRIVACY_LINK_HINT.test(label) || href.startsWith('mailto:') || href.startsWith('#')) return;
    let url;
    try { url = new URL(href, baseUrl).toString(); } catch { return; }
    const textScore = /privacy (policy|notice|statement)|datenschutz/i.test($(el).text()) ? 2 : 1;
    candidates.push({ url, score: textScore });
  });
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.url ?? null;
}

/** Evaluate the policy text against the Art. 13/14 checklist. */
export function evaluatePolicyText(text) {
  return POLICY_REQUIREMENTS.map((req) => {
    if (req.subchecks) {
      const missing = req.subchecks.filter((s) => !s.pattern.test(text)).map((s) => s.label);
      const found = req.subchecks.length - missing.length;
      return { req, ok: missing.length === 0, partial: found > 0 && missing.length > 0, missing, snippet: null };
    }
    const results = req.patterns.map((p) => text.match(p));
    const ok = req.all ? results.every(Boolean) : results.some(Boolean);
    const hit = results.find(Boolean);
    return { req, ok, partial: false, missing: [], snippet: hit ? excerpt(text, hit.index, hit[0].length) : null };
  });
}

function excerpt(text, index, len) {
  const start = Math.max(0, index - 50);
  const end = Math.min(text.length, index + len + 70);
  return `${start > 0 ? '...' : ''}${text.slice(start, end).trim()}${end < text.length ? '...' : ''}`;
}

export function checkPolicy({ page, policy, policyUrl, policyText }) {
  const out = [];
  if (!policyUrl) {
    out.push(finding({ id: 'policy.link', category: 'policy', status: 'fail', severity: 'high', title: 'No privacy policy link found on the page', article: 'GDPR Art. 12(1), Art. 13', evidence: [`Scanned ${page.finalUrl}: no link containing "privacy" / "data protection"`], recommendation: 'Link a privacy policy from every page (commonly in the footer), so it is reachable in one click.' }));
    return out;
  }
  if (!policy || policy.status >= 400 || !policyText) {
    out.push(finding({ id: 'policy.link', category: 'policy', status: 'fail', severity: 'high', title: 'Privacy policy link is broken', article: 'GDPR Art. 12(1), Art. 13', evidence: [`${policyUrl} -> HTTP ${policy?.status ?? 'error'}`], recommendation: 'Fix the link so the privacy policy loads.' }));
    return out;
  }
  out.push(finding({ id: 'policy.link', category: 'policy', status: 'pass', severity: 'high', title: 'Privacy policy is linked and reachable', article: 'GDPR Art. 12(1)', evidence: [policyUrl, `${policyText.split(/\s+/).length} words`], recommendation: '' }));

  for (const r of evaluatePolicyText(policyText)) {
    const { req } = r;
    if (r.ok) {
      out.push(finding({ id: `policy.${req.id}`, category: 'policy', status: 'pass', severity: req.severity, title: req.title, article: req.article, evidence: r.snippet ? [`"${r.snippet}"`] : ['All elements mentioned'], recommendation: '' }));
    } else {
      const status = req.severity === 'high' || req.severity === 'critical' ? (r.partial ? 'warn' : 'fail') : 'warn';
      out.push(finding({
        id: `policy.${req.id}`, category: 'policy', status, severity: req.severity,
        title: r.partial ? `${req.title} - incomplete` : `Missing: ${req.title}`,
        article: req.article,
        evidence: r.partial ? [`Not mentioned: ${r.missing.join(', ')}`] : ['No matching wording found in the policy'],
        recommendation: req.recommendation,
      }));
    }
  }
  return out;
}
