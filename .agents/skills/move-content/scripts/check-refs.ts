#!/usr/bin/env node
/*
 * check-refs.ts [--old <path>]...
 * Run from the repo root. Exit 1 if any check fails.
 *  (a) every quizdown embed id in docs/ resolves to a file under src/quizzes/
 *  (b) every sidebar-linked section has a front-matter key equal to its own path
 *  (c) with --old, no file in the repo (except docs/README.md, which refresh-front-matter regenerates)
 *      still mentions that old path (file:line). Matches stop at path boundaries, so 1.3-x does not
 *      match 1.3-x-extended and chapter-1/ does not match chapter-10/.
 *  (d) with --numbers, list every number the uncommitted changes (git diff HEAD) altered outside a link
 *      target, path, quiz id, front-matter key, heading or the sidebar. A move only renames paths, so
 *      each listed number is a prose edit to confirm by hand: versions (Python 3.13, IPv4, 404.html)
 *      look exactly like section numbers.
 * Sidebar-target existence and README sync are left to npm run compare-front-matter; link and image
 * resolution is left to npm run lint:links.
 */
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const olds: string[] = [];
let numbers = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--old') {
    if (!args[i + 1]) {
      console.error('--old needs a value');
      process.exit(2);
    }
    olds.push(args[++i]);
  } else if (args[i] === '--numbers') {
    numbers = true;
  } else {
    console.error('usage: check-refs.ts [--old <path>]... [--numbers]');
    process.exit(2);
  }
}

const problems: string[] = [];
const walk = (dir: string, out: string[] = []): string[] => {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};
const docsMd = walk('docs').filter((f) => f.endsWith('.md'));

// (a) quizdown embeds
for (const f of docsMd) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    if (!/<div class="quizdown">/.test(l) && !(i > 0 && /<div class="quizdown">/.test(lines[i - 1]))) return;
    const m = l.match(/<div id="([^"]+)"/);
    if (m && !fs.existsSync(path.join('src/quizzes', m[1]))) {
      problems.push(`${f}:${i + 1}: quiz embed id "${m[1]}" has no file under src/quizzes/`);
    }
  });
}

// (b) front-matter key == own path
const sidebar = fs.readFileSync('docs/_sidebar.md', 'utf8');
const links = (sidebar.match(/\([^)]+\.md\)/g) || [])
  .map((s) => s.slice(1, -1))
  .filter((s) => !s.startsWith('addendum'));
