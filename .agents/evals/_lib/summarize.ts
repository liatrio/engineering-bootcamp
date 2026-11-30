#!/usr/bin/env node
/*
 * Turns the aggregate-result.json that `claude plugin eval` writes into GitHub-flavored
 * markdown for the workflow's job summary. Dependency-free; reads only the fields below and
 * ignores the rest, as the schema (schemaVersion 1) adds fields without renaming.
 *
 * Usage (from repo root):
 *   node .agents/evals/_lib/summarize.ts <aggregate-result.json> >> "$GITHUB_STEP_SUMMARY"
 *
 * Always exits 0. A missing or unreadable file prints a short "no results" summary, so the
 * workflow's verdict step (not this script) decides pass or fail.
 */
import fs from 'fs';
import { fileURLToPath } from 'url';

interface Grader {
  name: string;
  passed: boolean;
  explanation?: string;
}
interface Run {
  score?: number;
  passed?: boolean;
  costUsd?: number;
  judgeCostUsd?: number;
  error?: string | null;
  graders?: Grader[];
}
interface Case {
  name: string;
  dir?: string;
  arms?: { with?: Run[] };
}
export interface Result {
  claudeVersion?: string;
  durationSeconds?: number;
  costUsd?: number;
  partial?: boolean;
  suite?: { modelOverride?: string };
  aggregates?: { casesTotal?: number; casesPassed?: number; overallScore?: number };
  cases?: Case[];
}

const money = (n: number | undefined) => `$${(n ?? 0).toFixed(2)}`;
const pct = (n: number | undefined) => `${Math.round((n ?? 0) * 100)}%`;
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

function duration(seconds: number | undefined): string {
  const s = Math.round(seconds ?? 0);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

// `dir` is either `<...>/<skill>/evals/<case>` or `evals/<skill>/<case>`.
export function skillOf(dir: string | undefined): string {
  const parts = (dir ?? '').split('/').filter(Boolean);
  const i = parts.lastIndexOf('evals');
  if (i < 0) return 'other';
  if (i > 0 && parts.length - i === 2) return parts[i - 1];
  return parts[i + 1] ?? 'other';
}

function caseStats(c: Case) {
  const runs = c.arms?.with ?? [];
  const passed = runs.filter((r) => r.passed).length;
  const mean = runs.length ? runs.reduce((a, r) => a + (r.score ?? 0), 0) / runs.length : 0;
  const cost = runs.reduce((a, r) => a + (r.costUsd ?? 0) + (r.judgeCostUsd ?? 0), 0);
  return { runs, passed, mean, cost, ok: runs.length > 0 && passed === runs.length };
}

export function noResults(reason: string): string {
  return [
    '## Skill evals: no results',
    '',
    reason,
    '',
    'The run ended before any case produced a result. Common causes: the environment variables are empty, ' +
      'the federation rule rejected the token, or the plugin failed to load. Check the step log.',
    '',
  ].join('\n');
}

export function summarize(r: Result, artifactName = 'skill-evals-<run id>'): string {
  const cases = r.cases ?? [];
  const total = r.aggregates?.casesTotal ?? cases.length;
  const passed = r.aggregates?.casesPassed ?? cases.filter((c) => caseStats(c).ok).length;
  const verdict = r.partial ? 'PARTIAL' : passed === total ? 'PASS' : 'FAIL';
  const icon = verdict === 'PASS' ? '✅' : verdict === 'PARTIAL' ? '⚠️' : '❌';
  const out: string[] = [];

  out.push(`## ${icon} Skill evals: ${verdict}`, '');
  if (r.partial) {
    out.push(
      '> [!WARNING]',
      '> Partial run: the cost ceiling was reached or the credential was rejected mid-run. Unfinished cases are not counted as failures.',
      '',
    );
  }
  out.push(
    `- Cases passed: **${passed}/${total}**, overall score ${pct(r.aggregates?.overallScore)}`,
    `- Model: ${r.suite?.modelOverride ?? 'default'}, Claude Code ${r.claudeVersion ?? 'unknown'}`,
    `- Duration ${duration(r.durationSeconds)}, cost ${money(r.costUsd)}`,
    '',
  );

  const bySkill = new Map<string, Case[]>();
  for (const c of cases) {
    const k = skillOf(c.dir);
    bySkill.set(k, [...(bySkill.get(k) ?? []), c]);
  }
  for (const [skill, list] of [...bySkill].sort(([a], [b]) => a.localeCompare(b))) {
    out.push(
      `### ${skill}`,
      '',
      '| Case | Result | Mean score | Runs passed | Cost |',
      '| --- | --- | --- | --- | --- |',
    );
    for (const c of list) {
      const s = caseStats(c);
      out.push(
        `| ${cell(c.name)} | ${s.ok ? '✅ pass' : '❌ fail'} | ${pct(s.mean)} | ${s.passed}/${s.runs.length} | ${money(s.cost)} |`,
      );
    }
    out.push('');
  }

  for (const c of cases) {
    const s = caseStats(c);
    if (s.ok) continue;
    out.push(`<details><summary>❌ ${cell(c.name)}</summary>`, '');
    s.runs.forEach((run, i) => {
      if (run.passed) return;
      out.push(`**Run ${i + 1}** (score ${pct(run.score)})`, '');
      if (run.error) out.push(`- Error: ${cell(run.error).slice(0, 500)}`);
      for (const g of run.graders ?? []) {
        if (!g.passed) out.push(`- \`${g.name}\`: ${cell(g.explanation ?? 'no explanation').slice(0, 500)}`);
      }
      out.push('');
    });
    out.push('</details>', '');
  }

  out.push(`Full HTML report: download the \`${artifactName}\` artifact from this run and open \`report.html\`.`, '');
  return out.join('\n');
}

function main(file: string | undefined): string {
  if (!file) return noResults('No result file path was given.');
  let raw: string;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch {
    return noResults(`\`${file}\` was not written.`);
  }
  try {
    const run = process.env.GITHUB_RUN_ID;
    return summarize(JSON.parse(raw) as Result, run ? `skill-evals-${run}` : undefined);
  } catch {
    return noResults(`\`${file}\` could not be parsed as JSON.`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(main(process.argv[2]));
}
