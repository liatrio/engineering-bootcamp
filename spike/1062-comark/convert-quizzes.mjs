// Spike for #1062, not production code. Converts every quizdown quiz under src/quizzes/
// to comark-quiz syntax, parses the result with comark-quiz, and prints counts and the
// plugin's content warnings. Sequence questions are left as TODO comments.
//
// Dry run:            node spike/1062-comark/convert-quizzes.mjs "$PWD"
// Write converted:    node spike/1062-comark/convert-quizzes.mjs "$PWD" --write /tmp/out
// Print one file:     SHOW=chapter-1/1.3.2/vim-quiz.js node spike/1062-comark/convert-quizzes.mjs "$PWD"
import { createRequire } from 'node:module';
import { readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = process.argv[2];
const outdir = process.argv.includes('--write') ? process.argv[process.argv.indexOf('--write') + 1] : null;
const req = createRequire(join(repo, 'package.json'));
const { parseMarkdown } = await import(pathToFileURL(req.resolve('comark')).href);
const { default: quiz } = await import(pathToFileURL(req.resolve('comark-quiz/html')).href);

const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') && files.push(p); } };
walk(join(repo, 'src/quizzes'));

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const totals = { files: 0, questions: 0, sequence: 0, single: 0, multi: 0, multiOneCorrect: 0, noCorrect: 0, hints: 0 };
const issueBuckets = {};
const perFile = [];

for (const file of files.sort()) {
  const mod = await import(pathToFileURL(file).href);
  if (!mod.rawQuizdown) continue; // already converted
  totals.files++;
  let src = mod.rawQuizdown.replace(/\r/g, '').replace(/^\s*---\n[\s\S]*?\n---\n/, '');
  // Split on top-level "# " headings outside code fences.
  const lines = src.split('\n');
  const qs = []; let cur = null; let fence = false;
  for (const line of lines) {
    if (/^\s*```[\w-]*\s*$/.test(line)) fence = !fence;
    if (!fence && /^#{1,6} /.test(line)) { cur = { title: line.replace(/^#+ /, ''), body: [] }; qs.push(cur); continue; }
    if (cur) cur.body.push(line);
  }
  const base = slug(basename(file, '.js').replace(/-quiz$/, ''));
  const out = []; const notes = [];
  qs.forEach((q, i) => {
    totals.questions++;
    // ```x``` on one line is inline code that comark's parser reads as an unclosed fence.
    const body = q.body.map((l) => l.replace(/^\t/, '  ').replace(/\t/g, '  ').replace(/```([^`\n]+)```/g, '`$1`'));
    // The answer list starts at the first task item (or, for a sequence question, the
    // first ordered item outside a fence). Everything after it nests under the item
    // before it: quizdown accepted unindented `>` comments and code fences there.
    let fenced = false;
    const isItem = (l) => /^(\d+\.|[-*]) /.test(l);
    let first = body.findIndex((l) => { if (/^\s*```[\w-]*\s*$/.test(l)) fenced = !fenced; return !fenced && /^(\d+\.|[-*]) \[[ xX]\]/.test(l); });
    if (first < 0) { fenced = false; first = body.findIndex((l) => { if (/^\s*```[\w-]*\s*$/.test(l)) fenced = !fenced; return !fenced && isItem(l); }); }
    const pre = first < 0 ? body : body.slice(0, first);
    fenced = false;
    const list = first < 0 ? [] : body.slice(first).map((l) => {
      const toggles = /^\s*```[\w-]*\s*$/.test(l); const inFence = fenced; if (toggles) fenced = !fenced;
      if (!inFence && !toggles && isItem(l)) return l;
      return l.trim() === '' ? '' : /^  /.test(l) ? l : `  ${l}`;
    });
    const items = list.filter(isItem);
    const isTask = items.length > 0 && items.every((l) => /^(\d+\.|[-*]) \[[ xX]\]/.test(l));
    const ordered = items.length > 0 && /^\d+\./.test(items[0]);
    const id = `${base}-${i + 1}`;
    if (!isTask) { totals.sequence++; notes.push(`Q${i + 1} is a sequence question (no comark equivalent), left as a TODO`); }
    const correct = items.filter((l) => /\[[xX]\]/.test(l)).length;
    if (isTask && !correct) totals.noCorrect++;
    const multiple = isTask && !ordered;
    if (isTask) (multiple ? totals.multi++ : totals.single++);
    if (multiple && correct === 1) totals.multiOneCorrect++;
    // A blockquote in the prompt area is a quizdown hint.
    const hint = pre.filter((l) => /^>/.test(l)).map((l) => l.replace(/^>\s?/, ''));
    const prompt = pre.filter((l) => !/^>/.test(l));
    if (hint.length) totals.hints++;
    const attrs = [`#${id}`, multiple ? 'multiple' : ''].filter(Boolean).join(' ');
    const opts = isTask
      ? list.map((l) => l.replace(/^\d+\. \[/, '- ['))
      : ['<!-- TODO: sequence question; quizdown order was:', ...list, '-->'];
    out.push(`::question{${attrs}}`, q.title, ...trim(prompt).length ? ['', ...trim(prompt)] : [], '', ...trim(opts),
      ...(hint.length ? ['', '#hint', ...hint] : []), '::', '');
  });
  const md = out.join('\n');
  const tree = await parseMarkdown(md, { plugins: [quiz()] });
  const issues = tree.meta.issues ?? [];
  for (const s of issues) { const rule = tree.meta.issueRules?.[s] ?? 'other'; issueBuckets[rule] = (issueBuckets[rule] ?? 0) + 1; }
  const rel = relative(join(repo, 'src/quizzes'), file);
  perFile.push({ rel, questions: qs.length, issues: issues.length, notes });
  if (outdir) {
    const p = join(outdir, rel); mkdirSync(dirname(p), { recursive: true });
    const esc = md.replace(/\n+$/, '\n').replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
    writeFileSync(p, `const quiz = \`\n${esc}\`;\n\nexport { quiz };\n`);
  }
  if (process.env.SHOW === rel) { console.log(md); console.log(issues.join('\n')); }
}
function trim(a) { let s = 0, e = a.length; while (s < e && !a[s].trim()) s++; while (e > s && !a[e - 1].trim()) e--; return a.slice(s, e); }

console.log(totals);
console.log('issues by rule:', issueBuckets);
for (const f of perFile) if (f.notes.length) console.log(f.rel, f.notes);
