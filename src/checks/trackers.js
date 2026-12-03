import { finding } from '../finding.js';
import { TRACKER_DOMAINS } from '../knowledge/trackers.js';
import { GATED_SCRIPT_TYPES, GATED_SCRIPT_ATTRS } from '../knowledge/consent.js';

const INLINE_TRACKER_CALLS = [
  { pattern: /gtag\(\s*['"]config['"]/, name: 'Google Analytics (inline gtag config)', category: 'analytics' },
  { pattern: /fbq\(\s*['"]init['"]/, name: 'Meta Pixel (inline fbq init)', category: 'advertising' },
  { pattern: /hj\(\s*['"]|_hjSettings/, name: 'Hotjar (inline)', category: 'session-recording' },
  { pattern: /clarity\(\s*['"]|clarity\.ms\/tag/, name: 'Microsoft Clarity (inline)', category: 'session-recording' },
  { pattern: /_linkedin_partner_id/, name: 'LinkedIn Insight (inline)', category: 'advertising' },
  { pattern: /ttq\.load\(/, name: 'TikTok Pixel (inline)', category: 'advertising' },
];

function isGated($el) {
  const type = $el.attr('type') || '';
  if (GATED_SCRIPT_TYPES.test(type)) return true;
  return GATED_SCRIPT_ATTRS.some((a) => $el.attr(a) !== undefined) && !$el.attr('src');
}

/** Find every third-party tracker reference in the markup and whether it is consent-gated. */
export function detectTrackers($) {
  const hits = [];
  $('script[src], iframe[src], img[src], link[href]').each((_, el) => {
    const $el = $(el);
    const url = $el.attr('src') || $el.attr('href');
    const t = TRACKER_DOMAINS.find((d) => d.pattern.test(url));
    if (t) hits.push({ ...t, url, tag: el.tagName, gated: isGated($el) });
  });
  // Consent-gated scripts often move src into data-src.
  $('[data-src], [data-cmp-src]').each((_, el) => {
    const $el = $(el);
    const url = $el.attr('data-src') || $el.attr('data-cmp-src');
    const t = TRACKER_DOMAINS.find((d) => d.pattern.test(url));
    if (t) hits.push({ ...t, url, tag: el.tagName, gated: true });
  });
  $('script:not([src])').each((_, el) => {
    const $el = $(el);
    const code = $el.html() || '';
    for (const t of INLINE_TRACKER_CALLS) {
      if (t.pattern.test(code)) hits.push({ name: t.name, category: t.category, url: '(inline script)', tag: 'script', gated: isGated($el) });
    }
  });
  // De-duplicate by name+gated
  const seen = new Set();
  return hits.filter((h) => { const k = `${h.name}|${h.gated}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

export function checkTrackers({ page }) {
  const out = [];
  const hits = detectTrackers(page.$);
  const ungated = hits.filter((h) => !h.gated && !['cdn-ip-transfer', 'embedded-content'].includes(h.category));
  const gated = hits.filter((h) => h.gated);

  if (ungated.length) {
    out.push(finding({
      id: 'trackers.pre-consent',
      category: 'trackers',
      status: 'fail',
      severity: 'critical',
      title: `${ungated.length} tracker(s) load before consent`,
      article: 'ePrivacy Directive Art. 5(3); GDPR Art. 6(1)(a), Art. 7; EDPB Guidelines 05/2020',
      evidence: ungated.map((h) => `${h.name} [${h.category}] via <${h.tag}> ${h.url}`),
      recommendation: 'Do not load analytics, advertising or session-recording scripts until the visitor has opted in. Mark them inert (type="text/plain") and let your CMP activate them per category.',
      fix: '<!-- Before: runs immediately -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>\n\n<!-- After: inert until the CMP enables the "analytics" category -->\n<script type="text/plain" data-category="analytics"\n        data-src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>',
    }));
  } else {
    out.push(finding({ id: 'trackers.pre-consent', category: 'trackers', status: 'pass', severity: 'critical', title: 'No ungated third-party trackers found in page markup', article: 'ePrivacy Directive Art. 5(3)', evidence: gated.length ? gated.map((h) => `${h.name} - consent-gated`) : ['No known trackers referenced'], recommendation: 'Trackers injected later by a tag manager are not visible statically; check the network tab with consent rejected.' }));
  }

  const fonts = hits.filter((h) => h.category === 'cdn-ip-transfer' && !h.gated);
  if (fonts.length) {
    out.push(finding({ id: 'trackers.google-fonts', category: 'trackers', status: 'fail', severity: 'medium', title: 'Google Fonts loaded from Google servers', article: 'Art. 6(1), Art. 44 transfers; LG München I, 3 O 17493/20 (2022)', evidence: fonts.map((h) => h.url), recommendation: 'The visitor\'s IP address is sent to Google without a legal basis. Self-host the font files instead.', fix: '/* Self-host: download the woff2 files and serve them yourself */\n@font-face {\n  font-family: "Inter";\n  src: url("/fonts/inter.woff2") format("woff2");\n  font-display: swap;\n}' }));
  }

  const embeds = hits.filter((h) => h.category === 'embedded-content' && !h.gated);
  if (embeds.length) {
    out.push(finding({ id: 'trackers.embeds', category: 'trackers', status: 'fail', severity: 'medium', title: 'Third-party embeds set tracking cookies on page load', article: 'ePrivacy Directive Art. 5(3)', evidence: embeds.map((h) => h.url), recommendation: 'Use youtube-nocookie.com and a click-to-load placeholder so no request reaches YouTube until the visitor opts in.', fix: '<iframe src="https://www.youtube-nocookie.com/embed/VIDEO_ID" loading="lazy"></iframe>' }));
  }

  return out;
}