for (const link of links) {
  const rel = path.posix.normalize(link.replace(/^\//, ''));
  const file = path.join('docs', rel);
  if (!fs.existsSync(file)) continue; // compare-front-matter reports missing targets
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  if (lines[0] !== '---') continue; // many sections have no front-matter; nothing to check
  const end = lines.indexOf('---', 1);
  const keys: { k: string; line: number }[] = [];
  for (let i = 1; i < end; i++)
    if (/^\S.*:\s*$/.test(lines[i]!)) keys.push({ k: lines[i]!.replace(/:\s*$/, ''), line: i + 1 });
  const own = `docs/${rel}`;
  if (!keys.some((x) => x.k === own)) {
    const found = keys.length ? `"${keys.map((x) => x.k).join(', ')}"` : 'missing';
    problems.push(`${file}:${keys.length ? keys[0].line : 1}: front-matter key is ${found}, expected "${own}"`);
  }
}

// (c) stale references
if (olds.length) {
  const skipDir = '.agents/skills/'; // skill tests and evals hold literal old paths on purpose
  const files = walk('.').filter(
    (f) =>
      /\.(md|js|json|html|ya?ml|css)$/.test(f) &&
      f !== path.join('docs', 'README.md') &&
      !f.split(path.sep).join('/').replace(/^\.\//, '').startsWith(skipDir),
  );
  const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const res = olds.flatMap((old) =>
    [old, old.replace(/\.md$/, '')].filter(Boolean).map((v) => ({
      old,
      re: new RegExp('(?<![\\w-])' + esc(v) + (v.endsWith('/') ? '' : '(?![\\w-])')),
    })),
  );
  for (const f of files) {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    lines.forEach((l, i) => {
      const hit = new Set(res.filter((r) => r.re.test(l)).map((r) => r.old));
      for (const old of hit) problems.push(`${f}:${i + 1}: stale reference to "${old}"`);
    });
  }
}

// (d) numbers changed outside links and paths
if (numbers) {
  const NUM = /^\d+(\.\d+)*$/;
  const TOKENS = /\d+(?:\.\d+)*|[^\s\d]+|\s+/g;
  // A number at `at` in `line` belongs to a reference that move.ts maintains.
  const isReference = (file: string, line: string, at: number): boolean => {
    if (file === 'docs/_sidebar.md' || file === 'docs/README.md') return true;
    if (/^#{1,6}\s/.test(line) || /^docs\/\S+:\s*$/.test(line)) return true; // heading, front-matter key
    for (const m of line.matchAll(/\]\(([^)\s]*)|id="([^"]*)"/g)) {
      const start = m.index + m[0].length - (m[1] ?? m[2] ?? '').length;
      if (at >= start && at <= m.index + m[0].length) return true; // link target, quiz embed id
    }
    const word = line.slice(line.lastIndexOf(' ', at) + 1).split(/\s/)[0] ?? '';
    return word.includes('/') || /^\d+(\.\d+)*-[a-z]/.test(word); // path or file name
  };
  const diff = spawnSync(
    'git',
    ['diff', 'HEAD', '-M', '-U0', '--word-diff=porcelain', '--word-diff-regex=[0-9]+(\\.[0-9]+)*|[^[:space:]]'],
    { encoding: 'utf8' },
  );
  if (diff.status !== 0) problems.push(`git diff HEAD failed: ${diff.stderr.trim()}`);
  let file = '',
    lineNo = 0,
    text = '',
    removed: string | null = null,
    onNewSide = false;
  let changes: { at: number; from: string; to: string }[] = [];
  const endLine = () => {
    for (const c of changes)
      if (!isReference(file, text, c.at))
        problems.push(
          `${file}:${lineNo}: ${c.from} became ${c.to} outside a link or path: ${text.trim().slice(0, 90)}`,
        );
    if (onNewSide) lineNo++;
    changes = [];
    text = '';
    removed = null;
    onNewSide = false;
  };
  for (const l of (diff.stdout || '').split('\n')) {
    if (l.startsWith('diff --git')) {
      changes = [];
      text = '';
      removed = null;
      continue;
    }
    if (l.startsWith('+++ ')) {
      file = l.replace(/^\+\+\+ (b\/)?/, '');
      continue;
    }
    const hunk = l.match(/^@@ -\S+ \+(\d+)/);
    if (hunk) {
      lineNo = Number(hunk[1]);
      continue;
    }
    if (l === '~') {
      endLine();
      continue;
    }
    if (/^(--- |index |similarity |dissimilarity |rename |copy |new |deleted |old |\\)/.test(l)) continue;
    const kind = l[0],
      chunk = l.slice(1);
    if (kind === '-') {
      removed = chunk;
      continue;
    }
    if (kind === '+' && removed !== null) {
      const a = removed.match(TOKENS) || [],
        b = chunk.match(TOKENS) || [];
      if (a.length === b.length) {
        let offset = 0;
        a.forEach((x, k) => {
          const y = b[k]!;
          if (NUM.test(x) && NUM.test(y) && x !== y) changes.push({ at: text.length + offset, from: x, to: y });
          offset += y.length;
        });
      }
    }
    if (kind === '+' || kind === ' ') {
      text += chunk;
      onNewSide = true;
    }
    removed = null;
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s)`);
  process.exit(1);
}
console.log('check-refs: ok');
