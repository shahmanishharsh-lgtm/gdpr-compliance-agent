import { finding } from '../finding.js';
import { CMP_SIGNATURES, BANNER_HINT, ACCEPT_HINT, REJECT_HINT, SETTINGS_HINT, IMPLIED_CONSENT_HINT } from '../knowledge/consent.js';
import { detectTrackers } from './trackers.js';
import { classifyCookie } from './cookies.js';

const CONTAINER_HINT = /cookie|consent|gdpr|cmp|privacy-banner|cc-/i;

/** Locate the cookie banner element (hand-rolled) and the CMP vendor (if any). */
export function detectBanner($, html) {
  const cmp = CMP_SIGNATURES.find((c) => c.pattern.test(html))?.name ?? null;
  let banner = null;
  $('div, section, aside, dialog, form, footer, [role="dialog"]').each((_, el) => {
    const $el = $(el);
    const marker = `${$el.attr('id') || ''} ${$el.attr('class') || ''} ${$el.attr('aria-label') || ''}`;
    const text = $el.text().replace(/\s+/g, ' ').trim();
    if (CONTAINER_HINT.test(marker) && BANNER_HINT.test(text) && text.length < 2500) {
      // prefer the innermost match
      if (!banner || $(banner).find(el).length || text.length < $(banner).text().length) banner = el;
    }
  });
  if (!banner) return { cmp, found: !!cmp, el: null };
  const $b = $(banner);
  const controls = $b.find('button, a, input[type="button"], input[type="submit"], [role="button"]').map((_, c) => ($(c).text() || $(c).attr('value') || $(c).attr('aria-label') || '').trim()).get().filter(Boolean);
  return {
    cmp,
    found: true,
    el: banner,
    text: $b.text().replace(/\s+/g, ' ').trim(),
    controls,
    hasAccept: controls.some((c) => ACCEPT_HINT.test(c)),
    hasReject: controls.some((c) => REJECT_HINT.test(c)),
    hasSettings: controls.some((c) => SETTINGS_HINT.test(c)),
    preTicked: $b.find('input[type="checkbox"][checked]').map((_, c) => $(c).attr('name') || $(c).attr('id') || 'checkbox').get().filter((n) => !/necessary|essential|required/i.test(n)),
    linksPolicy: $b.find('a[href]').toArray().some((a) => /privacy|cookie/i.test(`${$(a).attr('href')} ${$(a).text()}`)),
  };
}

