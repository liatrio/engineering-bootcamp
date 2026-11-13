# AGENTS.md

Liatrio's Engineering Bootcamp: a Docsify static site of DevOps-focused learning content. This file holds only what you can't learn by reading the repo: command variants, hidden mechanics and settings outside the code.

## Command variants

Pick by intent; `package.json` has the rest.

- `npm start` builds dev and serves on :3000. `npm run serve:docsify` serves only, with no rebuild. `build:dev` and `build:prod` are the webpack builds.
- `npm run refresh-front-matter` rewrites `docs/README.md`. `compare-front-matter` is the read-only check CI runs.
- `npm run lint` runs everything CI runs. Run one piece with `lint:code`, `lint:markdown`, `lint:links` or `lint:spelling`. `npx biome check --write` autofixes formatting. New legitimate words go in `.cspell.json`.
- `npm run test:render` is a Playwright smoke test, so run `build:prod` first. `test:agents` covers the skill scripts. `typecheck` checks TypeScript that Babel doesn't.
- `docker build . -t engineering-bootcamp` builds `dist/` in the image. `docker compose up -d` mounts only `docs/`, `src/quizzes/`, `css/` and `img/`, so changes under `src/*.ts` need `docker compose build`.

## Non-obvious mechanics

- `docs/_sidebar.md` is the source of truth for navigation and for which sections the front-matter hook reads. A section missing from it is invisible and left out of the stats; an entry pointing at a missing file fails the hook. Add every new section in the same commit.
- `docs/README.md` front-matter is generated (`npm run refresh-front-matter`). Never hand-edit it. When it changes, the pre-commit hook fails on purpose: review the diff, stage it, commit again.
- Reuse existing `category` and `technologies` strings from `docs/README.md`. Charts aggregate by exact match, so "K8s" vs "Kubernetes" splits the data.
- The site is blank until `dist/` exists (`npm run build:dev` or `npm start`). Import order in `src/index.ts` matters (`config` first, `start` last).
- Quiz sources in `src/quizzes/` are plain `.js` served as-is, so a new quiz needs no rebuild. The embed `id` is the path relative to `src/quizzes/`. Quiz images resolve from the site root: `docs/<chapter>/img/<name>.png`.
- Skills live in `.agents/skills/` only. `.claude/skills` and `.github/skills` are symlinks.
- `.github/workflows/actions.lock` is machine-generated. Never hand-edit it; run `gh actions-lock` after changing any `uses:`.
- `examples/company-app/` is the app the Application Development chapter is built on. Read its `SPEC.md` and `MILESTONES.md` before changing it. `starter/` plus each `milestones/Mn/` overlay must form a working repo (the `company-app` workflow tests every pair), so an exercise change in the docs usually needs the matching milestone change.

## Docsify path rules

Docsify resolves paths from `basePath` (`/docs/`), not the current page. `npm run lint:links` catches violations.

- Cross-links: path from the `docs/` root (`<chapter>/<section>.md#anchor`), even within a chapter.
- Images: page-relative, in the chapter's unnumbered `img/` folder. Site-wide assets only: `../../img/`.
- Repo files outside `docs/` (e.g. `examples/`): full GitHub URL. Docsify only serves `docs/`.
- External documents (PDFs, reports): link the publisher's URL. A committed file linked locally 404s.
- Callouts: GitHub alerts (`> [!TIP]`), never the `?>` / `!>` shorthand.
- Keep code fences to 10 lines or fewer; link to `examples/` for more.

## Conventions

- Use `docker compose` (v2), not `docker-compose`. Filenames stay `docker-compose.yaml`.
- Commits: Conventional Commits, lowercase type, subject names the artifact and the reason. Reference the issue where one exists.
- Branches: `<type>/<slug>`. Rebase on `master`; never merge `master` into a feature branch.
- Markdown edits can render wrong in Docsify. Preview with `npm start` and click through affected pages.
- Run `go test` when touching Go modules under `examples/`. Before deleting `examples/` code, confirm no `docs/**/*.md` references it.

## CI and repo settings (not visible in the repo)

- `master` has two rulesets. One requires `lint`, `test-front-matter`, `verify-actions-lock`, `playwright-test`, `dependency-review` and `npm-audit`, with no bypass. A new always-run gating job must be added there by a repo admin. The other requires a PR approval that only the Renovate app may bypass, in **Exempt** mode (**Always allow** breaks native auto-merge).
- A failed `Playwright Test` run on `master` blocks the Pages deploy until re-run.

## Dependencies

Renovate owns updates (`renovate.json`); don't hand-merge automerge PRs, add Dependabot, or edit `actions.lock`. Renovate sees only direct dependencies, so a critical transitive `npm-audit` failure needs an npm `overrides` entry or an upstream bump. `examples/` is ignored by Renovate; fix alerts there by hand.

## Guardrails

- Never push to `master` or rewrite its history. Changes land via PR.
- Never use `--no-verify`. Fix the front-matter or regenerate the master record.
- Never delete or renumber a chapter without fixing every cross-link. Use the `move-content` skill.
