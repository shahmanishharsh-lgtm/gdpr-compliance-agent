import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';
import { parseSetCookie } from '../src/fetcher.js';
import { checkCookies, classifyCookie } from '../src/checks/cookies.js';
import { detectTrackers, checkTrackers } from '../src/checks/trackers.js';
import { detectBanner, checkConsent } from '../src/checks/consent.js';
import { evaluatePolicyText, findPolicyUrl } from '../src/checks/policy.js';
import { score } from '../src/finding.js';

const page = (html, cookies = [], url = 'https://shop.example/') => ({ html, $: cheerio.load(html), cookies: cookies.map(parseSetCookie), finalUrl: url, headers: {} });
const byId = (fs, id) => fs.find((f) => f.id === id);

test('parseSetCookie reads attributes and lifetime', () => {
  const c = parseSetCookie('_ga=GA1.1.1; Max-Age=63072000; Path=/; Secure; SameSite=Lax');
  assert.equal(c.name, '_ga');
  assert.equal(c.secure, true);
  assert.equal(c.sameSite, 'Lax');
  assert.equal(c.lifetimeDays, 730);
});

test('classifyCookie separates tracking cookies from essential ones', () => {
  assert.equal(classifyCookie('_ga').essential, false);
  assert.equal(classifyCookie('_fbp').essential, false);
  assert.equal(classifyCookie('sessionid').essential, true);
  assert.equal(classifyCookie('csrftoken').essential, true);
});

test('analytics cookie before consent is a critical failure', () => {
  const fs = checkCookies({ page: page('<html></html>', ['_ga=1; Max-Age=63072000']) });
  assert.equal(byId(fs, 'cookies.pre-consent').status, 'fail');
  assert.equal(byId(fs, 'cookies.lifetime').status, 'warn');
});

test('ungated trackers are flagged, consent-gated ones are not', () => {
  const html = `<head>
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-1"></script>
    <script type="text/plain" data-category="marketing">fbq('init','1')</script>
  </head>`;
  const hits = detectTrackers(cheerio.load(html));
  assert.equal(hits.find((h) => h.name === 'Google Analytics').gated, false);
  assert.equal(hits.find((h) => h.name.startsWith('Meta Pixel')).gated, true);
  const f = byId(checkTrackers({ page: page(html) }), 'trackers.pre-consent');
  assert.equal(f.status, 'fail');
  assert.equal(f.evidence.length, 1);
});

test('Google Fonts and YouTube embeds are reported', () => {
  const html = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter"><iframe src="https://www.youtube.com/embed/x"></iframe>';
  const fs = checkTrackers({ page: page(html) });
  assert.equal(byId(fs, 'trackers.google-fonts').status, 'fail');
  assert.equal(byId(fs, 'trackers.embeds').status, 'fail');
  const ok = checkTrackers({ page: page('<iframe src="https://www.youtube-nocookie.com/embed/x"></iframe>') });
  assert.equal(byId(ok, 'trackers.embeds'), undefined);
});

test('banner with only "Accept", implied consent and pre-ticked boxes', () => {
  const html = `<script src="https://www.googletagmanager.com/gtag/js?id=G-1"></script>
    <div id="cookie-banner"><p>We use cookies. By continuing to browse you agree to our use of cookies.</p>
    <input type="checkbox" name="marketing" checked><button>Accept</button></div>`;
  const b = detectBanner(cheerio.load(html), html);
  assert.equal(b.found, true);
  assert.equal(b.hasAccept, true);
  assert.equal(b.hasReject, false);
  const fs = checkConsent({ page: page(html) });
  assert.equal(byId(fs, 'consent.reject-button').status, 'fail');
  assert.equal(byId(fs, 'consent.implied').status, 'fail');
  assert.equal(byId(fs, 'consent.pre-ticked').status, 'fail');
  assert.equal(byId(fs, 'consent.withdraw').status, 'warn');
});

test('compliant banner passes', () => {
  const html = `<div class="cookie-consent"><p>We use cookies only if you allow it. <a href="/privacy">Privacy policy</a></p>
    <input type="checkbox" name="necessary" checked disabled><input type="checkbox" name="analytics">
    <button>Reject all</button><button>Customise</button><button>Accept all</button></div>
    <footer><a href="#">Cookie settings</a></footer>`;
  const fs = checkConsent({ page: page(html) });
  assert.equal(fs.filter((f) => f.status !== 'pass').length, 0, JSON.stringify(fs.filter((f) => f.status !== 'pass'), null, 1));
});

test('missing banner is critical only when trackers exist', () => {
  assert.equal(byId(checkConsent({ page: page('<p>hi</p>') }), 'consent.banner').status, 'pass');
  assert.equal(byId(checkConsent({ page: page('<script src="https://static.hotjar.com/c/hotjar-1.js"></script>') }), 'consent.banner').status, 'fail');
});

test('findPolicyUrl prefers an explicit "Privacy Policy" link', () => {
  const $ = cheerio.load('<a href="/legal">Legal</a><a href="/privacy-settings">privacy settings</a><a href="/privacy">Privacy Policy</a>');
  assert.equal(findPolicyUrl($, 'https://a.example/'), 'https://a.example/privacy');
});

test('policy checklist detects missing Art. 13 items and partial rights', () => {
  const text = 'Acme Ltd is the data controller. Contact us at a@b.c. We use your data to ship orders. You have the right of access and the right to erasure.';
  const r = Object.fromEntries(evaluatePolicyText(text).map((x) => [x.req.id, x]));
  assert.equal(r['controller-identity'].ok, true);
  assert.equal(r['legal-basis'].ok, false);
  assert.equal(r.retention.ok, false);
  assert.equal(r.rights.partial, true);
  assert.deepEqual(r.rights.missing, ['rectification', 'restriction', 'portability', 'objection']);
});

test('score: all pass = 100; a critical failure caps at 49', () => {
  assert.equal(score([{ status: 'pass', severity: 'high' }]), 100);
  assert.equal(score([{ status: 'fail', severity: 'critical' }, ...Array(20).fill({ status: 'pass', severity: 'high' })]), 49);
});
