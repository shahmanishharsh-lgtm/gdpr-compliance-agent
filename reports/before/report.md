# GDPR Compliance Report

| | |
|---|---|
| **Target** | http://localhost:4173/before/ |
| **Scanned** | 2026-12-03T06:00:37.531Z |
| **Privacy policy** | http://localhost:4173/before/privacy.html |
| **Score** | **29/100 (grade F)** |
| **Result** | 10 failed · 15 warnings · 5 passed |
| **AI review** | off (rule-based only) |

## Fix first

| # | Severity | Issue | Legal basis |
|---|---|---|---|
| 1 | CRITICAL | ❌ 2 non-essential cookie(s) set before any consent | ePrivacy Directive Art. 5(3); GDPR Art. 6(1)(a), Art. 7 |
| 2 | CRITICAL | ❌ 3 tracker(s) load before consent | ePrivacy Directive Art. 5(3); GDPR Art. 6(1)(a), Art. 7; EDPB Guidelines 05/2020 |
| 3 | HIGH | ❌ No "Reject" option on the first layer of the banner | GDPR Art. 7(3), Recital 42; EDPB Cookie Banner Taskforce Report (2023) §3.1 |
| 4 | HIGH | ❌ Banner relies on implied consent ("by continuing to browse...") | GDPR Art. 4(11), Recital 32; CJEU C-673/17 Planet49 |
| 5 | HIGH | ❌ Pre-ticked consent checkboxes | GDPR Recital 32; CJEU C-673/17 Planet49 |
| 6 | HIGH | ❌ Missing: Identity and contact details of the controller | Art. 13(1)(a) |
| 7 | HIGH | ❌ Missing: Legal basis for each purpose | Art. 13(1)(c), Art. 6(1) |
| 8 | HIGH | ❌ Missing: Retention period or criteria | Art. 13(2)(a) |
| 9 | MEDIUM | ❌ Google Fonts loaded from Google servers | Art. 6(1), Art. 44 transfers; LG München I, 3 O 17493/20 (2022) |
| 10 | MEDIUM | ❌ Third-party embeds set tracking cookies on page load | ePrivacy Directive Art. 5(3) |
| 11 | HIGH | ⚠️ Data subject rights (access, rectification, erasure, restriction, portability, objection) - incomplete | Art. 13(2)(b), Arts. 15-21 |
| 12 | MEDIUM | ⚠️ Cookies with a lifetime longer than 13 months | Art. 5(1)(e) storage limitation; CNIL cookie guidelines |
| 13 | MEDIUM | ⚠️ No way to choose consent per purpose | GDPR Art. 4(11) "specific", Recital 43; EDPB Guidelines 05/2020 §3.1.2 |
| 14 | MEDIUM | ⚠️ No persistent way to withdraw consent | GDPR Art. 7(3) - withdrawing must be as easy as giving consent |
| 15 | MEDIUM | ⚠️ Missing: Transfers to third countries and safeguards | Art. 13(1)(f), Chapter V |
| 16 | MEDIUM | ⚠️ Missing: Right to withdraw consent at any time | Art. 13(2)(c), Art. 7(3) |
| 17 | MEDIUM | ⚠️ Missing: Right to lodge a complaint with a supervisory authority | Art. 13(2)(d), Art. 77 |
| 18 | LOW | ⚠️ Referrer-Policy may leak full URLs to third parties | Art. 5(1)(c) data minimisation, Art. 25 data protection by design |
| 19 | LOW | ⚠️ Cookies missing Secure or SameSite attributes | Art. 32 - security of processing |
| 20 | LOW | ⚠️ Banner does not link to the privacy or cookie policy | GDPR Art. 4(11) "informed", Art. 13 |
| 21 | LOW | ⚠️ Missing: Contact details of the Data Protection Officer (where appointed) | Art. 13(1)(b) |
| 22 | LOW | ⚠️ Missing: Whether providing data is a statutory/contractual requirement | Art. 13(2)(e) |
| 23 | LOW | ⚠️ Missing: Automated decision-making / profiling | Art. 13(2)(f), Art. 22 |
| 24 | INFO | ⚠️ Scanned over plain HTTP (local target, HTTPS check skipped) | Art. 32(1)(a) - security of processing |
| 25 | INFO | ⚠️ Missing: Date of last update | Art. 12 (transparency, good practice) |

