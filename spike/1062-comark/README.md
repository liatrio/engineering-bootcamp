# Spike: comark-quiz as a quizdown replacement (#1062)

This branch is a decision artifact for
[#1062](https://github.com/liatrio/engineering-bootcamp/issues/1062). Do not merge it.

## What it does

- Renders one quiz, `1.3.1 Unix Basics`, with
  [comark-quiz](https://comark-ui.onmax.me/quiz). Every other quiz still uses quizdown.
- The loader in `src/docsify-plugins/quizdown.ts` picks the renderer by which export a
  quiz file has: `quiz` (comark syntax) or `rawQuizdown` (quizdown syntax).
- `src/docsify-plugins/comark-quiz-runtime.ts` renders the quiz and starts the
  comark-quiz client script.
- `css/common.css` reverts Docsify's form styles inside quiz blocks and maps the
  comark colours to the site theme, so dark mode follows.

quizdown is still installed, so `npm audit --omit=dev --audit-level=high` still fails
on this branch.

## Try it

```sh
npm ci
npm start
```

Then open `http://localhost:3000/#/1-introduction/1.3.1-unix.md?id=knowledge-check`.
Answers are saved in the browser's local storage; clear it to reset the quiz.

## Files here

- `screenshots/`: the converted quiz unanswered, with an option selected, answered
  correctly and incorrectly, after Show answer, and fully answered.
- `convert-quizzes.mjs`: a dry-run conversion of all quizzes that prints counts and
  comark-quiz's content warnings.
