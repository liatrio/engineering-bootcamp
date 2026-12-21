import { type DocsifyHook, type DocsifyVm, registerPlugin } from './types';

// Replaces the GitHub corner's plain repo link with a popover, which the browser closes on outside click or Escape.
const githubMenu = (hook: DocsifyHook, vm: DocsifyVm) => {
  const repoUrl = `https://github.com/${window.$docsify?.repo}`;
  const menu = document.createElement('div');
  menu.id = 'github-menu';
  menu.popover = 'auto';
  menu.innerHTML = `<a href="${repoUrl}" target="_blank" rel="noopener">View repository</a>
<a target="_blank" rel="noopener">Edit this page</a>`;
  const editLink = menu.lastElementChild;
  document.body.append(menu);

  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('.github-corner')) {
      event.preventDefault();
      menu.togglePopover();
    }
  });

  hook.doneEach(() => {
    editLink?.setAttribute('href', `${repoUrl}/edit/master/docs/${vm.route.file}`);
  });
};

registerPlugin(githubMenu);
