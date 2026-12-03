// Consent Management Platforms (CMPs) we can fingerprint from markup.
export const CMP_SIGNATURES = [
  { pattern: /cdn\.cookielaw\.org|onetrust/i, name: 'OneTrust' },
  { pattern: /consent\.cookiebot\.com|Cookiebot/i, name: 'Cookiebot' },
  { pattern: /sdk\.privacy-center\.org|didomi/i, name: 'Didomi' },
  { pattern: /app\.usercentrics\.eu|usercentrics/i, name: 'Usercentrics' },
  { pattern: /consent\.trustarc\.com|truste/i, name: 'TrustArc' },
  { pattern: /quantcast\.mgr\.consensu\.org|choice\.js/i, name: 'Quantcast Choice' },
  { pattern: /cookieyes\.com|cky-consent/i, name: 'CookieYes' },
  { pattern: /iubenda/i, name: 'iubenda' },
  { pattern: /osano\.com/i, name: 'Osano' },
  { pattern: /klaro/i, name: 'Klaro' },
  { pattern: /complianz/i, name: 'Complianz' },
  { pattern: /cookieconsent|cc-window|cc_banner/i, name: 'Cookie Consent (Osano OSS)' },
];

// Heuristics for a hand-rolled banner.
export const BANNER_HINT = /cookie[\s-]?(banner|consent|notice|bar|popup|settings|preferences)|we use cookies|uses cookies|this (web)?site uses cookies/i;
export const ACCEPT_HINT = /\b(accept( all)?|allow( all)?|agree|i agree|got it|ok(ay)?|consent)\b/i;
export const REJECT_HINT = /\b(reject( all)?|decline|deny|refuse|necessary only|only (strictly )?necessary|essential only|disagree|no,? thanks)\b/i;
export const SETTINGS_HINT = /\b(settings|preferences|customi[sz]e|manage( options| cookies)?|more options)\b/i;
// "By continuing to browse you agree…" — implied consent is not valid under GDPR (Planet49, C-673/17).
export const IMPLIED_CONSENT_HINT = /by (continuing|using|browsing|staying)[^.]{0,80}(agree|accept|consent)|continued use[^.]{0,60}(consent|accept)/i;

// Script tags that are consent-gated are usually rendered inert by the CMP.
export const GATED_SCRIPT_TYPES = /text\/plain|text\/x-consent|application\/x-consent/i;
export const GATED_SCRIPT_ATTRS = ['data-cookieconsent', 'data-category', 'data-consent', 'data-cookiecategory', 'data-usercentrics', 'data-cmp-src', 'data-src-consent'];