## Detailed findings

### Transport security

#### ⚠️ Referrer-Policy may leak full URLs to third parties
- **Status:** WARN · **Severity:** low · **Ref:** Art. 5(1)(c) data minimisation, Art. 25 data protection by design
- **Evidence:**
  - Referrer-Policy header missing
- **Recommendation:** Full URLs (which can contain search terms, IDs or emails) are sent to every third-party resource. Restrict the referrer.

<details><summary>Suggested fix</summary>

```
Referrer-Policy: strict-origin-when-cross-origin
```
</details>

#### ⚠️ Scanned over plain HTTP (local target, HTTPS check skipped)
- **Status:** WARN · **Severity:** info · **Ref:** Art. 32(1)(a) - security of processing
- **Evidence:**
  - http://localhost:4173/before/
- **Recommendation:** Make sure production is served over HTTPS only.

### Cookies

#### ❌ 2 non-essential cookie(s) set before any consent
- **Status:** FAIL · **Severity:** critical · **Ref:** ePrivacy Directive Art. 5(3); GDPR Art. 6(1)(a), Art. 7
- **Evidence:**
  - _ga (Google Analytics) - set by server on first page load
  - _fbp (Meta Pixel) - set by server on first page load
- **Recommendation:** Only strictly necessary cookies may be set before consent. Set analytics/marketing cookies only after the visitor clicks "Accept", and not at all after "Reject".

<details><summary>Suggested fix</summary>

```
// Server: only set tracking cookies when the consent cookie allows it
if (req.cookies.consent?.includes('analytics')) {
  res.cookie('_ga', id, { maxAge: 395 * 864e5, secure: true, sameSite: 'lax' });
}
```
</details>

#### ⚠️ Cookies with a lifetime longer than 13 months
- **Status:** WARN · **Severity:** medium · **Ref:** Art. 5(1)(e) storage limitation; CNIL cookie guidelines
- **Evidence:**
  - _ga: 730 days
- **Recommendation:** Limit cookie lifetime to 13 months at most and re-ask for consent when it expires.

#### ⚠️ Cookies missing Secure or SameSite attributes
- **Status:** WARN · **Severity:** low · **Ref:** Art. 32 - security of processing
- **Evidence:**
  - sessionid: Secure=false, SameSite=unset, HttpOnly=false
  - _ga: Secure=false, SameSite=unset, HttpOnly=false
  - _fbp: Secure=false, SameSite=unset, HttpOnly=false
- **Recommendation:** Set Secure and SameSite on every cookie in production, and HttpOnly on session cookies.

<details><summary>Suggested fix</summary>

```
Set-Cookie: session=...; Secure; HttpOnly; SameSite=Lax; Path=/
```
</details>

### Third-party trackers

#### ❌ 3 tracker(s) load before consent
- **Status:** FAIL · **Severity:** critical · **Ref:** ePrivacy Directive Art. 5(3); GDPR Art. 6(1)(a), Art. 7; EDPB Guidelines 05/2020
- **Evidence:**
  - Google Analytics [analytics] via <script> https://www.googletagmanager.com/gtag/js?id=G-DEMO123
  - Google Analytics (inline gtag config) [analytics] via <script> (inline script)
  - Meta Pixel (inline fbq init) [advertising] via <script> (inline script)
- **Recommendation:** Do not load analytics, advertising or session-recording scripts until the visitor has opted in. Mark them inert (type="text/plain") and let your CMP activate them per category.

<details><summary>Suggested fix</summary>

```
<!-- Before: runs immediately -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>

<!-- After: inert until the CMP enables the "analytics" category -->
<script type="text/plain" data-category="analytics"
        data-src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
```
</details>

#### ❌ Google Fonts loaded from Google servers
- **Status:** FAIL · **Severity:** medium · **Ref:** Art. 6(1), Art. 44 transfers; LG München I, 3 O 17493/20 (2022)
- **Evidence:**
  - https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap
- **Recommendation:** The visitor's IP address is sent to Google without a legal basis. Self-host the font files instead.

<details><summary>Suggested fix</summary>

