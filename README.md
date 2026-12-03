# GDPR Compliance Agent

**Scan a website for GDPR and ePrivacy problems and get a report that tells developers what to fix.**

`gdpr-scan` loads your site the way a first-time visitor would (no cookies, no consent given). It checks the cookies, the trackers, the cookie banner and the privacy policy, then writes a Markdown, HTML and JSON report. Every finding comes with the evidence, the legal reference and a concrete fix, often as a code snippet.

```text
$ node src/cli.js https://staging.myshop.dev

  ✗ [critical] 2 non-essential cookie(s) set before any consent
  ✗ [critical] 3 tracker(s) load before consent
  ✗ [high    ] No "Reject" option on the first layer of the banner
  ✗ [high    ] Banner relies on implied consent ("by continuing to browse...")
  ✗ [high    ] Missing: Legal basis for each purpose
  ✗ [medium  ] Google Fonts loaded from Google servers
  ! [medium  ] No persistent way to withdraw consent
  ...
Score 29/100 (F) - 10 failed, 15 warnings, 5 passed
```

📄 **Sample reports:** [before fixes (29/100)](reports/before/report.md) · [after fixes (100/100)](reports/after/report.md) · HTML: [before](reports/before/report.html) / [after](reports/after/report.html)

---

## Why

Regulators keep flagging the same few website mistakes: analytics firing before consent, banners with no "Reject" button, and privacy policies that leave out what Art. 13 requires. Developers usually hear about them from a lawyer weeks after launch, or from a regulator. This tool finds them in seconds, in CI, before you ship.

## What it checks

| Area | Checks | Legal reference |
|---|---|---|
| **Cookies** | Non-essential cookies set before consent · lifetime > 13 months · missing `Secure` / `SameSite` / `HttpOnly` | ePrivacy Art. 5(3), GDPR Art. 6, 7, 5(1)(e), 32 |
| **Trackers** | 17 known trackers (GA, GTM, Meta Pixel, Hotjar, Clarity, LinkedIn, TikTok, Segment…) loading without consent gating · remote Google Fonts · non-privacy YouTube embeds | ePrivacy Art. 5(3); EDPB Guidelines 05/2020; LG München I 3 O 17493/20 |
| **Consent banner** | Banner present when needed · 12 CMPs fingerprinted · "Reject" on first layer · implied consent wording · pre-ticked boxes · granular choices · link to policy · persistent "Cookie settings" to withdraw | GDPR Art. 4(11), 7(3); CJEU C-673/17 *Planet49*; EDPB Cookie Banner Taskforce (2023) |
| **Privacy policy** | Discovered automatically, then checked against a 14-point checklist built on Art. 13/14: controller, DPO, purposes, legal basis, recipients, transfers, retention, all six rights, withdrawal, complaint, statutory requirement, automated decisions, cookies, last-updated date | GDPR Art. 12-14 |
| **Transport** | HTTPS · HSTS · `Referrer-Policy` leaking URLs to third parties | GDPR Art. 25, 32 |

### Optional: Claude review (`--ai`)

Keyword checks can tell that a policy *mentions* "retention"; they can't tell that "we keep data as long as necessary" is too vague, or that the policy never names the Meta Pixel the scan just found. With `--ai`, the agent sends the policy text **plus the facts it observed on the live site** to Claude (`claude-opus-5-5` by default), which:

- re-assesses each Art. 13/14 requirement with a quote from the policy,
- cross-checks the policy against the trackers and cookies actually found,
- adds findings rules can't catch (wrong legal basis, vague purposes, bundled consent),
- writes an executive summary for the report.

Claude's verdicts replace the keyword verdicts for the same requirement and are marked *assessed by Claude* in the report. Output is schema-validated (structured outputs), and the policy text is treated as untrusted data.

```bash
export ANTHROPIC_API_KEY=sk-ant-...
gdpr-scan https://example.com --ai
```

## Quick start

Requires Node.js 20+.

```bash
git clone https://github.com/shahmanishharsh-lgtm/gdpr-compliance-agent.git
cd gdpr-compliance-agent
npm install

npm run demo                                        # starts the demo shop on :4173
node src/cli.js http://localhost:4173/before/       # broken version
node src/cli.js http://localhost:4173/after/        # fixed version
```

Reports are written to `./gdpr-report/` (`report.md`, `report.html`, `report.json`).

### Options

```
gdpr-scan <url> [options]
  -o, --out <dir>       Output directory (default ./gdpr-report)
  -f, --format <list>   md,html,json (default: all three)
      --ai              Claude review of the privacy policy (needs ANTHROPIC_API_KEY)
      --model <id>      Claude model (default claude-opus-5-5)
      --policy <url>    Privacy policy URL if it is not linked from the page
      --fail-on <sev>   Exit 1 on any failure at/above critical|high|medium|low
  -q, --quiet           Summary line only
```

### Use it in CI

Block a deploy when a preview environment starts tracking without consent:

```yaml
# .github/workflows/gdpr.yml
- run: npx github:shahmanishharsh-lgtm/gdpr-compliance-agent ${{ env.PREVIEW_URL }} --fail-on high -o gdpr-report
- uses: actions/upload-artifact@v4
  if: always()
  with: { name: gdpr-report, path: gdpr-report }
```

### Use it as a library

```js
import { scan } from 'gdpr-compliance-agent';
import { toMarkdown } from 'gdpr-compliance-agent/src/report.js';

const result = await scan('https://example.com');
console.log(result.score, result.findings.filter(f => f.status === 'fail'));
```

## How it works

```
 URL ──► fetch as new visitor ──► page HTML + Set-Cookie + headers
                │
                ├─► find privacy policy link ──► fetch policy text
                │
                ▼
     deterministic checks (transport, cookies, trackers, consent, policy)
                │
                ├─(--ai)─► Claude: policy + observed facts ──► refined verdicts + extra findings
                ▼
     score + report.md / report.html / report.json
```

```
src/
  cli.js            command line
  scanner.js        pipeline
  fetcher.js        HTTP fetch, cookie parsing
  checks/           one module per area
  knowledge/        tracker, CMP and Art. 13 rule data (easy to extend)
  ai-review.js      Claude review with structured outputs
  report.js         Markdown / HTML / JSON
examples/demo-site  fictional shop, "before" and "after" fixes
test/               unit + end-to-end tests (npm test)
```

**Scoring:** each check is weighted by severity (critical 25, high 12, medium 6, low 2). A pass earns its full weight, a warning half, a failure nothing. Any critical failure caps the score at 49.

## Limitations

- **Static scan.** It reads the initial HTML and HTTP headers. Cookies and trackers injected later by JavaScript (for example through Google Tag Manager) are not seen. A headless-browser mode is on the roadmap; meanwhile, check the network tab with consent rejected.
- **Heuristics.** Banner and policy detection use patterns, so expect some false positives and negatives. `--ai` reduces them for the policy.
- **One page.** It scans the URL you give it plus the linked privacy policy, not the whole site.
- **Not legal advice.** It finds likely gaps; a privacy professional should review your actual processing.

## Roadmap

- [ ] Playwright mode: click "Reject all", then record every cookie and request
- [ ] Multi-page crawl
- [ ] CCPA/CPRA and India DPDP Act rule packs
- [ ] SARIF output for GitHub code scanning

## Contributing

Tracker, CMP and policy rules live in `src/knowledge/` as plain data. Adding a tracker is a one-line PR. Run `npm test` before opening one.

## License

MIT
