import { createHtmlRenderer } from '@comark/html';
import quiz, { components, scripts } from 'comark-quiz/html';
// The Prism instance Docsify renders with, which prism.ts loaded the languages into.
import { prism } from 'docsify';

const render = createHtmlRenderer({ plugins: [quiz()], components });

// The renderer inlines comark-quiz's client script in the HTML it returns, but a
// <script> set through innerHTML never runs. Run it once here instead; it upgrades
// every quiz block already on the page and, through a MutationObserver, every one
// Docsify adds on later route changes.
let started = false;
const start = () => {
  if (started) return;
  started = true;
  const script = document.createElement('script');
  script.textContent = scripts[0];
  document.head.append(script);
};

export const renderQuiz = async (source: string, node: Element) => {
  const html = await render(source);
  node.innerHTML = html;
  for (const inert of node.querySelectorAll('script')) inert.remove();
  // Docsify's theme styles code blocks by `pre[data-lang]`; comark writes `data-language`.
  for (const pre of node.querySelectorAll<HTMLElement>('pre[data-language]')) {
    pre.dataset.lang = pre.dataset.language;
  }
  prism.highlightAllUnder(node);
  start();
};