```
/* Self-host: download the woff2 files and serve them yourself */
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter.woff2") format("woff2");
  font-display: swap;
}
```
</details>

#### ❌ Third-party embeds set tracking cookies on page load
- **Status:** FAIL · **Severity:** medium · **Ref:** ePrivacy Directive Art. 5(3)
- **Evidence:**
  - https://www.youtube.com/embed/DEMO_VIDEO_ID
- **Recommendation:** Use youtube-nocookie.com and a click-to-load placeholder so no request reaches YouTube until the visitor opts in.

<details><summary>Suggested fix</summary>

```
<iframe src="https://www.youtube-nocookie.com/embed/VIDEO_ID" loading="lazy"></iframe>
```
</details>

### Consent mechanism

#### ❌ No "Reject" option on the first layer of the banner
- **Status:** FAIL · **Severity:** high · **Ref:** GDPR Art. 7(3), Recital 42; EDPB Cookie Banner Taskforce Report (2023) §3.1
- **Evidence:**
  - Buttons found: Accept | ×
- **Recommendation:** Refusing must be as easy as accepting: put a "Reject all" button next to "Accept all", with the same size and prominence.

<details><summary>Suggested fix</summary>

```
<button id="reject-all">Reject all</button>
<button id="accept-all">Accept all</button>
<button id="customize">Customise</button>
```
</details>

#### ❌ Banner relies on implied consent ("by continuing to browse...")
- **Status:** FAIL · **Severity:** high · **Ref:** GDPR Art. 4(11), Recital 32; CJEU C-673/17 Planet49
- **Evidence:**
  - By continuing to browse the site you agree
- **Recommendation:** Consent needs a clear affirmative act. Scrolling or continuing to browse is not consent. Remove the wording and require a click on "Accept".

#### ❌ Pre-ticked consent checkboxes
- **Status:** FAIL · **Severity:** high · **Ref:** GDPR Recital 32; CJEU C-673/17 Planet49
- **Evidence:**
  - checkbox "analytics" is checked by default
  - checkbox "marketing" is checked by default
- **Recommendation:** Leave every non-essential category unticked by default.

<details><summary>Suggested fix</summary>

```
<input type="checkbox" name="analytics"> <!-- no "checked" attribute -->
```
</details>

#### ⚠️ No way to choose consent per purpose
- **Status:** WARN · **Severity:** medium · **Ref:** GDPR Art. 4(11) "specific", Recital 43; EDPB Guidelines 05/2020 §3.1.2
- **Evidence:**
  - Buttons: Accept | ×
- **Recommendation:** Offer a "Customise" / "Settings" layer where analytics, marketing and other purposes can be accepted separately.

#### ⚠️ No persistent way to withdraw consent
- **Status:** WARN · **Severity:** medium · **Ref:** GDPR Art. 7(3) - withdrawing must be as easy as giving consent
- **Evidence:**
  - No "Cookie settings" link outside the banner
- **Recommendation:** Add a "Cookie settings" link in the footer of every page that reopens the consent dialog.

<details><summary>Suggested fix</summary>

```
<footer><a href="#" onclick="openConsentSettings();return false;">Cookie settings</a></footer>
```
</details>

#### ⚠️ Banner does not link to the privacy or cookie policy
- **Status:** WARN · **Severity:** low · **Ref:** GDPR Art. 4(11) "informed", Art. 13
- **Evidence:**
  - No privacy/cookie link inside the banner
- **Recommendation:** Link the privacy/cookie policy from the banner so consent is informed.

#### ✅ Cookie banner found
- **Status:** PASS · **Severity:** info · **Ref:** GDPR Art. 4(11), Art. 7; ePrivacy Art. 5(3); EDPB Cookie Banner Taskforce Report (2023)
- **Evidence:**
  - Banner text: "This website uses cookies to improve your experience. By continuing to browse the site you agree to our use of cookies. Analytics Marketing Accept ×"
  - Controls: Accept | ×

### Privacy policy (Art. 13/14)

#### ❌ Missing: Identity and contact details of the controller
- **Status:** FAIL · **Severity:** high · **Ref:** Art. 13(1)(a)
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** State the legal name of the company acting as controller and give a postal address and an email address people can use.

