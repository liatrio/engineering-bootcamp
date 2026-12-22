import { registerPlugin } from './types';

// Docsify folds only root groups and keeps that state in memory. It also
// rebuilds the sidebar on every page, so everything here is reapplied in doneEach.

// Lists the fold keys of folded items; anything not listed starts unfolded.
const STORAGE_KEY = 'sidebar_folds';

function loadFolds(): Set<string> {
  try {
    const folded = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return new Set(Array.isArray(folded) ? folded : []);
  } catch {
    return new Set();
  }
}

function nav(): HTMLElement | null {
  return document.querySelector('.sidebar-nav');
}

function foldables(): HTMLLIElement[] {
  return [...(nav()?.querySelectorAll<HTMLLIElement>('li[data-fold-key]') ?? [])];
}

function setFolded(li: HTMLLIElement, folded: boolean): void {
  li.classList.toggle('collapse', folded);
  li.querySelector(':scope > .group-toggle, :scope > .subgroup-toggle')?.setAttribute('aria-expanded', String(!folded));
}

function saveFolds(): void {
  const folded = foldables()
    .filter((li) => li.classList.contains('collapse'))
    .map((li) => li.dataset.foldKey);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(folded));
  } catch {
    // Storage can be full or blocked; folds then last until the next reload.
  }
}

function revealActive(): HTMLElement | null {
  const active = nav()?.querySelector<HTMLLIElement>('li.active') ?? null;
  for (let li = active; li; li = li.parentElement?.closest('li') ?? null) {
    if (li.dataset.foldKey) {
      setFolded(li, false);
    }
  }
  return active?.querySelector(':scope > a') ?? null;
}

// Scrolls the sidebar directly: scrollIntoView() from doneEach left the link
// outside the sidebar and moved it when an already visible link was clicked.
function scrollIntoSidebar(link: HTMLElement | null): void {
  const sidebar = document.querySelector('.sidebar');
  if (!link || !sidebar) {
    return;
  }
  const box = sidebar.getBoundingClientRect();
  const row = link.getBoundingClientRect();
  if (row.top < box.top || row.bottom > box.bottom) {
    sidebar.scrollTop += row.top - box.top - (box.height - row.height) / 2;
  }
}

function decorate(sidebarNav: HTMLElement): void {
  sidebarNav.querySelectorAll<HTMLElement>('li.group > p.group-toggle').forEach((title) => {
    const li = title.parentElement as HTMLLIElement;
    li.dataset.foldKey = `group:${title.textContent?.trim()}`;
    // The topic comes from the chapter's "N.0 - Topic" page.
    const topic = li.querySelector(':scope > ul > li > a.page-link')?.textContent?.match(/^\d+\.0\s*-\s*(.+)$/)?.[1];
    if (topic) {
      title.append(Object.assign(document.createElement('span'), { className: 'group-topic', textContent: topic }));
    }
  });

  sidebarNav.querySelectorAll<HTMLLIElement>('li:has(> a.page-link):has(> ul)').forEach((li) => {
    const link = li.querySelector(':scope > a') as HTMLAnchorElement;
    li.classList.add('subgroup');
    li.dataset.foldKey = `page:${link.getAttribute('href')}`;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'subgroup-toggle';
    toggle.setAttribute('aria-label', `Subpages of ${link.textContent}`);
    toggle.setAttribute('aria-expanded', 'true');
    link.after(toggle);
  });

  const toolbar = document.createElement('div');
  toolbar.className = 'sidebar-toolbar';
  toolbar.innerHTML = `<div class="sidebar-fold-all">
<button type="button" data-fold-all="expand">Expand all</button>
<button type="button" data-fold-all="collapse">Collapse all</button></div>`;
  // The dark-mode switch comes from _sidebar.md; share its row.
  const darkMode = sidebarNav.querySelector('#dark_mode');
  if (darkMode) {
    darkMode.replaceWith(toolbar);
    toolbar.append(darkMode);
  } else {
    sidebarNav.prepend(toolbar);
  }
}

document.addEventListener('click', (event) => {
  const target = event.target as Element;
  const subgroupToggle = target.closest('.sidebar-nav .subgroup-toggle');
  const foldAll = target.closest<HTMLElement>('.sidebar-nav [data-fold-all]');
  if (subgroupToggle) {
    const li = subgroupToggle.parentElement as HTMLLIElement;
    setFolded(li, !li.classList.contains('collapse'));
  } else if (foldAll) {
    const folded = foldAll.dataset.foldAll === 'collapse';
    for (const li of foldables()) {
      setFolded(li, folded);
    }
    if (folded) {
      revealActive();
    }
  } else if (!target.closest('.sidebar-nav .group-toggle')) {
    return;
  }
  // Docsify's own group toggle handler on .sidebar ran first, as the event bubbled.
  saveFolds();
});

document.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.key === ' ') && (event.target as Element).closest('.sidebar-nav .group-toggle')) {
    saveFolds();
  }
});

registerPlugin((hook) => {
  hook.doneEach(() => {
    const sidebarNav = nav();
    if (!sidebarNav) {
      return;
    }
    decorate(sidebarNav);
    const folded = loadFolds();
    for (const li of foldables()) {
      setFolded(li, folded.has(li.dataset.foldKey ?? ''));
    }
    const activeLink = revealActive();
    saveFolds();
    scrollIntoSidebar(activeLink);
  });
});
