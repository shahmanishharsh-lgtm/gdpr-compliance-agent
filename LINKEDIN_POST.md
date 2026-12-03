# LinkedIn post (draft)

> Attach: a screenshot of `reports/before/report.html` (score ring + "Fix first" table), or a before/after pair (29 → 100).

---

Most GDPR problems on websites aren't legal puzzles. They're bugs.

Google Analytics firing before the visitor clicks anything. A cookie banner with "Accept" and no "Reject". A privacy policy that never says how long data is kept. These are the issues regulators keep flagging on websites, and developers usually hear about them weeks after launch, from a lawyer or a complaint.

So I built an open-source agent that finds them before you ship. 🛠️

𝗚𝗗𝗣𝗥 𝗖𝗼𝗺𝗽𝗹𝗶𝗮𝗻𝗰𝗲 𝗔𝗴𝗲𝗻𝘁 loads your site as a first-time visitor (no cookies, no consent) and checks:

🍪 Cookies set before consent, lifetimes over 13 months, missing Secure/SameSite
📡 17 trackers (GA, Meta Pixel, Hotjar, LinkedIn, TikTok…) loading without consent, plus remote Google Fonts and YouTube embeds
✅ The cookie banner: is there a "Reject" on the first layer? Pre-ticked boxes? "By continuing to browse you agree…"? A way to withdraw consent later?
📜 The privacy policy against a 14-point checklist built on GDPR Art. 13/14

Every finding comes with the evidence, the article it breaks (Art. 7(3), Planet49, the EDPB banner taskforce…) and a concrete fix, often a code snippet you can paste.

Two things I like most:

1️⃣ It runs in CI. `--fail-on high` blocks a deploy when a preview environment starts tracking without consent.

2️⃣ An optional Claude-powered review. Keyword rules can see that a policy mentions "retention"; they can't see that "as long as necessary" is too vague, or that the policy never names the Meta Pixel the scan just found. With `--ai`, Claude reads the policy alongside what the scanner actually observed and flags the contradictions.

In the repo there's a demo shop with the classic mistakes. It scores 29/100 (F) before the fixes and 100/100 after. The sample reports are included so you can see exactly what you get.

🔗 Code + sample report: https://github.com/shahmanishharsh-lgtm/gdpr-compliance-agent

It's a static scan of one page, so it won't catch everything, and it's an engineering aid, not legal advice. Contributions welcome: adding a tracker is a one-line PR.

If you build for EU users, run it on your staging site this week. I'd love to hear what it finds.

#GDPR #Privacy #PrivacyByDesign #WebDevelopment #OpenSource #LegalTech #DevTools #AI