#### ❌ Missing: Legal basis for each purpose
- **Status:** FAIL · **Severity:** high · **Ref:** Art. 13(1)(c), Art. 6(1)
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** Map every purpose to one Art. 6(1) basis (consent, contract, legal obligation, vital interests, public task, legitimate interests). Where you rely on legitimate interests, name the interest.

#### ❌ Missing: Retention period or criteria
- **Status:** FAIL · **Severity:** high · **Ref:** Art. 13(2)(a)
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** Give concrete retention periods per data category (e.g. "invoices: 10 years for tax law; analytics: 14 months") or the criteria used to decide them.

#### ⚠️ Data subject rights (access, rectification, erasure, restriction, portability, objection) - incomplete
- **Status:** WARN · **Severity:** high · **Ref:** Art. 13(2)(b), Arts. 15-21
- **Evidence:**
  - Not mentioned: rectification, restriction, portability, objection
- **Recommendation:** List every right in Arts. 15-21 by name and explain how to exercise it (e.g. a dedicated email address or self-service page) and the one-month response deadline.

#### ⚠️ Missing: Transfers to third countries and safeguards
- **Status:** WARN · **Severity:** medium · **Ref:** Art. 13(1)(f), Chapter V
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** Say whether data leaves the EEA, to which countries, and on which safeguard (adequacy decision, EU-US Data Privacy Framework, Standard Contractual Clauses).

#### ⚠️ Missing: Right to withdraw consent at any time
- **Status:** WARN · **Severity:** medium · **Ref:** Art. 13(2)(c), Art. 7(3)
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** State that consent can be withdrawn at any time, as easily as it was given, and link to the cookie settings.

#### ⚠️ Missing: Right to lodge a complaint with a supervisory authority
- **Status:** WARN · **Severity:** medium · **Ref:** Art. 13(2)(d), Art. 77
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** Tell people they can complain to a supervisory authority and name/link the lead authority.

#### ⚠️ Missing: Contact details of the Data Protection Officer (where appointed)
- **Status:** WARN · **Severity:** low · **Ref:** Art. 13(1)(b)
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** If you have appointed a DPO (required under Art. 37 for public bodies and large-scale monitoring), publish their contact details. If not, say so to avoid ambiguity.

#### ⚠️ Missing: Whether providing data is a statutory/contractual requirement
- **Status:** WARN · **Severity:** low · **Ref:** Art. 13(2)(e)
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** Explain which fields are mandatory and what happens if they are not provided.

#### ⚠️ Missing: Automated decision-making / profiling
- **Status:** WARN · **Severity:** low · **Ref:** Art. 13(2)(f), Art. 22
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** State whether you make solely automated decisions with legal or similar effects (or profile users), and if so the logic involved.

#### ⚠️ Missing: Date of last update
- **Status:** WARN · **Severity:** info · **Ref:** Art. 12 (transparency, good practice)
- **Evidence:**
  - No matching wording found in the policy
- **Recommendation:** Show a "Last updated" date so users can tell when the notice changed.

#### ✅ Privacy policy is linked and reachable
- **Status:** PASS · **Severity:** high · **Ref:** GDPR Art. 12(1)
- **Evidence:**
  - http://localhost:4173/before/privacy.html
  - 113 words

#### ✅ Purposes of the processing
- **Status:** PASS · **Severity:** high · **Ref:** Art. 13(1)(c)
- **Evidence:**
  - "...tion about how you use our website. How we use it We use your information to process orders, send you our newsletter and improve our services. Sha..."

#### ✅ Recipients or categories of recipients
- **Status:** PASS · **Severity:** medium · **Ref:** Art. 13(1)(e)
- **Evidence:**
  - "...wsletter and improve our services. Sharing We may share your information with trusted partners who help us run our business. Cookies We use cookies..."

#### ✅ Cookies and similar technologies explained
- **Status:** PASS · **Severity:** medium · **Ref:** ePrivacy Art. 5(3), GDPR Art. 13
- **Evidence:**
  - "...th trusted partners who help us run our business. Cookies We use cookies to make the website work and to understand our visito..."

---
_Generated by gdpr-compliance-agent v1.0.0. This report is produced by an automated tool to help developers find likely compliance gaps. It is not legal advice; have a qualified privacy professional review your processing activities._