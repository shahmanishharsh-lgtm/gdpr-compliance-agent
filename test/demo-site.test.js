// End-to-end: start the demo site on a random port and scan both variants.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { scan } from '../src/scanner.js';
import { toMarkdown, toHTML } from '../src/report.js';

const PORT = 4300 + Math.floor(Math.random() * 500);
let server;

before(async () => {
  server = spawn(process.execPath, ['examples/demo-site/server.js'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
  await new Promise((resolve, reject) => {
    server.stdout.on('data', (d) => d.toString().includes('demo site') && resolve());
    server.on('exit', (c) => reject(new Error(`demo server exited ${c}`)));
  });
});
after(() => server?.kill());

test('"before" site fails the key checks', async () => {
  const r = await scan(`http://localhost:${PORT}/before/`);
  const failed = new Set(r.findings.filter((f) => f.status === 'fail').map((f) => f.id));
  for (const id of ['cookies.pre-consent', 'trackers.pre-consent', 'consent.reject-button', 'consent.implied', 'consent.pre-ticked', 'policy.legal-basis', 'policy.retention']) {
    assert.ok(failed.has(id), `expected ${id} to fail`);
  }
  assert.ok(r.score < 50);
  assert.match(toMarkdown(r), /Fix first/);
  assert.match(toHTML(r), /<!DOCTYPE html>/);
});

test('"after" site has no failures', async () => {
  const r = await scan(`http://localhost:${PORT}/after/`);
  assert.equal(r.counts.fail, 0, r.findings.filter((f) => f.status === 'fail').map((f) => f.title).join('; '));
  assert.ok(r.score >= 90);
});
