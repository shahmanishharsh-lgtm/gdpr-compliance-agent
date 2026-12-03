export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info'];
export const SEVERITY_WEIGHT = { critical: 25, high: 12, medium: 6, low: 2, info: 0 };

/**
 * @typedef {object} Finding
 * @property {string} id          stable identifier, e.g. "cookies.pre-consent"
 * @property {string} category    transport | cookies | trackers | consent | policy
 * @property {'fail'|'warn'|'pass'} status
 * @property {'critical'|'high'|'medium'|'low'|'info'} severity
 * @property {string} title
 * @property {string} article     legal reference
 * @property {string[]} evidence  what the scanner actually saw
 * @property {string} recommendation
 * @property {string} [fix]       optional code snippet
 * @property {string} [source]    "rule" or "claude"
 */
export function finding(f) {
  return { evidence: [], source: 'rule', ...f };
}

export function sortFindings(findings) {
  const statusRank = { fail: 0, warn: 1, pass: 2 };
  return [...findings].sort(
    (a, b) => statusRank[a.status] - statusRank[b.status] || SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity),
  );
}

/**
 * Severity-weighted share of checks passed (0-100). A pass earns the check's
 * full weight, a warning half, a failure nothing. Any critical failure caps
 * the score at 49, so a site that tracks without consent can never look "fine".
 */
export function score(findings) {
  let total = 0;
  let earned = 0;
  for (const f of findings) {
    const w = SEVERITY_WEIGHT[f.severity];
    total += w;
    if (f.status === 'pass') earned += w;
    else if (f.status === 'warn') earned += w / 2;
  }
  let s = total ? Math.round((earned / total) * 100) : 100;
  if (findings.some((f) => f.status === 'fail' && f.severity === 'critical')) s = Math.min(s, 49);
  return s;
}

export function grade(s) {
  if (s >= 90) return 'A';
  if (s >= 75) return 'B';
  if (s >= 60) return 'C';
  if (s >= 40) return 'D';
  return 'F';
}