export function checkConsent({ page }) {
  const out = [];
  const { $, html } = page;
  const b = detectBanner($, html);
  const needsConsent = detectTrackers($).length > 0 || page.cookies.some((c) => !classifyCookie(c.name).essential);
  const art = 'GDPR Art. 4(11), Art. 7; ePrivacy Art. 5(3); EDPB Cookie Banner Taskforce Report (2023)';

  if (!b.found) {
    out.push(needsConsent
      ? finding({ id: 'consent.banner', category: 'consent', status: 'fail', severity: 'critical', title: 'No cookie consent banner, although the site uses non-essential cookies/trackers', article: art, evidence: ['No CMP script or cookie banner element found in the initial HTML'], recommendation: 'Add a consent banner (or a CMP such as Klaro, CookieYes, Cookiebot, OneTrust) that blocks non-essential cookies until the visitor opts in.' })
      : finding({ id: 'consent.banner', category: 'consent', status: 'pass', severity: 'info', title: 'No banner found - none appears to be needed (no non-essential cookies/trackers detected)', article: art, evidence: ['No trackers or non-essential cookies in initial HTML'], recommendation: 'If you add analytics or marketing tools later, add a consent banner first.' }));
    return out;
  }

  if (b.cmp && !b.el) {
    out.push(finding({ id: 'consent.banner', category: 'consent', status: 'pass', severity: 'info', title: `Consent Management Platform detected: ${b.cmp}`, article: art, evidence: [`${b.cmp} script referenced`], recommendation: 'The banner is rendered by JavaScript, so its buttons could not be inspected statically. Check that "Reject all" sits on the first layer next to "Accept all".' }));
    return out;
  }

  out.push(finding({ id: 'consent.banner', category: 'consent', status: 'pass', severity: 'info', title: `Cookie banner found${b.cmp ? ` (${b.cmp})` : ''}`, article: art, evidence: [`Banner text: "${b.text.slice(0, 160)}${b.text.length > 160 ? '...' : ''}"`, `Controls: ${b.controls.join(' | ') || '(none)'}`], recommendation: '' }));

  if (b.hasAccept && !b.hasReject) {
    out.push(finding({ id: 'consent.reject-button', category: 'consent', status: 'fail', severity: 'high', title: 'No "Reject" option on the first layer of the banner', article: 'GDPR Art. 7(3), Recital 42; EDPB Cookie Banner Taskforce Report (2023) §3.1', evidence: [`Buttons found: ${b.controls.join(' | ')}`], recommendation: 'Refusing must be as easy as accepting: put a "Reject all" button next to "Accept all", with the same size and prominence.', fix: '<button id="reject-all">Reject all</button>\n<button id="accept-all">Accept all</button>\n<button id="customize">Customise</button>' }));
  } else if (b.hasReject) {
    out.push(finding({ id: 'consent.reject-button', category: 'consent', status: 'pass', severity: 'high', title: '"Reject" option available on the first layer', article: 'EDPB Cookie Banner Taskforce Report (2023)', evidence: [`Buttons: ${b.controls.join(' | ')}`], recommendation: 'Check that the reject button is styled as prominently as accept.' }));
  }

  if (IMPLIED_CONSENT_HINT.test(b.text)) {
    out.push(finding({ id: 'consent.implied', category: 'consent', status: 'fail', severity: 'high', title: 'Banner relies on implied consent ("by continuing to browse...")', article: 'GDPR Art. 4(11), Recital 32; CJEU C-673/17 Planet49', evidence: [b.text.match(IMPLIED_CONSENT_HINT)[0]], recommendation: 'Consent needs a clear affirmative act. Scrolling or continuing to browse is not consent. Remove the wording and require a click on "Accept".' }));
  }

  if (b.preTicked.length) {
    out.push(finding({ id: 'consent.pre-ticked', category: 'consent', status: 'fail', severity: 'high', title: 'Pre-ticked consent checkboxes', article: 'GDPR Recital 32; CJEU C-673/17 Planet49', evidence: b.preTicked.map((n) => `checkbox "${n}" is checked by default`), recommendation: 'Leave every non-essential category unticked by default.', fix: '<input type="checkbox" name="analytics"> <!-- no "checked" attribute -->' }));
  }

  if (!b.hasSettings) {
    out.push(finding({ id: 'consent.granular', category: 'consent', status: 'warn', severity: 'medium', title: 'No way to choose consent per purpose', article: 'GDPR Art. 4(11) "specific", Recital 43; EDPB Guidelines 05/2020 §3.1.2', evidence: [`Buttons: ${b.controls.join(' | ')}`], recommendation: 'Offer a "Customise" / "Settings" layer where analytics, marketing and other purposes can be accepted separately.' }));
  }

  if (!b.linksPolicy) {
    out.push(finding({ id: 'consent.informed', category: 'consent', status: 'warn', severity: 'low', title: 'Banner does not link to the privacy or cookie policy', article: 'GDPR Art. 4(11) "informed", Art. 13', evidence: ['No privacy/cookie link inside the banner'], recommendation: 'Link the privacy/cookie policy from the banner so consent is informed.' }));
  }

  // Withdrawal: there should be a persistent way to reopen the settings.
  const reopen = $('a, button').toArray().some((el) => {
    if (b.el && $(b.el).find(el).length) return false;
    return /cookie (settings|preferences)|manage (cookies|consent)|privacy settings|change consent/i.test($(el).text());
  });
  out.push(reopen
    ? finding({ id: 'consent.withdraw', category: 'consent', status: 'pass', severity: 'medium', title: 'Persistent link to change cookie settings found', article: 'GDPR Art. 7(3)', evidence: ['Link/button outside the banner reopens consent settings'], recommendation: '' })
    : finding({ id: 'consent.withdraw', category: 'consent', status: 'warn', severity: 'medium', title: 'No persistent way to withdraw consent', article: 'GDPR Art. 7(3) - withdrawing must be as easy as giving consent', evidence: ['No "Cookie settings" link outside the banner'], recommendation: 'Add a "Cookie settings" link in the footer of every page that reopens the consent dialog.', fix: '<footer><a href="#" onclick="openConsentSettings();return false;">Cookie settings</a></footer>' }));

  return out;
}
