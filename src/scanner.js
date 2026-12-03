import { fetchPage, visibleText } from './fetcher.js';
import { checkTransport } from './checks/transport.js';
import { checkCookies, classifyCookie } from './checks/cookies.js';
import { checkTrackers, detectTrackers } from './checks/trackers.js';
import { checkConsent, detectBanner } from './checks/consent.js';
import { checkPolicy, findPolicyUrl } from './checks/policy.js';
import { sortFindings, score, grade } from './finding.js';

export const VERSION = '1.0.0';

function isLocalHost(url) {
  const h = new URL(url).hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.localhost') || h.endsWith('.test');
}

/**
 * Run the full scan pipeline:
 *  1. load the page as a first-time visitor (no consent)
 *  2. discover and load the privacy policy
 *  3. run deterministic checks
 *  4. optionally let Claude review the policy against the observed facts
 */
export async function scan(url, { ai = false, model, policyUrl: policyOverride, log = () => {} } = {}) {
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  log(`Fetching ${url}`);
  const page = await fetchPage(url);
  const isLocal = isLocalHost(page.finalUrl);

  const policyUrl = policyOverride || findPolicyUrl(page.$, page.finalUrl);
  let policy = null;
  let policyText = '';
  if (policyUrl) {
    log(`Fetching privacy policy ${policyUrl}`);
    try {
      policy = await fetchPage(policyUrl);
      policyText = visibleText(policy.$);
    } catch (e) {
      log(`  could not load policy: ${e.message}`);
    }
  }

  const ctx = { page, isLocal, policy, policyUrl, policyText };
  let findings = [
    ...checkTransport(ctx),
    ...checkCookies(ctx),
    ...checkTrackers(ctx),
    ...checkConsent(ctx),
    ...checkPolicy(ctx),
  ];

  const banner = detectBanner(page.$, page.html);
  const trackers = detectTrackers(page.$);
  const facts = {
    trackers: trackers.map(({ name, category, url: u, gated }) => ({ name, category, url: u, consentGated: gated })),
    cookies: page.cookies.map((c) => ({ name: c.name, lifetimeDays: c.lifetimeDays, secure: c.secure, httpOnly: c.httpOnly, sameSite: c.sameSite, ...classifyCookie(c.name) })),
    banner: banner.found ? { cmp: banner.cmp, buttons: banner.controls ?? [], hasReject: banner.hasReject ?? null } : null,
  };

  let aiResult = null;
  if (ai && policyText) {
    log(`Asking Claude (${model || 'default model'}) to review the policy`);
    try {
      const { aiReview } = await import('./ai-review.js');
      aiResult = await aiReview({ policyText, policyUrl, scanFacts: facts, ruleFindings: findings, model });
      // Claude's verdicts replace the keyword verdicts for the same requirement.
      const replaced = new Set(aiResult.findings.map((f) => f.id));
      findings = findings.filter((f) => !replaced.has(f.id)).concat(aiResult.findings);
    } catch (e) {
      log(`  AI review skipped: ${e.message}`);
      aiResult = { error: e.message };
    }
  }

  findings = sortFindings(findings);
  const s = score(findings);
  return {
    tool: { name: 'gdpr-compliance-agent', version: VERSION },
    target: page.finalUrl,
    scannedAt: new Date().toISOString(),
    policyUrl,
    score: s,
    grade: grade(s),
    summary: aiResult?.summary ?? null,
    ai: aiResult ? { model: aiResult.model ?? null, error: aiResult.error ?? null } : null,
    counts: {
      fail: findings.filter((f) => f.status === 'fail').length,
      warn: findings.filter((f) => f.status === 'warn').length,
      pass: findings.filter((f) => f.status === 'pass').length,
    },
    facts,
    findings,
  };
}
