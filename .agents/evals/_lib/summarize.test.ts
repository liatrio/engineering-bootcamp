#!/usr/bin/env node
// Fixture test for summarize.ts. Run from the repo root:
//   node .agents/evals/_lib/summarize.test.ts
import assert from 'assert';
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { skillOf, summarize } from './summarize.ts';

assert.strictEqual(skillOf('evals-workspace/skill-snapshot/dead-link-check/evals/bot-block'), 'dead-link-check');
assert.strictEqual(skillOf('evals/dead-link-check/script-output-report-first'), 'dead-link-check');
assert.strictEqual(skillOf(undefined), 'other');

const result = {
  claudeVersion: '2.1.311',
  durationSeconds: 543,
  costUsd: 1.5,
  partial: false,
  suite: { modelOverride: 'claude-sonnet-5-5' },
  aggregates: { casesTotal: 2, casesPassed: 1, overallScore: 0.75 },
  cases: [
    { name: 'good', dir: 'x/skill-a/evals/good', arms: { with: [{ score: 1, passed: true, costUsd: 0.5 }] } },
    {
      name: 'bad | pipe',
      dir: 'x/skill-b/evals/bad',
      arms: {
        with: [
          {
            score: 0.5,
            passed: false,
            costUsd: 1,
            graders: [{ name: '01-check', passed: false, explanation: 'missed it' }],
          },
        ],
      },
    },
  ],
};

const md = summarize(result);
assert.match(md, /Skill evals: FAIL/);
assert.match(md, /Cases passed: \*\*1\/2\*\*/);
assert.match(md, /### skill-a/);
assert.match(md, /bad \\\| pipe/);
assert.match(md, /<details><summary>❌ bad/);
assert.match(md, /`01-check`: missed it/);
assert.doesNotMatch(md, /<summary>❌ good/);
assert.match(summarize({ ...result, partial: true }), /PARTIAL/);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'summarize-'));
try {
  const script = path.join(import.meta.dirname, 'summarize.ts');
  const run = (file: string) => spawnSync('node', [script, file], { encoding: 'utf8' });
  const good = path.join(tmp, 'ok.json');
  fs.writeFileSync(good, JSON.stringify(result));
  assert.match(run(good).stdout, /Skill evals: FAIL/);
  const bad = path.join(tmp, 'bad.json');
  fs.writeFileSync(bad, '{not json');
  const r = run(bad);
  assert.strictEqual(r.status, 0);
  assert.match(r.stdout, /no results/);
  assert.match(run(path.join(tmp, 'missing.json')).stdout, /no results/);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log('summarize.test.ts: ok');
