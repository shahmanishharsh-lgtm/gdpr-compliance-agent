# GDPR Compliance Report

| | |
|---|---|
| **Target** | http://localhost:4173/after/ |
| **Scanned** | 2026-12-03T06:00:38.452Z |
| **Privacy policy** | http://localhost:4173/after/privacy.html |
| **Score** | **100/100 (grade A)** |
| **Result** | 0 failed · 1 warnings · 21 passed |
| **AI review** | off (rule-based only) |

## Fix first

| # | Severity | Issue | Legal basis |
|---|---|---|---|
| 1 | INFO | ⚠️ Scanned over plain HTTP (local target, HTTPS check skipped) | Art. 32(1)(a) - security of processing |

## Detailed findings

### Transport security

#### ⚠️ Scanned over plain HTTP (local target, HTTPS check skipped)
- **Status:** WARN · **Severity:** info · **Ref:** Art. 32(1)(a) - security of processing
- **Evidence:**
  - http://localhost:4173/after/
- **Recommendation:** Make sure production is served over HTTPS only.

#### ✅ Referrer-Policy restricts URL leakage
- **Status:** PASS · **Severity:** low · **Ref:** Art. 25 data protection by design
- **Evidence:**
  - Referrer-Policy: strict-origin-when-cross-origin

### Cookies

#### ✅ No non-essential cookies set by the server before consent
- **Status:** PASS · **Severity:** critical · **Ref:** ePrivacy Directive Art. 5(3)
- **Evidence:**
  - sessionid (classified essential)

### Third-party trackers

#### ✅ No ungated third-party trackers found in page markup
- **Status:** PASS · **Severity:** critical · **Ref:** ePrivacy Directive Art. 5(3)
- **Evidence:**
  - Google Analytics - consent-gated
  - Google Analytics (inline gtag config) - consent-gated
  - Meta Pixel (inline fbq init) - consent-gated

### Consent mechanism

#### ✅ "Reject" option available on the first layer
- **Status:** PASS · **Severity:** high · **Ref:** EDPB Cookie Banner Taskforce Report (2023)
- **Evidence:**
  - Buttons: cookie policy | Reject all | Customise | Accept all

#### ✅ Persistent link to change cookie settings found
- **Status:** PASS · **Severity:** medium · **Ref:** GDPR Art. 7(3)
- **Evidence:**
  - Link/button outside the banner reopens consent settings

#### ✅ Cookie banner found
- **Status:** PASS · **Severity:** info · **Ref:** GDPR Art. 4(11), Art. 7; ePrivacy Art. 5(3); EDPB Cookie Banner Taskforce Report (2023)
- **Evidence:**
  - Banner text: "We use cookies for analytics and marketing only if you allow it. Read our cookie policy. Strictly necessary Analytics Marketing Reject all Customise Accept all"
  - Controls: cookie policy | Reject all | Customise | Accept all

### Privacy policy (Art. 13/14)

#### ✅ Privacy policy is linked and reachable
- **Status:** PASS · **Severity:** high · **Ref:** GDPR Art. 12(1)
- **Evidence:**
  - http://localhost:4173/after/privacy.html
  - 363 words

#### ✅ Identity and contact details of the controller
- **Status:** PASS · **Severity:** high · **Ref:** Art. 13(1)(a)
- **Evidence:**
  - "...ee Ltd, 1 Example Street, Dublin, Ireland, is the data controller responsible for your personal data. Contact us at privacy@brewly.exam..."

#### ✅ Purposes of the processing
- **Status:** PASS · **Severity:** high · **Ref:** Art. 13(1)(c)
- **Evidence:**
  - "...basis Orders (name, email, delivery address): the purpose is to fulfil your order. Legal basis: performance of a contract (Art...."

#### ✅ Legal basis for each purpose
- **Status:** PASS · **Severity:** high · **Ref:** Art. 13(1)(c), Art. 6(1)
- **Evidence:**
  - "...ly.example. 2. What we collect, why, and on which legal basis Orders (name, email, delivery address): the purpose is to fulfil your..."

#### ✅ Retention period or criteria
- **Status:** PASS · **Severity:** high · **Ref:** Art. 13(2)(a)
- **Evidence:**
  - "...y decision or on Standard Contractual Clauses. 5. How long we keep data (retention) Order data: 3 years after your last order. I..."

#### ✅ Data subject rights (access, rectification, erasure, restriction, portability, objection)
- **Status:** PASS · **Severity:** high · **Ref:** Art. 13(2)(b), Arts. 15-21
- **Evidence:**
  - All elements mentioned

#### ✅ Recipients or categories of recipients
- **Status:** PASS · **Severity:** medium · **Ref:** Art. 13(1)(e)
- **Evidence:**
  - "...to provide optional fields has no consequence. 3. Recipients We share personal data with these processors and recipients: Stripe..."

#### ✅ Transfers to third countries and safeguards
- **Status:** PASS · **Severity:** medium · **Ref:** Art. 13(1)(f), Chapter V
- **Evidence:**
  - "...a (advertising, if you consent). 4. International transfers Some recipients are located outside the EEA, in the United States. T..."

#### ✅ Right to withdraw consent at any time
- **Status:** PASS · **Severity:** medium · **Ref:** Art. 13(2)(c), Art. 7(3)
- **Evidence:**
  - "...processing based on legitimate interests. You can withdraw your consent at any time via "Cookie settings" or the unsubscribe link, without af..."

#### ✅ Right to lodge a complaint with a supervisory authority
- **Status:** PASS · **Severity:** medium · **Ref:** Art. 13(2)(d), Art. 77
- **Evidence:**
  - "...swer within one month. You also have the right to lodge a complaint with a supervisory authority, such as the Irish Data Protection Commi..."

#### ✅ Cookies and similar technologies explained
- **Status:** PASS · **Severity:** medium · **Ref:** ePrivacy Art. 5(3), GDPR Art. 13
- **Evidence:**
  - "...s. You can withdraw your consent at any time via "Cookie settings" or the unsubscribe link, without affecting earlier processi..."

#### ✅ Contact details of the Data Protection Officer (where appointed)
- **Status:** PASS · **Severity:** low · **Ref:** Art. 13(1)(b)
- **Evidence:**
  - "...l data. Contact us at privacy@brewly.example. Our Data Protection Officer can be reached at dpo@brewly.example. 2. What we collect, why, and on..."

#### ✅ Whether providing data is a statutory/contractual requirement
- **Status:** PASS · **Severity:** low · **Ref:** Art. 13(2)(e)
- **Evidence:**
  - "...preventing payment fraud (Art. 6(1)(f)). You are required to provide your name and address to place an order; if you do not, we will not b..."

#### ✅ Automated decision-making / profiling
- **Status:** PASS · **Severity:** low · **Ref:** Art. 13(2)(f), Art. 22
- **Evidence:**
  - "...as the Irish Data Protection Commission (DPC). 7. Automated decision-making We do not use automated decision-making or profiling that prod..."

#### ✅ Date of last update
- **Status:** PASS · **Severity:** info · **Ref:** Art. 12 (transparency, good practice)
- **Evidence:**
  - "Privacy Policy Last updated: 1 December 2026 1. Who we are Brewly Coffee Ltd, 1 Example Street, D..."

---
_Generated by gdpr-compliance-agent v1.0.0. This report is produced by an automated tool to help developers find likely compliance gaps. It is not legal advice; have a qualified privacy professional review your processing activities._