#!/usr/bin/env node
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { scan, VERSION } from './scanner.js';
import { toMarkdown, toHTML, toJSON } from './report.js';
import { SEVERITY_ORDER } from './finding.js';

const HELP = `gdpr-scan v${VERSION} - scan a website for GDPR / ePrivacy compliance issues

Usage:
  gdpr-scan <url> [options]

Options:
  -o, --out <dir>          Write report files to this directory (default: ./gdpr-report)
  -f, --format <list>      Comma-separated: md,html,json (default: md,html,json)
      --ai                 Ask Claude to review the privacy policy (needs ANTHROPIC_API_KEY)
      --model <id>         Claude model for --ai (default: claude-opus-5-5)
      --policy <url>       Privacy policy URL, if it cannot be discovered from the page
      --fail-on <sev>      Exit 1 if any failed check has at least this severity
                           (critical|high|medium|low). Useful in CI.
  -q, --quiet              Only print the summary line
  -h, --help               Show this help

Examples:
  gdpr-scan https://example.com
  gdpr-scan https://staging.myapp.dev --ai --fail-on high
`;

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string', short: 'o', default: 'gdpr-report' },
      format: { type: 'string', short: 'f', default: 'md,html,json' },
      ai: { type: 'boolean', default: false },
      model: { type: 'string' },
      policy: { type: 'string' },
      'fail-on': { type: 'string' },
      quiet: { type: 'boolean', short: 'q', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help || !positionals[0]) {
    process.stdout.write(HELP);
    process.exit(values.help ? 0 : 2);
  }

  const log = values.quiet ? () => {} : (m) => process.stderr.write(`› ${m}\n`);
  const result = await scan(positionals[0], { ai: values.ai, model: values.model, policyUrl: values.policy, log });

  await mkdir(values.out, { recursive: true });
  const writers = { md: ['report.md', toMarkdown], html: ['report.html', toHTML], json: ['report.json', toJSON] };
  const written = [];
  for (const fmt of values.format.split(',').map((s) => s.trim())) {
    if (!writers[fmt]) continue;
    const [file, fn] = writers[fmt];
    const p = path.join(values.out, file);
    await writeFile(p, fn(result), 'utf8');
    written.push(p);
  }

  if (!values.quiet) {
    process.stderr.write('\n');
    for (const f of result.findings.filter((x) => x.status !== 'pass')) {
      process.stderr.write(`  ${f.status === 'fail' ? '✗' : '!'} [${f.severity.padEnd(8)}] ${f.title}\n`);
    }
    process.stderr.write('\n');
  }
  console.log(`Score ${result.score}/100 (${result.grade}) - ${result.counts.fail} failed, ${result.counts.warn} warnings, ${result.counts.pass} passed`);
  console.log(`Reports: ${written.join(', ')}`);

  if (values['fail-on']) {
    const limit = SEVERITY_ORDER.indexOf(values['fail-on']);
    if (limit < 0) throw new Error(`--fail-on must be one of ${SEVERITY_ORDER.join(', ')}`);
    const blocking = result.findings.filter((f) => f.status === 'fail' && SEVERITY_ORDER.indexOf(f.severity) <= limit);
    if (blocking.length) {
      console.error(`${blocking.length} failed check(s) at or above "${values['fail-on']}" severity.`);
      process.exit(1);
    }
  }
}

main().catch((e) => {
  console.error(`Error: ${e.message}`);
  process.exit(2);
});
