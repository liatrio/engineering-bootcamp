import { type DocsifyHook, registerPlugin } from './types';

const config = {
  locale: 'en',
  shuffleAnswers: false,
  primaryColor: '#24ae1dff',
};

// Each `<div class="quizdown">` wraps a `<div id="<path under src/quizzes/>">`.
// Quiz files are served as-is by Docsify and imported by the browser at runtime,
// so adding a quiz needs no rebuild. webpackIgnore keeps webpack from bundling
// the import; the URL is built from the page because a native import() resolves
// relative to dist/main.js.
//
// Each renderer loads as a separate chunk the first time a page needs it.
//
// Spike for #1062: a quiz file that exports `quiz` is in comark-quiz syntax and
// renders with comark; one that exports `rawQuizdown` still renders with quizdown.
type QuizModule = { quiz: string } | { rawQuizdown: string };

const render = async (module: QuizModule, node: Element) => {
  if ('quiz' in module) {
    const { renderQuiz } = await import('./comark-quiz-runtime');
    await renderQuiz(module.quiz, node);
    return;
  }
  const { default: quizdown } = await import('./quizdown-runtime');
  quizdown.createApp(module.rawQuizdown, node, config);
};

const quizzes = (hook: DocsifyHook) => {
  hook.doneEach(() => {
    for (const node of document.getElementsByClassName('quizdown')) {
      const url = new URL(`src/quizzes/${node.firstElementChild!.id}`, document.baseURI).href;
      import(/* webpackIgnore: true */ url)
        .then((module: QuizModule) => render(module, node))
        .catch((error) => {
          console.error("Error importing quiz, make sure the file name matches the quizdown inner div's id: ", error);
        });
    }
  });
};

registerPlugin(quizzes);
